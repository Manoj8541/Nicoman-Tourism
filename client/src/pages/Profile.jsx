import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaUser,
  FaEnvelope,
  FaPhoneAlt,
  FaEdit,
  FaSave,
  FaTimes,
  FaCamera,
  FaTrash,
  FaShieldAlt,
  FaExclamationTriangle,
  FaLock,
} from 'react-icons/fa';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { compressAvatar, formatBytes, validateImageFileType, deleteStorageFile } from '../lib/imageCompressor';
import { DEFAULT_COUNTRY, parsePhoneNumber } from '../lib/countryCodes';
import CountryPhonePicker, { CountryFlag } from '../components/profile/CountryPhonePicker';
import DeleteAccountModal from '../components/profile/DeleteAccountModal';
import RemoveAvatarModal from '../components/profile/RemoveAvatarModal';

const getAccessToken = async () => (await supabase.auth.getSession()).data.session?.access_token;

const Profile = () => {
  const { user, profile, refreshProfile, signOut, isSuperAdmin, isDemoAdmin: authIsDemoAdmin } = useAuth();
  const isDemoAdmin = authIsDemoAdmin || profile?.role === 'demo_admin';
  const navigate = useNavigate();
  const fileRef = useRef(null);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ full_name: profile?.full_name || '' });

  const [selectedCountry, setSelectedCountry] = useState(DEFAULT_COUNTRY);
  const [phoneDigits, setPhoneDigits] = useState('');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [countrySearch, setCountrySearch] = useState('');

  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteStep, setDeleteStep] = useState(1);
  const [deleteReason, setDeleteReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [securityProblem, setSecurityProblem] = useState({ num1: 4, num2: 5, answer: 9 });
  const [securityInput, setSecurityInput] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;

  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url || null);
  const [avatarPath, setAvatarPath] = useState(profile?.avatar_path || null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarBlob, setAvatarBlob] = useState(null);
  const [avatarSizeText, setAvatarSizeText] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAvatar, setDeletingAvatar] = useState(false);
  const [showRemoveAvatarModal, setShowRemoveAvatarModal] = useState(false);

  useEffect(() => {
    if (profile) {
      setForm({ full_name: profile.full_name || '' });
      const parsed = parsePhoneNumber(profile.phone);
      setSelectedCountry(parsed.country);
      setPhoneDigits(parsed.digits);
      setAvatarUrl(profile.avatar_url || null);
      setAvatarPath(profile.avatar_path || null);
    }
  }, [profile]);

  const openDeleteModal = () => {
    if (isSuperAdmin) {
      toast.error('Superadmin accounts cannot be self-deleted.');
      return;
    }
    const n1 = Math.floor(Math.random() * 8) + 2;
    const n2 = Math.floor(Math.random() * 8) + 2;
    setSecurityProblem({ num1: n1, num2: n2, answer: n1 + n2 });
    setSecurityInput('');
    setConfirmText('');
    setDeleteReason('');
    setCustomReason('');
    setTurnstileToken('');
    setDeleteStep(1);
    setShowDeleteModal(true);
  };

  const handleExecuteDelete = async () => {
    if (isSuperAdmin) {
      toast.error('Superadmin accounts cannot be self-deleted.');
      return;
    }
    setDeletingAccount(true);
    try {
      const token = await getAccessToken();
      if (!token) throw new Error('No active authentication session found');

      const finalReason =
        deleteReason.includes('Other') && customReason
          ? `Other: ${customReason}`
          : deleteReason || 'User self-deletion via profile';

      await axios.delete('/api/user/account', {
        headers: { Authorization: `Bearer ${token}` },
        data: { reason: finalReason, turnstileToken },
      });

      toast.success('Your account has been deleted and archived for 30 days.');
      setShowDeleteModal(false);
      if (signOut) await signOut();
      else await supabase.auth.signOut();
      navigate('/');
    } catch (err) {
      console.error('[Profile] Account deletion failed:', err);
      toast.error(err.response?.data?.error || err.message || 'Failed to delete account');
    } finally {
      setDeletingAccount(false);
    }
  };

  const handleAvatarPick = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const validation = validateImageFileType(file);
    if (!validation.valid) {
      toast.error(validation.error);
      e.target.value = '';
      return;
    }

    try {
      const { blob, sizeBytes } = await compressAvatar(file);
      if (avatarPreview) URL.revokeObjectURL(avatarPreview);
      setAvatarFile(file);
      setAvatarBlob(blob);
      setAvatarPreview(URL.createObjectURL(blob));
      setAvatarSizeText(formatBytes(sizeBytes));
    } catch (err) {
      toast.error(err.message || 'Failed to process avatar');
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const resetPendingAvatar = () => {
    if (avatarPreview) URL.revokeObjectURL(avatarPreview);
    setAvatarPreview(null);
    setAvatarFile(null);
    setAvatarBlob(null);
    setAvatarSizeText('');
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleAvatarUpload = async () => {
    if ((!avatarBlob && !avatarFile) || !user) return;
    setUploadingAvatar(true);
    try {
      let blobToUpload = avatarBlob;
      if (!blobToUpload && avatarFile) {
        const res = await compressAvatar(avatarFile);
        blobToUpload = res.blob;
      }

      const newPath = `${user.id}/${Date.now()}.webp`;
      const { error: uploadErr } = await supabase.storage
        .from('avatars')
        .upload(newPath, blobToUpload, {
          contentType: 'image/webp',
          cacheControl: '31536000',
          upsert: false,
        });
      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(newPath);
      const publicUrl = urlData?.publicUrl;
      if (!publicUrl) throw new Error('Failed to retrieve public avatar URL');

      const oldPhoto = profile?.avatar_path || profile?.avatar_url || avatarUrl;
      if (oldPhoto) deleteStorageFile(oldPhoto, 'avatars');

      const token = await getAccessToken();
      if (token) {
        await axios.put(
          '/api/user/profile',
          { avatar_url: publicUrl, avatar_path: newPath },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await supabase
          .from('profiles')
          .update({ avatar_url: publicUrl, avatar_path: newPath, updated_at: new Date().toISOString() })
          .eq('user_id', user.id);
      }

      setAvatarUrl(publicUrl);
      setAvatarPath(newPath);
      resetPendingAvatar();
      if (refreshProfile) await refreshProfile();
      toast.success('Profile photo saved!');
    } catch (err) {
      console.error('[Profile] Avatar upload failed:', err);
      toast.error('Upload failed: ' + (err.response?.data?.error || err.message || 'Error processing image'));
    } finally {
      setUploadingAvatar(false);
    }
  };

  const confirmAvatarDelete = async () => {
    setDeletingAvatar(true);
    try {
      const activePhoto = profile?.avatar_path || profile?.avatar_url || avatarUrl || avatarPath;
      if (activePhoto) deleteStorageFile(activePhoto, 'avatars');

      const token = await getAccessToken();
      if (token) {
        await axios.delete('/api/user/avatar', { headers: { Authorization: `Bearer ${token}` } });
      } else {
        await supabase
          .from('profiles')
          .update({ avatar_url: null, avatar_path: null, updated_at: new Date().toISOString() })
          .eq('user_id', user.id);
      }

      setAvatarUrl(null);
      setAvatarPath(null);
      resetPendingAvatar();
      setShowRemoveAvatarModal(false);
      if (refreshProfile) await refreshProfile();
      toast.success('Profile photo removed!');
    } catch (err) {
      console.error('[Profile] Avatar deletion failed:', err);
      toast.error('Failed to remove photo: ' + (err.response?.data?.error || err.message));
    } finally {
      setDeletingAvatar(false);
    }
  };

  const handlePhoneDigitsChange = (e) => {
    setPhoneDigits(e.target.value.replace(/\D/g, '').slice(0, selectedCountry.maxDigits));
  };

  const handleSelectCountry = (c) => {
    setSelectedCountry(c);
    setPhoneDigits((prev) => prev.slice(0, c.maxDigits));
    setShowCountryDropdown(false);
    setCountrySearch('');
  };

  const handleSave = async () => {
    let finalPhone = null;
    if (phoneDigits.trim()) {
      if (phoneDigits.trim().length < Math.min(6, selectedCountry.maxDigits)) {
        return toast.error(
          `Please enter a valid phone number for ${selectedCountry.name} (${selectedCountry.maxDigits} digits required)`
        );
      }
      finalPhone = `${selectedCountry.code}${phoneDigits.trim()}`;
    }

    setSaving(true);
    try {
      const token = await getAccessToken();
      if (token) {
        await axios.put(
          '/api/user/profile',
          { full_name: form.full_name, phone: finalPhone },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await supabase
          .from('profiles')
          .update({ full_name: form.full_name, phone: finalPhone, updated_at: new Date().toISOString() })
          .eq('user_id', user.id);
      }
      toast.success('Profile updated!');
      setEditing(false);
      setShowCountryDropdown(false);
      if (refreshProfile) await refreshProfile();
    } catch (error) {
      toast.error('Failed to update profile: ' + (error.response?.data?.error || error.message));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setForm({ full_name: profile?.full_name || '' });
    const parsed = parsePhoneNumber(profile?.phone);
    setSelectedCountry(parsed.country);
    setPhoneDigits(parsed.digits);
    setEditing(false);
    setShowCountryDropdown(false);
  };

  const displayAvatar = avatarPreview || avatarUrl;
  const initials = (profile?.full_name || user?.email || '?')[0].toUpperCase();

  return (
    <div className="min-h-screen pt-20 md:pt-24 pb-16 px-4 bg-gray-50 dark:bg-gray-950 transition-colors">
      <div className="max-w-2xl mx-auto space-y-6">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-2">
          <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white">
            Your <span className="gradient-text">Profile</span>
          </h1>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="card p-6 space-y-5">
          <div className="flex items-start gap-4">
            <div className="relative flex-shrink-0">
              {displayAvatar ? (
                <img src={displayAvatar} alt="Profile" className="w-20 h-20 rounded-2xl object-cover shadow-lg bg-gray-100 dark:bg-gray-800" />
              ) : (
                <div className="w-20 h-20 bg-gradient-to-br from-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-teal-500/30">
                  {initials}
                </div>
              )}
              <div className="absolute -bottom-1.5 -right-1.5 flex items-center gap-1">
                <button
                  onClick={() => {
                    if (isDemoAdmin) return toast.error('Photo changes are disabled for Demo Admin.');
                    fileRef.current?.click();
                  }}
                  className="w-7 h-7 bg-teal-500 hover:bg-teal-600 text-white rounded-full flex items-center justify-center shadow-md transition-colors"
                  title={isDemoAdmin ? 'Locked in demo mode' : 'Upload / Change photo'}
                >
                  <FaCamera size={11} />
                </button>
              </div>
              <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.webp" className="hidden" onChange={handleAvatarPick} />
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white truncate">{profile?.full_name || 'Traveller'}</h2>
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <span
                  className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-bold ${
                    profile?.role === 'demo_admin'
                      ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300'
                      : 'bg-teal-100 dark:bg-teal-900/30 text-teal-600'
                  }`}
                >
                  {profile?.role === 'superadmin'
                    ? 'Super Admin'
                    : profile?.role === 'demo_admin'
                      ? 'Demo Admin (Preview)'
                      : profile?.role === 'admin'
                        ? 'Admin'
                        : 'Member'}
                </span>
                {avatarUrl && !avatarPreview && !isDemoAdmin && (
                  <button
                    type="button"
                    onClick={() => setShowRemoveAvatarModal(true)}
                    className="text-xs text-red-500 hover:text-red-600 font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <FaTrash size={10} /> Remove photo
                  </button>
                )}
              </div>
              <p className="text-xs text-gray-400 mt-1 truncate">{user?.email}</p>
            </div>

            {!editing &&
              (isDemoAdmin ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-xl bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex-shrink-0">
                  <FaLock size={10} /> Locked in Demo Mode
                </span>
              ) : (
                <button
                  onClick={() => setEditing(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 dark:bg-teal-900/30 text-teal-600 font-semibold text-xs hover:bg-teal-100 transition-colors flex-shrink-0"
                >
                  <FaEdit size={12} /> Edit
                </button>
              ))}
          </div>

          <AnimatePresence>
            {avatarFile && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="flex items-center gap-3 p-3 bg-teal-50 dark:bg-teal-900/20 rounded-xl border border-teal-200 dark:border-teal-800"
              >
                <div className="flex-1 text-xs text-teal-700 dark:text-teal-300">
                  <p className="font-bold">{avatarFile.name}</p>
                  <p className="text-teal-500">{avatarSizeText ? `${avatarSizeText} · WebP` : 'Auto-compressed to WebP (≤ 200KB)'} · click Save Photo</p>
                </div>
                <button
                  onClick={handleAvatarUpload}
                  disabled={uploadingAvatar}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-teal-500 text-white rounded-lg text-xs font-bold hover:bg-teal-600 transition-colors disabled:opacity-50"
                >
                  {uploadingAvatar ? <span className="w-3 h-3 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <FaSave size={11} />}
                  {uploadingAvatar ? 'Optimizing & Saving...' : 'Save Photo'}
                </button>
                <button onClick={resetPendingAvatar} className="p-1.5 text-gray-400 hover:text-red-500 transition-colors">
                  <FaTimes size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <hr className="border-gray-100 dark:border-gray-800" />

          <div className="space-y-3">
            <div className="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <FaUser className="text-teal-500 flex-shrink-0" size={14} />
              <div className="flex-1 min-w-0">
                <p className="text-[10px] text-gray-400 uppercase tracking-wide font-bold mb-0.5">Full Name</p>
                {editing ? (
                  <input
                    type="text"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                    className="w-full bg-transparent border-b-2 border-teal-500 outline-none font-semibold text-gray-900 dark:text-white py-0.5 text-sm"
                  />
                ) : (
                  <p className="font-semibold text-gray-900 dark:text-white text-sm">{profile?.full_name || '—'}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl">
              <FaEnvelope className="text-teal-500 flex-shrink-0" size={14} />
              <div>
                <p className="text-[10px] text-gray-400 uppercase tracking-wide font-bold mb-0.5">Email</p>
                <p className="font-semibold text-gray-900 dark:text-white text-sm">{user?.email}</p>
              </div>
            </div>

            <div className="p-3.5 bg-gray-50 dark:bg-gray-800/50 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaPhoneAlt className="text-teal-500 flex-shrink-0" size={13} />
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide font-bold">Phone Number</p>
                </div>
              </div>

              {editing ? (
                <CountryPhonePicker
                  selectedCountry={selectedCountry}
                  onSelectCountry={handleSelectCountry}
                  phoneDigits={phoneDigits}
                  onDigitsChange={handlePhoneDigitsChange}
                  showDropdown={showCountryDropdown}
                  setShowDropdown={setShowCountryDropdown}
                  countrySearch={countrySearch}
                  setCountrySearch={setCountrySearch}
                />
              ) : (
                <div className="flex items-center gap-2">
                  {profile?.phone ? (
                    <div className="flex items-center gap-2">
                      <CountryFlag iso={parsePhoneNumber(profile.phone).country.iso} name={parsePhoneNumber(profile.phone).country.name} className="w-5 h-3.5" />
                      <p className="font-semibold text-gray-900 dark:text-white text-sm font-mono tracking-wide">{profile.phone}</p>
                    </div>
                  ) : (
                    <p className="font-medium text-gray-400 text-sm italic">No contact number added</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <AnimatePresence>
            {editing && (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="flex gap-3 pt-1">
                <button onClick={handleSave} disabled={saving} className="flex-1 btn-primary flex items-center justify-center gap-2">
                  {saving ? <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" /> : <FaSave />}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  onClick={handleCancel}
                  className="px-5 py-3 rounded-xl bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors flex items-center gap-2"
                >
                  <FaTimes /> Cancel
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-2xl border border-red-200 dark:border-red-900/40 bg-red-50/50 dark:bg-red-950/20 p-5"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <FaExclamationTriangle className="text-red-500 flex-shrink-0" size={15} />
                <h3 className="text-base font-black text-red-600 dark:text-red-400">Danger Zone</h3>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 max-w-md leading-relaxed">
                Delete your account. Your profile is safely archived in a <strong>30-day recovery vault</strong> and can be restored if you contact an admin within 30 days.
              </p>
            </div>
            {isSuperAdmin || isDemoAdmin ? (
              <span className="px-3.5 py-1.5 bg-amber-100 dark:bg-amber-900/40 text-amber-600 dark:text-amber-400 font-bold text-xs rounded-xl inline-flex items-center gap-1.5 self-start">
                <FaShieldAlt size={12} /> {isDemoAdmin ? 'Demo Admin Protected' : 'Superadmin Protected'}
              </span>
            ) : (
              <button
                type="button"
                onClick={openDeleteModal}
                className="px-4 py-2.5 rounded-xl border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white font-bold text-xs sm:text-sm transition-all flex items-center gap-2 active:scale-95 shadow-xs"
              >
                <FaTrash size={12} /> Delete Account
              </button>
            )}
          </div>
        </motion.div>
      </div>

      <DeleteAccountModal
        show={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        userEmail={user?.email}
        deleteStep={deleteStep}
        setDeleteStep={setDeleteStep}
        deleteReason={deleteReason}
        setDeleteReason={setDeleteReason}
        customReason={customReason}
        setCustomReason={setCustomReason}
        confirmText={confirmText}
        setConfirmText={setConfirmText}
        securityProblem={securityProblem}
        securityInput={securityInput}
        setSecurityInput={setSecurityInput}
        turnstileSiteKey={turnstileSiteKey}
        turnstileToken={turnstileToken}
        setTurnstileToken={setTurnstileToken}
        deletingAccount={deletingAccount}
        onExecuteDelete={handleExecuteDelete}
      />

      <RemoveAvatarModal
        show={showRemoveAvatarModal}
        deletingAvatar={deletingAvatar}
        onCancel={() => setShowRemoveAvatarModal(false)}
        onConfirm={confirmAvatarDelete}
      />
    </div>
  );
};

export default Profile;
