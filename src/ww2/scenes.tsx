import React from "react";
import { random } from "remotion";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "./icons2";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, Snow, arc, ease, lin, line, useT, xy } from "../ww1/scenes";
import timings from "./timings.json";

type BeatName = keyof typeof timings.beats;

/** Seconds from the start of `sceneId` until the named word-timed beat. */
const beat = (sceneId: number, name: BeatName) =>
  timings.beats[name] - timings.scenes[sceneId - 1].start;

/** A rotated red stamp, e.g. REJECTED or STAGED. */
export const Stamp: React.FC<{ text: string; at: number; out?: number; left: number; top: number; size?: number; rot?: number }> = ({
  text,
  at,
  out,
  left,
  top,
  size = 96,
  rot = -10,
}) => (
  <Appear at={at} out={out} style={{ left, top, rotate: `${rot}deg` }}>
    <div
      style={{
        fontFamily: FONT,
        fontWeight: 700,
        fontSize: size,
        color: C.red,
        border: `${Math.round(size / 14)}px solid ${C.red}`,
        padding: "0 26px",
        filter: RED_GLOW,
        lineHeight: 1.15,
      }}
    >
      {text}
    </div>
  </Appear>
);

/** Big number + label card used for summaries. */
export const StatCard: React.FC<{ at: number; left: number; title: string; label: string; icon: React.ReactNode }> = ({
  at,
  left,
  title,
  label,
  icon,
}) => (
  <Appear at={at} style={{ left, top: 250, width: 380, height: 560 }}>
    <div
      style={{
        border: `3px solid ${C.white}`,
        borderRadius: 18,
        width: 380,
        height: 560,
        boxSizing: "border-box",
        padding: "30px 24px",
        textAlign: "center",
      }}
    >
      <svg viewBox="0 0 320 160" width={330} height={170} fill="none" stroke={C.white} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round">
        {icon}
      </svg>
      <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 78, color: C.red, marginTop: 36, lineHeight: 1 }}>{title.toUpperCase()}</div>
      <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 42, color: C.white, marginTop: 18, lineHeight: 1.1 }}>{label.toUpperCase()}</div>
    </div>
  </Appear>
);

// ───────────────────────────── HOOK ─────────────────────────────

export const W01Painter: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <J.Easel x={760} y={230} s={4} p={ease(t, 0, 1.6)} />
      </Stage>
      <Stamp text="REJECTED" at={1.6} left={1080} top={300} size={110} />
    </SceneFrame>
  );
};

export const W02Code: React.FC = () => {
  const t = useT();
  const letters = "QWERTZUIOASDFGHJKPYXCVBNML";
  return (
    <SceneFrame>
      <Stage>
        <J.Enigma x={700} y={250} s={5.2} p={ease(t, 0, 1.4)} />
      </Stage>
      <Appear at={1.0} style={{ left: 0, right: 0, top: 120, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, letterSpacing: "0.3em", color: C.red }}>
          {Array.from({ length: 8 })
            .map((_, i) => letters[Math.floor(random(`l${i}-${Math.floor(t * 8)}`) * letters.length)])
            .join("")}
        </div>
      </Appear>
    </SceneFrame>
  );
};

export const W03Cities: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <J.Plane x={-200 + t * 700} y={160} s={1.1} />
        <g opacity={lin(t, 1.2, 1.6, 1, 0.25)}>
          <J.City x={300} y={420} s={5} />
        </g>
        <g opacity={lin(t, 2.4, 2.8, 1, 0.25)}>
          <J.City x={1120} y={420} s={5} />
        </g>
        <Flash x={550} y={600} at={1.2} t={t} s={3} />
        <Flash x={1370} y={600} at={2.4} t={t} s={3} />
      </Stage>
    </SceneFrame>
  );
};

export const W04Title: React.FC = () => {
  const t = useT();
  const radio = beat(4, "radio");
  const ship = beat(4, "battleship");
  const crime = beat(4, "crime");
  const dim = lin(t, crime, crime + 1.2, 1, 0.35);
  return (
    <SceneFrame>
      <div style={{ position: "absolute", inset: 0, opacity: dim }}>
        <Caption text="World War Two" size={190} top={230} />
        <Caption text="*Explained*" at={0.5} size={110} top={440} />
        <Caption text="1939 – 1945" at={1.0} size={52} top={580} weight={500} />
        <Stage>
          <g opacity={lin(t, radio, radio + 0.4)}>
            <J.RadioMast x={520} y={700} s={2} />
          </g>
          <Flash x={620} y={760} at={radio + 0.6} t={t} s={1} />
          <g opacity={lin(t, ship, ship + 0.4)} transform={`translate(${ease(t, ship, ship + 1.2, 500, 0)} 0)`}>
            <J.Carrier x={1140} y={700} s={2.4} />
          </g>
        </Stage>
      </div>
    </SceneFrame>
  );
};

