"use client";

import React, { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { templates } from "../lib/templates";
import {
  RABItem,
  RABCategory,
  RABType,
  ValidationStatus,
  CategoryBudgetInfo,
} from "../lib/types";
import {
  AlertTriangle,
  CheckCircle,
  Plus,
  Trash,
  Printer,
  RefreshCw,
  Info,
  FileText,
  HelpCircle,
  TrendingUp,
  X,
  AlertCircle,
  Save,
  Search,
  Database,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { toast } from "sonner";

const CATEGORY_NAMES: Record<RABCategory, string> = {
  A: "Peralatan Usaha",
  B: "Bahan Usaha",
  C: "Biaya Produksi",
  D: "Pemasaran atau Promosi",
};

const CATEGORY_LIMITS: Record<
  RABType,
  Record<RABCategory, { min: number; max: number }>
> = {
  "non-retail": {
    A: { min: 60, max: 80 },
    B: { min: 14, max: 20 },
    C: { min: 5, max: 14 },
    D: { min: 1, max: 2 },
  },
  retail: {
    A: { min: 40, max: 59 },
    B: { min: 21, max: 49 },
    C: { min: 5, max: 10 },
    D: { min: 1, max: 2 },
  },
};

const BANNED_KEYWORDS = [
  {
    keyword: "motor",
    label: "Kendaraan bermotor",
    categories: ["A", "B", "C", "D"],
  },
  {
    keyword: "mobil",
    label: "Kendaraan bermotor",
    categories: ["A", "B", "C", "D"],
  },
  {
    keyword: "kendaraan",
    label: "Kendaraan bermotor",
    categories: ["A", "B", "C", "D"],
  },
  {
    keyword: "renovasi",
    label: "Upah renovasi / pembangunan",
    categories: ["C"],
  },
  { keyword: "pembangunan", label: "Upah pembangunan", categories: ["C"] },
  { keyword: "upah pembangunan", label: "Upah pembangunan", categories: ["C"] },
  { keyword: "upah renovasi", label: "Upah renovasi", categories: ["C"] },
  {
    keyword: "konsumsi",
    label: "Konsumsi / makanan ringan",
    categories: ["B"],
  },
  { keyword: "snack", label: "Konsumsi / makanan ringan", categories: ["B"] },
  {
    keyword: "makan siang",
    label: "Konsumsi / makanan rapat",
    categories: ["B"],
  },
  { keyword: "makanan", label: "Makanan / konsumsi rapat", categories: ["B"] },
  { keyword: "listrik", label: "Tagihan utilitas listrik", categories: ["C"] },
  { keyword: "tagihan air", label: "Tagihan utilitas air", categories: ["C"] },
  {
    keyword: "telepon",
    label: "Tagihan telepon / pulsa kantor",
    categories: ["C"],
  },
  { keyword: "internet", label: "Tagihan internet bulanan", categories: ["C"] }, // Note: "internet cepat" in A and "paket data" in D are allowed
];

interface CategoryHeaderStickyProps {
  catCode: RABCategory;
  categoryName: string;
  limit: { min: number; max: number };
  nominal: number;
  pct: number;
  isOut: boolean;
  totalBudget: number;
  categoryTotals: Record<RABCategory, number>;
  categoryPercentages: Record<RABCategory, number>;
}

function CategoryHeaderSticky({
  catCode,
  categoryName,
  limit,
  nominal,
  pct,
  isOut,
  totalBudget,
  categoryTotals,
  categoryPercentages,
}: CategoryHeaderStickyProps) {
  return (
    <div
      className="sticky top-0 z-30 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800 py-4 px-4 md:px-6 md:rounded-t-2xl shadow-sm"
    >
      {/* Title & Stats */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="font-extrabold text-zinc-700 dark:text-zinc-300 text-sm">
            Kategori {catCode} • {categoryName}
          </h3>
          <p className="text-[11px] text-zinc-400 font-light mt-0.5">
            Ketentuan Batasan: {limit.min}%–{limit.max}% dari total dana bantuan.
          </p>
        </div>

        <div className="text-right flex flex-col items-end">
          <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-sm">
            Rp{nominal.toLocaleString("id-ID")}
          </span>
          <span className="text-[10px] text-zinc-400 font-light">
            Proporsi: {pct}%
          </span>
        </div>
      </div>

      {/* Progress Bar & Bounds */}
      <div className="mt-2.5 space-y-1.5">
        <div className="bg-zinc-100 dark:bg-zinc-950 rounded-full overflow-hidden relative border border-zinc-200 dark:border-zinc-850/80 h-3">
          {/* Ideal Zone Indicator */}
          <div
            className="absolute top-0 bottom-0 bg-emerald-500/15 border-x border-emerald-500/30"
            style={{
              left: `${limit.min}%`,
              right: `${100 - limit.max}%`,
            }}
          ></div>

          {/* Current Value Fill */}
          <div
            className={`h-full ${isOut ? "bg-red-500" : "bg-indigo-600 dark:bg-indigo-500"}`}
            style={{
              width: `${Math.min(100, (nominal / totalBudget) * 105)}%`,
            }}
          ></div>
        </div>

        <div className="flex justify-between text-[10px] text-zinc-450 dark:text-zinc-500 font-light">
          <span>
            Target: {limit.min}% (Rp{((limit.min / 100) * totalBudget).toLocaleString("id-ID")})
          </span>
          <span>
            Maks: {limit.max}% (Rp{((limit.max / 100) * totalBudget).toLocaleString("id-ID")})
          </span>
        </div>
      </div>
    </div>
  );
}

export default function RabDashboard() {
  const [businessType, setBusinessType] = useState<RABType>("non-retail");
  const [items, setItems] = useState<RABItem[]>([]);
  const [selectedPresetId, setSelectedPresetId] = useState<string>("custom");
  const [isPrintMode, setIsPrintMode] = useState<boolean>(false);
  const [activeMobileTab, setActiveMobileTab] = useState<
    "identity" | "overview" | "items" | "validations"
  >("identity");

  const [proposalId, setProposalId] = useState<string>("");
  const [recipientName, setRecipientName] = useState<string>("");
  const [versionName, setVersionName] = useState<string>("Versi 1");
  const [participantVersions, setParticipantVersions] = useState<{ id: string; versionName: string; updatedAt: string }[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [isLoadingProposal, setIsLoadingProposal] = useState<boolean>(false);
  const [searchProposalId, setSearchProposalId] = useState<string>("");
  const [mySavedProposals, setMySavedProposals] = useState<{ id: string; name: string; businessType: string; updatedAt: string }[]>([]);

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

  // Load from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("my_rab_proposals");
      if (saved) {
        try {
          setMySavedProposals(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const handleSaveToDatabase = async () => {
    if (!proposalId.trim()) {
      toast.error("ID TKML wajib diisi!");
      return;
    }
    if (!recipientName.trim()) {
      toast.error("Nama TKML wajib diisi!");
      return;
    }
    setIsSaving(true);
    try {
      const response = await fetch("/api/rab", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: proposalId.trim(),
          name: recipientName.trim(),
          businessType,
          versionName: versionName.trim() || "Versi 1",
          items,
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menyimpan data");
      }

      toast.success("RAB berhasil disimpan ke database!");

      // Refresh version list for active participant
      const refreshRes = await fetch(`/api/rab?id=${encodeURIComponent(proposalId.trim())}`);
      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        setParticipantVersions(refreshData.versions || []);
      }

      // Update local storage tracking list
      const newSavedItem = {
        id: proposalId.trim(),
        name: recipientName.trim(),
        businessType,
        updatedAt: new Date().toISOString(),
      };
      const updated = [newSavedItem, ...mySavedProposals.filter((p) => p.id !== newSavedItem.id)];
      setMySavedProposals(updated);
      localStorage.setItem("my_rab_proposals", JSON.stringify(updated));
    } catch (err: any) {
      toast.error(err.message || "Terjadi kesalahan saat menyimpan");
    } finally {
      setIsSaving(false);
    }
  };

  const handleLoadSpecificVersion = async (id: string, version: string) => {
    setIsLoadingProposal(true);
    try {
      const response = await fetch(
        `/api/rab?id=${encodeURIComponent(id.trim())}&version=${encodeURIComponent(version.trim())}`
      );
      if (!response.ok) {
        throw new Error("Gagal memuat versi spesifik.");
      }
      const data = await response.json();
      setProposalId(data.participantId);
      setRecipientName(data.name);
      setBusinessType(data.businessType as RABType);
      setVersionName(data.versionName);
      setItems(data.items || []);
      setSelectedPresetId("custom");
      toast.success(`Berhasil memuat ${data.versionName}!`);
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat versi");
    } finally {
      setIsLoadingProposal(false);
    }
  };

  const handleLoadFromDatabase = async (idToSearch?: string) => {
    const targetId = idToSearch || searchProposalId;
    if (!targetId.trim()) {
      toast.error("Masukkan ID TKML yang ingin dicari!");
      return;
    }
    setIsLoadingProposal(true);
    try {
      const response = await fetch(`/api/rab?id=${encodeURIComponent(targetId.trim())}`);
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error("Data TKML tidak ditemukan di database.");
        }
        const errData = await response.json();
        throw new Error(errData.error || "Gagal memuat data");
      }

      const data = await response.json();
      setProposalId(data.id);
      setRecipientName(data.name);
      setBusinessType(data.businessType as RABType);
      setParticipantVersions(data.versions || []);
      
      if (data.versions && data.versions.length > 0) {
        // Load the latest version by default
        await handleLoadSpecificVersion(data.id, data.versions[0].versionName);
      } else {
        toast.info("Peserta ditemukan tapi belum memiliki draf RAB.");
      }

      // Update local storage tracking list
      const newSavedItem = {
        id: data.id,
        name: data.name,
        businessType: data.businessType,
        updatedAt: new Date().toISOString(),
      };
      const updated = [newSavedItem, ...mySavedProposals.filter((p) => p.id !== newSavedItem.id)];
      setMySavedProposals(updated);
      localStorage.setItem("my_rab_proposals", JSON.stringify(updated));
    } catch (err: any) {
      toast.error(err.message || "Gagal memuat RAB");
    } finally {
      setIsLoadingProposal(false);
    }
  };

  const handleRemoveFromLocalTrack = (idToRemove: string) => {
    const updated = mySavedProposals.filter((p) => p.id !== idToRemove);
    setMySavedProposals(updated);
    localStorage.setItem("my_rab_proposals", JSON.stringify(updated));
    toast.info("Akses cepat untuk proposal dihapus dari perangkat ini.");
  };

  // Form states for adding items
  const [newItems, setNewItems] = useState<
    Record<
      RABCategory,
      {
        name: string;
        quantity: number;
        unit: string;
        unitPrice: number;
        notes: string;
      }
    >
  >({
    A: { name: "", quantity: 1, unit: "Unit", unitPrice: 0, notes: "" },
    B: { name: "", quantity: 1, unit: "Kg", unitPrice: 0, notes: "" },
    C: { name: "", quantity: 1, unit: "Bulan", unitPrice: 0, notes: "" },
    D: { name: "", quantity: 1, unit: "Pcs", unitPrice: 0, notes: "" },
  });

  // Load preset template
  useEffect(() => {
    const preset = templates.find((t) => t.id === selectedPresetId);
    if (preset) {
      setItems(JSON.parse(JSON.stringify(preset.items)));
      setBusinessType(preset.type);
    }
  }, [selectedPresetId]);

  // Financial summaries
  const totalBudget = 15000000;
  const currentTotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.total, 0);
  }, [items]);

  const categoryTotals = useMemo(() => {
    const totals: Record<RABCategory, number> = { A: 0, B: 0, C: 0, D: 0 };
    items.forEach((item) => {
      if (totals[item.category] !== undefined) {
        totals[item.category] += item.total;
      }
    });
    return totals;
  }, [items]);

  // Category percentages based on EXACT totalBudget Rp15.000.000 (pedoman hitung dari total dana)
  const categoryPercentages = useMemo(() => {
    const percentages: Record<RABCategory, number> = { A: 0, B: 0, C: 0, D: 0 };
    Object.keys(categoryTotals).forEach((key) => {
      const cat = key as RABCategory;
      percentages[cat] = Number(
        ((categoryTotals[cat] / totalBudget) * 100).toFixed(2),
      );
    });
    return percentages;
  }, [categoryTotals]);

  // Redirection info/calculations (Pengalihan sisa anggaran)
  // If Bahan (B), Produksi (C), Promosi (D) are below their max limits, they have "sisa" or unused potential.
  // The system allows redirection to A.
  const redirectionStatus = useMemo(() => {
    const limits = CATEGORY_LIMITS[businessType];
    const unusedB = Math.max(
      0,
      (limits.B.max / 100) * totalBudget - categoryTotals.B,
    );
    const unusedC = Math.max(
      0,
      (limits.C.max / 100) * totalBudget - categoryTotals.C,
    );
    const unusedD = Math.max(
      0,
      (limits.D.max / 100) * totalBudget - categoryTotals.D,
    );
    const totalUnusedOther = unusedB + unusedC + unusedD;

    return {
      unusedB,
      unusedC,
      unusedD,
      totalUnusedOther,
      isRedirectedToA: categoryTotals.A > (limits.A.max / 100) * totalBudget,
    };
  }, [categoryTotals, businessType]);

  // Comprehensive rule validation
  const validationStatuses = useMemo<ValidationStatus[]>(() => {
    const statusList: ValidationStatus[] = [];
    const limits = CATEGORY_LIMITS[businessType];

    // Rule 1: Total budget must be exactly Rp15,000,000
    if (currentTotal === totalBudget) {
      statusList.push({
        id: 1,
        name: "Total Anggaran Pas Rp15.000.000",
        status: "valid",
        message: "Total pengeluaran tepat Rp15.000.000.",
      });
    } else {
      const diff = totalBudget - currentTotal;
      statusList.push({
        id: 1,
        name: "Total Anggaran Wajib Rp15.000.000",
        status: "invalid",
        message:
          diff > 0
            ? `Kekurangan Rp${diff.toLocaleString("id-ID")} (Total saat ini: Rp${currentTotal.toLocaleString("id-ID")})`
            : `Kelebihan Rp${Math.abs(diff).toLocaleString("id-ID")} (Total saat ini: Rp${currentTotal.toLocaleString("id-ID")})`,
      });
    }

    // Rules 2-4: Category proportions
    (Object.keys(CATEGORY_NAMES) as RABCategory[]).forEach((cat, idx) => {
      const pct = categoryPercentages[cat];
      const nominal = categoryTotals[cat];
      const limit = limits[cat];
      const minNom = (limit.min / 100) * totalBudget;
      const maxNom = (limit.max / 100) * totalBudget;

      // Handle redirect allowance:
      // If we overspend in Peralatan (A), check if it's due to redirection from underutilizing B, C, D.
      let isValid = pct >= limit.min && pct <= limit.max;
      let msg = `Alokasi ${pct}% (Rp${nominal.toLocaleString("id-ID")}). Batas ketentuan: ${limit.min}%–${limit.max}% (Rp${minNom.toLocaleString("id-ID")}–Rp${maxNom.toLocaleString("id-ID")}).`;

      if (cat === "A" && nominal > maxNom) {
        // Over Peralatan limit is allowed IF other categories have matching unused room
        const maxAllowedWithRedirection =
          maxNom + redirectionStatus.totalUnusedOther;
        if (nominal <= maxAllowedWithRedirection) {
          isValid = true;
          msg = `Alokasi ${pct}% (Rp${nominal.toLocaleString("id-ID")}). Melebihi batas awal ${limit.max}% tetapi diperbolehkan karena pengalihan sisa anggaran dari Bahan, Produksi, atau Promosi yang tidak terserap maksimal.`;
        } else {
          msg = `Alokasi ${pct}% (Rp${nominal.toLocaleString("id-ID")}). Melebihi batas maksimal bahkan setelah ditambahkan pengalihan sisa anggaran yang tersedia (Maksimal diperbolehkan: Rp${maxAllowedWithRedirection.toLocaleString("id-ID")}).`;
        }
      }

      statusList.push({
        id: 2 + idx,
        name: `Proporsi Kategori ${cat} (${CATEGORY_NAMES[cat]})`,
        status: isValid ? "valid" : "invalid",
        message: msg,
        category: cat,
      });
    });

    // Rule 5 & 9 & 10: Prohibited items
    let hasBannedItem = false;
    const bannedDetails: string[] = [];
    items.forEach((item) => {
      const itemNameLower = item.name.toLowerCase();

      BANNED_KEYWORDS.forEach((rule) => {
        if (
          rule.categories.includes(item.category) &&
          itemNameLower.includes(rule.keyword)
        ) {
          // Exceptions check:
          // "internet cepat" or "cloud" is allowed in A (Peralatan)
          if (
            item.category === "A" &&
            rule.keyword === "internet" &&
            itemNameLower.includes("cepat")
          )
            return;
          // "paket data" or "pulsa" is allowed in D (Promosi)
          if (
            item.category === "D" &&
            rule.keyword === "internet" &&
            itemNameLower.includes("data")
          )
            return;

          hasBannedItem = true;
          bannedDetails.push(
            `"${item.name}" di Kategori ${item.category} mengandung kata kunci yang dilarang (${rule.label}).`,
          );
        }
      });
    });

    statusList.push({
      id: 6,
      name: "Item yang Dilarang",
      status: hasBannedItem ? "invalid" : "valid",
      message: hasBannedItem
        ? `Ditemukan pelanggaran: ${bannedDetails.join(" | ")}`
        : "Tidak ada item yang dilarang terdeteksi.",
    });

    // Rule 6: Laptop/HP/Tablet max 30% of total category A (Peralatan Usaha)
    const catAItems = items.filter((i) => i.category === "A");
    const deviceItems = catAItems.filter((item) => {
      const n = item.name.toLowerCase();
      return (
        n.includes("laptop") ||
        n.includes("tablet") ||
        n.includes("ipad") ||
        n.includes("handphone") ||
        n.includes("hp") ||
        n.includes("smartphone")
      );
    });
    const deviceTotal = deviceItems.reduce((sum, item) => sum + item.total, 0);
    const catATotal = categoryTotals.A;
    const devicePctOfA = catATotal > 0 ? (deviceTotal / catATotal) * 100 : 0;

    if (deviceTotal === 0) {
      statusList.push({
        id: 7,
        name: "Batas Pembelian Gadget (Laptop/Tablet/HP)",
        status: "valid",
        message:
          "Tidak ada pembelian gadget (Laptop/Tablet/HP) dalam usulan Peralatan.",
      });
    } else {
      const maxGadgetNominal = catATotal * 0.3;
      const isGadgetValid = deviceTotal <= maxGadgetNominal;
      statusList.push({
        id: 7,
        name: "Batas Pembelian Gadget (Laptop/Tablet/HP)",
        status: isGadgetValid ? "valid" : "invalid",
        message: `Total Gadget: Rp${deviceTotal.toLocaleString("id-ID")} (${devicePctOfA.toFixed(1)}% dari total Peralatan). Batas maksimal 30% dari total Peralatan (Maksimal: Rp${maxGadgetNominal.toLocaleString("id-ID")}).`,
      });
    }

    // Rule 7: Rent max 1 month
    const rentItems = items.filter((item) => {
      const n = item.name.toLowerCase();
      return (
        n.includes("sewa bangunan") ||
        n.includes("sewa ruko") ||
        n.includes("sewa toko") ||
        n.includes("sewa gedung") ||
        n.includes("sewa tanah")
      );
    });
    const invalidRent = rentItems.filter((item) => item.quantity > 1);

    if (rentItems.length === 0) {
      statusList.push({
        id: 8,
        name: "Durasi Sewa Tempat Usaha",
        status: "valid",
        message: "Tidak ada pengeluaran sewa tempat usaha.",
      });
    } else if (invalidRent.length > 0) {
      statusList.push({
        id: 8,
        name: "Durasi Sewa Tempat Usaha",
        status: "invalid",
        message: `Pelanggaran durasi sewa: ${invalidRent.map((i) => `"${i.name}" sebesar ${i.quantity} bulan (Maksimal 1 bulan)`).join(", ")}.`,
      });
    } else {
      statusList.push({
        id: 8,
        name: "Durasi Sewa Tempat Usaha",
        status: "valid",
        message: "Sewa tempat usaha sesuai ketentuan (maksimal 1 bulan).",
      });
    }

    // Rule 8: Promosi Kemnaker identity check
    const catDItems = items.filter((i) => i.category === "D");
    const missingIdentity = catDItems.filter((item) => {
      const text = (item.name + " " + (item.notes || "")).toLowerCase();
      return (
        !text.includes("kemnaker") &&
        !text.includes("kementerian ketenagakerjaan") &&
        !text.includes("binaan")
      );
    });

    if (catDItems.length === 0) {
      statusList.push({
        id: 9,
        name: "Identitas Binaan Kemnaker pada Media Promosi",
        status: "info",
        message:
          'Belum ada promosi yang dianggarkan. Promosi wajib mencantumkan logo & tulisan "Binaan Kemnaker".',
      });
    } else if (missingIdentity.length > 0) {
      statusList.push({
        id: 9,
        name: "Identitas Binaan Kemnaker pada Media Promosi",
        status: "info",
        message: `Rekomendasi: Harap cantumkan "Binaan Kemnaker" / Logo Kemnaker pada item: ${missingIdentity.map((i) => `"${i.name}"`).join(", ")}.`,
      });
    } else {
      statusList.push({
        id: 9,
        name: "Identitas Binaan Kemnaker pada Media Promosi",
        status: "valid",
        message: "Semua media promosi sudah mencantumkan identitas Kemnaker.",
      });
    }

    return statusList;
  }, [
    items,
    categoryTotals,
    categoryPercentages,
    businessType,
    redirectionStatus,
  ]);

  const isValidRAB = useMemo(() => {
    return validationStatuses.every(
      (v) => v.status === "valid" || v.status === "info",
    );
  }, [validationStatuses]);

  const validationErrorsByGroup = useMemo(() => {
    const errors = {
      overall: false,
      A: false,
      B: false,
      C: false,
      D: false,
      items: {} as Record<string, string>,
    };

    validationStatuses.forEach((v) => {
      if (v.status === "invalid") {
        if (v.id === 1) errors.overall = true;
        if (v.id === 2) errors.A = true;
        if (v.id === 3) errors.B = true;
        if (v.id === 4) errors.C = true;
        if (v.id === 5) errors.D = true;
        
        if (v.id === 6 || v.id === 7 || v.id === 8 || v.id === 9) {
          items.forEach((item) => {
            if (v.id === 6) {
              const bannedWords = ["handphone", "hp", "smartphone", "motor", "mobil", "renovasi", "upah", "gaji", "honor"];
              const nameLower = item.name.toLowerCase();
              if (bannedWords.some(w => nameLower.includes(w))) {
                errors.items[item.id] = "Barang dilarang sesuai Pedoman Kemnaker!";
                if (item.category === "A") errors.A = true;
                if (item.category === "B") errors.B = true;
                if (item.category === "C") errors.C = true;
                if (item.category === "D") errors.D = true;
              }
            }
            if (v.id === 7) {
              const nameLower = item.name.toLowerCase();
              if (nameLower.includes("laptop") || nameLower.includes("komputer") || nameLower.includes("pc")) {
                if (item.unitPrice > 10000000 || item.quantity > 1) {
                  errors.items[item.id] = "Laptop/PC maksimal 1 unit & harga Rp10jt!";
                  errors.A = true;
                }
              }
            }
            if (v.id === 8) {
              const nameLower = item.name.toLowerCase();
              if (
                nameLower.includes("sewa bangunan") ||
                nameLower.includes("sewa ruko") ||
                nameLower.includes("sewa toko") ||
                nameLower.includes("sewa gedung") ||
                nameLower.includes("sewa tanah")
              ) {
                if (item.quantity > 1) {
                  errors.items[item.id] = "Sewa tempat maksimal 1 bulan!";
                  if (item.category === "A") errors.A = true;
                  if (item.category === "B") errors.B = true;
                  if (item.category === "C") errors.C = true;
                  if (item.category === "D") errors.D = true;
                }
              }
            }
          });
        }
      }
    });

    return errors;
  }, [validationStatuses, items]);

  // Actions
  const handleAddItem = (category: RABCategory) => {
    const raw = newItems[category];
    if (!raw.name || raw.quantity <= 0 || raw.unitPrice <= 0) return;

    const newItem: RABItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: raw.name,
      quantity: raw.quantity,
      unit: raw.unit,
      unitPrice: raw.unitPrice,
      total: raw.quantity * raw.unitPrice,
      category,
      notes: raw.notes,
    };

    setItems([...items, newItem]);
    // Reset form for this category
    setNewItems((prev) => ({
      ...prev,
      [category]: {
        name: "",
        quantity: 1,
        unit: raw.unit,
        unitPrice: 0,
        notes: "",
      },
    }));
  };

  const handleDeleteItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  const handleUpdateItemValue = (
    id: string,
    field: keyof RABItem,
    val: any,
  ) => {
    setItems(
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: val };
          if (field === "quantity" || field === "unitPrice") {
            updated.total = updated.quantity * updated.unitPrice;
          }
          return updated;
        }
        return item;
      }),
    );
  };

  const handleReset = () => {
    setItems([]);
  };

  return (
    <div
      className={`min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 ${isPrintMode ? "p-0 bg-white dark:bg-white text-black" : "p-4 sm:p-8 pb-24 md:pb-8 font-sans"}`}
    >
      {/* PRINT PREVIEW / STANDARD TOGGLE HEADER */}
      {isPrintMode && (
        <div className="flex justify-between items-center bg-zinc-100 p-4 mb-8 print:hidden">
          <div className="flex items-center gap-2 text-amber-700">
            <Info size={20} />
            <span>
              Anda sedang melihat pratinjau cetak. Gunakan fitur cetak bawaan
              browser (Ctrl+P) untuk menyimpan PDF.
            </span>
          </div>
          <button
            onClick={() => setIsPrintMode(false)}
            className="px-4 py-2 bg-zinc-800 text-white rounded hover:bg-zinc-700 font-medium text-sm transition-colors"
          >
            Kembali ke Dashboard
          </button>
        </div>
      )}

      {/* PRINT VIEW TEMPLATE */}
      {isPrintMode ? (
        <div className="max-w-4xl mx-auto p-8 border border-zinc-200 bg-white text-black shadow-sm font-serif">
          <div className="text-center mb-8 border-b-2 border-zinc-800 pb-4">
            <h1 className="text-2xl font-bold uppercase tracking-wide">
              Rencana Anggaran Biaya (RAB)
            </h1>
            <h2 className="text-lg font-semibold uppercase">
              Bantuan Inkubasi Tenaga Kerja Mandiri (TKM) Lanjutan
            </h2>
            <p className="text-sm text-zinc-600 mt-1">
              Kementerian Ketenagakerjaan Republik Indonesia • Tahun Anggaran
              2026
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
            <div>
              <p>
                <span className="font-semibold">ID TKML:</span>{" "}
                {proposalId || "-"}
              </p>
              <p>
                <span className="font-semibold">Nama TKML:</span>{" "}
                {recipientName || "-"}
              </p>
              <p>
                <span className="font-semibold">Tipe Usaha:</span>{" "}
                {businessType === "non-retail"
                  ? "Tipe 1 - Usaha Non Retail"
                  : "Tipe 2 - Usaha Retail"}
              </p>
            </div>
            <div className="text-right">
              <p>
                <span className="font-semibold">Total Dana Bantuan:</span>{" "}
                Rp15.000.000
              </p>
              <p>
                <span className="font-semibold">Total Anggaran Diusulkan:</span>{" "}
                Rp{currentTotal.toLocaleString("id-ID")}
              </p>
            </div>
          </div>

          <table className="w-full border-collapse border border-black text-sm mb-8">
            <thead>
              <tr className="bg-zinc-100">
                <th className="border border-black p-2 text-center w-8">No</th>
                <th className="border border-black p-2 text-left">
                  Uraian Kategori & Nama Barang
                </th>
                <th className="border border-black p-2 text-center w-16">
                  Vol
                </th>
                <th className="border border-black p-2 text-center w-16">
                  Satuan
                </th>
                <th className="border border-black p-2 text-right w-32">
                  Harga Satuan
                </th>
                <th className="border border-black p-2 text-right w-32">
                  Total Jumlah
                </th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(CATEGORY_NAMES) as RABCategory[]).map((catCode) => {
                const catItems = items.filter(
                  (item) => item.category === catCode,
                );
                if (catItems.length === 0) return null;

                return (
                  <React.Fragment key={catCode}>
                    <tr className="bg-zinc-50 font-bold">
                      <td className="border border-black p-2 text-center">
                        {catCode}
                      </td>
                      <td colSpan={4} className="border border-black p-2">
                        {CATEGORY_NAMES[catCode]}
                      </td>
                      <td className="border border-black p-2 text-right">
                        Rp{categoryTotals[catCode].toLocaleString("id-ID")}
                      </td>
                    </tr>
                    {catItems.map((item, idx) => (
                      <tr key={item.id}>
                        <td className="border border-black p-2 text-center">
                          {idx + 1}
                        </td>
                        <td className="border border-black p-2">
                          <div>{item.name}</div>
                          {item.notes && (
                            <div className="text-xs text-zinc-500 italic">
                              Catatan: {item.notes}
                            </div>
                          )}
                        </td>
                        <td className="border border-black p-2 text-center">
                          {item.quantity}
                        </td>
                        <td className="border border-black p-2 text-center">
                          {item.unit}
                        </td>
                        <td className="border border-black p-2 text-right">
                          Rp{item.unitPrice.toLocaleString("id-ID")}
                        </td>
                        <td className="border border-black p-2 text-right">
                          Rp{item.total.toLocaleString("id-ID")}
                        </td>
                      </tr>
                    ))}
                  </React.Fragment>
                );
              })}
              <tr className="font-bold bg-zinc-200">
                <td colSpan={5} className="border border-black p-3 text-right">
                  TOTAL PENGELUARAN
                </td>
                <td className="border border-black p-3 text-right">
                  Rp{currentTotal.toLocaleString("id-ID")}
                </td>
              </tr>
            </tbody>
          </table>

          <div className="flex justify-between mt-12 text-sm">
            <div className="w-1/3 text-center">
              <p>Mengetahui,</p>
              <p className="font-bold mt-16">Pembina TKM Lanjutan</p>
              <div className="border-t border-black w-32 mx-auto mt-2"></div>
            </div>
            <div className="w-1/3 text-center">
              <p>
                Jakarta,{" "}
                {new Date().toLocaleDateString("id-ID", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              <p className="font-bold mt-16">Penerima Bantuan TKM</p>
              <div className="border-t border-black w-32 mx-auto mt-2 text-zinc-500 font-normal italic">
                Tanda Tangan & Cap
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto space-y-6">
          {/* HEADER DASHBOARD */}
          <div
            className={`relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-700 via-indigo-700 to-indigo-800 p-6 sm:p-8 text-white shadow-xl ${activeMobileTab === "identity" ? "block" : "hidden md:block"}`}
          >
            <div className="absolute right-0 top-0 -mr-16 -mt-16 w-64 h-64 rounded-full bg-white/5 blur-2xl"></div>
            <div className="absolute left-1/3 bottom-0 -mb-16 w-48 h-48 rounded-full bg-indigo-500/10 blur-xl"></div>

            <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="bg-indigo-600/30 text-indigo-200 text-xs px-3 py-1 rounded-full border border-indigo-500/20 font-semibold tracking-wider uppercase">
                  Modul Penyusunan RAB
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mt-2">
                  TKM Lanjutan Bantuan Rp15.000.000
                </h1>
                <p className="text-indigo-200 text-sm mt-2 max-w-2xl font-light">
                  Pastikan draf pengeluaran Anda memenuhi batasan proporsi
                  anggaran, larangan item belanja, dan aturan khusus
                  laptop/gadget berdasarkan Pedoman Kementerian Ketenagakerjaan.
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <Link
                  href="/admin"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition-all shadow-md cursor-pointer"
                >
                  Admin Panel
                </Link>
              </div>
            </div>
          </div>

          {/* DATABASE INTERACTION PANEL */}
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${activeMobileTab === "identity" ? "block" : "hidden md:grid"}`}
          >
            {/* INPUT IDENTITAS */}
            <div className="md:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
              <div>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Database className="text-indigo-600 dark:text-indigo-400" size={20} />
                  <span>Identitas & Sinkronisasi Database</span>
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                      ID TKML
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: TKML-01"
                      value={proposalId}
                      onChange={(e) => setProposalId(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200 font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                      Nama TKML
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Budi Santoso"
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200 font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                      Jenis Usaha (Tipe)
                    </label>
                    <select
                      value={businessType}
                      onChange={(e) => {
                        setBusinessType(e.target.value as any);
                        if (selectedPresetId !== "custom") setSelectedPresetId("custom");
                      }}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200 font-medium cursor-pointer"
                    >
                      <option value="non-retail">Tipe 1 (Non Retail)</option>
                      <option value="retail">Tipe 2 (Retail)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                      Nama Versi / Draf
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Versi 1, Versi Cadangan"
                      value={versionName}
                      onChange={(e) => setVersionName(e.target.value)}
                      className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200 font-medium"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* LOAD/CARI DARI DATABASE */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <Search className="text-indigo-600 dark:text-indigo-400" size={20} />
                  <span>Cari / Muat RAB</span>
                </h2>
                
                <p className="text-xs text-zinc-400 font-light mb-4">
                  Masukkan ID TKML untuk memuat kembali draf data RAB yang telah disimpan dari database.
                </p>

                <div className="space-y-3">
                  <input
                    type="text"
                    placeholder="Masukkan ID TKML..."
                    value={searchProposalId}
                    onChange={(e) => setSearchProposalId(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200 font-medium"
                  />
                           <button
                    type="button"
                    onClick={() => handleLoadFromDatabase()}
                    disabled={isLoadingProposal || !searchProposalId.trim()}
                    className={`w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer ${
                      !searchProposalId.trim()
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-600 cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white hover:shadow-lg hover:scale-[1.01]"
                    }`}
                  >
                    {isLoadingProposal ? (
                      <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    ) : (
                      <Search size={16} />
                    )}
                    <span>Muat Data RAB</span>
                  </button>
                </div>

                {/* Versi Tersimpan di Database */}
                {participantVersions.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-800">
                    <h3 className="text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3">
                      Versi Tersimpan di Database
                    </h3>
                    <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                      {participantVersions.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => handleLoadSpecificVersion(proposalId, v.versionName)}
                          className={`w-full flex justify-between items-center p-2.5 rounded-xl border transition-all text-xs ${
                            versionName === v.versionName
                              ? "border-indigo-500 bg-indigo-500/5 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 font-bold"
                              : "border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 text-zinc-700 dark:text-zinc-300"
                          }`}
                        >
                          <span className="truncate max-w-[150px]">{v.versionName}</span>
                          <span className="text-[10px] text-zinc-400 font-light font-mono shrink-0">
                            {new Date(v.updatedAt).toLocaleDateString("id-ID", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* List RAB di Perangkat Ini */}
                {mySavedProposals.length > 0 && (
                  <div className="mt-6 pt-6 border-t border-zinc-100 dark:border-zinc-850">
                    <h3 className="text-xs font-bold text-zinc-550 dark:text-zinc-400 uppercase tracking-wider mb-3">
                      Daftar RAB di Perangkat Ini
                    </h3>
                    <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                      {mySavedProposals.map((prop) => (
                        <div
                          key={prop.id}
                          className="group flex justify-between items-center p-2.5 rounded-xl border border-zinc-200 dark:border-zinc-850 bg-zinc-50/50 dark:bg-zinc-950/20 hover:bg-zinc-100 dark:hover:bg-zinc-800/50 transition-all text-xs"
                        >
                          <button
                            type="button"
                            onClick={() => handleLoadFromDatabase(prop.id)}
                            className="flex-1 text-left font-medium text-zinc-700 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          >
                            <div className="font-bold flex items-center gap-1">
                              <span className="truncate max-w-[150px]">{prop.name}</span>
                              <span className="text-[10px] text-zinc-450 font-mono">({prop.id})</span>
                            </div>
                            <div className="text-[10px] text-zinc-400 font-light mt-0.5 capitalize">
                              {prop.businessType === "non-retail" ? "Tipe 1 (Non Retail)" : "Tipe 2 (Retail)"}
                            </div>
                          </button>
                          
                          <button
                            type="button"
                            onClick={() => handleRemoveFromLocalTrack(prop.id)}
                            className="p-1 text-zinc-450 hover:text-red-500 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                            title="Hapus akses cepat dari perangkat ini"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* DUMMY DATA PRESETS & BUSINESS TYPE SELECTOR */}
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-6 ${activeMobileTab === "overview" ? "block" : "hidden md:grid"}`}
          >
            {/* TIPE USAHA & PRESET TEMPLATE */}
            <div className="md:col-span-2 bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <FileText className="text-indigo-600" size={20} />
                  <span>1. Pilih Tipe Usaha & Preset Template</span>
                </h2>

                <div className="mb-4">
                  <label className="block text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                    Preset Template Dummy (Opsional)
                  </label>
                  <select
                    value={selectedPresetId}
                    onChange={(e) => setSelectedPresetId(e.target.value)}
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {templates.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name} ({t.type === "non-retail" ? "Non-Retail" : "Retail"})
                      </option>
                    ))}
                    <option value="custom">
                      Kustom (Mulai dari Nol / Kosong)
                    </option>
                  </select>
                </div>

                <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-2 bg-zinc-50 dark:bg-zinc-950 p-3 rounded-xl border border-zinc-100 dark:border-zinc-800">
                  <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                    Deskripsi Preset:
                  </span>{" "}
                  {selectedPresetId === "custom"
                    ? "Anda membuat template kustom sendiri. Semua aturan validasi Tipe Usaha tetap berlaku secara real-time."
                    : templates.find((t) => t.id === selectedPresetId)
                        ?.description}
                </p>
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-between items-center text-xs">
                <span className="text-zinc-500">
                  Mulai ulang pengisian tabel?
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="text-red-500 hover:text-red-600 font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={12} />
                  Kosongkan Tabel RAB
                </button>
              </div>
            </div>

            {/* FINANCIAL SUMMARY CARD */}
            <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
              <div>
                <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <TrendingUp className="text-indigo-600" size={20} />
                  <span>Ringkasan Keuangan</span>
                </h2>

                <div className="space-y-4">
                  <div>
                    <span className="text-xs text-zinc-400 block uppercase tracking-wider font-semibold">
                      Total Anggaran Tersedia
                    </span>
                    <span className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400">
                      Rp15.000.000
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 block uppercase tracking-wider font-semibold">
                      Alokasi Saat Ini
                    </span>
                    <span
                      className={`text-2xl sm:text-3xl font-extrabold ${currentTotal === totalBudget ? "text-emerald-500" : "text-amber-500"}`}
                    >
                      Rp{currentTotal.toLocaleString("id-ID")}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs text-zinc-400 block uppercase tracking-wider font-semibold">
                      Sisa Selisih Dana
                    </span>
                    {currentTotal === totalBudget ? (
                      <span className="text-sm font-bold text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full inline-block mt-1">
                        Tepat Sesuai Ketentuan Rp15.000.000
                      </span>
                    ) : (
                      <div className="mt-1">
                        <span
                          className={`text-sm font-bold px-3 py-1 rounded-full inline-block ${
                            totalBudget - currentTotal > 0
                              ? "bg-amber-500/10 text-amber-500"
                              : "bg-red-500/10 text-red-500"
                          }`}
                        >
                          {totalBudget - currentTotal > 0
                            ? `Kurang Rp${(totalBudget - currentTotal).toLocaleString("id-ID")}`
                            : `Kelebihan Rp${Math.abs(totalBudget - currentTotal).toLocaleString("id-ID")}`}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {redirectionStatus.totalUnusedOther > 0 && (
                <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-[11px] text-indigo-600 dark:text-indigo-400 flex items-start gap-1">
                  <Info size={14} className="shrink-0 mt-0.5" />
                  <span>
                    Terdapat sisa alokasi kategori non-alat sebesar Rp
                    {redirectionStatus.totalUnusedOther.toLocaleString(
                      "id-ID",
                    )}{" "}
                    yang bisa dialihkan untuk menambah budget Peralatan Usaha
                    (A).
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* MAIN FORM AND RULE VALIDATION GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {/* STICKY VALIDATION CHECKS (Right on Desktop, Top on Mobile) */}
            <div
              className={`lg:col-span-1 lg:sticky lg:top-6 space-y-4 ${activeMobileTab === "validations" ? "block" : "hidden md:block"}`}
            >
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-bold">Validasi Pedoman RAB</h2>
                  <span
                    className={`text-xs px-2 py-1 rounded-md font-bold uppercase ${
                      items.length === 0
                        ? "bg-zinc-100 dark:bg-zinc-800 text-zinc-450 dark:text-zinc-500"
                        : isValidRAB
                          ? "bg-emerald-500/10 text-emerald-500"
                          : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {items.length === 0 ? "RAB Kosong" : isValidRAB ? "RAB Valid" : "RAB Belum Valid"}
                  </span>
                </div>

                {items.length === 0 ? (
                  <div className="p-4 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800 text-center text-zinc-400 text-xs py-8 bg-zinc-50/20 dark:bg-zinc-950/10">
                    <Info size={20} className="mx-auto text-zinc-400 mb-2" />
                    <p className="font-semibold">Belum Ada Item Belanja</p>
                    <p className="font-light mt-1">Masukkan item belanja terlebih dahulu untuk mengaktifkan validasi pedoman secara otomatis.</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[450px] overflow-y-auto pr-1">
                    {validationStatuses.map((rule) => (
                      <div
                        key={rule.id}
                        className={`p-3 rounded-xl border text-xs transition-all ${
                          rule.status === "valid"
                            ? "bg-emerald-500/5 dark:bg-emerald-500/10 border-emerald-200 dark:border-emerald-900/30 text-emerald-800 dark:text-emerald-300"
                            : rule.status === "invalid"
                              ? "bg-red-500/5 dark:bg-red-500/10 border-red-200 dark:border-red-900/30 text-red-800 dark:text-red-400"
                              : "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400"
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          {rule.status === "valid" && (
                            <CheckCircle
                              size={14}
                              className="shrink-0 mt-0.5 text-emerald-500"
                            />
                          )}
                          {rule.status === "invalid" && (
                            <AlertCircle
                              size={14}
                              className="shrink-0 mt-0.5 text-red-500"
                            />
                          )}
                          {rule.status === "info" && (
                            <Info
                              size={14}
                              className="shrink-0 mt-0.5 text-zinc-500"
                            />
                          )}

                          <div>
                            <p className="font-bold">{rule.name}</p>
                            <p className="mt-1 font-light opacity-90">
                              {rule.message}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Simpan & Cetak & Kembali Buttons */}
                <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-3">
                  {items.length === 0 ? (
                    <button
                      disabled
                      className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-zinc-100 dark:bg-zinc-850 text-zinc-400 dark:text-zinc-655 rounded-xl font-bold cursor-not-allowed"
                    >
                      <Save size={18} />
                      <span>Simpan RAB ke Database</span>
                    </button>
                  ) : isValidRAB ? (
                    <>
                      <button
                        onClick={handleSaveToDatabase}
                        disabled={isSaving || !proposalId.trim() || !recipientName.trim()}
                        className={`w-full flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl font-bold shadow-md transition-all ${
                          proposalId.trim() && recipientName.trim()
                            ? "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer hover:scale-[1.01] hover:shadow-lg"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-450 dark:text-zinc-600 cursor-not-allowed"
                        }`}
                      >
                        {isSaving ? (
                          <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        ) : (
                          <Save size={18} />
                        )}
                        <span>Simpan RAB ke Database</span>
                      </button>

                      <button
                        onClick={() => setIsPrintMode(true)}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold shadow-md hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer"
                      >
                        <Printer size={18} />
                        <span>Cetak / Ekspor Dokumen RAB</span>
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMobileTab("items");
                          toast.info("Silakan perbaiki item belanja yang ditandai merah");
                        }}
                        className="w-full flex items-center justify-center gap-2 px-5 py-3.5 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/30 rounded-xl font-bold shadow-sm transition-all cursor-pointer"
                      >
                        <ArrowLeft size={16} />
                        <span>Kembali ke Input RAB (Perbaiki)</span>
                      </button>

                      {(!proposalId.trim() || !recipientName.trim()) && (
                        <p className="text-[10px] text-center text-zinc-400 dark:text-zinc-550 mt-2.5 font-light leading-relaxed">
                          *Pastikan ID TKML dan Nama TKML sudah diisi di tab Identitas.
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>

              {/* TIPS CARD */}
              <div className="bg-indigo-50 dark:bg-indigo-950/20 rounded-2xl p-6 border border-indigo-100 dark:border-indigo-950/40 shadow-sm text-xs text-indigo-900 dark:text-indigo-300">
                <h3 className="font-bold text-sm mb-2 flex items-center gap-1">
                  <Info size={16} />
                  Ketentuan Tambahan Kemnaker
                </h3>
                <ul className="list-disc list-inside space-y-1 font-light opacity-95">
                  <li>
                    Laptop/HP/Tablet hanya boleh jika menjadi alat utama usaha.
                  </li>
                  <li>Sewa ruko/bangunan dibatasi maksimal 1 bulan.</li>
                  <li>
                    Wajib cantumkan{" "}
                    <span className="font-semibold">
                      "Binaan Kementerian Ketenagakerjaan"
                    </span>{" "}
                    pada media promosi.
                  </li>
                  <li>
                    Tagihan listrik, air, telepon, dan kendaraan bermotor
                    otomatis ditolak sistem.
                  </li>
                </ul>
              </div>
            </div>

            <div
              className={`lg:col-span-2 space-y-6 ${activeMobileTab === "items" ? "block" : "hidden md:block"}`}
            >
              {/* LIST ITEMS PER KATEGORI */}
              {(Object.keys(CATEGORY_NAMES) as RABCategory[]).map((catCode) => {
                const catItems = items.filter(
                  (item) => item.category === catCode,
                );
                const limit = CATEGORY_LIMITS[businessType][catCode];
                const pct = categoryPercentages[catCode];
                const nominal = categoryTotals[catCode];

                // Highlight error if out of bounds
                let isOver = pct > limit.max;
                let isUnder = pct < limit.min;

                // Peralatan (A) exception check for redirection
                if (catCode === "A" && isOver) {
                  const maxNom = (limit.max / 100) * totalBudget;
                  if (
                    nominal <=
                    maxNom + redirectionStatus.totalUnusedOther
                  ) {
                    isOver = false;
                  }
                }

                const isOut = isOver || isUnder;

                const hasError = validationErrorsByGroup[catCode] && catItems.length > 0;

                return (
                  <div
                    key={catCode}
                    className={`bg-white dark:bg-zinc-900 md:rounded-2xl border-y md:border md:shadow-sm -mx-4 md:mx-0 transition-all ${
                      hasError
                        ? "border-red-400 dark:border-red-900/60 ring-1 ring-red-400 dark:ring-red-900/30"
                        : "border-zinc-200 dark:border-zinc-800"
                    }`}
                  >
                    {/* Sticky Header with Local Progress bar */}
                    <CategoryHeaderSticky
                      catCode={catCode}
                      categoryName={CATEGORY_NAMES[catCode]}
                      limit={limit}
                      nominal={nominal}
                      pct={pct}
                      isOut={isOut}
                      totalBudget={totalBudget}
                      categoryTotals={categoryTotals}
                      categoryPercentages={categoryPercentages}
                    />

                    {/* Desktop View Table */}
                    <div className="overflow-x-auto hidden md:block rounded-b-2xl">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-zinc-100 dark:border-zinc-800 text-zinc-400 uppercase tracking-wider text-[10px]">
                            <th className="px-6 py-3 font-semibold">
                              Nama Barang / Pengeluaran
                            </th>
                            <th className="px-4 py-3 font-semibold text-center w-24">
                              Jumlah
                            </th>
                            <th className="px-4 py-3 font-semibold text-center w-24">
                              Satuan
                            </th>
                            <th className="px-4 py-3 font-semibold text-right w-36">
                              Harga Satuan
                            </th>
                            <th className="px-4 py-3 font-semibold text-right w-36">
                              Total
                            </th>
                            <th className="px-6 py-3 text-center w-16">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800/60">
                          {catItems.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="px-6 py-8 text-center text-zinc-400 font-light italic"
                              >
                                Belum ada item pengeluaran di kategori ini.
                              </td>
                            </tr>
                          ) : (
                            catItems.map((item) => {
                              const itemError = validationErrorsByGroup.items[item.id];
                              return (
                                <tr
                                  key={item.id}
                                  className={`transition-colors ${
                                    itemError
                                      ? "bg-red-500/5 hover:bg-red-500/10 dark:bg-red-950/5 dark:hover:bg-red-950/10"
                                      : "hover:bg-zinc-50/50 dark:hover:bg-zinc-900/50"
                                  }`}
                                >
                                  <td className="px-6 py-3.5">
                                    <input
                                      type="text"
                                      value={item.name}
                                      onChange={(e) =>
                                        handleUpdateItemValue(
                                          item.id,
                                          "name",
                                          e.target.value,
                                        )
                                      }
                                      className="bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-indigo-500 w-full focus:outline-none py-0.5 text-zinc-800 dark:text-zinc-200 font-medium"
                                    />
                                    {itemError && (
                                      <span className="text-[10px] text-red-500 dark:text-red-400 font-bold mt-1 flex items-center gap-1">
                                        <AlertCircle size={10} className="shrink-0" />
                                        {itemError}
                                      </span>
                                    )}
                                    <input
                                    type="text"
                                    placeholder="Tambah catatan/spesifikasi..."
                                    value={item.notes || ""}
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "notes",
                                        e.target.value,
                                      )
                                    }
                                    className="bg-transparent border-b border-transparent hover:border-zinc-300 focus:border-indigo-500 w-full focus:outline-none py-0.5 text-[10px] text-zinc-400 block mt-0.5"
                                  />
                                </td>

                                <td className="px-4 py-3.5 text-center">
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    min="1"
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "quantity",
                                        parseInt(e.target.value) || 0,
                                      )
                                    }
                                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded px-2 py-1 text-center w-16 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200"
                                  />
                                </td>

                                <td className="px-4 py-3.5 text-center">
                                  <input
                                    type="text"
                                    value={item.unit}
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "unit",
                                        e.target.value,
                                      )
                                    }
                                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded px-2 py-1 text-center w-20 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200"
                                  />
                                </td>

                                <td className="px-4 py-3.5 text-right font-mono">
                                  <input
                                    type="number"
                                    value={item.unitPrice}
                                    min="0"
                                    step="1000"
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "unitPrice",
                                        parseInt(e.target.value) || 0,
                                      )
                                    }
                                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded px-2 py-1 text-right w-32 focus:outline-none focus:ring-1 focus:ring-indigo-500 text-zinc-800 dark:text-zinc-200"
                                  />
                                </td>

                                <td className="px-4 py-3.5 text-right font-extrabold text-zinc-700 dark:text-zinc-300 font-mono">
                                  Rp{item.total.toLocaleString("id-ID")}
                                </td>

                                <td className="px-6 py-3.5 text-center">
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteItem(item.id)}
                                    className="p-1 text-zinc-400 hover:text-red-500 transition-colors cursor-pointer"
                                    title="Hapus Item"
                                  >
                                    <Trash size={14} />
                                  </button>
                                </td>
                              </tr>
                            );
                          })
                          )}

                          {/* INLINE FORM TAMBAH ITEM */}
                          <tr className="bg-zinc-50/40 dark:bg-zinc-950/20">
                            <td className="px-6 py-4">
                              <input
                                type="text"
                                placeholder="Nama barang / uraian belanja baru..."
                                value={newItems[catCode].name}
                                onChange={(e) =>
                                  setNewItems((prev) => ({
                                    ...prev,
                                    [catCode]: {
                                      ...prev[catCode],
                                      name: e.target.value,
                                    },
                                  }))
                                }
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                              <input
                                type="text"
                                placeholder="Catatan opsional (misal: spesifikasi/merek)..."
                                value={newItems[catCode].notes}
                                onChange={(e) =>
                                  setNewItems((prev) => ({
                                    ...prev,
                                    [catCode]: {
                                      ...prev[catCode],
                                      notes: e.target.value,
                                    },
                                  }))
                                }
                                className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-[10px] focus:outline-none focus:ring-1 focus:ring-indigo-500 mt-1.5"
                              />
                            </td>

                            <td className="px-4 py-4 text-center">
                              <input
                                type="number"
                                min="1"
                                value={newItems[catCode].quantity}
                                onChange={(e) =>
                                  setNewItems((prev) => ({
                                    ...prev,
                                    [catCode]: {
                                      ...prev[catCode],
                                      quantity: Math.max(
                                        1,
                                        parseInt(e.target.value) || 1,
                                      ),
                                    },
                                  }))
                                }
                                className="w-16 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-2 text-center text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            </td>

                            <td className="px-4 py-4 text-center">
                              <input
                                type="text"
                                placeholder="Pcs/Bulan"
                                value={newItems[catCode].unit}
                                onChange={(e) =>
                                  setNewItems((prev) => ({
                                    ...prev,
                                    [catCode]: {
                                      ...prev[catCode],
                                      unit: e.target.value,
                                    },
                                  }))
                                }
                                className="w-20 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-2 text-center text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            </td>

                            <td className="px-4 py-4 text-right">
                              <input
                                type="number"
                                min="0"
                                placeholder="Harga Satuan"
                                value={newItems[catCode].unitPrice || ""}
                                onChange={(e) =>
                                  setNewItems((prev) => ({
                                    ...prev,
                                    [catCode]: {
                                      ...prev[catCode],
                                      unitPrice: parseInt(e.target.value) || 0,
                                    },
                                  }))
                                }
                                className="w-32 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-2 py-2 text-right text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500"
                              />
                            </td>

                            <td className="px-4 py-4 text-right font-bold text-zinc-500 font-mono">
                              Rp
                              {(
                                (newItems[catCode].quantity || 1) *
                                (newItems[catCode].unitPrice || 0)
                              ).toLocaleString("id-ID")}
                            </td>

                            <td className="px-6 py-4 text-center">
                              <button
                                type="button"
                                onClick={() => handleAddItem(catCode)}
                                disabled={
                                  !newItems[catCode].name ||
                                  newItems[catCode].unitPrice <= 0
                                }
                                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                                  newItems[catCode].name &&
                                  newItems[catCode].unitPrice > 0
                                    ? "bg-indigo-600 text-white hover:bg-indigo-700"
                                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-300 dark:text-zinc-600 cursor-not-allowed"
                                }`}
                                title="Tambah Item Baru"
                              >
                                <Plus size={14} />
                              </button>
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Mobile View - Compact Cards Layout (No horizontal scrolling) */}
                    <div className="block md:hidden divide-y divide-zinc-100 dark:divide-zinc-800/60 p-4 space-y-4">
                      {catItems.length === 0 ? (
                        <p className="text-center text-zinc-400 font-light italic py-4">
                          Belum ada item pengeluaran di kategori ini.
                        </p>
                      ) : (
                        catItems.map((item) => {
                          const itemError = validationErrorsByGroup.items[item.id];
                          return (
                            <div
                              key={item.id}
                              className={`pb-4 space-y-3 px-3 py-2 rounded-xl transition-all border ${
                                itemError
                                  ? "bg-red-500/5 border-red-200 dark:border-red-900/30"
                                  : "border-transparent"
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2 pt-2">
                                <div className="flex-1">
                                  <input
                                    type="text"
                                    value={item.name}
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "name",
                                        e.target.value,
                                      )
                                    }
                                    className="bg-transparent border-b border-zinc-200 dark:border-zinc-800 focus:border-indigo-500 w-full focus:outline-none py-1 text-sm font-semibold text-zinc-850 dark:text-zinc-200"
                                  />
                                  {itemError && (
                                    <span className="text-[10px] text-red-500 dark:text-red-400 font-bold mt-1 flex items-center gap-1">
                                      <AlertCircle size={10} className="shrink-0" />
                                      {itemError}
                                    </span>
                                  )}
                                  <input
                                  type="text"
                                  placeholder="Tambah catatan/spesifikasi..."
                                  value={item.notes || ""}
                                  onChange={(e) =>
                                    handleUpdateItemValue(
                                      item.id,
                                      "notes",
                                      e.target.value,
                                    )
                                  }
                                  className="bg-transparent border-b border-transparent focus:border-indigo-500 w-full focus:outline-none py-0.5 text-[11px] text-zinc-400 mt-1"
                                />
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteItem(item.id)}
                                className="p-2 text-zinc-400 hover:text-red-500 transition-colors"
                              >
                                <Trash size={16} />
                              </button>
                            </div>

                            <div className="grid grid-cols-2 gap-3 text-xs">
                              <div className="flex gap-2">
                                <div className="w-1/2">
                                  <label className="text-[10px] text-zinc-400 block mb-1">Vol</label>
                                  <input
                                    type="number"
                                    value={item.quantity}
                                    min="1"
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "quantity",
                                        parseInt(e.target.value) || 0,
                                      )
                                    }
                                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-center w-full focus:outline-none text-zinc-800 dark:text-zinc-200"
                                  />
                                </div>
                                <div className="w-1/2">
                                  <label className="text-[10px] text-zinc-400 block mb-1">Satuan</label>
                                  <input
                                    type="text"
                                    value={item.unit}
                                    onChange={(e) =>
                                      handleUpdateItemValue(
                                        item.id,
                                        "unit",
                                        e.target.value,
                                      )
                                    }
                                    className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-center w-full focus:outline-none text-zinc-800 dark:text-zinc-200"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="text-[10px] text-zinc-400 block mb-1">Harga Satuan</label>
                                <input
                                  type="number"
                                  value={item.unitPrice}
                                  min="0"
                                  onChange={(e) =>
                                    handleUpdateItemValue(
                                      item.id,
                                      "unitPrice",
                                      parseInt(e.target.value) || 0,
                                    )
                                  }
                                  className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-right w-full focus:outline-none font-mono text-zinc-800 dark:text-zinc-200"
                                />
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-xs pt-2 border-t border-dotted border-zinc-100 dark:border-zinc-800">
                              <span className="text-zinc-450 dark:text-zinc-500 font-light">Subtotal</span>
                              <span className="font-extrabold text-zinc-800 dark:text-zinc-200 font-mono">
                                Rp{item.total.toLocaleString("id-ID")}
                              </span>
                            </div>
                          </div>
                        );
                      })
                      )}

                      {/* Mobile Form Add Item */}
                      <div className="bg-zinc-50/50 dark:bg-zinc-950/20 p-3.5 rounded-xl border border-zinc-200 dark:border-zinc-800 space-y-3 mt-4">
                        <p className="text-[11px] font-bold text-zinc-450 dark:text-zinc-500 uppercase tracking-wider">Tambah Belanja Baru</p>
                        
                        <div>
                          <input
                            type="text"
                            placeholder="Nama barang..."
                            value={newItems[catCode].name}
                            onChange={(e) =>
                              setNewItems((prev) => ({
                                ...prev,
                                [catCode]: {
                                  ...prev[catCode],
                                  name: e.target.value,
                                },
                              }))
                            }
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-2 text-xs focus:outline-none"
                          />
                          <input
                            type="text"
                            placeholder="Catatan / spesifikasi..."
                            value={newItems[catCode].notes}
                            onChange={(e) =>
                              setNewItems((prev) => ({
                                ...prev,
                                [catCode]: {
                                  ...prev[catCode],
                                  notes: e.target.value,
                                },
                              }))
                            }
                            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-3 py-1.5 text-[10px] focus:outline-none mt-1.5"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Vol</label>
                            <input
                              type="number"
                              min="1"
                              value={newItems[catCode].quantity}
                              onChange={(e) =>
                                setNewItems((prev) => ({
                                  ...prev,
                                  [catCode]: {
                                    ...prev[catCode],
                                    quantity: Math.max(
                                      1,
                                      parseInt(e.target.value) || 1,
                                    ),
                                  },
                                }))
                              }
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-center text-xs focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Satuan</label>
                            <input
                              type="text"
                              placeholder="Pcs"
                              value={newItems[catCode].unit}
                              onChange={(e) =>
                                setNewItems((prev) => ({
                                  ...prev,
                                  [catCode]: {
                                    ...prev[catCode],
                                    unit: e.target.value,
                                  },
                                }))
                              }
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-center text-xs focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="text-[10px] text-zinc-400 block mb-0.5">Harga</label>
                            <input
                              type="number"
                              min="0"
                              placeholder="Rp"
                              value={newItems[catCode].unitPrice || ""}
                              onChange={(e) =>
                                setNewItems((prev) => ({
                                  ...prev,
                                  [catCode]: {
                                    ...prev[catCode],
                                    unitPrice: parseInt(e.target.value) || 0,
                                  },
                                }))
                              }
                              className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-2 text-right text-xs focus:outline-none font-mono"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pt-2 border-t border-dotted border-zinc-200 dark:border-zinc-800">
                          <span className="text-[11px] text-zinc-400 font-mono">
                            Total: Rp
                            {(
                              (newItems[catCode].quantity || 1) *
                              (newItems[catCode].unitPrice || 0)
                            ).toLocaleString("id-ID")}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleAddItem(catCode)}
                            disabled={
                              !newItems[catCode].name ||
                              newItems[catCode].unitPrice <= 0
                            }
                            className={`flex items-center gap-1 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                              newItems[catCode].name &&
                              newItems[catCode].unitPrice > 0
                                ? "bg-indigo-600 text-white"
                                : "bg-zinc-150 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-650 cursor-not-allowed"
                            }`}
                          >
                            <Plus size={12} />
                            <span>Tambah</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* DYNAMIC ACTION BUTTON (SIMPAN / CEK VALIDASI) */}
              <div className="bg-white dark:bg-zinc-900 rounded-2xl p-6 border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                <div>
                  <h4 className="font-bold text-sm">Status Dokumen RAB</h4>
                  <p className="text-xs text-zinc-550 dark:text-zinc-400 font-light mt-0.5">
                    {isValidRAB
                      ? "RAB lengkap dan sesuai ketentuan. Siap disimpan ke database."
                      : `Terdapat ${validationStatuses.filter(v => v.status === "invalid").length} ketentuan yang belum sesuai pedoman.`}
                  </p>
                </div>
                <div className="w-full sm:w-auto">
                  {isValidRAB ? (
                    <button
                      onClick={handleSaveToDatabase}
                      disabled={isSaving || !proposalId.trim() || !recipientName.trim()}
                      className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-bold shadow-md transition-all cursor-pointer ${
                        proposalId.trim() && recipientName.trim()
                          ? "bg-indigo-600 hover:bg-indigo-700 text-white hover:shadow-lg hover:scale-[1.01]"
                          : "bg-zinc-100 dark:bg-zinc-800 text-zinc-450 dark:text-zinc-650 cursor-not-allowed"
                      }`}
                    >
                      {isSaving ? (
                        <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      ) : (
                        <Save size={16} />
                      )}
                      <span>Simpan RAB ke Database</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        setActiveMobileTab("validations");
                        toast.info("Membuka tab Validasi untuk memeriksa error");
                      }}
                      className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-sm font-bold shadow-md hover:shadow-lg hover:scale-[1.01] transition-all cursor-pointer animate-pulse"
                    >
                      <AlertTriangle size={16} />
                      <span>Cek Validasi ({validationStatuses.filter(v => v.status === "invalid").length} Error)</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      {!isPrintMode && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-800 shadow-lg md:hidden">
          <div className="flex justify-around items-center h-16">
            {/* Identitas Tab */}
            <button
              onClick={() => setActiveMobileTab("identity")}
              className={`flex flex-col items-center justify-center w-full h-full text-xs font-semibold transition-colors ${
                activeMobileTab === "identity"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600"
              }`}
            >
              <Database size={20} className="mb-1" />
              <span>Identitas</span>
            </button>

            {/* Overview / Presets Tab */}
            <button
              onClick={() => setActiveMobileTab("overview")}
              className={`flex flex-col items-center justify-center w-full h-full text-xs font-semibold transition-colors ${
                activeMobileTab === "overview"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600"
              }`}
            >
              <TrendingUp size={20} className="mb-1" />
              <span>Ringkasan</span>
            </button>

            {/* Items / Input Tab */}
            <button
              onClick={() => setActiveMobileTab("items")}
              className={`flex flex-col items-center justify-center w-full h-full text-xs font-semibold transition-colors relative ${
                activeMobileTab === "items"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600"
              }`}
            >
              <FileText size={20} className="mb-1" />
              <span>Input RAB</span>
              {items.length > 0 && (
                <span className="absolute top-2 right-1/2 translate-x-6 bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-[10px] px-1.5 py-0.5 rounded-full font-bold">
                  {items.length}
                </span>
              )}
            </button>

            {/* Validation Rules Tab */}
            <button
              onClick={() => setActiveMobileTab("validations")}
              className={`flex flex-col items-center justify-center w-full h-full text-xs font-semibold transition-colors relative ${
                activeMobileTab === "validations"
                  ? "text-indigo-600 dark:text-indigo-400"
                  : "text-zinc-400 dark:text-zinc-500 hover:text-zinc-600"
              }`}
            >
              <CheckCircle
                size={20}
                className={`mb-1 ${!isValidRAB && items.length > 0 ? "text-amber-500" : ""}`}
              />
              <span>Validasi</span>
              {!isValidRAB && items.length > 0 && (
                <span className="absolute top-2 right-1/2 translate-x-5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
                </span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
