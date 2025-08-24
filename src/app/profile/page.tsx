"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import toast from "react-hot-toast";

const QRCode = dynamic(() => import("react-qr-code"), { ssr: false });

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [isLender, setIsLender] = useState(false);
  const [lenderRequests, setLenderRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showQR, setShowQR] = useState<string | null>(null);

  // ✅ Fetch all lender requests
  const fetchLenderRequests = async (uid: string) => {
    try {
      const { data: myItems, error: itemsError } = await supabase
        .from("items")
        .select("id, name, lender_id")
        .eq("lender_id", uid);

      if (itemsError) throw itemsError;

      if (!myItems || myItems.length === 0) {
        setIsLender(false);
        setLenderRequests([]);
        return;
      }

      setIsLender(true);

      const { data: requests, error: reqError } = await supabase
        .from("borrow_requests")
        .select(
          `
          id,
          status,
          created_at,
          item:items!borrow_requests_item_id_fkey (
            id,
            name,
            description,
            price,
            lender_id
          ),
          borrower:profiles!borrow_requests_borrower_id_fkey (
            id,
            full_name
          )
        `
        )
        .eq("lender_id", uid)
        .order("created_at", { ascending: false });

      if (reqError) throw reqError;

      setLenderRequests(requests || []);
    } catch (error: any) {
      console.error("Error fetching lender requests:", error.message);
    }
  };

  // ✅ Update request status
  const updateRequestStatus = async (requestId: string, action: "approved" | "rejected") => {
    try {
      if (action === "rejected") {
        const { error } = await supabase
          .from("borrow_requests")
          .delete()
          .eq("id", requestId);

        if (error) throw error;

        setLenderRequests((prev) => prev.filter((r) => r.id !== requestId));
        toast.success("Request rejected");
        return;
      }

      const { error } = await supabase
        .from("borrow_requests")
        .update({ status: "Approved" })
        .eq("id", requestId);

      if (error) throw error;

      toast.success("Request approved");
      setLenderRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: "Approved" } : r))
      );
    } catch (error: any) {
      toast.error(`Failed to update status: ${error.message}`);
    }
  };

  // ✅ Init user + data fetch + real-time subscription
  useEffect(() => {
    const init = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        await fetchLenderRequests(session.user.id);
      }
      setLoading(false);
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
        fetchLenderRequests(session.user.id);
      } else {
        setUser(null);
        setIsLender(false);
        setLenderRequests([]);
      }
    });

    const channel = supabase
      .channel("lender-requests")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "borrow_requests" },
        (payload) => {
          if (payload.new?.lender_id === user?.id) {
            fetchLenderRequests(user.id);
          }
        }
      )
      .subscribe();

    return () => {
      listener.subscription.unsubscribe();
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (loading) return <p className="p-4">Loading profile...</p>;

  return (
    <div className="max-w-2xl mx-auto p-4">
      {!user ? (
        <div className="text-center">
          <h2 className="text-xl font-bold mb-4">You are not logged in</h2>
          <button
            onClick={() => supabase.auth.signInWithOAuth({ provider: "google" })}
            className="bg-purple-600 text-white px-4 py-2 rounded shadow hover:bg-purple-700"
          >
            Login with Google
          </button>
        </div>
      ) : (
        <>
          {/* ✅ Profile Info */}
          <h1 className="font-bold text-2xl mb-4">👤 Profile</h1>
          <p>
            <strong>Email:</strong> {user.email}
          </p>

          <button
            className="mt-4 bg-red-600 text-white px-4 py-1 rounded"
            onClick={() => supabase.auth.signOut()}
          >
            Sign Out
          </button>

          {/* ✅ Lender Dashboard */}
          {isLender && (
            <div className="mt-8 bg-white shadow rounded-lg p-4">
              <h2 className="text-xl font-semibold">📥 Lender Dashboard</h2>

              {lenderRequests.length === 0 ? (
                <p className="text-gray-500 mt-2">No borrow requests yet.</p>
              ) : (
                <div className="space-y-4 mt-4">
                  {lenderRequests.map((req) => {
                    const qrData = JSON.stringify({
                      type: "lendlink-pickup",
                      requestId: req.id,
                      itemName: req.item?.name,
                      borrower: req.borrower?.full_name,
                    });

                    return (
                      <div key={req.id} className="p-4 border rounded-lg">
                        <p>
                          <strong>Item:</strong> {req.item?.name || "Unknown"}
                        </p>
                        <p>
                          <strong>Borrower:</strong> {req.borrower?.full_name || "N/A"}
                        </p>
                        <p>
                          <strong>Status:</strong> {req.status}
                        </p>

                        {req.status === "Approved" ? (
                          <div className="mt-3">
                            <button
                              onClick={() =>
                                setShowQR((prev) => (prev === req.id ? null : req.id))
                              }
                              className="bg-purple-600 text-white px-3 py-1 rounded"
                            >
                              {showQR === req.id ? "Hide QR" : "Show QR"}
                            </button>

                            {showQR === req.id && (
                              <div className="mt-3 p-3 bg-gray-50 border rounded text-center">
                                <QRCode value={qrData} size={150} />
                                <p className="text-xs text-gray-600 mt-2">
                                  Scan this at pickup
                                </p>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="mt-2 flex gap-2">
                            <button
                              className="bg-green-500 text-white px-3 py-1 rounded"
                              onClick={() => updateRequestStatus(req.id, "approved")}
                            >
                              Accept
                            </button>
                            <button
                              className="bg-red-500 text-white px-3 py-1 rounded"
                              onClick={() => updateRequestStatus(req.id, "rejected")}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
