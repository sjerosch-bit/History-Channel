import React from "react";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import * as K from "../cold/icons3";
import * as V from "./icons4";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, Snow, arc, ease, lin, useT, xy } from "../ww1/scenes";
import { Stamp } from "../ww2/scenes";
import timings from "./timings.json";

type BeatName = keyof typeof timings.beats;

/** Seconds from the start of `sceneId` until the named word-timed beat. */
const beat = (sceneId: number, name: BeatName) =>
  timings.beats[name] - timings.scenes[sceneId - 1].start;

const WOLFS_LAIR: [number, number] = [21.5, 54.08];

/**
 * Map table seen from above. Hitler is the red seat; the briefcase starts
 * near him and is slid behind the far table support.
 */
const TableScene: React.FC<{ t: number; placed: number; moved: number; people?: number; leave?: number }> = ({
  t,
  placed,
  moved,
  people = 24,
  leave,
}) => {
  const perRow = Math.ceil(people / 2);
  const x0 = 470;
  const step = 1000 / Math.max(1, perRow - 1);
  const hitlerX = x0 + 4 * step;
  // ends just past the right-hand table support (x 1152–1248)
  const bx = ease(t, moved, moved + 1.6, hitlerX - 40, 1290);
  return (
    <g>
      <V.TableTop x={360} y={-40} s={12} />
      {Array.from({ length: people }).map((_, i) => {
        const top = i < perRow;
        const k = top ? i : i - perRow;
        const x = x0 + k * step;
        const y = top ? 220 : 900;
        const isHitler = top && k === 4;
        const isS = leave !== undefined && !top && k === 3;
        const gone = isS ? lin(t, leave, leave + 0.8) : 0;
        return (
          <circle
            key={i}
            cx={x}
            cy={y + gone * 200}
            r={26}
            fill={isHitler ? C.red : "rgba(242,242,242,0.15)"}
            stroke={isHitler ? C.red : C.white}
            opacity={1 - gone}
          />
        );
      })}
      <g opacity={lin(t, placed, placed + 0.5)}>
        <V.Briefcase x={bx} y={500} s={1.2} color={C.red} />
      </g>
    </g>
  );
};

// ───────────────────────────── HOOK ─────────────────────────────

export const V01Bottles: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <V.Bottle x={640} y={300} s={4} p={ease(t, 0, 1.2)} />
        <V.Bottle x={900} y={300} s={4} p={ease(t, 0.2, 1.4)} />
        <J.Plane x={-200 + t * 600} y={130} s={1.3} />
      </Stage>
      <Stamp text="BOMB" at={1.2} left={1220} top={420} size={110} />
    </SceneFrame>
  );
};

export const V02Briefcase: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <TableScene t={t} placed={0} moved={1.2} />
      </Stage>
    </SceneFrame>
  );
};

export const V03Phone: React.FC = () => {
  const t = useT();
  const ring = Math.sin(t * 30) * 4 * lin(t, 0.3, 0.6);
  return (
    <SceneFrame>
      <Stage>
        <g transform={`rotate(${ring} 960 540)`}>
          <K.Phone x={760} y={330} s={4} />
        </g>
        <path d="M640 380 Q600 440 640 500 M600 350 Q540 440 600 530 M1280 380 Q1320 440 1280 500 M1320 350 Q1380 440 1320 530" opacity={lin(t, 0.3, 0.6)} />
      </Stage>
    </SceneFrame>
  );
};

export const V04Title: React.FC = () => {
  const t = useT();
  const own = beat(4, "own_officers");
  const feet = beat(4, "few_feet");
  const th = beat(4, "thousands");
  return (
    <SceneFrame>
      <Caption text="The Plot to Kill Hitler" size={150} top={240} />
      <Caption text="*Explained*" at={0.5} size={110} top={420} />
      <Caption text="20 July 1944" at={1.0} size={52} top={560} weight={500} />
      <Stage>
        <g opacity={lin(t, own, own + 0.5)}>
          {[0, 1, 2, 3].map((i) => (
            <J.Helmet key={i} x={560 + i * 220} y={700} s={1.4} />
          ))}
        </g>
        <g opacity={lin(t, feet, feet + 0.5) * lin(t, th - 0.3, th, 1, 0)}>
          <V.Briefcase x={880} y={860} s={1.6} color={C.red} />
        </g>
        <g opacity={lin(t, th, th + 0.6)}>
          {Array.from({ length: 12 }).map((_, i) => (
            <I.Grave key={i} x={420 + i * 90} y={860} s={0.7} />
          ))}
        </g>
      </Stage>
    </SceneFrame>
  );
};

