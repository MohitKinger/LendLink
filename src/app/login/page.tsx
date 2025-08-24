"use client";

import { createClientComponentClient } from "@supabase/auth-helpers-nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { motion } from "framer-motion";

export default function LoginPage() {
  const supabase = createClientComponentClient();
  const router = useRouter();

  useEffect(() => {
    
  }, [router]);

  const handleLogin = async () => {
    await supabase.auth.signInWithOAuth({
      provider: "google",
    });
  };

  return (
    <div className="flex items-center justify-center h-screen bg-gradient-to-br from-purple-900 via-black to-purple-950">
      {/* Animated card */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="flex flex-col items-center text-center p-10 rounded-2xl bg-white/10 backdrop-blur-md shadow-2xl border border-white/20"
      >
        {/* Logo / App Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-4xl font-bold text-white mb-6"
        >
          🔗 LendLink
        </motion.h1>

        {/* Subtitle */}
        <p className="text-gray-300 mb-8 text-lg">
          Borrow & Lend Locally. Build Trust.
        </p>

        {/* Login Button */}
        <motion.button
          whileHover={{ scale: 1.05, boxShadow: "0px 0px 20px rgba(168,85,247,0.8)" }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogin}
          className="bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white px-8 py-3 rounded-xl font-semibold shadow-lg transition-all duration-300"
        >
          Continue with Google
        </motion.button>
      </motion.div>
    </div>
  );
}
