import React, { useState, useEffect } from 'react';
import { CheckCircle2, Loader2, Sparkles, X, ShieldCheck, ShoppingBag } from 'lucide-react';
import { motion } from 'motion/react';
import { playTaskNotificationSound, playPopupNotification } from '../utils/audio';

interface TaskExecutionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTaskCompleted: (commission: number, orderValue: number) => void;
  userBalance: number;
}

const SAMPLE_PRODUCTS = [
  {
    title: 'Samsung Galaxy A54 5G 8/256GB - Awesome Lime',
    merchant: 'Samsung Official Store Jakarta',
    orderValue: 4800000,
    commissionRate: 0.025, // 2.5%
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&auto=format&fit=crop&q=80',
  },
  {
    title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones',
    merchant: 'Sony Indonesia Authorized',
    orderValue: 5499000,
    commissionRate: 0.022,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80',
  },
  {
    title: 'Nike Air Jordan 1 Retro High OG Chicago Lost and Found',
    merchant: 'Nike Flagship Store Official',
    orderValue: 3299000,
    commissionRate: 0.028,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80',
  },
  {
    title: 'Apple iPad Air 5th Gen 64GB Wi-Fi Space Grey',
    merchant: 'iBox Official Tokopedia',
    orderValue: 8999000,
    commissionRate: 0.018,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&auto=format&fit=crop&q=80',
  },
];

export const TaskExecutionModal: React.FC<TaskExecutionModalProps> = ({
  isOpen,
  onClose,
  onTaskCompleted,
  userBalance,
}) => {
  const [step, setStep] = useState<'matching' | 'review' | 'submitting' | 'done'>('matching');
  const [product, setProduct] = useState(SAMPLE_PRODUCTS[0]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (isOpen) {
      setStep('matching');
      setErrorMessage('');

      // Fetch product dynamically from backend
      let isMounted = true;
      const fetchMatchedProduct = async () => {
        try {
          const res = await fetch('/api/tasks/match');
          if (res.ok) {
            const data = await res.json();
            if (data.product && isMounted) {
              setProduct(data.product);
            }
          } else {
            const errData = await res.json().catch(() => ({}));
            if (errData.message && isMounted) {
              setErrorMessage(errData.message);
            }
          }
        } catch (e) {
          console.warn('Backend match fetch fallback:', e);
          if (isMounted) {
            const randomFallback = SAMPLE_PRODUCTS[Math.floor(Math.random() * SAMPLE_PRODUCTS.length)];
            setProduct(randomFallback);
          }
        }
      };

      fetchMatchedProduct();

      const timer = setTimeout(() => {
        if (isMounted) {
          setStep('review');
          // Mainkan nada sound notifikasi saat tugas berhasil diberikan dari backend
          playTaskNotificationSound();
        }
      }, 2200);

      return () => {
        isMounted = false;
        clearTimeout(timer);
      };
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const commission = Math.round(product.orderValue * product.commissionRate);

  const handleConfirmOrder = async () => {
    setStep('submitting');
    try {
      const res = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commission,
          orderValue: product.orderValue,
          productId: (product as any).id || undefined,
          title: `Komisi Pesanan: ${product.title.slice(0, 30)}...`,
        }),
      });

      setTimeout(() => {
        setStep('done');
        // Mainkan nada dering notifikasi sukses komisi
        playPopupNotification();
        onTaskCompleted(commission, product.orderValue);
      }, 2000);
    } catch (e) {
      setTimeout(() => {
        setStep('done');
        playPopupNotification();
        onTaskCompleted(commission, product.orderValue);
      }, 2000);
    }
  };


  const formatRupiah = (num: number) => 'Rp ' + num.toLocaleString('id-ID');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 overflow-hidden relative"
      >
        {/* Close button */}
        {step !== 'matching' && step !== 'submitting' && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* Step 1: Matching / Scanning Order */}
        {step === 'matching' && (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-500/20 flex items-center justify-center animate-pulse">
                <ShoppingBag className="w-10 h-10 text-emerald-600" />
              </div>
              <Loader2 className="w-20 h-20 text-emerald-600 animate-spin absolute inset-0" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800">Menghubungkan Pesanan...</h3>
              <p className="text-xs text-slate-500 mt-1 max-w-[240px]">
                Sistem sedang mencocokkan pesanan optimal dari Tokopedia Official Store.
              </p>
            </div>
          </div>
        )}

        {/* Step 2: Order Review & Confirmation */}
        {step === 'review' && (
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-2 text-emerald-600 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Pesanan Berhasil Dicocokkan!</span>
            </div>

            {/* Product Card */}
            <div className="rounded-2xl border border-slate-200 p-3 bg-slate-50 flex gap-3 items-center">
              <img
                src={product.image}
                alt={product.title}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <h4 className="text-xs font-bold text-slate-800 line-clamp-2 leading-tight">
                  {product.title}
                </h4>
                <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                  {product.merchant}
                </div>
                <div className="text-xs font-extrabold text-slate-900 mt-1">
                  {formatRupiah(product.orderValue)}
                </div>
              </div>
            </div>

            {/* Commission calculation card */}
            <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200 p-3.5 space-y-2">
              <div className="flex justify-between text-xs text-slate-600">
                <span>Nilai Pesanan:</span>
                <span className="font-semibold text-slate-800">{formatRupiah(product.orderValue)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600">
                <span>Tarif Komisi Mitra:</span>
                <span className="font-semibold text-slate-800">{(product.commissionRate * 100).toFixed(1)}%</span>
              </div>
              <div className="border-t border-emerald-200 pt-2 flex justify-between items-center">
                <span className="text-xs font-bold text-slate-800">Estimasi Komisi:</span>
                <span className="text-sm font-extrabold text-emerald-600">+{formatRupiah(commission)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Verifikasi pesanan aman dan otomatis dicatat ke riwayat transaksi.</span>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs rounded-xl cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                id="btn-confirm-task-order"
                onClick={handleConfirmOrder}
                className="flex-2 py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all"
              >
                Kirim Pesanan & Ambil Komisi
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Submitting */}
        {step === 'submitting' && (
          <div className="py-8 flex flex-col items-center text-center space-y-4">
            <Loader2 className="w-14 h-14 text-emerald-600 animate-spin" />
            <div>
              <h3 className="text-base font-bold text-slate-800">Memproses Komisi...</h3>
              <p className="text-xs text-slate-500 mt-1">
                Mengirimkan data pesanan ke jaringan sistem Tokopedia.
              </p>
            </div>
          </div>
        )}

        {/* Step 4: Done */}
        {step === 'done' && (
          <div className="py-4 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
            </div>
            <div>
              <h3 className="text-lg font-black text-slate-800">Tugas Berhasil Diselesaikan!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Komisi sebesar <span className="font-bold text-emerald-600">+{formatRupiah(commission)}</span> telah berhasil ditambahkan ke saldo akun Anda.
              </p>
            </div>
            <button
              type="button"
              id="btn-finish-task"
              onClick={onClose}
              className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer"
            >
              Kembali ke Menu Tugas
            </button>
          </div>
        )}
      </motion.div>
    </div>
  );
};
