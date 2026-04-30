import React, { useState, useCallback } from "react";
import {
  Card,
  Input,
  Select,
  Button,
  Alert,
  Tabs,
  CopyBlock,
  Textarea,
  SectionHeader,
  useToast,
} from "@open/ui-kit";
import {
  validateUtmParams,
  buildUtmUrl,
  buildBulkUtmUrls,
  saveToHistory,
  type UtmParams,
  type UtmValidationError,
} from "../lib/utm";

const SOURCE_OPTIONS = [
  { label: "— select or type below —", value: "" },
  { label: "google", value: "google" },
  { label: "facebook", value: "facebook" },
  { label: "instagram", value: "instagram" },
  { label: "twitter / x", value: "twitter" },
  { label: "linkedin", value: "linkedin" },
  { label: "tiktok", value: "tiktok" },
  { label: "newsletter", value: "newsletter" },
  { label: "bing", value: "bing" },
  { label: "youtube", value: "youtube" },
  { label: "pinterest", value: "pinterest" },
];

const MEDIUM_OPTIONS = [
  { label: "— select or type below —", value: "" },
  { label: "cpc", value: "cpc" },
  { label: "email", value: "email" },
  { label: "social", value: "social" },
  { label: "organic", value: "organic" },
  { label: "referral", value: "referral" },
  { label: "affiliate", value: "affiliate" },
  { label: "display", value: "display" },
  { label: "video", value: "video" },
  { label: "push", value: "push" },
];

const TABS = [
  { label: "Single URL", value: "single" },
  { label: "Bulk URLs", value: "bulk" },
];

type Mode = "single" | "bulk";

interface UtmBuilderProps {
  onGenerated?: () => void;
}

const emptyForm: Omit<UtmParams, "url"> = {
  source: "",
  medium: "",
  campaign: "",
  term: "",
  content: "",
};

