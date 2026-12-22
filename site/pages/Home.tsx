import { CopyButton, GridFloor } from "@bee-san/tron-ui";
import { GROUPS, NAMES, slug, spaced } from "../gallery";
import { GridControl } from "../grid/GridControl";
import { CipheyKit } from "../kit/CipheyKit";
import { BASE, Frame } from "../parts/Frame";
import { Wordmark } from "../parts/Wordmark";
import { INSTALL } from "../version";

export function Home() {
  return (
    <Frame page="home">
      <section className="hero" aria-labelledby="title">
        <GridFloor />
        <h1 id="title">
          <Wordmark />
          <span className="tr-sr">TRON UI. </span>
          <span className="hero__sub">Tron Legacy for React and plain CSS</span>
        </h1>
        <p className="hero__pitch">
          {NAMES.length} accessible components for alarms, telemetry and control rooms. Three themes, one CSS file underneath, MIT licensed. Copy them in and rewrite them.
        </p>
        <div className="hero__install">
          <code>{INSTALL}</code>
          <CopyButton text={INSTALL} size="s" />
        </div>
        <div className="tr-actions">
          <a className="tr-btn tr-btn--primary tr-btn--l" href={`${BASE}components/`}>
            See the components
          </a>
          <a className="tr-btn tr-btn--l" href={`${BASE}docs/#installation`}>
            Install
          </a>
        </div>
      </section>

      <div className="wide">
        <GridControl />
      </div>

      <section className="page index" aria-labelledby="index-title">
        <h2 id="index-title">What’s in it</h2>
        <div className="index__groups">
          {GROUPS.map((g) => (
            <div key={g.id}>
              <h3>{g.title}</h3>
              <ul>
                {g.names.map((n) => (
                  <li key={n}>
                    <a href={`${BASE}components/#${slug(n)}`}>{spaced(n)}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="page" id="ciphey-kit" aria-labelledby="kit-title">
        <h2 id="kit-title">Ciphey kit</h2>
        <p className="lede">
          Every piece the <a href="https://bee-san.github.io/Ciphey/">Ciphey</a> site is made of: the text box, examples, result, step tree, history, matches, score and settings. That site has no React, so there’s a <a href={`${BASE}kit/`}>version of this without React</a> too.
        </p>
        <CipheyKit />
      </section>
    </Frame>
  );
}
