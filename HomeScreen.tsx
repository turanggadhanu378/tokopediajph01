import React, { useState, useEffect } from 'react';
import {
  Search,
  Maximize,
  Sparkles,
  Ticket,
  Flame,
  Star,
  Zap,
  Heart,
  CheckCircle2,
  Share2,
  Copy,
  X,
  Crown,
} from 'lucide-react';
import { UserAccount } from '../types';
import { TopedMascot } from './TopedMascot';
import { PartnerSection } from './PartnerSection';

interface HomeScreenProps {
  user: UserAccount;
  onNavigateTab: (tab: any) => void;
  onOpenDeposit: () => void;
  onOpenWithdraw: () => void;
  onPromoteProduct?: (productTitle: string, commission: number) => void;
}

interface FlashSaleItem {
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

interface RecommendationItem {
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

export const HomeScreen: React.FC<HomeScreenProps> = ({
  user,
  onNavigateTab,
  onOpenDeposit,
  onOpenWithdraw,
  onPromoteProduct,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});
  const [promotedProduct, setPromotedProduct] = useState<RecommendationItem | FlashSaleItem | null>(null);
  const [showToast, setShowToast] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Dynamic catalogs fetched from backend
  const [flashSaleList, setFlashSaleList] = useState<FlashSaleItem[]>([]);
  const [recommendationList, setRecommendationList] = useState<RecommendationItem[]>([]);
  const [bannerInfo, setBannerInfo] = useState({
    title: 'WIB (Waktu Indonesia Belanja)',
    subtitle: 'Kejar Diskon s.d 90% + Bebas Ongkir Tanpa Batas!',
    voucherCode: 'WIBHD90',
  });

  // Real-time countdown for Flash Sale: starts from 05:19:56
  const [timeLeft, setTimeLeft] = useState({
    hours: 5,
    minutes: 19,
    seconds: 56,
  });

  // Fetch real-time products and catalogs from backend
  useEffect(() => {
    let isMounted = true;
    const fetchCatalog = async () => {
      try {
        const res = await fetch('/api/home/catalog');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) {
            if (Array.isArray(data.flashSale) && data.flashSale.length > 0) {
              setFlashSaleList(data.flashSale);
            }
            if (Array.isArray(data.recommendations) && data.recommendations.length > 0) {
              setRecommendationList(data.recommendations);
            }
            if (data.wibBanner) {
              setBannerInfo(data.wibBanner);
            }
          }
        }
      } catch (err) {
        console.warn('Backend catalog sync fallback:', err);
      }
    };

