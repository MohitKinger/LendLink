"use client";

import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import toast, { Toaster } from "react-hot-toast";

/** ---- Types ---- */
type Item = { id: string; title?: string | null; name?: string | null; image_url?: string | null };
type Status = "Pending" | "Approved" | "PickedUp" | "Returned" | "Cancelled";
type BorrowRequest = {
  id: string;
  borrower_id: string;
  lender_id: string;
  item_id: string;
  status: Status;
  created_at: string;
  updated_at: string;
  items: Item | null;
};

const STATUS_ORDER: Status[] = ["Pending", "Approved", "PickedUp", "Returned", "Cancelled"];
const TAB_KEYS = ["All", "Pending", "Approved", "PickedUp", "Returned", "Cancelled"] as const;
type TabKey = typeof TAB_KEYS[number];

export default function DashboardContent({ userId }: { userId: string }) {
  const [requests, setRequests] = useState<BorrowRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<TabKey>("All");
  const [query, setQuery] = useState("");

  /** ---- Initial Fetch ---- */
  useEffect(() => {
    if (!userId) return;
    fetchRequests(userId);
  }, [userId]);

  const fetchRequests = async (uid: string) => {
    setLoading(true);
    const { data, error } = await supabase
      .from("borrow_requests")
      .select(
        `
        id, borrower_id, lender_id, item_id, status, created_at, updated_at,
        items:items!borrow_requests_item_id_fkey(id, title, name, image_url)
      `
      )
      .eq("borrower_id", uid)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching requests:", error);
      toast.error("Failed to load requests.");
      setLoading(false);
      return;
    }

    setRequests(data as BorrowRequest[]);
    setLoading(false);
  };

  /** ---- Realtime subscription ---- */
  useEffect(() => {
    if (!userId) return;

    const channel = supabase
      .channel("dashboard-borrow-requests")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "borrow_requests", filter: `borrower_id=eq.${userId}` },
        (payload) => {
          const newRow = payload.new as BorrowRequest | undefined;
          const oldRow = payload.old as BorrowRequest | undefined;

          switch (payload.eventType) {
            case "INSERT":
              if (newRow) {
                // Fetch item details for the new row
                fetchItemForRequest(newRow).then((fullRequest) => {
                  setRequests((prev) => [fullRequest, ...prev]);
                  toast.success("📩 New borrow request created");
                });
              }
              break;

            case "UPDATE":
              if (newRow) {
                setRequests((prev) => prev.map((r) => (r.id === newRow.id ? { ...r, ...newRow } : r)));
                toast(`🔄 Status updated to: ${newRow.status}`, { icon: "📢" });
              }
              break;

            case "DELETE":
              if (oldRow) {
                setRequests((prev) => prev.filter((r) => r.id !== oldRow.id));
                toast("🗑 Request removed", { icon: "⚠️" });
              }
              break;
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  /** ---- Fetch item details for new inserts ---- */
  const fetchItemForRequest = async (req: BorrowRequest): Promise<BorrowRequest> => {
    const { data } = await supabase
      .from("items")
      .select("id, title, name, image_url")
      .eq("id", req.item_id)
      .single();
    return { ...req, items: data || null };
  };

  /** ---- Derived filtered list ---- */
  const filtered = useMemo(() => {
    let list = [...requests];
    if (tab !== "All") list = list.filter((r) => r.status === tab);
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((r) => (r.items?.title ?? r.items?.name ?? "").toLowerCase().includes(q));
    }
    return list.sort((a, b) => {
      const sA = STATUS_ORDER.indexOf(a.status);
      const sB = STATUS_ORDER.indexOf(b.status);
      return sA !== sB ? sA - sB : new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime();
    });
  }, [requests, tab, query]);

  return (
    <main className="p-6 space-y-6">
      <Toaster position="top-right" />
      <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <h1 className="text-2xl md:text-3xl font-bold">📊 Borrow Dashboard</h1>
        <div className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search items…"
            className="px-3 py-2 border rounded-lg text-sm w-56 focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
          <button
            onClick={() => userId && fetchRequests(userId)}
            className="px-3 py-2 border rounded-lg text-sm hover:bg-gray-50"
          >
            Refresh
          </button>
        </div>
      </header>

      {/* Tabs */}
      <div className="flex gap-2 bg-gray-100 p-2 rounded-xl w-fit">
        {TAB_KEYS.map((k) => (
          <button
            key={k}
            onClick={() => setTab(k)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              tab === k ? "bg-white shadow text-gray-900" : "text-gray-600 hover:text-gray-900"
            }`}
          >
            {k}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <SkeletonGrid />
      ) : filtered.length === 0 ? (
        <p className="text-gray-500 italic">No requests found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((req) => (
            <RequestCard key={req.id} req={req} />
          ))}
        </div>
      )}
    </main>
  );
}

/** Skeleton Loader */
function SkeletonGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-4 border rounded-xl bg-white">
          <div className="animate-pulse space-y-3">
            <div className="h-20 bg-gray-200 rounded" />
            <div className="h-4 bg-gray-200 rounded w-3/4" />
            <div className="h-3 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      ))}
    </div>
  );
}

/** Request Card */
function RequestCard({ req }: { req: BorrowRequest }) {
  const badge = statusBadge(req.status);
  const title = req.items?.title ?? req.items?.name ?? "Untitled Item";

  return (
    <article className="p-4 bg-white border rounded-xl shadow-sm hover:shadow-md transition">
      <div className="flex gap-3">
        <img
          src={req.items?.image_url || "/placeholder.jpg"}
          alt={title}
          className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
        />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-semibold truncate">{title}</h3>
            <span className={`px-2 py-1 text-xs rounded-full font-medium ${badge.className}`} title={req.status}>
              {badge.label}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">Requested: {fmt(req.created_at)}</p>
          <p className="text-xs text-gray-500">Updated: {fmt(req.updated_at)}</p>
          <div className="mt-3">
            {req.status === "Approved" && (
              <a
                href="/dashboard/qrscanner"
                className="inline-block text-sm font-medium px-3 py-2 rounded-lg bg-purple-600 text-white hover:bg-purple-700"
              >
                Scan QR at Pickup
              </a>
            )}
            {req.status === "PickedUp" && (
              <span className="inline-block text-xs text-gray-600">
                ✅ Item with you. Return on time to keep your rating high.
              </span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Status badge helper */
function statusBadge(s: Status) {
  switch (s) {
    case "Pending":
      return { label: "Pending", className: "bg-yellow-100 text-yellow-800" };
    case "Approved":
      return { label: "Upcoming", className: "bg-blue-100 text-blue-800" };
    case "PickedUp":
      return { label: "Borrowed", className: "bg-purple-100 text-purple-800" };
    case "Returned":
      return { label: "Returned", className: "bg-green-100 text-green-800" };
    case "Cancelled":
      return { label: "Cancelled", className: "bg-red-100 text-red-800" };
    default:
      return { label: s, className: "bg-gray-100 text-gray-700" };
  }
}

function fmt(d: string) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}
