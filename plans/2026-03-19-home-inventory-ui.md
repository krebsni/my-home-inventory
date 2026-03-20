# Plan: Home Inventory Web App - UI Implementation

**Date**: 2026-03-19
**Focus**: Frontend implementation with mock-first strategy
**Status**: Implemented

---

## 1. Previous Work Completed

### Backend (Phases 1-3)
- Prisma + SQLite database with all models
- RESTful API endpoints for Categories, Products, Inventory, Receipts, Movements
- Vision API integration for receipt parsing
- 16 default categories seeded

### Mockups Created
- `screenshots/stock-list.html` - Stock list view with filters and add modal
- `screenshots/receipt-upload.html` - Receipt upload with parse result modal

### UI Implementation (Phase 4)
- [x] Shared UI primitives (Button, Input, Select, Badge, Modal)
- [x] Header with navigation
- [x] Stock List page with StatsBar, FilterBar, StockTable
- [x] ItemModal for add/edit inventory items
- [x] Receipts page with upload and parse flow
- [x] Settings page for API config
- [x] Receipt detail page for adding items to inventory

### New Feature: Receipt Timestamp Detection
- [x] Vision API prompt updated to extract `purchaseDate` from receipt
- [x] Receipt model extended with `purchaseDate` field
- [x] Expiry calculation uses detected purchase date when adding to inventory
- [x] Priority: user-specified date > detected date > upload date

### UX Improvements (Added)
- [x] API Test Connection button in Settings with success/error feedback
- [x] Toast notifications for upload, parse, and save actions
- [x] Loading spinners during async operations
- [x] Error states with helpful messages
- [x] File size validation (5MB max)
- [x] Loading states with visual feedback on receipt detail page

---

## 2. UI Screens

### 2.1 Stock List Page (`/`)
- Header with navigation (Stock, Receipts, Settings)
- Stats bar (Total, In Stock, Expiring Soon, Expired counts)
- Filter bar (search, category dropdown, status dropdown, Add Item button)
- Stock table with columns: Product (icon + name + category), Quantity, Expiry, Status, Actions
- Row states: normal, expiring (amber highlight + pulse), expired (red), low stock
- Action buttons: Use (consume), Edit, Discard

### 2.2 Add/Edit Item Modal
- Product name input (with autocomplete from catalog)
- Quantity + Unit fields
- Category dropdown
- Purchase Date + Expiry Date pickers
- Save/Cancel buttons

### 2.3 Receipts Page (`/receipts`)
- Upload area (drag & drop, file picker)
- Toast notifications for upload success/failure
- File size validation with error message
- Recent receipts list with status badges (parsed, pending, parsing)
- Parse button with loading state
- Error feedback when parsing fails

### 2.4 Receipt Detail Page (`/receipts/[id]`)
- Receipt image preview
- Parsed items list with checkboxes
- Loading states with spinner
- Error state with retry option
- Toast notification on successful add to inventory

### 2.5 Settings Page (`/settings`)
- Vision API configuration (URL + API key inputs)
- Connection status indicator
- **Test Connection button** with live API test
- Success/error feedback messages

---

## 3. Component Architecture

```
app/
├── layout.tsx              # Root layout with header
├── page.tsx                # Stock list (home)
├── receipts/
│   └── page.tsx           # Receipt management
├── settings/
│   └── page.tsx           # API configuration
├── components/
│   ├── Header.tsx         # Navigation header
│   ├── StatsBar.tsx       # Dashboard stats
│   ├── FilterBar.tsx      # Search + filters
│   ├── StockTable.tsx      # Inventory table
│   ├── ItemModal.tsx       # Add/Edit item modal
│   ├── ReceiptUpload.tsx   # Upload component
│   ├── ReceiptList.tsx     # Recent receipts
│   ├── ParseResultModal.tsx # Parse results
│   └── ui/                # Shared UI primitives
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Select.tsx
│       ├── Modal.tsx
│       └── Badge.tsx
└── lib/
    ├── api.ts             # Already exists
    ├── db.ts              # Already exists
    └── hooks/
        ├── useInventory.ts
        ├── useProducts.ts
        ├── useCategories.ts
        └── useReceipts.ts
```

---

## 4. Implementation Order

### Step 1: Shared UI Components
- [x] Button, Input, Select, Badge primitives
- [x] Modal component
- [x] Header with navigation

### Step 2: Stock Page
- [x] Layout structure
- [x] StatsBar (fetch from API)
- [x] FilterBar
- [x] StockTable with real data
- [x] ItemModal for add/edit

### Step 3: Receipts Page
- [x] Upload component
- [x] Receipt list
- [x] Receipt detail page with parse results
- [x] Add to inventory flow

### Step 4: Settings Page
- [x] API config form

### Step 5: Polish
- [x] Loading states
- [x] Error handling
- [x] Empty states
- [ ] Responsive design (future)

### Feature: Receipt Timestamp Detection
When parsing a receipt, the vision API now extracts the purchase date from the receipt image. This date is used for calculating product expiry:

1. Vision API prompt extracts `purchaseDate` field (YYYY-MM-DD format)
2. Receipt model stores detected `purchaseDate`
3. When adding items to inventory, expiry = purchaseDate + estimatedShelfLifeDays
4. Priority: user-specified date > detected date > upload date

---

## 5. API Integration

### Endpoints to use:
- `GET /api/inventory` - List stock
- `POST /api/inventory` - Add item
- `PUT /api/inventory/[id]` - Update item
- `POST /api/inventory/[id]/consume` - Mark used
- `POST /api/inventory/[id]/expire` - Mark expired
- `POST /api/inventory/[id]/discard` - Discard
- `GET /api/categories` - List categories
- `GET /api/products` - List products (for autocomplete)
- `POST /api/receipts/upload` - Upload receipt
- `GET /api/receipts` - List receipts
- `POST /api/receipts/[id]/parse` - Parse receipt
- `POST /api/receipts/[id]/add-to-inventory` - Add items
- `GET/PUT /api/config` - Vision API config

---

## 6. File Structure

```
app/
├── layout.tsx
├── page.tsx
├── receipts/
│   └── page.tsx
├── settings/
│   └── page.tsx
├── components/
│   ├── Header.tsx
│   ├── StatsBar.tsx
│   ├── FilterBar.tsx
│   ├── StockTable.tsx
│   ├── ItemModal.tsx
│   ├── ReceiptUpload.tsx
│   ├── ReceiptList.tsx
│   ├── ParseResultModal.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Input.tsx
│       ├── Select.tsx
│       ├── Modal.tsx
│       └── Badge.tsx
└── lib/
    └── hooks/
        ├── useInventory.ts
        ├── useProducts.ts
        ├── useCategories.ts
        └── useReceipts.ts
```

---

## 7. Verification

```bash
npm run build    # Production build
npm run lint     # ESLint
npx tsc --noEmit # TypeScript
```

---

## 8. TODOs

- [x] Review mockups at `screenshots/stock-list.html` and `screenshots/receipt-upload.html`
- [x] Implement shared components first
- [x] Wire up API calls
- [x] Add receipt timestamp detection for expiry
- [ ] Test end-to-end flow
- [ ] Add Vision API credentials and test receipt parsing
