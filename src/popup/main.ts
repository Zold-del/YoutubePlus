import { sendMessage } from "@shared/messaging";
import type { Settings, StatsSnapshot, Tier, RewardState, LicenseStatus } from "@shared/types";
import { themes } from "@shared/themes";
import { canAccess } from "@shared/tier";
import { ensureChromeApi } from "@shared/chrome";
import { createCheckoutSession } from "@shared/licensing";

let currentSettings: Settings | null = null;
let currentStats: StatsSnapshot | null = null;
let currentRewards: RewardState | null = null;

async function init() {
  currentSettings = (await sendMessage<"settings:get", void, Settings>("settings:get")) ?? null;
  currentStats = (await sendMessage<"stats:get", void, StatsSnapshot>("stats:get")) ?? null;
  currentRewards = (await sendMessage<"rewards:get", void, RewardState>("rewards:get")) ?? null;
  render();
  setupListeners();
}

function setupListeners() {
  const tierSelect = document.getElementById("tier-select") as HTMLSelectElement | null;
  if (tierSelect) {
    // Make tier selector read-only for licensed users
    tierSelect.addEventListener("change", async (event) => {
      const value = (event.target as HTMLSelectElement).value as Tier;
      
      // Prevent manual tier changes for licensed users
      if (currentSettings?.licenseToken && value !== currentSettings.tier) {
        tierSelect.value = currentSettings.tier;
        alert("La licence détermine automatiquement votre tier. Pour changer, gérez votre abonnement.");
        return;
      }
      
      const updated = await sendMessage<"settings:update", Partial<Settings>, Settings>("settings:update", {
        tier: value
      });
      if (updated) {
        currentSettings = updated;
        renderThemes();
        renderQuickComments();
        renderProductivity();
      }
    });
  }

  const optionsButton = document.getElementById("open-options");
  optionsButton?.addEventListener("click", () => {
    ensureChromeApi().runtime.openOptionsPage();
  });

  // Upgrade buttons - YouTubePlus only
  const upgradePlusBtn = document.getElementById("upgrade-plus");
  const refreshLicenseBtn = document.getElementById("refresh-license");

  upgradePlusBtn?.addEventListener("click", () => handleUpgrade("plus"));
  refreshLicenseBtn?.addEventListener("click", handleRefreshLicense);

  const chromeApi = ensureChromeApi();
  chromeApi.runtime.onMessage.addListener((message: any) => {
    switch (message?.type) {
      case "stats:updated":
        currentStats = message.payload as StatsSnapshot;
        renderStats();
        break;
      case "settings:updated":
        currentSettings = message.payload as Settings;
        renderThemes();
        renderQuickComments();
        renderProductivity();
        break;
      case "rewards:updated":
        currentRewards = message.payload as RewardState;
        renderRewards();
        break;
      case "license:updated":
        currentSettings = { ...currentSettings, ...message.payload } as Settings;
        renderUpgradeSection();
        renderThemes();
        renderQuickComments();
        renderProductivity();
        break;
      default:
        break;
    }
  });
}

async function handleUpgrade(tier: Tier) {
  if (!currentSettings?.userId) {
    alert("Erreur: ID utilisateur manquant. Veuillez réinstaller l'extension.");
    return;
  }

  try {
    const checkout = await createCheckoutSession(tier, currentSettings.userId);
    ensureChromeApi().tabs.create({ url: checkout.url });
  } catch (error) {
    console.error("Checkout error:", error);
    alert("Erreur lors de la création de la session de paiement. Veuillez réessayer.");
  }
}

async function handleRefreshLicense() {
  try {
    const licenseStatus = await sendMessage<"license:refresh", void, LicenseStatus>("license:refresh");
    if (licenseStatus) {
      alert(`Licence mise à jour: ${licenseStatus.tier.toUpperCase()}`);
    }
  } catch (error) {
    console.error("License refresh error:", error);
    alert("Erreur lors de la vérification de la licence.");
  }
}

function render() {
  renderStats();
  renderQuickComments();
  renderRewards();
  renderProductivity();
  renderUpgradeSection();
  renderThemes();
}

