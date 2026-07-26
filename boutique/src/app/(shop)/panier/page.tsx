"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalAmount, hasPhysical } = useCart();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Votre panier est vide</h1>
        <p className="mt-3 text-ink/60">
          Parcourez le catalogue pour ajouter des produits ou des fichiers PDF.
        </p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-ink px-6 py-3 font-semibold text-paper"
        >
          Voir le catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-2xl font-bold">Votre panier</h1>

      <div className="mt-8 divide-y divide-line rounded-2xl border border-line bg-paper-raised">
        {items.map((item) => (
          <div key={item.productId} className="flex items-center gap-4 p-4">
            <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-xl bg-line/40">
              {item.imagePath ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`/api/files/images/${item.imagePath}`}
                  alt={item.name}
                  className="h-full w-full rounded-xl object-cover"
                />
              ) : (
                <span className="font-display text-lg text-ink/20">
                  {item.type === "NUMERIQUE" ? "PDF" : item.name.charAt(0)}
                </span>
              )}
            </div>
            <div className="flex-1">
              <p className="font-medium">{item.name}</p>
              <p className="text-sm text-ink/50">
                {item.type === "NUMERIQUE" ? "Fichier PDF" : "Produit physique"} ·{" "}
                {formatFcfa(item.price)}
              </p>
            </div>
            {item.type === "PHYSIQUE" ? (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                  className="h-8 w-8 rounded-full border border-line hover:bg-line/40"
                >
                  −
                </button>
                <span className="w-6 text-center">{item.quantity}</span>
                <button
                  onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                  className="h-8 w-8 rounded-full border border-line hover:bg-line/40"
                >
                  +
                </button>
              </div>
            ) : (
              <span className="text-sm text-ink/50">Qté {item.quantity}</span>
            )}
            <p className="w-24 text-right font-semibold">
              {formatFcfa(item.price * item.quantity)}
            </p>
            <button
              onClick={() => removeItem(item.productId)}
              className="text-ink/40 hover:text-red-600"
              aria-label="Retirer du panier"
            >
              ✕
            </button>
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between rounded-2xl bg-ink px-6 py-5 text-paper">
        <div>
          <p className="text-sm text-paper/70">Total</p>
          <p className="font-display text-2xl font-bold">{formatFcfa(totalAmount)}</p>
        </div>
        <Link
          href="/commande"
          className="rounded-full bg-amber px-6 py-3 font-semibold text-ink transition-transform hover:scale-105"
        >
          Passer la commande
        </Link>
      </div>
      {hasPhysical && (
        <p className="mt-3 text-sm text-ink/50">
          Votre panier contient un produit physique : une adresse de livraison vous sera demandée.
        </p>
      )}
    </div>
  );
}
