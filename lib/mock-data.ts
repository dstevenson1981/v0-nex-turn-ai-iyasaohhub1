export type OrderStatus =
  | "in_transit"
  | "delivered"
  | "lost"
  | "delivered_damaged"
  | "outside_return_window"
  | "final_sale";

export type OrderItem = {
  sku: string;
  name: string;
  size: string;
  price: number;
  image: string;
  finalSale?: boolean;
};

export type Shipment = {
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  lastEvent: string;
  deliveredAt?: string;
};

export type Order = {
  orderNumber: string;
  email: string;
  placedAt: string;
  status: OrderStatus;
  returnEligibleUntil?: string;
  finalSale?: boolean;
  items: OrderItem[];
  shipment: Shipment;
};

export const TRAINING_TODAY = "2026-05-03";
export const SUPPORT_EMAIL = "support@northwind.example";
export const BRAND_NAME = "Northwind Apparel";

export const orders: Order[] = [
  {
    orderNumber: "NW-1001",
    email: "mia@example.com",
    placedAt: "2026-04-20",
    status: "in_transit",
    returnEligibleUntil: "2026-05-20",
    items: [
      {
        sku: "TEE-BLK-M",
        name: "Black Everyday Tee",
        size: "M",
        price: 35,
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "UPS",
      trackingNumber: "1Z999NW1001",
      estimatedDelivery: "2026-05-05",
      lastEvent: "Out for delivery - Miami, FL",
    },
  },
  {
    orderNumber: "NW-1002",
    email: "rowan@example.com",
    placedAt: "2026-04-12",
    status: "delivered",
    returnEligibleUntil: "2026-05-12",
    items: [
      {
        sku: "HOOD-GRY-L",
        name: "Cloud Fleece Hoodie",
        size: "L",
        price: 88,
        image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=256&q=80",
      },
      {
        sku: "CAP-NVY-OS",
        name: "Northwind Cap",
        size: "OS",
        price: 28,
        image: "https://images.unsplash.com/photo-1521369909029-2afed882baee?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "FedEx",
      trackingNumber: "7822NW1002",
      estimatedDelivery: "2026-04-18",
      deliveredAt: "2026-04-18",
      lastEvent: "Delivered - Austin, TX",
    },
  },
  {
    orderNumber: "NW-1003",
    email: "samira@example.com",
    placedAt: "2026-04-04",
    status: "lost",
    returnEligibleUntil: "2026-05-04",
    items: [
      {
        sku: "JKT-OLV-S",
        name: "Trail Shell Jacket",
        size: "S",
        price: 142,
        image: "https://images.unsplash.com/photo-1548126032-079a0fb0099d?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "USPS",
      trackingNumber: "9400NW1003",
      estimatedDelivery: "2026-04-16",
      lastEvent: "In transit, arriving late - Denver, CO",
    },
  },
  {
    orderNumber: "NW-1004",
    email: "diego@example.com",
    placedAt: "2026-04-25",
    status: "delivered_damaged",
    returnEligibleUntil: "2026-05-25",
    items: [
      {
        sku: "DEN-LGT-32",
        name: "Straight Denim",
        size: "32",
        price: 96,
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "UPS",
      trackingNumber: "1Z999NW1004",
      estimatedDelivery: "2026-04-30",
      deliveredAt: "2026-04-29",
      lastEvent: "Delivered - Phoenix, AZ",
    },
  },
  {
    orderNumber: "NW-1005",
    email: "nora@example.com",
    placedAt: "2026-02-28",
    status: "outside_return_window",
    returnEligibleUntil: "2026-03-30",
    items: [
      {
        sku: "DRS-RST-M",
        name: "Ribbed Midi Dress",
        size: "M",
        price: 118,
        image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "FedEx",
      trackingNumber: "7822NW1005",
      estimatedDelivery: "2026-03-05",
      deliveredAt: "2026-03-04",
      lastEvent: "Delivered - Portland, OR",
    },
  },
  {
    orderNumber: "NW-1006",
    email: "oliver@example.com",
    placedAt: "2026-04-14",
    status: "final_sale",
    finalSale: true,
    returnEligibleUntil: "2026-05-14",
    items: [
      {
        sku: "SNEAK-WHT-9",
        name: "Archive Runner",
        size: "9",
        price: 64,
        finalSale: true,
        image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "UPS",
      trackingNumber: "1Z999NW1006",
      estimatedDelivery: "2026-04-20",
      deliveredAt: "2026-04-19",
      lastEvent: "Delivered - Chicago, IL",
    },
  },
  {
    orderNumber: "NW-1007",
    email: "ava@example.com",
    placedAt: "2026-04-29",
    status: "in_transit",
    returnEligibleUntil: "2026-05-29",
    items: [
      {
        sku: "BAG-TAN-OS",
        name: "Canvas Weekender",
        size: "OS",
        price: 132,
        image: "https://images.unsplash.com/photo-1547949003-9792a18a2601?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "DHL",
      trackingNumber: "JD014NW1007",
      estimatedDelivery: "2026-05-07",
      lastEvent: "Departed facility - Cincinnati, OH",
    },
  },
  {
    orderNumber: "NW-1008",
    email: "liam@example.com",
    placedAt: "2026-04-08",
    status: "delivered",
    returnEligibleUntil: "2026-05-08",
    items: [
      {
        sku: "POLO-GRN-XL",
        name: "Pique Polo",
        size: "XL",
        price: 52,
        image: "https://images.unsplash.com/photo-1586363104862-3a5e2ab60d99?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "USPS",
      trackingNumber: "9400NW1008",
      estimatedDelivery: "2026-04-13",
      deliveredAt: "2026-04-13",
      lastEvent: "Delivered - Boston, MA",
    },
  },
  {
    orderNumber: "NW-1009",
    email: "zoe@example.com",
    placedAt: "2026-04-18",
    status: "delivered_damaged",
    returnEligibleUntil: "2026-05-18",
    items: [
      {
        sku: "SWT-PNK-S",
        name: "Soft Knit Sweater",
        size: "S",
        price: 78,
        image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "FedEx",
      trackingNumber: "7822NW1009",
      estimatedDelivery: "2026-04-23",
      deliveredAt: "2026-04-22",
      lastEvent: "Delivered - Seattle, WA",
    },
  },
  {
    orderNumber: "NW-1010",
    email: "imani@example.com",
    placedAt: "2026-04-27",
    status: "delivered",
    returnEligibleUntil: "2026-05-27",
    items: [
      {
        sku: "TEE-WHT-S",
        name: "White Everyday Tee",
        size: "S",
        price: 35,
        image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=256&q=80",
      },
      {
        sku: "TEE-WHT-M",
        name: "White Everyday Tee",
        size: "M",
        price: 35,
        image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=256&q=80",
      },
    ],
    shipment: {
      carrier: "UPS",
      trackingNumber: "1Z999NW1010",
      estimatedDelivery: "2026-05-02",
      deliveredAt: "2026-05-01",
      lastEvent: "Delivered - Atlanta, GA",
    },
  },
];
