import "server-only";

import { nanoid } from "nanoid";

import { getBaseUrl } from "@/lib/utils";

export type PaymentRequest = {
  orderId: string;
  orderNumber: string;
  amount: number;
  currency: string;
};

export type PaymentResult = {
  provider: "example-qpay-ready";
  providerPaymentId: string;
  status: "pending" | "succeeded" | "failed";
  checkoutUrl: string;
  raw: Record<string, unknown>;
};

export async function createPayment(
  order: PaymentRequest,
): Promise<PaymentResult> {
  const providerPaymentId = `example_${nanoid(10)}`;

  return {
    provider: "example-qpay-ready",
    providerPaymentId,
    status: "pending",
    checkoutUrl: `${getBaseUrl()}/api/payments/example/confirm?orderId=${order.orderId}&paymentId=${providerPaymentId}`,
    raw: {
      orderNumber: order.orderNumber,
      amount: order.amount,
      currency: order.currency,
      qpayAdapterReady: true,
    },
  };
}

export function mapProviderStatus(status?: string | null) {
  if (status === "succeeded" || status === "paid") {
    return "succeeded" as const;
  }

  if (status === "failed" || status === "cancelled") {
    return "failed" as const;
  }

  return "pending" as const;
}
