import { CopyButton } from "@bee-san/tron-ui";

// Comments, strings, tags and keywords: enough to find your way around a snippet
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->)|("(?:[^"\\\n]|\\.)*"|`(?:[^`\\]|\\.)*`)|(<\/?[A-Za-z][\w.-]*|\/?>)|\b(import|from|export|default|function|const|return|type|await|async)\b/g;
const KINDS = ["comment", "string", "tag", "word"] as const;

function colour(code: string) {
  const out = [];
  let at = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = KINDS[m.slice(1).findIndex((g) => g !== undefined)];
    out.push(
      code.slice(at, m.index),
      <span key={m.index} className={`code__${kind}`}>
        {m[0]}
      </span>,
    );
    at = m.index + m[0].length;
  }
  return [...out, code.slice(at)];
}

/** A snippet with its Copy button. */
export function Code({ code, label }: { code: string; label: string }) {
  return (
    <div className="code">
      {/* Focusable, because a long line scrolls */}
      <pre tabIndex={0} role="group" aria-label={label}>
        <code>{colour(code.trim())}</code>
      </pre>
      <CopyButton text={code.trim()} size="s" />
    </div>
  );
}
