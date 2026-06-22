import { escapeHtml, formToObject } from "./lib/dom.js";
import { canExtractDocumentText, extractDocumentText, readableKindLabel, reviewFileKind } from "./lib/documentText.js";
import { messageFromError } from "./lib/timeout.js";
import { navigate, parseHash, startRouter, titleForRoute } from "./router.js";
import { getState, setError, setNotice, setOverlay, setRoute, setState, subscribe, updateData } from "./state/store.js";
import { completeProfile, fetchProfile, restoreSession, signIn, signOut, signUp } from "./services/authService.js";
import { createMatter, loadConversationMessages, loadWorkspace, savePreferences, updateMatter } from "./services/dataService.js";
import { uploadDocument } from "./services/storageService.js";
import { askAssistant, generateAgreement, getCompanyReportStatus, reviewDocument, runCompanyReport } from "./services/aiService.js";
import { checkoutSessionFromParams, createBillingPortal, createCheckout, createConnectOnboarding, reconcileCheckout } from "./services/billingService.js";
import { applyTheme, loadTheme, saveTheme } from "./services/themeService.js";
import { renderShell } from "./ui/shell.js";
import { renderLanding } from "./ui/landing.js";
import { renderAuth } from "./ui/authView.js";
import { renderDashboard } from "./ui/dashboardView.js";
import { renderGuide } from "./ui/guideView.js";
import { renderChat } from "./ui/chatView.js";
import { renderReviews } from "./ui/reviewView.js";
import { renderCompanyCheck } from "./ui/companyCheckView.js";
import { renderGenerator } from "./ui/generatorView.js";
import { renderMatters } from "./ui/mattersView.js";
import { renderBilling } from "./ui/billingView.js";
import { renderAccount } from "./ui/accountView.js";

const app = document.querySelector("#app");
document.documentElement.classList.add("motion-ready");

const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
const pointerFineQuery = window.matchMedia("(pointer: fine)");
let motionObserver = null;
let heroDepthCleanup = null;

const initialTheme = loadTheme();
applyTheme(initialTheme);

const views = {
  landing: renderLanding,
  auth: renderAuth,
  dashboard: renderDashboard,
  guide: renderGuide,
  chat: renderChat,
  reviews: renderReviews,
  "company-check": renderCompanyCheck,
  generator: renderGenerator,
  matters: renderMatters,
  billing: renderBilling,
  account: renderAccount
};

setState({ theme: initialTheme });

function render() {
  if (heroDepthCleanup) {
    heroDepthCleanup();
    heroDepthCleanup = null;
  }
  const state = getState();
  const routeId = state.route.id;
  const view = views[routeId] || views.landing;
  app.classList.remove("app-boot");
  app.innerHTML = renderShell(state, view(state));
  document.title = `${titleForRoute(routeId)} | Juris`;
  queueMicrotask(() => {
    hydrateLandingMotion();
    hydrateHeroDepth();
  });
}

subscribe(render);

function hydrateLandingMotion() {
  const items = Array.from(app.querySelectorAll(".fly-in"));
  if (!items.length) return;
  if (reduceMotionQuery.matches || !("IntersectionObserver" in window)) {
    items.forEach((item) => item.classList.add("is-visible"));
    return;
  }
  if (!motionObserver) {
    motionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        motionObserver.unobserve(entry.target);
      });
    }, {
      root: null,
      rootMargin: "0px 0px 18% 0px",
      threshold: 0.01
    });
  }
  items.forEach((item) => {
    if (item.classList.contains("is-visible")) return;
    motionObserver.observe(item);
  });
}

