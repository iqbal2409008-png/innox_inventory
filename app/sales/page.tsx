"use client";
import Sidebar from "@/components/Sidebar";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";

export default function SalesPage() {
  const router = useRouter();

  const [sales, setSales] = useState<any[]>(
    []
  );

  useEffect(() => {
    checkUser();
  }, []);

  async function checkUser() {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login");
    } else {
      fetchSales();
    }
  }

  async function fetchSales() {
    const { data, error } = await supabase
      .from("sales")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    if (error) {
      console.error(error);
    } else {
      setSales(data || []);
    }
  }

  const totalProfit = sales.reduce(
    (total, sale) =>
      total + Number(sale.profit),
    0
  );

  return (
  <div className="flex">

    <Sidebar />

    <div className="flex-1 min-h-screen p-8 bg-gray-100 text-black">

      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent">
          Sales History
        </h1>

        <button
          onClick={() =>
            router.push("/products")
          }
          className="bg-gradient-to-r from-cyan-400 to-blue-700 text-white px-5 py-2 rounded-xl font-semibold"
        >
          Back
        </button>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow mb-8">
        <h2 className="text-2xl font-bold mb-2">
          Total Profit
        </h2>

        <p className="text-4xl font-black text-green-600">
          ৳{totalProfit}
        </p>
      </div>

      <div className="space-y-4">
        {sales.map((sale) => (
          <div
            key={sale.id}
            className="bg-white p-5 rounded-2xl shadow text-black"
          >
            <h2 className="text-2xl font-bold text-blue-900">
              {sale.product_name}
            </h2>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <p>
                Quantity Sold:
                {" "}
                <span className="font-bold">
                  {sale.quantity}
                </span>
              </p>

              <p>
                Profit:
                {" "}
                <span className="font-bold text-green-600">
                  ৳{sale.profit}
                </span>
              </p>

              <p>
                Cost Price:
                {" "}
                ৳{sale.cost_price}
              </p>

              <p>
                Sell Price:
                {" "}
                ৳{sale.sell_price}
              </p>
            </div>

            <p className="text-gray-700 mt-4 text-sm">
              {new Date(
                sale.created_at
              ).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
    </div>
  );
}