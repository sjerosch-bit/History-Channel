import React from "react";
import { C, FONT } from "../ww1/theme";
import { Appear, Caption, SceneFrame, Stage } from "../ww1/kit";
import * as I from "../ww1/icons";
import * as J from "../ww2/icons2";
import { PLACES, WorldMap } from "../ww1/map";
import { Flash, Pin, ease, lin, useT, xy } from "../ww1/scenes";
import { Stamp } from "../ww2/scenes";
import { EndCard, endCardAt, makeBeat } from "../series/common";
import timings from "./timings.json";

const beat = makeBeat(timings);

const BEACHES: [string, readonly number[], string][] = [
  ["UTAH", PLACES.utah, C.white],
  ["OMAHA", PLACES.omaha, C.red],
  ["GOLD", PLACES.gold, C.white],
  ["JUNO", PLACES.juno, C.white],
  ["SWORD", PLACES.sword, C.white],
];

const Sea: React.FC<{ y?: number }> = ({ y = 620 }) => (
  <path d={`M0 ${y} Q240 ${y - 20} 480 ${y} T960 ${y} T1440 ${y} T1920 ${y}`} />
);

export const D01Rubber: React.FC = () => {
  const t = useT();
  const puff = 1 + 0.05 * Math.sin(t * 3);
  return (
    <SceneFrame>
      <Stage>
        <g transform={`translate(960 560) scale(${puff}) translate(-960 -560)`}>
          <I.Tank x={600} y={360} s={7} />
        </g>
      </Stage>
      <Stamp text="RUBBER" at={1} left={1240} top={240} size={100} />
    </SceneFrame>
  );
};

export const D02Birthday: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <I.Car x={-300 + t * 400} y={560} s={2.4} />
        <path d="M0 800 L1920 800" opacity={0.5} />
        <g opacity={lin(t, 1, 1.4)}>
          <I.Gift x={1380} y={480} s={2.4} color={C.red} />
        </g>
      </Stage>
    </SceneFrame>
  );
};

export const D03Letter: React.FC = () => {
  const t = useT();
  return (
    <SceneFrame>
      <Stage>
        <I.Paper x={710} y={160} s={5} p={ease(t, 0, 1.4)} />
        <I.Pen x={1060} y={220} s={2} opacity={lin(t, 0.6, 1)} />
      </Stage>
      <Caption text="In case it *failed*" at={1.2} size={84} bottom={90} />
    </SceneFrame>
  );
};

export const D04Title: React.FC = () => {
  const t = useT();
  const fc = beat(4, "forecast");
  const pr = beat(4, "paris_road");
  return (
    <SceneFrame>
      <Caption text="D-Day" size={220} top={210} />
      <Caption text="*Explained*" at={0.5} size={110} top={440} />
      <Caption text="6 June 1944" at={1.0} size={52} top={580} weight={500} />
      <Stage>
        <g opacity={lin(t, fc, fc + 0.5)}>
          <path d="M520 760 Q560 700 640 720 Q690 670 760 710 Q820 700 830 760 Q860 800 800 810 L540 810 Q480 800 520 760 Z" />
        </g>
        <g opacity={lin(t, pr, pr + 0.5)}>
          <path d="M1100 900 L1500 700" stroke={C.red} strokeWidth={12} />
          <text x={1520} y={700} fontFamily={FONT} fontWeight={700} fontSize={48} fill={C.white} stroke="none">PARIS</text>
        </g>
      </Stage>
    </SceneFrame>
  );
};

