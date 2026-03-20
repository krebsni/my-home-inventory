"use client";

import { useState, useCallback } from "react";
import { StatsBar } from "@/app/components/StatsBar";
import { FilterBar } from "@/app/components/FilterBar";
import { StockTable, type InventoryItem } from "@/app/components/StockTable";
import { ItemModal } from "@/app/components/ItemModal";
import { useInventory } from "@/app/lib/hooks";

export default function StockPage() {
  const [_search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editItem, setEditItem] = useState<{
    id: string;
    productId: string;
    quantity: number;
    unit: string;
    purchaseDate: string;
    expiryDate: string;
  } | null>(null);

  const { items, isLoading, mutate } = useInventory(status || undefined, categoryId || undefined);
  const typedItems = items as InventoryItem[];

  const handleConsume = useCallback(async (id: string) => {
    try {
      await fetch(`/api/inventory/${id}/consume`, { method: "POST" });
      mutate();
    } catch (e) {
      console.error("Failed to consume:", e);
    }
  }, [mutate]);

  const handleDiscard = useCallback(async (id: string) => {
    try {
      await fetch(`/api/inventory/${id}/discard`, { method: "POST" });
      mutate();
    } catch (e) {
      console.error("Failed to discard:", e);
    }
  }, [mutate]);

  const handleEdit = useCallback((item: InventoryItem) => {
    setEditItem({
      id: item.id,
      productId: item.product.id,
      quantity: item.quantity,
      unit: item.unit,
      purchaseDate: item.purchaseDate,
      expiryDate: item.expiryDate || "",
    });
    setIsModalOpen(true);
  }, []);

  const handleSave = useCallback(async (data: {
    productId: string;
    quantity: number;
    unit: string;
    purchaseDate: string;
    expiryDate: string;
  }) => {
    if (editItem) {
      await fetch(`/api/inventory/${editItem.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          quantity: data.quantity,
          unit: data.unit,
          expiryDate: data.expiryDate || null,
        }),
      });
    } else {
      await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
    }
    mutate();
    setEditItem(null);
  }, [editItem, mutate]);

  return (
    <>
      <StatsBar />
      <FilterBar
        onSearch={setSearch}
        onStatusChange={setStatus}
        onCategoryChange={setCategoryId}
        onAddItem={() => {
          setEditItem(null);
          setIsModalOpen(true);
        }}
      />
      <StockTable
        items={typedItems}
        isLoading={isLoading}
        onConsume={handleConsume}
        onDiscard={handleDiscard}
        onEdit={handleEdit}
      />
      <ItemModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditItem(null);
        }}
        onSave={handleSave}
        editItem={editItem}
      />
    </>
  );
}
