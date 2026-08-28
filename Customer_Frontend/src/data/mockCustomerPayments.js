// UPS Smart Billing & Payment Portal — Customer Mock Payment Data

export const customerPaymentSummary = {
  totalPaidYTD: 114870.00,
  outstandingBalance: 17430.00,
  lastPaymentAmount: 5120.00,
  lastPaymentDate: '2026-02-10',
  scheduledAutoDebit: 3450.00,
  scheduledDate: '2026-03-26',
  creditLimit: 50000.00,
  availableCredit: 32570.00
};

export const savedPaymentMethods = [
  {
    id: 'pm-01',
    type: 'ACH Direct Debit',
    name: 'JPMorgan Chase Enterprise Operating',
    accountEnding: '8492',
    routingNumber: '021000021',
    isDefault: true,
    status: 'Verified & Active',
    brand: 'Chase'
  },
  {
    id: 'pm-02',
    type: 'Corporate Purchasing Card',
    name: 'Apex Commercial Visa Fleet',
    accountEnding: '4192',
    expiry: '09/28',
    isDefault: false,
    status: 'Verified',
    brand: 'Visa'
  },
  {
    id: 'pm-03',
    type: 'Bank Wire / Fedwire',
    name: 'Wells Fargo Treasury Direct',
    accountEnding: '3301',
    routingNumber: '121000248',
    isDefault: false,
    status: 'Verified',
    brand: 'Wells Fargo'
  }
];

export const customerPaymentHistory = [
  {
    id: 'TXN-2026-0891',
    receiptNumber: 'RCP-2026-0891',
    invoiceNumber: 'INV-2026-0043',
    paymentDate: '2026-02-10',
    amount: 5120.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-990142-ACH',
    clearingTrace: 'TRC-CHASE-021000021-9981',
    description: 'UPS Worldwide Express - London & Frankfurt Delivery',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  },
  {
    id: 'TXN-2026-0842',
    receiptNumber: 'RCP-2026-0842',
    invoiceNumber: 'INV-2026-0042',
    paymentDate: '2026-02-14',
    amount: 3890.00,
    method: 'Corporate Purchasing Card (Visa ••4192)',
    status: 'COMPLETED',
    authCode: 'AUTH-778210-VISA',
    clearingTrace: 'TRC-VISA-4192-AUTH889',
    description: 'UPS Ground Commercial - East Coast Distribution Hub',
    fee: 0.00,
    settlementAccount: 'Commercial Fleet Card'
  },
  {
    id: 'TXN-2026-0810',
    receiptNumber: 'RCP-2026-0810',
    invoiceNumber: 'INV-2026-0041',
    paymentDate: '2026-02-02',
    amount: 7450.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-665129-ACH',
    clearingTrace: 'TRC-CHASE-021000021-8812',
    description: 'UPS Air Cargo Charter - Semiconductor Pallets',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  },
  {
    id: 'TXN-2026-0792',
    receiptNumber: 'RCP-2026-0792',
    invoiceNumber: 'INV-2026-0040',
    paymentDate: '2026-01-25',
    amount: 2840.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-554109-ACH',
    clearingTrace: 'TRC-CHASE-021000021-7745',
    description: 'UPS Next Day Air - Critical Defense Hardware',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  },
  {
    id: 'TXN-2026-0755',
    receiptNumber: 'RCP-2026-0755',
    invoiceNumber: 'INV-2026-0039',
    paymentDate: '2026-01-20',
    amount: 4150.00,
    method: 'Bank Wire / Fedwire (Wells Fargo ••3301)',
    status: 'COMPLETED',
    authCode: 'FED-WIRE-992014-WF',
    clearingTrace: 'FEDWIRE-121000248-0091',
    description: 'UPS Ground Commercial - Midwest Fulfillment Restock',
    fee: 0.00,
    settlementAccount: 'Treasury Wire Transfer'
  },
  {
    id: 'TXN-2026-0711',
    receiptNumber: 'RCP-2026-0711',
    invoiceNumber: 'INV-2026-0038',
    paymentDate: '2026-01-18',
    amount: 3200.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-441209-ACH',
    clearingTrace: 'TRC-CHASE-021000021-6623',
    description: 'UPS Worldwide Saver - Zurich BioTech Deliveries',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  },
  {
    id: 'TXN-2026-0689',
    receiptNumber: 'RCP-2026-0689',
    invoiceNumber: 'INV-2026-0037',
    paymentDate: '2026-01-10',
    amount: 5800.00,
    method: 'Corporate Purchasing Card (Visa ••4192)',
    status: 'COMPLETED',
    authCode: 'AUTH-332901-VISA',
    clearingTrace: 'TRC-VISA-4192-AUTH551',
    description: 'UPS Next Day Air - Holiday Peak Express Shipping',
    fee: 0.00,
    settlementAccount: 'Commercial Fleet Card'
  },
  {
    id: 'TXN-2026-0640',
    receiptNumber: 'RCP-2026-0640',
    invoiceNumber: 'INV-2026-0036',
    paymentDate: '2026-01-05',
    amount: 4900.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-221980-ACH',
    clearingTrace: 'TRC-CHASE-021000021-5510',
    description: 'UPS 2nd Day Air - Electronics Wholesale Distribution',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  },
  {
    id: 'TXN-2026-0599',
    receiptNumber: 'RCP-2026-0599',
    invoiceNumber: 'INV-2026-0035',
    paymentDate: '2025-12-30',
    amount: 2750.00,
    method: 'ACH Direct Debit (Chase ••8492)',
    status: 'COMPLETED',
    authCode: 'AUTH-119283-ACH',
    clearingTrace: 'TRC-CHASE-021000021-4401',
    description: 'UPS Ground Commercial - Retail Network Replenishment',
    fee: 0.00,
    settlementAccount: 'Apex Global Logistics Operating'
  }
];