// ───────────────────────────── RISE ─────────────────────────────

export const W05Vienna: React.FC = () => {
  const t = useT();
  const rej = beat(5, "rejected");
  const sol = beat(5, "soldier");
  const pol = beat(5, "politician");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, sol - 0.4, sol, 1, 0)}>
          <I.Palace x={560} y={240} s={8} p={ease(t, 0, 2)} />
        </g>
        <g opacity={lin(t, sol, sol + 0.5) * lin(t, pol - 0.4, pol, 1, 0)}>
          <J.Helmet x={760} y={300} s={4} />
        </g>
        <g opacity={lin(t, pol, pol + 0.5)}>
          <J.Podium x={760} y={300} s={4} />
          <I.Paper x={1220} y={380} s={1.6} />
          <path d="M1210 380 L1400 560" stroke={C.red} strokeWidth={8} />
        </g>
      </Stage>
      <Caption text="Vienna Academy of *Fine Arts*" at={0.6} out={sol - 0.4} size={72} top={80} />
      <Stamp text="REJECTED ×2" at={rej} out={sol - 0.4} left={1180} top={260} size={84} />
      <Caption text="*1914–1918*: soldier" at={sol + 0.2} out={pol - 0.4} size={72} top={80} />
      <Caption text="Then: *politician*" at={pol + 0.2} size={72} top={80} />
    </SceneFrame>
  );
};

export const W06Chancellor: React.FC = () => {
  const t = useT();
  const rh = beat(6, "rhineland");
  const au = beat(6, "austria");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, rh - 0.5, rh, 1, 0) }}>
        <J.Podium x={760} y={260} s={4.6} />
      </Stage>
      <Stage style={{ opacity: lin(t, rh - 0.4, rh + 0.2) }}>
        <WorldMap
          view="central"
          strokes={{ Germany: C.white }}
          fills={{ Germany: "rgba(242,242,242,0.10)", ...(t > au + 0.4 ? { Austria: C.red } : {}) }}
        >
          {(proj) => (
            <DrawPath d={arc(proj, [10, 51.5], PLACES.rhineland, 0.2)} p={ease(t, rh + 0.3, rh + 1.8)} strokeWidth={12} />
          )}
        </WorldMap>
      </Stage>
      <Caption text="Chancellor, *30 Jan 1933*" at={0.5} out={rh - 0.5} size={84} top={80} />
      <Caption text="*1936*: the Rhineland" at={rh + 0.4} out={au - 0.3} size={72} top={70} />
      <Caption text="*March 1938*: Austria" at={au + 0.3} size={72} top={70} />
    </SceneFrame>
  );
};

export const W07Munich: React.FC = () => {
  const t = useT();
  const peace = beat(7, "peace");
  const rest = beat(7, "rest_czech");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap
          view="central"
          strokes={{ Germany: C.white, Czechoslovakia: C.white }}
          fills={{ Czechoslovakia: t > rest + 0.4 ? C.red : "rgba(242,242,242,0.10)" }}
        >
          {(proj) => {
            // the Sudeten border strip, drawn as a red band along the German border
            const strip: [number, number][] = [[12.1, 50.3], [13.5, 50.75], [15.0, 51.0], [16.6, 50.5], [17.7, 50.2], [18.0, 49.7]];
            const d = strip.map((p, i) => `${i ? "L" : "M"}${xy(proj, p).join(" ")}`).join(" ");
            const [mx, my] = xy(proj, PLACES.munich);
            return (
              <g>
                <DrawPath d={d} p={ease(t, 1.5, 3.5)} stroke={C.red} strokeWidth={26} opacity={0.9} />
                <Pin x={mx} y={my} t={t} r={10} />
              </g>
            );
          }}
        </WorldMap>
        <g opacity={lin(t, peace - 0.2, peace + 0.3) * lin(t, rest - 0.4, rest, 1, 0)}>
          <I.Paper x={1500} y={600} s={2} />
        </g>
      </Stage>
      <Caption text="Munich, *Sept 1938*" at={0.5} out={peace - 0.3} size={84} top={70} />
      <Caption text={'"Peace for our *time*"'} at={peace} out={rest - 0.3} size={84} top={70} />
      <Caption text="*6 months later*: the rest" at={rest + 0.2} size={72} top={70} />
    </SceneFrame>
  );
};

