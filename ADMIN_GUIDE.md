# KARAKAROM MART – Admin Portal & Operations Guide

## 1. Access URLs & Authorized Credentials

- **Admin Login Portal**: [`/admin/login`](/admin/login)
- **Admin Management Dashboard**: [`/admin`](/admin)
- **Authorized Administrator Email**: `baigbaltee37@gmail.com`

---

## 2. Security & Authentication Architecture

KARAKAROM MART enforces banking-grade security standards for store administration:

1. **Zero Credential Exposure**:
   - No passwords are ever hardcoded in frontend code, client bundles, or logged to disk.
   - Client and server communication uses encrypted JSON payloads over HTTPS.

2. **PBKDF2 Key Derivation with SHA-512**:
   - Passwords are encrypted using **PBKDF2** (Password-Based Key Derivation Function 2) with **SHA-512**, **100,000 iterations**, and a cryptographically unique 16-byte random salt per account record.

3. **Session Security & Auto-Expiry**:
   - Successful authentication issues a high-entropy cryptographically random Bearer session token (`adm_sess_*`).
   - Sessions automatically expire after 24 hours of inactivity.
   - Logging out immediately invalidates and deletes the active session server-side.

4. **Strict Route Protection**:
   - All admin endpoints (`/api/admin/orders`, `/api/admin/products`, `/api/admin/categories`, `/api/admin/settings`, `/api/admin/change-password`) require a verified Bearer token via the `requireAdmin` middleware.
   - Customers or unauthenticated visitors attempting to access `/admin` are immediately intercepted and redirected to `/admin/login`.

---

## 3. First-Time Setup Instructions

If the admin password has not yet been set:

1. Navigate to **`/admin/login`** in your browser.
2. The portal detects that the authorized email is `baigbaltee37@gmail.com` and displays the **Initial Admin Security Setup** card.
3. Choose a strong password (minimum 8 characters) and confirm it.
4. Click **"Set Password & Activate Admin Account"**.
5. The backend generates a unique cryptographic salt, derives the PBKDF2 SHA-512 hash, secures the record in persistent storage (`data/admin_auth.json`), generates your active session token, and automatically redirects you into the **Admin Dashboard** at `/admin`.

*Alternatively, the store owner can set the `ADMIN_PASSWORD` variable in the environment or `.env` file, which the server securely ingests and salts on startup without exposing it to clients.*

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
