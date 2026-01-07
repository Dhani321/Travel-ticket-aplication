"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link
            href="/"
            className="text-2xl font-bold hover:text-yellow-300 transition"
          >
            🚌 TravelBook
          </Link>

          <div className="flex items-center space-x-6">
            <Link href="/" className="hover:text-yellow-300 transition">
              Beranda
            </Link>

            {user ? (
              <>
                {user.role === "admin" ? (
                  <>
                    <Link
                      href="/admin/bookings"
                      className="hover:text-yellow-300 transition"
                    >
                      Kelola Booking
                    </Link>
                    <Link
                      href="/admin/routes"
                      className="hover:text-yellow-300 transition"
                    >
                      Kelola Rute
                    </Link>
                    <Link
                      href="/admin/schedules"
                      className="hover:text-yellow-300 transition"
                    >
                      Kelola Jadwal
                    </Link>
                  </>
                ) : (
                  <Link
                    href="/bookings"
                    className="hover:text-yellow-300 transition"
                  >
                    Booking Saya
                  </Link>
                )}
                <div className="flex items-center space-x-3">
                  <span className="text-sm">
                    {user.role === "admin" ? "👑 " : ""}Hi, {user.name}
                  </span>
                  <button
                    onClick={logout}
                    className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded-lg transition"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hover:text-yellow-300 transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 px-4 py-2 rounded-lg font-semibold transition"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
