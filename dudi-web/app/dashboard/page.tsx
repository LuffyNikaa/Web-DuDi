"use client";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import Layout from "@/components/Layout";
import ProtectedRoute from "@/components/ProtectedRoute";
import StatistikCard from "@/components/StatistikCard";
import JurnalCard from "@/components/JurnalCard";

type Jurnal = {
  id_jurnal_harian: number;
  nama_siswa: string;
  kelas_siswa?: string;
  tanggal: string;
  kegiatan: string;
  status: string;
  catatan_approval?: string | null;
};

type Statistik = {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
};

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [jurnal, setJurnal] = useState<Jurnal[]>([]);
  const [statistik, setStatistik] = useState<Statistik | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [actionLoading, setActionLoading] = useState<number | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userData = localStorage.getItem("user");
    if (token && userData) {
      setUser(JSON.parse(userData));
      fetchData(token);
    }
  }, []);

  const fetchData = async (token: string) => {
    try {
      const [jurnalRes, statRes] = await Promise.all([
        api.getJurnal(token),
        api.getStatistik(token),
      ]);
      setJurnal(jurnalRes.data || []);
      setStatistik(statRes.data || statRes || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: number, catatan?: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setActionLoading(id);
    try {
      await api.approveJurnal(token, id, catatan);
      await fetchData(token);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (id: number, catatan: string) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setActionLoading(id);
    try {
      await api.rejectJurnal(token, id, catatan);
      await fetchData(token);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setActionLoading(null);
    }
  };

  const filteredJurnal = jurnal.filter((j) => {
    if (filter === "all") return true;
    return j.status === filter;
  });

  if (loading) {
    return (
      <ProtectedRoute>
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout user={user}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-800">Dashboard DUDI</h1>
            <p className="text-gray-500">Kelola persetujuan jurnal harian siswa PKL</p>
          </div>

          {/* Statistik */}
          {statistik && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <StatistikCard title="Total Jurnal" value={statistik.total} color="blue" icon="📋" />
              <StatistikCard title="Menunggu" value={statistik.pending} color="yellow" icon="⏳" />
              <StatistikCard title="Disetujui" value={statistik.approved} color="green" icon="✅" />
              <StatistikCard title="Ditolak" value={statistik.rejected} color="red" icon="❌" />
            </div>
          )}

          {/* Filter Tabs */}
          <div className="flex gap-2 border-b border-gray-200 mb-6 overflow-x-auto scrollbar-none whitespace-nowrap pb-1">
            {["all", "pending", "approved", "rejected"].map((tab) => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-4 py-2 text-sm font-medium transition shrink-0 ${
                  filter === tab
                    ? "text-blue-600 border-b-2 border-blue-600"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab === "all" && "Semua"}
                {tab === "pending" && "Menunggu"}
                {tab === "approved" && "Disetujui"}
                {tab === "rejected" && "Ditolak"}
              </button>
            ))}
          </div>

          {/* Daftar Jurnal */}
          {filteredJurnal.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
              <div className="text-5xl mb-4">📭</div>
              <p className="text-gray-500">Belum ada jurnal yang perlu diproses</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJurnal.map((j) => (
                <JurnalCard
                  key={j.id_jurnal_harian}
                  jurnal={j}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  loading={actionLoading === j.id_jurnal_harian}
                />
              ))}
            </div>
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
}