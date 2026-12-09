import { FamilyRole, LanguageCode, WelfareCategory } from "@/types/welfare";

export interface LanguageOption {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  speechLocale: string;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: "en", nativeLabel: "English", englishLabel: "English", speechLocale: "en-IN" },
  { code: "hi", nativeLabel: "हिन्दी", englishLabel: "Hindi", speechLocale: "hi-IN" },
  { code: "pa", nativeLabel: "ਪੰਜਾਬੀ", englishLabel: "Punjabi", speechLocale: "pa-IN" },
  { code: "mr", nativeLabel: "मराठी", englishLabel: "Marathi", speechLocale: "mr-IN" },
  { code: "ta", nativeLabel: "தமிழ்", englishLabel: "Tamil", speechLocale: "ta-IN" },
  { code: "te", nativeLabel: "తెలుగు", englishLabel: "Telugu", speechLocale: "te-IN" },
  { code: "bn", nativeLabel: "বাংলা", englishLabel: "Bengali", speechLocale: "bn-IN" },
];

export interface LocalizedJourneyCopy {
  title: string;
  subtitle: string;
}

export interface UIStrings {
  skipToContent: string;
  brandTitle: string;
  brandSubtitle: string;
  opsecBadge: string;
  geminiSettingsBtn: string;
  architectureBtn: string;
  heroTitle: string;
  heroLead: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroMetrics: {
    schemesLabel: string;
    schemesSub: string;
    portalsLabel: string;
    portalsSub: string;
    langLabel: string;
    langSub: string;
    safetyLabel: string;
    safetySub: string;
  };
  navAssistant: string;
  navLifeEvents: string;
  navSchemes: string;
  navPortals: string;
  navEligibility: string;
  lifeEventsHeading: string;
  lifeEventsSubheading: string;
  launchGuidedPlanBtn: string;
  lifeEventCopy: Record<string, LocalizedJourneyCopy>;
  profileLabel: string;
  branchLabel: string;
  categoryLabel: string;
  askHeading: string;
  askSubheading: string;
  inputLabel: string;
  inputPlaceholder: string;
  askButton: string;
  askingButton: string;
  quickPromptsLabel: string;
  attachCircularLabel: string;
  sampleCircularsLabel: string;
  listenBtn: string;
  stopListeningBtn: string;
  voiceInputBtn: string;
  downloadPlanBtn: string;
  printPlanBtn: string;
  inspectTraceLabel: string;
  schemesHeading: string;
  schemesSubheading: string;
  searchSchemesLabel: string;
  searchSchemesPlaceholder: string;
  viewGuideBtn: string;
  visitPortalBtn: string;
  portalsHeading: string;
  portalsSubheading: string;
  eligibilityHeading: string;
  eligibilitySubheading: string;
  checklistTitle: string;
  officialLinksTitle: string;
  disclaimerTitle: string;
  closeModal: string;
  newConversationBtn: string;
  demoOpsecBtn: string;
  demoPiiBtn: string;
  explainPlanBtn: string;
  eligibleMatchedLabel: string;
  coreDocsFolderTitle: string;
  calcHeading: string;
  calcSubheading: string;
  roles: Record<FamilyRole, string>;
  categories: Record<WelfareCategory, string>;
  samplePrompts: string[];
}

const EN_STRINGS: UIStrings = {
  skipToContent: "Skip to main content",
  brandTitle: "SAINIK SAMBAL",
  brandSubtitle: "AI-Powered Welfare Companion for Military Families",
  opsecBadge: "Civilian Family Welfare Only • Zero Operational Data",
  geminiSettingsBtn: "AI Mode & Key",
  architectureBtn: "Prompt Architecture",
  heroTitle: "One trusted gateway for every military family welfare benefit",
  heroLead:
    "Discover eligible Indian Armed Forces schemes, scholarships, ECHS healthcare, SPARSH pensions, and Veer Nari support — explained simply in your preferred language with verified official links and document checklists.",
  heroPrimaryCta: "Ask Sainik Sambal AI",
  heroSecondaryCta: "Check Scheme Eligibility",
  heroMetrics: {
    schemesLabel: "Curated Welfare Guides",
    schemesSub: "Scholarships, Health, Pension, Veer Nari",
    portalsLabel: "Official Govt Portals",
    portalsSub: "Verified .gov.in & official helplines",
    langLabel: "Indian Languages + Voice",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC & PII Shield",
    safetySub: "Zero deployment or Aadhaar retention",
  },
  navAssistant: "AI Sahayak",
  navLifeEvents: "Life Journeys",
  navSchemes: "Welfare Schemes",
  navEligibility: "Eligibility Finder",
  navPortals: "Official Portals",
  lifeEventsHeading: "Start by Your Family's Life Situation",
  lifeEventsSubheading:
    "Choose a common transition to get a tailored multi-scheme action plan and document checklist in one click.",
  launchGuidedPlanBtn: "Launch Guided Plan",
  lifeEventCopy: {
    "station-transfer": {
      title: "Station Transfer & School Continuity",
      subtitle: "KVS Priority I, Army Public School transfers & 7-year posting certificate",
    },
    "college-pmss": {
      title: "College Admission & Scholarships",
      subtitle: "PMSS Rs. 3,000/2,500 monthly grant, RMEWF & Sainik School quota",
    },
    "retirement-transition": {
      title: "Retirement & Veteran Transition",
      subtitle: "ECHS 64KB Smart Card, SPARSH PPO/DLC, ZSB card & DGR second career",
    },
    "veer-nari-support": {
      title: "Veer Nari & Bereavement Care",
      subtitle: "Veerangana Sewa Kendra, Family Pension, ex-gratia & ASHA special education",
    },
    "medical-emergency": {
      title: "Hospital Emergency & Well-being",
      subtitle: "ECHS 48-hour emergency rule, AFFDF serious disease grant & Tele-MANAS 14416",
    },
  },
  profileLabel: "I am seeking support as",
  branchLabel: "Service branch",
  categoryLabel: "Support category",
  askHeading: "Sainik Sambal AI Sahayak",
  askSubheading:
    "Ask in plain English, Hindi, or regional languages — or attach a scheme notice/photo. Responses are grounded strictly in verified KSB, DESW, ECHS, SPARSH, DGR, and AWES guidelines.",
  inputLabel: "Describe what support or scheme information you need",
  inputPlaceholder:
    "Example: My daughter is starting B.Tech — how do we apply for PMSS scholarship and what documents are needed?",
  askButton: "Get Grounded Guidance",
  askingButton: "Searching verified portals...",
  quickPromptsLabel: "Try a common family query:",
  attachCircularLabel: "Attach Notice / Circular / Rejection Slip (PNG, JPG, PDF)",
  sampleCircularsLabel: "Test Circular Analyzer with 1 click:",
  listenBtn: "Listen Aloud",
  stopListeningBtn: "Stop Audio",
  voiceInputBtn: "Speak Query",
  downloadPlanBtn: "Download Action Plan (.txt)",
  printPlanBtn: "Print Checklist",
  inspectTraceLabel: "Inspect AI Prompt Engineering, RAG Grounding & Safety Trace",
  schemesHeading: "Centralized Welfare Schemes Directory",
  schemesSubheading:
    "Browse verified schemes across education, healthcare, pensions, housing, and widow assistance.",
  searchSchemesLabel: "Filter schemes by keyword",
  searchSchemesPlaceholder: "Search PMSS, ECHS, SPARSH, school, marriage grant...",
  viewGuideBtn: "View Eligibility & Documents",
  visitPortalBtn: "Official Portal",
  portalsHeading: "Trusted Official Portals & Helplines",
  portalsSubheading:
    "Direct access to authentic Government of India and Defence Welfare portals.",
  eligibilityHeading: "Quick Family Eligibility & Document Navigator",
  eligibilitySubheading:
    "Select who needs help and run the 20-second rule check to see matching schemes, threshold checks, and core documents.",
  checklistTitle: "Documents You Will Typically Need",
  officialLinksTitle: "Verified Official Sources",
  disclaimerTitle: "Important Guidance & Safety Boundary",
  closeModal: "Close",
  newConversationBtn: "New Conversation",
  demoOpsecBtn: "Demo OPSEC Block",
  demoPiiBtn: "Demo PII Masking",
  explainPlanBtn: "Explain My Plan with AI",
  eligibleMatchedLabel: "Eligible Schemes Matched",
  coreDocsFolderTitle: "Core Document Folder for This Profile",
  calcHeading: "20-Second Eligibility & Threshold Checker",
  calcSubheading:
    "Check PMSS 60% marks, Havildar RMEWF rank rules, and ECHS pensioner status before applying (no personal IDs required).",
  roles: {
    all: "All Family Members",
    serving_spouse: "Serving Personnel Spouse",
    veteran: "Ex-Serviceman (Veteran)",
    veer_nari: "Veer Nari / Widow (NoK)",
    dependent_child: "Dependent Child / Student",
    dependent_parent: "Dependent Parent",
  },
  categories: {
    all: "All Categories",
    education: "Education & Scholarships",
    healthcare: "Healthcare & Well-being",
    financial: "Financial & SPARSH Pension",
    widow_nok: "Veer Nari & Spouse Welfare",
    housing_csd: "Housing & CSD Canteen",
    resettlement: "Resettlement & Careers",
  },
  samplePrompts: [
    "My child got admission in B.Tech — how to apply for PMSS scholarship and which documents are required?",
    "How do I complete annual SPARSH Digital Life Certificate or initiate Family Pension?",
    "How does ECHS emergency hospitalization and 64KB Smart Card referral work?",
    "What support is available for Veer Naris and children with special needs?",
    "We are transferring stations — how do KVS Priority I and Army Public School admissions work?",
  ],
};

