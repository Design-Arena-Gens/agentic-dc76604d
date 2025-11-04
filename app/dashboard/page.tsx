'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { db, Transaction } from '@/lib/db';
import { syncService, SyncStatus } from '@/lib/syncService';

export default function DashboardPage() {
  const [userName, setUserName] = useState('');
  const [todayEarnings, setTodayEarnings] = useState(0);
  const [todayExpenses, setTodayExpenses] = useState(0);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(syncService.getStatus());
  const router = useRouter();

  useEffect(() => {
    loadUserData();
    loadFinancialData();

    const unsubscribe = syncService.subscribe((status) => {
      setSyncStatus(status);
    });

    // Initial sync
    syncService.syncData();

    return unsubscribe;
  }, []);

  const loadUserData = async () => {
    try {
      const user = await db.user.toCollection().first();
      if (!user) {
        router.push('/');
      } else {
        setUserName(user.name);
      }
    } catch (error) {
      console.error('Error loading user:', error);
    }
  };

  const loadFinancialData = async () => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const transactions = await db.transactions
        .where('date')
        .between(today, new Date())
        .toArray();

      const income = transactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

      const expenses = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      setTodayEarnings(income);
      setTodayExpenses(expenses);
    } catch (error) {
      console.error('Error loading financial data:', error);
    }
  };

  const features = [
    {
      title: 'SOS Help',
      icon: '🆘',
      color: 'bg-red-500',
      href: '/sos',
    },
    {
      title: 'Income & Expense',
      icon: '💰',
      color: 'bg-green-500',
      href: '/finance',
    },
    {
      title: 'Community',
      icon: '👥',
      color: 'bg-blue-500',
      href: '/community',
    },
    {
      title: 'Health',
      icon: '❤️',
      color: 'bg-pink-500',
      href: '/health',
    },
    {
      title: 'Notes',
      icon: '📝',
      color: 'bg-yellow-500',
      href: '/notes',
    },
    {
      title: 'AI Assistant',
      icon: '🤖',
      color: 'bg-purple-500',
      href: '/ai-assistant',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white p-6 rounded-b-3xl shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <div>
            <h1 className="text-2xl font-bold">Hello {userName} 👋</h1>
            <p className="text-sm opacity-90">
              {new Date().toLocaleDateString('en-IN', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <div className="text-right">
            {syncStatus.isSyncing ? (
              <span className="text-xs flex items-center gap-1">
                <span className="animate-spin">⟳</span> Syncing...
              </span>
            ) : navigator.onLine ? (
              <span className="text-xs flex items-center gap-1">
                <span className="text-green-300">●</span> Online
              </span>
            ) : (
              <span className="text-xs flex items-center gap-1">
                <span className="text-yellow-300">●</span> Offline
              </span>
            )}
          </div>
        </div>

        {/* Daily Summary */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div className="bg-white bg-opacity-20 rounded-xl p-4">
            <p className="text-xs opacity-90">Today's Earnings</p>
            <p className="text-2xl font-bold">₹{todayEarnings.toFixed(2)}</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-xl p-4">
            <p className="text-xs opacity-90">Today's Expenses</p>
            <p className="text-2xl font-bold">₹{todayExpenses.toFixed(2)}</p>
          </div>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="p-4 mt-6">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">Quick Access</h2>
        <div className="grid grid-cols-2 gap-4">
          {features.map((feature, index) => (
            <button
              key={index}
              onClick={() => router.push(feature.href)}
              className={`${feature.color} text-white rounded-2xl p-6 shadow-lg active:scale-95 transition transform`}
            >
              <div className="text-4xl mb-2">{feature.icon}</div>
              <p className="font-semibold">{feature.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-3 flex justify-around items-center shadow-lg">
        <button className="flex flex-col items-center text-primary">
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
          </svg>
          <span className="text-xs mt-1">Home</span>
        </button>
        <button
          onClick={() => router.push('/community')}
          className="flex flex-col items-center text-gray-600"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5c-1.66 0-3 1.34-3 3s1.34 3 3 3zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5C6.34 5 5 6.34 5 8s1.34 3 3 3zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5z"/>
          </svg>
          <span className="text-xs mt-1">Community</span>
        </button>
        <button
          onClick={() => router.push('/finance')}
          className="flex flex-col items-center text-gray-600"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
          </svg>
          <span className="text-xs mt-1">Earnings</span>
        </button>
        <button
          onClick={() => router.push('/health')}
          className="flex flex-col items-center text-gray-600"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
          </svg>
          <span className="text-xs mt-1">Health</span>
        </button>
        <button
          onClick={() => router.push('/profile')}
          className="flex flex-col items-center text-gray-600"
        >
          <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
          </svg>
          <span className="text-xs mt-1">Profile</span>
        </button>
      </div>
    </div>
  );
}