function hydrateHeroDepth() {
  const hero = app.querySelector(".hero");
  if (!hero || reduceMotionQuery.matches || !pointerFineQuery.matches) return;

  let frame = 0;
  let nextX = 0;
  let nextY = 0;

  const applyDepth = () => {
    frame = 0;
    hero.style.setProperty("--hero-depth-x", `${nextX.toFixed(2)}px`);
    hero.style.setProperty("--hero-depth-y", `${nextY.toFixed(2)}px`);
  };

  const scheduleDepth = () => {
    if (frame) return;
    frame = requestAnimationFrame(applyDepth);
  };

  const updateDepth = (event) => {
    const rect = hero.getBoundingClientRect();
    const offsetX = ((event.clientX - rect.left) / Math.max(rect.width, 1)) - 0.5;
    const offsetY = ((event.clientY - rect.top) / Math.max(rect.height, 1)) - 0.5;
    nextX = offsetX * -22;
    nextY = offsetY * -12;
    hero.classList.add("depth-ready");
    scheduleDepth();
  };

  const resetDepth = () => {
    nextX = 0;
    nextY = 0;
    scheduleDepth();
  };

  hero.classList.add("depth-ready");
  hero.addEventListener("pointermove", updateDepth);
  hero.addEventListener("pointerleave", resetDepth);

  heroDepthCleanup = () => {
    hero.removeEventListener("pointermove", updateDepth);
    hero.removeEventListener("pointerleave", resetDepth);
    if (frame) cancelAnimationFrame(frame);
  };
}

async function refreshWorkspace() {
  const state = getState();
  if (!state.user || !state.profile) return;
  const data = await loadWorkspace(state.user.id);
  updateData(data);
}

async function loadCurrentConversation(id) {
  if (!id) {
    updateData({ messages: [] });
    return;
  }
  const messages = await loadConversationMessages(id);
  updateData({ messages });
}

async function restoreAuthState() {
  const session = await restoreSession();
  if (!session?.user) {
    setState({ booted: true, session: null, user: null, profile: null, preferences: null, needsProfile: false });
    return;
  }
  const { profile, preferences, needsProfile } = await fetchProfile(session.user.id);
  setState({ booted: true, session, user: session.user, profile, preferences, needsProfile });
  if (profile) await refreshWorkspace();
}

function progressOverlay(message, percent) {
  return { text: message, percent };
}

