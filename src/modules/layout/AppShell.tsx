"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  CloudOff,
  FolderKanban,
  LayoutDashboard,
  ListOrdered,
  PiggyBank,
  Plus,
  Settings2,
} from "lucide-react";
import type { Transaction } from "@/core/types";
import { formatMonthLabel, shiftMonthKey } from "@/core/utils/format";
import { BudgetManager } from "@/modules/budgets/BudgetManager";
import { CategoryAndWalletManager } from "@/modules/categories/CategoryAndWalletManager";
import { RecentTransactions } from "@/modules/dashboard/RecentTransactions";
import { SpendingChart } from "@/modules/dashboard/SpendingChart";
import { SummaryCards } from "@/modules/dashboard/SummaryCards";
import { DataBackupPanel } from "@/modules/settings/DataBackupPanel";
import { type AppTab, useExpenseStore } from "@/modules/store/ExpenseProvider";
import { TransactionFormModal } from "@/modules/transactions/TransactionFormModal";
import { TransactionList } from "@/modules/transactions/TransactionList";

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "dashboard", label: "Tổng quan", shortLabel: "Tổng quan", icon: LayoutDashboard },
  { id: "transactions", label: "Giao dịch", shortLabel: "Giao dịch", icon: ListOrdered },
  { id: "budgets", label: "Ngân sách", shortLabel: "Ngân sách", icon: PiggyBank },
  { id: "categories", label: "Danh mục & Ví", shortLabel: "Ví & Mục", icon: FolderKanban },
  { id: "settings", label: "Sao lưu & Cloud", shortLabel: "Sao lưu", icon: Settings2 },
];

export function AppShell() {
  const {
    isReady,
    activeTab,
    setActiveTab,
    selectedMonth,
    setSelectedMonth,
    toast,
  } = useExpenseStore();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);

  const openNewTransaction = () => {
    setEditingTx(null);
    setModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 justify-between z-20">
        <div className="space-y-6">
          <div className="px-2 pt-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-lg shadow-sm">
                ₫
              </div>
              <div>
                <h1 className="text-base font-bold leading-tight">Ví Cá Nhân</h1>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Quản lý chi tiêu thông minh
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={openNewTransaction}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <Plus className="w-4 h-4" />
            Thêm giao dịch
          </button>

          <nav className="space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                    active
                      ? "bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300"
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 text-xs text-slate-500 dark:text-slate-400 space-y-1">
          <div className="flex items-center gap-1.5 font-medium text-slate-700 dark:text-slate-300">
            <CloudOff className="w-3.5 h-3.5 text-amber-500" />
            <span>Lưu trữ cục bộ</span>
          </div>
          <p className="text-[11px] leading-relaxed">
            Sẵn sàng tích hợp Đăng nhập & Cloud Sync ở phiên bản tiếp theo.
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 md:pl-64 flex flex-col min-h-screen pb-24 md:pb-8">
        {/* Top Bar (Desktop + Mobile) */}
        <header className="sticky top-0 z-10 bg-slate-50/90 dark:bg-slate-950/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 md:hidden">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-base">
                ₫
              </div>
              <span className="font-bold text-sm">Ví Cá Nhân</span>
            </div>

            <div className="hidden md:block">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
                {NAV_ITEMS.find((n) => n.id === activeTab)?.label}
              </span>
            </div>

            {/* Month Switcher */}
            {selectedMonth ? (
              <div className="flex items-center gap-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-1.5 py-1 shadow-2xs">
                <button
                  type="button"
                  onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, -1))}
                  aria-label="Tháng trước"
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="px-2 text-xs sm:text-sm font-semibold min-w-[104px] text-center tabular-nums">
                  {formatMonthLabel(selectedMonth)}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedMonth(shiftMonthKey(selectedMonth, 1))}
                  aria-label="Tháng sau"
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="h-9 w-36 rounded-xl bg-slate-200/70 dark:bg-slate-800 animate-pulse" />
            )}
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 px-4 sm:px-6 py-5 max-w-6xl w-full mx-auto">
          {!isReady ? (
            <div className="py-20 text-center text-sm text-slate-400">
              Đang tải dữ liệu...
            </div>
          ) : (
            <>
              {activeTab === "dashboard" && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                        Tổng quan tài chính
                      </h2>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        Tình hình thu chi và ngân sách trong {formatMonthLabel(selectedMonth)}
                      </p>
                    </div>
                  </div>
                  <SummaryCards />
                  <SpendingChart />
                  <RecentTransactions onEdit={openEditTransaction} />
                </div>
              )}

              {activeTab === "transactions" && (
                <TransactionList
                  onAddNew={openNewTransaction}
                  onEdit={openEditTransaction}
                />
              )}

              {activeTab === "budgets" && <BudgetManager />}
              {activeTab === "categories" && <CategoryAndWalletManager />}
              {activeTab === "settings" && <DataBackupPanel />}
            </>
          )}
        </main>
      </div>

      {/* Mobile Floating Add Button */}
      <button
        type="button"
        onClick={openNewTransaction}
        aria-label="Thêm giao dịch mới"
        className="md:hidden fixed right-4 bottom-20 z-30 w-13 h-13 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg flex items-center justify-center active:scale-95 transition-transform"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 text-[11px] font-medium transition-colors ${
                  active
                    ? "text-indigo-600 dark:text-indigo-400"
                    : "text-slate-500 dark:text-slate-400"
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="truncate max-w-full">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-16 right-4 z-50 px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold text-white bg-slate-900 dark:bg-indigo-600 border border-white/10">
          {toast.text}
        </div>
      )}

      {/* Create / Edit Transaction Modal */}
      <TransactionFormModal
        open={modalOpen}
        editingTransaction={editingTx}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
