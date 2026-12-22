// What the Ciphey kit shows, worked out beforehand. Both versions of the kit use it: the React
// one on the front page, and the plain one in this folder.

import type { StepNode } from "@bee-san/tron-ui";

const one = (id: string, text: string, name: string, out: string, tag = "✓ Decoded"): StepNode => ({
  id: "in",
  name: "Input",
  text,
  onPath: true,
  children: [{ id, name, text: out, tag, onPath: true, answer: true }],
});
/** Known on sight, so there is nothing to decode. */
const known = (text: string): StepNode => ({ id: "in", name: "Input", text, tag: "✓ Identified", onPath: true, answer: true });

const BASE64: StepNode = {
  id: "in",
  name: "Input",
  text: "VWpOS2JGcFlVbkJpYldSNlRFTkNkMk50T1c1amJVWjBUR2xDVldGSFZXZGpSemw1WkVkR2MwbEhiSHBKUnpsM1dsYzBkUT09",
  onPath: true,
  children: [
    {
      id: "b1",
      name: "Base64",
      text: "UjNKbFpYUnBibWR6TENCd2NtOW5jbUZ0TGlCVWFHVWdjRzl5ZEdGc0lHbHpJRzl3Wlc0dQ==",
      onPath: true,
      children: [
        {
          id: "b2",
          name: "Base64",
          text: "R3JlZXRpbmdzLCBwcm9ncmFtLiBUaGUgcG9ydGFsIGlzIG9wZW4u",
          onPath: true,
          children: [
            { id: "b3", name: "Base64", text: "Greetings, program. The portal is open.", tag: "✓ Decoded", onPath: true, answer: true },
            { id: "b2r", name: "Reverse", text: "u4WZw9GIzlGIsFGdy9GcgUGaUBiLtFmcn9mcwBCLzdmbpRXZlJ3R" },
            { id: "b2a", name: "Atbash", text: "I3QoACIkynwaOXYdxn9mxnUgOrYFzTFtxT9bwTUhRToaRT9dAD4f" },
          ],
        },
        { id: "b1r", name: "Reverse", text: "==Qd0clW3lzRJpHbHl0cGdEZ5lzRjdWVHFWVClGT0ZUbj5WOtN2dCNET6RWbiBnUYpFbKNjU", children: [{ id: "b1ra", name: "Atbash", text: "==Jw0xoD3oaIQkSySo0xTwVA5oaIqwDESUDEXoTG0AFyq5DLgM2wXMVG6IDyrYmFBkUyPMqF" }] },
        { id: "b1a", name: "Atbash", text: "FqMPyUkBFmYryDI6GVMXw2MgLD5qyFA0GToXEDUSEDwqIao5AVwTx0oSySkQIao3Dox0wJ==" },
      ],
    },
    { id: "r", name: "Reverse", text: "90TUkBzYsd1MspnUKBHSihEbwM2RkVkW1wmeSpGZXZFSGdlVDx2RUBjWVJma1c1T05kMkNkTFRlNSdlYpJkbVlFcGJ2SOpWV" },
    { id: "a", name: "Atbash", text: "EDkLH2QTxUoEypQkBowHMoIUGpMpNp50G1x1znQEDqYFI2cWEowTHUACATkHvnd1DpEpI2NdyVsrHSYPFmkhN1whBaYpFG09" },
    {
      id: "c",
      name: "Caesar",
      text: "",
      group: [
        { id: "c1", name: "Caesar", text: "WXqPT2KHdGmWclKqZmeTOmSGUlOlNl50U1d1bnKWXkCVS2yEWmeHTGAYAHqTfnx1XlWlS2NxcFijTICLVoqtN1etZaClVU09", tag: "key 1" },
        { id: "c2", name: "Caesar", text: "XYrQU2LIeHnXdmLrAnfUPnTHVmPmOm50V1e1coLXYlDWT2zFXnfIUHBZBIrUgoy1YmXmT2OydGjkUJDMWpruO1fuAbDmWV09", tag: "key 2" },
        { id: "c3", name: "Caesar", text: "YZsRV2MJfIoYenMsBogVQoUIWnQnPn50W1f1dpMYZmEXU2aGYogJVICACJsVhpz1ZnYnU2PzeHklVKENXqsvP1gvBcEnXW09", tag: "key 3" },
        { id: "c4", name: "Caesar", text: "ZAtSW2NKgJpZfoNtCphWRpVJXoRoQo50X1g1eqNZAnFYV2bHZphKWJDBDKtWiqa1AoZoV2QafIlmWLFOYrtwQ1hwCdFoYX09", tag: "key 4" },
        { id: "c5", name: "Caesar", text: "ABuTX2OLhKqAgpOuDqiXSqWKYpSpRp50Y1h1frOABoGZW2cIAqiLXKECELuXjrb1BpApW2RbgJmnXMGPZsuxR1ixDeGpZY09", tag: "key 5" },
        { id: "c6", name: "Caesar", text: "BCvUY2PMiLrBhqPvErjYTrXLZqTqSq50Z1i1gsPBCpHAX2dJBrjMYLFDFMvYksc1CqBqX2SchKnoYNHQAtvyS1jyEfHqAZ09", tag: "key 6" },
        { id: "c7", name: "Caesar", text: "CDwVZ2QNjMsCirQwFskZUsYMArUrTr50A1j1htQCDqIBY2eKCskNZMGEGNwZltd1DrCrY2TdiLopZOIRBuwzT1kzFgIrBA09", tag: "key 7" },
      ],
    },
  ],
};

