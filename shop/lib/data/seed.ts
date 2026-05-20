import type { ProductDTO } from "@/lib/types";

export const storePolicies = {
  mn: [
    "Luxe Atelier нь premium streetwear болон minimal fashion бараа зардаг онлайн дэлгүүр.",
    "Улаанбаатар хот дотор хүргэлт 24-48 цаг, орон нутагт 2-5 ажлын өдөр.",
    "Бараа хүлээн авснаас хойш 48 цагийн дотор размер солих хүсэлт авч болно.",
    "Chatbot зөвхөн дэлгүүр, бараа, захиалга, хүргэлт, буцаалттай холбоотой мэдээлэл өгнө.",
  ],
  en: [
    "Luxe Atelier is an online fashion store for premium streetwear and minimal wardrobe pieces.",
    "Delivery is 24-48 hours in Ulaanbaatar and 2-5 business days outside the city.",
    "Size exchanges can be requested within 48 hours after delivery.",
    "The chatbot only answers questions about the store, products, orders, delivery, and returns.",
  ],
};

export const seedProducts: ProductDTO[] = [
  {
    id: "prod_silk_trench",
    slug: "silk-lined-trench",
    nameMn: "Торгон дотортой тренч",
    nameEn: "Silk-lined trench",
    descriptionMn:
      "Усны хамгаалалттай гадаргуутай, зөөлөн торгон доторлогоотой хотын өдөр тутмын тренч.",
    descriptionEn:
      "A city trench with a water-resistant shell and a soft silk-touch lining.",
    price: 389000,
    currency: "MNT",
    category: "Outerwear",
    images: ["/assets/products/silk-lined-trench.svg"],
    status: "active",
    featured: true,
    stock: 18,
    variants: [
      {
        id: "var_trench_s_sand",
        productId: "prod_silk_trench",
        size: "S",
        color: "Sand",
        stock: 5,
        sku: "LAT-TRENCH-S-SAND",
      },
      {
        id: "var_trench_m_sand",
        productId: "prod_silk_trench",
        size: "M",
        color: "Sand",
        stock: 8,
        sku: "LAT-TRENCH-M-SAND",
      },
    ],
  },
  {
    id: "prod_midnight_blazer",
    slug: "midnight-tailored-blazer",
    nameMn: "Midnight эсгүүртэй пиджак",
    nameEn: "Midnight tailored blazer",
    descriptionMn:
      "Өдөр, оройн аль ч төрхөд зохицох structured shoulder-той premium пиджак.",
    descriptionEn:
      "A premium blazer with a structured shoulder for day-to-evening styling.",
    price: 329000,
    currency: "MNT",
    category: "Tailoring",
    images: ["/assets/products/midnight-tailored-blazer.svg"],
    status: "active",
    featured: true,
    stock: 22,
    variants: [
      {
        id: "var_blazer_s_navy",
        productId: "prod_midnight_blazer",
        size: "S",
        color: "Navy",
        stock: 7,
        sku: "LAT-BLAZER-S-NAVY",
      },
      {
        id: "var_blazer_m_navy",
        productId: "prod_midnight_blazer",
        size: "M",
        color: "Navy",
        stock: 9,
        sku: "LAT-BLAZER-M-NAVY",
      },
    ],
  },
  {
    id: "prod_cashmere_set",
    slug: "cashmere-lounge-set",
    nameMn: "Кашмер lounge set",
    nameEn: "Cashmere lounge set",
    descriptionMn:
      "Зөөлөн кашмер хольцтой, аялал болон гэрийн luxury comfort-д зориулсан иж бүрдэл.",
    descriptionEn:
      "A soft cashmere-blend set for elevated travel and at-home comfort.",
    price: 459000,
    currency: "MNT",
    category: "Knitwear",
    images: ["/assets/products/cashmere-lounge-set.svg"],
    status: "active",
    featured: true,
    stock: 14,
    variants: [
      {
        id: "var_cashmere_m_oat",
        productId: "prod_cashmere_set",
        size: "M",
        color: "Oat",
        stock: 6,
        sku: "LAT-CASH-M-OAT",
      },
      {
        id: "var_cashmere_l_oat",
        productId: "prod_cashmere_set",
        size: "L",
        color: "Oat",
        stock: 5,
        sku: "LAT-CASH-L-OAT",
      },
    ],
  },
  {
    id: "prod_sculpt_dress",
    slug: "sculpt-knit-dress",
    nameMn: "Sculpt knit даашинз",
    nameEn: "Sculpt knit dress",
    descriptionMn:
      "Биеийн хэлбэрийг эвтэйхэн тодотгох rib knit бүтэцтэй minimal даашинз.",
    descriptionEn:
      "A minimal rib-knit dress designed to contour comfortably.",
    price: 219000,
    currency: "MNT",
    category: "Dresses",
    images: ["/assets/products/sculpt-knit-dress.svg"],
    status: "active",
    featured: false,
    stock: 26,
    variants: [
      {
        id: "var_dress_s_black",
        productId: "prod_sculpt_dress",
        size: "S",
        color: "Black",
        stock: 10,
        sku: "LAT-DRESS-S-BLK",
      },
      {
        id: "var_dress_m_black",
        productId: "prod_sculpt_dress",
        size: "M",
        color: "Black",
        stock: 11,
        sku: "LAT-DRESS-M-BLK",
      },
    ],
  },
];
