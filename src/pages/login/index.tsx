"use client";

import { useState } from "react";
import {
    Card, CardHeader, CardTitle, CardDescription,
    CardContent
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import supabase from "@/lib/db";
import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";

export default function LoginPage() {
    const { loginAdmin, loginPeminjam } = useAuth();
    const router = useRouter();
    const [username, setUsername] = useState(""); // ganti dari email ke username
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // try admin first (username = user_admin)
            const okAdmin = await loginAdmin(username, password);
            if (okAdmin) {
                toast.success("Login Admin berhasil!");
                router.push("/admin-daftar-pemesanan"); // correct admin route
                return;
            }

            // try peminjam
            const okUser = await loginPeminjam(username, password);
            if (okUser) {
                toast.success("Login User berhasil!");
                router.push("/pemesanan");
                return;
            }

            toast.error("Akun tidak ditemukan atau password salah");
        } catch (err: any) {
            toast.error(err.message || "Login failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex justify-center items-center p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="text-center text-2xl">Login</CardTitle>
                    <CardDescription className="text-center">
                        Masuk sebagai Admin atau Peminjam
                    </CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleLogin} className="space-y-4">
                        {/* Username */}
                        <div className="space-y-2">
                            <Label>Username</Label>
                            <Input
                                type="text"
                                placeholder="johndoe123"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label>Password</Label>
                            <Input
                                type="password"
                                placeholder="..."
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                disabled={loading}
                            />
                        </div>

                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? "Memproses..." : "Login"}
                        </Button>

                        <p className="text-center text-sm mt-2">
                            Belum punya akun?{" "}
                            <span
                                className="text-blue-600 cursor-pointer"
                                onClick={() => (window.location.href = "/register")}
                            >
                                Register
                            </span>
                        </p>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
