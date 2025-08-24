import "./globals.css";
import { GeistSans } from "geist/font/sans";
import Navbar from "@/components/Navbar";


export const metadata = {title: "LendLink - Borrow & Lend Locally" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return(
    <html lang ="en">
      <body className="{`${GeistSans.className} bg-gray-50 text-gray-800`}">
      
        <Navbar/>
        <main className="max-w-7xl mx-auto p-4">{children}</main>
        
      </body>
    </html>
  );
}


