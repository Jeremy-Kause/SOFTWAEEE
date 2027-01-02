// Ruang kerja asisten: percakapan di kiri, peta dan hasil di kanan. Di layar sempit keduanya bergantian.
import type { ReactNode } from "react";
import { Tabs } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

export type WorkspaceView = "CHAT" | "RESULT";

interface WorkspaceLayoutProps {
  view: WorkspaceView;
  onViewChange: (view: WorkspaceView) => void;
  resultLabel: string;
  focus?: "chat" | "result";
  compactResult?: boolean;
  chat: ReactNode;
  result: ReactNode;
}

export function WorkspaceLayout({
  view,
  onViewChange,
  resultLabel,
  focus = "result",
  compactResult = false,
  chat,
  result,
}: WorkspaceLayoutProps) {
  const containerClass =
    focus === "chat" ? "mx-auto w-full max-w-312 gap-4 px-6 py-5 lg:gap-6 lg:py-6" : "gap-3 p-3 lg:gap-4 lg:p-4";
  const gridCols =
    focus === "chat"
      ? compactResult
        ? "lg:grid-cols-[minmax(0,1fr)_21rem] xl:grid-cols-[minmax(0,1fr)_23rem]"
        : "lg:grid-cols-[minmax(0,1fr)_23rem] xl:grid-cols-[minmax(0,1fr)_26rem]"
      : "lg:grid-cols-[21rem_minmax(0,1fr)] xl:grid-cols-[25rem_minmax(0,1fr)]";

  return (
    <main className={cn("flex min-h-0 flex-1 flex-col lg:grid lg:grid-rows-[minmax(0,1fr)]", containerClass, gridCols)}>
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