export const W08Pact: React.FC = () => {
  const t = useT();
  const split = beat(8, "split");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europeWide" strokes={{ Germany: C.white, USSR: C.white, Poland: C.white }} fills={{ Poland: t > split ? "rgba(229,50,45,0.35)" : "rgba(0,0,0,0)" }}>
          {(proj) => (
            <DrawPath d={line(proj, [22.6, 55.2], [23.6, 49.0])} p={ease(t, split, split + 1.5)} stroke={C.red} strokeWidth={8} strokeDasharray={undefined} />
          )}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, 0.6, 1.2) * lin(t, split - 0.4, split, 1, 0.25) }}>
        <rect x={660} y={420} width={600} height={260} fill="rgba(0,0,0,0.85)" stroke="none" />
        <J.Handshake x={760} y={360} s={4} />
      </Stage>
      <Caption text="Germany *+* Soviet Union" at={0.5} size={84} top={70} />
      <Caption text="*August 1939*" at={1.0} size={56} top={180} weight={500} />
    </SceneFrame>
  );
};

export const W09Gleiwitz: React.FC = () => {
  const t = useT();
  const staged = beat(9, "staged");
  return (
    <SceneFrame>
      <Stage>
        <J.RadioMast x={1100} y={300} s={6} p={ease(t, 0.2, 2)} />
        {[0, 1, 2].map((i) => (
          <I.PersonRun key={i} x={300 + i * 150 + lin(t, 2, 6, 0, 260)} y={720} s={1.5} />
        ))}
        <Flash x={1300} y={700} at={staged - 1.2} t={t} s={1.6} />
      </Stage>
      <Caption text="Gleiwitz, *31 Aug 1939*" at={0.5} size={84} top={70} />
      <Stamp text="STAGED" at={staged} left={240} top={300} size={120} />
    </SceneFrame>
  );
};

export const W10Poland: React.FC = () => {
  const t = useT();
  const inv = beat(10, "invade_poland");
  const dec = beat(10, "declare");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap
          view="europe"
          strokes={{ Germany: C.white, Poland: C.white }}
          fills={t > dec ? { Britain: C.red, France: C.red } : {}}
        >
          {(proj) => (
            <g>
              {[[[13.4, 53.5], [20, 53]], [[14, 51.5], [20.5, 51.8]], [[18.5, 49.6], [21, 51]]].map(([a, b], i) => (
                <DrawPath key={i} d={arc(proj, a, b, 0.1)} p={ease(t, inv + i * 0.3, inv + 1.6 + i * 0.3)} strokeWidth={12} />
              ))}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Caption text="*1 September 1939*" at={inv} size={96} top={70} />
      <Caption text="Britain & France declare *war*" at={dec + 0.2} size={64} bottom={120} />
    </SceneFrame>
  );
};

export const W11Ardennes: React.FC = () => {
  const t = useT();
  const struck = beat(11, "struck");
  const ard = beat(11, "ardennes");
  const fell = beat(11, "france_fell");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, struck - 0.4, struck, 1, 0) }}>
        <I.Calendar x={760} y={240} s={4} />
        <text x={960} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={110} fill={C.white} stroke="none">
          {["SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR", "APR"][Math.min(7, Math.floor(lin(t, 0, struck, 0, 7.99)))]}
        </text>
      </Stage>
      <Stage style={{ opacity: lin(t, struck - 0.2, struck + 0.4) }}>
        <WorldMap view="west" strokes={{ France: C.white, Germany: C.white }} fills={t > fell ? { France: "rgba(229,50,45,0.45)" } : {}}>
          {(proj) => {
            const [ax, ay] = xy(proj, [5.6, 50.0]);
            return (
              <g>
                {[0, 1, 2, 3, 4].map((i) => (
                  <I.Tree key={i} x={ax - 120 + i * 50} y={ay - 60 + (i % 2) * 30} s={0.7} opacity={lin(t, ard, ard + 0.5)} />
                ))}
                <DrawPath d={arc(proj, [8.5, 50.2], [2.4, 49.4], 0.15)} p={ease(t, ard, ard + 2.5)} stroke={C.red} strokeWidth={16} />
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*May 1940*" at={struck + 0.2} out={fell - 0.3} size={96} top={70} />
      <Caption text="France falls in *6 weeks*" at={fell} size={84} top={70} />
    </SceneFrame>
  );
};

export const W12Dunkirk: React.FC = () => {
  const t = useT();
  const resc = beat(12, "rescued");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="channel" strokes={{ Britain: C.white, France: C.white }}>
          {(proj) => {
            const [dx, dy] = xy(proj, PLACES.dunkirk);
            const [ex, ey] = xy(proj, [1.3, 51.15]);
            return (
              <g>
                <Pin x={dx} y={dy} t={t} r={12} />
                {Array.from({ length: 9 }).map((_, i) => {
                  const p = lin(t, resc + (i % 3) * 0.6 + random(`b${i}`), resc + 4 + (i % 3) * 0.6 + random(`b${i}`));
                  return (
                    <J.Boat
                      key={i}
                      x={dx + (ex - dx) * p - 40 + (i % 3) * 30}
                      y={dy + (ey - dy) * p - 60 + Math.floor(i / 3) * 40}
                      s={0.6}
                      opacity={p > 0 && p < 1 ? 1 : 0}
                    />
                  );
                })}
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Dunkirk: *300,000+* rescued" at={0.4} size={84} top={70} />
    </SceneFrame>
  );
};

export const W13Carriage: React.FC = () => {
  const t = useT();
  const same = beat(13, "same_carriage");
  const chair = beat(13, "chair");
  const away = beat(13, "berlin_carriage");
  return (
    <SceneFrame>
      <Stage>
        {[180, 330, 1450, 1620, 1760].map((x, i) => (
          <I.Tree key={i} x={x} y={330 + (i % 2) * 40} s={2.6} opacity={0.6} />
        ))}
        <g transform={`translate(${ease(t, away, away + 2.5, 0, 1400)} 0)`}>
          <I.Carriage x={560} y={300} s={8} />
        </g>
      </Stage>
      <Caption text="Compiègne, *June 1940*" at={0.4} out={same - 0.3} size={84} top={70} />
      <Caption text="Same carriage as *1918*" at={same + 0.3} out={away - 0.3} size={84} top={70} />
      <Appear at={chair} out={away - 0.3} style={{ left: 0, right: 0, bottom: 120, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.white }}>1918 → 1940</div>
      </Appear>
      <Caption text="→ *Berlin*" at={away + 0.3} size={84} top={70} />
    </SceneFrame>
  );
};

export const W14Britain: React.FC = () => {
  const t = useT();
  const bob = beat(14, "battle_britain");
  const blitz = beat(14, "blitz");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, blitz - 0.4, blitz, 1, 0) }}>
        <WorldMap view="channel" strokes={{ Britain: C.white }} fills={{ Britain: "rgba(242,242,242,0.12)" }}>
          {() => (
            <g opacity={lin(t, bob, bob + 0.5)}>
              {Array.from({ length: 6 }).map((_, i) => (
                <J.Plane key={i} x={1500 - ((t - bob) * 180 + i * 140) % 1300} y={200 + i * 90} s={0.7} rotate={180} />
              ))}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, blitz, blitz + 0.5) }}>
        <Snow t={t} count={20} opacity={0.4} />
        <J.City x={160} y={380} s={5} />
        <J.City x={760} y={420} s={4.6} />
        <J.City x={1300} y={390} s={5} />
        {[0, 1, 2, 3].map((i) => (
          <Flash key={i} x={300 + i * 420} y={760} at={blitz + 0.8 + i * 0.9} t={t} s={1.4} />
        ))}
      </Stage>
      <Caption text="Winston *Churchill*" at={0.5} out={bob - 0.3} size={84} top={70} />
      <Caption text="Battle of Britain, *1940*" at={bob} out={blitz - 0.3} size={84} top={70} />
      <Caption text="The *Blitz*" at={blitz + 0.2} size={96} top={70} />
    </SceneFrame>
  );
};

