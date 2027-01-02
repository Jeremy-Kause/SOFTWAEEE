// Uraikan Markdown sederhana dari jawaban agen (tebal, daftar, judul) menjadi blok yang aman ditampilkan React.
export interface RichSpan {
  text: string;
  bold: boolean;
}

export type RichBlock =
  | { type: "paragraph"; lines: RichSpan[][] }
  | { type: "bullets"; lines: RichSpan[][] }
  | { type: "numbers"; start: number; lines: RichSpan[][] };

// Tanda ** yang belum ditutup tidak menebalkan sisanya, karena teksnya mungkin masih mengalir
function toSpans(line: string): RichSpan[] {
  const parts = line.replaceAll("`", "").split("**");
  const isClosed = parts.length % 2 === 1;
  return parts.flatMap((text, i) => (text ? [{ text, bold: i % 2 === 1 && (isClosed || i < parts.length - 1) }] : []));
}

export function parseRichText(text: string): RichBlock[] {
  const blocks: RichBlock[] = [];
  let current: RichBlock | null = null;
  const add = (block: RichBlock) => {
    if (current?.type === block.type) current.lines.push(...block.lines);
    else blocks.push((current = block));
  };

  for (const raw of text.split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.+)/);
    const number = line.match(/^(\d+)[.)]\s+(.+)/);
    const heading = line.match(/^#{1,6}\s+(.+)/);

    if (!line) current = null;
    else if (bullet) add({ type: "bullets", lines: [toSpans(bullet[1])] });
    else if (number) add({ type: "numbers", start: Number(number[1]), lines: [toSpans(number[2])] });
    else if (heading) add({ type: "paragraph", lines: [[{ text: heading[1].replaceAll("**", ""), bold: true }]] });
    else add({ type: "paragraph", lines: [toSpans(line)] });
  }
  return blocks;
}
