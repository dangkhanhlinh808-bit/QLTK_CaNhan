import assert from "node:assert/strict";
import test from "node:test";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_WALLETS,
} from "../constants";
import {
  buildTransactionsCsv,
  calculateBudgetStatuses,
  calculateCategoryBreakdown,
  calculateDailySeries,
  calculateMonthlyStats,
  calculateWalletBalances,
  filterTransactions,
} from "../services/analytics";
import { LocalStorageExpenseRepository } from "../repositories/storage";
import type { Budget, Transaction } from "../types";

const sampleTransactions: Transaction[] = [
  {
    id: "t1",
    type: "income",
    amount: 10_000_000,
    categoryId: "cat_salary",
    walletId: "wallet_bank",
    date: "2026-11-01",
    note: "Lương tháng 11",
    createdAt: "2026-11-01T08:00:00Z",
    updatedAt: "2026-11-01T08:00:00Z",
  },
  {
    id: "t2",
    type: "expense",
    amount: 2_500_000,
    categoryId: "cat_food",
    walletId: "wallet_cash",
    date: "2026-11-05",
    note: "Ăn uống tuần 1",
    createdAt: "2026-11-05T12:00:00Z",
    updatedAt: "2026-11-05T12:00:00Z",
  },
  {
    id: "t3",
    type: "expense",
    amount: 1_500_000,
    categoryId: "cat_shopping",
    walletId: "wallet_ewallet",
    date: "2026-11-10",
    note: "Mua quần áo",
    createdAt: "2026-11-10T18:00:00Z",
    updatedAt: "2026-11-10T18:00:00Z",
  },
  {
    id: "t4",
    type: "expense",
    amount: 500_000,
    categoryId: "cat_food",
    walletId: "wallet_cash",
    date: "2026-10-20",
    note: "Tháng trước",
    createdAt: "2026-10-20T18:00:00Z",
    updatedAt: "2026-10-20T18:00:00Z",
  },
];

test("calculateMonthlyStats computes income, expense, net, and savingsRate", () => {
  const stats = calculateMonthlyStats(sampleTransactions, "2026-11");
  assert.equal(stats.totalIncome, 10_000_000);
  assert.equal(stats.totalExpense, 4_000_000);
  assert.equal(stats.netBalance, 6_000_000);
  assert.equal(stats.savingsRate, 60);
  assert.equal(stats.transactionCount, 3);
});

test("calculateWalletBalances adjusts initial balances across transactions", () => {
  const balances = calculateWalletBalances(DEFAULT_WALLETS, sampleTransactions);
  const bank = balances.find((w) => w.id === "wallet_bank");
  const cash = balances.find((w) => w.id === "wallet_cash");
  const ewallet = balances.find((w) => w.id === "wallet_ewallet");

  assert.equal(bank?.currentBalance, 20_000_000);
  assert.equal(cash?.currentBalance, -1_000_000);
  assert.equal(ewallet?.currentBalance, 0);
});

test("calculateCategoryBreakdown sorts descending and computes percentages", () => {
  const breakdown = calculateCategoryBreakdown(
    sampleTransactions,
    DEFAULT_CATEGORIES,
    "2026-11",
    "expense"
  );
  assert.equal(breakdown.length, 2);
  assert.equal(breakdown[0].categoryId, "cat_food");
  assert.equal(breakdown[0].percentage, 63);
  assert.equal(breakdown[1].categoryId, "cat_shopping");
  assert.equal(breakdown[1].percentage, 38);
});

test("calculateBudgetStatuses flags safe, warning, and exceeded statuses", () => {
  const budgets: Budget[] = [
    { id: "b1", categoryId: "cat_food", month: "2026-11", limit: 2_000_000 },
    { id: "b2", categoryId: "cat_shopping", month: "2026-11", limit: 1_800_000 },
  ];
  const statuses = calculateBudgetStatuses(
    budgets,
    sampleTransactions,
    DEFAULT_CATEGORIES,
    "2026-11"
  );
  assert.equal(statuses[0].status, "exceeded");
  assert.equal(statuses[0].remaining, -500_000);
  assert.equal(statuses[1].status, "warning");
});

test("filterTransactions filters by month, type, and search query", () => {
  const res = filterTransactions(sampleTransactions, {
    month: "2026-11",
    type: "expense",
    query: "quần áo",
  });
  assert.equal(res.length, 1);
  assert.equal(res[0].id, "t3");
});

test("calculateDailySeries generates 30 days for November 2026", () => {
  const series = calculateDailySeries(sampleTransactions, "2026-11");
  assert.equal(series.length, 30);
  assert.equal(series[0].income, 10_000_000);
  assert.equal(series[4].expense, 2_500_000);
});

test("buildTransactionsCsv outputs BOM and escaped Vietnamese columns", () => {
  const csv = buildTransactionsCsv(
    [sampleTransactions[0]],
    DEFAULT_CATEGORIES,
    DEFAULT_WALLETS
  );
  assert.ok(csv.startsWith("\uFEFFNgày,Loại,Danh mục,Ví,Số tiền (VND),Ghi chú"));
  assert.ok(csv.includes('"Lương tháng 11"'));
});

test("LocalStorageExpenseRepository.parseImportedJson validates backup shape", () => {
  const repo = new LocalStorageExpenseRepository();
  assert.throws(() => repo.parseImportedJson('{"hello":"world"}'));
  const valid = repo.parseImportedJson(
    JSON.stringify({ version: 1, transactions: [sampleTransactions[0]] })
  );
  assert.equal(valid.transactions.length, 1);
});
