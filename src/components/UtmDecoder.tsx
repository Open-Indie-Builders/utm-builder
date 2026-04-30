import React, { useState } from "react";
import { Card, Input, Button, Alert, SectionHeader } from "@open/ui-kit";
import { parseUtmUrl, type ParsedUtm } from "../lib/utm";

const PARAM_LABELS: Record<keyof Omit<ParsedUtm, "url">, string> = {
  source: "utm_source",
  medium: "utm_medium",
  campaign: "utm_campaign",
  term: "utm_term",
  content: "utm_content",
};

export const UtmDecoder: React.FC = () => {
  const [input, setInput] = useState("");
  const [parsed, setParsed] = useState<ParsedUtm | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleParse = () => {
    if (!input.trim()) {
      setError("Paste a URL to decode.");
      return;
    }
    const result = parseUtmUrl(input);
    if (!result) {
      setError("Could not parse that URL. Make sure it starts with http:// or https://");
      setParsed(null);
      return;
    }
    setError(null);
    setParsed(result);
  };

  const handleReset = () => {
    setInput("");
    setParsed(null);
    setError(null);
  };

  const params = parsed
    ? (Object.keys(PARAM_LABELS) as (keyof typeof PARAM_LABELS)[])
    : [];

  return (
    <div className="mt-16">
      <SectionHeader
        title="UTM Decoder"
        subtitle="Paste any URL to inspect its UTM parameters."
      />

      <Card>
        <div className="space-y-6">
          <Input
            label="Paste a URL with UTM parameters"
            placeholder="https://example.com?utm_source=google&utm_medium=cpc…"
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          {error && <Alert variant="error">{error}</Alert>}

          <div className="flex gap-3">
            <Button variant="primary" onClick={handleParse}>
              Decode
            </Button>
            {parsed && (
              <Button variant="ghost" size="sm" onClick={handleReset}>
                Reset
              </Button>
            )}
          </div>

          {parsed && (
            <div className="mt-2 space-y-4 animate-fade-in">
              <div className="border border-white/10 p-4 bg-white/[0.02]">
                <p className="font-mono text-[10px] uppercase tracking-widest text-dim mb-1">
                  Base URL
                </p>
                <p className="font-mono text-sm text-white break-all">
                  {parsed.url}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {params.map((key) => {
                  const value = parsed[key];
                  return (
                    <div
                      key={key}
                      className={`border p-3 ${
                        value
                          ? "border-white/10 bg-white/[0.02]"
                          : "border-white/5 bg-transparent opacity-40"
                      }`}
                    >
                      <p className="font-mono text-[9px] uppercase tracking-widest text-dim mb-1">
                        {PARAM_LABELS[key]}
                      </p>
                      <p className="font-mono text-sm text-white truncate">
                        {value ?? (
                          <span className="text-dim italic">not set</span>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>

              {params.every((k) => !parsed[k]) && (
                <Alert variant="warning">
                  No UTM parameters found in this URL.
                </Alert>
              )}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};
