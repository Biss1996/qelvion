// Seed data for Qelvion Business Suite — a fictional hardware & building-supplies distributor "Mwangaza Supplies".
let s = 23;
const rnd = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
const pick = (a) => a[Math.floor(rnd() * a.length)];
const day = 864e5;

export const ROLES = {
  Owner: { label: 'Owner', can: ['dashboard', 'sales', 'customers', 'inventory', 'invoices', 'expenses', 'reports', 'users', 'edit_inventory', 'record_payment'] },
  Manager: { label: 'Manager', can: ['dashboard', 'sales', 'customers', 'inventory', 'invoices', 'expenses', 'reports', 'edit_inventory', 'record_payment'] },
  Cashier: { label: 'Cashier', can: ['sales', 'customers', 'inventory', 'invoices', 'record_payment'] },
  Accountant: { label: 'Accountant', can: ['dashboard', 'customers', 'invoices', 'expenses', 'reports', 'record_payment'] },
};

export const EXPENSE_CATEGORIES = ['Rent', 'Salaries', 'Transport', 'Utilities', 'Marketing', 'Supplies', 'Other'];

export function seed() {
  s = 23;
  const products = [
    ['Cement 50kg (Bamburi)', 'CEM-50', 'Building', 820, 690, 340, 80],
    ['Steel bar Y12 (12m)', 'STL-Y12', 'Steel', 1450, 1210, 210, 60],
    ['Iron sheet Gauge 30 (3m)', 'IRN-G30', 'Roofing', 980, 800, 95, 100],
    ['PVC pipe 4" (6m)', 'PVC-4', 'Plumbing', 1250, 980, 64, 40],
    ['Emulsion paint 20L (White)', 'PNT-20W', 'Paint', 6800, 5400, 38, 15],
    ['Ceramic floor tile 60x60 (box)', 'TIL-60', 'Finishing', 2100, 1650, 22, 30],
    ['Water tank 5,000L', 'TNK-5K', 'Plumbing', 48500, 41000, 7, 4],
    ['Wheelbarrow heavy duty', 'WHB-HD', 'Tools', 5600, 4300, 18, 8],
    ['Ballast (tonne)', 'BAL-T', 'Building', 2400, 1900, 120, 40],
    ['Electrical cable 2.5mm (100m)', 'CBL-25', 'Electrical', 7900, 6500, 3, 10],
  ].map(([name, sku, category, price, cost, stock, reorder], i) => ({ id: `pr${i + 1}`, name, sku, category, price, cost, stock, reorder }));

  const customers = [
    ['Baraka Builders Ltd', 'Wholesale', '0722 410 220'], ['Jane Wairimu', 'Retail', '0711 552 019'], ['Tumaini Contractors', 'Wholesale', '0733 908 114'],
    ['Otieno Hardware (Kisumu)', 'Wholesale', '0720 118 763'], ['Grace Akinyi', 'Retail', '0798 220 431'], ['Summit Homes', 'Wholesale', '0701 664 902'],
    ['Peter Kamau', 'Retail', '0712 330 875'], ['Mjengo Masters', 'Wholesale', '0745 210 556'],
  ].map(([name, type, phone], i) => ({ id: `c${i + 1}`, name, type, phone, email: `${name.split(' ')[0].toLowerCase()}@example.com`, since: new Date(Date.now() - (400 - i * 30) * day).toISOString() }));

  const invoices = [];
  for (let i = 0; i < 120; i++) {
    // skew towards recent dates so the business shows healthy growth
    const age = Math.floor(Math.pow(rnd(), 1.35) * 172) + 1;
    const date = new Date(Date.now() - age * day);
    const c = pick(customers);
    const items = Array.from({ length: 1 + Math.floor(rnd() * 3) }, () => { const p = pick(products); return { productId: p.id, name: p.name, qty: p.price > 10000 ? 1 + Math.floor(rnd() * 2) : 1 + Math.floor(rnd() * (c.type === 'Wholesale' ? 40 : 6)), price: p.price, cost: p.cost }; });
    const paid = age > 30 ? rnd() > 0.08 : rnd() > 0.45;
    invoices.push({
      id: `INV-${2400 + i}`, customerId: c.id, date: date.toISOString(), due: new Date(date.getTime() + 14 * day).toISOString(), items,
      paid, paidAt: paid ? new Date(date.getTime() + Math.floor(rnd() * 10) * day).toISOString() : null, method: paid ? pick(['M-Pesa', 'M-Pesa', 'Bank', 'Cash']) : null,
    });
  }
  invoices.sort((a, b) => b.date.localeCompare(a.date));

  const expenses = [];
  for (let m = 0; m < 6; m++) {
    const base = Date.now() - m * 30 * day;
    expenses.push({ id: `e${m}a`, date: new Date(base - 2 * day).toISOString(), category: 'Rent', amount: 65000, note: 'Warehouse rent' });
    expenses.push({ id: `e${m}b`, date: new Date(base - 1 * day).toISOString(), category: 'Salaries', amount: 150000, note: 'Monthly payroll' });
    expenses.push({ id: `e${m}c`, date: new Date(base - 9 * day).toISOString(), category: 'Transport', amount: 20000 + Math.round(rnd() * 30000), note: 'Deliveries fuel' });
    expenses.push({ id: `e${m}d`, date: new Date(base - 12 * day).toISOString(), category: 'Utilities', amount: 9000 + Math.round(rnd() * 6000), note: 'Power & water' });
    if (rnd() > 0.4) expenses.push({ id: `e${m}e`, date: new Date(base - 15 * day).toISOString(), category: 'Marketing', amount: 15000 + Math.round(rnd() * 20000), note: 'Social media ads' });
  }
  return { products, customers, invoices, expenses };
}

export const invTotal = (inv) => inv.items.reduce((a, it) => a + it.qty * it.price, 0);
export const invCost = (inv) => inv.items.reduce((a, it) => a + it.qty * (it.cost || 0), 0);
export const invStatus = (inv) => (inv.paid ? 'Paid' : new Date(inv.due) < new Date() ? 'Overdue' : 'Unpaid');
