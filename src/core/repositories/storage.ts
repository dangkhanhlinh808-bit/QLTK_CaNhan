import {
  DATA_SCHEMA_VERSION,
  DEFAULT_CATEGORIES,
  DEFAULT_WALLETS,
  STORAGE_KEY,
  createEmptySnapshot,
  createSampleSnapshot,
} from "../constants";
import type { AppDataSnapshot } from "../types";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createSupabaseBrowserClient } from "../supabase/browser";

/**
 * Storage contract designed so local browser storage can later be swapped
 * or synchronized with a Cloud repository (Supabase / Firebase / PostgreSQL API)
 * without changing UI or domain components.
 */
export interface ExpenseRepository {
  readonly mode: "local" | "cloud";
  loadSnapshot(): Promise<AppDataSnapshot>;
  saveSnapshot(snapshot: AppDataSnapshot): Promise<AppDataSnapshot>;
  resetToSample(): Promise<AppDataSnapshot>;
  resetToEmpty(): Promise<AppDataSnapshot>;
  parseImportedJson(rawJson: string): AppDataSnapshot;
}

function isValidSnapshotShape(data: unknown): data is Partial<AppDataSnapshot> {
  return typeof data === "object" && data !== null;
}

export function normalizeSnapshot(raw: unknown): AppDataSnapshot {
  if (!isValidSnapshotShape(raw)) {
    return createSampleSnapshot();
  }

  return {
    version: typeof raw.version === "number" ? raw.version : DATA_SCHEMA_VERSION,
    categories:
      Array.isArray(raw.categories) && raw.categories.length > 0
        ? raw.categories
        : DEFAULT_CATEGORIES,
    wallets:
      Array.isArray(raw.wallets) && raw.wallets.length > 0
        ? raw.wallets
        : DEFAULT_WALLETS,
    transactions: Array.isArray(raw.transactions) ? raw.transactions : [],
    budgets: Array.isArray(raw.budgets) ? raw.budgets : [],
    updatedAt:
      typeof raw.updatedAt === "string"
        ? raw.updatedAt
        : new Date().toISOString(),
  };
}

export class LocalStorageExpenseRepository implements ExpenseRepository {
  readonly mode = "local" as const;

  async loadSnapshot(): Promise<AppDataSnapshot> {
    if (typeof window === "undefined") {
      return createEmptySnapshot();
    }

    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seeded = createSampleSnapshot();
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
        return seeded;
      }
      const parsed = JSON.parse(raw) as unknown;
      return normalizeSnapshot(parsed);
    } catch {
      return createSampleSnapshot();
    }
  }

  async saveSnapshot(snapshot: AppDataSnapshot): Promise<AppDataSnapshot> {
    const next: AppDataSnapshot = {
      ...snapshot,
      version: DATA_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    }
    return next;
  }

  async resetToSample(): Promise<AppDataSnapshot> {
    const sample = createSampleSnapshot();
    return this.saveSnapshot(sample);
  }

  async resetToEmpty(): Promise<AppDataSnapshot> {
    const empty = createEmptySnapshot();
    return this.saveSnapshot(empty);
  }

  parseImportedJson(rawJson: string): AppDataSnapshot {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!isValidSnapshotShape(parsed) || !Array.isArray(parsed.transactions)) {
      throw new Error("Tệp JSON không đúng định dạng sao lưu của ứng dụng.");
    }
    return normalizeSnapshot(parsed);
  }
}

export class CloudExpenseRepository implements ExpenseRepository {
  readonly mode = "cloud" as const;

  constructor(private readonly supabase: SupabaseClient, private readonly userId: string) {}

  async loadSnapshot(): Promise<AppDataSnapshot> {
    const { data, error } = await this.supabase
      .from("expense_snapshots")
      .select("snapshot")
      .eq("user_id", this.userId)
      .maybeSingle();

    if (error) throw error;
    if (!data?.snapshot) {
      const seeded = createSampleSnapshot();
      await this.saveSnapshot(seeded);
      return seeded;
    }

    return normalizeSnapshot(data.snapshot);
  }

  async saveSnapshot(snapshot: AppDataSnapshot): Promise<AppDataSnapshot> {
    const next: AppDataSnapshot = {
      ...snapshot,
      version: DATA_SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };

    const { error } = await this.supabase.from("expense_snapshots").upsert(
      {
        user_id: this.userId,
        snapshot: next,
        updated_at: next.updatedAt,
      },
      { onConflict: "user_id" }
    );

    if (error) throw error;
    return next;
  }

  async resetToSample(): Promise<AppDataSnapshot> {
    return this.saveSnapshot(createSampleSnapshot());
  }

  async resetToEmpty(): Promise<AppDataSnapshot> {
    return this.saveSnapshot(createEmptySnapshot());
  }

  parseImportedJson(rawJson: string): AppDataSnapshot {
    const parsed = JSON.parse(rawJson) as unknown;
    if (!isValidSnapshotShape(parsed) || !Array.isArray(parsed.transactions)) {
      throw new Error("Tệp JSON không đúng định dạng sao lưu của ứng dụng.");
    }
    return normalizeSnapshot(parsed);
  }
}

export function createExpenseRepository(userId?: string): ExpenseRepository {
  const supabase = createSupabaseBrowserClient();
  if (supabase && userId) {
    return new CloudExpenseRepository(supabase, userId);
  }
  return new LocalStorageExpenseRepository();
}