export const W15Barbarossa: React.FC = () => {
  const t = useT();
  const b3 = beat(15, "barbarossa");
  const mos = beat(15, "moscow");
  const win = beat(15, "winter");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europeWide" strokes={{ Germany: C.white, USSR: C.white }}>
          {(proj) => {
            const [mx, my] = xy(proj, PLACES.moscow);
            return (
              <g>
                {[[[20, 54], [34, 56.5]], [[21, 51], [35, 52]], [[22, 48.5], [34, 47]]].map(([a, b], i) => (
                  <DrawPath key={i} d={arc(proj, a, b, 0.08)} p={ease(t, 0.4 + i * 0.3, mos + 1)} stroke={C.red} strokeWidth={14} />
                ))}
                <Pin x={mx} y={my} t={t} r={12} />
                <g opacity={lin(t, win, win + 0.8)}>
                  <Snow t={t} />
                  <DrawPath d={arc(proj, [38, 55.7], [33.5, 55.2], -0.2)} p={ease(t, win + 1, win + 3)} strokeWidth={16} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*22 June 1941*" at={0.4} out={b3 + 2.5} size={96} top={60} />
      <Caption text="*3 million+* soldiers" at={b3 + 0.2} out={win - 0.3} size={64} top={200} />
      <Caption text="*Winter*" at={win + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const W16PearlHarbor: React.FC = () => {
  const t = useT();
  const pearl = beat(16, "pearl");
  const k = beat(16, "killed_2400");
  const us = beat(16, "declared_us");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, us - 0.4, us, 1, 0) }}>
        <path d="M0 700 Q240 680 480 700 T960 700 T1440 700 T1920 700" />
        {[300, 700, 1100, 1500].map((x, i) => (
          <g key={i} transform={`translate(0 ${lin(t, pearl + 2 + i * 0.5, pearl + 5 + i * 0.5, 0, 60)})`}>
            <I.Ship x={x} y={560} s={2} />
          </g>
        ))}
        {Array.from({ length: 5 }).map((_, i) => (
          <J.Plane key={i} x={-300 + (t - pearl) * 500 + i * 160} y={160 + (i % 2) * 70} s={0.8} opacity={lin(t, pearl, pearl + 0.3)} />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <Flash key={i} x={400 + i * 400} y={640} at={pearl + 1.6 + i * 0.5} t={t} s={1.5} />
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, us, us + 0.5) }}>
        <WorldMap view="atlantic" fills={{ USA: C.red }} strokes={{ Germany: C.white }} />
      </Stage>
      <Caption text="Pearl Harbor, *7 Dec 1941*" at={pearl} out={us - 0.3} size={84} top={70} />
      <Caption text="*2,400+* killed" at={k} out={us - 0.3} size={64} top={190} />
      <Caption text="Germany declares war on the *USA*" at={us + 0.2} size={64} top={70} />
    </SceneFrame>
  );
};

export const W17Holocaust: React.FC = () => {
  const t = useT();
  const trains = beat(17, "trains");
  const ausch = beat(17, "auschwitz");
  const six = beat(17, "six_million");
  const name = beat(17, "holocaust");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, six - 0.5, six, 1, 0) }}>
        <path d="M0 860 L1920 860 M0 880 L1920 880" opacity={0.6} />
        <g transform={`translate(${ease(t, trains, ausch + 2, -1400, 0)} 0)`}>
          {[0, 1, 2, 3].map((i) => (
            <J.Wagon key={i} x={60 + i * 220} y={700} s={2} />
          ))}
        </g>
        <g opacity={lin(t, ausch, ausch + 1)}>
          <J.CampGate x={1180} y={380} s={5} />
        </g>
      </Stage>
      <Stage style={{ opacity: lin(t, six, six + 1) }}>
        <J.Candle x={860} y={420} s={2.6} color={C.yellow} />
      </Stage>
      <Caption text="Auschwitz" at={ausch + 0.4} out={six - 0.5} size={84} top={90} />
      <Caption text="*6 million* Jews murdered" at={six + 0.3} size={84} top={120} />
      <Caption text="The Holocaust" at={name} size={64} top={260} weight={500} />
    </SceneFrame>
  );
};

