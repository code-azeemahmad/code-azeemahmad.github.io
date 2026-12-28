import { executeChatStream } from "../src/lib/ai/chatOrchestrator.ts";
import { generateGroundedResponse } from "../src/lib/rag/groundedResponder.ts";

console.log("=== Running Chat Backend Client Tests ===");

const query = "What does WebhookGuard do?";
const localAnswer = generateGroundedResponse(query).content;
const realFetch = globalThis.fetch;
const failures: string[] = [];

function check(condition: boolean, description: string): void {
  console.log(`${condition ? "✓ PASS" : "✗ FAIL"}: ${description}`);
  if (!condition) failures.push(description);
}

/** Replies with the given raw pieces, which may split events and characters anywhere. */
function mockReply(pieces: Uint8Array[], status = 200): void {
  globalThis.fetch = async () =>
    new Response(
      new ReadableStream({
        start(controller) {
          pieces.forEach((piece) => controller.enqueue(piece));
          controller.close();
        },
      }),
      { status }
    );
}

const encode = (text: string) => new TextEncoder().encode(text);
const ask = (signal?: AbortSignal, onToken?: (t: string) => void) =>
  executeChatStream({ userQuery: query, history: [], signal, onToken });

const wire = encode('data: {"text":"Héllo "}\n\ndata: {"text":"there"}\n\ndata: {"done":true}\n\n');
mockReply([wire.slice(0, 17), wire.slice(17, 40), wire.slice(40)]);
let streamed = "";
const complete = await ask(undefined, (token) => (streamed += token));
check(complete.content === "Héllo there" && streamed === "Héllo there", "Streams an answer split across chunks");

mockReply([encode("{}")], 503);
check((await ask()).content === localAnswer, "Uses the local answer when the backend fails");

mockReply([encode('data: {"text":"Part"}\n\n')]);
check((await ask()).content === localAnswer, "Uses the local answer when the reply is cut off");

mockReply([encode('data: {"text":"Part"}\n\ndata: {"error":true}\n\n')]);
check((await ask()).content === localAnswer, "Uses the local answer when the backend reports an error");

globalThis.fetch = async (_url, init) => {
  init?.signal?.throwIfAborted();
  throw new Error("fetch should have been aborted");
};
const stopped = new AbortController();
stopped.abort();
const stopError = await ask(stopped.signal).catch((error: Error) => error);
check(stopError instanceof Error && stopError.name === "AbortError", "Stopping does not produce a local answer");

let sentHistory: { role: string; content: string }[] = [];
globalThis.fetch = async (_url, init) => {
  sentHistory = JSON.parse(String(init?.body)).history;
  return new Response('data: {"done":true}\n\n');
};
await executeChatStream({
  userQuery: query,
  history: Array.from({ length: 9 }, () => ({ role: "user" as const, content: "x".repeat(3000) })),
});
check(sentHistory.length === 6 && sentHistory.every((h) => h.content.length === 2000), "Trims history to the backend's limits");

globalThis.fetch = realFetch;
if (failures.length > 0) {
  console.error(`\n${failures.length} chat backend client test(s) failed.`);
  process.exit(1);
}
