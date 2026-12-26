import React from "react";
import { AbsoluteFill } from "remotion";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import * as K from "../cold/icons3";
import * as V from "../valkyrie/icons4";
import * as Y from "./icons5";
import { WorldMap } from "../ww1/map";
import { Flash, Pin, Snow, ease, lin, useT, xy } from "../ww1/scenes";
import { Stamp } from "../ww2/scenes";
import { EndCard, makeBeat } from "../series/common";
import timings from "./timings.json";

const beat = makeBeat(timings);
type BeatName = keyof typeof timings.beats & string;

/** Opacity for something shown from `a` (fade in) until `b` (fade out). */
const win = (t: number, a: number, b = Infinity) =>
  Math.min(a <= 0 ? 1 : lin(t, a, a + 0.25), b === Infinity ? 1 : lin(t, b - 0.2, b, 1, 0));

/**
 * Transparent scene wrapper with hard cuts (no fade to black): the tinted
 * background and the camera moves come from ChildhoodVideo's shot layer.
 */
const SceneFrame: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill>{children}</AbsoluteFill>;

/** Shorthand: beat time of `name` inside scene `id`. */
const B = (id: number, name: BeatName) => beat(id, name);

const LL = {
  kassel: [9.48, 51.31],
  cologne: [6.96, 50.94],
  berlin: [13.4, 52.52],
  riga: [24.1, 56.95],
  moscow: [37.6, 55.75],
  stalingrad: [44.5, 48.7],
  breslau: [17.03, 51.11],
  konigsberg: [20.5, 54.7],
} as const;

/** Big label text in the house style (for SVG-free spots). */
const Label: React.FC<{ text: string; at: number; out?: number; left: number; top: number; size?: number; color?: string; width?: number; align?: "left" | "center" }> = ({
  text,
  at,
  out,
  left,
  top,
  size = 54,
  color = C.white,
  width,
  align = "left",
}) => (
  <Appear at={at} out={out} style={{ left, top, width, textAlign: align }}>
    <div style={{ fontFamily: FONT, fontWeight: 600, fontSize: size, color, lineHeight: 1.05, textTransform: "uppercase", whiteSpace: "pre-line" }}>{text}</div>
  </Appear>
);

/** A row of school desks seen from the front; `empty` desk index stays empty. */
const Classroom: React.FC<{ t: number; empty?: number; highlight?: number; broken?: boolean }> = ({ t, empty = -1, highlight = 0, broken }) => (
  <g>
    <rect x={560} y={150} width={800} height={200} strokeWidth={5} />
    {broken ? (
      <path d="M1420 170 L1600 170 L1600 330 L1420 330 Z M1420 250 L1600 250 M1510 170 L1510 330 M1440 190 L1480 230 L1460 260 M1560 200 L1530 240" />
    ) : null}
    {Array.from({ length: 8 }).map((_, i) => {
      const x = 470 + (i % 4) * 260;
      const y = 520 + Math.floor(i / 4) * 230;
      const isEmpty = i === empty;
      return (
        <g key={i}>
          <path d={`M${x} ${y + 90} L${x + 200} ${y + 90} M${x + 20} ${y + 90} L${x + 20} ${y + 170} M${x + 180} ${y + 90} L${x + 180} ${y + 170}`} />
          {isEmpty ? (
            <rect x={x + 60} y={y} width={80} height={80} stroke={C.red} strokeDasharray="10 10" opacity={highlight} style={{ filter: RED_GLOW }} />
          ) : (
            <g>
              <circle cx={x + 100} cy={y + 20} r={22} />
              <path d={`M${x + 64} ${y + 90} Q${x + 100} ${y + 40} ${x + 136} ${y + 90}`} />
            </g>
          )}
        </g>
      );
    })}
    <g opacity={0.0 * t} />
  </g>
);

/** A simple house; `dark` blacks out the windows. */
const House: React.FC<{ x: number; y: number; s?: number; dark?: number; sheet?: number }> = ({ x, y, s = 1, dark = 0, sheet = 0 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 120 L0 300 L240 300 L240 120 L120 20 Z" vectorEffect="non-scaling-stroke" />
    {[
      [40, 150],
      [150, 150],
      [40, 220],
      [150, 220],
    ].map(([wx, wy], i) => (
      <g key={i}>
        <rect x={wx} y={wy} width={50} height={50} fill={C.yellow} opacity={1 - dark} stroke="none" />
        <rect x={wx} y={wy} width={50} height={50} vectorEffect="non-scaling-stroke" />
        {sheet > 0 && i < 2 ? (
          <path d={`M${wx + 5} ${wy + 50} L${wx + 5} ${wy + 50 + 70 * sheet} L${wx + 45} ${wy + 56 + 70 * sheet} L${wx + 45} ${wy + 50}`} fill={C.white} opacity={0.9} vectorEffect="non-scaling-stroke" />
        ) : null}
      </g>
    ))}
  </g>
);

/** Film frame for newsreels. */
const FilmFrame: React.FC<{ x: number; y: number; w: number; h: number; children?: React.ReactNode }> = ({ x, y, w, h, children }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx={10} strokeWidth={5} />
    {Array.from({ length: Math.floor(w / 60) }).map((_, i) => (
      <g key={i}>
        <rect x={x + 20 + i * 60} y={y - 36} width={30} height={20} />
        <rect x={x + 20 + i * 60} y={y + h + 16} width={30} height={20} />
      </g>
    ))}
    {children}
  </g>
);

/** A red count-up number. */
const Count: React.FC<{ t: number; at: number; out?: number; to: number; left: number; top: number; size?: number; suffix?: string; prefix?: string; dur?: number }> = ({
  t,
  at,
  out,
  to,
  left,
  top,
  size = 150,
  suffix = "",
  prefix = "",
  dur = 1.6,
}) => {
  const v = Math.round(ease(t, at, at + dur, 0, to));
  return t < at ? null : (
    <div style={{ position: "absolute", left, top, fontFamily: FONT, fontWeight: 700, fontSize: size, color: C.red, filter: RED_GLOW, lineHeight: 1, opacity: out === undefined ? 1 : lin(t, out - 0.4, out, 1, 0) }}>
      {prefix}
      {v.toLocaleString("en-US")}
      {suffix}
    </div>
  );
};

/** Germany outline (modern), centred, with optional pins. */
const GermanyMap: React.FC<{ children?: (proj: Parameters<typeof xy>[0]) => React.ReactNode; view?: "central" | "europe" | "europeWide" }> = ({ children, view = "central" }) => (
  <WorldMap view={view} strokes={{ Germany: C.white }} fills={{ Germany: "rgba(242,242,242,0.08)" }} baseOpacity={0.6}>
    {children}
  </WorldMap>
);

// ───────────────────────────── 1 HOOK ─────────────────────────────

export const S01Hook: React.FC = () => {
  const t = useT();
  const g = B(1, "h_gun");
  const k = B(1, "h_tank");
  const e = B(1, "h_eleven");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, g - 0.2)}>
          <J.City x={560} y={380} s={8} opacity={0.6} />
          {[0, 1, 2, 3, 4].map((i) => (
            <Y.Flame key={i} x={600 + i * 150} y={560 - (i % 2) * 60} s={1.6 + 0.12 * Math.sin(t * 5 + i)} color={C.yellow} />
          ))}
        </g>
        <g opacity={win(t, g, k - 0.2)}>
          <Y.FlakGun x={700} y={300} s={5} />
          <Y.Boy x={540} y={560} s={3} color={C.red} />
        </g>
        <g opacity={win(t, k, e - 0.2)}>
          <Y.Tube x={420} y={380} s={4.2} />
          <I.Tank x={1180} y={420} s={3.4} />
        </g>
      </Stage>
      <Caption text="A *firestorm*" at={0} out={g - 0.3} size={110} top={80} />
      <Caption text="An *anti-aircraft gun*" at={g} out={k - 0.3} size={110} top={80} />
      <Caption text="A weapon against *tanks*" at={k} out={e - 0.3} size={110} top={80} />
      <Appear at={e} style={{ left: 0, right: 0, top: 200, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 520, color: C.red, filter: RED_GLOW, lineHeight: 1 }}>11</div>
      </Appear>
      <Caption text="Years old" at={e + 0.4} size={90} top={760} />
    </SceneFrame>
  );
};

// ───────────────────────────── 2 INTRO ─────────────────────────────

