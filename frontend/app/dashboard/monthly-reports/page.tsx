"use client";

import Link from "next/link";
import {
  Home,
  CalendarDays,
  BarChart3,
  Settings,
  LogOut,
  Moon,
  ChevronDown,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function MonthlyReportsPage() {
  const [month, setMonth] = useState("2026-08");

  const [duroodTotal, setDuroodTotal] = useState(0);
  const [kalmaTotal, setKalmaTotal] = useState(0);
  const [grandTotal, setGrandTotal] = useState(0);

  const [dailyRecords, setDailyRecords] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // -----------------------------------------
  // LOAD MONTHLY REPORT
  // -----------------------------------------

  const loadReport = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login first.");
        return;
      }

      const response = await fetch(
        `${API_URL}/counts/monthly?month=${month}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load monthly report");
      }

      const data = await response.json();

      setDuroodTotal(data.monthly_durood || 0);
      setKalmaTotal(data.monthly_kalma || 0);
      setGrandTotal(data.grand_total || 0);

      setDailyRecords(data.daily_breakdown || []);
    } catch (error) {
      console.error(error);
      setError("Unable to load monthly report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, [month]);

  // -----------------------------------------
  // MONTH FORMAT
  // -----------------------------------------

  const formatMonth = (value: string) => {
    const [year, monthNumber] = value.split("-");

    const date = new Date(
      Number(year),
      Number(monthNumber) - 1
    );

    return date.toLocaleDateString("en-US", {
      month: "long",
      year: "numeric",
    });
  };

  return (
    <main className="min-h-screen bg-gray-50">

      <div className="flex min-h-screen">

        {/* SIDEBAR */}

        <aside className="hidden w-64 flex-col bg-slate-900 text-white md:flex">

          {/* LOGO */}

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

          {/* NAVIGATION */}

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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <BarChart3 size={18} />
              Monthly Reports
            </Link>

            <Link
              href="/dashboard/daily-records"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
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

          {/* LOGOUT */}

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

        {/* MAIN */}

        <section className="flex-1">

          {/* HEADER */}

          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">

              <div>

                <h2 className="text-2xl font-bold text-slate-900">
                  Monthly Reports
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  View your monthly Durood and Kalma activity.
                </p>

              </div>

              {/* MONTH SELECTOR */}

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

                  <option value="2026-04">
                    April 2026
                  </option>

                </select>

                <ChevronDown
                  size={16}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

              </div>

            </div>

          </header>

          {/* CONTENT */}

          <div className="p-5 md:p-8">

            {/* ERROR */}

            {error && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {error}
              </div>
            )}

            {/* TITLE */}

            <div className="mb-6">

              <h3 className="text-xl font-bold text-slate-900">
                {formatMonth(month)}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Monthly remembrance summary
              </p>

            </div>

            {/* SUMMARY CARDS */}

            <div className="grid gap-5 md:grid-cols-3">

              {/* DUROOD */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Total Durood
                </p>

                {loading ? (
                  <p className="mt-3 text-2xl text-gray-400">
                    Loading...
                  </p>
                ) : (
                  <h3 className="mt-3 text-3xl font-bold text-emerald-600">
                    {duroodTotal.toLocaleString()}
                  </h3>
                )}

              </div>

              {/* KALMA */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Total Kalma
                </p>

                {loading ? (
                  <p className="mt-3 text-2xl text-gray-400">
                    Loading...
                  </p>
                ) : (
                  <h3 className="mt-3 text-3xl font-bold text-green-600">
                    {kalmaTotal.toLocaleString()}
                  </h3>
                )}

              </div>

              {/* GRAND TOTAL */}

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Grand Total
                </p>

                {loading ? (
                  <p className="mt-3 text-2xl text-gray-400">
                    Loading...
                  </p>
                ) : (
                  <h3 className="mt-3 text-3xl font-bold text-slate-900">
                    {grandTotal.toLocaleString()}
                  </h3>
                )}

              </div>

            </div>

            {/* DAILY BREAKDOWN */}

            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-xl font-bold text-slate-900">
                    Daily Breakdown
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Your daily remembrance records for this month.
                  </p>

                </div>

                <BarChart3
                  size={22}
                  className="text-emerald-600"
                />

              </div>

              <div className="mt-6 overflow-x-auto">

                <table className="w-full min-w-[600px] text-left">

                  <thead>

                    <tr className="border-b border-gray-100 text-xs uppercase text-gray-400">

                      <th className="pb-3 font-medium">
                        Date
                      </th>

                      <th className="pb-3 font-medium">
                        Durood
                      </th>

                      <th className="pb-3 font-medium">
                        Kalma
                      </th>

                      <th className="pb-3 font-medium">
                        Daily Total
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {loading ? (

                      <tr>

                        <td
                          colSpan={4}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          Loading records...
                        </td>

                      </tr>

                    ) : dailyRecords.length === 0 ? (

                      <tr>

                        <td
                          colSpan={4}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          No records found for this month.
                        </td>

                      </tr>

                    ) : (

                      dailyRecords.map((record) => (

                        <tr
                          key={record.date}
                          className="border-b border-gray-50"
                        >

                          <td className="py-4 text-sm text-slate-700">
                            {record.date}
                          </td>

                          <td className="py-4 text-sm font-semibold text-emerald-600">
                            {(record.durood || 0).toLocaleString()}
                          </td>

                          <td className="py-4 text-sm font-semibold text-green-600">
                            {(record.kalma || 0).toLocaleString()}
                          </td>

                          <td className="py-4 text-sm font-bold text-slate-900">
                            {(record.daily_total || 0).toLocaleString()}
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