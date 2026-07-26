import Link from "next/link";
import { db } from "@/lib/db";
import { Order, OrderItem } from "@/lib/types";
import { notFound } from "next/navigation";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "En attente de paiement",
  PAYEE: "Paiement confirmé",
  EN_PREPARATION: "En préparation",
  EXPEDIEE: "Expédiée",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};

export default async function ConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as unknown as Order | undefined;
  if (!order) notFound();
  const items = db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(id) as unknown as OrderItem[];

  const isPaid = order.status === "PAYEE" || order.status === "LIVREE";

  return (
    <div className="mx-auto max-w-2xl px-5 py-16">
      <div className="rounded-2xl border border-line bg-paper-raised p-8 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald/10 text-2xl">
          ✓
        </div>
        <h1 className="font-display mt-4 text-2xl font-bold">Commande n°{order.id} reçue</h1>
        <p className="mt-2 text-ink/60">
          Merci {order.customer_name}. Un message vous sera envoyé sur le{" "}
          {order.phone} pour valider le paiement via Mobile Money.
        </p>
        <span className="mt-4 inline-block rounded-full bg-amber/20 px-4 py-1.5 text-sm font-semibold text-amber-deep">
          {STATUS_LABELS[order.status]}
        </span>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-6">
        <h2 className="font-display font-semibold">Détails de la commande</h2>
        <div className="mt-4 divide-y divide-line">
          {items.map((item) => (
            <div key={item.id} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium">
                  {item.product_name} × {item.quantity}
                </p>
                <p className="text-ink/50">
                  {item.product_type === "NUMERIQUE" ? "Fichier PDF" : "Produit physique"}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold">{formatFcfa(item.unit_price * item.quantity)}</p>
                {item.product_type === "NUMERIQUE" && (
                  <>
                    {isPaid && item.download_token ? (
                      <a
                        href={`/api/download/${item.download_token}`}
                        className="text-sm font-medium text-emerald-deep underline"
                      >
                        Télécharger
                      </a>
                    ) : (
                      <p className="text-xs text-ink/40">
                        Disponible après confirmation du paiement
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 flex justify-between border-t border-line pt-4 font-display font-bold">
          <span>Total</span>
          <span>{formatFcfa(order.total_amount)}</span>
        </div>
      </div>

      {order.has_physical === 1 && (
        <div className="mt-6 rounded-2xl border border-line bg-paper-raised p-6 text-sm">
          <h2 className="font-display font-semibold">Livraison</h2>
          <p className="mt-2 text-ink/70">
            {order.delivery_address}, {order.delivery_city}
          </p>
        </div>
      )}

      <div className="mt-8 flex justify-center gap-4">
        <Link href="/" className="rounded-full bg-ink px-6 py-3 font-semibold text-paper">
          Continuer mes achats
        </Link>
        <Link
          href={`/suivi?commande=${order.id}`}
          className="rounded-full border border-line px-6 py-3 font-semibold"
        >
          Suivre ma commande
        </Link>
      </div>
    </div>
  );
}
