"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { routeAPI, bookingAPI } from "@/lib/api";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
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

function BookingPage() {
  const params = useParams();
  const scheduleId = params.id;
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [passengerName, setPassengerName] = useState("");
  const [passengerPhone, setPassengerPhone] = useState("");
  const [seats, setSeats] = useState(1);
  const [loading, setLoading] = useState(false);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !authLoading) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
      return;
    }
    if (user && scheduleId) {
      fetchSchedule();
    }
  }, [user, authLoading, scheduleId]);

  const fetchSchedule = async () => {
    try {
      const response = await routeAPI.get(`/schedules/${scheduleId}`);
      setSchedule(response.data.data);
    } catch (error) {
      console.error("Error fetching schedule:", error);
      toast.error("Gagal memuat jadwal");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await bookingAPI.post("/bookings", {
        schedule_id: scheduleId,
        passenger_name: passengerName,
        passenger_phone: passengerPhone,
        seats: seats,
      });

      toast.success("Booking berhasil!");
      router.push("/bookings");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Booking gagal");
    } finally {
      setLoading(false);
    }
  };

  if (!schedule) {
    return (
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Navbar />
          <div className="container mx-auto px-4 py-12 text-center">
            <p className="text-gray-600">Memuat data...</p>
          </div>
        </div>
      </AuthProvider>
    );
  }

  const totalPrice = schedule.price * seats;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-3xl font-bold mb-8 text-gray-800">
            Form Pemesanan
          </h1>

          <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold mb-4 text-gray-800">
              Detail Perjalanan
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Rute:</span>
                <span className="font-semibold text-gray-800">
                  {schedule.origin} → {schedule.destination}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Tanggal:</span>
                <span className="font-semibold text-gray-800">
                  {format(
                    new Date(schedule.departure_time),
                    "EEEE, d MMMM yyyy",
                    { locale: id }
                  )}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Jam Keberangkatan:</span>
                <span className="font-semibold text-gray-800">
                  {format(new Date(schedule.departure_time), "HH:mm", {
                    locale: id,
                  })}{" "}
                  WIB
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Durasi:</span>
                <span className="font-semibold text-gray-800">
                  {schedule.duration}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Harga per kursi:</span>
                <span className="font-semibold text-gray-800">
                  Rp {schedule.price.toLocaleString("id-ID")}
                </span>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-lg shadow-lg p-6"
          >
            <h2 className="text-xl font-bold mb-6 text-gray-800">
              Data Penumpang
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Nama Penumpang
                </label>
                <input
                  type="text"
                  value={passengerName}
                  onChange={(e) => setPassengerName(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="Nama lengkap sesuai identitas"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Nomor Telepon
                </label>
                <input
                  type="tel"
                  value={passengerPhone}
                  onChange={(e) => setPassengerPhone(e.target.value)}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="081234567890"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Jumlah Kursi
                </label>
                <input
                  type="number"
                  value={seats}
                  onChange={(e) => setSeats(parseInt(e.target.value))}
                  min={1}
                  max={schedule.available_seats}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
                <p className="text-sm text-gray-600 mt-1">
                  Tersedia: {schedule.available_seats} kursi
                </p>
              </div>

              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-gray-800">
                    Total Harga:
                  </span>
                  <span className="text-2xl font-bold text-blue-600">
                    Rp {totalPrice.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-4 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400"
                >
                  {loading ? "Memproses..." : "Konfirmasi Booking"}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default function Booking() {
  return (
    <AuthProvider>
      <BookingPage />
    </AuthProvider>
  );
}
