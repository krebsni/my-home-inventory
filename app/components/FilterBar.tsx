"use client";

import { useState } from "react";
import { Button, Input, Select } from "@/app/components/ui";
import { useCategories } from "@/app/lib/hooks";

interface FilterBarProps {
  onSearch: (search: string) => void;
  onStatusChange: (status: string) => void;
  onCategoryChange: (categoryId: string) => void;
  onAddItem: () => void;
}

export function FilterBar({ onSearch, onStatusChange, onCategoryChange, onAddItem }: FilterBarProps) {
  const { categories } = useCategories();
  const [searchValue, setSearchValue] = useState("");

  const handleSearchChange = (value: string) => {
    setSearchValue(value);
    onSearch(value);
  };

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm mb-6">
      <div className="flex gap-4 items-center flex-wrap">
        <div className="flex-1 min-w-[200px]">
          <Input
            type="text"
            placeholder="Search products..."
            value={searchValue}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>
        <Select
          options={[
            { value: "", label: "All Categories" },
            ...categories.map((c) => ({ value: c.id, label: `${c.icon || ""} ${c.name}` })),
          ]}
          onChange={(e) => onCategoryChange(e.target.value)}
        />
        <Select
          options={[
            { value: "", label: "All Status" },
            { value: "IN_STOCK", label: "In Stock" },
            { value: "LOW", label: "Low" },
            { value: "EXPIRED", label: "Expired" },
          ]}
          onChange={(e) => onStatusChange(e.target.value)}
        />
        <Button onClick={onAddItem}>
          <span className="mr-2">+</span> Add Item
        </Button>
      </div>
    </div>
  );
}
