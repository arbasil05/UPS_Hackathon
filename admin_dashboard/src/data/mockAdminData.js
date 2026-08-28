// UPS Smart Billing & Payment Portal — Enterprise Admin Dataset

export const adminProfile = {
  name: 'Sarah Jenkins',
  initials: 'SJ',
  role: 'Senior Finance Admin',
  email: 's.jenkins@ups.enterprise.com',
  department: 'Global Revenue & Billing Operations',
  accessLevel: 'Tier 1 Administrator',
  avatarUrl: null
};

export const kpiMetricsData = {
  totalRevenue: 2845920.00,
  revenueGrowth: 14.8,
  revenuePrevious: 2478500.00,
  totalInvoices: 1284,
  invoicesMonthlyIncrease: 86,
  paidInvoicesCount: 1142,
  paidPercentage: 88.94,
  overdueInvoicesCount: 38,
  overdueTotalAmount: 64320.00
};

export const revenueTimeSeries = [
  { month: 'Mar 2025', revenue: 1850000, target: 1750000, volume: 840 },
  { month: 'Apr 2025', revenue: 1920000, target: 1800000, volume: 890 },
  { month: 'May 2025', revenue: 2100000, target: 1950000, volume: 960 },
  { month: 'Jun 2025', revenue: 2050000, target: 2000000, volume: 920 },
  { month: 'Jul 2025', revenue: 2280000, target: 2100000, volume: 1040 },
  { month: 'Aug 2025', revenue: 2350000, target: 2200000, volume: 1080 },
  { month: 'Sep 2025', revenue: 2420000, target: 2300000, volume: 1120 },
  { month: 'Oct 2025', revenue: 2510000, target: 2400000, volume: 1160 },
  { month: 'Nov 2025', revenue: 2680000, target: 2500000, volume: 1210 },
  { month: 'Dec 2025', revenue: 2750000, target: 2600000, volume: 1250 },
  { month: 'Jan 2026', revenue: 2710000, target: 2650000, volume: 1230 },
  { month: 'Feb 2026', revenue: 2845920, target: 2700000, volume: 1284 }
];

export const invoiceStatusDistribution = [
  { status: 'PAID', label: 'Paid', count: 1142, amount: 2542400.00, percentage: 88.9, color: '#22C55E' },
  { status: 'PENDING', label: 'Pending', count: 104, amount: 239200.00, percentage: 8.1, color: '#F59E0B' },
  { status: 'OVERDUE', label: 'Overdue', count: 38, amount: 64320.00, percentage: 3.0, color: '#EF4444' }
];

