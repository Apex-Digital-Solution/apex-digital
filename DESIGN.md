# APEX POS Admin Design System

Status: current implementation source of truth  
Last updated: 2026-11-16

This document describes the reusable visual rules used by the APEX POS admin
applications. When a screen and this document disagree, update the component
and this document together.

## Product direction

- Light-first admin UI with a compact, operational layout.
- APEX blue is the primary action color.
- Controls use clear 1px outlines and restrained shadows.
- Use rounded pills for text-entry fields and 10px corners for compact POS
  actions such as `New Order` and the sidebar search control.
- All spacing and control sizes should remain consistent across tenant admin,
  portal, and platform admin surfaces.

## Color tokens

The admin theme is light-first. Use semantic tokens instead of raw colors in
feature components. `on-*` tokens are foreground colors intended to contrast
with their matching background/container.

| Token                      | Value     | Use                                       |
| -------------------------- | --------- | ----------------------------------------- |
| `primary`                  | `#0066CC` | Primary actions, active navigation, focus |
| `primary-strong`           | `#0052A3` | Hover and pressed primary actions         |
| `primary-container`        | `#CCE0F5` | Selected control backgrounds              |
| `primary-container-strong` | `#99C2EB` | Strong selected/disabled accents          |
| `primary-container-pale`   | `#E5F2FF` | Focus rings and soft highlights           |
| `on-primary`               | `#FFFFFF` | Text/icons on primary blue                |
| `surface`                  | `#FFFFFF` | Cards, panels, fields                     |
| `surface-dim`              | `#F5F7FA` | Subtle control and page backgrounds       |
| `on-surface`               | `#0F172A` | Main text                                 |
| `on-surface-variant`       | `#475569` | Secondary text and icons                  |
| `on-surface-muted`         | `#94A3B8` | Placeholder and tertiary text             |
| `outline`                  | `#CBD5E1` | Default borders                           |
| `success`                  | `#16A34A` | Positive status text                      |
| `success-container`        | `#DCFCE7` | Positive status background                |
| `danger`                   | `#DC2626` | Errors and destructive actions            |
| `danger-container`         | `#FEE2E2` | Error background                          |

The CSS values live in
[`apps/web/shared/src/brand-tokens.css`](../../apps/web/shared/src/brand-tokens.css).
The TypeScript mirror lives in
[`apps/web/shared/src/lib/design-tokens.ts`](../../apps/web/shared/src/lib/design-tokens.ts).
Keep both files in lockstep.

The remaining theme colors are part of the same palette and should be used for
their semantic roles:

| Palette            | Tokens and values                                                                                          | Use                                     |
| ------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Primary on-color   | `on-primary-container #003D7A`                                                                             | Text/icons on primary containers        |
| POS reference      | `pos-primary #0066CC`, `pos-primary-strong #0052A3`, `pos-text #565656`, `pos-muted #999999`               | POS/login-specific surfaces             |
| POS surfaces       | `pos-outline #D9D9D9`, `pos-panel #E2E2E2`, `pos-frame #202020`                                            | POS/login outlines and panels           |
| Surface            | `surface-container #F1F5F9`, `outline-variant #94A3B8`                                                     | Low-emphasis fills and stronger borders |
| Info               | `info #0891B2`, `info-strong #0E7490`, `info-container #CFFAFE`, `info-container-pale #ECFEFF`             | Informational statuses                  |
| Caution            | `caution #F59E0B`, `caution-strong #B45309`, `caution-container #FEF3C7`, `caution-container-pale #FFFBEB` | Warnings and attention states           |
| Danger             | `danger-strong #991B1B`, `danger-container-pale #FEF2F2`                                                   | Destructive hover/error surfaces        |
| Success            | `on-success #FFFFFF`                                                                                       | Text/icons on success fills             |
| Info foreground    | `on-info #FFFFFF`                                                                                          | Text/icons on info fills                |
| Caution foreground | `on-caution #0F172A`                                                                                       | Legible text/icons on caution fills     |
| Danger foreground  | `on-danger #FFFFFF`                                                                                        | Text/icons on danger fills              |

Use white foregrounds on success, info, and danger fills; use `on-caution`
(`#0F172A`) on caution fills. Semantic colors are for statuses, validation,
and alerts—not alternate brand primaries.

## Geometry and spacing

| Element                   |        Height |          Radius | Border            |
| ------------------------- | ------------: | --------------: | ----------------- |
| Sidebar search, expanded  |        `40px` |          `10px` | `1px outline`     |
| Sidebar search, collapsed | `40px` square |          `10px` | none by default   |
| New Order button          |        `40px` |          `10px` | none              |
| Standard text input       |        `40px` | pill (`9999px`) | `1px outline`     |
| List search input         |        `38px` | pill (`9999px`) | `1px outline`     |
| Login input               |        `48px` |          `12px` | `1px POS outline` |

