import { useRef, useState } from "react";
import docs from "virtual:props";
import { Tabs } from "@bee-san/tron-ui";
import { DEMOS } from "../demos";
import { GROUPS, NAMES, slug, spaced } from "../gallery";
import { Code } from "../parts/Code";
import { Frame } from "../parts/Frame";
import { prettyHtml } from "../parts/html";
import { InFrame } from "../parts/InFrame";

// What a prop of this name means when its component has nothing to add
const USUAL: Record<string, string> = {
  tone: "accent, ok, warn, danger or neutral. The tone of whatever is around it, unless set.",
  label: "What it’s for. Read out by screen readers.",
  size: "How big it is.",
  value: "The value now.",
  onChange: "Gets the new value.",
  min: "The lowest value.",
  max: "The highest value.",
  options: "The choices.",
  id: "The id of the control. One is made up unless set.",
  title: "The heading.",
  placeholder: "Shown while it’s empty.",
  children: "What goes inside.",
  icon: "Which icon.",
  onClose: "Called when it wants to close.",
  open: "Whether it’s showing.",
  footer: "Goes at the bottom.",
  unit: "Goes after the number.",
  hint: "A second line under the label.",
  suggestions: "Offered while typing.",
};

export function Props({ name }: { name: string }) {
  const doc = docs[name];
  if (!doc) return null;
  return (
    <div className="props" tabIndex={0} role="group" aria-label={`${name} props`}>
      {doc.props.length > 0 && (
        <table className="tr-table">
          <thead>
            <tr>
              <th scope="col">Prop</th>
              <th scope="col">Type</th>
              <th scope="col">Default</th>
              <th scope="col">What it does</th>
            </tr>
          </thead>
          <tbody>
            {doc.props.map((p) => (
              <tr key={p.name}>
                <th scope="row">
                  <code>{p.name}</code>
                </th>
                <td>
                  <code>{p.type}</code>
                </td>
                <td>{p.required ? "Required" : p.default ? <code>{p.default}</code> : "–"}</td>
                <td>{p.text || USUAL[p.name] || "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {doc.native && (
        <p className="tr-muted">
          It also takes the attributes of {doc.native === "element" ? "any element" : <code>{`<${doc.native}>`}</code>}.
        </p>
      )}
    </div>
  );
}

function Entry({ name }: { name: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const [html, setHtml] = useState("");
  const demo = DEMOS[name];
  if (!demo) return null;
  const { Demo, code } = demo;
  return (
    <article className="gallery__entry" id={slug(name)} aria-labelledby={`${slug(name)}-title`}>
      <h3 id={`${slug(name)}-title`}>
        <a href={`#${slug(name)}`}>{spaced(name)}</a>
      </h3>
      <p>{docs[name]?.text}</p>
      <div className="gallery__stage" ref={stage}>
        {name === "AppShell" ? (
          <InFrame title="App shell demo">
            <Demo />
          </InFrame>
        ) : (
          <Demo />
        )}
      </div>
      <Tabs
        label={`${spaced(name)}: code`}
        onChange={(id) => {
          if (id !== "html" || !stage.current) return;
          const frame = stage.current.querySelector("iframe")?.contentDocument?.querySelector(".tr-root");
          setHtml(prettyHtml(frame ?? stage.current));
        }}
        items={[
          { id: "react", label: "React", content: <Code code={code} label={`${name} in React`} /> },
          { id: "html", label: "HTML", content: <Code code={html} label={`${name} as HTML`} /> },
          { id: "props", label: "Props", content: <Props name={name} /> },
        ]}
      />
    </article>
  );
}

export function Components() {
  return (
    <Frame page="components">
      <div className="page page--side">
        <nav className="side" aria-label="Components">
          {GROUPS.map((g) => (
            <section key={g.id}>
              <h2>
                <a href={`#${g.id}`}>{g.title}</a>
              </h2>
              <ul>
                {g.names.map((n) => (
                  <li key={n}>
                    <a href={`#${slug(n)}`}>{spaced(n)}</a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <div className="page__body">
          <h1>Components</h1>
          <p className="lede">
            All {NAMES.length}, live. The React tab is the source of the demo above it. The HTML tab is what it made, and works on its own with <code>tron.css</code>.
          </p>
          {GROUPS.map((g) => (
            <section key={g.id} className="gallery" id={g.id} aria-labelledby={`${g.id}-title`}>
              <h2 id={`${g.id}-title`}>{g.title}</h2>
              <p className="tr-muted">{g.text}</p>
              {g.names.map((n) => (
                <Entry key={n} name={n} />
              ))}
            </section>
          ))}
        </div>
      </div>
    </Frame>
  );
}