function renderStats() {
  if (!currentStats) {
    return;
  }
  const [today, week, month] = getRanges(currentStats);
  setValue("stat-today", formatMinutes(today));
  setValue("stat-week", formatMinutes(week));
  setValue("stat-month", formatMinutes(month));
  renderChannels();
  renderBreakdown();
}

function getRanges(stats: StatsSnapshot): [number, number, number] {
  const totalToday = stats.totals.slice(0, 1).reduce((sum, entry) => sum + entry.totalMs, 0);
  const totalWeek = stats.totals.slice(0, 7).reduce((sum, entry) => sum + entry.totalMs, 0);
  const totalMonth = stats.totals.slice(0, 30).reduce((sum, entry) => sum + entry.totalMs, 0);
  return [totalToday, totalWeek, totalMonth];
}

function setValue(id: string, value: string) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = value;
  }
}

function formatMinutes(ms: number): string {
  const minutes = Math.round(ms / 60000);
  if (minutes < 60) {
    return `${minutes}m`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return `${hours}h${remainder}m`;
}

function renderChannels() {
  const list = document.getElementById("channel-list");
  if (!list || !currentStats) {
    return;
  }
  list.innerHTML = "";
  currentStats.channels.slice(0, 5).forEach((channel) => {
    const item = document.createElement("li");
    const minutes = Math.round(channel.totalMs / 60000);
    item.innerHTML = `<span>${channel.channelTitle ?? channel.channelId}</span><span>${minutes} min</span>`;
    list.appendChild(item);
  });
}

function renderBreakdown() {
  if (!currentStats) {
    return;
  }
  const today = currentStats.totals[0];
  setValue("count-long", String(today?.longCount ?? 0));
  setValue("count-short", String(today?.shortCount ?? 0));
  setValue("count-live", String(today?.liveCount ?? 0));
}

const quickCommentCatalog: Record<Tier, string[]> = {
  free: ["Super vidéo ! 🔥", "Merci pour le partage !", "J'adore cette analyse 😊"],
  plus: ["Analyse ultra claire 👌", "Toujours au top !"],
  premium: ["Chef d'œuvre audiovisuel ✨", "Production incroyable 🤯"]
};

function renderQuickComments() {
  const container = document.getElementById("quick-comment-list");
  if (!container || !currentSettings) {
    return;
  }

  container.innerHTML = "";

  const { tier, quickComments } = currentSettings;
  const seen = new Set<string>();

  const createPill = (text: string, locked: boolean) => {
    if (seen.has(text)) {
      return;
    }
    seen.add(text);
    const pill = document.createElement("button");
    pill.type = "button";
    pill.className = "pill" + (locked ? " locked" : "");
    pill.textContent = locked ? `${text} 🔒` : text;
    if (!locked) {
      pill.addEventListener("click", () => copyToClipboard(text, pill));
    } else {
      pill.disabled = true;
    }
    container.appendChild(pill);
  };

  quickComments.forEach((text) => createPill(text, false));

  const order: Tier[] = ["free", "plus", "premium"];
  order.forEach((level) => {
    const entries = quickCommentCatalog[level] ?? [];
    const locked = !canAccess(tier, level);
    entries.forEach((text) => createPill(text, locked));
  });
}

async function copyToClipboard(text: string, pill: HTMLButtonElement) {
  try {
    await navigator.clipboard.writeText(text);
    pill.classList.add("copied");
    pill.textContent = "Copié !";
    setTimeout(() => {
      pill.classList.remove("copied");
      pill.textContent = text;
    }, 1500);
  } catch {
    pill.textContent = "Erreur";
    setTimeout(() => {
      pill.textContent = text;
    }, 1500);
  }
}

const rewardMilestones = [
  { points: 100, label: "cosmétique Neon Bar" },
  { points: 250, label: "cadre Cyber" },
  { points: 500, label: "bonus mystère" }
];

function renderRewards() {
  const progress = document.getElementById("reward-progress") as HTMLDivElement | null;
  const pointsLabel = document.getElementById("reward-points");
  const nextLabel = document.getElementById("reward-next");
  if (!progress || !pointsLabel || !nextLabel || !currentRewards) {
    return;
  }

  const rewards = currentRewards;
  pointsLabel.textContent = `${rewards.points} pts`;
  const nextMilestone = rewardMilestones.find((milestone) => rewards.points < milestone.points);
  const previousMilestonePoints = rewardMilestones
    .filter((milestone) => milestone.points < (nextMilestone?.points ?? Number.POSITIVE_INFINITY))
    .reduce((max, milestone) => Math.max(max, milestone.points), 0);

  if (nextMilestone) {
    const progressInRange = rewards.points - previousMilestonePoints;
    const range = nextMilestone.points - previousMilestonePoints;
    const ratio = Math.min(100, Math.max(0, (progressInRange / range) * 100));
    progress.style.width = `${ratio}%`;
    nextLabel.textContent = `Encore ${nextMilestone.points - rewards.points} pts pour débloquer ${nextMilestone.label}.`;
  } else {
    progress.style.width = "100%";
    nextLabel.textContent = "Toutes les récompenses sont débloquées 🎉";
  }
}

function renderProductivity() {
  if (!currentSettings) {
    return;
  }
  setValue("productivity-timer", `${currentSettings.productivityTimerMinutes} min`);
  setValue("productivity-focus", currentSettings.focusModeEnabled ? "Activé" : "Désactivé");
}

function renderUpgradeSection() {
  const upgradeSection = document.getElementById("upgrade-section");
  const licenseStatus = document.getElementById("license-status");
  
  if (!upgradeSection || !licenseStatus || !currentSettings) {
    return;
  }

  const tier = currentSettings.tier as Tier;
  const status = currentSettings.licenseStatus;
  const licenseExpiresAt = currentSettings.licenseExpiresAt;
  
  // Hide upgrade section if user already has premium
  if (tier === "premium") {
    upgradeSection.style.display = "none";
    return;
  }
  
  upgradeSection.style.display = "block";

  // Update license status text
  const tierLabels: Record<string, string> = {
    free: "Gratuite",
    plus: "YouTubePlus", 
    premium: "Premium"
  };
  let statusText = `Licence: ${tierLabels[tier] || "Gratuite"}`;
  
  if (licenseExpiresAt) {
    const expiryDate = new Date(licenseExpiresAt);
    statusText += ` (expire le ${expiryDate.toLocaleDateString()})`;
  }
  
  if (status === "error") {
    statusText += " - Erreur de vérification";
  }
  
  licenseStatus.textContent = statusText;

  // Hide plus button if user already has plus
  const plusButton = document.getElementById("upgrade-plus");
  if (plusButton) {
    plusButton.style.display = tier === "plus" ? "none" : "block";
  }
}

function renderThemes() {
  const grid = document.getElementById("theme-grid");
  if (!grid || !currentSettings) {
    return;
  }
  grid.innerHTML = "";

  const tierSelect = document.getElementById("tier-select") as HTMLSelectElement | null;
  if (tierSelect) {
    tierSelect.value = currentSettings.tier;
  }

  const { tier, selectedThemeId } = currentSettings;
  themes.forEach((theme) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "theme-card";
    if (theme.id === selectedThemeId) {
      card.classList.add("selected");
    }
    card.style.background = theme.variables["--ytplus-bg"] ?? "#1a1b2f";
    card.style.color = theme.variables["--ytplus-text"] ?? "#ffffff";

    const name = document.createElement("span");
    name.className = "name";
    name.textContent = theme.name;

    const tierBadge = document.createElement("span");
    tierBadge.className = "tier";
    tierBadge.textContent = theme.tier.toUpperCase();

    const locked = !canAccess(tier, theme.tier);
    if (locked) {
      card.disabled = true;
      card.style.opacity = "0.4";
      tierBadge.textContent += " (bloqué)";
    }

    card.appendChild(name);
    card.appendChild(tierBadge);

    card.addEventListener("click", async () => {
      const updated = await sendMessage<"settings:update", Partial<Settings>, Settings>("settings:update", {
        selectedThemeId: theme.id
      });
      if (updated) {
        currentSettings = updated;
        renderThemes();
      }
    });

    grid.appendChild(card);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  void init();
});
