'use strict';
/**
 * UPS Smart Billing – Billing Service Demo Seed
 *
 * Strategy:
 *   1. Preserve the existing ADMIN user in full.
 *   2. Delete ALL customer-owned records (InvoiceItems → Invoices → Customers → Customer Users).
 *   3. Create 25 fictional demo customers.
 *   4. Create 70 invoices distributed realistically across those customers.
 *   5. Create 1–5 InvoiceItems per invoice with mathematically correct totals.
 *   6. Return the list of {invoiceId, customerId, totalAmount, currency, status}
 *      for the payment-service seed to consume.
 *
 * Run:
 *   node prisma/seed.js
 *
 * The payment-service seed (payment-service/prisma/seed.js) must be run AFTER this.
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const bcrypt = require('bcrypt');
const path = require('path');
const fs = require('fs');

// ─── Prisma Client ────────────────────────────────────────────────────────────
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─── Decimal helpers (avoid JS float issues) ─────────────────────────────────
/** Multiply two numbers using BigInt-safe integer math.
 *  Both inputs are treated as amounts with up to 2 decimal places.
 */
function mul(a, b) {
  // Work in integer cents (×100) then divide back
  const ai = Math.round(Number(a) * 100);
  const bi = Math.round(Number(b) * 100);
  return (ai * bi) / 10000;
}

function add(...nums) {
  return nums.reduce((acc, n) => Math.round((acc + Number(n)) * 100) / 100, 0);
}

function toDecimalStr(n) {
  return Number(n).toFixed(2);
}