export const S02Intro: React.FC = () => {
  const t = useT();
  const ka = B(2, "kassel");
  const he = B(2, "henschel");
  const fa = B(2, "family");
  const ju = B(2, "jungvolk");
  const ad = B(2, "adventure");
  const yy = B(2, "year_by_year");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, he - 0.2)}>
          <GermanyMap>{(proj) => {
            const [x, y] = xy(proj, LL.kassel);
            return <g opacity={lin(t, ka, ka + 0.5)}><Pin x={x} y={y} t={t} r={16} /></g>;
          }}</GermanyMap>
        </g>
        <g opacity={win(t, he, fa - 0.2)}>
          <Y.Loco x={360} y={420} s={4} />
          <path d="M860 620 L1040 620 M1010 590 L1040 620 L1010 650" stroke={C.red} strokeWidth={8} />
          <I.Tank x={1120} y={430} s={3.6} opacity={lin(t, he + 2.5, he + 3.2)} />
        </g>
        <g opacity={win(t, fa, ju - 0.2)}>
          <I.Person x={420} y={380} s={3.2} />
          <Y.Woman x={700} y={380} s={3.2} />
          <Y.Boy x={1000} y={420} s={2.9} color={C.red} />
          <Y.Boy x={1240} y={520} s={1.9} opacity={lin(t, fa + 1, fa + 1.5)} />
          <I.Person x={1420} y={360} s={3.4} opacity={lin(t, fa + 2.5, fa + 3)} />
        </g>
        <g opacity={win(t, ju, yy - 0.2)}>
          <Y.Boy x={780} y={300} s={5} color={C.red} />
          <path d="M920 420 L980 470 L1040 420" stroke={C.white} strokeWidth={6} />
          <g opacity={lin(t, ad, ad + 0.5)}>
            <I.Tree x={300} y={460} s={3} />
            <path d="M1300 760 L1450 520 L1600 760 Z M1450 520 L1450 760" />
          </g>
        </g>
      </Stage>
      <Caption text="Kassel · *1928*" at={ka} out={he - 0.3} size={110} top={70} />
      <Caption text="Henschel: locomotives → *tanks*" at={he} out={fa - 0.3} size={90} top={70} />
      <Label text="Father" at={fa} out={ju - 0.3} left={410} top={760} size={44} />
      <Label text="Mother" at={fa} out={ju - 0.3} left={690} top={760} size={44} />
      <Label text="You" at={fa} out={ju - 0.3} left={1010} top={760} size={44} color={C.red} />
      <Label text="Sister" at={fa + 1} out={ju - 0.3} left={1210} top={760} size={44} />
      <Label text="Brother, 19" at={fa + 2.5} out={ju - 0.3} left={1390} top={760} size={44} />
      <Caption text="Jungvolk · age *10*" at={ju} out={yy - 0.3} size={100} top={70} />
      <Caption text="You're *11*" at={yy} size={150} top={250} />
      <Caption text="when WW2 begins" at={yy + 0.4} size={110} top={420} />
      <Caption text="*1939* → *1949*" at={yy + 1.2} size={70} top={590} weight={500} />
    </SceneFrame>
  );
};

// ───────────────────────────── 3 NOVEMBER 1938 ─────────────────────────────

export const S03Nov1938: React.FC = () => {
  const t = useT();
  const sy = B(3, "synagogue");
  const la = B(3, "law_schools");
  const st = B(3, "stopped");
  const wi = B(3, "wish");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0.3, la - 0.2)}>
          <path d="M760 820 L760 440 Q960 260 1160 440 L1160 820 Z M900 820 L900 680 Q960 620 1020 680 L1020 820 M960 300 L960 230" />
          <Y.Star6 x={910} y={460} s={1} />
          {[0, 1, 2].map((i) => (
            <Y.Flame key={i} x={780 + i * 120} y={600} s={1.4 * lin(t, sy + i * 0.2, sy + i * 0.2 + 0.7)} color={C.red} />
          ))}
        </g>
        <g opacity={win(t, la, Infinity)}>
          <Classroom t={t} empty={6} highlight={lin(t, st, st + 0.8)} />
        </g>
      </Stage>
      <Caption text="Kassel · *7 November 1938*" at={0.3} out={la - 0.3} size={96} top={70} />
      <Caption text="15 Nov: Jewish children *expelled* from schools" at={la} out={wi - 0.3} size={74} top={60} />
      <Caption text="Nobody *explained*" at={wi} size={96} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 4 RADIO ─────────────────────────────

