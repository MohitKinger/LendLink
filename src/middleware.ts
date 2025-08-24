import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(req: NextRequest) {
  const url = req.nextUrl.clone();

  // Redirect to login if user not authenticated
  if (!req.cookies.get("sb:token") && (url.pathname === "/dashboard" || url.pathname === "/post-item" || url.pathname === "/profile")) {
    url.searchParams.set("login", "true");
   
  }

  return NextResponse.next();
}