function wait(ms) {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function guarded(task, message = "", progress = null) {
  let timer = 0;
  let completed = false;
  try {
    if (message && progress) {
      const steps = progress.steps || [18, 34, 50, 66, 80, 90, 96];
      const intervalMs = progress.intervalMs || 4200;
      let index = 0;
      setOverlay(progressOverlay(message, progress.start || 8));
      timer = window.setInterval(() => {
        const next = steps[Math.min(index, steps.length - 1)];
        index += 1;
        setOverlay(progressOverlay(message, next));
        if (index >= steps.length) window.clearInterval(timer);
      }, intervalMs);
    } else if (message) {
      setOverlay(message);
    }
    const result = await task();
    completed = true;
    if (message && progress) {
      setOverlay(progressOverlay(message, 100));
      await wait(260);
    }
    return result;
  } catch (error) {
    setError(messageFromError(error));
  } finally {
    if (timer) window.clearInterval(timer);
    setOverlay("");
  }
}

function idempotencyKey(prefix) {
  return `${prefix}:${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}:${Math.random()}`}`;
}

async function reviewSourceFromFile(file) {
  if (!file || !canExtractDocumentText(file)) return "";
  return (await extractDocumentText(file)).trim();
}

function reviewFilesFromInput(fileInput) {
  return Array.from(fileInput?.files || []);
}

function documentSection(file, text) {
  const title = String(file?.name || "Uploaded document").trim();
  return `--- Document: ${title} ---\n${String(text || "").trim()}`;
}

function renderSelectedFiles(form, files) {
  const list = form?.querySelector("[data-file-list]");
  if (!list) return;
  list.innerHTML = files.length
    ? files.map((file) => `<span class="document-file-pill">${escapeHtml(file.name)}</span>`).join("")
    : "";
}

function setFileHelp(form, message) {
  const help = form?.querySelector("[data-file-help]");
  if (help) help.textContent = message;
}

async function extractReviewTextFromFiles(files, form) {
  const sections = [];
  for (const file of files) {
    if (!canExtractDocumentText(file)) {
      const message = reviewFileKind(file) === "doc"
        ? `${file.name}: legacy .doc files cannot be read directly. Save as .docx or PDF, then upload again.`
        : `${file.name}: this file type cannot be read for AI review.`;
      setFileHelp(form, message);
      continue;
    }
    setFileHelp(form, `Reading ${file.name}...`);
    const text = await reviewSourceFromFile(file);
    if (text) sections.push(documentSection(file, text));
  }
  return sections.join("\n\n");
}

async function handleAuth(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const session = input.mode === "signup"
      ? await signUp(input)
      : await signIn(input);
    if (!session?.user) {
      setNotice("Check your email to confirm your account, then return to Juris.");
      return;
    }
    const { profile, preferences, needsProfile } = await fetchProfile(session.user.id);
    setState({ session, user: session.user, profile, preferences, needsProfile });
    if (needsProfile) {
      navigate("auth");
      return;
    }
    await refreshWorkspace();
    navigate("dashboard");
  }, input.mode === "signup" ? "Creating account..." : "Signing in...");
}

async function handleCompleteProfile(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const { profile, preferences } = await completeProfile(input);
    setState({ profile, preferences, needsProfile: false });
    await refreshWorkspace();
    navigate("dashboard");
  }, "Saving profile...");
}

async function handleMatter(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const matter = input.id ? await updateMatter(input.id, input) : await createMatter(input);
    setState({ selectedMatterId: matter.id });
    await refreshWorkspace();
    setNotice("Matter saved.");
  }, "Saving matter...");
}

async function handleChat(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const result = await askAssistant({ ...input, idempotencyKey: idempotencyKey("chat") });
    setState({ activeConversationId: result.conversation?.id || input.conversationId || "" });
    await refreshWorkspace();
    await loadCurrentConversation(result.conversation?.id || input.conversationId);
    setNotice("Answer saved.");
  }, "Asking Juris...", { start: 10, steps: [24, 42, 58, 74, 88, 94], intervalMs: 3200 });
}

async function handleReview(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const fileInput = form.querySelector("#document-file");
    const files = reviewFilesFromInput(fileInput);
    let sourceText = String(input.sourceText || "").trim();
    if (!sourceText && files.length) sourceText = await extractReviewTextFromFiles(files, form);
    if (sourceText.length < 40) {
      const unreadable = files.find((file) => !canExtractDocumentText(file));
      const fileHint = unreadable
        ? ` "${unreadable.name}" was selected, but ${readableKindLabel(unreadable)} cannot be read directly.`
        : "";
      throw new Error(`${fileHint} Add at least 40 characters of review text, or upload a PDF, DOCX, TXT, or Markdown file with selectable text.`);
    }
    const uploadedDocumentIds = [];
    for (const file of files) {
      const uploaded = await uploadDocument({
        file,
        matterId: input.matterId,
        documentType: input.documentType
      });
      uploadedDocumentIds.push(uploaded.id);
    }
    const documentId = uploadedDocumentIds.length === 1 ? uploadedDocumentIds[0] : "";
    await reviewDocument({ ...input, sourceText, documentId, idempotencyKey: idempotencyKey("review") });
    await refreshWorkspace();
    setNotice("Review saved.");
  }, "Reviewing document...", { start: 8, steps: [18, 32, 48, 64, 78, 88, 94], intervalMs: 4500 });
}

async function handleAgreement(form) {
  const input = formToObject(form);
  await guarded(async () => {
    await generateAgreement({ ...input, idempotencyKey: idempotencyKey("agreement") });
    await refreshWorkspace();
    setNotice("Draft saved.");
  }, "Drafting agreement...", { start: 9, steps: [22, 40, 58, 74, 88, 95], intervalMs: 3800 });
}

const COMPANY_POLL_INTERVAL_MS = 5000;
const COMPANY_POLL_MAX_ATTEMPTS = 48; // ~4 minutes ceiling

const COMPANY_POLL_STAGES = [
  "Preparing company identity check...",
  "Searching registration and identity signals...",
  "Checking sanctions, trade, and enforcement mentions...",
  "Reviewing adverse media and public risk signals...",
  "Scoring human rights, corruption, privacy, and compliance risk...",
  "Writing the shared risk report..."
];

function companyProgressFor(attempt) {
  const percent = Math.min(95, 10 + attempt * 4);
  const label = COMPANY_POLL_STAGES[Math.min(Math.floor(attempt / 2), COMPANY_POLL_STAGES.length - 1)];
  return { percent, label };
}

async function pollCompanyReport(reportId) {
  let networkErrors = 0;
  for (let attempt = 0; attempt < COMPANY_POLL_MAX_ATTEMPTS; attempt += 1) {
    setState({ companyCheckProgress: companyProgressFor(attempt) });
    await wait(COMPANY_POLL_INTERVAL_MS);
    let report;
    try {
      ({ report } = await getCompanyReportStatus(reportId));
      networkErrors = 0;
    } catch (error) {
      // Tolerate a few transient polling failures before giving up.
      networkErrors += 1;
      if (networkErrors >= 4) throw error;
      continue;
    }
    if (report?.status === "complete") {
      setState({ companyCheckProgress: { percent: 100, label: "Report ready." } });
      return report;
    }
    if (report?.status === "failed") {
      throw new Error(report.error_message || "The company check could not be completed. Your paid check was not used, so you can try again.");
    }
  }
  throw new Error("This company check is taking longer than usual. It will appear under shared reports as soon as it finishes — you will not be charged again.");
}

async function handleCompanyReport(form) {
  const input = formToObject(form);
  try {
    setOverlay("Starting company check...");
    const start = await runCompanyReport(input);
    setOverlay("");
    const started = start?.report;
    if (started?.status === "complete") {
      await refreshWorkspace();
      setNotice(start.shared ? "Opened the shared report already saved for this company." : "Company risk report ready and shared with Juris users.");
      return;
    }
    if (!started?.id) throw new Error("Could not start the company check. Try again in a moment.");
    await pollCompanyReport(started.id);
    await refreshWorkspace();
    setNotice("Company risk report ready and shared with Juris users.");
  } catch (error) {
    setError(messageFromError(error));
  } finally {
    setOverlay("");
    setState({ companyCheckProgress: null });
  }
}

async function handleAccount(form) {
  const input = formToObject(form);
  await guarded(async () => {
    const { profile, preferences } = await completeProfile(input);
    await savePreferences(input);
    setState({ profile, preferences, needsProfile: false });
    setNotice("Account saved.");
  }, "Saving account...");
}

async function handleSubmit(event) {
  const form = event.target.closest("form[data-form]");
  if (!form) return;
  event.preventDefault();
  const type = form.dataset.form;
  if (type === "auth") await handleAuth(form);
  if (type === "complete-profile") await handleCompleteProfile(form);
  if (type === "matter") await handleMatter(form);
  if (type === "chat") await handleChat(form);
  if (type === "review") await handleReview(form);
  if (type === "company-report") await handleCompanyReport(form);
  if (type === "agreement") await handleAgreement(form);
  if (type === "account") await handleAccount(form);
}

async function handleChange(event) {
  const fileInput = event.target.closest("#document-file");
  if (!fileInput) return;
  const form = fileInput.closest("form[data-form='review']");
  const textarea = form?.querySelector("#review-source");
  const files = reviewFilesFromInput(fileInput);
  renderSelectedFiles(form, files);
  if (!files.length || !textarea) return;
  try {
    const text = await extractReviewTextFromFiles(files, form);
    if (text) textarea.value = text;
    setFileHelp(form, text.length >= 40
      ? `${files.length} file${files.length === 1 ? "" : "s"} extracted and separated for review.`
      : "The extracted text is short. Add more document text before running review.");
  } catch (error) {
    setFileHelp(form, messageFromError(error) || "Juris could not extract readable text from these files. Paste the document text before running review.");
  }
}

function handleDrag(event) {
  const dropZone = event.target.closest("[data-drop-zone]");
  if (!dropZone) return;
  event.preventDefault();
  if (event.type === "dragenter" || event.type === "dragover") dropZone.classList.add("is-dragging");
  if (event.type === "dragleave" && !dropZone.contains(event.relatedTarget)) dropZone.classList.remove("is-dragging");
}

function handleDrop(event) {
  const dropZone = event.target.closest("[data-drop-zone]");
  if (!dropZone) return;
  event.preventDefault();
  dropZone.classList.remove("is-dragging");
  const fileInput = dropZone.querySelector("#document-file");
  if (!fileInput || !event.dataTransfer?.files?.length) return;
  fileInput.files = event.dataTransfer.files;
  fileInput.dispatchEvent(new Event("change", { bubbles: true }));
}

async function handleClick(event) {
  const actionEl = event.target.closest("[data-action]");
  const routeEl = event.target.closest("[data-route]");
  if (routeEl) {
    setState({ authMode: routeEl.dataset.mode || getState().authMode });
  }
  if (!actionEl) return;
  const action = actionEl.dataset.action;
  if (action === "toggle-drawer") setState({ drawerOpen: !getState().drawerOpen });
  if (action === "close-drawer") setState({ drawerOpen: false });
  if (action === "clear-message") setState({ error: "", notice: "" });
  if (action === "toggle-theme") {
    const theme = getState().theme === "light" ? "dark" : "light";
    applyTheme(theme);
    saveTheme(theme);
    setState({ theme });
  }
  if (action === "auth-mode") {
    setState({ authMode: actionEl.dataset.mode || "signin" });
    navigate("auth", { mode: actionEl.dataset.mode || "signin" });
  }
  if (action === "sign-out") {
    await guarded(async () => {
      await signOut();
      setState({ session: null, user: null, profile: null, preferences: null, needsProfile: false, companyCheckProgress: null, data: { matters: [], conversations: [], messages: [], documents: [], reviews: [], companyReports: [], agreements: [], usage: null, payments: [] } });
      navigate("landing");
    }, "Signing out...");
  }
  if (action === "select-matter") setState({ selectedMatterId: actionEl.dataset.id || "" });
  if (action === "new-chat") {
    setState({ activeConversationId: "" });
    updateData({ messages: [] });
  }
  if (action === "open-conversation") {
    const id = actionEl.dataset.id || "";
    await guarded(async () => {
      setState({ activeConversationId: id });
      await loadCurrentConversation(id);
    }, "Loading conversation...");
  }
  if (action === "start-checkout") {
    await guarded(async () => {
      const result = await createCheckout(actionEl.dataset.plan || "premium_monthly");
      if (result.url) window.location.assign(result.url);
      else setNotice(result.message || "Checkout can start when provider setup is ready.");
    }, "Opening checkout...");
  }
  if (action === "start-company-checkout") {
    await guarded(async () => {
      const origin = `${window.location.origin}${window.location.pathname}`;
      const result = await createCheckout("company_due_diligence", {
        successUrl: `${origin}#company-check?session_id={CHECKOUT_SESSION_ID}`,
        cancelUrl: `${origin}#company-check?checkout=cancelled`
      });
      if (result.url) window.location.assign(result.url);
      else setNotice(result.message || "Company check checkout can start when provider setup is ready.");
    }, "Opening company check checkout...");
  }
  if (action === "billing-portal") {
    await guarded(async () => {
      const result = await createBillingPortal();
      if (result.url) window.location.assign(result.url);
      else setNotice(result.message || "No billing portal is available yet.");
    }, "Opening billing...");
  }
  if (action === "connect-onboarding") {
    await guarded(async () => {
      const result = await createConnectOnboarding();
      if (result.url) window.location.assign(result.url);
      else setNotice(result.message || "Payout setup is ready.");
    }, "Opening payout setup...");
  }
}