export const S04Radio: React.FC = () => {
  const t = useT();
  const re = B(4, "receiver");
  const cr = B(4, "crime");
  const ex = B(4, "executed");
  const bl = B(4, "blanket");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0.3, bl - 0.2)}>
          <Y.Radio x={710} y={300} s={5} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${1240 + i * 50} ${480 - i * 30} Q${1290 + i * 50} ${560} ${1240 + i * 50} ${640 + i * 30}`} opacity={0.5 + 0.5 * Math.sin(t * 4 - i)} />
          ))}
        </g>
        <g opacity={win(t, bl)}>
          <Y.Radio x={980} y={520} s={2.4} />
          <I.Person x={700} y={420} s={3.8} />
          <path d="M560 470 Q900 200 1300 500 L1300 800 L560 800 Z" stroke={C.dim} strokeWidth={6} />
          <path d="M1260 560 Q1500 400 1700 300" stroke={C.red} strokeDasharray="14 14" strokeDashoffset={-t * 40} />
        </g>
      </Stage>
      <Caption text="*1 September 1939*" at={0.3} out={re - 0.3} size={110} top={70} />
      <Caption text="The *People's Receiver*" at={re} out={cr - 0.3} size={100} top={70} />
      <Stamp text="FOREIGN RADIO: A CRIME" at={cr} out={bl - 0.4} left={330} top={820} size={70} rot={-4} />
      <Caption text="Prison · worst cases: *death*" at={ex} out={bl - 0.3} size={90} top={70} />
      <Caption text="*London*, under a blanket" at={bl + 0.2} size={96} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 5 KITCHEN ─────────────────────────────

export const S05Kitchen: React.FC = () => {
  const t = useT();
  const ca = B(5, "cards");
  const bo = B(5, "blackout");
  const xt = B(5, "extra");
  const co = B(5, "coffee");
  const labels = ["Bread", "Meat", "Butter", "Sugar", "Milk", "Soap"];
  const cols = [C.white, C.red, C.yellow, C.white, C.white, C.dim];
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, ca, bo - 0.2)}>
          {labels.map((_, i) => (
            <Y.RationCard key={i} x={250 + i * 250} y={420} s={2.2 * lin(t, ca + i * 0.25, ca + i * 0.25 + 0.4)} color={cols[i]} rotate={(i - 2.5) * 4} />
          ))}
        </g>
        <g opacity={win(t, bo, xt - 0.2)}>
          {[0, 1, 2, 3].map((i) => (
            <House key={i} x={220 + i * 400} y={380} s={1.3} dark={lin(t, bo + 0.6 + i * 0.4, bo + 1 + i * 0.4)} />
          ))}
        </g>
        <g opacity={win(t, xt, co - 0.2)}>
          <I.Person x={640} y={360} s={4} />
          <Y.RationCard x={1000} y={420} s={2.2} />
          <path d="M1290 520 L1370 520 M1330 480 L1330 560" stroke={C.red} strokeWidth={12} />
        </g>
        <g opacity={win(t, co)}>
          <path d="M640 480 L640 680 Q640 740 700 740 L900 740 Q960 740 960 680 L960 480 Z M960 540 Q1040 540 1040 600 Q1040 660 960 660" />
          <path d="M600 420 L1000 800 M1000 420 L600 800" stroke={C.red} strokeWidth={10} opacity={lin(t, co + 0.6, co + 1)} />
          <g opacity={lin(t, co + 2.5, co + 3)}>
            <path d="M1250 760 L1250 480 M1250 480 Q1230 520 1210 540 M1250 520 Q1270 550 1290 570 M1250 580 Q1225 610 1205 630 M1250 640 Q1275 660 1295 680" />
            <path d="M1450 760 L1450 560 Q1450 500 1480 470 M1450 600 L1400 560 M1450 650 L1500 620" />
          </g>
        </g>
      </Stage>
      {labels.map((l, i) => (
        <Label key={l} text={l} at={ca + i * 0.25} out={bo - 0.3} left={240 + i * 250} top={680} size={40} width={220} align="center" />
      ))}
      <Caption text="*Ration cards* · August 1939" at={ca} out={bo - 0.3} size={90} top={70} />
      <Caption text="The *blackout*" at={bo} out={xt - 0.3} size={110} top={70} />
      <Caption text="Heavy workers: *extra* rations" at={xt} out={co - 0.3} size={90} top={70} />
      <Caption text="Coffee? *Barley + chicory*" at={co} size={96} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 6 FRANCE 1940 ─────────────────────────────

export const S06France: React.FC = () => {
  const t = useT();
  const sw = B(6, "six_weeks");
  const be = B(6, "bells");
  const ma = B(6, "map");
  const ch = B(6, "christmas");
  const nr = B(6, "newsreel");
  const de = B(6, "dead");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, be - 0.2)}>
          <WorldMap view="west" strokes={{ France: C.white, Germany: C.white }} fills={{ France: `rgba(229,50,45,${0.5 * lin(t, sw, sw + 1.5)})` }} baseOpacity={0.6} />
        </g>
        <g opacity={win(t, be, ma - 0.2)}>
          <Y.Bell x={810} y={330} s={3} rotate={Math.sin(t * 4) * 14} />
          {[0, 1, 2, 3].map((i) => (
            <I.Flag key={i} x={240 + i * 420 - (i > 1 ? -200 : 0)} y={560} s={1.4} color={C.red} opacity={i === 1 || i === 2 ? 0 : 1} />
          ))}
        </g>
        <g opacity={win(t, ma, nr - 0.2)}>
          <rect x={460} y={240} width={1000} height={600} />
          <path d="M520 640 Q700 520 900 600 T1400 520" stroke={C.dim} />
          {[0, 1, 2, 3, 4].map((i) => (
            <I.Flag key={i} x={560 + i * 170} y={420 + Math.sin(i) * 60} s={0.9} color={C.red} opacity={lin(t, ma + 0.5 + i * 0.3, ma + 0.8 + i * 0.3)} />
          ))}
        </g>
        <g opacity={win(t, nr)}>
          <FilmFrame x={460} y={260} w={1000} h={560}>
            <g opacity={1 - lin(t, de, de + 0.6)}>
              <I.Tank x={560} y={470} s={2.6} />
              <J.City x={1060} y={430} s={2.8} />
            </g>
          </FilmFrame>
        </g>
      </Stage>
      <Caption text="France falls in *6 weeks*" at={sw} out={be - 0.3} size={100} top={70} />
      <Caption text="Bells and *flags*" at={be} out={ma - 0.3} size={110} top={70} />
      <Caption text="Over by *Christmas*?" at={ch} out={nr - 0.3} size={100} top={70} />
      <Caption text="The *newsreels*" at={nr} out={de - 0.3} size={100} top={60} />
      <Caption text="Nobody shows you *the dead*" at={de} size={90} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 7 HITLER YOUTH DUTY ─────────────────────────────

export const S07Duty: React.FC = () => {
  const t = useT();
  const lw = B(7, "law_hj");
  const cl = B(7, "collect");
  const ro = B(7, "rosehips");
  const cm = B(7, "compete");
  const sacks = ["Metal", "Paper", "Rags", "Bones"];
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0.3, cl - 0.2)}>
          <I.Calendar x={760} y={300} s={4} />
        </g>
        <g opacity={win(t, cl, ro - 0.2)}>
          {sacks.map((_, i) => (
            <Y.Sack key={i} x={290 + i * 360} y={420} s={2.6 * lin(t, cl + i * 0.4, cl + i * 0.4 + 0.4)} />
          ))}
        </g>
        <g opacity={win(t, ro, cm - 0.2)}>
          <path d="M760 820 Q800 600 960 420 M960 420 Q1100 560 1160 820 M900 500 L820 440 M1020 520 L1100 460" />
          {[[830, 430], [1110, 450], [960, 400], [880, 600], [1060, 640]].map(([x, y], i) => (
            <ellipse key={i} cx={x} cy={y} rx={22} ry={30} fill={C.red} stroke={C.red} opacity={lin(t, ro + 0.5 + i * 0.2, ro + 0.8 + i * 0.2)} />
          ))}
        </g>
        <g opacity={win(t, cm)}>
          <rect x={860} y={500} width={200} height={320} />
          <rect x={620} y={620} width={240} height={200} />
          <rect x={1060} y={680} width={240} height={140} />
          <Y.Sack x={890} y={340} s={1.4} color={C.red} />
        </g>
      </Stage>
      <Caption text="Since March 1939: *compulsory*" at={lw} out={cl - 0.3} size={96} top={70} />
      {sacks.map((s, i) => (
        <Label key={s} text={s} at={cl + i * 0.4} out={ro - 0.3} left={290 + i * 360} top={720} size={46} width={260} align="center" />
      ))}
      <Caption text="Door to door" at={cl} out={ro - 0.3} size={100} top={70} />
      <Caption text="*Rose hips* and herbs" at={ro} out={cm - 0.3} size={100} top={70} />
      <Caption text="Most scrap *wins*" at={cm} size={100} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 8 EVACUATION ─────────────────────────────

export const S08Evacuation: React.FC = () => {
  const t = useT();
  const tm = B(8, "two_million");
  const lr = B(8, "letters_read");
  const cp = B(8, "camp");
  const tx = lin(t, 0.5, tm, 0, 1);
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, lr - 0.2)}>
          <J.City x={80} y={520} s={3.4} />
          <path d="M1500 860 L1680 600 L1860 860 M1380 860 L1520 700 L1660 860" />
          <path d="M0 860 L1920 860" />
          <g transform={`translate(${400 + tx * 700} 0)`}>
            <Y.Loco x={0} y={700} s={1.6} />
            <J.Wagon x={-170} y={724} s={1.6} />
            <J.Wagon x={-340} y={724} s={1.6} />
          </g>
        </g>
        <g opacity={win(t, lr, cp - 0.2)}>
          <Y.Envelope x={660} y={300} s={6} />
        </g>
        <g opacity={win(t, cp)}>
          <path d="M0 820 Q480 620 960 720 T1920 640" stroke={C.dim} />
          <V.Hut x={1300} y={480} s={3} />
          {Array.from({ length: 6 }).map((_, i) => (
            <Y.Boy key={i} x={300 + i * 130 + (t * 30) % 60} y={600 + Math.sin(t * 6 + i) * 4} s={1.6} color={i === 2 ? C.red : C.white} />
          ))}
        </g>
      </Stage>
      <Caption text="Sent to the *countryside*" at={0.3} out={tm - 0.3} size={100} top={70} />
      <Count t={t} at={tm} out={lr - 0.2} to={2000000} left={560} top={180} size={130} suffix="+" />
      <Label text="children evacuated (est.)" at={tm + 0.3} out={lr - 0.3} left={560} top={330} size={46} />
      <Caption text="“*Everything is fine*”" at={lr} out={cp - 0.3} size={110} top={70} />
      <Label text="Letters read before posting" at={lr + 1} out={cp - 0.3} left={0} top={880} size={50} width={1920} align="center" />
      <Caption text="March in step *before breakfast*" at={cp} size={90} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 9 BROTHER EAST ─────────────────────────────

export const S09FieldPost: React.FC = () => {
  const t = useT();
  const po = B(9, "post");
  const bi = B(9, "billions");
  const so = B(9, "socks");
  const db = B(9, "doorbell");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, so - 0.2)}>
          <WorldMap view="europe" strokes={{ Germany: C.white }} baseOpacity={0.5}>
            {(proj) => {
              const [kx, ky] = xy(proj, LL.kassel);
              const [mx, my] = xy(proj, LL.moscow);
              const p = lin(t, 0.5, 3);
              return (
                <g>
                  <DrawPath p={p} d={`M${kx} ${ky} Q${(kx + mx) / 2} ${ky - 160} ${mx} ${my}`} stroke={C.red} strokeWidth={8} />
                  <Pin x={kx} y={ky} t={t} />
                  <g opacity={lin(t, po, po + 0.5)}>
                    {[0, 1, 2].map((i) => {
                      const q = ((t - po) * 0.35 + i / 3) % 1;
                      const x = mx + (kx - mx) * q;
                      const y = my + (ky - my) * q - Math.sin(q * Math.PI) * 160;
                      return <Y.Envelope key={i} x={x - 30} y={y - 30} s={0.6} />;
                    })}
                  </g>
                </g>
              );
            }}
          </WorldMap>
        </g>
        <g opacity={win(t, so, db - 0.2)}>
          <path d="M700 300 L800 300 L800 620 Q800 700 880 700 L1000 700 Q1040 760 980 780 L780 780 Q700 780 700 700 Z" />
          <path d="M1100 300 L1200 300 L1200 620 Q1200 700 1280 700 L1400 700 Q1440 760 1380 780 L1180 780 Q1100 780 1100 700 Z" />
          <path d="M700 360 L800 360 M1100 360 L1200 360" />
        </g>
        <g opacity={win(t, db)}>
          <path d="M760 860 L760 300 L1160 300 L1160 860" strokeWidth={6} />
          <circle cx={1100} cy={600} r={12} />
          <circle cx={1220} cy={540} r={26} stroke={C.red} />
          <circle cx={1220} cy={540} r={26 + ((t * 30) % 30)} stroke={C.red} opacity={1 - ((t * 30) % 30) / 30} />
        </g>
      </Stage>
      <Caption text="June 1941 · *the East*" at={0.3} out={bi - 0.3} size={100} top={70} />
      <Caption text="*Tens of billions* of letters" at={bi} out={so - 0.3} size={100} top={70} />
      <Label text="Field post was free for soldiers" at={bi + 0.6} out={so - 0.3} left={0} top={880} size={50} width={1920} align="center" />
      <Caption text="Mud · cold · *socks*" at={so} out={db - 0.3} size={110} top={70} />
      <Caption text="The *doorbell*" at={db} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 10 DECEMBER 1941 ─────────────────────────────

export const S10December: React.FC = () => {
  const t = useT();
  const co = B(10, "collection");
  const sk = B(10, "skis");
  const st = B(10, "star");
  const tr = B(10, "train");
  const la = B(10, "look_away");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, st - 0.2)}>
          <Snow t={t} />
          <Y.Sack x={760} y={380} s={4} />
          <g opacity={lin(t, sk, sk + 0.5)}>
            <Y.Skis x={1180} y={330} s={3.4} rotate={-12} />
          </g>
          <g opacity={lin(t, co + 1, co + 1.5)}>
            <path d="M380 560 Q460 500 540 560 Q620 620 540 680 Q460 620 380 680 Q300 620 380 560 Z" />
          </g>
        </g>
        <g opacity={win(t, st, tr - 0.2)}>
          <Y.Star6 x={760} y={300} s={4} color={C.yellow} />
        </g>
        <g opacity={win(t, tr)}>
          <WorldMap view="europe" strokes={{ Germany: C.white }} baseOpacity={0.45}>
            {(proj) => {
              const [kx, ky] = xy(proj, LL.kassel);
              const [rx, ry] = xy(proj, LL.riga);
              return (
                <g>
                  <DrawPath p={lin(t, tr + 0.5, tr + 4)} d={`M${kx} ${ky} L${rx} ${ry}`} stroke={C.red} strokeWidth={8} strokeDasharray="1" />
                  <Pin x={kx} y={ky} t={t} />
                  <g opacity={lin(t, tr + 3.5, tr + 4)}>
                    <Pin x={rx} y={ry} t={t} />
                  </g>
                </g>
              );
            }}
          </WorldMap>
        </g>
      </Stage>
      <Caption text="Winter *collection*" at={co} out={st - 0.3} size={110} top={70} />
      <Caption text="Since 19 Sept 1941: the *yellow star*" at={st} out={tr - 0.3} size={86} top={70} />
      <Caption text="9 Dec 1941 · Kassel → *Riga*" at={tr} out={la - 0.3} size={96} top={60} />
      <Label text="~1,000 Jewish men, women and children" at={tr + 1} left={0} top={880} size={52} width={1920} align="center" />
      <Caption text="Most *look away*" at={la} size={110} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 11 AIR RAIDS 1942 ─────────────────────────────

export const S11Sky: React.FC = () => {
  const t = useT();
  const cg = B(11, "cologne");
  const si = B(11, "sirens");
  const ce = B(11, "cellar");
  const fo = B(11, "forced");
  const ns = B(11, "not_speak");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, si - 0.2)}>
          {Array.from({ length: 30 }).map((_, i) => (
            <J.Plane key={i} x={-200 + ((t * 120 + (i % 6) * 330) % 2300)} y={270 + Math.floor(i / 6) * 90 + (i % 2) * 30} s={0.8} opacity={lin(t, cg + i * 0.03, cg + 0.4 + i * 0.03)} />
          ))}
          <J.City x={660} y={720} s={6} opacity={0.5} />
        </g>
        <g opacity={win(t, si, ce - 0.2)}>
          <Y.Siren x={260} y={360} s={3.6} />
          <path d={Array.from({ length: 60 }).map((_, i) => `${i === 0 ? "M" : "L"}${700 + i * 18} ${480 + Math.sin(i / 4) * 90}`).join(" ")} stroke={C.red} strokeWidth={6} />
          <path d="M700 760 L1780 760" strokeWidth={6} opacity={lin(t, si + 3, si + 3.5)} />
        </g>
        <g opacity={win(t, ce, fo - 0.2)}>
          <path d="M560 500 L560 300 L960 160 L1360 300 L1360 500" />
          <path d="M440 500 L1480 500" strokeWidth={6} />
          <rect x={560} y={580} width={800} height={280} />
          <path d="M600 580 L600 860 M1320 580 L1320 860 M560 620 L1360 620" stroke={C.dim} />
          <I.Person x={640} y={680} s={1.6} />
          <Y.Woman x={790} y={680} s={1.6} />
          <Y.Boy x={940} y={700} s={1.4} color={C.red} />
          <Y.Boy x={1060} y={740} s={1.1} />
          <V.Briefcase x={1180} y={760} s={1} />
        </g>
        <g opacity={win(t, fo)}>
          {Array.from({ length: 12 }).map((_, i) => (
            <I.Person key={i} x={360 + (i % 6) * 210} y={420 + Math.floor(i / 6) * 220} s={1.6} opacity={0.75} />
          ))}
          <path d="M240 380 L1680 380 M240 860 L1680 860" stroke={C.dim} />
          {Array.from({ length: 30 }).map((_, i) => (
            <path key={i} d={`M${260 + i * 48} 372 l10 16 m-10 0 l10 -16 M${260 + i * 48} 852 l10 16 m-10 0 l10 -16`} stroke={C.dim} />
          ))}
        </g>
      </Stage>
      <Caption text="*1,000 bombers* · Cologne · May 1942" at={cg} out={si - 0.3} size={86} top={60} />
      <Label text="Warning" at={si + 0.3} out={ce - 0.3} left={1500} top={320} size={44} color={C.red} />
      <Label text="All clear" at={si + 3} out={ce - 0.3} left={1500} top={790} size={44} />
      <Caption text="Learn the *sirens*" at={si} out={ce - 0.3} size={100} top={70} />
      <Caption text="The *cellar*" at={ce} out={fo - 0.3} size={110} top={70} />
      <Caption text="*Forced labourers*" at={fo} out={ns - 0.3} size={110} top={70} />
      <Label text="Poland · Soviet Union · France and more" at={fo + 0.6} out={ns - 0.3} left={0} top={900} size={48} width={1920} align="center" />
      <Caption text="“Don't *speak* to them”" at={ns} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 12 STALINGRAD ─────────────────────────────

export const S12Stalingrad: React.FC = () => {
  const t = useT();
  const de = B(12, "destroyed");
  const pr = B(12, "prisoners");
  const mo = B(12, "mourning");
  const tw = B(12, "total_war");
  const qu = B(12, "quiet");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, pr - 0.2)}>
          <Y.Radio x={760} y={320} s={4} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${1220 + i * 60} ${380 + Math.sin(t * 2 + i) * 20} q20 -40 40 0 l0 -60`} strokeWidth={5} opacity={0.6} />
          ))}
        </g>
        <g opacity={win(t, mo, tw - 0.2)}>
          {[0, 1, 2].map((i) => (
            <J.Candle key={i} x={640 + i * 240} y={400} s={2.4} color={C.yellow} />
          ))}
        </g>
        <g opacity={win(t, tw)}>
          <K.Microphone x={860} y={300} s={2.4} />
          {Array.from({ length: 14 }).map((_, i) => (
            <circle key={i} cx={200 + i * 115} cy={840 - Math.abs(Math.sin(t * 6 + i)) * 20 * (1 - lin(t, qu, qu + 1))} r={30} />
          ))}
        </g>
      </Stage>
      <Caption text="Solemn music" at={0.3} out={de - 0.3} size={100} top={70} />
      <Stamp text="STALINGRAD: ARMY DESTROYED" at={de} out={pr - 0.4} left={330} top={800} size={70} rot={-4} />
      <Caption text="*91,000* taken prisoner" at={pr} out={mo - 0.3} size={110} top={300} />
      <Label text="(a Soviet figure - not on German radio)" at={pr + 0.8} out={mo - 0.3} left={0} top={460} size={48} width={1920} align="center" />
      <Caption text="*3 days* of mourning" at={mo} out={tw - 0.3} size={110} top={70} />
      <Caption text="“Do you want *total war*?”" at={tw} out={qu - 0.3} size={100} top={70} />
      <Caption text="The adults go *quiet*" at={qu} size={100} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 13 FLAK HELPERS ─────────────────────────────

