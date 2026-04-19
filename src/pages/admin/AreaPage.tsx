/* eslint-disable @typescript-eslint/no-explicit-any */
// src/pages/admin/AreaPage.tsx
import React, { useState, useEffect } from 'react';

// Struktur data sesuai dari Golang
interface Area {
    id: number;
    nama_area: string;
    kapasitas: number;
    terisi: number;
}

const AreaPage: React.FC = () => {
    const [areas, setAreas] = useState<Area[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // State untuk kontrol Modal Form
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);

    // State Input Form
    const [namaArea, setNamaArea] = useState('');
    const [kapasitas, setKapasitas] = useState<number | string>('');
    const [submitLoading, setSubmitLoading] = useState(false);

    // ==========================================
    // 1. READ: Ambil Data dari API
    // ==========================================
    const fetchAreas = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token'); // Ambil KTP Admin
            const response = await fetch('http://localhost:8080/api/area', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();

            if (!response.ok) throw new Error(result.error || "Gagal memuat data Area");
            setAreas(result.data || []);
        } catch (err: any) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAreas();
    }, []);

    // ==========================================
    // 2. CREATE & UPDATE: Simpan Data
    // ==========================================
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitLoading(true);

        try {
            const token = localStorage.getItem('token');
            const url = isEditing
                ? `http://localhost:8080/api/area/${currentId}` // URL untuk Update (PUT)
                : `http://localhost:8080/api/area`;             // URL untuk Create (POST)

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    nama_area: namaArea,
                    kapasitas: Number(kapasitas)
                })
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Gagal menyimpan data");

            // Sukses! Tutup modal & refresh tabel
            closeModal();
            fetchAreas();
        } catch (err: any) {
            alert(`❌ Error: ${err.message}`);
        } finally {
            setSubmitLoading(false);
        }
    };

    // ==========================================
    // 3. DELETE: Hapus Data
    // ==========================================
    const handleDelete = async (id: number, nama: string) => {
        if (!window.confirm(`Yakin ingin menghapus area "${nama}"? Data yang sudah dihapus tidak bisa dikembalikan.`)) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/area/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error || "Gagal menghapus data");

            fetchAreas(); // Refresh tabel setelah hapus
        } catch (err: any) {
            alert(`❌ Error: ${err.message}`);
        }
    };

    // Helper untuk membuka modal Edit
    const openEditModal = (area: Area) => {
        setIsEditing(true);
        setCurrentId(area.id);
        setNamaArea(area.nama_area);
        setKapasitas(area.kapasitas);
        setIsModalOpen(true);
    };

    // Helper untuk membuka modal Tambah Baru
    const openAddModal = () => {
        setIsEditing(false);
        setCurrentId(null);
        setNamaArea('');
        setKapasitas('');
        setIsModalOpen(true);
    };

    // Helper untuk reset dan tutup modal
    const closeModal = () => {
        setIsModalOpen(false);
        setNamaArea('');
        setKapasitas('');
    };

    return (
        <div className="space-y-6 animate-fade-in-up">

            {/* HEADER */}
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Area Parkir</h1>
                    <p className="text-slate-500 text-sm mt-1">Kelola zona, lantai, dan kapasitas maksimal kendaraan.</p>
                </div>
                <button
                    onClick={openAddModal}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-blue-500/30 transition-all active:scale-95 flex items-center gap-2"
                >
                    <span>➕</span> TAMBAH AREA
                </button>
            </div>

            {/* ERROR MESSAGE */}
            {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-6 py-4 rounded-xl font-medium">
                    ❌ {error}
                </div>
            )}

            {/* TABLE DATA */}
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-10 text-center text-slate-500 animate-pulse font-bold">Memuat data area...</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-xs tracking-wider">
                                <th className="p-5 font-bold">ID</th>
                                <th className="p-5 font-bold">Nama Area</th>
                                <th className="p-5 font-bold">Kapasitas Total</th>
                                <th className="p-5 font-bold">Terisi Saat Ini</th>
                                <th className="p-5 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {areas.length === 0 ? (
                                <tr><td colSpan={5} className="p-10 text-center text-slate-400">Belum ada data area parkir.</td></tr>
                            ) : (
                                areas.map((area) => (
                                    <tr key={area.id} className="hover:bg-slate-50 transition-colors">
                                        <td className="p-5 font-medium text-slate-600">#{area.id}</td>
                                        <td className="p-5 font-bold text-slate-800">{area.nama_area}</td>
                                        <td className="p-5">
                                            <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm font-bold">
                                                {area.kapasitas} Kendaraan
                                            </span>
                                        </td>
                                        <td className="p-5">
                                            <span className={`px-3 py-1 rounded-full text-sm font-bold ${area.terisi >= area.kapasitas ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'
                                                }`}>
                                                {area.terisi} / {area.kapasitas}
                                            </span>
                                        </td>
                                        <td className="p-5 flex justify-center gap-2">
                                            <button
                                                onClick={() => openEditModal(area)}
                                                className="bg-amber-100 text-amber-700 hover:bg-amber-200 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                                            >
                                                EDIT
                                            </button>
                                            <button
                                                onClick={() => handleDelete(area.id, area.nama_area)}
                                                className="bg-red-100 text-red-700 hover:bg-red-200 px-4 py-2 rounded-lg text-sm font-bold transition-colors"
                                            >
                                                HAPUS
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>

            {/* MODAL FORM (OVERLAY) */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">

                        <div className="bg-blue-600 p-6 text-white text-center">
                            <h2 className="text-xl font-bold tracking-wide">
                                {isEditing ? '✏️ EDIT AREA' : '➕ TAMBAH AREA BARU'}
                            </h2>
                        </div>

                        <form onSubmit={handleSubmit} className="p-8 space-y-6">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Nama Area / Zona</label>
                                <input
                                    type="text"
                                    value={namaArea}
                                    onChange={(e) => setNamaArea(e.target.value)}
                                    placeholder="Cth: Lantai 1 Mobil"
                                    required
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-2">Kapasitas Maksimal</label>
                                <input
                                    type="number"
                                    value={kapasitas}
                                    onChange={(e) => setKapasitas(e.target.value)}
                                    placeholder="Cth: 100"
                                    required
                                    min="1"
                                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="w-1/2 py-3 bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold rounded-xl transition-all"
                                >
                                    BATAL
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitLoading}
                                    className="w-1/2 py-3 bg-blue-600 text-white hover:bg-blue-700 font-bold rounded-xl shadow-lg shadow-blue-500/30 transition-all disabled:opacity-50"
                                >
                                    {submitLoading ? 'Menyimpan...' : 'SIMPAN'}
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            )}

        </div>
    );
};

export default AreaPage;