import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/admin";
import { listAdminSuppliers, saveSuppliers, type SaveResult, type SupplierInput } from "@/lib/suppliers-store";

export const dynamic = "force-dynamic";

// GET /api/admin/suppliers — list every imported/scraped supplier for review.
export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;

  const suppliers = await listAdminSuppliers();
  return NextResponse.json({ suppliers });
}

// POST /api/admin/suppliers — save a batch of approved/previewed suppliers.
// Body: { suppliers: SupplierInput[], skipDuplicates?: boolean }
// Saved as PENDING unless a row specifies another verificationStatus.
export async function POST(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;

  const body = (await request.json().catch(() => ({}))) as {
    suppliers?: SupplierInput[];
    skipDuplicates?: boolean;
  };

  if (!Array.isArray(body.suppliers) || body.suppliers.length === 0) {
    return NextResponse.json({ error: "Provide a non-empty 'suppliers' array." }, { status: 400 });
  }

  let result: SaveResult;
  try {
    result = await saveSuppliers(body.suppliers, { skipDuplicates: body.skipDuplicates ?? true });
  } catch (err) {
    console.error("[admin/suppliers] save failed:", (err as Error).message);
    return NextResponse.json({ error: "The database is not responding, so nothing was saved. Try again." }, { status: 503 });
  }
  if (result.failed.length && !result.saved.length) {
    return NextResponse.json({ error: `None of the ${result.failed.length} supplier(s) could be saved.` }, { status: 500 });
  }

  return NextResponse.json({
    saved: result.saved,
    savedCount: result.saved.length,
    failed: result.failed.map((s) => ({ id: s.id, name: s.name })),
    skippedDuplicates: result.skippedDuplicates.map((d) => ({
      name: d.candidate.name,
      existingId: d.existingId,
      reason: d.reason,
    })),
  });
}
