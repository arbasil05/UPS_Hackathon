export const customerProfile = {
  id: "CUST-98241",
  name: "Johnathan Sterling",
  email: "j.sterling@apexlogisticshub.com",
  phone: "+1 (404) 555-0198",
  companyName: "Apex Global Logistics LLC",
  accountNumber: "UPS-ACCT-88942-US",
  taxId: "US-84-9201948",
  billingAddress: {
    street: "550 Glenridge Connector, Suite 400",
    city: "Atlanta",
    state: "GA",
    zipCode: "30342",
    country: "United States"
  },
  paymentMethod: {
    type: "Corporate ACH Direct Debit",
    last4: "8492",
    bank: "JPMorgan Chase Enterprise",
    status: "Active & Verified"
  },
  billingTier: "Enterprise Platinum Commercial (Tier 1)"
};

export const initialInvoices = [
  {
    id: "INV-2026-0048",
    invoiceNumber: "INV-2026-0048",
    issueDate: "2026-02-24",
    dueDate: "2026-03-26",
    amount: 3450.00,
    status: "PENDING",
    description: "UPS Next Day Air - Express Freight Multi-Hub",
    paymentDate: null,
    items: [
      { trackingNumber: "1Z9999999999999901", service: "UPS Next Day Air Early", weight: "42 lbs", route: "ATL -> ORD", baseRate: 1850.00, fuelSurcharge: 185.00, total: 2035.00 },
      { trackingNumber: "1Z9999999999999902", service: "UPS Next Day Air Freight", weight: "120 lbs", route: "DFW -> JFK", baseRate: 1300.00, fuelSurcharge: 115.00, total: 1415.00 }
    ],
    tax: 0.00,
    subtotal: 3450.00
  },
  {
    id: "INV-2026-0047",
    invoiceNumber: "INV-2026-0047",
    issueDate: "2026-02-20",
    dueDate: "2026-03-22",
    amount: 6200.00,
    status: "PENDING",
    description: "UPS Worldwide Saver - APAC Tech Component Transit",
    paymentDate: null,
    items: [
      { trackingNumber: "1Z8888888888888801", service: "UPS Worldwide Expedited", weight: "350 lbs", route: "SFO -> NRT (Tokyo)", baseRate: 5400.00, fuelSurcharge: 480.00, customsFee: 320.00, total: 6200.00 }
    ],
    tax: 0.00,
    subtotal: 6200.00
  },
  {
    id: "INV-2026-0046",
    invoiceNumber: "INV-2026-0046",
    issueDate: "2026-02-15",
    dueDate: "2026-03-17",
    amount: 4600.00,
    status: "PENDING",
    description: "UPS Ground Commercial - Southeast Regional Fleet",
    paymentDate: null,
    items: [
      { trackingNumber: "1Z7777777777777701", service: "UPS Ground Commercial Multi-Piece", weight: "850 lbs", route: "ATL -> MIA / CLT / TPA", baseRate: 4100.00, fuelSurcharge: 500.00, total: 4600.00 }
    ],
    tax: 0.00,
    subtotal: 4600.00
  },
  {
    id: "INV-2026-0045",
    invoiceNumber: "INV-2026-0045",
    issueDate: "2026-01-12",
    dueDate: "2026-02-12",
    amount: 1980.00,
    status: "OVERDUE",
    description: "UPS 2nd Day Air - Medical Cold Chain Batch #41",
    paymentDate: null,
    items: [
      { trackingNumber: "1Z6666666666666601", service: "UPS Temperature True Cryo", weight: "18 lbs", route: "BOS -> SEA", baseRate: 1750.00, fuelSurcharge: 130.00, handling: 100.00, total: 1980.00 }
    ],
    tax: 0.00,
    subtotal: 1980.00
  },
  {
    id: "INV-2026-0044",
    invoiceNumber: "INV-2026-0044",
    issueDate: "2026-01-08",
    dueDate: "2026-02-08",
    amount: 1200.00,
    status: "OVERDUE",
    description: "UPS Standard Canada - Cross-Border Automotive Parts",
    paymentDate: null,
    items: [
      { trackingNumber: "1Z5555555555555501", service: "UPS Standard Trans-border", weight: "140 lbs", route: "DET -> YYZ (Toronto)", baseRate: 1050.00, customsBrokerage: 150.00, total: 1200.00 }
    ],
    tax: 0.00,
    subtotal: 1200.00
  },
  {
    id: "INV-2026-0043",
    invoiceNumber: "INV-2026-0043",
    issueDate: "2026-02-01",
    dueDate: "2026-03-03",
    amount: 5120.00,
    status: "PAID",
    description: "UPS Worldwide Express - London & Frankfurt Delivery",
    paymentDate: "2026-02-10",
    items: [
      { trackingNumber: "1Z4444444444444401", service: "UPS Worldwide Express Plus", weight: "95 lbs", route: "JFK -> LHR / FRA", baseRate: 4600.00, fuelSurcharge: 520.00, total: 5120.00 }
    ],
    tax: 0.00,
    subtotal: 5120.00
  },
  {
    id: "INV-2026-0042",
    invoiceNumber: "INV-2026-0042",
    issueDate: "2026-01-28",
    dueDate: "2026-02-28",
    amount: 3890.00,
    status: "PAID",
    description: "UPS Ground Commercial - East Coast Distribution Hub",
    paymentDate: "2026-02-14",
    items: [
      { trackingNumber: "1Z3333333333333301", service: "UPS Ground 100-Pack", weight: "620 lbs", route: "PHL -> RDU", baseRate: 3500.00, fuelSurcharge: 390.00, total: 3890.00 }
    ],
    tax: 0.00,
    subtotal: 3890.00
  },
  {
    id: "INV-2026-0041",
    invoiceNumber: "INV-2026-0041",
    issueDate: "2026-01-20",
    dueDate: "2026-02-20",
    amount: 7450.00,
    status: "PAID",
    description: "UPS Air Cargo Charter - Semiconductor Pallets",
    paymentDate: "2026-02-02",
    items: [
      { trackingNumber: "1Z2222222222222201", service: "UPS Air Cargo Priority", weight: "1,200 lbs", route: "AUS -> SJC", baseRate: 6800.00, fuelSurcharge: 650.00, total: 7450.00 }
    ],
    tax: 0.00,
    subtotal: 7450.00
  },
  {
    id: "INV-2026-0040",
    invoiceNumber: "INV-2026-0040",
    issueDate: "2026-01-15",
    dueDate: "2026-02-15",
    amount: 2840.00,
    status: "PAID",
    description: "UPS Next Day Air - Critical Defense Hardware",
    paymentDate: "2026-01-25",
    items: [
      { trackingNumber: "1Z1111111111111101", service: "UPS Next Day Air Secure", weight: "50 lbs", route: "IAD -> DEN", baseRate: 2500.00, fuelSurcharge: 340.00, total: 2840.00 }
    ],
    tax: 0.00,
    subtotal: 2840.00
  },
  {
    id: "INV-2026-0039",
    invoiceNumber: "INV-2026-0039",
    issueDate: "2026-01-10",
    dueDate: "2026-02-10",
    amount: 4150.00,
    status: "PAID",
    description: "UPS Ground Commercial - Midwest Fulfillment Restock",
    paymentDate: "2026-01-20",
    items: [
      { trackingNumber: "1Z0000000000000001", service: "UPS Ground Heavyweight", weight: "780 lbs", route: "IND -> MSP", baseRate: 3750.00, fuelSurcharge: 400.00, total: 4150.00 }
    ],
    tax: 0.00,
    subtotal: 4150.00
  },
  {
    id: "INV-2026-0038",
    invoiceNumber: "INV-2026-0038",
    issueDate: "2026-01-05",
    dueDate: "2026-02-05",
    amount: 3200.00,
    status: "PAID",
    description: "UPS Worldwide Saver - Zurich BioTech Deliveries",
    paymentDate: "2026-01-18",
    items: [
      { trackingNumber: "1Z9988776655443301", service: "UPS Worldwide Saver", weight: "30 lbs", route: "BOS -> ZRH", baseRate: 2900.00, fuelSurcharge: 300.00, total: 3200.00 }
    ],
    tax: 0.00,
    subtotal: 3200.00
  },
  {
    id: "INV-2026-0037",
    invoiceNumber: "INV-2026-0037",
    issueDate: "2025-12-28",
    dueDate: "2026-01-28",
    amount: 5800.00,
    status: "PAID",
    description: "UPS Next Day Air - Holiday Peak Express Shipping",
    paymentDate: "2026-01-10",
    items: [
      { trackingNumber: "1Z1234567890123401", service: "UPS Next Day Air Priority", weight: "210 lbs", route: "LAX -> JFK", baseRate: 5100.00, peakSurcharge: 700.00, total: 5800.00 }
    ],
    tax: 0.00,
    subtotal: 5800.00
  },
  {
    id: "INV-2026-0036",
    invoiceNumber: "INV-2026-0036",
    issueDate: "2025-12-22",
    dueDate: "2026-01-22",
    amount: 4900.00,
    status: "PAID",
    description: "UPS 2nd Day Air - Electronics Wholesale Distribution",
    paymentDate: "2026-01-05",
    items: [
      { trackingNumber: "1Z2345678901234501", service: "UPS 2nd Day Air Commercial", weight: "450 lbs", route: "SEA -> DFW", baseRate: 4400.00, fuelSurcharge: 500.00, total: 4900.00 }
    ],
    tax: 0.00,
    subtotal: 4900.00
  },
  {
    id: "INV-2026-0035",
    invoiceNumber: "INV-2026-0035",
    issueDate: "2025-12-18",
    dueDate: "2026-01-18",
    amount: 2750.00,
    status: "PAID",
    description: "UPS Ground Commercial - Retail Network Replenishment",
    paymentDate: "2025-12-30",
    items: [
      { trackingNumber: "1Z3456789012345601", service: "UPS Ground Multi-Package", weight: "380 lbs", route: "MEM -> BHM", baseRate: 2450.00, fuelSurcharge: 300.00, total: 2750.00 }
    ],
    tax: 0.00,
    subtotal: 2750.00
  },
  {
    id: "INV-2026-0034",
    invoiceNumber: "INV-2026-0034",
    issueDate: "2025-12-12",
    dueDate: "2026-01-12",
    amount: 6300.00,
    status: "PAID",
    description: "UPS Air Freight Direct - Industrial Turbine Spares",
    paymentDate: "2025-12-24",
    items: [
      { trackingNumber: "1Z4567890123456701", service: "UPS Air Freight Direct", weight: "1,450 lbs", route: "HOU -> PHL", baseRate: 5700.00, fuelSurcharge: 600.00, total: 6300.00 }
    ],
    tax: 0.00,
    subtotal: 6300.00
  },
  {
    id: "INV-2026-0033",
    invoiceNumber: "INV-2026-0033",
    issueDate: "2025-12-05",
    dueDate: "2026-01-05",
    amount: 3620.00,
    status: "PAID",
    description: "UPS Worldwide Expedited - Latin America Solar Gear",
    paymentDate: "2025-12-19",
    items: [
      { trackingNumber: "1Z5678901234567801", service: "UPS Worldwide Expedited", weight: "220 lbs", route: "MIA -> BOG (Bogota)", baseRate: 3200.00, fuelSurcharge: 420.00, total: 3620.00 }
    ],
    tax: 0.00,
    subtotal: 3620.00
  },
  {
    id: "INV-2026-0032",
    invoiceNumber: "INV-2026-0032",
    issueDate: "2025-11-28",
    dueDate: "2025-12-28",
    amount: 4100.00,
    status: "PAID",
    description: "UPS Ground Commercial - Northeast Transit Corridors",
    paymentDate: "2025-12-10",
    items: [
      { trackingNumber: "1Z6789012345678901", service: "UPS Ground Commercial", weight: "640 lbs", route: "EWR -> BOS", baseRate: 3700.00, fuelSurcharge: 400.00, total: 4100.00 }
    ],
    tax: 0.00,
    subtotal: 4100.00
  },
  {
    id: "INV-2026-0031",
    invoiceNumber: "INV-2026-0031",
    issueDate: "2025-11-20",
    dueDate: "2025-12-20",
    amount: 1850.00,
    status: "PAID",
    description: "UPS Next Day Air - Urgent Legal Documentation Parcels",
    paymentDate: "2025-12-01",
    items: [
      { trackingNumber: "1Z7890123456789001", service: "UPS Next Day Air Early AM", weight: "12 lbs", route: "DCA -> NYC", baseRate: 1650.00, fuelSurcharge: 200.00, total: 1850.00 }
    ],
    tax: 0.00,
    subtotal: 1850.00
  },
  {
    id: "INV-2026-0030",
    invoiceNumber: "INV-2026-0030",
    issueDate: "2025-11-15",
    dueDate: "2025-12-15",
    amount: 5200.00,
    status: "PAID",
    description: "UPS Worldwide Express - Singapore R&D Prototypes",
    paymentDate: "2025-11-25",
    items: [
      { trackingNumber: "1Z8901234567890101", service: "UPS Worldwide Express", weight: "110 lbs", route: "SJC -> SIN", baseRate: 4650.00, fuelSurcharge: 550.00, total: 5200.00 }
    ],
    tax: 0.00,
    subtotal: 5200.00
  },
  {
    id: "INV-2026-0029",
    invoiceNumber: "INV-2026-0029",
    issueDate: "2025-11-08",
    dueDate: "2025-12-08",
    amount: 2950.00,
    status: "PAID",
    description: "UPS 2nd Day Air - Medical Lab Consumables",
    paymentDate: "2025-11-18",
    items: [
      { trackingNumber: "1Z9012345678901201", service: "UPS 2nd Day Air", weight: "175 lbs", route: "RDU -> ATL", baseRate: 2650.00, fuelSurcharge: 300.00, total: 2950.00 }
    ],
    tax: 0.00,
    subtotal: 2950.00
  },
  {
    id: "INV-2026-0028",
    invoiceNumber: "INV-2026-0028",
    issueDate: "2025-11-01",
    dueDate: "2025-12-01",
    amount: 4700.00,
    status: "PAID",
    description: "UPS Ground Commercial - Great Lakes Logistics Run",
    paymentDate: "2025-11-12",
    items: [
      { trackingNumber: "1Z0123456789012301", service: "UPS Ground Commercial", weight: "890 lbs", route: "CLE -> CHI", baseRate: 4200.00, fuelSurcharge: 500.00, total: 4700.00 }
    ],
    tax: 0.00,
    subtotal: 4700.00
  },
  {
    id: "INV-2026-0027",
    invoiceNumber: "INV-2026-0027",
    issueDate: "2025-10-24",
    dueDate: "2025-11-24",
    amount: 3100.00,
    status: "PAID",
    description: "UPS Standard - Mexico Monterrey Manufacturing Line",
    paymentDate: "2025-11-05",
    items: [
      { trackingNumber: "1Z1122334455667701", service: "UPS Standard Crossborder", weight: "310 lbs", route: "SAT -> MTY", baseRate: 2750.00, customs: 350.00, total: 3100.00 }
    ],
    tax: 0.00,
    subtotal: 3100.00
  },
  {
    id: "INV-2026-0026",
    invoiceNumber: "INV-2026-0026",
    issueDate: "2025-10-18",
    dueDate: "2025-11-18",
    amount: 5450.00,
    status: "PAID",
    description: "UPS Next Day Air - Telecommunications Relay Hardware",
    paymentDate: "2025-10-30",
    items: [
      { trackingNumber: "1Z2233445566778801", service: "UPS Next Day Air", weight: "160 lbs", route: "DAL -> DEN", baseRate: 4900.00, fuelSurcharge: 550.00, total: 5450.00 }
    ],
    tax: 0.00,
    subtotal: 5450.00
  },
  {
    id: "INV-2026-0025",
    invoiceNumber: "INV-2026-0025",
    issueDate: "2025-10-10",
    dueDate: "2025-11-10",
    amount: 3800.00,
    status: "PAID",
    description: "UPS Ground Commercial - Pacific Coast Freight Route",
    paymentDate: "2025-10-22",
    items: [
      { trackingNumber: "1Z3344556677889901", service: "UPS Ground Commercial", weight: "520 lbs", route: "PDX -> OAK", baseRate: 3400.00, fuelSurcharge: 400.00, total: 3800.00 }
    ],
    tax: 0.00,
    subtotal: 3800.00
  },
  {
    id: "INV-2026-0024",
    invoiceNumber: "INV-2026-0024",
    issueDate: "2025-10-02",
    dueDate: "2025-11-02",
    amount: 6700.00,
    status: "PAID",
    description: "UPS Worldwide Saver - Munich Precision Sensors",
    paymentDate: "2025-10-14",
    items: [
      { trackingNumber: "1Z4455667788990001", service: "UPS Worldwide Saver", weight: "140 lbs", route: "ORD -> MUC", baseRate: 6000.00, fuelSurcharge: 700.00, total: 6700.00 }
    ],
    tax: 0.00,
    subtotal: 6700.00
  },
  {
    id: "INV-2026-0023",
    invoiceNumber: "INV-2026-0023",
    issueDate: "2025-09-26",
    dueDate: "2025-10-26",
    amount: 2400.00,
    status: "PAID",
    description: "UPS 2nd Day Air - High-Value Inventory Transfers",
    paymentDate: "2025-10-08",
    items: [
      { trackingNumber: "1Z5566778899001101", service: "UPS 2nd Day Air", weight: "80 lbs", route: "LAS -> PHX", baseRate: 2150.00, fuelSurcharge: 250.00, total: 2400.00 }
    ],
    tax: 0.00,
    subtotal: 2400.00
  },
  {
    id: "INV-2026-0022",
    invoiceNumber: "INV-2026-0022",
    issueDate: "2025-09-18",
    dueDate: "2025-10-18",
    amount: 4350.00,
    status: "PAID",
    description: "UPS Ground Commercial - Mid-Atlantic Multi-Depot",
    paymentDate: "2025-09-30",
    items: [
      { trackingNumber: "1Z6677889900112201", service: "UPS Ground", weight: "710 lbs", route: "BWI -> PIT", baseRate: 3900.00, fuelSurcharge: 450.00, total: 4350.00 }
    ],
    tax: 0.00,
    subtotal: 4350.00
  },
  {
    id: "INV-2026-0021",
    invoiceNumber: "INV-2026-0021",
    issueDate: "2025-09-10",
    dueDate: "2025-10-10",
    amount: 1950.00,
    status: "PAID",
    description: "UPS Next Day Air - Express Sample Biologics",
    paymentDate: "2025-09-22",
    items: [
      { trackingNumber: "1Z7788990011223301", service: "UPS Next Day Air", weight: "24 lbs", route: "MDW -> STL", baseRate: 1750.00, fuelSurcharge: 200.00, total: 1950.00 }
    ],
    tax: 0.00,
    subtotal: 1950.00
  },
  {
    id: "INV-2026-0020",
    invoiceNumber: "INV-2026-0020",
    issueDate: "2025-09-02",
    dueDate: "2025-10-02",
    amount: 5900.00,
    status: "PAID",
    description: "UPS Air Freight Direct - Aerospace Avionics Assemblies",
    paymentDate: "2025-09-14",
    items: [
      { trackingNumber: "1Z8899001122334401", service: "UPS Air Freight Direct", weight: "890 lbs", route: "SEA -> CHS", baseRate: 5300.00, fuelSurcharge: 600.00, total: 5900.00 }
    ],
    tax: 0.00,
    subtotal: 5900.00
  },
  {
    id: "INV-2026-0019",
    invoiceNumber: "INV-2026-0019",
    issueDate: "2025-08-25",
    dueDate: "2025-09-25",
    amount: 3350.00,
    status: "PAID",
    description: "UPS Worldwide Expedited - Sydney Marine Navigation",
    paymentDate: "2025-09-05",
    items: [
      { trackingNumber: "1Z9900112233445501", service: "UPS Worldwide Expedited", weight: "90 lbs", route: "LAX -> SYD", baseRate: 2950.00, fuelSurcharge: 400.00, total: 3350.00 }
    ],
    tax: 0.00,
    subtotal: 3350.00
  },
  {
    id: "INV-2026-0018",
    invoiceNumber: "INV-2026-0018",
    issueDate: "2025-08-16",
    dueDate: "2025-09-16",
    amount: 4100.00,
    status: "PAID",
    description: "UPS Ground Commercial - Texas Triangle Hub Deliveries",
    paymentDate: "2025-08-29",
    items: [
      { trackingNumber: "1Z0011223344556601", service: "UPS Ground Commercial", weight: "690 lbs", route: "DFW -> SAT / IAH", baseRate: 3700.00, fuelSurcharge: 400.00, total: 4100.00 }
    ],
    tax: 0.00,
    subtotal: 4100.00
  },
  {
    id: "INV-2026-0017",
    invoiceNumber: "INV-2026-0017",
    issueDate: "2025-08-08",
    dueDate: "2025-09-08",
    amount: 2600.00,
    status: "PAID",
    description: "UPS 2nd Day Air - Precision Laboratory Glassware",
    paymentDate: "2025-08-20",
    items: [
      { trackingNumber: "1Z1122334455667702", service: "UPS 2nd Day Air", weight: "120 lbs", route: "BOS -> MSP", baseRate: 2350.00, fuelSurcharge: 250.00, total: 2600.00 }
    ],
    tax: 0.00,
    subtotal: 2600.00
  },
  {
    id: "INV-2026-0016",
    invoiceNumber: "INV-2026-0016",
    issueDate: "2025-07-30",
    dueDate: "2025-08-30",
    amount: 5100.00,
    status: "PAID",
    description: "UPS Next Day Air - Server Rack Migration Units",
    paymentDate: "2025-08-11",
    items: [
      { trackingNumber: "1Z2233445566778802", service: "UPS Next Day Air Heavy", weight: "310 lbs", route: "IAD -> SFO", baseRate: 4600.00, fuelSurcharge: 500.00, total: 5100.00 }
    ],
    tax: 0.00,
    subtotal: 5100.00
  },
  {
    id: "INV-2026-0015",
    invoiceNumber: "INV-2026-0015",
    issueDate: "2025-07-22",
    dueDate: "2025-08-22",
    amount: 3750.00,
    status: "PAID",
    description: "UPS Ground Commercial - Ohio Valley Supply Runs",
    paymentDate: "2025-08-04",
    items: [
      { trackingNumber: "1Z3344556677889902", service: "UPS Ground Commercial", weight: "580 lbs", route: "CVG -> IND", baseRate: 3350.00, fuelSurcharge: 400.00, total: 3750.00 }
    ],
    tax: 0.00,
    subtotal: 3750.00
  },
  {
    id: "INV-2026-0014",
    invoiceNumber: "INV-2026-0014",
    issueDate: "2025-07-14",
    dueDate: "2025-08-14",
    amount: 4850.00,
    status: "PAID",
    description: "UPS Worldwide Saver - Paris Fashion Consignment",
    paymentDate: "2025-07-26",
    items: [
      { trackingNumber: "1Z4455667788990002", service: "UPS Worldwide Saver", weight: "190 lbs", route: "JFK -> CDG", baseRate: 4350.00, fuelSurcharge: 500.00, total: 4850.00 }
    ],
    tax: 0.00,
    subtotal: 4850.00
  },
  {
    id: "INV-2026-0013",
    invoiceNumber: "INV-2026-0013",
    issueDate: "2025-07-05",
    dueDate: "2025-08-05",
    amount: 2200.00,
    status: "PAID",
    description: "UPS Standard Canada - Vancouver Cross-Border",
    paymentDate: "2025-07-18",
    items: [
      { trackingNumber: "1Z5566778899001102", service: "UPS Standard Trans-border", weight: "240 lbs", route: "SEA -> YVR", baseRate: 1950.00, customs: 250.00, total: 2200.00 }
    ],
    tax: 0.00,
    subtotal: 2200.00
  },
  {
    id: "INV-2026-0012",
    invoiceNumber: "INV-2026-0012",
    issueDate: "2025-06-28",
    dueDate: "2025-07-28",
    amount: 6150.00,
    status: "PAID",
    description: "UPS Air Freight Direct - Energy Grid Transformer Kits",
    paymentDate: "2025-07-10",
    items: [
      { trackingNumber: "1Z6677889900112202", service: "UPS Air Freight", weight: "1,150 lbs", route: "IAH -> CLT", baseRate: 5500.00, fuelSurcharge: 650.00, total: 6150.00 }
    ],
    tax: 0.00,
    subtotal: 6150.00
  },
  {
    id: "INV-2026-0011",
    invoiceNumber: "INV-2026-0011",
    issueDate: "2025-06-19",
    dueDate: "2025-07-19",
    amount: 3400.00,
    status: "PAID",
    description: "UPS 2nd Day Air - High-Yield Solar Inverters",
    paymentDate: "2025-07-01",
    items: [
      { trackingNumber: "1Z7788990011223302", service: "UPS 2nd Day Air", weight: "290 lbs", route: "PHX -> DEN", baseRate: 3050.00, fuelSurcharge: 350.00, total: 3400.00 }
    ],
    tax: 0.00,
    subtotal: 3400.00
  },
  {
    id: "INV-2026-0010",
    invoiceNumber: "INV-2026-0010",
    issueDate: "2025-06-10",
    dueDate: "2025-07-10",
    amount: 4200.00,
    status: "PAID",
    description: "UPS Ground Commercial - Central Distribution Fleet",
    paymentDate: "2025-06-22",
    items: [
      { trackingNumber: "1Z8899001122334402", service: "UPS Ground Commercial", weight: "620 lbs", route: "MCI -> STL", baseRate: 3800.00, fuelSurcharge: 400.00, total: 4200.00 }
    ],
    tax: 0.00,
    subtotal: 4200.00
  },
  {
    id: "INV-2026-0009",
    invoiceNumber: "INV-2026-0009",
    issueDate: "2025-06-01",
    dueDate: "2025-07-01",
    amount: 2800.00,
    status: "PAID",
    description: "UPS Next Day Air - Financial Terminal Deployments",
    paymentDate: "2025-06-12",
    items: [
      { trackingNumber: "1Z9900112233445502", service: "UPS Next Day Air", weight: "45 lbs", route: "EWR -> CLT", baseRate: 2500.00, fuelSurcharge: 300.00, total: 2800.00 }
    ],
    tax: 0.00,
    subtotal: 2800.00
  },
  {
    id: "INV-2026-0008",
    invoiceNumber: "INV-2026-0008",
    issueDate: "2025-05-22",
    dueDate: "2025-06-22",
    amount: 5300.00,
    status: "PAID",
    description: "UPS Worldwide Saver - Milan Precision Machinery",
    paymentDate: "2025-06-05",
    items: [
      { trackingNumber: "1Z0011223344556602", service: "UPS Worldwide Saver", weight: "160 lbs", route: "ORD -> MXP", baseRate: 4750.00, fuelSurcharge: 550.00, total: 5300.00 }
    ],
    tax: 0.00,
    subtotal: 5300.00
  },
  {
    id: "INV-2026-0007",
    invoiceNumber: "INV-2026-0007",
    issueDate: "2025-05-14",
    dueDate: "2025-06-14",
    amount: 3950.00,
    status: "PAID",
    description: "UPS Ground Commercial - Southern California Freight",
    paymentDate: "2025-05-26",
    items: [
      { trackingNumber: "1Z1122334455667703", service: "UPS Ground Commercial", weight: "590 lbs", route: "ONT -> SAN", baseRate: 3550.00, fuelSurcharge: 400.00, total: 3950.00 }
    ],
    tax: 0.00,
    subtotal: 3950.00
  },
  {
    id: "INV-2026-0006",
    invoiceNumber: "INV-2026-0006",
    issueDate: "2025-05-05",
    dueDate: "2025-06-05",
    amount: 1900.00,
    status: "PAID",
    description: "UPS 2nd Day Air - Medical Robotics Sensor Modules",
    paymentDate: "2025-05-18",
    items: [
      { trackingNumber: "1Z2233445566778803", service: "UPS 2nd Day Air", weight: "35 lbs", route: "SJC -> SAN", baseRate: 1700.00, fuelSurcharge: 200.00, total: 1900.00 }
    ],
    tax: 0.00,
    subtotal: 1900.00
  },
  {
    id: "INV-2026-0005",
    invoiceNumber: "INV-2026-0005",
    issueDate: "2025-04-26",
    dueDate: "2025-05-26",
    amount: 4750.00,
    status: "PAID",
    description: "UPS Next Day Air - Aircraft Structural Components",
    paymentDate: "2025-05-08",
    items: [
      { trackingNumber: "1Z3344556677889903", service: "UPS Next Day Air Heavy", weight: "210 lbs", route: "MIA -> ATL", baseRate: 4250.00, fuelSurcharge: 500.00, total: 4750.00 }
    ],
    tax: 0.00,
    subtotal: 4750.00
  },
  {
    id: "INV-2026-0004",
    invoiceNumber: "INV-2026-0004",
    issueDate: "2025-04-18",
    dueDate: "2025-05-18",
    amount: 3600.00,
    status: "PAID",
    description: "UPS Ground Commercial - Pacific Northwest Distribution",
    paymentDate: "2025-04-30",
    items: [
      { trackingNumber: "1Z4455667788990003", service: "UPS Ground Commercial", weight: "480 lbs", route: "BFI -> PDX", baseRate: 3200.00, fuelSurcharge: 400.00, total: 3600.00 }
    ],
    tax: 0.00,
    subtotal: 3600.00
  },
  {
    id: "INV-2026-0003",
    invoiceNumber: "INV-2026-0003",
    issueDate: "2025-04-09",
    dueDate: "2025-05-09",
    amount: 5850.00,
    status: "PAID",
    description: "UPS Air Freight Direct - Industrial Robotic Arms",
    paymentDate: "2025-04-22",
    items: [
      { trackingNumber: "1Z5566778899001103", service: "UPS Air Freight Direct", weight: "980 lbs", route: "DTW -> ATL", baseRate: 5250.00, fuelSurcharge: 600.00, total: 5850.00 }
    ],
    tax: 0.00,
    subtotal: 5850.00
  },
  {
    id: "INV-2026-0002",
    invoiceNumber: "INV-2026-0002",
    issueDate: "2025-03-30",
    dueDate: "2025-04-30",
    amount: 2650.00,
    status: "PAID",
    description: "UPS 2nd Day Air - High-Bandwidth Networking Gear",
    paymentDate: "2025-04-12",
    items: [
      { trackingNumber: "1Z6677889900112203", service: "UPS 2nd Day Air", weight: "95 lbs", route: "AUS -> DEN", baseRate: 2350.00, fuelSurcharge: 300.00, total: 2650.00 }
    ],
    tax: 0.00,
    subtotal: 2650.00
  },
  {
    id: "INV-2026-0001",
    invoiceNumber: "INV-2026-0001",
    issueDate: "2025-03-20",
    dueDate: "2025-04-20",
    amount: 4300.00,
    status: "PAID",
    description: "UPS Ground Commercial - Southeast Multi-Hub Spring Route",
    paymentDate: "2025-04-02",
    items: [
      { trackingNumber: "1Z7788990011223303", service: "UPS Ground Commercial", weight: "740 lbs", route: "ATL -> MCO", baseRate: 3850.00, fuelSurcharge: 450.00, total: 4300.00 }
    ],
    tax: 0.00,
    subtotal: 4300.00
  }
];
