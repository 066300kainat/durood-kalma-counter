"use client";

import Link from "next/link";
import {
  BarChart3,
  CalendarDays,
  Home,
  LogOut,
  Moon,
  Settings,
  ShieldCheck,
  Lock,
  Mail,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";

const API_URL = "http://127.0.0.1:8000";

type AdminProfile = {
  id: number;
  name: string;
  email: string;
  role: string;
  created_at?: string;
};

export default function AdminSettingsPage() {
  const [profile, setProfile] = useState<AdminProfile | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  // ---------------------------------------------------------
  // GET ADMIN PROFILE
  // ---------------------------------------------------------

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("access_token");

        if (!token) {
          window.location.href = "/admin/login";
          return;
        }

        const response = await fetch(
          `${API_URL}/admin/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data?.detail || "Failed to load admin profile"
          );
        }

        setProfile(data);
        setName(data.name);
        setEmail(data.email);

        // Keep localStorage user data updated
        localStorage.setItem(
          "user",
          JSON.stringify(data)
        );
      } catch (error) {
        setProfileError(
          error instanceof Error
            ? error.message
            : "Failed to load profile"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  // ---------------------------------------------------------
  // UPDATE PROFILE
  // ---------------------------------------------------------

  const handleProfileUpdate = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setProfileMessage("");
    setProfileError("");
    setSavingProfile(true);

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error("Admin session expired. Please login again.");
      }

      const params = new URLSearchParams();

      params.append("name", name.trim());
      params.append("email", email.trim());

      const response = await fetch(
        `${API_URL}/admin/profile?${params.toString()}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to update profile"
        );
      }

      setProfile(data.user);

      localStorage.setItem(
        "user",
        JSON.stringify(data.user)
      );

      setName(data.user.name);
      setEmail(data.user.email);

      setProfileMessage(
        "Profile updated successfully."
      );
    } catch (error) {
      setProfileError(
        error instanceof Error
          ? error.message
          : "Failed to update profile"
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // ---------------------------------------------------------
  // CHANGE PASSWORD
  // ---------------------------------------------------------

  const handlePasswordChange = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "New password and confirm password do not match."
      );
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError(
        "New password must be at least 6 characters."
      );
      return;
    }

    setChangingPassword(true);

    try {
      const token = localStorage.getItem("access_token");

      if (!token) {
        throw new Error(
          "Admin session expired. Please login again."
        );
      }

      const params = new URLSearchParams();

      params.append(
        "current_password",
        currentPassword
      );

      params.append(
        "new_password",
        newPassword
      );

      const response = await fetch(
        `${API_URL}/admin/change-password?${params.toString()}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data?.detail || "Failed to change password"
        );
      }

      setPasswordMessage(
        "Password changed successfully."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      setPasswordError(
        error instanceof Error
          ? error.message
          : "Failed to change password"
      );
    } finally {
      setChangingPassword(false);
    }
  };

  // ---------------------------------------------------------
  // LOGOUT
  // ---------------------------------------------------------

  const handleLogout = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    window.location.href = "/admin/login";
  };

  // ---------------------------------------------------------
  // LOADING
  // ---------------------------------------------------------

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-gray-200 border-t-emerald-600" />

          <p className="mt-4 text-sm text-gray-500">
            Loading admin settings...
          </p>
        </div>
      </main>
    );
  }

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
              <ShieldCheck size={18} />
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
              className="flex items-center gap-3 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium"
            >
              <Settings size={18} />
              Settings
            </Link>

          </nav>

          {/* Logout */}
          <div className="border-t border-slate-700 p-4">

            <button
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
              Admin Settings
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              Manage administrator account settings.
            </p>

          </header>

          {/* Content */}
          <div className="max-w-3xl space-y-6 p-5 md:p-8">

            {/* Profile Error */}
            {profileError && (
              <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                {profileError}
              </div>
            )}

            {/* Admin Profile */}
            <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">

              <div className="flex items-center gap-4 border-b border-gray-100 pb-5">

                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                  <ShieldCheck size={28} />
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    Administrator Profile
                  </h3>

                  <p className="text-sm text-gray-500">
                    Manage administrator information.
                  </p>
                </div>

              </div>

              <form
                onSubmit={handleProfileUpdate}
                className="mt-6 space-y-5"
              >

                {/* Name */}
                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Admin Name
                  </label>

                  <div className="relative">

                    <User
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="text"
                      value={name}
                      onChange={(e) =>
                        setName(e.target.value)
                      }
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 pl-10 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />

                  </div>

                </div>

                {/* Email */}
                <div>

                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Admin Email
                  </label>

                  <div className="relative">

                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                      type="email"
                      value={email}
                      onChange={(e) =>
                        setEmail(e.target.value)
                      }
                      required
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 pl-10 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                    />

                  </div>

                </div>

                {/* Success */}
                {profileMessage && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {profileMessage}
                  </div>
                )}

                {/* Save */}
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-lg bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {savingProfile
                    ? "Saving..."
                    : "Save Changes"}
                </button>

              </form>

            </div>

            {/* Change Password */}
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
                    Update the administrator password.
                  </p>
                </div>

              </div>

              <form
                onSubmit={handlePasswordChange}
                className="mt-6 space-y-4"
              >

                <input
                  type="password"
                  placeholder="Current Password"
                  value={currentPassword}
                  onChange={(e) =>
                    setCurrentPassword(e.target.value)
                  }
                  required
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />

                <input
                  type="password"
                  placeholder="New Password"
                  value={newPassword}
                  onChange={(e) =>
                    setNewPassword(e.target.value)
                  }
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />

                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) =>
                    setConfirmPassword(e.target.value)
                  }
                  required
                  minLength={6}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
                />

                {/* Password Error */}
                {passwordError && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                    {passwordError}
                  </div>
                )}

                {/* Password Success */}
                {passwordMessage && (
                  <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {passwordMessage}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={changingPassword}
                  className="rounded-lg border border-emerald-600 px-6 py-3 text-sm font-semibold text-emerald-600 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {changingPassword
                    ? "Updating..."
                    : "Update Password"}
                </button>

              </form>

            </div>

            {/* Admin Session */}
            <div className="rounded-2xl border border-red-100 bg-white p-6 shadow-sm">

              <h3 className="text-xl font-bold text-slate-900">
                Admin Session
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Sign out from the administrator account.
              </p>

              <button
                onClick={handleLogout}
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