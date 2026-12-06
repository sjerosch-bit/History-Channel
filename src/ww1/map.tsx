import React, { useMemo } from "react";
import { geoMercator, geoPath, type GeoProjection } from "d3-geo";
import { feature } from "topojson-client";
import type { Feature, FeatureCollection, Geometry } from "geojson";
import world from "world-atlas/countries-50m.json";
import { C } from "./theme";

type Country = Feature<Geometry, { name: string }>;

const topo = world as unknown as Parameters<typeof feature>[0];
const ALL = (
  feature(topo, (world as { objects: { countries: Parameters<typeof feature>[1] } }).objects.countries) as unknown as FeatureCollection<Geometry, { name: string }>
).features as Country[];

/**
 * Today's borders, grouped to approximate the 1914 powers. Austria-Hungary and
 * the Russian Empire are shown as groups of modern countries.
 */
export const GROUPS: Record<string, string[]> = {
  "Austria-Hungary": ["Austria", "Hungary", "Czechia", "Slovakia", "Slovenia", "Croatia", "Bosnia and Herz."],
  Russia: ["Russia", "Belarus", "Ukraine", "Lithuania", "Latvia", "Estonia", "Finland", "Poland"],
  Germany: ["Germany"],
  France: ["France"],
  Britain: ["United Kingdom"],
  Serbia: ["Serbia"],
  Belgium: ["Belgium"],
  Netherlands: ["Netherlands"],
  USA: ["United States of America"],
  Mexico: ["Mexico"],
  Ottoman: ["Turkey"],
  // World War Two groupings (modern borders approximating 1939)
  USSR: ["Russia", "Belarus", "Ukraine", "Lithuania", "Latvia", "Estonia", "Moldova"],
  Poland: ["Poland"],
  Czechoslovakia: ["Czechia", "Slovakia"],
  Austria: ["Austria"],
  Japan: ["Japan"],
  Italy: ["Italy"],
  // Cold War
  EasternBloc: ["Poland", "Czechia", "Slovakia", "Hungary", "Romania", "Bulgaria"],
  China: ["China"],
  NorthKorea: ["North Korea"],
  SouthKorea: ["South Korea"],
  Cuba: ["Cuba"],
  Afghanistan: ["Afghanistan"],
  Vietnam: ["Vietnam"],
};

const namesOf = (group: string) => GROUPS[group] ?? [group];

/** Long/lat bounds for the views we use. */
export const VIEWS = {
  europe: [[-11, 35], [42, 62]] as [[number, number], [number, number]],
  west: [[-6, 46.5], [12, 53.5]] as [[number, number], [number, number]],
  balkans: [[12, 41], [24, 47.5]] as [[number, number], [number, number]],
  atlantic: [[-125, 14], [32, 62]] as [[number, number], [number, number]],
  europeWide: [[-11, 36], [52, 63]] as [[number, number], [number, number]],
  central: [[4, 45.5], [26, 55.5]] as [[number, number], [number, number]],
  channel: [[-6, 48.5], [8, 53.6]] as [[number, number], [number, number]],
  korea: [[120, 33], [134, 43.5]] as [[number, number], [number, number]],
  caribbean: [[-92, 18], [-72, 31.5]] as [[number, number], [number, number]],
  asia: [[60, 5], [145, 55]] as [[number, number], [number, number]],
  eurasia: [[-12, 20], [100, 66]] as [[number, number], [number, number]],
  caseBlue: [[22, 38], [54, 56]] as [[number, number], [number, number]],
  volga: [[40.5, 46.8], [47.5, 50.6]] as [[number, number], [number, number]],
  normandy: [[-2.2, 48.75], [0.9, 49.85]] as [[number, number], [number, number]],
  channelWide: [[-6, 48.2], [4, 52.2]] as [[number, number], [number, number]],
  france: [[-5.5, 42], [8.6, 51.3]] as [[number, number], [number, number]],
};

export const useProjection = (
  view: keyof typeof VIEWS,
  box: [[number, number], [number, number]] = [[80, 80], [1840, 1000]],
): GeoProjection =>
  useMemo(() => {
    const [[w, s], [e, n]] = VIEWS[view];
    const frame: FeatureCollection = {
      type: "FeatureCollection",
      features: [
        {
          type: "Feature",
          properties: {},
          geometry: { type: "LineString", coordinates: [[w, s], [e, s], [e, n], [w, n], [w, s]] },
        },
      ],
    };
    return geoMercator().fitExtent(box, frame);
  }, [view, box]);

/**
 * Country outlines. `fills` maps a group name to a colour; `strokes` likewise.
 * Countries not mentioned are drawn faintly.
 */
