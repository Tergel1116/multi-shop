import "server-only";

import { Resend } from "resend";

import type { OrderDTO } from "@/lib/types";

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

function emailFrom() {
  return process.env.EMAIL_FROM ?? "Luxe Atelier <orders@example.com>";
}

async function sendEmail(input: {
  to: string | string[];
  subject: string;
  html: string;
}) {
  if (!resend) {
    console.info("[email:dev]", input.subject, input.to);
    return;
  }

  await resend.emails.send({
    from: emailFrom(),
    to: input.to,
    subject: input.subject,
    html: input.html,
  });
}

export async function sendOrderEmails(order: OrderDTO) {
  const adminEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  const itemRows = order.items
    .map(
      (item) =>
        `<li>${item.productName} x ${item.quantity} - ${item.total.toLocaleString("mn-MN")} ${order.currency}</li>`,
    )
    .join("");

  await sendEmail({
    to: order.customerEmail,
    subject: `Order ${order.orderNumber} received`,
    html: `<h2>Таны захиалга бүртгэгдлээ</h2><p>Order ${order.orderNumber}</p><ul>${itemRows}</ul><p>Total: ${order.total.toLocaleString("mn-MN")} ${order.currency}</p>`,
  });

  if (adminEmails.length) {
    await sendEmail({
      to: adminEmails,
      subject: `New order ${order.orderNumber}`,
      html: `<h2>Шинэ захиалга ирлээ</h2><p>${order.customerName} - ${order.customerEmail}</p><ul>${itemRows}</ul><p>Total: ${order.total.toLocaleString("mn-MN")} ${order.currency}</p>`,
    });
  }
}
