import React from 'react';
import {
  User,
  Crown,
  Landmark,
  ArrowDownCircle,
  Wallet,
  Headphones,
  ChevronRight,
  FileText,
  History,
  Bell,
  KeyRound,
  LogOut,
  Sparkles,
} from 'lucide-react';
import { UserAccount } from '../types';

interface AccountScreenProps {
  user: UserAccount;
  onOpenBank: () => void;
  onOpenWithdraw: () => void;
  onOpenDeposit: () => void;
  onOpenHelp: () => void;
  onOpenTransactions: () => void;
  onOpenChangePassword: () => void;
  onLogout: () => void;
  onSwitchTab?: (tab: string) => void;
  unreadNotificationCount?: number;
  onOpenNotifications?: () => void;
}

export const AccountScreen: React.FC<AccountScreenProps> = ({
  user,
  onOpenBank,
  onOpenWithdraw,
  onOpenDeposit,
  onOpenHelp,
  onOpenTransactions,
  onOpenChangePassword,
  onLogout,
  unreadNotificationCount = 0,
  onOpenNotifications,
}) => {
  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  return (
    <div id="account-screen" className="w-full pb-20 bg-slate-50 min-h-screen text-slate-800">
      {/* Top Green Banner */}
      <div className="bg-emerald-600 pt-6 pb-14 px-4 rounded-b-[28px] shadow-sm text-white">
        <div className="flex items-center gap-3.5">
          {/* Avatar */}
          <div className="w-12 h-12 rounded-full bg-emerald-500/80 border-2 border-white/60 flex items-center justify-center shadow-md shrink-0">
            <User className="w-6 h-6 text-white" />
          </div>

          <div className="flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-lg font-black tracking-tight text-white uppercase">
                {user.username}
              </h2>
              {/* Level Badge */}
              <span className="inline-flex items-center gap-1 bg-emerald-700/80 border border-emerald-400/40 text-[10px] font-bold px-2 py-0.5 rounded-full text-amber-200">
                <Crown className="w-3 h-3 text-amber-300 fill-amber-300" />
                <span>LEVEL: {user.level || 'STANDARD'}</span>
              </span>
            </div>

            {/* Status Line */}
            <div className="flex items-center gap-1.5 text-xs text-emerald-100 mt-1 font-medium flex-wrap">
              <span>Skor Kredit | {user.creditScore}</span>
              <span>•</span>
              <span>{user.isActive ? 'Akun Aktif' : 'Non-aktif'}</span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse"></span>
                {user.isOnline ? 'Online' : 'Offline'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area pulled up slightly */}
      <div className="px-4 -mt-8 space-y-3.5">
        {/* Total Saldo Card */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <span className="text-xs text-slate-500 font-semibold block mb-1">
            Total Saldo
          </span>
          <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {formatRupiah(user.saldo)}
          </div>
        </div>

        {/* 4 Action Icons Row */}
        <div className="bg-white rounded-2xl p-3.5 shadow-sm border border-slate-100 grid grid-cols-4 gap-2">
          {/* Bank */}
          <button
            type="button"
            id="btn-account-bank"
            onClick={onOpenBank}
            className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:bg-emerald-100 transition-colors">
              <Landmark className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700">Bank</span>
          </button>

          {/* Tarik */}
          <button
            type="button"
            id="btn-account-tarik"
            onClick={onOpenWithdraw}
            className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:bg-emerald-100 transition-colors">
              <ArrowDownCircle className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700">Tarik</span>
          </button>

          {/* Isi Ulang */}
          <button
            type="button"
            id="btn-account-deposit"
            onClick={onOpenDeposit}
            className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:bg-emerald-100 transition-colors">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700">Isi Ulang</span>
          </button>

          {/* Bantuan */}
          <button
            type="button"
            id="btn-account-help"
            onClick={onOpenHelp}
            className="flex flex-col items-center justify-center p-2 rounded-xl hover:bg-slate-50 active:scale-95 transition-all cursor-pointer group"
          >
            <div className="w-11 h-11 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-1.5 group-hover:bg-emerald-100 transition-colors">
              <Headphones className="w-5 h-5" />
            </div>
            <span className="text-[11px] font-semibold text-slate-700">Bantuan</span>
          </button>
        </div>

        {/* PLUS Banner */}
        <div
          id="banner-tokopedia-plus"
          className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-3.5 flex items-center justify-between shadow-xs cursor-pointer hover:bg-emerald-50 transition-colors"
          onClick={onOpenHelp}
        >
          <div className="flex-1 pr-2">
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded tracking-wide">
                PLUS
              </span>
              <span className="text-xs font-bold text-emerald-900">
                Nikmati Gratis Ongkir tanpa batas.
              </span>
            </div>
            <p className="text-[11px] text-emerald-700">
              Min. belanja Rp0 & bebas biaya aplikasi.
            </p>
          </div>
          <ChevronRight className="w-4 h-4 text-emerald-600 shrink-0" />
        </div>

        {/* Two Buttons: Buka Toko & Daftar Affiliate */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            id="btn-open-shop"
            onClick={() => alert('Fitur Buka Toko Mitra Tokopedia aktif untuk akun Anda.')}
            className="bg-white hover:bg-slate-50 active:scale-98 border border-slate-200/90 rounded-2xl py-3 px-3 text-center text-xs font-bold text-slate-800 shadow-xs cursor-pointer transition-all"
          >
            Buka Toko
          </button>
          <button
            type="button"
            id="btn-register-affiliate"
            onClick={() => alert(`Program Affiliate aktif! Kode Referral Anda: ${user.referralCode}`)}
            className="bg-white hover:bg-slate-50 active:scale-98 border border-slate-200/90 rounded-2xl py-3 px-3 text-center text-xs font-bold text-slate-800 shadow-xs cursor-pointer transition-all"
          >
            Daftar Affiliate
          </button>
        </div>

        {/* Pengaturan & Aktivitas Akun */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="text-xs font-bold text-slate-500 mb-2">
            Pengaturan & Aktivitas Akun
          </h3>

          <div className="divide-y divide-slate-100">
            {/* Riwayat Penarikan */}
            <button
              type="button"
              id="row-riwayat-penarikan"
              onClick={onOpenTransactions}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-slate-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">
                  Riwayat Penarikan
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            {/* Riwayat Isi Ulang */}
            <button
              type="button"
              id="row-riwayat-isi-ulang"
              onClick={onOpenTransactions}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-slate-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <History className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">
                  Riwayat Isi Ulang
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            {/* Pemberitahuan */}
            <button
              type="button"
              id="row-pemberitahuan"
              onClick={onOpenNotifications}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-slate-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Bell className="w-4 h-4 text-emerald-600" />
                  {unreadNotificationCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
                  )}
                </div>
                <span className="text-xs font-bold text-slate-800">
                  Pemberitahuan
                </span>
              </div>
              <div className="flex items-center gap-2">
                {unreadNotificationCount > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full shadow-xs">
                    {unreadNotificationCount} baru
                  </span>
                )}
                <ChevronRight className="w-4 h-4 text-slate-300" />
              </div>
            </button>

            {/* Ganti Sandi */}
            <button
              type="button"
              id="row-ganti-sandi"
              onClick={onOpenChangePassword}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-emerald-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <KeyRound className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">
                  Ganti Sandi
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>
          </div>
        </div>

        {/* Bantuan Section */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100">
          <h3 className="text-xs font-bold text-slate-500 mb-2">Bantuan</h3>

          <div className="divide-y divide-slate-100">
            {/* Layanan Pelanggan */}
            <button
              type="button"
              id="row-cs"
              onClick={onOpenHelp}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-slate-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <Headphones className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-bold text-slate-800">
                  Layanan Pelanggan
                </span>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </button>

            {/* Keluar */}
            <button
              type="button"
              id="row-keluar"
              onClick={onLogout}
              className="w-full py-3 flex items-center justify-between text-left hover:bg-rose-50/80 -mx-1 px-1 rounded-lg transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <LogOut className="w-4 h-4 text-rose-500" />
                <span className="text-xs font-bold text-rose-500">Keluar</span>
              </div>
              <ChevronRight className="w-4 h-4 text-rose-300" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
