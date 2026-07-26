import Link from "next/link";
import { db } from "@/lib/db";
import { Order } from "@/lib/types";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

const STATUS_LABELS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "En attente de paiement",
  PAYEE: "Payée",
  EN_PREPARATION: "En préparation",
  EXPEDIEE: "Expédiée",
  LIVREE: "Livrée",
  ANNULEE: "Annulée",
};

const STATUS_COLORS: Record<string, string> = {
  EN_ATTENTE_PAIEMENT: "bg-amber/20 text-amber-deep",
  PAYEE: "bg-emerald/10 text-emerald-deep",
  EN_PREPARATION: "bg-blue-50 text-blue-700",
  EXPEDIEE: "bg-blue-50 text-blue-700",
  LIVREE: "bg-emerald/10 text-emerald-deep",
  ANNULEE: "bg-red-50 text-red-600",
};

export default async function AdminOrdersPage() {
  const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all() as unknown as Order[];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold">Commandes</h1>

      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-paper-raised">
        <table className="w-full text-sm">
          <thead className="bg-line/30 text-left">
            <tr>
              <th className="px-4 py-3 font-medium">N°</th>
              <th className="px-4 py-3 font-medium">Client</th>
              <th className="px-4 py-3 font-medium">Téléphone</th>
              <th className="px-4 py-3 font-medium">Livraison</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Statut</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="px-4 py-3 font-medium">#{o.id}</td>
                <td className="px-4 py-3">{o.customer_name}</td>
                <td className="px-4 py-3 text-ink/60">{o.phone}</td>
                <td className="px-4 py-3 text-ink/60">
                  {o.has_physical ? o.delivery_city : "—"}
                </td>
                <td className="px-4 py-3">{formatFcfa(o.total_amount)}</td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_COLORS[o.status]}`}
                  >
                    {STATUS_LABELS[o.status]}
                  </span>
                </td>
                <td className="px-4 py-3 text-right">
                  <Link
                    href={`/admin/commandes/${o.id}`}
                    className="font-medium text-emerald-deep hover:underline"
                  >
                    Ouvrir
                  </Link>
                </td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink/50">
                  Aucune commande pour le moment.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