export const topCustomersList = [
  {
    id: 'CUST-001',
    name: 'Pfizer Global Supply',
    initials: 'PG',
    tier: 'Platinum',
    billingTerms: 'Net 30',
    outstandingBalance: 26200.00,
    revenue: 412500.00,
    invoicesCount: 142,
    growth: '+18.4%',
    status: 'ACTIVE',
    contactPerson: 'David Vance (VP Logistics)',
    contactEmail: 'billing@pfizer.com',
    contactPhone: '+1 (212) 733-2323',
    address: '66 Hudson Blvd E, New York, NY 10001',
    recentInvoices: [
      { id: 'INV-2026-0047', amount: 26200.00, date: '2026-02-20', status: 'PENDING' },
      { id: 'INV-2026-0042', amount: 28890.00, date: '2026-01-28', status: 'PAID' },
      { id: 'INV-2025-1190', amount: 31400.00, date: '2025-12-15', status: 'PAID' }
    ],
    paymentHistory: [
      { id: 'SET-9901', amount: 34500.00, method: 'ACH Direct Debit', date: '2026-02-27', status: 'SETTLED' },
      { id: 'SET-9812', amount: 28890.00, date: '2026-01-29', method: 'ACH Direct Debit', status: 'SETTLED' }
    ]
  },
  {
    id: 'CUST-002',
    name: 'Boeing Aerospace Logistics',
    initials: 'BA',
    tier: 'Platinum',
    billingTerms: 'Net 45',
    outstandingBalance: 14850.00,
    revenue: 388200.00,
    invoicesCount: 98,
    growth: '+12.1%',
    status: 'ACTIVE',
    contactPerson: 'Amanda Cole (Director of Supply Chain)',
    contactEmail: 'payables@boeing.com',
    contactPhone: '+1 (312) 544-2000',
    address: '929 Long Bridge Drive, Arlington, VA 22202',
    recentInvoices: [
      { id: 'INV-2026-0048', amount: 14850.00, date: '2026-02-24', status: 'PENDING' },
      { id: 'INV-2026-0041', amount: 19450.00, date: '2026-01-24', status: 'PAID' }
    ],
    paymentHistory: [
      { id: 'SET-9902', amount: 52100.00, method: 'SWIFT Wire', date: '2026-02-26', status: 'SETTLED' }
    ]
  },
  {
    id: 'CUST-003',
    name: 'Amazon Web Services HQ',
    initials: 'AW',
    tier: 'Gold',
    billingTerms: 'Net 15',
    outstandingBalance: 32180.00,
    revenue: 345900.00,
    invoicesCount: 215,
    growth: '+24.6%',
    status: 'ACTIVE',
    contactPerson: 'Robert Sterling (Data Center Freight)',
    contactEmail: 'invoices@amazon.com',
    contactPhone: '+1 (206) 266-1000',
    address: '410 Terry Ave N, Seattle, WA 98109',
    recentInvoices: [
      { id: 'INV-2026-0045', amount: 32180.00, date: '2026-02-10', status: 'OVERDUE' },
      { id: 'INV-2026-0039', amount: 38650.00, date: '2026-01-15', status: 'PAID' }
    ],
    paymentHistory: [
      { id: 'SET-9905', amount: 62450.00, method: 'Corporate Purchasing Card', date: '2026-02-23', status: 'SETTLED' }
    ]
  },
  {
    id: 'CUST-004',
    name: 'Tesla Gigafactory Ops',
    initials: 'TG',
    tier: 'Gold',
    billingTerms: 'Net 30',
    outstandingBalance: 18600.00,
    revenue: 298400.00,
    invoicesCount: 76,
    growth: '+9.3%',
    status: 'ACTIVE',
    contactPerson: 'Erica Chen (Factory Operations)',
    contactEmail: 'finance@tesla.com',
    contactPhone: '+1 (512) 516-8177',
    address: '1 Tesla Road, Austin, TX 78725',
    recentInvoices: [
      { id: 'INV-2026-0046', amount: 18600.00, date: '2026-02-15', status: 'PENDING' },
      { id: 'INV-2026-0040', amount: 22400.00, date: '2026-01-20', status: 'PAID' }
    ],
    paymentHistory: [
      { id: 'SET-9903', amount: 18900.00, method: 'ACH Direct Debit', date: '2026-02-25', status: 'SETTLED' }
    ]
  },
  {
    id: 'CUST-005',
    name: 'Siemens Healthineers',
    initials: 'SH',
    tier: 'Silver',
    billingTerms: 'Net 30',
    outstandingBalance: 15400.00,
    revenue: 215000.00,
    invoicesCount: 64,
    growth: '+6.8%',
    status: 'ACTIVE',
    contactPerson: 'Klaus Weber (Global Logistics)',
    contactEmail: 'accounts@siemens.com',
    contactPhone: '+49 9131 84-0',
    address: 'Henkestr. 127, 91052 Erlangen, Germany',
    recentInvoices: [
      { id: 'INV-2026-0044', amount: 15400.00, date: '2026-02-05', status: 'OVERDUE' }
    ],
    paymentHistory: [
      { id: 'SET-9906', amount: 15400.00, method: 'SWIFT Wire', date: '2026-02-20', status: 'PENDING' }
    ]
  },
  {
    id: 'CUST-006',
    name: 'Apple Operations Europe',
    initials: 'AO',
    tier: 'Platinum',
    billingTerms: 'Net 30',
    outstandingBalance: 0.00,
    revenue: 194800.00,
    invoicesCount: 52,
    growth: '+15.2%',
    status: 'ACTIVE',
    contactPerson: 'Claire Dubois (EMEA AP Lead)',
    contactEmail: 'ap@apple.com',
    contactPhone: '+353 21 428 4000',
    address: 'Hollyhill Industrial Estate, Cork, Ireland',
    recentInvoices: [
      { id: 'INV-2026-0043', amount: 45120.00, date: '2026-02-01', status: 'PAID' }
    ],
    paymentHistory: [
      { id: 'SET-9904', amount: 41200.00, method: 'ACH Direct Debit', date: '2026-02-24', status: 'SETTLED' }
    ]
  }
];