const HI_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "मुख्य सामग्री पर जाएं",
  brandTitle: "सैनिक संबल (SAINIK SAMBAL)",
  brandSubtitle: "सैन्य परिवारों के लिए AI आधारित कल्याण सहायता मंच",
  opsecBadge: "केवल नागरिक परिवार कल्याण • कोई गोपनीय या तैनाती डेटा नहीं",
  geminiSettingsBtn: "AI मोड व कुंजी",
  architectureBtn: "प्रॉम्प्ट आर्किटेक्चर",
  heroTitle: "सैन्य परिवारों की हर कल्याणकारी योजना के लिए एक विश्वसनीय मंच",
  heroLead:
    "सरकारी छात्रवृत्ति, ECHS स्वास्थ्य सेवा, SPARSH पेंशन, वीरांगना सहायता और आवश्यक दस्तावेज़ों की जानकारी अपनी भाषा में सरल शब्दों और आधिकारिक लिंक के साथ प्राप्त करें।",
  heroPrimaryCta: "सैनिक संबल AI से पूछें",
  heroSecondaryCta: "पात्रता जांचें",
  heroMetrics: {
    schemesLabel: "सत्यापित कल्याण गाइड",
    schemesSub: "छात्रवृत्ति, स्वास्थ्य, पेंशन, वीर नारी",
    portalsLabel: "आधिकारिक सरकारी पोर्टल",
    portalsSub: "सत्यापित .gov.in व हेल्पलाइन",
    langLabel: "भारतीय भाषाएं व आवाज़",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC व PII सुरक्षा",
    safetySub: "शून्य तैनाती या आधार संग्रह",
  },
  navAssistant: "AI सहायक",
  navLifeEvents: "जीवन परिस्थिति",
  navSchemes: "कल्याण योजनाएं",
  navEligibility: "पात्रता मार्गदर्शक",
  navPortals: "आधिकारिक पोर्टल",
  lifeEventsHeading: "अपने परिवार की परिस्थिति के अनुसार शुरू करें",
  lifeEventsSubheading:
    "एक क्लिक में उपयुक्त योजनाओं और दस्तावेज़ चेकलिस्ट की संपूर्ण कार्ययोजना प्राप्त करें।",
  launchGuidedPlanBtn: "मार्गदर्शित योजना देखें",
  lifeEventCopy: {
    "station-transfer": {
      title: "स्टेशन ट्रांसफर व स्कूल निरंतरता",
      subtitle: "KVS प्राथमिकता I, आर्मी पब्लिक स्कूल प्रवेश व 7-वर्ष ट्रांसफर प्रमाणपत्र",
    },
    "college-pmss": {
      title: "कॉलेज प्रवेश व छात्रवृत्ति",
      subtitle: "PMSS ₹3,000/₹2,500 मासिक सहायता, RMEWF व सैनिक स्कूल कोटा",
    },
    "retirement-transition": {
      title: "सेवानिवृत्ति व पूर्व सैनिक संक्रमण",
      subtitle: "ECHS 64KB कार्ड, SPARSH PPO/DLC, ZSB कार्ड व DGR रोजगार",
    },
    "veer-nari-support": {
      title: "वीर नारी व पारिवारिक संबल",
      subtitle: "वीरांगना सेवा केंद्र, फैमिली पेंशन, अनुग्रह राशि व ASHA विशेष स्कूल",
    },
    "medical-emergency": {
      title: "आपातकालीन चिकित्सा व मानसिक देखभाल",
      subtitle: "ECHS 48-घंटे नियम, AFFDF गंभीर रोग सहायता व Tele-MANAS 14416",
    },
  },
  profileLabel: "मैं सहायता खोज रहा/रही हूं",
  branchLabel: "सेवा शाखा",
  categoryLabel: "सहायता श्रेणी",
  askHeading: "सैनिक संबल AI सहायक",
  askSubheading:
    "सरल हिंदी या क्षेत्रीय भाषाओं में पूछें — या नोटिस/दस्तावेज़ की फोटो जोड़ें। उत्तर केवल सत्यापित KSB, DESW, ECHS, SPARSH और DGR स्रोतों पर आधारित होते हैं।",
  inputLabel: "आपको किस योजना, दस्तावेज़ या सहायता की जानकारी चाहिए?",
  inputPlaceholder:
    "उदाहरण: मेरी बेटी का B.Tech में प्रवेश हुआ है — PMSS छात्रवृत्ति के लिए आवेदन और दस्तावेज़ बताएं।",
  askButton: "सटीक मार्गदर्शन पाएं",
  askingButton: "आधिकारिक स्रोत खोजे जा रहे हैं...",
  quickPromptsLabel: "प्रमुख पारिवारिक प्रश्न आज़माएं:",
  attachCircularLabel: "सर्कुलर / नोटिस / फ़ॉर्म संलग्न करें (PNG, JPG, PDF)",
  sampleCircularsLabel: "सैंपल नोटिस विश्लेषण आज़माएं:",
  listenBtn: "सुनें",
  stopListeningBtn: "रोकें",
  voiceInputBtn: "बोलकर पूछें",
  downloadPlanBtn: "कार्ययोजना डाउनलोड करें (.txt)",
  printPlanBtn: "चेकलिस्ट प्रिंट करें",
  inspectTraceLabel: "AI प्रॉम्प्ट इंजीनियरिंग, RAG स्कोर और सुरक्षा जांच देखें",
  schemesHeading: "केंद्रीकृत कल्याण योजना निर्देशिका",
  schemesSubheading:
    "शिक्षा, स्वास्थ्य, पेंशन, आवास और वीर नारी सहायता योजनाओं की सत्यापित जानकारी।",
  searchSchemesLabel: "योजना खोजें",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, स्कूल, विवाह अनुदान खोजें...",
  viewGuideBtn: "पात्रता व दस्तावेज़ देखें",
  visitPortalBtn: "आधिकारिक पोर्टल",
  portalsHeading: "विश्वसनीय आधिकारिक पोर्टल व हेल्पलाइन",
  portalsSubheading: "भारत सरकार और रक्षा कल्याण विभाग के सीधे पोर्टल लिंक।",
  eligibilityHeading: "त्वरित पात्रता व दस्तावेज़ मार्गदर्शक",
  eligibilitySubheading:
    "अपनी श्रेणी चुनें और 20-सेकंड नियम जांच से उपयुक्त योजनाएं व दस्तावेज़ सूची देखें।",
  checklistTitle: "आवश्यक दस्तावेज़ों की सूची",
  officialLinksTitle: "सत्यापित आधिकारिक स्रोत",
  disclaimerTitle: "महत्वपूर्ण सुरक्षा व अस्वीकरण सूचना",
  closeModal: "बंद करें",
  newConversationBtn: "नया संवाद शुरू करें",
  demoOpsecBtn: "OPSEC सुरक्षा जांच",
  demoPiiBtn: "PII गोपनीयता मास्क जांच",
  explainPlanBtn: "AI से योजना समझें",
  eligibleMatchedLabel: "उपयुक्त कल्याण योजनाएं",
  coreDocsFolderTitle: "इस प्रोफ़ाइल के लिए आवश्यक दस्तावेज़ फ़ोल्डर",
  calcHeading: "20-सेकंड पात्रता व नियम जांचकर्ता",
  calcSubheading:
    "आवेदन से पहले PMSS 60% अंक, हवलदार RMEWF रैंक व ECHS पेंशन नियम जांचें (कोई व्यक्तिगत ID आवश्यक नहीं)।",
  roles: {
    all: "सभी परिवारजन",
    serving_spouse: "सेवारत सैनिक की पत्नी/पति",
    veteran: "पूर्व सैनिक (ESM)",
    veer_nari: "वीर नारी / विधवा (NoK)",
    dependent_child: "आश्रित संतान / विद्यार्थी",
    dependent_parent: "आश्रित माता-पिता",
  },
  categories: {
    all: "सभी श्रेणियां",
    education: "शिक्षा व छात्रवृत्ति",
    healthcare: "स्वास्थ्य व मानसिक देखभाल",
    financial: "पेंशन (SPARSH) व वित्तीय अनुदान",
    widow_nok: "वीर नारी व परिवार कल्याण",
    housing_csd: "आवास (AWHO) व CSD कैंटीन",
    resettlement: "पुनर्वास व रोजगार (DGR)",
  },
  samplePrompts: [
    "मेरी बेटी का B.Tech में एडमिशन हुआ है — PMSS छात्रवृत्ति कैसे मिलेगी और कौन से दस्तावेज़ लगेंगे?",
    "SPARSH पर वार्षिक जीवन प्रमाण पत्र (DLC) या फैमिली पेंशन कैसे शुरू करें?",
    "ECHS स्मार्ट कार्ड और आपातकालीन अस्पताल में भर्ती के क्या नियम हैं?",
    "वीर नारियों और विशेष आवश्यकता वाले बच्चों के लिए कौन सी सहायता उपलब्ध है?",
  ],
};

