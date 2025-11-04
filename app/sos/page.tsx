'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/lib/db';

export default function SOSPage() {
  const router = useRouter();
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [emergencyActivated, setEmergencyActivated] = useState(false);
  const [nearbyDrivers, setNearbyDrivers] = useState([
    { name: 'Rajesh Kumar', distance: '0.5 km', phone: '+91 98765 43210' },
    { name: 'Amit Singh', distance: '1.2 km', phone: '+91 98765 43211' },
    { name: 'Suresh Yadav', distance: '2.1 km', phone: '+91 98765 43212' },
  ]);

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.error('Error getting location:', error);
        }
      );
    }
  };

  const handleSOSPress = async () => {
    setEmergencyActivated(true);

    // In production, this would:
    // 1. Send alert to emergency contacts
    // 2. Share location with nearby drivers
    // 3. Notify emergency services if configured

    // Simulate emergency response
    setTimeout(() => {
      alert('Emergency alert sent to nearby drivers and emergency contacts!');
    }, 500);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-red-500 text-white p-4 flex items-center">
        <button onClick={() => router.back()} className="mr-4">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <h1 className="text-xl font-bold">SOS Emergency</h1>
      </div>

      <div className="p-4 space-y-6">
        {/* Emergency Button */}
        <div className="bg-white rounded-2xl p-8 shadow-lg text-center">
          <button
            onClick={handleSOSPress}
            className={`w-40 h-40 mx-auto rounded-full shadow-2xl transition transform active:scale-95 ${
              emergencyActivated
                ? 'bg-orange-500 animate-pulse'
                : 'bg-red-500 hover:bg-red-600'
            }`}
          >
            <div className="text-white">
              <div className="text-6xl font-bold">SOS</div>
              <div className="text-sm mt-2">
                {emergencyActivated ? 'Alert Sent!' : 'Press for Help'}
              </div>
            </div>
          </button>
          <p className="text-gray-600 mt-4 text-sm">
            Press and hold to send emergency alert to nearby drivers and your emergency contacts
          </p>
        </div>

        {/* Location Map Placeholder */}
        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <h2 className="font-semibold text-gray-800 mb-3">Your Location</h2>
          <div className="bg-gray-200 rounded-xl h-48 flex items-center justify-center">
            {location ? (
              <div className="text-center">
                <svg
                  className="w-12 h-12 text-red-500 mx-auto mb-2"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" />
                </svg>
                <p className="text-sm text-gray-600">
                  Lat: {location.lat.toFixed(4)}, Lng: {location.lng.toFixed(4)}
                </p>
                <button
                  onClick={() => {
                    const url = `https://www.google.com/maps?q=${location.lat},${location.lng}`;
                    window.open(url, '_blank');
                  }}
                  className="mt-2 text-blue-500 text-sm underline"
                >
                  Open in Google Maps
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto"></div>
                <p className="text-sm text-gray-600 mt-2">Getting your location...</p>
              </div>
            )}
          </div>
        </div>

        {/* Nearby Drivers */}
        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <h2 className="font-semibold text-gray-800 mb-3">Nearby Drivers</h2>
          <div className="space-y-3">
            {nearbyDrivers.map((driver, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                    {driver.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-800">{driver.name}</p>
                    <p className="text-sm text-gray-500">{driver.distance} away</p>
                  </div>
                </div>
                <a
                  href={`tel:${driver.phone}`}
                  className="bg-green-500 text-white px-4 py-2 rounded-lg text-sm font-medium active:scale-95 transition"
                >
                  Call
                </a>
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Contacts */}
        <div className="bg-white rounded-2xl p-4 shadow-lg">
          <div className="flex justify-between items-center mb-3">
            <h2 className="font-semibold text-gray-800">Emergency Contacts</h2>
            <button className="text-blue-500 text-sm font-medium">+ Add</button>
          </div>
          <div className="space-y-2">
            <a
              href="tel:100"
              className="flex items-center justify-between p-3 bg-red-50 rounded-xl"
            >
              <span className="font-medium">Police (100)</span>
              <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
              </svg>
            </a>
            <a
              href="tel:108"
              className="flex items-center justify-between p-3 bg-red-50 rounded-xl"
            >
              <span className="font-medium">Ambulance (108)</span>
              <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 24 24">
                <path d="M20.01 15.38c-1.23 0-2.42-.2-3.53-.56-.35-.12-.74-.03-1.01.24l-1.57 1.97c-2.83-1.35-5.48-3.9-6.89-6.83l1.95-1.66c.27-.28.35-.67.24-1.02-.37-1.11-.56-2.3-.56-3.53 0-.54-.45-.99-.99-.99H4.19C3.65 3 3 3.24 3 3.99 3 13.28 10.73 21 20.01 21c.71 0 .99-.63.99-1.18v-3.45c0-.54-.45-.99-.99-.99z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
