import type { AppDataSnapshot, Category, Transaction, Wallet } from "./types";

export const STORAGE_KEY = "qlct_canhan_snapshot_v1";
export const DATA_SCHEMA_VERSION = 1;

export const DEFAULT_CATEGORIES: Category[] = [
  {
    id: "cat_food",
    name: "Ăn uống",
    type: "expense",
    icon: "🍜",
    color: "#f97316",
    isDefault: true,
  },
  {
    id: "cat_transport",
    name: "Di chuyển",
    type: "expense",
    icon: "🛵",
    color: "#3b82f6",
    isDefault: true,
  },
  {
    id: "cat_shopping",
    name: "Mua sắm",
    type: "expense",
    icon: "🛍️",
    color: "#ec4899",
    isDefault: true,
  },
  {
    id: "cat_bills",
    name: "Hóa đơn & Nhà ở",
    type: "expense",
    icon: "🏠",
    color: "#8b5cf6",
    isDefault: true,
  },
  {
    id: "cat_entertainment",
    name: "Giải trí",
    type: "expense",
    icon: "🎬",
    color: "#14b8a6",
    isDefault: true,
  },
  {
    id: "cat_health",
    name: "Sức khỏe",
    type: "expense",
    icon: "💊",
    color: "#ef4444",
    isDefault: true,
  },
  {
    id: "cat_education",
    name: "Học tập",
    type: "expense",
    icon: "📚",
    color: "#eab308",
    isDefault: true,
  },
  {
    id: "cat_other_expense",
    name: "Chi khác",
    type: "expense",
    icon: "📦",
    color: "#64748b",
    isDefault: true,
  },
  {
    id: "cat_salary",
    name: "Lương",
    type: "income",
    icon: "💰",
    color: "#10b981",
    isDefault: true,
  },
  {
    id: "cat_bonus",
    name: "Thưởng",
    type: "income",
    icon: "🎁",
    color: "#22c55e",
    isDefault: true,
  },
  {
    id: "cat_invest",
    name: "Đầu tư",
    type: "income",
    icon: "📈",
    color: "#06b6d4",
    isDefault: true,
  },
  {
    id: "cat_other_income",
    name: "Thu khác",
    type: "income",
    icon: "✨",
    color: "#84cc16",
    isDefault: true,
  },
];

export const DEFAULT_WALLETS: Wallet[] = [
  {
    id: "wallet_cash",
    name: "Tiền mặt",
    initialBalance: 2000000,
    icon: "💵",
    color: "#10b981",
    isDefault: true,
  },
  {
    id: "wallet_bank",
    name: "Ngân hàng",
    initialBalance: 10000000,
    icon: "🏦",
    color: "#3b82f6",
    isDefault: true,
  },
  {
    id: "wallet_ewallet",
    name: "Ví điện tử",
    initialBalance: 1500000,
    icon: "📱",
    color: "#ec4899",
    isDefault: true,
  },
];

export function createEmptySnapshot(): AppDataSnapshot {
  return {
    version: DATA_SCHEMA_VERSION,
    categories: DEFAULT_CATEGORIES,
    wallets: DEFAULT_WALLETS,
    transactions: [],
    budgets: [],
    updatedAt: "",
  };
}

export function createSampleSnapshot(referenceDate = new Date()): AppDataSnapshot {
  const year = referenceDate.getFullYear();
  const month = String(referenceDate.getMonth() + 1).padStart(2, "0");
  const currentMonth = `${year}-${month}`;
  const dayStr = (day: number) =>
    `${year}-${month}-${String(Math.min(day, 28)).padStart(2, "0")}`;
  const now = referenceDate.toISOString();

  const sampleTransactions: Transaction[] = [
    {
      id: "tx_sample_1",
      type: "income",
      amount: 18000000,
      categoryId: "cat_salary",
      walletId: "wallet_bank",
      date: dayStr(1),
      note: "Lương tháng này",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_2",
      type: "expense",
      amount: 4500000,
      categoryId: "cat_bills",
      walletId: "wallet_bank",
      date: dayStr(3),
      note: "Tiền thuê nhà & điện nước",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_3",
      type: "expense",
      amount: 85000,
      categoryId: "cat_food",
      walletId: "wallet_cash",
      date: dayStr(5),
      note: "Cơm trưa và cà phê",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_4",
      type: "expense",
      amount: 120000,
      categoryId: "cat_transport",
      walletId: "wallet_ewallet",
      date: dayStr(6),
      note: "Đổ xăng xe máy",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_5",
      type: "expense",
      amount: 640000,
      categoryId: "cat_shopping",
      walletId: "wallet_ewallet",
      date: dayStr(8),
      note: "Mua đồ dùng cá nhân",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_6",
      type: "expense",
      amount: 210000,
      categoryId: "cat_entertainment",
      walletId: "wallet_bank",
      date: dayStr(10),
      note: "Xem phim cuối tuần",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_7",
      type: "income",
      amount: 1500000,
      categoryId: "cat_bonus",
      walletId: "wallet_bank",
      date: dayStr(12),
      note: "Thưởng dự án nhỏ",
      createdAt: now,
      updatedAt: now,
    },
    {
      id: "tx_sample_8",
      type: "expense",
      amount: 320000,
      categoryId: "cat_food",
      walletId: "wallet_ewallet",
      date: dayStr(14),
      note: "Đi siêu thị mua thực phẩm",
      createdAt: now,
      updatedAt: now,
    },
  ];

  return {
    version: DATA_SCHEMA_VERSION,
    categories: DEFAULT_CATEGORIES,
    wallets: DEFAULT_WALLETS,
    transactions: sampleTransactions,
    budgets: [
      {
        id: `budget_cat_food_${currentMonth}`,
        categoryId: "cat_food",
        month: currentMonth,
        limit: 3500000,
      },
      {
        id: `budget_cat_bills_${currentMonth}`,
        categoryId: "cat_bills",
        month: currentMonth,
        limit: 5000000,
      },
      {
        id: `budget_cat_shopping_${currentMonth}`,
        categoryId: "cat_shopping",
        month: currentMonth,
        limit: 2000000,
      },
    ],
    updatedAt: now,
  };
}
