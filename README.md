# Quant Percent — Website & Model Intelligence Platform (MVP)

Website thương hiệu + dashboard công khai đầu ra mô hình định lượng của **Quant Percent**, xây dựng theo đặc tả `Script.pdf` (phong cách tham chiếu Two Sigma). Song ngữ **VI/EN**, chạy hoàn toàn trên **mock API** cho đến khi backend FastAPI sẵn sàng.

> Quant Percent hiện là tổ chức nghiên cứu định lượng. Website không phải nền tảng giao dịch; mọi dữ liệu trong mock mode là **dữ liệu minh họa**, không phải dữ liệu thị trường thật.

## Tech stack

- **Next.js 16** (App Router, Turbopack) + TypeScript
- **Tailwind CSS v4** + shadcn/ui (restyled theo design system trắng tối giản)
- **next-intl** — song ngữ `/vi/*` (mặc định) và `/en/*`
- **Apache ECharts** (`echarts/core`, tree-shaken, lazy render)
- **SWR** — data fetching + revalidate
- **Zod** — schema public API dùng chung client/server
- **Framer Motion** — reveal/count-up, tôn trọng `prefers-reduced-motion`
- **React Hook Form** — form liên hệ

## Chạy dự án

```bash
npm install
npm run dev        # http://localhost:3000 → redirect /vi
npm run build      # production build
npm start
```

Copy `.env.example` → `.env.local` (mọi biến đều tùy chọn trong mock mode).

## Cấu trúc

```
app/
├── [locale]/            # vi | en — mọi trang người dùng
│   ├── page.tsx         # Trang chủ (hero animation "%", market pulse, …)
│   ├── market-intelligence/  # 6 tab: Overview, VN-Index, VN30, VN30F1M, Stocks, Risk
│   ├── models/ + [slug]      # Danh mục & chi tiết mô hình
│   ├── performance/ + [slug] # Báo cáo hiệu suất (gắn nhãn loại kết quả)
│   ├── about/ contact/ legal/ privacy/ system-status/
├── api/v1/              # Mock API gateway (versioned, cùng shape với FastAPI sau này)
├── sitemap.ts robots.ts icon.svg
components/              # layout/ home/ market/ models/ performance/ charts/ states/ ui/
config/
├── models.ts            # ★ Catalog 10 mô hình — thêm/ẩn model TẠI ĐÂY
└── strategies.ts        # ★ Catalog báo cáo hiệu suất
lib/
├── api/types.ts         # Zod schema §18 (ForecastRecord, freshness, …)
├── api/fetcher.ts       # SWR fetcher — đổi NEXT_PUBLIC_API_BASE_URL để trỏ backend thật
├── mock/                # Sinh dữ liệu minh họa deterministic (seeded PRNG)
├── rate-limit.ts seo.ts format.ts
messages/vi.json en.json # Toàn bộ copy song ngữ
i18n/ proxy.ts           # next-intl routing
```

## Mock API

Mọi endpoint spec §19 được phục vụ tại `/api/v1/*`. Payload luôn kèm `data_as_of`, `generated_at`, `source_status`, `is_stale`, `delay_minutes`.

Giả lập trạng thái UI (spec §16.4) bằng query hoặc env:

```
/api/v1/market/overview?mock_state=stale     # ok | stale | empty | error | maintenance
MOCK_STATE=error npm run dev                 # áp dụng toàn cục
```

## Hai chế độ chạy

Website chạy được ở hai chế độ, quyết định bởi đúng một biến:

| `NEXT_PUBLIC_API_BASE_URL` | Chế độ | Dữ liệu | Tài khoản |
|---|---|---|---|
| để trống | **Ngoại tuyến** | mock API trong `app/api/v1/*` | giả lập, lưu trong trình duyệt |
| `http://localhost:8000` | **Backend thật** | từ quantpercentBE | tài khoản thật, khoá model members-only thật |

Chế độ ngoại tuyến giữ nguyên để demo giao diện mà không cần dựng backend — không xoá thư mục mock.

**Hai lớp bảo vệ để mock không bị nhầm thành dữ liệu thật:**

1. Ở chế độ ngoại tuyến, trang Market Intelligence và Models có **dải cảnh báo màu** ghi rõ mọi số liệu thị trường là giả lập; nhãn dưới mỗi khối dữ liệu ghi "MINH HỌA". Khi nối backend, các nhãn này tự chuyển thành "DỮ LIỆU THỊ TRƯỜNG" và dải cảnh báo biến mất — nhãn bám theo chế độ, không gắn cứng.
2. `npm run build` (production) sẽ **báo lỗi và dừng** nếu thiếu `NEXT_PUBLIC_API_BASE_URL`, để không thể vô tình triển khai bản phục vụ số liệu giả. Bản demo cố ý thì dùng `ALLOW_MOCK_PRODUCTION_BUILD=1`.

