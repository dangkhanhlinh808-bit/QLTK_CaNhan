"use client";

import React, { useRef, useState } from "react";
import {
  Cloud,
  Database,
  Download,
  FileSpreadsheet,
  RotateCcw,
  Trash2,
  Upload,
} from "lucide-react";
import { buildTransactionsCsv } from "@/core/services/analytics";
import { getTodayDateString } from "@/core/utils/format";
import { useExpenseStore } from "@/modules/store/ExpenseProvider";

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function DataBackupPanel() {
  const {
    snapshot,
    storageMode,
    authUser,
    signUpWithEmail,
    signInWithEmail,
    signOut,
    migrateLocalToCloud,
    exportSnapshotJson,
    importSnapshotJson,
    resetToSample,
    resetToEmpty,
    notify,
  } = useExpenseStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isMigrating, setIsMigrating] = useState(false);
  const [isAuthBusy, setIsAuthBusy] = useState(false);

  const handleExportJson = () => {
    const json = exportSnapshotJson();
    triggerDownload(
      `qlct-backup-${getTodayDateString()}.json`,
      json,
      "application/json"
    );
    notify("Đã tải xuống file sao lưu JSON");
  };

  const handleExportCsv = () => {
    const csv = buildTransactionsCsv(
      snapshot.transactions,
      snapshot.categories,
      snapshot.wallets
    );
    triggerDownload(
      `qlct-giao-dich-${getTodayDateString()}.csv`,
      csv,
      "text/csv;charset=utf-8;"
    );
    notify("Đã xuất bảng tính CSV");
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      await importSnapshotJson(text);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : "Không thể đọc file sao lưu",
        "error"
      );
    } finally {
      e.target.value = "";
    }
  };

  const handleSignIn = async () => {
    setIsAuthBusy(true);
    try {
      await signInWithEmail(email.trim(), password);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể đăng nhập", "error");
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleSignUp = async () => {
    setIsAuthBusy(true);
    try {
      await signUpWithEmail(email.trim(), password);
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể đăng ký", "error");
    } finally {
      setIsAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể đăng xuất", "error");
    }
  };

  const handleCloudMigration = async () => {
    setIsMigrating(true);
    try {
      await migrateLocalToCloud();
    } catch (error) {
      notify(error instanceof Error ? error.message : "Không thể di chuyển dữ liệu", "error");
    } finally {
      setIsMigrating(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Sao lưu & Kiến trúc Cloud
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Quản lý dữ liệu cục bộ, xuất nhập file và sẵn sàng nâng cấp đồng bộ đám mây
        </p>
      </div>

      {/* Account Controls and Migration Guidance */}
      <div className="rounded-2xl bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-5 space-y-4 shadow-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cloud className="w-5 h-5 text-indigo-300" />
            <h3 className="text-base font-semibold">
              Trạng thái lưu trữ: {storageMode === "local" ? "Cục bộ (Trình duyệt)" : "Cloud cá nhân"}
            </h3>
          </div>
          <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/30 text-indigo-200 border border-indigo-400/30">
            Supabase
          </span>
        </div>

        {authUser ? (
          <div className="space-y-3">
            <p className="text-sm text-slate-200">Đang đăng nhập: <strong>{authUser.email}</strong></p>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={handleCloudMigration} disabled={isMigrating}
                className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold disabled:opacity-60">
                {isMigrating ? "Đang đồng bộ..." : "Lưu dữ liệu hiện tại lên Cloud"}
              </button>
              <button type="button" onClick={handleSignOut}
                className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold">
                Đăng xuất
              </button>
            </div>
          </div>
        ) : (
          <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto_auto] sm:items-center">
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Email"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none placeholder:text-slate-400" />
            <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Mật khẩu"
              className="w-full rounded-xl border border-white/15 bg-white/10 px-3 py-2 text-sm outline-none placeholder:text-slate-400" />
            <button type="button" onClick={handleSignIn} disabled={isAuthBusy || !email || password.length < 6}
              className="rounded-xl bg-indigo-500 hover:bg-indigo-600 px-3.5 py-2 text-xs font-semibold disabled:opacity-50">
              Đăng nhập
            </button>
            <button type="button" onClick={handleSignUp} disabled={isAuthBusy || !email || password.length < 6}
              className="rounded-xl border border-white/20 px-3.5 py-2 text-xs font-semibold hover:bg-white/10 disabled:opacity-50">
              Tạo tài khoản
            </button>
          </div>
        )}
        <p className="text-xs text-slate-300 leading-relaxed">
          Sau khi đăng nhập, dữ liệu chỉ thuộc tài khoản của bạn. Hãy bật xác minh email và áp dụng migration để bảo vệ dữ liệu.
        </p>
      </div>

      {/* Export / Import */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100 font-semibold">
            <Database className="w-4 h-4 text-indigo-600" />
            <span>Sao lưu & Khôi phục dữ liệu</span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Xuất file JSON để chuyển dữ liệu giữa máy tính và điện thoại trước khi có tính năng đồng bộ Cloud.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" /> Xuất JSON
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              <FileSpreadsheet className="w-4 h-4" /> Xuất CSV (Excel)
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              <Upload className="w-4 h-4" /> Nhập JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Quản lý dữ liệu khởi tạo
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Bạn có thể nạp lại bộ dữ liệu mẫu để trải nghiệm nhanh hoặc xóa trắng để bắt đầu ghi chép thực tế.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => void resetToSample()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold"
            >
              <RotateCcw className="w-4 h-4" /> Nạp dữ liệu mẫu
            </button>
            <button
              type="button"
              onClick={() => void resetToEmpty()}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs font-semibold"
            >
              <Trash2 className="w-4 h-4" /> Xóa hết giao dịch
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
