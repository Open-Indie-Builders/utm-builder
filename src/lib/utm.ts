export interface UtmParams {
  url: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

export interface UtmValidationError {
  field: keyof UtmParams;
  message: string;
}

/** Validate UTM form fields and return any errors */
export function validateUtmParams(params: UtmParams): UtmValidationError[] {
  const errors: UtmValidationError[] = [];

  if (!params.url.trim()) {
    errors.push({ field: "url", message: "Website URL is required." });
  } else {
    try {
      const parsed = new URL(params.url.trim());
      if (!["http:", "https:"].includes(parsed.protocol)) {
        errors.push({
          field: "url",
          message: "URL must start with http:// or https://",
        });
      }
    } catch {
      errors.push({
        field: "url",
        message: "Please enter a valid URL (e.g. https://example.com).",
      });
    }
  }

  if (!params.source.trim()) {
    errors.push({ field: "source", message: "Campaign source is required." });
  }

  if (!params.medium.trim()) {
    errors.push({ field: "medium", message: "Campaign medium is required." });
  }

  if (!params.campaign.trim()) {
    errors.push({ field: "campaign", message: "Campaign name is required." });
  }

  return errors;
}

/** Build a full UTM URL from params */
export function buildUtmUrl(params: UtmParams): string {
  const base = params.url.trim();
  const url = new URL(base);

  url.searchParams.set("utm_source", params.source.trim());
  url.searchParams.set("utm_medium", params.medium.trim());
  url.searchParams.set("utm_campaign", params.campaign.trim());

  if (params.term?.trim()) {
    url.searchParams.set("utm_term", params.term.trim());
  }
  if (params.content?.trim()) {
    url.searchParams.set("utm_content", params.content.trim());
  }

  return url.toString();
}

/** Build UTM URLs for multiple base URLs (bulk mode) */
export function buildBulkUtmUrls(
  rawUrls: string,
  params: Omit<UtmParams, "url">
): { url: string; result: string; error?: string }[] {
  const lines = rawUrls
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  return lines.map((rawUrl) => {
    try {
      const result = buildUtmUrl({ url: rawUrl, ...params });
      return { url: rawUrl, result };
    } catch {
      return {
        url: rawUrl,
        result: "",
        error: `Invalid URL: ${rawUrl}`,
      };
    }
  });
}

/** Parse UTM parameters from an existing URL */
export interface ParsedUtm {
  url: string;
  source?: string;
  medium?: string;
  campaign?: string;
  term?: string;
  content?: string;
}

export function parseUtmUrl(rawUrl: string): ParsedUtm | null {
  try {
    const url = new URL(rawUrl.trim());
    return {
      url: `${url.protocol}//${url.host}${url.pathname}`,
      source: url.searchParams.get("utm_source") ?? undefined,
      medium: url.searchParams.get("utm_medium") ?? undefined,
      campaign: url.searchParams.get("utm_campaign") ?? undefined,
      term: url.searchParams.get("utm_term") ?? undefined,
      content: url.searchParams.get("utm_content") ?? undefined,
    };
  } catch {
    return null;
  }
}

// ─── localStorage history ────────────────────────────────────────────────────

export interface HistoryEntry {
  id: string;
  generatedAt: number;
  utmUrl: string;
  params: UtmParams;
}

const HISTORY_KEY = "utm-builder-history";
const MAX_HISTORY = 50;

export function loadHistory(): HistoryEntry[] {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function saveToHistory(entry: Omit<HistoryEntry, "id" | "generatedAt">): HistoryEntry[] {
  const existing = loadHistory();
  const newEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    generatedAt: Date.now(),
  };
  const updated = [newEntry, ...existing].slice(0, MAX_HISTORY);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteFromHistory(id: string): HistoryEntry[] {
  const updated = loadHistory().filter((e) => e.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory(): void {
  localStorage.removeItem(HISTORY_KEY);
}

// ─── Campaign templates ───────────────────────────────────────────────────────

export interface CampaignTemplate {
  id: string;
  name: string;
  source: string;
  medium: string;
  campaign: string;
  term?: string;
  content?: string;
}

const TEMPLATES_KEY = "utm-builder-templates";

export const DEFAULT_TEMPLATES: CampaignTemplate[] = [
  { id: "google-cpc", name: "Google Ads CPC", source: "google", medium: "cpc", campaign: "" },
  { id: "newsletter", name: "Email Newsletter", source: "newsletter", medium: "email", campaign: "" },
  { id: "instagram-bio", name: "Instagram Bio", source: "instagram", medium: "social", campaign: "", content: "bio_link" },
  { id: "twitter-post", name: "X / Twitter Post", source: "twitter", medium: "social", campaign: "" },
  { id: "linkedin-post", name: "LinkedIn Post", source: "linkedin", medium: "social", campaign: "" },
];

export function loadTemplates(): CampaignTemplate[] {
  try {
    const stored = JSON.parse(localStorage.getItem(TEMPLATES_KEY) ?? "null");
    return stored ?? DEFAULT_TEMPLATES;
  } catch {
    return DEFAULT_TEMPLATES;
  }
}

export function saveTemplate(tpl: Omit<CampaignTemplate, "id">): CampaignTemplate[] {
  const existing = loadTemplates();
  const newTpl: CampaignTemplate = {
    ...tpl,
    id: `custom-${Date.now()}`,
  };
  const updated = [...existing, newTpl];
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteTemplate(id: string): CampaignTemplate[] {
  const updated = loadTemplates().filter((t) => t.id !== id);
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(updated));
  return updated;
}
