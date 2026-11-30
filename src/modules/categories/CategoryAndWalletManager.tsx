"use client";

import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import type { TransactionType } from "@/core/types";
import { formatCurrency } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

const CATEGORY_COLORS = [
  "#6366f1",
  "#f97316",
  "#10b981",
  "#ec4899",
  "#3b82f6",
  "#eab308",
  "#8b5cf6",
  "#14b8a6",
];

const CATEGORY_ICONS = ["🏷️", "☕", "🛒", "🚗", "🏠", "🎮", "💼", "💡", "✈️", "🎁"];
const WALLET_ICONS = ["💳", "💵", "🏦", "📱", "🪙", "💎"];

export function CategoryAndWalletManager() {
  const {
    snapshot,
    walletBalances,
    addCategory,
    deleteCategory,
    addWallet,
    deleteWallet,
  } = useExpenseStore();

  const [catName, setCatName] = useState("");
  const [catType, setCatType] = useState<TransactionType>("expense");
  const [catIcon, setCatIcon] = useState("🏷️");
  const [catColor, setCatColor] = useState(CATEGORY_COLORS[0]);

  const [walletName, setWalletName] = useState("");
  const [walletBalanceText, setWalletBalanceText] = useState("0");
  const [walletIcon, setWalletIcon] = useState("💳");

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    await addCategory({
      name: catName,
      type: catType,
      icon: catIcon,
      color: catColor,
    });
    setCatName("");
  };

  const handleAddWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!walletName.trim()) return;
    const balance = Number(walletBalanceText.replace(/[^\d]/g, "")) || 0;
    await addWallet({
      name: walletName,
      initialBalance: balance,
      icon: walletIcon,
      color: "#0ea5e9",
    });
    setWalletName("");
    setWalletBalanceText("0");
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Danh mục & Ví tiền
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Tùy chỉnh danh mục thu chi và các nguồn tiền của bạn
        </p>
      </div>

      {/* Wallets */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Nguồn tiền / Ví
        </h3>

        <form
          onSubmit={handleAddWallet}
          className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Biểu tượng
            </label>
            <select
              value={walletIcon}
              onChange={(e) => setWalletIcon(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            >
              {WALLET_ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Tên ví
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Thẻ tín dụng"
              value={walletName}
              onChange={(e) => setWalletName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Số dư ban đầu
            </label>
            <input
              type="text"
              inputMode="numeric"
              value={walletBalanceText}
              onChange={(e) =>
                setWalletBalanceText(e.target.value.replace(/[^\d]/g, ""))
              }
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Thêm ví
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {walletBalances.map((w) => (
            <div
              key={w.id}
              className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{w.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {w.name}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                    Hiện có: {formatCurrency(w.currentBalance)}
                  </p>
                </div>
              </div>
              {!w.isDefault && (
                <button
                  type="button"
                  onClick={() => void deleteWallet(w.id)}
                  aria-label="Xóa ví"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-4">
        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Danh mục thu chi
        </h3>

        <form
          onSubmit={handleAddCategory}
          className="grid grid-cols-1 sm:grid-cols-5 gap-3 items-end"
        >
          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Loại
            </label>
            <select
              value={catType}
              onChange={(e) => setCatType(e.target.value as TransactionType)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            >
              <option value="expense">Chi tiêu</option>
              <option value="income">Thu nhập</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Icon
            </label>
            <select
              value={catIcon}
              onChange={(e) => setCatIcon(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            >
              {CATEGORY_ICONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Màu
            </label>
            <select
              value={catColor}
              onChange={(e) => setCatColor(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            >
              {CATEGORY_COLORS.map((color) => (
                <option key={color} value={color}>
                  {color}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              Tên danh mục
            </label>
            <input
              type="text"
              placeholder="Ví dụ: Thú cưng"
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1.5 py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Thêm
          </button>
        </form>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {snapshot.categories.map((cat) => (
            <div
              key={cat.id}
              className="flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800"
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">{cat.icon}</span>
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {cat.name}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {cat.type === "income" ? "Thu nhập" : "Chi tiêu"}
                  </p>
                </div>
              </div>
              {!cat.isDefault && (
                <button
                  type="button"
                  onClick={() => void deleteCategory(cat.id)}
                  aria-label="Xóa danh mục"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