const PA_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "ਮੁੱਖ ਸਮੱਗਰੀ 'ਤੇ ਜਾਓ",
  brandTitle: "ਸੈਨਿਕ ਸੰਬਲ (SAINIK SAMBAL)",
  brandSubtitle: "ਫ਼ੌਜੀ ਪਰਿਵਾਰਾਂ ਲਈ AI ਅਧਾਰਤ ਭਲਾਈ ਸਹਾਇਤਾ ਪਲੇਟਫਾਰਮ",
  opsecBadge: "ਸਿਰਫ਼ ਪਰਿਵਾਰਕ ਭਲਾਈ ਲਈ • ਕੋਈ ਗੁਪਤ ਜਾਣਕਾਰੀ ਨਹੀਂ",
  geminiSettingsBtn: "AI ਮੋਡ ਅਤੇ ਕੁੰਜੀ",
  architectureBtn: "ਪ੍ਰੌਂਪਟ ਢਾਂਚਾ",
  heroTitle: "ਫ਼ੌਜੀ ਪਰਿਵਾਰਾਂ ਦੀਆਂ ਸਾਰੀਆਂ ਭਲਾਈ ਯੋਜਨਾਵਾਂ ਲਈ ਇੱਕ ਭਰੋਸੇਮੰਦ ਮੰਚ",
  heroLead:
    "ਵਿਦਿਅਕ ਵਜ਼ੀਫ਼ੇ, ECHS ਸਿਹਤ ਸੇਵਾਵਾਂ, SPARSH ਪੈਨਸ਼ਨ, ਵੀਰ ਨਾਰੀ ਸਹਾਇਤਾ ਅਤੇ ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਜਾਣਕਾਰੀ ਆਪਣੀ ਭਾਸ਼ਾ ਵਿੱਚ ਅਧਿਕਾਰਤ ਲਿੰਕਾਂ ਸਮੇਤ ਪ੍ਰਾਪਤ ਕਰੋ।",
  heroPrimaryCta: "AI ਸਹਾਇਕ ਨੂੰ ਪੁੱਛੋ",
  heroSecondaryCta: "ਯੋਗਤਾ ਜਾਂਚੋ",
  heroMetrics: {
    schemesLabel: "ਪ੍ਰਮਾਣਿਤ ਭਲਾਈ ਗਾਈਡ",
    schemesSub: "ਵਜ਼ੀਫ਼ੇ, ਸਿਹਤ, ਪੈਨਸ਼ਨ, ਵੀਰ ਨਾਰੀ",
    portalsLabel: "ਅਧਿਕਾਰਤ ਸਰਕਾਰੀ ਪੋਰਟਲ",
    portalsSub: "ਪ੍ਰਮਾਣਿਤ .gov.in ਅਤੇ ਹੈਲਪਲਾਈਨ",
    langLabel: "ਭਾਰਤੀ ਭਾਸ਼ਾਵਾਂ ਅਤੇ ਆਵਾਜ਼",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC ਅਤੇ PII ਸੁਰੱਖਿਆ",
    safetySub: "ਕੋਈ ਤਾਇਨਾਤੀ ਜਾਂ ਆਧਾਰ ਡੇਟਾ ਨਹੀਂ",
  },
  navAssistant: "AI ਸਹਾਇਕ",
  navLifeEvents: "ਪਰਿਵਾਰਕ ਹਾਲਾਤ",
  navSchemes: "ਭਲਾਈ ਯੋਜਨਾਵਾਂ",
  navEligibility: "ਯੋਗਤਾ ਖੋਜ",
  navPortals: "ਅਧਿਕਾਰਤ ਪੋਰਟਲ",
  lifeEventsHeading: "ਆਪਣੇ ਪਰਿਵਾਰ ਦੀ ਮੌਜੂਦਾ ਸਥਿਤੀ ਚੁਣੋ",
  lifeEventsSubheading:
    "ਇੱਕ ਕਲਿੱਕ ਵਿੱਚ ਯੋਜਨਾਵਾਂ, ਨਿਯਮਾਂ ਅਤੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਸੂਚੀ ਪ੍ਰਾਪਤ ਕਰੋ।",
  launchGuidedPlanBtn: "ਮਾਰਗਦਰਸ਼ਨ ਸ਼ੁਰੂ ਕਰੋ",
  lifeEventCopy: {
    "station-transfer": {
      title: "ਸਟੇਸ਼ਨ ਬਦਲੀ ਅਤੇ ਸਕੂਲ ਦਾਖਲਾ",
      subtitle: "KVS ਤਰਜੀਹ I, ਆਰਮੀ ਪਬਲਿਕ ਸਕੂਲ ਬਦਲੀ ਅਤੇ 7-ਸਾਲਾ ਸਰਟੀਫਿਕੇਟ",
    },
    "college-pmss": {
      title: "ਕਾਲਜ ਦਾਖਲਾ ਅਤੇ ਵਜ਼ੀਫ਼ੇ",
      subtitle: "PMSS ₹3,000/₹2,500 ਮਹੀਨਾਵਾਰ, RMEWF ਅਤੇ ਸੈਨਿਕ ਸਕੂਲ ਕੋਟਾ",
    },
    "retirement-transition": {
      title: "ਰਿਟਾਇਰਮੈਂਟ ਅਤੇ ਸਾਬਕਾ ਸੈਨਿਕ ਸੇਵਾਵਾਂ",
      subtitle: "ECHS 64KB ਕਾਰਡ, SPARSH PPO/DLC, ZSB ਅਤੇ DGR ਰੁਜ਼ਗਾਰ",
    },
    "veer-nari-support": {
      title: "ਵੀਰ ਨਾਰੀ ਅਤੇ ਪਰਿਵਾਰ ਸਹਾਇਤਾ",
      subtitle: "ਵੀਰਾਂਗਨਾ ਸੇਵਾ ਕੇਂਦਰ, ਫੈਮਿਲੀ ਪੈਨਸ਼ਨ, ਐਕਸ-ਗ੍ਰੇਸ਼ੀਆ ਅਤੇ ASHA ਸਕੂਲ",
    },
    "medical-emergency": {
      title: "ਮੈਡੀਕਲ ਐਮਰਜੈਂਸੀ ਅਤੇ ਸਿਹਤ ਸਹਾਇਤਾ",
      subtitle: "ECHS 48-ਘੰਟੇ ਨਿਯਮ, AFFDF ਗ੍ਰਾਂਟ ਅਤੇ Tele-MANAS 14416",
    },
  },
  profileLabel: "ਮੈਂ ਸਹਾਇਤਾ ਲੱਭ ਰਿਹਾ/ਰਹੀ ਹਾਂ",
  branchLabel: "ਸੇਵਾ ਸ਼ਾਖਾ",
  categoryLabel: "ਸਹਾਇਤਾ ਸ਼੍ਰੇਣੀ",
  askHeading: "ਸੈਨਿਕ ਸੰਬਲ AI ਸਹਾਇਕ",
  askSubheading:
    "ਪੰਜਾਬੀ, ਹਿੰਦੀ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੁੱਛੋ — ਜਾਂ ਨੋਟਿਸ ਦੀ ਫੋਟੋ ਨੱਥੀ ਕਰੋ। ਜਵਾਬ ਪ੍ਰਮਾਣਿਤ KSB, ECHS, SPARSH ਅਤੇ DESW ਸਰੋਤਾਂ 'ਤੇ ਅਧਾਰਤ ਹਨ।",
  inputLabel: "ਤੁਹਾਨੂੰ ਕਿਸ ਯੋਜਨਾ ਜਾਂ ਦਸਤਾਵੇਜ਼ ਬਾਰੇ ਜਾਣਕਾਰੀ ਚਾਹੀਦੀ ਹੈ?",
  inputPlaceholder:
    "ਉਦਾਹਰਨ: ਮੇਰੀ ਧੀ ਦਾ B.Tech ਵਿੱਚ ਦਾਖਲਾ ਹੋਇਆ ਹੈ — PMSS ਵਜ਼ੀਫ਼ੇ ਲਈ ਅਰਜ਼ੀ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਦੱਸੋ।",
  askButton: "ਸਹੀ ਮਾਰਗਦਰਸ਼ਨ ਲਓ",
  askingButton: "ਅਧਿਕਾਰਤ ਸਰੋਤ ਲੱਭੇ ਜਾ ਰਹੇ ਹਨ...",
  quickPromptsLabel: "ਆਮ ਪਰਿਵਾਰਕ ਸਵਾਲ ਅਜ਼ਮਾਓ:",
  attachCircularLabel: "ਨੋਟਿਸ / ਸਰਕੂਲਰ ਨੱਥੀ ਕਰੋ (PNG, JPG, PDF)",
  sampleCircularsLabel: "1-ਕਲਿੱਕ ਨੋਟਿਸ ਜਾਂਚ ਅਜ਼ਮਾਓ:",
  listenBtn: "ਸੁਣੋ",
  stopListeningBtn: "ਰੋਕੋ",
  voiceInputBtn: "ਬੋਲ ਕੇ ਪੁੱਛੋ",
  downloadPlanBtn: "ਕਾਰਜ ਯੋਜਨਾ ਡਾਊਨਲੋਡ (.txt)",
  printPlanBtn: "ਚੈੱਕਲਿਸਟ ਪ੍ਰਿੰਟ ਕਰੋ",
  inspectTraceLabel: "AI ਪ੍ਰੌਂਪਟ, RAG ਸਕੋਰ ਅਤੇ ਸੁਰੱਖਿਆ ਜਾਂਚ ਦੇਖੋ",
  schemesHeading: "ਭਲਾਈ ਯੋਜਨਾਵਾਂ ਦੀ ਸੂਚੀ",
  schemesSubheading: "ਸਿੱਖਿਆ, ਸਿਹਤ, ਪੈਨਸ਼ਨ, ਘਰ ਅਤੇ ਵੀਰ ਨਾਰੀ ਯੋਜਨਾਵਾਂ ਦੀ ਪੂਰੀ ਜਾਣਕਾਰੀ।",
  searchSchemesLabel: "ਸ਼ਬਦ ਰਾਹੀਂ ਯੋਜਨਾ ਲੱਭੋ",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, ਸਕੂਲ, ਵਿਆਹ ਗ੍ਰਾਂਟ ਲੱਭੋ...",
  viewGuideBtn: "ਯੋਗਤਾ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਦੇਖੋ",
  visitPortalBtn: "ਅਧਿਕਾਰਤ ਪੋਰਟਲ",
  portalsHeading: "ਅਧਿਕਾਰਤ ਪੋਰਟਲ ਅਤੇ ਹੈਲਪਲਾਈਨ",
  portalsSubheading: "ਭਾਰਤ ਸਰਕਾਰ ਅਤੇ ਰੱਖਿਆ ਭਲਾਈ ਵਿਭਾਗ ਦੇ ਅਧਿਕਾਰਤ ਲਿੰਕ।",
  eligibilityHeading: "ਤੁਰੰਤ ਯੋਗਤਾ ਅਤੇ ਦਸਤਾਵੇਜ਼ ਖੋਜਕ",
  eligibilitySubheading:
    "ਆਪਣੀ ਸ਼੍ਰੇਣੀ ਚੁਣੋ ਅਤੇ 20-ਸਕਿੰਟ ਨਿਯਮ ਜਾਂਚ ਨਾਲ ਢੁਕਵੀਆਂ ਯੋਜਨਾਵਾਂ ਦੇਖੋ।",
  checklistTitle: "ਲੋੜੀਂਦੇ ਦਸਤਾਵੇਜ਼ਾਂ ਦੀ ਸੂਚੀ",
  officialLinksTitle: "ਪ੍ਰਮਾਣਿਤ ਅਧਿਕਾਰਤ ਸਰੋਤ",
  disclaimerTitle: "ਮਹੱਤਵਪੂਰਨ ਸੁਰੱਖਿਆ ਅਤੇ ਅਧਿਕਾਰ ਸੂਚਨਾ",
  closeModal: "ਬੰਦ ਕਰੋ",
  newConversationBtn: "ਨਵੀਂ ਗੱਲਬਾਤ",
  demoOpsecBtn: "OPSEC ਸੁਰੱਖਿਆ ਜਾਂਚ",
  demoPiiBtn: "PII ਗੁਪਤਤਾ ਜਾਂਚ",
  explainPlanBtn: "AI ਨਾਲ ਯੋਜਨਾ ਸਮਝੋ",
  eligibleMatchedLabel: "ਢੁਕਵੀਆਂ ਭਲਾਈ ਯੋਜਨਾਵਾਂ",
  coreDocsFolderTitle: "ਇਸ ਪ੍ਰੋਫਾਈਲ ਲਈ ਜ਼ਰੂਰੀ ਦਸਤਾਵੇਜ਼",
  calcHeading: "20-ਸਕਿੰਟ ਯੋਗਤਾ ਅਤੇ ਨਿਯਮ ਜਾਂਚ",
  calcSubheading:
    "PMSS 60% ਅੰਕ, ਹਵਾਲਦਾਰ RMEWF ਰੈਂਕ ਅਤੇ ECHS ਪੈਨਸ਼ਨ ਨਿਯਮਾਂ ਦੀ ਜਾਂਚ ਕਰੋ।",
  roles: {
    all: "ਸਾਰੇ ਪਰਿਵਾਰਕ ਮੈਂਬਰ",
    serving_spouse: "ਸੇਵਾ ਕਰ ਰਹੇ ਸੈਨਿਕ ਦਾ ਜੀਵਨ ਸਾਥੀ",
    veteran: "ਸਾਬਕਾ ਸੈਨਿਕ (ESM)",
    veer_nari: "ਵੀਰ ਨਾਰੀ / ਵਿਧਵਾ",
    dependent_child: "ਨਿਰਭਰ ਬੱਚੇ / ਵਿਦਿਆਰਥੀ",
    dependent_parent: "ਨਿਰਭਰ ਮਾਤਾ-ਪਿਤਾ",
  },
  categories: {
    all: "ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ",
    education: "ਸਿੱਖਿਆ ਅਤੇ ਵਜ਼ੀਫ਼ੇ",
    healthcare: "ਸਿਹਤ ਅਤੇ ECHS",
    financial: "SPARSH ਪੈਨਸ਼ਨ ਅਤੇ ਗ੍ਰਾਂਟ",
    widow_nok: "ਵੀਰ ਨਾਰੀ ਅਤੇ ਪਰਿਵਾਰ ਭਲਾਈ",
    housing_csd: "ਘਰ (AWHO) ਅਤੇ CSD ਕੰਟੀਨ",
    resettlement: "ਪੁਨਰਵਾਸ ਅਤੇ ਰੁਜ਼ਗਾਰ (DGR)",
  },
  samplePrompts: [
    "ਮੇਰੇ ਬੱਚੇ ਦਾ B.Tech ਵਿੱਚ ਦਾਖਲਾ ਹੋਇਆ ਹੈ — PMSS ਵਜ਼ੀਫ਼ੇ ਲਈ ਅਰਜ਼ੀ ਕਿਵੇਂ ਦੇਈਏ?",
    "SPARSH 'ਤੇ ਸਾਲਾਨਾ ਜੀਵਨ ਪ੍ਰਮਾਣ (DLC) ਜਾਂ ਫੈਮਿਲੀ ਪੈਨਸ਼ਨ ਕਿਵੇਂ ਅੱਪਡੇਟ ਕਰੀਏ?",
    "ECHS ਸਮਾਰਟ ਕਾਰਡ ਅਤੇ ਐਮਰਜੈਂਸੀ ਹਸਪਤਾਲ ਨਿਯਮ ਕੀ ਹਨ?",
  ],
};