// ───────────────────────────── TURN ─────────────────────────────

export const W18Midway: React.FC = () => {
  const t = useT();
  const four = beat(18, "four_carriers");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 640 Q240 620 480 640 T960 640 T1440 640 T1920 640" />
        {[0, 1, 2, 3].map((i) => {
          const sink = ease(t, four + 0.4 + i * 0.6, four + 2.6 + i * 0.6);
          return (
            <g key={i} transform={`translate(0 ${sink * 160}) rotate(${sink * 14} ${330 + i * 380} 560)`} opacity={1 - sink * 0.8}>
              <J.Carrier x={230 + i * 380} y={500} s={2.6} color={sink > 0.05 ? C.red : C.white} />
            </g>
          );
        })}
      </Stage>
      <Caption text="Midway, *June 1942*" at={0.4} size={84} top={90} />
      <Caption text="*4* carriers sunk" at={four + 0.4} size={64} top={210} />
    </SceneFrame>
  );
};

export const W19Stalingrad: React.FC = () => {
  const t = useT();
  const sur = beat(19, "surrendered_43");
  return (
    <SceneFrame>
      <Stage>
        <Snow t={t} />
        <g opacity={0.9}>
          <J.City x={300} y={420} s={6} />
          <J.City x={980} y={440} s={6} />
        </g>
        {[0, 1, 2, 3, 4].map((i) => (
          <Flash key={i} x={400 + i * 280} y={700} at={0.8 + i * 0.7} t={t} s={1} />
        ))}
        <g opacity={lin(t, sur, sur + 0.5)}>
          <rect x={0} y={0} width={1920} height={1080} fill="rgba(0,0,0,0.6)" stroke="none" />
          <I.Flag x={860} y={360} s={2.4} />
        </g>
      </Stage>
      <Caption text="*Stalingrad*" at={0.3} size={120} top={80} />
      <Caption text="*Feb 1943*: a German army surrenders" at={sur + 0.3} size={60} bottom={130} />
    </SceneFrame>
  );
};

