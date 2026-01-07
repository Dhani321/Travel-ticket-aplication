'use client';

import { useState, useEffect } from 'react';
import { routeAPI } from '@/lib/api';
import Navbar from '@/components/Navbar';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { format } from 'date-fns';
import { id } from 'date-fns/locale';

interface Schedule {
  id: number;
  route_id: number;
  departure_time: string;
  total_seats: number;
  available_seats: number;
  origin: string;
  destination: string;
  price: number;
  duration: string;
}

function HomePage() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [filteredSchedules, setFilteredSchedules] = useState<Schedule[]>([]);
  const [searchOrigin, setSearchOrigin] = useState('');
  const [searchDestination, setSearchDestination] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const response = await routeAPI.get('/schedules');
      const allSchedules = response.data.data;
      // Filter hanya jadwal mendatang
      const upcomingSchedules = allSchedules.filter((s: Schedule) => 
        new Date(s.departure_time) > new Date()
      );
      setSchedules(upcomingSchedules);
      setFilteredSchedules(upcomingSchedules);
    } catch (error) {
      console.error('Error fetching schedules:', error);
      toast.error('Gagal memuat jadwal');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const filtered = schedules.filter(schedule => {
      const matchOrigin = !searchOrigin || schedule.origin.toLowerCase().includes(searchOrigin.toLowerCase());
      const matchDestination = !searchDestination || schedule.destination.toLowerCase().includes(searchDestination.toLowerCase());
      return matchOrigin && matchDestination;
    });
    setFilteredSchedules(filtered);
  };

  const handleBooking = (scheduleId: number) => {
    if (!user) {
      toast.error('Silakan login terlebih dahulu');
      router.push('/login');
      return;
    }
    router.push(`/booking/${scheduleId}`);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchRoutes();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20">
        <div className="container mx-auto px-4">
          <h1 className="text-5xl font-bold mb-4 text-center">
            Pesan Tiket Travel Anda
          </h1>
          <p className="text-xl text-center mb-8">
            Perjalanan nyaman ke seluruh Indonesia
          </p>
          
          {/* Search Form */}
          <form onSubmit={handleSearch} className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6">
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Dari</label>
                <input
                  type="text"
                  placeholder="Kota asal"
                  value={searchOrigin}
                  onChange={(e) => setSearchOrigin(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">Ke</label>
                <input
                  type="text"
                  placeholder="Kota tujuan"
                  value={searchDestination}
                  onChange={(e) => setSearchDestination(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full bg-yellow-500 hover:bg-yellow-600 text-gray-900 font-bold py-3 px-6 rounded-lg transition"
                >
                  🔍 Cari Rute
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Routes Section */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">Rute Tersedia</h2>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {routes.map((route) => (
            <div
              key={route.id}
              className="bg-white rounded-lg shadow-lg hover:shadow-xl transition p-6 border-2 border-transparent hover:border-blue-500"
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{route.origin}</h3>
                  <p className="text-gray-600">→ {route.destination}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-blue-600">
                    Rp {route.price.toLocaleString('id-ID')}
                  </p>
                  <p className="text-sm text-gray-600">per orang</p>
                </div>
              </div>
              
              <div className="mb-4">
                <p className="text-gray-700">
                  ⏱️ Durasi: <span className="font-semibold">{route.duration}</span>
                </p>
                {route.description && (
                  <p className="text-gray-600 text-sm mt-2">{route.description}</p>
                )}
              </div>
              
              <button
                onClick={() => fetchSchedules(route.id)}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition"
              >
                Lihat Jadwal
              </button>
            </div>
          ))}
        </div>

        {routes.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">Tidak ada rute yang ditemukan</p>
          </div>
        )}
      </div>

      {/* Schedules Modal/Section */}
      {selectedRoute && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-2xl font-bold text-gray-800">Jadwal Keberangkatan</h3>
              <button
                onClick={() => {
                  setSelectedRoute(null);
                  setSchedules([]);
                }}
                className="text-gray-600 hover:text-gray-900 text-2xl"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              {loading ? (
                <div className="text-center py-12">
                  <p className="text-gray-600">Memuat jadwal...</p>
                </div>
              ) : schedules.length > 0 ? (
                <div className="space-y-4">
                  {schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="border rounded-lg p-4 hover:border-blue-500 transition"
                    >
                      <div className="flex justify-between items-center">
                        <div className="flex-1">
                          <p className="text-lg font-bold text-gray-800">
                            {format(new Date(schedule.departure_time), 'EEEE, d MMMM yyyy', { locale: id })}
                          </p>
                          <p className="text-gray-600">
                            Keberangkatan: {format(new Date(schedule.departure_time), 'HH:mm', { locale: id })} WIB
                          </p>
                          <p className="text-sm text-gray-600 mt-2">
                            Kursi tersedia: <span className="font-semibold text-green-600">{schedule.available_seats}</span> / {schedule.total_seats}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-blue-600 mb-2">
                            Rp {schedule.price.toLocaleString('id-ID')}
                          </p>
                          <button
                            onClick={() => handleBooking(schedule.id)}
                            disabled={schedule.available_seats === 0}
                            className={`px-6 py-2 rounded-lg font-semibold transition ${
                              schedule.available_seats === 0
                                ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                                : 'bg-yellow-500 hover:bg-yellow-600 text-gray-900'
                            }`}
                          >
                            {schedule.available_seats === 0 ? 'Penuh' : 'Pesan Sekarang'}
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-600">Tidak ada jadwal tersedia</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function Home() {
  return (
    <AuthProvider>
      <HomePage />
    </AuthProvider>
  );
}
