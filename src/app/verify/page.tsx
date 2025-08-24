'use client';

import QRScanner from "@/app/dashboard/QRScanner";
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";

export default function VerifyPage() {
    const supabase = createClientComponentClient();

    const handleScan = async (requestId: string) => {
        const { error } = await supabase
          .from("borrow requests")
          .update({status: "borrowed"})
          .eq("id", requestId);

          if(!error) alert ("✅ Pickup Verified!");
          else alert ("❌ Error: " + error.message);
    };

    return(
        <main className="p-6">
            <h1 className="text-xl font-bold mb-4">Scan QR to Pickup Item</h1>
            <QRScanner onScanSuccess={handleScan}/>
        </main>
    );
}