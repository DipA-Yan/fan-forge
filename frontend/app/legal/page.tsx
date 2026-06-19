'use client';

import React from 'react';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function LegalPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-purple-500 mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to home
      </Link>
      
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
          <ShieldCheck size={28} />
        </div>
        <h1 className="text-4xl font-black italic">Legal Info ⚖️</h1>
      </div>

      <div className="prose prose-purple dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>This is the legal center for FanForge. We take compliance seriously to protect our creators and fans.</p>
        
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">1. Ownership</h2>
          <p>FanForge is operated by Forge Studios LLC. All trademarks and platform assets are protected by international copyright laws.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">2. Content Responsibility</h2>
          <p>Creators are solely responsible for the content they post. FanForge does not pre-screen all content but will remove material that violates law or safety.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">3. Financial Transactions</h2>
          <p>All payments are processed via Stripe. FanForge does not store credit card information on its servers.</p>
        </section>
      </div>
    </div>
  );
}
