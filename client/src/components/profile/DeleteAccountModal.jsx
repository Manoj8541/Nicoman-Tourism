import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaTimes,
  FaTrash,
  FaShieldAlt,
  FaExclamationTriangle,
  FaLock,
  FaUserSlash,
  FaInfoCircle,
  FaArrowRight,
  FaArrowLeft,
  FaCheck,
  FaClock,
} from 'react-icons/fa';
import { Turnstile } from '@marsidev/react-turnstile';

const DELETION_REASONS = [
  "I'm no longer traveling to Andaman",
  'Privacy and data protection concerns',
  'Created a duplicate or second account',
  'Temporary break from traveling',
  'Other (please specify below)',
];

export default function DeleteAccountModal({
  show,
  onClose,
  userEmail,
  deleteStep,
  setDeleteStep,
  deleteReason,
  setDeleteReason,
  customReason,
  setCustomReason,
  confirmText,
  setConfirmText,
  securityProblem,
  securityInput,
  setSecurityInput,
  turnstileSiteKey,
  turnstileToken,
  setTurnstileToken,
  deletingAccount,
  onExecuteDelete,
}) {
  useEffect(() => {
    if (!show) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !deletingAccount) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prev === 'hidden' ? 'unset' : prev || 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [show, deletingAccount, onClose]);

  const [isDark, setIsDark] = useState(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const root = document.documentElement;
    const sync = () => setIsDark(root.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  const turnstileTheme = isDark ? 'dark' : 'light';

  useEffect(() => {
    setTurnstileToken('');
  }, [turnstileTheme, setTurnstileToken]);

  const isPhraseMatched =
    confirmText.trim() === 'DELETE MY ACCOUNT' ||
    (userEmail && confirmText.trim().toLowerCase() === userEmail.toLowerCase());

  const isSecuritySolved = parseInt(securityInput, 10) === securityProblem.answer;

  return (
    <AnimatePresence>
      {show && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity cursor-pointer"
            onClick={() => !deletingAccount && onClose()}
            aria-hidden="true"
          />

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative z-10 w-full max-w-lg rounded-2xl sm:rounded-3xl bg-white dark:bg-gray-900 shadow-2xl border border-red-200 dark:border-red-900/40 overflow-hidden flex flex-col text-left max-h-[88vh]"
          >
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex-shrink-0 z-10">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 flex items-center justify-center flex-shrink-0">
                  <FaUserSlash size={14} />
                </div>
                <div>
                  <h3 className="text-sm sm:text-base font-black text-gray-900 dark:text-white leading-tight">Delete Account</h3>
                  <p className="text-[11px] text-gray-400 font-semibold">Step {deleteStep} of 3</p>
                </div>
              </div>
              <button
                onClick={() => !deletingAccount && onClose()}
                disabled={deletingAccount}
                type="button"
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
                aria-label="Close modal"
              >
                <FaTimes size={14} />
              </button>
            </div>

            <div className="w-full bg-gray-100 dark:bg-gray-800 h-1 flex-shrink-0">
              <div className="bg-gradient-to-r from-amber-500 to-red-500 h-1 transition-all duration-300" style={{ width: `${(deleteStep / 3) * 100}%` }} />
            </div>

            <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-3">
              {deleteStep === 1 && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-2.5">
                  <div className="p-2.5 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
                    <FaExclamationTriangle className="text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" size={13} />
                    <div>
                      <p className="font-bold">Account Deletion Notice</p>
                      <p className="text-[11px] opacity-90">Please review the 30-day recovery timeline and implications below.</p>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs text-gray-700 dark:text-gray-300">
                    <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 flex items-start gap-2.5">
                      <FaLock className="text-red-500 flex-shrink-0 mt-0.5" size={12} />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">Immediate Session Sign Out</p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">You will be logged out on all devices immediately.</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 flex items-start gap-2.5">
                      <FaClock className="text-blue-500 flex-shrink-0 mt-0.5" size={12} />
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white">Booking &amp; Inquiry History</p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400">Your profile and bookings become inactive during the grace period.</p>
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 flex items-start gap-2.5">
                      <FaInfoCircle className="text-emerald-600 dark:text-emerald-400 flex-shrink-0 mt-0.5" size={12} />
                      <div>
                        <p className="font-bold text-emerald-900 dark:text-emerald-300">30-Day Recovery Vault</p>
                        <p className="text-[11px] text-emerald-800/90 dark:text-emerald-400 leading-relaxed">
                          Your account is safely archived for <strong>30 days</strong>. If you wish to restore it, you can contact an admin anytime within 30 days to reactivate your account and history!
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-1">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 mb-1">Why are you leaving? (optional)</label>
                    <select
                      value={deleteReason}
                      onChange={(e) => setDeleteReason(e.target.value)}
                      className="w-full text-xs px-3 py-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-red-500"
                    >
                      <option value="">Select a reason...</option>
                      {DELETION_REASONS.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>

                    {deleteReason.includes('Other') && (
                      <textarea
                        rows={2}
                        value={customReason}
                        onChange={(e) => setCustomReason(e.target.value)}
                        placeholder="Please provide details..."
                        className="w-full mt-2 text-xs p-2.5 rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-red-500 resize-none"
                      />
                    )}
                  </div>
                </motion.div>
              )}

              {deleteStep === 2 && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                  <div className="p-2.5 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 rounded-xl text-xs text-blue-800 dark:text-blue-300 flex items-start gap-2">
                    <FaShieldAlt className="text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" size={13} />
                    <div>
                      <p className="font-bold">Security Verification</p>
                      <p className="text-[11px] opacity-90">Please complete the human check and type the confirmation phrase below.</p>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 space-y-1.5">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                      Security Challenge: What is <span className="text-teal-600 dark:text-teal-400 font-black text-sm">{securityProblem.num1} + {securityProblem.num2}</span>?
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={securityInput}
                        onChange={(e) => setSecurityInput(e.target.value)}
                        placeholder="Answer"
                        className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:outline-none focus:border-teal-500"
                      />
                      {isSecuritySolved && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 flex items-center gap-1 text-xs font-bold">
                          <FaCheck size={11} /> Verified
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300">
                      Type <span className="font-mono text-red-600 dark:text-red-400 font-black select-all">DELETE MY ACCOUNT</span> or your email (<span className="font-mono text-gray-600 dark:text-gray-300 select-all">{userEmail}</span>) to confirm:
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        value={confirmText}
                        onChange={(e) => setConfirmText(e.target.value)}
                        placeholder="Type confirmation phrase here..."
                        className={`w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-gray-800 border text-gray-900 dark:text-white focus:outline-none transition-colors ${isPhraseMatched
                            ? 'border-green-500 focus:border-green-500 ring-1 ring-green-500/20'
                            : 'border-gray-200 dark:border-gray-700 focus:border-red-500'
                          }`}
                      />
                      {isPhraseMatched && (
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 flex items-center gap-1 text-xs font-bold">
                          <FaCheck size={11} /> Match
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-gray-400">
                      {isPhraseMatched ? 'Confirmation phrase verified.' : 'Must match exactly before proceeding.'}
                    </p>
                  </div>
                </motion.div>
              )}

              {deleteStep === 3 && (
                <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-3">
                  <div className="p-3 bg-red-50 dark:bg-red-950/40 border-2 border-red-300 dark:border-red-800 rounded-2xl text-xs text-red-900 dark:text-red-200 space-y-1">
                    <div className="flex items-center gap-1.5 font-black text-xs sm:text-sm text-red-600 dark:text-red-400">
                      <FaExclamationTriangle size={13} /> Final Confirmation
                    </div>
                    <p className="leading-relaxed">
                      Your active account for <strong className="font-mono text-gray-900 dark:text-white">{userEmail}</strong> will be archived.
                    </p>
                    <p className="text-[11px] text-red-700 dark:text-red-300 leading-relaxed">
                      Data will be preserved in our recovery vault for <strong>30 days</strong> before permanent deletion.
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 text-xs space-y-1">
                    <p className="font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <FaInfoCircle className="text-emerald-600 dark:text-emerald-400" size={13} />
                      How to restore your account:
                    </p>
                    <p className="text-[11px] text-emerald-800/90 dark:text-emerald-400 leading-relaxed">
                      If you ever change your mind, simply contact our administration team via the <strong>Contact Us</strong> page or email <strong>nicomantourism@example.com</strong> within <strong>30 days</strong>, and an admin can instantly restore your account and all booking history!
                    </p>
                  </div>

                  <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-gray-800/60 border border-gray-100 dark:border-gray-700/60 text-xs space-y-1">
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>Account Email:</span>
                      <span className="font-semibold text-gray-900 dark:text-white truncate max-w-[200px]">{userEmail}</span>
                    </div>
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>Recovery Window:</span>
                      <span className="font-semibold text-teal-600 dark:text-teal-400">30 Days (Contact Admin to Restore)</span>
                    </div>
                    <div className="flex justify-between text-gray-500 dark:text-gray-400">
                      <span>After 30 Days:</span>
                      <span className="text-red-500 font-semibold">Permanently Purged</span>
                    </div>
                  </div>

                  {turnstileSiteKey && (
                    <div className="p-2.5 bg-gray-50 dark:bg-gray-800/60 rounded-xl border border-gray-200 dark:border-gray-700 flex flex-col items-center justify-center">
                      <p className="text-[11px] font-bold text-gray-600 dark:text-gray-400 mb-1.5 flex items-center gap-1.5">
                        <FaShieldAlt className="text-teal-500" size={12} /> Security Verification (Turnstile)
                      </p>
                      <div className="flex justify-center min-h-[65px] items-center">
                        <Turnstile
                          key={`delete-turnstile-${turnstileTheme}`}
                          siteKey={turnstileSiteKey}
                          onSuccess={(tok) => setTurnstileToken(tok)}
                          onError={() => setTurnstileToken('')}
                          onExpire={() => setTurnstileToken('')}
                          options={{ theme: turnstileTheme, size: 'compact' }}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <div className="px-4 py-3 sm:px-5 sm:py-3.5 border-t border-gray-200 dark:border-gray-800 bg-gray-100/95 dark:bg-gray-900/95 backdrop-blur-sm flex-shrink-0 z-30 flex gap-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
              {deleteStep === 1 && (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    className="flex-1 py-2.5 sm:py-3 rounded-xl bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs sm:text-sm transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteStep(2)}
                    className="flex-1 py-2.5 sm:py-3 rounded-xl bg-red-500 hover:bg-red-600 text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    Continue <FaArrowRight size={11} />
                  </button>
                </>
              )}

              {deleteStep === 2 && (
                <>
                  <button
                    type="button"
                    onClick={() => setDeleteStep(1)}
                    className="px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs sm:text-sm transition-colors flex items-center gap-1.5"
                  >
                    <FaArrowLeft size={10} /> Back
                  </button>
                  <button
                    type="button"
                    disabled={!isPhraseMatched || !isSecuritySolved}
                    onClick={() => setDeleteStep(3)}
                    className="flex-1 py-2.5 sm:py-3 rounded-xl bg-red-500 hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    Next Step <FaArrowRight size={11} />
                  </button>
                </>
              )}

              {deleteStep === 3 && (
                <>
                  <button
                    type="button"
                    disabled={deletingAccount}
                    onClick={() => setDeleteStep(2)}
                    className="px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-xl bg-gray-200 dark:bg-gray-800 hover:bg-gray-300 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 font-bold text-xs sm:text-sm transition-colors flex items-center gap-1.5"
                  >
                    <FaArrowLeft size={10} /> Back
                  </button>
                  <button
                    type="button"
                    disabled={deletingAccount || (Boolean(turnstileSiteKey) && !turnstileToken)}
                    onClick={onExecuteDelete}
                    className="flex-1 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-red-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {deletingAccount ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                        <span>Deleting &amp; Archiving...</span>
                      </>
                    ) : (
                      <>
                        <FaTrash size={12} />
                        <span>Permanently Delete My Account</span>
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
}
