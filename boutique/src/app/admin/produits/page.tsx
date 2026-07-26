import Link from "next/link";
import { db } from "@/lib/db";
import { Product } from "@/lib/types";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function AdminProductsPage() {
  const products = db
    .prepare("SELECT * FROM products WHERE active = 1 ORDER BY created_at DESC")
    .all() as unknown as Product[];

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold">Produits</h1>
        <Link
          href="/admin/produits/nouveau"
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-paper"
        >
          + Ajouter un produit
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-paper-raised">
        <table className="w-full text-sm">
          <thead className="bg-line/30 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">Produit</th>
              <th className="px-4 py-3 font-medium">Type</th>
              <th className="px-4 py-3 font-medium">Catégorie</th>
              <th className="px-4 py-3 font-medium">Prix</th>
              <th className="px-4 py-3 font-medium">Stock</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      p.type === "NUMERIQUE"
                        ? "bg-emerald/10 text-emerald-deep"
                        : "bg-amber/20 text-amber-deep"
                    }`}
                  >
                    {p.type === "NUMERIQUE" ? "PDF" : "Physique"}
                  </span>
                </td>
                <td className="px-4 py-3 text-ink/60">{p.category}</td>
                <td className="px-4 py-3">{formatFcfa(p.price)}</td>
                <td className="px-4 py-3 text-ink/60">
                  {p.type === "PHYSIQUE" ? p.stock : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/produits/${p.id}`}
                    className="font-medium text-emerald-deep hover:underline"
                  >
                    Modifier
                  </Link>
                </td>
              </tr>
            ))}
            {products.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink/50">
                  Aucun produit pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
