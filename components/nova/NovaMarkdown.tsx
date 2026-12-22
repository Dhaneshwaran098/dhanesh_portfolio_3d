import React from "react";

// Inline: `code`, **bold**, *italic*, [label](url)
const INLINE = /(`[^`\n]+`|\*\*[^*\n]+\*\*|\*[^*\s][^*\n]*\*|\[[^\]\n]+\]\([^)\s]+\))/g;

function renderInline(text: string): React.ReactNode[] {
  return text.split(INLINE).map((part, i) => {
    if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="rounded-[5px] border border-purple-400/20 bg-purple-400/10 px-1.5 py-px font-mono text-[0.86em] text-cyan-200 [overflow-wrap:anywhere]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={i} className="font-semibold text-white">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      // Only web and mail links become clickable
      return /^(?:https?:\/\/|mailto:)/i.test(link[2]) ? (
        <a
          key={i}
          href={link[2]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-2 hover:decoration-cyan-300"
        >
          {link[1]}
        </a>
      ) : (
        <span key={i}>{link[1]}</span>
      );
    }
    return part;
  });
}

const BULLET = /^\s*[•\-*]\s+/;
const NUMBERED = /^\s*(\d{1,2})[.)]\s+/;
const HEADING = /^#{1,6}\s+/;
const FENCE = /^\s*```\s*([\w+#.-]*)/;

/** Renders the small Markdown subset NOVA replies with. Never injects HTML. */
export default function NovaMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const key = i;
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    const fence = line.match(FENCE);
    if (fence) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) code.push(lines[i++]);
      i++; // closing fence, or past the end if the reply was cut off
      blocks.push(
        <div key={key} className="overflow-hidden rounded-lg border border-purple-400/20 bg-[#05030b]">
          {fence[1] && (
            <div className="border-b border-purple-400/15 px-3 py-1 font-mono text-[11px] text-purple-300/70">
              {fence[1]}
            </div>
          )}
          <pre
            tabIndex={0}
            className="nova-code overflow-x-auto px-3 py-2.5 font-mono text-[12px] leading-[1.6] text-cyan-100"
          >
            <code>{code.join("\n")}</code>
          </pre>
        </div>
      );
      continue;
    }

    if (HEADING.test(line)) {
      blocks.push(
        <p key={key} className="font-semibold text-white">
          {renderInline(line.replace(HEADING, "").replace(/\*\*/g, ""))}
        </p>
      );
      i++;
      continue;
    }

    if (BULLET.test(line)) {
      const items: string[] = [];
      while (i < lines.length && BULLET.test(lines[i])) items.push(lines[i++].replace(BULLET, ""));
      blocks.push(
        <ul key={key} className="space-y-1.5">
          {items.map((item, n) => (
            <li key={n} className="relative pl-4">
              <span aria-hidden="true" className="absolute left-0.5 top-[0.62em] h-1 w-1 rounded-full bg-cyan-400" />
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      continue;
    }

    if (NUMBERED.test(line)) {
      const items: { n: string; body: string }[] = [];
      while (i < lines.length && NUMBERED.test(lines[i])) {
        items.push({ n: lines[i].match(NUMBERED)![1], body: lines[i].replace(NUMBERED, "") });
        i++;
      }
      blocks.push(
        <ol key={key} className="space-y-1.5">
          {items.map((item, n) => (
            <li key={n} value={Number(item.n)} className="relative pl-6">
              <span className="absolute left-0 tabular-nums text-cyan-300/80">
                {item.n}.
              </span>
              {renderInline(item.body)}
            </li>
          ))}
        </ol>
      );
      continue;
    }

    const paragraph: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      ![BULLET, NUMBERED, HEADING, FENCE].some((pattern) => pattern.test(lines[i]))
    ) {
      paragraph.push(lines[i++]);
    }
    blocks.push(
      <p key={key}>
        {paragraph.map((l, n) => (
          <React.Fragment key={n}>
            {n > 0 && <br />}
            {renderInline(l)}
          </React.Fragment>
        ))}
      </p>
    );
  }

  return <div className="space-y-2.5">{blocks}</div>;
}
