import { sendMessage, onMessage } from "@shared/messaging";
import type { Settings } from "@shared/types";
import { themes, getThemeById } from "@shared/themes";
import { ensureChromeApi } from "@shared/chrome";

let currentSettings: Settings | null = null;
let backgroundElement: HTMLDivElement | null = null;

const THEME_CLASS = "ytplus-theme";
const STYLE_ID = "ytplus-theme-style";

function ensureThemeStyles(): HTMLStyleElement {
  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = `
:root {
  --ytplus-bg: #050505;
  --ytplus-text: #f5f5f5;
  --ytplus-accent: #ff5252;
}

body.${THEME_CLASS},
body.${THEME_CLASS} ytd-app {
  background: var(--ytplus-bg) !important;
  color: var(--ytplus-text) !important;
}

body.${THEME_CLASS} ytd-app {
  background-color: transparent !important;
}

body.${THEME_CLASS} ytd-app a,
body.${THEME_CLASS} ytd-app tp-yt-paper-button,
body.${THEME_CLASS} ytd-app yt-chip-cloud-chip-renderer {
  color: var(--ytplus-text) !important;
}

body.${THEME_CLASS} ytd-app .yt-simple-endpoint:hover,
body.${THEME_CLASS} ytd-app a:hover {
  color: var(--ytplus-accent) !important;
}

body.${THEME_CLASS} .ytplus-dynamic-background {
  opacity: 0.4;
}

.ytplus-dynamic-background {
  position: fixed;
  inset: 0;
  background-size: cover;
  background-position: center;
  z-index: -2;
  filter: blur(68px);
  transform: scale(1.1);
  pointer-events: none;
  transition: opacity 0.4s ease;
}

.ytplus-dynamic-background video {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.55;
}

body.${THEME_CLASS} #masthead-container,
body.${THEME_CLASS} ytd-masthead {
  background: rgba(10, 10, 10, 0.6) !important;
  backdrop-filter: blur(12px);
}

body.${THEME_CLASS} yt-chip-cloud-chip-renderer {
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.05);
}
`;
    document.head.appendChild(style);
  }
  return style;
}

function ensureBackgroundElement(): HTMLDivElement {
  if (!backgroundElement) {
    backgroundElement = document.createElement("div");
    backgroundElement.className = "ytplus-dynamic-background";
    document.body.insertBefore(backgroundElement, document.body.firstChild);
  }
  return backgroundElement;
}

async function loadSettings() {
  const settings = (await sendMessage<"settings:get", void, Settings>("settings:get")) ?? null;
  if (settings) {
    applySettings(settings);
  }
}

function clearDynamicBackground() {
  if (backgroundElement) {
    backgroundElement.style.backgroundImage = "none";
    backgroundElement.innerHTML = "";
    backgroundElement.style.display = "none";
  }
}

function applyTheme(themeId: string) {
  const theme = getThemeById(themeId) ?? themes[0];
  const root = document.documentElement;
  ensureThemeStyles();
  document.body.classList.add(THEME_CLASS);

  Object.entries(theme.variables).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });

  clearDynamicBackground();

  if (theme.background && currentSettings?.enableDynamicBackground) {
    const chromeApi = ensureChromeApi();
    const element = ensureBackgroundElement();
    element.style.display = "block";

    if (theme.background.type === "static") {
      element.style.backgroundImage = `url(${chromeApi.runtime.getURL(theme.background.url)})`;
    } else {
      const video = document.createElement("video");
      video.src = chromeApi.runtime.getURL(theme.background.url);
      video.autoplay = true;
      video.loop = true;
      video.muted = true;
      video.playsInline = true;
      element.appendChild(video);
      void video.play().catch(() => {
        // Some browsers require user interaction; ignore silently.
      });
    }
  }
}

function applySettings(settings: Settings) {
  currentSettings = settings;
  applyTheme(settings.selectedThemeId);
}

onMessage("settings:updated", async (settings: Settings) => {
  applySettings(settings);
});

document.addEventListener("yt-navigate-finish", () => {
  if (currentSettings) {
    applyTheme(currentSettings.selectedThemeId);
  }
});

void loadSettings();
