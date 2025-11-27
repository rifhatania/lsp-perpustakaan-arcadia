"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import SidebarUser from "@/components/SidebarUser";

const PemesananPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!user) return router.push("/login");
    if (user.type !== "peminjam") return router.push("/unauthorized");
  }, [user, router]);

  const idPeminjam = user?.type === "peminjam" ? (user.data as any).id_peminjam : null;

  const fetchOrders = async () => {
    if (!idPeminjam) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("peminjaman")
      .select("*")
      .eq("id_peminjam", idPeminjam)
      .order("tgl_pesan", { ascending: false });

    setLoading(false);
    if (error) return toast.error("Gagal mengambil daftar pemesanan");
    setOrders(data || []);
  };

  useEffect(() => {
    fetchOrders();
  }, [user]);

  if (!user || user.type !== "peminjam") return null;

  return (
    <div className="container mx-auto py-8 px-4 flex gap-6">
      
      <SidebarUser />

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Daftar Pemesanan Saya</h1>

        <Card>
          <CardContent>
            {loading ? (
              <p>Memuat...</p>
            ) : orders.length === 0 ? (
              <p className="text-gray-500">Belum ada pemesanan.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full table-auto border-collapse">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="border px-3 py-2">Kode</th>
                      <th className="border px-3 py-2">Tgl Pesan</th>
                      <th className="border px-3 py-2">Ambil</th>
                      <th className="border px-3 py-2">Wajib Kembali</th>
                      <th className="border px-3 py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.kode_pinjam} className="odd:bg-white even:bg-gray-50">
                        <td className="border px-3 py-2 font-mono">{o.kode_pinjam}</td>
                        <td className="border px-3 py-2">{o.tgl_pesan?.split("T")[0]}</td>
                        <td className="border px-3 py-2">{o.tgl_ambil || "-"}</td>
                        <td className="border px-3 py-2">{o.tgl_wajibkembali || "-"}</td>
                        <td className="border px-3 py-2">{o.status_pinjam}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default PemesananPage;
