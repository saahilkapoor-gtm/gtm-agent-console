import React from "react";
import { stripScores } from "@/lib/prompts";

/** Turns **bold**, `code` and [VERIFY: ...] into React nodes. No HTML strings, so model output can never inject markup. */
function inline(text: string, key: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[VERIFY:[^\]]*\])/g;
  let last = 0;
  let n = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${key}-${n++}`;
    if (t.startsWith("**")) out.push(<strong key={k}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={k}>{t.slice(1, -1)}</code>);
    else out.push(<mark className="verify" key={k}>{t.slice(1, -1)}</mark>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const blocks: React.ReactNode[] = [];
  let list: { type: "ul" | "ol"; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const Tag = list.type;
    const k = `l${blocks.length}`;
    blocks.push(
      <Tag key={k}>
        {list.items.map((it, i) => (
          <li key={i}>{inline(it, `${k}-${i}`)}</li>
        ))}
      </Tag>,
    );
    list = null;
  };

  stripScores(source)
    .split("\n")
    .forEach((line, idx) => {
      let m: RegExpMatchArray | null;
      if (!line.trim()) return flush();
      if ((m = line.match(/^\s*#{1,4}\s+(.*)$/))) {
        flush();
        blocks.push(<h4 key={`h${idx}`}>{inline(m[1], `h${idx}`)}</h4>);
      } else if (/^\s*-{3,}\s*$/.test(line)) {
        flush();
        blocks.push(<hr key={`r${idx}`} />);
      } else if ((m = line.match(/^\s*[-*•]\s+(.*)$/))) {
        if (!list || list.type !== "ul") {
          flush();
          list = { type: "ul", items: [] };
        }
        list.items.push(m[1]);
      } else if ((m = line.match(/^\s*\d+[.)]\s+(.*)$/))) {
        if (!list || list.type !== "ol") {
          flush();
          list = { type: "ol", items: [] };
        }
        list.items.push(m[1]);
      } else {
        flush();
        blocks.push(<p key={`p${idx}`}>{inline(line, `p${idx}`)}</p>);
      }
    });
  flush();
  return <>{blocks}</>;
}
