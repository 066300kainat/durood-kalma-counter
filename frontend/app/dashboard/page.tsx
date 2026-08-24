"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronDown,
  Home,
  LogOut,
  Moon,
  BarChart3,
  Settings,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

export default function DashboardPage() {
  const [month, setMonth] = useState("2026-08");

  const [duroodCount, setDuroodCount] = useState("");
  const [kalmaCount, setKalmaCount] = useState("");

  const [monthlyDurood, setMonthlyDurood] = useState(0);
  const [monthlyKalma, setMonthlyKalma] = useState(0);

  const [dailyRecords, setDailyRecords] = useState<any[]>([]);

  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const todayTotal =
    Number(duroodCount || 0) + Number(kalmaCount || 0);

  const monthlyTotal = monthlyDurood + monthlyKalma;

  // -----------------------------------------
  // GET MONTHLY DATA
  // -----------------------------------------

  const loadMonthlyData = async () => {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setErrorMessage("Please login first.");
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
        throw new Error("Failed to load monthly records");
      }

      const data = await response.json();

      setMonthlyDurood(data.monthly_durood || 0);
      setMonthlyKalma(data.monthly_kalma || 0);

      setDailyRecords(data.daily_breakdown || []);
    } catch (error) {
      console.error(error);
      setErrorMessage("Unable to load records.");
    }
  };

  useEffect(() => {
    loadMonthlyData();
  }, [month]);

  // -----------------------------------------
  // SAVE TODAY'S COUNT
  // -----------------------------------------

  const saveTodayCount = async () => {
    setSuccessMessage("");
    setErrorMessage("");

    const durood = Number(duroodCount || 0);
    const kalma = Number(kalmaCount || 0);

    if (durood <= 0 && kalma <= 0) {
      setErrorMessage("Please enter Durood or Kalma count.");
      return;
    }

    try {
      setSaving(true);

      const token = localStorage.getItem("access_token");

      if (!token) {
        setErrorMessage("Please login first.");
        return;
      }

      // Save Durood
      if (durood > 0) {
        const response = await fetch(`${API_URL}/counts`, {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            count_type: "durood",
            count: durood,
            date: new Date().toISOString().split("T")[0],
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to save Durood");
        }
      }

      // Save Kalma
      if (kalma > 0) {
        const response = await fetch(`${API_URL}/counts`, {
          method: "POST",

          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },

          body: JSON.stringify({
            count_type: "kalma",
            count: kalma,
            date: new Date().toISOString().split("T")[0],
          }),
        });

        if (!response.ok) {
          throw new Error("Failed to save Kalma");
        }
      }

      // Success
      setSuccessMessage(
        "Successfully saved today's count!"
      );

      setDuroodCount("");
      setKalmaCount("");

      // Refresh dashboard data
      await loadMonthlyData();

    } catch (error) {
      console.error(error);

      setErrorMessage(
        "Failed to save today's count."
      );
    } finally {
      setSaving(false);
    }
  };

  // -----------------------------------------
  // FORMAT MONTH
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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <Home size={18} />
              Dashboard
            </Link>

            <Link
              href="/dashboard/monthly-reports"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
            >
              <BarChart3 size={18} />
              Monthly Reports
            </Link>

            <Link
              href="/dashboard/daily-records"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
            >
              <CalendarDays size={18} />
              Daily Records
            </Link>

            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
            >
              <Settings size={18} />
              Settings
            </Link>

          </nav>

          <div className="border-t border-slate-700 p-4">

            <Link
              href="/login"
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 hover:bg-slate-800"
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
                  Assalam-o-Alaikum 👋
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Keep track of your daily remembrance.
                </p>

              </div>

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

          {/* CONTENT */}

          <div className="p-5 md:p-8">

            {/* SUCCESS MESSAGE */}

            {successMessage && (
              <div className="mb-5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                ✓ {successMessage}
              </div>
            )}

            {/* ERROR */}

            {errorMessage && (
              <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                {errorMessage}
              </div>
            )}

            {/* CARDS */}

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Monthly Total
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {monthlyTotal.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-emerald-600">
                  {formatMonth(month)}
                </p>

              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Durood
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {monthlyDurood.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  This month
                </p>

              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm font-medium text-gray-500">
                  Kalma
                </p>

                <h3 className="mt-3 text-3xl font-bold text-slate-900">
                  {monthlyKalma.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  This month
                </p>

              </div>

            </div>

            {/* TODAY */}

            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <h3 className="text-xl font-bold text-slate-900">
                Today's Remembrance
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Enter the number of Durood and Kalma you recited today.
              </p>

              <div className="mt-6 grid gap-5 md:grid-cols-2">

                {/* DUROOD */}

                <div className="rounded-xl bg-emerald-50 p-5">

                  <label className="mb-2 block text-sm font-semibold text-emerald-900">
                    Durood Shareef
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={duroodCount}
                    onChange={(e) =>
                      setDuroodCount(e.target.value)
                    }
                    placeholder="e.g. 500"
                    className="w-full rounded-lg border border-emerald-200 bg-white px-4 py-3 text-lg font-semibold text-slate-900 outline-none focus:border-emerald-600"
                  />

                </div>

                {/* KALMA */}

                <div className="rounded-xl bg-green-50 p-5">

                  <label className="mb-2 block text-sm font-semibold text-green-900">
                    Kalma
                  </label>

                  <input
                    type="number"
                    min="0"
                    value={kalmaCount}
                    onChange={(e) =>
                      setKalmaCount(e.target.value)
                    }
                    placeholder="e.g. 200"
                    className="w-full rounded-lg border border-green-200 bg-white px-4 py-3 text-lg font-semibold text-slate-900 outline-none focus:border-green-600"
                  />

                </div>

              </div>

              {/* TOTAL */}

              <div className="mt-5 rounded-lg bg-gray-50 px-5 py-4">

                <div className="flex items-center justify-between">

                  <span className="text-sm font-medium text-gray-500">
                    Today's Total
                  </span>

                  <span className="text-xl font-bold text-slate-900">
                    {todayTotal.toLocaleString()}
                  </span>

                </div>

              </div>

              {/* SAVE */}

              <button
                type="button"
                onClick={saveTodayCount}
                disabled={saving}
                className="mt-5 w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saving
                  ? "Saving..."
                  : "Save Today's Count"}
              </button>

            </div>

            {/* DAILY RECORDS */}

            <div className="mt-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center justify-between">

                <div>

                  <h3 className="text-xl font-bold text-slate-900">
                    Daily Records
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    Your recent remembrance activity.
                  </p>

                </div>

                <BarChart3
                  size={22}
                  className="text-emerald-600"
                />

              </div>

              <div className="mt-5 overflow-x-auto">

                <table className="w-full min-w-[500px] text-left">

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
                        Total
                      </th>

                    </tr>

                  </thead>

                  <tbody>

                    {dailyRecords.length === 0 ? (

                      <tr>

                        <td
                          colSpan={4}
                          className="py-8 text-center text-sm text-gray-400"
                        >
                          No records found.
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

                          <td className="py-4 text-sm font-medium text-emerald-600">
                            {record.durood || 0}
                          </td>

                          <td className="py-4 text-sm font-medium text-green-600">
                            {record.kalma || 0}
                          </td>

                          <td className="py-4 text-sm font-bold text-slate-900">
                            {record.daily_total || 0}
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