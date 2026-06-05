import { useState } from "react";

interface JurnalCardProps {
  jurnal: {
    id_jurnal_harian: number;
    nama_siswa: string;
    kelas_siswa?: string;
    tanggal: string;
    kegiatan: string;
    status: string;
    catatan_approval?: string | null;
  };
  onApprove: (id: number, catatan?: string) => void;
  onReject: (id: number, catatan: string) => void;
  loading?: boolean;
}

const statusColor = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const statusLabel = {
  pending: "Menunggu",
  approved: "Disetujui",
  rejected: "Ditolak",
};

export default function JurnalCard({ jurnal, onApprove, onReject, loading }: JurnalCardProps) {
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [catatan, setCatatan] = useState("");

  const handleReject = () => {
    if (!catatan.trim()) {
      alert("Catatan penolakan wajib diisi");
      return;
    }
    onReject(jurnal.id_jurnal_harian, catatan);
    setShowRejectModal(false);
    setCatatan("");
  };

  const isPending = jurnal.status === "pending";

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-5 hover:shadow-md transition-shadow">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3 flex-wrap mb-2">
              <h3 className="font-semibold text-gray-800 text-lg truncate">{jurnal.nama_siswa}</h3>
              {jurnal.kelas_siswa && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded-full whitespace-nowrap">
                  {jurnal.kelas_siswa}
                </span>
              )}
              <span className={`text-xs px-2 py-1 rounded-full whitespace-nowrap ${statusColor[jurnal.status as keyof typeof statusColor]}`}>
                {statusLabel[jurnal.status as keyof typeof statusLabel]}
              </span>
            </div>
            <p className="text-sm text-gray-500 mb-2">{jurnal.tanggal}</p>
            <p className="text-gray-700 mt-2 line-clamp-3 break-words">{jurnal.kegiatan}</p>
            {jurnal.catatan_approval && jurnal.status === "rejected" && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-100">
                <p className="text-xs text-red-600 font-semibold">Catatan Penolakan:</p>
                <p className="text-sm text-red-700 mt-0.5 break-words">{jurnal.catatan_approval}</p>
              </div>
            )}
          </div>

          {isPending && (
            <div className="flex gap-2 w-full sm:w-auto sm:shrink-0 justify-end mt-2 sm:mt-0">
              <button
                onClick={() => onApprove(jurnal.id_jurnal_harian)}
                disabled={loading}
                className="flex-1 sm:flex-initial px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
              >
                ✓ Setuju
              </button>
              <button
                onClick={() => setShowRejectModal(true)}
                disabled={loading}
                className="flex-1 sm:flex-initial px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition disabled:opacity-50"
              >
                ✗ Tolak
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Modal Reject */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Tolak Jurnal</h3>
            <p className="text-sm text-gray-600 mb-4">
              Siswa: <span className="font-medium">{jurnal.nama_siswa}</span>
            </p>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catatan Penolakan <span className="text-red-500">*</span>
            </label>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-red-500 outline-none transition"
              rows={4}
              placeholder="Jelaskan alasan penolakan jurnal ini..."
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
            <div className="flex gap-3 mt-6">
              <button
                onClick={handleReject}
                className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg font-medium transition"
              >
                Kirim
              </button>
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setCatatan("");
                }}
                className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-2 rounded-lg font-medium transition"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}