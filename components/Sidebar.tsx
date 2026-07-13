"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await supabase.auth.signOut();

    router.push("/login");
  }

  const linkStyle = (path: string) =>
    `block px-4 py-3 rounded-xl transition font-semibold ${
      pathname === path
        ? "bg-white text-blue-700"
        : "text-white hover:bg-white/20"
    }`;

  return (
    <div className="w-64 min-h-screen bg-gradient-to-b from-cyan-400 to-blue-800 p-6 flex flex-col">

      {/* LOGO */}
      <div className="mb-10">
        <h1 className="text-4xl font-black text-white">
          innoX
        </h1>

        <p className="text-cyan-100 text-sm tracking-widest">
          INVENTORY SYSTEM
        </p>
      </div>

      {/* NAVIGATION */}
      <nav className="space-y-3 flex-1">

        <Link
          href="/products"
          className={linkStyle("/products")}
        >
          📦 Products
        </Link>

        <Link
          href="/sales"
          className={linkStyle("/sales")}
        >
          💰 Sales
        </Link>
      </nav>
      <Link href="/kits">
  Kit Builder
</Link>
<Link
  href="/kit-sales"
  className="..."
>
  Kit Sales
</Link>

      {/* LOGOUT */}
      <button
        onClick={handleLogout}
        className="mt-8 bg-white text-blue-700 py-3 rounded-xl font-bold hover:scale-105 transition"
      >
        Logout
      </button>
    </div>
  );
}