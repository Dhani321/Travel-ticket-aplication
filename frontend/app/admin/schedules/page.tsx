"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { routeAPI } from "@/lib/api";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";
import { format, addDays } from "date-fns";
import { id } from "date-fns/locale";

interface Route {
  id: number;
  origin: string;
  destination: string;
}

interface Schedule {
  id: number;
  route_id: number;
  departure_time: string;
  total_seats: number;
  available_seats: number;
  origin?: string;
  destination?: string;
  price?: number;
  duration?: string;
}

function AdminSchedulesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
  const [formData, setFormData] = useState({
    route_id: "",
    departure_date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
    departure_time: "08:00",
    price: "",
    duration: "",
    total_seats: "30",
    available_seats: "30",
  });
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
      fetchRoutes();
      fetchSchedules();
    }
  }, [user, authLoading]);

  const fetchRoutes = async () => {
    try {
      const response = await routeAPI.get("/routes");
      setRoutes(response.data.data);
    } catch (error) {
      console.error("Error fetching routes:", error);
      toast.error("Gagal memuat rute");
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await routeAPI.get("/schedules");
      setSchedules(response.data.data);
    } catch (error) {
      console.error("Error fetching schedules:", error);
      toast.error("Gagal memuat jadwal");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const departureDateTime = `${formData.departure_date} ${formData.departure_time}:00`;

      const payload = {
        route_id: parseInt(formData.route_id),
        departure_time: departureDateTime,
        price: parseFloat(formData.price),
        duration: formData.duration,
        total_seats: parseInt(formData.total_seats),
        available_seats: parseInt(formData.available_seats),
      };

      if (editingSchedule) {
        await routeAPI.put(`/schedules/${editingSchedule.id}`, payload);
        toast.success("Jadwal berhasil diupdate");
      } else {
        await routeAPI.post("/schedules", payload);
        toast.success("Jadwal berhasil ditambahkan");
      }
      setShowModal(false);
      resetForm();
      fetchSchedules();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menyimpan jadwal");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (schedule: Schedule) => {
    setEditingSchedule(schedule);
    const departureDate = new Date(schedule.departure_time);
    setFormData({
      route_id: schedule.route_id.toString(),
      departure_date: format(departureDate, "yyyy-MM-dd"),
      departure_time: format(departureDate, "HH:mm"),
      price: schedule.price?.toString() || "",
      duration: schedule.duration || "",
      total_seats: schedule.total_seats.toString(),
      available_seats: schedule.available_seats.toString(),
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus jadwal ini?")) {
      return;
    }

    try {
      await routeAPI.delete(`/schedules/${id}`);
      toast.success("Jadwal berhasil dihapus");
      fetchSchedules();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menghapus jadwal");
    }
  };

  const resetForm = () => {
    setEditingSchedule(null);
    setFormData({
      route_id: "",
      departure_date: format(addDays(new Date(), 1), "yyyy-MM-dd"),
      departure_time: "08:00",
      price: "",
      duration: "",
      total_seats: "30",
      available_seats: "30",
    });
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

  const upcomingSchedules = schedules.filter(
    (s) => new Date(s.departure_time) > new Date()
  );
  const pastSchedules = schedules.filter(
    (s) => new Date(s.departure_time) <= new Date()
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              📅 Kelola Jadwal
            </h1>
            <p className="text-gray-600">
              Tambah, edit, atau hapus jadwal keberangkatan
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            ➕ Tambah Jadwal
          </button>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <div className="text-3xl font-bold text-blue-600">
              {schedules.length}
            </div>
            <div className="text-gray-600">Total Jadwal</div>
          </div>
          <div className="bg-green-50 p-6 rounded-lg shadow-md border-2 border-green-200">
            <div className="text-3xl font-bold text-green-600">
              {upcomingSchedules.length}
            </div>
            <div className="text-gray-600">Jadwal Mendatang</div>
          </div>
          <div className="bg-gray-50 p-6 rounded-lg shadow-md border-2 border-gray-200">
            <div className="text-3xl font-bold text-gray-600">
              {pastSchedules.length}
            </div>
            <div className="text-gray-600">Jadwal Lewat</div>
          </div>
        </div>

        {/* Schedules List */}
        {schedules.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🕐</div>
            <p className="text-gray-600 text-lg">Belum ada jadwal</p>
          </div>
        ) : (
          <>
            {/* Upcoming Schedules */}
            {upcomingSchedules.length > 0 && (
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  📌 Jadwal Mendatang
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {upcomingSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6 border-l-4 border-green-500"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800">
                            {schedule.origin} → {schedule.destination}
                          </h3>
                          <p className="text-gray-600 text-sm mt-1">
                            {format(
                              new Date(schedule.departure_time),
                              "EEEE, d MMMM yyyy",
                              { locale: id }
                            )}
                          </p>
                          <p className="text-2xl font-bold text-blue-600 mt-2">
                            {format(
                              new Date(schedule.departure_time),
                              "HH:mm",
                              { locale: id }
                            )}{" "}
                            WIB
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-gray-600 text-sm">
                            Kursi Tersedia
                          </p>
                          <p className="text-3xl font-bold text-green-600">
                            {schedule.available_seats}
                          </p>
                          <p className="text-gray-500 text-sm">
                            dari {schedule.total_seats}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 mb-4 bg-gray-50 p-3 rounded-lg">
                        <div>
                          <p className="text-gray-600 text-xs">Harga</p>
                          <p className="font-bold text-gray-800">
                            Rp {schedule.price?.toLocaleString("id-ID")}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-xs">Durasi</p>
                          <p className="font-bold text-gray-800">
                            {schedule.duration}
                          </p>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(schedule)}
                          className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-lg transition"
                        >
                          ✏️ Edit
                        </button>
                        <button
                          onClick={() => handleDelete(schedule.id)}
                          className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition"
                        >
                          🗑️ Hapus
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Past Schedules */}
            {pastSchedules.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold text-gray-800 mb-4">
                  📜 Jadwal Lewat
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  {pastSchedules.map((schedule) => (
                    <div
                      key={schedule.id}
                      className="bg-gray-100 rounded-lg shadow-md p-6 border-l-4 border-gray-400 opacity-75"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-bold text-gray-700">
                            {schedule.origin} → {schedule.destination}
                          </h3>
                          <p className="text-gray-600 text-sm">
                            {format(
                              new Date(schedule.departure_time),
                              "d MMM yyyy HH:mm",
                              { locale: id }
                            )}{" "}
                            WIB
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-gray-600 text-sm">Terjual</p>
                          <p className="text-2xl font-bold text-gray-700">
                            {schedule.total_seats - schedule.available_seats}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() => handleDelete(schedule.id)}
                        className="w-full bg-red-400 hover:bg-red-500 text-white font-semibold py-2 px-4 rounded-lg transition"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              {editingSchedule ? "Edit Jadwal" : "Tambah Jadwal Baru"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Rute
                </label>
                <select
                  value={formData.route_id}
                  onChange={(e) =>
                    setFormData({ ...formData, route_id: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                >
                  <option value="">Pilih Rute</option>
                  {routes.map((route) => (
                    <option key={route.id} value={route.id}>
                      {route.origin} → {route.destination}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Harga Tiket (Rp)
                </label>
                <input
                  type="number"
                  value={formData.price}
                  onChange={(e) =>
                    setFormData({ ...formData, price: e.target.value })
                  }
                  required
                  min="0"
                  step="1000"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="150000"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Durasi Perjalanan
                </label>
                <input
                  type="text"
                  value={formData.duration}
                  onChange={(e) =>
                    setFormData({ ...formData, duration: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="3 jam 30 menit"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Tanggal Keberangkatan
                </label>
                <input
                  type="date"
                  value={formData.departure_date}
                  onChange={(e) =>
                    setFormData({ ...formData, departure_date: e.target.value })
                  }
                  required
                  min={format(new Date(), "yyyy-MM-dd")}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Jam Keberangkatan
                </label>
                <input
                  type="time"
                  value={formData.departure_time}
                  onChange={(e) =>
                    setFormData({ ...formData, departure_time: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  Jumlah Kursi Total
                </label>
                <input
                  type="number"
                  value={formData.total_seats}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      total_seats: e.target.value,
                      available_seats: editingSchedule
                        ? formData.available_seats
                        : e.target.value,
                    });
                  }}
                  required
                  min="1"
                  max="60"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="30"
                />
              </div>

              {editingSchedule && (
                <div>
                  <label className="block text-gray-700 font-semibold mb-2">
                    Kursi Tersedia
                  </label>
                  <input
                    type="number"
                    value={formData.available_seats}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        available_seats: e.target.value,
                      })
                    }
                    required
                    min="0"
                    max={formData.total_seats}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  />
                  <p className="text-sm text-gray-600 mt-1">
                    Terjual:{" "}
                    {parseInt(formData.total_seats) -
                      parseInt(formData.available_seats)}{" "}
                    kursi
                  </p>
                </div>
              )}

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-3 px-4 rounded-lg transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition disabled:bg-gray-400"
                >
                  {loading
                    ? "Menyimpan..."
                    : editingSchedule
                    ? "Update"
                    : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminSchedules() {
  return (
    <AuthProvider>
      <AdminSchedulesPage />
    </AuthProvider>
  );
}
