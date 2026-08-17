export type AppScreen = 'login' | 'register' | 'register-success' | 'main';

export type MainTab = 'beranda' | 'tugas' | 'transaksi' | 'akun';

export interface UserAccount {
  username: string;
  level: string;
  creditScore: number;
  isActive: boolean;
  isOnline: boolean;
  saldo: number;
  totalKomisi: number;
  saldoBeku: number;
  pendanaan: number;
  tugasSelesai: number;
  maxTugas: number;
  referralCode: string;
  hasWithdrawalPin: boolean;
  withdrawalPin?: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  phoneNumber: string;
  memberSince: string;
}

export interface TaskOrder {
  id: string;
  title: string;
  productImage: string;
  merchant: string;
  orderValue: number;
  commission: number;
  status: 'pending' | 'completed' | 'processing';
  timestamp: string;
}

export interface TransactionRecord {
  id: string;
  username?: string;
  type: 'deposit' | 'withdrawal' | 'commission' | 'bonus';
  title: string;
  amount: number;
  status: 'sukses' | 'proses' | 'gagal';
  date: string;
  note?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: 'task' | 'finance' | 'system' | 'bonus';
  date: string;
  isRead: boolean;
}