function syncRoute(route) {
  const state = getState();
  const isProtected = !["landing", "auth"].includes(route.id);
  if (route.params.mode) setState({ authMode: route.params.mode });
  if (isProtected && !state.session) {
    navigate("auth", { mode: "signin" });
    return;
  }
  if (isProtected && state.session && state.needsProfile) {
    navigate("auth");
    return;
  }
  const returnedCheckoutSession = checkoutSessionFromParams(route.params);
  if (returnedCheckoutSession) {
    guarded(async () => {
      await reconcileCheckout(returnedCheckoutSession);
      await refreshWorkspace();
      setNotice("Payment status refreshed from the server. Provider confirmation controls plan changes.");
    }, "Refreshing payment status...");
  }
  setRoute(route);
}

document.addEventListener("submit", handleSubmit);
document.addEventListener("change", handleChange);
document.addEventListener("click", handleClick);
document.addEventListener("dragenter", handleDrag);
document.addEventListener("dragover", handleDrag);
document.addEventListener("dragleave", handleDrag);
document.addEventListener("drop", handleDrop);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setState({ drawerOpen: false });
});
window.addEventListener("resize", () => {
  if (window.innerWidth > 920 && getState().drawerOpen) setState({ drawerOpen: false });
});

render();
await guarded(restoreAuthState);
startRouter((route) => syncRoute(route || parseHash()));
