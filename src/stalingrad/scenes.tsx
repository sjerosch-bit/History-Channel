import React from "react";
import { C, FONT, RED_GLOW } from "../ww1/theme";
import { Appear, Caption, DrawPath, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, Snow, arc, ease, lin, useT, xy } from "../ww1/scenes";
import { Stamp } from "../ww2/scenes";
import { EndCard, endCardAt, makeBeat } from "../series/common";
import timings from "./timings.json";

const beat = makeBeat(timings);

/** A row of ruined buildings (broken skyline). */
const Ruins: React.FC<{ y?: number; opacity?: number }> = ({ y = 520, opacity = 0.8 }) => (
  <g opacity={opacity}>
    <path d={`M0 ${y + 300} L180 ${y + 300} L180 ${y + 80} L230 ${y + 40} L260 ${y + 120} L320 ${y + 60} L320 ${y + 300} L520 ${y + 300} L520 ${y + 140} L600 ${y + 100} L640 ${y + 180} L700 ${y + 120} L700 ${y + 300} L960 ${y + 300} L960 ${y + 30} L1010 ${y + 90} L1060 ${y + 20} L1060 ${y + 300} L1300 ${y + 300} L1300 ${y + 160} L1380 ${y + 110} L1420 ${y + 200} L1420 ${y + 300} L1640 ${y + 300} L1640 ${y + 70} L1700 ${y + 130} L1760 ${y + 60} L1760 ${y + 300} L1920 ${y + 300}`} />
    {Array.from({ length: 14 }).map((_, i) => (
      <rect key={i} x={200 + (i % 7) * 230} y={y + 180 + Math.floor(i / 7) * 60} width={26} height={30} opacity={0.5} />
    ))}
  </g>
);

export const S01Name: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <Ruins y={400} opacity={lin(t, 0.2, 1)} />
      </Stage>
      <Caption text="Stalin*grad*" at={0.4} size={160} top={180} />
    </SceneFrame>
  );
};

export const S02House: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <rect x={660} y={240} width={600} height={620} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={710 + (i % 4) * 140} y={290 + Math.floor(i / 4) * 180} width={80} height={100} opacity={0.7} />
        ))}
        <I.Wire x={480} y={760} s={1.4} />
        <I.Wire x={1300} y={760} s={1.4} />
        <Flash x={560} y={500} at={1.4} t={t} s={1} />
        <Flash x={1360} y={420} at={2.2} t={t} s={1} />
      </Stage>
      <Caption text="*2* months" at={1.0} size={96} bottom={110} />
    </SceneFrame>
  );
};

export const S03Promoted: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <I.Head x={760} y={300} s={4} />
        <g opacity={lin(t, 0.6, 1)} style={{ filter: RED_GLOW }}>
          <path d="M800 260 L960 180 L1120 260" stroke={C.red} strokeWidth={14} />
          <path d="M840 220 L960 150 L1080 220" stroke={C.red} strokeWidth={14} />
        </g>
      </Stage>
      <Caption text="Field *marshal*" at={1.0} size={96} bottom={110} />
    </SceneFrame>
  );
};

export const S04Title: React.FC = () => {
  const t = useT();
  const st = beat(4, "street");
  const sw = beat(4, "stopped_winning");
  return (
    <SceneFrame>
      <Caption text="The Battle of Stalingrad" size={140} top={250} />
      <Caption text="*Explained*" at={0.5} size={110} top={420} />
      <Caption text="1942 – 1943" at={1.0} size={52} top={560} weight={500} />
      <Stage>
        <g opacity={lin(t, st, st + 0.5)}>
          <Ruins y={640} opacity={0.5} />
        </g>
        <g opacity={lin(t, sw, sw + 0.5)}>
          <path d="M1500 700 L1500 980" stroke={C.red} strokeWidth={10} />
          <path d="M1380 840 L1500 840 M1460 800 L1500 840 L1460 880" strokeWidth={10} />
        </g>
      </Stage>
    </SceneFrame>
  );
};

