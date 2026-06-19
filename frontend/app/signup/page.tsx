'use client';

import React from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Loader2, Zap, User, Sparkles, Sun, Moon, ArrowLeft } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';

const signupSchema = z.object({
  username: z.string().min(3, 'Min 3 chars').max(30, 'Max 30 chars').regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, underscores only'),
  email: z.string().email('Invalid email'),
  password: z.string().min(8, 'Min 8 chars').regex(/[0-9]/, 'Must contain at least one number'),
  confirmPassword: z.string(),
}).refine(data => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
});

type SignupForm = z.infer<typeof signupSchema>;
type Role = 'fan' | 'creator';

export default function SignupPage() {
  const { register: registerUser, isRegistering, registerError } = useAuth();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);
  const router = useRouter();
  const [showPass, setShowPass] = React.useState(false);
  const [role, setRole] = React.useState<Role>('fan');
  const { register, handleSubmit, formState: { errors } } = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  React.useEffect(() => setMounted(true), []);

  const onSubmit = async (data: SignupForm) => {
    try {
      await registerUser({ 
        username: data.username, 
        email: data.email, 
        password: data.password,
        isCreator: role === 'creator'
      });
      // useAuth automatically handles routing on success
    } catch (e) {
      // Error handled by useAuth
    }
  };

  const errorMsg = registerError ? (registerError as { response?: { data?: { message?: string } } })?.response?.data?.message || 'Registration failed' : null;

  return (
    <div className="min-h-screen flex relative">
      {/* Top Header Actions */}
      <div className="absolute top-6 left-6 right-6 z-50 flex items-center justify-between">
        <Link 
          href="/" 
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-background/50 backdrop-blur-md border border-border text-xs font-bold hover:bg-accent transition-all group lg:text-white lg:border-white/20 lg:hover:bg-white/10"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          Home
        </Link>
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="p-2 rounded-lg bg-background/50 backdrop-blur-md border border-border hover:bg-accent transition-all text-muted-foreground hover:text-foreground lg:text-white/70 lg:border-white/20 lg:hover:text-white lg:hover:bg-white/10"
        >
          {mounted && (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />)}
        </button>
      </div>

      {/* Left branding */}
      <div className="hidden lg:flex lg:w-1/2 gradient-bg flex-col justify-between p-12 relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <img src="/images/logo.png" alt="FanForge" className="h-20 w-auto object-contain drop-shadow-2xl" />
          </div>
          <h2 className="text-4xl font-black text-white mb-4">Join 10,000+ creators<br />already earning</h2>
          <p className="text-white/70 text-lg leading-relaxed">Start monetizing your passion today. Set your price, share your content, and grow your community.</p>
          <div className="mt-8 space-y-3">
            {['✓ Free to join, no setup fees', '✓ Keep up to 95% of earnings', '✓ Cancel anytime', '✓ Stripe-powered secure payments'].map((f) => (
              <div key={f} className="text-white/80 text-sm font-medium">{f}</div>
            ))}
          </div>
        </div>
        <div className="flex gap-4">
          {[{ value: '10K+', label: 'Creators' }, { value: '$120K', label: 'Paid out' }, { value: '50K+', label: 'Fans' }].map((s) => (
            <div key={s.label} className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl p-4 flex-1 text-center">
              <div className="text-2xl font-black text-white">{s.value}</div>
              <div className="text-xs text-white/60 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
        {[...Array(4)].map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white/10 mix-blend-overlay"
            style={{ width: `${(i + 1) * 120}px`, height: `${(i + 1) * 120}px`, bottom: `-${(i + 1) * 30}px`, right: `-${(i + 1) * 30}px` }} />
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
          <h1 className="text-3xl font-black mb-2">Create account ✨</h1>
          <p className="text-muted-foreground mb-6">Join the FanForge creator economy</p>

          {/* Role selector */}
          <div className="grid grid-cols-2 gap-3 mb-6 p-1 bg-muted rounded-2xl">
            <button
              type="button"
              onClick={() => setRole('fan')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${role === 'fan' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <User size={16} />
              Join as Fan
            </button>
            <button
              type="button"
              onClick={() => setRole('creator')}
              className={`flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${role === 'creator' ? 'bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
            >
              <Sparkles size={16} />
              Start as Creator
            </button>
          </div>

          {role === 'creator' && (
            <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
              className="mb-4 p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-600 dark:text-purple-400 text-xs font-medium flex gap-2 items-start">
              <Sparkles size={14} className="flex-shrink-0 mt-0.5" />
              After creating your account, you&apos;ll set up your creator profile — bio, banner, subscription price, and categories.
            </motion.div>
          )}

          {errorMsg && (
            <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-sm">{errorMsg}</div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1.5">Username</label>
              <input
                {...register('username')}
                placeholder="yourname"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
              {errors.username && <p className="mt-1 text-xs text-destructive">{errors.username.message}</p>}
            </div>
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
              <label className="block text-sm font-medium mb-1.5">Password</label>
              <input
                {...register('password')}
                type={showPass ? 'text' : 'password'}
                placeholder="Min 8 chars, 1 number"
                className="w-full px-4 py-3 pr-10 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-9 text-muted-foreground hover:text-foreground">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
            </div>
            <div className="relative">
              <label className="block text-sm font-medium mb-1.5">Confirm Password</label>
              <input
                {...register('confirmPassword')}
                type={showPass ? 'text' : 'password'}
                placeholder="Repeat your password"
                className="w-full px-4 py-3 pr-10 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
              />
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-9 text-muted-foreground hover:text-foreground">
                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              {errors.confirmPassword && <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isRegistering}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 mt-2"
            >
              {isRegistering ? <Loader2 size={18} className="animate-spin" /> : <Zap size={18} />}
              {isRegistering ? 'Creating account...' : role === 'creator' ? 'Continue to Creator Setup' : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{' '}
            <Link href="/login" className="text-purple-500 hover:underline font-medium">Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