export const mockAdminInvoices = [
  {
    id: 'inv-001',
    invoiceNumber: 'INV-2026-0048',
    customer: 'Boeing Aerospace Logistics',
    customerId: 'CUST-002',
    issueDate: '2026-02-24',
    dueDate: '2026-03-26',
    amount: 14850.00,
    status: 'PENDING',
    paymentStatus: 'Scheduled ACH',
    description: 'UPS Next Day Air — Critical Flight Avionics Multi-Hub Dispatch',
    service: 'UPS Next Day Air®',
    weight: '340.5 lbs',
    tracking: '1Z9999999999999901',
    subtotal: 13750.00,
    tax: 1100.00,
    remindersSent: 0,
    lineItems: [
      { desc: 'Priority Air Cargo Freight (Seattle -> Frankfurt Hub)', qty: 4, rate: 2800.00, amount: 11200.00 },
      { desc: 'Temperature-controlled Secure Hold', qty: 4, rate: 350.00, amount: 1400.00 },
      { desc: 'Customs Expedited Clearance & Duty Manifest', qty: 1, rate: 1150.00, amount: 1150.00 }
    ]
  },
  {
    id: 'inv-002',
    invoiceNumber: 'INV-2026-0047',
    customer: 'Pfizer Global Supply',
    customerId: 'CUST-001',
    issueDate: '2026-02-20',
    dueDate: '2026-03-22',
    amount: 26200.00,
    status: 'PENDING',
    paymentStatus: 'Awaiting Due Date',
    description: 'UPS Worldwide Saver — Cold-Chain BioPharma Vaccine Logistics',
    service: 'UPS Worldwide Saver®',
    weight: '1,280.0 lbs',
    tracking: '1Z9999999999999902',
    subtotal: 24259.26,
    tax: 1940.74,
    remindersSent: 1,
    lineItems: [
      { desc: 'Ultra-Cold Cryo Container Air Freight (Brussels -> Chicago)', qty: 6, rate: 3400.00, amount: 20400.00 },
      { desc: 'IoT Real-Time GPS & Temperature Telemetry Monitoring', qty: 6, rate: 450.00, amount: 2700.00 },
      { desc: 'Pharma Port Fast-Track Declaration Filing', qty: 1, rate: 1159.26, amount: 1159.26 }
    ]
  },
  {
    id: 'inv-003',
    invoiceNumber: 'INV-2026-0046',
    customer: 'Tesla Gigafactory Ops',
    customerId: 'CUST-004',
    issueDate: '2026-02-15',
    dueDate: '2026-03-17',
    amount: 18600.00,
    status: 'PENDING',
    paymentStatus: 'Scheduled Auto-Debit',
    description: 'UPS Ground Commercial — High-Density Battery Cell Transit',
    service: 'UPS Ground Commercial',
    weight: '4,800.0 lbs',
    tracking: '1Z9999999999999903',
    subtotal: 17222.22,
    tax: 1377.78,
    remindersSent: 0,
    lineItems: [
      { desc: 'Dedicated Fleet Ground Transport (Austin -> Fremont)', qty: 3, rate: 4800.00, amount: 14400.00 },
      { desc: 'Hazmat Class 9 Lithium Handling & Safety Placard', qty: 3, rate: 650.00, amount: 1950.00 },
      { desc: 'Warehouse Dock Assisted Lift-Gate Service', qty: 3, rate: 290.74, amount: 872.22 }
    ]
  },
  {
    id: 'inv-004',
    invoiceNumber: 'INV-2026-0045',
    customer: 'Amazon Web Services HQ',
    customerId: 'CUST-003',
    issueDate: '2026-02-10',
    dueDate: '2026-02-25',
    amount: 32180.00,
    status: 'OVERDUE',
    paymentStatus: 'Past Due (3 Days)',
    description: 'UPS Worldwide Express — Modular Server Rack Datacenter Deployment',
    service: 'UPS Worldwide Express®',
    weight: '2,940.0 lbs',
    tracking: '1Z9999999999999904',
    subtotal: 29796.30,
    tax: 2383.70,
    remindersSent: 2,
    lineItems: [
      { desc: 'Heavyweight Air Cargo Dedicated Pallets', qty: 8, rate: 3200.00, amount: 25600.00 },
      { desc: 'White Glove Secure Datacenter Inside Delivery', qty: 8, rate: 420.00, amount: 3360.00 },
      { desc: 'Export Compliance Validation Certificate', qty: 1, rate: 836.30, amount: 836.30 }
    ]
  },
  {
    id: 'inv-005',
    invoiceNumber: 'INV-2026-0044',
    customer: 'Siemens Healthineers',
    customerId: 'CUST-005',
    issueDate: '2026-02-05',
    dueDate: '2026-02-20',
    amount: 15400.00,
    status: 'OVERDUE',
    paymentStatus: 'Wire In-Transit',
    description: 'UPS Express Freight — Medical Imaging Resonance Components',
    service: 'UPS Express Freight®',
    weight: '890.0 lbs',
    tracking: '1Z9999999999999905',
    subtotal: 14259.26,
    tax: 1140.74,
    remindersSent: 3,
    lineItems: [
      { desc: 'Shock-Absorbing Medical Equipment Air Transport', qty: 2, rate: 5800.00, amount: 11600.00 },
      { desc: 'Hospital Clinical Site Direct Placement', qty: 2, rate: 850.00, amount: 1700.00 },
      { desc: 'Regulatory Hazardous Helium Handling', qty: 1, rate: 959.26, amount: 959.26 }
    ]
  },
  {
    id: 'inv-006',
    invoiceNumber: 'INV-2026-0043',
    customer: 'Apple Operations Europe',
    customerId: 'CUST-006',
    issueDate: '2026-02-01',
    dueDate: '2026-03-03',
    amount: 45120.00,
    status: 'PAID',
    paymentStatus: 'Settled ACH',
    description: 'UPS Worldwide Express — Consumer Tech Hardware Global Rollout',
    service: 'UPS Worldwide Express®',
    weight: '3,100.0 lbs',
    tracking: '1Z9999999999999906',
    subtotal: 41777.78,
    tax: 3342.22,
    remindersSent: 0,
    lineItems: [
      { desc: 'Charter Air Cargo Distribution (Shenzhen -> Louisville Worldport)', qty: 10, rate: 3600.00, amount: 36000.00 },
      { desc: 'High-Value Security Escort & Tamper-Evident Seal', qty: 10, rate: 450.00, amount: 4500.00 },
      { desc: 'Consolidated Customs Clearance Direct Release', qty: 1, rate: 1277.78, amount: 1277.78 }
    ]
  },
  {
    id: 'inv-007',
    invoiceNumber: 'INV-2026-0042',
    customer: 'Pfizer Global Supply',
    customerId: 'CUST-001',
    issueDate: '2026-01-28',
    dueDate: '2026-02-28',
    amount: 28890.00,
    status: 'PAID',
    paymentStatus: 'Settled ACH',
    description: 'UPS Ground Commercial — East Coast Distribution Supply Hubs',
    service: 'UPS Ground Commercial',
    weight: '6,200.0 lbs',
    tracking: '1Z9999999999999907',
    subtotal: 26750.00,
    tax: 2140.00,
    remindersSent: 0,
    lineItems: [
      { desc: 'Regional Temperature Controlled Trailers (6 Routes)', qty: 6, rate: 3800.00, amount: 22800.00 },
      { desc: 'Priority Dock Unloading & Cross-Dock Transfer', qty: 6, rate: 450.00, amount: 2700.00 },
      { desc: 'Chain of Custody Certification', qty: 1, rate: 1250.00, amount: 1250.00 }
    ]
  },
  {
    id: 'inv-008',
    invoiceNumber: 'INV-2026-0041',
    customer: 'Boeing Aerospace Logistics',
    customerId: 'CUST-002',
    issueDate: '2026-01-24',
    dueDate: '2026-02-24',
    amount: 19450.00,
    status: 'PAID',
    paymentStatus: 'Settled Wire',
    description: 'UPS Next Day Air — Composite Titanium Fasteners Emergency Line Support',
    service: 'UPS Next Day Air®',
    weight: '410.0 lbs',
    tracking: '1Z9999999999999908',
    subtotal: 18009.26,
    tax: 1440.74,
    remindersSent: 0,
    lineItems: [
      { desc: 'AOG (Aircraft on Ground) Critical Courier Service', qty: 2, rate: 7500.00, amount: 15000.00 },
      { desc: 'Dedicated Runway Hand-Off Dispatch', qty: 2, rate: 1100.00, amount: 2200.00 },
      { desc: 'Federal Aviation Compliance Manifest', qty: 1, rate: 809.26, amount: 809.26 }
    ]
  }
];

