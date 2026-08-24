"use client";

import Link from "next/link";
import { Lock, Mail, Moon, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.detail || "Invalid admin credentials");
      }

      // Make sure logged-in account is actually admin
      if (data?.user?.role !== "admin") {
        throw new Error("This account does not have admin access.");
      }

      // Clear old user/admin authentication
localStorage.removeItem("token");
localStorage.removeItem("access_token");
localStorage.removeItem("user");

// Save admin authentication
localStorage.setItem("access_token", data.access_token);
localStorage.setItem("token", data.access_token);
localStorage.setItem("user", JSON.stringify(data.user));

      // Go to admin dashboard
      router.push("/admin/dashboard");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Admin login failed."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-emerald-950 flex items-center justify-center px-4">

      <div className="w-full max-w-md">

        {/* Logo */}
        <div className="mb-6 text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Moon size={32} />
          </div>

          <h1 className="mt-4 text-2xl font-bold text-white">
            Durood & Kalma
          </h1>

          <p className="mt-1 text-sm text-slate-400">
            Admin Panel
          </p>

        </div>

        {/* Card */}
        <div className="rounded-2xl bg-white p-8 shadow-2xl">

          <div className="text-center">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <ShieldCheck size={25} />
            </div>

            <h2 className="mt-4 text-2xl font-bold text-slate-900">
              Admin Login
            </h2>

            <p className="mt-2 text-sm text-gray-500">
              Login to manage users and remembrance records.
            </p>

          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Form */}
          <form
            onSubmit={handleLogin}
            className="mt-7 space-y-4"
          >

            {/* Email */}
            <div className="relative">

              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                placeholder="Admin Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />

            </div>

            {/* Password */}
            <div className="relative">

              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="password"
                placeholder="Admin Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full rounded-lg border border-gray-300 py-3 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-emerald-600 focus:ring-1 focus:ring-emerald-600"
              />

            </div>

            {/* Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login as Admin"}
            </button>

          </form>

        </div>

        {/* Back */}
        <div className="mt-5 text-center">

          <Link
            href="/"
            className="text-sm text-slate-400 hover:text-white"
          >
            ← Back to Home
          </Link>

        </div>

      </div>

    </main>
  );
}