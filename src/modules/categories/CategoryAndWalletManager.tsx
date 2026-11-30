"use client";

import React, { useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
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
    updateWallet,
    deleteWallet,
  } = useExpenseStore();

  const [catName, setCatName] = useState("");
  const [catType, setCatType] = useState<TransactionType>("expense");
  const [catIcon, setCatIcon] = useState("🏷️");
  const [catColor, setCatColor] = useState(CATEGORY_COLORS[0]);

  const [walletName, setWalletName] = useState("");
  const [walletBalanceText, setWalletBalanceText] = useState("0");
  const [walletIcon, setWalletIcon] = useState("💳");

  const [editingWalletId, setEditingWalletId] = useState<string | null>(null);
  const [editWalletName, setEditWalletName] = useState("");
  const [editWalletIcon, setEditWalletIcon] = useState("💳");
  const [editWalletBalanceText, setEditWalletBalanceText] = useState("0");

  const startEditingWallet = (wallet: (typeof walletBalances)[number]) => {
    setEditingWalletId(wallet.id);
    setEditWalletName(wallet.name);
    setEditWalletIcon(wallet.icon);
    setEditWalletBalanceText(String(wallet.currentBalance));
  };

  const handleSaveWalletEdit = async (walletId: string) => {
    const cleanText = editWalletBalanceText.trim();
    const isNegative = cleanText.startsWith("-");
    const digits = cleanText.replace(/[^\d]/g, "");
    const numericValue = digits ? Number(digits) * (isNegative ? -1 : 1) : 0;

    await updateWallet(walletId, {
      name: editWalletName,
      icon: editWalletIcon,
      targetCurrentBalance: numericValue,
    });
    setEditingWalletId(null);
  };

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
          {walletBalances.map((w) => {
            const isEditing = editingWalletId === w.id;
            const iconOptions = WALLET_ICONS.includes(w.icon)
              ? WALLET_ICONS
              : [w.icon, ...WALLET_ICONS];

            if (isEditing) {
              return (
                <div
                  key={w.id}
                  className="p-3.5 rounded-xl border-2 border-indigo-500 bg-indigo-50/40 dark:bg-indigo-950/20 space-y-2.5"
                >
                  <div className="flex gap-2">
                    <select
                      value={editWalletIcon}
                      onChange={(e) => setEditWalletIcon(e.target.value)}
                      aria-label="Biểu tượng ví"
                      className="px-2 py-1.5 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    >
                      {iconOptions.map((icon) => (
                        <option key={icon} value={icon}>
                          {icon}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={editWalletName}
                      onChange={(e) => setEditWalletName(e.target.value)}
                      placeholder="Tên ví"
                      className="flex-1 min-w-0 px-2.5 py-1.5 text-sm font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                      Số dư hiện tại (VND)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={(() => {
                        const neg = editWalletBalanceText.startsWith("-");
                        const digits = editWalletBalanceText.replace(/[^\d]/g, "");
                        if (!digits) return neg ? "-" : "";
                        const formatted = new Intl.NumberFormat("vi-VN").format(
                          Number(digits)
                        );
                        return neg ? `-${formatted}` : formatted;
                      })()}
                      onChange={(e) => {
                        const raw = e.target.value;
                        const neg = raw.startsWith("-");
                        const digits = raw.replace(/[^\d]/g, "");
                        setEditWalletBalanceText(neg ? `-${digits}` : digits);
                      }}
                      className="w-full px-2.5 py-1.5 text-sm font-bold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 tabular-nums"
                      autoFocus
                    />
                  </div>

                  <div className="flex items-center justify-end gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setEditingWalletId(null)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800"
                    >
                      <X className="w-3.5 h-3.5" /> Hủy
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleSaveWalletEdit(w.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white"
                    >
                      <Check className="w-3.5 h-3.5" /> Lưu
                    </button>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={w.id}
                className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/30"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="text-2xl shrink-0">{w.icon}</span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {w.name}
                    </p>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
                      Hiện có: {formatCurrency(w.currentBalance)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEditingWallet(w)}
                    aria-label={`Chỉnh sửa ví ${w.name}`}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  {!w.isDefault && (
                    <button
                      type="button"
                      onClick={() => void deleteWallet(w.id)}
                      aria-label={`Xóa ví ${w.name}`}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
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
