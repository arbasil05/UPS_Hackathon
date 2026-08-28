'use strict';
/**
 * UPS Smart Billing – Payment Service Demo Seed
 *
 * Reads paid_invoices_for_payments.json produced by the Billing Service seed,
 * cleans up old demo payments (those whose invoiceId is no longer in the billing DB),
 * then creates SUCCESS payment records for every PAID invoice.
 *
 * Also creates a small number of FAILED payments for overdue-flavour realism.
 *
 * IMPORTANT:
 *   Run AFTER  Billing_Service/prisma/seed.js
 *
 * Run:
 *   node prisma/seed.js   (from within payment-service directory)
 */

require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');
const path = require('path');
const fs = require('fs');

// ─── Prisma Client ────────────────────────────────────────────────────────────
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─── Transaction ID generator ─────────────────────────────────────────────────
const usedTxnIds = new Set();

function generateTxnId(prefix = 'txn_demo') {
  let id;
  do {
    const hex = Math.random().toString(16).slice(2, 10) +
                Math.random().toString(16).slice(2, 10);
    id = `${prefix}_${hex}`;
  } while (usedTxnIds.has(id));
  usedTxnIds.add(id);
  return id;
}

function generateEventId(prefix = 'seed_evt') {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────
function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function daysAfter(date, n) {
  const d = new Date(date);
  d.setDate(d.getDate() + n);
  return d;
}

// ─── Main seed ────────────────────────────────────────────────────────────────
async function main() {
  console.log('\n╔══════════════════════════════════════════════════════╗');
  console.log('║      UPS Smart Billing – Payment Service Seed        ║');
  console.log('╚══════════════════════════════════════════════════════╝\n');

  // ── Load paid invoices from Billing seed output ───────────────────────────
  const inputPath = path.join(__dirname, '..', '..', 'Billing_Service', 'prisma', 'paid_invoices_for_payments.json');
  if (!fs.existsSync(inputPath)) {
    throw new Error(
      `Cannot find paid_invoices_for_payments.json at:\n  ${inputPath}\n\n` +
      'Please run Billing_Service/prisma/seed.js first.'
    );
  }

  const paidInvoices = JSON.parse(fs.readFileSync(inputPath, 'utf-8'));
  console.log(`📥 Loaded ${paidInvoices.length} paid invoice records from Billing Service seed.\n`);

  // ── Clean up ALL existing payments (demo cleanup) ──────────────────────────
  console.log('🗑️  Removing existing payment records...');
  const deleted = await prisma.payment.deleteMany({});
  console.log(`   Deleted ${deleted.count} existing payment records.\n`);

  // ── Create SUCCESS payments for PAID invoices ──────────────────────────────
  console.log('💳 Creating SUCCESS payment records...');

  let successCount = 0;
  let totalRevenue  = 0;

  for (const inv of paidInvoices) {
    const invoiceDate = new Date(inv.createdAt);
    // Payment settled 1–7 days after the invoice was created
    const settledAt = daysAfter(invoiceDate, randomBetween(1, 7));

    await prisma.payment.create({
      data: {
        invoiceId:      Number(inv.invoiceId),
        customerId:     Number(inv.customerId),
        amount:         inv.totalAmount,
        currency:       inv.currency || 'INR',
        status:         'SUCCESS',
        transactionId:  generateTxnId('txn_demo'),
        requestEventId: generateEventId('seed_success'),
        createdAt:      settledAt,
        updatedAt:      settledAt,
      },
    });

    successCount++;
    totalRevenue += Number(inv.totalAmount);
  }

  console.log(`✅ Created ${successCount} SUCCESS payment records.\n`);

  // ── Create a handful of FAILED payments for demo realism ──────────────────
  console.log('⚠️  Creating demo FAILED payment records...');
  const FAILED_DEMO_COUNT = Math.min(8, Math.floor(paidInvoices.length * 0.15));
  let failedCount = 0;

  // Use first N paid invoices as "failed attempt" examples (different txnId so no duplicate)
  const failedSample = paidInvoices.slice(0, FAILED_DEMO_COUNT);
  for (const inv of failedSample) {
    const invoiceDate = new Date(inv.createdAt);
    const failedAt = daysAfter(invoiceDate, randomBetween(0, 3));

    await prisma.payment.create({
      data: {
        invoiceId:      Number(inv.invoiceId),
        customerId:     Number(inv.customerId),
        amount:         inv.totalAmount,
        currency:       inv.currency || 'INR',
        status:         'FAILED',
        transactionId:  generateTxnId('txn_fail'),
        requestEventId: generateEventId('seed_failed'),
        createdAt:      failedAt,
        updatedAt:      failedAt,
      },
    });
    failedCount++;
  }

  console.log(`✅ Created ${failedCount} FAILED payment records (demo realism).\n`);

  // ── Summary ──────────────────────────────────────────────────────────────────
  const totalPayments = await prisma.payment.count();

  console.log('═══════════════════════════════════════════════════════');
  console.log('  PAYMENT SERVICE SEED SUMMARY');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  SUCCESS payments   : ${successCount}`);
  console.log(`  FAILED  payments   : ${failedCount}`);
  console.log(`  Total in DB        : ${totalPayments}`);
  console.log(`  Total paid revenue : ₹${totalRevenue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`);
  console.log('═══════════════════════════════════════════════════════');
  console.log('\n✅ Payment Service seeding complete!\n');
}

main()
  .catch(e => {
    console.error('\n❌ Payment seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
