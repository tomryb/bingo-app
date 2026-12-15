import type { ReactNode } from "react";
import { Toaster } from "react-hot-toast";
import { UI } from "../data/uiTexts";
import type { OccasionContent } from "../types/occasion";

interface AppLayoutProps {
  connected: boolean;
  content: OccasionContent;
  children: ReactNode;
}

export default function AppLayout({
  connected,
  content,
  children,
}: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: "var(--surface)",
            color: "var(--ink)",
            border: "1px solid var(--accent)",
            borderRadius: "12px",
          },
        }}
      />
      <div className="page-wrap">
        <header className="topbar">
          <div className="brand">
            <span className="brand-icon" aria-hidden="true">
              {content.icons.brand}
            </span>
            <div>
              <strong>{content.title}</strong>
              <small>{content.tagline}</small>
            </div>
          </div>
          <div
            className={`connection${connected ? " is-connected" : ""}`}
            role="status"
          >
            <span className="status-dot" />
            {connected ? content.connected : UI.connecting}
          </div>
        </header>
        {children}
        <footer className="page-footer">{content.footer}</footer>
      </div>
    </div>
  );
}
