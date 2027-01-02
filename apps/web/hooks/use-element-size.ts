// Ukuran satu elemen di layar, diperbarui saat jendelanya berubah. null sebelum terpasang.
"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

export function useElementSize<Element extends HTMLElement>(): [
  RefObject<Element | null>,
  { width: number; height: number } | null,
] {
  const ref = useRef<Element>(null);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const { width, height } = contentRect;
      if (width && height) setSize({ width, height });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return [ref, size];
}
