import Link from "next/link";
import { ArrowRight } from "lucide-react";
import LottiePlayer from "./LottieBackground";
import LottieBackground from "./LottieBackground";



export default function Hero(){
    return(
        <div className="text-center py-20 px-4">
            <LottieBackground/>
            <h1 className="text-5xl font-extrabold tracking-tight text-gray-900 mb-4">
                Lend & Borrow Locally 👜
            </h1>
            <p className="text-lg text-gray-600 max-w-xl mx-auto mb-8">
                Save money and build community by lending and borrowing gadgets, books, and tools.
            </p>
            <Link
                href="/explore"
                className="inline-flex items-center gap-2 bg-purple-600 text-white px-6 py-3 rounded-full font-semibold shadow-md hover:bg-purple-700 transition">
                    Explore Items <ArrowRight className="w-4 h-4" />
                </Link>
        </div>
    );
}