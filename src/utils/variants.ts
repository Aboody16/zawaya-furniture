import type { Product } from "../types";

/**
 * Normalizes a product's base name (stripping trailing color/variant after dash)
 * to automatically link sibling color variants across Concentsa & PR #1 items.
 */
export function getVariantGroupKey(product: Product): string | null {
  if (product.title.includes("—") || product.title.includes("–") || product.title.includes(" - ")) {
    const base = product.title
      .split(/[—–]| - /)[0]
      .trim()
      .toLowerCase();
    if (base.length >= 8) {
      return `title:${product.category}:${base}`;
    }
  }
  return null;
}

/**
 * Returns sibling color/model variants for a product (always including the product itself first if >= 1).
 */
export function getProductVariants(
  product: Product,
  allProducts: Product[]
): Product[] {
  const byModel =
    product.model && product.model.trim()
      ? allProducts.filter(
          (p) =>
            p.category === product.category &&
            p.model &&
            p.model.trim() === product.model!.trim()
        )
      : [];

  if (byModel.length > 1) {
    return [product, ...byModel.filter((p) => p.id !== product.id)];
  }

  const groupKey = getVariantGroupKey(product);
  if (groupKey) {
    const byTitle = allProducts.filter(
      (p) => getVariantGroupKey(p) === groupKey
    );
    if (byTitle.length > 1) {
      return [product, ...byTitle.filter((p) => p.id !== product.id)];
    }
  }

  return [product];
}
