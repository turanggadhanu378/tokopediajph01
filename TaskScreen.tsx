import React, { useEffect, useState } from 'react';
import { Sparkles, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserAccount } from '../types';

interface TaskScreenProps {
  user: UserAccount;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onStartTask: () => void;
}

interface LiveCommissionFeed {
  id: string;
  initial?: string;
  name?: string;
  user?: string;
  amount: number | string;
  action?: string;
  time: string;
}

const DEFAULT_LIVE_COMMISSIONS: LiveCommissionFeed[] = [
  { id: '1', initial: 'T', name: 'T**i', amount: 'Rp 90.050', time: 'Baru saja' },
  { id: '2', initial: 'V', name: 'Vin***', amount: 'Rp 90.910', time: '1 detik lalu' },
  { id: '3', initial: 'A', name: 'And**8', amount: 'Rp 145.200', time: 'Baru saja' },
  { id: '4', initial: 'R', name: 'Riz**1', amount: 'Rp 78.500', time: '2 detik lalu' },
  { id: '5', initial: 'D', name: 'Den**9', amount: 'Rp 210.000', time: 'Baru saja' },
  { id: '6', initial: 'B', name: 'Bud**x', amount: 'Rp 115.400', time: 'Baru saja' },
  { id: '7', initial: 'S', name: 'Sit**a', amount: 'Rp 88.000', time: '3 detik lalu' },
];

