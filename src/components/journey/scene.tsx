import { cn } from "@/lib/utils";
import type { City } from "@/lib/journey/cities";
import { SceneSnow } from "./scene-snow";
import { Track, Train } from "./parts";
import { Fukuoka, Hiroshima, Kagoshima, Kumamoto, Kyoto, Naha, Osaka, Takamatsu } from "./scenes-south";
import { Aomori, Hakodate, Kanazawa, Morioka, Nagoya, Sapporo, Sendai, Shizuoka, Tokyo, Wakkanai } from "./scenes-north";

const SCENES: Record<string, () => React.ReactNode> = {
  naha: Naha, kagoshima: Kagoshima, kumamoto: Kumamoto, fukuoka: Fukuoka, hiroshima: Hiroshima, takamatsu: Takamatsu, osaka: Osaka, kyoto: Kyoto, kanazawa: Kanazawa,
  nagoya: Nagoya, shizuoka: Shizuoka, tokyo: Tokyo, sendai: Sendai, morioka: Morioka, aomori: Aomori, hakodate: Hakodate, sapporo: Sapporo, wakkanai: Wakkanai,
};

/** Scenes painted in winter. Snow falls on them while the winter background is switched on. */
const SNOWY = ["kanazawa", "morioka", "hakodate", "sapporo", "wakkanai"];

/** The picture of a city. With `arrive` the train rolls in when the picture appears. */
export function CityScene({ city, arrive, train = true, className }: { city: City; arrive?: boolean; train?: boolean; className?: string }) {
  const Scene = SCENES[city.key];
  const last = city.key === "wakkanai";
  return (
    <svg viewBox="0 0 800 420" preserveAspectRatio="xMidYMid slice" role="img" aria-label={`${city.scene}.`} className={cn("block w-full", className)}>
      <Scene />
      <Track ends={last ? 640 : undefined} />
      {train && <Train x={last ? 634 : 620} arrive={arrive} />}
      {SNOWY.includes(city.key) && <SceneSnow />}
    </svg>
  );
}
