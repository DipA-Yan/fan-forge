'use client';


import Link from 'next/link';
import { motion } from 'framer-motion';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden bg-black">
      {/* Dynamic Horror Image - Full Visibility */}
      <div className="absolute inset-0 z-0">
        <img 
          src="/images/horror-404.png" 
          alt="404 Horror Background" 
          className="w-full h-full object-cover opacity-80"
        />
        {/* Subtle Vignette to keep text readable but image clear */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/80" />
      </div>



      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        className="relative z-10 flex flex-col items-center text-center px-6"
      >
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="text-2xl md:text-3xl font-black text-white mb-2 tracking-tight"
        >
          You wandered too far...
        </motion.p>
        
        <motion.p 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-white/50 text-sm md:text-base font-medium mb-10 max-w-md"
        >
          There is nothing here but ghosts & static. Turn back before it's too late.
        </motion.p>

        <div className="flex flex-col items-center w-full">
          <Link href="/">
            <motion.button 
              whileHover={{ scale: 1.05, boxShadow: '0 0 40px rgba(225,29,72,0.4)' }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3.5 rounded-2xl bg-rose-700 hover:bg-rose-600 text-white font-black text-sm uppercase tracking-widest transition-all flex items-center justify-center gap-3 backdrop-blur-md shadow-2xl"
            >
              <Home size={18} />
              Return to Safety
            </motion.button>
          </Link>
        </div>
      </motion.div>
      
      {/* Glitch Overlay Effect */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] mix-blend-overlay" />
    </div>
  );
}