export const settlementLedgerData = {
  summary: {
    totalSettled: 2542400.00,
    pendingSettlement: 239200.00,
    failedTransactions: 2,
    todayCollections: 128900.00
  },
  transactions: [
    {
      id: 'TXN-9901',
      invoiceNumber: 'INV-2026-0042',
      customer: 'Pfizer Global Supply',
      customerId: 'CUST-001',
      method: 'Automated ACH Direct Debit',
      amount: 28890.00,
      settlementDate: '2026-02-27',
      status: 'SETTLED',
      gatewayBatch: 'BATCH-NY-09281',
      routingTrace: 'TRC-021000021-8849',
      clearingFee: 14.50,
      clearingTime: '10:14:22 EST',
      notes: 'Cleared via Chase Automated Treasury Link'
    },
    {
      id: 'TXN-9902',
      invoiceNumber: 'INV-2026-0041',
      customer: 'Boeing Aerospace Logistics',
      customerId: 'CUST-002',
      method: 'SWIFT / Fedwire Transfer',
      amount: 19450.00,
      settlementDate: '2026-02-26',
      status: 'SETTLED',
      gatewayBatch: 'BATCH-FED-44910',
      routingTrace: 'FED-994821034-WIRE',
      clearingFee: 25.00,
      clearingTime: '14:32:05 EST',
      notes: 'Immediate same-day Federal Reserve settlement'
    },
    {
      id: 'TXN-9903',
      invoiceNumber: 'INV-2026-0040',
      customer: 'Tesla Gigafactory Ops',
      customerId: 'CUST-004',
      method: 'Automated ACH Direct Debit',
      amount: 22400.00,
      settlementDate: '2026-02-25',
      status: 'SETTLED',
      gatewayBatch: 'BATCH-TX-33819',
      routingTrace: 'TRC-111000025-9921',
      clearingFee: 11.20,
      clearingTime: '08:45:10 CST',
      notes: 'Cleared on scheduled Net 30 agreement'
    },
    {
      id: 'TXN-9904',
      invoiceNumber: 'INV-2026-0043',
      customer: 'Apple Operations Europe',
      customerId: 'CUST-006',
      method: 'Automated ACH Direct Debit',
      amount: 45120.00,
      settlementDate: '2026-02-24',
      status: 'SETTLED',
      gatewayBatch: 'BATCH-INT-77123',
      routingTrace: 'TRC-338901234-SEPA',
      clearingFee: 32.00,
      clearingTime: '16:02:19 GMT',
      notes: 'SEPA B2B Direct Debit Clearance'
    },
    {
      id: 'TXN-9905',
      invoiceNumber: 'INV-2026-0039',
      customer: 'Amazon Web Services HQ',
      customerId: 'CUST-003',
      method: 'Corporate Purchasing Card',
      amount: 38650.00,
      settlementDate: '2026-02-23',
      status: 'SETTLED',
      gatewayBatch: 'BATCH-CC-10928',
      routingTrace: 'AUTH-VISA-9081234',
      clearingFee: 773.00,
      clearingTime: '11:20:45 PST',
      notes: 'Visa Commercial B2B Fleet Level 3 Data'
    },
    {
      id: 'TXN-9906',
      invoiceNumber: 'INV-2026-0044',
      customer: 'Siemens Healthineers',
      customerId: 'CUST-005',
      method: 'SWIFT / Fedwire Transfer',
      amount: 15400.00,
      settlementDate: '2026-02-20',
      status: 'PENDING',
      gatewayBatch: 'BATCH-INT-88210',
      routingTrace: 'SWIFT-DEUTDEFF-991',
      clearingFee: 25.00,
      clearingTime: '12:00:00 UTC',
      notes: 'International clearing in-flight; estimated settlement 24h'
    },
    {
      id: 'TXN-9907',
      invoiceNumber: 'INV-2026-0035',
      customer: 'BioTech Innovations LLC',
      customerId: 'CUST-009',
      method: 'ACH Direct Debit',
      amount: 8900.00,
      settlementDate: '2026-02-18',
      status: 'FAILED',
      gatewayBatch: 'BATCH-NY-09255',
      routingTrace: 'TRC-021000021-0012',
      clearingFee: 0.00,
      clearingTime: '09:12:00 EST',
      notes: 'R01 Insufficient Funds - Auto-retry scheduled for March 1'
    }
  ]
};