export const TaskScreen: React.FC<TaskScreenProps> = ({
  user,
  onOpenDeposit,
  onOpenWithdraw,
  onStartTask,
}) => {
  const [liveFeeds, setLiveFeeds] = useState<LiveCommissionFeed[]>(DEFAULT_LIVE_COMMISSIONS);
  const [tickerIndex, setTickerIndex] = useState(0);
  const [toastIndex, setToastIndex] = useState(0);

  // Sync real-time live commissions from backend
  useEffect(() => {
    let isMounted = true;
    const fetchLiveFeeds = async () => {
      try {
        const res = await fetch('/api/tasks/live-commissions');
        if (res.ok) {
          const data = await res.json();
          if (isMounted && Array.isArray(data.liveFeeds) && data.liveFeeds.length > 0) {
            const mapped = data.liveFeeds.map((f: any) => ({
              id: f.id,
              initial: (f.user || 'M').charAt(0).toUpperCase(),
              name: f.user || 'Mitra***',
              amount: typeof f.amount === 'number' ? 'Rp ' + f.amount.toLocaleString('id-ID') : f.amount,
              action: f.action,
              time: f.time || 'Baru saja',
            }));
            setLiveFeeds(mapped);
          }
        }
      } catch (err) {
        console.warn('Live commission feed fallback:', err);
      }
    };

    fetchLiveFeeds();
    const interval = setInterval(fetchLiveFeeds, 15000);
    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (liveFeeds.length === 0) return;
    const interval = setInterval(() => {
      setTickerIndex((prev) => (prev + 1) % liveFeeds.length);
    }, 4500);
    return () => clearInterval(interval);
  }, [liveFeeds]);

  useEffect(() => {
    if (liveFeeds.length === 0) return;
    const interval = setInterval(() => {
      setToastIndex((prev) => (prev + 1) % liveFeeds.length);
    }, 3800);
    return () => clearInterval(interval);
  }, [liveFeeds]);

  const formatRupiah = (num: number) => {
    return 'Rp ' + num.toLocaleString('id-ID');
  };

  const currentTicker = liveFeeds[tickerIndex % liveFeeds.length] || DEFAULT_LIVE_COMMISSIONS[0];
  const currentToast = liveFeeds[toastIndex % liveFeeds.length] || DEFAULT_LIVE_COMMISSIONS[0];

  return (
    <div id="task-screen" className="w-full pb-28 bg-slate-50 min-h-screen text-slate-800 p-4 space-y-3.5">
      {/* Top Green Card */}
      <div className="bg-emerald-600 rounded-3xl p-5 shadow-sm text-white relative overflow-hidden">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs text-emerald-100 font-medium block">
                Saldo Akun
              </span>
              <span className="bg-emerald-800/60 border border-emerald-400/40 text-emerald-100 text-[10px] font-black px-2 py-0.5 rounded-full">
                {user.level || 'STANDARD'}
              </span>
            </div>
            <div className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              {formatRupiah(user.saldo)}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <button
              type="button"
              id="btn-task-isi-ulang"
              onClick={onOpenDeposit}
              className="bg-emerald-500 hover:bg-emerald-400 active:scale-95 border border-emerald-300/40 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-xs cursor-pointer transition-all text-center min-w-[84px]"
            >
              Isi Ulang
            </button>
            <button
              type="button"
              id="btn-task-tarik"
              onClick={onOpenWithdraw}
              className="bg-rose-500 hover:bg-rose-600 active:scale-95 text-white text-xs font-bold px-4 py-1.5 rounded-full shadow-xs cursor-pointer transition-all text-center min-w-[84px]"
            >
              Tarik
            </button>
          </div>
        </div>
      </div>

      {/* 2x2 Grid stats */}
      <div className="grid grid-cols-2 gap-3">
        {/* Total Komisi */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/90 text-center">
          <span className="text-xs font-semibold text-slate-500 block mb-1.5">
            Total Komisi
          </span>
          <div className="text-base sm:text-lg font-extrabold text-emerald-600">
            {formatRupiah(user.totalKomisi)}
          </div>
        </div>

        {/* Saldo Beku */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/90 text-center">
          <span className="text-xs font-semibold text-slate-500 block mb-1.5">
            Saldo Beku
          </span>
          <div className="text-base sm:text-lg font-extrabold text-slate-800">
            {formatRupiah(user.saldoBeku)}
          </div>
        </div>

        {/* Pendanaan */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/90 text-center">
          <span className="text-xs font-semibold text-slate-500 block mb-1.5">
            Pendanaan
          </span>
          <div className="text-base sm:text-lg font-extrabold text-slate-800">
            {formatRupiah(user.pendanaan)}
          </div>
        </div>

        {/* Tugas Selesai */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-100/90 text-center">
          <span className="text-xs font-semibold text-slate-500 block mb-1.5">
            Tugas Selesai
          </span>
          <div className="text-base sm:text-lg font-extrabold text-slate-800">
            {user.tugasSelesai}
          </div>
        </div>
      </div>

      {/* Big Green Mulai Tugas Button */}
      <button
        type="button"
        id="btn-mulai-tugas"
        onClick={onStartTask}
        className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold rounded-2xl text-base shadow-md shadow-emerald-600/20 transition-all cursor-pointer text-center flex items-center justify-center gap-2"
      >
        <Award className="w-5 h-5" />
        <span>Mulai Tugas</span>
      </button>

      {/* Pemberitahuan Banner with animation */}
      <div
        id="banner-pemberitahuan"
        className="bg-amber-50/70 border border-amber-200/80 rounded-2xl p-3.5 flex items-center gap-3 shadow-xs"
      >
        <div className="w-9 h-9 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-500 flex items-center justify-center shrink-0">
          <Sparkles className="w-5 h-5 fill-amber-400 text-amber-500" />
        </div>
        <div className="flex-1 overflow-hidden">
          <span className="text-[10px] font-extrabold text-amber-800 uppercase tracking-wide block">
            PEMBERITAHUAN LIVE
          </span>
          <AnimatePresence mode="wait">
            <motion.div
              key={tickerIndex}
              initial={{ y: 8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="text-xs font-semibold text-slate-800 truncate"
            >
              <span>{currentTicker.name}</span> menerima komisi{' '}
              <span className="font-bold text-emerald-600">{currentTicker.amount}</span>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Live Toast Card at Bottom */}
      <div className="pt-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={toastIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="bg-white rounded-2xl p-3 shadow-sm border border-slate-100 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 font-bold flex items-center justify-center text-sm">
                {currentToast.initial}
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800">{currentToast.name}</div>
                <div className="text-xs text-slate-500 font-medium">
                  Komisi diterima: <span className="font-bold text-emerald-600">{currentToast.amount}</span>
                </div>
              </div>
            </div>
            <span className="text-[11px] text-slate-400 font-medium">
              {currentToast.time}
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
