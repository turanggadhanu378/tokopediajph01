import React, { useState, useEffect } from 'react';
import { X, Landmark, User, CreditCard, ShieldCheck, Smartphone } from 'lucide-react';
import { motion } from 'motion/react';
import { UserAccount } from '../types';
import { BANK_LIST, EWALLET_LIST } from '../data/banks';

interface BankEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  onSaveBank: (bankName: string, accountNumber: string, accountHolder: string, phoneNumber?: string) => void;
}

export const BankEditModal: React.FC<BankEditModalProps> = ({
  isOpen,
  onClose,
  user,
  onSaveBank,
}) => {
  const [bankName, setBankName] = useState(user.bankName || BANK_LIST[0]);
  const [accountNumber, setAccountNumber] = useState(user.accountNumber || '');
  const [accountHolder, setAccountHolder] = useState(user.accountHolder || user.username || '');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');

  useEffect(() => {
    if (isOpen) {
      setBankName(user.bankName || BANK_LIST[0]);
      setAccountNumber(user.accountNumber || '');
      setAccountHolder(user.accountHolder || user.username || '');
      setPhoneNumber(user.phoneNumber || '');
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!accountNumber.trim()) {
      alert('Nomor rekening / e-wallet wajib diisi');
      return;
    }
    if (!accountHolder.trim()) {
      alert('Nama pemilik rekening wajib diisi');
      return;
    }
    onSaveBank(
      bankName,
      accountNumber.trim(),
      accountHolder.trim().toUpperCase(),
      phoneNumber.trim()
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-100 relative max-h-[90vh] overflow-y-auto"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
            <Landmark className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base font-extrabold text-slate-800">Data Bank, E-Wallet & Kontak</h3>
            <p className="text-[11px] text-slate-400">Pengaturan data penarikan komisi & nomor HP</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* Pilih Bank / E-Wallet */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Pilih Bank / E-Wallet
            </label>
            <select
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              className="w-full py-2.5 px-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-semibold bg-white cursor-pointer"
            >
              <optgroup label="DAFTAR BANK">
                {BANK_LIST.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </optgroup>
              <optgroup label="DAFTAR E-WALLET">
                {EWALLET_LIST.map((e) => (
                  <option key={e} value={e}>
                    {e}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* Nomor Rekening / E-Wallet */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Nomor Rekening / No. E-Wallet
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                placeholder="Contoh: 8820194820 / 08123456789"
                className="w-full py-2.5 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-bold text-slate-800"
              />
            </div>
          </div>

          {/* Nama Pemilik Rekening */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Nama Pemilik Rekening / Akun E-Wallet
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                placeholder="Nama sesuai buku tabungan / e-wallet"
                className="w-full py-2.5 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-semibold text-slate-800"
              />
            </div>
          </div>

          {/* Nomor HP / WhatsApp Terdaftar */}
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">
              Nomor HP / WhatsApp Terdaftar
            </label>
            <div className="relative">
              <Smartphone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full py-2.5 pl-9 pr-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-semibold text-slate-800"
              />
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Nomor HP digunakan untuk verifikasi notifikasi penarikan dan layanan pengguna.
            </p>
          </div>

          <div className="flex items-center gap-2 p-2.5 rounded-xl bg-emerald-50 text-[11px] text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Data rekening & kontak terenkripsi aman di sistem Tokopedia.</span>
          </div>

          <button
            type="submit"
            id="btn-save-bank"
            className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-md shadow-emerald-600/20 cursor-pointer transition-all mt-2"
          >
            Simpan Data Rekening & Kontak
          </button>
        </form>
      </motion.div>
    </div>
  );
};

