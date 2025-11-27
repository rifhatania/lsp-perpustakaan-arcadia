// src/pages/daftar-buku/index.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import SidebarUser from "@/components/SidebarUser";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const DaftarBukuPage = () => {
  const router = useRouter();
  const { user } = useAuth();

  const [books, setBooks] = useState<any[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  // redirect jika belum login / bukan peminjam
  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    if (user.type !== "peminjam") {
      router.push("/unauthorized");
      return;
    }
  }, [user, router]);

  const fetchBooks = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.from("buku").select("*").order("judul_buku");
      if (error) throw error;
      setBooks(data || []);
    } catch (err: any) {
      console.error("fetchBooks", err);
      toast.error("Gagal mengambil daftar buku");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  // filter client-side for simplicity (ok kalau dataset kecil)
  const filtered = useMemo(() => {
    if (!query) return books;
    const q = query.toLowerCase();
    return books.filter((b) =>
      `${b.judul_buku} ${b.nama_pengarang} ${b.nama_penerbit}`
        .toLowerCase()
        .includes(q)
    );
  }, [books, query]);

  if (!user || user.type !== "peminjam") return null;

  return (
    <div className="container mx-auto py-8 px-4 flex gap-6">
      <SidebarUser />

      <main className="flex-1">
        <h1 className="text-2xl font-bold mb-4">Daftar Buku</h1>

        <Card className="mb-4">
          <CardContent className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex-1">
              <Input
                placeholder="Cari judul, pengarang, penerbit..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={() => fetchBooks()}>Refresh</Button>
              <Button variant="secondary" onClick={() => router.push("/peminjaman")}>
                Ajukan Pemesanan
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            {loading ? (
              <p>Memuat daftar buku...</p>
            ) : filtered.length === 0 ? (
              <p className="text-gray-500">Tidak ada buku.</p>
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
                    {filtered.map((b, i) => (
                      <tr key={b.id_buku} className="odd:bg-white even:bg-gray-50">
                        <td className="border px-3 py-2 text-center">{i + 1}</td>
                        <td className="border px-3 py-2">{b.judul_buku}</td>
                        <td className="border px-3 py-2">{b.nama_pengarang}</td>
                        <td className="border px-3 py-2">{b.nama_penerbit}</td>
                        <td className="border px-3 py-2">{b.tgl_terbit ? b.tgl_terbit.split("T")[0] : "-"}</td>
                        <td className="border px-3 py-2">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                router.push(`/peminjaman?book=${encodeURIComponent(b.id_buku)}`)
                              }
                            >
                              Pinjam
                            </Button>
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
    </div>
  );
};

export default DaftarBukuPage;
