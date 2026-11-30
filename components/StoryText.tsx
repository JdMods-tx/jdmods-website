import type { ReactNode } from "react";
import type { StoryBlock } from "@/lib/types";

type Group =
  | { kind: "list"; ordered: boolean; items: StoryBlock[] }
  | { kind: "block"; block: StoryBlock };

function inline(block: StoryBlock): ReactNode[] {
  return (block.children ?? []).map((c) => {
    let node: ReactNode = c.text;
    if (c.marks?.includes("strong")) node = <strong>{node}</strong>;
    if (c.marks?.includes("em")) node = <em className="plain">{node}</em>;
    return <span key={c._key}>{node}</span>;
  });
}

/** Renders the Sanity "story" field (paragraphs, headings, quotes, lists). */
export default function StoryText({ blocks }: { blocks: StoryBlock[] }) {
  const groups: Group[] = [];
  for (const b of blocks) {
    if (b._type !== "block") continue;
    if (b.listItem) {
      const ordered = b.listItem === "number";
      const last = groups[groups.length - 1];
      if (last && last.kind === "list" && last.ordered === ordered) last.items.push(b);
      else groups.push({ kind: "list", ordered, items: [b] });
    } else {
      groups.push({ kind: "block", block: b });
    }
  }

  return (
    <div className="vd-prose">
      {groups.map((g, i) => {
        if (g.kind === "list") {
          const items = g.items.map((b) => <li key={b._key}>{inline(b)}</li>);
          return g.ordered ? <ol key={i}>{items}</ol> : <ul key={i}>{items}</ul>;
        }
        const b = g.block;
        switch (b.style) {
          case "h2": return <h3 key={b._key}>{inline(b)}</h3>;
          case "h3": return <h4 key={b._key}>{inline(b)}</h4>;
          case "blockquote": return <blockquote key={b._key}>{inline(b)}</blockquote>;
          default: return <p key={b._key}>{inline(b)}</p>;
        }
      })}
    </div>
  );
}
