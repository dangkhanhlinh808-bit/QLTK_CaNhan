import type {
  Budget,
  BudgetStatus,
  Category,
  CategoryBreakdownItem,
  DailySeriesItem,
  MonthlyStats,
  Transaction,
  TransactionFilter,
  TransactionType,
  Wallet,
} from "../types";

export function filterTransactions(
  transactions: Transaction[],
  filter: TransactionFilter
): Transaction[] {
  const normalizedQuery = filter.query?.trim().toLowerCase() ?? "";

  return transactions
    .filter((tx) => {
      if (filter.month && filter.month !== "all" && !tx.date.startsWith(filter.month)) {
        return false;
      }
      if (filter.type && filter.type !== "all" && tx.type !== filter.type) {
        return false;
      }
      if (filter.categoryId && filter.categoryId !== "all" && tx.categoryId !== filter.categoryId) {
        return false;
      }
      if (filter.walletId && filter.walletId !== "all" && tx.walletId !== filter.walletId) {
        return false;
      }
      if (normalizedQuery && !tx.note.toLowerCase().includes(normalizedQuery)) {
        return false;
      }
      return true;
    })
    .sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function calculateMonthlyStats(
  transactions: Transaction[],
  month: string
): MonthlyStats {
  const monthlyTxs = transactions.filter((tx) => tx.date.startsWith(month));
  let totalIncome = 0;
  let totalExpense = 0;

  for (const tx of monthlyTxs) {
    if (tx.type === "income") {
      totalIncome += tx.amount;
    } else {
      totalExpense += tx.amount;
    }
  }

  const netBalance = totalIncome - totalExpense;
  const savingsRate =
    totalIncome > 0 ? Math.round(((totalIncome - totalExpense) / totalIncome) * 100) : 0;

  return {
    month,
    totalIncome,
    totalExpense,
    netBalance,
    savingsRate,
    transactionCount: monthlyTxs.length,
  };
}

export function calculateWalletBalances(
  wallets: Wallet[],
  transactions: Transaction[]
): Array<Wallet & { currentBalance: number }> {
  const deltaByWallet = new Map<string, number>();

  for (const tx of transactions) {
    const prev = deltaByWallet.get(tx.walletId) ?? 0;
    const signed = tx.type === "income" ? tx.amount : -tx.amount;
    deltaByWallet.set(tx.walletId, prev + signed);
  }

  return wallets.map((wallet) => ({
    ...wallet,
    currentBalance: wallet.initialBalance + (deltaByWallet.get(wallet.id) ?? 0),
  }));
}

export function calculateCategoryBreakdown(
  transactions: Transaction[],
  categories: Category[],
  month: string,
  type: TransactionType = "expense"
): CategoryBreakdownItem[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const totals = new Map<string, { amount: number; count: number }>();

  let grandTotal = 0;
  for (const tx of transactions) {
    if (!tx.date.startsWith(month) || tx.type !== type) continue;
    grandTotal += tx.amount;
    const current = totals.get(tx.categoryId) ?? { amount: 0, count: 0 };
    totals.set(tx.categoryId, {
      amount: current.amount + tx.amount,
      count: current.count + 1,
    });
  }

  const result: CategoryBreakdownItem[] = [];
  for (const [categoryId, stats] of totals.entries()) {
    const category = categoryMap.get(categoryId);
    result.push({
      categoryId,
      categoryName: category?.name ?? "Danh mục đã xóa",
      icon: category?.icon ?? "📌",
      color: category?.color ?? "#64748b",
      amount: stats.amount,
      percentage: grandTotal > 0 ? Math.round((stats.amount / grandTotal) * 100) : 0,
      count: stats.count,
    });
  }

  return result.sort((a, b) => b.amount - a.amount);
}

export function calculateDailySeries(
  transactions: Transaction[],
  month: string
): DailySeriesItem[] {
  const [yearStr, monthStr] = month.split("-");
  const year = Number(yearStr);
  const monthNum = Number(monthStr);
  const daysInMonth =
    year && monthNum ? new Date(year, monthNum, 0).getDate() : 30;

  const series: DailySeriesItem[] = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    label: String(i + 1).padStart(2, "0"),
    income: 0,
    expense: 0,
  }));

  for (const tx of transactions) {
    if (!tx.date.startsWith(month)) continue;
    const day = Number(tx.date.slice(8, 10));
    if (day >= 1 && day <= daysInMonth) {
      if (tx.type === "income") {
        series[day - 1].income += tx.amount;
      } else {
        series[day - 1].expense += tx.amount;
      }
    }
  }

  return series;
}

export function calculateBudgetStatuses(
  budgets: Budget[],
  transactions: Transaction[],
  categories: Category[],
  month: string
): BudgetStatus[] {
  const categoryMap = new Map(categories.map((c) => [c.id, c]));
  const spentByCategory = new Map<string, number>();

  for (const tx of transactions) {
    if (!tx.date.startsWith(month) || tx.type !== "expense") continue;
    spentByCategory.set(
      tx.categoryId,
      (spentByCategory.get(tx.categoryId) ?? 0) + tx.amount
    );
  }

  return budgets
    .filter((b) => b.month === month)
    .map((budget) => {
      const spent = spentByCategory.get(budget.categoryId) ?? 0;
      const remaining = budget.limit - spent;
      const percentage =
        budget.limit > 0 ? Math.round((spent / budget.limit) * 100) : 0;
      const status: BudgetStatus["status"] =
        percentage >= 100 ? "exceeded" : percentage >= 80 ? "warning" : "safe";

      return {
        budget,
        category: categoryMap.get(budget.categoryId),
        spent,
        remaining,
        percentage,
        status,
      };
    })
    .sort((a, b) => b.percentage - a.percentage);
}

export function buildTransactionsCsv(
  transactions: Transaction[],
  categories: Category[],
  wallets: Wallet[]
): string {
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));
  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));

  const escapeCsv = (value: string) => {
    const safe = value.replace(/"/g, '""');
    return `"${safe}"`;
  };

  const header = ["Ngày", "Loại", "Danh mục", "Ví", "Số tiền (VND)", "Ghi chú"];
  const rows = transactions.map((tx) => [
    escapeCsv(tx.date),
    escapeCsv(tx.type === "income" ? "Thu nhập" : "Chi tiêu"),
    escapeCsv(categoryMap.get(tx.categoryId) ?? "Khác"),
    escapeCsv(walletMap.get(tx.walletId) ?? "Khác"),
    String(tx.amount),
    escapeCsv(tx.note),
  ]);

  return "\uFEFF" + [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
}
