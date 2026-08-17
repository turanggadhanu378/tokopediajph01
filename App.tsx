import React, { useState, useEffect, useRef } from 'react';
import { AppScreen, MainTab, UserAccount, TransactionRecord, AppNotification } from './types';
import { LoginScreen } from './components/LoginScreen';
import { RegisterScreen } from './components/RegisterScreen';
import { SuccessModal } from './components/SuccessModal';
import { AccountScreen } from './components/AccountScreen';
import { TaskScreen } from './components/TaskScreen';
import { HomeScreen } from './components/HomeScreen';
import { TransactionScreen } from './components/TransactionScreen';
import { BottomNav } from './components/BottomNav';
import { TaskExecutionModal } from './components/TaskExecutionModal';
import { WithdrawModal } from './components/WithdrawModal';
import { DepositModal } from './components/DepositModal';
import { BankEditModal } from './components/BankEditModal';
import { CustomerServiceModal } from './components/CustomerServiceModal';
import { ChangePasswordModal } from './components/ChangePasswordModal';
import { NotificationModal } from './components/NotificationModal';
import { playTokopediaLoginSound, playPopupNotification } from './utils/audio';

const cleanDefaultUser: UserAccount = {
  username: '',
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
  memberSince: '2026-08-16',
};

export default function App() {
  // Starts on Login screen matching Image 1
  const [screen, setScreen] = useState<AppScreen>('login');
  const [currentTab, setCurrentTab] = useState<MainTab>('beranda');

  // Interactive Modals
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [isWithdrawOpen, setIsWithdrawOpen] = useState(false);
  const [isDepositOpen, setIsDepositOpen] = useState(false);
  const [isBankEditOpen, setIsBankEditOpen] = useState(false);
  const [isCsOpen, setIsCsOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);

  // User State controlled & backed up by Backend
  const [user, setUser] = useState<UserAccount>(cleanDefaultUser);

  // Transaction history controlled & backed up by Backend
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);

  // Notifications State & Unread Counter
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const prevUnreadCountRef = useRef<number>(0);

  const fetchNotifications = async (triggerSoundOnNew: boolean = false) => {
    try {
      const res = await fetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.notifications)) {
          setNotifications(data.notifications);
          const unread = data.notifications.filter((n: AppNotification) => !n.isRead).length;
          if (triggerSoundOnNew && unread > prevUnreadCountRef.current) {
            playPopupNotification();
          }
          prevUnreadCountRef.current = unread;
        }
      }
    } catch {
      // ignore
    }
  };

  // Synchronize state with Backend on load
  useEffect(() => {
    async function syncBackendData() {
      try {
        const [userRes, txRes, notifRes] = await Promise.all([
          fetch('/api/user'),
          fetch('/api/transactions'),
          fetch('/api/notifications'),
        ]);

        if (userRes.ok) {
          const userData = await userRes.json();
          if (userData?.user && userData.user.username) {
            setUser(userData.user);
            setScreen('main');
          } else {
            // No registered session -> stay on login screen
            setScreen('login');
          }
        }

        if (txRes.ok) {
          const txData = await txRes.json();
          if (Array.isArray(txData?.transactions)) {
            setTransactions(txData.transactions);
          }
        }

        if (notifRes.ok) {
          const notifData = await notifRes.json();
          if (Array.isArray(notifData?.notifications)) {
            setNotifications(notifData.notifications);
            prevUnreadCountRef.current = notifData.notifications.filter((n: AppNotification) => !n.isRead).length;
          }
        }
      } catch (err) {
        console.warn('Backend sync failed, running clean in local memory:', err);
      }
    }

    syncBackendData();
  }, []);

  // Auth Handlers with Backend persistence & backup
  const handleLogin = async (username: string, password?: string) => {
    // Mainkan sound notifikasi resmi Tokopedia saat pelanggan masuk / login
    playTokopediaLoginSound();

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
      } else {
        setUser((prev) => ({ ...prev, username: username.trim().toUpperCase(), isOnline: true }));
      }
      const [txRes, notifRes] = await Promise.all([
        fetch('/api/transactions'),
        fetch('/api/notifications'),
      ]);
      if (txRes.ok) {
        const txData = await txRes.json();
        if (txData.transactions) setTransactions(txData.transactions);
      }
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        if (notifData.notifications) setNotifications(notifData.notifications);
      }
    } catch {
      setUser((prev) => ({ ...prev, username: username.trim().toUpperCase(), isOnline: true }));
    }
    setScreen('main');
    setCurrentTab('beranda');
  };

  const handleRegister = async (data: {
    invitationCode: string;
    username: string;
    password?: string;
    withdrawalPin: string;
  }) => {
    // Mainkan sound notifikasi resmi Tokopedia saat pendaftaran selesai & masuk
    playTokopediaLoginSound();

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        const resData = await res.json();
        if (resData.user) setUser(resData.user);
        // re-fetch transactions & notifications
        const [txRes, notifRes] = await Promise.all([
          fetch('/api/transactions'),
          fetch('/api/notifications'),
        ]);
        if (txRes.ok) {
          const txData = await txRes.json();
          if (txData.transactions) setTransactions(txData.transactions);
        }
        if (notifRes.ok) {
          const notifData = await notifRes.json();
          if (notifData.notifications) setNotifications(notifData.notifications);
        }
      } else {
        setUser({
          ...cleanDefaultUser,
          username: data.username.trim().toUpperCase(),
          referralCode: data.invitationCode.trim().toUpperCase() || 'ETOPED',
          withdrawalPin: data.withdrawalPin,
          hasWithdrawalPin: true,
          saldo: 30000,
          totalKomisi: 0,
          tugasSelesai: 0,
          bankName: '',
          accountNumber: '',
          accountHolder: '',
        });
      }
    } catch {
      setUser({
        ...cleanDefaultUser,
        username: data.username.trim().toUpperCase(),
        referralCode: data.invitationCode.trim().toUpperCase() || 'ETOPED',
        withdrawalPin: data.withdrawalPin,
        hasWithdrawalPin: true,
        saldo: 30000,
        totalKomisi: 0,
        tugasSelesai: 0,
        bankName: '',
        accountNumber: '',
        accountHolder: '',
      });
    }
    setScreen('register-success');
  };

  const handleSuccessContinue = () => {
    setScreen('main');
    setCurrentTab('beranda');
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (e) {
      console.warn(e);
    }
    setUser(cleanDefaultUser);
    setTransactions([]);
    setNotifications([]);
    setScreen('login');
  };

  // Transaction & Task Handlers with Backend persistence & backup
  const handleTaskCompleted = async (commission: number, orderValue: number) => {
    try {
      const res = await fetch('/api/tasks/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commission, orderValue }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        if (data.transaction) setTransactions((prev) => [data.transaction, ...prev]);
        fetchNotifications(true);
        return;
      }
    } catch (e) {
      console.warn(e);
    }

    // Client fallback if offline
    setUser((prev) => ({
      ...prev,
      saldo: prev.saldo + commission,
      totalKomisi: prev.totalKomisi + commission,
      tugasSelesai: prev.tugasSelesai + 1,
    }));
    setTransactions((prev) => [
      {
        id: `tx-task-${Date.now()}`,
        type: 'commission',
        title: 'Komisi Tugas Pesanan Merchant',
        amount: commission,
        status: 'sukses',
        date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    fetchNotifications(true);
  };

  const handleWithdrawSuccess = async (amount: number) => {
    try {
      const res = await fetch('/api/wallet/withdraw', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, pin: user.withdrawalPin }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        if (data.transaction) setTransactions((prev) => [data.transaction, ...prev]);
        fetchNotifications(true);
        return;
      }
    } catch (e) {
      console.warn(e);
    }

    // Client fallback
    setUser((prev) => ({
      ...prev,
      saldo: prev.saldo - amount,
    }));
    setTransactions((prev) => [
      {
        id: `tx-wd-${Date.now()}`,
        type: 'withdrawal',
        title: `Penarikan ke ${user.bankName || 'Rekening Bank'}`,
        amount: amount,
        status: 'proses',
        date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    fetchNotifications(true);
  };

  const handleDepositSuccess = async (amount: number) => {
    try {
      const res = await fetch('/api/wallet/deposit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        if (data.transaction) setTransactions((prev) => [data.transaction, ...prev]);
        fetchNotifications(true);
        return;
      }
    } catch (e) {
      console.warn(e);
    }

    // Client fallback
    setUser((prev) => ({
      ...prev,
      saldo: prev.saldo + amount,
    }));
    setTransactions((prev) => [
      {
        id: `tx-dep-${Date.now()}`,
        type: 'deposit',
        title: 'Isi Ulang Saldo Akun Instan',
        amount: amount,
        status: 'sukses',
        date: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
      },
      ...prev,
    ]);
    fetchNotifications(true);
  };

  const handleSaveBank = async (
    bankName: string,
    accountNumber: string,
    accountHolder: string,
    phoneNumber?: string
  ) => {
    try {
      const res = await fetch('/api/user/bank', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bankName, accountNumber, accountHolder, phoneNumber }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) setUser(data.user);
        return;
      }
    } catch (e) {
      console.warn(e);
    }

    setUser((prev) => ({
      ...prev,
      bankName,
      accountNumber,
      accountHolder,
      ...(phoneNumber !== undefined ? { phoneNumber } : {}),
    }));
  };

  const handleMarkAllNotificationsAsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    prevUnreadCountRef.current = 0;
    try {
      await fetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // ignore
    }
  };

  const handlePromoteProduct = (_productTitle: string, _commission: number) => {
    // Tombol promosikan di beranda hanya mengarahkan pelanggan ke tab Tugas tanpa mengubah saldo sebelum tugas diselesaikan
    setCurrentTab('tugas');
  };

  const unreadNotificationCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-0 sm:py-6 sm:px-4 font-sans antialiased text-slate-800">
      {/* Mobile Device Canvas Frame with crisp, professional border */}
      <main className="w-full max-w-md bg-white border-x sm:border border-slate-300/80 sm:rounded-[32px] shadow-xl min-h-screen sm:min-h-[760px] relative overflow-hidden flex flex-col justify-start">
        {/* Screen 2: Register (Default First Screen) */}
        {screen === 'register' && (
          <RegisterScreen
            onRegister={handleRegister}
            onNavigateToLogin={() => setScreen('login')}
          />
        )}

        {/* Screen 1: Login */}
        {screen === 'login' && (
          <LoginScreen
            onLogin={handleLogin}
            onNavigateToRegister={() => setScreen('register')}
          />
        )}

        {/* Screen 3: Register Success */}
        {screen === 'register-success' && (
          <SuccessModal
            username={user.username || 'PENGGUNA BARU'}
            referralCode={user.referralCode || 'ETOPED'}
            onContinue={handleSuccessContinue}
          />
        )}

        {/* Main Application (Tabs: Beranda, Tugas, Transaksi, Akun) */}
        {screen === 'main' && (
          <div className="flex-1 flex flex-col">
            {currentTab === 'beranda' && (
              <HomeScreen
                user={user}
                onNavigateTab={(tab) => setCurrentTab(tab)}
                onOpenDeposit={() => setIsDepositOpen(true)}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
                onPromoteProduct={handlePromoteProduct}
              />
            )}

            {/* Screen 5: Tugas */}
            {currentTab === 'tugas' && (
              <TaskScreen
                user={user}
                onOpenDeposit={() => setIsDepositOpen(true)}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
                onStartTask={() => setIsTaskModalOpen(true)}
              />
            )}

            {currentTab === 'transaksi' && (
              <TransactionScreen transactions={transactions} />
            )}

            {/* Screen 4: Akun */}
            {currentTab === 'akun' && (
              <AccountScreen
                user={user}
                onOpenBank={() => setIsBankEditOpen(true)}
                onOpenWithdraw={() => setIsWithdrawOpen(true)}
                onOpenDeposit={() => setIsDepositOpen(true)}
                onOpenHelp={() => setIsCsOpen(true)}
                onOpenTransactions={() => setCurrentTab('transaksi')}
                onOpenChangePassword={() => setIsChangePasswordOpen(true)}
                onLogout={handleLogout}
                unreadNotificationCount={unreadNotificationCount}
                onOpenNotifications={() => setIsNotificationOpen(true)}
              />
            )}

            {/* Fixed Bottom Navigation */}
            <BottomNav
              currentTab={currentTab}
              onTabChange={(tab) => setCurrentTab(tab)}
              unreadNotificationCount={unreadNotificationCount}
            />
          </div>
        )}

        {/* Interactive Modals */}
        <TaskExecutionModal
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            fetchNotifications(true);
          }}
          onTaskCompleted={handleTaskCompleted}
          userBalance={user.saldo}
        />

        <WithdrawModal
          isOpen={isWithdrawOpen}
          onClose={() => setIsWithdrawOpen(false)}
          user={user}
          onWithdrawSuccess={handleWithdrawSuccess}
          onOpenBank={() => setIsBankEditOpen(true)}
        />

        <DepositModal
          isOpen={isDepositOpen}
          onClose={() => setIsDepositOpen(false)}
          onDepositSuccess={handleDepositSuccess}
        />

        <BankEditModal
          isOpen={isBankEditOpen}
          onClose={() => setIsBankEditOpen(false)}
          user={user}
          onSaveBank={handleSaveBank}
        />

        <ChangePasswordModal
          isOpen={isChangePasswordOpen}
          onClose={() => setIsChangePasswordOpen(false)}
          user={user}
          onSuccessUpdate={(updatedUser) => setUser(updatedUser)}
        />

        <CustomerServiceModal
          isOpen={isCsOpen}
          onClose={() => setIsCsOpen(false)}
          username={user.username || 'PENGGUNA'}
        />

        <NotificationModal
          isOpen={isNotificationOpen}
          onClose={() => setIsNotificationOpen(false)}
          notifications={notifications}
          onMarkAllAsRead={handleMarkAllNotificationsAsRead}
        />
      </main>
    </div>
  );
}

