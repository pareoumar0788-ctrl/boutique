import Link from "next/link";
import { db, toPlain } from "@/lib/db";
import { Product } from "@/lib/types";
import AddToCartButton from "@/components/AddToCartButton";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; categorie?: string }>;
}) {
  const params = await searchParams;
  const allProducts = toPlain<Product[]>(
    db.prepare("SELECT * FROM products WHERE active = 1 ORDER BY created_at DESC").all()
  );

  const categories = Array.from(new Set(allProducts.map((p) => p.category)));

  let products = allProducts;
  if (params.type === "NUMERIQUE" || params.type === "PHYSIQUE") {
    products = products.filter((p) => p.type === params.type);
  }
  if (params.categorie) {
    products = products.filter((p) => p.category === params.categorie);
  }

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-line bg-ink text-paper">
        <div className="mx-auto max-w-6xl px-5 py-16 md:py-24">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-amber">
            Le marché, sans les kilomètres
          </p>
          <h1 className="font-display max-w-2xl text-4xl font-bold leading-tight md:text-6xl">
            Achetez ce dont vous avez besoin, du produit livré chez vous au fichier
            reçu à l&apos;instant.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-paper/80">
            Produits physiques livrés partout en Côte d&apos;Ivoire, guides et
            fichiers PDF téléchargeables immédiatement après paiement. Réglez
            simplement par Mobile Money — Orange, MTN ou Wave.
          </p>
        </div>
        <div className="wax-strip" />
      </section>

      {/* Filtres */}
      <section className="mx-auto max-w-6xl px-5 py-8">
        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              !params.type && !params.categorie
                ? "border-emerald bg-emerald text-paper"
                : "border-line bg-paper-raised hover:border-emerald"
            }`}
          >
            Tout
          </Link>
          <Link
            href="/?type=PHYSIQUE"
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              params.type === "PHYSIQUE"
                ? "border-emerald bg-emerald text-paper"
                : "border-line bg-paper-raised hover:border-emerald"
            }`}
          >
            Produits physiques
          </Link>
          <Link
            href="/?type=NUMERIQUE"
            className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
              params.type === "NUMERIQUE"
                ? "border-emerald bg-emerald text-paper"
                : "border-line bg-paper-raised hover:border-emerald"
            }`}
          >
            Fichiers PDF
          </Link>
          <span className="mx-2 h-5 w-px bg-line" />
          {categories.map((cat) => (
            <Link
              key={cat}
              href={`/?categorie=${encodeURIComponent(cat)}`}
              className={`rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
                params.categorie === cat
                  ? "border-amber-deep bg-amber text-ink"
                  : "border-line bg-paper-raised hover:border-amber-deep"
              }`}
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Grille produits */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        {products.length === 0 ? (
          <p className="py-16 text-center text-ink/60">
            Aucun produit dans cette sélection pour le moment.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <article
                key={product.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-paper-raised shadow-sm transition-shadow hover:shadow-md"
              >
                <Link href={`/produit/${product.id}`}>
                  <div className="flex aspect-square items-center justify-center bg-line/40">
                    {product.image_path ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={`/api/files/images/${product.image_path}`}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-4xl text-ink/20">
                        {product.type === "NUMERIQUE" ? "PDF" : product.name.charAt(0)}
                      </span>
                    )}
                  </div>
                </Link>
                <div className="flex flex-1 flex-col gap-2 p-4">
                  <span
                    className={`w-fit rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      product.type === "NUMERIQUE"
                        ? "bg-emerald/10 text-emerald-deep"
                        : "bg-amber/20 text-amber-deep"
                    }`}
                  >
                    {product.type === "NUMERIQUE" ? "Fichier PDF" : "Produit physique"}
                  </span>
                  <Link href={`/produit/${product.id}`}>
                    <h3 className="font-display font-semibold leading-snug hover:text-emerald-deep">
                      {product.name}
                    </h3>
                  </Link>
                  <p className="line-clamp-2 text-sm text-ink/60">{product.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <span className="font-display text-lg font-bold">
                      {formatFcfa(product.price)}
                    </span>
                    <AddToCartButton product={product} compact />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
