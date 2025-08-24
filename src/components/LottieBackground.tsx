// components/LottieBackground.tsx
"use client";
import Lottie from "lottie-react";
import animationData from "@/components/lottie/hero-animation.json";

export default function LottieBackground() {
  return (
    <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-50 pointer-events-none">
      <Lottie
        animationData={animationData}
        loop
        autoplay
        style={{ width: "100%", height: "100%" }}
      />
    </div>
  );
}
