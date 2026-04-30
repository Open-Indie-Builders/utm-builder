import React, { useState } from "react";
import { ThemeProvider, ToastProvider, Header, Footer } from "@open/ui-kit";
import { UtmBuilder } from "./components/UtmBuilder";
import { HistoryPanel } from "./components/HistoryPanel";
import { UtmDecoder } from "./components/UtmDecoder";

const App: React.FC = () => {
  const [historyKey, setHistoryKey] = useState(0);

  return (
    <ThemeProvider>
      <ToastProvider>
        <div className="min-h-screen bg-background text-foreground">
          <Header
            logo="OPEN/ utm"
            nav={[
              { label: "Builder", href: "#builder" },
              { label: "Decoder", href: "#decoder" },
              { label: "History", href: "#history" },
            ]}
          />

          <main className="max-w-[800px] mx-auto px-6 pt-32 pb-24">
            <h1 className="sr-only">
              Free UTM Builder — Generate Campaign URLs for Google Analytics
            </h1>

            <section id="builder" aria-label="UTM Builder">
              <UtmBuilder onGenerated={() => setHistoryKey((k) => k + 1)} />
            </section>

            <section id="decoder" aria-label="UTM Decoder">
              <UtmDecoder />
            </section>

            <section id="history" aria-label="URL History">
              <HistoryPanel refreshKey={historyKey} />
            </section>
          </main>

          <Footer
            logo="OPEN/ utm"
            copyright={`© ${new Date().getFullYear()} Open Indie Builder. Free to use, no registration required.`}
            links={[
              {
                label: "GitHub",
                href: "https://github.com/Open-Indie-Builders/utm-builder",
              },
            ]}
          />
        </div>
      </ToastProvider>
    </ThemeProvider>
  );
};

export default App;
