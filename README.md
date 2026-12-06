# StockTrack – Complete Demo

A browser-based inventory and supplier-order management demo for SWE307.

## Run
1. Extract the ZIP file.
2. Open `index.html` in Chrome, Edge, or Firefox.
3. No installation, server, or external dependency is required.

## Features
- Dashboard KPIs: product count, stock units, low-stock count, inventory value
- Product CRUD: add, edit, delete, unique SKU validation, stock-level filters and search
- Low-stock alerts
- Sales recording with insufficient-stock validation and persistent sales history
- Supplier directory CRUD
- Purchase orders linked to suppliers and products
- Receive pending orders to increase stock; cancel pending orders
- Sales history search and CSV export
- Browser localStorage persistence and resettable sample data
- Responsive layout for desktop and mobile

## Important implementation note
This version uses browser `localStorage`, not a server database. Data is local to the browser/device and is not shared between users. There is no authentication, cloud synchronization, or backend API. The report and presentation should describe these as limitations, not as implemented features.

## Demo scenarios
1. Add a product with a unique SKU, then edit it.
2. Record a sale with a quantity greater than stock (must be rejected).
3. Record a valid sale and inspect Sales History.
4. Add a supplier and create a purchase order.
5. Receive the order and verify stock increases.
6. Cancel another pending order and verify stock does not change.
7. Filter low-stock products and export sales CSV.
