import { sendMessage } from "@shared/messaging";
import type { Settings } from "@shared/types";
import { defaultSettings } from "@shared/defaults";

let settings: Settings = defaultSettings;

async function init() {
  const result = await sendMessage<"settings:get", void, Settings>("settings:get");
  if (result) {
    settings = result;
  }
  hydrate();
}

function hydrate() {
  (document.getElementById("auto-like") as HTMLInputElement).value = String(settings.autoLikeThresholdSeconds);
  (document.getElementById("quick-comments") as HTMLTextAreaElement).value = settings.quickComments.join("\n");
  (document.getElementById("timer") as HTMLInputElement).value = String(settings.productivityTimerMinutes);
  (document.getElementById("focus-mode") as HTMLInputElement).checked = settings.focusModeEnabled;
}

async function save() {
  const updated: Partial<Settings> = {
    autoLikeThresholdSeconds: Number((document.getElementById("auto-like") as HTMLInputElement).value),
    quickComments: (document.getElementById("quick-comments") as HTMLTextAreaElement)
      .value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    productivityTimerMinutes: Number((document.getElementById("timer") as HTMLInputElement).value),
    focusModeEnabled: (document.getElementById("focus-mode") as HTMLInputElement).checked
  };

  const result = await sendMessage<"settings:update", Partial<Settings>, Settings>("settings:update", updated);
  if (result) {
    settings = result;
    showStatus("Paramètres enregistrés ✅");
  } else {
    showStatus("Impossible d'enregistrer.", true);
  }
}

function restoreDefaults() {
  (document.getElementById("quick-comments") as HTMLTextAreaElement).value = defaultSettings.quickComments.join("\n");
}

function showStatus(message: string, isError = false) {
  const status = document.getElementById("status");
  if (status) {
    status.textContent = message;
    status.style.color = isError ? "#ff6b6b" : "inherit";
  }
}

document.getElementById("save")?.addEventListener("click", () => {
  void save();
});

document.getElementById("restore-defaults")?.addEventListener("click", restoreDefaults);

document.addEventListener("DOMContentLoaded", () => {
  void init();
});
