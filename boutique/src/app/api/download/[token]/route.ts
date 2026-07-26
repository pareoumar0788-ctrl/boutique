import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs";
import { db } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ token: string }> }
) {
  const { token } = await params;

  const item = db
    .prepare(
      `SELECT oi.*, o.status as order_status, o.id as order_id, p.pdf_path as product_pdf_path
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       LEFT JOIN products p ON p.id = oi.product_id
       WHERE oi.download_token = ?`
    )
    .get(token) as
    | {
        order_status: string;
        product_pdf_path: string | null;
        product_name: string;
      }
    | undefined;

  if (!item) {
    return NextResponse.json({ error: "Lien de téléchargement invalide" }, { status: 404 });
  }

  if (item.order_status !== "PAYEE" && item.order_status !== "LIVREE") {
    return NextResponse.json(
      { error: "Le paiement de cette commande n'a pas encore été confirmé" },
      { status: 403 }
    );
  }

  if (!item.product_pdf_path) {
    return NextResponse.json(
      { error: "Aucun fichier n'a encore été associé à ce produit" },
      { status: 404 }
    );
  }

  const filePath = path.join(process.cwd(), "data", "uploads", item.product_pdf_path);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Fichier introuvable sur le serveur" }, { status: 404 });
  }

  const fileBuffer = fs.readFileSync(filePath);
  return new NextResponse(new Uint8Array(fileBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(item.product_name)}.pdf"`,
    },
  });
}
