import { PrismaClient, Role, CustomerType, CustomerStatus, MovementType, ChallanStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

declare const process: {
  exit(code?: number): never;
};

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Mini ERP + CRM Database...');

  // Clean existing data
  await prisma.challanItem.deleteMany();
  await prisma.challan.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.customer.deleteMany();
  await prisma.user.deleteMany();

  // 1. Seed Users
  const passwordHashAdmin = await bcrypt.hash('Admin@123', 10);
  const passwordHashSales = await bcrypt.hash('Sales@123', 10);
  const passwordHashWarehouse = await bcrypt.hash('Warehouse@123', 10);
  const passwordHashAccounts = await bcrypt.hash('Accounts@123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'System Admin',
      email: 'admin@example.com',
      password: passwordHashAdmin,
      role: Role.ADMIN,
    },
  });

  const salesUser = await prisma.user.create({
    data: {
      name: 'Sarah Sales Manager',
      email: 'sales@example.com',
      password: passwordHashSales,
      role: Role.SALES,
    },
  });

  const warehouseUser = await prisma.user.create({
    data: {
      name: 'Will Warehouse Manager',
      email: 'warehouse@example.com',
      password: passwordHashWarehouse,
      role: Role.WAREHOUSE,
    },
  });

const accountsUser = await prisma.user.create({
  data: {
    name: 'Alex Accounts Specialist',
    email: 'accounts@example.com',
    password: passwordHashAccounts,
    role: Role.ACCOUNTS,
  },
});

  console.log('Users seeded successfully.');

  // 2. Seed Customers
  const customersData = [
    {
      name: 'Rajesh Kumar',
      mobile: '9876543210',
      email: 'rajesh@apexdistributors.com',
      businessName: 'Apex Wholesale & Distributors',
      gstNumber: '27AAACA1234A1Z5',
      customerType: CustomerType.DISTRIBUTOR,
      address: '102 Industrial Estate, Andheri East, Mumbai, Maharashtra 400069',
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date('2026-08-15'),
      notes: 'Interested in bulk orders of industrial safety gear.',
    },
    {
      name: 'Anita Sharma',
      mobile: '9812345678',
      email: 'anita@sharmatraders.in',
      businessName: 'Sharma General Traders',
      gstNumber: '07BBBCA5678B1Z2',
      customerType: CustomerType.WHOLESALE,
      address: '45 Connaught Place, New Delhi 110001',
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date('2026-08-20'),
      notes: 'Monthly bulk buyer of packaging tape and plastic wraps.',
    },
    {
      name: 'Vikram Patel',
      mobile: '9723456789',
      email: 'vikram@gujaratparts.com',
      businessName: 'Gujarat Auto Spares & Hardware',
      gstNumber: '24CCCCA9012C1Z8',
      customerType: CustomerType.DISTRIBUTOR,
      address: 'GIDC Phase III, Vatva, Ahmedabad, Gujarat 382445',
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date('2026-08-12'),
      notes: 'Discussed credit terms expansion to 45 days.',
    },
    {
      name: 'Sunil Rao',
      mobile: '9988776655',
      email: 'sunil@deccanretail.com',
      businessName: 'Deccan Retail Stores',
      gstNumber: '36DDDDA3456D1Z1',
      customerType: CustomerType.RETAIL,
      address: '8-2-120 Jubilee Hills, Hyderabad, Telangana 500033',
      status: CustomerStatus.LEAD,
      followUpDate: new Date('2026-08-10'),
      notes: 'Sent product catalogue and price sheet. Waiting for first sample order.',
    },
    {
      name: 'Meena Pillai',
      mobile: '9445566778',
      email: 'meena@keralasupplies.org',
      businessName: 'Kerala Logistics & Supplies',
      gstNumber: '32EEEEA7890E1Z4',
      customerType: CustomerType.WHOLESALE,
      address: 'MG Road, Ernakulam, Kochi, Kerala 682016',
      status: CustomerStatus.ACTIVE,
      followUpDate: null,
      notes: 'Regular prompt payer.',
    },
    {
      name: 'Rohan Gupta',
      mobile: '9311223344',
      email: 'rohan@guptaenterprises.com',
      businessName: 'Gupta Enterprises',
      gstNumber: '09FFFFA1122F1Z9',
      customerType: CustomerType.RETAIL,
      address: '12 Sector 18, Noida, Uttar Pradesh 201301',
      status: CustomerStatus.INACTIVE,
      followUpDate: null,
      notes: 'Account suspended due to pending overdue payment.',
    },
    {
      name: 'Pooja Mehta',
      mobile: '9554433221',
      email: 'pooja@mehta hardware.in',
      businessName: 'Mehta Hardware Mart',
      gstNumber: '27GGGGA9988G1Z3',
      customerType: CustomerType.WHOLESALE,
      address: 'Lamington Road, Grant Road, Mumbai 400007',
      status: CustomerStatus.LEAD,
      followUpDate: new Date('2026-08-18'),
      notes: 'Requested quotation for 500 units of heavy duty fasteners.',
    },
    {
      name: 'Karan Singh',
      mobile: '9112233445',
      email: 'karan@punjabdistributors.com',
      businessName: 'Punjab Mega Distributors',
      gstNumber: '03HHHHA4455H1Z7',
      customerType: CustomerType.DISTRIBUTOR,
      address: 'GT Road, Ludhiana, Punjab 141003',
      status: CustomerStatus.ACTIVE,
      followUpDate: new Date('2026-08-25'),
      notes: 'Major regional distributor for North India.',
    },
  ];

  const createdCustomers = [];
  for (const c of customersData) {
    const cust = await prisma.customer.create({ data: c });
    createdCustomers.push(cust);
  }
  console.log(`${createdCustomers.length} Customers seeded successfully.`);

  // 3. Seed Products
  const productsData = [
    { name: 'Industrial Safety Helmet - Yellow', sku: 'SKU-SAF-001', category: 'Safety Equipment', unitPrice: 450.0, currentStock: 120, minimumStock: 25, warehouseLocation: 'Rack A-01' },
    { name: 'Heavy Duty Work Gloves (Pair)', sku: 'SKU-SAF-002', category: 'Safety Equipment', unitPrice: 120.0, currentStock: 8, minimumStock: 30, warehouseLocation: 'Rack A-02' }, // Low stock!
    { name: 'High-Visibility Reflective Vest', sku: 'SKU-SAF-003', category: 'Safety Equipment', unitPrice: 280.0, currentStock: 85, minimumStock: 20, warehouseLocation: 'Rack A-03' },
    { name: 'Stainless Steel Bolt Set M10 (Box of 100)', sku: 'SKU-HDW-101', category: 'Hardware & Fasteners', unitPrice: 850.0, currentStock: 45, minimumStock: 15, warehouseLocation: 'Rack B-12' },
    { name: 'Brass Threaded Rod 1 Meter', sku: 'SKU-HDW-102', category: 'Hardware & Fasteners', unitPrice: 320.0, currentStock: 5, minimumStock: 20, warehouseLocation: 'Rack B-14' }, // Low stock!
    { name: 'Industrial Polycarbonate Goggles', sku: 'SKU-SAF-004', category: 'Safety Equipment', unitPrice: 190.0, currentStock: 200, minimumStock: 50, warehouseLocation: 'Rack A-04' },
    { name: 'Heavy Duty Cardboard Shipping Boxes (Pack of 25)', sku: 'SKU-PKG-201', category: 'Packaging Supplies', unitPrice: 650.0, currentStock: 60, minimumStock: 20, warehouseLocation: 'Zone C-01' },
    { name: 'Clear Packaging Stretch Film 500mm', sku: 'SKU-PKG-202', category: 'Packaging Supplies', unitPrice: 420.0, currentStock: 4, minimumStock: 15, warehouseLocation: 'Zone C-03' }, // Low stock!
    { name: 'Acrylic Bubble Wrap Roll (100m)', sku: 'SKU-PKG-203', category: 'Packaging Supplies', unitPrice: 950.0, currentStock: 35, minimumStock: 10, warehouseLocation: 'Zone C-05' },
    { name: 'Digital Multimeter Pro 1000V', sku: 'SKU-ELE-301', category: 'Electronics & Tools', unitPrice: 1850.0, currentStock: 28, minimumStock: 10, warehouseLocation: 'Cabinet E-01' },
    { name: 'Automatic Wire Stripper & Crimper', sku: 'SKU-ELE-302', category: 'Electronics & Tools', unitPrice: 750.0, currentStock: 50, minimumStock: 15, warehouseLocation: 'Cabinet E-02' },
    { name: 'Insulated Screwdriver Set (6 Piece)', sku: 'SKU-ELE-303', category: 'Electronics & Tools', unitPrice: 490.0, currentStock: 3, minimumStock: 12, warehouseLocation: 'Cabinet E-04' }, // Low stock!
    { name: 'Pneumatic Impact Wrench 1/2 Inch', sku: 'SKU-TLS-401', category: 'Tools & Machinery', unitPrice: 4200.0, currentStock: 14, minimumStock: 5, warehouseLocation: 'Zone D-02' },
    { name: 'Industrial Spray Paint - Matte Black (400ml)', sku: 'SKU-CHM-501', category: 'Chemicals & Paints', unitPrice: 240.0, currentStock: 150, minimumStock: 40, warehouseLocation: 'Hazmat Vault H-1' },
    { name: 'Anti-Rust Lubricant Spray 500ml', sku: 'SKU-CHM-502', category: 'Chemicals & Paints', unitPrice: 310.0, currentStock: 90, minimumStock: 25, warehouseLocation: 'Hazmat Vault H-2' },
  ];

  const createdProducts = [];
  for (const p of productsData) {
    const prod = await prisma.product.create({ data: p });
    createdProducts.push(prod);
  }
  console.log(`${createdProducts.length} Products seeded successfully.`);

  // 4. Seed Stock Movements
  const stockMovementsData = [
    { productId: createdProducts[0].id, quantity: 150, type: MovementType.IN, reason: 'Initial Inventory Purchase Order PO-9001', createdBy: warehouseUser.id },
    { productId: createdProducts[0].id, quantity: 30, type: MovementType.OUT, reason: 'Dispatched to Apex Wholesale', createdBy: warehouseUser.id },
    { productId: createdProducts[1].id, quantity: 50, type: MovementType.IN, reason: 'Initial Inventory Purchase Order PO-9001', createdBy: warehouseUser.id },
    { productId: createdProducts[1].id, quantity: 42, type: MovementType.OUT, reason: 'Sales Order Fulfillment', createdBy: warehouseUser.id },
    { productId: createdProducts[3].id, quantity: 60, type: MovementType.IN, reason: 'Stock Replenishment', createdBy: adminUser.id },
    { productId: createdProducts[3].id, quantity: 15, type: MovementType.OUT, reason: 'Sample Kit Dispatch', createdBy: warehouseUser.id },
    { productId: createdProducts[6].id, quantity: 100, type: MovementType.IN, reason: 'Bulk Supplier Delivery', createdBy: warehouseUser.id },
    { productId: createdProducts[6].id, quantity: 40, type: MovementType.OUT, reason: 'Challan Dispatch CH-2026-0001', createdBy: salesUser.id },
  ];

  for (const sm of stockMovementsData) {
    await prisma.stockMovement.create({ data: sm });
  }
  console.log('Stock Movements seeded successfully.');

  // 5. Seed Challans (Confirmed & Draft)
  // Challan 1: CONFIRMED
  const challan1 = await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0001',
      customerId: createdCustomers[0].id,
      totalQuantity: 40,
      status: ChallanStatus.CONFIRMED,
      createdBy: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[0].id,
            productNameSnapshot: createdProducts[0].name,
            skuSnapshot: createdProducts[0].sku,
            priceSnapshot: createdProducts[0].unitPrice,
            quantity: 30,
          },
          {
            productId: createdProducts[3].id,
            productNameSnapshot: createdProducts[3].name,
            skuSnapshot: createdProducts[3].sku,
            priceSnapshot: createdProducts[3].unitPrice,
            quantity: 10,
          },
        ],
      },
    },
  });

  // Challan 2: CONFIRMED
  const challan2 = await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0002',
      customerId: createdCustomers[1].id,
      totalQuantity: 25,
      status: ChallanStatus.CONFIRMED,
      createdBy: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[6].id,
            productNameSnapshot: createdProducts[6].name,
            skuSnapshot: createdProducts[6].sku,
            priceSnapshot: createdProducts[6].unitPrice,
            quantity: 25,
          },
        ],
      },
    },
  });

  // Challan 3: DRAFT
  const challan3 = await prisma.challan.create({
    data: {
      challanNumber: 'CH-2026-0003',
      customerId: createdCustomers[2].id,
      totalQuantity: 15,
      status: ChallanStatus.DRAFT,
      createdBy: salesUser.id,
      items: {
        create: [
          {
            productId: createdProducts[2].id,
            productNameSnapshot: createdProducts[2].name,
            skuSnapshot: createdProducts[2].sku,
            priceSnapshot: createdProducts[2].unitPrice,
            quantity: 10,
          },
          {
            productId: createdProducts[9].id,
            productNameSnapshot: createdProducts[9].name,
            skuSnapshot: createdProducts[9].sku,
            priceSnapshot: createdProducts[9].unitPrice,
            quantity: 5,
          },
        ],
      },
    },
  });

  console.log('Challans seeded successfully.');
  console.log('Mini ERP + CRM Database Seeding Completed!');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
