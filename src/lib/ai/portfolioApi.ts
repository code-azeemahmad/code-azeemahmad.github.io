export interface PortfolioApiOptions {
  message: string;
  history: { role: "user" | "assistant" | "system"; content: string }[];
  signal?: AbortSignal;
  onToken?: (token: string) => void;
}

interface StreamEvent {
  text?: string;
  done?: boolean;
  error?: boolean;
}

const ENDPOINT = "/api/chat";
const FIRST_WORDS_TIMEOUT_MS = 15_000;
// These match the limits in backend/config.py
const MAX_HISTORY_MESSAGES = 6;
const MAX_HISTORY_CHARS = 2_000;

/**
 * Asks the site's own chat backend and streams the answer.
 * Throws if the backend fails or stops before the answer is complete.
 */
export async function streamPortfolioAnswer(options: PortfolioApiOptions): Promise<string> {
  const { message, history, signal, onToken } = options;

  const controller = new AbortController();
  const abort = () => controller.abort(signal?.reason);
  if (signal?.aborted) abort();
  signal?.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(() => controller.abort(), FIRST_WORDS_TIMEOUT_MS);

  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        history: history
          .filter((item) => item.role !== "system" && item.content.trim())
          .slice(-MAX_HISTORY_MESSAGES)
          .map(({ role, content }) => ({ role, content: content.slice(0, MAX_HISTORY_CHARS) })),
      }),
      signal: controller.signal,
    });
    if (!response.ok || !response.body) {
      throw new Error(`Chat backend error (${response.status})`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let answer = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) throw new Error("The answer ended early");

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";

      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        const event = JSON.parse(line.slice(6)) as StreamEvent;
        if (event.error) throw new Error("The answer was interrupted");
        if (event.done) return answer;
        if (event.text) {
          clearTimeout(timer);
          answer += event.text;
          onToken?.(event.text);
        }
      }
    }
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}
