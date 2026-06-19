'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { Upload, X, ImageIcon, Video, Loader2, CheckCircle } from 'lucide-react';
import { useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';

export default function UploadPage() {
  const { user } = useAuth();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [file, setFile] = React.useState<File | null>(null);
  const [preview, setPreview] = React.useState<string | null>(null);
  const [caption, setCaption] = React.useState('');
  const [visibility, setVisibility] = React.useState<'public' | 'subscribers' | 'paid'>('public');
  const [price, setPrice] = React.useState('');
  const [uploading, setUploading] = React.useState(false);
  const [progress, setProgress] = React.useState(0);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState('');
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const dropRef = React.useRef<HTMLDivElement>(null);

  const handleFile = (f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (uploading) return;
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setUploading(true);
    setProgress(0);

    if (!file && !caption.trim()) {
      setError('Please add a photo, video, or write a caption before posting.');
      setUploading(false);
      return;
    }

    if (visibility === 'paid' && (!price || parseFloat(price) <= 0)) {
      setError('Please set a valid price for your paid post.');
      setUploading(false);
      return;
    }

    const formData = new FormData();
    if (file) formData.append('media', file);
    formData.append('caption', caption);
    formData.append('visibility', visibility);
    if (visibility === 'paid' && price) formData.append('price', price);

    try {
      // Simulate progress
      const interval = setInterval(() => setProgress((p) => Math.min(p + 10, 90)), 300);
      await api.post('/posts/create', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      clearInterval(interval);
      setProgress(100);
      setSuccess(true);
      setTimeout(() => router.push(`/creator/${user?.username}`), 2000);
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  if (!user?.isCreator) return (
    <div className="max-w-md mx-auto px-4 py-16 text-center">
      <h2 className="text-2xl font-bold mb-4">Creator account required</h2>
      <p className="text-muted-foreground mt-2">You need a creator account to post content. Please contact support.</p>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black mb-2">Create a Post</h1>
      <p className="text-muted-foreground mb-8">Share exclusive content with your subscribers</p>

      {success ? (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
          <CheckCircle size={64} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Post published! 🎉</h2>
          <p className="text-muted-foreground">Redirecting to your profile...</p>
        </motion.div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Drag and drop zone */}
          <div
            ref={dropRef}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            onClick={() => {
              if (!uploading) fileInputRef.current?.click();
            }}
            className="relative border-2 border-dashed border-border rounded-2xl overflow-hidden cursor-pointer hover:border-purple-500 transition-colors"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*,video/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            {preview ? (
              <div className="relative">
                {file?.type.startsWith('video/') ? (
                  <video src={preview} controls className="w-full max-h-80 object-contain bg-black" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={preview} alt="Preview" className="w-full max-h-80 object-cover" />
                )}
                {!uploading && (
                  <button
                    type="button"
                    onClick={(e) => { e.stopPropagation(); setFile(null); setPreview(null); }}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black/80"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3 py-16 px-4">
                <div className="w-14 h-14 rounded-2xl bg-purple-500/10 flex items-center justify-center">
                  <Upload size={24} className="text-purple-500" />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Drag & drop or click to upload</p>
                  <p className="text-sm text-muted-foreground mt-1">Images and videos up to 100MB</p>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><ImageIcon size={12} /> JPEG, PNG, GIF, WebP</span>
                  <span className="flex items-center gap-1"><Video size={12} /> MP4, MOV, AVI</span>
                </div>
              </div>
            )}
          </div>

          {/* Caption */}
          <div>
            <label className="block text-sm font-medium mb-2">Caption</label>
            <textarea
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              disabled={uploading}
              rows={3}
              placeholder="Write a caption for your post..."
              className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none text-sm disabled:opacity-50"
            />
          </div>

          {/* Visibility */}
          <div>
            <label className="block text-sm font-medium mb-3">Visibility</label>
            <div className="grid grid-cols-3 gap-3">
              {[
                { value: 'public', label: '🌍 Public', desc: 'Everyone can see this' },
                { value: 'subscribers', label: '🔒 Subscribers', desc: 'Only your subscribers' },
                { value: 'paid', label: '💰 Paid Post', desc: 'One-time unlock fee' },
              ].map((opt) => {
                const isSubscribersOpt = opt.value === 'subscribers';
                const noSubscriptionPrice = isSubscribersOpt && !user?.subscriptionPrice;
                const isDisabled = uploading || noSubscriptionPrice;

                return (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => setVisibility(opt.value as typeof visibility)}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      isDisabled 
                        ? 'opacity-50 cursor-not-allowed border-border bg-accent/50' 
                        : visibility === opt.value 
                          ? 'border-purple-500 bg-purple-500/10' 
                          : 'border-border hover:border-purple-500/50'
                    }`}
                  >
                    <div className="font-medium text-sm mb-0.5">{opt.label}</div>
                    <div className="text-xs text-muted-foreground">
                      {noSubscriptionPrice ? <span className="text-destructive font-semibold">Set price in settings</span> : opt.desc}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Price input for paid posts */}
          {visibility === 'paid' && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}>
              <label className="block text-sm font-medium mb-2">Unlock Price ($)</label>
              <input
                type="number"
                min="0.99"
                step="0.01"
                value={price}
                disabled={uploading}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="2.99"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm disabled:opacity-50"
              />
            </motion.div>
          )}

          {/* Progress bar */}
          {uploading && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Uploading to Cloudinary...</span>
                <span className="text-purple-500 font-medium">{progress}%</span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-600 to-pink-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.3 }}
                />
              </div>
            </div>
          )}

          {error && <p className="text-destructive text-sm">{error}</p>}

          <button
            type="submit"
            disabled={uploading}
            className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
          >
            {uploading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {uploading ? 'Publishing...' : 'Publish Post'}
          </button>
        </form>
      )}
    </div>
  );
}
