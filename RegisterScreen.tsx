import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface RegisterData {
  invitationCode: string;
  username: string;
  password: string;
  confirmPassword: string;
  withdrawalPin: string;
  confirmWithdrawalPin: string;
}

interface RegisterScreenProps {
  onRegister: (data: RegisterData) => void;
  onNavigateToLogin: () => void;
}

export const RegisterScreen: React.FC<RegisterScreenProps> = ({
  onRegister,
  onNavigateToLogin,
}) => {
  const [formData, setFormData] = useState<RegisterData>({
    invitationCode: '',
    username: '',
    password: '',
    confirmPassword: '',
    withdrawalPin: '',
    confirmWithdrawalPin: '',
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [showWithdrawalPin, setShowWithdrawalPin] = useState(false);
  const [showConfirmWithdrawalPin, setShowConfirmWithdrawalPin] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.invitationCode.trim()) {
      setError('Kode Undangan wajib diisi');
      return;
    }
    if (!formData.username.trim()) {
      setError('Nama Pengguna wajib diisi');
      return;
    }
    if (!formData.password || formData.password.length < 6) {
      setError('Kata Sandi minimal 6 karakter');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setError('Konfirmasi Kata Sandi tidak cocok');
      return;
    }
    if (!formData.withdrawalPin || formData.withdrawalPin.length < 6) {
      setError('Sandi Penarikan minimal 6 digit/karakter');
      return;
    }
    if (formData.withdrawalPin !== formData.confirmWithdrawalPin) {
      setError('Konfirmasi Sandi Penarikan tidak cocok');
      return;
    }

    setError('');
    onRegister(formData);
  };

  return (
    <div
      id="register-screen"
      className="w-full flex-1 flex flex-col items-center justify-center p-6 sm:p-8 bg-white min-h-screen sm:min-h-[760px]"
    >
      <div className="w-full max-w-[340px] flex flex-col items-center">
        {/* Title: Daftar Akun (Vibrant Green) */}
        <h1 className="text-2xl sm:text-[26px] font-black text-[#00aa5b] tracking-tight mb-7 text-center">
          Daftar Akun
        </h1>

        <form onSubmit={handleSubmit} className="w-full space-y-3.5">
          {/* 1. Kode Undangan */}
          <div>
            <input
              id="input-reg-invitation"
              type="text"
              value={formData.invitationCode}
              onChange={(e) => setFormData({ ...formData, invitationCode: e.target.value })}
              placeholder="Kode Undangan"
              className="w-full py-3.5 px-4 text-sm rounded-2xl border-2 border-[#00aa5b] bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00aa5b]/20 font-medium transition-all"
            />
          </div>

          {/* 2. Nama Pengguna */}
          <div>
            <input
              id="input-reg-username"
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Nama Pengguna"
              className="w-full py-3.5 px-4 text-sm rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-2 focus:border-[#00aa5b] font-medium transition-all"
            />
          </div>

          {/* 3. Kata Sandi */}
          <div className="relative">
            <input
              id="input-reg-password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              placeholder="Kata Sandi"
              className="w-full py-3.5 px-4 pr-11 text-sm rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-2 focus:border-[#00aa5b] font-medium transition-all"
            />
            <button
              type="button"
              id="btn-toggle-reg-password"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors"
              title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* 4. Konfirmasi Sandi */}
          <div className="relative">
            <input
              id="input-reg-confirm-password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              placeholder="Konfirmasi Sandi"
              className="w-full py-3.5 px-4 pr-11 text-sm rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-2 focus:border-[#00aa5b] font-medium transition-all"
            />
            <button
              type="button"
              id="btn-toggle-reg-confirm-password"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors"
              title={showConfirmPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* 5. Sandi Penarikan */}
          <div className="relative">
            <input
              id="input-reg-pin"
              type={showWithdrawalPin ? 'text' : 'password'}
              maxLength={6}
              value={formData.withdrawalPin}
              onChange={(e) => setFormData({ ...formData, withdrawalPin: e.target.value })}
              placeholder="Sandi Penarikan"
              className="w-full py-3.5 px-4 pr-11 text-sm rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-2 focus:border-[#00aa5b] font-medium transition-all"
            />
            <button
              type="button"
              id="btn-toggle-reg-pin"
              onClick={() => setShowWithdrawalPin(!showWithdrawalPin)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors"
              title={showWithdrawalPin ? 'Sembunyikan sandi penarikan' : 'Tampilkan sandi penarikan'}
            >
              {showWithdrawalPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* 6. Konfirmasi Sandi Penarikan */}
          <div className="relative">
            <input
              id="input-reg-confirm-pin"
              type={showConfirmWithdrawalPin ? 'text' : 'password'}
              maxLength={6}
              value={formData.confirmWithdrawalPin}
              onChange={(e) => setFormData({ ...formData, confirmWithdrawalPin: e.target.value })}
              placeholder="Konfirmasi Sandi Penarikan"
              className="w-full py-3.5 px-4 pr-11 text-sm rounded-2xl border border-slate-200 bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:border-2 focus:border-[#00aa5b] font-medium transition-all"
            />
            <button
              type="button"
              id="btn-toggle-reg-confirm-pin"
              onClick={() => setShowConfirmWithdrawalPin(!showConfirmWithdrawalPin)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors"
              title={showConfirmWithdrawalPin ? 'Sembunyikan konfirmasi sandi penarikan' : 'Tampilkan konfirmasi sandi penarikan'}
            >
              {showConfirmWithdrawalPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-xs text-rose-600 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-center">
              {error}
            </div>
          )}

          {/* Action Button: Daftar Sekarang */}
          <button
            type="submit"
            id="btn-register-submit"
            className="w-full py-3.5 bg-[#00aa5b] hover:bg-[#00924e] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-md shadow-[#00aa5b]/25 flex items-center justify-center cursor-pointer transition-all duration-150 mt-2"
          >
            Daftar Sekarang
          </button>

          {/* Switch to Login */}
          <div className="pt-2 text-center">
            <span className="text-xs text-slate-600 font-medium">
              Sudah punya akun?{' '}
            </span>
            <button
              type="button"
              id="btn-link-masuk"
              onClick={onNavigateToLogin}
              className="text-xs font-black text-[#00aa5b] hover:underline cursor-pointer transition-colors"
            >
              Masuk
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

