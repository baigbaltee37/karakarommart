import React, { useState } from 'react';
import { ChevronDown, HelpCircle, MessageSquare } from 'lucide-react';
import { FAQ_ITEMS } from '../data/mockData';
import { useStore } from '../context/StoreContext';

export const FaqPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const { setCurrentView } = useStore();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-10">
      <div className="text-center space-y-2">
        <div className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
          Customer Support & Information
        </div>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-slate-900">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto">
          Clear answers about our Karakoram mountain dry fruits, delivery across Pakistan, payment methods, and packaging standards.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_ITEMS.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div
              key={index}
              className="bg-white rounded-xl border border-[#E8E2D5] overflow-hidden"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="w-full p-4 sm:p-5 text-left flex items-center justify-between gap-4 font-semibold text-sm text-slate-900 hover:text-[#0D3022]"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-500 transition-transform ${
                    isOpen ? 'rotate-180 text-[#0D3022]' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 sm:px-5 pb-5 text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-3">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-[#FAF7F2] p-6 rounded-2xl border border-[#E6DEC8] text-center space-y-3">
        <h3 className="font-serif text-lg font-bold text-slate-900">Still have a question?</h3>
        <p className="text-xs text-slate-600 max-w-sm mx-auto">
          Our customer support representatives are available on WhatsApp and phone 6 days a week.
        </p>
        <button
          onClick={() => setCurrentView('contact')}
          className="px-5 py-2.5 bg-[#0D3022] text-[#FAF7F2] text-xs font-semibold rounded-xl hover:bg-[#114232] transition-colors"
        >
          Contact Support Team
        </button>
      </div>
    </div>
  );
};
