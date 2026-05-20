import "server-only";

import OpenAI from "openai";

import { listProducts } from "@/lib/data/products";
import { storePolicies } from "@/lib/data/seed";
import type { Locale } from "@/lib/types";

const storeKeywords = [
  "store",
  "shop",
  "product",
  "order",
  "delivery",
  "return",
  "size",
  "price",
  "fashion",
  "admin",
  "бараа",
  "захиалга",
  "хүргэлт",
  "буцаалт",
  "размер",
  "үнэ",
  "админ",
  "дэлгүүр",
];

const humanKeywords = [
  "admin",
  "human",
  "operator",
  "manager",
  "админ",
  "хүнтэй",
  "холбогд",
  "менежер",
];

export type ChatbotInput = {
  locale: Locale;
  messages: Array<{ role: "user" | "assistant"; content: string }>;
};

export async function answerStoreChatbot(input: ChatbotInput) {
  const latest = input.messages.at(-1)?.content ?? "";
  const lower = latest.toLowerCase();
  const needsHuman = humanKeywords.some((keyword) => lower.includes(keyword));
  const inScope = storeKeywords.some((keyword) => lower.includes(keyword));

  if (needsHuman) {
    return {
      answer:
        input.locale === "en"
          ? "I can connect you with an admin now."
          : "Би таныг админтай шууд холбож өгч болно.",
      needsHuman: true,
    };
  }

  if (!inScope) {
    return {
      answer:
        input.locale === "en"
          ? "I can only answer questions about Luxe Atelier products, orders, delivery, returns, and store support."
          : "Би зөвхөн Luxe Atelier дэлгүүрийн бараа, захиалга, хүргэлт, буцаалт болон тусламжийн талаар хариулна.",
      needsHuman: false,
    };
  }

  const products = await listProducts({ includeDrafts: false });
  const context = {
    policies: storePolicies[input.locale],
    products: products.map((product) => ({
      slug: product.slug,
      name: input.locale === "en" ? product.nameEn : product.nameMn,
      price: product.price,
      currency: product.currency,
      category: product.category,
      stock: product.stock,
      variants: product.variants.map((variant) => ({
        size: variant.size,
        color: variant.color,
        stock: variant.stock,
      })),
    })),
  };

  if (!process.env.OPENAI_API_KEY) {
    const productHint = context.products
      .slice(0, 3)
      .map((product) => `${product.name} (${product.price.toLocaleString("mn-MN")} ${product.currency})`)
      .join(", ");

    return {
      answer:
        input.locale === "en"
          ? `Here are current products I can help with: ${productHint}. For detailed help, choose contact admin.`
          : `Одоогоор дараах бараанууд байна: ${productHint}. Илүү дэлгэрэнгүй тусламж авах бол админтай холбогдоно уу.`,
      needsHuman: false,
    };
  }

  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const model = process.env.OPENAI_MODEL ?? "gpt-4.1-mini";
  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content: `You are the Luxe Atelier fashion store chatbot. Answer only using this JSON store context. If the user asks anything outside store/product/order/delivery/return/support scope, refuse briefly. If the user asks for an admin or human, say they can use the contact admin button. Reply in ${input.locale === "en" ? "English" : "Mongolian"}.\n\nSTORE_CONTEXT=${JSON.stringify(context)}`,
      },
      ...input.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ],
  });

  return {
    answer: response.output_text?.trim() || "",
    needsHuman: false,
  };
}
