"use client";

import { useState, useEffect, use } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button, Badge } from "@/app/components/ui";

interface ReceiptItem {
  id: string;
  rawText: string;
  quantity: number | null;
  unit: string | null;
  price: number | null;
  estimatedShelfLifeDays: number | null;
  product: {
    id: string;
    name: string;
    category: { name: string; icon: string | null } | null;
  } | null;
}

interface Receipt {
  id: string;
  imageUrl: string;
  storeName: string | null;
  totalAmount: number | null;
  parsedAt: string | null;
  uploadDate: string;
  purchaseDate: string | null;
  items: ReceiptItem[];
}

interface Toast {
  type: "success" | "error" | "info";
  message: string;
}

export default function ReceiptDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isAddingToInventory, setIsAddingToInventory] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);

  const showToast = (type: Toast["type"], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  useEffect(() => {
    const fetchReceipt = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const res = await fetch(`/api/receipts/${id}`);
        if (res.ok) {
          const data = await res.json();
          setReceipt(data.data);
          setSelectedItems(new Set(data.data.items.map((i: ReceiptItem) => i.id)));
        } else if (res.status === 404) {
          setLoadError("Receipt not found");
        } else {
          setLoadError("Failed to load receipt");
        }
      } catch (e) {
        console.error("Failed to fetch receipt:", e);
        setLoadError("Failed to connect. Please try again.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchReceipt();
  }, [id]);

  const handleAddToInventory = async () => {
    setIsAddingToInventory(true);
    try {
      const res = await fetch(`/api/receipts/${id}/add-to-inventory`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemIds: Array.from(selectedItems),
        }),
      });
      const data = await res.json();
      
      if (res.ok) {
        showToast("success", `Added ${data.data?.added || selectedItems.size} items to stock!`);
        setTimeout(() => router.push("/"), 1500);
      } else {
        showToast("error", data.error || "Failed to add items to inventory");
        setIsAddingToInventory(false);
      }
    } catch (e) {
      console.error("Failed to add to inventory:", e);
      showToast("error", "Failed to connect. Please try again.");
      setIsAddingToInventory(false);
    }
  };

  const toggleItem = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
        <p className="mt-4 text-gray-500">Loading receipt...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <div className="text-5xl mb-4">⚠️</div>
        <h2 className="text-xl font-semibold text-gray-900 mb-2">{loadError}</h2>
        <Button variant="secondary" onClick={() => router.push("/receipts")}>
          Back to Receipts
        </Button>
      </div>
    );
  }

  if (!receipt) {
    return null;
  }

  const total = receipt.items.reduce((sum, item) => sum + (item.price || 0), 0);

  return (
    <div>
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm ${
            toast.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : toast.type === "error"
              ? "bg-red-50 text-red-800 border border-red-200"
              : "bg-blue-50 text-blue-800 border border-blue-200"
          }`}
        >
          <div className="flex items-center gap-2">
            {toast.type === "success" && <span>✓</span>}
            {toast.type === "error" && <span>✗</span>}
            {toast.type === "info" && <span>ℹ</span>}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center gap-4">
        <Button variant="ghost" onClick={() => router.push("/receipts")}>
          ← Back
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {receipt.storeName || "Receipt"}
          </h2>
          <p className="text-gray-500">
            Uploaded: {new Date(receipt.uploadDate).toLocaleDateString()}
            {receipt.purchaseDate && (
              <> • Purchased: {new Date(receipt.purchaseDate).toLocaleDateString()}</>
            )}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-4 shadow-sm">
          <h3 className="font-semibold mb-4">Receipt Image</h3>
          <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
            <Image
              src={receipt.imageUrl}
              alt="Receipt"
              fill
              className="object-contain"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold">Parsed Items</h3>
              {receipt.parsedAt ? (
                <Badge variant="success">Parsed</Badge>
              ) : (
                <Badge variant="warning">Not Parsed</Badge>
              )}
            </div>
            <span className="text-sm text-gray-500">
              {selectedItems.size} of {receipt.items.length} selected
            </span>
          </div>
          <div className="max-h-96 overflow-y-auto">
            {receipt.items.length === 0 ? (
              <div className="p-8 text-center">
                <div className="text-4xl mb-4">📋</div>
                <p className="text-gray-500">
                  {receipt.parsedAt
                    ? "No items were found on this receipt"
                    : "No items parsed yet. Click Parse on the receipts page."}
                </p>
              </div>
            ) : (
              <div className="divide-y">
                {receipt.items.map((item) => (
                  <div
                    key={item.id}
                    className={`p-4 flex items-center gap-4 cursor-pointer transition-colors ${
                      selectedItems.has(item.id)
                        ? "bg-green-50"
                        : "hover:bg-gray-50 opacity-60"
                    }`}
                    onClick={() => toggleItem(item.id)}
                  >
                    <input
                      type="checkbox"
                      checked={selectedItems.has(item.id)}
                      onChange={() => toggleItem(item.id)}
                      className="w-5 h-5 rounded border-gray-300"
                    />
                    <div className="flex-1">
                      <div className="font-medium">
                        {item.product?.name || item.rawText}
                        {!item.product && (
                          <Badge variant="warning" className="ml-2">New</Badge>
                        )}
                      </div>
                      <div className="text-sm text-gray-400">
                        {item.quantity && `${item.quantity} `}
                        {item.unit && item.unit}
                        {item.price && ` • €${item.price.toFixed(2)}`}
                      </div>
                    </div>
                    {item.estimatedShelfLifeDays && (
                      <div className="text-xs text-gray-400 flex items-center gap-1">
                        🗓️ {item.estimatedShelfLifeDays} days
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="px-6 py-4 bg-gray-50 border-t flex items-center justify-between">
            <div className="font-medium">
              Total: €{total.toFixed(2)}
            </div>
            <Button
              onClick={handleAddToInventory}
              disabled={selectedItems.size === 0 || isAddingToInventory}
            >
              {isAddingToInventory ? (
                <>
                  <span className="mr-2 w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Adding...
                </>
              ) : (
                `Add ${selectedItems.size} Items to Stock`
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
