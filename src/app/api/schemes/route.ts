import { connection, NextRequest, NextResponse } from "next/server";
import { TRUSTED_PORTALS, WELFARE_SCHEMES } from "@/data/schemes";
import { FamilyRole, WelfareCategory } from "@/types/welfare";

export async function GET(request: NextRequest) {
  await connection();
  const { searchParams } = request.nextUrl;
  const role = (searchParams.get("role") || "all") as FamilyRole;
  const category = (searchParams.get("category") || "all") as WelfareCategory;
  const q = (searchParams.get("q") || "").trim().toLowerCase();

  const filtered = WELFARE_SCHEMES.filter((scheme) => {
    if (role !== "all" && !scheme.roles.includes(role)) return false;
    if (category !== "all" && scheme.category !== category) return false;
    if (q) {
      const haystack = [
        scheme.title,
        scheme.titleHi,
        scheme.authority,
        scheme.shortSummary,
        scheme.benefitSummary,
        ...scheme.keywords,
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  return NextResponse.json({
    schemes: filtered,
    portals: TRUSTED_PORTALS,
    totalCount: filtered.length,
  });
}
