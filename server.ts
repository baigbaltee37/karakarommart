import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_REVIEWS, INITIAL_SETTINGS } from './src/data/mockData.ts';
import { Order, Product, StoreSettings } from './src/types/index.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;
const DB_FILE = path.join(__dirname, 'data', 'store_db.json');

// Ensure data folder exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

interface DatabaseSchema {
  products: Product[];
  categories: typeof INITIAL_CATEGORIES;
  orders: Order[];
  reviews: typeof INITIAL_REVIEWS;
  settings: StoreSettings;
  newsletter: Array<{ email: string; createdAt: string }>;
  contactMessages: Array<{ name: string; phone: string; email?: string; message: string; createdAt: string }>;
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading DB file, reinitializing:', err);
  }

  // Initial seed
  const initialData: DatabaseSchema = {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    orders: [
      {
        id: 'ord-seed-1',
        orderNumber: 'KM-2026-10492',
        items: [
          {
            id: 'prod-kagzi-almonds-500g',
            productId: 'prod-kagzi-almonds',
            name: 'Gilgit Kagzi Soft-Shell Mountain Almonds',
            image: 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=900&q=80',
            weight: '500g',
            weightLabel: '500 g Tub',
            unitPrice: 1450,
            quantity: 1
          },
          {
            id: 'prod-hunza-apricots-500g',
            productId: 'prod-hunza-apricots',
            name: 'Hunza Organic Sun-Dried Apricots',
            image: 'https://images.unsplash.com/photo-1628174542289-5f212fb9c3b1?auto=format&fit=crop&w=900&q=80',
            weight: '500g',
            weightLabel: '500 g Fresh Box',
            unitPrice: 1200,
            quantity: 2
          }
        ],
        customer: {
          fullName: 'Muhammad Usman Tariq',
          phone: '0300-9876543',
          email: 'usman.tariq@gmail.com',
          address: 'House 42, Street 18, Sector F-8/2',
          city: 'Islamabad',
          notes: 'Please ring bell upon arrival.',
          paymentMethod: 'Cash on Delivery'
        },
        subtotal: 3850,
        deliveryFee: 0,
        discount: 0,
        total: 3850,
        status: 'Processing',
        createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        courier: 'TCS Pakistan',
        trackingNumber: 'TCS-928174628'
      }
    ],
    reviews: INITIAL_REVIEWS,
    settings: INITIAL_SETTINGS,
    newsletter: [],
    contactMessages: []
  };

  saveDatabase(initialData);
  return initialData;
}

function saveDatabase(db: DatabaseSchema) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to DB file:', err);
  }
}

let db = loadDatabase();

// Secure Admin Authentication Setup (PBKDF2 + SHA-512 with per-record Salt)
const AUTH_FILE = path.join(__dirname, 'data', 'admin_auth.json');
const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'baigbaltee37@gmail.com').toLowerCase().trim();

interface AdminAuthRecord {
  email: string;
  passwordHash: string;
  salt: string;
  isSetupComplete: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
}

const activeAdminSessions = new Map<string, AdminSession>();
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
}

function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  if (!password || !salt || !storedHash) return false;
  try {
    const computed = hashPassword(password, salt);
    return crypto.timingSafeEqual(Buffer.from(computed, 'hex'), Buffer.from(storedHash, 'hex'));
  } catch {
    return false;
  }
}

