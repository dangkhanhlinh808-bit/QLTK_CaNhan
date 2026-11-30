export type TransactionType = "expense" | "income";

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface Wallet {
  id: string;
  name: string;
  initialBalance: number;
  icon: string;
  color: string;
  isDefault?: boolean;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  categoryId: string;
  walletId: string;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string; // ISO timestamp
  updatedAt: string; // ISO timestamp
}

export interface Budget {
  id: string;
  categoryId: string;
  month: string; // YYYY-MM
  limit: number;
}

export interface AppDataSnapshot {
  version: number;
  categories: Category[];
  wallets: Wallet[];
  transactions: Transaction[];
  budgets: Budget[];
  updatedAt: string;
}

export interface TransactionFilter {
  month?: string; // YYYY-MM or 'all'
  type?: TransactionType | "all";
  categoryId?: string | "all";
  walletId?: string | "all";
  query?: string;
}

export interface CategoryBreakdownItem {
  categoryId: string;
  categoryName: string;
  icon: string;
  color: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface MonthlyStats {
  month: string;
  totalIncome: number;
  totalExpense: number;
  netBalance: number;
  savingsRate: number;
  transactionCount: number;
}

export interface DailySeriesItem {
  day: number;
  label: string;
  income: number;
  expense: number;
}

export interface BudgetStatus {
  budget: Budget;
  category: Category | undefined;
  spent: number;
  remaining: number;
  percentage: number;
  status: "safe" | "warning" | "exceeded";
}

export interface AuthUser {
  id: string;
  displayName: string;
  email?: string;
  mode: "guest" | "cloud";
}
