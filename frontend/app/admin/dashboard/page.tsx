"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Moon,
  Settings,
  Users,
  TrendingUp,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type DashboardData = {
  total_users: number;
  total_durood: number;
  total_kalma: number;
  grand_total: number;
};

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

export default function AdminDashboardPage() {
  const [month, setMonth] = useState("2026-08");

  const [dashboard, setDashboard] = useState<DashboardData>({
    total_users: 0,
    total_durood: 0,
    total_kalma: 0,
    grand_total: 0,
  });

  const [reports, setReports] = useState<UserReport[]>([]);

  const [loading, setLoading] = useState(true);
  const [reportLoading, setReportLoading] = useState(false);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // GET ADMIN TOKEN
  // --------------------------------------------------

  const getToken = () => {
    if (typeof window === "undefined") {
      return null;
    }

    return localStorage.getItem("access_token");
  };

  // --------------------------------------------------
  // ADMIN DASHBOARD
  // --------------------------------------------------

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const token = getToken();

      if (!token) {
        setError("Admin login required.");
        return;
      }

      const response = await fetch(`${API_URL}/admin/dashboard`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to load admin dashboard."
        );
      }

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load dashboard."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // MONTHLY REPORT
  // --------------------------------------------------

  const fetchMonthlyReports = async (selectedMonth: string) => {
    try {
      setReportLoading(true);

      const token = getToken();

      if (!token) {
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

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to load monthly reports."
        );
      }

      const reportData: MonthlyReportData = data;

      setReports(reportData.reports || []);
    } catch (err) {
      console.error("Monthly report error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load monthly reports."
      );
    } finally {
      setReportLoading(false);
    }
  };

  // --------------------------------------------------
  // INITIAL LOAD
  // --------------------------------------------------

  useEffect(() => {
    fetchDashboard();
  }, []);

  // --------------------------------------------------
  // MONTH CHANGE
  // --------------------------------------------------

  useEffect(() => {
    fetchMonthlyReports(month);
  }, [month]);

  // --------------------------------------------------
  // MONTH LABEL
  // --------------------------------------------------

  const monthLabel = new Date(
    `${month}-01T00:00:00`
  ).toLocaleDateString("en-US", {
    month: "long",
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

        {/* ================= SIDEBAR ================= */}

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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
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

        {/* ================= MAIN ================= */}

        <section className="flex-1">

          {/* Header */}

          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>

                <h2 className="text-2xl font-bold text-slate-900">
                  Admin Dashboard
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Manage users and monitor remembrance activity.
                </p>

              </div>

              {/* Month Selector */}

              <div className="relative">

                <select
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="appearance-none rounded-lg border border-gray-300 bg-white py-2.5 pl-4 pr-10 text-sm font-medium text-slate-700 outline-none focus:border-emerald-600"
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

                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

              </div>

            </div>

          </header>

          {/* ================= CONTENT ================= */}

          <div className="p-5 md:p-8">

            {/* Error */}

            {error && (

              <div className="mb-6 flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

                <span>
                  {error}
                </span>

                <button
                  onClick={() => {
                    setError("");
                    fetchDashboard();
                    fetchMonthlyReports(month);
                  }}
                  className="font-semibold underline"
                >
                  Retry
                </button>

              </div>

            )}

            {/* ================= OVERVIEW ================= */}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">

              {/* Total Users */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Total Users
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                    <Users size={20} />
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">

                  {loading
                    ? "..."
                    : dashboard.total_users.toLocaleString()}

                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Registered users
                </p>

              </div>

              {/* Total Durood */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Total Durood
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Moon size={20} />
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-emerald-600">

                  {loading
                    ? "..."
                    : dashboard.total_durood.toLocaleString()}

                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All time
                </p>

              </div>

              {/* Total Kalma */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Total Kalma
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
                    : dashboard.total_kalma.toLocaleString()}

                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All time
                </p>

              </div>

              {/* Overall */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <div className="flex items-center justify-between">

                  <p className="text-sm text-gray-500">
                    Overall Count
                  </p>

                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-50 text-purple-600">
                    <TrendingUp size={20} />
                  </div>

                </div>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">

                  {loading
                    ? "..."
                    : dashboard.grand_total.toLocaleString()}

                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  All time
                </p>

              </div>

            </div>

            {/* ================= MONTHLY ACTIVITY ================= */}

            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-xl font-bold text-slate-900">
                    User Monthly Activity
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Durood and Kalma activity for {monthLabel}.
                  </p>

                </div>

                <BarChart3
                  size={22}
                  className="text-emerald-600"
                />

              </div>

              {/* Table */}

              <div className="mt-6 overflow-x-auto">

                <table className="w-full min-w-[650px] text-left">

                  <thead>

                    <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">

                      <th className="pb-4 font-medium">
                        User
                      </th>

                      <th className="pb-4 font-medium">
                        Email
                      </th>

                      <th className="pb-4 font-medium">
                        Durood
                      </th>

                      <th className="pb-4 font-medium">
                        Kalma
                      </th>

                      <th className="pb-4 font-medium">
                        Total
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {reportLoading ? (

                      <tr>

                        <td
                          colSpan={5}
                          className="py-8 text-center text-sm text-gray-400"
                        >
                          Loading monthly activity...
                        </td>

                      </tr>

                    ) : reports.length === 0 ? (

                      <tr>

                        <td
                          colSpan={5}
                          className="py-8 text-center text-sm text-gray-400"
                        >
                          No activity found for {monthLabel}.
                        </td>

                      </tr>

                    ) : (

                      reports.map((user) => (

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