export const WorldMap: React.FC<{
  view: keyof typeof VIEWS;
  fills?: Record<string, string>;
  strokes?: Record<string, string>;
  baseOpacity?: number;
  children?: (proj: GeoProjection) => React.ReactNode;
}> = ({ view, fills = {}, strokes = {}, baseOpacity = 1, children }) => {
  const proj = useProjection(view);
  const path = useMemo(() => geoPath(proj), [proj]);
  const lookup = (rec: Record<string, string>) => {
    const out: Record<string, string> = {};
    for (const [g, col] of Object.entries(rec)) for (const n of namesOf(g)) out[n] = col;
    return out;
  };
  const fillBy = lookup(fills);
  const strokeBy = lookup(strokes);
  const [[w, s], [e, n]] = VIEWS[view];
  const visible = ALL.filter((c) => {
    const [[a, b], [cc, d]] = (geoPathBounds(c));
    return cc > w - 15 && a < e + 15 && d > s - 10 && b < n + 10;
  });
  return (
    <g>
      <g opacity={baseOpacity}>
        {visible.map((c) => {
          const name = c.properties.name;
          const f = fillBy[name];
          const st = strokeBy[name];
          return (
            <path
              key={name}
              d={path(c) ?? ""}
              fill={f ?? "none"}
              fillOpacity={f ? 0.85 : 0}
              stroke={st ?? (f ? C.white : C.dim)}
              strokeWidth={st || f ? 2.5 : 1.5}
            />
          );
        })}
      </g>
      {children?.(proj)}
    </g>
  );
};

// Bounds in lon/lat, cached per country.
const boundsCache = new Map<string, [[number, number], [number, number]]>();
const geoPathBounds = (c: Country) => {
  const key = c.properties.name;
  const hit = boundsCache.get(key);
  if (hit) return hit;
  let minX = 180, minY = 90, maxX = -180, maxY = -90;
  const walk = (coords: unknown): void => {
    if (Array.isArray(coords) && typeof coords[0] === "number") {
      const [x, y] = coords as [number, number];
      minX = Math.min(minX, x); maxX = Math.max(maxX, x);
      minY = Math.min(minY, y); maxY = Math.max(maxY, y);
    } else if (Array.isArray(coords)) coords.forEach(walk);
  };
  walk((c.geometry as { coordinates?: unknown }).coordinates);
  const b: [[number, number], [number, number]] = [[minX, minY], [maxX, maxY]];
  boundsCache.set(key, b);
  return b;
};

/** Real places used in the film (lon, lat). */
export const PLACES = {
  sarajevo: [18.41, 43.86],
  vienna: [16.37, 48.21],
  belgrade: [20.46, 44.79],
  berlin: [13.4, 52.52],
  paris: [2.35, 48.86],
  london: [-0.13, 51.5],
  petersburg: [30.32, 59.94],
  brussels: [4.35, 50.85],
  ypres: [2.88, 50.85],
  verdun: [5.38, 49.16],
  somme: [2.65, 50.0],
  amiens: [2.3, 49.89],
  marne: [3.3, 48.95],
  compiegne: [2.9, 49.42],
  kinsale: [-8.52, 51.42],
  mexicoCity: [-99.13, 19.43],
  washington: [-77.04, 38.9],
  versailles: [2.12, 48.8],
  spa: [5.87, 50.49],
  munich: [11.58, 48.14],
  gleiwitz: [18.67, 50.29],
  warsaw: [21.01, 52.23],
  dunkirk: [2.38, 51.03],
  moscow: [37.62, 55.76],
  stalingrad: [44.52, 48.71],
  normandy: [-0.6, 49.35],
  bastogne: [5.72, 50.0],
  auschwitz: [19.2, 50.03],
  rhineland: [7.0, 50.5],
  stettin: [14.55, 53.43],
  trieste: [13.77, 45.65],
  havana: [-82.38, 23.13],
  miami: [-80.19, 25.76],
  pyongyang: [125.75, 39.03],
  seoul: [126.98, 37.57],
  saigon: [106.66, 10.76],
  kabul: [69.17, 34.53],
  maykop: [40.1, 44.6],
  grozny: [45.7, 43.3],
  kalach: [43.5, 48.7],
  calais: [1.86, 50.95],
  slapton: [-3.64, 50.29],
  utah: [-1.2, 49.42],
  omaha: [-0.87, 49.37],
  gold: [-0.55, 49.34],
  juno: [-0.43, 49.33],
  sword: [-0.3, 49.3],
  pegasus: [-0.27, 49.24],
  caen: [-0.37, 49.18],
  steMereEglise: [-1.32, 49.41],
  stLo: [-1.09, 49.12],
  falaise: [-0.2, 48.9],
  provence: [6.6, 43.3],
  marseille: [5.37, 43.3],
  toulon: [5.93, 43.12],
  oradour: [1.03, 45.93],
  stNazaire: [-2.21, 47.27],
  lorient: [-3.37, 47.75],
} as const;

/** The Western Front line, Belgian coast to the Swiss border (approximate). */
export const WESTERN_FRONT: [number, number][] = [
  [2.73, 51.15], [2.85, 50.95], [2.88, 50.85], [2.95, 50.6], [2.78, 50.29],
  [2.7, 50.05], [2.78, 49.8], [3.0, 49.58], [3.32, 49.38], [3.8, 49.3],
  [4.4, 49.22], [5.0, 49.18], [5.38, 49.16], [5.54, 48.89], [6.2, 48.75],
  [6.9, 48.4], [7.05, 47.95], [7.15, 47.55],
];