    fetchCatalog();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return { hours: 5, minutes: 19, seconds: 56 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatRupiah = (num: number) => 'Rp ' + num.toLocaleString('id-ID');

  const defaultFlashSaleItems: FlashSaleItem[] = [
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

  const defaultRecommendations: RecommendationItem[] = [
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

  const flashSaleItems = flashSaleList.length > 0 ? flashSaleList : defaultFlashSaleItems;
  const recommendations = recommendationList.length > 0 ? recommendationList : defaultRecommendations;

  const filteredRecommendations = searchQuery.trim()
    ? recommendations.filter((item) =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : recommendations;

  const toggleWishlist = (id: string) => {
    setWishlist((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleCopyCode = () => {
    setCopiedCode(true);
    setShowToast('Kode voucher WIBHD90 berhasil disalin!');
    setTimeout(() => {
      setCopiedCode(false);
      setShowToast(null);
    }, 2500);
  };

  const handlePromote = (item: RecommendationItem | FlashSaleItem) => {
    const comm = 'commission' in item ? item.commission : Math.round(item.price * 0.03);
    if (onPromoteProduct) {
      onPromoteProduct(item.name, comm);
    }
    // Langsung alihkan navigasi ke tab 'tugas' saat tombol promosikan ditekan
    onNavigateTab('tugas');
  };

  const padZero = (n: number) => String(n).padStart(2, '0');

  return (
    <div id="home-screen" className="w-full pb-20 bg-[#f8fafc] min-h-screen text-slate-800 flex flex-col">
      {/* 1. TOP HEADER (Search & Mascot) */}
      <header
        id="home-top-header"
        className="sticky top-0 z-30 bg-white px-3 py-2.5 flex items-center gap-2.5 border-b border-slate-100 shadow-xs"
      >
        {/* Tokopedia Green Bag Mascot Icon (Exact 100% Toped) */}
        <div id="tokopedia-logo-mascot" className="shrink-0">
          <TopedMascot size={32} />
        </div>

        {/* Search Bar Input */}
        <div
          id="home-search-bar"
          className="flex-1 bg-[#f0f3f7] rounded-lg px-3 py-1.5 flex items-center gap-2 border border-slate-200/40"
        >
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            id="home-search-input"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari di Tokopedia..."
            className="w-full bg-transparent text-xs text-slate-800 placeholder:text-slate-400 focus:outline-hidden"
          />
          <button
            type="button"
            aria-label="Scan QR Code"
            className="text-slate-400 hover:text-slate-600 shrink-0 cursor-pointer"
          >
            <Maximize className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT FEED */}
      <div className="px-2.5 pt-2.5 space-y-3">
        {/* 2. WIB (Waktu Indonesia Belanja) HERO PROMO BANNER */}
        <section
          id="wib-hero-banner"
          className="bg-gradient-to-b from-[#182b21] via-[#0f1d16] to-[#0a1410] rounded-2xl p-3.5 text-white shadow-md relative overflow-hidden border border-emerald-900/30"
        >
          {/* Subtle green ambient glow background */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

          {/* Top Pill Badges */}
          <div className="flex items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1 bg-black/40 border border-emerald-500/40 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-amber-300 shadow-xs">
              <Sparkles className="w-3 h-3 text-amber-300 fill-amber-300" />
              <span>PROMO SPESIAL</span>
            </div>
          </div>

          {/* Banner Title & Subtitle */}
          <h2 className="text-base sm:text-lg font-black text-white tracking-tight mt-2 leading-tight">
            {bannerInfo.title}
          </h2>
          <p className="text-[11px] text-emerald-100/90 font-medium mt-0.5">
            {bannerInfo.subtitle}
          </p>

          {/* Floating Coupon Code Card */}
          <div
            id="voucher-claim-card"
            onClick={handleCopyCode}
            className="bg-white text-slate-800 rounded-xl p-2 mt-3 flex items-center justify-between shadow-md cursor-pointer hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-600 shrink-0">
                <Ticket className="w-3.5 h-3.5" />
              </div>
              <div>
                <span className="text-[9px] text-slate-500 font-semibold block leading-none">
                  Klaim Kode:
                </span>
                <span className="text-xs font-black text-emerald-600 tracking-wider">
                  WIBHD90
                </span>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[9px] text-slate-400 block leading-tight">Klik untuk pakai</span>
              <span className="text-[9px] text-slate-700 font-bold block leading-tight">
                voucher langsung
              </span>
            </div>
          </div>

          {/* Pagination Indicators */}
          <div className="flex justify-center items-center gap-1 mt-2.5">
            <div className="w-4 h-1 bg-emerald-500 rounded-full" />
            <div className="w-1 h-1 bg-white/40 rounded-full" />
            <div className="w-1 h-1 bg-white/40 rounded-full" />
          </div>
        </section>

        {/* 3. KEJAR DISKON SPESIAL (Red Flash Sale Section) */}
        <section
          id="kejar-diskon-spesial"
          className="bg-[#d91424] rounded-2xl p-3 text-white shadow-md relative overflow-hidden"
        >
          {/* Header Row */}
          <div className="flex items-center justify-between mb-2.5">
            <div className="flex items-center gap-1.5">
              <div className="w-7 h-7 rounded-full bg-amber-400 flex items-center justify-center text-rose-700 shadow-xs shrink-0">
                <Flame className="w-4 h-4 fill-rose-600 text-rose-600" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-black tracking-tight text-white uppercase leading-none">
                    KEJAR DISKON SPESIAL
                  </span>
                  <span className="bg-amber-300 text-rose-900 text-[8px] font-black px-1.5 py-0.2 rounded-xs shadow-2xs">
                    S.D 90%
                  </span>
                </div>
                <span className="text-[9px] text-rose-100 font-medium block mt-0.5">
                  Berakhir dalam:
                </span>
              </div>
            </div>

            {/* Monospace Countdown Timer */}
            <div
              id="flash-sale-countdown"
              className="flex items-center gap-0.5 text-[10px] font-mono font-bold"
            >
              <span className="bg-black/75 text-white px-1.5 py-0.5 rounded-sm shadow-inner">
                {padZero(timeLeft.hours)}
              </span>
              <span className="text-amber-300 font-black px-0.5">:</span>
              <span className="bg-black/75 text-white px-1.5 py-0.5 rounded-sm shadow-inner">
                {padZero(timeLeft.minutes)}
              </span>
              <span className="text-amber-300 font-black px-0.5">:</span>
              <span className="bg-black/75 text-white px-1.5 py-0.5 rounded-sm shadow-inner">
                {padZero(timeLeft.seconds)}
              </span>
            </div>
          </div>

          {/* 4-Item Grid of Flash Sale Products */}
          <div className="grid grid-cols-4 gap-1.5">
            {flashSaleItems.map((item) => {
              const isWishlisted = !!wishlist[item.id];
              return (
                <div key={item.id} className="flex flex-col">
                  {/* Card Container */}
                  <div className="bg-white rounded-xl p-1.5 text-slate-800 shadow-sm flex flex-col justify-between flex-1">
                    {/* Thumbnail */}
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 mb-1">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {/* Wishlist Heart */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(item.id)}
                        className="absolute top-1 right-1 w-4 h-4 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center cursor-pointer shadow-2xs"
                      >
                        <Heart
                          className={`w-2.5 h-2.5 ${
                            isWishlisted
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                      {/* Discount Badge */}
                      <div className="absolute bottom-0 right-0 bg-rose-600 text-white text-[7px] font-black px-1 py-0.2 rounded-tl-sm">
                        {item.discount}% OFF
                      </div>
                    </div>

                    {/* Store Badge & Location */}
                    <div className="flex items-center gap-0.5 text-[8px] text-slate-500 mb-0.5">
                      <span
                        className={`font-extrabold px-0.5 py-0.2 rounded-2xs text-[7px] text-white ${
                          item.storeType === 'OS' ? 'bg-purple-600' : 'bg-emerald-600'
                        }`}
                      >
                        {item.storeType}
                      </span>
                      <Zap className="w-2 h-2 text-rose-500 fill-rose-500" />
                      <span className="truncate">{item.location}</span>
                    </div>

                    {/* Title */}
                    <h4 className="text-[9px] font-bold text-slate-800 truncate leading-tight mb-0.5">
                      {item.shortName}
                    </h4>

                    {/* Price */}
                    <div className="text-[9px] font-black text-slate-900 leading-tight">
                      {formatRupiah(item.price)}
                    </div>

                    {/* Original Price */}
                    <div className="flex items-center text-[7px] text-slate-400 leading-none mb-0.5">
                      <span className="text-rose-600 font-bold mr-0.5">{item.discount}%</span>
                      <span className="line-through">{formatRupiah(item.originalPrice)}</span>
                    </div>

                    {/* Rating & Sold */}
                    <div className="flex items-center gap-0.5 text-[7px] text-slate-600 font-medium mb-1">
                      <Star className="w-2 h-2 text-amber-400 fill-amber-400" />
                      <span>{item.rating}</span>
                      <span className="text-slate-300">|</span>
                      <span className="truncate">{item.soldCount}</span>
                    </div>

                    {/* Promosikan Button */}
                    <button
                      type="button"
                      id={`btn-promote-${item.id}`}
                      onClick={() => handlePromote(item)}
                      className="w-full bg-[#03ac0e] hover:bg-emerald-600 text-white text-[8px] font-extrabold py-1 rounded-md shadow-xs active:scale-95 transition-transform cursor-pointer"
                    >
                      Promosikan
                    </button>
                  </div>

                  {/* Stock/Sold Progress (Below Card) */}
                  <div className="mt-1 px-0.5">
                    <div className="flex items-center justify-between text-[7px] leading-tight">
                      <span className="text-white font-medium">Terjual Segera</span>
                      <span className="text-amber-300 font-bold">{item.percentSold}% Habis!</span>
                    </div>
                    <div className="w-full bg-black/40 rounded-full h-1 mt-0.5 overflow-hidden">
                      <div
                        className="bg-amber-400 h-full rounded-full"
                        style={{ width: `${item.percentSold}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. REKOMENDASI UNTUKMU (2-Column Grid) */}
        <section id="rekomendasi-grid-section" className="pt-1">
          {/* Section Header */}
          <div className="flex items-center gap-2 mb-2">
            <h3 className="text-xs font-black text-slate-800 tracking-tight">
              Rekomendasi Untukmu
            </h3>
            <span className="bg-emerald-50 text-emerald-600 border border-emerald-300/80 text-[9px] font-black px-1.5 py-0.2 rounded-md">
              Spesial
            </span>
          </div>

          {/* 2-Column Product Grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {filteredRecommendations.map((product) => {
              const isWishlisted = !!wishlist[product.id];
              return (
                <div
                  key={product.id}
                  id={`product-card-${product.id}`}
                  className="bg-white rounded-xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col justify-between p-2 hover:shadow-md transition-shadow"
                >
                  {/* Top: Image, Wishlist & Discount */}
                  <div>
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-slate-100 mb-1.5">
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                      {/* Wishlist Heart */}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white/80 backdrop-blur-xs flex items-center justify-center cursor-pointer shadow-xs"
                      >
                        <Heart
                          className={`w-3 h-3 ${
                            isWishlisted
                              ? 'text-rose-500 fill-rose-500'
                              : 'text-slate-400'
                          }`}
                        />
                      </button>
                      {/* Discount Badge */}
                      <div className="absolute bottom-0 right-0 bg-rose-600 text-white text-[8px] font-black px-1.5 py-0.5 rounded-tl-md shadow-xs">
                        {product.discount}% OFF
                      </div>
                    </div>

                    {/* Store badge and location */}
                    <div className="flex items-center gap-1 text-[9px] text-slate-500 mb-1">
                      <span
                        className={`font-extrabold px-1 py-0.2 rounded-2xs text-[8px] text-white ${
                          product.storeType === 'OS' ? 'bg-purple-600' : 'bg-emerald-600'
                        }`}
                      >
                        {product.storeType}
                      </span>
                      <Zap className="w-2.5 h-2.5 text-rose-500 fill-rose-500 shrink-0" />
                      <span className="truncate">{product.location}</span>
                    </div>

                    {/* Product Name (2 Lines) */}
                    <h4 className="text-[11px] font-bold text-slate-800 line-clamp-2 leading-snug mb-1">
                      {product.name}
                    </h4>

                    {/* Current Price */}
                    <div className="text-xs font-black text-slate-900 leading-tight">
                      {formatRupiah(product.price)}
                    </div>

                    {/* Strikethrough Price */}
                    <div className="flex items-center text-[9px] text-slate-400 leading-tight mt-0.5">
                      <span className="text-rose-600 font-bold mr-1">
                        {product.discount}%
                      </span>
                      <span className="line-through">
                        {formatRupiah(product.originalPrice)}
                      </span>
                    </div>

                    {/* Rating and Sold Count */}
                    <div className="flex items-center gap-1 text-[9px] text-slate-600 font-medium mt-1">
                      <div className="flex items-center text-amber-500">
                        <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400 mr-0.5" />
                        <span className="font-bold text-slate-800">{product.rating}</span>
                      </div>
                      <span className="text-slate-400 ml-auto">{product.soldCount}</span>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button
                    type="button"
                    id={`btn-recommend-promote-${product.id}`}
                    onClick={() => handlePromote(product)}
                    className="w-full bg-[#03ac0e] hover:bg-emerald-600 text-white text-[10px] font-extrabold py-1.5 rounded-lg mt-2 shadow-xs active:scale-98 transition-transform cursor-pointer"
                  >
                    Promosikan
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 5. PARTNER KAMI */}
        <PartnerSection />
      </div>

      {/* PROMOTION POPUP MODAL */}
      {promotedProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-5 max-w-sm w-full shadow-2xl text-center space-y-4 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-extrabold text-slate-900">
                Produk Berhasil Dipromosikan!
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed px-2">
                Tautan afiliasi mitra untuk <strong className="text-slate-700">{promotedProduct.name}</strong> telah aktif. Dapatkan komisi instan saat pesanan terselesaikan.
              </p>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-left space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Harga Produk:</span>
                <span className="font-bold text-slate-800">{formatRupiah(promotedProduct.price)}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">Estimasi Komisi:</span>
                <span className="font-black text-emerald-600">
                  {formatRupiah('commission' in promotedProduct ? promotedProduct.commission : Math.round(promotedProduct.price * 0.03))}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPromotedProduct(null);
                  onNavigateTab('tugas');
                }}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl cursor-pointer shadow-xs"
              >
                Buka Tab Tugas
              </button>
              <button
                type="button"
                onClick={() => setPromotedProduct(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TOAST FEEDBACK */}
      {showToast && (
        <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 bg-slate-900/90 text-white text-xs font-semibold px-4 py-2 rounded-full shadow-lg border border-slate-700 animate-in fade-in slide-in-from-bottom-2">
          {showToast}
        </div>
      )}
    </div>
  );
};