// ─── Date helpers ─────────────────────────────────────────────────────────────
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function daysFromNow(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d;
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// ─── Demo customer data ───────────────────────────────────────────────────────
const DEMO_PASSWORD = 'Demo@2024';

const DEMO_CUSTOMERS = [
  // Featured fictional heroes / recognisable for demo
  { name: 'Clark Kent',       email: 'clark.kent@demo.local',       company: 'Daily Planet Publishing',        phone: '+1-212-555-0101', address: '1 Shuster Plaza, Metropolis, NY 10001' },
  { name: 'Tony Stark',       email: 'tony.stark@demo.local',       company: 'Stark Industries',               phone: '+1-310-555-0102', address: '10880 Malibu Point, Malibu, CA 90265' },
  { name: 'Bruce Wayne',      email: 'bruce.wayne@demo.local',      company: 'Wayne Enterprises',             phone: '+1-212-555-0103', address: '1007 Mountain Drive, Gotham City, NJ 07001' },
  { name: 'Peter Parker',     email: 'peter.parker@demo.local',     company: 'Parker Industries',             phone: '+1-212-555-0104', address: '20 Ingram Street, Forest Hills, NY 11375' },
  { name: 'Diana Prince',     email: 'diana.prince@demo.local',     company: 'Themyscira Logistics',          phone: '+1-202-555-0105', address: '3 Embassy Row, Washington DC 20008' },
  // Additional fictional businesses
  { name: 'James Rhodes',     email: 'james.rhodes@demo.local',     company: 'Rhodey Freight Solutions',      phone: '+1-703-555-0106', address: '400 Army Pentagon, Arlington, VA 22202' },
  { name: 'Natasha Romanoff', email: 'natasha.romanoff@demo.local', company: 'Red Ledger Consulting',         phone: '+1-617-555-0107', address: '17 Exeter St, Boston, MA 02116' },
  { name: 'Steve Rogers',     email: 'steve.rogers@demo.local',     company: 'Shield Star Exports',           phone: '+1-718-555-0108', address: '569 Leaman Place, Brooklyn, NY 11201' },
  { name: 'Wanda Maximoff',   email: 'wanda.maximoff@demo.local',   company: 'Maximoff Cargo Co.',            phone: '+1-203-555-0109', address: '2800 Hex Blvd, Westview, CT 06880' },
  { name: 'Sam Wilson',       email: 'sam.wilson@demo.local',       company: 'Falcon Airfreight',             phone: '+1-404-555-0110', address: '291 Marcy Ave, Harlem, NY 10030' },
  { name: 'Scott Lang',       email: 'scott.lang@demo.local',       company: 'Ant-Man Micro Shipping',        phone: '+1-415-555-0111', address: '318 Miller Ave, San Francisco, CA 94131' },
  { name: 'T\'Challa Okafor', email: 'tchalla.okafor@demo.local',   company: 'Wakanda Export Authority',      phone: '+254-20-555-0112', address: '1 Vibranium Ave, Birnin Zana, WK 00001' },
  { name: 'Carol Danvers',    email: 'carol.danvers@demo.local',    company: 'Binary Star Logistics',         phone: '+1-619-555-0113', address: '45 Kree Way, Los Angeles, CA 90001' },
  { name: 'Clint Barton',     email: 'clint.barton@demo.local',     company: 'Hawkeye Distribution',          phone: '+1-308-555-0114', address: '7 Countryside Rd, Waverly, IA 50677' },
  { name: 'Thor Odinson',     email: 'thor.odinson@demo.local',     company: 'Asgardian Freight Co.',         phone: '+1-212-555-0115', address: '1001 Rainbow Bridge, New York, NY 10036' },
  { name: 'Bruce Banner',     email: 'bruce.banner@demo.local',     company: 'Banner Research Supplies',      phone: '+1-505-555-0116', address: '300 Desert Lab Rd, Culver, NM 87001' },
  { name: 'Hope Van Dyne',    email: 'hope.vandyne@demo.local',     company: 'Pym Technologies',              phone: '+1-650-555-0117', address: '500 Pym Ave, San Francisco, CA 94102' },
  { name: 'Pepper Potts',     email: 'pepper.potts@demo.local',     company: 'Stark Relief Foundation',       phone: '+1-424-555-0118', address: '200 Corporate Park, New York, NY 10007' },
  { name: 'Nick Fury',        email: 'nick.fury@demo.local',        company: 'S.H.I.E.L.D. Global Ops',      phone: '+1-571-555-0119', address: '903 S.H.I.E.L.D. Drive, Langley, VA 22201' },
  { name: 'Maria Hill',       email: 'maria.hill@demo.local',       company: 'Hill Tactical Supply',          phone: '+1-312-555-0120', address: '150 Tactical Blvd, Chicago, IL 60601' },
  { name: 'Stephen Strange',  email: 'stephen.strange@demo.local',  company: 'Sanctum Supply Chain',          phone: '+1-212-555-0121', address: '177A Bleecker St, New York, NY 10012' },
  { name: 'Wong Shijian',     email: 'wong.shijian@demo.local',     company: 'Kamar-Taj Import & Export',     phone: '+977-1-555-0122', address: '1 Ancient One Way, Kathmandu, NP 44600' },
  { name: 'Shuri Okafor',     email: 'shuri.okafor@demo.local',     company: 'Wakanda Tech Exports',          phone: '+254-20-555-0123', address: '5 Panther Heights, Birnin Zana, WK 00002' },
  { name: 'Rhodey Morales',   email: 'rhodey.morales@demo.local',   company: 'Iron Patriot Freight',          phone: '+1-312-555-0124', address: '2150 Pentagon Blvd, Crystal City, VA 22202' },
  { name: 'Loki Laufeyson',   email: 'loki.laufeyson@demo.local',   company: 'Frost Giant Trading Co.',       phone: '+1-212-555-0125', address: '9 Realm St, New York, NY 10001' },
];

// ─── Invoice line-item templates ──────────────────────────────────────────────
const LINE_ITEM_POOL = [
  { desc: 'Domestic Ground Shipping',       unitMin: 850,    unitMax: 4200   },
  { desc: 'International Air Freight',      unitMin: 8500,   unitMax: 65000  },
  { desc: 'Express Next-Day Delivery',      unitMin: 1200,   unitMax: 9800   },
  { desc: 'Warehouse Storage (per pallet)', unitMin: 1500,   unitMax: 6000   },
  { desc: 'Packaging & Crating Services',   unitMin: 450,    unitMax: 2800   },
  { desc: 'Customs Clearance & Brokerage',  unitMin: 2200,   unitMax: 18000  },
  { desc: 'Last-Mile Delivery',             unitMin: 600,    unitMax: 3500   },
  { desc: 'Freight Insurance Premium',      unitMin: 900,    unitMax: 7500   },
  { desc: 'Logistics Management Fee',       unitMin: 3000,   unitMax: 22000  },
  { desc: 'Priority Hazmat Handling',       unitMin: 4500,   unitMax: 35000  },
  { desc: 'Cold-Chain Refrigerated Transport', unitMin: 6000, unitMax: 48000 },
  { desc: 'Return Logistics Processing',    unitMin: 700,    unitMax: 4000   },
  { desc: 'Port Handling & Demurrage',      unitMin: 1800,   unitMax: 12000  },
  { desc: 'Cross-Border E-Commerce Fulfillment', unitMin: 950, unitMax: 7200 },
];

// Service types mapped per customer (for variety in the invoice description)
const SERVICE_TYPES = [
  'UPS Next Day Air®', 'UPS Worldwide Express®', 'UPS Ground',
  'UPS Express Saver®', 'UPS 2nd Day Air®', 'UPS Worldwide Expedited®'
];

// ─── Invoice distribution plan ────────────────────────────────────────────────
// We assign invoice counts per customer to get ~70 total, realistic variation.
const INVOICE_COUNTS = [
  7, 6, 6, 5, 5,   // top 5 customers – power users
  4, 4, 3, 3, 3,   // mid-range
  2, 2, 2, 2, 2,   // light users
  1, 1, 1, 1, 1,   // occasional
  2, 3, 1, 2, 1,   // mixed tail
]; // total = 70

// Status distribution targets: PAID 45%, PENDING 30%, OVERDUE 25%
// Pre-built sequence (repeating pattern) so distribution is realistic per customer
function pickStatus(invoiceIndex, totalForCustomer) {
  // Use a pseudo-random but deterministic assignment based on index
  const r = (invoiceIndex * 7 + totalForCustomer * 3) % 20;
  if (r < 9)  return 'PAID';     // 45%
  if (r < 15) return 'PENDING';  // 30%
  return 'OVERDUE';              // 25%
}

// ─── Unique invoice number generator ──────────────────────────────────────────
let invoiceSeq = 1;
function nextInvoiceNumber() {
  return `UPS-INV-2025-${String(invoiceSeq++).padStart(5, '0')}`;
}

// ─── Generate realistic dates for an invoice ──────────────────────────────────
function generateDates(status, invoiceIndex) {
  // Spread invoices across last 12 months; newer ones closer to today
  const spreadDaysAgo = randomBetween(10, 365);
  const issueDate = daysAgo(spreadDaysAgo);

  let dueDate;
  let createdAt = new Date(issueDate);

  if (status === 'PAID') {
    // Due date in the past, already settled
    dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + randomBetween(14, 45));
  } else if (status === 'OVERDUE') {
    // Due date definitely in the past
    dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + randomBetween(7, 30));
    // Make sure it's before today
    if (dueDate >= new Date()) {
      dueDate = daysAgo(randomBetween(5, 30));
    }
  } else {
    // PENDING – due in the future
    dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + randomBetween(7, 60));
  }

  return { issueDate, dueDate, createdAt };
}

