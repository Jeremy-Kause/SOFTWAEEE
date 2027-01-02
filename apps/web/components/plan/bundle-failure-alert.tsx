// Kenapa rencana tidak bisa disusun, saran yang bisa dicoba, dan tombol memakai budget termurah.
"use client";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { isApiClientError } from "@/lib/api-client";
import { formatRupiah } from "@/lib/format";

export interface BundleFailure {
  message: string;
  cheapestTotal?: number;
  suggestions: string[];
}

export function toFailure(error: unknown): BundleFailure {
  if (!isApiClientError(error)) return { message: "Rencana belum bisa disusun. Coba lagi.", suggestions: [] };
  const { cheapestTotal, suggestions } = error.details ?? {};
  return {
    message: error.message,
    cheapestTotal: typeof cheapestTotal === "number" ? cheapestTotal : undefined,
    suggestions: Array.isArray(suggestions) ? suggestions.filter((text) => typeof text === "string") : [],
  };
}

interface BundleFailureAlertProps {
  failure: BundleFailure;
  onUseBudget: (total: number) => void;
}

export function BundleFailureAlert({ failure: { message, cheapestTotal, suggestions }, onUseBudget }: BundleFailureAlertProps) {
  return (
    <Alert tone="warn" title={message}>
      {suggestions.length ? (
        <ul className="mt-1 list-disc space-y-1 pl-5">
          {suggestions.map((suggestion) => (
            <li key={suggestion}>{suggestion}</li>
          ))}
        </ul>
      ) : null}
      {cheapestTotal ? (
        <Button variant="outline" size="sm" onClick={() => onUseBudget(cheapestTotal)} className="mt-3 bg-background">
          Pakai budget {formatRupiah(cheapestTotal)}
        </Button>
      ) : null}
    </Alert>
  );
}
