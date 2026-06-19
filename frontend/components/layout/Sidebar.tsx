'use client';
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Rss, Star, LayoutDashboard, ChevronLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';

export default function Sidebar({ isExpanded, setIsExpanded }: { isExpanded: boolean, setIsExpanded: (val: boolean) => void }) {
  const pathname = usePathname();
  const { user } = useAuth();

  const navLinks = [
    { href: '/explore', label: 'Explore', icon: <Compass size={20} /> },
    { href: '/feed', label: 'Feed', icon: <Rss size={20} /> },
    { href: '/activity', label: 'Activity', icon: <Star size={20} /> },
  ];

  if (user?.isCreator || user?.isAdmin) {
    navLinks.push({ href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> });
  }

  const queryClient = useQueryClient();

  const handlePrefetch = (href: string) => {
    if (href === '/feed') {
      queryClient.prefetchQuery({ queryKey: ['feed'], queryFn: async () => (await api.get('/posts/feed')).data });
    } else if (href === '/explore') {
      queryClient.prefetchQuery({ queryKey: ['creators', 'all'], queryFn: async () => (await api.get('/users/creators')).data });
    } else if (href === '/activity') {
      queryClient.prefetchQuery({ queryKey: ['my-activity'], queryFn: async () => (await api.get('/dashboard/my-activity')).data });
    } else if (href === '/dashboard' && user?.username) {
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'stats'], queryFn: async () => (await api.get('/dashboard/stats')).data });
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'subscribers'], queryFn: async () => (await api.get('/dashboard/recent-subscribers')).data });
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'tips'], queryFn: async () => (await api.get('/dashboard/recent-tips')).data });
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'revenue'], queryFn: async () => (await api.get('/dashboard/revenue')).data });
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'growth'], queryFn: async () => (await api.get('/dashboard/subscriber-growth')).data });
      queryClient.prefetchQuery({ queryKey: ['dashboard', 'posts'], queryFn: async () => (await api.get(`/posts/creator/${user.username}`)).data });
    }
  };

  return (
    <aside className={`fixed top-0 left-0 bottom-0 z-[60] bg-card/95 backdrop-blur-3xl border-r border-border/50 transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1) hidden md:flex flex-col shadow-2xl ${isExpanded ? 'w-64' : 'w-20'}`}>
      <div className="h-20 flex items-center px-5 mb-2">
          <Link href="/feed" className="flex items-center gap-4 w-full h-10 overflow-hidden group" title="FanForge">
             {isExpanded ? (
               <span className="text-3xl tracking-tight font-black bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent group-hover:scale-105 transition-transform truncate">
                 FanForge
               </span>
             ) : (
               <span className="text-3xl font-black bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent group-hover:scale-105 transition-transform mx-auto pl-1">
                 F
               </span>
             )}
          </Link>
      </div>

      <div className="flex-1 py-4 flex flex-col gap-1.5 px-3.5 overflow-y-auto hide-scrollbar">
        {navLinks.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-4 px-3.5 py-3 rounded-2xl font-bold transition-all duration-300 group relative ${
                active 
                  ? 'text-purple-600 dark:text-purple-400' 
                  : 'text-muted-foreground hover:bg-accent/40 hover:text-foreground'
              }`}
              title={!isExpanded ? link.label : ''}
              onMouseEnter={() => handlePrefetch(link.href)}
            >
              <div className={`flex-shrink-0 transition-transform duration-300 ${active ? 'scale-110 drop-shadow-[0_0_8px_rgba(168,85,247,0.4)]' : 'group-hover:scale-110'}`}>
                {link.icon}
              </div>
              
              {active && (
                <motion.div 
                  layoutId="active-pill"
                  className="absolute inset-0 bg-purple-500/10 dark:bg-purple-500/5 rounded-2xl border border-purple-500/20 z-[-1]"
                  transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                />
              )}

              <AnimatePresence>
                {isExpanded && (
                  <motion.span
                    initial={{ opacity: 0, x: -5 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -5 }}
                    className="whitespace-nowrap text-sm tracking-tight"
                  >
                    {link.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </div>

      <div className="p-4">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="group flex items-center justify-center w-full h-11 rounded-2xl bg-secondary/50 hover:bg-secondary text-muted-foreground hover:text-foreground transition-all duration-300 border border-border/40"
          title={isExpanded ? "Collapse Sidebar" : "Expand Sidebar"}
        >
          <motion.div
            animate={{ rotate: isExpanded ? 0 : 180 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
          >
            <ChevronLeft size={18} className="transition-transform group-hover:-translate-x-0.5" />
          </motion.div>
        </button>
      </div>
    </aside>
  );
}
