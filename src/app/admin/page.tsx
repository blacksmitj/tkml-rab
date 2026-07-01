"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  Database,
  Trash2,
  Eye,
  RefreshCw,
  FileText,
  CheckCircle,
  AlertCircle,
  ArrowLeft,
  X,
  TrendingUp,
  AlertTriangle,
  LogOut,
} from "lucide-react";
import { toast } from "sonner";

interface RabItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  total: number;
  category: string;
  notes?: string;
}

interface RabProposal {
  id: string;
  participantId: string;
  versionName: string;
  name: string;
  businessType: string;
  createdAt: string;
  updatedAt: string;
  items: RabItem[];
}

const CATEGORY_NAMES: Record<string, string> = {
  A: "Peralatan Usaha",
  B: "Bahan Usaha",
  C: "Biaya Produksi",
  D: "Pemasaran atau Promosi",
};

export default function AdminDashboard() {
  const [proposals, setProposals] = useState<RabProposal[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedProposal, setSelectedProposal] = useState<RabProposal | null>(null);
  const [isDeletingId, setIsDeletingId] = useState<string | null>(null);

  const handleLogout = async () => {
    try {
      const response = await fetch("/api/auth/logout", { method: "POST" });
      if (!response.ok) throw new Error("Gagal logout");
      toast.success("Berhasil keluar!");
      window.location.href = "/login";
    } catch (e) {
      toast.error("Gagal logout");
    }
  };

  const fetchProposals = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin");
      if (!res.ok) {
        throw new Error("Gagal mengambil data dari server");
      }
      const data = await res.json();
      setProposals(data || []);
    } catch (error: any) {
      toast.error(error.message || "Gagal memuat data admin");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus data RAB dengan ID TKML "${id}"? Tindakan ini tidak dapat dibatalkan.`)) {
      return;
    }
    setIsDeletingId(id);
    try {
      const res = await fetch(`/api/admin?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Gagal menghapus data");
      }
      toast.success("RAB berhasil dihapus dari database!");
      setProposals((prev) => prev.filter((p) => p.id !== id));
      if (selectedProposal?.id === id) {
        setSelectedProposal(null);
      }
    } catch (error: any) {
      toast.error(error.message || "Gagal menghapus");
    } finally {
      setIsDeletingId(null);
    }
  };

  // Filter proposals based on search query (ID or Name)
  const filteredProposals = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return proposals;
    return proposals.filter(
      (p) =>
        p.participantId.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.versionName.toLowerCase().includes(q) ||
        p.businessType.toLowerCase().includes(q)
    );
  }, [proposals, searchQuery]);

  // Statistics calculation
  const stats = useMemo(() => {
    const total = proposals.length;
    let validCount = 0;
    let totalValue = 0;

    proposals.forEach((p) => {
      const totalRAB = p.items.reduce((sum, item) => sum + item.total, 0);
      if (totalRAB === 15000000) {
        validCount++;
      }
      totalValue += totalRAB;
    });

    return {
      total,
      validCount,
      invalidCount: total - validCount,
      totalValue,
    };
  }, [proposals]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER BAR */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <Link
                href="/"
                className="p-2 -ml-2 text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                title="Kembali ke Dashboard Input"
              >
                <ArrowLeft size={20} />
              </Link>
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight flex items-center gap-2">
                <Database className="text-indigo-600 dark:text-indigo-400" size={24} />
                <span>Admin Dashboard RAB</span>
              </h1>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm mt-1 ml-8 font-light">
              Pemeriksaan, penyaringan, dan pengawasan draf pengisian RAB TKM Lanjutan.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={fetchProposals}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-750 text-zinc-700 dark:text-zinc-200 rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              <span>Segarkan Data</span>
            </button>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-950/50 rounded-xl text-xs font-bold transition-all cursor-pointer"
            >
              <LogOut size={14} />
              <span>Keluar</span>
            </button>
          </div>
        </div>

        {/* STATISTICS SECTION */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card Total Proposal */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block">Total Draf Masuk</span>
            <span className="text-3xl font-extrabold mt-1 block">{stats.total}</span>
            <div className="text-[10px] text-zinc-400 font-light mt-1">Proposal terdaftar di database</div>
            <div className="absolute right-4 bottom-4 text-indigo-500/10 dark:text-indigo-400/10">
              <FileText size={48} />
            </div>
          </div>

          {/* Card Valid Proposal */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block">RAB Sesuai Ketentuan</span>
            <span className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-450 mt-1 block">{stats.validCount}</span>
            <div className="text-[10px] text-emerald-600/75 dark:text-emerald-400/75 font-light mt-1">Tepat nominal Rp15.000.000</div>
            <div className="absolute right-4 bottom-4 text-emerald-500/10 dark:text-emerald-400/10">
              <CheckCircle size={48} />
            </div>
          </div>

          {/* Card Invalid Proposal */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block">RAB Belum Pas / Invalid</span>
            <span className="text-3xl font-extrabold text-amber-500 mt-1 block">{stats.invalidCount}</span>
            <div className="text-[10px] text-amber-500/75 font-light mt-1">Nominal belum pas Rp15.000.000</div>
            <div className="absolute right-4 bottom-4 text-amber-500/10">
              <AlertTriangle size={48} />
            </div>
          </div>

          {/* Card Total Nilai Belanja */}
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm relative overflow-hidden">
            <span className="text-xs text-zinc-400 uppercase tracking-wider font-semibold block">Total Komitmen Belanja</span>
            <span className="text-xl sm:text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2 block">
              Rp{stats.totalValue.toLocaleString("id-ID")}
            </span>
            <div className="text-[10px] text-zinc-400 font-light mt-1">Total seluruh dana teralokasi</div>
            <div className="absolute right-4 bottom-4 text-indigo-500/10">
              <TrendingUp size={48} />
            </div>
          </div>
        </div>

        {/* SEARCH AND FILTER BAR */}
        <div className="bg-white dark:bg-zinc-900 p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex items-center gap-3">
          <Search className="text-zinc-400 shrink-0" size={18} />
          <input
            type="text"
            placeholder="Cari berdasarkan ID TKML, Nama TKML atau Jenis Usaha..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-sm focus:outline-none text-zinc-800 dark:text-zinc-200 placeholder-zinc-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="text-zinc-400 hover:text-zinc-600"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* TABLE SECTION */}
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px] bg-zinc-50/50 dark:bg-zinc-950/20">
                  <th className="px-6 py-4 font-semibold">ID TKML</th>
                  <th className="px-6 py-4 font-semibold">Versi</th>
                  <th className="px-6 py-4 font-semibold">Nama TKML</th>
                  <th className="px-6 py-4 font-semibold">Jenis Usaha</th>
                  <th className="px-4 py-4 font-semibold text-center">Jumlah Item</th>
                  <th className="px-6 py-4 font-semibold text-right">Total Anggaran</th>
                  <th className="px-6 py-4 font-semibold text-center">Status</th>
                  <th className="px-6 py-4 font-semibold text-center w-36">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-zinc-400 font-light italic">
                      <span className="inline-block h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mb-2"></span>
                      <div>Memuat data draf RAB...</div>
                    </td>
                  </tr>
                ) : filteredProposals.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-zinc-400 font-light italic">
                      Tidak ditemukan data draf RAB yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredProposals.map((prop) => {
                    const totalRAB = prop.items.reduce((sum, item) => sum + item.total, 0);
                    const isValid = totalRAB === 15000000;

                    return (
                      <tr key={prop.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50 transition-colors">
                        <td className="px-6 py-4 font-bold font-mono text-zinc-700 dark:text-zinc-300">
                          {prop.participantId}
                        </td>
                        <td className="px-6 py-4 font-semibold text-indigo-600 dark:text-indigo-400">
                          {prop.versionName}
                        </td>
                        <td className="px-6 py-4 font-semibold text-zinc-800 dark:text-zinc-200">
                          {prop.name}
                        </td>
                        <td className="px-6 py-4 capitalize text-zinc-550 dark:text-zinc-400">
                          {prop.businessType === "non-retail" ? "Tipe 1 (Non Retail)" : "Tipe 2 (Retail)"}
                        </td>
                        <td className="px-4 py-4 text-center font-medium text-zinc-650 dark:text-zinc-400">
                          {prop.items.length} Barang
                        </td>
                        <td className="px-6 py-4 text-right font-extrabold text-zinc-800 dark:text-zinc-200 font-mono">
                          Rp{totalRAB.toLocaleString("id-ID")}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                              isValid
                                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450"
                                : "bg-amber-500/10 text-amber-500"
                            }`}
                          >
                            {isValid ? (
                              <>
                                <CheckCircle size={10} />
                                <span>Pas 15jt</span>
                              </>
                            ) : (
                              <>
                                <AlertCircle size={10} />
                                <span>Belum Pas</span>
                              </>
                            )}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center justify-center gap-2">
                            <button
                              onClick={() => setSelectedProposal(prop)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/30 text-indigo-650 dark:text-indigo-400 hover:bg-indigo-100 dark:hover:bg-indigo-900/50 rounded-lg text-xs font-bold transition-all cursor-pointer"
                              title="Lihat Detail Item"
                            >
                              <Eye size={12} />
                              <span>Detail</span>
                            </button>

                            <button
                              onClick={() => handleDelete(prop.id)}
                              disabled={isDeletingId === prop.id}
                              className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors disabled:opacity-50 cursor-pointer"
                              title="Hapus RAB"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* MODAL DETAL RAB VIEW */}
        {selectedProposal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-zinc-900 rounded-3xl border border-zinc-200 dark:border-zinc-800 shadow-2xl max-w-4xl w-full max-h-[85vh] overflow-hidden flex flex-col">
              
              {/* Modal Header */}
              <div className="flex justify-between items-center p-6 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20">
                <div>
                  <h3 className="font-extrabold text-lg text-zinc-800 dark:text-zinc-150">
                    Rincian Belanja RAB - {selectedProposal.name} ({selectedProposal.versionName})
                  </h3>
                  <p className="text-zinc-450 dark:text-zinc-500 text-xs font-light mt-0.5 font-mono">
                    ID TKML: {selectedProposal.participantId} | Tipe Usaha: {selectedProposal.businessType === "non-retail" ? "Tipe 1 (Non Retail)" : "Tipe 2 (Retail)"}
                  </p>
                </div>
                <button
                  onClick={() => setSelectedProposal(null)}
                  className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full text-zinc-400 hover:text-zinc-650 dark:hover:text-zinc-300 transition-colors cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
                
                {/* Items grouped by category */}
                <div className="space-y-6">
                  {["A", "B", "C", "D"].map((catCode) => {
                    const catItems = selectedProposal.items.filter((item) => item.category === catCode);
                    const catTotal = catItems.reduce((sum, item) => sum + item.total, 0);

                    return (
                      <div key={catCode} className="border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-xs">
                        <div className="bg-zinc-50 dark:bg-zinc-950 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center">
                          <span className="font-bold text-zinc-700 dark:text-zinc-300 text-xs">
                            Kategori {catCode} • {CATEGORY_NAMES[catCode]}
                          </span>
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-xs font-mono">
                            Rp{catTotal.toLocaleString("id-ID")}
                          </span>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                                <th className="px-4 py-2 font-semibold w-8 text-center">No</th>
                                <th className="px-4 py-2 font-semibold">Nama Barang</th>
                                <th className="px-4 py-2 font-semibold text-center w-16">Vol</th>
                                <th className="px-4 py-2 font-semibold text-center w-16">Satuan</th>
                                <th className="px-4 py-2 font-semibold text-right w-28">Harga Satuan</th>
                                <th className="px-4 py-2 font-semibold text-right w-28">Total</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
                              {catItems.length === 0 ? (
                                <tr>
                                  <td colSpan={6} className="px-4 py-4 text-center text-zinc-400 italic font-light">
                                    Tidak ada anggaran terdaftar di kategori ini.
                                  </td>
                                </tr>
                              ) : (
                                catItems.map((item, idx) => (
                                  <tr key={item.id} className="hover:bg-zinc-50/30 dark:hover:bg-zinc-900/30">
                                    <td className="px-4 py-2 text-center text-zinc-400">{idx + 1}</td>
                                    <td className="px-4 py-2">
                                      <div className="font-semibold text-zinc-750 dark:text-zinc-250">{item.name}</div>
                                      {item.notes && <div className="text-[10px] text-zinc-400 font-light mt-0.5 italic">Catatan: {item.notes}</div>}
                                    </td>
                                    <td className="px-4 py-2 text-center">{item.quantity}</td>
                                    <td className="px-4 py-2 text-center">{item.unit}</td>
                                    <td className="px-4 py-2 text-right font-mono">Rp{item.unitPrice.toLocaleString("id-ID")}</td>
                                    <td className="px-4 py-2 text-right font-bold font-mono text-zinc-700 dark:text-zinc-300">
                                      Rp{item.total.toLocaleString("id-ID")}
                                    </td>
                                  </tr>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="flex justify-between items-center p-6 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-950/20">
                <div>
                  <span className="text-zinc-400 text-xs uppercase tracking-wider block">Total Pengeluaran RAB</span>
                  <span className={`text-xl font-extrabold font-mono ${
                    selectedProposal.items.reduce((sum, item) => sum + item.total, 0) === 15000000
                      ? "text-emerald-500"
                      : "text-amber-500"
                  }`}>
                    Rp{selectedProposal.items.reduce((sum, item) => sum + item.total, 0).toLocaleString("id-ID")}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setSelectedProposal(null)}
                    className="px-5 py-2.5 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-300 dark:hover:bg-zinc-700 rounded-xl text-xs font-bold transition-all cursor-pointer"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={() => handleDelete(selectedProposal.id)}
                    className="flex items-center gap-2 px-5 py-2.5 bg-red-650 hover:bg-red-700 text-white rounded-xl text-xs font-bold transition-all hover:shadow-md cursor-pointer"
                  >
                    <Trash2 size={14} />
                    <span>Hapus RAB</span>
                  </button>
                </div>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
