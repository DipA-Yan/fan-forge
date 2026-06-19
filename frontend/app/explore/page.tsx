'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Search, Compass, Loader2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { User } from '@/types';
import CreatorCard from '@/components/creator/CreatorCard';



export default function ExplorePage() {
  const [search, setSearch] = React.useState('');
  const [activeCategory, setActiveCategory] = React.useState('');

  const { data: creatorsData, isLoading } = useQuery<{ creators: User[] }>({
    queryKey: ['explore', 'creators'],
    queryFn: async () => {
      const res = await api.get('/explore/creators');
      return res.data;
    },
    staleTime: 1000 * 60 * 2,
  });

  const { data: categoriesData } = useQuery<{ categories: { id: string; name: string }[] }>({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/explore/categories');
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });

  const allCreators: User[] = creatorsData?.creators || [];
  const categories = categoriesData?.categories || [];

  const filteredCreators = React.useMemo<User[]>(() => {
    let result = [...allCreators];
    if (search) {
      result = result.filter(
        (c) =>
          c.username.toLowerCase().includes(search.toLowerCase()) ||
          c.bio?.toLowerCase().includes(search.toLowerCase())
      );
    }
    if (activeCategory) {
      result = result.filter((c) =>
        c.creatorCategories?.some((cc: any) => cc.category.name === activeCategory)
      );
    }
    return result;
  }, [allCreators, search, activeCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <div className="flex items-center gap-2 mb-1">
          <Compass size={22} className="text-purple-500" />
          <h1 className="text-3xl font-black">Discover Creators</h1>
        </div>
        <p className="text-muted-foreground ml-8">Find your next favorite creator on FanForge</p>
      </div>

      {/* Search */}
      <div className="relative mb-8">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by username or description..."
          className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-card border border-border focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all text-sm"
        />
      </div>

      {/* Categories Only */}
      <div className="flex gap-2 flex-wrap mb-10">
        <button
          onClick={() => setActiveCategory('')}
          className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${!activeCategory ? 'bg-purple-600 text-white' : 'bg-card border border-border hover:border-foreground/30 text-muted-foreground hover:text-foreground'}`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.name)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeCategory === cat.name ? 'bg-purple-600 text-white border-purple-600' : 'bg-card border border-border hover:border-purple-500/50 text-muted-foreground hover:text-foreground'}`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1,2,3,4,5,6].map((i) => (
            <div key={i} className="bg-card border border-border rounded-2xl overflow-hidden animate-pulse">
              <div className="h-28 bg-muted" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded w-1/2" />
                <div className="h-3 bg-muted rounded w-3/4" />
                <div className="h-3 bg-muted rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      ) : filteredCreators.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-4xl mb-3">🔍</div>
          <h2 className="text-lg font-bold mb-1">
            {allCreators.length === 0 ? 'No creators yet' : 'No creators found'}
          </h2>
          <p className="text-muted-foreground text-sm">
            {allCreators.length === 0
              ? 'Be the first creator on FanForge!'
              : 'Try a different search or category'}
          </p>
        </div>
      ) : (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {filteredCreators.length} creator{filteredCreators.length !== 1 ? 's' : ''}
          </p>
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5"
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.06 } } }}
          >
            {filteredCreators.map((creator) => (
              <motion.div key={creator.id} variants={{ hidden: { opacity: 0, y: 16 }, visible: { opacity: 1, y: 0 } }}>
                <CreatorCard creator={creator} />
              </motion.div>
            ))}
          </motion.div>
        </>
      )}
    </div>
  );
}
