"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore" },
  { href: "/dashboard", label: "Dashboard"},
  { href: "/post", label: "Post Item" },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b shadow-sm">
      
      <div className="max-w-7xl mx-auto flex justify-between items-center px-4 py-3">
        
        {/* Logo */}
        <Link href="/" className="text-xl font-bold text-purple-600">
          LendLink
        </Link>

        {/* Navigation Links */}
        <div className="flex items-center space-x-6 text-sm font-medium text-gray-700">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`hover:text-purple-600 transition ${
                pathname === link.href ? "text-purple-600 font-semibold" : ""
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Profile Button */}
          <Link href="/profile">
            <button
              className={`text-sm hover:underline transition ${
                pathname === "/profile" ? "text-purple-600 font-semibold" : "text-gray-700"
              }`}
            >
              Profile
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
}
