"use client";

import Link from "next/link";
import { Moon, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-green-50 to-emerald-50 flex items-center justify-center px-4">

      <div className="w-full max-w-md">

        {/* Main Card */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 text-center">

          {/* Logo */}
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-green-50">
            <Moon
              size={64}
              strokeWidth={1.5}
              className="text-emerald-600"
            />
          </div>

          {/* Title */}
          <h1 className="text-3xl font-bold text-slate-900">
            Durood & Kalma
          </h1>

          <h2 className="text-3xl font-bold text-slate-900">
            Counter
          </h2>

          {/* Description */}
          <p className="mt-5 text-sm leading-6 text-gray-500">
            Apna rozana Durood aur Kalma count record karein
            aur apni ibadat ka hisaab rakhein.
          </p>

          {/* Login Button */}
          <Link
            href="/login"
            className="mt-7 block w-full rounded-lg bg-emerald-600 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Login
          </Link>

          {/* Register Button */}
          <Link
            href="/register"
            className="mt-3 block w-full rounded-lg border border-gray-300 bg-white py-3 text-sm font-semibold text-slate-800 transition hover:bg-gray-50"
          >
            Create Account
          </Link>

          {/* Bottom Text */}
          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
            <Sparkles size={14} />
            Daily remembrance tracker
          </div>

        </div>

      </div>

    </main>
  );
}