export const S13Helpers: React.FC = () => {
  const t = useT();
  const bn = B(13, "born_26");
  const sh = B(13, "shells");
  const kg = B(13, "killed_guns");
  const tu = B(13, "turn");
  return (
    <SceneFrame>
      <Stage>
        {[0, 1].map((i) => (
          <path key={i} d={`M${560 + i * 800} 860 L${300 + i * 900 + Math.sin(t * 0.6 + i) * 200} 0`} stroke={C.dim} strokeWidth={26} opacity={0.35} />
        ))}
        <Y.FlakGun x={760} y={380} s={4.6} />
        <g opacity={win(t, sh)}>
          <Y.Boy x={500} y={600} s={2.4} />
          <Y.Boy x={1280} y={600} s={2.4} />
          <Y.Searchlight x={1480} y={620} s={2.4} />
        </g>
        <g opacity={win(t, tu)}>
          <Y.Boy x={180} y={620} s={2.4} color={C.red} />
        </g>
      </Stage>
      <Caption text="Schoolboys at the *guns*" at={0.3} out={bn - 0.3} size={100} top={70} />
      <Caption text="Born *1926 / 1927* · aged 15-16" at={bn} out={sh - 0.3} size={90} top={70} />
      <Caption text="Shells · searchlights · *lessons*" at={sh} out={kg - 0.3} size={90} top={70} />
      <Caption text="Some *never finish school*" at={kg} out={tu - 0.3} size={96} top={70} />
      <Caption text="Your turn is *coming*" at={tu} size={100} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 14 FIRESTORM ─────────────────────────────

export const S14Firestorm: React.FC = () => {
  const t = useT();
  const bo = B(14, "bombers");
  const st = B(14, "storm");
  const wi = B(14, "wind");
  const ce = B(14, "cellars");
  const rs = B(14, "red_sky");
  const glow = lin(t, st, st + 4) * (1 - 0.0);
  return (
    <SceneFrame>
      <div style={{ position: "absolute", inset: 0, background: `linear-gradient(to top, rgba(229,50,45,${0.55 * glow}) 0%, rgba(229,50,45,${0.1 * glow}) 60%, transparent 100%)` }} />
      <Stage>
        {Array.from({ length: 18 }).map((_, i) => (
          <J.Plane key={i} x={-200 + ((t * 140 + (i % 6) * 360) % 2300)} y={260 + Math.floor(i / 6) * 100} s={0.8} opacity={win(t, bo, st + 3)} />
        ))}
        <g opacity={1 - lin(t, ce, ce + 1) * 0.6}>
          <J.City x={160} y={560} s={5.4} />
          <J.City x={700} y={600} s={5} />
          <J.City x={1220} y={560} s={5.4} />
        </g>
        {Array.from({ length: 14 }).map((_, i) => {
          const at = bo + 1 + i * 0.35;
          return <Y.Flame key={i} x={140 + i * 120} y={820 - (i % 3) * 50 - lin(t, st, st + 3) * 120} s={(1 + lin(t, st, st + 3) * 1.2) * lin(t, at, at + 0.6)} color={C.red} />;
        })}
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          const r = 700 - ((t - wi) * 160) % 400;
          return (
            <g key={i} opacity={win(t, wi, ce)}>
              <path d={`M${960 + Math.cos(a) * r} ${600 + Math.sin(a) * r * 0.55} L${960 + Math.cos(a) * (r - 120)} ${600 + Math.sin(a) * (r - 120) * 0.55}`} stroke={C.white} strokeWidth={6} />
            </g>
          );
        })}
      </Stage>
      <Caption text="*22 October 1943*" at={0.3} out={bo - 0.3} size={110} top={70} />
      <Caption text="Hundreds of bombers · *Kassel*" at={bo} out={st - 0.3} size={96} top={70} />
      <Caption text="*Firestorm*" at={st} out={ce - 0.3} size={130} top={60} />
      <Caption text="No air in the *cellars*" at={ce} out={rs - 0.3} size={100} top={60} />
      <Caption text="Your city is *gone*" at={rs} size={110} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 15 AFTERMATH ─────────────────────────────

export const S15Aftermath: React.FC = () => {
  const t = useT();
  const nu = B(15, "numbers");
  const ho = B(15, "homeless");
  const sg = B(15, "school_gone");
  const ch = B(15, "chalk");
  const fi = B(15, "fifteen");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, ch - 0.2)}>
          <path d="M100 860 L240 860 L240 620 L300 680 L320 560 L380 640 L380 860 L620 860 L620 700 L680 760 L720 640 L760 720 L760 860 L1100 860 L1100 600 L1160 660 L1200 540 L1260 700 L1260 860 L1500 860 L1500 720 L1560 780 L1600 680 L1640 860 L1820 860" opacity={0.6} />
        </g>
        <g opacity={win(t, sg, ch - 0.2)}>
          <path d="M720 860 L720 420 L960 300 L1200 420 L1200 860 M720 420 L800 480 L860 440 M1200 420 L1120 500 L1060 460" stroke={C.red} strokeDasharray="20 14" />
        </g>
        <g opacity={win(t, ch)}>
          <path d="M260 240 L1660 240 L1660 860 L260 860 Z" stroke={C.dim} />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M260 ${340 + i * 90} L1660 ${340 + i * 90}`} stroke={C.faint} />
          ))}
        </g>
      </Stage>
      <Caption text="*6,000-10,000* dead" at={nu} out={ho - 0.3} size={120} top={200} />
      <Label text="Nobody knows exactly" at={nu + 0.8} out={ho - 0.3} left={0} top={370} size={54} width={1920} align="center" />
      <Caption text="*~150,000* homeless" at={ho} out={sg - 0.3} size={120} top={200} />
      <Caption text="Your school: *gone*" at={sg} out={ch - 0.3} size={100} top={70} />
      <Appear at={ch + 0.4} style={{ left: 0, right: 0, top: 380, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 300, fontSize: 140, letterSpacing: "0.04em", color: C.white, opacity: 0.9, rotate: "-3deg" }}>We are alive</div>
        <div style={{ fontFamily: FONT, fontWeight: 300, fontSize: 60, color: C.white, opacity: 0.7, marginTop: 30, rotate: "-2deg" }}>Family M. - now with relatives</div>
      </Appear>
      <Caption text="Messages in *chalk*" at={ch} out={fi - 0.3} size={96} top={70} />
      <Caption text="You are *15*" at={fi} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 16 YOUR BATTERY, 20 JULY ─────────────────────────────

export const S16Battery: React.FC = () => {
  const t = useT();
  const ba = B(16, "battery");
  const si = B(16, "silver");
  const jl = B(16, "july20");
  const sv = B(16, "survived");
  const sn = B(16, "say_nothing");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, jl - 0.2)}>
          <Y.FlakGun x={700} y={420} s={4.4} />
          <Y.Boy x={520} y={640} s={2.4} color={C.red} />
          <g opacity={lin(t, si, si + 0.5)}>
            {Array.from({ length: 16 }).map((_, i) => (
              <circle key={i} cx={(200 + i * 110 + t * 40) % 1920} cy={270 + (i % 4) * 40} r={6} fill={C.white} />
            ))}
            {[0, 1, 2, 3].map((i) => (
              <Flash key={i} x={400 + i * 360} y={320 + (i % 2) * 60} at={si + 0.8 + i * 0.7} t={t} s={0.6} />
            ))}
          </g>
        </g>
        <g opacity={win(t, jl, sn - 0.2)}>
          <Y.Radio x={560} y={360} s={3.6} />
          <V.Briefcase x={1080} y={420} s={2.6} />
          <Flash x={1210} y={520} at={jl + 1.5} t={t} s={2.4} />
        </g>
        <g opacity={win(t, sn)}>
          {Array.from({ length: 7 }).map((_, i) => (
            <Y.Boy key={i} x={340 + i * 180} y={500} s={2.4} color={i === 3 ? C.red : C.white} />
          ))}
        </g>
      </Stage>
      <Caption text="1944 · *your* turn" at={0.3} out={ba - 0.3} size={110} top={70} />
      <Caption text="A *flak battery*" at={ba} out={si - 0.3} size={110} top={70} />
      <Caption text="*Silver dots*" at={si} out={jl - 0.3} size={110} top={70} />
      <Caption text="*20 July 1944*" at={jl} out={sv - 0.3} size={110} top={70} />
      <Caption text="He has *survived*" at={sv} out={sn - 0.3} size={110} top={70} />
      <Label text="→ Full story: The Plot to Kill Hitler" at={sv + 1} out={sn - 0.3} left={0} top={880} size={46} width={1920} align="center" color={C.dim} />
      <Caption text="You say *nothing*" at={sn} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 17 VOLKSSTURM ─────────────────────────────

export const S17Volkssturm: React.FC = () => {
  const t = useT();
  const vo = B(17, "volkssturm");
  const pf = B(17, "panzerfaust");
  const nr = B(17, "newsreel45");
  const tw = B(17, "twelve");
  const wo = B(17, "wonder");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, vo, nr - 0.2)}>
          <Y.Armband x={300} y={340} s={3.6} />
          <Y.Tube x={1000} y={360} s={4.4} opacity={lin(t, pf, pf + 0.5)} />
        </g>
        <g opacity={win(t, nr, wo - 0.2)}>
          <FilmFrame x={460} y={260} w={1000} h={560}>
            <I.Person x={700} y={420} s={3.2} />
            <Y.Boy x={1000} y={500} s={2.6} color={lin(t, tw, tw + 0.3) > 0.5 ? C.red : C.white} />
            <V.IronCross x={1050} y={600} s={0.7} opacity={lin(t, nr + 1, nr + 1.5)} />
          </FilmFrame>
        </g>
        <g opacity={win(t, wo)}>
          <J.Missile x={810} y={260} s={3.4} />
        </g>
      </Stage>
      <Caption text="Everyone *left*" at={0.3} out={vo - 0.3} size={110} top={70} />
      <Caption text="Volkssturm · ages *16-60*" at={vo} out={pf - 0.3} size={100} top={70} />
      <Caption text="A few hours of *training*" at={pf} out={nr - 0.3} size={100} top={70} />
      <Caption text="March 1945 · Hitler's *last* newsreel" at={nr} out={tw - 0.3} size={86} top={60} />
      <Caption text="One boy is *12*" at={tw} out={wo - 0.3} size={110} top={60} />
      <Caption text="“*Wonder weapons*”" at={wo} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 18 REFUGEES ─────────────────────────────

export const S18Refugees: React.FC = () => {
  const t = useT();
  const fl = B(18, "flee");
  const mi = B(18, "millions_14");
  const si = B(18, "silesia");
  const cr = B(18, "crying");
  const rs = B(18, "resent");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, si - 0.2)}>
          <WorldMap view="central" strokes={{ Germany: C.white }} baseOpacity={0.5}>
            {(proj) => {
              const [kx, ky] = xy(proj, LL.kassel);
              const from = [LL.konigsberg, LL.breslau, [15.5, 53.5], [18.6, 54.35]];
              return (
                <g>
                  {from.map((f, i) => {
                    const [fx, fy] = xy(proj, f);
                    return <DrawPath key={i} p={lin(t, fl + i * 0.3, fl + 2 + i * 0.3)} d={`M${fx} ${fy} Q${(fx + kx) / 2} ${(fy + ky) / 2 - 80} ${kx + 20} ${ky}`} stroke={C.red} strokeWidth={8} />;
                  })}
                  <Pin x={kx} y={ky} t={t} />
                </g>
              );
            }}
          </WorldMap>
        </g>
        <g opacity={win(t, si, cr - 0.2)}>
          <Snow t={t} />
          <path d="M0 800 L1920 800" />
          <g transform={`translate(${(t - si) * 30} 0)`}>
            <Y.Woman x={700} y={520} s={2.8} />
            <Y.Boy x={960} y={600} s={2} />
            <Y.Boy x={1100} y={640} s={1.6} />
          </g>
        </g>
        <g opacity={win(t, cr, rs - 0.2)}>
          <Y.Window x={760} y={300} s={4} />
          <path d="M960 300 L960 700" stroke={C.dim} />
        </g>
        <g opacity={win(t, rs)}>
          <House x={760} y={420} s={1.4} />
          <Y.Woman x={400} y={560} s={2.4} />
          <I.Person x={1300} y={540} s={2.6} />
        </g>
      </Stage>
      <Caption text="Fleeing from the *east*" at={fl} out={mi - 0.3} size={100} top={60} />
      <Caption text="*12-14 million*" at={mi} out={si - 0.3} size={120} top={60} />
      <Label text="lost their homes in the east, 1944-1950" at={mi + 0.5} out={si - 0.3} left={0} top={900} size={50} width={1920} align="center" />
      <Caption text="Weeks in the *snow*" at={si} out={cr - 0.3} size={110} top={70} />
      <Caption text="Through the *wall*" at={cr} out={rs - 0.3} size={110} top={70} />
      <Caption text="*Strangers* in your house" at={rs} size={100} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 19 APRIL / MAY 1945 ─────────────────────────────

export const S19Peace: React.FC = () => {
  const t = useT();
  const sh = B(19, "sheets");
  const di = B(19, "ditch");
  const ch = B(19, "chocolate");
  const m8 = B(19, "may8");
  const mi = B(19, "missing");
  const rc = B(19, "red_cross");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, 0, di - 0.2)}>
          <I.Tank x={-300 + lin(t, 0, sh, 0, 1) * 700} y={600} s={2.6} />
          <House x={1100} y={420} s={1.4} dark={0.8} sheet={lin(t, sh, sh + 1.2)} />
        </g>
        <g opacity={win(t, di, ch - 0.2)}>
          <path d="M300 760 Q960 900 1620 760" />
          <path d={`M${900} ${520 + lin(t, di, di + 1.2) * 220} l60 -40 l60 40 l-20 90 l-80 0 Z`} />
          <Y.Boy x={500} y={440} s={3} color={C.red} />
        </g>
        <g opacity={win(t, ch, m8 - 0.2)}>
          <I.Person x={700} y={360} s={3.6} />
          <Y.Boy x={1080} y={460} s={2.6} />
          <rect x={950} y={520} width={80} height={44} stroke={C.yellow} />
        </g>
        <g opacity={win(t, m8, mi - 0.2)}>
          <I.Calendar x={760} y={300} s={4} />
        </g>
        <g opacity={win(t, mi, rc - 0.2)}>
          <path d="M560 700 L1360 700 L1360 560 M560 700 L560 500 M560 620 L1360 620 M600 620 Q640 560 720 580" strokeWidth={6} />
        </g>
        <g opacity={win(t, rc)}>
          {Array.from({ length: 18 }).map((_, i) => (
            <g key={i} transform={`translate(${380 + (i % 6) * 200} ${250 + Math.floor(i / 6) * 220})`}>
              <rect width={150} height={180} />
              <circle cx={75} cy={70} r={34} />
              <path d="M30 170 Q75 100 120 170" />
            </g>
          ))}
        </g>
      </Stage>
      <Caption text="April 1945 · *Americans*" at={0.3} out={sh - 0.3} size={100} top={70} />
      <Caption text="*White sheets*" at={sh} out={di - 0.3} size={110} top={70} />
      <Caption text="The uniform goes in a *ditch*" at={di} out={ch - 0.3} size={96} top={70} />
      <Caption text="Gum and *chocolate*" at={ch} out={m8 - 0.3} size={110} top={70} />
      <Caption text="*8 May 1945*" at={m8} out={mi - 0.3} size={120} top={70} />
      <Stamp text="MISSING" at={mi + 0.2} out={rc - 0.4} left={760} top={780} size={90} rot={-6} />
      <Caption text="Your brother's *bed*" at={mi} out={rc - 0.3} size={100} top={70} />
      <Caption text="Red Cross *search lists*" at={rc} size={100} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 20 THE CAMPS, NUREMBERG ─────────────────────────────

export const S20Camps: React.FC = () => {
  const t = useT();
  const po = B(20, "posters");
  const bu = B(20, "buchenwald");
  const dm = B(20, "death_mills");
  const nu = B(20, "nuremberg");
  const kn = B(20, "knew_nothing");
  const la = B(20, "looked_away");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, po, bu - 0.2)}>
          <rect x={620} y={200} width={680} height={760} />
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={660 + (i % 3) * 205} y={250 + Math.floor(i / 3) * 230} width={190} height={200} stroke={C.dim} opacity={lin(t, po + 0.3 + i * 0.2, po + 0.6 + i * 0.2)} />
          ))}
        </g>
        <g opacity={win(t, bu, dm - 0.2)}>
          <GermanyMap>
            {(proj) => {
              const [kx, ky] = xy(proj, LL.kassel);
              const [bx, by] = xy(proj, [11.25, 51.02]);
              return (
                <g>
                  <path d={`M${kx} ${ky} L${bx} ${by}`} stroke={C.white} strokeDasharray="12 12" />
                  <Pin x={kx} y={ky} t={t} />
                  <circle cx={bx} cy={by} r={16} fill={C.red} stroke="none" style={{ filter: RED_GLOW }} />
                </g>
              );
            }}
          </GermanyMap>
        </g>
        <g opacity={win(t, dm, nu - 0.2)}>
          <FilmFrame x={460} y={260} w={1000} h={560}>
            <K.Gate x={810} y={380} s={3} opacity={0.7} />
          </FilmFrame>
        </g>
        <g opacity={win(t, nu, la - 0.2)}>
          <path d="M460 820 L1460 820 M520 820 L520 520 L1400 520 L1400 820 M460 520 L1460 520 L960 360 Z" />
          {Array.from({ length: 6 }).map((_, i) => (
            <path key={i} d={`M${600 + i * 150} 560 L${600 + i * 150} 800`} />
          ))}
          <g opacity={lin(t, kn, kn + 0.5)}>
            <I.Person x={160} y={560} s={2.2} opacity={0.6} />
            <I.Person x={1620} y={560} s={2.2} opacity={0.6} />
          </g>
        </g>
        <g opacity={win(t, la)}>
          <rect x={560} y={400} width={160} height={160} stroke={C.red} strokeDasharray="10 10" />
          <Y.Loco x={1000} y={400} s={2.4} opacity={0.6} />
        </g>
      </Stage>
      <Caption text="Summer *1945*" at={0.3} out={po - 0.3} size={110} top={70} />
      <Caption text="“These atrocities: *your fault*”" at={po} out={bu - 0.3} size={90} top={60} />
      <Caption text="*Buchenwald*" at={bu} out={dm - 0.3} size={110} top={60} />
      <Label text="< 150 km from Kassel" at={bu + 0.6} out={dm - 0.3} left={0} top={900} size={50} width={1920} align="center" />
      <Caption text="*Death Mills* · 1946" at={dm} out={nu - 0.3} size={110} top={60} />
      <Caption text="*Nuremberg*" at={nu} out={kn - 0.3} size={120} top={60} />
      <Caption text="“We knew *nothing*”" at={kn} out={la - 0.3} size={110} top={60} />
      <Caption text="You looked away *too*" at={la} size={110} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── 21 HUNGER ─────────────────────────────

export const S21Hunger: React.FC = () => {
  const t = useT();
  const wi = B(21, "winter");
  const ca = B(21, "calories");
  const fr = B(21, "frings");
  const fs = B(21, "fringsen");
  const ci = B(21, "cigarettes");
  const cr = B(21, "care");
  const so = B(21, "soup");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, wi, fr - 0.2)}>
          <Snow t={t} count={60} />
          <path d="M1500 300 L1500 760 M1470 300 Q1500 260 1530 300 L1530 760" />
          <circle cx={1500} cy={800} r={40} fill={C.red} stroke={C.red} />
          <path d={`M1500 790 L1500 ${720 - 0}`} stroke={C.red} strokeWidth={14} />
        </g>
        <g opacity={win(t, fr, fs - 0.2)}>
          <K.Spire x={760} y={260} s={4} />
        </g>
        <g opacity={win(t, fs, ci - 0.2)}>
          <Y.CoalWagon x={300 + lin(t, fs, ci, 0, 300)} y={420} s={3.6} />
          <Y.Boy x={1300} y={500} s={2.6} color={C.red} />
          <Y.Sack x={1460} y={600} s={1.4} />
        </g>
        <g opacity={win(t, ci, cr - 0.2)}>
          <Y.Cigarette x={560} y={380} s={4} />
          <path d="M1060 560 L1200 560 M1170 530 L1200 560 L1170 590" stroke={C.red} strokeWidth={8} />
          <Y.Banknote x={1240} y={420} s={3} opacity={0.4} />
        </g>
        <g opacity={win(t, cr, so - 0.2)}>
          <Y.Box x={760} y={300} s={4.4} />
        </g>
        <g opacity={win(t, so)}>
          <path d="M700 560 Q960 820 1220 560 Z M660 560 L1260 560" strokeWidth={6} />
          {[0, 1, 2].map((i) => (
            <path key={i} d={`M${880 + i * 80} 520 q-20 -40 0 -80 q20 -40 0 -80`} opacity={0.4 + 0.3 * Math.sin(t * 3 + i)} />
          ))}
        </g>
      </Stage>
      <Caption text="Hunger winter *1946/47*" at={wi} out={ca - 0.3} size={100} top={70} />
      <Caption text="Rations under *1,000 calories*" at={ca} out={fr - 0.3} size={96} top={70} />
      <Label text="in some cities" at={ca + 0.6} out={fr - 0.3} left={0} top={900} size={50} width={1920} align="center" />
      <Caption text="Cardinal *Frings* · 31 Dec 1946" at={fr} out={fs - 0.3} size={90} top={70} />
      <Caption text="“*Fringsen*”" at={fs} out={ci - 0.3} size={120} top={70} />
      <Caption text="Cigarettes = *money*" at={ci} out={cr - 0.3} size={110} top={70} />
      <Caption text="*CARE* packages · from July 1946" at={cr} out={so - 0.3} size={90} top={70} />
      <Caption text="School *soup*" at={so} size={110} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── 22 DENAZIFICATION / SCHOOL ─────────────────────────────

export const S22School: React.FC = () => {
  const t = useT();
  const qu = B(22, "questionnaire");
  const am = B(22, "amnesty");
  const sb = B(22, "school_back");
  const cl = B(22, "classmates");
  const de = B(22, "democracy");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, qu, am - 0.2)}>
          <rect x={700} y={220} width={520} height={680} />
          {Array.from({ length: 12 }).map((_, i) => (
            <g key={i} opacity={lin(t, qu + 0.4 + i * 0.12, qu + 0.6 + i * 0.12)}>
              <rect x={740} y={270 + i * 52} width={24} height={24} />
              <path d={`M790 ${282 + i * 52} L${1000 + (i % 3) * 50} ${282 + i * 52}`} />
            </g>
          ))}
        </g>
        <g opacity={win(t, am, sb - 0.2)}>
          <Y.Boy x={810} y={300} s={4} color={C.red} />
        </g>
        <g opacity={win(t, sb)}>
          <Classroom t={t} broken />
          <g opacity={lin(t, cl, cl + 0.6)}>
            {[1, 4].map((i) => {
              const x = 470 + (i % 4) * 260;
              const y = 520 + Math.floor(i / 4) * 230;
              return <rect key={i} x={x + 40} y={y - 30} width={120} height={120} stroke={C.red} style={{ filter: RED_GLOW }} />;
            })}
          </g>
        </g>
      </Stage>
      <Caption text="*100+ questions*" at={qu} out={am - 0.3} size={110} top={70} />
      <Caption text="Born after 1919: *amnesty*" at={am} out={sb - 0.3} size={100} top={70} />
      <Label text="US zone, 1946" at={am + 0.6} out={sb - 0.3} left={0} top={900} size={50} width={1920} align="center" />
      <Caption text="Back to *school*" at={sb} out={cl - 0.3} size={110} top={40} />
      <Caption text="Classmates back from the *war*" at={cl} out={de - 0.3} size={90} top={40} />
      <Caption text="*Democracy*?" at={de} size={110} top={40} />
    </SceneFrame>
  );
};

// ───────────────────────────── 23 1948-1949 ─────────────────────────────

export const S23Reform: React.FC = () => {
  const t = useT();
  const re = B(23, "reform");
  const fo = B(23, "forty");
  const wd = B(23, "windows");
  const bl = B(23, "blockade");
  const bg = B(23, "basic_law");
  const vo = B(23, "vote");
  const ba = B(23, "ballot");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, re, wd - 0.2)}>
          <Y.Banknote x={300} y={360} s={4} opacity={1 - lin(t, re + 1.5, re + 2) * 0.6} />
          <path d="M320 460 L700 780 M700 460 L320 780" stroke={C.red} strokeWidth={10} opacity={lin(t, re + 1.5, re + 2)} />
          <path d="M860 620 L1040 620 M1010 590 L1040 620 L1010 650" stroke={C.red} strokeWidth={8} />
          <Y.Banknote x={1120} y={360} s={4} color={C.yellow} opacity={lin(t, re + 2, re + 2.5)} />
        </g>
        <g opacity={win(t, wd, bl - 0.2)}>
          <Y.ShopWindow x={260} y={280} s={6} opacity={0.35} />
          <Y.ShopWindow x={1060} y={280} s={6} />
        </g>
        <g opacity={win(t, bl, bg - 0.2)}>
          {Array.from({ length: 6 }).map((_, i) => (
            <J.Plane key={i} x={((t - bl) * 260 + i * 380) % 2300 - 200} y={300 + (i % 3) * 120} s={1.4} />
          ))}
          <J.City x={760} y={620} s={4} opacity={0.6} />
        </g>
        <g opacity={win(t, bg, vo - 0.2)}>
          <I.Paper x={760} y={280} s={4.4} />
        </g>
        <g opacity={win(t, vo)}>
          <Y.BallotBox x={760} y={300} s={4.4} />
          <g opacity={lin(t, ba, ba + 0.5)}>
            <I.Pen x={1220} y={340} s={2.4} color={C.red} rotate={30} />
          </g>
        </g>
      </Stage>
      <Caption text="*20 June 1948*" at={0.3} out={re - 0.3} size={120} top={70} />
      <Caption text="Reichsmark → *Deutsche Mark*" at={re} out={fo - 0.3} size={96} top={70} />
      <Caption text="*40* new marks each" at={fo} out={wd - 0.3} size={110} top={70} />
      <Caption text="Full shop windows *overnight*" at={wd} out={bl - 0.3} size={96} top={70} />
      <Label text="Before" at={wd} out={bl - 0.3} left={260} top={900} size={50} width={600} align="center" color={C.dim} />
      <Label text="After" at={wd} out={bl - 0.3} left={1060} top={900} size={50} width={600} align="center" />
      <Caption text="The *Berlin* airlift" at={bl} out={bg - 0.3} size={110} top={70} />
      <Caption text="The *Basic Law* · May 1949" at={bg} out={vo - 0.3} size={100} top={70} />
      <Caption text="*14 August 1949* · age 21" at={vo} size={100} top={70} />
      <Label text="Your first vote" at={ba} left={0} top={900} size={60} width={1920} align="center" color={C.red} />
    </SceneFrame>
  );
};

// ───────────────────────────── 24 BALANCE SHEET + END ─────────────────────────────

export const S24Balance: React.FC = () => {
  const t = useT();
  const lo = B(24, "lost");
  const mk = B(24, "millions_killed");
  const dv = B(24, "divided");
  const me = B(24, "memories");
  const cs = B(24, "choose");
  const ask = B(24, "ask");
  const end = B(24, "next");
  const lost = ["A brother", "A school", "A city"];
  return (
    <SceneFrame>
      <Stage>
        <g opacity={win(t, mk, dv - 0.2)}>
          {Array.from({ length: 9 }).map((_, i) => (
            <J.Candle key={i} x={240 + i * 170} y={460} s={1.6} color={C.yellow} opacity={lin(t, mk + i * 0.2, mk + 0.4 + i * 0.2)} />
          ))}
        </g>
        <g opacity={win(t, dv, me - 0.2)}>
          <GermanyMap>
            {(proj) => {
              const pts = [[10.9, 54.0], [10.75, 53.55], [11.25, 53.1], [10.95, 52.45], [10.6, 51.8], [10.15, 51.2], [10.05, 50.65], [10.9, 50.4], [11.95, 50.35]];
              const d = pts.map((p, i) => { const [x, y] = xy(proj, p); return `${i ? "L" : "M"}${x} ${y}`; }).join(" ");
              const [kx, ky] = xy(proj, LL.kassel);
              return (
                <g>
                  <DrawPath p={lin(t, dv + 0.5, dv + 3)} d={d} stroke={C.red} strokeWidth={8} />
                  <Pin x={kx} y={ky} t={t} />
                </g>
              );
            }}
          </GermanyMap>
        </g>
        <g opacity={win(t, me, end - 0.3)}>
          <g opacity={lin(t, me, me + 0.5)}>
            <rect x={380} y={420} width={160} height={160} stroke={C.red} strokeDasharray="10 10" />
          </g>
          <Y.Flame x={860} y={400} s={2.2} color={C.red} opacity={lin(t, me + 2, me + 2.5)} />
          <I.Pen x={1300} y={400} s={2.2} opacity={lin(t, me + 4, me + 4.5)} />
          <g opacity={lin(t, cs, cs + 0.5)}>
            <Y.BallotBox x={1250} y={380} s={2.6} color={C.red} />
          </g>
        </g>
      </Stage>
      <Caption text="*11* → *21*" at={0.3} out={lo - 0.3} size={160} top={300} />
      {lost.map((l, i) => (
        <Caption key={l} text={`Lost: *${l}*`} at={lo + i * 0.9} out={mk - 0.3} size={96} top={250 + i * 150} />
      ))}
      <Caption text="Millions never *grew up*" at={mk} out={dv - 0.3} size={100} top={70} />
      <Caption text="A *divided* country · Oct 1949" at={dv} out={me - 0.3} size={90} top={60} />
      <Caption text="What you *remember*" at={me} out={cs - 0.3} size={100} top={70} />
      <Caption text="This time, *you choose*" at={cs} out={ask - 0.3} size={110} top={70} />
      <Caption text="What would *you* have done?" at={ask} out={end - 0.3} size={110} top={70} />
      <EndCard at={end} title="Stalingrad" />
    </SceneFrame>
  );
};

export const CHILDHOOD_SCENES: { name: string; Component: React.FC }[] = [
  { name: "Hook", Component: S01Hook },
  { name: "Intro", Component: S02Intro },
  { name: "November 1938", Component: S03Nov1938 },
  { name: "Radio", Component: S04Radio },
  { name: "Kitchen", Component: S05Kitchen },
  { name: "France 1940", Component: S06France },
  { name: "Hitler Youth duty", Component: S07Duty },
  { name: "Evacuation", Component: S08Evacuation },
  { name: "Field post", Component: S09FieldPost },
  { name: "December 1941", Component: S10December },
  { name: "Air raids", Component: S11Sky },
  { name: "Stalingrad", Component: S12Stalingrad },
  { name: "Flak helpers", Component: S13Helpers },
  { name: "Firestorm", Component: S14Firestorm },
  { name: "Aftermath", Component: S15Aftermath },
  { name: "Battery", Component: S16Battery },
  { name: "Volkssturm", Component: S17Volkssturm },
  { name: "Refugees", Component: S18Refugees },
  { name: "Peace", Component: S19Peace },
  { name: "Camps and Nuremberg", Component: S20Camps },
  { name: "Hunger", Component: S21Hunger },
  { name: "School", Component: S22School },
  { name: "1948-1949", Component: S23Reform },
  { name: "Balance", Component: S24Balance },
];
