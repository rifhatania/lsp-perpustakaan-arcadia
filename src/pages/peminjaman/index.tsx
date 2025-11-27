"use client";

import { useEffect, useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import SidebarUser from "@/components/SidebarUser";

const FormPeminjaman = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [books, setBooks] = useState<any[]>([]);
  const [selectedBooks, setSelectedBooks] = useState<string[]>([]);
  const [tglAmbil, setTglAmbil] = useState("");
  const [tglWajibKembali, setTglWajibKembali] = useState("");
  const [loading, setLoading] = useState(false);

  const idPeminjam = user?.type === "peminjam" ? (user.data as any).id_peminjam : null;

  useEffect(() => {
    if (!user) router.push("/login");
    else if (user.type !== "peminjam") router.push("/unauthorized");
  }, [user]);

  useEffect(() => {
    const loadBooks = async () => {
      const { data } = await supabase.from("buku").select("*");
      setBooks(data || []);
    };
    loadBooks();
  }, []);

  const genKode = () => "PJM-" + Math.floor(10000 + Math.random() * 90000);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    if (!idPeminjam) return toast.error("User tidak valid");
    if (selectedBooks.length === 0) return toast.error("Pilih minimal satu buku");

    setLoading(true);

    try {
      const kode = genKode();

      await supabase.from("peminjaman").insert({
        kode_pinjam: kode,
        tgl_pesan: new Date().toISOString(),
        tgl_ambil: tglAmbil,
        tgl_wajibkembali: tglWajibKembali,
        tgl_kembali: null,
        status_pinjam: "DIPROSES",
        id_peminjam: idPeminjam,
      });

      await supabase.from("detail_peminjaman").insert(
        selectedBooks.map((id_buku) => ({
          kode_pinjam: kode,
          id_buku,
        }))
      );

      toast.success("Pemesanan berhasil diajukan!");
      router.push("/pemesanan");
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user || user.type !== "peminjam") return null;

  return (
    <div className="container mx-auto py-8 px-4 flex gap-6">
      
      <SidebarUser />

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Form Pengajuan Pemesanan</h1>

        <Card>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">

              <div>
                <Label>Pilih Buku</Label>
                <div className="max-h-64 overflow-y-auto border rounded p-2 space-y-2">
                  {books.map((b) => (
                    <label key={b.id_buku} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedBooks.includes(b.id_buku)}
                        onChange={(e) => {
                          if (e.target.checked)
                            setSelectedBooks((prev) => [...prev, b.id_buku]);
                          else
                            setSelectedBooks((prev) =>
                              prev.filter((x) => x !== b.id_buku)
                            );
                        }}
                      />
                      <span>{b.judul_buku}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <Label>Tanggal Ambil</Label>
                <Input type="date" value={tglAmbil} onChange={(e) => setTglAmbil(e.target.value)} required />
              </div>

              <div>
                <Label>Tanggal Wajib Kembali</Label>
                <Input type="date" value={tglWajibKembali} onChange={(e) => setTglWajibKembali(e.target.value)} required />
              </div>

              <Button type="submit" disabled={loading}>
                {loading ? "Mengirim..." : "Ajukan Pemesanan"}
              </Button>

            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default FormPeminjaman;
