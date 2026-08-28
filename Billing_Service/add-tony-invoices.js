require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');
const { Pool } = require('pg');

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateInvoiceNumber() {
  return `UPS-INV-2026-TS-${Math.floor(Math.random() * 90000) + 10000}`;
}

async function main() {
  // Find Tony Stark
  const user = await prisma.user.findUnique({
    where: { email: 'tony.stark@demo.local' },
    include: { customer: true }
  });

  if (!user || !user.customer) {
    console.error('Could not find Tony Stark or his customer record');
    return;
  }

  const customerId = user.customer.id;
  const numInvoices = 15;
  console.log(`Found Tony Stark (CustomerID: ${customerId}). Generating ${numInvoices} new invoices...`);

  for (let i = 0; i < numInvoices; i++) {
    const issueDate = new Date();
    issueDate.setDate(issueDate.getDate() - randomBetween(1, 150)); // issue up to 150 days ago
    
    const dueDate = new Date(issueDate);
    dueDate.setDate(dueDate.getDate() + randomBetween(15, 60)); // due 15-60 days after issue

    const statusOptions = ['PAID', 'PENDING', 'OVERDUE'];
    let status;
    if (dueDate < new Date()) {
      status = Math.random() > 0.5 ? 'PAID' : 'OVERDUE';
    } else {
      status = Math.random() > 0.3 ? 'PENDING' : 'PAID';
    }

    const subtotal = (randomBetween(10000, 500000) / 100).toFixed(2);
    const taxAmount = (subtotal * 0.18).toFixed(2);
    const totalAmount = (parseFloat(subtotal) + parseFloat(taxAmount)).toFixed(2);

    await prisma.invoice.create({
      data: {
        invoiceNumber: generateInvoiceNumber(),
        customerId: customerId,
        issueDate,
        dueDate,
        status,
        subtotal: parseFloat(subtotal),
        taxAmount: parseFloat(taxAmount),
        totalAmount: parseFloat(totalAmount),
        items: {
          create: [
            {
              description: 'Arc Reactor Transport',
              quantity: randomBetween(1, 5),
              unitPrice: parseFloat((subtotal / 2).toFixed(2)),
              taxRate: 18.0
            },
            {
              description: 'Mark 42 Parts Delivery',
              quantity: 1,
              unitPrice: parseFloat((subtotal / 2).toFixed(2)),
              taxRate: 18.0
            }
          ]
        }
      }
    });
  }

  console.log('Successfully added new invoices for Tony Stark!');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
