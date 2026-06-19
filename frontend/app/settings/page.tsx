'use client';

import React from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { User, Settings, CreditCard, Upload, Loader2, Camera, ShieldCheck } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import Avatar from '@/components/common/Avatar';
import { toast } from 'react-hot-toast';
import imageCompression from 'browser-image-compression';

type SettingsTab = 'profile' | 'creator' | 'payment';

export default function SettingsPage() {
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = React.useState<SettingsTab>('profile');
  const [bio, setBio] = React.useState('');
  const [subscriptionPrice, setSubscriptionPrice] = React.useState('');
  const [selectedCategories, setSelectedCategories] = React.useState<string[]>([]);
  const [selectedProfileImage, setSelectedProfileImage] = React.useState<File | null>(null);
  const [profileImagePreview, setProfileImagePreview] = React.useState<string | null>(null);
  const [selectedBannerImage, setSelectedBannerImage] = React.useState<File | null>(null);
  const [bannerImagePreview, setBannerImagePreview] = React.useState<string | null>(null);
  const [isActivityPublic, setIsActivityPublic] = React.useState<boolean>(true);

  // Fetch real categories from the database
  const { data: categoriesData } = useQuery<{ categories: { id: string; name: string }[] }>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/explore/categories');
      return res.data;
    },
  });
  const categories = categoriesData?.categories || [];

  React.useEffect(() => {
    if (user) {
      setBio(user.bio || '');
      setSubscriptionPrice(user.subscriptionPrice?.toString() || '');
      // Pre-select creator's existing categories using real IDs
      if (user.creatorCategories && Array.isArray(user.creatorCategories)) {
        setSelectedCategories(user.creatorCategories.map((cc: any) => cc.categoryId || cc.category?.id).filter(Boolean));
      }
      setIsActivityPublic(user.isActivityPublic ?? true);
    }
  }, [user]);

  // Price lock logic — permanently locked if price > 0
  const isPriceLocked = !!(user?.subscriptionPrice && user.subscriptionPrice > 0);

  // Upload profile/banner image — always allowed
  const updateProfileMutation = useMutation({
    mutationFn: async (formData: FormData) => {
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data.user;
    },
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(['auth', 'me'], updatedUser);
      if (user?.username) {
        queryClient.invalidateQueries({ queryKey: ['posts', 'creator', user.username] });
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success('Profile image saved!');
      setSelectedProfileImage(null);
      setProfileImagePreview(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to upload image.');
    }
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: 'profileImage' | 'bannerImage') => {
    if (!e.target.files?.[0]) return;
    const file = e.target.files[0];
    
    // Compress image
    const options = {
      maxSizeMB: field === 'profileImage' ? 2 : 4,
      maxWidthOrHeight: field === 'profileImage' ? 800 : 1920,
      useWebWorker: true,
    };
    
    try {
      const compressedFile = await imageCompression(file, options);
      const previewUrl = URL.createObjectURL(compressedFile);
      
      if (field === 'profileImage') {
        setSelectedProfileImage(compressedFile);
        setProfileImagePreview(previewUrl);
      } else {
        setSelectedBannerImage(compressedFile);
        setBannerImagePreview(previewUrl);
      }
    } catch (error) {
      console.error('Image compression error:', error);
      toast.error('Failed to process image. Please try another one.');
    } finally {
      e.target.value = ''; // Reset input to allow re-uploading the same file
    }
  };

  // Save Bio
  const saveBioMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('bio', bio);
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data.user);
      if (user?.username) {
        queryClient.invalidateQueries({ queryKey: ['creator', user.username] });
      }
      toast.success('Bio saved!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save bio.');
    }
  });

  // Save Banner
  const saveBannerMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      if (selectedBannerImage) {
        formData.append('bannerImage', selectedBannerImage);
      }
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data.user);
      if (user?.username) {
        queryClient.invalidateQueries({ queryKey: ['creator', user.username] });
      }
      toast.success('Banner saved!');
      setSelectedBannerImage(null);
      setBannerImagePreview(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save banner.');
    }
  });

  // Save Category
  const saveCategoryMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('categoryIds', JSON.stringify(selectedCategories));
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data.user);
      if (user?.username) {
        queryClient.invalidateQueries({ queryKey: ['creator', user.username] });
      }
      queryClient.invalidateQueries({ queryKey: ['feed'] });
      toast.success('Category saved!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save category.');
    }
  });

  // Save Privacy Toggle
  const savePrivacyMutation = useMutation({
    mutationFn: async (newValue: boolean) => {
      const formData = new FormData();
      formData.append('isActivityPublic', String(newValue));
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(['auth', 'me'], data.user);
      if (user?.username) {
        queryClient.invalidateQueries({ queryKey: ['creator', user.username] });
      }
      toast.success('Privacy settings saved!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to save privacy.');
    }
  });

  // Save subscription price ONLY — separate from bio/category
  const savePriceMutation = useMutation({
    mutationFn: async () => {
      const formData = new FormData();
      formData.append('subscriptionPrice', subscriptionPrice);
      const r = await api.put('/users/update-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return r.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] });
      toast.success('Subscription price updated!');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update price.');
    }
  });

  const tabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User size={16} /> },
    ...(user?.isCreator ? [
      { id: 'creator' as SettingsTab, label: 'Creator Settings', icon: <Settings size={16} /> },
      { id: 'payment' as SettingsTab, label: 'Payment', icon: <CreditCard size={16} /> },
    ] : []),
  ];

  if (isLoading) return <div className="flex items-center justify-center min-h-[60vh]"><div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-black mb-8">Settings</h1>

      <div className="flex flex-col sm:flex-row gap-6">
        {/* Tab sidebar */}
        <div className="sm:w-52 flex-shrink-0">
          <div className="flex sm:flex-col gap-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${activeTab === tab.id ? 'bg-purple-600 text-white' : 'hover:bg-accent text-muted-foreground hover:text-foreground'}`}
              >
                {tab.icon} <span className="hidden sm:inline">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Content area */}
        <div className="flex-1 bg-card border border-border rounded-2xl p-6">
          {activeTab === 'profile' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <h2 className="text-xl font-bold">Profile Settings</h2>
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar src={profileImagePreview || user?.profileImage} username={user?.username || ''} size={72} />
                  <label className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center cursor-pointer hover:bg-purple-700 transition-colors">
                    <Camera size={12} className="text-white" />
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'profileImage')} />
                  </label>
                </div>
                <div>
                  <p className="font-semibold">@{user?.username}</p>
                  <p className="text-xs text-muted-foreground">Click the camera icon to select a new avatar</p>
                  {user?.isCreator && (
                    <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 text-xs font-medium">
                      <ShieldCheck size={11} /> Creator
                    </span>
                  )}
                </div>
              </div>

              {selectedProfileImage && (
                <button
                  onClick={() => {
                    const formData = new FormData();
                    formData.append('profileImage', selectedProfileImage);
                    updateProfileMutation.mutate(formData);
                  }}
                  disabled={updateProfileMutation.isPending}
                  className="px-6 py-2 mt-4 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {updateProfileMutation.isPending ? <><Loader2 size={14} className="animate-spin" /> Saving...</> : 'Save Profile Image'}
                </button>
              )}
            </motion.div>
          )}

          {activeTab === 'creator' && user?.isCreator && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <h2 className="text-xl font-bold">Creator Settings</h2>
              
              {/* Bio */}
              <div className="bg-muted/30 p-5 rounded-2xl border border-border">
                <div className="flex justify-between items-start mb-2">
                  <label className="block text-sm font-bold">Bio</label>
                  <button
                    onClick={() => saveBioMutation.mutate()}
                    disabled={saveBioMutation.isPending}
                    className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    {saveBioMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Save Bio'}
                  </button>
                </div>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={4}
                  maxLength={500}
                  placeholder="Tell fans about yourself..."
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none resize-none text-sm"
                />
              </div>

              {/* Banner */}
              <div className="bg-muted/30 p-5 rounded-2xl border border-border">
                <div className="flex justify-between items-start mb-2">
                  <label className="block text-sm font-bold">Banner Image</label>
                  <button
                    onClick={() => saveBannerMutation.mutate()}
                    disabled={saveBannerMutation.isPending || !selectedBannerImage}
                    className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    {saveBannerMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Save Banner'}
                  </button>
                </div>
                <label className="relative flex flex-col items-center justify-center gap-2 p-4 h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:border-purple-500 transition-colors overflow-hidden">
                  {(bannerImagePreview || user?.bannerImage) && (
                    <img src={bannerImagePreview || user?.bannerImage} alt="Banner" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                  )}
                  <div className="relative z-10 flex flex-col items-center gap-2 bg-background/80 p-2 rounded-lg backdrop-blur-sm">
                    <Upload size={20} className="text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">Select a new banner</span>
                  </div>
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'bannerImage')} />
                </label>
              </div>

              {/* Category */}
              <div className="bg-muted/30 p-5 rounded-2xl border border-border">
                <div className="flex justify-between items-start mb-3">
                  <label className="block text-sm font-bold">Content Category (Select One)</label>
                  <button
                    onClick={() => saveCategoryMutation.mutate()}
                    disabled={saveCategoryMutation.isPending}
                    className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    {saveCategoryMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Save Category'}
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {categories.length === 0 ? (
                    <p className="text-sm text-muted-foreground">Loading categories...</p>
                  ) : categories.map((cat) => (
                    <button key={cat.id} type="button"
                      onClick={() => setSelectedCategories([cat.id])}
                      className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${selectedCategories.includes(cat.id) ? 'bg-purple-600 text-white border-purple-600' : 'border-border hover:border-purple-500 text-muted-foreground'}`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Activity Privacy Toggle */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-muted/30 border border-border gap-4">
                <div>
                  <p className="font-bold text-sm">Public Activity Feed</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">Allow anyone visiting your profile to see your recent tips, likes, and subscribers.</p>
                </div>
                <div className="flex items-center gap-4">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" checked={isActivityPublic} onChange={(e) => setIsActivityPublic(e.target.checked)} />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
                  </label>
                  <button
                    onClick={() => savePrivacyMutation.mutate(isActivityPublic)}
                    disabled={savePrivacyMutation.isPending}
                    className="px-4 py-1.5 rounded-lg bg-purple-600 text-white text-xs font-bold hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 transition-colors"
                  >
                    {savePrivacyMutation.isPending ? <Loader2 size={12} className="animate-spin" /> : 'Save'}
                  </button>
                </div>
              </div>

              {/* Price Section */}
              <div className="border-t border-border pt-6">
                <label className="block text-sm font-bold mb-2">Monthly Subscription Price ($)</label>
                
                {isPriceLocked ? (
                  <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-600 dark:text-amber-400 mb-3">
                    🔒 Your current price is <strong>${user?.subscriptionPrice?.toFixed(2)}</strong>.
                    This price is permanently locked and cannot be changed.
                  </div>
                ) : (
                  <p className="text-xs text-green-600 dark:text-green-400 mb-3">
                    ✅ Set your initial subscription price here. Note: You can only set this once!
                  </p>
                )}

                <input
                  type="number"
                  min="0.99"
                  step="0.01"
                  value={subscriptionPrice}
                  onChange={(e) => setSubscriptionPrice(e.target.value)}
                  disabled={isPriceLocked}
                  placeholder="e.g. 9.99"
                  className={`w-full px-4 py-3 rounded-xl bg-background border border-border outline-none text-sm transition-all
                    ${isPriceLocked ? 'opacity-50 cursor-not-allowed' : 'focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20'}`}
                />

                <button
                  onClick={() => savePriceMutation.mutate()}
                  disabled={savePriceMutation.isPending || isPriceLocked}
                  className="mt-3 px-6 py-2 rounded-xl bg-green-600 text-white font-bold hover:bg-green-700 disabled:opacity-50 flex items-center gap-2"
                >
                  {savePriceMutation.isPending
                    ? <><Loader2 size={14} className="animate-spin" /> Saving...</>
                    : 'Save Price'}
                </button>
              </div>
            </motion.div>
          )}

          {activeTab === 'payment' && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
              <h2 className="text-xl font-bold">Payment Settings</h2>
              <div className="p-4 rounded-xl bg-muted/50 border border-border">
                <p className="text-sm text-muted-foreground">Your customer ID: {user?.stripeCustomerId || 'Not linked'}</p>
              </div>
            </motion.div>
          )}

        </div>
      </div>
    </div>
  );
}
