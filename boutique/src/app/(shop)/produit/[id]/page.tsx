import { db, toPlain } from "@/lib/db";
import { Product } from "@/lib/types";
import AddToCartButton from "@/components/AddToCartButton";
import { notFound } from "next/navigation";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rawProduct = db.prepare("SELECT * FROM products WHERE id = ? AND active = 1").get(id);

  if (!rawProduct) {
    notFound();
  }
  const product = toPlain<Product>(rawProduct);

  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
        <div className="flex aspect-square items-center justify-center rounded-2xl bg-line/40">
          {product.image_path ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={`/api/files/images/${product.image_path}`}
              alt={product.name}
              className="h-full w-full rounded-2xl object-cover"
            />
          ) : (
            <span className="font-display text-6xl text-ink/20">
              {product.type === "NUMERIQUE" ? "PDF" : product.name.charAt(0)}
            </span>
          )}
        </div>

        <div>
          <span
            className={`w-fit rounded-full px-2.5 py-1 text-xs font-semibold ${
              product.type === "NUMERIQUE"
                ? "bg-emerald/10 text-emerald-deep"
                : "bg-amber/20 text-amber-deep"
            }`}
          >
            {product.type === "NUMERIQUE" ? "Fichier PDF téléchargeable" : "Produit physique"}
          </span>
          <h1 className="font-display mt-3 text-3xl font-bold">{product.name}</h1>
          <p className="mt-2 text-sm uppercase tracking-wide text-ink/50">{product.category}</p>
          <p className="font-display mt-6 text-3xl font-bold">{formatFcfa(product.price)}</p>
          <p className="mt-6 leading-relaxed text-ink/70">{product.description}</p>

          {product.type === "PHYSIQUE" && (
            <p className="mt-4 text-sm text-ink/60">
              {product.stock !== null && product.stock > 0
                ? `En stock (${product.stock} disponible${product.stock > 1 ? "s" : ""})`
                : "Rupture de stock"}
            </p>
          )}
          {product.type === "NUMERIQUE" && (
            <p className="mt-4 text-sm text-ink/60">
              Lien de téléchargement disponible immédiatement après confirmation du paiement.
            </p>
          )}

          <div className="mt-8">
            <AddToCartButton product={product} />
          </div>
        </div>
      </div>
    </div>
  );
}
