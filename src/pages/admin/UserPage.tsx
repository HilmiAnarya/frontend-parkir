/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useState, useEffect } from 'react';

interface User {
    id: number;
    nama_lengkap: string;
    username: string;
    role: string;
}

const UserPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [currentId, setCurrentId] = useState<number | null>(null);

    // Form State
    const [namaLengkap, setNamaLengkap] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('petugas');
    const [submitLoading, setSubmitLoading] = useState(false);

    // ==========================
    // READ
    // ==========================
    const fetchUsers = async () => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('http://localhost:8080/api/users', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const result = await response.json();
            if (response.ok) setUsers(result.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // ==========================
    // CREATE & UPDATE
    // ==========================
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitLoading(true);

        try {
            const token = localStorage.getItem('token');
            const url = isEditing
                ? `http://localhost:8080/api/users/${currentId}`
                : `http://localhost:8080/api/users`;

            const payload = {
                nama_lengkap: namaLengkap,
                username,
                role,
                ...(password && { password }), // Hanya kirim password jika diketik
            };

            const response = await fetch(url, {
                method: isEditing ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error);

            closeModal();
            fetchUsers();
        } catch (err: any) {
            alert(`❌ Error: ${err.message}`);
        } finally {
            setSubmitLoading(false);
        }
    };

    // ==========================
    // DELETE
    // ==========================
    const handleDelete = async (id: number, nama: string) => {
        if (!window.confirm(`Yakin ingin menghapus user "${nama}"?`)) return;

        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`http://localhost:8080/api/users/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            const result = await response.json();
            if (!response.ok) throw new Error(result.error);

            fetchUsers();
        } catch (err: any) {
            alert(`❌ Error: ${err.message}`);
        }
    };

    // ==========================
    // HELPER MODAL
    // ==========================
    const openEditModal = (user: User) => {
        setIsEditing(true);
        setCurrentId(user.id);
        setNamaLengkap(user.nama_lengkap);
        setUsername(user.username);
        setRole(user.role);
        setPassword(''); // Kosongkan password saat edit
        setIsModalOpen(true);
    };

    const openAddModal = () => {
        setIsEditing(false);
        setCurrentId(null);
        setNamaLengkap('');
        setUsername('');
        setPassword('');
        setRole('petugas');
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    return (
        <div className="space-y-6 animate-fade-in-up">
            <div className="flex justify-between items-center bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Manajemen Pengguna</h1>
                    <p className="text-slate-500 text-sm mt-1">Kelola akses admin, petugas, dan owner.</p>
                </div>
                <button onClick={openAddModal} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold shadow-lg shadow-indigo-500/30">
                    ➕ TAMBAH USER
                </button>
            </div>

            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden">
                {loading ? (
                    <div className="p-10 text-center animate-pulse text-slate-400">Memuat data user...</div>
                ) : (
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase text-xs">
                                <th className="p-5 font-bold">ID</th>
                                <th className="p-5 font-bold">Nama Lengkap</th>
                                <th className="p-5 font-bold">Username</th>
                                <th className="p-5 font-bold">Role</th>
                                <th className="p-5 font-bold text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {users.map((user) => (
                                <tr key={user.id} className="hover:bg-slate-50">
                                    <td className="p-5 font-medium text-slate-600">#{user.id}</td>
                                    <td className="p-5 font-bold text-slate-800">{user.nama_lengkap}</td>
                                    <td className="p-5 text-slate-600 font-mono text-sm">{user.username}</td>
                                    <td className="p-5">
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider
                      ${user.role === 'admin' ? 'bg-red-100 text-red-700' :
                                                user.role === 'owner' ? 'bg-purple-100 text-purple-700' :
                                                    'bg-blue-100 text-blue-700'}`}>
                                            {user.role}
                                        </span>
                                    </td>
                                    <td className="p-5 flex justify-center gap-2">
                                        <button onClick={() => openEditModal(user)} className="bg-amber-100 text-amber-700 px-4 py-2 rounded-lg text-sm font-bold">EDIT</button>
                                        <button onClick={() => handleDelete(user.id, user.nama_lengkap)} className="bg-red-100 text-red-700 px-4 py-2 rounded-lg text-sm font-bold">HAPUS</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-3xl w-full max-w-md overflow-hidden">
                        <div className="bg-indigo-600 p-6 text-white text-center font-bold tracking-wide">
                            {isEditing ? '✏️ EDIT USER' : '➕ TAMBAH USER BARU'}
                        </div>
                        <form onSubmit={handleSubmit} className="p-8 space-y-4">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Nama Lengkap</label>
                                <input type="text" value={namaLengkap} onChange={(e) => setNamaLengkap(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border rounded-xl" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Username</label>
                                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full px-4 py-3 bg-slate-50 border rounded-xl" />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Role Akses</label>
                                <select value={role} onChange={(e) => setRole(e.target.value)} className="w-full px-4 py-3 bg-slate-50 border rounded-xl font-bold uppercase">
                                    <option value="petugas">Petugas Kasir/Kiosk</option>
                                    <option value="owner">Owner (Read-Only)</option>
                                    <option value="admin">Administrator</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Password {isEditing && <span className="text-red-500 text-xs font-normal">(Kosongkan jika tidak diubah)</span>}</label>
                                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required={!isEditing} className="w-full px-4 py-3 bg-slate-50 border rounded-xl" />
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="button" onClick={closeModal} className="w-1/2 py-3 bg-slate-100 font-bold rounded-xl">BATAL</button>
                                <button type="submit" disabled={submitLoading} className="w-1/2 py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-lg">SIMPAN</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserPage;