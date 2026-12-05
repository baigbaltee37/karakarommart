# KARAKAROM MART – Admin Portal & Operations Guide

## 1. Access URLs & Authorized Credentials

- **Admin Login Portal**: [`/admin/login`](/admin/login)
- **Admin Management Dashboard**: [`/admin`](/admin)
- **Authorized Administrator Email**: `maisambaig37@gmail.com`

---

## 2. Security & Authentication Architecture

KARAKAROM MART enforces strict security controls for store administration:

1. **Zero Credential Exposure**:
   - No passwords are ever hardcoded in frontend code, client bundles, or source files.
   - Admin credentials and session secrets are configured via server-side environment variables (`ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SESSION_SECRET`).

2. **scrypt Password Hashing & Rate Limiting**:
   - Passwords are hashed on the server with **Node `crypto.scryptSync`** and a unique 16-byte random salt per account, verified with timing-safe comparison.
   - Failed login attempts trigger sliding-window rate limiting and temporary account lockout.

3. **Signed Session Authentication & Auto-Expiry**:
   - Successful authentication issues HMAC-SHA256 signed `HttpOnly; Secure; SameSite=None; Partitioned` session cookies alongside CSRF protection and optional TOTP two-factor authentication.
   - Sessions enforce automatic inactivity expiry and server-side logout/revocation.

4. **Strict Route Protection**:
   - All admin API endpoints (`/api/admin/*`) enforce `requireAdmin` authentication and role-based access control (`requireRoles`).
   - Unauthenticated visitors to `/admin` are redirected to `/admin/login`.

---

## 3. Vercel & First-Time Setup Instructions

### Deploying on Vercel (Recommended)
1. In your **Vercel Dashboard → Project → Settings → Environment Variables**, add:
   - `ADMIN_EMAIL` = `maisambaig37@gmail.com`
   - `ADMIN_PASSWORD` = *(your chosen admin password, minimum 8 characters)*
   - `SESSION_SECRET` = *(a random 32+ character string for signing admin sessions)*
2. Redeploy the project so `/api/index.ts` and `vercel.json` take effect.
3. Visit `/admin/login` and sign in with your configured email and password.

### Local / First-Run Fallback (When `ADMIN_PASSWORD` is Not Set)
If `ADMIN_PASSWORD` is unset on initial startup:
1. Navigate to **`/admin/login`** in your browser.
2. The portal detects that the authorized email is `maisambaig37@gmail.com` and displays the **Initial Admin Security Setup** form.
3. Choose and confirm a password (minimum 8 characters) to activate and `scrypt`-hash the administrator account.

---

## 4. Daily Operations & Store Management

Once logged in at `/admin`, you have access to four control panels:

### A. Orders Management (`/admin` -> Orders)
- **Live Revenue & KPI Cards**: Total sales in PKR, Pending orders, Processing packages, and Delivered shipments.
- **Search & Filter**: Search orders instantly by order number (`KM-2026-XXXXX`), customer name, phone number, or city. Filter by status (*Pending*, *Confirmed*, *Processing*, *Shipped*, *Delivered*, *Cancelled*).
- **Status Updates**: Select a new status from the dropdown for any order. Updates reflect immediately in the customer's live order tracking.
- **Order Inspector**: Click the eye icon on any order to review customer details, delivery address, phone, notes, payment method, and exact item variants (weight, quantity, unit price).
- **Order Deletion**: Safely delete processed or test orders.

### B. Dry Fruit Catalog Management (`/admin` -> Products)
- **Add New Product**: Click **"Add New Product"** to enter the product title, Urdu name, origin (e.g., *Hunza Valley*, *Skardu*, *Chitral*), primary category, description, and high-resolution image URL.
- **Variant Pricing & Stock**: Configure individual prices in PKR and real-time inventory units for each weight package:
  - 250 g Pouch
  - 500 g Fresh Box
  - 1 kg Saver Pack
- **Edit Products**: Update descriptions, pricing, and stock anytime.
- **Archive / Restore**: Temporarily hide out-of-season fruits without deleting their historical sales data.
- **Permanent Delete**: Permanently remove unwanted products.

### C. Category Management (`/admin` -> Categories)
- View all active store categories (Almonds, Pistachios, Cashews, Walnuts, Dates, Raisins, Figs, Dried Apricots, Mixed Dry Fruits, Premium Gift Boxes).
- Click **"Add New Category"** to create a custom category with title, Urdu script, banner image, and description.
- Delete categories as needed.

### D. Store Settings & Password Management (`/admin` -> Settings & Security)
- **Announcement Bar**: Edit the marquee promotional banner visible across all pages.
- **Courier & Shipping Fees**: Adjust standard TCS/Leopards delivery fees and the threshold for free delivery (e.g., Free over Rs. 3,500).
- **WhatsApp Ordering Number**: Update the store's official WhatsApp number (in international format without `+`, e.g., `923008594210`). This number receives customer orders generated via the WhatsApp checkout button.
- **Homepage Harvest Offer**: Update promotional headline, discount percentage, and coupon code (e.g., `KARAKORAM10`).
- **Update Admin Password**: Change your administrator password securely at any time by verifying your current password and entering a new 8+ character password.
