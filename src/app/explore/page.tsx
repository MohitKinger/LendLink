'use client';

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import ItemCard from "@/components/ItemCard";
import { categories } from "@/lib/data";

export default function ExplorePage() {
  const [items, setItems] = useState<any[]>([]);
  const [selected, setSelected] = useState("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchItems = async () => {
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Failed to fetch items:", error.message);
      } else {
        setItems(data || []);
      }

      setLoading(false);
    };

    fetchItems();
  }, []);

  const filteredItems =
    selected === "ALL"
      ? items
      : items.filter((item) => item.category === selected);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900">
          Explore Items
        </h1>
        <p className="text-gray-600 mt-1">
          Borrow gadgets, books, games & more
        </p>
      </div>

      {/* Category Filter */}
      <div className="overflow-x-auto pb-2">
        <div className="flex gap-3 w-max">
          {["ALL", ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelected(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition ${
                selected === cat
                  ? "bg-purple-600 text-white border-purple-600 shadow"
                  : "bg-gray-300 text-gray-700 border-gray-300 hover:bg-gray-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Items Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full text-center text-gray-500">
            Loading items...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="col-span-full text-center text-gray-500">
            No items found in this category.
          </div>
        ) : (
          filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))
        )}
      </div>
    </main>
  );
}
