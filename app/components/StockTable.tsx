"use client";

import { Button, Badge } from "@/app/components/ui";

export interface InventoryItem {
  id: string;
  productId: string;
  quantity: number;
  unit: string;
  purchaseDate: string;
  expiryDate: string | null;
  status: "IN_STOCK" | "LOW" | "EXPIRED" | "OUT_OF_STOCK";
  product: {
    id: string;
    name: string;
    category: {
      id: string;
      name: string;
      icon: string | null;
    };
  };
}

interface StockTableProps {
  items: InventoryItem[];
  isLoading: boolean;
  onConsume: (id: string) => void;
  onDiscard: (id: string) => void;
  onEdit: (item: InventoryItem) => void;
}

function getDaysLeft(expiryDate: string | null): number | null {
  if (!expiryDate) return null;
  return Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

function getStatusVariant(status: string): "success" | "warning" | "danger" | "default" {
  switch (status) {
    case "IN_STOCK":
      return "success";
    case "LOW":
      return "warning";
    case "EXPIRED":
      return "danger";
    default:
      return "default";
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case "IN_STOCK":
      return "In Stock";
    case "LOW":
      return "Low";
    case "EXPIRED":
      return "Expired";
    case "OUT_OF_STOCK":
      return "Out of Stock";
    default:
      return status;
  }
}

export function StockTable({ items, isLoading, onConsume, onDiscard, onEdit }: StockTableProps) {
  if (isLoading) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm text-center">
        <div className="text-gray-500">Loading...</div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl p-8 shadow-sm text-center">
        <div className="text-4xl mb-4">📦</div>
        <div className="text-lg font-medium text-gray-700 mb-2">No items in stock</div>
        <div className="text-gray-500">Add items manually or upload a receipt to get started.</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Product</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Qty</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Expiry</th>
            <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Status</th>
            <th className="px-4 py-3 text-right text-sm font-medium text-gray-500">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {items.map((item) => {
            const daysLeft = getDaysLeft(item.expiryDate);
            const isExpiringSoon = daysLeft !== null && daysLeft > 0 && daysLeft <= 3;
            const isExpired = daysLeft !== null && daysLeft < 0;

            return (
              <tr
                key={item.id}
                className={`hover:bg-gray-50 ${
                  isExpiringSoon ? "bg-amber-50" : isExpired ? "bg-red-50" : ""
                }`}
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <span className="text-lg">{item.product.category.icon || "📦"}</span>
                    <div>
                      <div className="font-medium text-gray-900">{item.product.name}</div>
                      <div className="text-xs text-gray-400">{item.product.category.name}</div>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-gray-600">
                  {item.quantity} {item.unit}
                </td>
                <td className="px-4 py-3">
                  {item.expiryDate ? (
                    <span className={isExpired ? "text-red-600 font-medium" : isExpiringSoon ? "text-amber-600 font-medium" : "text-gray-500"}>
                      {isExpired
                        ? `Expired ${Math.abs(daysLeft!)} days ago`
                        : daysLeft === 0
                        ? "Expires today"
                        : `${daysLeft} days left`}
                    </span>
                  ) : (
                    <span className="text-gray-400">-</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <Badge variant={getStatusVariant(item.status)}>{getStatusLabel(item.status)}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  {item.status === "EXPIRED" || item.status === "OUT_OF_STOCK" ? (
                    <Button variant="ghost" size="sm" onClick={() => onDiscard(item.id)}>
                      Remove
                    </Button>
                  ) : (
                    <>
                      <Button variant="ghost" size="sm" onClick={() => onConsume(item.id)}>
                        Use
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => onEdit(item)}>
                        Edit
                      </Button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
