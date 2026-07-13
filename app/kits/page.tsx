"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string;
  name: string;
  stock: number;
};

type Kit = {
  id: number;
  name: string;
  stock: number;
  cost_price: number;
  sell_price: number;
  kit_items: {
    quantity: number;
    products: {
      name: string;
    };
  }[];
};

export default function KitsPage() {
  const [kitName, setKitName] = useState("");
  const [costPrice, setCostPrice] = useState(0);
  const [sellPrice, setSellPrice] = useState(0);
  const [products, setProducts] = useState<Product[]>([]);
  const [kits, setKits] = useState<Kit[]>([]);
  const [quantities, setQuantities] = useState<{
    [key: string]: number;
  }>({});
  const [editingKit, setEditingKit] = useState<Kit | null>(null);
  const [editKitName, setEditKitName] = useState("");

  useEffect(() => {
    fetchProducts();
    fetchKits();
  }, []);

 async function fetchProducts() {
  const { data, error } = await supabase
    .from("products")
    .select("id, name, stock")
    .order("name");

  if (error) {
    console.error(error);
    return;
  }

  setProducts(data || []);
}

  async function fetchKits() {
  const { data, error } = await supabase
    .from("kits")
    .select(`
      *,
      kit_items(
        quantity,
        products(
          name
        )
      )
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    return;
  }

  console.log(data);
  setKits(data || []);
}
  async function saveKit() {
    if (!kitName.trim()) {
      alert("Please enter a kit name.");
      return;
    }

    const selectedProducts = products.filter(
      (product) => (quantities[product.id] || 0) > 0
    );

    if (selectedProducts.length === 0) {
      alert("Please select at least one component.");
      return;
    }

    const { data: kit, error: kitError } = await supabase
      .from("kits")
      .insert([
  {
    name: kitName,
    cost_price: costPrice,
    sell_price: sellPrice,
  },
])
      .select()
      .single();

    if (kitError) {
      console.error(kitError);
      alert("Error creating kit.");
      return;
    }
    
  const kitItems = selectedProducts.map((product) => ({
  kit_id: kit.id,
  product_id: product.id,
  quantity: quantities[product.id],
}));

const { error: itemError } = await supabase
  .from("kit_items")
  .insert(kitItems);

if (itemError) {
  console.error(itemError);
  alert("Error saving kit components.");
  return;
}

alert("Kit created successfully!");

setKitName("");
setCostPrice(0);
setSellPrice(0);
setQuantities({});

fetchProducts();
fetchKits();

}
async function assembleKit(kitId: number) {
  const input = prompt("How many kits do you want to assemble?");

  if (!input) return;

  const quantity = Number(input);

  if (isNaN(quantity) || quantity <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  const { error } = await supabase.rpc("assemble_kit", {
    p_kit_id: kitId,
    p_quantity: quantity,
  });

  if (error) {
    console.error(error);
    alert(error.message);
    return;
  }


    alert("Kit assembled successfully!");

fetchProducts();
fetchKits();

  }
  async function sellKit(kit: Kit) {
  const input = prompt("How many kits do you want to sell?");

  if (!input) return;

  const quantity = Number(input);

  if (isNaN(quantity) || quantity <= 0) {
    alert("Please enter a valid quantity.");
    return;
  }

  if (quantity > kit.stock) {
    alert("Not enough kit stock.");
    return;
  }

  const profit =
    (kit.sell_price - kit.cost_price) * quantity;

  const { error: saleError } = await supabase
    .from("kit_sales")
    .insert([
      {
        kit_id: kit.id,
        quantity,
        sell_price: kit.sell_price,
        cost_price: kit.cost_price,
        profit,
      },
    ]);

  if (saleError) {
    console.error(saleError);
    alert("Error recording sale.");
    return;
  }

  const { error: updateError } = await supabase
    .from("kits")
    .update({
      stock: kit.stock - quantity,
    })
    .eq("id", kit.id);

  if (updateError) {
    console.error(updateError);
    alert("Error updating stock.");
    return;
  }

  alert("Kit sold successfully!");

  fetchKits();
}
async function deleteKit(kitId: number) {
  const ok = confirm(
    "Delete this kit?\n\nAll assembled components will be returned to inventory."
  );

  if (!ok) return;

  const { error } = await supabase.rpc("delete_kit", {
    p_kit_id: kitId,
  });

  if (error) {
    console.error(error);
    alert(error.message);
    return;
  }

  alert("Kit deleted successfully.");

  fetchProducts();
  fetchKits();
}
async function updateKitName() {
  if (!editingKit) return;

  const { error } = await supabase
    .from("kits")
    .update({
      name: editKitName,
    })
    .eq("id", editingKit.id);

  if (error) {
    console.error(error);
    alert("Error updating kit.");
    return;
  }

  alert("Kit updated successfully!");

  setEditingKit(null);
  setEditKitName("");

  fetchKits();
}

  return (
    <div className="p-8">
      <h1 className="text-4xl font-black bg-gradient-to-r from-cyan-400 to-blue-700 bg-clip-text text-transparent mb-8">
        Kit Builder
      </h1>

      {/* Create Kit */}
      <div className="bg-white rounded-xl shadow p-6">

        <label className="block font-semibold text-black mb-2">
          Kit Name
        </label>

        <input
          type="text"
          value={kitName}
          onChange={(e) => setKitName(e.target.value)}
          placeholder="Enter Kit Name"
          className="w-full border rounded-lg p-3 text-black mb-8"
        />
        <div className="grid grid-cols-2 gap-4 mb-8">

  <div>
    <label className="block font-semibold text-black mb-2">
      Cost Price
    </label>

    <input
      type="number"
      value={costPrice}
      onChange={(e) => setCostPrice(Number(e.target.value))}
      className="w-full border rounded-lg p-3 text-black"
    />
  </div>

  <div>
    <label className="block font-semibold text-black mb-2">
      Selling Price
    </label>

    <input
      type="number"
      value={sellPrice}
      onChange={(e) => setSellPrice(Number(e.target.value))}
      className="w-full border rounded-lg p-3 text-black"
    />
  </div>

</div>

        <h2 className="text-2xl font-bold text-blue-900 mb-6">
          Components
        </h2>

        <div className="space-y-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex justify-between items-center border rounded-lg p-4"
            >
              <div>
                <h3 className="font-semibold text-black">
                  {product.name}
                </h3>

                <p className="text-gray-500">
                  Stock: {product.stock}
                </p>
              </div>

              <input
                type="number"
                min={0}
                value={quantities[product.id] || 0}
                onChange={(e) =>
                  setQuantities({
                    ...quantities,
                    [product.id]: Number(e.target.value),
                  })
                }
                className="w-20 border rounded p-2 text-center text-black"
              />
            </div>
          ))}
        </div>

        <button
          onClick={saveKit}
          className="mt-8 w-full bg-gradient-to-r from-cyan-400 to-blue-700 text-white font-bold py-3 rounded-lg hover:opacity-90 transition"
        >
          Save Kit
        </button>
      </div>
      {editingKit && (
  <div className="bg-white rounded-xl shadow p-6 mb-8">

    <h2 className="text-2xl font-bold text-blue-900 mb-4">
      Edit Kit
    </h2>

    <input
      value={editKitName}
      onChange={(e) => setEditKitName(e.target.value)}
      className="w-full border rounded-lg p-3 text-black mb-4"
    />

    <button
      onClick={updateKitName}
      className="bg-green-600 text-white px-6 py-2 rounded-lg"
    >
      Save Changes
    </button>

  </div>
)}

      {/* Existing Kits */}
      <div className="bg-white rounded-xl shadow p-6 mt-10">

        <h2 className="text-3xl font-bold text-blue-900 mb-6">
          Existing Kits
        </h2>

        {kits.length === 0 ? (
          <p className="text-gray-500">
            No kits created yet.
          </p>
        ) : (
          <div className="space-y-4">
            {kits.map((kit) => (
              <div
                key={kit.id}
                className="border rounded-xl p-5 bg-gray-50"
              >
                <div className="flex justify-between items-center">

                 <div>
  <h3 className="text-xl font-bold text-blue-900">
    {kit.name}
  </h3>

  <p className="text-gray-600 mt-1">
    Current Stock:
    <span className="font-bold text-black ml-2">
      {kit.stock}
    </span>
  </p>

  <div className="mt-4">
    <p className="font-semibold text-gray-700 mb-2">
      Components
    </p>

    <div className="space-y-1">
      {kit.kit_items?.map((item, index) => (
        <div
          key={index}
          className="flex justify-between text-sm text-gray-700"
        >
          <span>{item.products.name}</span>
          <span>x {item.quantity}</span>
        </div>
      ))}
    </div>
  </div>
</div>

                   

                  <div className="flex gap-3">
                    <button
  onClick={() => {
    setEditingKit(kit);
    setEditKitName(kit.name);
  }}
  className="bg-yellow-500 text-white px-6 py-2 rounded-lg hover:bg-yellow-600"
>
  Edit
</button>

  <button
    onClick={() => assembleKit(kit.id)}
    className="bg-gradient-to-r from-cyan-400 to-blue-700 text-white px-6 py-2 rounded-lg hover:opacity-90"
  >
    Assemble
  </button>
  <button
  onClick={() => deleteKit(kit.id)}
  className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700"
>
  Delete
</button>

  <button
    onClick={() => sellKit(kit)}
    className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700"
  >
    Sell
  </button>

</div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}