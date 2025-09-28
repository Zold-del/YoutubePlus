export interface ThemeDefinition {
  id: string;
  name: string;
  tier: "free" | "plus" | "premium";
  description: string;
  variables: Record<string, string>;
  background?: {
    type: "static" | "video";
    url: string;
  };
}

export const themes: ThemeDefinition[] = [
  {
    id: "ultra-dark",
    name: "Ultra Dark",
    tier: "free",
    description: "Accent-neutral dark theme with deep blacks.",
    variables: {
      "--ytplus-bg": "#050505",
      "--ytplus-text": "#f5f5f5",
      "--ytplus-accent": "#ff5252"
    }
  },
  {
    id: "retro-wave",
    name: "Retro Wave",
    tier: "plus",
    description: "Neon gradients inspired by synthwave.",
    variables: {
      "--ytplus-bg": "linear-gradient(135deg, #1f005c, #ff6363)",
      "--ytplus-text": "#ffe0e0",
      "--ytplus-accent": "#ffd700"
    }
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk",
    tier: "premium",
    description: "Vivid dual-tone with glitch effects.",
    variables: {
      "--ytplus-bg": "linear-gradient(135deg, #050505 0%, #0f2c50 40%, #ff009d 100%)",
      "--ytplus-text": "#f6f6ff",
      "--ytplus-accent": "#35fffa"
    },
    background: {
      type: "static",
      url: "assets/backgrounds/cyberpunk-glow.png"
    }
  }
];

export function getThemeById(id: string): ThemeDefinition | undefined {
  return themes.find((theme) => theme.id === id);
}
