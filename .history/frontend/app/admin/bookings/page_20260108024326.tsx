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
  user_name: string;
  user_email: string;
  created_at: string;
}

function AdminBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !authLoading) {
      toast.error("Akses ditolak");
      router.push("/login");
      return;
    }
    if (user && user.role !== "admin") {
      toast.error("Hanya admin yang dapat mengakses halaman ini");
      router.push("/");
      return;
    }
    if (user && user.role === "admin") {
      fetchBookings();
    }
  }, [user, authLoading]);

  const fetchBookings = async () => {
    try {
      const params = filterStatus !== "all" ? { status: filterStatus } : {};
      const response = await bookingAPI.get("/bookings", { params });
      setBookings(response.data.data);
    } catch (error) {
      console.error("Error fetching bookings:", error);
      toast.error("Gagal memuat booking");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.role === "admin") {
      fetchBookings();
    }
  }, [filterStatus]);

  const handleUpdateStatus = async (bookingId: number, newStatus: string) => {
    const statusText = newStatus === "confirmed" ? "menyetujui" : "membatalkan";
    if (!confirm(`Apakah Anda yakin ingin ${statusText} booking ini?`)) {
      return;
    }

    try {
      await bookingAPI.put(`/bookings/${bookingId}`, { status: newStatus });
      toast.success(
        `Booking berhasil ${
          newStatus === "confirmed" ? "disetujui" : "dibatalkan"
        }`
      );
      fetchBookings();
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Gagal mengubah status booking"
      );
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-300";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "⏳ Menunggu Persetujuan";
      case "confirmed":
        return "✅ Disetujui";
      case "cancelled":
        return "❌ Dibatalkan";
      default:
        return status;
    }
  };

  if (loading || authLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="container mx-auto px-4 py-12 text-center">
          <p className="text-gray-600">Memuat data...</p>
        </div>
      </div>
    );
  }

  const pendingCount = bookings.filter((b) => b.status === "pending").length;
  const confirmedCount = bookings.filter(
    (b) => b.status === "confirmed"
  ).length;
  const cancelledCount = bookings.filter(
    (b) => b.status === "cancelled"
  ).length;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            📋 Kelola Booking
          </h1>
          <p className="text-gray-600">
            Setujui atau tolak booking dari pengguna
          </p>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl font-bold text-blue-600">
              {bookings.length}
            </div>
            <div className="text-gray-600">Total Booking</div>
          </div>
          <div className="bg-yellow-50 p-6 rounded-lg shadow-md border-2 border-yellow-200">
            <div className="text-3xl font-bold text-yellow-600">
              {pendingCount}
            </div>
            <div className="text-gray-600">Menunggu Approval</div>
          </div>
          <div className="bg-green-50 p-6 rounded-lg shadow-md border-2 border-green-200">
            <div className="text-3xl font-bold text-green-600">
              {confirmedCount}
            </div>
            <div className="text-gray-600">Disetujui</div>
          </div>
          <div className="bg-red-50 p-6 rounded-lg shadow-md border-2 border-red-200">
            <div className="text-3xl font-bold text-red-600">
              {cancelledCount}
            </div>
            <div className="text-gray-600">Dibatalkan</div>
          </div>
        </div>

        {/* Filter */}
        <div className="bg-white p-4 rounded-lg shadow-md mb-6">
          <div className="flex gap-2">
            <button
              onClick={() => setFilterStatus("all")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "all"
                  ? "bg-blue-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Semua ({bookings.length})
            </button>
            <button
              onClick={() => setFilterStatus("pending")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "pending"
                  ? "bg-yellow-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setFilterStatus("confirmed")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "confirmed"
                  ? "bg-green-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Confirmed ({confirmedCount})
            </button>
            <button
              onClick={() => setFilterStatus("cancelled")}
              className={`px-4 py-2 rounded-lg font-semibold transition ${
                filterStatus === "cancelled"
                  ? "bg-red-500 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              Cancelled ({cancelledCount})
            </button>
          </div>
        </div>

        {/* Bookings List */}
        {bookings.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">📭</div>
            <p className="text-gray-600 text-lg">Tidak ada booking</p>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-xl font-bold text-gray-800">
                      {booking.origin} → {booking.destination}
                    </h3>
                    <p className="text-gray-600">
                      Kode:{" "}
                      <span className="font-mono font-semibold">
                        {booking.booking_code}
                      </span>
                    </p>
                  </div>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-semibold border-2 ${getStatusColor(
                      booking.status
                    )}`}
                  >
                    {getStatusText(booking.status)}
                  </span>
                </div>

                <div className="grid md:grid-cols-3 gap-4 mb-4 bg-gray-50 p-4 rounded-lg">
                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      👤 Customer
                    </p>
                    <p className="font-semibold text-gray-800">
                      {booking.user_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {booking.user_email}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      🎫 Penumpang
                    </p>
                    <p className="font-semibold text-gray-800">
                      {booking.passenger_name}
                    </p>
                    <p className="text-sm text-gray-600">
                      {booking.passenger_phone}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-600 text-sm font-semibold">
                      📅 Keberangkatan
                    </p>
                    <p className="font-semibold text-gray-800">
                      {format(new Date(booking.departure_time), "d MMM yyyy", {
                        locale: id,
                      })}
                    </p>
                    <p className="text-sm text-gray-600">
                      {format(new Date(booking.departure_time), "HH:mm", {
                        locale: id,
                      })}{" "}
                      WIB
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t">
                  <div className="flex gap-4">
                    <div>
                      <span className="text-gray-600 text-sm">Kursi:</span>
                      <span className="font-bold text-gray-800 ml-2">
                        {booking.seats}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-600 text-sm">Total:</span>
                      <span className="font-bold text-blue-600 ml-2">
                        Rp {booking.total_price.toLocaleString("id-ID")}
                      </span>
                    </div>
                  </div>

                  {booking.status === "pending" && (
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleUpdateStatus(booking.id, "confirmed")
                        }
                        className="bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-6 rounded-lg transition"
                      >
                        ✅ Setujui
                      </button>
                      <button
                        onClick={() =>
                          handleUpdateStatus(booking.id, "cancelled")
                        }
                        className="bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-6 rounded-lg transition"
                      >
                        ❌ Tolak
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-xs text-gray-500 mt-4">
                  Dibuat:{" "}
                  {format(new Date(booking.created_at), "d MMM yyyy HH:mm", {
                    locale: id,
                  })}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminBookings() {
  return (
    <AuthProvider>
      <AdminBookingsPage />
    </AuthProvider>
  );
}
