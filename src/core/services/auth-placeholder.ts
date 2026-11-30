import type { AuthUser } from "../types";

/**
 * Authentication boundary for future Cloud Login (NextAuth / Supabase Auth / Clerk).
 * Currently runs in local guest mode so all core features work immediately without setup.
 */
export interface AuthAdapter {
  getCurrentUser(): Promise<AuthUser>;
  isCloudEnabled(): boolean;
}

export class LocalGuestAuthAdapter implements AuthAdapter {
  async getCurrentUser(): Promise<AuthUser> {
    return {
      id: "local-guest",
      displayName: "Người dùng cục bộ",
      mode: "guest",
    };
  }

  isCloudEnabled(): boolean {
    return false;
  }
}

export function createAuthAdapter(): AuthAdapter {
  return new LocalGuestAuthAdapter();
}
