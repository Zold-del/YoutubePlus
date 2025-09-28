import type { LicenseStatus, Tier } from "./types";

const API_BASE_URL = "https://youtubeplus-api.vercel.app/api";

export interface CheckoutResponse {
  url: string;
  sessionId: string;
}

export async function createCheckoutSession(tier: Tier, userId: string, email?: string): Promise<CheckoutResponse> {
  const response = await fetch(`${API_BASE_URL}/checkout`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ tier, userId, email }),
  });

  if (!response.ok) {
    throw new Error(`Failed to create checkout session: ${response.statusText}`);
  }

  return response.json();
}

export async function getLicenseStatus(userId: string): Promise<LicenseStatus> {
  const response = await fetch(`${API_BASE_URL}/license/status?userId=${encodeURIComponent(userId)}`);

  if (!response.ok) {
    throw new Error(`Failed to get license status: ${response.statusText}`);
  }

  return response.json();
}

export async function verifyLicenseToken(token: string): Promise<{ valid: boolean; tier?: Tier; expiresAt?: string }> {
  const response = await fetch(`${API_BASE_URL}/license/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    return { valid: false };
  }

  return response.json();
}

export function generateUserId(): string {
  // Generate a unique user ID for the extension
  return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function isLicenseExpired(expiresAt?: string): boolean {
  if (!expiresAt) return false;
  return new Date() > new Date(expiresAt);
}

export function shouldRefreshLicense(lastCheck?: string): boolean {
  if (!lastCheck) return true;
  const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
  return new Date(lastCheck) < sixHoursAgo;
}