"use client";

import { useState } from "react";

import { saveProductAction } from "@/app/actions/products";
import type { ProductDTO } from "@/lib/types";
import { UploadButton } from "@/lib/uploadthing-client";

export function ProductForm({ product }: { product?: ProductDTO }) {
  const [images, setImages] = useState(product?.images.join(", ") ?? "");

  return (
    <form action={saveProductAction} className="rounded-[8px] border border-black/10 bg-white p-5">
      <input type="hidden" name="id" value={product?.id ?? ""} />
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="space-y-2 text-sm font-semibold">
          Нэр MN
          <input name="nameMn" defaultValue={product?.nameMn} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Name EN
          <input name="nameEn" defaultValue={product?.nameEn} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Slug
          <input name="slug" defaultValue={product?.slug} className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Category
          <input name="category" defaultValue={product?.category ?? "Fashion"} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Price MNT
          <input name="price" type="number" defaultValue={product?.price ?? 199000} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold">
          Stock
          <input name="stock" type="number" defaultValue={product?.stock ?? 10} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold lg:col-span-2">
          Тайлбар MN
          <textarea name="descriptionMn" defaultValue={product?.descriptionMn} required rows={3} className="w-full rounded-[8px] border border-black/10 p-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold lg:col-span-2">
          Description EN
          <textarea name="descriptionEn" defaultValue={product?.descriptionEn} required rows={3} className="w-full rounded-[8px] border border-black/10 p-3 font-normal" />
        </label>
        <label className="space-y-2 text-sm font-semibold lg:col-span-2">
          Images
          <input name="images" value={images} onChange={(event) => setImages(event.target.value)} required className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal" />
        </label>
        <div className="lg:col-span-2">
          <UploadButton
            endpoint="productImage"
            onClientUploadComplete={(files) => {
              const urls = files.map((file) => file.url).filter(Boolean);
              if (urls.length) {
                setImages((current) => [current, ...urls].filter(Boolean).join(", "));
              }
            }}
            onUploadError={(error: Error) => {
              window.alert(error.message);
            }}
          />
        </div>
        <label className="space-y-2 text-sm font-semibold">
          Status
          <select name="status" defaultValue={product?.status ?? "active"} className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal">
            <option value="active">active</option>
            <option value="draft">draft</option>
            <option value="archived">archived</option>
          </select>
        </label>
        <label className="space-y-2 text-sm font-semibold lg:col-span-2">
          Variants
          <input
            name="variants"
            defaultValue={
              product?.variants.map((variant) => `${variant.size}:${variant.color}:${variant.stock}:${variant.sku ?? ""}`).join(", ") ??
              "S:Black:5, M:Black:5"
            }
            className="h-11 w-full rounded-[8px] border border-black/10 px-3 font-normal"
          />
        </label>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input name="featured" type="checkbox" defaultChecked={product?.featured ?? true} />
          Featured
        </label>
      </div>
      <button type="submit" className="mt-5 h-11 rounded-full bg-zinc-950 px-5 text-sm font-bold text-white">
        Save product
      </button>
    </form>
  );
}
