'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db, HealthRecord } from '@/lib/db';

export default function HealthPage() {
  const router = useRouter();
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [bloodPressure, setBloodPressure] = useState('');
  const [weight, setWeight] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    try {
      const allRecords = await db.healthRecords.orderBy('date').reverse().toArray();
      setRecords(allRecords);
    } catch (error) {
      console.error('Error loading health records:', error);
    }
  };

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await db.healthRecords.add({
        date: new Date(),
        bloodPressure: bloodPressure || undefined,
        weight: weight ? parseFloat(weight) : undefined,
        notes: notes || undefined,
        synced: false,
      });

      setShowAddModal(false);
      setBloodPressure('');
      setWeight('');
      setNotes('');
      loadRecords();
    } catch (error) {
      console.error('Error adding health record:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* Header */}
      <div className="bg-gradient-to-r from-pink-500 to-red-500 text-white p-4">
        <button onClick={() => router.back()} className="mb-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-2xl font-bold mb-2">Health Tracker</h1>
        <p className="text-sm opacity-90">Monitor your health on the road</p>
      </div>

      {/* Health Tips */}
      <div className="p-4">
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-lg mb-4">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Health Tips for Drivers</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Take breaks every 2 hours</li>
            <li>• Stay hydrated - drink water regularly</li>
            <li>• Do simple stretches during breaks</li>
            <li>• Get 7-8 hours of sleep daily</li>
          </ul>
        </div>

        {/* Quick Stats */}
        {records.length > 0 && (
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="bg-white rounded-xl p-4 shadow">
              <p className="text-sm text-gray-600 mb-1">Latest BP</p>
              <p className="text-xl font-bold text-gray-800">
                {records[0].bloodPressure || 'N/A'}
              </p>
            </div>
            <div className="bg-white rounded-xl p-4 shadow">
              <p className="text-sm text-gray-600 mb-1">Latest Weight</p>
              <p className="text-xl font-bold text-gray-800">
                {records[0].weight ? `${records[0].weight} kg` : 'N/A'}
              </p>
            </div>
          </div>
        )}

        {/* Records List */}
        <h2 className="text-lg font-semibold text-gray-800 mb-3">Health Records</h2>
        <div className="space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p>No health records yet</p>
              <p className="text-sm">Start tracking your health today!</p>
            </div>
          ) : (
            records.map((record) => (
              <div key={record.id} className="bg-white rounded-xl p-4 shadow">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-500">
                    {new Date(record.date).toLocaleDateString('en-IN', {
                      weekday: 'short',
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                  {!record.synced && (
                    <span className="text-xs text-orange-500">● Pending sync</span>
                  )}
                </div>

                <div className="space-y-2">
                  {record.bloodPressure && (
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🩺</span>
                      <div>
                        <p className="text-xs text-gray-500">Blood Pressure</p>
                        <p className="font-semibold">{record.bloodPressure} mmHg</p>
                      </div>
                    </div>
                  )}

                  {record.weight && (
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">⚖️</span>
                      <div>
                        <p className="text-xs text-gray-500">Weight</p>
                        <p className="font-semibold">{record.weight} kg</p>
                      </div>
                    </div>
                  )}

                  {record.notes && (
                    <div className="flex items-start gap-2 mt-2 pt-2 border-t border-gray-100">
                      <span className="text-xl">📝</span>
                      <div>
                        <p className="text-xs text-gray-500">Notes</p>
                        <p className="text-sm text-gray-700">{record.notes}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Add Record Button */}
      <button
        onClick={() => setShowAddModal(true)}
        className="fixed bottom-24 right-6 w-16 h-16 bg-pink-500 text-white rounded-full shadow-lg flex items-center justify-center text-3xl active:scale-95 transition"
      >
        +
      </button>

      {/* Add Record Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-end z-50">
          <div className="bg-white rounded-t-3xl p-6 w-full max-h-[80vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4">Add Health Record</h2>

            <form onSubmit={handleAddRecord} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Blood Pressure (e.g., 120/80)
                </label>
                <input
                  type="text"
                  value={bloodPressure}
                  onChange={(e) => setBloodPressure(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                  placeholder="120/80"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none"
                  placeholder="70.5"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes (symptoms, activities, etc.)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none resize-none"
                  placeholder="Any health notes..."
                  rows={4}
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
                  className="flex-1 py-3 bg-pink-500 text-white rounded-lg font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
