import { dollars } from "../lib/dom.js";
import { callAppApi } from "./supabaseClient.js";

export function stripeRuntime() {
  return window.__POLYMAI_STRIPE_CONFIG__ || {};
}

export function pricingLabel(product) {
  return product.interval === "one_time" ? `${dollars(product.amount, product.currency)} one-time` : `${dollars(product.amount, product.currency)} / ${product.interval}`;
}

export async function createCheckout(planKey = "premium_monthly", redirects = {}) {
  const stripeConfig = stripeRuntime();
  const defaultSuccess = `${window.location.origin}${window.location.pathname}#billing?session_id={CHECKOUT_SESSION_ID}`;
  const defaultCancel = `${window.location.origin}${window.location.pathname}#billing?checkout=cancelled`;
  return callAppApi("create-checkout-session", {
    planKey,
    successUrl: redirects.successUrl || stripeConfig.defaultSuccessUrl || defaultSuccess,
    cancelUrl: redirects.cancelUrl || stripeConfig.defaultCancelUrl || defaultCancel
  }, { timeout: 45000 });
}

export async function createBillingPortal() {
  return callAppApi("create-billing-portal", {
    returnUrl: `${window.location.origin}${window.location.pathname}#billing`
  }, { timeout: 30000 });
}

export async function reconcileCheckout(sessionId) {
  return callAppApi("reconcile-checkout", { sessionId }, { timeout: 45000 });
}

export function checkoutSessionFromParams(params = {}) {
  return params.session_id || "";
}

export async function createConnectOnboarding() {
  return callAppApi("create-connect-onboarding", {
    returnUrl: `${window.location.origin}${window.location.pathname}#account?connect=return`,
    refreshUrl: `${window.location.origin}${window.location.pathname}#account?connect=refresh`
  }, { timeout: 45000 });
}