Hướng dẫn dựng đủ ba tầng (database → backend → website): xem `RUNBOOK.md` trong repo `quantpercentBE`.

## Thêm một mô hình mới

1. Mở `config/models.ts`, thêm một `ModelConfig` (slug, code, markets, category, status, `visibility: "public"`, horizons, tagline/description song ngữ, các cờ `show_*`).
2. Không cần sửa component — model tự xuất hiện ở: trang chủ (nếu `featured: true`), `/models` (kèm filter), `/models/[slug]`, `/api/v1/models`, `/api/v1/model-status`, sitemap.
3. Nếu model có báo cáo hiệu suất: thêm một `StrategyConfig` trong `config/strategies.ts` và trỏ `strategySlug`.
4. Quy tắc công khai (spec §9.2/§18): không đưa features, tham số, trọng số, tín hiệu vào lệnh vào bất kỳ trường nào.

Ẩn model: đổi `visibility: "hidden"` (hoặc `status: "archived"` để giữ trang nhưng đánh dấu lưu trữ).

## Dữ liệu hiệu suất (thật, không mock)

Khác với dữ liệu thị trường, mục `/performance` chạy trên **kết quả nghiên cứu thật** trích từ dự án Model-Modus:

- `config/performance/*.json` — dữ liệu tĩnh đã trích (`validation-2024`, `walk-forward`, `multiseed-test`), mỗi file có khối `provenance` ghi rõ file nguồn và phiên bản code sinh ra số.
- `config/strategies.ts` — metadata 3 báo cáo: loại kết quả, giai đoạn, phí/trượt giá, cách chia dữ liệu, phiên bản mô hình/mã nguồn và danh sách `caveats` hiển thị ngay đầu trang chi tiết.
- `lib/performance/reports.ts` — chuyển dữ liệu thành payload API; **không sinh số ngẫu nhiên**.

Quy ước %: quy trên vốn danh nghĩa **1.000 điểm chỉ số** (100.000.000 VND, 100.000 VND/điểm), drawdown tính trên đỉnh vốn — đã kiểm chứng tái lập đúng `net_pct` và `max_dd_pct` của dự án gốc.

**Khi có kết quả chạy lại** (sau bản sửa khớp lệnh 04/07/2026): chạy lại script trích trong `Model-Modus`, ghi đè 3 file JSON, cập nhật `codeVersion` trong `config/strategies.ts` và bỏ `restatementNote` khỏi messages nếu không còn phù hợp.

## Quyền truy cập model & đăng nhập

Mỗi model trong `config/models.ts` có cờ `access`:

- `"public"` — ai cũng xem được card lẫn trang chi tiết.
- `"members"` — card bị làm mờ sau lớp khóa ở `/models`, trang chi tiết chỉ hiện phần giới thiệu; nội dung còn lại thay bằng panel "Cần đăng nhập".

Đổi cờ này là cách duy nhất để chỉ định model nào cho xem trước — không cần sửa component.

**Đăng nhập hiện là mock, chưa có backend:** `lib/auth/auth-context.tsx` lưu phiên (chỉ tên + email, không bao giờ lưu mật khẩu) vào localStorage và không xác thực thông tin. Đây chỉ là lớp UI — nội dung model bị khóa vẫn được gửi xuống trình duyệt. Khi có backend thật phải: gọi API trong `signIn`/`signUp`, chuyển việc kiểm tra quyền sang server (không render nội dung members-only cho khách chưa đăng nhập), và bỏ ghi chú mock trên form.

## Form liên hệ

`POST /api/v1/contact`: Zod validate → honeypot → rate limit (5 req/10 phút/IP) → lưu `data/contacts.jsonl` → email thông báo (tùy chọn, cần `RESEND_API_KEY` + `CONTACT_NOTIFY_EMAIL`). Lưu ý: JSONL là tạm thời cho MVP; trên môi trường serverless bản ghi không bền — backend FastAPI sẽ thay bằng database.

## Nguyên tắc nội dung (bắt buộc giữ khi sửa)

- Không mô tả Quant Percent như quỹ đang huy động vốn; không CTA "Đầu tư ngay".
- Tín hiệu công khai chỉ dùng: Bullish / Neutral / Defensive / High Risk / Low Conviction.
- Hiệu suất luôn gắn nhãn Backtest / Out-of-sample / Walk-forward / Paper trading; không trộn.
- Chỉ số thiếu hiển thị là thiếu — không thay bằng 0.
- Disclaimer pháp lý ở footer + trang model/performance; nội dung Legal cần luật sư VN rà soát trước production.

## Deploy

- Build tĩnh + SSR hybrid chuẩn Next.js — deploy được trên Vercel hoặc Node server (`npm run build && npm start`).
- Production cần HTTPS, đặt `NEXT_PUBLIC_SITE_URL` đúng domain để sitemap/hreflang/canonical chính xác.
- Khuyến nghị có môi trường staging trước production (spec §26).
