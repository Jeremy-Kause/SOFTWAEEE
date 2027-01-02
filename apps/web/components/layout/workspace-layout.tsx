// Ruang kerja asisten: percakapan di kiri, peta dan hasil di kanan. Di layar sempit keduanya bergantian.
import type { ReactNode } from "react";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type WorkspaceView = "CHAT" | "RESULT";

interface WorkspaceLayoutProps {
  view: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
  resultLabel: string;
  chat: ReactNode;
  result: ReactNode;
}

export function WorkspaceLayout({ view, onViewChange, resultLabel, chat, result }: WorkspaceLayoutProps) {
  return (
    <main className="flex min-h-0 flex-1 flex-col gap-3 p-3 lg:grid lg:grid-cols-[21rem_minmax(0,1fr)] lg:gap-4 lg:p-4 xl:grid-cols-[25rem_minmax(0,1fr)]">
      <Tabs
        ariaLabel="Tampilan"
        value={view}
        onChange={onViewChange}
        options={[
          { value: "CHAT", label: "Percakapan" },
          { value: "RESULT", label: resultLabel },
        ]}
        className="lg:hidden"
      />
      <div className={cn("min-h-0 min-w-0 flex-1 flex-col lg:flex", view === "CHAT" ? "flex" : "hidden")}>{chat}</div>
      <div className={cn("min-h-0 min-w-0 flex-1 flex-col lg:flex", view === "RESULT" ? "flex" : "hidden")}>{result}</div>
    </main>
  );
}
