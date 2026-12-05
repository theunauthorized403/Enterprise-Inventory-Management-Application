import express, { Request, Response } from "express";
import helmet from "helmet";

interface InventoryItem {
  id: number;
  sku: string;
  name: string;
  location: string;
  quantity: number;
  reorderLevel: number;
}

const app = express();
const port = Number(process.env.PORT ?? 3000);
const envName = process.env.APP_ENV ?? "production";

app.use(helmet());
app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: false, limit: "50kb" }));

let nextId = 5;
const inventory: InventoryItem[] = [
  { id: 1, sku: "HW-1042", name: "24-Port Gigabit Switch", location: "Rack A-02", quantity: 14, reorderLevel: 5 },
  { id: 2, sku: "CB-2088", name: "Cat6 Patch Cable (2m)", location: "Bin B-11", quantity: 4, reorderLevel: 15 },
  { id: 3, sku: "ST-3015", name: "1TB NVMe Enterprise SSD", location: "Vault C-01", quantity: 22, reorderLevel: 8 },
  { id: 4, sku: "PW-4009", name: "Redundant 750W PSU", location: "Shelf A-04", quantity: 3, reorderLevel: 4 }
];

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function renderHomePage(items: InventoryItem[], query: string): string {
  const totalUnits = items.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockCount = items.filter((item) => item.quantity <= item.reorderLevel).length;

  const rows = items
    .map((item) => {
      const isLow = item.quantity <= item.reorderLevel;
      return `
        <tr>
          <td class="mono">${escapeHtml(item.sku)}</td>
          <td>${escapeHtml(item.name)}</td>
          <td>${escapeHtml(item.location)}</td>
          <td class="num">${item.quantity}</td>
          <td>${isLow ? '<span class="tag tag-low">Low stock</span>' : '<span class="tag tag-ok">In stock</span>'}</td>
          <td class="actions">
            <form method="post" action="/items/${item.id}/adjust" class="inline-form">
              <input type="hidden" name="delta" value="-1" />
              <button type="submit" aria-label="Decrease quantity">-1</button>
            </form>
            <form method="post" action="/items/${item.id}/adjust" class="inline-form">
              <input type="hidden" name="delta" value="1" />
              <button type="submit" aria-label="Increase quantity">+1</button>
            </form>
          </td>
        </tr>`;
    })
    .join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Stock Ledger — Inventory Management</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #f5f6f8;
      color: #1f2328;
      font-size: 14px;
      line-height: 1.45;
    }
    header {
      background: #ffffff;
      border-bottom: 1px solid #d0d7de;
      padding: 14px 24px;
    }
    .header-inner, main {
      max-width: 960px;
      margin: 0 auto;
    }
    .header-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand {
      font-weight: 600;
      font-size: 16px;
      color: #1f2328;
    }
    .env-label {
      font-size: 12px;
      color: #57606a;
      background: #f6f8fa;
      border: 1px solid #d0d7de;
      padding: 2px 8px;
      border-radius: 4px;
    }
    main {
      padding: 24px;
    }
    .summary {
      display: flex;
      gap: 16px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .stat {
      background: #ffffff;
      border: 1px solid #d0d7de;
      border-radius: 6px;
      padding: 12px 16px;
      min-width: 160px;
    }
    .stat-label {
      font-size: 12px;
      color: #57606a;
    }
    .stat-value {
      font-size: 20px;
      font-weight: 600;
      margin-top: 2px;
    }
    .panel {
      background: #ffffff;
      border: 1px solid #d0d7de;
      border-radius: 6px;
      margin-bottom: 20px;
      overflow: hidden;
    }
    .panel-bar {
      padding: 12px 16px;
      border-bottom: 1px solid #d0d7de;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    .panel-title {
      font-weight: 600;
      margin: 0;
      font-size: 14px;
    }
    input[type="text"], input[type="number"] {
      border: 1px solid #d0d7de;
      border-radius: 4px;
      padding: 6px 10px;
      font-size: 13px;
      background: #ffffff;
      color: #1f2328;
    }
    button {
      border: 1px solid #d0d7de;
      background: #f6f8fa;
      color: #1f2328;
      border-radius: 4px;
      padding: 5px 10px;
      font-size: 13px;
      cursor: pointer;
    }
    button:hover {
      background: #eef1f4;
    }
    button.primary {
      background: #24292f;
      color: #ffffff;
      border-color: #24292f;
    }
    button.primary:hover {
      background: #32383f;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    th, td {
      text-align: left;
      padding: 10px 16px;
      border-bottom: 1px solid #eaeef2;
    }
    th {
      background: #f6f8fa;
      font-weight: 600;
      font-size: 12px;
      color: #57606a;
    }
    tr:last-child td {
      border-bottom: none;
    }
    .mono {
      font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
      font-size: 13px;
    }
    .num {
      font-variant-numeric: tabular-nums;
      font-weight: 600;
    }
    .tag {
      display: inline-block;
      font-size: 12px;
      padding: 1px 7px;
      border-radius: 4px;
      border: 1px solid;
    }
    .tag-ok {
      color: #1a7f37;
      background: #dafbe1;
      border-color: #aceebb;
    }
    .tag-low {
      color: #9a6700;
      background: #fff8c5;
      border-color: #eac54f;
    }
    .inline-form {
      display: inline;
    }
    .add-form {
      padding: 14px 16px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
      align-items: center;
    }
    .empty {
      padding: 20px 16px;
      color: #57606a;
    }
  </style>
</head>
<body>
  <header>
    <div class="header-inner">
      <div class="brand">Warehouse Stock Ledger</div>
      <div class="env-label">env: ${escapeHtml(envName)}</div>
    </div>
  </header>

  <main>
    <div class="summary">
      <div class="stat">
        <div class="stat-label">Tracked SKUs</div>
        <div class="stat-value">${items.length}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Total Units</div>
        <div class="stat-value">${totalUnits}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Low Stock</div>
        <div class="stat-value">${lowStockCount}</div>
      </div>
    </div>

    <section class="panel">
      <div class="panel-bar">
        <h2 class="panel-title">Add Stock Item</h2>
      </div>
      <form class="add-form" method="post" action="/items">
        <input type="text" name="sku" placeholder="SKU (e.g. HW-1050)" required maxlength="32" />
        <input type="text" name="name" placeholder="Item name" required maxlength="80" />
        <input type="text" name="location" placeholder="Bin / Rack" required maxlength="40" />
        <input type="number" name="quantity" placeholder="Qty" min="0" max="100000" required style="width: 85px;" />
        <input type="number" name="reorderLevel" placeholder="Reorder at" min="0" max="100000" value="5" required style="width: 105px;" />
        <button type="submit" class="primary">Add Item</button>
      </form>
    </section>

    <section class="panel">
      <div class="panel-bar">
        <h2 class="panel-title">Current Inventory</h2>
        <form method="get" action="/">
          <input type="text" name="q" value="${escapeHtml(query)}" placeholder="Filter by SKU, name, bin..." />
          <button type="submit">Filter</button>
        </form>
      </div>
      ${
        items.length === 0
          ? '<div class="empty">No matching inventory items found.</div>'
          : `<table>
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Item</th>
                  <th>Location</th>
                  <th>Qty</th>
                  <th>Status</th>
                  <th>Adjust</th>
                </tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>`
      }
    </section>
  </main>
</body>
</html>`;
}

app.get("/", (req: Request, res: Response) => {
  const query = typeof req.query.q === "string" ? req.query.q.trim() : "";
  const filtered = query
    ? inventory.filter((item) =>
        [item.sku, item.name, item.location].some((field) =>
          field.toLowerCase().includes(query.toLowerCase())
        )
      )
    : inventory;

  res.status(200).type("html").send(renderHomePage(filtered, query));
});

app.post("/items", (req: Request, res: Response) => {
  const sku = String(req.body.sku ?? "").trim().slice(0, 32);
  const name = String(req.body.name ?? "").trim().slice(0, 80);
  const location = String(req.body.location ?? "").trim().slice(0, 40);
  const quantity = Math.max(0, Number.parseInt(String(req.body.quantity ?? "0"), 10) || 0);
  const reorderLevel = Math.max(0, Number.parseInt(String(req.body.reorderLevel ?? "5"), 10) || 0);

  if (sku && name && location) {
    inventory.push({
      id: nextId++,
      sku,
      name,
      location,
      quantity,
      reorderLevel
    });
  }

  res.redirect("/");
});

app.post("/items/:id/adjust", (req: Request, res: Response) => {
  const id = Number.parseInt(req.params.id[0], 10);
  const delta = Number.parseInt(String(req.body.delta ?? "0"), 10);
  const item = inventory.find((entry) => entry.id === id);

  if (item && Number.isFinite(delta)) {
    item.quantity = Math.max(0, item.quantity + delta);
  }

  res.redirect("/");
});

app.get("/health", (_req: Request, res: Response) => {
  res.status(200).json({
    status: "ok",
    environment: envName,
    timestamp: new Date().toISOString()
  });
});

app.get("/api/v1/items", (_req: Request, res: Response) => {
  res.status(200).json({
    items: inventory,
    environment: envName
  });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`Inventory service listening on 127.0.0.1:${port} (${envName})`);
});
