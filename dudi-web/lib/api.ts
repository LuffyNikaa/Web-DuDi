const API_URL = process.env.NEXT_PUBLIC_API_URL;

export const api = {
  // Auth
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_URL}/login/web`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_users: email, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login gagal');
    return data;
  },

  register: async (payload: {
    nama_dudi: string;
    email: string;
    password: string;
    alamat_dudi: string;
    kontak_dudi: string;
  }) => {
    const res = await fetch(`${API_URL}/register/dudi`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registrasi gagal');
    return data;
  },

  // DUDI Jurnal
  getJurnal: async (token: string, status?: string) => {
    const url = status ? `${API_URL}/admin/dudi/jurnal-harian?status=${status}` : `${API_URL}/admin/dudi/jurnal-harian`;
    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengambil data');
    return data;
  },

  getStatistik: async (token: string) => {
    const res = await fetch(`${API_URL}/admin/dudi/statistik`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal mengambil statistik');
    return data;
  },

  approveJurnal: async (token: string, id: number, catatan?: string) => {
    const res = await fetch(`${API_URL}/admin/dudi/jurnal-harian/${id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ catatan }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal menyetujui');
    return data;
  },

  rejectJurnal: async (token: string, id: number, catatan: string) => {
    const res = await fetch(`${API_URL}/admin/dudi/jurnal-harian/${id}/reject`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ catatan }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Gagal menolak');
    return data;
  },
};