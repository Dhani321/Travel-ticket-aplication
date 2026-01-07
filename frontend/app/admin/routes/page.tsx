"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { routeAPI } from "@/lib/api";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import toast from "react-hot-toast";

interface Route {
  id: number;
  origin: string;
  destination: string;
}

function AdminRoutesPage() {
  const [routes, setRoutes] = useState<Route[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingRoute, setEditingRoute] = useState<Route | null>(null);
  const [formData, setFormData] = useState({
    origin: "",
    destination: "",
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
    }
  }, [user, authLoading]);

  const fetchRoutes = async () => {
    try {
      const response = await routeAPI.get("/routes");
      setRoutes(response.data.data);
    } catch (error) {
      console.error("Error fetching routes:", error);
      toast.error("Gagal memuat rute");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const payload = {
        origin: formData.origin,
        destination: formData.destination,
      };

      if (editingRoute) {
        await routeAPI.put(`/routes/${editingRoute.id}`, payload);
        toast.success("Rute berhasil diupdate");
      } else {
        await routeAPI.post("/routes", payload);
        toast.success("Rute berhasil ditambahkan");
      }
      setShowModal(false);
      resetForm();
      fetchRoutes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menyimpan rute");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (route: Route) => {
    setEditingRoute(route);
    setFormData({
      origin: route.origin,
      destination: route.destination,
    });
    setShowModal(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Apakah Anda yakin ingin menghapus rute ini?")) {
      return;
    }

    try {
      await routeAPI.delete(`/routes/${id}`);
      toast.success("Rute berhasil dihapus");
      fetchRoutes();
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Gagal menghapus rute");
    }
  };

  const resetForm = () => {
    setEditingRoute(null);
    setFormData({
      origin: "",
      destination: "",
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">
              🗺️ Kelola Rute
            </h1>
            <p className="text-gray-600">
              Kelola master data rute perjalanan (origin & destination)
            </p>
          </div>
          <button
            onClick={() => {
              resetForm();
              setShowModal(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition"
          >
            ➕ Tambah Rute
          </button>
        </div>

        {/* Stats */}
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
          <div className="text-3xl font-bold text-blue-600">
            {routes.length}
          </div>
          <div className="text-gray-600">Total Rute Master</div>
        </div>

        {/* Routes List */}
        {routes.length === 0 ? (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <div className="text-6xl mb-4">🗺️</div>
            <p className="text-gray-600 text-lg">Belum ada rute</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {routes.map((route) => (
              <div
                key={route.id}
                className="bg-white rounded-lg shadow-md hover:shadow-lg transition p-6"
              >
                <div className="mb-6">
                  <div className="text-center mb-3">
                    <span className="inline-block bg-blue-100 text-blue-800 text-xs font-semibold px-3 py-1 rounded-full">
                      Rute #{route.id}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="text-center flex-1">
                      <div className="text-4xl mb-2">📍</div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {route.origin}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        Keberangkatan
                      </p>
                    </div>

                    <div className="mx-4">
                      <div className="text-3xl text-blue-500">✈️</div>
                    </div>

                    <div className="text-center flex-1">
                      <div className="text-4xl mb-2">📍</div>
                      <h3 className="text-xl font-bold text-gray-800">
                        {route.destination}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">Tujuan</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleEdit(route)}
                    className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white font-semibold py-2 px-4 rounded-lg transition"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    onClick={() => handleDelete(route.id)}
                    className="flex-1 bg-red-500 hover:bg-red-600 text-white font-semibold py-2 px-4 rounded-lg transition"
                  >
                    🗑️ Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-2xl p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">
              {editingRoute ? "Edit Rute" : "Tambah Rute Baru"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  📍 Kota Keberangkatan
                </label>
                <input
                  type="text"
                  value={formData.origin}
                  onChange={(e) =>
                    setFormData({ ...formData, origin: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="Jakarta"
                />
              </div>

              <div>
                <label className="block text-gray-700 font-semibold mb-2">
                  📍 Kota Tujuan
                </label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) =>
                    setFormData({ ...formData, destination: e.target.value })
                  }
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-gray-900"
                  placeholder="Bandung"
                />
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mt-4">
                <p className="text-sm text-gray-700">
                  💡 <strong>Info:</strong> Harga dan durasi akan diatur di menu{" "}
                  <strong>Kelola Jadwal</strong>
                </p>
              </div>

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
                    : editingRoute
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

export default function AdminRoutes() {
  return (
    <AuthProvider>
      <AdminRoutesPage />
    </AuthProvider>
  );
}
