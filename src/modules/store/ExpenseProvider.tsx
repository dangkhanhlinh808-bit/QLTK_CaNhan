"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { createEmptySnapshot, STORAGE_KEY } from "@/core/constants";
import { createExpenseRepository } from "@/core/repositories/storage";
import {
  calculateBudgetStatuses,
  calculateCategoryBreakdown,
  calculateDailySeries,
  calculateMonthlyStats,
  calculateWalletBalances,
} from "@/core/services/analytics";
import type {
  AppDataSnapshot,
  Budget,
  BudgetStatus,
  Category,
  CategoryBreakdownItem,
  DailySeriesItem,
  MonthlyStats,
  Transaction,
  TransactionType,
  Wallet,
} from "@/core/types";
import { generateId, getCurrentMonthKey } from "@/core/utils/format";
import { createSupabaseBrowserClient } from "@/core/supabase/browser";
import type { User } from "@supabase/supabase-js";

export type AppTab = "dashboard" | "transactions" | "budgets" | "categories" | "settings";

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  categoryId: string;
  walletId: string;
  date: string;
  note: string;
}

interface ToastMessage {
  id: number;
  text: string;
  tone: "success" | "error" | "info";
}

interface ExpenseContextValue {
  snapshot: AppDataSnapshot;
  isReady: boolean;
  storageMode: "local" | "cloud";
  authUser: User | null;
  signUpWithEmail: (email: string, password: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  migrateLocalToCloud: () => Promise<void>;
  selectedMonth: string;
  setSelectedMonth: (month: string) => void;
  activeTab: AppTab;
  setActiveTab: (tab: AppTab) => void;
  monthlyStats: MonthlyStats;
  walletBalances: Array<Wallet & { currentBalance: number }>;
  totalBalance: number;
  expenseBreakdown: CategoryBreakdownItem[];
  dailySeries: DailySeriesItem[];
  budgetStatuses: BudgetStatus[];
  toast: ToastMessage | null;
  notify: (text: string, tone?: ToastMessage["tone"]) => void;
  addTransaction: (input: TransactionInput) => Promise<void>;
  updateTransaction: (id: string, input: TransactionInput) => Promise<void>;
  deleteTransaction: (id: string) => Promise<void>;
  upsertBudget: (categoryId: string, month: string, limit: number) => Promise<void>;
  deleteBudget: (budgetId: string) => Promise<void>;
  addCategory: (input: Omit<Category, "id" | "isDefault">) => Promise<void>;
  deleteCategory: (categoryId: string) => Promise<void>;
  addWallet: (input: Omit<Wallet, "id" | "isDefault">) => Promise<void>;
  updateWallet: (
    walletId: string,
    updates: { name?: string; icon?: string; targetCurrentBalance?: number }
  ) => Promise<void>;
  deleteWallet: (walletId: string) => Promise<void>;
  exportSnapshotJson: () => string;
  importSnapshotJson: (rawJson: string) => Promise<void>;
  resetToSample: () => Promise<void>;
  resetToEmpty: () => Promise<void>;
}

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createSupabaseBrowserClient(), []);
  const [authUser, setAuthUser] = useState<User | null>(null);
  const repository = useMemo(() => createExpenseRepository(authUser?.id), [authUser?.id]);
  const [snapshot, setSnapshot] = useState<AppDataSnapshot>(() => createEmptySnapshot());
  const [isReady, setIsReady] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState("");
  const [activeTab, setActiveTab] = useState<AppTab>("dashboard");
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const notify = useCallback((text: string, tone: ToastMessage["tone"] = "success") => {
    setToast({ id: Date.now(), text, tone });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let active = true;
    repository.loadSnapshot().then((loaded) => {
      if (!active) return;
      setSnapshot(loaded);
      setSelectedMonth((prev) => prev || getCurrentMonthKey());
      setIsReady(true);
    });
    return () => {
      active = false;
    };
  }, [repository]);

  const persistSnapshot = useCallback(
    async (updater: (prev: AppDataSnapshot) => AppDataSnapshot) => {
      setSnapshot((prev) => {
        const next = updater(prev);
        void repository.saveSnapshot(next);
        return next;
      });
    },
    [repository]
  );

  const addTransaction = useCallback(
    async (input: TransactionInput) => {
      const now = new Date().toISOString();
      const newTx: Transaction = {
        id: generateId("tx"),
        type: input.type,
        amount: Math.max(0, Math.round(input.amount)),
        categoryId: input.categoryId,
        walletId: input.walletId,
        date: input.date,
        note: input.note.trim(),
        createdAt: now,
        updatedAt: now,
      };
      await persistSnapshot((prev) => ({
        ...prev,
        transactions: [newTx, ...prev.transactions],
      }));
      notify("Đã lưu giao dịch mới");
    },
    [notify, persistSnapshot]
  );

  const updateTransaction = useCallback(
    async (id: string, input: TransactionInput) => {
      const now = new Date().toISOString();
      await persistSnapshot((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === id
            ? {
                ...tx,
                type: input.type,
                amount: Math.max(0, Math.round(input.amount)),
                categoryId: input.categoryId,
                walletId: input.walletId,
                date: input.date,
                note: input.note.trim(),
                updatedAt: now,
              }
            : tx
        ),
      }));
      notify("Đã cập nhật giao dịch");
    },
    [notify, persistSnapshot]
  );

  const deleteTransaction = useCallback(
    async (id: string) => {
      await persistSnapshot((prev) => ({
        ...prev,
        transactions: prev.transactions.filter((tx) => tx.id !== id),
      }));
      notify("Đã xóa giao dịch", "info");
    },
    [notify, persistSnapshot]
  );

  const upsertBudget = useCallback(
    async (categoryId: string, month: string, limit: number) => {
      const cleanLimit = Math.max(0, Math.round(limit));
      await persistSnapshot((prev) => {
        const existingIndex = prev.budgets.findIndex(
          (b) => b.categoryId === categoryId && b.month === month
        );
        if (existingIndex >= 0) {
          const updated = [...prev.budgets];
          updated[existingIndex] = {
            ...updated[existingIndex],
            limit: cleanLimit,
          };
          return { ...prev, budgets: updated };
        }
        const nextBudget: Budget = {
          id: generateId("budget"),
          categoryId,
          month,
          limit: cleanLimit,
        };
        return { ...prev, budgets: [...prev.budgets, nextBudget] };
      });
      notify("Đã lưu hạn mức ngân sách");
    },
    [notify, persistSnapshot]
  );

  const deleteBudget = useCallback(
    async (budgetId: string) => {
      await persistSnapshot((prev) => ({
        ...prev,
        budgets: prev.budgets.filter((b) => b.id !== budgetId),
      }));
      notify("Đã xóa ngân sách", "info");
    },
    [notify, persistSnapshot]
  );

  const addCategory = useCallback(
    async (input: Omit<Category, "id" | "isDefault">) => {
      const newCategory: Category = {
        id: generateId("cat"),
        name: input.name.trim(),
        type: input.type,
        icon: input.icon || "🏷️",
        color: input.color || "#6366f1",
        isDefault: false,
      };
      await persistSnapshot((prev) => ({
        ...prev,
        categories: [...prev.categories, newCategory],
      }));
      notify("Đã thêm danh mục mới");
    },
    [notify, persistSnapshot]
  );

  const deleteCategory = useCallback(
    async (categoryId: string) => {
      const target = snapshot.categories.find((c) => c.id === categoryId);
      if (!target) return;
      if (target.isDefault) {
        notify("Không thể xóa danh mục mặc định", "error");
        return;
      }
      const inUse = snapshot.transactions.some((tx) => tx.categoryId === categoryId);
      if (inUse) {
        notify("Danh mục đang có giao dịch, hãy đổi hoặc xóa giao dịch trước", "error");
        return;
      }
      await persistSnapshot((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
        budgets: prev.budgets.filter((b) => b.categoryId !== categoryId),
      }));
      notify("Đã xóa danh mục", "info");
    },
    [notify, persistSnapshot, snapshot.categories, snapshot.transactions]
  );

  const addWallet = useCallback(
    async (input: Omit<Wallet, "id" | "isDefault">) => {
      const newWallet: Wallet = {
        id: generateId("wallet"),
        name: input.name.trim(),
        initialBalance: Math.round(input.initialBalance),
        icon: input.icon || "💳",
        color: input.color || "#0ea5e9",
        isDefault: false,
      };
      await persistSnapshot((prev) => ({
        ...prev,
        wallets: [...prev.wallets, newWallet],
      }));
      notify("Đã thêm ví mới");
    },
    [notify, persistSnapshot]
  );

  const updateWallet = useCallback(
    async (
      walletId: string,
      updates: { name?: string; icon?: string; targetCurrentBalance?: number }
    ) => {
      await persistSnapshot((prev) => {
        const txDelta = prev.transactions.reduce((sum, tx) => {
          if (tx.walletId !== walletId) return sum;
          return sum + (tx.type === "income" ? tx.amount : -tx.amount);
        }, 0);

        return {
          ...prev,
          wallets: prev.wallets.map((w) => {
            if (w.id !== walletId) return w;
            const nextInitialBalance =
              updates.targetCurrentBalance !== undefined
                ? Math.round(updates.targetCurrentBalance) - txDelta
                : w.initialBalance;

            return {
              ...w,
              name: updates.name !== undefined ? updates.name.trim() || w.name : w.name,
              icon: updates.icon !== undefined ? updates.icon : w.icon,
              initialBalance: nextInitialBalance,
            };
          }),
        };
      });
      notify("Đã cập nhật số dư ví");
    },
    [notify, persistSnapshot]
  );

  const deleteWallet = useCallback(
    async (walletId: string) => {
      const target = snapshot.wallets.find((w) => w.id === walletId);
      if (!target) return;
      if (target.isDefault) {
        notify("Không thể xóa ví mặc định", "error");
        return;
      }
      const inUse = snapshot.transactions.some((tx) => tx.walletId === walletId);
      if (inUse) {
        notify("Ví đang có giao dịch, không thể xóa", "error");
        return;
      }
      await persistSnapshot((prev) => ({
        ...prev,
        wallets: prev.wallets.filter((w) => w.id !== walletId),
      }));
      notify("Đã xóa ví", "info");
    },
    [notify, persistSnapshot, snapshot.transactions, snapshot.wallets]
  );

  const exportSnapshotJson = useCallback(() => {
    return JSON.stringify(snapshot, null, 2);
  }, [snapshot]);

  const importSnapshotJson = useCallback(
    async (rawJson: string) => {
      const parsed = repository.parseImportedJson(rawJson);
      const saved = await repository.saveSnapshot(parsed);
      setSnapshot(saved);
      notify("Đã khôi phục dữ liệu từ bản sao lưu");
    },
    [notify, repository]
  );

  const resetToSample = useCallback(async () => {
    const sample = await repository.resetToSample();
    setSnapshot(sample);
    notify("Đã tải lại dữ liệu mẫu");
  }, [notify, repository]);

  const resetToEmpty = useCallback(async () => {
    const empty = await repository.resetToEmpty();
    setSnapshot(empty);
    notify("Đã xóa toàn bộ giao dịch", "info");
  }, [notify, repository]);

  const monthlyStats = useMemo(
    () => calculateMonthlyStats(snapshot.transactions, selectedMonth),
    [snapshot.transactions, selectedMonth]
  );

  const walletBalances = useMemo(
    () => calculateWalletBalances(snapshot.wallets, snapshot.transactions),
    [snapshot.wallets, snapshot.transactions]
  );

  const totalBalance = useMemo(
    () => walletBalances.reduce((sum, w) => sum + w.currentBalance, 0),
    [walletBalances]
  );

  const expenseBreakdown = useMemo(
    () =>
      calculateCategoryBreakdown(
        snapshot.transactions,
        snapshot.categories,
        selectedMonth,
        "expense"
      ),
    [snapshot.transactions, snapshot.categories, selectedMonth]
  );

  const dailySeries = useMemo(
    () => calculateDailySeries(snapshot.transactions, selectedMonth),
    [snapshot.transactions, selectedMonth]
  );

  const budgetStatuses = useMemo(
    () =>
      calculateBudgetStatuses(
        snapshot.budgets,
        snapshot.transactions,
        snapshot.categories,
        selectedMonth
      ),
    [snapshot.budgets, snapshot.transactions, snapshot.categories, selectedMonth]
  );

  useEffect(() => {
    if (!supabase) {
      return;
    }

    void supabase.auth.getSession().then(({ data }) => {
      setAuthUser(data.session?.user ?? null);
    });

    const { data: authListener } = supabase.auth.onAuthStateChange((_, session) => {
      setAuthUser(session?.user ?? null);
    });

    return () => authListener.subscription.unsubscribe();
  }, [supabase]);

  const signUpWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) throw new Error("Chưa cấu hình Supabase.");
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) throw error;
      notify("Đã đăng ký tài khoản. Hãy kiểm tra email nếu dự án yêu cầu xác nhận.");
    },
    [notify, supabase]
  );

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      if (!supabase) throw new Error("Chưa cấu hình Supabase.");
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      notify("Đã đăng nhập");
    },
    [notify, supabase]
  );

  const signOut = useCallback(async () => {
    if (!supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    notify("Đã đăng xuất", "info");
  }, [notify, supabase]);

  const migrateLocalToCloud = useCallback(async () => {
    if (!authUser) throw new Error("Hãy đăng nhập trước khi di chuyển dữ liệu.");

    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) throw new Error("Không tìm thấy dữ liệu cục bộ để di chuyển.");

    const localSnapshot = repository.parseImportedJson(raw);
    await repository.saveSnapshot(localSnapshot);
    setSnapshot(localSnapshot);
    notify("Đã di chuyển dữ liệu cục bộ lên đám mây");
  }, [authUser, notify, repository]);

  const value: ExpenseContextValue = {
    snapshot,
    isReady,
    storageMode: repository.mode,
    authUser,
    signUpWithEmail,
    signInWithEmail,
    signOut,
    migrateLocalToCloud,
    selectedMonth,
    setSelectedMonth,
    activeTab,
    setActiveTab,
    monthlyStats,
    walletBalances,
    totalBalance,
    expenseBreakdown,
    dailySeries,
    budgetStatuses,
    toast,
    notify,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    upsertBudget,
    deleteBudget,
    addCategory,
    deleteCategory,
    addWallet,
    updateWallet,
    deleteWallet,
    exportSnapshotJson,
    importSnapshotJson,
    resetToSample,
    resetToEmpty,
  };

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

export function useExpenseStore(): ExpenseContextValue {
  const ctx = useContext(ExpenseContext);
  if (!ctx) {
    throw new Error("useExpenseStore must be used inside ExpenseProvider");
  }
  return ctx;
}
