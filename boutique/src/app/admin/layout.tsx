import Link from "next/link";
import AdminLogoutButton from "@/components/AdminLogoutButton";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-paper">
      <aside className="hidden w-56 flex-col border-r border-line bg-ink text-paper md:flex">
        <div className="px-5 py-6">
          <p className="font-display text-lg font-semibold">Wôrô•Marché</p>
          <p className="text-xs text-paper/50">Back-office</p>
        </div>
        <nav className="flex flex-1 flex-col gap-1 px-3 text-sm">
          <Link href="/admin/produits" className="rounded-lg px-3 py-2 hover:bg-paper/10">
            Produits
          </Link>
          <Link href="/admin/commandes" className="rounded-lg px-3 py-2 hover:bg-paper/10">
            Commandes
          </Link>
          <Link href="/" className="rounded-lg px-3 py-2 hover:bg-paper/10">
            Voir la boutique ↗
          </Link>
        </nav>
        <div className="p-3">
          <AdminLogoutButton />
        </div>
      </aside>
      <main className="flex-1 p-6 md:p-10">{children}</main>
    </div>
  );
}
