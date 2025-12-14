"use client";

import { useRouter } from "next/navigation";
import { getToken, logoutUser } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [isAuthChecked, setIsAuthChecked] = useState(false);
  const [hasToken, setHasToken] = useState(false);

  useEffect(() => {
    const token = getToken(); // runs ONLY on client
    setHasToken(!!token);

    if (!token) {
      router.push("/login");
    }

    setIsAuthChecked(true);
  }, [router]);

  if (!isAuthChecked) {
    return null; // prevents rendering before token is checked
  }

  function handleLogout() {
    logoutUser();
    router.push("/login");
  }

  return (
    <div className="p-6">
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <Button variant="destructive" onClick={handleLogout}>Logout</Button>
      </header>

      {children}
    </div>
  );
}
