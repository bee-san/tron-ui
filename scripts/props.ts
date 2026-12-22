// Reads each component's description and props out of its source, for the gallery's tables. The
// types and their comments are the only place they are written down.

import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";
import type { Plugin } from "vite";

export interface PropDoc {
  name: string;
  type: string;
  required: boolean;
  default: string | null;
  text: string;
}
export interface ComponentDoc {
  text: string;
  props: PropDoc[];
  /** The element whose own attributes it also takes. */
  native: string | null;
}

const SRC = path.resolve(import.meta.dirname, "../src");

export function readDocs(): Record<string, ComponentDoc> {
  const files = ["components", "lib"].flatMap((dir) =>
    readdirSync(path.join(SRC, dir))
      .filter((f) => /\.tsx?$/.test(f))
      .map((f) => path.join(SRC, dir, f)),
  );
  const sources = files.map((f) => ts.createSourceFile(f, readFileSync(f, "utf8"), ts.ScriptTarget.Latest, true, f.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  const interfaces = new Map<string, ts.InterfaceDeclaration>();
  for (const source of sources)
    source.forEachChild((n) => {
      if (ts.isInterfaceDeclaration(n)) interfaces.set(n.name.text, n);
    });

  const comment = (node: ts.Node): { text: string; default: string | null } => {
    const doc = ts.getJSDocCommentsAndTags(node).find(ts.isJSDoc);
    const tag = doc?.tags?.find((t) => t.tagName.text === "default");
    const flat = (c: Parameters<typeof ts.getTextOfJSDocComment>[0]) => (ts.getTextOfJSDocComment(c) ?? "").replace(/\s+/g, " ").trim();
    return { text: flat(doc?.comment), default: tag ? flat(tag.comment) : null };
  };

  const collect = (name: string, omit: readonly string[] = []): { props: PropDoc[]; native: string | null } => {
    const found = interfaces.get(name);
    if (!found) return { props: [], native: null };
    const props: PropDoc[] = [];
    let native: string | null = null;
    for (const m of found.members) {
      if (!ts.isPropertySignature(m) || !m.name) continue;
      const doc = comment(m);
      props.push({ name: m.name.getText(), type: (m.type?.getText() ?? "").replace(/\s+/g, " ").replace(/^\| /, ""), required: !m.questionToken, ...doc });
    }
    for (const base of found.heritageClauses?.flatMap((c) => [...c.types]) ?? []) {
      let from = base.expression.getText();
      let args = base.typeArguments ?? [];
      let left: string[] = [];
      if (from === "Omit" && args[0] && args[1] && ts.isTypeReferenceNode(args[0])) {
        left = [...args[1].getText().matchAll(/"([^"]+)"/g)].map((x) => x[1] as string);
        from = args[0].typeName.getText();
        args = args[0].typeArguments ?? [];
      }
      if (from.endsWith("HTMLAttributes")) {
        native = /HTML(\w*)Element/.exec(args[0]?.getText() ?? "")?.[1]?.toLowerCase() || "element";
        native = { textarea: "textarea", anchor: "a", element: "element" }[native] ?? native;
      } else {
        const more = collect(from, left);
        native ??= more.native;
        props.push(...more.props);
      }
    }
    const seen = new Set(omit);
    return { props: props.filter((p) => !seen.has(p.name) && seen.add(p.name)), native };
  };

  const docs: Record<string, ComponentDoc> = {};
  for (const source of sources) {
    const name = path.basename(source.fileName).replace(/\.tsx?$/, "");
    if (!source.fileName.endsWith(".tsx")) continue;
    source.forEachChild((n) => {
      // `Toast` is documented by its provider and its options
      const own = name === "Toast" ? "ToastProvider" : name;
      let type: string | undefined;
      if (ts.isFunctionDeclaration(n) && n.name?.text === own) type = n.parameters[0]?.type?.getText();
      else if (ts.isVariableStatement(n) && n.declarationList.declarations[0]?.name.getText() === own) {
        const init = n.declarationList.declarations[0].initializer;
        if (init && ts.isCallExpression(init)) type = init.typeArguments?.[1]?.getText();
      } else return;
      const { props, native } = collect((type ?? "").replace(/<.*$/, ""));
      const extra = name === "Toast" ? collect("ToastOptions").props.map((p) => ({ ...p, name: `toast({ ${p.name} })` })) : name === "Form" ? collect("FormRowProps").props.map((p) => ({ ...p, name: `FormRow ${p.name}` })) : [];
      docs[name] = { text: comment(n).text, props: [...props, ...extra], native: name === "Form" ? "form" : native };
    });
  }
  return docs;
}

/** Makes the docs importable as `virtual:props`. */
export function propsPlugin(): Plugin {
  const id = "\0virtual:props";
  return {
    name: "tron-ui-props",
    resolveId: (source) => (source === "virtual:props" ? id : null),
    load: (source) => (source === id ? `export default ${JSON.stringify(readDocs())}` : null),
  };
}
