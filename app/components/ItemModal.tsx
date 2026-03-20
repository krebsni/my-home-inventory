"use client";

import { useState, useEffect } from "react";
import { Modal, Button, Input, Select } from "@/app/components/ui";
import { useProducts } from "@/app/lib/hooks";

interface ItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    productId: string;
    quantity: number;
    unit: string;
    purchaseDate: string;
    expiryDate: string;
  }) => Promise<void>;
  editItem?: {
    id: string;
    productId: string;
    quantity: number;
    unit: string;
    purchaseDate: string;
    expiryDate: string;
  } | null;
}

export function ItemModal({ isOpen, onClose, onSave, editItem }: ItemModalProps) {
  const { products } = useProducts();

  const [productSearch, setProductSearch] = useState("");
  const [selectedProductId, setSelectedProductId] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("pcs");
  const [purchaseDate, setPurchaseDate] = useState(new Date().toISOString().split("T")[0]);
  const [expiryDate, setExpiryDate] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { products: searchResults } = useProducts(productSearch);

  useEffect(() => {
    if (editItem) {
      setSelectedProductId(editItem.productId);
      setQuantity(String(editItem.quantity));
      setUnit(editItem.unit);
      setPurchaseDate(editItem.purchaseDate.split("T")[0]);
      setExpiryDate(editItem.expiryDate ? editItem.expiryDate.split("T")[0] : "");
    } else {
      setSelectedProductId("");
      setQuantity("1");
      setUnit("pcs");
      setPurchaseDate(new Date().toISOString().split("T")[0]);
      setExpiryDate("");
    }
  }, [editItem, isOpen]);

  const handleSubmit = async () => {
    if (!selectedProductId || !quantity) return;

    setIsSaving(true);
    try {
      await onSave({
        productId: selectedProductId,
        quantity: parseFloat(quantity),
        unit,
        purchaseDate,
        expiryDate,
      });
      onClose();
    } catch (e) {
      console.error("Failed to save:", e);
    } finally {
      setIsSaving(false);
    }
  };

  const unitOptions = [
    { value: "pcs", label: "pcs" },
    { value: "kg", label: "kg" },
    { value: "g", label: "g" },
    { value: "L", label: "L" },
    { value: "ml", label: "ml" },
    { value: "pack", label: "pack" },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editItem ? "Edit Item" : "Add Item"}
      size="md"
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!selectedProductId || isSaving}>
            {isSaving ? "Saving..." : editItem ? "Save Changes" : "Add Item"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product</label>
          <Input
            type="text"
            placeholder="Search or create product..."
            value={productSearch}
            onChange={(e) => setProductSearch(e.target.value)}
          />
          {productSearch && (
            <div className="mt-2 border rounded-lg max-h-40 overflow-y-auto">
              {searchResults.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className="w-full px-4 py-2 text-left hover:bg-gray-50 border-b last:border-b-0"
                  onClick={() => {
                    setSelectedProductId(p.id);
                    setProductSearch(p.name);
                    setUnit(p.defaultUnit);
                  }}
                >
                  {p.name}
                </button>
              ))}
              <button
                type="button"
                className="w-full px-4 py-2 text-left hover:bg-blue-50 text-blue-600 border-b last:border-b-0"
                onClick={() => {
                  setSelectedProductId("__new__");
                }}
              >
                + Create &quot;{productSearch}&quot;
              </button>
            </div>
          )}
          {selectedProductId && selectedProductId !== "__new__" && (
            <p className="mt-1 text-sm text-green-600">Selected: {products.find((p) => p.id === selectedProductId)?.name}</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min="0"
            step="0.1"
          />
          <Select
            label="Unit"
            options={unitOptions}
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Purchase Date"
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
          />
          <Input
            label="Expiry Date"
            type="date"
            value={expiryDate}
            onChange={(e) => setExpiryDate(e.target.value)}
          />
        </div>
      </div>
    </Modal>
  );
}
