# Ví Cá Nhân — Web App Quản Lý Chi Tiêu Cá Nhân

Ứng dụng web quản lý thu chi cá nhân tối ưu giao diện cho cả **máy tính (Desktop)** và **điện thoại (Mobile)**, xây dựng bằng **Next.js (App Router) + TypeScript + Tailwind CSS**, sẵn sàng deploy lên **Vercel**.

## Tính năng hiện tại (Phase 1)

- **Tổng quan (Dashboard)**: Tổng số dư các ví, thu nhập / chi tiêu / chênh lệch tháng, tỷ lệ tiết kiệm, biểu đồ thu chi theo ngày và cơ cấu chi tiêu theo danh mục.
- **Sổ giao dịch**: Thêm, sửa, xóa giao dịch thu/chi; chọn nhanh mệnh giá; tìm kiếm theo ghi chú; lọc theo loại, danh mục, ví và tháng.
- **Ngân sách tháng**: Đặt hạn mức chi tiêu theo danh mục và cảnh báo trực quan khi đạt >= 80% hoặc vượt 100%.
- **Danh mục & Ví tiền**: Danh mục/ví mặc định đầy đủ và cho phép tự tạo danh mục hoặc ví mới.
- **Sao lưu & Khôi phục**: Xuất/Nhập file JSON để sao lưu hoặc chuyển dữ liệu giữa các thiết bị, xuất CSV mở bằng Excel.

## Kiến trúc Module (Dễ bảo trì & mở rộng Cloud sau này)

```text
src/
├── app/                     # Next.js App Router (layout, page, globals)
├── core/                    # Logic nghiệp vụ thuần (không phụ thuộc React/UI)
│   ├── types.ts             # Định nghĩa kiểu dữ liệu (Transaction, Wallet, Budget...)
│   ├── constants.ts         # Danh mục, ví mặc định & dữ liệu mẫu
│   ├── utils/format.ts      # Format tiền VND, ngày tháng, ID
│   ├── services/
│   │   ├── analytics.ts     # Tính toán thống kê, lọc, ngân sách, xuất CSV
│   │   └── auth-placeholder.ts # Interface AuthAdapter cho bước nâng cấp đăng nhập
│   └── repositories/
│       └── storage.ts       # Interface ExpenseRepository + LocalStorage adapter
└── modules/                 # Các module giao diện theo tính năng
    ├── store/               # ExpenseProvider (state tập trung)
    ├── layout/              # AppShell (Sidebar Desktop + Bottom Nav Mobile)
    ├── dashboard/           # SummaryCards, SpendingChart, RecentTransactions
    ├── transactions/        # TransactionList, TransactionFormModal
    ├── budgets/             # BudgetManager
    ├── categories/          # CategoryAndWalletManager
    └── settings/            # DataBackupPanel
```

### Lộ trình nâng cấp Phase 2 (Đăng nhập & Lưu dữ liệu Cloud)
1. Cài đặt Auth (ví dụ **Supabase Auth** hoặc **NextAuth**) và implement `AuthAdapter` trong `src/core/services/auth-placeholder.ts`.
2. Tạo `CloudExpenseRepository` implement `ExpenseRepository` trong `src/core/repositories/storage.ts` để lưu vào PostgreSQL / Supabase.
3. Đổi `createExpenseRepository()` sang cloud adapter khi người dùng đăng nhập — toàn bộ UI trong `src/modules/` giữ nguyên.

## Chạy ở máy cá nhân (Local)

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

## Kiểm tra build & test

```bash
npm run lint
npm run build
```

## Đưa lên GitHub và Deploy lên Vercel

1. Tạo repository mới trên GitHub.
2. Push mã nguồn từ thư mục dự án lên GitHub:
   ```bash
   git init
   git add .
   git commit -m "feat: initial personal expense tracker web app"
   git branch -M main
   git remote add origin https://github.com/<username>/<repo-name>.git
   git push -u origin main
   ```
3. Truy cập [vercel.com](https://vercel.com), chọn **Add New Project** → kết nối GitHub repository vừa tạo → bấm **Deploy** (Vercel tự động nhận diện Next.js, không cần cấu hình thêm).
