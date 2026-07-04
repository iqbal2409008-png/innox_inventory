"use client";
import Sidebar from "@/components/Sidebar";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ProductsPage() {
    const router = useRouter();
    async function handleLogout() {
  await supabase.auth.signOut();

  router.push("/login");
}
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);

  const [name, setName] = useState("");
  const [sku, setSku] = useState("");
  const [stock, setStock] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [sellPrice, setSellPrice] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const inventoryValue = filteredProducts.reduce(
  (total, product) =>
    total + product.stock * product.cost_price,
  0
);

const expectedRevenue = filteredProducts.reduce(
  (total, product) =>
    total + product.stock * product.sell_price,
  0
);

const totalProfit =
  expectedRevenue - inventoryValue;


  

  useEffect(() => {
  checkUser();
}, []);
const [sellQuantities, setSellQuantities] =
  useState<{ [key: string]: number }>({});
  const [searchTerm, setSearchTerm] =
  useState("");

async function checkUser() {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session) {
    router.push("/login");
  } else {
    fetchProducts();
  }
}
  async function fetchProducts() {
    const { data, error } = await supabase
      .from("products")
      .select("*");

    if (error) {
      console.error(error);
    } else {
      setFilteredProducts(data);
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
  async function sellProduct(product: any) {
  const quantity =
    sellQuantities[product.id] || 0;

  if (quantity <= 0) {
    alert("Enter valid quantity");
    return;
  }

  if (quantity > product.stock) {
    alert("Not enough stock");
    return;
  }

  const newStock =
    product.stock - quantity;

  const { error } = await supabase
  .from("products")
  .update({
    stock: newStock,
  })
  .eq("id", product.id);

if (!error) {
  const profit =
    (product.sell_price -
      product.cost_price) *
    quantity;

  await supabase.from("sales").insert([
    {
      product_id: product.id,
      product_name: product.name,
      quantity,
      cost_price: product.cost_price,
      sell_price: product.sell_price,
      profit,
    },
  ]);
}
   

  if (error) {
    console.error(error);
    alert("Error processing sale");
  } else {
    alert("Sale completed!");

    setSellQuantities({
      ...sellQuantities,
      [product.id]: 0,
    });

    fetchProducts();
  }
}
  async function updateProduct(product: any) {
  const { error } = await supabase
    .from("products")
    .update({
      name: product.name,
      sku: product.sku,
      stock: product.stock,
      cost_price: product.cost_price,
      sell_price: product.sell_price,
    })
    .eq("id", product.id);

  if (error) {
    console.error(error);
    alert("Error updating product");
  } else {
    alert("Product updated!");
    setEditingId(null);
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
  <div className="flex">

    <Sidebar />

    <div className="flex-1 p-8 max-w-7xl mx-auto w-full">

      <div className="flex justify-between items-center mb-6">
        <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent">
          Innox Inventory
        </h1>
  <button
    onClick={handleLogout}
    className="bg-gradient-to-r from-cyan-400 to-blue-700 text-white px-5 py-2 rounded-xl font-semibold hover:scale-105 transition"
  >
    Logout
  </button>
</div>
<div className="mb-6">

  <input
    type="text"
    placeholder="Search by product name or SKU..."
    value={searchTerm}
    onChange={(e) =>
      setSearchTerm(e.target.value)
    }
    className="w-full border border-gray-300 p-4 rounded-2xl shadow-sm text-black focus:outline-none focus:ring-2 focus:ring-cyan-400"
  />

</div>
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
       <div className="overflow-x-auto bg-white rounded-2xl shadow">

  <table className="w-full text-left border-collapse text-black">

    <thead className="bg-gradient-to-r from-cyan-400 to-blue-700 text-white">

      <tr>
        <th className="p-4">Product</th>
        <th className="p-4">SKU</th>
        <th className="p-4">Stock</th>
        <th className="p-4">Cost</th>
        <th className="p-4">Sell</th>
        <th className="p-4">Profit</th>
        <th className="p-4">Sell Qty</th>
        <th className="p-4">Actions</th>
      </tr>

    </thead>

    <tbody className="text-black">

      {filteredProducts.map((product) => {

        const profit =
          product.sell_price -
          product.cost_price;
          

        return (
          <tr
            key={product.id}
            className={`border-b hover:bg-gray-50 transition text-black ${
              product.stock <= 5
                ? "bg-red-50"
                : ""
            }`}
          >

            {/* PRODUCT */}
            <td className="p-4 font-semibold text-blue-900">
              {editingId === product.id ? (
                <input
                  type="text"
                  value={product.name}
                  onChange={(e) => {
                    const updatedProducts =
                      filteredProducts.map((p) =>
                        p.id === product.id
                          ? {
                              ...p,
                              name:
                                e.target.value,
                            }
                          : p
                      );

                    setFilteredProducts(
                      updatedProducts
                    );
                  }}
                  className="border p-2 rounded w-full text-black"
                />
              ) : (
                product.name
              )}
            </td>

            {/* SKU */}
            <td className="p-4">
              {editingId === product.id ? (
                <input
                  type="text"
                  value={product.sku}
                  onChange={(e) => {
                    const updatedProducts =
                      filteredProducts.map((p) =>
                        p.id === product.id
                          ? {
                              ...p,
                              sku:
                                e.target.value,
                            }
                          : p
                      );

                    setFilteredProducts(
                      updatedProducts
                    );
                  }}
                  className="border p-2 rounded w-full text-black"
                />
              ) : (
                product.sku
              )}
            </td>

            {/* STOCK */}
            <td className="p-4 font-bold">

              <div className="flex flex-col">

                <span>
                  {editingId ===
                  product.id ? (
                    <input
                      type="number"
                      value={
                        product.stock
                      }
                      onChange={(e) => {
                        const updatedProducts =
                          filteredProducts.map(
                            (p) =>
                              p.id ===
                              product.id
                                ? {
                                    ...p,
                                    stock:
                                      Number(
                                        e
                                          .target
                                          .value
                                      ),
                                  }
                                : p
                          );

                        setFilteredProducts(
                          updatedProducts
                        );
                      }}
                      className="border p-2 rounded w-24 text-black"
                    />
                  ) : (
                    product.stock
                  )}
                </span>

                {product.stock <= 5 && (
                  <span className="text-red-600 text-sm">
                    Low Stock
                  </span>
                )}

              </div>

            </td>

            {/* COST */}
            <td className="p-4">
              {editingId === product.id ? (
                <input
                  type="number"
                  value={
                    product.cost_price
                  }
                  onChange={(e) => {
                    const updatedProducts =
                      filteredProducts.map((p) =>
                        p.id === product.id
                          ? {
                              ...p,
                              cost_price:
                                Number(
                                  e.target
                                    .value
                                ),
                            }
                          : p
                      );

                    setFilteredProducts(
                      updatedProducts
                    );
                  }}
                  className="border p-2 rounded w-28 text-black"
                />
              ) : (
                `৳${product.cost_price}`
              )}
            </td>

            {/* SELL */}
            <td className="p-4">
              {editingId === product.id ? (
                <input
                  type="number"
                  value={
                    product.sell_price
                  }
                  onChange={(e) => {
                    const updatedProducts =
                      filteredProducts.map((p) =>
                        p.id === product.id
                          ? {
                              ...p,
                              sell_price:
                                Number(
                                  e.target
                                    .value
                                ),
                            }
                          : p
                      );

                    setFilteredProducts(
                      updatedProducts
                    );
                  }}
                  className="border p-2 rounded w-28 text-black"
                />
              ) : (
                `৳${product.sell_price}`
              )}
            </td>

            {/* PROFIT */}
            <td className="p-4 font-bold text-green-600">
              ৳{profit}
            </td>

            {/* SELL */}
            <td className="p-4">

              <div className="flex gap-2">

                <input
                  type="number"
                  placeholder="Qty"
                  value={
                    sellQuantities[
                      product.id
                    ] || ""
                  }
                  onChange={(e) =>
                    setSellQuantities({
                      ...sellQuantities,
                      [product.id]:
                        Number(
                          e.target.value
                        ),
                    })
                  }
                  className="border p-2 rounded w-20 text-black"
                />

                <button
                  onClick={() =>
                    sellProduct(product)
                  }
                  className="bg-green-600 text-white px-3 py-2 rounded"
                >
                  Sell
                </button>

              </div>

            </td>

            {/* ACTIONS */}
            <td className="p-4">

              <div className="flex gap-2">

                {editingId ===
                product.id ? (
                  <>
                    <button
                      onClick={() =>
                        updateProduct(
                          product
                        )
                      }
                      className="bg-blue-600 text-white px-3 py-2 rounded"
                    >
                      Save
                    </button>

                    <button
                      onClick={() =>
                        setEditingId(
                          null
                        )
                      }
                      className="bg-gray-500 text-white px-3 py-2 rounded"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() =>
                        setEditingId(
                          product.id
                        )
                      }
                      className="bg-cyan-500 text-white px-3 py-2 rounded"
                    >
                      Edit
                    </button>

                    <button
                      onClick={() =>
                        deleteProduct(
                          product.id
                        )
                      }
                      className="bg-red-500 text-white px-3 py-2 rounded"
                    >
                      Delete
                    </button>
                  </>
                )}

              </div>

            </td>

          </tr>
        );
      })}

    </tbody>

  </table>

</div>
      </div>
    </div>
  </div>
  );
}