export const S05Oil: React.FC = () => {
  const t = useT();
  const oil = beat(5, "oil");
  const fl = beat(5, "flank");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="caseBlue" strokes={{ USSR: C.white }}>
          {(proj) => {
            const [sx, sy] = xy(proj, PLACES.stalingrad);
            return (
              <g>
                <DrawPath d={arc(proj, [32, 48.5], PLACES.grozny, 0.12)} p={ease(t, 0.6, oil + 1.5)} stroke={C.red} strokeWidth={16} />
                <g opacity={lin(t, oil, oil + 0.5)}>
                  {[PLACES.maykop, PLACES.grozny, [49.9, 40.4] as const].map((p, i) => {
                    const [x, y] = xy(proj, p);
                    return <rect key={i} x={x - 16} y={y - 30} width={32} height={44} rx={6} fill="rgba(245,197,66,0.6)" stroke={C.yellow} />;
                  })}
                </g>
                <g opacity={lin(t, fl, fl + 0.5)}>
                  <DrawPath d={arc(proj, [36, 50], PLACES.stalingrad, -0.1)} p={ease(t, fl, fl + 1.5)} strokeWidth={10} />
                  <Pin x={sx} y={sy} t={t} r={10} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Summer *1942*" at={0.3} out={oil - 0.3} size={96} top={60} />
      <Caption text="The prize: *oil*" at={oil + 0.2} out={fl - 0.3} size={96} top={60} />
      <Caption text="Stalingrad: just the *flank*" at={fl + 0.3} size={76} top={60} />
    </SceneFrame>
  );
};

export const S06Pride: React.FC = () => {
  const t = useT();
  const st = beat(6, "stalin");
  const no = beat(6, "not_one_step");
  return (
    <SceneFrame>
      <Stage>
        <I.Head x={360} y={380} s={3} />
        <I.Head x={1260} y={380} s={3} color={C.red} opacity={lin(t, st, st + 0.5)} />
        <path d="M720 520 L1200 520" strokeDasharray="20 16" opacity={lin(t, st, st + 0.5)} />
      </Stage>
      <Caption text="A matter of *pride*" at={0.4} out={no - 0.3} size={96} top={60} />
      <Caption text={'"Not one step *back*"'} at={no + 0.2} size={110} top={60} />
      <Appear at={no + 0.6} style={{ left: 0, right: 0, bottom: 110, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 48, color: C.white }}>ORDER No. 227 · JULY 1942</div>
      </Appear>
    </SceneFrame>
  );
};

export const S07Bombing: React.FC = () => {
  const t = useT();
  const rb = beat(7, "rubble");
  const tv = beat(7, "tanks_volga");
  const wo = beat(7, "women");
  const pa = beat(7, "paulus");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, tv - 0.4, tv, 1, 0) }}>
        {Array.from({ length: 6 }).map((_, i) => (
          <J.Plane key={i} x={-300 + ((t * 260 + i * 330) % 2300)} y={120 + (i % 3) * 80} s={1} />
        ))}
        <J.City x={260} y={440} s={6} opacity={lin(t, rb, rb + 1, 1, 0.2)} />
        <Ruins y={480} opacity={lin(t, rb, rb + 1)} />
        {[0, 1, 2, 3, 4].map((i) => (
          <Flash key={i} x={300 + i * 330} y={720} at={1 + i * 0.7} t={t} s={1.4} />
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, tv, tv + 0.5) * lin(t, pa - 0.4, pa, 1, 0) }}>
        <path d="M0 640 Q480 600 960 640 T1920 640" stroke={C.white} />
        {[0, 1, 2].map((i) => (
          <I.Tank key={i} x={120 + i * 260 + lin(t, tv, wo + 3, 0, 300)} y={680} s={1.6} />
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={lin(t, wo, wo + 0.5)}>
            <I.Person x={1360 + i * 150} y={700} s={1.4} color={C.red} />
            <path d={`M${1400 + i * 150} 700 L${1340 + i * 150} 640`} stroke={C.red} strokeWidth={8} />
          </g>
        ))}
      </Stage>
      <Stage style={{ opacity: lin(t, pa, pa + 0.5) }}>
        <Ruins y={420} opacity={0.5} />
        {Array.from({ length: 10 }).map((_, i) => (
          <J.Helmet key={i} x={100 + i * 170} y={820} s={1} />
        ))}
      </Stage>
      <Caption text="*23 August 1942*" at={0.3} out={tv - 0.3} size={96} top={60} />
      <Caption text="Young women at the *guns*" at={wo + 0.3} out={pa - 0.3} size={76} top={60} />
      <Caption text="The Sixth Army: *Paulus*" at={pa + 0.3} size={84} top={60} />
    </SceneFrame>
  );
};

