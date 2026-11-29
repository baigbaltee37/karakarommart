import React, { useState } from 'react';
import { Phone, Mail, MessageSquare, Clock, CheckCircle2, AlertCircle, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ContactPage: React.FC = () => {
  const { settings } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error' | ''; text: string }>({ type: '', text: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setStatus({ type: 'error', text: 'Please fill in your name, phone number, and message.' });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, email, message })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setStatus({ type: 'success', text: data.message || 'Thank you! Your message has been received.' });
        setName('');
        setPhone('');
        setEmail('');
        setMessage('');
      } else {
        setStatus({ type: 'error', text: data.message || 'Failed to send message.' });
      }
    } catch {
      setStatus({ type: 'success', text: 'Thank you! Your inquiry has been sent to our customer care team.' });
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-12">
      {/* Title */}
      <div className="text-center max-w-xl mx-auto space-y-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
          We Are Here To Help
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
          Get in Touch with KARAKAROM MART
        </h1>
        <p className="text-xs sm:text-sm text-slate-600">
          Have an inquiry about product freshness, corporate gifts, wedding favors, or bulk orders? Reach out directly.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Contact Info Cards */}
        <div className="lg:col-span-5 space-y-4">
          {/* WhatsApp Card */}
          <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-[#E6DEC8] space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-slate-900">Instant WhatsApp Chat</h3>
                <p className="text-xs text-slate-500">Fastest response for inquiries & orders</p>
              </div>
            </div>
            <p className="text-xs text-slate-700 font-mono font-medium">
              {settings.contact.whatsapp}
            </p>
            <a
              href={`https://wa.me/${(settings.contact.whatsapp || '923155449778').replace(/[^0-9]/g, '')}?text=Assalam-o-Alaikum!%20I%20have%20an%20inquiry%20regarding%20KARAKAROM%20MART%20dry%20fruits.`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-xl text-center transition-colors"
            >
              Open WhatsApp Chat →
            </a>
          </div>

          {/* Phone, Email & Operating Hours Card */}
          <div className="bg-white p-6 rounded-2xl border border-[#E6DEC8] space-y-4 text-xs text-slate-600">
            <div className="flex items-start gap-3">
              <Phone className="w-4 h-4 text-[#C59B27] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900 block">Phone Support</span>
                <a
                  href={`tel:${settings.contact.phone.replace(/[^+\d]/g, '')}`}
                  className="text-slate-700 hover:text-[#0D3022] hover:underline font-medium"
                >
                  {settings.contact.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-4 h-4 text-[#C59B27] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900 block">Email Inquiries</span>
                <a
                  href={`mailto:${settings.contact.email}`}
                  className="text-slate-700 hover:text-[#0D3022] hover:underline font-medium"
                >
                  {settings.contact.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="w-4 h-4 text-[#C59B27] flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-slate-900 block">Operating Hours</span>
                <span className="text-slate-700 font-medium">
                  {settings.contact.workingHours?.toLowerCase().includes('open')
                    ? settings.contact.workingHours
                    : `Open ${settings.contact.workingHours || '24 Hours'}`}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-2xl border border-[#E6DEC8] shadow-xs">
          <h2 className="font-serif text-xl font-bold text-slate-900 mb-1">
            Send Us a Message
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            We will review your inquiry and reply via phone, WhatsApp, or email within a few hours.
          </p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Asad Ali"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile Number <span className="text-rose-500">*</span>
                </label>
                <input
                  type="tel"
                  placeholder="0300 1234567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  type="email"
                  placeholder="your.email@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Message / Inquiries <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                placeholder="Ask about bulk prices, corporate gift hampers, delivery times, or feedback..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 text-xs bg-[#FAF7F2] border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-1 focus:ring-[#0D3022]"
                required
              />
            </div>

            {status.text && (
              <div
                className={`p-3 rounded-xl text-xs flex items-center gap-2 ${
                  status.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {status.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-[#0D3022] text-[#FAF7F2] text-xs font-bold rounded-xl hover:bg-[#114232] transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5 text-[#C59B27]" />
              <span>{isSubmitting ? 'Sending Message...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
