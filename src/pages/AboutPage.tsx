import React from 'react';
import { ArrowRight, ShieldCheck, Heart, Sparkles, MapPin, Mountain } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const AboutPage: React.FC = () => {
  const { setCurrentView } = useStore();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Banner */}
      <section className="bg-[#0D3022] text-[#FAF7F2] py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="text-xs font-semibold uppercase tracking-widest text-[#C59B27]">
            Mountain Heritage & Purity
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight">
            Rooted in the Majestic Karakoram Mountains
          </h1>
          <p className="text-sm sm:text-base text-white/80 max-w-2xl mx-auto leading-relaxed font-light">
            Bringing high-altitude harvest, ancestral sun-drying traditions, and unadulterated dry fruits from northern Pakistan directly to your home.
          </p>
        </div>
      </section>

      {/* Main Narrative */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
            <div className="text-xs font-bold uppercase tracking-wider text-[#C59B27]">
              Our Origins
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
              Preserving Century-Old Orchard Traditions
            </h2>
            <p>
              KARAKAROM MART was founded with a singular conviction: Pakistan produces some of the most extraordinary dry fruits on earth, yet the modern market is saturated with sulfur-bleached apricots, stale almonds, and artificially padded mixtures.
            </p>
            <p>
              In the valleys of Hunza, Nagar, Skardu, and Shigar, fruit trees thrive at altitudes exceeding 2,500 meters. The cold mountain winters eliminate agricultural pests naturally, allowing trees to grow without synthetic pesticides. Trees drink pristine glacial meltwater originating from Passu, Batura, and Baltoro glaciers.
            </p>
            <p>
              When summer wanes, families harvest apricots, walnuts, and almonds by hand. Apricots are carefully sliced and sun-dried on clean mountain stone terraces under the dry Karakoram sunshine—no chemical fumigation, no artificial preservatives.
            </p>
          </div>

          <div className="relative rounded-2xl overflow-hidden border border-[#E6DEC8] shadow-md">
            <img
              src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80"
              alt="Karakoram Mountain Peaks"
              className="w-full h-80 sm:h-96 object-cover"
            />
            <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/80 to-transparent p-4 text-white text-xs">
              <span className="font-semibold block text-[#C59B27]">Glacial Orchards of Northern Pakistan</span>
              <span className="text-white/70 text-[11px]">Clean air, mineral water, and natural altitude</span>
            </div>
          </div>
        </div>
      </section>

      {/* Three Core Commitments */}
      <section className="bg-white border-y border-[#E8E2D5] py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-12">
            <h3 className="font-serif text-2xl font-bold text-slate-900">Our Three Quality Standards</h3>
            <p className="text-xs text-slate-500 mt-1">Guiding every single kilogram of dry fruits packed under our seal.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-bold">
                01
              </div>
              <h4 className="font-serif font-bold text-slate-900 text-base">Ethical Farmer Fair Pay</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                We work directly with northern grower families and village cooperatives, paying premium rates above conventional middlemen wholesalers.
              </p>
            </div>

            <div className="p-6 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-bold">
                02
              </div>
              <h4 className="font-serif font-bold text-slate-900 text-base">Zero Chemical Bleaches</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Conventional markets sulfur-treat apricots for bright artificial orange colors. We keep our apricots 100% natural, soft, and unadulterated.
              </p>
            </div>

            <div className="p-6 bg-[#FAF7F2] rounded-xl border border-[#E6DEC8] space-y-2">
              <div className="w-10 h-10 rounded-lg bg-[#0D3022] text-[#C59B27] flex items-center justify-center font-bold">
                03
              </div>
              <h4 className="font-serif font-bold text-slate-900 text-base">Nitrogen-Flushed Seal</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                Our packaging prevents oxidation and rancidity, ensuring every walnut, almond, and pistachio reaches your hands in peak crispness.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <h3 className="font-serif text-2xl sm:text-3xl font-bold text-slate-900">
          Taste the Pure Mountain Difference
        </h3>
        <p className="text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
          Delivered to your doorstep anywhere in Pakistan with Cash on Delivery and a 7-day freshness guarantee.
        </p>
        <button
          onClick={() => setCurrentView('shop')}
          className="px-8 py-3 bg-[#0D3022] text-[#FAF7F2] text-xs font-bold rounded-xl hover:bg-[#114232] transition-colors inline-flex items-center gap-2 shadow-xs"
        >
          <span>Explore Our Shop</span>
          <ArrowRight className="w-4 h-4 text-[#C59B27]" />
        </button>
      </section>
    </div>
  );
};
