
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
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type UserReport = {
  user_id: number;
  name: string;
  email: string;
  durood: number;
  kalma: number;
  monthly_total: number;
};

type MonthlyReportData = {
  month: string;
  total_durood: number;
  total_kalma: number;
  grand_total: number;
  reports: UserReport[];
};

export default function AdminMonthlyReportsPage() {
  const [month, setMonth] = useState("2026-08");

  const [data, setData] = useState<MonthlyReportData>({
    month: "2026-08",
    total_durood: 0,
    total_kalma: 0,
    grand_total: 0,
    reports: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMonthlyReports = async (selectedMonth: string) => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Admin login required.");
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/monthly-reports?month=${selectedMonth}`,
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
          result?.detail || "Failed to load monthly reports."
        );
      }

      setData({
        month: result.month || selectedMonth,
        total_durood: Number(result.total_durood || 0),
        total_kalma: Number(result.total_kalma || 0),
        grand_total: Number(result.grand_total || 0),
        reports: result.reports || [],
      });
    } catch (err) {
      console.error("Monthly reports error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load monthly reports."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMonthlyReports(month);
  }, [month]);

  const monthLabel = new Date(
    `${month}-01T00:00:00`
  ).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <BarChart3 size={18} />
              Monthly Reports
            </Link>

            <Link
              href="/admin/daily-records"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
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
                  Monthly Reports
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  View all users&apos; monthly remembrance totals.
                </p>
              </div>

              {/* Month Selector */}
              <div className="relative">

                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                >
                  <option value="2026-08">
                    August 2026
                  </option>

                  <option value="2026-07">
                    July 2026
                  </option>

                  <option value="2026-06">
                    June 2026
                  </option>

                  <option value="2026-05">
                    May 2026
                  </option>

                  <option value="2026-04">
                    April 2026
                  </option>

                  <option value="2026-03">
                    March 2026
                  </option>
                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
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

            {/* Summary Cards */}
            <div className="grid gap-5 sm:grid-cols-3">

              {/* Durood */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  Monthly Durood
                </p>

                <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                  {loading
                    ? "..."
                    : data.total_durood.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {monthLabel}
                </p>

              </div>

              {/* Kalma */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  Monthly Kalma
                </p>

                <h3 className="mt-3 text-3xl font-bold text-green-600">
                  {loading
                    ? "..."
                    : data.total_kalma.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {monthLabel}
                </p>

              </div>

              {/* Overall */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  Overall Total
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : data.grand_total.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  {monthLabel}
                </p>

              </div>

            </div>

            {/* User Report */}
            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {monthLabel} — User Summary
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    User-wise Durood, Kalma and overall count.
                  </p>
                </div>

                <BarChart3
                  size={22}
                  className="text-emerald-600"
                />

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
                        Overall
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
                          Loading monthly report...
                        </td>
                      </tr>

                    ) : data.reports.length === 0 ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          No remembrance activity found for {monthLabel}.
                        </td>
                      </tr>

                    ) : (

                      data.reports.map((user) => (
                        <tr
                          key={user.user_id}
                          className="border-b border-gray-100 last:border-0"
                        >

                          <td className="py-5 text-sm font-semibold text-slate-700">
                            {user.name}
                          </td>

                          <td className="py-5 text-sm text-gray-500">
                            {user.email}
                          </td>

                          <td className="py-5 text-sm font-semibold text-emerald-600">
                            {user.durood.toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-semibold text-green-600">
                            {user.kalma.toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-bold text-slate-900">
                            {user.monthly_total.toLocaleString()}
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

