'use client';

import QRScanner from "@/app/dashboard/QRScanner";
import { useRouter } from "next/navigation";
import { useSession } from "@supabase/auth-helpers-react";
import { useEffect } from "react";

export default function QRScanner() {
  const router = useRouter();
  const session = useSession();

  useEffect(() => {
    if (!session) {
      alert("🔒 Please log in to scan the QR code.");
      router.push("/profile"); // redirect to login/profile if not logged in
    }
  }, [session, router]);

  const handleScanSuccess = async (requestId: string) => {
    try {
      const res = await fetch("/api/verify-scan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ requestId }),
      });

      const result = await res.json();

      if (res.ok) {
        alert("✅ QR Verified! Borrow status updated.");
        router.push("/dashboard/timeline");
      } else {
        alert(`❌ Error: ${result.error || "Verification failed"}`);
      }
    } catch (error) {
      console.error("QR verification failed", error);
      alert("❌ Something went wrong. Try again.");
    }
  };

  return (
    <div className="p-6 space-y-4 text-center">
      <h1 className="text-2xl font-semibold text-purple-700">Scan to Confirm Pickup</h1>
      <p className="text-gray-500 mb-4">Align the QR code inside the frame below to verify the borrow.</p>
      <QRScanner onScanSuccess={handleScanSuccess} />
    </div>
  );
}
