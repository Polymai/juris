const PDFJS_MODULE_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.mjs";
const PDFJS_WORKER_URL = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.mjs";
const MAMMOTH_URL = "https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js";

let pdfjsPromise = null;
let mammothPromise = null;

function extensionFor(file) {
  return String(file?.name || "").split(".").pop()?.toLowerCase() || "";
}

function mimeFor(file) {
  return String(file?.type || "").toLowerCase();
}

export function reviewFileKind(file) {
  const extension = extensionFor(file);
  const mime = mimeFor(file);
  if (["txt", "text", "md", "markdown"].includes(extension) || mime.startsWith("text/")) return "text";
  if (extension === "pdf" || mime === "application/pdf") return "pdf";
  if (
    extension === "docx" ||
    mime === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) return "docx";
  if (extension === "doc" || mime === "application/msword") return "doc";
  return "unsupported";
}

export function canExtractDocumentText(file) {
  return ["text", "pdf", "docx"].includes(reviewFileKind(file));
}

export function readableKindLabel(file) {
  const kind = reviewFileKind(file);
  if (kind === "pdf") return "PDF";
  if (kind === "docx") return "Word document";
  if (kind === "text") return "text file";
  if (kind === "doc") return "legacy Word document";
  return "file";
}

function normalizeText(value) {
  return String(value || "")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function unsupportedMessage(file) {
  const kind = reviewFileKind(file);
  if (kind === "doc") {
    return "Legacy .doc files cannot be read in the browser. Save the file as .docx or PDF, then upload it again.";
  }
  return "This file type cannot be read for AI review. Upload PDF, DOCX, TXT, or Markdown.";
}

async function loadPdfJs() {
  if (!pdfjsPromise) {
    pdfjsPromise = import(PDFJS_MODULE_URL).then((pdfjs) => {
      pdfjs.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
      return pdfjs;
    });
  }
  return pdfjsPromise;
}

async function loadMammoth() {
  if (window.mammoth) return window.mammoth;
  if (!mammothPromise) {
    mammothPromise = new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${MAMMOTH_URL}"]`);
      if (existing) {
        existing.addEventListener("load", () => resolve(window.mammoth), { once: true });
        existing.addEventListener("error", () => reject(new Error("Could not load Word document reader.")), { once: true });
        return;
      }
      const script = document.createElement("script");
      script.src = MAMMOTH_URL;
      script.async = true;
      script.onload = () => window.mammoth ? resolve(window.mammoth) : reject(new Error("Word document reader did not initialize."));
      script.onerror = () => reject(new Error("Could not load Word document reader."));
      document.head.append(script);
    });
  }
  return mammothPromise;
}

async function extractPdfText(file) {
  const pdfjs = await loadPdfJs();
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjs.getDocument({ data }).promise;
  const pages = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items.map((item) => item.str || "").join(" ");
    if (text.trim()) pages.push(text);
  }
  const result = normalizeText(pages.join("\n\n"));
  if (!result) throw new Error("No selectable text was found in this PDF. If it is scanned, copy text manually or use OCR before review.");
  return result;
}

async function extractDocxText(file) {
  const mammoth = await loadMammoth();
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = normalizeText(result.value);
  if (!text) throw new Error("No readable text was found in this Word document.");
  return text;
}

export async function extractDocumentText(file) {
  const kind = reviewFileKind(file);
  if (kind === "text") return normalizeText(await file.text());
  if (kind === "pdf") return extractPdfText(file);
  if (kind === "docx") return extractDocxText(file);
  throw new Error(unsupportedMessage(file));
}
