import Link from 'next/link';
import { Github, Twitter, Instagram, Quote } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-card pt-10 pb-16 sm:pb-24 overflow-hidden">
      {/* Infinite Scrolling Testimonials Marquee - Beautifully Styled */}
      <div className="relative w-full py-14">
        {/* Decorative background glow for marquee area */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-32 bg-purple-500/5 blur-[120px] pointer-events-none" />

        <div className="flex w-max animate-marquee gap-8 px-4">
          {[
            { quote: "FanForge completely changed how I connect with my fans. The subscription model is so seamless.", author: "Aria", role: "Digital Artist", color: "from-purple-500 to-pink-500" },
            { quote: "I keep 95% of my revenue. No hidden fees, just pure growth. The community features are incredible.", author: "Leo", role: "Producer", color: "from-blue-500 to-cyan-500" },
            { quote: "The tipping system and exclusive content locks are exactly what I needed to scale my business.", author: "Kai", role: "Trainer", color: "from-orange-500 to-amber-500" },
            { quote: "Finally a platform that treats creators like partners. Smooth payouts and great creator tools.", author: "Sara", role: "Designer", color: "from-emerald-500 to-teal-500" },
            { quote: "The best move I made for my brand this year. Direct fan support is the future of content.", author: "Marc", role: "Vlogger", color: "from-indigo-500 to-purple-500" },
          ].map((t, i) => (
            <div 
              key={i} 
              className="w-[340px] flex flex-col justify-between p-8 rounded-[32px] border border-border/50 bg-background/40 backdrop-blur-xl hover:bg-background/60 hover:border-purple-500/30 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500 flex-shrink-0 group cursor-default"
            >
              <div className="mb-6">
                <Quote className="text-purple-500/20 group-hover:text-purple-500/40 transition-colors mb-4" size={32} />
                <p className="text-[15px] leading-relaxed text-foreground/80 font-medium italic">"{t.quote}"</p>
              </div>
              
              <div className="flex items-center gap-4 pt-6 border-t border-border/30">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-black text-sm shadow-lg shadow-purple-500/20 transform group-hover:rotate-6 transition-transform`}>
                  {t.author.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground tracking-tight">@{t.author}</h4>
                  <p className="text-[11px] text-purple-500 font-bold uppercase tracking-widest">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
          {/* Duplicate set for infinite loop */}
          {[
            { quote: "FanForge completely changed how I connect with my fans. The subscription model is so seamless.", author: "Aria", role: "Digital Artist", color: "from-purple-500 to-pink-500" },
            { quote: "I keep 95% of my revenue. No hidden fees, just pure growth. The community features are incredible.", author: "Leo", role: "Producer", color: "from-blue-500 to-cyan-500" },
            { quote: "The tipping system and exclusive content locks are exactly what I needed to scale my business.", author: "Kai", role: "Trainer", color: "from-orange-500 to-amber-500" },
            { quote: "Finally a platform that treats creators like partners. Smooth payouts and great creator tools.", author: "Sara", role: "Designer", color: "from-emerald-500 to-teal-500" },
            { quote: "The best move I made for my brand this year. Direct fan support is the future of content.", author: "Marc", role: "Vlogger", color: "from-indigo-500 to-purple-500" },
          ].map((t, i) => (
            <div 
              key={`dup-${i}`} 
              className="w-[340px] flex flex-col justify-between p-8 rounded-[32px] border border-border/50 bg-background/40 backdrop-blur-xl hover:bg-background/60 hover:border-purple-500/30 hover:scale-[1.02] hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-500 flex-shrink-0 group cursor-default"
            >
              <div className="mb-6">
                <Quote className="text-purple-500/20 group-hover:text-purple-500/40 transition-colors mb-4" size={32} />
                <p className="text-[15px] leading-relaxed text-foreground/80 font-medium italic">"{t.quote}"</p>
              </div>
              
              <div className="flex items-center gap-4 pt-6 border-t border-border/30">
                <div className={`w-11 h-11 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center text-white font-black text-sm shadow-lg shadow-purple-500/20 transform group-hover:rotate-6 transition-transform`}>
                  {t.author.charAt(0)}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-foreground tracking-tight">@{t.author}</h4>
                  <p className="text-[11px] text-purple-500 font-bold uppercase tracking-widest">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Legal & Brand Footer */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Brand Column */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center">
              <img src="/images/logo.png" alt="FanForge" className="h-10 w-auto object-contain" />
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Empowering creators to build sustainable communities through direct fan support and premium content.
            </p>
            <div className="flex gap-3">
              <a href="#" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-purple-500/10 hover:text-purple-500 hover:border-purple-500/30 transition-all"><Twitter size={14} /></a>
              <a href="#" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-pink-500/10 hover:text-pink-500 hover:border-pink-500/30 transition-all"><Instagram size={14} /></a>
              <a href="#" className="w-8 h-8 rounded-full border border-border flex items-center justify-center text-muted-foreground hover:bg-foreground/5 hover:text-foreground transition-all"><Github size={14} /></a>
            </div>
          </div>

          {/* Platform Column */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-foreground">Platform</h4>
            <ul className="space-y-2 text-sm font-medium text-muted-foreground">
              <li><Link href="/explore" className="hover:text-purple-500 transition-colors">Explore Creators</Link></li>
              <li><Link href="/signup" className="hover:text-purple-500 transition-colors">Start Earning</Link></li>
              <li><Link href="/support" className="hover:text-purple-500 transition-colors">Help Center</Link></li>
              <li><Link href="/support" className="hover:text-purple-500 transition-colors">Safety Tools</Link></li>
            </ul>
          </div>

          {/* Legal Column */}
          <div className="space-y-4">
            <h4 className="text-sm font-bold uppercase tracking-widest text-foreground">Legal</h4>
            <ul className="space-y-2 text-sm font-medium text-muted-foreground">
              <li><Link href="/legal" className="hover:text-purple-500 transition-colors">Legal Info</Link></li>
              <li><Link href="/privacy" className="hover:text-purple-500 transition-colors">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-purple-500 transition-colors">Terms of Service</Link></li>
              <li><Link href="/support" className="hover:text-purple-500 transition-colors">Contact Support</Link></li>
            </ul>
          </div>

          {/* Copyright Column */}
          <div className="space-y-4 md:text-right flex flex-col md:items-end">
            <h4 className="text-sm font-bold uppercase tracking-widest text-foreground">Company</h4>
            <p className="text-xs text-muted-foreground mt-2">© {new Date().getFullYear()} Forge Studios LLC.</p>
            <p className="text-xs text-muted-foreground">All rights reserved.</p>
            <div className="mt-auto">
              <p className="text-xs text-muted-foreground font-medium flex items-center gap-1.5 justify-end">
                Made with <span className="text-purple-500">💜</span> for creators
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
