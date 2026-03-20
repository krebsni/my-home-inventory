# Plan: Home Inventory Web App - Backend & Data Model

**Date**: 2026-03-19
**Focus**: Backend architecture, API routes, and data model (MVP)
**Later**: UI implementation

---

## 1. Project Context

- **Stack**: Next.js 16, React 19, TypeScript, Tailwind v4, SQLite
- **Receipt Parsing**: Vision-capable LLM (user's hosted Qwen API - credentials to be provided)
- **Scope**: MVP focuses on product cataloging and stock management

---

## 2. Database Schema (SQLite + Prisma)

### 2.1 Core Models

```
Category
├── id: string (cuid)
├── name: string (e.g., "Dairy", "Produce", "Frozen")
├── parentId: string? (for hierarchy, e.g., "Cheese" under "Dairy")
├── icon: string?
└── createdAt: datetime

Product
├── id: string (cuid)
├── name: string
├── categoryId: string
├── brand: string?
├── defaultUnit: string (e.g., "pcs", "kg", "L")
├── defaultShelfLifeDays: int? (manual override, rarely needed)
├── createdAt: datetime
└── updatedAt: datetime

InventoryItem
├── id: string (cuid)
├── productId: string
├── quantity: float
├── unit: string (override product default)
├── purchaseDate: datetime
├── expiryDate: datetime?
├── purchasePrice: float?
├── status: enum (IN_STOCK, LOW, EXPIRED, OUT_OF_STOCK)
├── notes: string?
├── createdAt: datetime
└── updatedAt: datetime

Receipt
├── id: string (cuid)
├── imageUrl: string (stored locally)
├── uploadDate: datetime
├── storeName: string?
├── totalAmount: float?
├── parsedAt: datetime?
├── rawText: string? (from vision model)
└── createdAt: datetime

ReceiptItem
├── id: string (cuid)
├── receiptId: string
├── productId: string? (matched to catalog)
├── rawText: string (what was parsed)
├── quantity: float?
├── unit: string?
├── price: float?
├── estimatedShelfLifeDays: int? (LLM's estimate)
└── createdAt: datetime

StockMovement
├── id: string (cuid)
├── inventoryItemId: string
├── type: enum (ADDED, CONSUMED, EXPIRED, DISCARDED, ADJUSTED)
├── quantity: float
├── date: datetime
├── notes: string?
└── createdAt: datetime
```

### 2.2 Future Models (Schema-Ready)

```
PriceHistory
├── id: string
├── productId: string
├── price: float
├── storeName: string
├── date: datetime

Recipe
├── id: string
├── name: string
├── description: string?
├── instructions: string
├── servings: int
├── lastCookedAt: datetime?
└── createdAt: datetime

RecipeIngredient
├── id: string
├── recipeId: string
├── productId: string?
├── rawText: string (if product not matched)
├── quantity: float?
├── unit: string?
├── isOptional: boolean

ShoppingSuggestion
├── id: string
├── productId: string
├── reason: string (e.g., "running low", "frequently bought")
├── priority: int
└── createdAt: datetime
```

---

## 3. API Routes

### 3.1 Configuration (MVP)

```
GET /api/config
POST /api/config (vision API URL, API key - stored in env/server-side)
```

### 3.2 Categories

```
GET /api/categories          - List all categories (tree structure)
POST /api/categories         - Create category
PUT /api/categories/:id      - Update category
DELETE /api/categories/:id   - Delete category (soft)
```

### 3.3 Products

```
GET /api/products            - List products (with pagination, search, filter)
GET /api/products/:id        - Get single product
POST /api/products           - Create product
PUT /api/products/:id        - Update product
DELETE /api/products/:id     - Delete product
GET /api/products/:id/history - Price history for product
```

### 3.4 Inventory

```
GET /api/inventory           - List current stock (with filters: status, category, expiring-soon)
POST /api/inventory          - Add item to stock
PUT /api/inventory/:id       - Update item (quantity, status)
POST /api/inventory/:id/consume - Mark as consumed/ran out
POST /api/inventory/:id/expire  - Mark as expired
POST /api/inventory/:id/discard - Discard item
DELETE /api/inventory/:id    - Remove from stock
```

### 3.5 Receipts & Parsing

```
POST /api/receipts/upload    - Upload receipt image, returns receiptId
POST /api/receipts/:id/parse - Parse receipt with vision LLM
GET /api/receipts            - List receipts
GET /api/receipts/:id        - Get receipt with parsed items
DELETE /api/receipts/:id     - Delete receipt
POST /api/receipts/:id/add-to-inventory - Add parsed items to stock
```

### 3.6 Stock Movements

```
GET /api/movements           - List movements (with filters)
```

---

## 4. Vision API Integration

### 4.1 Config Storage

Store vision API credentials in server-side config (NOT in client):
- `VISION_API_URL`: The endpoint URL for Qwen vision model
- `VISION_API_KEY`: API key for authentication

### 4.2 Parsing Flow

```
1. User uploads receipt image
2. Image stored locally (public/uploads/)
3. POST to /api/receipts/:id/parse
4. Server sends image to vision LLM with prompt:
   "Extract all products from this receipt. For each item, provide:
    - product name
    - quantity (if visible)
    - unit (if visible)
    - price (if visible)"
5. Parse LLM response into structured ReceiptItem records
6. Optionally match to existing products in catalog
```

### 4.3 Prompt Engineering

```
SYSTEM_PROMPT = """
You are a receipt parser. Extract all products from the receipt image.
Return a JSON array with objects containing:
- name: string (product name)
- quantity: number (if visible, else 1)
- unit: string (e.g., "pcs", "kg", "L", "pack")
- price: number (if visible, else null)

Only include actual products. Ignore totals, taxes, store info.
"""

FALLBACK: If API unavailable, allow manual entry
```

---

## 5. Expiry Estimation

### 5.1 Algorithm

LLM determines expiry based on product knowledge. Fallback chain:

```
Priority:
1. User-specified expiry date (manual override)
2. LLM estimated expiry (during parsing)
3. Product default shelf life (manual override on product)
4. Global default (14 days for unknown)
```

### 5.2 Vision Prompt (Enhanced)

```
SYSTEM_PROMPT = """
You are a receipt parser. Extract all products from the receipt image.
Return a JSON array with objects containing:
- name: string (product name)
- quantity: number (if visible, else 1)
- unit: string (e.g., "pcs", "kg", "L", "pack")
- price: number (if visible, else null)
- estimatedShelfLifeDays: number (your best estimate of how many days until expiry, based on product type)

Only include actual products. Ignore totals, taxes, store info.
"""
```

---

## 6. Future-Proofing Considerations

### 6.1 Data Model
- All IDs use CUID for easy migration
- Soft deletes (`deletedAt`) on critical entities
- Timestamps on everything for audit trail
- Extensible `notes` fields for custom data

### 6.2 API Design
- RESTful endpoints for easy consumption
- Consistent response format: `{ data, error, meta }`
- Pagination on all list endpoints
- Future: GraphQL overlay possible

### 6.3 Price Tracking
- `PriceHistory` table ready for cost analysis
- Store-level tracking for store comparison
- Aggregate queries for spending insights

### 6.4 Recipe Integration Ready
- `Recipe` and `RecipeIngredient` tables schema-defined
- `inventoryItemId` link enables "cook this recipe" feature
- Stock deduction on recipe completion

---

## 7. File Structure

```
app/
├── api/
│   ├── categories/
│   │   └── route.ts
│   ├── products/
│   │   ├── route.ts
│   │   └── [id]/route.ts
│   ├── inventory/
│   │   ├── route.ts
│   │   └── [id]/
│   │       ├── route.ts
│   │       ├── consume/route.ts
│   │       ├── expire/route.ts
│   │       └── discard/route.ts
│   ├── receipts/
│   │   ├── upload/route.ts
│   │   └── [id]/
│   │       ├── route.ts
│   │       ├── parse/route.ts
│   │       └── add-to-inventory/route.ts
│   ├── movements/
│   │   └── route.ts
│   └── config/
│       └── route.ts
├── lib/
│   ├── db.ts              (Prisma client singleton)
│   ├── prisma.ts          (Prisma schema)
│   ├── vision.ts          (Vision API client)
│   └── expiry.ts         (Expiry calculation utilities)
└── uploads/              (Receipt images)
```

---

## 8. Implementation Order

### Phase 1: Database Setup
1. [ ] Install Prisma + SQLite adapter
2. [ ] Define schema in schema.prisma
3. [ ] Run migrations
4. [ ] Seed default categories (Dairy, Produce, Meat, Frozen, etc.)

### Phase 2: Core CRUD APIs
1. [ ] Categories API
2. [ ] Products API
3. [ ] Inventory API (with status management)
4. [ ] Stock Movement API

### Phase 3: Receipt Processing
1. [ ] Receipt upload API
2. [ ] Vision API integration (configurable)
3. [ ] Parsing flow with product matching
4. [ ] Add to inventory from receipt

### Phase 4: UI (separate plan)
- To be planned after backend is verified

---

## 9. Verification Commands

```bash
npm run build                    # Production build
npx tsc --noEmit               # TypeScript check
npm run lint                    # ESLint
npx prisma studio              # Database browser
```

---

## 10. Open Questions / TODOs

- [ ] Vision API URL and key to be provided by user
- [ ] Image storage: local filesystem or cloud? (local for MVP)
- [ ] Authentication? (skip for MVP, single user)
- [ ] Max upload size for receipts? (suggest 5MB)
