// Pembungkus hasil pencarian: sedang dimuat, gagal, kosong, atau isinya.
"use client";

import type { ReactNode } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

interface CatalogResultsProps {
  loading: boolean;
  error: string | null;
  isEmpty: boolean;
  empty: ReactNode;
  onRetry: () => void;
  children: ReactNode;
}

export function CatalogResults({ loading, error, isEmpty, empty, onRetry, children }: CatalogResultsProps) {
  if (loading) {
    return (
      <div role="status" aria-label="Memuat katalog" className="space-y-3">
        <Skeleton className="h-29" />
        <Skeleton className="h-29" />
        <Skeleton className="h-29" />
      </div>
    );
  }
  if (error) {
    return (
      <Alert tone="danger" title="Katalog belum bisa dimuat" className="space-y-3">
        <p>{error}</p>
        <Button size="sm" variant="outline" onClick={onRetry}>
          Coba lagi
        </Button>
      </Alert>
    );
  }
  return isEmpty ? <div className="rounded-2xl bg-card px-6 py-5">{empty}</div> : children;
}
