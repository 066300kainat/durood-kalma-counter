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

type User = {
  id: number;
  name: string;
  email: string;
  role?: string;
  durood?: number;
  kalma?: number;
  total?: number;
};

type UsersResponse = {
  total_users?: number;
  active_users?: number;
  new_this_month?: number;
  users?: User[];
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [newThisMonth, setNewThisMonth] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // --------------------------------------------------
  // FETCH USERS
  // --------------------------------------------------

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Admin login required.");
        return;
      }

      const response = await fetch(`${API_URL}/admin/users`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to load users."
        );
      }

      /*
       * Supports:
       * {
       *   total_users: 3,
       *   active_users: 3,
       *   new_this_month: 1,
       *   users: [...]
       * }
       */

      const userList: User[] = Array.isArray(data)
        ? data
        : data?.users || [];

      setUsers(userList);

      setTotalUsers(
        data?.total_users ?? userList.length
      );

      setActiveUsers(
        data?.active_users ?? userList.length
      );

      setNewThisMonth(
        data?.new_this_month ?? 0
      );

    } catch (err) {
      console.error("Users error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load users."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // LOAD
  // --------------------------------------------------

  useEffect(() => {
    fetchUsers();
  }, []);

  // --------------------------------------------------
  // LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/admin/login";
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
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

        {/* Main */}
        <section className="flex-1">

          {/* Header */}
          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <h2 className="text-2xl font-bold text-slate-900">
              Users
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              View registered users and their remembrance activity.
            </p>

          </header>

          {/* Content */}
          <div className="p-5 md:p-8">

            {/* Error */}
            {error && (
              <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {/* Overview Cards */}
            <div className="mb-6 grid gap-5 sm:grid-cols-3">

              {/* Total Users */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  Total Users
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {loading
                    ? "..."
                    : totalUsers.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Registered users
                </p>

              </div>

              {/* Active Users */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  Active Users
                </p>

                <h3 className="mt-2 text-3xl font-bold text-emerald-600">
                  {loading
                    ? "..."
                    : activeUsers.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Active accounts
                </p>

              </div>

              {/* New This Month */}
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

                <p className="text-sm text-gray-500">
                  New This Month
                </p>

                <h3 className="mt-2 text-3xl font-bold text-green-600">
                  {loading
                    ? "..."
                    : newThisMonth.toLocaleString()}
                </h3>

                <p className="mt-2 text-xs text-gray-400">
                  Newly registered
                </p>

              </div>

            </div>

            {/* Users Table */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <h3 className="text-xl font-bold text-slate-900">
                Registered Users
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                User-wise Durood and Kalma totals.
              </p>

              <div className="mt-6 overflow-x-auto">

                <table className="w-full min-w-[750px] text-left">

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

                    {loading ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          Loading users...
                        </td>
                      </tr>

                    ) : users.length === 0 ? (

                      <tr>
                        <td
                          colSpan={5}
                          className="py-10 text-center text-sm text-gray-400"
                        >
                          No users found.
                        </td>
                      </tr>

                    ) : (

                      users.map((user) => {

                        const durood = Number(
                          user.durood || 0
                        );

                        const kalma = Number(
                          user.kalma || 0
                        );

                        const total =
                          user.total !== undefined
                            ? Number(user.total)
                            : durood + kalma;

                        return (
                          <tr
                            key={user.id}
                            className="border-b border-gray-100 last:border-0"
                          >

                            <td className="py-5 text-sm font-semibold text-slate-700">
                              {user.name}
                            </td>

                            <td className="py-5 text-sm text-gray-500">
                              {user.email}
                            </td>

                            <td className="py-5 text-sm font-semibold text-emerald-600">
                              {durood.toLocaleString()}
                            </td>

                            <td className="py-5 text-sm font-semibold text-green-600">
                              {kalma.toLocaleString()}
                            </td>

                            <td className="py-5 text-sm font-bold text-slate-900">
                              {total.toLocaleString()}
                            </td>

                          </tr>
                        );
                      })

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