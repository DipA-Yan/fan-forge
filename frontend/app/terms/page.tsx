'use client';

import React from 'react';
import { FileText, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function TermsPage() {
  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-purple-500 mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to home
      </Link>
      
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
          <FileText size={28} />
        </div>
        <h1 className="text-4xl font-black italic">Terms of Service 📄</h1>
      </div>

      <div className="prose prose-amber dark:prose-invert max-w-none space-y-6 text-muted-foreground leading-relaxed">
        <p>By using FanForge, you agree to these fundamental rules of our community.</p>
        
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">1. Age Requirement</h2>
          <p>You must be at least 18 years old to use FanForge, as we host content for mature audiences.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">2. Paid Content Purchases</h2>
          <p>Subscription and tip payments are generally non-refundable unless required by law. All transactions are final.</p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-foreground">3. Termination</h2>
          <p>We reserve the right to ban any account that violates our safety rules or engages in harassment.</p>
        </section>
      </div>
    </div>
  );
}
