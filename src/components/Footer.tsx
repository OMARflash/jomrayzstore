'use client';

import React from 'react';
import { ShieldCheck, MapPin, Truck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-neutral-950 border-t border-neutral-800 text-neutral-400 text-sm">
      {/* Top Banner / COD highlight */}
      <div className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/80">
            <div className="p-3 bg-red-950/60 border border-red-500/20 text-red-400 rounded-lg">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">Cash On Delivery Only</h4>
              <p className="text-xs text-neutral-400">Pay cash upon arrival at your doorstep across Egypt.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/80">
            <div className="p-3 bg-neutral-800 text-neutral-200 rounded-lg">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">14-Day Easy Exchange</h4>
              <p className="text-xs text-neutral-400">Hassle-free size or item exchanges directly to your door.</p>
            </div>
          </div>

          <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-900/40 border border-neutral-800/80">
            <div className="p-3 bg-neutral-800 text-neutral-200 rounded-lg">
              <MapPin className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-white font-bold text-sm">Egyptian Craftsmanship</h4>
              <p className="text-xs text-neutral-400">High GSM Giza combed cotton and bespoke streetwear tailoring.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Developer Credit */}
      <div className="border-t border-neutral-900 py-4 px-4 text-center text-xs text-neutral-500">
        Designed &amp; Developed by <span className="text-white font-semibold">Omar Wael</span>
      </div>
    </footer>
  );
}
