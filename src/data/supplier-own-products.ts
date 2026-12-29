// What a supplier sells, in the words of its own website (read 28 December 2026).
// For suppliers imported with the default product list of their category: that
// list says nothing about them, so their profile showed no products and the
// category filters could not place them. An entry with `adds` completes a real
// list instead. `source` is the page the names come from; names published in
// another language are written in English.
import type { Supplier } from "./suppliers";
import { isTemplateProductList } from "@/lib/sourced-facts";
import ownProducts from "./supplier-own-products.json";

export type SupplierOwnProducts = { products: string[]; source: string; adds?: boolean };

export const SUPPLIER_OWN_PRODUCTS: Record<string, SupplierOwnProducts> = ownProducts;

/**
 * Swaps the default product list for the supplier's own products. A real list
 * is never replaced; it only gains names when the entry says so.
 */
export function withOwnProducts(supplier: Supplier): Supplier {
  const own = SUPPLIER_OWN_PRODUCTS[supplier.id];
  if (!own) return supplier;
  if (isTemplateProductList(supplier.products, supplier.category)) {
    return { ...supplier, products: own.products, importedProducts: supplier.products };
  }
  const listed = new Set(supplier.products.map((p) => p.trim().toLowerCase()));
  const extra = own.adds ? own.products.filter((p) => !listed.has(p.toLowerCase())) : [];
  if (extra.length === 0) return supplier;
  return { ...supplier, products: [...supplier.products, ...extra], importedProducts: supplier.products };
}
