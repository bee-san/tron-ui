import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { TronRoot, useTronTheme } from "@bee-san/tron-ui";

/** Shows a demo of a whole page in a page of its own, so there is still one main element here. */
export function InFrame({ title, children }: { title: string; children: ReactNode }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [body, setBody] = useState<HTMLElement | null>(null);
  const [theme] = useTronTheme();
  useEffect(() => {
    const page = frame.current?.contentDocument;
    if (!page) return;
    page.documentElement.lang = "en";
    page.title = title;
    page.body.style.margin = "0";
    for (const sheet of document.querySelectorAll('link[rel="stylesheet"], style')) page.head.append(page.importNode(sheet, true));
    setBody(page.body);
  }, [title]);
  return (
    <>
      <iframe ref={frame} title={title} className="gallery__frame" />
      {body && createPortal(<TronRoot theme={theme}>{children}</TronRoot>, body)}
    </>
  );
}
