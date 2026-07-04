"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export default function ProductsPage() {
  const [products, setProducts] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const inventoryValue = products.reduce(
  (total, product) =>
    total + product.stock * product.cost_price,
  0
);

const expectedRevenue = products.reduce(
  (total, product) =>
    total + product.stock * product.sell_price,
  0
);

const totalProfit =
  expectedRevenue - inventoryValue;

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*");

    if (error) {
      console.error(error);
    } else {
      setProducts(data);
    }
  }

  async function addProduct() {
    if (!name || !sku || !stock) {
      alert("Please fill all fields");
      return;
    }

    const { error } = await supabase
      .from("products")
      .insert([
        {
          name,
          sku,
          stock: Number(stock),
          cost_price: Number(costPrice),
          sell_price: Number(sellPrice),
        },
      ]);

    if (error) {
      console.error(error);
      alert("Error adding product");
    } else {
      alert("Product added!");

      setName("");
      setSku("");
      setStock("");
      setCostPrice("");
      setSellPrice("");

      fetchProducts();
    }
  }
  async function deleteProduct(id: string) {
  const confirmed = confirm(
    "Are you sure you want to delete this product?"
  );

  if (!confirmed) return;

  const { error } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (error) {
    console.error(error);
    alert("Error deleting product");
  } else {
    fetchProducts();
  }
}

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold mb-6 text-center">
  Innox Inventory
</h1>
<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
  <div className="border p-4 rounded">
    <h2 className="font-bold text-lg">
      Inventory Value
    </h2>

    <p className="text-2xl">
      ৳{inventoryValue}
    </p>
  </div>

  <div className="border p-4 rounded">
    <h2 className="font-bold text-lg">
      Expected Revenue
    </h2>

    <p className="text-2xl">
      ৳{expectedRevenue}
    </p>
  </div>

  <div className="border p-4 rounded">
    <h2 className="font-bold text-lg">
      Total Profit
    </h2>

    <p className="text-2xl">
      ৳{totalProfit}
    </p>
  </div>
</div>

      <div className="border p-4 rounded mb-8 space-y-4">
        <input
          type="text"
          placeholder="Product Name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="border p-2 w-full rounded"
        />

        <input
          type="text"
          placeholder="SKU"
          value={sku}
          onChange={(e) => setSku(e.target.value)}
          className="border p-2 w-full rounded"
        />

        <input
          type="number"
          placeholder="Stock Quantity"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="border p-2 w-full rounded"
        />
        <input
  type="number"
  placeholder="Cost Price"
  value={costPrice}
  onChange={(e) => setCostPrice(e.target.value)}
  className="border p-2 w-full rounded"
/>

<input
  type="number"
  placeholder="Selling Price"
  value={sellPrice}
  onChange={(e) => setSellPrice(e.target.value)}
  className="border p-2 w-full rounded"
/>

        <button
          onClick={addProduct}
          className="bg-gradient-to-r from-cyan-400 to-blue-700 text-white px-6 py-2 rounded hover:scale-105 transition font-semibold"
        >
          Add Product
        </button>
      </div>

      <div className="space-y-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="border p-4 rounded"
          >
            <h2 className="font-bold text-lg">
              {product.name}
            </h2>

            <p>SKU: {product.sku}</p>
            <p>Stock: {product.stock}</p>
            <p>Cost Price: ৳{product.cost_price}</p>
            <p>Selling Price: ৳{product.sell_price}</p>
            <button
  onClick={() => deleteProduct(product.id)}
  className="bg-red-500 text-white px-3 py-1 rounded mt-2"
>
  Delete
</button>
          </div>
        ))}
      </div>
    </div>
  );
}