The expanded sidebar uses a 270px layout column. Its controls use 16px inline
padding, a 24px page gutter, and a 20px gap between the search control and the
primary `New Order` action.

## Table pagination footer

Every listing footer sits outside the table body with a 1px top outline and
uses the same compact POS treatment:

- Left copy: `Displaying X of Y records` in 11px muted text.
- Right controls: 32px square buttons with 8px radius and outline borders.
- Center indicator: `current page of total pages`.
- Previous/next controls remain visible and disabled at the boundaries.
- Page size defaults to 10 and is controlled by the listing's pagination
  state, not by a large footer selector.

## Typography

- English UI: Manrope.
- POS/login UI: Inter with Manrope fallback.
- Burmese display: Myanmar Tagu, with Padauk fallback.
- Burmese body: Myanmar Sangam MN, with Padauk fallback.
- Sidebar search placeholder: `13px`.
- Compact action label: `14px`.
- Keyboard hint: `10px`, semibold.

Use the typography tokens in `brand-tokens.css`; do not add one-off font
families or arbitrary display sizes to feature pages.

| Style       | Size / line height | Weight | Typical use                |
| ----------- | ------------------ | ------ | -------------------------- |
| Display     | `40px / 48px`      | `800`  | Rare top-level display     |
| Headline LG | `32px / 40px`      | `700`  | Major page heading         |
| Headline MD | `24px / 32px`      | `700`  | Section heading            |
| Title LG    | `20px / 28px`      | `600`  | Card/dialog title          |
| Title MD    | `18px / 26px`      | `600`  | Subsection title           |
| Body LG     | `16px / 24px`      | `400`  | Comfortable reading        |
| Body MD     | `14px / 20px`      | `400`  | Default interface text     |
| Body SM     | `12px / 16px`      | `400`  | Dense supporting text      |
| Label MD    | `14px / 20px`      | `600`  | Form/control labels        |
| Label SM    | `12px / 16px`      | `500`  | Compact labels             |
| Caption     | `11px / 14px`      | `500`  | Metadata and table footers |

## Radius and spacing tokens

| Radius token | Value    | Typical use                       |
| ------------ | -------- | --------------------------------- |
| `sm`         | `4px`    | Tight labels and compact elements |
| `md`         | `8px`    | Small controls and pagination     |
| `lg`         | `12px`   | Login inputs and dialogs          |
| `xl`         | `20px`   | Cards and large panels            |
| `pill`       | `9999px` | Inputs, chips, and pill buttons   |

Spacing follows an 8pt rhythm, with explicit small-size and layout-gutter
exceptions:

| Spacing token | Value  |
| ------------- | ------ |
| `xs`          | `4px`  |
| `sm`          | `8px`  |
| `md`          | `16px` |
| `lg`          | `24px` |
| `xl`          | `32px` |
| `2xl`         | `48px` |
| `gutter`      | `20px` |
| `page`        | `32px` |

## Reusable component rules

### Sidebar search

`SidebarSearch` is a button that opens the command palette. It is not a text
input. It must support mouse activation, the platform shortcut label, and a
collapsed icon-only state. Both states use the 40px/10px compact geometry.

### Search inputs

`SearchInput` is used for filtering records inside a page and supports leading
and trailing slots. It keeps the 38px pill geometry, shows a leading magnifier,
and can show the platform `⌘F`/`Ctrl+F` focus shortcut. Listing searches use
debounced server-side queries; `Input` is used for form fields and keeps the
40px pill geometry unless a named variant, such as login, defines a different
size.

### Primary actions

Use the filled POS action style for high-frequency actions such as `New Order`:
APEX blue background, white label/icon, 40px height, 10px radius, and a subtle
blue shadow where the action is prominent. Standard primary CTAs such as `Add
Payment Method` use the shared pill button variant.

## Interaction and accessibility

- Show a visible primary-colored focus ring for keyboard focus.
- Preserve `⌘K` on macOS and `Ctrl+K` on Windows/Linux in the sidebar search.
- Preserve `⌘F` on macOS and `Ctrl+F` on Windows/Linux for listing search
  inputs, focusing and selecting the current query.
- Keep icon-only controls labelled with `aria-label`.
- Respect reduced-motion preferences for dialogs, popups, and command palette
  transitions.

## Product catalog and inventory design

Status: database schema and migration are implemented; product API and admin
screens are not yet implemented. The Figma Product frame could not be read by
the design connector when this section was prepared, so the visual details below
are implementation guidance based on the existing shared UI system, not a
pixel-level Figma specification. Reconcile the page-level details with Figma
before implementing the screens.

### Domain shape

