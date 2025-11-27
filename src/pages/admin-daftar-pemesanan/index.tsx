"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import SidebarAdmin from "@/components/SidebarAdmin";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const STATUS_OPTIONS = ["DIPROSES", "DISETUJUI", "DITOLAK", "SELESAI"];

type Order = any;
type Detail = { id_buku: string; kode_pinjam: string; judul_buku?: string; nama_pengarang?: string; nama_penerbit?: string; };

const AdminDaftarPemesanan = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshFlag, setRefreshFlag] = useState(0);

  // modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalOrder, setModalOrder] = useState<Order | null>(null);
  const [modalDetails, setModalDetails] = useState<Detail[]>([]);
  const [modalLoading, setModalLoading] = useState(false);

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.type !== "admin") {
      router.push("/unauthorized");
      return;
    }
  }, [user, router]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("peminjaman")
        .select("*")
        .order("tgl_pesan", { ascending: false });

      if (error) throw error;

      // fetch peminjam names
      const ids = Array.from(new Set((data || []).map((d: any) => d.id_peminjam)));
      let peminjamMap: Record<string, string> = {};
      if (ids.length > 0) {
        const { data: pm, error: e2 } = await supabase
          .from("peminjam")
          .select("id_peminjam, nama_peminjam")
          .in("id_peminjam", ids);
        if (!e2) {
          (pm || []).forEach((p: any) => (peminjamMap[p.id_peminjam] = p.nama_peminjam));
        }
      }

      const annotated = (data || []).map((d: any) => ({ ...d, nama_peminjam: peminjamMap[d.id_peminjam] || d.id_peminjam }));
      setOrders(annotated);
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal mengambil data pemesanan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && user.type === "admin") fetchOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, refreshFlag]);

  const refreshAll = () => setRefreshFlag((s) => s + 1);

  const openModal = async (order: Order) => {
    setModalOrder(order);
    setIsModalOpen(true);
    setModalLoading(true);

    try {
      // ambil detail_peminjaman dan join buku metadata
      const { data: detailsData, error: e1 } = await supabase
        .from("detail_peminjaman")
        .select("kode_pinjam, id_buku")
        .eq("kode_pinjam", order.kode_pinjam);

      if (e1) throw e1;

      const ids = Array.from(new Set((detailsData || []).map((d: any) => d.id_buku)));
      let bukuMap: Record<string, any> = {};
      if (ids.length > 0) {
        const { data: bukuData, error: e2 } = await supabase
          .from("buku")
          .select("id_buku, judul_buku, nama_pengarang, nama_penerbit")
          .in("id_buku", ids);

        if (e2) throw e2;
        (bukuData || []).forEach((b: any) => (bukuMap[b.id_buku] = b));
      }

      const enriched: Detail[] = (detailsData || []).map((d: any) => ({
        ...d,
        judul_buku: bukuMap[d.id_buku]?.judul_buku,
        nama_pengarang: bukuMap[d.id_buku]?.nama_pengarang,
        nama_penerbit: bukuMap[d.id_buku]?.nama_penerbit,
      }));

      setModalDetails(enriched);
    } catch (err: any) {
      console.error("openModal error", err);
      toast.error("Gagal mengambil detail pemesanan");
      setModalDetails([]);
    } finally {
      setModalLoading(false);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setModalOrder(null);
    setModalDetails([]);
  };

  const updateStatus = async (kode: string, status: string) => {
    try {
      const { error } = await supabase.from("peminjaman").update({ status_pinjam: status }).eq("kode_pinjam", kode);
      if (error) throw error;
      toast.success("Status diperbarui");
      refreshAll();
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal update status");
    }
  };

  const deleteDetailBook = async (kode: string, id_buku: string) => {
    if (!confirm("Hapus buku ini dari pemesanan?")) return;
    try {
      const { error } = await supabase.from("detail_peminjaman").delete().match({ kode_pinjam: kode, id_buku });
      if (error) throw error;
      toast.success("Buku dihapus dari pesanan");
      // refresh modal details
      if (modalOrder) openModal(modalOrder);
      refreshAll();
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal menghapus buku");
    }
  };

  const deletePeminjaman = async (kode: string) => {
    if (!confirm("Hapus seluruh pemesanan ini?")) return;
    try {
      const { error: e1 } = await supabase.from("detail_peminjaman").delete().eq("kode_pinjam", kode);
      if (e1) throw e1;
      const { error: e2 } = await supabase.from("peminjaman").delete().eq("kode_pinjam", kode);
      if (e2) throw e2;
      toast.success("Pemesanan dihapus");
      refreshAll();
      if (modalOrder && modalOrder.kode_pinjam === kode) closeModal();
    } catch (err: any) {
      console.error(err);
      toast.error("Gagal menghapus pemesanan");
    }
  };

  if (!user || user.type !== "admin") return null;

  return (
    <div className="container mx-auto py-8 px-4 flex gap-6">
      <SidebarAdmin />

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Daftar Pemesanan</h1>

        <Card>
          <CardContent>
            <div className="flex justify-between items-center mb-4">
              <div>
                <Button onClick={() => { fetchOrders(); }}>Refresh</Button>
              </div>
              <div className="text-sm text-gray-600">Total pesanan: {orders.length}</div>
            </div>

            {loading ? (
              <p>Memuat...</p>
            ) : orders.length === 0 ? (
              <p className="text-gray-500">Belum ada pemesanan.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border px-3 py-2">#</th>
                      <th className="border px-3 py-2">Kode</th>
                      <th className="border px-3 py-2">Peminjam</th>
                      <th className="border px-3 py-2">Tgl Pesan</th>
                      <th className="border px-3 py-2">Status</th>
                      <th className="border px-3 py-2">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o, i) => (
                      <tr key={o.kode_pinjam} className="odd:bg-white even:bg-gray-50">
                        <td className="border px-3 py-2 text-center">{i + 1}</td>
                        <td className="border px-3 py-2 font-mono">{o.kode_pinjam}</td>
                        <td className="border px-3 py-2">{o.nama_peminjam}</td>
                        <td className="border px-3 py-2">{o.tgl_pesan?.split("T")[0]}</td>
                        <td className="border px-3 py-2">
                          <select
                            value={o.status_pinjam}
                            onChange={(e) => {
                              const newStatus = e.target.value;
                              // disallow marking SELESAI unless current status is DISETUJUI
                              if (newStatus === "SELESAI" && o.status_pinjam !== "DISETUJUI") {
                                toast.error("Pemesanan harus berstatus DISETUJUI sebelum diselesaikan");
                                // reset select to current value (no change)
                                // Note: returning early prevents updateStatus call
                                return;
                              }

                              updateStatus(o.kode_pinjam, newStatus);
                            }}
                            className="px-2 py-1 border rounded"
                          >
                            {STATUS_OPTIONS.map((s) => (
                              <option
                                key={s}
                                value={s}
                                disabled={s === "SELESAI" && o.status_pinjam !== "DISETUJUI"}
                              >
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="border px-3 py-2">
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => openModal(o)}>Detail</Button>
                            <Button size="sm" variant="destructive" onClick={() => deletePeminjaman(o.kode_pinjam)}>Hapus</Button>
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
      {isModalOpen && modalOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={closeModal} />

          <div className="relative z-60 w-full max-w-3xl mx-4">
            <div className="bg-white rounded shadow-lg overflow-hidden">
              <div className="p-4 border-b flex justify-between items-start gap-4">
                <div>
                  <h2 className="text-lg font-bold text-gray-900">Detail Pemesanan — {modalOrder.kode_pinjam}</h2>
                  <div className="text-sm text-gray-600">Peminjam: {modalOrder.nama_peminjam}</div>
                  <div className="text-sm text-gray-600">Tgl pesan: {modalOrder.tgl_pesan?.split("T")[0]}</div>
                </div>
                <div className="flex items-center gap-2 text-gray-900">
                  <Button variant="ghost" onClick={() => { closeModal(); }}>x</Button>
                </div>
              </div>

              <div className="p-4">
                {modalLoading ? (
                  <p>Memuat detail...</p>
                ) : modalDetails.length === 0 ? (
                  <p className="text-gray-900">Tidak ada buku pada pemesanan ini.</p>
                ) : (
                  <div className="overflow-x-auto text-gray-900">
                    <table className="w-full table-auto border-collapse">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="border px-3 py-2">#</th>
                          <th className="border px-3 py-2">Judul Buku</th>
                          <th className="border px-3 py-2">Pengarang</th>
                          <th className="border px-3 py-2">Penerbit</th>
                          <th className="border px-3 py-2">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {modalDetails.map((d, idx) => (
                          <tr key={`${d.kode_pinjam}-${d.id_buku}`} className="odd:bg-white even:bg-gray-50">
                            <td className="border px-3 py-2 text-center">{idx + 1}</td>
                            <td className="border px-3 py-2">{d.judul_buku || d.id_buku}</td>
                            <td className="border px-3 py-2">{d.nama_pengarang || "-"}</td>
                            <td className="border px-3 py-2">{d.nama_penerbit || "-"}</td>
                            <td className="border px-3 py-2">
                              <Button size="sm" variant="destructive" onClick={() => deleteDetailBook(d.kode_pinjam, d.id_buku)}>
                                Hapus Buku
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="p-4 border-t flex justify-end gap-2">
                <Button variant="secondary" onClick={() => { closeModal(); }}>Tutup</Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDaftarPemesanan;