export const D05Deception: React.FC = () => {
  const t = useT();
  const ca = beat(5, "calais");
  const fa = beat(5, "fake_army");
  const ga = beat(5, "garbo");
  const st = beat(5, "stayed");
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="channelWide" strokes={{ Britain: C.white, France: C.white }}>
          {(proj) => {
            const [cx, cy] = xy(proj, PLACES.calais);
            const [kx, ky] = xy(proj, [1.0, 51.2]);
            return (
              <g>
                <g opacity={lin(t, ca, ca + 0.5)}>
                  <Pin x={cx} y={cy} t={t} r={12} />
                </g>
                <g opacity={lin(t, fa, fa + 0.5)}>
                  {[0, 1, 2].map((i) => (
                    <I.Tank key={i} x={kx - 260 + i * 90} y={ky - 160 + (i % 2) * 40} s={0.7} opacity={0.9} />
                  ))}
                </g>
                <g opacity={lin(t, st, st + 0.5)}>
                  {Array.from({ length: 6 }).map((_, i) => (
                    <J.Helmet key={i} x={cx - 40 + (i % 3) * 70} y={cy + 30 + Math.floor(i / 3) * 50} s={0.6} color={C.red} />
                  ))}
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Caption text="Where? *Calais?*" at={0.3} out={fa - 0.3} size={96} top={60} />
      <Caption text="A *fake* army" at={fa + 0.3} out={ga - 0.3} size={96} top={60} />
      <Caption text="Double agent *Garbo*" at={ga + 0.3} out={st - 0.3} size={84} top={60} />
      <Caption text="It *worked*" at={st + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const D06Tiger: React.FC = () => {
  const t = useT();
  const to = beat(6, "torpedo");
  const sv = beat(6, "seven_hundred");
  const se = beat(6, "secret");
  return (
    <SceneFrame>
      <Stage>
        <Sea y={600} />
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={lin(t, to + 1 + i * 0.6, to + 3 + i * 0.6, 1, 0.3)}>
            <J.LandingCraft x={300 + i * 480} y={520} s={2} />
          </g>
        ))}
        {[0, 1, 2].map((i) => (
          <g key={i} opacity={lin(t, to, to + 0.3)}>
            <I.Torpedo x={-200 + lin(t, to, to + 1.4 + i * 0.6, 0, 600 + i * 480)} y={700} s={1.2} color={C.red} />
            <Flash x={400 + i * 480} y={620} at={to + 1.4 + i * 0.6} t={t} s={1.2} />
          </g>
        ))}
      </Stage>
      <Caption text="Exercise Tiger, *April 1944*" at={0.4} out={sv - 0.3} size={84} top={60} />
      <Caption text="*700+* killed" at={sv + 0.2} size={110} top={60} />
      <Stamp text="SECRET" at={se + 0.2} left={1300} top={760} size={84} />
    </SceneFrame>
  );
};

export const D07Beaches: React.FC = () => {
  const t = useT();
  const fb = beat(7, "five_beaches");
  const fu = beat(7, "funnies");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, fu - 0.4, fu, 1, 0) }}>
        <WorldMap view="normandy" strokes={{ France: C.white }}>
          {(proj) => (
            <g>
              {BEACHES.map(([name, p, col], i) => {
                const [x, y] = xy(proj, p);
                return (
                  <g key={name} opacity={lin(t, fb + i * 0.5, fb + 0.4 + i * 0.5)}>
                    <path d={`M${x - 60} ${y} L${x + 60} ${y}`} stroke={col} strokeWidth={14} />
                    <text x={x} y={y - 40} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={44} fill={C.white} stroke="none">{name}</text>
                  </g>
                );
              })}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, fu, fu + 0.5) }}>
        <I.Tank x={220} y={420} s={3} />
        <path d="M220 600 L120 600 M180 560 L120 600 L180 640" stroke={C.red} strokeWidth={8} />
        <I.Tank x={780} y={420} s={3} />
        <path d="M720 440 L1100 440" strokeWidth={10} />
        <I.Tank x={1340} y={420} s={3} />
        <path d="M1300 640 Q1490 600 1680 640" stroke={C.white} />
      </Stage>
      <Caption text="Operation *Overlord*" at={0.3} out={fb - 0.3} size={96} top={60} />
      <Caption text="The *funnies*" at={fu + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const D08Wall: React.FC = () => {
  const t = useT();
  const ro = beat(8, "rommel");
  return (
    <SceneFrame>
      <Stage>
        <path d="M0 760 L1920 760" />
        {Array.from({ length: 10 }).map((_, i) => (
          <I.Cross key={i} x={80 + i * 185} y={790} s={0.9} />
        ))}
        {[300, 960, 1600].map((x, i) => (
          <J.Bunker key={i} x={x - 140} y={460} s={2.8} opacity={lin(t, 0.4 + i * 0.3, 0.8 + i * 0.3)} />
        ))}
      </Stage>
      <Caption text="The Atlantic *Wall*" at={0.3} out={ro - 0.3} size={110} top={60} />
      <Caption text="Erwin *Rommel*" at={ro + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const D09Weather: React.FC = () => {
  const t = useT();
  const wt = beat(9, "weather_turned");
  const sg = beat(9, "stagg");
  const go = beat(9, "go");
  return (
    <SceneFrame>
      <Stage>
        <I.Calendar x={160} y={300} s={3.4} />
        <text x={330} y={620} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={120} fill={t > go ? C.red : C.white} stroke="none">
          {t > go ? "6" : "5"}
        </text>
        <g opacity={lin(t, wt, wt + 0.5)}>
          <path d="M820 420 Q860 340 960 360 Q1020 280 1120 330 Q1220 320 1230 420 Q1270 480 1180 500 L860 500 Q780 490 820 420 Z" />
          {Array.from({ length: 8 }).map((_, i) => (
            <path key={i} d={`M${880 + i * 40} ${540 + ((t * 300 + i * 50) % 200)} l-14 40`} opacity={lin(t, sg + 2, sg + 3, 1, 0)} />
          ))}
        </g>
        <g opacity={lin(t, sg + 1.5, sg + 2.5)}>
          <circle cx={1500} cy={420} r={70} stroke={C.yellow} />
        </g>
      </Stage>
      <Caption text="*5 June*: storm" at={wt + 0.2} out={sg - 0.3} size={96} top={60} />
      <Caption text="James *Stagg*: a short break" at={sg + 0.2} out={go - 0.3} size={76} top={60} />
      <Caption text="*Go*" at={go + 0.2} size={140} top={60} />
    </SceneFrame>
  );
};

export const D10Luck: React.FC = () => {
  const t = useT();
  const dh = beat(10, "drove_home");
  const bd = beat(10, "birthday");
  return (
    <SceneFrame>
      <Stage>
        <g opacity={lin(t, dh - 0.3, dh, 1, 0)}>
          <path d="M820 420 Q860 340 960 360 Q1020 280 1120 330 Q1220 320 1230 420 Q1270 480 1180 500 L860 500 Q780 490 820 420 Z" />
          <I.Cross x={940} y={350} s={1.6} color={C.red} opacity={lin(t, 1, 1.5)} />
        </g>
        <g opacity={lin(t, dh, dh + 0.5)}>
          <path d="M0 820 L1920 820" opacity={0.5} />
          <I.Car x={lin(t, dh, dh + 6, 200, 1200)} y={600} s={2.4} />
        </g>
        <g opacity={lin(t, bd, bd + 0.5)}>
          <I.Gift x={1500} y={480} s={2.4} color={C.red} />
        </g>
      </Stage>
      <Caption text="No *Atlantic* forecasts" at={0.3} out={dh - 0.3} size={84} top={60} />
      <Caption text="Rommel goes *home*" at={dh + 0.2} out={bd - 0.3} size={96} top={60} />
      <Caption text="*6 June*: his wife's birthday" at={bd + 0.2} size={76} top={60} />
    </SceneFrame>
  );
};

export const D11Night: React.FC = () => {
  const t = useT();
  const pg = beat(11, "pegasus");
  const pt = beat(11, "paratroopers");
  const du = beat(11, "dummies");
  const st = beat(11, "steeple");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, pt - 0.3, pt, 1, 0) }}>
        <path d="M200 760 Q960 560 1720 760 M200 800 L1720 800" />
        <J.Plane x={-300 + lin(t, 0, 3, 0, 1300)} y={200 + lin(t, 0, 3, 0, 380)} s={2} />
      </Stage>
      <Stage style={{ opacity: lin(t, pt, pt + 0.5) * lin(t, st - 0.3, st, 1, 0) }}>
        {Array.from({ length: 12 }).map((_, i) => {
          const y = ((t - pt) * 110 + i * 90) % 900;
          return (
            <g key={i} transform={`translate(${120 + i * 145} ${y})`}>
              <path d="M0 40 Q40 0 80 40 Z" fill="rgba(242,242,242,0.2)" />
              <path d="M10 40 L40 90 L70 40" />
              <I.Person x={20} y={80} s={0.4} color={t > du && i % 3 === 0 ? C.red : C.white} />
            </g>
          );
        })}
      </Stage>
      <Stage style={{ opacity: lin(t, st, st + 0.5) }}>
        <path d="M860 1000 L860 520 L960 360 L1060 520 L1060 1000 Z M960 360 L960 220" />
        <path d="M960 260 Q1060 180 1160 260 Z" fill="rgba(242,242,242,0.2)" />
        <path d="M980 260 L1060 340 L1140 260" />
        <I.Person x={1020} y={320} s={0.8} />
      </Stage>
      <Caption text="*00:16*: Pegasus Bridge" at={pg - 0.4} out={pt - 0.3} size={96} top={60} />
      <Caption text="Paratroopers" at={pt + 0.3} out={du - 0.3} size={96} top={60} />
      <Caption text="And *dummies*" at={du + 0.3} out={st - 0.3} size={96} top={60} />
      <Caption text="Sainte-Mère-*Église*" at={st + 0.3} size={96} top={60} />
    </SceneFrame>
  );
};

