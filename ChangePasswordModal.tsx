import React, { useState, useEffect } from 'react';
import { X, KeyRound, Lock, Eye, EyeOff, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserAccount } from '../types';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onSuccessUpdate?: (updatedUser: UserAccount) => void;
}

type PasswordTab = 'account' | 'pin';

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  user,
  onSuccessUpdate,
}) => {
  const [activeTab, setActiveTab] = useState<PasswordTab>('account');

  // Account Password Form
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showOldPass, setShowOldPass] = useState(false);
  const [showNewPass, setShowNewPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);

  // PIN Form
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [showOldPin, setShowOldPin] = useState(false);
  const [showNewPin, setShowNewPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);

  // Status state
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setOldPin('');
      setNewPin('');
      setConfirmPin('');
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (activeTab === 'account') {
      if (!newPassword || newPassword.length < 6) {
        setErrorMsg('Kata sandi baru minimal 6 karakter');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMsg('Konfirmasi kata sandi tidak cocok');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch('/api/user/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'account',
            oldPassword: oldPassword.trim(),
            newPassword: newPassword.trim(),
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setSuccessMsg(data.message || 'Kata sandi berhasil diperbarui');
          if (data.user && onSuccessUpdate) {
            onSuccessUpdate(data.user);
          }
          setTimeout(() => {
            onClose();
          }, 1200);
        } else {
          setErrorMsg(data.message || 'Gagal mengubah kata sandi');
        }
      } catch {
        setErrorMsg('Gagal terhubung ke server');
      } finally {
        setLoading(false);
      }
    } else {
      // PIN tab
      if (!newPin || newPin.length !== 6 || !/^\d+$/.test(newPin)) {
        setErrorMsg('Sandi penarikan harus berupa 6 digit angka');
        return;
      }
      if (newPin !== confirmPin) {
        setErrorMsg('Konfirmasi sandi penarikan tidak cocok');
        return;
      }

      setLoading(true);
      try {
        const res = await fetch('/api/user/change-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'pin',
            oldPin: oldPin.trim(),
            newPin: newPin.trim(),
          }),
        });

        const data = await res.json();
        if (res.ok && data.success) {
          setSuccessMsg(data.message || 'Sandi penarikan berhasil diperbarui');
          if (data.user && onSuccessUpdate) {
            onSuccessUpdate(data.user);
          }
          setTimeout(() => {
            onClose();
          }, 1200);
        } else {
          setErrorMsg(data.message || 'Gagal mengubah sandi penarikan');
        }
      } catch {
        setErrorMsg('Gagal terhubung ke server');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="w-full max-w-sm bg-white rounded-3xl p-5 sm:p-6 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          type="button"
          id="btn-close-change-password"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <KeyRound className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-black text-slate-800 tracking-tight">
              Ganti Kata Sandi
            </h3>
            <p className="text-[11px] text-slate-400 font-medium">
              Keamanan akun & autentikasi penarikan
            </p>
          </div>
        </div>

        {/* Segmented Tab: Kata Sandi Login vs Sandi Penarikan */}
        <div className="grid grid-cols-2 p-1 bg-slate-100 rounded-2xl mb-4 text-xs font-bold">
          <button
            type="button"
            id="tab-btn-sandi-login"
            onClick={() => {
              setActiveTab('account');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'account'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Sandi Akun
          </button>
          <button
            type="button"
            id="tab-btn-sandi-pin"
            onClick={() => {
              setActiveTab('pin');
              setErrorMsg('');
              setSuccessMsg('');
            }}
            className={`py-2 rounded-xl transition-all cursor-pointer text-center ${
              activeTab === 'pin'
                ? 'bg-white text-emerald-700 shadow-xs'
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            Sandi Penarikan
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          {activeTab === 'account' ? (
            <>
              {/* Sandi Lama */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Kata Sandi Lama (Opsional)
                </label>
                <div className="relative">
                  <input
                    id="input-old-password"
                    type={showOldPass ? 'text' : 'password'}
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    placeholder="Masukkan sandi saat ini"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPass(!showOldPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showOldPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Sandi Baru */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Kata Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="input-new-password"
                    type={showNewPass ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPass(!showNewPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showNewPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Konfirmasi Sandi Baru */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Konfirmasi Sandi Baru
                </label>
                <div className="relative">
                  <input
                    id="input-confirm-password"
                    type={showConfirmPass ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Ulangi kata sandi baru"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPass(!showConfirmPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showConfirmPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          ) : (
            <>
              {/* PIN Lama */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Sandi Penarikan Lama (Opsional)
                </label>
                <div className="relative">
                  <input
                    id="input-old-pin"
                    type={showOldPin ? 'text' : 'password'}
                    maxLength={6}
                    value={oldPin}
                    onChange={(e) => setOldPin(e.target.value)}
                    placeholder="6 digit angka"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPin(!showOldPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showOldPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* PIN Baru */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Sandi Penarikan Baru
                </label>
                <div className="relative">
                  <input
                    id="input-new-pin"
                    type={showNewPin ? 'text' : 'password'}
                    maxLength={6}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                    placeholder="6 digit angka (contoh: 123456)"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin(!showNewPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showNewPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Konfirmasi PIN Baru */}
              <div>
                <label className="text-[11px] font-bold text-slate-600 mb-1 block">
                  Konfirmasi Sandi Penarikan Baru
                </label>
                <div className="relative">
                  <input
                    id="input-confirm-pin"
                    type={showConfirmPin ? 'text' : 'password'}
                    maxLength={6}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                    placeholder="Ulangi 6 digit angka"
                    className="w-full py-3 px-3.5 pr-10 text-xs rounded-xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 transition-all font-medium"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPin(!showConfirmPin)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer"
                  >
                    {showConfirmPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Feedback message */}
          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Action Button */}
          <button
            type="submit"
            id="btn-submit-change-password"
            disabled={loading}
            className="w-full py-3.5 bg-[#00aa5b] hover:bg-[#00924e] active:scale-[0.99] disabled:opacity-50 text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md shadow-[#00aa5b]/20 flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-3"
          >
            <Lock className="w-4 h-4" />
            <span>{loading ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </button>
        </form>
      </motion.div>
    </div>
  );
};
