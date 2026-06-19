'use client';

import React from 'react';
import { Mail, HelpCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function SupportPage() {
  const [sent, setSent] = React.useState(false);

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 max-w-3xl mx-auto text-center">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-purple-500 mb-8 transition-colors">
        <ArrowLeft size={16} /> Back to home
      </Link>
      
      <div className="flex flex-col items-center gap-3 mb-10">
        <div className="w-16 h-16 rounded-3xl bg-blue-500/10 flex items-center justify-center text-blue-500">
          <HelpCircle size={36} />
        </div>
        <h1 className="text-4xl font-black italic">Contact Support 🆘</h1>
        <p className="max-w-md text-muted-foreground leading-relaxed">
          Need help ? Our dedicated support team is ready to assist you.
        </p>
      </div>

      <div className="max-w-md mx-auto bg-card border border-border p-8 rounded-3xl text-left shadow-xl shadow-purple-500/5">
        {sent ? (
          <div className="text-center py-10 space-y-4">
            <div className="text-4xl">📬</div>
            <h2 className="text-xl font-bold">Message Received</h2>
            <p className="text-sm text-muted-foreground">We'll get back to you within 24 hours.</p>
            <button onClick={() => setSent(false)} className="text-purple-500 text-sm font-semibold hover:underline">Send another message</button>
          </div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 ml-1">Email</label>
              <input required type="email" placeholder="you@example.com" className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-sm" />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5 ml-1">Message</label>
              <textarea required rows={4} placeholder="Describe your issue..." className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-sm resize-none" />
            </div>
            <button type="submit" className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-black hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
              <Mail size={18} /> Send Message
            </button>
          </form>
        )}
      </div>

      <div className="mt-12 text-sm text-muted-foreground">
        <p>Alternatively, reach us at <a href="mailto:support@fanforge.com" className="text-purple-500 font-bold hover:underline">support@fanforge.com</a></p>
      </div>
    </div>
  );
}
