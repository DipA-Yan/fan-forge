'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, Zap, Moon, Sun, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from 'next-themes';

const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const { login } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const [showPass, setShowPass] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loginError, setLoginError] = React.useState('');
  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });

  React.useEffect(() => setMounted(true), []);

  const onSubmit = async (data: LoginForm) => {
    setIsLoading(true);
    setLoginError('');
    try {
      await login(data);
    } catch (e) {
      const err = e as { response?: { data?: { message?: string } } };
      setLoginError(err?.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex relative">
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

      {/* Left branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-bg flex-col justify-center p-12 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <img src="/images/logo.png" alt="FanForge" className="h-20 w-auto object-contain drop-shadow-2xl" />
          </div>
          <h2 className="text-4xl font-black text-white mb-4">Welcome back,<br />creator. 👋</h2>
          <p className="text-white/70 text-lg">Your fans are waiting. Log in to see your dashboard, check earnings, and share new content.</p>
        </div>
        {[...Array(3)].map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white/10"
            style={{ width: `${(i + 1) * 150}px`, height: `${(i + 1) * 150}px`, top: `-${(i + 1) * 20}px`, left: `-${(i + 1) * 20}px` }} />
        ))}
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="lg:hidden flex items-center gap-2 mb-8">
            <img src="/images/logo.png" alt="FanForge" className="h-14 w-auto object-contain" />
          </div>
          <h1 className="text-3xl font-black mb-2">Log in</h1>
          <p className="text-muted-foreground mb-6">Welcome back to FanForge</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {loginError && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-xl">
                {loginError}
              </div>
            )}
            <div>
              <label className="block text-sm font-medium mb-1.5">Email</label>
              <input
                {...register('email')}
                type="email"
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <div className="relative">
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-sm font-medium">Password</label>
              </div>
              <input
                {...register('password')}
                type={showPass ? 'text' : 'password'}
                placeholder="Your password"
                className="w-full px-4 py-3 pr-10 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-9 text-muted-foreground hover:text-foreground">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isLoading ? <Zap size={18} className="animate-spin" /> : <LogIn size={18} />}
              {isLoading ? 'Logging in...' : 'Log In'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            {"Don't have an account? "}
            <Link href="/signup" className="text-purple-500 hover:underline font-medium">Sign up free</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
