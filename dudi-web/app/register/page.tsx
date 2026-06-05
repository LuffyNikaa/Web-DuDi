"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type DudiOption = {
  id_dudi: number;
  nama_dudi: string;
  alamat_dudi: string;
  kontak_dudi: string;
  has_account: boolean;
};

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: "",
    password: "",
    password_confirmation: "",
    id_dudi: "",
  });
  const [dudiList, setDudiList] = useState<DudiOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingDudi, setLoadingDudi] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Ambil daftar DUDI yang belum punya akun
  useEffect(() => {
    const fetchDudiList = async () => {
      try {
        const res = await fetch(`${API_URL}/dudi/available`);
        const data = await res.json();
        if (res.ok) {
          // Be tolerant: API might return { data: [...] } or [...] directly
          const list = Array.isArray(data) ? data : data?.data ?? [];
          setDudiList(list);
        } else {
          console.error("Gagal mengambil data DUDI (response not ok):", data);
        }
      } catch (err) {
        console.error("Gagal mengambil data DUDI:", err);
      } finally {
        setLoadingDudi(false);
      }
    };
    fetchDudiList();
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    if (form.password !== form.password_confirmation) {
      setError("Password dan konfirmasi password tidak cocok");
      setLoading(false);
      return;
    }

    if (form.password.length < 8) {
      setError("Password minimal 8 karakter");
      setLoading(false);
      return;
    }

    if (!form.id_dudi) {
      setError("Silakan pilih perusahaan/instansi Anda");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/register/dudi`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          password: form.password,
          id_dudi: parseInt(form.id_dudi),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Registrasi gagal");
      }

      setSuccess(data.message || "Registrasi berhasil! Silakan login.");

      // Simpan token jika langsung login
      if (data.data?.token) {
        localStorage.setItem("token", data.data.token);
        localStorage.setItem("user", JSON.stringify(data.data.user));
        setTimeout(() => router.push("/dashboard"), 1500);
      } else {
        setTimeout(() => router.push("/"), 1500);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">Buat Akun DUDI</h1>
          <p className="text-gray-500 mt-1">Pilih perusahaan Anda dan buat akun</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Pilih DUDI */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Pilih Perusahaan/Instansi <span className="text-red-500">*</span>
            </label>
            {loadingDudi ? (
              <div className="flex items-center justify-center py-2">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                <span className="ml-2 text-sm text-gray-500">Memuat data...</span>
              </div>
            ) : dudiList.length === 0 ? (
              <div className="bg-yellow-50 p-3 rounded-lg">
                <p className="text-sm text-yellow-700">
                  Belum ada data perusahaan. Silakan hubungi admin sekolah untuk mendaftarkan perusahaan Anda.
                </p>
              </div>
            ) : (
              <select
                name="id_dudi"
                value={form.id_dudi}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                required
              >
                <option value="">-- Pilih Perusahaan/Instansi --</option>
                {dudiList.map((dudi) => (
                  <option key={dudi.id_dudi} value={dudi.id_dudi}>
                    {dudi.nama_dudi} - {dudi.alamat_dudi?.substring(0, 50)}...
                  </option>
                ))}
              </select>
            )}
            <p className="text-xs text-gray-400 mt-1">
              Perusahaan sudah terdaftar? Hubungi admin jika belum ada.
            </p>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="email@perusahaan.com"
              required
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="Minimal 8 karakter"
              required
            />
          </div>

          {/* Konfirmasi Password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Konfirmasi Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              name="password_confirmation"
              value={form.password_confirmation}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              placeholder="Ulangi password"
              required
            />
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm">
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || dudiList.length === 0}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Memproses..." : "Daftar"}
          </button>
        </form>

        <p className="text-center text-gray-500 text-sm mt-6">
          Sudah punya akun?{" "}
          <Link href="/" className="text-blue-600 hover:text-blue-700 font-medium">
            Login Sekarang
          </Link>
        </p>

        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-blue-700 text-center">
            💡 Perusahaan/instansi harus sudah terdaftar di sistem oleh admin sekolah.
            <br />
            Jika perusahaan Anda belum ada dalam daftar, silakan hubungi admin.
          </p>
        </div>
      </div>
    </div>
  );
}