import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// 1. DATA MODELS & TYPES
// ==========================================

export interface UserAccount {
  username: string;
  password?: string; // Stored securely on server
  level: string; // 'STANDARD' | 'VIP 1' | 'VIP 2' | 'VIP 3' | 'VIP 4' | 'VIP 5'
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
  lastIpAddress?: string;
  lastLoginAt?: string;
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

export interface TaskProduct {
  id: string;
  title: string;
  merchant: string;
  orderValue: number;
  commissionRate: number; // e.g. 0.025 = 2.5%
  image: string;
  category: string;
  rating: number;
  soldCount: number;
  minLevel?: string;
}

export interface TaskRecord {
  id: string;
  taskId: number;
  username: string;
  product: TaskProduct;
  orderValue: number;
  commission: number;
  completedAt: string;
  status: 'selesai' | 'proses';
  ipAddress?: string;
}

export interface VIPTier {
  levelId: string;
  name: string;
  minDeposit: number;
  commissionPercentage: number;
  dailyTasksLimit: number;
  orderValueRange: string;
  badgeColor: string;
  description: string;
}

export interface PlatformDepositBank {
  bankName: string;
  bankCode: string;
  accountNumber: string;
  accountHolder: string;
  minDeposit: number;
  regulationNote: string;
  isActive: boolean;
  updatedAt: string;
}

export interface SupportContact {
  whatsappNumber: string;
  whatsappUrl: string;
  telegramHandle: string;
  telegramUrl: string;
  liveChatHours: string;
  supportEmail: string;
  officialAnnouncement: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  ipAddress: string;
  action: string;
  username: string;
  details: string;
  status: 'SUCCESS' | 'WARN' | 'FAILED';
  userAgent?: string;
}

export interface IPActivityRecord {
  id: string;
  timestamp: string;
  action: string;
  username: string;
  path: string;
  method: string;
  status: 'SUCCESS' | 'WARN' | 'FAILED';
  details?: string;
}

export interface IPTrackerRecord {
  ip: string;
  firstSeen: string;
  lastSeen: string;
  hitCount: number;
  lastUserAgent: string;
  associatedUsers: string[]; // List of unique usernames seen from this IP
  recentActivities: IPActivityRecord[];
  isBlocked: boolean;
  blockReason?: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH';
  deviceType: string;
  location?: string;
}

export interface InvitationCodeConfig {
  code: string;
  bonusAmount: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdBy: string;
  createdAt: string;
}

// ==========================================
// 2. IN-MEMORY HIGH-CAPACITY DATABASE & DEDUPLICATION STORES
// ==========================================

// Database pengguna: Map dengan normalisasi username (UPPERCASE) untuk mencegah data duplikat
const registeredUsers: Map<string, UserAccount> = new Map();
let currentUser: UserAccount | null = null;

// Database Transaksi: Map terindeks unik untuk mencegah entri duplikat
const transactionsDatabase: Map<string, TransactionRecord> = new Map();
let transactionsHistory: TransactionRecord[] = [];

// Database Riwayat Tugas: Map terindeks unik
const completedTasksDatabase: Map<string, TaskRecord> = new Map();
const completedTasksHistory: TaskRecord[] = [];

// Database Pemberitahuan / Notifikasi Akun & Tugas
export interface AppNotificationRecord {
  id: string;
  username: string;
  title: string;
  message: string;
  type: 'task' | 'finance' | 'system' | 'bonus';
  date: string;
  isRead: boolean;
  createdAt: string;
}

const notificationsDatabase: Map<string, AppNotificationRecord> = new Map();

function addNotification(
  username: string,
  title: string,
  message: string,
  type: 'task' | 'finance' | 'system' | 'bonus' = 'system'
): AppNotificationRecord {
  const notif: AppNotificationRecord = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    username,
    title,
    message,
    type,
    date: new Date().toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }),
    isRead: false,
    createdAt: new Date().toISOString(),
  };
  notificationsDatabase.set(notif.id, notif);
  return notif;
}

// Audit Log & IP Tracker Storage
const serverAuditLogs: AuditLog[] = [];
const ipTrackerDatabase: Map<string, IPTrackerRecord> = new Map();

// Master Kode Undangan Resmi Platform
const invitationCodesMaster: Map<string, InvitationCodeConfig> = new Map([
  [
    'ETOPED',
    {
      code: 'ETOPED',
      bonusAmount: 30000,
      maxUses: 100000,
      usedCount: 12,
      isActive: true,
      createdBy: 'SYSTEM_ADMIN',
      createdAt: '2026-01-01',
    },
  ],
  [
    'VIP888',
    {
      code: 'VIP888',
      bonusAmount: 50000,
      maxUses: 50000,
      usedCount: 8,
      isActive: true,
      createdBy: 'SYSTEM_ADMIN',
      createdAt: '2026-01-01',
    },
  ],
  [
    'TOKOPARTNER',
    {
      code: 'TOKOPARTNER',
      bonusAmount: 30000,
      maxUses: 100000,
      usedCount: 25,
      isActive: true,
      createdBy: 'SYSTEM_ADMIN',
      createdAt: '2026-01-01',
    },
  ],
  [
    'TOPED666',
    {
      code: 'TOPED666',
      bonusAmount: 30000,
      maxUses: 50000,
      usedCount: 5,
      isActive: true,
      createdBy: 'SYSTEM_ADMIN',
      createdAt: '2026-01-01',
    },
  ],
]);

// Rekening Tujuan Transfer Deposit Platform (HANA BANK)
export const SUPPORTED_BANKS: string[] = [
  'Bank Mandiri',
  'Bank Negara Indonesia (BNI)',
  'Bank Rakyat Indonesia (BRI)',
  'Bank Central Asia (BCA)',
  'Bank Tabungan Negara (BTN)',
  'Bank CIMB Niaga',
  'Bank Permata',
  'Bank Danamon',
  'Bank Maybank Indonesia',
  'Bank UOB Indonesia',
  'Bank OCBC Indonesia',
  'Bank Mega',
  'Bank Syariah Indonesia (BSI)',
  'Bank Muamalat Indonesia',
  'Bank Sinarmas',
  'Bank Jago',
  'Bank Neo Commerce',
  'Bank Seabank Indonesia',
  'Bank Permata Syariah',
  'Bank BCA Syariah',
  'Bank Mega Syariah',
  'Bank KB Bukopin',
  'Bank KB Bukopin Syariah',
  'Bank JTrust Indonesia',
  'Bank Nationalnobu',
  'Bank Ina Perdana',
  'Bank Raya Indonesia',
  'Bank Digital BCA',
  'Bank Amar Indonesia',
  'Bank Sahabat Sampoerna',
  'Bank Victoria International',
  'Bank Mestika Dharma',
  'Bank Maspion Indonesia',
  'Bank Ganesha',
  'Bank QNB Indonesia',
  'Bank Capital Indonesia',
  'Bank Artha Graha Internasional',
  'Bank Jasa Jakarta',
  'Bank DKI',
  'Bank BJB',
  'Bank Jateng',
  'Bank Jatim',
  'Bank Sumsel Babel',
  'Bank Nagari',
  'Bank Lampung',
  'Bank Bali',
];

export const SUPPORTED_EWALLETS: string[] = [
  'GoPay',
  'DANA',
  'OVO',
  'ShopeePay',
  'LinkAja',
  'i.Saku',
  'Sakuku',
  'DOKU',
];

let platformDepositBank: PlatformDepositBank = {
  bankName: 'HANA BANK',
  bankCode: 'KEB HANA',
  accountNumber: '19187471020',
  accountHolder: 'a.n m ananda',
  minDeposit: 30000,
  regulationNote:
    'Sebelum melakukan pengisian ulang saldo, mohon pastikan transfer ditujukan ke rekening resmi di atas yang sedang aktif.',
  isActive: true,
  updatedAt: new Date().toISOString(),
};

// Layanan Pelanggan & Kontak Bantuan WA/Telegram
let supportContactConfig: SupportContact = {
  whatsappNumber: '+6281288990011',
  whatsappUrl: 'https://wa.me/6281288990011',
  telegramHandle: '@TokopediaPartnerCS',
  telegramUrl: 'https://t.me/TokopediaPartnerCS',
  liveChatHours: '08:00 - 22:00 WIB (Senin - Minggu)',
  supportEmail: 'support@tokopartner-official.id',
  officialAnnouncement: 'Layanan Bantuan Resmi Siap Membantu 24 Jam via WhatsApp dan Telegram Resmi.',
};

// Teks Berjalan & Pengumuman Platform
let announcementsConfig = {
  runningText:
    'Selamat datang di Platform Resmi Tokopedia Partner! Dapatkan komisi pesanan harian hingga 5.5% dari merchant terverifikasi. Pastikan selalu menggunakan rekening resmi KBI untuk pengisian saldo aman.',
  latestNotice:
    'Pemberitahuan Sistem: Proses penarikan saldo diproses instan 1-5 menit langsung ke rekening bank atau e-wallet terdaftar Anda.',
  updatedAt: new Date().toISOString(),
};

// Status Leveling Komisi dan Persentase
const vipTiersCatalog: VIPTier[] = [
  {
    levelId: 'LVL-1',
    name: 'STANDARD',
    minDeposit: 0,
    commissionPercentage: 2.5,
    dailyTasksLimit: 30,
    orderValueRange: 'Rp 100.000 - Rp 5.000.000',
    badgeColor: '#42b549',
    description: 'Level awal untuk seluruh mitra baru dengan komisi 2.5% per pesanan.',
  },
  {
    levelId: 'LVL-2',
    name: 'VIP 1',
    minDeposit: 500000,
    commissionPercentage: 3.0,
    dailyTasksLimit: 35,
    orderValueRange: 'Rp 500.000 - Rp 10.000.000',
    badgeColor: '#00aa5b',
    description: 'Akses pesanan tingkat menengah dengan komisi 3.0% per transaksi.',
  },
  {
    levelId: 'LVL-3',
    name: 'VIP 2',
    minDeposit: 2000000,
    commissionPercentage: 3.8,
    dailyTasksLimit: 40,
    orderValueRange: 'Rp 2.000.000 - Rp 25.000.000',
    badgeColor: '#2563eb',
    description: 'Komisi tinggi 3.8% dengan batas 40 tugas pesanan per hari.',
  },
  {
    levelId: 'LVL-4',
    name: 'VIP 3',
    minDeposit: 5000000,
    commissionPercentage: 4.5,
    dailyTasksLimit: 50,
    orderValueRange: 'Rp 5.000.000 - Rp 50.000.000',
    badgeColor: '#7c3aed',
    description: 'Keanggotaan eksklusif dengan komisi 4.5% dan pesanan premium.',
  },
  {
    levelId: 'LVL-5',
    name: 'VIP SPECIAL',
    minDeposit: 10000000,
    commissionPercentage: 5.5,
    dailyTasksLimit: 60,
    orderValueRange: 'Rp 10.000.000 - Rp 100.000.000',
    badgeColor: '#f59e0b',
    description: 'Tingkat tertinggi mitra Tokopedia dengan komisi maksimal 5.5%.',
  },
];

