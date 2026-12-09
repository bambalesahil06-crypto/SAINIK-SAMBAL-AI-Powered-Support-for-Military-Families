import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { evaluateEligibilityRules } from "@/lib/eligibility";

const EligibilitySchema = z.object({
  role: z.enum([
    "serving_spouse",
    "veteran",
    "veer_nari",
    "dependent_child",
    "dependent_parent",
  ]),
  rankBracket: z.enum(["havildar_or_below", "jco_or_equivalent", "officer"]),
  pensionStatus: z.enum(["pensioner", "non_pensioner", "serving"]),
  needFocus: z.enum([
    "professional_degree",
    "school_admission",
    "medical_care",
    "pension_dlc",
    "marriage_penury",
    "housing_canteen",
    "resettlement_job",
  ]),
  meqMarksPercent: z.number().min(0).max(100).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = EligibilitySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid eligibility parameters." },
        { status: 400 }
      );
    }

    const verdicts = evaluateEligibilityRules(parsed.data);
    return NextResponse.json({ verdicts, count: verdicts.length });
  } catch {
    return NextResponse.json(
      { error: "Unable to evaluate eligibility rules." },
      { status: 500 }
    );
  }
}
