'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell, Menu, X, Sun, Moon, Upload, LayoutDashboard,
  LogOut, Settings, User as UserIcon, Compass, ShieldBan, Rss, Star
} from 'lucide-react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { getInitials } from '@/lib/utils';
import Avatar from '@/components/common/Avatar';

interface NavbarProps {
  isSidebarExpanded?: boolean;
  isAuthenticated?: boolean;
  isAuthLoading?: boolean;
}

export default function Navbar({ isSidebarExpanded, isAuthenticated: isLayoutAuth, isAuthLoading }: NavbarProps) {
  const { user, isAuthenticated: isHookAuth, logout } = useAuth();
  const isAuthenticated = isLayoutAuth ?? isHookAuth;
  const queryClient = useQueryClient();
  const pathname = usePathname();
  const isAdminPage = pathname.startsWith('/admin');
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);
  const [notifOpen, setNotifOpen] = React.useState(false);
  const [scrolled, setScrolled] = React.useState(false);

  const { data: notifData } = useQuery({
    queryKey: ['notifications', 'count'],
    queryFn: async () => {
      const res = await api.get('/users/notifications');
      return { unreadCount: res.data.unreadCount, notifications: res.data.notifications?.slice(0, 5) || [] };
    },
    enabled: isAuthenticated,
    refetchInterval: 30000,
  });

  React.useEffect(() => {
    setMounted(true);
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = (() => {
    if (!user) {
      // Guest: only Admin link (only visible on homepage)
      const isHome = pathname === '/';
      return isHome ? [
        { href: '/admin', label: 'Admin', icon: <ShieldBan size={16} /> },
      ] : [];
    }
    
    // Auth users (Creators, Fans, Admins)
    const links = [
      { href: '/explore', label: 'Explore', icon: <Compass size={16} /> },
      { href: '/feed', label: 'Feed', icon: <Rss size={16} /> },
    ];
    
    if (user.isAdmin || user.isCreator) {
      links.push({ href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={16} /> });
    }

    links.push({ href: '/activity', label: 'Activity', icon: <Star size={16} /> });

    if (user.isAdmin) {
      links.push({ href: '/admin', label: 'Admin', icon: <ShieldBan size={16} /> });
    }

    return links;
  })();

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

  if (isAdminPage) {
    return null;
  }

  return (
    <nav className={`fixed top-0 right-0 z-50 transition-all duration-300 ${
      (isLayoutAuth && !isAuthLoading) ? (isSidebarExpanded ? 'left-0 md:left-64' : 'left-0 md:left-20') : 'left-0'
    } ${
      scrolled ? 'bg-background/80 backdrop-blur-xl border-b border-border shadow-lg' : 'bg-transparent'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Logo + Desktop Links */}
          <div className="flex items-center gap-8">
            <Link 
              href={isAuthenticated ? (user?.isAdmin || user?.isCreator ? '/dashboard' : '/feed') : '/'} 
              className={`flex items-center group transition-opacity hover:opacity-90 ${isAuthenticated ? 'md:hidden' : ''}`}
              onClick={(e) => {
                if (!isAuthenticated && pathname === '/') {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}
            >
              {isAuthenticated ? (
                <span className="text-2xl font-black bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                  FanForge
                </span>
              ) : (
                <img src="/images/logo.png" alt="FanForge" className="h-11 w-auto object-contain" />
              )}
            </Link>

            <div className={`hidden ${isAuthenticated ? '' : 'md:flex'} items-center gap-1`}>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onMouseEnter={() => handlePrefetch(link.href)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    pathname === link.href 
                      ? 'bg-purple-500/10 text-purple-600' 
                      : 'text-muted-foreground hover:text-foreground hover:bg-accent'
                  }`}
                >
                  {link.icon}
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Actions: Tools & Profile */}
          <div className="flex items-center gap-3">
            {/* Theme toggle */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
            >
              {!mounted ? (
                <div className="w-[18px] h-[18px]" />
              ) : theme === 'dark' ? (
                <Sun size={18} />
              ) : (
                <Moon size={18} />
              )}
            </button>

            {isAuthenticated ? (
              <>
                {/* Notifications (Creators Only) */}
                {user?.isCreator && (
                  <div className="relative">
                    <button
                      onClick={() => { setNotifOpen(!notifOpen); setUserMenuOpen(false); }}
                      className="relative p-2 rounded-lg hover:bg-accent transition-colors text-muted-foreground hover:text-foreground"
                    >
                      <Bell size={18} />
                      {(notifData?.unreadCount ?? 0) > 0 && (
                        <span className="absolute top-1 right-1 w-4 h-4 bg-pink-500 text-white text-xs rounded-full flex items-center justify-center">
                          {notifData!.unreadCount > 9 ? '9+' : notifData!.unreadCount}
                        </span>
                      )}
                    </button>
                    <AnimatePresence>
                      {notifOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 8, scale: 0.95 }}
                          className="absolute right-0 mt-2 w-80 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                        >
                          <div className="p-3 border-b border-border flex items-center justify-between">
                            <span className="font-semibold text-sm">Notifications</span>
                            <button 
                              onClick={async () => {
                                await api.put('/users/notifications/read-all');
                                queryClient.invalidateQueries({ queryKey: ['notifications', 'count'] });
                              }}
                              className="text-xs text-purple-500 hover:underline"
                            >
                              Mark all as read
                            </button>
                          </div>
                          {(notifData?.notifications?.length ?? 0) === 0 ? (
                            <div className="p-4 text-center text-muted-foreground text-sm">No notifications</div>
                          ) : (
                            notifData?.notifications?.map((n: { id: string; message?: string; type: string; createdAt: string; isRead: boolean }) => (
                              <div 
                                key={n.id} 
                                onClick={async () => {
                                  if (!n.isRead) {
                                    await api.put(`/users/notifications/${n.id}/read`);
                                    queryClient.invalidateQueries({ queryKey: ['notifications', 'count'] });
                                  }
                                }}
                                className={`p-3 flex gap-3 hover:bg-accent transition-colors cursor-pointer ${!n.isRead ? 'bg-purple-500/5' : ''}`}
                              >
                                <div className="w-8 h-8 rounded-full bg-purple-500/10 flex items-center justify-center text-sm flex-shrink-0">
                                  {n.type === 'new_subscriber' ? '⭐' : n.type === 'new_tip' ? '💰' : n.type === 'new_like' ? '❤️' : '🔔'}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-xs text-foreground leading-snug">{n.message}</p>
                                  <p className="text-xs text-muted-foreground mt-0.5">{new Date(n.createdAt).toLocaleDateString()}</p>
                                </div>
                                {!n.isRead && <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1" />}
                              </div>
                            ))
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Upload button (Creators Only) */}
                {user?.isCreator && (
                  <Link href="/upload" className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium transition-colors">
                    <Upload size={14} />
                    Post
                  </Link>
                )}

                {/* User avatar with dropdown */}
                <div className="relative">
                  <button
                    onClick={() => { setUserMenuOpen(!userMenuOpen); setNotifOpen(false); }}
                    className="w-8 h-8 rounded-full overflow-hidden border-2 border-purple-500 hover:border-pink-500 transition-colors"
                  >
                    {user?.profileImage ? (
                      <Image src={user.profileImage} alt={user.username} width={32} height={32} className="object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                        {getInitials(user?.username || 'U')}
                      </div>
                    )}
                  </button>
                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-56 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                      >
                        <div className="p-3 border-b border-border">
                          <p className="font-semibold text-sm">@{user?.username}</p>
                          <p className="text-xs text-muted-foreground">{user?.email}</p>
                        </div>
                        {[
                          ...(user?.isCreator
                            ? [
                                { href: `/creator/${user?.username}`, label: 'My Creator Page', icon: <UserIcon size={14} /> },
                                { href: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={14} /> },
                              ]
                            : [{ href: '/me', label: 'My Profile', icon: <UserIcon size={14} /> }]),
                          { href: '/settings', label: 'Settings', icon: <Settings size={14} /> },
                        ].map((item) => (
                          <Link key={item.href} href={item.href} onClick={() => setUserMenuOpen(false)}
                            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-accent transition-colors">
                            {item.icon} {item.label}
                          </Link>
                        ))}
                        <button
                          onClick={logout}
                          className="w-full flex items-center gap-2 px-3 py-2 text-sm text-destructive hover:bg-destructive/10 transition-colors"
                        >
                          <LogOut size={14} /> Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : null}

            {/* Mobile menu toggle — only show when there are nav links */}
            {navLinks.length > 0 && (
              <button
                className="md:hidden p-2 rounded-lg hover:bg-accent transition-colors"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium hover:bg-accent transition-colors"
                >
                  {link.icon} {link.label}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
