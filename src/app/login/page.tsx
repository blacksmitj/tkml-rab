"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Database, Lock, User, Eye, EyeOff, LogIn } from "lucide-react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      toast.error("Username dan Password wajib diisi!");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal masuk");
      }

      toast.success("Login berhasil! Mengalihkan...");
      router.push("/admin");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Terjadi kesalahan saat masuk");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4 font-sans relative overflow-hidden">
      {/* Background Decorative Blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-blue-600/10 blur-3xl"></div>
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-80 h-80 rounded-full bg-indigo-650/10 blur-3xl"></div>

      <div className="w-full max-w-md z-10 space-y-6">
        
        {/* Logo/Brand */}
        <div className="text-center space-y-2">
          <div className="inline-flex p-3.5 bg-indigo-600/10 rounded-2xl border border-indigo-500/20 text-indigo-400 mb-2 shadow-inner">
            <Database size={28} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
            TKM Lanjutan RAB
          </h1>
          <p className="text-zinc-450 text-xs sm:text-sm font-light">
            Masuk untuk mengakses penyusunan anggaran bantuan.
          </p>
        </div>

        {/* Card Form */}
        <div className="bg-zinc-900/60 backdrop-blur-md rounded-3xl border border-zinc-800/80 p-6 sm:p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Username Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
                Username
              </label>
              <div className="relative flex items-center bg-zinc-950 border border-zinc-800 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all overflow-hidden">
                <div className="pl-4 text-zinc-500 shrink-0">
                  <User size={16} />
                </div>
                <input
                  type="text"
                  placeholder="Masukkan username..."
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={loading}
                  className="w-full bg-transparent px-3 py-3.5 text-sm text-zinc-200 focus:outline-none placeholder-zinc-650 font-medium"
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-zinc-400 uppercase tracking-wider block">
                Password
              </label>
              <div className="relative flex items-center bg-zinc-950 border border-zinc-800 rounded-xl focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-transparent transition-all overflow-hidden">
                <div className="pl-4 text-zinc-500 shrink-0">
                  <Lock size={16} />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan password..."
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  className="w-full bg-transparent px-3 py-3.5 text-sm text-zinc-200 focus:outline-none placeholder-zinc-650 font-medium"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="pr-4 text-zinc-500 hover:text-zinc-350 transition-colors"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-650/50 disabled:cursor-not-allowed text-white rounded-xl text-sm font-bold shadow-lg shadow-indigo-600/10 hover:shadow-indigo-600/20 hover:scale-[1.01] transition-all cursor-pointer mt-2"
            >
              {loading ? (
                <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <LogIn size={16} />
                  <span>Masuk Aplikasi</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer info */}
        <p className="text-[11px] text-center text-zinc-500 font-light">
          Binaan Kementerian Ketenagakerjaan Republik Indonesia
        </p>

      </div>
    </div>
  );
}
