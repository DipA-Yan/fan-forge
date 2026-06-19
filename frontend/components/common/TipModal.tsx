'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, DollarSign, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { User } from '@/types';

interface TipModalProps {
  creator: Pick<User, 'id' | 'username' | 'profileImage'>;
  isOpen: boolean;
  onClose: () => void;
}

export default function TipModal({ creator, isOpen, onClose }: TipModalProps) {
  const { user } = useAuth();
  const [amount, setAmount] = React.useState('5');
  const [message, setMessage] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [success, setSuccess] = React.useState(false);
  const [error, setError] = React.useState('');
  const submittingRef = React.useRef(false);

  const presets = [1, 5, 10, 20, 50];

  const handleTip = async () => {
    if (!user) return;
    if (submittingRef.current) return; // Prevent double-fire
    const tipAmount = parseFloat(amount);
    if (isNaN(tipAmount) || tipAmount < 1) {
      setError('Minimum tip is $1');
      return;
    }
    submittingRef.current = true;
    setLoading(true);
    setError('');
    try {
      // Create checkout session
      const { data } = await api.post('/tips/send', { creatorId: creator.id, amount: tipAmount, message });
      
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      }
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      setError(error.response?.data?.message || 'Failed to send tip. Please try again.');
    } finally {
      setLoading(false);
      submittingRef.current = false;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-md bg-card border border-border rounded-2xl shadow-2xl p-6 z-10"
          >
            <button onClick={onClose} className="absolute top-4 right-4 p-1 rounded-lg hover:bg-accent">
              <X size={18} className="text-muted-foreground" />
            </button>

            {success ? (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">🎉</div>
                <h3 className="text-xl font-bold gradient-text">Tip sent!</h3>
                <p className="text-muted-foreground mt-2">Your support means the world to @{creator.username}</p>
              </div>
            ) : (
              <>
                <h3 className="text-lg font-bold mb-1">Send a Tip 💰</h3>
                <p className="text-sm text-muted-foreground mb-6">Support @{creator.username} with a tip</p>

                {/* Preset amounts */}
                <div className="flex gap-2 mb-4">
                  {presets.map((p) => (
                    <button
                      key={p}
                      onClick={() => setAmount(p.toString())}
                      className={`flex-1 py-2 rounded-lg text-sm font-medium border transition-all ${
                        amount === p.toString()
                          ? 'bg-purple-600 text-white border-purple-600'
                          : 'border-border hover:border-purple-500 hover:text-purple-500'
                      }`}
                    >
                      ${p}
                    </button>
                  ))}
                </div>

                {/* Custom amount */}
                <div className="relative mb-4">
                  <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Custom amount"
                    className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-background border border-border focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-sm"
                  />
                </div>

                {/* Message */}
                <textarea
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Add a message (optional)"
                  className="w-full px-3 py-2.5 rounded-lg bg-background border border-border focus:border-purple-500 focus:ring-1 focus:ring-purple-500 outline-none text-sm resize-none mb-4"
                />

                {error && <p className="text-destructive text-sm mb-3">{error}</p>}

                <button
                  onClick={handleTip}
                  disabled={loading}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-500 text-white font-semibold hover:opacity-90 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                  {loading ? 'Processing...' : `Send $${parseFloat(amount || '0').toFixed(2)} Tip`}
                </button>
              </>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
