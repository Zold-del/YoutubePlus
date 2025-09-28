type ChromeGlobal = typeof globalThis & { chrome?: any };

export const chromeApi = (globalThis as ChromeGlobal).chrome;

export function ensureChromeApi() {
  if (!chromeApi) {
    throw new Error("Chrome APIs are unavailable in this context.");
  }
  return chromeApi;
}
