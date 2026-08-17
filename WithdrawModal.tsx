import React, { useState } from 'react';
import { X, Landmark, ArrowDownCircle, CheckCircle, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { UserAccount } from '../types';

interface WithdrawModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onWithdrawSuccess: (amount: number) => void;
  onOpenBank?: () => void;
}

export const WithdrawModal: React.FC<WithdrawModalProps> = ({
  isOpen,
  onClose,
  user,
  onWithdrawSuccess,
  onOpenBank,
}) => {
  const [amount, setAmount] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const isBankConfigured = Boolean(user.bankName && user.accountNumber);

  const handleWithdraw = (e: React.FormEvent) => {
    e.preventDefault();

    if (!isBankConfigured) {
      setError('Silakan lengkapi data rekening tujuan terlebih dahulu.');
      return;
    }

    const withdrawAmount = Number(amount);

    if (!withdrawAmount || withdrawAmount <= 0) {
      setError('Masukkan nominal penarikan yang valid');
      return;
    }

    if (withdrawAmount > user.saldo) {
      setError('Saldo tidak mencukupi untuk nominal penarikan ini');
      return;
    }

    if (!pin || pin.length < 6) {
      setError('Sandi penarikan minimal 6 digit');
      return;
    }

    setError('');
    setIsSuccess(true);

    setTimeout(() => {
      onWithdrawSuccess(withdrawAmount);
      setIsSuccess(false);
      setAmount('');
      setPin('');
      onClose();
    }, 1800);
  };

  const formatRupiah = (num: number) => 'Rp ' + num.toLocaleString('id-ID');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="py-6 text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">Permintaan Penarikan Berhasil</h3>
            <p className="text-xs text-slate-500 max-w-[240px] mx-auto">
              Dana sebesar <strong className="text-emerald-600">{formatRupiah(Number(amount))}</strong> sedang dikirimkan ke rekening {user.bankName} Anda.
            </p>
          </div>
        ) : (
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center">
                <ArrowDownCircle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-800">Penarikan Dana</h3>
                <p className="text-[11px] text-slate-400">Saldo tersedia: {formatRupiah(user.saldo)}</p>
              </div>
            </div>

            {/* Target Account Info */}
            {isBankConfigured ? (
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3 mb-4 flex items-center gap-3">
                <Landmark className="w-5 h-5 text-emerald-600 shrink-0" />
                <div className="flex-1 min-w-0 text-xs">
                  <div className="font-bold text-slate-800 truncate">{user.bankName}</div>
                  <div className="text-slate-500 text-[11px]">{user.accountNumber} a/n {user.accountHolder || user.username}</div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 mb-4 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-amber-800 text-xs">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span className="font-medium">Rekening bank belum diisi</span>
                </div>
                {onOpenBank && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBank();
                    }}
                    className="text-[11px] font-bold text-emerald-700 bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                  >
                    Atur Sekarang
                  </button>
                )}
              </div>
            )}

            <form onSubmit={handleWithdraw} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nominal Penarikan (Rp)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="Minimal Rp 50.000"
                    className="w-full py-2.5 pl-10 pr-3 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-bold text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Sandi Penarikan (6 Digit)
                </label>
                <input
                  type="password"
                  maxLength={6}
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  placeholder="Masukkan 6 digit sandi penarikan"
                  className="w-full py-2.5 px-3 text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-bold text-slate-800 tracking-widest"
                />
              </div>

              {error && (
                <div className="text-xs text-rose-500 font-medium bg-rose-50 p-2 rounded-lg border border-rose-100">
                  {error}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="submit"
                  id="btn-confirm-withdraw"
                  className="w-full py-3 bg-rose-600 hover:bg-rose-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-md shadow-rose-600/20 cursor-pointer transition-all"
                >
                  Konfirmasi Penarikan
                </button>
              </div>
            </form>
          </div>
        )}
      </motion.div>
    </div>
  );
};
