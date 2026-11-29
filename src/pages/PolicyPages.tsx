import React from 'react';
import { Truck, RotateCcw, ShieldCheck, FileText } from 'lucide-react';

interface PolicyProps {
  type: 'shipping' | 'refund' | 'privacy' | 'terms';
}

export const PolicyPage: React.FC<PolicyProps> = ({ type }) => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <div className="bg-white rounded-2xl border border-[#E6DEC8] p-6 sm:p-10 shadow-xs space-y-6">
        {type === 'shipping' && (
          <div className="space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center">
                <Truck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Shipping & Delivery Policy</h1>
                <p className="text-xs text-slate-500">Nationwide courier network across all provinces of Pakistan</p>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">1. Courier Partnerships & Coverage</h2>
              <p>
                KARAKAROM MART partners with Pakistan's premier courier services—including TCS, Leopards Courier, and Trax Express—to deliver orders to virtually every city, town, and rural tehsil across Punjab, Sindh, Khyber Pakhtunkhwa, Balochistan, Azad Kashmir, and Gilgit-Baltistan.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">2. Delivery Charges</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Orders over Rs. 3,500:</strong> Completely FREE Nationwide Delivery.</li>
                <li><strong>Orders under Rs. 3,500:</strong> Standard flat courier fee of Rs. 250 anywhere in Pakistan.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">3. Estimated Timelines</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li><strong>Major Metropolitan Areas (Islamabad, Rawalpindi, Lahore, Karachi, Peshawar, Faisalabad):</strong> 2 to 3 business days.</li>
                <li><strong>Other Cities & Northern/Interior Regions:</strong> 3 to 5 business days.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">4. Cash on Delivery (COD)</h2>
              <p>
                COD is available for all serviceable addresses. You simply pay the delivery agent in cash upon receiving your sealed package. Please keep exact change ready when possible.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">5. Temperature & Freshness Packing</h2>
              <p>
                Every dry fruit consignment is packed in moisture-impermeable, nitrogen-flushed food-grade pouches to prevent oxidation and ensure that mountain crispness remains intact throughout shipping.
              </p>
            </section>
          </div>
        )}

        {type === 'refund' && (
          <div className="space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center">
                <RotateCcw className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Return & Freshness Refund Policy</h1>
                <p className="text-xs text-slate-500">Unconditional 7-Day Quality Guarantee</p>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">1. 7-Day Freshness Guarantee</h2>
              <p>
                We stand 100% behind the quality, crunch, and aroma of our mountain dry fruits. If you receive any product that does not meet your expectations for freshness, aroma, or grading, you are entitled to a replacement or full refund within 7 days of delivery.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">2. How to Request a Return or Replacement</h2>
              <p>
                Simply take a quick photo of the parcel and message our dedicated WhatsApp &amp; phone care line at{' '}
                <a href="tel:+923155449778" className="font-bold text-[#0D3022] hover:underline">
                  +92 315 5449778
                </a>{' '}
                or email{' '}
                <a href="mailto:skardubhai1@gmail.com" className="font-bold text-[#0D3022] hover:underline">
                  skardubhai1@gmail.com
                </a>{' '}
                with your Order Reference Number. You do not have to fill out complicated forms.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">3. Refund Processing</h2>
              <p>
                Approved refunds are disbursed within 24 to 48 hours via Easypaisa, JazzCash, or Direct Bank Transfer to your nominated Pakistani bank account.
              </p>
            </section>
          </div>
        )}

        {type === 'privacy' && (
          <div className="space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Privacy Policy</h1>
                <p className="text-xs text-slate-500">How we protect and handle your personal data</p>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">1. Information We Collect</h2>
              <p>
                We only collect information necessary to fulfill your orders: your full name, delivery address, phone number, and optional email address.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">2. Payment Security</h2>
              <p>
                We do not collect, process, or store credit/debit card numbers directly on our servers. Transactions are handled strictly via Cash on Delivery or bank transfer references.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">3. Third-Party Courier Sharing</h2>
              <p>
                Your name, phone number, and delivery address are shared solely with our authorized courier partners (TCS, Leopards, Trax) for the sole purpose of parcel delivery and SMS delivery alerts.
              </p>
            </section>
          </div>
        )}

        {type === 'terms' && (
          <div className="space-y-5 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-[#0D3022] text-[#C59B27] flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">Terms & Conditions</h1>
                <p className="text-xs text-slate-500">Operating terms of KARAKAROM MART</p>
              </div>
            </div>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">1. Acceptance of Terms</h2>
              <p>
                By placing an order on KARAKAROM MART, you agree to provide truthful delivery information and to fulfill the agreed Cash on Delivery payment upon courier arrival.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">2. Product Presentation & Natural Variations</h2>
              <p>
                As our products are natural agricultural harvests from northern valleys, slight variations in kernel size, natural shape, and sweetness levels may occur across individual harvest batches.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-bold text-slate-900 text-base">3. Pricing & Currency</h2>
              <p>
                All prices displayed on this website are denominated strictly in Pakistani Rupees (PKR) and include packaging.
              </p>
            </section>
          </div>
        )}
      </div>
    </div>
  );
};