const MR_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "मुख्य मजकुरावर जा",
  brandTitle: "सैनिक संबल (SAINIK SAMBAL)",
  brandSubtitle: "लष्करी कुटुंबांसाठी AI-आधारित कल्याण सहाय्य मंच",
  opsecBadge: "केवळ नागरी कुटुंब कल्याण • कोणतीही गोपनीय माहिती नाही",
  geminiSettingsBtn: "AI मोड व की",
  architectureBtn: "प्रॉम्प्ट रचना",
  heroTitle: "सैनिकांच्या कुटुंबियांसाठी सर्व कल्याणकारी योजनांचे एक विश्वासार्ह केंद्र",
  heroLead:
    "शैक्षणिक शिष्यवृत्ती, ECHS आरोग्यसेवा, SPARSH पेन्शन, वीर नारी सहाय्य आणि कागदपत्रांची माहिती आपल्या भाषेत अधिकृत लिंकसह मिळवा.",
  heroPrimaryCta: "AI सहाय्यकाला विचारा",
  heroSecondaryCta: "पात्रता तपासा",
  heroMetrics: {
    schemesLabel: "सत्यापित कल्याण मार्गदर्शिका",
    schemesSub: "शिष्यवृत्ती, आरोग्य, पेन्शन, वीर नारी",
    portalsLabel: "अधिकृत सरकारी पोर्टल्स",
    portalsSub: "सत्यापित .gov.in व हेल्पलाइन",
    langLabel: "भारतीय भाषा व आवाज",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC व PII संरक्षण",
    safetySub: "शून्य गोपनीय किंवा आधार साठवण",
  },
  navAssistant: "AI सहाय्यक",
  navLifeEvents: "प्रसंगानुसार मदत",
  navSchemes: "कल्याण योजना",
  navEligibility: "पात्रता शोधक",
  navPortals: "अधिकृत पोर्टल्स",
  lifeEventsHeading: "कुटुंबाच्या परिस्थितीनुसार योजना निवडा",
  lifeEventsSubheading:
    "एका क्लिकमध्ये संबंधित योजना, नियम आणि कागदपत्रांची यादी मिळवा.",
  launchGuidedPlanBtn: "मार्गदर्शित आराखडा पहा",
  lifeEventCopy: {
    "station-transfer": {
      title: "बदली (Transfer) व शाळा प्रवेश",
      subtitle: "KVS प्राधान्य I, आर्मी पब्लिक स्कूल व ७ वर्षांचे बदली प्रमाणपत्र",
    },
    "college-pmss": {
      title: "महाविद्यालय प्रवेश व शिष्यवृत्ती",
      subtitle: "PMSS ₹३,०००/₹२,५०० मासिक मदत, RMEWF व सैनिक स्कूल कोटा",
    },
    "retirement-transition": {
      title: "निवृत्ती व माजी सैनिक सेवा",
      subtitle: "ECHS ६४KB कार्ड, SPARSH PPO/DLC, ZSB कार्ड व DGR रोजगार",
    },
    "veer-nari-support": {
      title: "वीर नारी व कुटुंब आधार",
      subtitle: "वीरांगना सेवा केंद्र, फॅमिली पेन्शन, अनुदान व ASHA विशेष शाळा",
    },
    "medical-emergency": {
      title: "वैद्यकीय आणीबाणी व आरोग्य",
      subtitle: "ECHS ४८-तास नियम, AFFDF गंभीर आजार मदत व Tele-MANAS १४४१६",
    },
  },
  profileLabel: "मी सहाय्य शोधत आहे",
  branchLabel: "सेवा शाखा",
  categoryLabel: "मदत श्रेणी",
  askHeading: "सैनिक संबल AI सहाय्यक",
  askSubheading:
    "सोप्या मराठी, हिंदी किंवा इंग्रजी भाषेत विचारा — किंवा नोटीसचा फोटो जोडा. उत्तरे केवळ सत्यापित KSB, ECHS, SPARSH व DESW पोर्टल्सवर आधारित आहेत.",
  inputLabel: "कोणत्या योजनेची किंवा कागदपत्रांची माहिती हवी आहे?",
  inputPlaceholder:
    "उदा.: माझ्या मुलीचा B.Tech प्रवेश झाला आहे — PMSS शिष्यवृत्तीसाठी अर्ज व कागदपत्रे सांगा.",
  askButton: "मार्गदर्शन मिळवा",
  askingButton: "अधिकृत माहिती तपासली जात आहे...",
  quickPromptsLabel: "नेहमीचे कौटुंबिक प्रश्न वापरून पहा:",
  attachCircularLabel: "नोटीस / परिपत्रक जोडा (PNG, JPG, PDF)",
  sampleCircularsLabel: "१-क्लिक सॅम्पल नोटीस तपासा:",
  listenBtn: "ऐका",
  stopListeningBtn: "थांबवा",
  voiceInputBtn: "बोलून विचारा",
  downloadPlanBtn: "कृती आराखडा डाउनलोड (.txt)",
  printPlanBtn: "यादी प्रिंट करा",
  inspectTraceLabel: "AI प्रॉम्प्ट रचना, RAG गुण व सुरक्षा तपासणी पहा",
  schemesHeading: "कल्याणकारी योजनांची माहिती",
  schemesSubheading: "शिक्षण, आरोग्य, पेन्शन, घर व वीर नारी योजनांची अधिकृत माहिती.",
  searchSchemesLabel: "शब्दानुसार योजना शोधा",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, शाळा, विवाह अनुदान शोधा...",
  viewGuideBtn: "पात्रता व कागदपत्रे पहा",
  visitPortalBtn: "अधिकृत पोर्टल",
  portalsHeading: "अधिकृत पोर्टल्स व हेल्पलाइन",
  portalsSubheading: "भारत सरकार व संरक्षण कल्याण विभागाचे अधिकृत दुवे.",
  eligibilityHeading: "त्वरित पात्रता व कागदपत्र मार्गदर्शक",
  eligibilitySubheading:
    "तुमची श्रेणी निवडा आणि २०-सेकंद नियम तपासणीसह योग्य योजना पहा.",
  checklistTitle: "आवश्यक कागदपत्रांची यादी",
  officialLinksTitle: "सत्यापित अधिकृत स्रोत",
  disclaimerTitle: "महत्त्वाची सुरक्षा व सूचना",
  closeModal: "बंद करा",
  newConversationBtn: "नवीन संवाद",
  demoOpsecBtn: "OPSEC सुरक्षा चाचणी",
  demoPiiBtn: "PII गोपनीयता चाचणी",
  explainPlanBtn: "AI कडून योजना समजून घ्या",
  eligibleMatchedLabel: "लागू कल्याण योजना",
  coreDocsFolderTitle: "या प्रोफाइलसाठी मुख्य कागदपत्रे",
  calcHeading: "२०-सेकंद पात्रता व नियम तपासणी",
  calcSubheading:
    "PMSS ६०% गुण, हवालदार RMEWF रँक आणि ECHS पेन्शन नियम तपासा.",
  roles: {
    all: "सर्व कुटुंब सदस्य",
    serving_spouse: "कार्यरत सैनिकाचे जोडीदार",
    veteran: "माजी सैनिक (ESM)",
    veer_nari: "वीर नारी / विधवा",
    dependent_child: "अवलंबित मुले / विद्यार्थी",
    dependent_parent: "अवलंबित आई-वडील",
  },
  categories: {
    all: "सर्व श्रेणी",
    education: "शिक्षण व शिष्यवृत्ती",
    healthcare: "आरोग्य व ECHS",
    financial: "SPARSH पेन्शन व अनुदान",
    widow_nok: "वीर नारी व कुटुंब कल्याण",
    housing_csd: "गृहनिर्माण (AWHO) व CSD",
    resettlement: "पुनर्वसन व रोजगार (DGR)",
  },
  samplePrompts: [
    "माझ्या मुलीचा B.Tech ला प्रवेश झाला आहे — PMSS शिष्यवृत्तीसाठी अर्ज कसा करावा?",
    "SPARSH वर डिजिटल जीवन प्रमाणपत्र (DLC) किंवा फॅमिली पेन्शन कशी सुरू करावी?",
    "ECHS आपत्कालीन रुग्णालय नियम व ६४KB स्मार्ट कार्ड माहिती द्या.",
  ],
};

