export type Locale = "mn" | "en";

export type ProductStatus = "draft" | "active" | "archived";
export type UserRole = "user" | "admin";
export type OrderStatus =
  | "pending"
  | "paid"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";
export type PaymentStatus = "pending" | "succeeded" | "failed" | "refunded";
export type SenderType = "user" | "admin" | "bot";

export type ProductDTO = {
  id: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  descriptionMn: string;
  descriptionEn: string;
  price: number;
  currency: string;
  category: string;
  images: string[];
  status: ProductStatus;
  featured: boolean;
  stock: number;
  variants: ProductVariantDTO[];
  createdAt?: Date | string;
  updatedAt?: Date | string;
};

export type ProductVariantDTO = {
  id: string;
  productId: string;
  size: string;
  color: string;
  stock: number;
  sku?: string | null;
};

export type CartItem = {
  productId: string;
  variantId?: string;
  slug: string;
  nameMn: string;
  nameEn: string;
  image: string;
  price: number;
  currency: string;
  size?: string;
  color?: string;
  quantity: number;
};

export type OrderDTO = {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  address: string;
  note?: string | null;
  createdAt: Date | string;
  items: OrderItemDTO[];
};

export type OrderItemDTO = {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  image: string;
  size?: string | null;
  color?: string | null;
  quantity: number;
  unitPrice: number;
  total: number;
};

export type NotificationDTO = {
  id: string;
  titleMn: string;
  titleEn: string;
  bodyMn: string;
  bodyEn: string;
  type: string;
  href?: string | null;
  readAt?: Date | string | null;
  createdAt: Date | string;
};

export type ChatMessageDTO = {
  id: string;
  conversationId: string;
  senderType: SenderType;
  senderId?: string | null;
  body: string;
  readAt?: Date | string | null;
  createdAt: Date | string;
};

export type ChatConversationDTO = {
  id: string;
  userId: string;
  status: "open" | "closed";
  subject: string;
  lastMessageAt: Date | string;
  unreadForAdmin: number;
  unreadForUser: number;
  messages?: ChatMessageDTO[];
};