// ───────────────────────────── EARLY ATTEMPTS ─────────────────────────────

export const V05FirstBomb: React.FC = () => {
  const t = useT();
  const tr = beat(5, "tresckow");
  const pl = beat(5, "plane");
  const ld = beat(5, "landed");
  const dt = beat(5, "detonator");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, pl - 0.4, pl, 1, 0) }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <I.Person key={i} x={560 + i * 170} y={420} s={2} color={i === 2 && t > tr ? C.red : C.white} />
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, pl, pl + 0.5) }}>
        <path d="M0 880 L1920 880" opacity={0.5} />
        <g transform={`translate(${lin(t, pl, ld + 1, 0, 1100)} ${ease(t, ld - 1, ld + 1, 0, 380)})`}>
          <J.Plane x={200} y={380} s={3} />
          <g opacity={lin(t, pl + 0.5, pl + 1)}>
            <rect x={390} y={480} width={90} height={60} fill="rgba(229,50,45,0.35)" stroke={C.red} />
          </g>
        </g>
        <g opacity={lin(t, dt, dt + 0.6)}>
          <Snow t={t} count={30} opacity={0.6} />
        </g>
      </Stage>
      <Caption text="Henning von *Tresckow*" at={tr + 0.2} out={pl - 0.3} size={84} top={80} />
      <Caption text="*March 1943*: a bomb on Hitler's plane" at={pl + 0.2} out={dt - 0.3} size={64} top={80} />
      <Caption text="The detonator *failed*" at={dt + 0.2} size={84} top={80} />
    </SceneFrame>
  );
};

export const V06Museum: React.FC = () => {
  const t = useT();
  const le = beat(6, "left_early");
  const to = beat(6, "toilet");
  return (
    <SceneFrame>
      <Stage>
        <I.Palace x={560} y={160} s={8} opacity={lin(t, to - 0.4, to, 1, 0.2)} />
        <g opacity={lin(t, 0.4, 0.9) * lin(t, to - 0.4, to, 1, 0)}>
          <I.Person x={760} y={620} s={2.2} color={C.red} />
          <I.Person x={1060} y={620} s={2.2} opacity={lin(t, le, le + 1.5, 1, 0)} />
        </g>
        <g opacity={lin(t, to, to + 0.5)}>
          <I.Bomb x={860} y={520} s={2} />
          <I.Cross x={860} y={520} s={2} color={C.red} opacity={lin(t, to + 1, to + 1.4)} />
        </g>
      </Stage>
      <Caption text="*A museum*, Berlin" at={0.3} out={le - 0.3} size={84} top={80} />
      <Caption text="Hitler left *early*" at={le + 0.2} out={to - 0.3} size={84} top={80} />
      <Caption text="Bomb *defused*" at={to + 0.3} size={96} top={80} />
    </SceneFrame>
  );
};

export const V07Stauffenberg: React.FC = () => {
  const t = useT();
  const ap = beat(7, "april43");
  const lo = beat(7, "lost");
  const co = beat(7, "convinced");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, ap - 0.4, ap, 1, 0) }}>
        <I.Head x={760} y={260} s={4} p={ease(t, 0.2, 1.6)} />
      </Stage>
      <Stage style={{ opacity: lin(t, ap, ap + 0.5) * lin(t, lo - 0.4, lo, 1, 0) }}>
        <path d="M0 760 L1920 760" />
        <I.Car x={760} y={560} s={2.4} />
        {[0, 1].map((i) => (
          <J.Plane key={i} x={-300 + (t - ap) * 500 + i * 220} y={180 + i * 80} s={1.3} />
        ))}
        <Flash x={880} y={640} at={ap + 2} t={t} s={1.8} />
      </Stage>
      <Stage style={{ opacity: lin(t, lo, lo + 0.5) }}>
        <V.EyePatch x={760} y={240} s={4} />
      </Stage>
      <Caption text="Claus von *Stauffenberg*" at={0.4} out={ap - 0.3} size={96} top={80} />
      <Caption text="North Africa, *April 1943*" at={ap + 0.2} out={lo - 0.3} size={84} top={80} />
      <Caption text="Lost: right hand · *2 fingers* · left eye" at={lo + 0.2} out={co - 0.2} size={64} bottom={120} />
      <Caption text="Hitler *has to die*" at={co + 0.2} size={96} bottom={120} />
    </SceneFrame>
  );
};

