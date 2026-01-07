"use client";

import { useState, useEffect } from "react";
import { routeAPI } from "@/lib/api";
import Navbar from "@/components/Navbar";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";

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
  const [searchOrigin, setSearchOrigin] = useState("");
  const [searchDestination, setSearchDestination] = useState("");
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    fetchSchedules();
  }, []);

  const fetchSchedules = async () => {
    setLoading(true);
    try {
      const response = await routeAPI.get("/schedules");
      const allSchedules = response.data.data;
      // Filter hanya jadwal mendatang
      const upcomingSchedules = allSchedules.filter(
        (s: Schedule) => new Date(s.departure_time) > new Date()
      );
      setSchedules(upcomingSchedules);
      setFilteredSchedules(upcomingSchedules);
    } catch (error) {
      console.error("Error fetching schedules:", error);
      toast.error("Gagal memuat jadwal");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const filtered = schedules.filter((schedule) => {
      const matchOrigin =
        !searchOrigin ||
        schedule.origin.toLowerCase().includes(searchOrigin.toLowerCase());
      const matchDestination =
        !searchDestination ||
        schedule.destination
          .toLowerCase()
          .includes(searchDestination.toLowerCase());
      return matchOrigin && matchDestination;
    });
    setFilteredSchedules(filtered);
  };

  const handleBooking = (scheduleId: number) => {
    if (!user) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
      return;
    }
    router.push(`/booking/${scheduleId}`);
  };

  // Group schedules by route
  const groupedSchedules = filteredSchedules.reduce((acc, schedule) => {
    const key = `${schedule.origin}-${schedule.destination}`;
    if (!acc[key]) {
      acc[key] = {
        origin: schedule.origin,
        destination: schedule.destination,
        schedules: [],
      };
    }
    acc[key].schedules.push(schedule);
    return acc;
  }, {} as Record<string, { origin: string; destination: string; schedules: Schedule[] }>);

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
          <form
            onSubmit={handleSearch}
            className="max-w-4xl mx-auto bg-white rounded-lg shadow-xl p-6"
          >
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Dari
                </label>
                <input
                  type="text"
                  placeholder="Kota asal"
                  value={searchOrigin}
                  onChange={(e) => setSearchOrigin(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Ke
                </label>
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
                  🔍 Cari Jadwal
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Schedules Section */}
      <div className="container mx-auto px-4 py-12">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">
          Jadwal Keberangkatan Tersedia
        </h2>

        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600 text-lg">Memuat jadwal...</p>
          </div>
        ) : Object.keys(groupedSchedules).length > 0 ? (
          <div className="space-y-8">
            {Object.entries(groupedSchedules).map(([key, group]) => (
              <div key={key} className="bg-white rounded-lg shadow-lg p-6">
                <div className="flex items-center justify-between mb-6 pb-4 border-b">
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-3xl">📍</div>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {group.origin}
                      </h3>
                    </div>
                    <div className="text-3xl text-blue-500">✈️</div>
                    <div className="text-center">
                      <div className="text-3xl">📍</div>
                      <h3 className="text-2xl font-bold text-gray-800">
                        {group.destination}
                      </h3>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">
                      {group.schedules.length} jadwal tersedia
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  {group.schedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="border-2 border-gray-200 rounded-lg p-4 hover:border-blue-500 transition"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <p className="text-lg font-bold text-gray-800">
                            {format(
                              new Date(schedule.departure_time),
                              "EEEE, d MMM yyyy",
                              { locale: id }
                            )}
                          </p>
                          <p className="text-2xl font-bold text-blue-600 mt-1">
                            {format(
                              new Date(schedule.departure_time),
                              "HH:mm",
                              { locale: id }
                            )}{" "}
                            WIB
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-green-600">
                            Rp {schedule.price.toLocaleString("id-ID")}
                          </p>
                        </div>
                      </div>

                      <div className="bg-gray-50 rounded p-3 mb-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Durasi:</span>
                          <span className="font-semibold text-gray-800">
                            {schedule.duration}
                          </span>
                        </div>
                        <div className="flex justify-between text-sm mt-1">
                          <span className="text-gray-600">Kursi tersedia:</span>
                          <span
                            className={`font-semibold ${
                              schedule.available_seats > 5
                                ? "text-green-600"
                                : "text-red-600"
                            }`}
                          >
                            {schedule.available_seats} / {schedule.total_seats}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleBooking(schedule.id)}
                        disabled={schedule.available_seats === 0}
                        className={`w-full py-3 rounded-lg font-semibold transition ${
                          schedule.available_seats === 0
                            ? "bg-gray-300 text-gray-600 cursor-not-allowed"
                            : "bg-yellow-500 hover:bg-yellow-600 text-gray-900"
                        }`}
                      >
                        {schedule.available_seats === 0
                          ? "❌ Penuh"
                          : "🎫 Pesan Sekarang"}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-white rounded-lg shadow-lg">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-gray-600 text-lg">
              Tidak ada jadwal yang ditemukan
            </p>
            <p className="text-gray-500 mt-2">Coba ubah pencarian Anda</p>
          </div>
        )}
      </div>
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
