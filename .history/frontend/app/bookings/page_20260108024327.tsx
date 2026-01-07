"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { bookingAPI } from "@/lib/api";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface Booking {
  id: number;
  booking_code: string;
  passenger_name: string;
  passenger_phone: string;
  seats: number;
  total_price: number;
  status: string;
  departure_time: string;
  origin: string;
  destination: string;
  price: number;
  duration: string;
  created_at: string;
}

function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !authLoading) {
      toast.error("Silakan login terlebih dahulu");
      router.push("/login");
      return;
    }
    if (user) {
      fetchBookings();
    }
  }, [user, authLoading]);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.get("/bookings/my-bookings");
      setBookings(response.data.data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Gagal memuat booking");
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId: number) => {
    if (!confirm("Apakah Anda yakin ingin membatalkan booking ini?")) {
      return;
    }

    try {
      await bookingAPI.put(`/bookings/${bookingId}`, { status: "cancelled" });
      toast.success("Booking berhasil dibatalkan");
      fetchBookings();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal membatalkan booking");
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Menunggu Konfirmasi";
      case "confirmed":
        return "Dikonfirmasi";
      case "cancelled":
        return "Dibatalkan";
      default:
        return status;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-gray-600">Memuat data booking...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold mb-8 text-gray-800">Booking Saya</h1>

        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🎫</div>
            <p className="text-gray-600 text-lg mb-6">
              Anda belum memiliki booking
            </p>
            <button
              onClick={() => router.push("/")}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition"
            >
              Cari Tiket Sekarang
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      {booking.origin} → {booking.destination}
                    </h3>
                    <p className="text-gray-600">
                      Kode Booking:{" "}
                      <span className="font-mono font-semibold">
                        {booking.booking_code}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(
                      booking.status
                    )}`}
                  >
                    {getStatusText(booking.status)}
                  </span>
                </div>

                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-gray-600 text-sm">
                      Tanggal Keberangkatan
                    </p>
                    <p className="font-semibold text-gray-800">
                      {format(
                        new Date(booking.departure_time),
                        "EEEE, d MMMM yyyy",
                        { locale: id }
                      )}
                    </p>
                    <p className="font-semibold text-gray-800">
                      {format(new Date(booking.departure_time), "HH:mm", {
                        locale: id,
                      })}{" "}
                      WIB
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm">Nama Penumpang</p>
                    <p className="font-semibold text-gray-800">
                      {booking.passenger_name}
                    </p>
                    <p className="text-gray-600">{booking.passenger_phone}</p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm">Jumlah Kursi</p>
                    <p className="font-semibold text-gray-800">
                      {booking.seats} kursi
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm">Total Harga</p>
                    <p className="text-2xl font-bold text-blue-600">
                      Rp {booking.total_price.toLocaleString("id-ID")}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                  <p className="text-sm text-gray-600">
                    Dibuat:{" "}
                    {format(new Date(booking.created_at), "d MMMM yyyy HH:mm", {
                      locale: id,
                    })}
                  </p>

                  {booking.status === "pending" && (
                    <button
                      onClick={() => handleCancelBooking(booking.id)}
                      className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition"
                    >
                      Batalkan Booking
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function Bookings() {
  return (
    <AuthProvider>
      <BookingsPage />
    </AuthProvider>
  );
}