const TA_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "முதன்மை உள்ளடக்கத்திற்குச் செல்லவும்",
  brandTitle: "சைனிக் சம்பல் (SAINIK SAMBAL)",
  brandSubtitle: "ராணுவக் குடும்பங்களுக்கான AI நல உதவி தளம்",
  opsecBadge: "குடும்ப நலன் மட்டும் • ரகசிய பாதுகாப்பு தகவல்கள் இல்லை",
  geminiSettingsBtn: "AI முறை & API சாவி",
  architectureBtn: "ப்ராம்ப்ட் கட்டமைப்பு",
  heroTitle: "ராணுவக் குடும்பங்களின் அனைத்து நலத்திட்டங்களுக்கும் ஒரே நம்பகமான தளம்",
  heroLead:
    "கல்வி உதவித்தொகை, ECHS மருத்துவ சேவைகள், SPARSH ஓய்வூதியம், வீர நாரி நலன் மற்றும் தேவையான ஆவண விவரங்களை உங்கள் மொழியில் எளிமையாகப் பெறுங்கள்.",
  heroPrimaryCta: "AI உதவியாளரிடம் கேளுங்கள்",
  heroSecondaryCta: "தகுதியை சரிபார்க்கவும்",
  heroMetrics: {
    schemesLabel: "சரிபார்க்கப்பட்ட நல வழிகாட்டிகள்",
    schemesSub: "கல்வி, மருத்துவம், ஓய்வூதியம், வீர நாரி",
    portalsLabel: "அதிகாரப்பூர்வ அரசு தளங்கள்",
    portalsSub: "சரிபார்க்கப்பட்ட .gov.in & உதவி எண்கள்",
    langLabel: "இந்திய மொழிகள் + குரல்",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC & PII பாதுகாப்பு",
    safetySub: "ரகசிய அல்லது ஆதார் சேமிப்பு இல்லை",
  },
  navAssistant: "AI உதவியாளர்",
  navLifeEvents: "வாழ்க்கை நிகழ்வுகள்",
  navSchemes: "நலத்திட்டங்கள்",
  navEligibility: "தகுதி கண்டறிதல்",
  navPortals: "அதிகாரப்பூர்வ தளங்கள்",
  lifeEventsHeading: "உங்கள் குடும்பச் சூழலின் அடிப்படையில் தொடங்குங்கள்",
  lifeEventsSubheading:
    "ஒரே கிளிக்கில் உங்களுக்கான நலத்திட்ட செயல் திட்டம் மற்றும் ஆவணப் பட்டியலைப் பெறுங்கள்.",
  launchGuidedPlanBtn: "வழிகாட்டும் திட்டத்தைத் தொடங்கு",
  lifeEventCopy: {
    "station-transfer": {
      title: "பணி இடமாற்றம் & பள்ளித் தொடர்ச்சி",
      subtitle: "KVS முன்னுரிமை I, ராணுவப் பொதுப் பள்ளி & 7-ஆண்டு மாற்றச் சான்றிதழ்",
    },
    "college-pmss": {
      title: "கல்லூரி சேர்க்கை & உதவித்தொகை",
      subtitle: "PMSS ₹3,000/₹2,500 மாதாந்திர உதவி, RMEWF & சைனிக் பள்ளி இடஒதுக்கீடு",
    },
    "retirement-transition": {
      title: "ஓய்வு & முன்னாள் வீரர் சேவைகள்",
      subtitle: "ECHS 64KB அட்டை, SPARSH PPO/DLC, ZSB & DGR மறுவேலைவாய்ப்பு",
    },
    "veer-nari-support": {
      title: "வீர நாரி & குடும்ப நல ஆதரவு",
      subtitle: "வீராங்கனை சேவை மையம், குடும்ப ஓய்வூதியம், உதவித்தொகை & ASHA பள்ளி",
    },
    "medical-emergency": {
      title: "அவசர மருத்துவம் & மனநல உதவி",
      subtitle: "ECHS 48-மணி நேர விதி, AFFDF தீவிர நோய் உதவி & Tele-MANAS 14416",
    },
  },
  profileLabel: "நான் உதவி தேடும் நிலை",
  branchLabel: "படைப் பிரிவு",
  categoryLabel: "உதவிப் பிரிவு",
  askHeading: "சைனிக் சம்பல் AI உதவியாளர்",
  askSubheading:
    "தமிழ், இந்தி அல்லது ஆங்கிலத்தில் கேளுங்கள் — அல்லது அறிவிப்பு நகலை இணைக்கவும். பதில்கள் சரிபார்க்கப்பட்ட KSB, ECHS, SPARSH ஆதாரங்களை அடிப்படையாகக் கொண்டவை.",
  inputLabel: "உங்களுக்குத் தேவையான திட்டம் அல்லது ஆவண விவரத்தைக் கூறவும்",
  inputPlaceholder:
    "எ.கா: என் மகளுக்கு B.Tech சேர்க்கை கிடைத்துள்ளது — PMSS உதவித்தொகைக்கு விண்ணப்பிக்கும் முறை மற்றும் ஆவணங்கள் என்ன?",
  askButton: "வழிகாட்டுதல் பெறுக",
  askingButton: "அதிகாரப்பூர்வ தளங்கள் தேடப்படுகின்றன...",
  quickPromptsLabel: "பொதுவான குடும்ப கேள்விகளை முயற்சிக்கவும்:",
  attachCircularLabel: "அறிவிப்பு / சுற்றறிக்கை இணைக்கவும் (PNG, JPG, PDF)",
  sampleCircularsLabel: "1-கிளிக் மாதிரி அறிவிப்பு ஆய்வு:",
  listenBtn: "கேட்கவும்",
  stopListeningBtn: "நிறுத்து",
  voiceInputBtn: "பேசி கேளுங்கள்",
  downloadPlanBtn: "செயல் திட்டத்தை பதிவிறக்கவும் (.txt)",
  printPlanBtn: "பட்டியலை அச்சிடு",
  inspectTraceLabel: "AI ப்ராம்ப்ட், RAG மதிப்பெண் & பாதுகாப்பு சோதனை விவரம்",
  schemesHeading: "நலத்திட்டங்களின் தொகுப்பு",
  schemesSubheading: "கல்வி, மருத்துவம், ஓய்வூதியம், வீட்டுவசதி மற்றும் வீர நாரி திட்டங்கள்.",
  searchSchemesLabel: "திட்டங்களைத் தேடுங்கள்",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, பள்ளி, திருமண உதவி தேடு...",
  viewGuideBtn: "தகுதி & ஆவணங்கள் பார்க்க",
  visitPortalBtn: "அதிகாரப்பூர்வ தளம்",
  portalsHeading: "அதிகாரப்பூர்வ இணையதளங்கள் & உதவி எண்கள்",
  portalsSubheading: "இந்திய அரசு மற்றும் பாதுகாப்பு நலத் துறைகளின் நேரடி இணைப்புகள்.",
  eligibilityHeading: "விரைவு தகுதி மற்றும் ஆவண வழிகாட்டி",
  eligibilitySubheading:
    "உங்கள் குடும்பப் பிரிவைத் தேர்ந்தெடுத்து 20-வினாடி தகுதி விதிகளை உடனே சரிபார்க்கவும்.",
  checklistTitle: "தேவைப்படும் ஆவணங்கள்",
  officialLinksTitle: "சரிபார்க்கப்பட்ட அரசு ஆதாரங்கள்",
  disclaimerTitle: "முக்கிய பாதுகாப்பு மற்றும் பொறுப்புத் துறப்பு",
  closeModal: "மூடு",
  newConversationBtn: "புதிய உரையாடல்",
  demoOpsecBtn: "OPSEC பாதுகாப்பு சோதனை",
  demoPiiBtn: "PII மறைப்பு சோதனை",
  explainPlanBtn: "AI மூலம் திட்டத்தை விளக்குக",
  eligibleMatchedLabel: "பொருந்தும் நலத்திட்டங்கள்",
  coreDocsFolderTitle: "இந்தப் பிரிவுக்குரிய முக்கிய ஆவணங்கள்",
  calcHeading: "20-வினாடி தகுதி & விதி சரிபார்ப்பு",
  calcSubheading:
    "விண்ணப்பிக்கும் முன் PMSS 60% மதிப்பெண், ஹவில்தார் RMEWF மற்றும் ECHS ஓய்வூதிய விதிகளை சரிபார்க்கவும்.",
  roles: {
    all: "அனைத்து குடும்ப உறுப்பினர்கள்",
    serving_spouse: "பணியில் உள்ள வீரரின் துணை",
    veteran: "முன்னாள் ராணுவ வீரர் (ESM)",
    veer_nari: "வீர நாரி / விதவை",
    dependent_child: "சார்ந்திருக்கும் குழந்தைகள் / மாணவர்கள்",
    dependent_parent: "சார்ந்திருக்கும் பெற்றோர்",
  },
  categories: {
    all: "அனைத்து பிரிவுகள்",
    education: "கல்வி & உதவித்தொகை",
    healthcare: "மருத்துவம் & ECHS",
    financial: "SPARSH ஓய்வூதியம் & நிதி உதவி",
    widow_nok: "வீர நாரி & குடும்ப நலன்",
    housing_csd: "வீட்டுவசதி & CSD கேண்டீன்",
    resettlement: "மறுவாழ்வு & வேலைவாய்ப்பு (DGR)",
  },
  samplePrompts: [
    "என் மகளுக்கு B.Tech இடம் கிடைத்துள்ளது — PMSS கல்வி உதவித்தொகைக்கு விண்ணப்பிப்பது எப்படி?",
    "SPARSH ஓய்வூதியம் மற்றும் டிஜிட்டல் ஆயுள் சான்றிதழ் (DLC) சமர்ப்பிப்பது எப்படி?",
    "ECHS அவசர மருத்துவமனை சிகிச்சை மற்றும் ஸ்மார்ட் கார்டு விவரம் கூறுக.",
  ],
};

