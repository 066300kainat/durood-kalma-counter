"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Home,
  LogOut,
  Moon,
  Settings,
} from "lucide-react";
import { useEffect, useState } from "react";

type DailyRecord = {
  date: string;
  durood: number;
  kalma: number;
  daily_total: number;
};

type MonthlyResponse = {
  month: string;
  monthly_durood: number;
  monthly_kalma: number;
  grand_total: number;
  daily_breakdown: DailyRecord[];
};

export default function DailyRecordsPage() {
  const [records, setRecords] = useState<DailyRecord[]>([]);
  const [month, setMonth] = useState("2026-08");

  const [monthlyDurood, setMonthlyDurood] = useState(0);
  const [monthlyKalma, setMonthlyKalma] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchDailyRecords();
  }, [month]);

  async function fetchDailyRecords() {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        `http://localhost:8000/counts/monthly?month=${month}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error("Session expired. Please login again.");
        }

        throw new Error("Failed to load daily records.");
      }

      const data: MonthlyResponse = await response.json();

      setRecords(data.daily_breakdown || []);
      setMonthlyDurood(data.monthly_durood || 0);
      setMonthlyKalma(data.monthly_kalma || 0);
      setGrandTotal(data.grand_total || 0);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatDate(dateString: string) {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">

          <div className="flex items-center gap-3 border-b border-slate-700 px-6 py-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-600">
              <Moon size={22} />
            </div>

            <div>
              <h1 className="font-bold">
                Durood & Kalma
              </h1>

              <p className="text-xs text-slate-400">
                Counter
              </p>
            </div>
          </div>

          <nav className="flex-1 space-y-2 px-4 py-6">

            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <Home size={18} />
              Dashboard
            </Link>

            <Link
              href="/dashboard/monthly-reports"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <BarChart3 size={18} />
              Monthly Reports
            </Link>

            <Link
              href="/dashboard/daily-records"
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <CalendarDays size={18} />
              Daily Records
            </Link>

            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <Settings size={18} />
              Settings
            </Link>

          </nav>

          <div className="border-t border-slate-700 p-4">
            <Link
              href="/login"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <LogOut size={18} />
              Logout
            </Link>
          </div>

        </aside>

        {/* Main Content */}
        <section className="flex-1">

          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Daily Records
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  View your daily Durood and Kalma records.
                </p>
              </div>

              {/* Month Selector */}
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />

            </div>

          </header>

          <div className="p-5 md:p-8">

            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {error}
              </div>
            )}

            {/* Summary Cards */}
            <div className="grid gap-5 sm:grid-cols-3">

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Monthly Durood
                </p>

                <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                  {loading ? "..." : monthlyDurood.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Selected month
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Monthly Kalma
                </p>

                <h3 className="mt-3 text-3xl font-bold text-green-600">
                  {loading ? "..." : monthlyKalma.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Selected month
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">
                  Overall Total
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {loading ? "..." : grandTotal.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Durood + Kalma
                </p>
              </div>

            </div>

            {/* Records Table */}
            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900">
                  Remembrance History
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  Your recent daily activity.
                </p>
              </div>

              {loading ? (
                <div className="py-12 text-center text-sm text-gray-500">
                  Loading your records...
                </div>
              ) : records.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="text-sm font-medium text-slate-600">
                    No records found.
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Start counting Durood or Kalma to see your records here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">

                  <table className="w-full min-w-[650px] text-left">

                    <thead>
                      <tr className="border-b border-gray-200 text-xs uppercase text-gray-400">

                        <th className="pb-4 font-medium">
                          Date
                        </th>

                        <th className="pb-4 font-medium">
                          Durood
                        </th>

                        <th className="pb-4 font-medium">
                          Kalma
                        </th>

                        <th className="pb-4 font-medium">
                          Daily Total
                        </th>

                      </tr>
                    </thead>

                    <tbody>

                      {records.map((record) => (
                        <tr
                          key={record.date}
                          className="border-b border-gray-100 last:border-0"
                        >

                          <td className="py-5 text-sm font-medium text-slate-700">
                            {formatDate(record.date)}
                          </td>

                          <td className="py-5 text-sm font-semibold text-emerald-600">
                            {record.durood.toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-semibold text-green-600">
                            {record.kalma.toLocaleString()}
                          </td>

                          <td className="py-5 text-sm font-bold text-slate-900">
                            {record.daily_total.toLocaleString()}
                          </td>

                        </tr>
                      ))}

                    </tbody>

                  </table>

                </div>
              )}

            </div>

          </div>

        </section>

      </div>
    </main>
  );
}