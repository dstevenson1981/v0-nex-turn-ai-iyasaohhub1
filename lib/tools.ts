import { TRAINING_TODAY, orders, type Order } from "./mock-data";

export type ToolErrorCode =
  | "order_not_found"
  | "return_window_expired"
  | "final_sale"
  | "item_not_found"
  | "not_delivered"
  | "replacement_not_allowed";

export type ToolResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: ToolErrorCode; message: string } };

export type ToolResult =
  | ToolResponse<TrackingResult>
  | ToolResponse<ReturnResult>
  | ToolResponse<ExchangeResult>
  | ToolResponse<ReplacementResult>;

export type TrackingResult = {
  orderNumber: string;
  status: Order["status"];
  placedAt: string;
  items: Order["items"];
  shipment: Order["shipment"];
  returnEligibleUntil: string;
  finalSale: boolean;
};

export type ReturnResult = {
  orderNumber: string;
  sku: string;
  labelUrl: string;
  refundEstimate: number;
  refundTiming: string;
};

export type ExchangeResult = {
  orderNumber: string;
  sku: string;
  oldSize: string;
  newSize: string;
  confirmationNumber: string;
  shipsBy: string;
};

export type ReplacementResult = {
  orderNumber: string;
  sku: string;
  confirmationNumber: string;
  replacementEta: string;
  note: string;
};

const SUPPORT_EMAIL = "support@northwind.example";

function normalize(value: string) {
  return value.trim().toLowerCase();
}

function findOrder(orderNumber: string) {
  return orders.find((order) => normalize(order.orderNumber) === normalize(orderNumber));
}

function findVerifiedOrder(orderNumber: string, email?: string): ToolResponse<Order> {
  const order = findOrder(orderNumber);

  if (!order || (email && normalize(order.email) !== normalize(email))) {
    return {
      ok: false,
      error: {
        code: "order_not_found",
        message:
          "I could not find an order with that order number and email. Please double-check both values or email support@northwind.example.",
      },
    };
  }

  return { ok: true, data: order };
}

function findItem(order: Order, sku: string) {
  return order.items.find((item) => normalize(item.sku) === normalize(sku));
}

function isReturnEligible(order: Order) {
  return Boolean(order.returnEligibleUntil && order.returnEligibleUntil >= TRAINING_TODAY);
}

export function lookupOrder(orderNumber: string, email: string): ToolResponse<TrackingResult> {
  const result = findVerifiedOrder(orderNumber, email);

  if (!result.ok) {
    return result;
  }

  const order = result.data;

  return {
    ok: true,
    data: {
      orderNumber: order.orderNumber,
      status: order.status,
      placedAt: order.placedAt,
      items: order.items,
      shipment: order.shipment,
      returnEligibleUntil: order.returnEligibleUntil,
      finalSale: Boolean(order.finalSale),
    },
  };
}

export function startReturn(
  orderNumber: string,
  sku: string,
  reason: string,
): ToolResponse<ReturnResult> {
  const result = findVerifiedOrder(orderNumber);

  if (!result.ok) {
    return result;
  }

  const order = result.data;
  const item = findItem(order, sku);

  if (!item) {
    return {
      ok: false,
      error: {
        code: "item_not_found",
        message: "I found the order, but not that item. Please check the SKU and try again.",
      },
    };
  }

  if (order.finalSale || item.finalSale) {
    return {
      ok: false,
      error: {
        code: "final_sale",
        message: `That item is final sale, so I cannot start a return. Please email ${SUPPORT_EMAIL} if you still need help.`,
      },
    };
  }

  if (!isReturnEligible(order)) {
    return {
      ok: false,
      error: {
        code: "return_window_expired",
        message: `This order is outside Northwind's 30-day return window. Please email ${SUPPORT_EMAIL} and a human can review it.`,
      },
    };
  }

  if (order.status !== "delivered" && order.status !== "delivered_damaged") {
    return {
      ok: false,
      error: {
        code: "not_delivered",
        message: "Returns can start once an order has been delivered. I can help track this order instead.",
      },
    };
  }

  const refundEstimate = Math.max(item.price - 5, 0);

  return {
    ok: true,
    data: {
      orderNumber: order.orderNumber,
      sku: item.sku,
      labelUrl: `https://northwind.example/labels/${order.orderNumber}-${item.sku}.pdf?reason=${encodeURIComponent(reason)}`,
      refundEstimate,
      refundTiming: "Refunds are issued 3-5 business days after the carrier scans your return.",
    },
  };
}

export function startExchange(
  orderNumber: string,
  sku: string,
  newSize: string,
): ToolResponse<ExchangeResult> {
  const result = findVerifiedOrder(orderNumber);

  if (!result.ok) {
    return result;
  }

  const order = result.data;
  const item = findItem(order, sku);

  if (!item) {
    return {
      ok: false,
      error: {
        code: "item_not_found",
        message: "I found the order, but not that item. Please check the SKU and try again.",
      },
    };
  }

  if (order.finalSale || item.finalSale) {
    return {
      ok: false,
      error: {
        code: "final_sale",
        message: `That item is final sale, so I cannot exchange it. Please email ${SUPPORT_EMAIL} if you still need help.`,
      },
    };
  }

  if (!isReturnEligible(order)) {
    return {
      ok: false,
      error: {
        code: "return_window_expired",
        message: `This order is outside Northwind's 30-day exchange window. Please email ${SUPPORT_EMAIL} and a human can review it.`,
      },
    };
  }

  if (order.status !== "delivered" && order.status !== "delivered_damaged") {
    return {
      ok: false,
      error: {
        code: "not_delivered",
        message: "Exchanges can start once an order has been delivered. I can help track this order instead.",
      },
    };
  }

  return {
    ok: true,
    data: {
      orderNumber: order.orderNumber,
      sku: item.sku,
      oldSize: item.size,
      newSize: newSize.toUpperCase(),
      confirmationNumber: `EX-${order.orderNumber.replace("NW-", "")}-${newSize.toUpperCase()}`,
      shipsBy: "2 business days after we receive the original item.",
    },
  };
}

export function approveReplacement(
  orderNumber: string,
  sku: string,
  reason: string,
): ToolResponse<ReplacementResult> {
  const result = findVerifiedOrder(orderNumber);

  if (!result.ok) {
    return result;
  }

  const order = result.data;
  const item = findItem(order, sku);

  if (!item) {
    return {
      ok: false,
      error: {
        code: "item_not_found",
        message: "I found the order, but not that item. Please check the SKU and try again.",
      },
    };
  }

  if (order.finalSale || item.finalSale) {
    return {
      ok: false,
      error: {
        code: "replacement_not_allowed",
        message: `This final-sale item needs a human review before replacement. Please email ${SUPPORT_EMAIL} with your photo.`,
      },
    };
  }

  if (order.status === "lost") {
    return {
      ok: false,
      error: {
        code: "replacement_not_allowed",
        message: "This order is marked lost in transit, not delivered damaged. I can help track it or you can email support.",
      },
    };
  }

  return {
    ok: true,
    data: {
      orderNumber: order.orderNumber,
      sku: item.sku,
      confirmationNumber: `RP-${order.orderNumber.replace("NW-", "")}-${item.sku.split("-").at(-1)}`,
      replacementEta: "Your replacement will leave our warehouse in 1-2 business days.",
      note: `Approved for: ${reason}. Keep the damaged or incorrect item until the replacement arrives.`,
    },
  };
}

export const toolHandlers = {
  lookupOrder,
  startReturn,
  startExchange,
  approveReplacement,
};
