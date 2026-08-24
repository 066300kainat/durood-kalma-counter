
"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Home,
  LogOut,
  Moon,
  Settings,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type DailyRecord = {
  user_id: number;
  name: string;
  email: string;
  durood: number;
  kalma: number;
  daily_total: number;
};

type DailyRecordsResponse = {
  date: string;
  total_durood: number;
  total_kalma: number;
  grand_total: number;
  records: DailyRecord[];
};

export default function AdminDailyRecordsPage() {
  const [selectedDate, setSelectedDate] = useState("2026-08-24");

  const [data, setData] = useState<DailyRecordsResponse>({
    date: "2026-08-24",
    total_durood: 0,
    total_kalma: 0,
    grand_total: 0,
    records: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // FETCH REAL DAILY RECORDS FROM BACKEND
  // --------------------------------------------------

  const fetchDailyRecords = async (date: string) => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Admin login required.");
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/daily-records?date=${date}`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          result?.detail || "Failed to load daily records."
        );
      }

      setData({
        date: result.date || date,
        total_durood: Number(result.total_durood || 0),
        total_kalma: Number(result.total_kalma || 0),
        grand_total: Number(result.grand_total || 0),
        records: Array.isArray(result.records)
          ? result.records
          : [],
      });
    } catch (err) {
      console.error("Daily records error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load daily records."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // LOAD WHEN DATE CHANGES
  // --------------------------------------------------

  useEffect(() => {
    fetchDailyRecords(selectedDate);
  }, [selectedDate]);

  // --------------------------------------------------
  // DATE LABEL
  // --------------------------------------------------

  const dateLabel = new Date(
    `${selectedDate}T00:00:00`
  ).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/admin/login";
  };

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">

          {/* Logo */}
          <div className="flex items-center gap-3 border-b border-slate-700 px-6 py-6">

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600">
              <Moon size={22} />
            </div>

            <div>
              <h1 className="font-bold">
                Durood & Kalma
              </h1>

              <p className="text-xs text-slate-400">
                Admin Panel
              </p>
            </div>

          </div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2 px-4 py-6">

            <Link
              href="/admin/dashboard"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <Home size={18} />
              Dashboard
            </Link>

            <Link
              href="/admin/users"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <Users size={18} />
              Users
            </Link>

            <Link
              href="/admin/monthly-reports"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <BarChart3 size={18} />
              Monthly Reports
            </Link>

            <Link
              href="/admin/daily-records"
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <CalendarDays size={18} />
              Daily Records
            </Link>

            <Link
              href="/admin/settings"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <Settings size={18} />
              Settings
            </Link>

          </nav>

          {/* Logout */}
          <div className="border-t border-slate-700 p-4">

            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>

        </aside>

        {/* Main */}
        <section className="flex-1">

          {/* Header */}
          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Daily Records
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  View daily Durood and Kalma activity of all users.
                </p>
              </div>

              {/* Date Picker */}
              <div>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) =>
                    setSelectedDate(e.target.value)
                  }
                  className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />
              </div>

            </div>

          </header>

          {/* Content */}
          <div className="p-5 md:p-8">

            {/* Error */}
            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Date */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-slate-900">
                {dateLabel}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                User-wise remembrance activity
              </p>
            </div>

            {/* Summary Cards */}
            <div className="grid gap-5 sm:grid-cols-3">

              {/* Durood */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Daily Durood
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Moon size={20} />
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                  {loading
                    ? "..."
                    : data.total_durood.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All users
                </p>

              </div>

              {/* Kalma */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Daily Kalma
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50">
                    <span className="text-lg">
                      📿
                    </span>
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-green-600">
                  {loading
                    ? "..."
                    : data.total_kalma.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All users
                </p>

              </div>

              {/* Total */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Daily Total
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                    <BarChart3 size={20} />
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : data.grand_total.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Durood + Kalma
                </p>

              </div>

            </div>

            {/* Records Table */}
            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Daily Activity
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Real database records for {dateLabel}.
                </p>
              </div>

              <div className="mt-6 overflow-x-auto">

                <table className="w-full min-w-[750px] text-left">

                  <thead>
                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">

                      <th className="pb-4">
                        User
                      </th>

                      <th className="pb-4">
                        Email
                      </th>

                      <th className="pb-4">
                        Durood
                      </th>

                      <th className="pb-4">
                        Kalma
                      </th>

                      <th className="pb-4">
                        Total
                      </th>

                    </tr>
                  </thead>

                  <tbody>

                    {loading ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          Loading daily records...
                        </td>
                      </tr>

                    ) : data.records.length === 0 ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          No records found for {dateLabel}.
                        </td>
                      </tr>

                    ) : (

                      data.records.map((record) => (

                        <tr
                          key={record.user_id}
                          className="border-b border-gray-100 last:border-0"
                        >

                          <td className="py-5 text-sm font-semibold text-slate-700">
                            {record.name}
                          </td>

                          <td className="py-5 text-sm text-gray-500">
                            {record.email}
                          </td>

                          <td className="py-5 text-sm font-semibold text-emerald-600">
                            {Number(record.durood || 0).toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-semibold text-green-600">
                            {Number(record.kalma || 0).toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-bold text-slate-900">
                            {Number(record.daily_total || 0).toLocaleString()}
                          </td>

                        </tr>

                      ))

                    )}

                  </tbody>

                </table>

              </div>

            </div>

          </div>

        </section>

      </div>
    </main>
  );
}

