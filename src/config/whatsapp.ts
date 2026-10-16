/**
 * KARAKAROM MART - WhatsApp Ordering Configuration
 * 
 * ============================================================================
 * CONFIGURE YOUR STORE WHATSAPP NUMBER HERE
 * ============================================================================
 * 
 * Enter your store's WhatsApp phone number below in international format:
 * - DO NOT include the '+' (plus sign)
 * - DO NOT include spaces, dashes, or parentheses
 * 
 * Examples:
 * - For Pakistani number 0300 8594210 -> use '923008594210'
 * - For Pakistani number 0345 1234567 -> use '923451234567'
 * 
 * If you leave this string empty (''), the website will display a friendly setup
 * guidance banner to help you configure it, rather than opening a broken link.
 */
export const STORE_WHATSAPP_NUMBER = '923008594210';

export interface WhatsAppOrderItem {
  name: string;
  weight: string;
  weightLabel?: string;
  quantity: number;
  unitPrice: number;
}

export interface WhatsAppOrderDetails {
  customerName: string;
  phone: string;
  city: string;
  deliveryAddress: string;
  orderNotes?: string;
  items: WhatsAppOrderItem[];
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  couponCode?: string;
  total: number;
}

/**
 * Sanitizes phone number by removing +, spaces, dashes, etc.
 */
export function sanitizeWhatsAppNumber(num: string): string {
  if (!num) return '';
  return num.replace(/[^0-9]/g, '');
}

/**
 * Checks whether a valid store WhatsApp number is configured.
 */
export function isStoreWhatsAppConfigured(overrideNumber?: string): boolean {
  const rawNumber = overrideNumber !== undefined ? overrideNumber : STORE_WHATSAPP_NUMBER;
  const numberToCheck = sanitizeWhatsAppNumber(rawNumber);
  // Valid international numbers are typically 10 to 15 digits
  return numberToCheck.length >= 10 && numberToCheck.length <= 15;
}

/**
 * Formats a clean, readable text message for WhatsApp order requests.
 */
export function buildWhatsAppOrderMessage(order: WhatsAppOrderDetails): string {
  const lines: string[] = [];

  lines.push('🏔️ *KARAKAROM MART — NEW ORDER REQUEST*');
  lines.push('Nature’s Finest, Delivered Fresh');
  lines.push('───────────────────────');
  lines.push('');
  lines.push('👤 *CUSTOMER DETAILS:*');
  lines.push(`• *Name:* ${order.customerName.trim()}`);
  lines.push(`• *Phone:* ${order.phone.trim()}`);
  lines.push(`• *City:* ${order.city.trim()}`);
  lines.push(`• *Delivery Address:* ${order.deliveryAddress.trim()}`);
  if (order.orderNotes && order.orderNotes.trim()) {
    lines.push(`• *Special Notes:* ${order.orderNotes.trim()}`);
  }
  lines.push('');
  lines.push('📦 *ORDERED ITEMS:*');

  order.items.forEach((item, index) => {
    const itemTotal = item.unitPrice * item.quantity;
    lines.push(
      `${index + 1}. *${item.name}*\n` +
      `   • Weight: ${item.weightLabel || item.weight}\n` +
      `   • Qty: ${item.quantity} × Rs. ${item.unitPrice.toLocaleString('en-PK')}\n` +
      `   • Item Total: Rs. ${itemTotal.toLocaleString('en-PK')}`
    );
  });

  lines.push('');
  lines.push('───────────────────────');
  lines.push('💰 *PAYMENT & BILLING SUMMARY:*');
  lines.push(`• *Subtotal:* Rs. ${order.subtotal.toLocaleString('en-PK')}`);

  if (order.discount && order.discount > 0) {
    const couponTag = order.couponCode ? ` (${order.couponCode})` : '';
    lines.push(`• *Discount${couponTag}:* -Rs. ${order.discount.toLocaleString('en-PK')}`);
  }

  lines.push(
    `• *Delivery Fee:* ${order.deliveryFee === 0 ? 'FREE (Special Offer)' : `Rs. ${order.deliveryFee.toLocaleString('en-PK')}`}`
  );
  lines.push(`• *FINAL PAYABLE TOTAL:* *Rs. ${order.total.toLocaleString('en-PK')}*`);
  lines.push('• *Payment Method:* Cash on Delivery (COD)');
  lines.push('───────────────────────');
  lines.push('');
  lines.push('Please confirm availability and dispatch schedule for this order. Shukriya!');

  return lines.join('\n');
}

/**
 * Builds the official wa.me link with URL-encoded parameters.
 */
export function buildWhatsAppLink(order: WhatsAppOrderDetails, overrideNumber?: string): { url: string; error?: string; message: string } {
  const rawNumber = overrideNumber !== undefined ? overrideNumber : STORE_WHATSAPP_NUMBER;
  const number = sanitizeWhatsAppNumber(rawNumber);
  const message = buildWhatsAppOrderMessage(order);

  if (!isStoreWhatsAppConfigured(rawNumber)) {
    return {
      url: '',
      error: 'STORE_WHATSAPP_NOT_CONFIGURED',
      message
    };
  }

  const encodedMessage = encodeURIComponent(message);
  const url = `https://wa.me/${number}?text=${encodedMessage}`;

  return { url, message };
}
