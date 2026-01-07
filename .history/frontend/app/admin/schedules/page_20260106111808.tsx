'use client';

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import Navbar from '@/components/Navbar';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import toast from 'react-hot-toast';

function AdminSchedulesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !loading) {
      toast.error('Akses ditolak');
      router.push('/login');
      return;
    }
    if (user && user.role !== 'admin') {
      toast.error('Hanya admin yang dapat mengakses halaman ini');
      router.push('/');
    }
  }, [user, loading]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-gray-800 mb-4">📅 Kelola Jadwal</h1>
        <div className="bg-white rounded-lg shadow-lg p-12 text-center">
          <div className="text-6xl mb-4">🚧</div>
          <p className="text-gray-600 text-lg mb-2">Halaman Kelola Jadwal</p>
          <p className="text-gray-500">Fitur ini akan segera hadir</p>
        </div>
      </div>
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
