"use client";

import { useState, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Order, OrderItem } from "@/lib/types";

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "En attente de paiement",
  PAYEE: "Paiement confirmé",
  EN_PREPARATION: "En préparation",
  EXPEDIEE: "Expédiée",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

function TrackingForm() {
  const searchParams = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get("commande") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [items, setItems] = useState<OrderItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function search(id: string) {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${id}`);
      const data = await res.json();
      if (!res.ok) {
        setError("Commande introuvable. Vérifiez le numéro.");
        setOrder(null);
        return;
      }
      setOrder(data.order);
      setItems(data.items);
    } catch {
      setError("Erreur de connexion.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (searchParams.get("commande")) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- recherche volontaire déclenchée par le paramètre d'URL au montage
      search(searchParams.get("commande")!);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isPaid = order?.status === "PAYEE" || order?.status === "LIVREE";

  return (
    <div className="mx-auto max-w-xl px-5 py-16">
      <h1 className="font-display text-2xl font-bold">Suivre ma commande</h1>
      <p className="mt-2 text-ink/60">
        Entrez le numéro de commande reçu lors de votre achat.
      </p>

      <div className="mt-6 flex gap-3">
        <input
          value={orderId}
          onChange={(e) => setOrderId(e.target.value)}
          placeholder="Ex : 12"
          className="flex-1 rounded-lg border border-line px-3 py-2 focus:border-emerald focus:outline-none"
        />
        <button
          onClick={() => search(orderId)}
          className="rounded-full bg-ink px-5 py-2 font-semibold text-paper"
        >
          {loading ? "..." : "Rechercher"}
        </button>
      </div>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {order && (
        <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-semibold">Commande n°{order.id}</h2>
            <span className="rounded-full bg-amber/20 px-3 py-1 text-xs font-semibold text-amber-deep">
              {STATUS_LABELS[order.status]}
            </span>
          </div>
          <div className="mt-4 divide-y divide-line text-sm">
            {items.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-3">
                <span>
                  {item.product_name} × {item.quantity}
                </span>
                <div className="text-right">
                  <span className="font-medium">
                    {formatFcfa(item.unit_price * item.quantity)}
                  </span>
                  {item.product_type === "NUMERIQUE" && isPaid && item.download_token && (
                    <a
                      href={`/api/download/${item.download_token}`}
                      className="block text-xs font-medium text-emerald-deep underline"
                    >
                      Télécharger
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackingPage() {
  return (
    <Suspense>
      <TrackingForm />
    </Suspense>
  );
}
