"use client";

import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";

const SidebarUser = () => {
  const router = useRouter();
  const { logout } = useAuth();

  return (
    <aside className="w-64 h-screen sticky top-0">
      <Card className="h-full">
        <CardContent className="space-y-4 py-4 h-full flex flex-col">
          <h3 className="font-bold text-lg">Menu</h3>

          <div className="flex flex-col gap-2 flex-1 overflow-auto">
            <button   
              onClick={() => router.push("/daftar-buku")}
              className="text-left px-3 py-2 rounded hover:bg-gray-100"
            >
              Daftar Buku
            </button>

            <button
              onClick={() => router.push("/pemesanan")}
              className="text-left px-3 py-2 rounded hover:bg-gray-100"
            >
              Daftar Pemesanan
            </button>

            <button
              onClick={() => router.push("/peminjaman")}
              className="text-left px-3 py-2 rounded hover:bg-gray-100"
            >
              Tambah Pemesanan
            </button>
          </div>

          <div className="pt-4">
            <button
              onClick={async () => {
                try {
                  await logout();
                } catch (err) {
                  console.error("logout error:", err);
                }
                router.push("/login");
              }}
              className="w-full text-left px-3 py-2 rounded hover:bg-red-50 text-red-600"
            >
              Logout
            </button>
          </div>
        </CardContent>
      </Card>
    </aside>
  );
};

export default SidebarUser;