// Katalog Tugas Kerja Harga Barang
const BACKEND_TASK_CATALOG: TaskProduct[] = [
  {
    id: 'prod-001',
    title: 'Samsung Galaxy A54 5G 8/256GB - Awesome Lime Official Garansi SEIN',
    merchant: 'Samsung Official Store Jakarta',
    orderValue: 4800000,
    commissionRate: 0.025,
    image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&auto=format&fit=crop&q=80',
    category: 'Handphone & Gadget',
    rating: 4.9,
    soldCount: 1420,
    minLevel: 'STANDARD',
  },
  {
    id: 'prod-002',
    title: 'Sony WH-1000XM5 Wireless Noise Canceling Headphones Silver',
    merchant: 'Sony Indonesia Authorized Store',
    orderValue: 5499000,
    commissionRate: 0.022,
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&auto=format&fit=crop&q=80',
    category: 'Audio & Headset',
    rating: 4.95,
    soldCount: 830,
    minLevel: 'STANDARD',
  },
  {
    id: 'prod-003',
    title: 'Nike Air Jordan 1 Retro High OG Chicago Lost and Found Original',
    merchant: 'Nike Flagship Store Official',
    orderValue: 3299000,
    commissionRate: 0.028,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&auto=format&fit=crop&q=80',
    category: 'Fashion & Sneakers',
    rating: 4.88,
    soldCount: 2540,
    minLevel: 'STANDARD',
  },
  {
    id: 'prod-004',
    title: 'Apple iPad Air 5th Gen 64GB M1 Chip Wi-Fi Space Grey iBox',
    merchant: 'iBox Official Tokopedia',
    orderValue: 8999000,
    commissionRate: 0.018,
    image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&auto=format&fit=crop&q=80',
    category: 'Tablet & Komputer',
    rating: 4.96,
    soldCount: 910,
    minLevel: 'STANDARD',
  },
  {
    id: 'prod-005',
    title: 'Dyson V12 Detect Slim Total Clean Cordless Vacuum Cleaner',
    merchant: 'Dyson Indonesia Official',
    orderValue: 12499000,
    commissionRate: 0.015,
    image: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?w=400&auto=format&fit=crop&q=80',
    category: 'Elektronik Rumah Tangga',
    rating: 4.92,
    soldCount: 420,
    minLevel: 'VIP 1',
  },
  {
    id: 'prod-006',
    title: 'Asus ROG Zephyrus G14 Gaming Laptop Ryzen 9 RTX 4060',
    merchant: 'Asus Official Store ID',
    orderValue: 24999000,
    commissionRate: 0.012,
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400&auto=format&fit=crop&q=80',
    category: 'Komputer & Laptop',
    rating: 4.9,
    soldCount: 310,
    minLevel: 'VIP 2',
  },
];

// Katalog Produk Flash Sale Beranda (Dapat diatur dinamis dari backend)
export interface BackendHomeFlashSaleItem {
  id: string;
  name: string;
  shortName: string;
  image: string;
  price: number;
  originalPrice: number;
  discount: number;
  storeType: 'OS' | 'PM';
  location: string;
  rating: number;
  soldCount: string;
  percentSold: number;
}

// Katalog Produk Rekomendasi Beranda (Dapat diatur dinamis dari backend)
export interface BackendHomeRecommendationItem {
  id: string;
  name: string;
  image: string;
  price: number;
  originalPrice: number;
  discount: number;
  storeType: 'OS' | 'PM';
  location: string;
  rating: number;
  soldCount: string;
  commission: number;
}

const BACKEND_FLASH_SALE_CATALOG: BackendHomeFlashSaleItem[] = [
  {
    id: 'fs-1',
    name: 'Apple iPhone 16 Pro Max 256GB Garansi Resmi iBox',
    shortName: 'Apple iPhone 1...',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80',
    price: 23999000,
    originalPrice: 25499000,
    discount: 6,
    storeType: 'OS',
    location: 'Jakarta...',
    rating: 4.9,
    soldCount: '2.8rb...',
    percentSold: 86,
  },
  {
    id: 'fs-2',
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphone',
    shortName: 'Sony WH-1000XM...',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400&q=80',
    price: 4999000,
    originalPrice: 5999000,
    discount: 17,
    storeType: 'OS',
    location: 'Jakarta...',
    rating: 4.9,
    soldCount: '1.2rb...',
    percentSold: 93,
  },
  {
    id: 'fs-3',
    name: 'Sepatu Sneakers Nike Air Jordan 1 Low Triple White',
    shortName: 'Sepatu Sneaker...',
    image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=400&q=80',
    price: 1899000,
    originalPrice: 2299000,
    discount: 17,
    storeType: 'PM',
    location: 'Tangeran...',
    rating: 4.9,
    soldCount: '4.5rb...',
    percentSold: 78,
  },
  {
    id: 'fs-4',
    name: 'SKINTIFIC 5X Ceramide Barrier Repair Moisture Gel 50g',
    shortName: 'SKINTIFIC 5X...',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400&q=80',
    price: 139000,
    originalPrice: 169000,
    discount: 18,
    storeType: 'OS',
    location: 'Jakarta...',
    rating: 4.9,
    soldCount: '82rb...',
    percentSold: 96,
  },
];

const BACKEND_RECOMMENDATIONS_CATALOG: BackendHomeRecommendationItem[] = [
  {
    id: 'rec-1',
    name: 'Apple iPhone 16 Pro Max 256GB Garansi Resmi iBox Indonesia',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=500&q=80',
    price: 23999000,
    originalPrice: 25499000,
    discount: 6,
    storeType: 'OS',
    location: 'Jakarta Pusat',
    rating: 4.9,
    soldCount: '2.8rb terjual',
    commission: 720000,
  },
  {
    id: 'rec-2',
    name: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphone...',
    image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80',
    price: 4999000,
    originalPrice: 5999000,
    discount: 17,
    storeType: 'OS',
    location: 'Jakarta Barat',
    rating: 4.9,
    soldCount: '1.2rb terjual',
    commission: 150000,
  },
  {
    id: 'rec-3',
    name: 'ASUS ROG Zephyrus G14 OLED Gaming Laptop RTX 4070 Inte...',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=500&q=80',
    price: 33499000,
    originalPrice: 36999000,
    discount: 9,
    storeType: 'OS',
    location: 'Surabaya',
    rating: 4.8,
    soldCount: '482 terjual',
    commission: 1005000,
  },
  {
    id: 'rec-4',
    name: 'Sepatu Sneakers Nike Air Jordan 1 Low Triple White...',
    image: 'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=500&q=80',
    price: 1899000,
    originalPrice: 2299000,
    discount: 17,
    storeType: 'PM',
    location: 'Tangerang',
    rating: 4.9,
    soldCount: '4.5rb terjual',
    commission: 57000,
  },
  {
    id: 'rec-5',
    name: 'SKINTIFIC 5X Ceramide Barrier Repair Moisture Gel 50g BPOM',
    image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80',
    price: 139000,
    originalPrice: 169000,
    discount: 18,
    storeType: 'OS',
    location: 'Jakarta Utara',
    rating: 4.9,
    soldCount: '82rb terjual',
    commission: 25000,
  },
  {
    id: 'rec-6',
    name: 'Kopi Kenangan Mantan Ready to Drink 220ml Dus Isi 24 Botol',
    image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500&q=80',
    price: 198000,
    originalPrice: 240000,
    discount: 17,
    storeType: 'OS',
    location: 'Bandung',
    rating: 4.8,
    soldCount: '10rb terjual',
    commission: 30000,
  },
  {
    id: 'rec-7',
    name: 'Samsung Smart TV 55 Inch 4K UHD Crystal Processor',
    image: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=500&q=80',
    price: 6299000,
    originalPrice: 7410000,
    discount: 15,
    storeType: 'OS',
    location: 'Jakarta Barat',
    rating: 4.9,
    soldCount: '3.1rb terjual',
    commission: 189000,
  },
  {
    id: 'rec-8',
    name: 'Keychron K2 Pro QMK/VIA Wireless Mechanical Keyboard',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=500&q=80',
    price: 1499000,
    originalPrice: 1820000,
    discount: 18,
    storeType: 'PM',
    location: 'Jakarta Selatan',
    rating: 4.9,
    soldCount: '1.9rb terjual',
    commission: 45000,
  },
];

// Panduan Tugas & Regulasi Resmi Terstruktur (Dapat diatur dinamis dari backend)
const regulationAndGuides = {
  taskSteps: [
    {
      step: 1,
      title: 'Pilih & Mulai Tugas Pesanan',
      description: 'Masuk ke tab Tugas dan tekan tombol Mulai Tugas untuk memicu sistem pencocokan pesanan merchant Tokopedia Official.',
    },
    {
      step: 2,
      title: 'Verifikasi & Konfirmasi Order',
      description: 'Periksa rincian barang, harga order, dan estimasi persentase komisi sesuai tingkatan level akun Anda.',
    },
    {
      step: 3,
      title: 'Penyelesaian & Kalkulasi Komisi Otomatis',
      description: 'Sistem backend akan memvalidasi data order dan menambahkan saldo komisi langsung ke akun tanpa biaya potongan.',
    },
    {
      step: 4,
      title: 'Pembaruan Kuota Harian',
      description: 'Setiap akun memiliki jatah tugas harian yang direset otomatis setiap pukul 00:00 WIB sesuai level VIP aktif.',
    },
  ],
  regulations: [
    {
      category: 'Kepatuhan & Transparansi KBI',
      rule: 'Seluruh aktivitas penyaluran volume pesanan terafiliasi resmi dan tunduk pada pengawasan Kliring Berjangka Indonesia (KBI).',
    },
    {
      category: 'Keamanan Satu Akun Mitra',
      rule: 'Setiap anggota hanya diperkenankan menggunakan 1 akun terverifikasi dengan data rekening bank dan nomor telepon yang sah.',
    },
    {
      category: 'Prosedur Penarikan Saldo',
      rule: 'Penarikan saldo diproses secara otomatis dalam kurun waktu 1 - 5 menit langsung ke nomor rekening atau e-wallet terdaftar.',
    },
    {
      category: 'Integritas Sistem & Anti-Manipulasi',
      rule: 'Dilarang keras menggunakan perangkat lunak otomatis/bot. Pelanggaran terdeteksi oleh sistem audit akan menyebabkan akun dibekukan sementara.',
    },
  ],
  guaranteePoints: [
    'Garansi Keamanan Dana 100% pada akun terdaftar resmi',
    'Penarikan dana bebas biaya admin dan diproses 24/7',
    'Dukungan Layanan Pelanggan responsif via WhatsApp dan Telegram',
    'Perhitungan komisi transparan sesuai tingkat level VIP aktif',
  ],
  lastUpdated: new Date().toISOString(),
};

// Snapshot Cadangan Data
const backupSnapshots: Array<{
  id: string;
  timestamp: string;
  reason: string;
  userData: UserAccount | null;
  transactions: TransactionRecord[];
}> = [];

// ==========================================
// 3. UTILITY & DEDUPLICATION HELPER FUNCTIONS
// ==========================================

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket.remoteAddress || req.ip || '127.0.0.1';
}

function detectDeviceType(userAgent: string): string {
  const ua = userAgent.toLowerCase();
  if (ua.includes('iphone') || ua.includes('ipad') || ua.includes('ipod')) return 'Apple iOS Device';
  if (ua.includes('android')) return 'Android Mobile';
  if (ua.includes('windows')) return 'Windows PC';
  if (ua.includes('macintosh') || ua.includes('mac os')) return 'Macintosh';
  if (ua.includes('linux')) return 'Linux System';
  return 'Mobile / Web Browser';
}

