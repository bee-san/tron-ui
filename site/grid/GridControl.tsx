import { useRef, useState, type ReactNode } from "react";
import {
  AlertDialog,
  AlertFlash,
  AreaChart,
  Badge,
  Button,
  Checklist,
  Connectors,
  type Connector,
  Countdown,
  HexField,
  IdentityDisc,
  LightGrid,
  playCue,
  SectorMap,
  SegmentedControl,
  setSound,
  Sparkline,
  StatTile,
  StatusDot,
  Switch,
  Table,
  Terminal,
  ThemeSwitcher,
  type Tone,
  useMotionSetting,
  useReducedMotion,
  useToast,
  Waveform,
} from "@bee-san/tron-ui";
import { seeded } from "../../src/lib/arena";
import { useOnScreen, useTicker } from "../../src/lib/motion";
import { begin, blocksApart, type Mode, modeOf, MODES, RIDERS, type Sector, stamp, step, STREETS, toMap } from "./world";

const EIGHT_HOURS = 8 * 3600;
const START = EIGHT_HOURS - 1061;
const HEX = { columns: 13, rows: 5 };

const LINKS: Connector[] = [
  { id: "a", from: "CORE A", to: "ARENA", state: "live" },
  { id: "b", from: "CORE B", to: "BEAM", state: "live" },
  { id: "c", from: "CORE C", to: "CITY", state: "live" },
  { id: "d", from: "CORE D", to: "WALL", state: "live" },
  { id: "e", from: "CORE E", to: "LIFTS", state: "open" },
];

const CHECKS = [
  { id: "disc", label: "Disc on the user’s back", detail: "The portal reads it on the way out" },
  { id: "sailer", label: "Sailer on the beam", detail: "Within 1° for ten seconds" },
  { id: "bridge", label: "Bridge clear of guards" },
  { id: "word", label: "Word sent to the arcade", detail: "Someone has to be there" },
];

function sectorState(s: Sector, mode: Mode): { word: string; tone: Tone } {
  if (mode === "breach" && s.name === "Outlands") return { word: "Wall open", tone: "danger" };
  if (s.load > 85) return { word: "Overloaded", tone: "danger" };
  if (s.load > 68) return { word: "Busy", tone: "warn" };
  return { word: "Steady", tone: "ok" };
}

function Panel({ area, title, meta, children }: { area: string; title: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <section className="board__panel" style={{ gridArea: area }} aria-label={title}>
      <div className="board__title">
        <h3>{title}</h3>
        {meta && <span>{meta}</span>}
      </div>
      {children}
    </section>
  );
}

