import { useEffect, useState } from "react";
import {
  Button,
  Composer,
  EmptyState,
  ExampleGrid,
  Form,
  FormRow,
  Highlighter,
  HistoryList,
  type HistoryEntry,
  Kbd,
  MatchList,
  Meter,
  ResultCard,
  Slider,
  type StepNode,
  StepTree,
  Switch,
  Tabs,
  Textarea,
  ThemeSwitcher,
  TokenField,
  useToast,
  Verdict,
  type WordList,
  WordLists,
} from "@bee-san/tron-ui";
import { EXAMPLES, findMatches, type KitExample, languageScore, MESSAGE } from "./data";

type Entry = HistoryEntry & { example: KitExample };
const entry = (example: KitExample, time: string): Entry => ({ id: `${example.label}-${time}`, title: example.value, status: example.status, time, example });
const [, HASH, , FLAG, MORSE, BASE64] = EXAMPLES as readonly KitExample[] as [KitExample, KitExample, KitExample, KitExample, KitExample, KitExample];
const FIRST = entry(BASE64, "14:58");

const find = (node: StepNode, id: string): StepNode | undefined => (node.id === id ? node : [...(node.children ?? []), ...(node.group ?? [])].map((n) => find(n, id)).find(Boolean));

/** The three pages of the Ciphey site, its history and its settings. */
export function CipheyKit() {
  const toast = useToast();
  const [tab, setTab] = useState("decode");
  const [days, setDays] = useState<{ label: string; entries: Entry[] }[]>([
    { label: "Today", entries: [FIRST, entry(HASH, "14:31")] },
    { label: "Yesterday", entries: [entry(MORSE, "22:06"), entry(FLAG, "21:47")] },
  ]);
  const [text, setText] = useState(BASE64.text);
  const [shown, setShown] = useState<Entry | null>(FIRST);
  const [step, setStep] = useState<string | null>(null);
  const [work, setWork] = useState<number | null>(null);

  useEffect(() => {
    if (work === null) return;
    const timer = window.setTimeout(() => {
      if (work < 100) return setWork(work + 10);
      setWork(null);
      const example = EXAMPLES.find((e) => e.text === text.trim());
      if (!example) return;
      const now = new Date();
      const made = entry(example, `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`);
      made.id += `-${now.getTime()}`;
      setShown(made);
      setDays(([today, ...rest]) => [{ label: "Today", entries: [made, ...(today?.entries ?? [])] }, ...rest]);
    }, 90);
    return () => window.clearTimeout(timer);
  }, [work, text]);

  const run = (value: string) => {
    setText(value);
    setShown(null);
    setStep(null);
    setWork(0);
  };
  const clear = () => {
    const before = days;
    setDays([]);
    toast({ message: "History cleared.", action: { label: "Undo", onPress: () => setDays(before) } });
  };
  const chosen = shown && step ? find(shown.example.root, step) : undefined;

  return (
    <div className="kit">
      <div className="kit__side">
        <Button
          variant="primary"
          icon="add"
          onClick={() => {
            setTab("decode");
            setText("");
            setShown(null);
            setWork(null);
          }}
        >
          New
        </Button>
        <HistoryList
          searchable
          days={days}
          current={tab === "decode" ? shown?.id : null}
          onOpen={(id) => {
            const found = days.flatMap((d) => d.entries).find((e) => e.id === id);
            if (!found) return;
            setTab("decode");
            setText(found.example.text);
            setShown(found);
            setStep(null);
          }}
          onRemove={(id) => setDays(days.map((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) })))}
        />
      </div>
      <div className="kit__main">
        <Tabs
          label="Ciphey pages"
          value={tab}
          onChange={setTab}
          items={[
            {
              id: "decode",
              label: "Decode",
              content: (
                <div className="kit__stack">
                  <Composer
                    label="Text to identify"
                    placeholder="Paste any text, or drop a file here"
                    value={text}
                    onChange={setText}
                    submitLabel="Identify"
                    onSubmit={run}
                    onStop={() => setWork(null)}
                    running={work === null ? null : { label: "Trying decoders", value: work }}
                    onFile={async (file) => setText(await file.text())}
                    fileNote="Text files, up to 65,536 characters"
                  />
                  {shown ? (
                    <>
                      <ResultCard title={shown.example.title} value={shown.example.value} onShare={() => toast({ message: "Link copied. The text is in the link, and nowhere else.", tone: "ok" })}>
                        {shown.example.about}
                      </ResultCard>
                      <StepTree key={shown.id} label="Steps" root={shown.example.root} selected={step} onSelect={setStep} limit={4} />
                      {chosen && (
                        <p>
                          {chosen.name}: <code className="kit__text">{chosen.text}</code>
                        </p>
                      )}
                    </>
                  ) : (
                    work === null && (
                      <EmptyState title={text && !EXAMPLES.some((e) => e.text === text.trim()) ? "This demo only knows its examples" : "Nothing identified yet"}>
                        <p>
                          Pick an example, or press <Kbd keys={["Ctrl", "Enter"]} />. The <a href="https://bee-san.github.io/Ciphey/">Ciphey site</a> takes any text.
                        </p>
                      </EmptyState>
                    )
                  )}
                  <h4>Examples</h4>
                  <ExampleGrid examples={EXAMPLES} onPick={(e) => run(e.text)} />
                </div>
              ),
            },
            { id: "identify", label: "Identify", content: <Identify /> },
            { id: "language", label: "Language", content: <Language /> },
            { id: "settings", label: "Settings", content: <Settings onClear={clear} empty={!days.length} /> },
          ]}
        />
      </div>
    </div>
  );
}