export const W20Enigma: React.FC = () => {
  const t = useT();
  const tur = beat(20, "turing");
  const read = beat(20, "reading");
  const scrambled = "XKQZT RWPLM";
  const plain = "ATTACK DAWN";
  const k = Math.floor(lin(t, read, read + 2, 0, plain.length));
  const text = plain.slice(0, k) + scrambled.slice(k);
  return (
    <SceneFrame>
      <Stage>
        <J.Enigma x={660} y={300} s={6} />
      </Stage>
      <Caption text="Bletchley Park" at={0.4} out={tur - 0.3} size={96} top={70} />
      <Caption text="Alan *Turing*" at={tur + 0.2} size={96} top={70} />
      <Appear at={read - 0.4} style={{ left: 0, right: 0, bottom: 120, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 84, letterSpacing: "0.25em", color: k >= plain.length ? C.white : C.red }}>
          {text}
        </div>
      </Appear>
    </SceneFrame>
  );
};

export const W21FakeArmy: React.FC = () => {
  const t = useT();
  const inf = beat(21, "inflatable");
  const worked = beat(21, "it_worked");
  const puff = (i: number) => 1 + 0.06 * Math.sin(t * 2 + i);
  return (
    <SceneFrame>
      <Stage>
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={lin(t, inf + i * 0.4, inf + 0.4 + i * 0.4)} transform={`translate(${380 + i * 420} 520) scale(${puff(i)}) translate(${-380 - i * 420} -520)`}>
            <I.Tank x={260 + i * 420} y={440} s={2.4} />
          </g>
        ))}
        <path d="M120 680 L1800 680" opacity={0.5} />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${460 + i * 420} 450 L${500 + i * 420} 410`} stroke={C.red} strokeWidth={6} opacity={lin(t, inf + 1.5, inf + 2)} />
        ))}
      </Stage>
      <Caption text="A *fake* army" at={0.4} size={110} top={90} />
      <Stamp text="INFLATABLE" at={inf + 1.2} out={worked} left={1240} top={760} size={64} rot={-6} />
    </SceneFrame>
  );
};

export const W22DDay: React.FC = () => {
  const t = useT();
  const landed = beat(22, "landed");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 620 Q240 600 480 620 T960 620 T1440 620 L1520 620" />
        <path d="M1520 620 L1920 520" />
        {Array.from({ length: 6 }).map((_, i) => {
          const p = ease(t, 0.4 + i * 0.4, 6 + i * 0.4);
          return <J.LandingCraft key={i} x={-300 + p * 1450 - (i % 3) * 180} y={470 + (i % 3) * 110} s={2.1} />;
        })}
      </Stage>
      <Caption text="D-Day, *6 June 1944*" at={0.3} size={96} top={80} />
      <Caption text="*150,000+* troops" at={landed} size={72} top={220} />
    </SceneFrame>
  );
};

export const W23Bulge: React.FC = () => {
  const t = useT();
  const bulge = beat(23, "bulge");
  const failed = beat(23, "failed");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="west" strokes={{ Germany: C.white, Belgium: C.white }}>
          {(proj) => {
            const [bx, by] = xy(proj, PLACES.bastogne);
            const bulgePath = `M${xy(proj, [6.4, 50.6]).join(" ")} Q${bx - 160} ${by + 10} ${xy(proj, [6.2, 49.6]).join(" ")}`;
            return (
              <g>
                {[0, 1, 2, 3].map((i) => (
                  <I.Tree key={i} x={bx - 40 + i * 50} y={by - 70 + (i % 2) * 30} s={0.6} />
                ))}
                <DrawPath d={bulgePath} p={ease(t, 0.6, bulge)} stroke={C.red} strokeWidth={18} />
                <g opacity={lin(t, failed, failed + 0.4)}>
                  <I.Cross x={bx - 100} y={by - 60} s={1.4} color={C.red} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*Dec 1944*: the Ardennes again" at={0.4} out={bulge - 0.3} size={72} top={70} />
      <Caption text="Battle of the *Bulge*" at={bulge} size={90} top={70} />
    </SceneFrame>
  );
};

// ───────────────────────────── END ─────────────────────────────

export const W24Squeeze: React.FC = () => {
  const t = useT();
  const sa = beat(24, "soviet_auschwitz");
  const rb = beat(24, "reach_berlin");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="europe" strokes={{ Germany: C.white }} fills={{ Germany: "rgba(242,242,242,0.10)" }}>
          {(proj) => {
            const [bx, by] = xy(proj, PLACES.berlin);
            const [ax, ay] = xy(proj, PLACES.auschwitz);
            return (
              <g>
                <DrawPath d={arc(proj, [2, 49.5], [12.6, 52.4], 0.1)} p={ease(t, 0.4, rb)} strokeWidth={14} />
                <DrawPath d={arc(proj, [32, 53], [13.8, 52.6], -0.1)} p={ease(t, 0.4, rb)} stroke={C.red} strokeWidth={14} />
                <g opacity={lin(t, sa, sa + 0.4)}>
                  <Pin x={ax} y={ay} t={t} r={9} />
                </g>
                <g opacity={lin(t, rb, rb + 0.4)}>
                  <Pin x={bx} y={by} t={t} r={12} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="*Jan 1945*: Auschwitz liberated" at={sa + 0.2} out={rb - 0.3} size={64} top={70} />
      <Caption text="*April 1945*: Berlin" at={rb + 0.2} size={84} top={70} />
    </SceneFrame>
  );
};

export const W25Bunker: React.FC = () => {
  const t = useT();
  const ve = beat(25, "ve_day");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, ve - 0.4, ve, 1, 0.12) }}>
        <path d="M0 330 L1920 330" />
        <J.City x={160} y={130} s={2} opacity={0.5} />
        <J.City x={1400} y={130} s={2} opacity={0.5} />
        <J.Bunker x={710} y={260} s={5} />
      </Stage>
      <Caption text="*30 April 1945*" at={0.4} out={ve - 0.3} size={96} bottom={120} />
      <Caption text="*8 May 1945*" at={ve + 0.2} size={120} top={330} />
      <Caption text="Victory in Europe" at={ve + 0.8} size={72} top={480} weight={500} />
    </SceneFrame>
  );
};

export const W26Pacific: React.FC = () => {
  const t = useT();
  const isl = beat(26, "islands");
  const iwo = beat(26, "iwo");
  const kam = beat(26, "kamikaze");
  const ref = beat(26, "refused");
  const islands: [number, number][] = [[300, 820], [560, 700], [820, 640], [1080, 520], [1320, 420], [1560, 300]];
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, kam - 0.4, kam, 1, 0) }}>
        {islands.map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx={50} ry={20} opacity={lin(t, isl + i * 0.3, isl + 0.3 + i * 0.3)} />
        ))}
        <path d="M1640 200 Q1700 180 1760 220 Q1740 290 1680 320 Q1630 280 1640 200 Z" fill="rgba(242,242,242,0.15)" />
        <text x={1700} y={170} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.white} stroke="none">JAPAN</text>
        <DrawPath d={islands.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y - 40}`).join(" ")} p={ease(t, isl, iwo + 2)} stroke={C.red} strokeWidth={8} />
      </Stage>
      <Stage style={{ opacity: lin(t, kam, kam + 0.4) }}>
        <path d="M0 760 Q240 740 480 760 T960 760 T1440 760 T1920 760" />
        <J.Carrier x={1020} y={620} s={3.4} />
        <g transform={`translate(${ease(t, kam, kam + 2.2, 0, 820)} ${ease(t, kam, kam + 2.2, 0, 420)}) rotate(28 300 220)`} opacity={lin(t, kam + 2.2, kam + 2.3, 1, 0)}>
          <J.Plane x={250} y={170} s={1.2} />
        </g>
        <Flash x={1180} y={660} at={kam + 2.25} t={t} s={1.8} />
      </Stage>
      <Caption text="Iwo Jima · *Okinawa*" at={iwo} out={kam - 0.3} size={84} top={70} />
      <Caption text="*Kamikaze*" at={kam + 0.8} out={ref - 0.2} size={110} top={70} />
      <Caption text="No *surrender*" at={ref} size={96} top={70} />
    </SceneFrame>
  );
};

