import React, { useState } from 'react';
import { X, Send, Bot, User, CheckCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { TopedMascot } from './TopedMascot';

interface CustomerServiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  username: string;
}

interface Message {
  sender: 'cs' | 'user';
  text: string;
  time: string;
}

export const CustomerServiceModal: React.FC<CustomerServiceModalProps> = ({
  isOpen,
  onClose,
  username,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      sender: 'cs',
      text: `Halo ${username}! Selamat datang di Pusat Bantuan & Layanan Pelanggan Mitra Tokopedia. Ada yang bisa kami bantu seputar pendaftaran, tugas pesanan, atau penarikan saldo?`,
      time: 'Baru saja',
    },
  ]);
  const [inputMessage, setInputMessage] = useState('');

  if (!isOpen) return null;

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const userMsg: Message = {
      sender: 'user',
      text: inputMessage,
      time: 'Baru saja',
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');

    setTimeout(() => {
      const responses = [
        'Terima kasih atas pesan Anda. Tim verifikator Tokopedia Mitra siap memproses transaksi dan bantuan Anda.',
        'Akun Anda terdaftar aktif. Anda dapat langsung menjalankan tugas melalui menu Tugas untuk mendapatkan komisi harian.',
        'Untuk proses penarikan saldo, dana akan diproses maksimal 1-5 menit langsung ke rekening terdaftar.',
      ];
      const botMsg: Message = {
        sender: 'cs',
        text: responses[Math.floor(Math.random() * responses.length)],
        time: 'Baru saja',
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white rounded-3xl shadow-2xl border border-slate-100 flex flex-col h-[520px] overflow-hidden"
      >
        {/* Header */}
        <div className="bg-emerald-600 p-4 text-white flex items-center justify-between shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center p-0.5 shadow-xs shrink-0">
              <TopedMascot size={32} />
            </div>
            <div>
              <h3 className="text-sm font-bold leading-tight">Customer Support Tokopedia</h3>
              <span className="text-[10px] text-emerald-100 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-pulse" />
                Online Siap Membantu 24/7
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-emerald-700/60 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5 text-white" />
          </button>
        </div>

        {/* Message area */}
        <div className="flex-1 p-3.5 overflow-y-auto space-y-3 bg-slate-50">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[82%] p-3 rounded-2xl text-xs leading-relaxed ${
                  m.sender === 'user'
                    ? 'bg-emerald-600 text-white rounded-br-xs shadow-xs'
                    : 'bg-white text-slate-800 rounded-bl-xs border border-slate-200 shadow-xs'
                }`}
              >
                {m.text}
              </div>
              <div className="flex items-center gap-1 text-[9px] text-slate-400 mt-1 px-1">
                <span>{m.time}</span>
                {m.sender === 'user' && <CheckCheck className="w-3 h-3 text-emerald-600" />}
              </div>
            </div>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSend} className="p-3 bg-white border-t border-slate-100 flex gap-2">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder="Tulis pesan Anda di sini..."
            className="flex-1 py-2.5 px-3.5 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-emerald-600 font-medium"
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white flex items-center justify-center cursor-pointer shadow-md shadow-emerald-600/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
};