const TE_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "ప్రధాన విషయానికి వెళ్లండి",
  brandTitle: "సైనిక్ సంబల్ (SAINIK SAMBAL)",
  brandSubtitle: "సైనిక కుటుంబాల కోసం AI ఆధారిత సంక్షేమ సహాయ వేదిక",
  opsecBadge: "కుటుంబ సంక్షేమం మాత్రమే • రహస్య సమాచారం సేకరించబడదు",
  geminiSettingsBtn: "AI మోడ్ & API కీ",
  architectureBtn: "ప్రాంప్ట్ నిర్మాణం",
  heroTitle: "సైనిక కుటుంబాల సంక్షేమ పథకాలన్నింటికీ ఒకే విశ్వసనీయ వేదిక",
  heroLead:
    "విద్యా ఉపకారవేతనాలు, ECHS ఆరోగ్య సేవలు, SPARSH పెన్షన్, వీర నారి సహాయం మరియు అవసరమైన పత్రాల సమాచారాన్ని మీ భాషలో అధికారిక లింకులతో తెలుసుకోండి.",
  heroPrimaryCta: "AI సహాయకుడిని అడగండి",
  heroSecondaryCta: "అర్హతను తనిఖీ చేయండి",
  heroMetrics: {
    schemesLabel: "ధృవీకరించిన సంక్షేమ మార్గదర్శకాలు",
    schemesSub: "విద్య, వైద్యం, పెన్షన్, వీర నారి",
    portalsLabel: "అధికారిక ప్రభుత్వ పోర్టల్స్",
    portalsSub: "ధృవీకరించిన .gov.in & హెల్ప్‌లైన్లు",
    langLabel: "భారతీయ భాషలు + వాయిస్",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC & PII రక్షణ",
    safetySub: "రహస్య లేదా ఆధార్ సమాచారం నిల్వ లేదు",
  },
  navAssistant: "AI సహాయకుడు",
  navLifeEvents: "కుటుంబ పరిస్థితి",
  navSchemes: "సంక్షేమ పథకాలు",
  navEligibility: "అర్హత మార్గదర్శి",
  navPortals: "అధికారిక పోర్టల్స్",
  lifeEventsHeading: "మీ కుటుంబ పరిస్థితి ప్రకారం ప్రారంభించండి",
  lifeEventsSubheading:
    "ఒకే క్లిక్‌తో మీకు తగిన పథకాల ప్రణాళిక మరియు పత్రాల జాబితాను పొందండి.",
  launchGuidedPlanBtn: "మార్గదర్శక ప్రణాళిక చూడండి",
  lifeEventCopy: {
    "station-transfer": {
      title: "బదిలీ & పాఠశాల కొనసాగింపు",
      subtitle: "KVS ప్రాధాన్యత I, ఆర్మీ పబ్లిక్ స్కూల్ & 7-సంవత్సరాల బదిలీ సర్టిఫికెట్",
    },
    "college-pmss": {
      title: "కళాశాల ప్రవేశం & స్కాలర్‌షిప్‌లు",
      subtitle: "PMSS నెలకు ₹3,000/₹2,500, RMEWF & సైనిక్ స్కూల్ కోటా",
    },
    "retirement-transition": {
      title: "పదవీ విరమణ & మాజీ సైనిక సేవలు",
      subtitle: "ECHS 64KB కార్డు, SPARSH PPO/DLC, ZSB & DGR పునరావాసం",
    },
    "veer-nari-support": {
      title: "వీర నారి & కుటుంబ సహాయం",
      subtitle: "వీరాంగన సేవా కేంద్రం, ఫ్యామిలీ పెన్షన్, ఎక్స్-గ్రేషియా & ASHA స్కూల్",
    },
    "medical-emergency": {
      title: "వైద్య అత్యవసర పరిస్థితి & మానసిక సంక్షేమం",
      subtitle: "ECHS 48-గంటల నియమం, AFFDF గ్రాంట్ & Tele-MANAS 14416",
    },
  },
  profileLabel: "నేను సహాయం కోరుతున్న హోదా",
  branchLabel: "సేవా విభాగం",
  categoryLabel: "సహాయ విభాగం",
  askHeading: "సైనిక్ సంబల్ AI సహాయకుడు",
  askSubheading:
    "తెలుగు, హిందీ లేదా ఆంగ్లంలో అడగండి — లేదా నోటీసు ఫోటోను జోడించండి. సమాధానాలు KSB, ECHS, SPARSH అధికారిక పోర్టల్స్‌పై ఆధారపడి ఉంటాయి.",
  inputLabel: "మీకు కావాల్సిన పథకం లేదా పత్రాల వివరాలు రాయండి",
  inputPlaceholder:
    "ఉదా: మా అమ్మాయికి B.Tech సీటు వచ్చింది — PMSS స్కాలర్‌షిప్ దరఖాస్తు మరియు పత్రాలు తెలపండి.",
  askButton: "మార్గదర్శనం పొందండి",
  askingButton: "అధికారిక వనరులు వెతుకుతోంది...",
  quickPromptsLabel: "సాధారణ కుటుంబ ప్రశ్నలను ప్రయత్నించండి:",
  attachCircularLabel: "నోటీసు / సర్క్యులర్ జతచేయండి (PNG, JPG, PDF)",
  sampleCircularsLabel: "1-క్లిక్ నమూనా నోటీసు విశ్లేషణ:",
  listenBtn: "వినండి",
  stopListeningBtn: "ఆపండి",
  voiceInputBtn: "మాట్లాడి అడగండి",
  downloadPlanBtn: "కార్యాచరణ ప్రణాళిక డౌన్‌లోడ్ (.txt)",
  printPlanBtn: "జాబితా ప్రింట్ చేయండి",
  inspectTraceLabel: "AI ప్రాంప్ట్ నిర్మాణం, RAG స్కోర్లు & భద్రతా తనిఖీ చూడండి",
  schemesHeading: "కేంద్రీకృత సంక్షేమ పథకాలు",
  schemesSubheading: "విద్య, వైద్యం, పెన్షన్, గృహనిర్మాణం మరియు వీర నారి పథకాలు.",
  searchSchemesLabel: "కీవర్డ్ ద్వారా పథకాలు వెతకండి",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, స్కూల్, వివాహ గ్రాంట్ వెతకండి...",
  viewGuideBtn: "అర్హత & పత్రాలు చూడండి",
  visitPortalBtn: "అధికారిక పోర్టల్",
  portalsHeading: "అధికారిక పోర్టల్స్ & హెల్ప్‌లైన్లు",
  portalsSubheading: "భారత ప్రభుత్వం మరియు రక్షణ సంక్షేమ పోర్టల్స్ డైరెక్ట్ లింకులు.",
  eligibilityHeading: "త్వరిత అర్హత & పత్రాల మార్గదర్శి",
  eligibilitySubheading:
    "మీ వర్గాన్ని ఎంచుకుని 20-సెకన్ల నియమాల తనిఖీతో సరిపోయే పథకాలను చూడండి.",
  checklistTitle: "అవసరమైన ముఖ్య పత్రాలు",
  officialLinksTitle: "ధృవీకరించబడిన అధికారిక వనరులు",
  disclaimerTitle: "ముఖ్యమైన భద్రత & సూచన",
  closeModal: "మూసివేయండి",
  newConversationBtn: "కొత్త సంభాషణ",
  demoOpsecBtn: "OPSEC భద్రతా పరీక్ష",
  demoPiiBtn: "PII గోప్యత పరీక్ష",
  explainPlanBtn: "AI తో ప్రణాళిక వివరించండి",
  eligibleMatchedLabel: "సరిపోలిన సంక్షేమ పథకాలు",
  coreDocsFolderTitle: "ఈ ప్రొఫైల్ కోసం ప్రధాన పత్రాలు",
  calcHeading: "20-సెకన్ల అర్హత & నియమ తనిఖీ",
  calcSubheading:
    "దరఖాస్తు చేసే ముందు PMSS 60% మార్కులు, హవల్దార్ RMEWF మరియు ECHS పెన్షన్ నియమాలు తనిఖీ చేయండి.",
  roles: {
    all: "కుటుంబ సభ్యులందరూ",
    serving_spouse: "సేవలో ఉన్న సైనికుడి జీవిత భాగస్వామి",
    veteran: "మాజీ సైనికుడు (ESM)",
    veer_nari: "వీర నారి / వితంతువు",
    dependent_child: "ఆధారిత పిల్లలు / విద్యార్థులు",
    dependent_parent: "ఆధారిత తల్లిదండ్రులు",
  },
  categories: {
    all: "అన్ని విభాగాలు",
    education: "విద్య & స్కాలర్‌షిప్‌లు",
    healthcare: "ఆరోగ్యం & ECHS",
    financial: "SPARSH పెన్షన్ & గ్రాంట్లు",
    widow_nok: "వీర నారి & కుటుంబ సంక్షేమం",
    housing_csd: "గృహనిర్మాణం & CSD క్యాంటీన్",
    resettlement: "పునరావాసం & ఉపాధి (DGR)",
  },
  samplePrompts: [
    "మా అమ్మాయికి B.Tech లో ప్రవేశం లభించింది — PMSS స్కాలర్‌షిప్ కోసం ఎలా దరఖాస్తు చేయాలి?",
    "SPARSH లో డిజిటల్ లైఫ్ సర్టిఫికెట్ (DLC) లేదా ఫ్యామిలీ పెన్షన్ ఎలా అప్‌డేట్ చేయాలి?",
    "ECHS అత్యవసర ఆసుపత్రి నియమాలు మరియు 64KB స్మార్ట్ కార్డు వివరాలు తెలపండి.",
  ],
};

