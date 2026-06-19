'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Users, FileText, Flag, BarChart2, ShieldOff, Loader2, Eye, EyeOff, Moon, Sun, ArrowLeft } from 'lucide-react';
import { useTheme } from 'next-themes';
import Avatar from '@/components/common/Avatar';
import { formatDate, formatCurrency } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

type AdminTab = 'dashboard' | 'users' | 'posts' | 'reports';

interface AdminStats {
  totalUsers: number;
  totalCreators: number;
  totalFans: number;
  totalPosts: number;
  totalSubscriptions: number;
}

interface AdminUser {
  id: string;
  username: string;
  email: string;
  profileImage?: string;
  isCreator: boolean;
  createdAt: string;
  reportsReceived?: number;
  reportsMade?: number;
}

interface AdminPost {
  id: string;
  caption?: string;
  mediaType?: string;
  visibility: string;
  createdAt: string;
  creator: { username: string; profileImage?: string };
}

interface Report {
  id: string;
  targetType: string;
  reason: string;
  status: string;
  createdAt: string;
  reporter: { username: string; profileImage?: string };
  targetInfo?: { username?: string; profileImage?: string; isCreator?: boolean; postId?: string } | null;
}

export default function AdminPage() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [adminId, setAdminId] = React.useState('');
  const [adminPass, setAdminPass] = React.useState('');
  const [showPass, setShowPass] = React.useState(false);
  const [isAuthed, setIsAuthed] = React.useState(false);
  const [authError, setAuthError] = React.useState('');
  const [activeTab, setActiveTab] = React.useState<AdminTab>('dashboard');


  React.useEffect(() => {
    setMounted(true);
    const token = localStorage.getItem('fanforge_token');
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        if (payload.isAdmin) {
          setIsAuthed(true);
        }
      } catch (e) {
        localStorage.removeItem('fanforge_token');
      }
    }
  }, []);

  const handleSignout = () => {
    localStorage.removeItem('fanforge_token');
    setAdminId('');
    setAdminPass('');
    setIsAuthed(false);
  };

  const { data: statsData, isLoading: statsLoading } = useQuery<{ stats: AdminStats }>({
    queryKey: ['admin', 'stats'],
    queryFn: async () => {
      const res = await api.get('/admin/stats');
      return res.data;
    },
    enabled: isAuthed,
    refetchInterval: 30000,
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<{ users: AdminUser[] }>({
    queryKey: ['admin', 'users'],
    queryFn: async () => {
      const res = await api.get('/admin/users');
      return res.data;
    },
    enabled: isAuthed && activeTab === 'users',
    refetchInterval: 30000,
  });

  const { data: postsData, isLoading: postsLoading } = useQuery<{ posts: AdminPost[] }>({
    queryKey: ['admin', 'posts'],
    queryFn: async () => {
      const res = await api.get('/admin/posts');
      return res.data;
    },
    enabled: isAuthed && activeTab === 'posts',
    refetchInterval: 30000,
  });

  const { data: reportsData, isLoading: reportsLoading } = useQuery<{ reports: Report[] }>({
    queryKey: ['admin', 'reports'],
    queryFn: async () => {
      const res = await api.get('/admin/reports');
      return res.data;
    },
    enabled: isAuthed && activeTab === 'reports',
    refetchInterval: 30000,
  });



  const [authLoading, setAuthLoading] = React.useState(false);

  const handleLogin = async () => {
    try {
      setAuthLoading(true);
      setAuthError('');
      
      const res = await api.post('/auth/admin-login', { adminId, adminPass });
      
      if (res.data.success && res.data.token) {
        localStorage.setItem('fanforge_token', res.data.token);
        setIsAuthed(true);
      } else {
        setAuthError('Invalid admin credentials. Try again.');
      }
    } catch (err: any) {
      setAuthError(err.response?.data?.message || 'Failed to authenticate admin.');
    } finally {
      setAuthLoading(false);
    }
  };

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <BarChart2 size={16} /> },
    { id: 'users', label: 'Users', icon: <Users size={16} /> },
    { id: 'posts', label: 'Posts', icon: <FileText size={16} /> },
    { id: 'reports', label: 'Reports', icon: <Flag size={16} /> },
  ];

  if (!isAuthed) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative">
        {/* Top Header Actions */}
        <div className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between">
          <Link 
            href="/" 
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/50 backdrop-blur-md border border-border text-xs font-bold hover:bg-accent transition-all group"
          >
            <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
            Home
          </Link>
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-background/50 backdrop-blur-md border border-border hover:bg-accent transition-all text-muted-foreground hover:text-foreground"
          >
            {mounted && (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />)}
          </button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm bg-card border border-border rounded-2xl p-8">
          <div className="flex flex-col items-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center mb-4 shadow-lg shadow-purple-500/20">
              <ShieldOff size={24} className="text-white" />
            </div>
            <h1 className="text-2xl font-black">Admin Access</h1>
            <p className="text-muted-foreground text-sm text-center mt-2">This area is restricted. Enter admin credentials to continue.</p>
          </div>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive text-sm text-center">{authError}</div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Admin ID</label>
              <input type="text" value={adminId} onChange={(e) => setAdminId(e.target.value)}
                placeholder="Enter admin ID"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none text-sm transition-all" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <div className="relative">
                <input 
                  type={showPass ? 'text' : 'password'} 
                  value={adminPass} 
                  onChange={(e) => setAdminPass(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none text-sm transition-all" 
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-1"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
            <button 
              onClick={handleLogin}
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold hover:opacity-90 transition-all text-sm flex items-center justify-center gap-2 disabled:opacity-70"
            >
              {authLoading && <Loader2 size={16} className="animate-spin" />}
              {authLoading ? 'Verifying...' : 'Access Admin Panel'}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  const stats = statsData?.stats;
  const users = usersData?.users || [];
  const posts = postsData?.posts || [];
  const reports = reportsData?.reports || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 relative">
      <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-3xl font-black">Admin Panel</h1>
            <p className="text-muted-foreground text-sm">Platform management dashboard</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="p-2 rounded-lg bg-background border border-border hover:bg-accent transition-all text-muted-foreground hover:text-foreground"
          >
            {mounted && (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />)}
          </button>
          <button onClick={handleSignout} className="px-4 py-2 rounded-xl border border-border text-sm font-bold text-muted-foreground hover:text-foreground hover:bg-accent transition-all">
            Sign out
          </button>
        </div>
      </div>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-2">
        {tabs.map((tab) => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium flex-shrink-0 transition-all ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'bg-card border border-border hover:border-purple-500 text-muted-foreground hover:text-foreground'}`}>
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'dashboard' && (
        statsLoading ? (
          <div className="flex items-center justify-center py-16"><Loader2 size={28} className="animate-spin text-purple-500" /></div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Creators', value: (stats?.totalCreators || 0).toLocaleString(), color: 'from-purple-600 to-purple-900' },
              { label: 'Total Fans', value: (stats?.totalFans || 0).toLocaleString(), color: 'from-pink-600 to-rose-900' },
              { label: 'Total Posts', value: (stats?.totalPosts || 0).toLocaleString(), color: 'from-blue-600 to-indigo-900' },
              { label: 'Subscriptions', value: (stats?.totalSubscriptions || 0).toLocaleString(), color: 'from-green-600 to-emerald-900' },
            ].map((stat, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}
                className={`bg-gradient-to-br ${stat.color} rounded-2xl p-5 text-white`}>
                <div className="text-2xl font-black mb-1">{stat.value}</div>
                <div className="text-xs text-white/70">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        )
      )}

      {activeTab === 'users' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h2 className="font-bold">All Users ({users.length})</h2>
          </div>
          {usersLoading ? (
            <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-purple-500" /></div>
          ) : users.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No users found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {['User', 'Email', 'Role', 'Reports Received', 'Joined'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar src={u.profileImage} username={u.username} size={32} />
                            <span className="font-medium">@{u.username}</span>
                          </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-3">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${u.isCreator ? 'bg-purple-500/10 text-purple-500' : 'bg-muted text-muted-foreground'}`}>
                          {u.isCreator ? 'Creator' : 'Fan'}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {u.reportsReceived! > 0 ? (
                          <span className="px-1.5 py-0.5 rounded text-xs font-bold bg-red-500/10 text-red-500">{u.reportsReceived} reports</span>
                        ) : (
                          <span className="text-muted-foreground text-xs">Clean</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">{formatDate(u.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'posts' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h2 className="font-bold">All Posts ({posts.length})</h2>
          </div>
          {postsLoading ? (
            <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-purple-500" /></div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No posts found</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {['Creator', 'Caption', 'Type', 'Visibility', 'Created'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar src={post.creator.profileImage} username={post.creator.username} size={24} />
                            <span className="font-medium text-xs">@{post.creator.username}</span>
                          </div>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs"><p className="truncate">{post.caption || '—'}</p></td>
                      <td className="px-4 py-3"><span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">{post.mediaType || 'text'}</span></td>
                      <td className="px-4 py-3">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${post.visibility === 'public' ? 'bg-green-500/10 text-green-500' : post.visibility === 'subscribers' ? 'bg-purple-500/10 text-purple-500' : 'bg-amber-500/10 text-amber-500'}`}>
                          {post.visibility}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(post.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="bg-card border border-border rounded-2xl overflow-hidden">
          <div className="p-4 border-b border-border">
            <h2 className="font-bold">Reports ({reports.length})</h2>
          </div>
          {reportsLoading ? (
            <div className="flex items-center justify-center py-16"><Loader2 size={24} className="animate-spin text-purple-500" /></div>
          ) : reports.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground text-sm">No reports yet — the platform looks clean! ✅</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50">
                  <tr>
                    {['Reporter', 'Target', 'Type', 'Reason', 'Status', 'Date'].map((h) => (
                      <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-muted-foreground">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {reports.map((report) => (
                    <tr key={report.id} className="hover:bg-accent/50 transition-colors">
                      <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Avatar src={report.reporter.profileImage} username={report.reporter.username} size={28} />
                            <span className="text-xs font-medium">@{report.reporter.username}</span>
                          </div>
                      </td>
                      <td className="px-4 py-3">
                        {report.targetInfo ? (
                          <div className="flex items-center gap-2">
                            {report.targetType === 'user' ? (
                              <>
                                <Avatar src={report.targetInfo.profileImage} username={report.targetInfo.username || ''} size={28} />
                                <span className="text-xs font-medium">@{report.targetInfo.username}</span>
                              </>
                            ) : (
                              <>
                                <Avatar src={report.targetInfo.profileImage} username={report.targetInfo.username || ''} size={28} />
                                <span className="text-xs font-medium text-muted-foreground">Post by @{report.targetInfo.username}</span>
                              </>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">Unknown/Deleted</span>
                        )}
                      </td>
                      <td className="px-4 py-3"><span className="px-1.5 py-0.5 rounded text-xs bg-muted text-muted-foreground">{report.targetType}</span></td>
                      <td className="px-4 py-3 text-muted-foreground max-w-xs"><p className="truncate text-xs">{report.reason}</p></td>
                      <td className="px-4 py-3">
                        <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${report.status === 'pending' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}>
                          {report.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{formatDate(report.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
