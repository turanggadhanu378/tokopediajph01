import React from 'react';
import { Home, ClipboardList, Package, User } from 'lucide-react';
import { MainTab } from '../types';

interface BottomNavProps {
  currentTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  unreadNotificationCount?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  currentTab,
  onTabChange,
  unreadNotificationCount = 0,
}) => {
  return (
    <nav
      id="bottom-navigation-bar"
      className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white border-t border-slate-200/80 px-4 py-2 flex items-center justify-around z-40 shadow-lg"
    >
      {/* Beranda */}
      <button
        type="button"
        id="nav-tab-beranda"
        onClick={() => onTabChange('beranda')}
        className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
          currentTab === 'beranda' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <Home className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] font-bold mt-1">Beranda</span>
      </button>

      {/* Tugas (HOT) */}
      <button
        type="button"
        id="nav-tab-tugas"
        onClick={() => onTabChange('tugas')}
        className={`relative flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
          currentTab === 'tugas' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        {/* HOT Badge */}
        <span className="absolute -top-1 right-0 bg-rose-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full scale-90 tracking-tighter">
          HOT
        </span>
        <ClipboardList className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] font-bold mt-1">Tugas</span>
      </button>

      {/* Transaksi */}
      <button
        type="button"
        id="nav-tab-transaksi"
        onClick={() => onTabChange('transaksi')}
        className={`flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
          currentTab === 'transaksi' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        <Package className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] font-bold mt-1">Transaksi</span>
      </button>

      {/* Akun */}
      <button
        type="button"
        id="nav-tab-akun"
        onClick={() => onTabChange('akun')}
        className={`relative flex flex-col items-center justify-center p-1.5 transition-colors cursor-pointer ${
          currentTab === 'akun' ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600'
        }`}
      >
        {/* Unread Notifications Badge Balon Angka */}
        {unreadNotificationCount > 0 && (
          <span className="absolute -top-1 right-1 bg-rose-500 text-white text-[9px] font-black min-w-[17px] h-[17px] flex items-center justify-center px-1 rounded-full shadow-xs animate-pulse">
            {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
          </span>
        )}
        <User className="w-5 h-5 stroke-[2.2]" />
        <span className="text-[10px] font-bold mt-1">Akun</span>
      </button>
    </nav>
  );
};