export const W27Hiroshima: React.FC = () => {
  const t = useT();
  const nag = beat(27, "nagasaki");
  const drop = beat(27, "hiroshima") + 0.6;
  const white = lin(t, drop, drop + 0.15, 0, 1) * lin(t, drop + 0.3, drop + 2, 1, 0);
  const cloud = ease(t, drop + 0.4, drop + 4);
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, drop, drop + 0.4, 1, 0)}>
          <J.City x={685} y={400} s={5.5} />
        </g>
        <J.Plane x={-300 + lin(t, 0, drop + 2, 0, 1) * 2400} y={140} s={1.1} />
        <g opacity={cloud} transform={`translate(960 940) scale(${0.4 + cloud * 0.6}) translate(-960 -940)`}>
          <J.AtomCloud x={660} y={340} s={6} />
        </g>
        <g opacity={lin(t, nag, nag + 0.5)}>
          <rect x={0} y={0} width={1920} height={1080} fill="rgba(0,0,0,0.7)" stroke="none" />
          <J.AtomCloud x={1380} y={520} s={3} />
          <J.AtomCloud x={260} y={520} s={3} />
        </g>
      </Stage>
      <div style={{ position: "absolute", inset: 0, backgroundColor: "white", opacity: white * 0.85 }} />
      <Caption text="Hiroshima, *6 Aug 1945*" at={0.4} out={nag - 0.3} size={84} top={70} />
      <Caption text="Nagasaki, *9 Aug 1945*" at={nag + 0.3} size={84} top={70} />
    </SceneFrame>
  );
};