export const reportCategories = [
  { id: 'revenue', name: 'Revenue Reports', desc: 'Consolidated billing run-rates, growth velocity, and target pacing', count: 14, icon: 'TrendingUp' },
  { id: 'invoices', name: 'Invoice Reports', desc: 'Aging breakdowns, statement lifecycle records, and overdue manifests', count: 28, icon: 'FileText' },
  { id: 'tax', name: 'Tax Reports', desc: 'Airport security surcharges, customs manifests, and interstate duties', count: 8, icon: 'Shield' },
  { id: 'customers', name: 'Customer Reports', desc: 'Account tier spend, DSO (Days Sales Outstanding), and credit utilization', count: 19, icon: 'Building2' },
  { id: 'payments', name: 'Payment Reports', desc: 'ACH clearing summaries, gateway interchange fees, and reconciliation ledgers', count: 12, icon: 'CreditCard' }
];

export const recentReportsList = [
  { id: 'REP-101', name: 'Q1 2026 Executive Financial Summary', category: 'Revenue', generatedBy: 'Sarah Jenkins', date: '2026-02-28', size: '1.4 MB', type: 'PDF' },
  { id: 'REP-102', name: 'Monthly Freight Billing & Clearance Audit', category: 'Invoices', generatedBy: 'Marcus Sterling', date: '2026-02-27', size: '2.8 MB', type: 'PDF' },
  { id: 'REP-103', name: 'Aviation Hazmat & Port Duty Statement', category: 'Tax', generatedBy: 'David Kim', date: '2026-02-26', size: '940 KB', type: 'PDF' },
  { id: 'REP-104', name: 'Enterprise Top Tier DSO Analysis', category: 'Customers', generatedBy: 'Elena Rostova', date: '2026-02-24', size: '1.1 MB', type: 'PDF' },
  { id: 'REP-105', name: 'Chase Treasury Automated Clearing Ledger', category: 'Payments', generatedBy: 'System Auto-Batch', date: '2026-02-23', size: '3.4 MB', type: 'PDF' }
];