// ─── Generate realistic line items ────────────────────────────────────────────
const TAX_RATE = '0.18'; // 18% GST

function generateLineItems(invoiceId_placeholder) {
  const count = randomBetween(1, 5);
  const items = [];
  // Pick `count` unique templates
  const pool = [...LINE_ITEM_POOL].sort(() => Math.random() - 0.5).slice(0, count);

  for (const tmpl of pool) {
    const qty = randomBetween(1, 4);
    // Round unit price to nearest 50 for realism
    const rawUnit = randomBetween(tmpl.unitMin, tmpl.unitMax);
    const unitPrice = Math.round(rawUnit / 50) * 50;
    items.push({
      description: tmpl.desc,
      quantity: qty,
      unitPrice: toDecimalStr(unitPrice),
      taxRate: TAX_RATE,
    });
  }
  return items;
}

/** Compute subtotal, taxAmount, totalAmount from line items */
function computeTotals(items) {
  let subtotal = 0;
  for (const item of items) {
    subtotal = add(subtotal, mul(Number(item.unitPrice), item.quantity));
  }
  const taxAmount = Math.round(mul(subtotal, Number(TAX_RATE)) * 100) / 100;
  const totalAmount = add(subtotal, taxAmount);
  return {
    subtotal:    toDecimalStr(subtotal),
    taxAmount:   toDecimalStr(taxAmount),
    totalAmount: toDecimalStr(totalAmount),
  };
}

