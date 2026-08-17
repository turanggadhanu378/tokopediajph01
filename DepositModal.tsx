import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Landmark,
  Copy,
  Check,
  CheckCircle2,
  Image as ImageIcon,
  Hand,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DepositModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDepositSuccess: (amount: number) => void;
}

interface DepositBankInfo {
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  minDeposit?: number;
  regulationNote?: string;
}

const DEFAULT_BANK_INFO: DepositBankInfo = {
  bankName: 'HANA BANK',
  accountNumber: '19187471020',
  accountHolder: 'a.n m ananda',
  minDeposit: 30000,
  regulationNote:
    'Sebelum melakukan pengisian ulang saldo, mohon pastikan transfer ditujukan ke rekening resmi di atas yang sedang aktif.',
};

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  onClose,
  onDepositSuccess,
}) => {
  const [bankInfo, setBankInfo] = useState<DepositBankInfo>(DEFAULT_BANK_INFO);
  const [amount, setAmount] = useState<string>('');
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Ambil rekening tujuan deposit resmi secara real-time dari backend
  useEffect(() => {
    if (isOpen) {
      fetch('/api/config/deposit-bank')
        .then((res) => res.json())
        .then((data) => {
          if (data && data.success && data.depositBank) {
            setBankInfo({
              bankName: data.depositBank.bankName || DEFAULT_BANK_INFO.bankName,
              accountNumber: data.depositBank.accountNumber || DEFAULT_BANK_INFO.accountNumber,
              accountHolder: data.depositBank.accountHolder || DEFAULT_BANK_INFO.accountHolder,
              minDeposit: data.depositBank.minDeposit || DEFAULT_BANK_INFO.minDeposit,
              regulationNote: data.depositBank.regulationNote || DEFAULT_BANK_INFO.regulationNote,
            });
          }
        })
        .catch(() => {
          // Fallback ke data default bila jaringan offline
        });
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const rawNumber = amount.replace(/\D/g, '');
  const numericAmount = rawNumber ? parseInt(rawNumber, 10) : 0;

  const formattedDisplay = numericAmount > 0
    ? `Rp ${numericAmount.toLocaleString('id-ID')}`
    : 'Rp 0';

  const handleCopyAccount = () => {
    navigator.clipboard.writeText(bankInfo.accountNumber);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Ukuran file melebihi 5MB');
        return;
      }
      setErrorMessage('');
      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (file.size > 5 * 1024 * 1024) {
        setErrorMessage('Ukuran file melebihi 5MB');
        return;
      }
      setErrorMessage('');
      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setUploadedFile(null);
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (numericAmount < 30000) {
      setErrorMessage('Minimal isi ulang adalah Rp 30.000');
      return;
    }

    if (!uploadedFile) {
      setErrorMessage('Silakan unggah bukti transfer pembayaran terlebih dahulu');
      return;
    }

    setIsSuccess(true);
    setTimeout(() => {
      onDepositSuccess(numericAmount);
      setIsSuccess(false);
      setAmount('');
      setUploadedFile(null);
      setPreviewUrl(null);
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-[420px] bg-[#f8fafc] rounded-3xl p-4 shadow-2xl border border-slate-100 relative my-auto max-h-[94vh] overflow-y-auto"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          id="btn-close-deposit"
          className="absolute top-3.5 right-3.5 z-10 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="py-10 px-4 text-center space-y-4 bg-white rounded-2xl shadow-sm my-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
            </div>
            <h3 className="text-xl font-extrabold text-slate-800">Isi Ulang Berhasil Terkirim!</h3>
            <p className="text-xs text-slate-500 max-w-[280px] mx-auto leading-relaxed">
              Permintaan pengisian ulang sebesar <strong className="text-emerald-600 font-bold">{formattedDisplay}</strong> telah berhasil diajukan dan diproses ke saldo Anda.
            </p>
          </div>
        ) : (
          <div className="space-y-3.5 pt-1">
            {/* ================= CARD 1: REKENING TUJUAN ================= */}
            <div className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 relative">
              <div className="flex items-center justify-between gap-3">
                {/* Bank Icon */}
                <div className="w-11 h-11 rounded-full bg-[#e8f7ee] text-emerald-600 flex items-center justify-center shrink-0">
                  <Landmark className="w-5 h-5" />
                </div>

                {/* Bank Details */}
                <div className="flex-1 text-center">
                  <span className="text-[11px] sm:text-xs font-bold text-[#00aa5b] tracking-wider uppercase block">
                    JENIS BANK: {bankInfo.bankName}
                  </span>
                  <div className="text-xl sm:text-2xl font-extrabold text-[#0d233a] tracking-tight my-0.5 select-all">
                    {bankInfo.accountNumber}
                  </div>
                  <span className="text-[11px] sm:text-xs text-slate-500 font-medium block">
                    {bankInfo.accountHolder}
                  </span>
                </div>

                {/* Copy Button */}
                <button
                  type="button"
                  onClick={handleCopyAccount}
                  id="btn-copy-account"
                  title="Salin Nomor Rekening"
                  className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 flex items-center justify-center shrink-0 border border-emerald-200/60 cursor-pointer transition-all active:scale-95"
                >
                  {isCopied ? (
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Info Box */}
              <div className="mt-3 rounded-xl bg-[#fffdf0] border border-[#fce9a6] p-2.5 sm:p-3 text-center">
                <p className="text-[10px] sm:text-[11px] text-[#91620c] font-medium leading-relaxed">
                  {bankInfo.regulationNote || 'Sebelum melakukan pengisian ulang saldo, mohon pastikan transfer ditujukan ke rekening resmi di atas yang sedang aktif.'}
                </p>
              </div>
            </div>

            {/* ================= CARD 2: FORMULIR ISI ULANG ================= */}
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl p-4 shadow-xs border border-slate-100 space-y-3.5">
              {/* Header with Green Bar */}
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-4 bg-[#00aa5b] rounded-full" />
                <h3 className="text-sm sm:text-base font-extrabold text-slate-800">
                  Formulir Isi Ulang
                </h3>
              </div>

              {/* Input: Jumlah Isi Ulang */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Jumlah Isi Ulang
                </label>
                <div className="relative">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Minimal Rp 30.000"
                    value={amount ? `Rp ${Number(amount.replace(/\D/g, '')).toLocaleString('id-ID')}` : ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '');
                      setAmount(val);
                      if (errorMessage) setErrorMessage('');
                    }}
                    className="w-full py-2.5 px-3.5 text-xs sm:text-sm rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-bold text-slate-800 placeholder:text-slate-400 placeholder:font-normal"
                  />
                </div>
                <div className="text-[11px] text-slate-400 font-medium mt-1 pl-0.5">
                  {formattedDisplay}
                </div>
              </div>

              {/* Upload Bukti Transfer */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Upload Bukti Transfer <span className="text-red-500 font-bold">*</span>
                </label>

                {/* Dropzone Area */}
                <div
                  onClick={() => fileInputRef.current?.click()}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`relative rounded-2xl border-2 border-dashed transition-all cursor-pointer p-4 text-center ${
                    isDragging
                      ? 'border-emerald-500 bg-emerald-50/50'
                      : uploadedFile
                      ? 'border-emerald-400 bg-emerald-50/20'
                      : 'border-emerald-300/80 bg-white hover:bg-emerald-50/20 hover:border-emerald-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />

                  {/* Touch/Hand Icon at top-left */}
                  <div className="absolute top-2.5 left-2.5 text-slate-400 opacity-60">
                    <Hand className="w-4 h-4" />
                  </div>

                  {previewUrl ? (
                    <div className="flex flex-col items-center py-1">
                      <div className="relative mb-2">
                        <img
                          src={previewUrl}
                          alt="Bukti Transfer"
                          className="w-20 h-20 object-cover rounded-xl border border-emerald-200 shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={handleRemoveImage}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shadow-md hover:bg-red-600 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <span className="text-xs font-bold text-slate-800 line-clamp-1 max-w-[220px]">
                        {uploadedFile?.name}
                      </span>
                      <span className="text-[10px] text-emerald-600 font-semibold mt-0.5">
                        ✓ Bukti transfer siap dikirim ({( (uploadedFile?.size || 0) / (1024 * 1024) ).toFixed(2)} MB)
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-2">
                      <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-500 flex items-center justify-center mb-2 shadow-xs">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-800">
                        Seret & lepas gambar di sini
                      </p>
                      <p className="text-[10px] sm:text-[11px] text-slate-400 mt-0.5 font-medium">
                        atau klik untuk pilih file • JPG/PNG/WEBP • maks 5.00 MB
                      </p>
                    </div>
                  )}
                </div>

                <p className="text-[10px] text-slate-400 mt-1 pl-0.5">
                  Format JPG/PNG/WEBP, maksimal 5MB.
                </p>
              </div>

              {/* Error Message */}
              {errorMessage && (
                <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-medium text-center">
                  {errorMessage}
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                id="btn-submit-deposit"
                className="w-full py-3 bg-[#00a944] hover:bg-[#00923c] active:scale-98 text-white font-bold text-xs sm:text-sm rounded-xl shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <CheckCircle2 className="w-4 h-4 text-white stroke-[2.5]" />
                <span>Kirimkan</span>
              </button>
            </form>

            {/* ================= CARD 3: PANDUAN ISI ULANG ================= */}
            <div className="bg-[#edfbf1] border border-emerald-200/70 rounded-2xl p-3.5 sm:p-4 text-left">
              <h4 className="text-xs sm:text-sm font-extrabold text-[#00a944] mb-2">
                Panduan Isi Ulang:
              </h4>
              <ol className="text-[11px] sm:text-xs text-slate-600 space-y-1.5 leading-relaxed font-medium">
                <li>1. Lakukan transfer ke rekening yang tertera.</li>
                <li>2. Masukkan nominal yang sesuai tanpa tanda titik.</li>
                <li>3. Unggah bukti transfer.</li>
                <li>
                  4. Klik tombol <strong className="text-slate-800 font-bold">Kirimkan</strong> untuk memproses isi ulang.
                </li>
                <li>5. Tunggu beberapa saat hingga isi ulang berhasil.</li>
              </ol>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
