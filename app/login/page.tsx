"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  async function handleLogin() {
    const { error } =
      await supabase.auth.signInWithPassword({
        email,
        password,
      });

    if (error) {
      alert(error.message);
    } else {
      router.push("/products");
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-cyan-100 via-blue-300 to-blue-800 relative overflow-hidden">

      {/* LEFT CIRCUIT */}
      <div className="absolute left-0 top-0 h-full w-32 opacity-20 border-r border-white"></div>

      {/* RIGHT CIRCUIT */}
      <div className="absolute right-0 bottom-0 h-full w-40 opacity-20 border-l border-white"></div>

      {/* LOGIN CARD */}
      <div className="bg-white/95 backdrop-blur-md shadow-2xl rounded-3xl p-10 w-full max-w-md z-10">

        {/* LOGO */}
        <div className="flex flex-col items-center mb-8">

          <div className="text-7xl font-black bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent">
            I
          </div>

          <h1 className="text-6xl font-black tracking-tight">
            <span className="text-blue-800">
              inno
            </span>

            <span className="bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent">
              X
            </span>
          </h1>

          <p className="text-gray-700 font-bold tracking-widest text-sm mt-2">
            BEYOND INNOVATION
          </p>
        </div>

        {/* WELCOME TEXT */}
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-blue-900">
            Welcome Back
          </h2>

          <p className="text-gray-500 mt-2">
            Login to your Innox Inventory account
          </p>
        </div>

        {/* FORM */}
        <div className="space-y-5">

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            className="w-full border border-gray-300 p-4 rounded-xl outline-none focus:border-blue-500 text-black placeholder-gray-400"

          /><input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            className="w-full border border-gray-300 p-4 rounded-xl outline-none focus:border-blue-500 text-black placeholder-gray-400"
          />

          <div className="flex justify-between text-sm text-gray-600">
            <label className="flex items-center gap-2">
              <input type="checkbox" />
              Remember me
            </label>

            <button className="text-blue-700 hover:underline">
              Forgot password?
            </button>
          </div>

          {/* LOGIN BUTTON */}
          <button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-cyan-400 to-blue-700 text-white py-4 rounded-xl font-bold text-lg hover:scale-105 transition duration-300 shadow-lg"
          >
            Login
          </button>
        </div>

        {/* FOOTER */}
        <div className="border-t mt-8 pt-4 text-center text-gray-500 text-sm">
          © 2026 Innox Inventory. All rights reserved.
        </div>
      </div>
    </div>
  );
}