export const S08RatWar: React.FC = () => {
  const t = useT();
  const ru = beat(8, "ruins");
  const rw = beat(8, "rat_war");
  return (
    <SceneFrame>
      <Stage>
        <Ruins y={300} />
        <g opacity={lin(t, 0.4, 0.8) * lin(t, ru - 0.3, ru, 1, 0.3)}>
          <I.Tank x={760} y={680} s={2.2} />
          <I.Cross x={820} y={640} s={1.8} color={C.red} opacity={lin(t, 1.2, 1.5)} />
        </g>
        <g opacity={lin(t, rw, rw + 0.5)}>
          <I.Rat x={1300} y={860} s={1.6} color={C.red} />
        </g>
      </Stage>
      <Caption text="Tanks *useless*" at={0.4} out={ru - 0.3} size={96} top={60} />
      <Caption text="Cellars · sewers · *factories*" at={ru + 0.2} out={rw - 0.3} size={76} top={60} />
      <Caption text="The *rat* war" at={rw + 0.2} size={120} top={60} />
    </SceneFrame>
  );
};

export const S09Hug: React.FC = () => {
  const t = useT();
  const cl = beat(9, "close");
  const bo = beat(9, "bomb_own");
  const gap = lin(t, cl, cl + 2, 700, 140);
  return (
    <SceneFrame>
      <Stage>
        <I.Person x={960 - gap / 2 - 100} y={560} s={2.2} color={C.red} />
        <J.Helmet x={960 + gap / 2} y={600} s={1.6} />
        <I.Person x={960 + gap / 2} y={660} s={1.6} />
        <g opacity={lin(t, bo, bo + 0.5)}>
          <J.Plane x={760} y={140} s={2.2} />
          <I.Cross x={860} y={150} s={1.6} color={C.red} />
        </g>
      </Stage>
      <Caption text="Vasily *Chuikov*" at={0.3} out={cl - 0.3} size={96} top={60} />
      <Caption text="Stay *close*" at={cl + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const S10Snipers: React.FC = () => {
  const t = useT();
  const za = beat(10, "zaitsev");
  const th = beat(10, "two_hundred");
  const fe = beat(10, "fear");
  return (
    <SceneFrame>
      <Stage>
        <Ruins y={320} opacity={0.6} />
        <g opacity={lin(t, za, za + 0.5)}>
          <circle cx={960} cy={520} r={200} />
          <path d="M760 520 L1160 520 M960 320 L960 720" />
          <circle cx={960} cy={520} r={8} fill={C.red} stroke={C.red} />
        </g>
        <g opacity={lin(t, fe, fe + 0.5)}>
          {[[300, 480], [620, 560], [1400, 500], [1700, 600]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={10} fill={C.red} stroke="none" opacity={Math.sin(t * 6 + i) > 0 ? 1 : 0.2} />
          ))}
        </g>
      </Stage>
      <Caption text="A war of *snipers*" at={0.3} out={za - 0.2} size={96} top={60} />
      <Caption text="Vasily *Zaitsev*" at={za + 0.3} out={th - 0.2} size={96} top={60} />
      <Caption text="*200+* kills" at={th + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const S11Pavlov: React.FC = () => {
  const t = useT();
  const pv = beat(11, "pavlov");
  const mi = beat(11, "mines");
  const tm = beat(11, "two_months");
  const day = Math.min(60, Math.round(lin(t, tm, tm + 2.5, 1, 60)));
  return (
    <SceneFrame>
      <Stage>
        <rect x={660} y={240} width={600} height={620} />
        {Array.from({ length: 12 }).map((_, i) => (
          <rect key={i} x={710 + (i % 4) * 140} y={290 + Math.floor(i / 4) * 180} width={80} height={100} opacity={0.7} />
        ))}
        <g opacity={lin(t, mi, mi + 0.5)}>
          <I.Wire x={420} y={760} s={1.6} />
          <I.Wire x={1320} y={760} s={1.6} />
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <circle key={i} cx={300 + i * 280 + (i > 2 ? 300 : 0)} cy={960} r={14} fill={C.red} stroke="none" />
          ))}
        </g>
        {[0, 1, 2, 3].map((i) => (
          <Flash key={i} x={i % 2 ? 1400 : 520} y={400 + i * 90} at={tm + i * 0.9} t={t} s={1} />
        ))}
      </Stage>
      <Caption text="Sergeant Yakov *Pavlov*" at={pv + 0.2} out={tm - 0.3} size={84} top={60} />
      <Appear at={tm} style={{ left: 0, right: 0, bottom: 40, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 96, color: C.white }}>
          DAY <span style={{ color: C.red }}>{day}</span>
        </div>
      </Appear>
    </SceneFrame>
  );
};

export const S12Volga: React.FC = () => {
  const t = useT();
  const pi = beat(12, "pinned");
  const bo = beat(12, "boats");
  return (
    <SceneFrame>
      <Stage>
        <rect x={0} y={0} width={1300} height={1080} fill={`rgba(242,242,242,${0.06 + lin(t, 0, pi, 0, 0.1)})`} stroke="none" />
        <path d="M1300 0 L1300 1080" strokeDasharray="20 14" />
        <path d="M1330 0 L1360 1080" stroke={C.red} strokeWidth={30} opacity={0.6} />
        <path d="M1480 0 Q1440 540 1500 1080 M1700 0 Q1660 540 1720 1080" opacity={0.6} />
        <g opacity={lin(t, bo, bo + 0.5)}>
          {[0, 1, 2].map((i) => (
            <J.Boat key={i} x={1780 - ((t - bo) * 90 + i * 140) % 400} y={300 + i * 220} s={0.8} />
          ))}
        </g>
      </Stage>
      <Caption text="*90%* German" at={0.3} out={pi - 0.2} size={110} top={60} align="left" left={120} />
      <Caption text="The *Volga*" at={pi + 0.3} size={110} top={60} align="left" left={120} />
    </SceneFrame>
  );
};

export const S13Uranus: React.FC = () => {
  const t = useT();
  const ur = beat(13, "uranus");
  const ro = beat(13, "romanian");
  const me = beat(13, "met");
  const su = beat(13, "surrounded");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="volga">
          {(proj) => {
            const [sx, sy] = xy(proj, PLACES.stalingrad);
            const [kx, ky] = xy(proj, PLACES.kalach);
            return (
              <g>
                <circle cx={sx} cy={sy} r={30} fill={C.white} stroke="none" />
                <g opacity={lin(t, ro, ro + 0.5)}>
                  <path d={`M${kx - 260} ${ky - 260} L${kx + 200} ${ky - 300}`} strokeWidth={10} strokeDasharray="14 12" />
                  <path d={`M${kx - 100} ${ky + 300} L${sx + 120} ${sy + 320}`} strokeWidth={10} strokeDasharray="14 12" />
                </g>
                <DrawPath d={`M${kx + 40} ${ky - 520} Q${kx - 120} ${ky - 200} ${kx} ${ky}`} p={ease(t, ur, me)} stroke={C.red} strokeWidth={22} />
                <DrawPath d={`M${sx + 160} ${sy + 520} Q${kx + 60} ${ky + 260} ${kx} ${ky}`} p={ease(t, ur + 0.4, me)} stroke={C.red} strokeWidth={22} />
                <g opacity={lin(t, me, me + 0.5)}>
                  <ellipse cx={(sx + kx) / 2} cy={sy} rx={Math.abs(sx - kx) / 2 + 120} ry={200} stroke={C.red} strokeWidth={10} strokeDasharray="22 14" />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Operation *Uranus*" at={ur} out={su - 0.3} size={96} top={60} />
      <Caption text="*250,000+* trapped" at={su + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const S14Airlift: React.FC = () => {
  const t = useT();
  const go = beat(14, "goring");
  const nc = beat(14, "never_close");
  const re = beat(14, "relief");
  return (
    <SceneFrame>
      <Stage>
        <circle cx={1300} cy={560} r={260} stroke={C.red} strokeWidth={8} strokeDasharray="22 14" />
        {Array.from({ length: 4 }).map((_, i) => {
          const p = ((t * 0.25 + i / 4) % 1);
          const crashed = t > nc && i % 2 === 0;
          return crashed ? null : <J.Plane key={i} x={-200 + p * 1400} y={200 + i * 60} s={1} opacity={lin(t, go, go + 0.5)} />;
        })}
        <g opacity={lin(t, re, re + 0.5)}>
          <path d={`M60 900 L${ease(t, re, re + 3, 60, 700)} 760`} strokeWidth={14} />
          <path d="M700 760 L620 700" stroke={C.red} strokeWidth={8} opacity={lin(t, re + 3.2, re + 3.6)} />
        </g>
      </Stage>
      <Caption text="Hitler: *no breakout*" at={0.3} out={go - 0.3} size={96} top={60} />
      <Caption text="Göring's *promise*" at={go + 0.3} out={re - 0.3} size={96} top={60} />
      <Caption text="Relief: *30 miles* short" at={re + 1} size={84} top={60} />
    </SceneFrame>
  );
};

export const S15Winter: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <Snow t={t} count={70} />
        <Ruins y={420} opacity={0.6} />
        {Array.from({ length: 8 }).map((_, i) => (
          <J.Helmet key={i} x={160 + i * 210} y={870} s={0.9} opacity={0.6} />
        ))}
      </Stage>
      <Caption text="*−30°C*" at={0.4} size={150} top={180} />
    </SceneFrame>
  );
};

export const S16Surrender: React.FC = () => {
  const t = useT();
  const pr = beat(16, "promoted");
  const ns = beat(16, "never_surrendered");
  const su = beat(16, "surrendered");
  const lt = beat(16, "last_troops");
  return (
    <SceneFrame>
      <Stage>
        <I.Head x={760} y={280} s={4} opacity={lin(t, su - 0.3, su, 1, 0.3)} />
        <g opacity={lin(t, pr, pr + 0.5) * lin(t, su - 0.3, su, 1, 0)} style={{ filter: RED_GLOW }}>
          <path d="M800 260 L960 180 L1120 260" stroke={C.red} strokeWidth={14} />
          <path d="M840 220 L960 150 L1080 220" stroke={C.red} strokeWidth={14} />
        </g>
        <g opacity={lin(t, su, su + 0.5)}>
          <I.Flag x={1160} y={260} s={3} />
        </g>
      </Stage>
      <Caption text="*30 Jan 1943*: field marshal" at={pr + 0.2} out={ns + 2} size={76} top={60} />
      <Stamp text="SURRENDERED" at={su + 0.2} left={260} top={760} size={90} />
      <Caption text="*2 Feb 1943*" at={lt + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const S17Prisoners: React.FC = () => {
  const t = useT();
  const ft = beat(17, "five_thousand");
  const n = 60;
  return (
    <SceneFrame>
      <Stage>
        <Snow t={t} count={30} opacity={0.4} />
        {Array.from({ length: n }).map((_, i) => {
          const home = i < 4;
          return (
            <I.Person
              key={i}
              x={100 + (i % 20) * 88}
              y={420 + Math.floor(i / 20) * 170}
              s={0.9}
              opacity={t > ft ? (home ? 1 : 0.15) : lin(t, 0.2 + i * 0.02, 0.5 + i * 0.02)}
              color={home && t > ft ? C.red : C.white}
            />
          );
        })}
      </Stage>
      <Caption text="*91,000* prisoners" at={0.3} out={ft - 0.3} size={110} top={60} />
      <Caption text="About *5,000* came home" at={ft + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const S18Cost: React.FC = () => {
  const t = useT();
  const mo = beat(18, "mourning");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, mo - 0.3, mo, 1, 0.15)}>
          {Array.from({ length: 30 }).map((_, i) => (
            <I.Grave key={i} x={120 + (i % 15) * 112} y={460 + Math.floor(i / 15) * 200} s={0.9} opacity={lin(t, 0.2 + i * 0.05, 0.5 + i * 0.05)} />
          ))}
        </g>
        <g opacity={lin(t, mo, mo + 0.5)}>
          <J.RadioMast x={810} y={360} s={3} />
        </g>
      </Stage>
      <Caption text="Close to *2 million*" at={0.3} out={mo - 0.3} size={110} top={60} />
      <Caption text="Germany *mourns*" at={mo + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const S19West: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="caseBlue" strokes={{ USSR: C.white, Germany: C.white }}>
          {(proj) => <DrawPath d={arc(proj, PLACES.stalingrad, PLACES.berlin, -0.12)} p={ease(t, 0.3, 4)} stroke={C.red} strokeWidth={18} />}
        </WorldMap>
      </Stage>
      <Caption text="→ *Berlin*" at={2} size={110} top={60} />
    </SceneFrame>
  );
};

export const S20Statue: React.FC = () => {
  const t = useT();
  const vg = beat(20, "volgograd");
  const sa = beat(20, "statue");
  const ta = beat(20, "tallest");
  return (
    <SceneFrame>
      <Stage>
        <path d="M200 960 Q960 700 1720 960" />
        <g opacity={lin(t, sa, sa + 0.6)}>
          <path d="M960 760 L960 380 M960 420 L860 260 M860 260 L760 110 M960 420 L1080 360 M940 760 L900 900 M980 760 L1020 900" strokeWidth={10} />
          <circle cx={960} cy={340} r={36} />
          <path d="M760 110 L700 20" stroke={C.red} strokeWidth={12} style={{ filter: RED_GLOW }} />
          <path d="M960 460 Q1100 520 1180 640" opacity={0.7} />
        </g>
      </Stage>
      <Caption text="Today: *Volgograd*" at={vg + 0.2} out={sa - 0.3} size={110} top={60} />
      <Caption text="The Motherland *Calls*" at={sa + 0.4} out={ta - 0.2} size={96} top={60} align="left" left={100} />
      <Caption text="Tallest statue, *1967*" at={ta + 0.2} size={84} top={60} align="left" left={100} />
    </SceneFrame>
  );
};

export const S21Nuremberg: React.FC = () => {
  const t = useT();
  const nu = beat(21, "nuremberg");
  const sf = beat(21, "second_front");
  const end = endCardAt(timings);
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, end - 0.6, end, 1, 0) }}>
        <g opacity={lin(t, nu - 0.3, nu, 1, 0) }>
          <I.Head x={760} y={280} s={4} />
          <I.Wire x={1300} y={500} s={2} />
        </g>
        <g opacity={lin(t, nu, nu + 0.5) * lin(t, sf - 0.3, sf, 1, 0)}>
          <I.Palace x={560} y={200} s={8} />
          <I.Person x={900} y={640} s={1.8} color={C.red} />
        </g>
        <g opacity={lin(t, sf, sf + 0.5)}>
          {[0, 1, 2].map((i) => (
            <J.LandingCraft key={i} x={300 + i * 420 + lin(t, sf, sf + 6, 0, 200)} y={560 + (i % 2) * 80} s={2} />
          ))}
        </g>
      </Stage>
      <Caption text="Prisoner *Paulus*" at={0.4} out={nu - 0.3} size={96} top={60} />
      <Caption text="Nuremberg, *1946*: witness" at={nu + 0.3} out={sf - 0.3} size={84} top={60} />
      <EndCard at={end} title="D-Day" />
    </SceneFrame>
  );
};

export const STALINGRAD_SCENES = [
  { name: "Hook: the name", Component: S01Name },
  { name: "Hook: Pavlov's House", Component: S02House },
  { name: "Hook: promoted", Component: S03Promoted },
  { name: "Title", Component: S04Title },
  { name: "Not the main target", Component: S05Oil },
  { name: "Pride", Component: S06Pride },
  { name: "23 August", Component: S07Bombing },
  { name: "The rat war", Component: S08RatWar },
  { name: "Hug the enemy", Component: S09Hug },
  { name: "Snipers", Component: S10Snipers },
  { name: "Pavlov's House", Component: S11Pavlov },
  { name: "The Volga", Component: S12Volga },
  { name: "Operation Uranus", Component: S13Uranus },
  { name: "The airlift", Component: S14Airlift },
  { name: "Winter", Component: S15Winter },
  { name: "Surrender", Component: S16Surrender },
  { name: "Prisoners", Component: S17Prisoners },
  { name: "The cost", Component: S18Cost },
  { name: "West to Berlin", Component: S19West },
  { name: "The statue", Component: S20Statue },
  { name: "Nuremberg + end screen", Component: S21Nuremberg },
];