export const mockUsersList = [
  {
    id: 'USR-01',
    name: 'Sarah Jenkins',
    email: 's.jenkins@ups.com',
    role: 'Senior Finance Admin',
    department: 'Global Revenue & Billing Operations',
    lastLogin: 'Today, 10:45 AM',
    status: 'ACTIVE',
    permissions: ['Full Master Access', 'Invoice Approvals', 'ACH Settlement Execution', 'Report Generation', 'User Management']
  },
  {
    id: 'USR-02',
    name: 'Marcus Sterling',
    email: 'm.sterling@ups.com',
    role: 'Billing Operations Manager',
    department: 'Commercial Freight Logistics',
    lastLogin: 'Today, 09:15 AM',
    status: 'ACTIVE',
    permissions: ['Invoice Creation & Edit', 'Customer Management', 'Payment Reconciliations', 'Report Generation']
  },
  {
    id: 'USR-03',
    name: 'Elena Rostova',
    email: 'e.rostova@ups.com',
    role: 'Revenue Analyst',
    department: 'Financial Planning & Analysis',
    lastLogin: 'Yesterday, 04:30 PM',
    status: 'ACTIVE',
    permissions: ['Read-Only Analytics', 'Report Generation', 'Customer DSO Auditing']
  },
  {
    id: 'USR-04',
    name: 'David Kim',
    email: 'd.kim@ups.com',
    role: 'Compliance Officer',
    department: 'Regulatory & Trade Governance',
    lastLogin: 'Feb 26, 02:10 PM',
    status: 'ACTIVE',
    permissions: ['Audit Log Auditing', 'Tax Compliance Review', 'Security Policy Inspection']
  },
  {
    id: 'USR-05',
    name: 'Rachel Adams',
    email: 'r.adams@ups.com',
    role: 'Support Specialist',
    department: 'Enterprise Customer Success',
    lastLogin: 'Feb 22, 11:00 AM',
    status: 'INACTIVE',
    permissions: ['Customer Inquiries', 'Invoice Resend']
  }
];

