"use client";

import { useInventory } from "@/app/lib/hooks";

interface InventoryItem {
  id: string;
  status: "IN_STOCK" | "LOW" | "EXPIRED" | "OUT_OF_STOCK";
  expiryDate: string | null;
}

function getDaysLeft(expiryDate: string): number {
  const expiry = new Date(expiryDate).getTime();
  const now = new Date().getTime();
  return Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
}

export function StatsBar() {
  const { items } = useInventory();
  const typedItems = items as InventoryItem[];

  const total = typedItems.length;
  const inStock = typedItems.filter((i) => i.status === "IN_STOCK" || i.status === "LOW").length;
  const expiringSoon = typedItems.filter((i) => {
    if (!i.expiryDate) return false;
    const daysLeft = getDaysLeft(i.expiryDate);
    return daysLeft > 0 && daysLeft <= 7;
  }).length;
  const expired = typedItems.filter((i) => i.status === "EXPIRED").length;

  const stats = [
    { label: "Total Items", value: total, color: "text-blue-600" },
    { label: "In Stock", value: inStock, color: "text-green-600" },
    { label: "Expiring Soon", value: expiringSoon, color: "text-amber-500" },
    { label: "Expired", value: expired, color: "text-red-500" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
      {stats.map((stat) => (
        <div key={stat.label} className="bg-white rounded-xl p-4 shadow-sm">
          <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
          <div className="text-sm text-gray-500">{stat.label}</div>
        </div>
      ))}
    </div>
  );
}
