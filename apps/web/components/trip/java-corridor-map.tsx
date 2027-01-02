// Lapisan dasar peta Pulau Jawa dari Esri. Tepi gambarnya dipudarkan supaya menyatu dengan laut di sekelilingnya.
import { useId } from "react";
import { JAVA_MAP } from "@/lib/artwork";

const { src, width, height } = JAVA_MAP;
const FADE = 30;

export function JavaCorridorMap() {
  const id = useId();
  const [left, right] = [`${id}-kiri`, `${id}-kanan`];

  return (
    <>
      <image href={src} width={width} height={height} preserveAspectRatio="none" />
      <defs>
        <linearGradient id={left}>
          <stop offset="0" stopColor="var(--sea)" />
          <stop offset="1" stopColor="var(--sea)" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={right}>
          <stop offset="0" stopColor="var(--sea)" stopOpacity="0" />
          <stop offset="1" stopColor="var(--sea)" />
        </linearGradient>
      </defs>
      {/* Ujung Sumatra dan Bali terpotong di tepi gambar, jadi ditutup laut */}
      <rect x={-2} y={-2} width={55} height={82} className="fill-sea" />
      <rect x={971} y={306} width={31} height={50} className="fill-sea" />
      <rect x={-2} width={FADE + 4} height={height} fill={`url(#${left})`} />
      <rect x={width - FADE + 2} width={FADE} height={height} fill={`url(#${right})`} />
    </>
  );
}
