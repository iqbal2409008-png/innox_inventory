"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type KitSale = {
  id: number;
  quantity: number;
  sell_price: number;
  cost_price: number;
  profit: number;
  sold_at: string;
  kits: {
    name: string;
  };
};

export default function KitSalesPage() {
  const [sales, setSales] = useState<KitSale[]>([]);

  useEffect(() => {
    fetchSales();
  }, []);

  async function fetchSales() {
    const { data, error } = await supabase
      .from("kit_sales")
      .select(`
        *,
        kits(name)
      `)
      .order("sold_at", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setSales(data || []);
  }

  const totalProfit = sales.reduce(
    (sum, sale) => sum + sale.profit,
    0
  );

  return (
    <div className="p-8">

      <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent mb-8">
        Kit Sales
      </h1>

      <div className="bg-white rounded-xl shadow p-6 mb-8">
        <h2 className="text-xl font-bold text-blue-900">
          Total Profit
        </h2>

        <p className="text-3xl font-black text-green-600 mt-2">
          ৳ {totalProfit.toFixed(2)}
        </p>
      </div>

      <table className="w-full bg-white rounded-xl shadow overflow-hidden">

        <thead className="bg-blue-700 text-white">

          <tr>
            <th className="p-3">Kit</th>
            <th className="p-3">Quantity</th>
            <th className="p-3">Selling Price</th>
            <th className="p-3">Profit</th>
            <th className="p-3">Date</th>
          </tr>

        </thead>

        <tbody>

          {sales.map((sale) => (

            <tr
              key={sale.id}
              className="border-b text-center"
            >

              <td className="p-3 text-black">
                {sale.kits.name}
              </td>

              <td className="p-3 text-black">
                {sale.quantity}
              </td>

              <td className="p-3 text-black">
                ৳ {sale.sell_price}
              </td>

              <td className="p-3 text-green-600 font-bold">
                ৳ {sale.profit}
              </td>

              <td className="p-3 text-black">
                {new Date(
                  sale.sold_at
                ).toLocaleString()}
              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}