"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

const VILLES = [
  "Abidjan",
  "Bouaké",
  "Yamoussoukro",
  "San-Pédro",
  "Korhogo",
  "Daloa",
  "Man",
  "Gagnoa",
  "Abengourou",
  "Autre",
];

export default function CheckoutPage() {
  const { items, totalAmount, hasPhysical, clearCart } = useCart();
  const router = useRouter();

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryCity, setDeliveryCity] = useState("Bouaké");
  const [paymentOperator, setPaymentOperator] = useState("ORANGE");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="font-display text-2xl font-bold">Votre panier est vide</h1>
        <p className="mt-3 text-ink/60">Ajoutez des articles avant de passer commande.</p>
      </div>
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!customerName || !phone) {
      setError("Merci de renseigner votre nom et votre numéro de téléphone.");
      return;
    }
    if (hasPhysical && (!deliveryAddress || !deliveryCity)) {
      setError("Merci de renseigner votre adresse de livraison.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          email: email || undefined,
          deliveryAddress: hasPhysical ? deliveryAddress : undefined,
          deliveryCity: hasPhysical ? deliveryCity : undefined,
          paymentOperator,
          items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Une erreur est survenue.");
        setLoading(false);
        return;
      }
      clearCart();
      router.push(`/commande/confirmation/${data.order.id}`);
    } catch {
      setError("Impossible de contacter le serveur. Réessayez.");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-5 py-12">
      <h1 className="font-display text-2xl font-bold">Finaliser la commande</h1>

      <form onSubmit={handleSubmit} className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="font-display font-semibold">Vos coordonnées</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="text-sm font-medium">Nom complet</label>
                <input
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
                  placeholder="Ex : Awa Koné"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Numéro de téléphone (Mobile Money)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
                  placeholder="Ex : 07 00 00 00 00"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Email (optionnel)</label>
                <input
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
                  placeholder="vous@exemple.com"
                />
              </div>
            </div>
          </div>

          {hasPhysical && (
            <div className="rounded-2xl border border-line bg-paper-raised p-6">
              <h2 className="font-display font-semibold">Adresse de livraison</h2>
              <p className="mt-1 text-sm text-ink/60">
                Votre panier contient un produit physique.
              </p>
              <div className="mt-4 space-y-4">
                <div>
                  <label className="text-sm font-medium">Ville</label>
                  <select
                    value={deliveryCity}
                    onChange={(e) => setDeliveryCity(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
                  >
                    {VILLES.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Adresse précise / quartier</label>
                  <textarea
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    rows={3}
                    className="mt-1 w-full rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
                    placeholder="Quartier, rue, point de repère..."
                  />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="font-display font-semibold">Paiement</h2>
            <p className="mt-1 text-sm text-ink/60">
              Choisissez votre opérateur Mobile Money. Vous recevrez une notification pour
              valider le paiement.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {["ORANGE", "MTN", "WAVE"].map((op) => (
                <button
                  type="button"
                  key={op}
                  onClick={() => setPaymentOperator(op)}
                  className={`rounded-xl border px-3 py-3 text-sm font-semibold transition-colors ${
                    paymentOperator === op
                      ? "border-emerald bg-emerald text-paper"
                      : "border-line hover:border-emerald"
                  }`}
                >
                  {op === "ORANGE" ? "Orange Money" : op === "MTN" ? "MTN MoMo" : "Wave"}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          )}
        </div>

        <div>
          <div className="sticky top-24 rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="font-display font-semibold">Récapitulatif</h2>
            <div className="mt-4 space-y-2 text-sm">
              {items.map((i) => (
                <div key={i.productId} className="flex justify-between">
                  <span className="text-ink/70">
                    {i.name} × {i.quantity}
                  </span>
                  <span className="font-medium">{formatFcfa(i.price * i.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-line pt-4 font-display font-bold">
              <span>Total</span>
              <span>{formatFcfa(totalAmount)}</span>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="mt-6 w-full rounded-full bg-amber py-3 font-semibold text-ink transition-transform hover:scale-105 disabled:opacity-60"
            >
              {loading ? "Traitement..." : "Confirmer la commande"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
