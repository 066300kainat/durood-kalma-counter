"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Home,
  LogOut,
  Moon,
  Settings,
  User,
  Mail,
  Lock,
} from "lucide-react";
import { useEffect, useState } from "react";

type UserData = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function SettingsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        setError("Please login first.");
        setLoading(false);
        return;
      }

      const response = await fetch(
        "http://localhost:8000/auth/me",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error("Failed to load profile.");
      }

      const data: UserData = await response.json();

      setName(data.name);
      setEmail(data.email);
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

  async function saveProfile() {
    setMessage("");
    setError("");
    setSavingProfile(true);

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please login first.");
      }

      const response = await fetch(
        "http://localhost:8000/auth/me",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            name,
            email,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to update profile."
        );
      }

      setName(data.user.name);
      setEmail(data.user.email);

      setMessage("Profile updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSavingProfile(false);
    }
  }

  async function updatePassword() {
    setMessage("");
    setError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setError("Please fill all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    setChangingPassword(true);

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Please login first.");
      }

      const response = await fetch(
        "http://localhost:8000/auth/change-password",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            current_password: currentPassword,
            new_password: newPassword,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Failed to update password."
        );
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setMessage("Password updated successfully.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setChangingPassword(false);
    }
  }

  function logout() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user");

    window.location.href = "/login";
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
              className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <CalendarDays size={18} />
              Daily Records
            </Link>

            <Link
              href="/dashboard/settings"
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <Settings size={18} />
              Settings
            </Link>

          </nav>

          <div className="border-t border-slate-700 p-4">

            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm text-slate-300 transition hover:bg-slate-800"
            >
              <LogOut size={18} />
              Logout
            </button>

          </div>

        </aside>

        {/* Main */}
        <section className="flex-1">

          <header className="border-b border-gray-200 bg-white px-5 py-5 md:px-8">

            <h2 className="text-2xl font-bold text-slate-900">
              Settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage your account and profile settings.
            </p>


          </header>

          <div className="max-w-3xl space-y-6 p-5 md:p-8">

            {message && (
              <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
                {message}
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                {error}
              </div>
            )}

            {/* Profile */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center gap-4 border-b border-gray-100 pb-5">

                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <User size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Profile Information
                  </h3>

                  <p className="text-sm text-gray-500">
                    Update your personal information.
                  </p>
                </div>

              </div>

              <div className="mt-6 space-y-5">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Full Name
                  </label>

                  <div className="relative">
                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={loading}
                      className="w-full rounded-lg border border-gray-300 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600 disabled:bg-gray-100"
                    />
                  </div>
                </div>

                <button
                  type="button"
                  onClick={saveProfile}
                  disabled={savingProfile || loading}
                  className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile ? "Saving..." : "Save Changes"}
                </button>

              </div>

            </div>

            {/* Password */}
<div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

  <div className="flex items-center gap-4 border-b border-gray-100 pb-5">

    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-50 text-green-600">
      <Lock size={23} />
    </div>

    <div>
      <h3 className="text-xl font-bold text-slate-900">
        Change Password
      </h3>

      <p className="text-sm text-gray-500">
        Update your account password.
      </p>
    </div>

  </div>

  <div className="mt-6 space-y-5">

    {/* Current Password */}
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Current Password
      </label>

      <input
        type="password"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        placeholder="Enter your current password"
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </div>

    {/* New Password */}
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        New Password
      </label>

      <input
        type="password"
        value={newPassword}
        onChange={(e) => setNewPassword(e.target.value)}
        placeholder="Enter your new password"
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </div>

    {/* Confirm Password */}
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        Confirm New Password
      </label>

      <input
        type="password"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        placeholder="Re-enter your new password"
        className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
      />
    </div>

    <button
      type="button"
      onClick={updatePassword}
      disabled={changingPassword}
      className="rounded-lg border border-emerald-600 px-6 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {changingPassword ? "Updating..." : "Update Password"}
    </button>

  </div>

</div>
            {/* Account */}
            <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

              <h3 className="text-xl font-bold text-slate-900">
                Account
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Sign out from your account.
              </p>

              <button
                onClick={logout}
                className="mt-5 inline-flex items-center gap-2 rounded-lg border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
              >
                <LogOut size={17} />
                Logout
              </button>

            </div>

          </div>

        </section>

      </div>
    </main>
  );
}