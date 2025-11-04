'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, Transaction } from '@/lib/db';

export default function FinancePage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [transactionType, setTransactionType] = useState<'income' | 'expense'>('income');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState<'all' | 'income' | 'expense'>('all');

  const incomeCategories = ['Trip Fare', 'Bonus', 'Tips', 'Other'];
  const expenseCategories = ['Fuel', 'Maintenance', 'Food', 'Toll', 'Parking', 'Other'];

  useEffect(() => {
    loadTransactions();
  }, [filter]);

  const loadTransactions = async () => {
    try {
      let query = db.transactions.orderBy('date').reverse();

      if (filter !== 'all') {
        const allTransactions = await query.toArray();
        setTransactions(allTransactions.filter(t => t.type === filter));
      } else {
        setTransactions(await query.toArray());
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    }
  };

  const handleAddTransaction = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !category) return;

    try {
      await db.transactions.add({
        type: transactionType,
        amount: parseFloat(amount),
        category,
        description,
        date: new Date(),
        synced: false,
      });

      setShowAddModal(false);
      setAmount('');
      setCategory('');
      setDescription('');
      loadTransactions();
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-500 to-blue-500 text-white p-4">
        <button onClick={() => router.back()} className="mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold mb-4">Income & Expense</h1>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white bg-opacity-20 rounded-xl p-4">
            <p className="text-xs opacity-90">Total Income</p>
            <p className="text-2xl font-bold">₹{totalIncome.toFixed(2)}</p>
          </div>
          <div className="bg-white bg-opacity-20 rounded-xl p-4">
            <p className="text-xs opacity-90">Total Expenses</p>
            <p className="text-2xl font-bold">₹{totalExpenses.toFixed(2)}</p>
          </div>
        </div>

        <div className="bg-white bg-opacity-20 rounded-xl p-4 mt-4">
          <p className="text-xs opacity-90">Net Balance</p>
          <p className="text-3xl font-bold">₹{(totalIncome - totalExpenses).toFixed(2)}</p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 p-4 bg-white border-b">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'all' ? 'bg-blue-500 text-white' : 'bg-gray-100 text-gray-600'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('income')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'income' ? 'bg-green-500 text-white' : 'bg-gray-100 text-gray-600'
          }`}
        >
          Income
        </button>
        <button
          onClick={() => setFilter('expense')}
          className={`px-4 py-2 rounded-lg font-medium ${
            filter === 'expense' ? 'bg-red-500 text-white' : 'bg-gray-100 text-gray-600'
          }`}
        >
          Expenses
        </button>
      </div>

      {/* Transactions List */}
      <div className="p-4 space-y-3">
        {transactions.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <p>No transactions yet</p>
            <p className="text-sm">Tap + to add your first transaction</p>
          </div>
        ) : (
          transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="bg-white rounded-xl p-4 shadow flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    transaction.type === 'income' ? 'bg-green-100' : 'bg-red-100'
                  }`}
                >
                  <span className="text-2xl">
                    {transaction.type === 'income' ? '💰' : '💸'}
                  </span>
                </div>
                <div>
                  <p className="font-semibold text-gray-800">{transaction.category}</p>
                  <p className="text-sm text-gray-500">{transaction.description}</p>
                  <p className="text-xs text-gray-400">
                    {new Date(transaction.date).toLocaleDateString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p
                  className={`text-lg font-bold ${
                    transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {transaction.type === 'income' ? '+' : '-'}₹{transaction.amount.toFixed(2)}
                </p>
                {!transaction.synced && (
                  <span className="text-xs text-orange-500">● Pending sync</span>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-green-500 text-white rounded-full shadow-lg flex items-center justify-center text-3xl active:scale-95 transition"
      >
        +
      </button>

      {/* Add Transaction Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div className="bg-white rounded-t-3xl p-6 w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Add Transaction</h2>

            <form onSubmit={handleAddTransaction} className="space-y-4">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTransactionType('income')}
                  className={`flex-1 py-3 rounded-lg font-medium ${
                    transactionType === 'income'
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  Income
                </button>
                <button
                  type="button"
                  onClick={() => setTransactionType('expense')}
                  className={`flex-1 py-3 rounded-lg font-medium ${
                    transactionType === 'expense'
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-600'
                  }`}
                >
                  Expense
                </button>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="0.00"
                  required
                  step="0.01"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  required
                >
                  <option value="">Select category</option>
                  {(transactionType === 'income' ? incomeCategories : expenseCategories).map(
                    (cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    )
                  )}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  placeholder="Add details..."
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-3 bg-blue-500 text-white rounded-lg font-medium"
                >
                  Add
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