function Identify() {
  const [text, setText] = useState(MESSAGE);
  const [point, setPoint] = useState<string | null>(null);
  const [hidden, setHidden] = useState<string[]>([]);
  const matches = findMatches(text).filter((m) => !m.tags.some((t) => hidden.includes(t)));
  return (
    <div className="kit__stack">
      <Highlighter label="Text to search" value={text} onChange={setText} rows={4} highlights={matches.map((m) => ({ ...m, active: m.id === point }))} />
      <TokenField label="Hide these tags" value={hidden} onChange={setHidden} suggestions={["Credentials", "CTF Flag", "IP", "URL"]} placeholder="URL, IP, …" />
      <h4>
        {matches.length} {matches.length === 1 ? "match" : "matches"}
      </h4>
      {matches.length ? (
        <MatchList label="Matches" matches={matches} active={point} onPoint={setPoint} />
      ) : (
        <EmptyState title="Nothing found">
          <p>Type an email address, a web address or an IP address.</p>
        </EmptyState>
      )}
    </div>
  );
}

function Language() {
  const [text, setText] = useState("Everything you do or learn is on your disc. Lose it, and you are gone.");
  const score = languageScore(text);
  const yes = score >= 0.75;
  return (
    <div className="kit__stack">
      <Textarea label="Text to judge" count rows={4} value={text} onChange={(e) => setText(e.target.value)} spellCheck={false} />
      <Verdict value={text.trim() ? yes : null} title={text.trim() ? (yes ? "It’s language" : "It’s gibberish") : "Type some text"}>
        {text.trim() ? `${Math.round(score * 100)} points out of 100, by its letter pairs.` : "The verdict and the score show up here."}
      </Verdict>
      <Meter
        label="Score"
        value={score}
        max={1}
        format={(v) => v.toFixed(2)}
        tone={yes ? "ok" : "danger"}
        marks={[
          { at: 0.5, label: "High" },
          { at: 0.75, label: "Medium", current: true },
          { at: 0.9, label: "Low" },
        ]}
      />
    </div>
  );
}

function Settings({ onClear, empty }: { onClear: () => void; empty: boolean }) {
  const defaults: WordList[] = [
    { id: "names", name: "Names", count: 10735, enabled: true },
    { id: "passwords", name: "Top 1,000 passwords", count: 999, enabled: false },
  ];
  const [lists, setLists] = useState(defaults);
  const add = (words: string[], name: string) => setLists([...lists, { id: `${name}-${lists.length}`, name, count: words.length, enabled: true }]);
  return (
    <Form>
      <FormRow label="Theme">
        <ThemeSwitcher look="cards" />
      </FormRow>
      <FormRow label="Word lists">
        <WordLists
          lists={lists}
          onToggle={(id, enabled) => setLists(lists.map((l) => (l.id === id ? { ...l, enabled } : l)))}
          onRemove={(id) => setLists(lists.filter((l) => l.id !== id))}
          onAdd={(words) => add(words, `Typed: ${words[0]}`)}
          onFile={async (file) => add((await file.text()).split("\n").filter(Boolean), file.name)}
        />
      </FormRow>
      <FormRow label="Search">
        <Slider label="Time limit" min={1} max={60} defaultValue={10} format={(v) => `${v} s`} />
        <Switch label="Find every answer" hint="Keeps searching after the first one" />
      </FormRow>
      <FormRow label="Reset">
        <div className="tr-actions">
          <Button icon="undo" onClick={() => setLists(defaults)}>
            Restore Defaults
          </Button>
          <Button tone="danger" icon="x" disabled={empty} onClick={onClear}>
            Clear History
          </Button>
        </div>
      </FormRow>
    </Form>
  );
}
