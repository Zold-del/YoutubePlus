import type { Tier } from "./types";

// Configuration pour système de clés d'activation simplifié
const LICENSE_API_URL = "https://api.youtubeplus.example.com/api";

export interface ActivationKey {
  key: string;
  tier: Tier;
  expiresAt?: string;
  maxActivations?: number;
  usedActivations: number;
}

export interface KeyValidationResponse {
  valid: boolean;
  tier?: Tier;
  expiresAt?: string;
  error?: string;
}

// Générer une clé d'activation
export function generateActivationKey(tier: Tier, durationDays = 30): string {
  const prefix = tier === "premium" ? "YTPREM" : "YTPLUS";
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

// Valider une clé d'activation
export async function validateActivationKey(key: string): Promise<KeyValidationResponse> {
  try {
    const response = await fetch(`${LICENSE_API_URL}/key/validate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key })
    });

    if (!response.ok) {
      return { valid: false, error: "Clé invalide" };
    }

    return await response.json();
  } catch (error) {
    return { valid: false, error: "Erreur de validation" };
  }
}

// Activer une clé pour un utilisateur
export async function activateKey(key: string, userId: string): Promise<{ success: boolean; tier?: Tier; error?: string }> {
  try {
    const response = await fetch(`${LICENSE_API_URL}/key/activate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key, userId })
    });

    const result = await response.json();
    return result;
  } catch (error) {
    return { success: false, error: "Erreur d'activation" };
  }
}

// Vérifier le statut de licence d'un utilisateur (simplifié)
export async function checkUserLicense(userId: string): Promise<{ tier: Tier; expiresAt?: string }> {
  try {
    const response = await fetch(`${LICENSE_API_URL}/user/${userId}/license`);
    if (!response.ok) {
      return { tier: "free" };
    }
    return await response.json();
  } catch {
    return { tier: "free" };
  }
}