'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Flame,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Zap,
  Phone,
  Mail,
  MapPin,
  Send,
} from 'lucide-react';
import { Product, Category } from '@/lib/types';
import ProductCard from '@/components/ProductCard';
import QuickViewModal from '@/components/QuickViewModal';

interface HomeClientProps {
  initialProducts: Product[];
  categories: Category[];
}

export default function HomeClient({ initialProducts, categories }: HomeClientProps) {
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const newDrops = initialProducts.filter((p) => p.isNewDrop).slice(0, 4);
  const allProducts = initialProducts.slice(0, 8);

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newsletterEmail.trim()) {
      setNewsletterSubscribed(true);
      setNewsletterEmail('');
    }
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactName.trim() && contactMessage.trim()) {
      setContactSubmitted(true);
      setContactName('');
      setContactPhone('');
      setContactMessage('');
    }
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-neutral-950 border-b border-neutral-850">
        {/* Background Streetwear Editorial Visual */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1509967419530-da38b4704bc6?auto=format&fit=crop&w=2000&q=85"
            alt="JOMRAYZ Streetwear Aesthetic"
            className="w-full h-full object-cover object-center filter brightness-[0.38] contrast-125 transform scale-105 animate-pulse-glow"
          />
          {/* Subtle noise and gradient overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#08080a] via-black/40 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-transparent via-[#08080a]/60 to-[#08080a]" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center pt-12">
          {/* Release Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white text-xs font-semibold mb-6 animate-fade-in">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
            <span className="tracking-wider uppercase text-[11px]">2026 UNIFIED DROP 01 // CAIRO ATELIER</span>
          </div>

          {/* Brand Name */}
          <h1 className="font-stencil text-5xl sm:text-7xl md:text-9xl text-white tracking-tighter leading-none mb-4 drop-shadow-2xl">
            JOMRAYZ
          </h1>

          {/* Brand Tagline */}
          <p className="text-xl sm:text-3xl md:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-neutral-200 to-neutral-400 tracking-wider uppercase mb-8">
            DEFINE YOUR STYLE
          </p>

          {/* Hero CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/shop?filter=new"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white hover:bg-neutral-200 text-black font-extrabold text-sm tracking-wider uppercase transition-all shadow-2xl flex items-center justify-center gap-2 group"
            >
              <span>VIEW NEW DROPS</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>

          {/* Quick value flags */}
          <div className="mt-12 pt-8 border-t border-white/10 flex flex-wrap justify-center items-center gap-6 sm:gap-12 text-xs text-neutral-400">
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-red-500" />
              <span>Cash on Delivery Only (Egypt)</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              <span>420–460 GSM Heavyweight Fabric</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>14-Day Free Exchange</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. NEW DROPS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-red-500 uppercase tracking-widest mb-1">
              <Flame className="w-4 h-4" />
              <span>Fresh From The Cairo Atelier</span>
            </div>
            <h2 className="font-stencil text-3xl sm:text-4xl text-white tracking-tight">
              NEW DROPS
            </h2>
          </div>
          <Link
            href="/shop?filter=new"
            className="inline-flex items-center gap-2 text-xs font-bold text-neutral-300 hover:text-white group"
          >
            <span>VIEW ALL NEW DROPS</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {newDrops.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setSelectedQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 3. PROMOTIONAL BANNER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-neutral-900 via-neutral-950 to-neutral-900 border border-neutral-800 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-4 max-w-xl text-center lg:text-left">
            <span className="inline-block bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-widest">
              Limited Drop Offer
            </span>
            <h3 className="text-2xl sm:text-4xl font-stencil text-white tracking-tight">
              GET 10% OFF YOUR FIRST ORDER
            </h3>
            <p className="text-neutral-400 text-sm leading-relaxed">
              Use code <strong className="text-white font-mono bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">JOMRAYZ10</strong> at checkout. Cash on delivery available directly to your home across all 27 Egyptian governorates.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link
              href="/shop?filter=new"
              className="px-8 py-4 bg-white hover:bg-neutral-200 text-black font-extrabold text-sm rounded-xl tracking-wider uppercase transition-all shadow-xl"
            >
              CLAIM YOUR DISCOUNT
            </Link>
          </div>
        </div>
      </section>

      {/* 4. ALL PRODUCTS SHOWCASE (UNIFIED JOMRAYZ COLLECTION) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">
            One Unified Vision
          </span>
          <h2 className="font-stencil text-3xl sm:text-5xl text-white tracking-tight mt-1 mb-3">
            ALL PRODUCTS
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            No gender division. One complete streetwear aesthetic engineered for individuality and self-expression.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {allProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={(p) => setSelectedQuickViewProduct(p)}
            />
          ))}
        </div>
      </section>

      {/* 5. NEWSLETTER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-neutral-900/60 border border-neutral-800 p-8 sm:p-12 text-center max-w-3xl mx-auto">
          <span className="text-xs font-bold uppercase tracking-widest text-neutral-500">
            Never Miss A Limited Drop
          </span>
          <h3 className="font-stencil text-2xl sm:text-4xl text-white tracking-tight mt-1 mb-3">
            SUBSCRIBE TO JOMRAYZ
          </h3>
          <p className="text-xs sm:text-sm text-neutral-400 mb-6">
            Get instant SMS and email notifications when new drops, secret discount vouchers, and restocks go live.
          </p>

          {newsletterSubscribed ? (
            <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" />
              <span>You are now subscribed to the official JOMRAYZ Drop Bulletin!</span>
            </div>
          ) : (
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-500"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-wider transition-colors"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>

      {/* 6. ABOUT SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-neutral-900/40 border border-neutral-800 p-6 sm:p-10 lg:p-12 space-y-8">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-xs font-bold uppercase tracking-widest text-red-500">
              About JOMRAYZ
            </span>
            <h2 className="font-stencil text-3xl sm:text-5xl text-white tracking-tight">
              DEFINE YOUR STYLE
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 leading-relaxed">
              Modern Egyptian youth fashion crafted without compromise. One unified collection for the 13–25 generation, built on heavyweight Egyptian cotton and delivered Cash On Delivery across Egypt.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            <div className="p-5 rounded-2xl bg-neutral-950/70 border border-neutral-800 space-y-2">
              <Truck className="w-5 h-5 text-red-500" />
              <h3 className="font-bold text-white text-sm">Cash On Delivery Only</h3>
              <p className="text-xs text-neutral-400">
                Pay cash upon arrival at your doorstep across all 27 Egyptian governorates.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-neutral-950/70 border border-neutral-800 space-y-2">
              <Flame className="w-5 h-5 text-amber-500" />
              <h3 className="font-bold text-white text-sm">One Unified Collection</h3>
              <p className="text-xs text-neutral-400">
                Architectural unisex cuts designed as a single complete streetwear identity.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-neutral-950/70 border border-neutral-800 space-y-2">
              <ShieldCheck className="w-5 h-5 text-emerald-500" />
              <h3 className="font-bold text-white text-sm">14-Day Easy Exchange</h3>
              <p className="text-xs text-neutral-400">
                Hassle-free doorstep size and style exchanges anywhere in Egypt.
              </p>
            </div>
          </div>

          <div className="text-center">
            <Link
              href="/about"
              className="inline-flex items-center gap-2 text-xs font-bold text-white uppercase tracking-wider underline underline-offset-8 hover:text-red-400 transition-colors"
            >
              <span>Learn More About Us</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 7. CONTACT SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-xl mx-auto mb-8 space-y-2">
          <span className="text-xs font-bold uppercase tracking-widest text-red-500">
            Cairo Atelier & Support
          </span>
          <h2 className="font-stencil text-3xl sm:text-5xl text-white tracking-tight">
            GET IN TOUCH
          </h2>
          <p className="text-xs sm:text-sm text-neutral-400">
            Need sizing advice, exchange support, or order tracking assistance? Reach out to our team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          <div className="lg:col-span-5 p-6 rounded-3xl bg-neutral-900/40 border border-neutral-800 space-y-5">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Contact Channels
            </h3>
            <div className="space-y-4 text-xs text-neutral-300">
              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-neutral-800 text-red-400 flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Direct & WhatsApp Support</p>
                  <p className="font-mono text-neutral-400 mt-0.5">+20 10 0000 0001</p>
                  <p className="text-[10px] text-neutral-500">Daily: 11:00 AM – 11:00 PM CLT</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-neutral-800 text-blue-400 flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Email Inquiries</p>
                  <p className="font-mono text-neutral-400 mt-0.5">contact@jomrayz.com</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2.5 rounded-xl bg-neutral-800 text-emerald-400 flex-shrink-0">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-white">Fulfillment Hub</p>
                  <p className="text-neutral-400 mt-0.5">Cairo, Egypt</p>
                  <p className="text-[10px] text-neutral-500">Shipping nationwide via Cash on Delivery</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-neutral-900/40 border border-neutral-800 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">
              Send Us A Message
            </h3>

            {contactSubmitted ? (
              <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 mx-auto" />
                <p className="text-sm">Thank you for reaching out!</p>
                <p className="text-neutral-400 font-normal">
                  Our support team will contact you on WhatsApp or call you shortly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] font-bold text-neutral-300 block mb-1">Your Name</label>
                    <input
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      required
                      placeholder="e.g. Mostafa Mahmoud"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-neutral-300 block mb-1">
                      Egyptian Phone Number
                    </label>
                    <input
                      type="tel"
                      value={contactPhone}
                      onChange={(e) => setContactPhone(e.target.value)}
                      required
                      placeholder="01012345678"
                      className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-neutral-300 block mb-1">Message</label>
                  <textarea
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    required
                    placeholder="How can we help with your order, drop inquiry, or exchange?"
                    className="w-full bg-neutral-950 border border-neutral-700 rounded-xl px-4 py-2.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-red-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-white hover:bg-neutral-200 text-black font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all shadow-xl flex items-center justify-center gap-2"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

      {/* Quick View Modal */}
      <QuickViewModal
        product={selectedQuickViewProduct}
        onClose={() => setSelectedQuickViewProduct(null)}
      />
    </div>
  );
}