export const V08Replacement: React.FC = () => {
  const t = useT();
  const br = beat(8, "briefings");
  const va = beat(8, "valkyrie_plan");
  return (
    <SceneFrame>
      <Stage>
        {Array.from({ length: 14 }).map((_, i) => (
          <J.Helmet key={i} x={160 + (i % 7) * 230} y={560 + Math.floor(i / 7) * 180} s={1.4} opacity={lin(t, 0.4 + i * 0.05, 0.8 + i * 0.05)} />
        ))}
        <g opacity={lin(t, br, br + 0.5) * lin(t, va - 0.3, va, 1, 0)}>
          <V.TableTop x={560} y={60} s={8} />
        </g>
        <g opacity={lin(t, va, va + 0.5)}>
          <I.Paper x={800} y={100} s={3.4} />
        </g>
      </Stage>
      <Caption text="The *Replacement* Army" at={0.3} out={br - 0.2} size={84} top={80} />
      <Caption text="Access to *Hitler*" at={br + 0.2} out={va - 0.3} size={84} top={80} />
      <Appear at={va + 0.4} style={{ left: 0, right: 0, top: 160, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 90, color: C.red, letterSpacing: "0.12em", filter: RED_GLOW }}>VALKYRIE</div>
      </Appear>
    </SceneFrame>
  );
};

export const V09Valkyrie: React.FC = () => {
  const t = useT();
  const rw = beat(9, "rewrote");
  const ar = beat(9, "arrest");
  return (
    <SceneFrame>
      <Stage>
        <I.Paper x={260} y={200} s={5} />
        <g opacity={lin(t, rw, rw + 0.4)}>
          <path d="M360 400 L700 560" stroke={C.red} strokeWidth={10} />
          <I.Pen x={600} y={340} s={2} />
        </g>
        <g opacity={lin(t, ar, ar + 0.6)}>
          {[0, 1, 2].map((i) => (
            <I.PersonArmsUp key={i} x={1060 + i * 220} y={360} s={2.2} />
          ))}
          {[0, 1, 2].map((i) => (
            <J.Helmet key={i} x={1080 + i * 220} y={700} s={1.2} />
          ))}
        </g>
      </Stage>
      <Caption text="Operation *Valkyrie*" at={0.3} out={rw - 0.3} size={96} top={60} />
      <Caption text="Quietly *rewritten*" at={rw + 0.2} out={ar - 0.3} size={84} top={60} />
      <Caption text="Arrest the *Nazi leadership*" at={ar + 0.4} size={76} top={60} />
    </SceneFrame>
  );
};

export const V10Running: React.FC = () => {
  const t = useT();
  const no = beat(10, "normandy");
  const so = beat(10, "soviet");
  const me = beat(10, "message");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, me - 0.4, me, 1, 0.12) }}>
        <WorldMap view="europe" strokes={{ Germany: C.white }} fills={{ Germany: "rgba(242,242,242,0.12)" }}>
          {(proj) => (
            <g>
              <DrawPath d={arc(proj, PLACES.normandy, [6, 50.3], 0.1)} p={ease(t, no, no + 2)} strokeWidth={14} />
              <DrawPath d={arc(proj, [32, 53], [21, 52.5], -0.1)} p={ease(t, so, so + 2)} stroke={C.red} strokeWidth={14} />
            </g>
          )}
        </WorldMap>
      </Stage>
      <Caption text="*June 1944*: Normandy" at={no + 0.2} out={me - 0.3} size={84} top={60} />
      <Caption text={'"At *any cost*"'} at={me + 0.4} size={120} top={360} />
      <Caption text="even if it failed" at={me + 1.2} size={56} top={520} weight={500} />
    </SceneFrame>
  );
};

