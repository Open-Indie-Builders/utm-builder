import React, { useState, useEffect, useCallback } from "react";
import { Trash2 } from "lucide-react";
import {
  Card,
  SectionHeader,
  Button,
  Input,
  EmptyState,
  CopyBlock,
  useToast,
} from "@open/ui-kit";
import {
  loadHistory,
  deleteFromHistory,
  clearHistory,
  type HistoryEntry,
} from "../lib/utm";

interface HistoryPanelProps {
  /** bump this to trigger a re-load */
  refreshKey?: number;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ refreshKey }) => {
  const { addToast } = useToast();
  const [entries, setEntries] = useState<HistoryEntry[]>([]);
  const [query, setQuery] = useState("");

  useEffect(() => {
    setEntries(loadHistory());
  }, [refreshKey]);

  const handleDelete = useCallback(
    (id: string) => {
      setEntries(deleteFromHistory(id));
    },
    []
  );

  const handleClearAll = () => {
    clearHistory();
    setEntries([]);
    addToast("History cleared", "info");
  };

  const filtered = query.trim()
    ? entries.filter(
        (e) =>
          e.utmUrl.toLowerCase().includes(query.toLowerCase()) ||
          e.params.campaign.toLowerCase().includes(query.toLowerCase()) ||
          e.params.source.toLowerCase().includes(query.toLowerCase())
      )
    : entries;

  if (entries.length === 0) {
    return null;
  }

  return (
    <div className="mt-16">
      <SectionHeader
        title="History"
        subtitle="Recently generated UTM links, stored in your browser."
        action={
          <Button variant="ghost" size="sm" onClick={handleClearAll}>
            Clear all
          </Button>
        }
      />

        <div className="mb-6">
        <Input
          label="Search history"
          placeholder="Search by URL, source, or campaign…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No matches"
          description="No history entries match your search."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((entry) => (
            <Card key={entry.id} className="group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap gap-3 mb-3">
                    <Chip label="source" value={entry.params.source} />
                    <Chip label="medium" value={entry.params.medium} />
                    <Chip label="campaign" value={entry.params.campaign} />
                    {entry.params.term && (
                      <Chip label="term" value={entry.params.term} />
                    )}
                    {entry.params.content && (
                      <Chip label="content" value={entry.params.content} />
                    )}
                  </div>
                  <CopyBlock
                    value={entry.utmUrl}
                    onCopy={() =>
                      addToast("URL copied to clipboard", "success")
                    }
                  />
                  <p className="font-mono text-[9px] text-dim mt-2">
                    {new Date(entry.generatedAt).toLocaleString()}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(entry.id)}
                  aria-label="Delete entry"
                  className="shrink-0 text-dim hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 mt-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

const Chip: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <span className="inline-flex items-center gap-1.5 border border-white/10 px-2 py-0.5 text-[10px] font-mono">
    <span className="text-dim uppercase">{label}</span>
    <span className="text-white">{value}</span>
  </span>
);