export const D12Fleet: React.FC = () => {
  const t = useT();
  const hh = beat(12, "h_hour");
  return (
    <SceneFrame>
      <Stage>
        <Sea y={640} />
        {Array.from({ length: 24 }).map((_, i) => (
          <I.Ship key={i} x={60 + (i % 12) * 155} y={680 + Math.floor(i / 12) * 110} s={0.8} opacity={lin(t, 0.2 + i * 0.05, 0.5 + i * 0.05)} />
        ))}
        {Array.from({ length: 8 }).map((_, i) => (
          <J.Plane key={i} x={-200 + ((t * 200 + i * 260) % 2200)} y={120 + (i % 4) * 70} s={0.7} />
        ))}
      </Stage>
      <Caption text="*~7,000* ships" at={0.3} out={hh - 0.3} size={110} top={300} />
      <Caption text="*06:30*" at={hh + 0.2} size={150} top={300} />
    </SceneFrame>
  );
};

export const D13Omaha: React.FC = () => {
  const t = useT();
  const ju = beat(13, "juno_inland");
  const om = beat(13, "omaha");
  const mf = beat(13, "might_fail");
  const bl = beat(13, "bluffs");
  const ca = beat(13, "omaha_casualties");
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, om - 0.3, om, 1, 0) }}>
        <WorldMap view="normandy" strokes={{ France: C.white }}>
          {(proj) => (
            <g>
              {BEACHES.map(([name, p], i) => {
                const [x, y] = xy(proj, p);
                const ok = name === "UTAH" || (name === "JUNO" && t > ju);
                return (
                  <g key={i}>
                    <path d={`M${x - 60} ${y} L${x + 60} ${y}`} stroke={C.white} strokeWidth={14} />
                    {ok ? <path d={`M${x} ${y} L${x + (name === "JUNO" ? 20 : 0)} ${y + (name === "JUNO" ? 220 : 120)}`} strokeWidth={10} /> : null}
                    <text x={x} y={y - 40} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={40} fill={C.white} stroke="none">{name}</text>
                  </g>
                );
              })}
            </g>
          )}
        </WorldMap>
      </Stage>
      <Stage style={{ opacity: lin(t, om, om + 0.5) }}>
        <Sea y={700} />
        <path d="M0 760 L1920 760 M1300 760 L1500 420 L1920 380" />
        {Array.from({ length: 10 }).map((_, i) => (
          <I.Person key={i} x={200 + i * 110 + lin(t, bl, bl + 4, 0, i < 3 ? 380 : 0)} y={680 - lin(t, bl, bl + 4, 0, i < 3 ? 220 : 0)} s={0.8} color={t > mf && i >= 3 && i % 2 ? C.red : C.white} />
        ))}
        {[0, 1, 2].map((i) => (
          <Flash key={i} x={400 + i * 300} y={700} at={om + 1 + i * 0.8} t={t} s={1} />
        ))}
      </Stage>
      <Caption text="Utah · *Juno*" at={0.3} out={om - 0.3} size={110} top={60} />
      <Caption text="*Omaha*" at={om + 0.2} out={ca - 0.3} size={140} top={60} />
      <Caption text="*~2,400* casualties" at={ca + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const D14Asleep: React.FC = () => {
  const t = useT();
  const re = beat(14, "reserves");
  return (
    <SceneFrame>
      <Stage>
        <I.Bed x={320} y={360} s={6} />
        <text x={760} y={480} fontFamily={FONT} fontWeight={700} fontSize={90} fill={C.white} stroke="none" opacity={lin(t, 0.6, 1)}>
          Z z z
        </text>
        <g opacity={lin(t, re, re + 0.5)}>
          {[0, 1, 2].map((i) => (
            <I.Tank key={i} x={1180 + (i % 2) * 120} y={460 + i * 150} s={1.6} />
          ))}
          <I.Clock x={1580} y={200} s={1.8} hour={Math.floor(lin(t, re, re + 6, 6, 14))} minute={0} color={C.red} />
        </g>
      </Stage>
      <Caption text="Hitler is *asleep*" at={0.3} out={re - 0.3} size={110} top={60} />
      <Caption text="Tanks *waiting*" at={re + 0.3} size={110} top={60} />
    </SceneFrame>
  );
};

export const D15Nightfall: React.FC = () => {
  const t = useT();
  const ki = beat(15, "killed");
  const ca = beat(15, "caen");
  const n = Math.round(lin(t, 0.2, 3, 0, 156000));
  return (
    <SceneFrame>
      <Stage>
        <WorldMap view="normandy" strokes={{ France: C.white }}>
          {(proj) => {
            const [cx, cy] = xy(proj, PLACES.caen);
            return (
              <g>
                {BEACHES.map(([, p], i) => {
                  const [x, y] = xy(proj, p);
                  return <ellipse key={i} cx={x} cy={y + 60} rx={110} ry={70} fill="rgba(242,242,242,0.2)" />;
                })}
                <g opacity={lin(t, ca, ca + 0.5)}>
                  <Pin x={cx} y={cy} t={t} r={12} />
                  <I.Cross x={cx - 40} y={cy - 120} s={0.8} color={C.red} />
                </g>
              </g>
            );
          }}
        </WorldMap>
      </Stage>
      <Appear at={0.2} out={ki - 0.3} style={{ left: 0, right: 0, top: 60, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 130, color: C.white }}>{n.toLocaleString("en-GB")}</div>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: 52, color: C.white }}>LANDED</div>
      </Appear>
      <Caption text="*~4,400* killed" at={ki + 0.2} out={ca - 0.3} size={110} top={60} />
      <Caption text="Caen: *not yet*" at={ca + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const D16Mulberry: React.FC = () => {
  const t = useT();
  const eh = beat(16, "eight_hundred");
  return (
    <SceneFrame>
      <Stage>
        <Sea y={640} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} x={lin(t, 0.4 + i * 0.4, 3 + i * 0.4, -300, 260 + i * 260)} y={600} width={220} height={60} fill="rgba(242,242,242,0.25)" />
        ))}
        <path d="M260 630 L1560 630" strokeWidth={6} opacity={lin(t, 3.5, 4)} />
        <g opacity={lin(t, eh, eh + 0.5)}>
          {Array.from({ length: 16 }).map((_, i) => (
            <I.Person key={i} x={160 + i * 100} y={800} s={0.8} />
          ))}
        </g>
      </Stage>
      <Caption text="*Mulberry* harbours" at={0.3} out={eh - 0.3} size={110} top={60} />
      <Caption text="*800,000+* men" at={eh + 0.2} size={110} top={60} />
    </SceneFrame>
  );
};

