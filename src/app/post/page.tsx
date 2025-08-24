'use client';

import { useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { useRouter } from "next/navigation";

export default function PostItemContent() {
  const [loading, setLoading] = useState(false);
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [customCategory, setCustomCategory] = useState("");
  const router = useRouter();

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    price: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const {
      data: { session },
      error: sessionError,
    } = await supabase.auth.getSession();

    if (sessionError || !session?.user) {
      alert("User not found. Please login again.");
      setLoading(false);
      return;
    }

    let mediaUrl = null;

    if (mediaFile) {
      const ext = mediaFile.name.split(".").pop();
      const filePath = `public/${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("item-media")
        .upload(filePath, mediaFile);

      if (uploadError) {
        alert("Upload error: " + uploadError.message);
        setLoading(false);
        return;
      }

      mediaUrl = supabase.storage
        .from("item-media")
        .getPublicUrl(filePath).data.publicUrl;
    }

    // ✅ Use customCategory if selected "Other"
    const finalCategory = form.category === "Other" && customCategory.trim() !== ""
      ? customCategory.trim()
      : form.category;

    const { error } = await supabase.from("items").insert([
      {
        ...form,
        category: finalCategory,
        price: parseFloat(form.price),
        media_url: mediaUrl,
        lender_id: session.user.id,
        user_id: session.user.id,
      },
    ]);

    setLoading(false);
    if (!error) {
      router.push("/explore");
    } else {
      alert("Error posting item: " + error.message);
    }
  };

  return (
    <section className="max-w-2xl mx-auto px-4 py-10 bg-white shadow-lg rounded-lg space-y-6">
      <h1 className="text-3xl font-bold text-center text-purple-600">Post a New Item</h1>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Item Name */}
        <input
          type="text"
          name="name"
          placeholder="Item name"
          value={form.name}
          onChange={handleChange}
          required
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        {/* Category Dropdown */}
        <select
          name="category"
          value={form.category}
          onChange={handleChange}
          required
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <option value="">Select Category</option>
          <option value="Books">Books</option>
          <option value="Electronics">Electronics</option>
          <option value="Tools">Tools</option>
          <option value="Fashion">Fashion</option>
          <option value="Other">Other (Enter Manually)</option>
        </select>

        {/* Custom Category Input (Conditional) */}
        {form.category === "Other" && (
          <input
            type="text"
            placeholder="Enter custom category"
            value={customCategory}
            onChange={(e) => setCustomCategory(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        )}

        {/* Price */}
        <input
          type="number"
          name="price"
          placeholder="Price"
          value={form.price}
          onChange={handleChange}
          required
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        {/* Description */}
        <textarea
          name="description"
          value={form.description}
          onChange={handleChange}
          placeholder="Item description"
          required
          className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        />

        {/* Media Upload */}
        <input
          type="file"
          accept="image/*,video/*"
          onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
          className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-purple-50 file:text-purple-700 hover:file:bg-purple-100"
        />

        {/* Submit Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-purple-600 text-white py-3 px-6 rounded-md hover:bg-purple-700 transition disabled:opacity-50"
        >
          {loading ? "Posting..." : "Post Item"}
        </button>
      </form>
    </section>
  );
}
