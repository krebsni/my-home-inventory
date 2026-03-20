"use client";

import { useState, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/app/components/ui";
import { useReceipts } from "@/app/lib/hooks";

interface Toast {
  type: "success" | "error" | "info";
  message: string;
}

export default function ReceiptsPage() {
  const router = useRouter();
  const { receipts, isLoading, mutate } = useReceipts();
  const [isUploading, setIsUploading] = useState(false);
  const [parsingId, setParsingId] = useState<string | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (type: Toast["type"], message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5000);
  };

  const handleUpload = useCallback(async (file: File) => {
    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/receipts/upload", {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        showToast("success", `Receipt "${file.name}" uploaded successfully!`);
        mutate();
        const data = await res.json();
        if (data.data?.id) {
          router.push(`/receipts/${data.data.id}`);
        }
      } else {
        const data = await res.json();
        showToast("error", data.error || "Upload failed");
      }
    } catch (e) {
      console.error("Upload failed:", e);
      showToast("error", "Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  }, [mutate, router]);

  const handleParse = useCallback(async (receiptId: string) => {
    setParsingId(receiptId);
    setParseError(null);
    try {
      const res = await fetch(`/api/receipts/${receiptId}/parse`, { method: "POST" });
      const data = await res.json();
      
      if (res.ok) {
        showToast("success", `Receipt parsed! Found ${data.data?.items?.length || 0} items.`);
        mutate();
      } else {
        setParseError(data.error || "Failed to parse receipt");
        showToast("error", data.error || "Failed to parse receipt");
      }
    } catch (e) {
      console.error("Parse failed:", e);
      setParseError("Failed to connect to Vision API");
      showToast("error", "Failed to connect to Vision API. Check your settings.");
    } finally {
      setParsingId(null);
    }
  }, [mutate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("error", "File too large. Maximum size is 5MB.");
        return;
      }
      handleUpload(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith("image/")) {
      if (file.size > 5 * 1024 * 1024) {
        showToast("error", "File too large. Maximum size is 5MB.");
        return;
      }
      handleUpload(file);
    } else {
      showToast("error", "Please upload an image file (PNG, JPG)");
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div>
      {toast && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg max-w-sm animate-in slide-in-from-right ${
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

      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Receipt Scanner</h2>
        <p className="text-gray-500 mt-1">Upload a receipt to automatically add items to your inventory</p>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />

      <div
        onClick={() => !isUploading && fileInputRef.current?.click()}
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className={`bg-white rounded-2xl p-8 shadow-sm mb-6 cursor-pointer transition-colors border-2 border-dashed ${
          isUploading
            ? "border-blue-300 bg-blue-50"
            : "border-gray-200 hover:border-blue-400 hover:bg-blue-50/50"
        }`}
      >
        <div className="text-center">
          <div className="text-5xl mb-4">
            {isUploading ? (
              <div className="w-16 h-16 mx-auto border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
            ) : (
              "📷"
            )}
          </div>
          <div className="text-lg font-medium text-gray-700 mb-2">
            {isUploading ? "Uploading..." : "Click to upload or drag and drop"}
          </div>
          <div className="text-sm text-gray-400 mb-4">PNG, JPG up to 5MB</div>
          <Button disabled={isUploading}>
            Choose File
          </Button>
        </div>
      </div>

      {parseError && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
          <div className="flex items-center gap-2 text-red-700">
            <span className="text-lg">⚠️</span>
            <div>
              <div className="font-medium">Failed to parse receipt</div>
              <div className="text-sm">{parseError}</div>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-semibold text-gray-900">Recent Receipts</h3>
        </div>
        {isLoading ? (
          <div className="p-8 text-center">
            <div className="w-8 h-8 mx-auto border-2 border-gray-200 border-t-blue-600 rounded-full animate-spin" />
            <div className="mt-4 text-gray-500">Loading receipts...</div>
          </div>
        ) : receipts.length === 0 ? (
          <div className="p-8 text-center">
            <div className="text-4xl mb-4">🧾</div>
            <div className="text-gray-500">No receipts uploaded yet</div>
          </div>
        ) : (
          <div className="divide-y">
            {receipts.map((receipt) => (
              <div key={receipt.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      receipt.parsedAt ? "bg-green-100" : "bg-amber-100"
                    }`}>
                      <span className="text-2xl">{receipt.parsedAt ? "✅" : "⏳"}</span>
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">
                        {receipt.storeName || "Unknown Store"}
                      </div>
                      <div className="text-sm text-gray-400">
                        {formatDate(receipt.uploadDate)} •{" "}
                        {receipt._count?.items || 0} items
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {receipt.totalAmount && (
                      <span className="text-green-600 font-medium">
                        €{receipt.totalAmount.toFixed(2)}
                      </span>
                    )}
                    {receipt.parsedAt ? (
                      <Button
                        size="sm"
                        onClick={() => router.push(`/receipts/${receipt.id}`)}
                      >
                        View & Add
                      </Button>
                    ) : parsingId === receipt.id ? (
                      <div className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg">
                        <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                        <span className="text-sm text-blue-600">Processing...</span>
                      </div>
                    ) : (
                      <Button
                        size="sm"
                        onClick={() => handleParse(receipt.id)}
                      >
                        Parse
                      </Button>
                    )}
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
