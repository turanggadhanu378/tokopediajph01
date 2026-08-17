import React, { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Award, PlusCircle, Filter } from 'lucide-react';
import { TransactionRecord } from '../types';

interface TransactionScreenProps {
  transactions: TransactionRecord[];
}

export const TransactionScreen: React.FC<TransactionScreenProps> = ({ transactions }) => {
  const [filter, setFilter] = useState<'all' | 'deposit' | 'withdrawal' | 'commission'>('all');

  const filtered = transactions.filter((t) => {
    if (filter === 'all') return true;
    return t.type === filter;
  });

  const formatRupiah = (num: number) => 'Rp ' + num.toLocaleString('id-ID');

  return (
    <div id="transaction-screen" className="w-full pb-24 bg-slate-50 min-h-screen text-slate-800 space-y-3.5 p-4">
      <div className="flex items-center justify-between pt-2">
        <div>
          <h1 className="text-xl font-extrabold text-slate-800">Riwayat Transaksi</h1>
          <p className="text-xs text-slate-500">Catatan mutasi komisi, deposit & penarikan</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: 'Semua' },
          { id: 'commission', label: 'Komisi Tugas' },
          { id: 'withdrawal', label: 'Penarikan' },
          { id: 'deposit', label: 'Isi Ulang' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id as any)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              filter === tab.id
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="space-y-2.5">
        {filtered.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-slate-100 shadow-xs">
            <Filter className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-600">Belum ada riwayat pada kategori ini</p>
          </div>
        ) : (
          filtered.map((tx) => {
            const isPositive = tx.type === 'commission' || tx.type === 'deposit' || tx.type === 'bonus';
            return (
              <div
                key={tx.id}
                className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-xs flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      tx.type === 'commission'
                        ? 'bg-emerald-50 text-emerald-600'
                        : tx.type === 'withdrawal'
                        ? 'bg-rose-50 text-rose-600'
                        : tx.type === 'deposit'
                        ? 'bg-blue-50 text-blue-600'
                        : 'bg-amber-50 text-amber-600'
                    }`}
                  >
                    {tx.type === 'commission' && <Award className="w-5 h-5" />}
                    {tx.type === 'withdrawal' && <ArrowUpRight className="w-5 h-5" />}
                    {tx.type === 'deposit' && <PlusCircle className="w-5 h-5" />}
                    {tx.type === 'bonus' && <ArrowDownLeft className="w-5 h-5" />}
                  </div>

                  <div>
                    <div className="text-xs font-bold text-slate-800">{tx.title}</div>
                    <div className="text-[10px] text-slate-400 mt-0.5">{tx.date}</div>
                  </div>
                </div>

                <div className="text-right">
                  <div
                    className={`text-xs font-black ${
                      isPositive ? 'text-emerald-600' : 'text-slate-800'
                    }`}
                  >
                    {isPositive ? '+' : '-'}
                    {formatRupiah(tx.amount)}
                  </div>
                  <span
                    className={`text-[9px] font-bold px-2 py-0.5 rounded-full inline-block mt-0.5 ${
                      tx.status === 'sukses'
                        ? 'bg-emerald-50 text-emerald-700'
                        : tx.status === 'proses'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {tx.status.toUpperCase()}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