function trackIpActivity(
  req: Request,
  action: string,
  username: string,
  details?: string,
  status: 'SUCCESS' | 'WARN' | 'FAILED' = 'SUCCESS'
) {
  const ip = getClientIp(req);
  const userAgent = req.headers['user-agent'] || 'Unknown Client';
  const now = new Date().toISOString();
  const deviceType = detectDeviceType(userAgent);

  let ipRecord = ipTrackerDatabase.get(ip);
  if (!ipRecord) {
    ipRecord = {
      ip,
      firstSeen: now,
      lastSeen: now,
      hitCount: 1,
      lastUserAgent: userAgent,
      associatedUsers: username && username !== 'ANONYMOUS' && username !== 'GUEST' ? [username] : [],
      recentActivities: [],
      isBlocked: false,
      riskLevel: 'LOW',
      deviceType,
    };
    ipTrackerDatabase.set(ip, ipRecord);
  } else {
    ipRecord.lastSeen = now;
    ipRecord.hitCount += 1;
    ipRecord.lastUserAgent = userAgent;
    ipRecord.deviceType = deviceType;
    if (
      username &&
      username !== 'ANONYMOUS' &&
      username !== 'GUEST' &&
      !ipRecord.associatedUsers.includes(username)
    ) {
      ipRecord.associatedUsers.push(username);
    }
  }

  // Calculate dynamic risk level based on multi-account creation
  if (ipRecord.associatedUsers.length >= 4) {
    ipRecord.riskLevel = 'HIGH';
  } else if (ipRecord.associatedUsers.length >= 2) {
    ipRecord.riskLevel = 'MEDIUM';
  }

  // Add activity log to IP record
  const act: IPActivityRecord = {
    id: `act-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: now,
    action,
    username: username || 'ANONYMOUS',
    path: req.path,
    method: req.method,
    status,
    details,
  };
  ipRecord.recentActivities.unshift(act);
  if (ipRecord.recentActivities.length > 100) {
    ipRecord.recentActivities.pop();
  }
}

function addAuditLog(
  req: Request,
  action: string,
  username: string,
  details: string,
  status: 'SUCCESS' | 'WARN' | 'FAILED' = 'SUCCESS'
) {
  const ipAddress = getClientIp(req);
  const userAgent = req.headers['user-agent'] || 'Unknown Client';
  const logEntry: AuditLog = {
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    timestamp: new Date().toISOString(),
    ipAddress,
    action,
    username: username || 'ANONYMOUS',
    details,
    status,
    userAgent,
  };
  serverAuditLogs.unshift(logEntry);
  if (serverAuditLogs.length > 1000) {
    serverAuditLogs.pop();
  }

  // Also update IP Tracker
  trackIpActivity(req, action, username, details, status);
}

// Inserter Transaksi dengan Proteksi Anti-Duplikasi
function insertTransactionUnique(tx: TransactionRecord): boolean {
  if (transactionsDatabase.has(tx.id)) {
    return false; // Duplikat dicegah
  }
  transactionsDatabase.set(tx.id, tx);
  transactionsHistory = Array.from(transactionsDatabase.values()).sort(
    (a, b) => (b.id > a.id ? 1 : -1)
  );
  return true;
}

function saveBackup(reason: string) {
  backupSnapshots.unshift({
    id: `backup-${Date.now()}`,
    timestamp: new Date().toISOString(),
    reason,
    userData: currentUser ? { ...currentUser } : null,
    transactions: [...transactionsHistory],
  });
  if (backupSnapshots.length > 50) {
    backupSnapshots.pop();
  }
}

saveBackup('Inisialisasi Sistem Backend Tokopedia Partner');

// ==========================================
// 4. SERVER SETUP & ROUTING
// ==========================================

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Global request audit & IP tracker logger middleware
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Exclude internal static assets from spamming logs
    if (!req.path.startsWith('/@') && !req.path.startsWith('/node_modules') && !req.path.startsWith('/src')) {
      const clientIp = getClientIp(req);
      res.setHeader('X-Server-Engine', 'Tokopedia-Partner-Core-v2');
      res.setHeader('X-Client-IP', clientIp);

      // Check IP block status
      const ipRecord = ipTrackerDatabase.get(clientIp);
      if (ipRecord && ipRecord.isBlocked && req.path.startsWith('/api/')) {
        return res.status(403).json({
          success: false,
          message: 'Akses dari alamat IP ini diblokir sementara oleh sistem keamanan.',
          ip: clientIp,
          reason: ipRecord.blockReason || 'Penyalahgunaan terdeteksi',
        });
      }

      // Track IP for all API requests
      if (req.path.startsWith('/api/')) {
        trackIpActivity(req, `API_${req.method}_${req.path.replace(/\//g, '_')}`, currentUser?.username || 'GUEST');
      }
    }
    next();
  });

  // ==========================================
  // 5. API ENDPOINTS: AUTH & PENGGUNA (NO DUPLICATES)
  // ==========================================

  // Check IP Address & Client Info
  app.get('/api/auth/ip-check', (req, res) => {
    const ip = getClientIp(req);
    res.json({
      success: true,
      ipAddress: ip,
      serverTime: new Date().toISOString(),
      userAgent: req.headers['user-agent'] || 'Unknown',
      isSecure: req.secure || req.headers['x-forwarded-proto'] === 'https',
    });
  });

  // Health check & Server Status
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      version: '2.4.0',
      serverTime: new Date().toISOString(),
      clientIp: getClientIp(req),
      userLoggedIn: Boolean(currentUser),
      totalRegisteredUsers: registeredUsers.size,
      totalAuditLogs: serverAuditLogs.length,
      backupCount: backupSnapshots.length,
    });
  });

  // Get current active user data
  app.get('/api/user', (req, res) => {
    res.json({
      success: true,
      user: currentUser,
    });
  });

  // User Login (Validasi Kata Sandi & Cek IP)
  app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    const cleanUsername = String(username || '').trim().toUpperCase();
    const clientIp = getClientIp(req);

    if (!cleanUsername) {
      addAuditLog(req, 'AUTH_LOGIN_FAILED', 'GUEST', 'Percobaan login tanpa nama pengguna', 'FAILED');
      return res.status(400).json({
        success: false,
        message: 'Nama pengguna wajib diisi',
      });
    }

    // Check if user exists in database
    if (registeredUsers.has(cleanUsername)) {
      const existingUser = registeredUsers.get(cleanUsername)!;

      // Validate password if user has password set and password is supplied
      if (existingUser.password && password && existingUser.password !== String(password).trim()) {
        addAuditLog(
          req,
          'AUTH_LOGIN_WRONG_PASSWORD',
          cleanUsername,
          `Kata sandi salah dari IP: ${clientIp}`,
          'FAILED'
        );
        return res.status(401).json({
          success: false,
          message: 'Kata sandi yang Anda masukkan salah.',
        });
      }

      existingUser.isOnline = true;
      existingUser.lastIpAddress = clientIp;
      existingUser.lastLoginAt = new Date().toISOString();
      currentUser = existingUser;

      addAuditLog(req, 'AUTH_LOGIN_SUCCESS', cleanUsername, `Login berhasil dari IP: ${clientIp}`);
    } else {
      // First-time user creation if logging in without prior explicit register
      const newUser: UserAccount = {
        username: cleanUsername,
        password: password ? String(password).trim() : '',
        level: 'STANDARD',
        creditScore: 100,
        isActive: true,
        isOnline: true,
        saldo: 30000,
        totalKomisi: 0,
        saldoBeku: 0,
        pendanaan: 0,
        tugasSelesai: 0,
        maxTugas: 30,
        referralCode: 'ETOPED',
        hasWithdrawalPin: false,
        withdrawalPin: '',
        bankName: '',
        accountNumber: '',
        accountHolder: '',
        phoneNumber: '',
        memberSince: new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        lastIpAddress: clientIp,
        lastLoginAt: new Date().toISOString(),
      };

      registeredUsers.set(cleanUsername, newUser);
      currentUser = newUser;

      const welcomeBonus: TransactionRecord = {
        id: `tx-welcome-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        type: 'bonus',
        title: 'Bonus Pendaftaran Pengguna Baru',
        amount: 30000,
        status: 'sukses',
        date: new Date().toLocaleDateString('id-ID', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
      };
      insertTransactionUnique(welcomeBonus);
      addNotification(
        cleanUsername,
        'Selamat Datang di Tokopedia Partner',
        'Bonus pendaftaran pengguna baru sebesar Rp 30.000 telah masuk ke saldo Anda. Mulai kerjakan tugas untuk mendapatkan komisi harian!',
        'bonus'
      );

      addAuditLog(
        req,
        'AUTH_USER_AUTO_CREATED',
        cleanUsername,
        `Akun baru dibuat saat login pertama dari IP: ${clientIp}`
      );
    }

    saveBackup(`Login pengguna: ${currentUser.username}`);
    res.json({
      success: true,
      user: currentUser,
    });
  });

  // User Register (Pencegahan Duplikat Nama Pengguna & Validasi Kode Undangan)
  app.post('/api/auth/register', (req, res) => {
    const { invitationCode, username, password, withdrawalPin, phoneNumber } = req.body;
    const cleanUsername = String(username || '').trim().toUpperCase();
    const cleanInviteCode = String(invitationCode || '').trim().toUpperCase();
    const clientIp = getClientIp(req);

    if (!cleanUsername) {
      addAuditLog(req, 'AUTH_REGISTER_FAIL', 'GUEST', 'Pendaftaran gagal: Nama pengguna kosong', 'FAILED');
      return res.status(400).json({
        success: false,
        message: 'Nama pengguna wajib diisi',
      });
    }

    // 1. CEK DUPLIKAT NAMA PENGGUNA (Unique constraint check)
    if (registeredUsers.has(cleanUsername)) {
      addAuditLog(
        req,
        'AUTH_REGISTER_DUPLICATE_USERNAME',
        cleanUsername,
        `Percobaan daftar duplikat nama pengguna dari IP: ${clientIp}`,
        'WARN'
      );
      return res.status(409).json({
        success: false,
        message: 'Nama pengguna sudah terdaftar. Silakan gunakan nama lain atau masuk ke akun Anda.',
      });
    }

    // 2. CEK DUPLIKAT NOMOR TELEPON JIKA DISEDIAKAN
    if (phoneNumber) {
      const cleanPhone = String(phoneNumber).trim();
      for (const [_, existingUser] of registeredUsers.entries()) {
        if (existingUser.phoneNumber && existingUser.phoneNumber === cleanPhone) {
          addAuditLog(
            req,
            'AUTH_REGISTER_DUPLICATE_PHONE',
            cleanUsername,
            `Percobaan daftar dengan nomor HP yang sudah ada: ${cleanPhone}`,
            'WARN'
          );
          return res.status(409).json({
            success: false,
            message: 'Nomor HP sudah terdaftar pada akun lain.',
          });
        }
      }
    }

    // 3. VALIDASI KODE UNDANGAN
    let bonusGiven = 30000;
    if (cleanInviteCode) {
      if (invitationCodesMaster.has(cleanInviteCode)) {
        const codeConfig = invitationCodesMaster.get(cleanInviteCode)!;
        if (codeConfig.isActive) {
          codeConfig.usedCount += 1;
          bonusGiven = codeConfig.bonusAmount || 30000;
        }
      }
    }

    // 4. BUAT AKUN PENGGUNA BARU SECARA UNIK
    const newUser: UserAccount = {
      username: cleanUsername,
      password: password ? String(password).trim() : '',
      level: 'STANDARD',
      creditScore: 100,
      isActive: true,
      isOnline: true,
      saldo: bonusGiven,
      totalKomisi: 0,
      saldoBeku: 0,
      pendanaan: 0,
      tugasSelesai: 0,
      maxTugas: 30,
      referralCode: cleanInviteCode || 'ETOPED',
      hasWithdrawalPin: Boolean(withdrawalPin),
      withdrawalPin: withdrawalPin ? String(withdrawalPin).trim() : '',
      bankName: '',
      accountNumber: '',
      accountHolder: '',
      phoneNumber: phoneNumber ? String(phoneNumber).trim() : '',
      memberSince: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      lastIpAddress: clientIp,
      lastLoginAt: new Date().toISOString(),
    };

    registeredUsers.set(cleanUsername, newUser);
    currentUser = newUser;

    // Catatan bonus pendaftaran
    const welcomeBonus: TransactionRecord = {
      id: `tx-welcome-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'bonus',
      title: 'Bonus Pendaftaran Pengguna Baru',
      amount: bonusGiven,
      status: 'sukses',
      date: new Date().toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };

    insertTransactionUnique(welcomeBonus);
    addNotification(
      cleanUsername,
      'Selamat Datang Mitra Baru Tokopedia',
      `Bonus pendaftaran sebesar Rp ${bonusGiven.toLocaleString('id-ID')} telah berhasil masuk ke saldo Anda. Selamat menjalankan tugas pesanan harian!`,
      'bonus'
    );
    addAuditLog(
      req,
      'AUTH_REGISTER_SUCCESS',
      cleanUsername,
      `Pendaftaran akun baru sukses (Kode: ${cleanInviteCode}, Saldo: Rp ${bonusGiven}) dari IP: ${clientIp}`
    );
    saveBackup(`Pendaftaran akun baru: ${currentUser.username} (Kode: ${currentUser.referralCode})`);

    res.json({
      success: true,
      user: currentUser,
    });
  });

  // User Logout
  app.post('/api/auth/logout', (req, res) => {
    if (currentUser) {
      currentUser.isOnline = false;
      registeredUsers.set(currentUser.username, { ...currentUser });
      addAuditLog(req, 'AUTH_LOGOUT', currentUser.username, 'Pengguna keluar dari aplikasi');
      saveBackup(`Logout pengguna: ${currentUser.username}`);
      currentUser = null;
    }
    res.json({
      success: true,
    });
  });

  // ==========================================
  // 6. API ENDPOINTS: REKENING TUJUAN DEPOSIT PLATFORM
  // ==========================================

  // Ambil daftar seluruh bank dan e-wallet yang didukung
  app.get('/api/config/banks-and-ewallets', (req, res) => {
    res.json({
      success: true,
      banks: SUPPORTED_BANKS,
      ewallets: SUPPORTED_EWALLETS,
      allChannels: [...SUPPORTED_BANKS, ...SUPPORTED_EWALLETS],
      totalBanks: SUPPORTED_BANKS.length,
      totalEwallets: SUPPORTED_EWALLETS.length,
    });
  });

  // Ambil data rekening tujuan transfer deposit platform
  app.get('/api/config/deposit-bank', (req, res) => {
    res.json({
      success: true,
      depositBank: platformDepositBank,
    });
  });

  const updateDepositBankHandler = (req: any, res: any) => {
    const { bankName, bankCode, accountNumber, accountHolder, minDeposit, regulationNote, isActive } = req.body;
    if (bankName !== undefined) platformDepositBank.bankName = String(bankName).trim();
    if (bankCode !== undefined) platformDepositBank.bankCode = String(bankCode).trim();
    if (accountNumber !== undefined) platformDepositBank.accountNumber = String(accountNumber).trim();
    if (accountHolder !== undefined) platformDepositBank.accountHolder = String(accountHolder).trim();
    if (minDeposit !== undefined) platformDepositBank.minDeposit = Number(minDeposit);
    if (regulationNote !== undefined) platformDepositBank.regulationNote = String(regulationNote).trim();
    if (isActive !== undefined) platformDepositBank.isActive = Boolean(isActive);
    platformDepositBank.updatedAt = new Date().toISOString();

    addAuditLog(
      req,
      'CONFIG_DEPOSIT_BANK_UPDATED',
      currentUser?.username || 'ADMIN',
      `Rekening deposit diubah: ${platformDepositBank.bankName} - ${platformDepositBank.accountNumber} a/n ${platformDepositBank.accountHolder}`
    );

    res.json({
      success: true,
      message: 'Rekening tujuan deposit platform berhasil diperbarui.',
      depositBank: platformDepositBank,
    });
  };

  // Update rekening tujuan deposit platform (bisa diakses melalui admin maupun config API)
  app.post('/api/admin/config/deposit-bank', updateDepositBankHandler);
  app.post('/api/config/deposit-bank', updateDepositBankHandler);

  // ==========================================
  // 7. API ENDPOINTS: NOMOR LAYANAN PELANGGAN & KONTAK WA/TELEGRAM
  // ==========================================

  app.get('/api/config/support', (req, res) => {
    res.json({
      success: true,
      support: supportContactConfig,
    });
  });

  app.post('/api/admin/config/support', (req, res) => {
    const { whatsappNumber, whatsappUrl, telegramHandle, telegramUrl, liveChatHours, supportEmail } = req.body;
    if (whatsappNumber) supportContactConfig.whatsappNumber = whatsappNumber;
    if (whatsappUrl) supportContactConfig.whatsappUrl = whatsappUrl;
    if (telegramHandle) supportContactConfig.telegramHandle = telegramHandle;
    if (telegramUrl) supportContactConfig.telegramUrl = telegramUrl;
    if (liveChatHours) supportContactConfig.liveChatHours = liveChatHours;
    if (supportEmail) supportContactConfig.supportEmail = supportEmail;

    addAuditLog(
      req,
      'CONFIG_SUPPORT_UPDATED',
      currentUser?.username || 'ADMIN',
      `Kontak bantuan CS diperbarui: WA ${supportContactConfig.whatsappNumber}, TG ${supportContactConfig.telegramHandle}`
    );

    res.json({
      success: true,
      message: 'Kontak layanan pelanggan & bantuan berhasil diperbarui.',
      support: supportContactConfig,
    });
  });

  // ==========================================
  // 8. API ENDPOINTS: LEVELING KOMISI, HARGA BARANG & TUGAS
  // ==========================================

  // Get leveling status & commission tiers
  app.get('/api/config/levels', (req, res) => {
    res.json({
      success: true,
      tiers: vipTiersCatalog,
    });
  });

  // Get task catalog
  app.get('/api/tasks/catalog', (req, res) => {
    res.json({
      success: true,
      catalog: BACKEND_TASK_CATALOG,
    });
  });

  // Ambil / cocokkan produk dari backend untuk tugas yang sedang dimuat (Loading -> Matched)
  app.get('/api/tasks/match', (req, res) => {
    if (!currentUser) {
      // Return a standard product if guest
      const randomProd = BACKEND_TASK_CATALOG[Math.floor(Math.random() * BACKEND_TASK_CATALOG.length)];
      return res.json({
        success: true,
        product: randomProd,
        estimatedCommission: Math.round(randomProd.orderValue * randomProd.commissionRate),
      });
    }

    // Filter available products according to user level
    const userLevel = currentUser.level || 'STANDARD';
    const eligibleProducts = BACKEND_TASK_CATALOG.filter((p) => {
      if (userLevel === 'STANDARD') return !p.minLevel || p.minLevel === 'STANDARD';
      if (userLevel === 'VIP 1') return !p.minLevel || ['STANDARD', 'VIP 1'].includes(p.minLevel);
      if (userLevel === 'VIP 2') return !p.minLevel || ['STANDARD', 'VIP 1', 'VIP 2'].includes(p.minLevel);
      return true; // VIP 3, VIP SPECIAL have access to all
    });

    const pool = eligibleProducts.length > 0 ? eligibleProducts : BACKEND_TASK_CATALOG;
    const selectedProduct = pool[Math.floor(Math.random() * pool.length)];

    // Calculate commission based on current user level tier or product rate
    let commissionPercentage = selectedProduct.commissionRate;
    const matchedTier = vipTiersCatalog.find((t) => t.name === currentUser?.level);
    if (matchedTier) {
      commissionPercentage = matchedTier.commissionPercentage / 100;
    }

    const calculatedCommission = Math.round(selectedProduct.orderValue * commissionPercentage);

    addNotification(
      currentUser.username,
      'Tugas Pesanan Diberikan',
      `Pesanan merchant "${selectedProduct.title.slice(0, 26)}..." berhasil dicocokkan dari backend. Estimasi komisi: Rp ${calculatedCommission.toLocaleString('id-ID')}.`,
      'task'
    );

    addAuditLog(
      req,
      'TASK_MATCHED_FROM_BACKEND',
      currentUser.username,
      `Sistem backend memberikan produk: ${selectedProduct.title.slice(0, 30)}... (Nilai: Rp ${selectedProduct.orderValue.toLocaleString('id-ID')})`
    );

    res.json({
      success: true,
      product: {
        ...selectedProduct,
        commissionRate: commissionPercentage,
      },
      estimatedCommission: calculatedCommission,
      userLevel: currentUser.level,
      dailyQuota: {
        completed: currentUser.tugasSelesai,
        max: currentUser.maxTugas,
      },
    });
  });

  // Admin: Update atau Tambah Produk Tugas Baru ke Katalog Backend
  app.post('/api/admin/tasks/product', (req, res) => {
    const { title, merchant, orderValue, commissionRate, image, category, rating, minLevel } = req.body;
    if (!title || !orderValue) {
      return res.status(400).json({ success: false, message: 'Judul produk dan harga wajib diisi' });
    }

    const newProduct: TaskProduct = {
      id: `prod-${Date.now()}`,
      title: String(title).trim(),
      merchant: merchant ? String(merchant).trim() : 'Tokopedia Official Store',
      orderValue: Number(orderValue),
      commissionRate: commissionRate ? Number(commissionRate) : 0.025,
      image: image ? String(image).trim() : 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&auto=format&fit=crop&q=80',
      category: category ? String(category).trim() : 'Official Product',
      rating: rating ? Number(rating) : 4.9,
      soldCount: Math.floor(Math.random() * 500) + 100,
      minLevel: minLevel || 'STANDARD',
    };

    BACKEND_TASK_CATALOG.unshift(newProduct);
    addAuditLog(
      req,
      'TASK_PRODUCT_ADDED',
      currentUser?.username || 'ADMIN',
      `Produk tugas baru ditambahkan ke backend: ${newProduct.title} (Rp ${newProduct.orderValue})`
    );

    res.json({
      success: true,
      message: 'Produk tugas baru berhasil didaftarkan ke backend.',
      product: newProduct,
    });
  });

  // Admin: Edit / Update Produk Tugas di Backend
  app.post('/api/admin/tasks/product/update', (req, res) => {
    const { id, title, merchant, orderValue, commissionRate, image, category, rating, minLevel } = req.body;
    if (!id) {
      return res.status(400).json({ success: false, message: 'ID produk tugas wajib disertakan' });
    }

    const idx = BACKEND_TASK_CATALOG.findIndex((p) => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Produk tugas tidak ditemukan' });
    }

    if (title) BACKEND_TASK_CATALOG[idx].title = String(title).trim();
    if (merchant) BACKEND_TASK_CATALOG[idx].merchant = String(merchant).trim();
    if (orderValue) BACKEND_TASK_CATALOG[idx].orderValue = Number(orderValue);
    if (commissionRate !== undefined) BACKEND_TASK_CATALOG[idx].commissionRate = Number(commissionRate);
    if (image) BACKEND_TASK_CATALOG[idx].image = String(image).trim();
    if (category) BACKEND_TASK_CATALOG[idx].category = String(category).trim();
    if (rating !== undefined) BACKEND_TASK_CATALOG[idx].rating = Number(rating);
    if (minLevel) BACKEND_TASK_CATALOG[idx].minLevel = minLevel;

    addAuditLog(
      req,
      'TASK_PRODUCT_UPDATED',
      currentUser?.username || 'ADMIN',
      `Produk tugas ${id} diperbarui: ${BACKEND_TASK_CATALOG[idx].title}`
    );

    res.json({
      success: true,
      message: 'Produk tugas berhasil diperbarui di backend.',
      product: BACKEND_TASK_CATALOG[idx],
    });
  });

  // Admin: Hapus Produk Tugas di Backend
  app.post('/api/admin/tasks/product/delete', (req, res) => {
    const { id } = req.body;
    const idx = BACKEND_TASK_CATALOG.findIndex((p) => p.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, message: 'Produk tugas tidak ditemukan' });
    }

    const deleted = BACKEND_TASK_CATALOG.splice(idx, 1)[0];
    addAuditLog(
      req,
      'TASK_PRODUCT_DELETED',
      currentUser?.username || 'ADMIN',
      `Produk tugas dihapus dari backend: ${deleted.title}`
    );

    res.json({
      success: true,
      message: 'Produk tugas berhasil dihapus dari backend.',
      deleted,
    });
  });

  // Aggregated Real-Time Config Endpoint (Semua info dan pengaturan dalam satu payload)
  app.get('/api/config/all', (req, res) => {
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      user: currentUser,
      announcements: announcementsConfig,
      regulations: regulationAndGuides,
      vipTiers: vipTiersCatalog,
      depositBank: platformDepositBank,
      support: supportContactConfig,
      taskCatalogCount: BACKEND_TASK_CATALOG.length,
      flashSaleCount: BACKEND_FLASH_SALE_CATALOG.length,
      recommendationsCount: BACKEND_RECOMMENDATIONS_CATALOG.length,
    });
  });

  // Get task history for current user
  app.get('/api/tasks/history', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap login terlebih dahulu' });
    }
    const userTasks = completedTasksHistory.filter((t) => t.username === currentUser?.username);
    res.json({
      success: true,
      tasks: userTasks,
      totalCompleted: currentUser.tugasSelesai,
      maxTugas: currentUser.maxTugas,
    });
  });

  // Selesaikan Tugas & Pencatatan Riwayat (Saldo & Level dikendalikan dan ditambahkan manual melalui backend)
  app.post('/api/tasks/complete', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap daftar / masuk terlebih dahulu' });
    }

    if (currentUser.tugasSelesai >= currentUser.maxTugas) {
      addAuditLog(
        req,
        'TASK_LIMIT_EXCEEDED',
        currentUser.username,
        `Percobaan menjalankan tugas saat limit harian ${currentUser.maxTugas}/${currentUser.maxTugas} tercapai`,
        'WARN'
      );
      return res.status(400).json({
        success: false,
        message: `Batas tugas harian Anda (${currentUser.maxTugas}/${currentUser.maxTugas}) sudah tercapai. Silakan lanjutkan besok.`,
      });
    }

    const { commission, orderValue, title, productId } = req.body;
    const matchedProduct = BACKEND_TASK_CATALOG.find((p) => p.id === productId) || BACKEND_TASK_CATALOG[0];

    // Hitung persentase komisi berdasarkan level pengguna di backend
    let commissionPercentage = matchedProduct.commissionRate;
    const matchedTier = vipTiersCatalog.find((t) => t.name === currentUser?.level);
    if (matchedTier) {
      commissionPercentage = matchedTier.commissionPercentage / 100;
    }

    const calculatedOrderValue = Number(orderValue) || matchedProduct.orderValue;
    const calculatedComm =
      commission !== undefined ? Number(commission) : Math.round(calculatedOrderValue * commissionPercentage);

    // KETENTUAN: Saldo hanya bertambah setelah tugas selesai dikonfirmasi dan dikalkulasikan oleh backend
    currentUser.saldo += calculatedComm;
    currentUser.totalKomisi += calculatedComm;
    currentUser.tugasSelesai += 1;

    // Sync to persistent map
    registeredUsers.set(currentUser.username, { ...currentUser });

    const newTaskRecord: TaskRecord = {
      id: `task-rec-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      taskId: currentUser.tugasSelesai,
      username: currentUser.username,
      product: matchedProduct,
      orderValue: calculatedOrderValue,
      commission: calculatedComm,
      completedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      status: 'selesai',
      ipAddress: getClientIp(req),
    };
    completedTasksDatabase.set(newTaskRecord.id, newTaskRecord);
    completedTasksHistory.unshift(newTaskRecord);

    const newTx: TransactionRecord = {
      id: `tx-task-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'commission',
      title: title || `Komisi Tugas #${currentUser.tugasSelesai}: ${matchedProduct.title.slice(0, 32)}...`,
      amount: calculatedComm,
      status: 'sukses',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      note: `Komisi resmi ${currentUser.level} (${(commissionPercentage * 100).toFixed(1)}%) selesai dikalkulasikan sistem backend.`,
    };

    insertTransactionUnique(newTx);
    addNotification(
      currentUser.username,
      'Komisi Tugas Berhasil Masuk',
      `Komisi tugas pesanan #${currentUser.tugasSelesai} (${matchedProduct.title.slice(0, 22)}...) sebesar Rp ${calculatedComm.toLocaleString('id-ID')} telah berhasil ditambahkan ke saldo akun Anda.`,
      'task'
    );
    addAuditLog(
      req,
      'TASK_COMPLETED_AND_CREDITED',
      currentUser.username,
      `Tugas #${currentUser.tugasSelesai} selesai: ${matchedProduct.title.slice(0, 25)}... - Komisi Rp ${calculatedComm.toLocaleString('id-ID')} berhasil masuk ke saldo (Saldo sekarang: Rp ${currentUser.saldo.toLocaleString('id-ID')})`
    );
    saveBackup(`Penyelesaian tugas #${currentUser.tugasSelesai} (${currentUser.username}) - Komisi Rp ${calculatedComm}`);

    res.json({
      success: true,
      user: currentUser,
      task: newTaskRecord,
      transaction: newTx,
      message: `Tugas #${currentUser.tugasSelesai} berhasil diselesaikan. Komisi Rp ${calculatedComm.toLocaleString('id-ID')} telah ditambahkan ke saldo akun Anda.`,
    });
  });

  // ==========================================
  // 8.1 API ENDPOINTS: RIWAYAT & BALON PEMBERITAHUAN (NOTIFICATIONS)
  // ==========================================

  app.get('/api/notifications', (req, res) => {
    const username = currentUser?.username || 'DEFAULT';
    let userNotifs = Array.from(notificationsDatabase.values())
      .filter((n) => n.username === username || n.username === 'ALL')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Inisialisasi default notifications jika user belum memiliki notifikasi
    if (userNotifs.length === 0 && currentUser) {
      const initNotif = addNotification(
        currentUser.username,
        'Selamat Datang Mitra Resmi Tokopedia',
        'Akun Anda telah aktif dan terverifikasi. Kerjakan tugas harian pesanan merchant untuk memperoleh komisi instan.',
        'bonus'
      );
      userNotifs = [initNotif];
    }

    const unreadCount = userNotifs.filter((n) => !n.isRead).length;

    res.json({
      success: true,
      notifications: userNotifs,
      unreadCount,
    });
  });

  app.post('/api/notifications/read-all', (req, res) => {
    const username = currentUser?.username || 'DEFAULT';
    for (const notif of notificationsDatabase.values()) {
      if (notif.username === username || notif.username === 'ALL') {
        notif.isRead = true;
      }
    }
    res.json({
      success: true,
      message: 'Seluruh notifikasi berhasil ditandai telah dibaca.',
      unreadCount: 0,
    });
  });

  app.post('/api/notifications/create', (req, res) => {
    const { title, message, type } = req.body;
    const username = currentUser?.username || 'ALL';
    const notif = addNotification(
      username,
      title || 'Pemberitahuan Sistem',
      message || 'Aktivitas akun telah diperbarui.',
      type || 'system'
    );
    res.json({
      success: true,
      notification: notif,
    });
  });

  // ==========================================
  // 9. API ENDPOINTS: PENGUMUMAN & TEKS BERJALAN
  // ==========================================

  app.get('/api/config/announcements', (req, res) => {
    res.json({
      success: true,
      announcements: announcementsConfig,
    });
  });

  app.post('/api/admin/config/announcements', (req, res) => {
    const { runningText, latestNotice } = req.body;
    if (runningText) announcementsConfig.runningText = runningText;
    if (latestNotice) announcementsConfig.latestNotice = latestNotice;
    announcementsConfig.updatedAt = new Date().toISOString();

    addAuditLog(
      req,
      'CONFIG_ANNOUNCEMENT_UPDATED',
      currentUser?.username || 'ADMIN',
      `Teks pengumuman/berjalan diperbarui: ${announcementsConfig.runningText.slice(0, 40)}...`
    );

    res.json({
      success: true,
      message: 'Pengumuman dan teks berjalan berhasil diperbarui.',
      announcements: announcementsConfig,
    });
  });

  // ==========================================
  // 10. API ENDPOINTS: POPUP KOMISI (LIVE COMMISSIONS FEED)
  // ==========================================

  app.get('/api/tasks/live-commissions', (req, res) => {
    const liveFeeds = [
      { id: 'f-1', user: 'user***89', amount: 145000, action: 'Komisi Pesanan Samsung A54', time: '1 menit yang lalu' },
      { id: 'f-2', user: 'toped***12', amount: 280000, action: 'Komisi Pesanan Sony WH-1000', time: '2 menit yang lalu' },
      { id: 'f-3', user: 'mitra***99', amount: 500000, action: 'Penarikan Saldo Berhasil', time: '3 menit yang lalu' },
      { id: 'f-4', user: 'budi***77', amount: 98000, action: 'Komisi Pesanan Nike Air Jordan', time: '4 menit yang lalu' },
      { id: 'f-5', user: 'ananda***45', amount: 420000, action: 'Komisi Pesanan iPad Air M1', time: '5 menit yang lalu' },
    ];

    res.json({
      success: true,
      liveFeeds,
    });
  });

  // ==========================================
  // 10.1 API ENDPOINTS: KATALOG BERANDA & PRODUK (SET & GET REAL-TIME)
  // ==========================================

  // Ambil semua produk beranda (Flash Sale & Rekomendasi) dari backend
  app.get('/api/home/catalog', (req, res) => {
    res.json({
      success: true,
      flashSale: BACKEND_FLASH_SALE_CATALOG,
      recommendations: BACKEND_RECOMMENDATIONS_CATALOG,
      totalFlashSale: BACKEND_FLASH_SALE_CATALOG.length,
      totalRecommendations: BACKEND_RECOMMENDATIONS_CATALOG.length,
      wibBanner: {
        title: 'WIB (Waktu Indonesia Belanja)',
        subtitle: 'Kejar Diskon s.d 90% + Bebas Ongkir Tanpa Batas!',
        voucherCode: 'WIBHD90',
        discountText: 'Diskon 90%',
      },
    });
  });

  // Admin: Tambah / Update Produk Rekomendasi Beranda
  app.post('/api/admin/home/recommendation', (req, res) => {
    const { id, name, image, price, originalPrice, discount, storeType, location, rating, soldCount, commission } = req.body;
    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Nama produk dan harga wajib diisi' });
    }

    const calculatedPrice = Number(price);
    const calculatedDisc = discount !== undefined ? Number(discount) : 15;
    const calculatedOrig = originalPrice ? Number(originalPrice) : Math.round(calculatedPrice / (1 - calculatedDisc / 100));
    const calculatedComm = commission !== undefined ? Number(commission) : Math.round(calculatedPrice * 0.03);

    const existingIdx = id ? BACKEND_RECOMMENDATIONS_CATALOG.findIndex((r) => r.id === id) : -1;
    if (existingIdx !== -1) {
      BACKEND_RECOMMENDATIONS_CATALOG[existingIdx] = {
        ...BACKEND_RECOMMENDATIONS_CATALOG[existingIdx],
        name: String(name).trim(),
        image: image ? String(image).trim() : BACKEND_RECOMMENDATIONS_CATALOG[existingIdx].image,
        price: calculatedPrice,
        originalPrice: calculatedOrig,
        discount: calculatedDisc,
        storeType: storeType || BACKEND_RECOMMENDATIONS_CATALOG[existingIdx].storeType,
        location: location || BACKEND_RECOMMENDATIONS_CATALOG[existingIdx].location,
        rating: rating !== undefined ? Number(rating) : BACKEND_RECOMMENDATIONS_CATALOG[existingIdx].rating,
        soldCount: soldCount || BACKEND_RECOMMENDATIONS_CATALOG[existingIdx].soldCount,
        commission: calculatedComm,
      };
      addAuditLog(req, 'HOME_PRODUCT_UPDATED', currentUser?.username || 'ADMIN', `Produk rekomendasi diperbarui: ${name}`);
      return res.json({ success: true, message: 'Produk rekomendasi berhasil diperbarui', item: BACKEND_RECOMMENDATIONS_CATALOG[existingIdx] });
    } else {
      const newItem: BackendHomeRecommendationItem = {
        id: id || `rec-${Date.now()}`,
        name: String(name).trim(),
        image: image ? String(image).trim() : 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=500&q=80',
        price: calculatedPrice,
        originalPrice: calculatedOrig,
        discount: calculatedDisc,
        storeType: storeType || 'OS',
        location: location || 'Jakarta Pusat',
        rating: rating !== undefined ? Number(rating) : 4.9,
        soldCount: soldCount || '100+ terjual',
        commission: calculatedComm,
      };
      BACKEND_RECOMMENDATIONS_CATALOG.unshift(newItem);
      addAuditLog(req, 'HOME_PRODUCT_ADDED', currentUser?.username || 'ADMIN', `Produk rekomendasi baru ditambahkan: ${name}`);
      return res.json({ success: true, message: 'Produk rekomendasi berhasil ditambahkan', item: newItem });
    }
  });

  // Admin: Tambah / Update Produk Flash Sale
  app.post('/api/admin/home/flash-sale', (req, res) => {
    const { id, name, shortName, image, price, originalPrice, discount, storeType, location, rating, soldCount, percentSold } = req.body;
    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Nama dan harga wajib diisi' });
    }

    const calculatedPrice = Number(price);
    const calculatedDisc = discount !== undefined ? Number(discount) : 10;
    const calculatedOrig = originalPrice ? Number(originalPrice) : Math.round(calculatedPrice / (1 - calculatedDisc / 100));

    const existingIdx = id ? BACKEND_FLASH_SALE_CATALOG.findIndex((f) => f.id === id) : -1;
    if (existingIdx !== -1) {
      BACKEND_FLASH_SALE_CATALOG[existingIdx] = {
        ...BACKEND_FLASH_SALE_CATALOG[existingIdx],
        name: String(name).trim(),
        shortName: shortName ? String(shortName).trim() : name.slice(0, 16) + '...',
        image: image ? String(image).trim() : BACKEND_FLASH_SALE_CATALOG[existingIdx].image,
        price: calculatedPrice,
        originalPrice: calculatedOrig,
        discount: calculatedDisc,
        storeType: storeType || BACKEND_FLASH_SALE_CATALOG[existingIdx].storeType,
        location: location || BACKEND_FLASH_SALE_CATALOG[existingIdx].location,
        rating: rating !== undefined ? Number(rating) : BACKEND_FLASH_SALE_CATALOG[existingIdx].rating,
        soldCount: soldCount || BACKEND_FLASH_SALE_CATALOG[existingIdx].soldCount,
        percentSold: percentSold !== undefined ? Number(percentSold) : BACKEND_FLASH_SALE_CATALOG[existingIdx].percentSold,
      };
      addAuditLog(req, 'FLASH_SALE_UPDATED', currentUser?.username || 'ADMIN', `Flash sale diperbarui: ${name}`);
      return res.json({ success: true, message: 'Item flash sale berhasil diperbarui', item: BACKEND_FLASH_SALE_CATALOG[existingIdx] });
    } else {
      const newItem: BackendHomeFlashSaleItem = {
        id: id || `fs-${Date.now()}`,
        name: String(name).trim(),
        shortName: shortName ? String(shortName).trim() : name.slice(0, 16) + '...',
        image: image ? String(image).trim() : 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80',
        price: calculatedPrice,
        originalPrice: calculatedOrig,
        discount: calculatedDisc,
        storeType: storeType || 'OS',
        location: location || 'Jakarta...',
        rating: rating !== undefined ? Number(rating) : 4.9,
        soldCount: soldCount || '100+ terjual',
        percentSold: percentSold !== undefined ? Number(percentSold) : 85,
      };
      BACKEND_FLASH_SALE_CATALOG.unshift(newItem);
      addAuditLog(req, 'FLASH_SALE_ADDED', currentUser?.username || 'ADMIN', `Flash sale baru ditambahkan: ${name}`);
      return res.json({ success: true, message: 'Item flash sale berhasil ditambahkan', item: newItem });
    }
  });

  // ==========================================
  // 11. API ENDPOINTS: PANDUAN TUGAS & REGULASI
  // ==========================================

  app.get('/api/config/regulations', (req, res) => {
    res.json({
      success: true,
      guides: regulationAndGuides,
      vipTiers: vipTiersCatalog,
    });
  });

  app.post('/api/admin/config/regulations', (req, res) => {
    const { taskSteps, regulations, guaranteePoints } = req.body;
    if (taskSteps && Array.isArray(taskSteps)) {
      regulationAndGuides.taskSteps = taskSteps;
    }
    if (regulations && Array.isArray(regulations)) {
      regulationAndGuides.regulations = regulations;
    }
    if (guaranteePoints && Array.isArray(guaranteePoints)) {
      regulationAndGuides.guaranteePoints = guaranteePoints;
    }
    regulationAndGuides.lastUpdated = new Date().toISOString();

    addAuditLog(
      req,
      'REGULATIONS_CONFIG_UPDATED',
      currentUser?.username || 'ADMIN',
      'Panduan tugas dan regulasi platform berhasil disetel dari sistem backend'
    );

    res.json({
      success: true,
      message: 'Panduan tugas dan regulasi platform berhasil diperbarui.',
      guides: regulationAndGuides,
    });
  });

  // ==========================================
  // 12. API ENDPOINTS: PENGATURAN KODE UNDANGAN (ADMIN & USER)
  // ==========================================

  app.get('/api/admin/invitation-codes', (req, res) => {
    const codesList = Array.from(invitationCodesMaster.values());
    res.json({
      success: true,
      totalCodes: codesList.length,
      codes: codesList,
    });
  });

  app.post('/api/admin/invitation-codes', (req, res) => {
    const { code, bonusAmount, maxUses, isActive } = req.body;
    const cleanCode = String(code || '').trim().toUpperCase();

    if (!cleanCode) {
      return res.status(400).json({ success: false, message: 'Kode undangan tidak boleh kosong' });
    }

    const codeEntry: InvitationCodeConfig = {
      code: cleanCode,
      bonusAmount: Number(bonusAmount) || 30000,
      maxUses: Number(maxUses) || 10000,
      usedCount: invitationCodesMaster.has(cleanCode) ? invitationCodesMaster.get(cleanCode)!.usedCount : 0,
      isActive: isActive !== undefined ? Boolean(isActive) : true,
      createdBy: currentUser?.username || 'ADMIN',
      createdAt: new Date().toISOString(),
    };

    invitationCodesMaster.set(cleanCode, codeEntry);
    addAuditLog(
      req,
      'INVITATION_CODE_SET',
      currentUser?.username || 'ADMIN',
      `Kode undangan ${cleanCode} disetel dengan bonus Rp ${codeEntry.bonusAmount}`
    );

    res.json({
      success: true,
      message: `Kode undangan ${cleanCode} berhasil disimpan.`,
      code: codeEntry,
    });
  });

  // ==========================================
  // 13. API ENDPOINTS: AUDIT LOG SERVER & DATABASE USERS
  // ==========================================

  app.get('/api/admin/audit-logs', (req, res) => {
    res.json({
      success: true,
      totalLogs: serverAuditLogs.length,
      logs: serverAuditLogs.slice(0, 100),
    });
  });

  app.get('/api/admin/users', (req, res) => {
    const usersList = Array.from(registeredUsers.values()).map((u) => ({
      username: u.username,
      level: u.level,
      saldo: u.saldo,
      totalKomisi: u.totalKomisi,
      tugasSelesai: u.tugasSelesai,
      bankName: u.bankName,
      accountNumber: u.accountNumber,
      phoneNumber: u.phoneNumber,
      isOnline: u.isOnline,
      lastIpAddress: u.lastIpAddress,
      lastLoginAt: u.lastLoginAt,
      memberSince: u.memberSince,
    }));

    res.json({
      success: true,
      totalUsers: usersList.length,
      users: usersList,
    });
  });

  // ==========================================
  // 13.1 PENGATURAN KREDIT SKOR (CREDIT SCORE CONFIG & MANAGEMENT)
  // ==========================================

  // Ambil pengaturan & panduan kredit skor sistem
  app.get('/api/config/credit-score', (req, res) => {
    res.json({
      success: true,
      creditScoreRules: {
        maxScore: 100,
        minScoreToWithdraw: 80,
        minScoreToTakeTasks: 60,
        currentDefaultScore: 100,
        evaluationTiers: [
          { range: '90 - 100', status: 'Sangat Baik (A+)', taskAccess: 'Penuh (Semua Tugas Bebas)', withdrawAccess: 'Instan 1-5 Menit' },
          { range: '80 - 89', status: 'Baik (A)', taskAccess: 'Normal', withdrawAccess: 'Normal' },
          { range: '60 - 79', status: 'Cukup (B)', taskAccess: 'Terbatas', withdrawAccess: 'Perlu Verifikasi Saldo' },
          { range: '< 60', status: 'Kurang (C)', taskAccess: 'Dibekukan', withdrawAccess: 'Wajib Pemulihan Skor' },
        ],
        scoreFactors: [
          'Penyelesaian tugas harian tepat waktu (+1 poin per 10 tugas)',
          'Verifikasi rekening bank & nomor kontak resmi (+5 poin)',
          'Riwayat deposit dan transaksi aktif (+2 poin per pengisian)',
          'Pembatalan tugas berulang (-5 poin)',
          'Pelanggaran verifikasi data tidak valid (-10 poin)',
        ],
      },
      userScore: currentUser ? currentUser.creditScore : 100,
    });
  });

  // Update kredit skor pengguna tertentu atau akun aktif (Admin / Sistem)
  app.post('/api/admin/credit-score/update', (req, res) => {
    const { username, score, reason } = req.body;
    const targetUsername = String(username || currentUser?.username || '').trim().toUpperCase();

    if (!targetUsername) {
      return res.status(400).json({
        success: false,
        message: 'Nama pengguna tidak ditentukan.',
      });
    }

    const newScore = Number(score);
    if (isNaN(newScore) || newScore < 0 || newScore > 100) {
      return res.status(400).json({
        success: false,
        message: 'Nilai kredit skor harus berupa angka antara 0 sampai 100.',
      });
    }

    if (registeredUsers.has(targetUsername)) {
      const userObj = registeredUsers.get(targetUsername)!;
      const oldScore = userObj.creditScore;
      userObj.creditScore = newScore;
      registeredUsers.set(targetUsername, { ...userObj });

      if (currentUser && currentUser.username === targetUsername) {
        currentUser.creditScore = newScore;
      }

      addAuditLog(
        req,
        'CREDIT_SCORE_UPDATED',
        targetUsername,
        `Kredit skor diubah dari ${oldScore} ke ${newScore}. Alasan: ${reason || 'Penyesuaian oleh sistem/admin'}`
      );
      saveBackup(`Ubah skor kredit ${targetUsername}: ${oldScore} -> ${newScore}`);

      return res.json({
        success: true,
        message: `Kredit skor ${targetUsername} berhasil diperbarui menjadi ${newScore}.`,
        user: userObj,
      });
    }

    // Jika user belum ada di map tetapi adalah currentUser
    if (currentUser && currentUser.username === targetUsername) {
      const oldScore = currentUser.creditScore;
      currentUser.creditScore = newScore;
      registeredUsers.set(targetUsername, { ...currentUser });

      addAuditLog(
        req,
        'CREDIT_SCORE_UPDATED',
        targetUsername,
        `Kredit skor diubah dari ${oldScore} ke ${newScore}. Alasan: ${reason || 'Penyesuaian oleh sistem/admin'}`
      );
      saveBackup(`Ubah skor kredit ${targetUsername}: ${oldScore} -> ${newScore}`);

      return res.json({
        success: true,
        message: `Kredit skor ${targetUsername} berhasil diperbarui menjadi ${newScore}.`,
        user: currentUser,
      });
    }

    res.status(404).json({
      success: false,
      message: 'Pengguna tidak ditemukan di database.',
    });
  });

  // Reset kredit skor kembali ke 100 (Default)
  app.post('/api/admin/credit-score/reset', (req, res) => {
    const { username } = req.body;
    const targetUsername = String(username || currentUser?.username || '').trim().toUpperCase();

    if (targetUsername && registeredUsers.has(targetUsername)) {
      const userObj = registeredUsers.get(targetUsername)!;
      userObj.creditScore = 100;
      registeredUsers.set(targetUsername, { ...userObj });
      if (currentUser && currentUser.username === targetUsername) {
        currentUser.creditScore = 100;
      }
      addAuditLog(req, 'CREDIT_SCORE_RESET', targetUsername, 'Kredit skor direset kembali ke 100');
      saveBackup(`Reset skor kredit ${targetUsername} ke 100`);

      return res.json({
        success: true,
        message: `Kredit skor ${targetUsername} berhasil dipulihkan ke 100 (Sempurna).`,
        user: userObj,
      });
    }

    if (currentUser) {
      currentUser.creditScore = 100;
      registeredUsers.set(currentUser.username, { ...currentUser });
      addAuditLog(req, 'CREDIT_SCORE_RESET', currentUser.username, 'Kredit skor direset kembali ke 100');
      saveBackup(`Reset skor kredit ${currentUser.username} ke 100`);

      return res.json({
        success: true,
        message: 'Kredit skor akun aktif berhasil dipulihkan ke 100.',
        user: currentUser,
      });
    }

    res.status(400).json({
      success: false,
      message: 'Tidak ada akun yang dipilih atau sedang aktif.',
    });
  });

  // ==========================================
  // 13.2 PENGATURAN MANUAL SALDO & LEVEL PENGGUNA (BACKEND CONTROL)
  // ==========================================

  // Tambah / Setel Saldo Pengguna Secara Manual di Backend
  app.post('/api/admin/user/balance', (req, res) => {
    const { username, amount, type = 'add', note } = req.body;
    const targetUsername = String(username || currentUser?.username || '').trim().toUpperCase();
    const balanceAmount = Number(amount);

    if (!targetUsername) {
      return res.status(400).json({ success: false, message: 'Nama pengguna wajib ditentukan.' });
    }

    if (isNaN(balanceAmount)) {
      return res.status(400).json({ success: false, message: 'Jumlah saldo harus berupa angka valid.' });
    }

    let targetUser: UserAccount | null = null;
    if (registeredUsers.has(targetUsername)) {
      targetUser = registeredUsers.get(targetUsername)!;
    } else if (currentUser && currentUser.username === targetUsername) {
      targetUser = currentUser;
    }

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan di database backend.' });
    }

    const previousSaldo = targetUser.saldo;
    if (type === 'set') {
      targetUser.saldo = balanceAmount;
    } else if (type === 'subtract') {
      targetUser.saldo = Math.max(0, targetUser.saldo - balanceAmount);
    } else {
      // Default: 'add'
      targetUser.saldo += balanceAmount;
    }

    registeredUsers.set(targetUsername, { ...targetUser });
    if (currentUser && currentUser.username === targetUsername) {
      currentUser.saldo = targetUser.saldo;
    }

    const balanceTx: TransactionRecord = {
      id: `tx-admin-${Date.now()}`,
      type: balanceAmount >= 0 ? 'bonus' : 'withdrawal',
      title: note || `Penyesuaian Saldo Manual oleh Admin Backend`,
      amount: Math.abs(balanceAmount),
      status: 'sukses',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      note: `Perubahan: Rp ${previousSaldo.toLocaleString('id-ID')} -> Rp ${targetUser.saldo.toLocaleString('id-ID')}`,
    };

    transactionsHistory.unshift(balanceTx);
    addAuditLog(
      req,
      'ADMIN_MANUAL_BALANCE_UPDATE',
      targetUsername,
      `Saldo diubah manual: Rp ${previousSaldo.toLocaleString('id-ID')} -> Rp ${targetUser.saldo.toLocaleString('id-ID')}. Catatan: ${note || '-'}`
    );
    saveBackup(`Penyesuaian saldo manual ${targetUsername}: Rp ${previousSaldo} -> Rp ${targetUser.saldo}`);

    res.json({
      success: true,
      message: `Saldo ${targetUsername} berhasil diperbarui menjadi Rp ${targetUser.saldo.toLocaleString('id-ID')}.`,
      user: targetUser,
      transaction: balanceTx,
    });
  });

  // Tulis & Masukkan Level Pengguna Secara Manual di Backend
  app.post('/api/admin/user/level', (req, res) => {
    const { username, level, maxTugas, note } = req.body;
    const targetUsername = String(username || currentUser?.username || '').trim().toUpperCase();
    const cleanLevel = String(level || '').trim().toUpperCase();

    if (!targetUsername) {
      return res.status(400).json({ success: false, message: 'Nama pengguna wajib ditentukan.' });
    }

    if (!cleanLevel) {
      return res.status(400).json({ success: false, message: 'Nama Level wajib diisi (contoh: STANDARD, VIP 1, VIP 2, VIP 3, VIP 4, VIP SPECIAL).' });
    }

    let targetUser: UserAccount | null = null;
    if (registeredUsers.has(targetUsername)) {
      targetUser = registeredUsers.get(targetUsername)!;
    } else if (currentUser && currentUser.username === targetUsername) {
      targetUser = currentUser;
    }

    if (!targetUser) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan di database backend.' });
    }

    const previousLevel = targetUser.level;
    targetUser.level = cleanLevel;

    // Jika custom maxTugas diberikan gunakan, atau sesuaikan dengan level
    if (maxTugas && !isNaN(Number(maxTugas))) {
      targetUser.maxTugas = Number(maxTugas);
    } else {
      if (cleanLevel === 'VIP SPECIAL' || cleanLevel === 'VIP 5') targetUser.maxTugas = 60;
      else if (cleanLevel === 'VIP 4' || cleanLevel === 'VIP 3') targetUser.maxTugas = 50;
      else if (cleanLevel === 'VIP 2') targetUser.maxTugas = 40;
      else if (cleanLevel === 'VIP 1') targetUser.maxTugas = 35;
      else targetUser.maxTugas = 30;
    }

    registeredUsers.set(targetUsername, { ...targetUser });
    if (currentUser && currentUser.username === targetUsername) {
      currentUser.level = targetUser.level;
      currentUser.maxTugas = targetUser.maxTugas;
    }

    addAuditLog(
      req,
      'ADMIN_MANUAL_LEVEL_UPDATE',
      targetUsername,
      `Level diubah manual di backend: ${previousLevel} -> ${cleanLevel} (Maks Tugas: ${targetUser.maxTugas}). Catatan: ${note || '-'}`
    );
    saveBackup(`Perubahan level manual ${targetUsername}: ${previousLevel} -> ${cleanLevel}`);

    res.json({
      success: true,
      message: `Level ${targetUsername} berhasil diubah menjadi ${cleanLevel} (Kuota tugas: ${targetUser.maxTugas}/hari).`,
      user: targetUser,
    });
  });

  // ==========================================
  // 14. WALLET TRANSACTIONS (DEPOSIT & WITHDRAW)
  // ==========================================

  app.post('/api/wallet/withdraw', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap daftar / masuk terlebih dahulu' });
    }

    const { amount = 0, pin } = req.body;
    const withdrawAmount = Number(amount);

    if (!currentUser.bankName || !currentUser.accountNumber) {
      return res.status(400).json({
        success: false,
        message: 'Rekening bank belum diatur. Silakan atur rekening terlebih dahulu.',
      });
    }

    if (currentUser.hasWithdrawalPin && currentUser.withdrawalPin && pin !== currentUser.withdrawalPin) {
      addAuditLog(req, 'WALLET_WITHDRAW_WRONG_PIN', currentUser.username, 'Sandi penarikan salah saat mencoba withdraw', 'FAILED');
      return res.status(400).json({
        success: false,
        message: 'Sandi Penarikan salah. Silakan coba lagi.',
      });
    }

    if (withdrawAmount > currentUser.saldo) {
      addAuditLog(req, 'WALLET_WITHDRAW_INSUFFICIENT', currentUser.username, `Penarikan gagal: Saldo Rp ${currentUser.saldo} tidak cukup untuk Rp ${withdrawAmount}`, 'WARN');
      return res.status(400).json({
        success: false,
        message: 'Saldo akun tidak mencukupi untuk penarikan.',
      });
    }

    currentUser.saldo -= withdrawAmount;
    registeredUsers.set(currentUser.username, { ...currentUser });

    const newTx: TransactionRecord = {
      id: `tx-wd-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'withdrawal',
      title: `Penarikan ke ${currentUser.bankName}`,
      amount: withdrawAmount,
      status: 'proses',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    insertTransactionUnique(newTx);
    addNotification(
      currentUser.username,
      'Pengajuan Penarikan Saldo',
      `Penarikan saldo sebesar Rp ${withdrawAmount.toLocaleString('id-ID')} ke ${currentUser.bankName} (${currentUser.accountNumber}) sedang diproses sistem.`,
      'finance'
    );
    addAuditLog(
      req,
      'WALLET_WITHDRAW_SUBMITTED',
      currentUser.username,
      `Pengajuan penarikan Rp ${withdrawAmount.toLocaleString('id-ID')} ke ${currentUser.bankName} (${currentUser.accountNumber})`
    );
    saveBackup(`Penarikan dana Rp ${withdrawAmount} (${currentUser.username})`);

    res.json({
      success: true,
      user: currentUser,
      transaction: newTx,
    });
  });

  app.post('/api/wallet/deposit', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap daftar / masuk terlebih dahulu' });
    }

    const { amount = 0, method } = req.body;
    const depositAmount = Number(amount);

    if (depositAmount < platformDepositBank.minDeposit) {
      return res.status(400).json({
        success: false,
        message: `Minimal isi ulang saldo adalah Rp ${platformDepositBank.minDeposit.toLocaleString('id-ID')}`,
      });
    }

    currentUser.saldo += depositAmount;
    registeredUsers.set(currentUser.username, { ...currentUser });

    const newTx: TransactionRecord = {
      id: `tx-dep-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      type: 'deposit',
      title: method ? `Isi Ulang Saldo via ${method}` : `Isi Ulang Saldo (${platformDepositBank.bankName})`,
      amount: depositAmount,
      status: 'sukses',
      date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    };

    insertTransactionUnique(newTx);
    addNotification(
      currentUser.username,
      'Isi Ulang Saldo Berhasil',
      `Pengajuan isi ulang saldo sebesar Rp ${depositAmount.toLocaleString('id-ID')} berhasil diverifikasi dan ditambahkan ke saldo akun Anda.`,
      'finance'
    );
    addAuditLog(
      req,
      'WALLET_DEPOSIT_SUCCESS',
      currentUser.username,
      `Deposit saldo Rp ${depositAmount.toLocaleString('id-ID')} via ${platformDepositBank.bankName}`
    );
    saveBackup(`Deposit isi ulang Rp ${depositAmount} (${currentUser.username})`);

    res.json({
      success: true,
      user: currentUser,
      transaction: newTx,
    });
  });

  app.post('/api/user/bank', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap daftar / masuk terlebih dahulu' });
    }

    const { bankName, accountNumber, accountHolder, phoneNumber } = req.body;
    if (bankName !== undefined) currentUser.bankName = bankName;
    if (accountNumber !== undefined) currentUser.accountNumber = accountNumber;
    if (accountHolder !== undefined) currentUser.accountHolder = accountHolder;
    if (phoneNumber !== undefined) currentUser.phoneNumber = phoneNumber;

    registeredUsers.set(currentUser.username, { ...currentUser });
    addAuditLog(
      req,
      'USER_BANK_UPDATED',
      currentUser.username,
      `Pengaturan rekening: ${currentUser.bankName} (${currentUser.accountNumber}) a/n ${currentUser.accountHolder}`
    );
    saveBackup(`Pengisian rekening bank: ${currentUser.bankName} (${currentUser.accountNumber}) a/n ${currentUser.accountHolder}`);

    res.json({
      success: true,
      user: currentUser,
    });
  });

  // Ganti Sandi Akun & Sandi Penarikan (PIN) dari Pengguna
  app.post('/api/user/change-password', (req, res) => {
    if (!currentUser) {
      return res.status(401).json({ success: false, message: 'Harap daftar / masuk terlebih dahulu' });
    }

    const { type = 'account', oldPassword, newPassword, oldPin, newPin } = req.body;
    const clientIp = getClientIp(req);

    if (type === 'account') {
      if (!newPassword || String(newPassword).trim().length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Kata sandi baru minimal harus 6 karakter.',
        });
      }

      if (currentUser.password && oldPassword && currentUser.password !== String(oldPassword).trim()) {
        addAuditLog(
          req,
          'CHANGE_PASSWORD_FAILED',
          currentUser.username,
          `Gagal ubah sandi login: Sandi lama tidak cocok dari IP: ${clientIp}`,
          'FAILED'
        );
        return res.status(400).json({
          success: false,
          message: 'Kata sandi lama yang Anda masukkan tidak sesuai.',
        });
      }

      currentUser.password = String(newPassword).trim();
      registeredUsers.set(currentUser.username, { ...currentUser });

      addAuditLog(
        req,
        'CHANGE_PASSWORD_SUCCESS',
        currentUser.username,
        `Kata sandi login berhasil diubah dari IP: ${clientIp}`
      );
      saveBackup(`Ganti kata sandi login: ${currentUser.username}`);

      return res.json({
        success: true,
        message: 'Kata sandi akun login berhasil diperbarui.',
        user: currentUser,
      });
    } else if (type === 'pin') {
      const cleanPin = String(newPin || '').trim();
      if (!cleanPin || cleanPin.length !== 6 || !/^\d+$/.test(cleanPin)) {
        return res.status(400).json({
          success: false,
          message: 'Sandi penarikan harus berupa 6 digit angka.',
        });
      }

      if (currentUser.hasWithdrawalPin && currentUser.withdrawalPin && oldPin && currentUser.withdrawalPin !== String(oldPin).trim()) {
        addAuditLog(
          req,
          'CHANGE_PIN_FAILED',
          currentUser.username,
          `Gagal ubah sandi penarikan: PIN lama tidak cocok dari IP: ${clientIp}`,
          'FAILED'
        );
        return res.status(400).json({
          success: false,
          message: 'Sandi penarikan lama yang Anda masukkan tidak sesuai.',
        });
      }

      currentUser.withdrawalPin = cleanPin;
      currentUser.hasWithdrawalPin = true;
      registeredUsers.set(currentUser.username, { ...currentUser });

      addAuditLog(
        req,
        'CHANGE_PIN_SUCCESS',
        currentUser.username,
        `Sandi penarikan berhasil diubah dari IP: ${clientIp}`
      );
      saveBackup(`Ganti sandi penarikan (PIN): ${currentUser.username}`);

      return res.json({
        success: true,
        message: 'Sandi penarikan berhasil diperbarui.',
        user: currentUser,
      });
    }

    res.status(400).json({
      success: false,
      message: 'Tipe perubahan kata sandi tidak valid.',
    });
  });

  app.get('/api/transactions', (req, res) => {
    res.json({
      success: true,
      transactions: transactionsHistory,
    });
  });

  // Admin Reset & Backup Snapshots
  app.post('/api/admin/reset', (req, res) => {
    currentUser = null;
    registeredUsers.clear();
    transactionsHistory = [];
    addAuditLog(req, 'ADMIN_SYSTEM_RESET', 'ADMIN', 'Reset total database dan sesi pengguna');
    saveBackup('Reset total data sistem backend');
    res.json({
      success: true,
      message: 'Semua data akun, rekening, dan tugas berhasil direset bersih.',
    });
  });

  app.get('/api/admin/backups', (req, res) => {
    res.json({
      success: true,
      totalBackups: backupSnapshots.length,
      snapshots: backupSnapshots.map((b) => ({
        id: b.id,
        timestamp: b.timestamp,
        reason: b.reason,
      })),
    });
  });

  app.post('/api/admin/restore', (req, res) => {
    const { backupId } = req.body;
    const targetBackup = backupSnapshots.find((b) => b.id === backupId);
    if (targetBackup) {
      currentUser = targetBackup.userData ? { ...targetBackup.userData } : null;
      transactionsHistory = [...targetBackup.transactions];
      addAuditLog(req, 'ADMIN_BACKUP_RESTORED', currentUser?.username || 'ADMIN', `Restore backup ID: ${backupId}`);
      saveBackup(`Pemulihan dari snapshot backup: ${backupId}`);
      return res.json({
        success: true,
        message: 'Data pengguna berhasil dipulihkan dari cadangan backend.',
        user: currentUser,
      });
    }

    res.status(404).json({
      success: false,
      message: 'Snapshot backup tidak ditemukan.',
    });
  });

  // ==========================================
  // 14. API ENDPOINTS: IP TRACKER & DATABASE MONITORING ENGINE
  // ==========================================

  // Info IP Klien Aktif
  app.get('/api/ip/my-info', (req, res) => {
    const clientIp = getClientIp(req);
    const ipRecord = ipTrackerDatabase.get(clientIp);
    res.json({
      success: true,
      ip: clientIp,
      userAgent: req.headers['user-agent'] || 'Unknown',
      deviceType: detectDeviceType(req.headers['user-agent'] || ''),
      trackerProfile: ipRecord || {
        ip: clientIp,
        hitCount: 1,
        firstSeen: new Date().toISOString(),
        lastSeen: new Date().toISOString(),
        associatedUsers: currentUser ? [currentUser.username] : [],
        riskLevel: 'LOW',
        isBlocked: false,
      },
    });
  });

  // Admin Dashboard IP Tracker: Ambil seluruh daftar IP, metrik keamanan, dan aktivitas
  app.get('/api/admin/ip-tracker', (req, res) => {
    const allRecords = Array.from(ipTrackerDatabase.values()).sort(
      (a, b) => new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
    );

    const highRiskCount = allRecords.filter((r) => r.riskLevel === 'HIGH').length;
    const blockedCount = allRecords.filter((r) => r.isBlocked).length;
    const multiAccountIpsCount = allRecords.filter((r) => r.associatedUsers.length > 1).length;
    const totalHits = allRecords.reduce((acc, r) => acc + r.hitCount, 0);

    res.json({
      success: true,
      stats: {
        totalUniqueIps: allRecords.length,
        totalHits,
        highRiskCount,
        blockedCount,
        multiAccountIpsCount,
        activeClientIp: getClientIp(req),
      },
      records: allRecords,
    });
  });

  // Admin: Rincian Riwayat Aktivitas untuk IP Tertentu
  app.get('/api/admin/ip-tracker/:ip', (req, res) => {
    const targetIp = req.params.ip;
    const record = ipTrackerDatabase.get(targetIp);
    if (!record) {
      return res.status(404).json({
        success: false,
        message: `IP ${targetIp} belum terdaftar di sistem IP Tracker.`,
      });
    }

    res.json({
      success: true,
      record,
    });
  });

  // Admin: Blokir / Buka Blokir Alamat IP Tertentu
  app.post('/api/admin/ip-tracker/block', (req, res) => {
    const { ip, isBlocked, blockReason } = req.body;
    if (!ip) {
      return res.status(400).json({ success: false, message: 'Alamat IP wajib disertakan' });
    }

    let record = ipTrackerDatabase.get(ip);
    if (!record) {
      record = {
        ip,
        firstSeen: new Date().toISOString(),
        lastSeen: new Date().toISOString(),
        hitCount: 1,
        lastUserAgent: req.headers['user-agent'] || 'Unknown',
        associatedUsers: [],
        recentActivities: [],
        isBlocked: Boolean(isBlocked),
        blockReason: blockReason || 'Diblokir oleh Administrator Backend',
        riskLevel: 'HIGH',
        deviceType: detectDeviceType(req.headers['user-agent'] || ''),
      };
      ipTrackerDatabase.set(ip, record);
    } else {
      record.isBlocked = Boolean(isBlocked);
      if (blockReason) record.blockReason = blockReason;
    }

    addAuditLog(
      req,
      record.isBlocked ? 'IP_BLOCKED_BY_ADMIN' : 'IP_UNBLOCKED_BY_ADMIN',
      currentUser?.username || 'ADMIN',
      `Status blokir IP ${ip} diubah menjadi: ${record.isBlocked ? 'DIBLOKIR' : 'DIBUKA'}`
    );

    res.json({
      success: true,
      message: `Status IP ${ip} berhasil diperbarui: ${record.isBlocked ? 'DIBLOKIR' : 'DIBUKA'}`,
      record,
    });
  });

  // Admin: Bersihkan / Prune Log IP Tracker
  app.post('/api/admin/ip-tracker/clear', (req, res) => {
    const preservedCount = ipTrackerDatabase.size;
    // Keep IP addresses but clear individual sub-activities
    for (const [_, record] of ipTrackerDatabase.entries()) {
      record.recentActivities = [];
    }

    addAuditLog(req, 'IP_TRACKER_ACTIVITIES_CLEARED', currentUser?.username || 'ADMIN', 'Riwayat aktivitas IP dibersihkan');
    res.json({
      success: true,
      message: `Riwayat aktivitas pada ${preservedCount} alamat IP berhasil dibersihkan.`,
    });
  });

  // Admin: Metrik Database Backend & Pencegahan Duplikasi
  app.get('/api/admin/database/stats', (req, res) => {
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      database: {
        totalRegisteredUsers: registeredUsers.size,
        totalTransactions: transactionsHistory.length,
        totalCompletedTasks: completedTasksHistory.length,
        totalAuditLogs: serverAuditLogs.length,
        totalTrackedIps: ipTrackerDatabase.size,
        totalBackupSnapshots: backupSnapshots.length,
        deduplicationStatus: 'ACTIVE_ZERO_DUPLICATES',
        storageEngine: 'Indexed-InMemory-Map-Store',
      },
      clientIp: getClientIp(req),
    });
  });

  // Admin: Daftar Seluruh Pengguna Terdaftar (Data Unik)
  app.get('/api/admin/users', (req, res) => {
    const userList = Array.from(registeredUsers.values()).map((u) => ({
      username: u.username,
      level: u.level,
      saldo: u.saldo,
      totalKomisi: u.totalKomisi,
      tugasSelesai: u.tugasSelesai,
      maxTugas: u.maxTugas,
      creditScore: u.creditScore,
      bankName: u.bankName,
      accountNumber: u.accountNumber,
      accountHolder: u.accountHolder,
      phoneNumber: u.phoneNumber,
      isOnline: u.isOnline,
      lastIpAddress: u.lastIpAddress,
      lastLoginAt: u.lastLoginAt,
      memberSince: u.memberSince,
    }));

    res.json({
      success: true,
      total: userList.length,
      users: userList,
    });
  });

  // ==========================================
  // 15. VITE & STATIC SPA FALLBACK (PRODUCTION & DEV)
  // ==========================================

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server running cleanly on http://0.0.0.0:${PORT}`);
  });
}

startServer();