// ─── Main seed ────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║        UPS Smart Billing – Demo Seed Script          ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  // ── Step 0: Locate and verify ADMIN ─────────────────────────────────────────
  const adminUser = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
  if (!adminUser) {
    throw new Error('CRITICAL: No ADMIN user found in the database. Aborting seed.');
  }
  console.log(`✅ ADMIN found → ID: ${adminUser.id}  Email: ${adminUser.email}`);
  console.log('   Admin will NOT be touched.\n');

  // ── Step 1: Clean up existing CUSTOMER data ──────────────────────────────────
  console.log('🗑️  Cleaning up existing CUSTOMER records (not admin)...');

  // Find all customer-role users (excluding admin)
  const customerUsers = await prisma.user.findMany({
    where: { role: 'CUSTOMER' },
    include: { customer: { include: { invoices: { include: { items: true } } } } },
  });

  const customerIds    = customerUsers.map(u => u.customer?.id).filter(Boolean);
  const customerUserIds = customerUsers.map(u => u.id);

  // Collect all invoice IDs for payment-service cleanup output
  const oldInvoiceIds = [];
  for (const cu of customerUsers) {
    if (cu.customer) {
      for (const inv of cu.customer.invoices) oldInvoiceIds.push(inv.id);
    }
  }

  console.log(`   Found ${customerUsers.length} customer users`);
  console.log(`   Found ${customerIds.length} customer records`);
  console.log(`   Found ${oldInvoiceIds.length} invoices to remove`);

  // Delete in dependency order
  if (oldInvoiceIds.length > 0) {
    const deletedItems = await prisma.invoiceItem.deleteMany({
      where: { invoiceId: { in: oldInvoiceIds } },
    });
    console.log(`   Deleted ${deletedItems.count} invoice items`);

    const deletedInvoices = await prisma.invoice.deleteMany({
      where: { id: { in: oldInvoiceIds } },
    });
    console.log(`   Deleted ${deletedInvoices.count} invoices`);
  }

  if (customerIds.length > 0) {
    const deletedCustomers = await prisma.customer.deleteMany({
      where: { id: { in: customerIds } },
    });
    console.log(`   Deleted ${deletedCustomers.count} customers`);
  }

  if (customerUserIds.length > 0) {
    const deletedUsers = await prisma.user.deleteMany({
      where: { id: { in: customerUserIds } },
    });
    console.log(`   Deleted ${deletedUsers.count} customer users`);
  }

  // ── Admin safety check post-cleanup ─────────────────────────────────────────
  const adminCheck = await prisma.user.findUnique({ where: { id: adminUser.id } });
  if (!adminCheck || adminCheck.role !== 'ADMIN') {
    throw new Error('CRITICAL: Admin user was affected by cleanup! Aborting.');
  }
  console.log(`\n✅ Admin safety check passed → ID: ${adminCheck.id} untouched.\n`);

  // ── Step 2: Create demo customers ────────────────────────────────────────────
  console.log('👥 Creating demo customers...');
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const createdCustomers = [];
  for (const cust of DEMO_CUSTOMERS) {
    const user = await prisma.user.create({
      data: {
        name:         cust.name,
        email:        cust.email,
        passwordHash: passwordHash,
        role:         'CUSTOMER',
      },
    });
    const customer = await prisma.customer.create({
      data: {
        userId:      user.id,
        companyName: cust.company,
        phone:       cust.phone,
        address:     cust.address,
      },
    });
    createdCustomers.push({ user, customer });
  }
  console.log(`✅ Created ${createdCustomers.length} demo customers.\n`);

  // ── Step 3 & 4: Create invoices + items ─────────────────────────────────────
  console.log('📄 Creating invoices and line items...');

  const paidInvoices = []; // For payment-service seed
  let totalInvoiceCount = 0;
  let totalItemCount    = 0;
  let totalPaid    = 0;
  let totalPending = 0;
  let totalOverdue = 0;
  const statusCounts = { PAID: 0, PENDING: 0, OVERDUE: 0 };

  for (let ci = 0; ci < createdCustomers.length; ci++) {
    const { customer } = createdCustomers[ci];
    const invoiceCount = INVOICE_COUNTS[ci] ?? 2;

    for (let ii = 0; ii < invoiceCount; ii++) {
      const status = pickStatus(ii, invoiceCount);
      const { issueDate, dueDate, createdAt } = generateDates(status, ii);
      const invoiceNumber = nextInvoiceNumber();

      const rawItems = generateLineItems();
      const { subtotal, taxAmount, totalAmount } = computeTotals(rawItems);

      const invoice = await prisma.invoice.create({
        data: {
          invoiceNumber,
          customerId:  customer.id,
          issueDate,
          dueDate,
          status,
          subtotal,
          taxAmount,
          totalAmount,
          createdAt,
          items: {
            create: rawItems,
          },
        },
      });

      totalInvoiceCount++;
      totalItemCount += rawItems.length;
      statusCounts[status]++;

      const amt = Number(totalAmount);
      if (status === 'PAID') {
        totalPaid = add(totalPaid, amt);
        paidInvoices.push({
          invoiceId:   invoice.id,
          customerId:  customer.id,
          totalAmount: totalAmount,
          currency:    'INR',
          createdAt,
        });
      } else if (status === 'PENDING') {
        totalPending = add(totalPending, amt);
      } else {
        totalOverdue = add(totalOverdue, amt);
      }
    }
  }

  console.log(`✅ Created ${totalInvoiceCount} invoices with ${totalItemCount} line items.\n`);

  // ── Step 5: Save paid invoice data for payment-service seed ──────────────────
  const outputPath = path.join(__dirname, 'paid_invoices_for_payments.json');
  fs.writeFileSync(outputPath, JSON.stringify(paidInvoices, null, 2));
  console.log(`📦 Saved ${paidInvoices.length} paid invoice records to:\n   ${outputPath}\n`);

  // ── Summary ──────────────────────────────────────────────────────────────────
  console.log('═══════════════════════════════════════════════════════');
  console.log('  BILLING SERVICE SEED SUMMARY');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Customers created  : ${createdCustomers.length}`);
  console.log(`  Invoices created   : ${totalInvoiceCount}`);
  console.log(`    PAID             : ${statusCounts.PAID}`);
  console.log(`    PENDING          : ${statusCounts.PENDING}`);
  console.log(`    OVERDUE          : ${statusCounts.OVERDUE}`);
  console.log(`  Invoice items      : ${totalItemCount}`);
  console.log(`  Total paid revenue : ₹${Number(totalPaid).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
  console.log(`  Total pending amt  : ₹${Number(totalPending).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
  console.log(`  Total overdue amt  : ₹${Number(totalOverdue).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
  console.log('───────────────────────────────────────────────────────');
  console.log('  DEMO LOGIN CREDENTIALS (all customers):');
  console.log(`  Password: ${DEMO_PASSWORD}`);
  console.log('  Sample accounts:');
  console.log('    clark.kent@demo.local       → Clark Kent / Daily Planet Publishing');
  console.log('    tony.stark@demo.local       → Tony Stark / Stark Industries');
  console.log('    bruce.wayne@demo.local      → Bruce Wayne / Wayne Enterprises');
  console.log('    peter.parker@demo.local     → Peter Parker / Parker Industries');
  console.log('    diana.prince@demo.local     → Diana Prince / Themyscira Logistics');
  console.log('═══════════════════════════════════════════════════════');
  console.log('\n⚡ Now run: node prisma/seed.js  inside payment-service/');
  console.log('   (Or: node payment-service/prisma/seed.js from the project root)\n');
}

main()
  .catch(e => {
    console.error('\n❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
