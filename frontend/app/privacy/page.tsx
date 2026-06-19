'use client';

import React from 'react';
import { Lock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-purple-500 mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to home
      </Link>
      
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-pink-500/10 flex items-center justify-center text-pink-500">
          <Lock size={28} />
        </div>
        <h1 className="text-4xl font-black italic">Privacy Policy 🔒</h1>
      </div>

      <div className="prose prose-pink dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>Your privacy is our priority. We design FanForge with data protection at the forefront of every action we take.</p>
        
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">1. Data Collection</h2>
          <p>We collect only essential data: your name, email, password and billing address for payments. We never sell your personal information.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">2. Cookies</h2>
          <p>We use small session cookies to keep you logged in and improve site performance. We do not use intrusive tracking cookies.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">3. Your Data Choices</h2>
          <p>You can request to delete your account and all associated data at any time from your settings panel.</p>
        </section>
      </div>
    </div>
  );
}
