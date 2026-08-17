import React, { useState } from 'react';
import { Eye, EyeOff, User, Lock, LogIn, X } from 'lucide-react';
import { TopedMascot } from './TopedMascot';

interface LoginScreenProps {
  onLogin: (username: string, password?: string) => Promise<boolean | void> | void;
  onNavigateToRegister: () => void;
}

export const LoginScreen: React.FC<LoginScreenProps> = ({
  onLogin,
  onNavigateToRegister,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacyModal, setShowPrivacyModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) {
      setError('Silakan masukkan nama pengguna');
      return;
    }
    if (!password) {
      setError('Silakan masukkan kata sandi');
      return;
    }
    setError('');
    await onLogin(username, password);
  };

  return (
    <div
      id="login-screen"
      className="w-full flex-1 flex flex-col items-center justify-between p-6 sm:p-8 bg-white min-h-screen sm:min-h-[760px]"
    >
      <div className="w-full max-w-[340px] flex-1 flex flex-col items-center justify-center pt-1 pb-4">
        {/* Toped Owl Mascot (Larger and tight spacing to title) */}
        <div className="mb-1.5 flex items-center justify-center">
          <TopedMascot size={135} showText={false} />
        </div>

        {/* Title: Selamat Datang */}
        <h1 className="text-[26px] sm:text-[28px] font-black text-[#1e293b] tracking-tight mb-5 text-center leading-tight">
          Selamat Datang
        </h1>

        <form onSubmit={handleSubmit} className="w-full space-y-4">
          {/* Field 1: Nama Pengguna */}
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 flex items-center justify-center">
                <User className="w-4 h-4 text-[#00aa5b] fill-[#00aa5b]" />
              </div>
              <label
                htmlFor="input-login-username"
                className="text-sm font-bold text-slate-800 select-none"
              >
                Nama Pengguna
              </label>
            </div>
            <div className="relative">
              <input
                id="input-login-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Masukkan nama pengguna"
                className="w-full py-3 px-4 pr-11 text-sm rounded-2xl border-2 border-[#00aa5b] bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00aa5b]/20 font-medium transition-all"
              />
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <User className="w-4 h-4" />
              </div>
            </div>
          </div>

          {/* Field 2: Kata Sandi */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 flex items-center justify-center">
                  <Lock className="w-4 h-4 text-[#00aa5b] fill-[#00aa5b]" />
                </div>
                <label
                  htmlFor="input-login-password"
                  className="text-sm font-bold text-slate-800 select-none"
                >
                  Kata Sandi
                </label>
              </div>
              <button
                type="button"
                id="btn-lupa-kata-sandi"
                onClick={() => setShowForgotPasswordModal(true)}
                className="text-xs font-semibold text-[#00aa5b] hover:text-[#008f4c] transition-colors cursor-pointer"
              >
                Lupa kata sandi?
              </button>
            </div>
            <div className="relative">
              <input
                id="input-login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full py-3 px-4 pr-11 text-sm rounded-2xl border-2 border-[#00aa5b] bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#00aa5b]/20 font-medium transition-all"
              />
              <button
                type="button"
                id="btn-toggle-password-visibility"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5 cursor-pointer transition-colors"
                title={showPassword ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="text-xs text-rose-600 font-medium bg-rose-50 p-2.5 rounded-xl border border-rose-200 text-center">
              {error}
            </div>
          )}

          {/* Action Button: Masuk */}
          <button
            type="submit"
            id="btn-login-submit"
            className="w-full py-3.5 bg-[#00aa5b] hover:bg-[#00924e] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-md shadow-[#00aa5b]/25 flex items-center justify-center gap-2 cursor-pointer transition-all duration-150 mt-1"
          >
            <LogIn className="w-4 h-4 stroke-[2.5]" />
            <span>Masuk</span>
          </button>

          {/* Switch to Register */}
          <div className="pt-2 text-center">
            <span className="text-xs text-slate-600 font-medium">
              Belum mempunyai akun?{' '}
            </span>
            <button
              type="button"
              id="btn-link-daftar-sekarang"
              onClick={onNavigateToRegister}
              className="text-xs font-black text-[#00aa5b] hover:underline cursor-pointer transition-colors"
            >
              Daftar Sekarang
            </button>
          </div>
        </form>
      </div>

      {/* Footer Terms & Policy Disclaimer */}
      <div className="w-full max-w-[340px] pt-4 pb-2 text-center text-[11px] text-slate-500 font-normal leading-relaxed border-t border-slate-100">
        Dengan masuk ke akun ini, Anda menyetujui{' '}
        <button
          type="button"
          onClick={() => setShowTermsModal(true)}
          className="text-[#00aa5b] font-bold hover:underline cursor-pointer"
        >
          Syarat & Ketentuan
        </button>{' '}
        dan{' '}
        <button
          type="button"
          onClick={() => setShowPrivacyModal(true)}
          className="text-[#00aa5b] font-bold hover:underline cursor-pointer"
        >
          Kebijakan Privasi
        </button>
        .
      </div>

      {/* Modal Lupa Kata Sandi */}
      {showForgotPasswordModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-sm text-slate-800">Lupa Kata Sandi</h3>
              <button
                type="button"
                onClick={() => setShowForgotPasswordModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              Untuk keamanan akun Anda, pemulihan kata sandi dapat dilakukan melalui verifikasi tim Layanan Pelanggan resmi kami.
            </p>
            <button
              type="button"
              onClick={() => setShowForgotPasswordModal(false)}
              className="w-full py-2.5 bg-[#00aa5b] hover:bg-[#00924e] text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}

      {/* Modal Syarat & Ketentuan */}
      {showTermsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="font-bold text-sm text-slate-800">Syarat & Ketentuan</h3>
              <button
                type="button"
                onClick={() => setShowTermsModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed overflow-y-auto space-y-2 flex-1 pr-1">
              <p>
                1. Pengguna wajib memelihara kerahasiaan kata sandi dan sandi penarikan dana masing-masing.
              </p>
              <p>
                2. Setiap pesanan diverifikasi oleh sistem resmi merchant Tokopedia Official.
              </p>
              <p>
                3. Seluruh transaksi dan pembayaran komisi diawasi untuk memastikan keamanan dan kepatuhan transaksi.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowTermsModal(false)}
              className="w-full py-2.5 bg-[#00aa5b] hover:bg-[#00924e] text-white rounded-xl text-xs font-bold transition-all cursor-pointer mt-4 shrink-0"
            >
              Saya Menyetujui
            </button>
          </div>
        </div>
      )}

      {/* Modal Kebijakan Privasi */}
      {showPrivacyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="font-bold text-sm text-slate-800">Kebijakan Privasi</h3>
              <button
                type="button"
                onClick={() => setShowPrivacyModal(false)}
                className="w-7 h-7 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
            <div className="text-xs text-slate-600 leading-relaxed overflow-y-auto space-y-2 flex-1 pr-1">
              <p>
                Data pribadi pengguna seperti nama pengguna, nomor rekening, dan riwayat komisi dilindungi dengan enkripsi perbankan tingkat tinggi dan tidak dibagikan kepada pihak ketiga yang tidak berwenang.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPrivacyModal(false)}
              className="w-full py-2.5 bg-[#00aa5b] hover:bg-[#00924e] text-white rounded-xl text-xs font-bold transition-all cursor-pointer mt-4 shrink-0"
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

