export function timeoutSignal(ms = 25000) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(new DOMException("Request timed out", "AbortError")), ms);
  return {
    signal: controller.signal,
    clear: () => window.clearTimeout(timer)
  };
}

export async function withTimeout(task, ms = 25000) {
  const timer = timeoutSignal(ms);
  try {
    return await task(timer.signal);
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new Error("The request took too long. Try again in a moment.");
    }
    throw error;
  } finally {
    timer.clear();
  }
}

export function messageFromError(error) {
  const raw = error?.message || String(error || "Something went wrong.");
  if (/Failed to fetch|NetworkError/i.test(raw)) return "Connection failed. Check your network and try again.";
  if (/setup_required/i.test(raw)) return "This feature needs provider setup before it can run.";
  return raw;
}