const FLAG = "NjY2YzYxNjc3YjYyMzE3NDVmNjI3OTVmNjIzMTc0NWYzMDZlNWY3NDY4MzM1ZjY3NzIzMTY0N2Q=";

export interface KitExample {
  label: string;
  text: string;
  title: string;
  value: string;
  about: string;
  /** For the history. */
  status: string;
  root: StepNode;
}

export const EXAMPLES: readonly KitExample[] = [
  { label: "A web address", text: "https://tron-city.example/portal?user=flynn", title: "Identified: Web address", value: "https://tron-city.example/portal?user=flynn", about: "It names a page and hands it one value, user.", status: "Web address", root: known("https://tron-city.example/portal?user=flynn") },
  { label: "A hash", text: "5f4dcc3b5aa765d61d8327deb882cf99", title: "Identified: MD5 hash", value: "5f4dcc3b5aa765d61d8327deb882cf99", about: "32 hexadecimal digits. NTLM and MD4 hashes look the same.", status: "MD5 hash", root: known("5f4dcc3b5aa765d61d8327deb882cf99") },
  { label: "An email address", text: "quorra@outlands.example", title: "Identified: Email address", value: "quorra@outlands.example", about: "The part after the @ is a domain reserved for examples.", status: "Email address", root: known("quorra@outlands.example") },
  {
    label: "Hidden CTF flag",
    text: FLAG,
    title: "Decoded: CTF flag",
    value: "flag{b1t_by_b1t_0n_th3_gr1d}",
    about: "Hexadecimal inside Base64.",
    status: "Base64 → Hexadecimal",
    root: {
      id: "in",
      name: "Input",
      text: FLAG,
      onPath: true,
      children: [
        { id: "b", name: "Base64", text: "666c61677b6231745f62795f6231745f306e5f7468335f677231647d", onPath: true, children: [{ id: "h", name: "Hexadecimal", text: "flag{b1t_by_b1t_0n_th3_gr1d}", tag: "✓ Decoded", onPath: true, answer: true }] },
        { id: "r", name: "Reverse", text: "=Q2N0YTMzIzN3YjZ1MzM4YDN3YWNlZDMzYWN0cTMzIjNmVTO3IjNmVDN3EzMyYjY3cjNxYzY2YjN" },
      ],
    },
  },
  { label: "Morse code", text: ". -. -.. / --- ..-. / .-.. .. -. .", title: "Decoded: English words", value: "END OF LINE", about: "Morse code, with a slash between the words.", status: "Morse code", root: one("m", ". -. -.. / --- ..-. / .-.. .. -. .", "Morse code", "END OF LINE") },
  { label: "Three layers of Base64", text: BASE64.text, title: "Decoded: English words", value: "Greetings, program. The portal is open.", about: "Base64, three times over.", status: "Base64 → Base64 → Base64", root: BASE64 },
];

/** The formats the Identify tab knows. The real page asks pyWhat, which knows a few hundred. */
export const FORMATS = [
  { name: "Email address", find: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, score: 0.5, color: 2, tags: ["Identifiers", "Credentials"] },
  { name: "Web address", find: /https?:\/\/[^\s"<>]+/g, score: 0.7, color: 3, tags: ["Identifiers", "URL"] },
  { name: "IPv4 address", find: /\b(?:\d{1,3}\.){3}\d{1,3}\b/g, score: 0.7, color: 1, tags: ["Networking", "IP"] },
  { name: "CTF flag", find: /\b\w{2,10}\{[^{}\s]+\}/g, score: 1, color: 4, tags: ["CTF Flag"] },
] as const;

export function findMatches(text: string) {
  return FORMATS.flatMap((f) => [...text.matchAll(f.find)].map((m) => ({ ...f, tags: [...f.tags], id: `${f.name}-${m.index}`, text: m[0], start: m.index, end: m.index + m[0].length }))).sort((a, b) => a.start - b.start);
}

export const MESSAGE = "Sent by tron@encom.example from 10.19.82.7. The way in is https://tron-city.example/gate and the word is flag{b1t_by_b1t_0n_th3_gr1d}.";

// The commonest letter pairs in English
const PAIRS = new Set("th he in er an re on at en nd ti es or te of ed is it al ar st to nt ng se ha as ou io le ve co me de hi ri ro ic ne ea ra ce li ch ll be ma si om ur ow wa fo wh ho pe ke no us ut un ac el so ld ly lo ee oo ot ay ta tr sh am ad im do go gr id we my".split(" "));

/** How much a text reads like English, from 0 to 1, by its letter pairs. A stand-in: the real page asks gibberish-or-not. */
export function languageScore(text: string): number {
  const pairs = (text.toLowerCase().match(/[a-z]+/g) ?? []).flatMap((w) => Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2)));
  if (pairs.length < 4) return 0;
  return Math.min(1, (pairs.filter((p) => PAIRS.has(p)).length / pairs.length) * 1.4);
}
