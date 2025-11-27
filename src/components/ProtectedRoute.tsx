"use client";

import { useAuth } from "@/contexts/AuthContext";
import { ReactNode } from "react";
import { useRouter } from "next/navigation";

const ProtectedRoute = ({
  children,
  allowed,
}: {
  children: ReactNode;
  allowed: "admin" | "peminjam";
}) => {
  const { user } = useAuth();
  const router = useRouter();

  if (!user) {
    router.push("/login");
    return null;
  }

  if (user.type !== allowed) {
    router.push("/unauthorized");
    return null;
  }

  return <>{children}</>;
};

export default ProtectedRoute;
