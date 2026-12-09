import { connection, NextResponse } from "next/server";
import { TRUSTED_PORTALS, WELFARE_SCHEMES } from "@/data/schemes";
import { resolveActiveGeminiModel } from "@/lib/gemini";

export async function GET() {
  await connection();
  return NextResponse.json({
    status: "ok",
    app: "SAINIK SAMBAL",
    geminiServerConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    schemesIndexed: WELFARE_SCHEMES.length,
    officialPortalsCount: TRUSTED_PORTALS.length,
    model: resolveActiveGeminiModel(),
  });
}
