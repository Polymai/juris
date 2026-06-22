import { dollars, escapeHtml, formatDate } from "../lib/dom.js";
import { pricingLabel } from "../services/billingService.js";

export function renderBilling(state) {
  const catalog = (window.__DATA__?.pricingCatalog || []).filter((product) => product.interval !== "one_time");
  const planKey = state.profile?.plan_key === "premium" ? "premium" : "free";
  const limits = window.__DATA__.planLimits[planKey];
  return `
    <section>
      <div class="route-head">
        <div class="route-title">
          <div class="route-title-top"><span class="motion-icon icon-billing" aria-hidden="true"></span><span class="eyebrow">Personal plan</span></div>
          <h1>Plan and usage</h1>
          <p class="muted">Use Starter for occasional private questions, or upgrade when you have more documents and matters to work through.</p>
        </div>
      </div>
      <div class="grid three">
        <div class="metric"><span class="label">Current plan</span><strong>${escapeHtml(limits.label)}</strong><span class="muted">${escapeHtml(state.profile?.subscription_status || "active")}</span></div>
        <div class="metric"><span class="label">Reviews</span><strong>${limits.reviews}</strong><span class="muted">Monthly included</span></div>
        <div class="metric"><span class="label">Drafts</span><strong>${limits.agreements}</strong><span class="muted">Monthly included</span></div>
      </div>
      <div class="grid two" style="margin-top: var(--space-6);">
        <section class="panel stack">
          <h2>Upgrade</h2>
          ${catalog.map((product) => `
            <article class="list-item">
              <div class="split"><strong>${escapeHtml(product.name)}</strong><span class="badge">${escapeHtml(pricingLabel(product))}</span></div>
              <p class="muted">More questions, document checks, and private drafts for active matters.</p>
              <button class="button primary" type="button" data-action="start-checkout" data-plan="${escapeHtml(product.key)}">Start checkout</button>
            </article>
          `).join("")}
        </section>
        <section class="panel stack">
          <h2>Account billing</h2>
          <p class="muted">Open the billing portal to manage invoices, payment methods, and cancellation when a customer record exists.</p>
          <button class="button secondary" type="button" data-action="billing-portal">Manage billing</button>
          <div class="list">
            ${state.data.payments.length ? state.data.payments.map((payment) => `
              <article class="list-item">
                <div class="split"><strong>${escapeHtml(payment.plan_key || "Plan")}</strong><span class="badge">${escapeHtml(payment.status)}</span></div>
                <span class="muted">${dollars(payment.amount || 0, payment.currency || "usd")}</span>
                <small>${formatDate(payment.created_at)}</small>
              </article>
            `).join("") : `<div class="empty-state">Billing history appears here after checkout starts.</div>`}
          </div>
        </section>
      </div>
    </section>
  `;
}