Product identity and descriptive catalog data belong to the tenant. Branch
availability, branch-specific selling-price overrides, and on-hand inventory
belong to a branch. Stock history is an append-only ledger.

```mermaid
erDiagram
  TENANT ||--o{ ITEM_CATEGORY : owns
  TENANT ||--o{ PRODUCT : owns
  ITEM_CATEGORY o|--o{ PRODUCT : classifies
  PRODUCT ||--o{ PRODUCT_VARIANT : has
  PRODUCT ||--o{ BRANCH_PRODUCT : listed_at
  BRANCH_PRODUCT ||--o{ BRANCH_PRODUCT_VARIANT : offers
  PRODUCT_VARIANT ||--o{ BRANCH_PRODUCT_VARIANT : offered_as
  BRANCH_PRODUCT_VARIANT ||--o| INVENTORY_BALANCE : current_balance
  BRANCH_PRODUCT_VARIANT ||--o{ STOCK_MOVEMENT : history
  BRANCH ||--o{ BRANCH_PRODUCT : makes_available
```

| Entity                 | Responsibility and scope                                                                                   |
| ---------------------- | ---------------------------------------------------------------------------------------------------------- |
| `ItemCategory`         | Tenant-owned category, tagged with `DIGITAL`, `PHYSICAL`, or `SERVICE`.                                    |
| `Product`              | Tenant-wide product identity (`code`, `name`, type, optional category, description, active/deleted state). |
| `ProductVariant`       | A sellable variant/SKU/barcode with unit, cost/selling price, and inventory-tracking setting.              |
| `BranchProduct`        | Whether a tenant product is listed and active at a branch.                                                 |
| `BranchProductVariant` | A variant's branch offer, including optional branch selling-price override.                                |
| `InventoryBalance`     | Materialized current quantity and reorder level for one branch offer.                                      |
| `StockMovement`        | Immutable, signed quantity change with movement type, optional cost/reference/note, and timestamp.         |

### Data integrity and lifecycle

- Every catalog and inventory relationship is tenant-scoped. Composite foreign
  keys must prevent a category, product, branch, variant, offer, balance, or
  movement from crossing tenant boundaries.
- A product's category must belong to the same tenant and have the same item
  type. A product can have no category; if set, the category/type match is a
  database-enforced invariant.
- Product codes are unique within a tenant. Variant SKUs and barcodes are
  tenant-unique when supplied. A branch can have at most one listing per
  product and at most one offer per variant.
- A variant belongs to exactly one product. A branch offer must point to the
  same product through both its branch listing and its variant; composite keys
  enforce that consistency.
- Prices use `DECIMAL(12,2)`. Quantities and reorder levels use
  `DECIMAL(14,3)` to support fractional units. Monetary and quantity values
  must not be represented as floating-point numbers in application logic.
- Product, variant, and branch-listing removal is a soft delete using
  `isDeleted` and `deletedAt` together. They must be set or cleared together.
  Categories currently use `isActive`; do not assume they have a soft-delete
  field. Posted stock movements are never edited or deleted; corrections use
  compensating movements.
- Each stock movement has a non-zero signed quantity. Opening, purchase,
  customer-return, and transfer-in movements are positive; sale, supplier-return,
  and transfer-out movements are negative. Adjustment may be either sign.
- Creating a stock movement and updating its materialized balance must happen
  atomically in one database transaction. The database schema does not by
  itself define whether negative on-hand stock is allowed; enforce that policy
  in the inventory use case once the business rule is agreed.
- Creation flow: create tenant product and variant, list them at the selected
  branch, then record opening stock if inventory tracking is enabled. Branch
  price overrides and balances are not copied into the tenant-wide product.

### Admin experience contract

- Reuse the existing admin shell and shared components: `AdminListPage`,
  `DataTable`, `SearchInput`, `Pagination`, shared form fields, dialogs, and
  toast alerts. Do not create a product-only table or form style.
- Keep catalog editing tenant-scoped and make branch context explicit for
  availability, branch price, and stock actions. A branch selector must never
  silently imply that the tenant-wide product itself belongs to only that
  branch.
- Use server-side search and filters, a 1-based page index, page size 10, and
  the shared pagination footer. Default ordering is newest first with a stable
  descending tie-breaker (`createdAt desc`, then `id desc`). Follow `rules.md`
  for the API response shape and search behavior.
- Forms should separate product identity/category/type from variant pricing and
  identifiers, then present branch availability and inventory as branch-scoped
  settings. Validate category type against product type and prevent selecting
  deleted records.
- Show loading, empty, validation, and API-error states. Confirm destructive
  soft deletes and display a shared success/error toast after every mutation.
- The precise list columns, product-detail layout, and variant editor layout
  remain open until the Product frame is accessible in Figma; use the database
  responsibilities above to keep tenant and branch data clearly distinguished.