function loadAdminAuth(): AdminAuthRecord {
  try {
    if (fs.existsSync(AUTH_FILE)) {
      const data = fs.readFileSync(AUTH_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      // If environment variable ADMIN_PASSWORD is set, sync it securely
      if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.trim().length >= 8) {
        if (!parsed.isSetupComplete || !verifyPassword(process.env.ADMIN_PASSWORD.trim(), parsed.salt, parsed.passwordHash)) {
          const salt = crypto.randomBytes(16).toString('hex');
          parsed.passwordHash = hashPassword(process.env.ADMIN_PASSWORD.trim(), salt);
          parsed.salt = salt;
          parsed.isSetupComplete = true;
          parsed.email = DEFAULT_ADMIN_EMAIL;
          parsed.updatedAt = new Date().toISOString();
          saveAdminAuth(parsed);
        }
      }
      return parsed;
    }
  } catch (err) {
    console.error('Error loading admin auth file:', err);
  }

  // If environment variable ADMIN_PASSWORD is set
  const envPassword = process.env.ADMIN_PASSWORD;
  if (envPassword && envPassword.trim().length >= 8) {
    const salt = crypto.randomBytes(16).toString('hex');
    const record: AdminAuthRecord = {
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash: hashPassword(envPassword.trim(), salt),
      salt,
      isSetupComplete: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveAdminAuth(record);
    return record;
  }

  // Otherwise, initialize unconfigured account for owner email
  const initialRecord: AdminAuthRecord = {
    email: DEFAULT_ADMIN_EMAIL,
    passwordHash: '',
    salt: '',
    isSetupComplete: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveAdminAuth(initialRecord);
  return initialRecord;
}

function saveAdminAuth(record: AdminAuthRecord) {
  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving admin auth file:', err);
  }
}

let adminAuth = loadAdminAuth();

app.use(express.json());

// API Endpoints
app.get('/api/products', (req: Request, res: Response) => {
  res.json({ success: true, products: db.products });
});

app.get('/api/categories', (req: Request, res: Response) => {
  res.json({ success: true, categories: db.categories });
});

app.get('/api/settings', (req: Request, res: Response) => {
  res.json({ success: true, settings: db.settings });
});

// Customer order submission
app.post('/api/orders', (req: Request, res: Response) => {
  try {
    const { items, customer, subtotal, deliveryFee, discount, couponCode, total } = req.body;

    if (!items || !items.length) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
    }
    if (!customer?.fullName?.trim() || !customer?.phone?.trim() || !customer?.address?.trim() || !customer?.city?.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide full name, phone number, address, and city.' });
    }

    // Generate unique order number (e.g. KM-2026-XXXXX)
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `KM-2026-${randomDigits}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      items,
      customer,
      subtotal: Number(subtotal),
      deliveryFee: Number(deliveryFee),
      discount: Number(discount || 0),
      couponCode,
      total: Number(total),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      courier: 'TCS / Leopards Courier',
    };

    // Update product stock
    for (const item of items) {
      const prod = db.products.find(p => p.id === item.productId);
      if (prod) {
        const variant = prod.variants.find(v => v.weight === item.weight);
        if (variant) {
          variant.stock = Math.max(0, variant.stock - item.quantity);
          variant.inStock = variant.stock > 0;
        }
      }
    }

    db.orders.unshift(newOrder);
    saveDatabase(db);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully! We will prepare your fresh dry fruits package immediately.',
      order: newOrder
    });
  } catch (error) {
    console.error('Order creation failed:', error);
    return res.status(500).json({ success: false, message: 'Internal server error processing order.' });
  }
});

// Customer track order
app.get('/api/orders/:orderNumber', (req: Request, res: Response) => {
  const { orderNumber } = req.params;
  const order = db.orders.find(o => o.orderNumber.toUpperCase() === orderNumber.toUpperCase());
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found with provided reference.' });
  }
  return res.json({ success: true, order });
});

// Newsletter subscription
app.post('/api/newsletter', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  const existing = db.newsletter.find(n => n.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.json({ success: true, message: 'You are already subscribed to mountain harvest updates!' });
  }

  db.newsletter.push({ email: email.toLowerCase().trim(), createdAt: new Date().toISOString() });
  saveDatabase(db);
  return res.json({ success: true, message: 'Thank you for subscribing! Check your inbox for exclusive mountain deals.' });
});

// Contact form submission
app.post('/api/contact', (req: Request, res: Response) => {
  const { name, phone, email, message } = req.body;
  if (!name || !phone || !message) {
    return res.status(400).json({ success: false, message: 'Please provide your name, phone, and message.' });
  }

  db.contactMessages.push({
    name,
    phone,
    email: email || '',
    message,
    createdAt: new Date().toISOString()
  });
  saveDatabase(db);
  return res.json({ success: true, message: 'Thank you for contacting KARAKAROM MART. Our support team will call or message you shortly.' });
});

// ============================================================================
// SECURE ADMIN AUTHENTICATION ENDPOINTS
// ============================================================================

// Middleware to verify active cryptographically random admin session token
function requireAdmin(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '').trim();
  if (!token) {
    return res.status(403).json({ success: false, message: 'Unauthorized. Admin session required.' });
  }

  const session = activeAdminSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeAdminSessions.delete(token);
    return res.status(403).json({ success: false, message: 'Session expired. Please log in again.' });
  }

  return next();
}

// 1. Check auth status without exposing secrets
app.get('/api/admin/auth-status', (_req: Request, res: Response) => {
  return res.json({
    success: true,
    email: adminAuth.email,
    isSetupComplete: adminAuth.isSetupComplete
  });
});

// 2. Initial security setup (only available if account has not yet set a password)
app.post('/api/admin/setup', (req: Request, res: Response) => {
  if (adminAuth.isSetupComplete) {
    return res.status(400).json({
      success: false,
      message: 'Admin account has already been initialized. Please use the login form.'
    });
  }

  const { email, password, confirmPassword } = req.body;
  if (!email || email.toLowerCase().trim() !== adminAuth.email.toLowerCase().trim()) {
    return res.status(403).json({
      success: false,
      message: `Setup is restricted to the authorized owner email: ${adminAuth.email}`
    });
  }

  if (!password || password.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'Password must be at least 8 characters long.'
    });
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      message: 'Passwords do not match.'
    });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  adminAuth.passwordHash = hashPassword(password, salt);
  adminAuth.salt = salt;
  adminAuth.isSetupComplete = true;
  adminAuth.updatedAt = new Date().toISOString();
  saveAdminAuth(adminAuth);

  const token = `adm_sess_${crypto.randomBytes(32).toString('hex')}`;
  activeAdminSessions.set(token, {
    token,
    email: adminAuth.email,
    expiresAt: Date.now() + SESSION_TTL_MS
  });

  return res.json({
    success: true,
    token,
    email: adminAuth.email,
    message: 'Admin account setup completed and secured successfully!'
  });
});

// 3. Admin login with email & password verification
app.post('/api/admin/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!adminAuth.isSetupComplete) {
    return res.status(400).json({
      success: false,
      requiresSetup: true,
      message: 'Admin account requires initial password setup. Please set your password first.'
    });
  }

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
  }

  if (email.toLowerCase().trim() !== adminAuth.email.toLowerCase().trim()) {
    return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
  }

  const isValid = verifyPassword(password, adminAuth.salt, adminAuth.passwordHash);
  if (!isValid) {
    return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
  }

  // Create secure cryptographically random session token
  const token = `adm_sess_${crypto.randomBytes(32).toString('hex')}`;
  activeAdminSessions.set(token, {
    token,
    email: adminAuth.email,
    expiresAt: Date.now() + SESSION_TTL_MS
  });

  return res.json({
    success: true,
    token,
    email: adminAuth.email,
    message: 'Authenticated successfully.'
  });
});

// 4. Session verification endpoint
app.get('/api/admin/verify', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '').trim();
  if (!token) {
    return res.status(401).json({ success: false, authenticated: false });
  }

  const session = activeAdminSessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    if (session) activeAdminSessions.delete(token);
    return res.status(401).json({ success: false, authenticated: false, message: 'Session expired.' });
  }

  return res.json({
    success: true,
    authenticated: true,
    email: session.email
  });
});

// 5. Admin logout
app.post('/api/admin/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  const token = authHeader?.replace('Bearer ', '').trim();
  if (token) {
    activeAdminSessions.delete(token);
  }
  return res.json({ success: true, message: 'Logged out successfully.' });
});

// 6. Change password endpoint
app.post('/api/admin/change-password', requireAdmin, (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword || newPassword.length < 8) {
    return res.status(400).json({
      success: false,
      message: 'New password must be at least 8 characters long.'
    });
  }

  if (!verifyPassword(currentPassword, adminAuth.salt, adminAuth.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Current password does not match.' });
  }

  const salt = crypto.randomBytes(16).toString('hex');
  adminAuth.passwordHash = hashPassword(newPassword, salt);
  adminAuth.salt = salt;
  adminAuth.updatedAt = new Date().toISOString();
  saveAdminAuth(adminAuth);

  return res.json({ success: true, message: 'Admin password updated securely.' });
});

// ============================================================================
// PROTECTED ADMIN RESOURCES (ORDERS, PRODUCTS, CATEGORIES, SETTINGS)
// ============================================================================

// Orders Management
app.get('/api/admin/orders', requireAdmin, (_req: Request, res: Response) => {
  res.json({ success: true, orders: db.orders });
});

app.patch('/api/admin/orders/:id/status', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, trackingNumber, courier } = req.body;
  const order = db.orders.find(o => o.id === id || o.orderNumber === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  order.status = status;
  if (trackingNumber !== undefined) order.trackingNumber = trackingNumber;
  if (courier !== undefined) order.courier = courier;
  order.updatedAt = new Date().toISOString();

  saveDatabase(db);
  return res.json({ success: true, message: 'Order status updated successfully.', order });
});

app.delete('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const beforeCount = db.orders.length;
  db.orders = db.orders.filter(o => o.id !== id && o.orderNumber !== id);
  if (db.orders.length === beforeCount) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }
  saveDatabase(db);
  return res.json({ success: true, message: 'Order removed successfully.' });
});

// Product Management (Add, Edit, Delete/Archive)
app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
  const productData = req.body;
  if (!productData.name || !productData.categories?.length || !productData.variants?.length) {
    return res.status(400).json({ success: false, message: 'Missing product name, category, or variants.' });
  }

  const newProduct: Product = {
    ...productData,
    id: `prod-${Date.now()}`,
    slug: productData.slug || productData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    rating: productData.rating || 5.0,
    reviewCount: productData.reviewCount || 1,
    createdAt: new Date().toISOString()
  };

  db.products.unshift(newProduct);
  saveDatabase(db);
  res.status(201).json({ success: true, product: newProduct });
});

app.put('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const index = db.products.findIndex(p => p.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  db.products[index] = {
    ...db.products[index],
    ...req.body,
    id
  };
  saveDatabase(db);
  res.json({ success: true, product: db.products[index] });
});

app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  const { permanent } = req.query;

  if (permanent === 'true') {
    db.products = db.products.filter(p => p.id !== id);
    saveDatabase(db);
    return res.json({ success: true, message: 'Product permanently removed from store.' });
  }

  const prod = db.products.find(p => p.id === id);
  if (!prod) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  prod.archived = !prod.archived;
  saveDatabase(db);
  return res.json({
    success: true,
    message: prod.archived ? 'Product archived from active storefront.' : 'Product unarchived.',
    archived: prod.archived
  });
});

// Category Management
app.post('/api/admin/categories', requireAdmin, (req: Request, res: Response) => {
  const { name, urduName, image, description } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const newCat = {
    id: slug,
    name: name.trim(),
    urduName: urduName?.trim(),
    slug,
    image: image?.trim() || 'https://images.unsplash.com/photo-1508061253366-f7da158b6d46?auto=format&fit=crop&w=700&q=80',
    description: description?.trim() || ''
  };
  db.categories.push(newCat);
  saveDatabase(db);
  return res.status(201).json({ success: true, category: newCat });
});

app.delete('/api/admin/categories/:id', requireAdmin, (req: Request, res: Response) => {
  const { id } = req.params;
  db.categories = db.categories.filter(c => c.id !== id);
  saveDatabase(db);
  return res.json({ success: true, message: 'Category deleted successfully.' });
});

// Settings Management
app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  db.settings = {
    ...db.settings,
    ...req.body
  };
  saveDatabase(db);
  res.json({ success: true, settings: db.settings });
});

// Setup Vite or static serving
async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KARAKAROM MART server listening on port ${PORT}`);
  });
}

startServer();
