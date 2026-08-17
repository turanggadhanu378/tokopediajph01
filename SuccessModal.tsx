import React, { useEffect, useState } from 'react';
import { Check, ArrowRight, UserCheck, Star, KeyRound, Gift } from 'lucide-react';
import { motion } from 'motion/react';
import { TopedMascot } from './TopedMascot';

interface SuccessModalProps {
  username: string;
  referralCode?: string;
  onContinue: () => void;
}

export const SuccessModal: React.FC<SuccessModalProps> = ({
  username,
  referralCode = 'ETOPED',
  onContinue,
}) => {
  const [seconds, setSeconds] = useState(4);

  useEffect(() => {
    if (seconds <= 0) {
      onContinue();
      return;
    }
    const timer = setTimeout(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [seconds, onContinue]);

  return (
    <div
      id="register-success-screen"
      className="w-full flex flex-col items-center justify-center p-4 min-h-[580px]"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-[360px] flex flex-col items-center"
      >
        {/* Official Toped Mascot & Success Badge */}
        <div className="relative mb-4 flex flex-col items-center">
          <TopedMascot size={90} />
          <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-emerald-500 border-2 border-white flex items-center justify-center text-white shadow-md">
            <Check className="w-5 h-5 stroke-[3]" />
          </div>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-[26px] font-extrabold text-slate-800 tracking-tight text-center mb-2">
          Pendaftaran Berhasil!
        </h1>

        {/* Subtitle */}
        <p className="text-xs sm:text-sm text-slate-500 text-center leading-relaxed mb-6 px-2">
          Selamat datang <span className="font-bold text-emerald-600">@{username || 'MARTIN999'}</span>, akun kerja Tokopedia Anda telah resmi aktif dan terverifikasi.
        </p>

        {/* Card Info Box */}
        <div className="w-full rounded-2xl border border-emerald-300 bg-emerald-50/50 p-4 space-y-3.5 mb-6 shadow-sm">
          {/* Status Akun */}
          <div className="flex items-center justify-between text-xs sm:text-sm border-b border-emerald-100/80 pb-2.5">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <UserCheck className="w-4 h-4 text-emerald-600" />
              <span>Status Akun</span>
            </div>
            <span className="inline-flex items-center gap-1 bg-emerald-600 text-white text-[11px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
              <Check className="w-3 h-3 stroke-[3]" /> Terverifikasi Aktif
            </span>
          </div>

          {/* Kode Undangan */}
          <div className="flex items-center justify-between text-xs sm:text-sm border-b border-emerald-100/80 pb-2.5">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Kode Undangan</span>
            </div>
            <span className="border border-emerald-500 bg-white text-emerald-700 text-[11px] font-extrabold px-3 py-0.5 rounded-md tracking-wider">
              {referralCode}
            </span>
          </div>

          {/* Sandi Penarikan */}
          <div className="flex items-center justify-between text-xs sm:text-sm border-b border-emerald-100/80 pb-2.5">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <KeyRound className="w-4 h-4 text-emerald-600" />
              <span>Sandi Penarikan</span>
            </div>
            <span className="text-slate-800 font-bold text-xs flex items-center gap-1">
              Telah Dikonfigurasi 🔐
            </span>
          </div>

          {/* Bonus Pengguna Baru */}
          <div className="flex items-center justify-between text-xs sm:text-sm pt-0.5">
            <div className="flex items-center gap-2 text-slate-700 font-medium">
              <Gift className="w-4 h-4 text-orange-500" />
              <span>Bonus Pengguna Baru</span>
            </div>
            <span className="text-orange-600 font-bold text-xs">
              Voucher & Ongkir Rp0
            </span>
          </div>
        </div>

        {/* Masuk CTA Button */}
        <button
          type="button"
          id="btn-enter-tokopedia"
          onClick={onContinue}
          className="w-full py-3.5 px-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer text-sm sm:text-base group"
        >
          <span>Masuk ke Tokopedia Sekarang</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>

        {/* Auto Countdown */}
        <p className="text-[11px] text-slate-400 mt-4 text-center">
          Otomatis beralih ke halaman utama dalam <span className="text-emerald-600 font-bold">{seconds}</span> detik...
        </p>
      </motion.div>
    </div>
  );
};