export const UtmBuilder: React.FC<UtmBuilderProps> = ({ onGenerated }) => {
  const { addToast } = useToast();

  const [mode, setMode] = useState<Mode>("single");
  const [singleUrl, setSingleUrl] = useState("");
  const [bulkUrls, setBulkUrls] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [sourceMode, setSourceMode] = useState<"select" | "custom">("select");
  const [mediumMode, setMediumMode] = useState<"select" | "custom">("select");

  const [errors, setErrors] = useState<UtmValidationError[]>([]);
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [bulkResults, setBulkResults] = useState<
    { url: string; result: string; error?: string }[]
  >([]);

  const fieldError = useCallback(
    (field: keyof UtmParams) =>
      errors.find((e) => e.field === field)?.message ?? null,
    [errors],
  );

  const handleGenerate = () => {
    const params: UtmParams = {
      url: mode === "single" ? singleUrl : "https://placeholder.com",
      source: form.source,
      medium: form.medium,
      campaign: form.campaign,
      term: form.term,
      content: form.content,
    };

    const errs = validateUtmParams(params);

    // In bulk mode, relax URL validation — we validate per-line later
    const filteredErrs =
      mode === "bulk" ? errs.filter((e) => e.field !== "url") : errs;

    if (mode === "bulk" && !bulkUrls.trim()) {
      filteredErrs.push({ field: "url", message: "Paste at least one URL." });
    }

    if (filteredErrs.length > 0) {
      setErrors(filteredErrs);
      return;
    }

    setErrors([]);

    if (mode === "single") {
      const url = buildUtmUrl(params);
      setGeneratedUrl(url);
      setBulkResults([]);
      saveToHistory({ utmUrl: url, params });
      onGenerated?.();
    } else {
      const results = buildBulkUtmUrls(bulkUrls, {
        source: form.source,
        medium: form.medium,
        campaign: form.campaign,
        term: form.term,
        content: form.content,
      });
      setBulkResults(results);
      setGeneratedUrl("");
      results.forEach((r) => {
        if (!r.error) {
          saveToHistory({ utmUrl: r.result, params: { url: r.url, ...form } });
        }
      });
      onGenerated?.();
    }
  };

  const handleReset = () => {
    setSingleUrl("");
    setBulkUrls("");
    setForm(emptyForm);
    setErrors([]);
    setGeneratedUrl("");
    setBulkResults([]);
  };

  const handleCopyAll = async () => {
    const text = bulkResults
      .filter((r) => !r.error)
      .map((r) => r.result)
      .join("\n");
    await navigator.clipboard.writeText(text);
    addToast("All URLs copied to clipboard", "success");
  };

  const hasOutput = generatedUrl || bulkResults.length > 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title="UTM Builder"
        subtitle="Generate campaign URLs with UTM parameters"
      />

      <Tabs
        items={TABS}
        value={mode}
        onChange={(v) => {
          setMode(v as Mode);
          setErrors([]);
          setGeneratedUrl("");
          setBulkResults([]);
        }}
        className="mb-6"
      />

      {/* Form */}
      <Card>
        <div className="space-y-6">
          {/* URL input(s) */}
          {mode === "single" ? (
            <div>
              <Input
                label="Website URL *"
                placeholder="https://example.com/landing-page"
                value={singleUrl}
                onChange={(e) => setSingleUrl(e.target.value)}
              />
              {fieldError("url") && (
                <p className="font-mono text-[10px] text-red-400 mt-1">
                  {fieldError("url")}
                </p>
              )}
            </div>
          ) : (
            <div>
              <Textarea
                label="Website URLs (one per line) *"
                placeholder={
                  "https://example.com/page-a\nhttps://example.com/page-b"
                }
                rows={4}
                value={bulkUrls}
                onChange={(e) => setBulkUrls(e.target.value)}
              />
              {fieldError("url") && (
                <p className="font-mono text-[10px] text-red-400 mt-1">
                  {fieldError("url")}
                </p>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Campaign Source */}
            <div className="space-y-2">
              {sourceMode === "select" ? (
                <Select
                  label="Campaign Source (utm_source) *"
                  options={SOURCE_OPTIONS}
                  value={form.source}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "") {
                      setSourceMode("custom");
                      setForm((f) => ({ ...f, source: "" }));
                    } else {
                      setForm((f) => ({ ...f, source: val }));
                    }
                  }}
                />
              ) : (
                <div className="relative">
                  <Input
                    label="Campaign Source (utm_source) *"
                    placeholder="google, newsletter, instagram…"
                    value={form.source}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, source: e.target.value }))
                    }
                  />
                  <button
                    onClick={() => setSourceMode("select")}
                    className="absolute right-0 top-6 font-mono text-[9px] uppercase tracking-widest text-dim hover:text-white transition-colors"
                  >
                    presets ↑
                  </button>
                </div>
              )}
              {fieldError("source") && (
                <p className="font-mono text-[10px] text-red-400">
                  {fieldError("source")}
                </p>
              )}
            </div>

            {/* Campaign Medium */}
            <div className="space-y-2">
              {mediumMode === "select" ? (
                <Select
                  label="Campaign Medium (utm_medium) *"
                  options={MEDIUM_OPTIONS}
                  value={form.medium}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === "") {
                      setMediumMode("custom");
                      setForm((f) => ({ ...f, medium: "" }));
                    } else {
                      setForm((f) => ({ ...f, medium: val }));
                    }
                  }}
                />
              ) : (
                <div className="relative">
                  <Input
                    label="Campaign Medium (utm_medium) *"
                    placeholder="cpc, email, social…"
                    value={form.medium}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, medium: e.target.value }))
                    }
                  />
                  <button
                    onClick={() => setMediumMode("select")}
                    className="absolute right-0 top-6 font-mono text-[9px] uppercase tracking-widest text-dim hover:text-white transition-colors"
                  >
                    presets ↑
                  </button>
                </div>
              )}
              {fieldError("medium") && (
                <p className="font-mono text-[10px] text-red-400">
                  {fieldError("medium")}
                </p>
              )}
            </div>
          </div>

          {/* Campaign Name */}
          <div>
            <Input
              label="Campaign Name (utm_campaign) *"
              placeholder="spring-sale-2026, product-launch…"
              value={form.campaign}
              onChange={(e) =>
                setForm((f) => ({ ...f, campaign: e.target.value }))
              }
            />
            {fieldError("campaign") && (
              <p className="font-mono text-[10px] text-red-400 mt-1">
                {fieldError("campaign")}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <Input
              label="Campaign Term (utm_term) — optional"
              placeholder="running+shoes, free+trial…"
              value={form.term ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, term: e.target.value }))}
            />
            <Input
              label="Campaign Content (utm_content) — optional"
              placeholder="logo-link, hero-cta, sidebar-banner…"
              value={form.content ?? ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, content: e.target.value }))
              }
            />
          </div>

          {errors.length > 0 &&
            errors.some(
              (e) =>
                e.field !== "url" &&
                e.field !== "source" &&
                e.field !== "medium" &&
                e.field !== "campaign",
            ) && (
              <Alert variant="error">
                {errors.map((e) => e.message).join(" ")}
              </Alert>
            )}

          <div className="pt-2">
            <Button onClick={handleGenerate} variant="primary">
              Generate URL{mode === "bulk" ? "s" : ""}
            </Button>
          </div>
        </div>
      </Card>

      {/* Output */}
      {hasOutput && (
        <Card className="animate-fade-in">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-widest text-gray-500">
                {mode === "single"
                  ? "Generated URL"
                  : `${bulkResults.length} URL${bulkResults.length !== 1 ? "s" : ""} Generated`}
              </span>
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Reset
              </Button>
            </div>

            {mode === "single" && generatedUrl && (
              <CopyBlock
                value={generatedUrl}
                onCopy={() => addToast("URL copied to clipboard", "success")}
              />
            )}

            {mode === "bulk" && bulkResults.length > 0 && (
              <div className="space-y-3">
                {bulkResults.map((r, i) => (
                  <div key={i}>
                    {r.error ? (
                      <Alert variant="error">{r.error}</Alert>
                    ) : (
                      <CopyBlock
                        label={r.url}
                        value={r.result}
                        onCopy={() =>
                          addToast("URL copied to clipboard", "success")
                        }
                      />
                    )}
                  </div>
                ))}
                {bulkResults.some((r) => !r.error) && (
                  <Button variant="secondary" size="sm" onClick={handleCopyAll}>
                    Copy All URLs
                  </Button>
                )}
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
};
