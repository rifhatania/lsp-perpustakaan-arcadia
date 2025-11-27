"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";

import SidebarAdmin from "@/components/SidebarAdmin";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

type Buku = {
  id_buku: string;
  judul_buku: string;
  nama_pengarang: string;
  nama_penerbit: string;
  tgl_terbit: string | null;
};

const AdminDaftarBuku = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [books, setBooks] = useState<Buku[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshFlag, setRefreshFlag] = useState(0);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editId, setEditId] = useState<string | null>(null);

  const [judul, setJudul] = useState("");
  const [pengarang, setPengarang] = useState("");
  const [penerbit, setPenerbit] = useState("");
  const [tglTerbit, setTglTerbit] = useState("");

  useEffect(() => {
    if (!user) return;
    if (!user) router.push("/login");
    else if (user.type !== "admin") router.push("/unauthorized");

  }, [user]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const { data, error, status } = await supabase.from("buku").select("*").order("judul_buku");
      if (error) {
        console.error("fetchBooks error:", { error, status });
        toast.error("Gagal memuat daftar buku: " + (error.message || status));
        setBooks([]);
        return;
      }
      setBooks(data || []);
    } catch (err: any) {
      console.error("fetchBooks exception:", err);
      toast.error("Exception saat memuat buku");
      setBooks([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.type === "admin") fetchBooks();
  }, [user, refreshFlag]);

  const openAddModal = () => {
    setModalMode("add");
    setEditId(null);
    setJudul("");
    setPengarang("");
    setPenerbit("");
    setTglTerbit("");
    setShowModal(true);
  };

  const openEditModal = (b: Buku) => {
    setModalMode("edit");
    setEditId(b.id_buku);
    setJudul(b.judul_buku || "");
    setPengarang(b.nama_pengarang || "");
    setPenerbit(b.nama_penerbit || "");
    setTglTerbit(b.tgl_terbit ? b.tgl_terbit.split("T")[0] : "");
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const saveBook = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!judul.trim() || !pengarang.trim() || !penerbit.trim() || !tglTerbit) {
      toast.error("Lengkapi semua field");
      return;
    }

    const payload = {
      id_buku: modalMode === "add" ? crypto.randomUUID() : editId,
      judul_buku: judul.trim(),
      nama_pengarang: pengarang.trim(),
      nama_penerbit: penerbit.trim(),
      tgl_terbit: tglTerbit,
    };

    console.log("Insert/Update payload:", payload);

    try {
      if (modalMode === "add") {
        const res = await supabase.from("buku").insert([payload]).select();
        console.log("supabase insert response:", res);
        if (res.error) {
          console.error("insert error:", res.error, "status:", res.status, "statusText:", res.statusText);
          toast.error("Gagal menambah buku: " + (res.error.message || res.status));
          return;
        }
        toast.success("Buku berhasil ditambahkan");
      } else {
        if (!editId) {
          toast.error("ID buku untuk update tidak ditemukan");
          return;
        }
        const res = await supabase
          .from("buku")
          .update({
            judul_buku: payload.judul_buku,
            nama_pengarang: payload.nama_pengarang,
            nama_penerbit: payload.nama_penerbit,
            tgl_terbit: payload.tgl_terbit,
          })
          .eq("id_buku", editId)
          .select();
        console.log("supabase update response:", res);
        if (res.error) {
          console.error("update error:", res.error, "status:", res.status, "statusText:", res.statusText);
          toast.error("Gagal mengupdate buku: " + (res.error.message || res.status));
          return;
        }
        toast.success("Buku berhasil diupdate");
      }

      setShowModal(false);
      setRefreshFlag((s) => s + 1);
    } catch (err: any) {
      console.error("saveBook exception:", err);
      toast.error("Exception saat menyimpan buku: " + (err?.message || ""));
    }
  };

  const deleteBook = async (id: string) => {
    if (!confirm("Hapus buku ini beserta relasi peminjaman?")) return;

    try {
      const d1 = await supabase.from("detail_peminjaman").delete().eq("id_buku", id);
      if (d1.error) {
        console.error("delete detail_peminjaman error:", d1);
      }

      const res = await supabase.from("buku").delete().eq("id_buku", id).select();
      console.log("delete buku response:", res);
      if (res.error) {
        console.error("delete buku error:", res.error);
        toast.error("Gagal menghapus buku: " + (res.error.message || res.status));
        return;
      }

      toast.success("Buku berhasil dihapus");
      setRefreshFlag((s) => s + 1);
    } catch (err: any) {
      console.error("deleteBook exception:", err);
      toast.error("Exception saat menghapus buku");
    }
  };

  if (!user || user.type !== "admin") return null;

  return (
    <div className="container mx-auto py-8 px-4 flex gap-6">
      <SidebarAdmin />

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4"> Daftar Buku</h1>

        <div className="flex justify-between mb-3">
          <Button onClick={openAddModal}>Tambah Buku</Button>
          <Button variant="outline" onClick={() => setRefreshFlag((s) => s + 1)}>
            Refresh
          </Button>
        </div>

        <Card>
          <CardContent>
            {loading ? (
              <p>Memuat...</p>
            ) : books.length === 0 ? (
              <p className="text-gray-500">Belum ada buku</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border px-3 py-2">#</th>
                      <th className="border px-3 py-2">Judul</th>
                      <th className="border px-3 py-2">Pengarang</th>
                      <th className="border px-3 py-2">Penerbit</th>
                      <th className="border px-3 py-2">Terbit</th>
                      <th className="border px-3 py-2">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {books.map((b, i) => (
                      <tr key={b.id_buku} className="odd:bg-white even:bg-gray-50">
                        <td className="border px-3 py-2 text-center">{i + 1}</td>
                        <td className="border px-3 py-2">{b.judul_buku}</td>
                        <td className="border px-3 py-2">{b.nama_pengarang}</td>
                        <td className="border px-3 py-2">{b.nama_penerbit}</td>
                        <td className="border px-3 py-2">{b.tgl_terbit ? String(b.tgl_terbit).split("T")[0] : "-"}</td>
                        <td className="border px-3 py-2">
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => openEditModal(b)}>Edit</Button>
                            <Button size="sm" variant="destructive" onClick={() => deleteBook(b.id_buku)}>Hapus</Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Modal overlay */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[99]">
          <div className="bg-white rounded-lg p-6 w-full max-w-xl text-gray-800">
            <h2 className="text-xl font-bold mb-4">{modalMode === "add" ? "Tambah Buku" : "Edit Buku"}</h2>

            <form className="space-y-4" onSubmit={saveBook}>
              <div>
                <Label>Judul Buku</Label>
                <Input value={judul} onChange={(e) => setJudul(e.target.value)} required />
              </div>

              <div>
                <Label>Nama Pengarang</Label>
                <Input value={pengarang} onChange={(e) => setPengarang(e.target.value)} required />
              </div>

              <div>
                <Label>Nama Penerbit</Label>
                <Input value={penerbit} onChange={(e) => setPenerbit(e.target.value)} required />
              </div>

              <div>
                <Label>Tanggal Terbit</Label>
                <Input type="date" value={tglTerbit} onChange={(e) => setTglTerbit(e.target.value)} required />
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>Batal</Button>
                <Button type="submit">{modalMode === "add" ? "Simpan" : "Update"}</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDaftarBuku;