export const D17Note: React.FC = () => {
  const t = useT();
  const bl = beat(17, "blame");
  const nn = beat(17, "never_needed");
  const dw = beat(17, "dated_wrong");
  return (
    <SceneFrame>
      <Stage>
        <I.Paper x={660} y={140} s={6} />
        <g opacity={lin(t, dw, dw + 0.4)}>
          <text x={900} y={340} fontFamily={FONT} fontWeight={700} fontSize={60} fill={C.red} stroke="none">JULY 5</text>
          <path d="M890 350 L1080 290" stroke={C.red} strokeWidth={6} />
        </g>
      </Stage>
      <Appear at={bl - 0.2} out={nn - 0.2} style={{ left: 0, right: 0, bottom: 120, textAlign: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 700, fontSize: 72, color: C.white }}>
          "THE BLAME IS <span style={{ color: C.red }}>MINE ALONE</span>"
        </div>
      </Appear>
      <Stamp text="NEVER SENT" at={nn + 0.2} left={1240} top={700} size={84} />
    </SceneFrame>
  );
};

export const D18Cemetery: React.FC = () => {
  const t = useT();
  const re = beat(18, "remember");
  return (
    <SceneFrame>
      <Stage>
        {Array.from({ length: 48 }).map((_, i) => (
          <I.Grave key={i} x={80 + (i % 16) * 112} y={400 + Math.floor(i / 16) * 180} s={0.8} opacity={lin(t, 0.2 + i * 0.04, 0.5 + i * 0.04)} />
        ))}
        <g opacity={lin(t, re, re + 0.6)}>
          <J.Candle x={900} y={140} s={1.6} color={C.yellow} />
        </g>
      </Stage>
      <Caption text="*9,000+* American graves" at={0.3} out={re - 0.3} size={96} top={60} />
      <Caption text="Every *6 June*" at={re + 0.2} size={96} top={60} />
    </SceneFrame>
  );
};

