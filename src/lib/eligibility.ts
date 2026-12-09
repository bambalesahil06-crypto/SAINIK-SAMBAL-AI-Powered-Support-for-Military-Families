import { WELFARE_SCHEMES } from "@/data/schemes";
import { EligibilityCheckInput, EligibilityVerdict, WelfareScheme } from "@/types/welfare";

const SCHEME_BY_ID = new Map<string, WelfareScheme>(
  WELFARE_SCHEMES.map((s) => [s.id, s])
);

function makeVerdict(
  schemeId: string,
  status: EligibilityVerdict["status"],
  statusLabel: string,
  reason: string
): EligibilityVerdict | null {
  const s = SCHEME_BY_ID.get(schemeId);
  if (!s) return null;
  return {
    schemeId: s.id,
    title: s.title,
    authority: s.authority,
    status,
    statusLabel,
    reason,
    portalUrl: s.portalUrl,
    keyDocs: s.requiredDocuments.slice(0, 4),
  };
}

/**
 * Deterministic rule evaluator shared by the UI Eligibility Calculator
 * and the Gemini function-calling tool `check_grant_eligibility_rules`.
 */
export function evaluateEligibilityRules(
  input: EligibilityCheckInput
): EligibilityVerdict[] {
  const verdicts: EligibilityVerdict[] = [];
  const marks = input.meqMarksPercent ?? 65;

  const pushIf = (v: EligibilityVerdict | null) => {
    if (v) verdicts.push(v);
  };

  if (input.needFocus === "professional_degree") {
    if (
      (input.role === "dependent_child" || input.role === "veer_nari") &&
      input.pensionStatus !== "serving"
    ) {
      if (marks >= 60) {
        pushIf(
          makeVerdict(
            "ksb-pmss",
            "likely_eligible",
            "Likely Eligible",
            `Meets minimum ${marks}% >= 60% MEQ requirement for recognized professional degrees (Rs. 3,000/mo girls, Rs. 2,500/mo boys). Confirm rank/branch quota in latest KSB circular.`
          )
        );
      } else {
        pushIf(
          makeVerdict(
            "ksb-pmss",
            "threshold_caveat",
            "Threshold Not Met (<60% MEQ)",
            `PMSS strictly requires at least 60% marks in Minimum Entry Qualification (currently ${marks}%). See alternative RMEWF Education Grant below if applicable.`
          )
        );
      }
    } else {
      pushIf(
        makeVerdict(
          "ksb-pmss",
          "threshold_caveat",
          "ESM / Widow Ward Scope",
          "PMSS covers dependent wards and widows of Ex-Servicemen and Coast Guard personnel. Serving personnel wards should check AWES/service scholarships."
        )
      );
    }

    if (input.rankBracket === "havildar_or_below" && input.pensionStatus !== "serving") {
      pushIf(
        makeVerdict(
          "ksb-rmewf-education",
          marks < 60 ? "alternative_recommended" : "likely_eligible",
          marks < 60 ? "Alternative Recommended" : "Also Check RMEWF",
          "Havildar & below ESM/widow wards in non-overlapping school/college courses can apply under RMEWF Education Grant via Zila Sainik Board."
        )
      );
    }
  }

  if (input.needFocus === "school_admission") {
    pushIf(
      makeVerdict(
        "kvs-priority",
        "likely_eligible",
        "Priority Category I",
        "Children of both serving personnel and Ex-Servicemen fall under Priority Category I in Civil/Defence Kendriya Vidyalayas (weighted by 7-year transfers)."
      )
    );
    pushIf(
      makeVerdict(
        "awes-aps",
        "likely_eligible",
        input.role === "serving_spouse" || input.role === "veer_nari"
          ? "Priority 1 (APS)"
          : "Priority 2–4 (APS)",
        "Army Public Schools follow Priority 1 (Serving Army & War Widows) and Priority 2–4 (Retired Army & Serving/Retired Navy/IAF)."
      )
    );
    pushIf(
      makeVerdict(
        "sainik-school-aissee",
        "likely_eligible",
        "25% Defence Quota",
        "25% of Class 6 and Class 9 seats are reserved for serving and ESM wards qualifying via NTA AISSEE."
      )
    );
  }

  if (input.needFocus === "medical_care") {
    if (input.pensionStatus === "pensioner") {
      pushIf(
        makeVerdict(
          "echs-healthcare",
          "likely_eligible",
          "Eligible via ECHS",
          "Pensioner ESM, Veer Naris, and eligible dependents qualify for cashless OPD/IPD care via 64KB ECHS Smart Card and 48-hour emergency hospital rule."
        )
      );
    } else if (input.pensionStatus === "non_pensioner") {
      pushIf(
        makeVerdict(
          "echs-healthcare",
          "threshold_caveat",
          "Pensioner Rule Note",
          "Standard ECHS requires drawing service/disability/family pension (with notified exemptions). Check non-pensioner RMEWF Medical & AFFDF Serious Diseases grants below."
        )
      );
      if (input.rankBracket === "havildar_or_below") {
        pushIf(
          makeVerdict(
            "ksb-rmewf-penury-medical-marriage",
            "alternative_recommended",
            "Alternative Recommended",
            "Non-pensioner ESM/widows (Havildar & below) not covered under ECHS can claim RMEWF Medical Treatment Grant on ksb.gov.in."
          )
        );
      }
    }

    pushIf(
      makeVerdict(
        "ksb-affdf-serious-mobility-housing",
        "likely_eligible",
        "All-Rank Serious Disease Support",
        "AFFDF Serious Diseases Grant covers all ranks for major illnesses (cancer, cardiac, renal) where not fully reimbursed elsewhere."
      )
    );
    pushIf(
      makeVerdict(
        "tele-manas-wellbeing",
        "likely_eligible",
        "24x7 Free Support",
        "Tele-MANAS (14416) provides free, confidential 24/7 mental health and stress counselling in 20 languages with zero paperwork."
      )
    );
  }

  if (input.needFocus === "pension_dlc") {
    if (input.pensionStatus !== "serving") {
      pushIf(
        makeVerdict(
          "sparsh-pension-dlc",
          "likely_eligible",
          "Primary Pension Portal",
          "Use SPARSH (sparsh.defencepension.gov.in) for Digital Life Certificate (DLC), PPO downloads, and Family Pension initiation (Helpline: 1800-180-5325)."
        )
      );
    }
    if (input.role === "veer_nari") {
      pushIf(
        makeVerdict(
          "vsk-awwa-veer-nari",
          "likely_eligible",
          "Veer Nari Single Window",
          "Veerangana Sewa Kendra (VSK) tracks ex-gratia, terminal benefits, and family pension grievances for Veer Naris and NoK."
        )
      );
    }
  }

  if (input.needFocus === "marriage_penury") {
    if (
      input.rankBracket === "havildar_or_below" &&
      input.pensionStatus !== "serving"
    ) {
      pushIf(
        makeVerdict(
          "ksb-rmewf-penury-medical-marriage",
          "likely_eligible",
          "Likely Eligible (Havildar & Below)",
          "Eligible for RMEWF Daughter Marriage Grant (up to 2 daughters aged 18+) / Widow Remarriage Grant and Penury Grant (non-pensioners 65+) via KSB & ZSB."
        )
      );
    } else {
      pushIf(
        makeVerdict(
          "ksb-rmewf-penury-medical-marriage",
          "threshold_caveat",
          "Rank Criterion Notice",
          "RMEWF Marriage and Penury grants primarily apply to ESM in the rank of Havildar (and equivalent) and below. Check state RSB/AWWA schemes for other ranks."
        )
      );
    }
  }

  if (input.needFocus === "housing_canteen") {
    pushIf(
      makeVerdict(
        "csd-canteen-afd",
        "likely_eligible",
        "Eligible Beneficiary",
        "Serving personnel, pensioner ESM, and family-pensioner widows qualify for CSD Smart Cards (csdsmartcard.co.in) and online AFD vehicle/appliance orders."
      )
    );
    pushIf(
      makeVerdict(
        "awho-housing",
        "likely_eligible",
        "No-Profit Housing",
        "AWHO offers residential projects for serving Army personnel, retired ESM, and priority allotments for Army widows."
      )
    );
  }

  if (input.needFocus === "resettlement_job") {
    pushIf(
      makeVerdict(
        "dgr-resettlement",
        "likely_eligible",
        "Second-Career Portal",
        "DGR (dgrindia.gov.in) provides skill courses, corporate placement drives, and self-employment sponsorship for retiring personnel, veterans, and widows."
      )
    );
    if (input.role === "veer_nari" || input.role === "serving_spouse") {
      pushIf(
        makeVerdict(
          "vsk-awwa-veer-nari",
          "likely_eligible",
          "Spouse Skilling Centres",
          "AWWA / NWWA / AFWWA vocational training centres support military spouses with computer skills, tailoring, and micro-enterprise backing."
        )
      );
    }
  }

  if (verdicts.length === 0) {
    pushIf(
      makeVerdict(
        "sparsh-pension-dlc",
        "likely_eligible",
        "Core Defence Portal",
        "Start by checking your SPARSH / Zila Sainik Board profile for pension and dependent documentation."
      )
    );
  }

  return verdicts;
}