// ───────────────────────────── 20 JULY ─────────────────────────────

export const V11WolfsLair: React.FC = () => {
  const t = useT();
  const wl = beat(11, "wolfs_lair");
  const tp = beat(11, "two_packs");
  const pl = beat(11, "pliers");
  const one = beat(11, "one_armed");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, tp - 0.4, tp, 1, 0) }}>
        <WorldMap view="central" strokes={{ Germany: C.white, Poland: C.white }}>
          {(proj) => {
            const [wx, wy] = xy(proj, WOLFS_LAIR);
            return (
              <g>
                <DrawPath d={arc(proj, PLACES.berlin, WOLFS_LAIR, -0.15)} p={ease(t, 0.4, wl)} strokeWidth={8} />
                <g opacity={lin(t, wl, wl + 0.4)}>
                  <Pin x={wx} y={wy} t={t} r={12} />
                  {[0, 1, 2].map((i) => (
                    <I.Tree key={i} x={wx - 80 + i * 50} y={wy - 120} s={0.6} />
                  ))}
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, tp, tp + 0.5) }}>
        <V.Briefcase x={360} y={260} s={6} />
        <rect x={500} y={560} width={140} height={90} fill={t > one ? C.red : "rgba(242,242,242,0.2)"} stroke={t > one ? C.red : C.white} />
        <rect x={680} y={560} width={140} height={90} fill="rgba(242,242,242,0.2)" />
        <g opacity={lin(t, pl, pl + 0.5)}>
          <path d="M1240 380 L1420 560 M1420 380 L1240 560 M1240 380 Q1200 330 1240 300 M1420 380 Q1460 330 1420 300" strokeWidth={10} />
        </g>
      </Stage>
      <Caption text="The Wolf's Lair, *20 July 1944*" at={wl - 0.3} out={tp - 0.3} size={76} top={60} />
      <Caption text="*2* bombs" at={tp + 0.2} out={one - 0.3} size={96} top={60} />
      <Caption text="Only *1* armed" at={one + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const V12Hut: React.FC = () => {
  const t = useT();
  const wd = beat(12, "wooden");
  const se = beat(12, "sealed");
  const es = beat(12, "escape");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, wd - 0.3, wd, 1, 0.25)}>
          <V.BunkerBox x={220} y={240} s={6} />
        </g>
        <g opacity={lin(t, wd, wd + 0.5)}>
          <V.Hut x={1100} y={240} s={6} />
          <circle cx={1640} cy={330} r={50} stroke={C.yellow} />
        </g>
        <g opacity={lin(t, es, es + 0.5)} stroke={C.red} strokeWidth={8}>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${1250 + i * 60} ${640} l${-40 + i * 30} ${-260 - (t - es) * 60}`} opacity={0.7} />
          ))}
        </g>
      </Stage>
      <Caption text="Concrete *bunker*" at={0.4} out={wd - 0.2} size={84} top={80} />
      <Caption text="Wooden *hut*, windows open" at={wd + 0.2} size={84} top={80} />
      <Appear at={se} out={es - 0.2} style={{ left: 220, top: 860, width: 600, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white }}>sealed: deadly</div>
      </Appear>
    </SceneFrame>
  );
};

export const V13Moved: React.FC = () => {
  const t = useT();
  const pl = beat(13, "placed");
  const ph = beat(13, "phone_excuse");
  const mv = beat(13, "moved");
  return (
    <SceneFrame>
      <Stage>
        <TableScene t={t} placed={pl} moved={mv + 0.6} leave={ph} />
      </Stage>
      <Caption text="*24* in the room" at={0.3} out={pl - 0.2} size={84} top={40} />
      <Caption text="Behind the *table leg*" at={mv + 1.4} size={84} top={40} />
    </SceneFrame>
  );
};

export const V14Explosion: React.FC = () => {
  const t = useT();
  const fk = beat(14, "four_killed");
  const sv = beat(14, "survived");
  const mu = beat(14, "mussolini");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, mu - 0.4, mu, 1, 0.15)}>
          <V.Hut x={560} y={200} s={8} opacity={lin(t, 0.3, 0.8, 1, 0.35)} />
          <Flash x={960} y={600} at={0.35} t={t} s={5} />
          <g opacity={lin(t, fk, fk + 0.5)}>
            {[0, 1, 2, 3].map((i) => (
              <I.Grave key={i} x={1420 + i * 90} y={760} s={0.8} />
            ))}
          </g>
        </g>
        <g opacity={lin(t, mu, mu + 0.5)}>
          <I.Person x={1100} y={420} s={2.6} />
          <I.Person x={1360} y={420} s={2.6} />
        </g>
      </Stage>
      <Caption text="*12:42*" at={0.2} out={sv - 0.3} size={150} top={60} />
      <Caption text="Hitler *survives*" at={sv + 0.2} out={mu - 0.3} size={110} top={60} />
      <Caption text="Mussolini visits, *same afternoon*" at={mu + 0.2} size={64} top={60} />
    </SceneFrame>
  );
};

export const V15Berlin: React.FC = () => {
  const t = useT();
  const fb = beat(15, "flew_back");
  const lh = beat(15, "lost_hours");
  const late = beat(15, "late");
  const hrs = lin(t, lh, late, 13, 16.5);
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="central" strokes={{ Germany: C.white }}>
          {(proj) => {
            const [bx, by] = xy(proj, PLACES.berlin);
            return (
              <g>
                <DrawPath d={arc(proj, WOLFS_LAIR, PLACES.berlin, 0.15)} p={ease(t, 0.3, fb + 1.5)} strokeWidth={8} />
                <Pin x={bx} y={by} t={t} r={12} />
              </g>
            );
          }}
        </WorldMap>
        <g opacity={lin(t, lh, lh + 0.5)}>
          <rect x={1380} y={600} width={340} height={340} fill="rgba(0,0,0,0.85)" stroke="none" />
          <I.Clock x={1400} y={620} s={3} hour={Math.floor(hrs)} minute={Math.floor((hrs % 1) * 60)} color={t > late ? C.red : C.white} />
        </g>
      </Stage>
      <Caption text="He thinks Hitler is *dead*" at={0.4} out={lh - 0.3} size={84} top={60} />
      <Caption text="Berlin *waits*" at={lh + 0.2} out={late - 0.3} size={96} top={60} />
      <Caption text="Valkyrie starts *late*" at={late + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const V16PhoneCall: React.FC = () => {
  const t = useT();
  const gb = beat(16, "goebbels");
  const hl = beat(16, "hitler_line");
  const ln = beat(16, "lines");
  return (
    <SceneFrame>
      <Stage>
        <I.Person x={360} y={420} s={2.6} />
        {[0, 1, 2].map((i) => (
          <J.Helmet key={i} x={160 + i * 140} y={760} s={1} />
        ))}
        <g opacity={lin(t, gb, gb + 0.5)}>
          <K.Phone x={860} y={420} s={2.6} color={t > hl ? C.red : C.white} />
          <path d="M1120 520 L1560 520" strokeDasharray="14 14" />
          <I.Person x={1580} y={380} s={2.6} color={C.red} opacity={lin(t, hl, hl + 0.5)} />
        </g>
        <g opacity={lin(t, ln, ln + 0.5)} style={{ filter: RED_GLOW }}>
          <path d="M100 160 Q500 100 960 160 T1820 160" stroke={C.red} strokeWidth={6} />
        </g>
      </Stage>
      <Caption text="Major Otto Ernst *Remer*" at={0.3} out={gb - 0.3} size={84} top={60} />
      <Caption text="Goebbels picks up the *phone*" at={gb + 0.2} out={hl - 0.3} size={72} top={60} />
      <Caption text={'"Crush the *revolt*"'} at={hl + 0.6} out={ln - 0.3} size={96} top={60} />
      <Caption text="Lines never *cut*" at={ln + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const V17Paris: React.FC = () => {
  const t = useT();
  const tw = beat(17, "twelve_hundred");
  const lg = beat(17, "let_go");
  return (
    <SceneFrame>
      <Stage>
        <path d="M960 160 L860 900 M960 160 L1060 900 M900 600 L1020 600 M920 420 L1000 420 M820 900 L1100 900" strokeWidth={6} opacity={0.8} />
        {Array.from({ length: 16 }).map((_, i) => (
          <I.PersonArmsUp
            key={i}
            x={160 + (i % 8) * 200}
            y={640 + Math.floor(i / 8) * 150}
            s={1.1}
            opacity={lin(t, tw + i * 0.05, tw + 0.3 + i * 0.05) * lin(t, lg, lg + 1, 1, 0)}
          />
        ))}
        {Array.from({ length: 16 }).map((_, i) => (
          <I.Person key={`p${i}`} x={160 + (i % 8) * 200} y={640 + Math.floor(i / 8) * 150} s={1.1} opacity={lin(t, lg, lg + 1)} />
        ))}
      </Stage>
      <Caption text="*Paris*: it works" at={0.3} out={tw - 0.3} size={96} top={60} />
      <Caption text="*1,200* SS & Gestapo arrested" at={tw + 0.2} out={lg - 0.3} size={72} top={60} />
      <Caption text="Then: *released*" at={lg + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

// ───────────────────────────── AFTER ─────────────────────────────

export const V18Courtyard: React.FC = () => {
  const t = useT();
  const fr = beat(18, "fromm");
  const mn = beat(18, "midnight");
  const hf = beat(18, "haeften");
  const lights = lin(t, mn, mn + 0.8);
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, mn - 0.4, mn, 1, 0)}>
          <I.Palace x={560} y={180} s={8} />
        </g>
        <g opacity={lights}>
          <path d="M0 860 L1920 860" />
          <V.Truck x={120} y={560} s={3.4} />
          <path d="M440 760 L1500 560 L1500 900 Z" fill="rgba(245,197,66,0.10)" stroke="none" />
          {[0, 1, 2, 3].map((i) => (
            <I.Person key={i} x={1120 + i * 150} y={640} s={2} color={i === 1 && t > hf ? C.red : C.white} />
          ))}
        </g>
      </Stage>
      <Caption text="The *Bendlerblock*, Berlin" at={0.3} out={fr - 0.3} size={84} top={60} />
      <Caption text="General *Fromm* turns" at={fr + 0.2} out={mn - 0.3} size={84} top={60} />
      <Caption text="*After midnight*, 21 July" at={mn + 0.3} size={84} top={60} />
    </SceneFrame>
  );
};

export const V19Revenge: React.FC = () => {
  const t = useT();
  const st = beat(19, "seven_thousand");
  const ct = beat(19, "court");
  const fs = beat(19, "fromm_shot");
  const n = Math.round(lin(t, st, st + 3, 0, 7000));
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, ct - 0.4, ct, 1, 0.15) }}>
        {Array.from({ length: 60 }).map((_, i) => (
          <I.Person key={i} x={120 + (i % 15) * 112} y={540 + Math.floor(i / 15) * 120} s={0.9} opacity={lin(t, st + i * 0.03, st + 0.2 + i * 0.03)} />
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, ct, ct + 0.5) * lin(t, fs - 0.3, fs, 1, 0.3) }}>
        <J.Podium x={760} y={360} s={4} />
      </Stage>
      <Appear at={st} out={ct - 0.3} style={{ left: 0, right: 0, top: 150, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 150, color: C.red, filter: RED_GLOW }}>{n.toLocaleString("en-GB")}</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 56, color: C.white }}>ARRESTED</div>
      </Appear>
      <Caption text="The *People's Court*" at={ct + 0.2} out={fs - 0.3} size={96} top={60} />
      <Caption text="*March 1945*: Fromm shot" at={fs + 0.2} size={84} top={60} />
    </SceneFrame>
  );
};

export const V20Rommel: React.FC = () => {
  const t = useT();
  const ch = beat(20, "choice");
  const po = beat(20, "poison");
  const fu = beat(20, "funeral");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, ch - 0.3, ch, 1, 0)}>
          <J.Mountain x={-100} y={500} s={6} opacity={0.4} />
          <I.Head x={760} y={260} s={4} />
        </g>
        <g opacity={lin(t, ch, ch + 0.5) * lin(t, fu - 0.4, fu, 1, 0)}>
          <I.Paper x={420} y={300} s={3} />
          <V.Vial x={1180} y={300} s={3.2} color={t > po ? C.red : C.white} />
          <text x={960} y={560} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={80} fill={C.white} stroke="none">OR</text>
        </g>
        <g opacity={lin(t, fu, fu + 0.6)}>
          <V.IronCross x={760} y={240} s={4} />
        </g>
      </Stage>
      <Caption text="Erwin *Rommel*" at={0.4} out={ch - 0.3} size={110} top={60} />
      <Caption text="Trial *or* poison" at={ch + 0.2} out={fu - 0.3} size={96} top={60} />
      <Caption text="A *state funeral*" at={fu + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const V21NineMonths: React.FC = () => {
  const t = useT();
  const mi = beat(21, "millions");
  const m = Math.min(9, Math.max(0, Math.floor(lin(t, 0.4, mi, 0, 9.99))));
  const months = ["AUG", "SEP", "OCT", "NOV", "DEC", "JAN", "FEB", "MAR", "APR", "MAY"];
  return (
    <SceneFrame>
      <Stage>
        <I.Calendar x={760} y={200} s={4} />
        <text x={960} y={580} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={130} fill={C.white} stroke="none">{months[m]}</text>
        <g opacity={lin(t, mi, mi + 0.6)}>
          {Array.from({ length: 20 }).map((_, i) => (
            <I.Grave key={i} x={140 + i * 84} y={800} s={0.6} />
          ))}
        </g>
      </Stage>
      <Caption text="*9 more months*" at={0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const V22Memorial: React.FC = () => {
  const t = useT();
  const me = beat(22, "memorial");
  const oa = beat(22, "oath");
  return (
    <SceneFrame>
      <Stage>
        <I.Palace x={560} y={140} s={8} opacity={0.6} />
        <g opacity={lin(t, me, me + 0.5)}>
          <J.Candle x={900} y={640} s={1.6} color={C.yellow} />
        </g>
        <g opacity={lin(t, oa, oa + 0.6)}>
          {Array.from({ length: 10 }).map((_, i) => (
            <I.Person key={i} x={180 + i * 165} y={820} s={1.1} />
          ))}
        </g>
      </Stage>
      <Caption text="Not *forgotten*" at={0.3} out={oa - 0.3} size={96} top={60} />
      <Caption text="Every *20 July*: the oath" at={oa + 0.3} size={84} top={60} />
    </SceneFrame>
  );
};

export const V23Trousers: React.FC = () => {
  const t = useT();
  const bk = beat(23, "bunker");
  const endCard = timings.audioEnd - timings.scenes[22].start + 0.4;
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, endCard - 0.6, endCard, 1, 0) }}>
        <g opacity={lin(t, bk - 0.4, bk, 1, 0)}>
          <V.Trousers x={760} y={220} s={4.6} />
        </g>
        <g opacity={lin(t, bk, bk + 0.5)}>
          <path d="M0 330 L1920 330" />
          <J.Bunker x={710} y={260} s={5} />
        </g>
      </Stage>
      <Caption text="A *souvenir*" at={0.6} out={bk - 0.3} size={110} top={60} />
      <Caption text="*April 1945*: the bunker" at={bk + 0.2} out={endCard - 0.6} size={84} bottom={120} />
      <Appear at={endCard} style={{ left: 0, right: 0, top: 130, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white, letterSpacing: "0.2em" }}>NEXT</div>
      </Appear>
      <Appear at={endCard + 0.3} style={{ left: 560, top: 230, width: 800, height: 450 }}>
        <div style={{ width: 800, height: 450, border: `4px solid ${C.white}`, borderRadius: 16, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96, color: C.white, lineHeight: 1 }}>HITLER'S LAST DAYS</div>
          <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.red, marginTop: 12 }}>EXPLAINED</div>
        </div>
      </Appear>
    </SceneFrame>
  );
};