export const D19Steeple: React.FC = () => {
  const t = useT();
  const dc = beat(19, "dummy_chute");
  const end = endCardAt(timings);
  return (
    <SceneFrame>
      <Stage style={{ opacity: lin(t, end - 0.6, end, 1, 0) }}>
        <path d="M860 1000 L860 520 L960 360 L1060 520 L1060 1000 Z M960 360 L960 220" />
        <path d="M960 260 Q1060 180 1160 260 Z" fill="rgba(242,242,242,0.2)" />
        <path d="M980 260 L1060 340 L1140 260" />
        <I.Person x={1020} y={320} s={0.8} color={t > dc ? C.red : C.white} />
      </Stage>
      <Caption text="He *survived*" at={0.6} out={dc - 0.3} size={110} top={60} />
      <Caption text="The dummy still *hangs there*" at={dc + 0.2} out={end - 0.6} size={84} top={60} />
      <EndCard at={end} title="The Liberation of France" />
    </SceneFrame>
  );
};

export const DDAY_SCENES = [
  { name: "Hook: rubber army", Component: D01Rubber },
  { name: "Hook: birthday", Component: D02Birthday },
  { name: "Hook: letter", Component: D03Letter },
  { name: "Title", Component: D04Title },
  { name: "Deception", Component: D05Deception },
  { name: "Exercise Tiger", Component: D06Tiger },
  { name: "Five beaches", Component: D07Beaches },
  { name: "Atlantic Wall", Component: D08Wall },
  { name: "Weather", Component: D09Weather },
  { name: "Rommel goes home", Component: D10Luck },
  { name: "The night", Component: D11Night },
  { name: "The fleet", Component: D12Fleet },
  { name: "Omaha", Component: D13Omaha },
  { name: "Hitler asleep", Component: D14Asleep },
  { name: "Nightfall", Component: D15Nightfall },
  { name: "Mulberry", Component: D16Mulberry },
  { name: "Eisenhower's note", Component: D17Note },
  { name: "Cemetery", Component: D18Cemetery },
  { name: "Steeple + end screen", Component: D19Steeple },
];

