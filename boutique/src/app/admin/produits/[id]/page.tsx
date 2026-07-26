import { db, toPlain } from "@/lib/db";
import { Product } from "@/lib/types";
import ProductForm from "@/components/admin/ProductForm";
import { notFound } from "next/navigation";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rawProduct = db.prepare("SELECT * FROM products WHERE id = ?").get(id);
  if (!rawProduct) notFound();
  const product = toPlain<Product>(rawProduct);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Modifier « {product.name} »</h1>
      <div className="mt-6">
        <ProductForm product={product} />
      </div>
    </div>
  );
}