export const W28Missouri: React.FC = () => {
  const t = useT();
  const sig = beat(28, "missouri");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 Q240 740 480 760 T960 760 T1440 760 T1920 760" />
        <I.Ship x={260} y={300} s={8} />
        <g opacity={lin(t, sig, sig + 0.5)}>
          <I.Paper x={1300} y={330} s={1.6} />
          <g transform={`translate(${Math.sin(t * 10) * 10 * lin(t, sig, sig + 2)} 0)`}>
            <I.Pen x={1380} y={330} s={1.2} />
          </g>
        </g>
      </Stage>
      <Caption text="Japan surrenders, *15 Aug 1945*" at={0.3} out={sig - 0.3} size={76} top={70} />
      <Caption text="USS Missouri, *2 Sept 1945*" at={sig + 0.2} size={84} top={70} />
    </SceneFrame>
  );
};

export const W29Onoda: React.FC = () => {
  const t = useT();
  const name = beat(29, "onoda");
  const dec = beat(29, "decades");
  const sur = beat(29, "surrender_74");
  const year = Math.round(lin(t, dec, sur, 1945, 1974));
  return (
    <SceneFrame>
      <Stage>
        {[100, 260, 420, 1380, 1540, 1700].map((x, i) => (
          <I.Tree key={i} x={x} y={260 + (i % 2) * 80} s={3} opacity={0.6} />
        ))}
        <I.Person x={860} y={460} s={2.6} p={ease(t, name, name + 1.2)} />
        <g opacity={lin(t, dec, dec + 0.5)}>
          <I.Calendar x={1500} y={700} s={2} />
          <text x={1600} y={880} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={56} fill={year >= 1974 ? C.red : C.white} stroke="none">
            {year}
          </text>
        </g>
      </Stage>
      <Caption text="Hiroo *Onoda*" at={name + 0.3} size={96} top={70} />
    </SceneFrame>
  );
};

export const W30Stats: React.FC = () => {
  return (
    <SceneFrame>
      <StatCard
        at={beat(30, "stat_100m")}
        left={110}
        title="100 million+"
        label="served"
        icon={<g>{Array.from({ length: 9 }).map((_, i) => <I.Person key={i} x={40 + (i % 5) * 48} y={20 + Math.floor(i / 5) * 70} s={0.5} />)}</g>}
      />
      <StatCard
        at={beat(30, "stat_dead")}
        left={550}
        title="70–85 million"
        label="dead"
        icon={<g>{Array.from({ length: 10 }).map((_, i) => <I.Grave key={i} x={30 + (i % 5) * 50} y={20 + Math.floor(i / 5) * 70} s={0.5} />)}</g>}
      />
      <StatCard
        at={beat(30, "stat_civilians")}
        left={990}
        title="Most"
        label="were civilians"
        icon={<g><J.City x={70} y={10} s={1.4} /></g>}
      />
      <StatCard
        at={beat(30, "stat_un")}
        left={1430}
        title="Oct 1945"
        label="51 nations found the UN"
        icon={<g><circle cx={160} cy={80} r={60} /><path d="M100 80 L220 80 M160 20 L160 140 M118 40 Q160 80 118 120 M202 40 Q160 80 202 120" /></g>}
      />
    </SceneFrame>
  );
};

export const W31ColdWar: React.FC = () => {
  const t = useT();
  const nukes = beat(31, "nukes");
  const cw = beat(31, "cold_war");
  const endCard = timings.audioEnd - timings.scenes[30].start + 0.4;
  const turn = ease(t, nukes, nukes + 1.5);
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, endCard - 0.6, endCard, 1, 0) }}>
        <WorldMap view="atlantic" strokes={{ USA: C.white, USSR: C.white }} fills={{ USA: "rgba(242,242,242,0.15)", USSR: "rgba(229,50,45,0.35)" }} />
        <g opacity={lin(t, 0.8, 1.4) * (1 - turn)}>
          <J.Handshake x={760} y={420} s={4} />
        </g>
        <g opacity={turn}>
          <J.Missile x={560} y={380} s={2.6} rotate={60} />
          <J.Missile x={1180} y={380} s={2.6} rotate={-60} color={C.red} />
        </g>
      </Stage>
      <Caption text="USA *&* USSR" at={0.6} out={cw - 0.3} size={96} top={60} />
      <Caption text="The *Cold War*" at={cw} out={endCard - 0.6} size={120} top={60} />
      <Appear at={endCard} style={{ left: 0, right: 0, top: 130, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white, letterSpacing: "0.2em" }}>NEXT</div>
      </Appear>
      <Appear at={endCard + 0.3} style={{ left: 560, top: 230, width: 800, height: 450 }}>
        <div style={{ width: 800, height: 450, border: `4px solid ${C.white}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 104, color: C.white, lineHeight: 1 }}>THE COLD WAR</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.red, marginTop: 12 }}>EXPLAINED</div>
        </div>
      </Appear>
    </SceneFrame>
  );
};