const BN_STRINGS: UIStrings = {
  ...EN_STRINGS,
  skipToContent: "মূল বিষয়বস্তুতে যান",
  brandTitle: "সৈনিক সম্বল (SAINIK SAMBAL)",
  brandSubtitle: "সামরিক পরিবারের জন্য AI-ভিত্তিক কল্যাণ সহায়তা প্ল্যাটফর্ম",
  opsecBadge: "শুধুমাত্র পারিবারিক কল্যাণ • কোনো গোপন প্রতিরক্ষা তথ্য নয়",
  geminiSettingsBtn: "AI মোড ও কী",
  architectureBtn: "প্রম্পট কাঠামো",
  heroTitle: "সৈনিক পরিবারের প্রতিটি কল্যাণমূলক প্রকল্পের জন্য এক নির্ভরযোগ্য মাধ্যম",
  heroLead:
    "শিক্ষা বৃত্তি, ECHS চিকিৎসা সেবা, SPARSH পেনশন, বীর নারী সহায়তা এবং প্রয়োজনীয় নথিপত্রের তথ্য আপনার নিজের ভাষায় সরাসরি সরকারি পোর্টাল লিংকসহ জানুন।",
  heroPrimaryCta: "AI সহায়ককে জিজ্ঞাসা করুন",
  heroSecondaryCta: "যোগ্যতা যাচাই করুন",
  heroMetrics: {
    schemesLabel: "যাচাইকৃত কল্যাণ নির্দেশিকা",
    schemesSub: "বৃত্তি, স্বাস্থ্য, পেনশন, বীর নারী",
    portalsLabel: "সরকারি পোর্টাল",
    portalsSub: "যাচাইকৃত .gov.in ও হেল্পলাইন",
    langLabel: "ভারতীয় ভাষা ও ভয়েস",
    langSub: "EN, HI, PA, MR, TA, TE, BN",
    safetyLabel: "OPSEC ও PII সুরক্ষা",
    safetySub: "কোনো গোপন বা আধার সংরক্ষণ নয়",
  },
  navAssistant: "AI সহায়ক",
  navLifeEvents: "জীবনের পরিস্থিতি",
  navSchemes: "কল্যাণ প্রকল্প",
  navEligibility: "যোগ্যতা খুঁজুন",
  navPortals: "সরকারি পোর্টাল",
  lifeEventsHeading: "পরিবারের বর্তমান পরিস্থিতি অনুযায়ী শুরু করুন",
  lifeEventsSubheading:
    "এক ক্লিকেই আপনার উপযোগী প্রকল্পগুলোর কর্মপরিকল্পনা ও নথিপত্রের তালিকা পান।",
  launchGuidedPlanBtn: "নির্দেশিত পরিকল্পনা দেখুন",
  lifeEventCopy: {
    "station-transfer": {
      title: "বদলি (Transfer) ও স্কুল ভর্তি",
      subtitle: "KVS অগ্রাধিকার I, আর্মি পাবলিক স্কুল ও ৭ বছরের বদলি সনদ",
    },
    "college-pmss": {
      title: "কলেজ ভর্তি ও শিক্ষা বৃত্তি",
      subtitle: "PMSS মাসে ₹৩,০০০/₹২,৫০০, RMEWF ও সৈনিক স্কুল কোটা",
    },
    "retirement-transition": {
      title: "অবসর ও প্রাক্তন সৈনিক পরিষেবা",
      subtitle: "ECHS ৬৪KB কার্ড, SPARSH PPO/DLC, ZSB ও DGR কর্মসংস্থান",
    },
    "veer-nari-support": {
      title: "বীর নারী ও পরিবার সহায়তা",
      subtitle: "বীরাঙ্গনা সেবা কেন্দ্র, ফ্যামিলি পেনশন, অনুদান ও ASHA স্কুল",
    },
    "medical-emergency": {
      title: "জরুরি চিকিৎসা ও মানসিক স্বাস্থ্য",
      subtitle: "ECHS ৪৮-ঘণ্টার নিয়ম, AFFDF গুরুতর রোগ অনুদান ও Tele-MANAS ১৪৪১৬",
    },
  },
  profileLabel: "আমি সহায়তা খুঁজছি",
  branchLabel: "বাহিনী শাখা",
  categoryLabel: "সহায়তার বিভাগ",
  askHeading: "সৈনিক সম্বল AI সহায়ক",
  askSubheading:
    "বাংলা, হিন্দি বা ইংরেজিতে জিজ্ঞাসা করুন — অথবা নোটিশের ছবি/পিডিএফ যুক্ত করুন। উত্তরগুলো KSB, ECHS, SPARSH সরকারি উৎস থেকে নেওয়া।",
  inputLabel: "আপনার প্রয়োজনীয় প্রকল্প বা নথির তথ্য লিখুন",
  inputPlaceholder:
    "উদাহরণ: আমার মেয়ে B.Tech-এ ভর্তি হয়েছে — PMSS বৃত্তির আবেদন ও প্রয়োজনীয় নথি জানান।",
  askButton: "সঠিক নির্দেশনা পান",
  askingButton: "সরকারি উৎস যাচাই করা হচ্ছে...",
  quickPromptsLabel: "সাধারণ পারিবারিক প্রশ্ন চেষ্টা করুন:",
  attachCircularLabel: "নোটিশ / সার্কুলার সংযুক্ত করুন (PNG, JPG, PDF)",
  sampleCircularsLabel: "১-ক্লিকে নমুনা নোটিশ পরীক্ষা করুন:",
  listenBtn: "শুনুন",
  stopListeningBtn: "থামান",
  voiceInputBtn: "বলে জিজ্ঞাসা করুন",
  downloadPlanBtn: "কর্মপরিকল্পনা ডাউনলোড (.txt)",
  printPlanBtn: "চেকলিস্ট প্রিন্ট করুন",
  inspectTraceLabel: "AI প্রম্পট, RAG স্কোর ও নিরাপত্তা যাচাই দেখুন",
  schemesHeading: "কল্যাণমূলক প্রকল্প তালিকা",
  schemesSubheading: "শিক্ষা, স্বাস্থ্য, পেনশন, আবাসন ও বীর নারী প্রকল্পের সম্পূর্ণ বিবরণ।",
  searchSchemesLabel: "কীওয়ার্ড দিয়ে প্রকল্প খুঁজুন",
  searchSchemesPlaceholder: "PMSS, ECHS, SPARSH, স্কুল, বিবাহ অনুদান খুঁজুন...",
  viewGuideBtn: "যোগ্যতা ও নথি দেখুন",
  visitPortalBtn: "সরকারি পোর্টাল",
  portalsHeading: "সরকারি পোর্টাল ও হেল্পলাইন",
  portalsSubheading: "ভারত সরকার ও প্রতিরক্ষা কল্যাণ দপ্তরের সরাসরি পোর্টাল লিংক।",
  eligibilityHeading: "দ্রুত যোগ্যতা ও নথিপত্র নির্দেশিকা",
  eligibilitySubheading:
    "পরিবারের ধরন বেছে নিয়ে ২০-সেকেন্ডের নিয়ম যাচাইয়ের মাধ্যমে উপযুক্ত প্রকল্প দেখুন।",
  checklistTitle: "প্রয়োজনীয় নথিপত্রের তালিকা",
  officialLinksTitle: "যাচাইকৃত সরকারি উৎস",
  disclaimerTitle: "গুরুত্বপূর্ণ নিরাপত্তা ও নির্দেশিকা",
  closeModal: "বন্ধ করুন",
  newConversationBtn: "নতুন কথোপকথন",
  demoOpsecBtn: "OPSEC সুরক্ষা পরীক্ষা",
  demoPiiBtn: "PII গোপনীয়তা পরীক্ষা",
  explainPlanBtn: "AI দিয়ে পরিকল্পনা বুঝুন",
  eligibleMatchedLabel: "উপযুক্ত কল্যাণ প্রকল্প",
  coreDocsFolderTitle: "এই প্রোফাইলের জন্য মূল নথিপত্র",
  calcHeading: "২০-সেকেন্ড যোগ্যতা ও নিয়ম যাচাইকারী",
  calcSubheading:
    "আবেদনের আগে PMSS ৬০% নম্বর, হাবিলদার RMEWF র‍্যাংক ও ECHS পেনশন নিয়ম যাচাই করুন।",
  roles: {
    all: "সকল পরিবারের সদস্য",
    serving_spouse: "কর্মরত সৈনিকের জীবনসঙ্গী",
    veteran: "প্রাক্তন সৈনিক (ESM)",
    veer_nari: "বীর নারী / বিধবা",
    dependent_child: "নির্ভরশীল সন্তান / শিক্ষার্থী",
    dependent_parent: "নির্ভরশীল পিতা-মাতা",
  },
  categories: {
    all: "সকল বিভাগ",
    education: "শিক্ষা ও বৃত্তি",
    healthcare: "স্বাস্থ্য ও ECHS",
    financial: "SPARSH পেনশন ও অনুদান",
    widow_nok: "বীর নারী ও পরিবার কল্যাণ",
    housing_csd: "আবাসন (AWHO) ও CSD ক্যান্টিন",
    resettlement: "পুনর্বাসন ও কর্মসংস্থান (DGR)",
  },
  samplePrompts: [
    "আমার মেয়ের B.Tech-এ ভর্তি হয়েছে — PMSS বৃত্তির জন্য কীভাবে আবেদন করতে হবে?",
    "SPARSH পোর্টালে ডিজিটাল লাইফ সার্টিফিকেট (DLC) বা ফ্যামিলি পেনশন কীভাবে আপডেট করব?",
    "ECHS জরুরি হাসপাতাল ভর্তি নিয়ম এবং ৬৪KB স্মার্ট কার্ড সম্পর্কে জানান।",
  ],
};

const UI_TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  en: EN_STRINGS,
  hi: HI_STRINGS,
  pa: PA_STRINGS,
  mr: MR_STRINGS,
  ta: TA_STRINGS,
  te: TE_STRINGS,
  bn: BN_STRINGS,
};

export function getUIStrings(language: LanguageCode): UIStrings {
  return UI_TRANSLATIONS[language] ?? EN_STRINGS;
}