/** The dashboard on the front page: the library doing the job it's for. */
export function GridControl() {
  const [mode, setMode] = useState<Mode>("games");
  const [world, setWorld] = useState(begin);
  const [links, setLinks] = useState(LINKS);
  const [done, setDone] = useState(["disc", "bridge"]);
  const [portal, setPortal] = useState(START);
  const [shut, setShut] = useState(false);
  const [asking, setAsking] = useState(false);
  const [gone, setGone] = useState(false);
  const [sound, setSoundOn] = useState(false);
  const [motion, setMotion] = useMotionSetting();
  const calm = useReducedMotion();
  const toast = useToast();
  const board = useRef<HTMLDivElement>(null);
  const seen = useOnScreen(board);
  const [random] = useState(() => seeded(42));
  useTicker(() => setWorld((w) => step(w, mode, random)), 700, seen && !calm);

  const now = modeOf(mode);
  const hunters = world.walkers.slice(1);
  const prey = world.walkers[0] as (typeof world.walkers)[number];
  const closest = Math.min(...hunters.map((h) => blocksApart(h, prey)));
  const load = world.load.at(-1) ?? 0;
  const riders = gone ? RIDERS.filter((r) => r.id !== "rinzler") : RIDERS;
  const say = (text: string, tone?: Tone) => setWorld((w) => ({ ...w, log: [...w.log, { id: `${w.tick}-${text}`, time: stamp(w.tick), text, tone }] }));
  const down = mode === "breach" ? [18, 19, 31, 32, 45] : mode === "pursuit" ? [32, 45] : [];

  const change = (next: Mode) => {
    setMode(next);
    playCue(next === "breach" ? "alert" : "select");
    say(`Mode set to ${modeOf(next).label.toLowerCase()}`, "accent");
    // Held still, the board jumps to where the new mode leads instead of drifting there
    if (calm) setWorld((w) => Array.from({ length: 24 }).reduce<typeof w>((at) => step(at, next, random), w));
    setLinks((all) => all.map((l) => (l.id === "d" ? { ...l, state: next === "breach" ? "fault" : "live" } : l)));
  };
  const open = () => {
    setPortal((p) => (p === EIGHT_HOURS ? EIGHT_HOURS - 1 : EIGHT_HOURS));
    setShut(false);
    setDone([]);
    playCue("confirm");
    say("Portal opened from this side", "ok");
    toast({ message: "The portal is open. Eight hours, from now.", tone: "ok" });
  };
  const derez = () => {
    setAsking(false);
    setGone(true);
    playCue("derez");
    say("RINZLER derezzed", "danger");
    toast({
      message: "Rinzler is out of the match.",
      tone: "danger",
      action: {
        label: "Bring him back",
        onPress: () => {
          setGone(false);
          say("RINZLER restored from backup", "warn");
        },
      },
    });
  };

  return (
    <div className="board" ref={board} data-mode={mode}>
      <div className="board__bar">
        <div>
          <h2 className="board__name">Grid Control</h2>
          <p className="tr-muted">Tron City, night watch, cycle {stamp(world.tick)}</p>
        </div>
        <SegmentedControl label="Watch mode" options={MODES} value={mode} onChange={change} tone={now.tone} />
      </div>
      <AlertFlash active={mode === "breach"} message="OUTER WALL OPEN AT GATE 6">
        <div className="board__grid">
          <Panel area="portal" title="Portal" meta={shut ? "Shut" : "Open to the outside"}>
            <div className="portal">
              <Countdown
                size="7.5rem"
                label={shut ? "The way out has closed" : "Closes in"}
                seconds={portal}
                rate={now.rate}
                running={!shut}
                warnAt={2 * 3600}
                dangerAt={mode === "breach" ? Infinity : 1800}
                stages={["Open", "Holding", "Fading", "Closing"]}
                onEnd={() => {
                  setShut(true);
                  say("Portal closed. End of line.", "danger");
                }}
              />
              <span className="portal__beam" data-shut={shut} aria-hidden="true" />
            </div>
          </Panel>
          <Panel area="stats" title="Readings">
            <div className="board__stats">
              <StatTile label="Disc integrity" value={world.integrity.toFixed(1)} unit="%" tone={world.integrity < 75 ? "danger" : "ok"} />
              <StatTile label="Arena load" value={load} unit="%" tone={load > 90 ? "danger" : load > 75 ? "warn" : undefined} />
              <StatTile label="Nearest recognizer" value={closest} unit={closest === 1 ? "block" : "blocks"} tone={closest < 2 ? "danger" : undefined} />
              <StatTile label="Beam drift" value={world.drift.toFixed(1)} unit="°" tone={world.drift > 3 ? "danger" : world.drift > 1 ? "warn" : undefined} />
            </div>
          </Panel>
          <Panel area="arena" title="Light cycles" meta={`Round ${1 + Math.floor(world.tick / 60)}`}>
            <LightGrid label={`Light cycle match with ${riders.map((r) => r.name).join(", ")}`} riders={riders} speed={8 + now.speed / 26} ratio="2 / 1" />
          </Panel>
          <Panel
            area="riders"
            title="Riders"
            meta={
              <Button size="s" tone="danger" disabled={gone} onClick={() => setAsking(true)}>
                {gone ? "Rinzler is gone" : "Derez Rinzler"}
              </Button>
            }
          >
            <ul className="riders">
              {riders.map((r) => {
                const speeds = world.speeds[r.id] ?? [];
                return (
                  <li key={r.id}>
                    <StatusDot tone={r.tone}>{r.name}</StatusDot>
                    <Sparkline label={`${r.name}, speed`} values={speeds} height={26} tone={r.tone} />
                    <span className="tr-mono">{speeds.at(-1)} kph</span>
                  </li>
                );
              })}
            </ul>
            <div className="board__disc">
              <IdentityDisc
                label="Quorra’s identity disc"
                size={210}
                tone={world.integrity < 75 ? "danger" : undefined}
                rings={[
                  { label: "Integrity", value: world.integrity },
                  { label: "Sync", value: world.sync, tone: "ok" },
                  { label: "Memory", value: world.memory, tone: "neutral" },
                ]}
              >
                {Math.round(world.integrity)}%<small>Quorra</small>
              </IdentityDisc>
              <dl>
                <dt>Integrity</dt>
                <dd>{Math.round(world.integrity)}%</dd>
                <dt>Sync</dt>
                <dd>{Math.round(world.sync)}%</dd>
                <dt>Memory</dt>
                <dd>{Math.round(world.memory)}%</dd>
              </dl>
            </div>
          </Panel>
          <Panel area="map" title="Recognizers" meta={mode === "pursuit" || mode === "breach" ? <Badge tone="danger">Closing in</Badge> : "On patrol"}>
            <SectorMap label="Tron City, east side" units={toMap(world)} streets={STREETS} />
            <ul className="tracks">
              {hunters.map((h) => (
                <li key={h.id}>
                  <span className="tr-mono">{h.label}</span> {blocksApart(h, prey)} {blocksApart(h, prey) === 1 ? "block" : "blocks"}
                </li>
              ))}
            </ul>
          </Panel>
          <Panel area="wave" title="Sailer beam" meta={`${world.drift.toFixed(1)}° off`}>
            <Waveform
              label={`The beam, ${world.drift.toFixed(1)} degrees off its line`}
              height={150}
              channels={[
                { id: "carrier", amplitude: 0.85, frequency: 6 },
                { id: "drift", amplitude: Math.min(0.9, 0.18 + world.drift / 8), frequency: 2.5, speed: -0.15, noise: Math.min(0.9, world.drift / 7) },
              ]}
            />
            <AreaChart label="Arena load" height={150} min={0} max={100} format={(v) => `${v}%`} labels={world.load.map((_, i) => stamp(world.tick - world.load.length + 1 + i))} series={[{ id: "load", label: "Now", values: world.load }]} />
          </Panel>
          <Panel area="links" title="Couplings" meta={`${links.filter((l) => l.state === "live").length} of ${links.length} live`}>
            <Connectors label="Energy couplings" links={links} outputs={["CITY", "ARENA", "LIFTS", "BEAM", "WALL"]} onToggle={(id) => setLinks(links.map((l) => (l.id === id ? { ...l, state: l.state === "live" ? "open" : "live" } : l)))} />
            <div className="board__lattice">
              <span>Wall lattice, {down.length ? `${down.length} cells down` : "whole"}</span>
              <HexField label="The wall’s cells" {...HEX} ripple={[6, 2]} cells={Array.from({ length: HEX.columns * HEX.rows }, (_, i) => (down.includes(i) ? { level: 1, tone: "danger" as const } : { level: ((i * 5) % 9) / 14 }))} />
            </div>
          </Panel>
          <Panel area="sectors" title="Sectors">
            <Table
              caption="Sectors of the Grid"
              hideCaption
              rows={world.sectors}
              rowKey={(s) => s.name}
              rowTone={(s) => (sectorState(s, mode).tone === "danger" ? "danger" : undefined)}
              columns={[
                { id: "name", header: "Sector", cell: (s) => s.name, sortBy: (s) => s.name },
                {
                  id: "state",
                  header: "State",
                  cell: (s) => {
                    const { word, tone } = sectorState(s, mode);
                    return <StatusDot tone={tone}>{word}</StatusDot>;
                  },
                },
                { id: "programs", header: "Programs", cell: (s) => s.programs.toLocaleString("en"), sortBy: (s) => s.programs, align: "end" },
                { id: "load", header: "Load", cell: (s) => `${s.load}%`, sortBy: (s) => s.load, align: "end" },
              ]}
            />
          </Panel>
          <Panel area="checks" title="Way out">
            <Checklist
              label="Ready to open the portal"
              items={CHECKS}
              done={done}
              onChange={(next) => {
                setDone(next);
                playCue("select");
              }}
            />
            <Button variant="primary" disabled={done.length < CHECKS.length} onClick={open}>
              Open the portal
            </Button>
          </Panel>
          <Panel area="log" title="Watch log">
            <Terminal label="Watch log" lines={world.log} announce={false} height="100%" />
          </Panel>
        </div>
      </AlertFlash>
      <div className="board__bar board__bar--foot">
        <ThemeSwitcher />
        <Switch label="Motion" checked={motion !== "off"} onChange={(e) => setMotion(e.target.checked ? "auto" : "off")} />
        <Switch
          label="Sound"
          checked={sound}
          onChange={(e) => {
            setSound(e.target.checked);
            setSoundOn(e.target.checked);
            playCue("confirm");
          }}
        />
      </div>
      <AlertDialog open={asking} title="Derez Rinzler?" description="He was someone else once. His disc still has the backup, so this can be undone." confirmLabel="Derez" cancelLabel="Let him ride" onConfirm={derez} onCancel={() => setAsking(false)} />
    </div>
  );
}
