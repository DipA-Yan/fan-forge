'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Flag, X, CheckCircle, Loader2 } from 'lucide-react';
import api from '@/lib/api';
import { toast } from 'react-hot-toast';
import { useQueryClient } from '@tanstack/react-query';

const REPORT_REASONS = [
  'Spam or misleading content',
  'Harassment or hate speech',
  'Inappropriate / explicit content',
  'Impersonation',
  'Copyright violation',
  'Other reason',
];

interface ReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetName: string;   // "@username" or "this post"
  targetId: string;     // The real ID of the user or post being reported
  targetType: 'user' | 'post';
}

export default function ReportModal({ isOpen, onClose, targetName, targetId, targetType }: ReportModalProps) {
  const queryClient = useQueryClient();
  const [selectedReason, setSelectedReason] = React.useState('');
  const [customReason, setCustomReason] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async () => {
    if (!selectedReason) return;
    const reason = selectedReason === 'Other reason' ? customReason || 'Other reason' : selectedReason;
    setLoading(true);
    try {
      await api.post('/reports', { targetId, targetType, reason });
      queryClient.invalidateQueries({ queryKey: ['my-activity'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'reports'] });
      setSubmitted(true);
      // Auto-close after 3s
      setTimeout(() => {
        setSubmitted(false);
        setSelectedReason('');
        setCustomReason('');
        onClose();
      }, 3000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setSelectedReason('');
    setCustomReason('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={handleClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            className="bg-card border border-border rounded-2xl p-6 w-full max-w-sm shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {!submitted ? (
              <>
                {/* Header */}
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg bg-red-500/10 flex items-center justify-center">
                      <Flag size={14} className="text-red-500" />
                    </div>
                    <h2 className="font-bold text-base">Report {targetName}</h2>
                  </div>
                  <button onClick={handleClose} className="text-muted-foreground hover:text-foreground transition-colors">
                    <X size={18} />
                  </button>
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  Why are you reporting this? Our team will review the report and take action within 24 hours.
                </p>

                {/* Reasons */}
                <div className="space-y-2 mb-4">
                  {REPORT_REASONS.map((reason) => (
                    <button
                      key={reason}
                      onClick={() => setSelectedReason(reason)}
                      className={`w-full text-left px-3 py-2.5 rounded-xl text-sm border transition-all ${
                        selectedReason === reason
                          ? 'border-red-500 bg-red-500/5 text-red-600 dark:text-red-400 font-medium'
                          : 'border-border hover:border-muted-foreground text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>

                {/* Custom reason */}
                {selectedReason === 'Other reason' && (
                  <textarea
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    rows={3}
                    placeholder="Tell us more about the issue..."
                    className="w-full mb-4 px-3 py-2 rounded-xl bg-background border border-border focus:border-red-500 focus:ring-1 focus:ring-red-500/20 outline-none text-sm resize-none"
                  />
                )}

                <button
                  onClick={handleSubmit}
                  disabled={!selectedReason || loading}
                  className="w-full py-2.5 rounded-xl bg-red-500 text-white font-semibold text-sm hover:bg-red-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {loading ? <><Loader2 size={14} className="animate-spin" /> Submitting...</> : 'Submit Report'}
                </button>
              </>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center text-center py-6"
              >
                <div className="w-16 h-16 rounded-full bg-green-500/10 flex items-center justify-center mb-4">
                  <CheckCircle size={36} className="text-green-500" />
                </div>
                <h3 className="text-xl font-black mb-2">Thanks for letting us know</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  We&apos;ve received your report. Our admin team will review{' '}<span className="font-semibold">{targetName}</span> and take appropriate action within 24 hours.
                </p>
              </motion.div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