export const mockAuditLogs = [
  {
    id: 'LOG-501',
    timestamp: '2026-02-28 10:45:12',
    user: 'Sarah Jenkins',
    action: 'INVOICE_STATUS_UPDATE',
    resource: 'INV-2026-0048 (Boeing)',
    details: 'Modified status from DRAFT to PENDING with Net 45 terms',
    ipAddress: '198.51.100.24',
    payload: { previous: { status: 'DRAFT' }, updated: { status: 'PENDING', amount: 14850.00 } }
  },
  {
    id: 'LOG-502',
    timestamp: '2026-02-28 09:20:04',
    user: 'System Automated Job',
    action: 'ACH_AUTO_SETTLEMENT',
    resource: 'TXN-9904 (Apple)',
    details: 'Initiated SEPA/ACH electronic clearance of $45,120.00',
    ipAddress: '10.0.4.12',
    payload: { gateway: 'Chase Treasury Link', batch: 'BATCH-INT-77123', amount: 45120.00 }
  },
  {
    id: 'LOG-503',
    timestamp: '2026-02-27 16:15:33',
    user: 'Marcus Sterling',
    action: 'CREDIT_LIMIT_ADJUSTMENT',
    resource: 'Pfizer Global Supply (CUST-001)',
    details: 'Increased revolving billing limit to $1,000,000.00',
    ipAddress: '198.51.100.89',
    payload: { previousLimit: 750000.00, newLimit: 1000000.00, approver: 'Marcus Sterling' }
  },
  {
    id: 'LOG-504',
    timestamp: '2026-02-27 14:02:19',
    user: 'Elena Rostova',
    action: 'REPORT_EXPORT',
    resource: 'Q1_2026_Executive_Summary.pdf',
    details: 'Generated and downloaded executive revenue pacing report',
    ipAddress: '198.51.100.45',
    payload: { reportType: 'PDF', records: 1284, size: '1.4 MB' }
  },
  {
    id: 'LOG-505',
    timestamp: '2026-02-26 11:30:55',
    user: 'David Kim',
    action: 'SECURITY_ROLE_CHANGE',
    resource: 'Elena Rostova (USR-03)',
    details: 'Added report export authorization to user profile',
    ipAddress: '198.51.100.12',
    payload: { granted: ['Report Generation'], revoked: [] }
  }
];

export const paymentOverviewStats = {
  totalSettledThisMonth: 2542400.00,
  monthlyGrowth: 11.4,
  methods: [
    { type: 'Automated ACH Direct Debit', percentage: 68.5, amount: 1741544.00, count: 864 },
    { type: 'SWIFT / Fedwire Transfer', percentage: 24.2, amount: 615260.80, count: 212 },
    { type: 'Corporate Purchasing Card', percentage: 7.3, amount: 185595.20, count: 66 }
  ],
  recentSettlements: [
    { id: 'SET-9901', customer: 'Pfizer Global Supply', amount: 34500.00, method: 'ACH', date: '2026-02-27', status: 'COMPLETED' },
    { id: 'SET-9902', customer: 'Boeing Aerospace', amount: 52100.00, method: 'WIRE', date: '2026-02-26', status: 'COMPLETED' },
    { id: 'SET-9903', customer: 'Tesla Gigafactory', amount: 18900.00, method: 'ACH', date: '2026-02-25', status: 'COMPLETED' },
    { id: 'SET-9904', customer: 'Apple Operations', amount: 41200.00, method: 'ACH', date: '2026-02-24', status: 'COMPLETED' }
  ]
};
