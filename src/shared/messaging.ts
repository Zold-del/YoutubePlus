import type { Message } from "./types";
import { ensureChromeApi } from "./chrome";

export async function sendMessage<T extends string, P, R = unknown>(type: T, payload?: P): Promise<R | undefined> {
  const chromeApi = ensureChromeApi();
  return chromeApi.runtime.sendMessage({ type, payload } satisfies Message<T, P>);
}

export function onMessage<T extends string, P, R = unknown>(
  type: T,
  handler: (payload: P) => Promise<R> | R
) {
  const chromeApi = ensureChromeApi();
  chromeApi.runtime.onMessage.addListener((message: Message, _sender: unknown, sendResponse: (response?: R) => void) => {
    if (message?.type !== type) {
      return;
    }

    Promise.resolve(handler(message.payload as P))
      .then((result) => sendResponse(result))
      .catch((error) => {
        console.error(`Handler for message ${type} failed`, error);
        sendResponse(undefined);
      });

    return true;
  });
}
