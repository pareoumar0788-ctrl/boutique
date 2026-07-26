import { db, toPlain } from "@/lib/db";
import { Order, OrderItem } from "@/lib/types";
import OrderStatusControl from "@/components/admin/OrderStatusControl";
import { notFound } from "next/navigation";

function formatFcfa(amount: number) {
  return new Intl.NumberFormat("fr-FR").format(amount) + " FCFA";
}

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const rawOrder = db.prepare("SELECT * FROM orders WHERE id = ?").get(id);
  if (!rawOrder) notFound();
  const order = toPlain<Order>(rawOrder);
  const items = toPlain<OrderItem[]>(
    db.prepare("SELECT * FROM order_items WHERE order_id = ?").all(id)
  );

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl font-bold">Commande #{order.id}</h1>

      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="font-display font-semibold">Client</h2>
            <p className="mt-2 text-sm">{order.customer_name}</p>
            <p className="text-sm text-ink/60">{order.phone}</p>
            {order.email && <p className="text-sm text-ink/60">{order.email}</p>}
            <p className="mt-2 text-xs text-ink/50">
              Paiement : Mobile Money ({order.payment_operator})
            </p>
          </div>

          {order.has_physical === 1 && (
            <div className="rounded-2xl border border-line bg-paper-raised p-6">
              <h2 className="font-display font-semibold">Adresse de livraison</h2>
              <p className="mt-2 text-sm">{order.delivery_address}</p>
              <p className="text-sm text-ink/60">{order.delivery_city}</p>
            </div>
          )}

          <div className="rounded-2xl border border-line bg-paper-raised p-6">
            <h2 className="font-display font-semibold">Articles</h2>
            <div className="mt-3 divide-y divide-line text-sm">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between py-2">
                  <span>
                    {item.product_name} × {item.quantity}{" "}
                    <span className="text-ink/40">
                      ({item.product_type === "NUMERIQUE" ? "PDF" : "Physique"})
                    </span>
                  </span>
                  <span className="font-medium">{formatFcfa(item.unit_price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="mt-3 flex justify-between border-t border-line pt-3 font-display font-bold">
              <span>Total</span>
              <span>{formatFcfa(order.total_amount)}</span>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-paper-raised p-6">
          <OrderStatusControl orderId={order.id} currentStatus={order.status} />
        </div>
      </div>
    </div>
  );
}
