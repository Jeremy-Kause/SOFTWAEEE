// Tampilkan jawaban asisten: paragraf, daftar, dan teks tebal.
import { parseRichText, type RichSpan } from "@/lib/rich-text";

const Spans = ({ spans }: { spans: RichSpan[] }) =>
  spans.map(({ text, bold }, i) => (bold ? <strong key={i}>{text}</strong> : <span key={i}>{text}</span>));

export function RichText({ text }: { text: string }) {
  return (
    <div className="space-y-3 text-[1.0625rem] leading-normal [overflow-wrap:anywhere]">
      {parseRichText(text).map((block, i) => {
        const lines = block.lines.map((spans, j) =>
          block.type === "paragraph" ? (
            <span key={j} className="block">
              <Spans spans={spans} />
            </span>
          ) : (
            <li key={j}>
              <Spans spans={spans} />
            </li>
          ),
        );
        if (block.type === "paragraph") return <p key={i}>{lines}</p>;
        if (block.type === "bullets") {
          return (
            <ul key={i} className="list-disc space-y-1 pl-5 marker:text-primary">
              {lines}
            </ul>
          );
        }
        return (
          <ol key={i} start={block.start} className="list-decimal space-y-1 pl-5 marker:font-semibold marker:text-primary">
            {lines}
          </ol>
        );
      })}
    </div>
  );
}
