import { Castle, Cloud, Lantern, Pine, Roof, scatter, Sky, Stars, Steam, Towers, Waves } from "./parts";

/** Naha to Kyoto. What each scene shows is written in src/lib/journey/cities.ts. */

export function Naha() {
  const pillars = [288, 356, 436, 504];
  return (
    <>
      <Sky id="naha" colors={["#58c4ee", "#b9ecf6", "#fdf3d8"]} />
      <circle cx="652" cy="78" r="34" fill="#fff3b8" />
      <circle cx="652" cy="78" r="52" fill="#fff3b8" opacity=".35" />
      <Cloud x={150} y={84} /><Cloud x={500} y={54} size={0.7} from={6} />
      <path fill="#1fa9b8" d="M0 236h800v100H0z" /><path fill="#46cfcb" d="M0 262h800v80H0z" />
      <Waves y={286} fill="#8be6d8" />
      <path fill="#3f9d6e" d="M560 238q50-34 110-22t130 6v18H560z" />
      <path fill="#fbe7bd" d="M0 330q200-26 400-18t400 6v60H0z" />
      {/* Shureimon, the gate below Shuri Castle */}
      <g>
        <path fill="#d9c6a0" d="M232 330h336v10H232z" />
        {pillars.map((x) => <path key={x} fill="#b3261e" d={`M${x - 7} 212h14v118h-14z`} />)}
        {pillars.map((x) => <path key={x} fill="#cfc3ab" d={`M${x - 11} 322h22v10h-22z`} />)}
        <path fill="#c8372d" d="M272 214h248v18H272z" /><path fill="#8f1d17" d="M272 236h248v5H272z" />
        <Roof cx={396} y={212} w={300} h={34} fill="#b8452f" top={0.74} />
        <path fill="#e9a27c" d="M286 176h220v5H286z" />
        <path fill="#c8372d" d="M330 134h132v46H330z" />
        <rect x="358" y="146" width="76" height="24" rx="2" fill="#1f2f63" stroke="#e5b93c" strokeWidth="3" />
        <text x="396" y="163" textAnchor="middle" fontSize="14" fontWeight="900" fill="#f6d365" lang="ja" className="font-display">守禮之邦</text>
        <Roof cx={396} y={140} w={206} h={40} fill="#b8452f" top={0.62} />
        <path fill="#e9a27c" d="M334 97h124v5H334z" />
      </g>
      <Palm x={128} y={336} /><Palm x={672} y={334} size={0.86} flip />
      {/* Shisa, the lion that guards houses */}
      <g transform="translate(208 312)">
        <path fill="#cfc3ab" d="M-26 0h48v26h-48z" />
        <path fill="#c9643f" d="M-20 0v-26q0-14 14-16h10q16 2 16 18V0z" />
        <circle cx="-2" cy="-44" r="18" fill="#e08a4f" /><circle cx="-2" cy="-42" r="13" fill="#c9643f" />
        <circle cx="-7" cy="-46" r="3" fill="#fff" /><circle cx="4" cy="-46" r="3" fill="#fff" /><circle cx="-7" cy="-46" r="1.400" fill="#2b1d14" /><circle cx="4" cy="-46" r="1.400" fill="#2b1d14" />
        <path fill="#7c1f15" d="M-10-39h17q-2 8-8 8t-9-8z" /><path fill="#fff" d="M-9-39h4l-2 4zM2-39h4l-2 4z" />
      </g>
      {[[62, 352], [96, 360], [578, 350], [616, 358], [742, 352]].map(([x, y]) => <Hibiscus key={x} x={x} y={y} />)}
    </>
  );
}

function Palm({ x, y, size = 1, flip }: { x: number; y: number; size?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -size : size} ${size})`}>
      <path fill="#9a7348" d="M-9 0q14-70 4-150l10-3q14 76 5 153z" />
      <g transform="translate(0 -150)"><g className="animate-sway origin-center">
        {[-158, -118, -72, -30, 6, 30].map((a, i) => <path key={a} transform={`rotate(${a})`} fill={i % 2 ? "#2f8f5b" : "#247a4c"} d="M0-4q42-26 84 10-44-12-84 2z" />)}
        <circle cx="-3" cy="6" r="6" fill="#7a5230" /><circle cx="7" cy="7" r="6" fill="#8c6038" />
      </g></g>
    </g>
  );
}

function Hibiscus({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path fill="#2f8f5b" d="M-20 10q6-16 20-8 14-8 20 8z" />
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-7" rx="5.5" ry="8" transform={`rotate(${a})`} fill="#e8365d" />)}
      <path stroke="#ffd54a" strokeWidth="2.5" strokeLinecap="round" d="M0 0l7-9" />
    </g>
  );
}

export function Kagoshima() {
  return (
    <>
      <Sky id="kagoshima" colors={["#6d4c9f", "#ee7b57", "#ffd08a"]} />
      <circle cx="196" cy="210" r="40" fill="#fff0b3" /><circle cx="196" cy="210" r="62" fill="#fff0b3" opacity=".25" />
      <Cloud x={120} y={90} fill="#f7a98b" opacity={0.7} /><Cloud x={690} y={120} size={0.8} fill="#f7a98b" opacity={0.6} from={8} />
      <Steam x={440} y={104} size={2.6} fill="#5d5670" opacity={0.75} />
      {/* Sakurajima */}
      <path fill="#54405f" d="M130 262Q290 236 372 128q14-18 34-14l14 7 20-6 16 8q22-2 34 16 74 100 226 123z" />
      <path fill="#6d5270" d="M372 128q14-18 34-14l14 7-8 34-16-12-12 40-14-22-22 42q14-40 24-75z" />
      <path fill="#f2643d" d="M406 114l14 7 20-6 16 8-14 5h-24z" />
      <path fill="#44566a" d="M130 262q140-22 290-14t296 14v12H130z" />
      <path fill="#d8785f" d="M0 262h800v90H0z" /><path fill="#f6b27c" opacity=".7" d="M120 270h152v5H120zM146 284h100v4H146zM160 298h74v4h-74z" />
      <Waves y={290} fill="#a45a63" opacity={0.7} /><Waves y={312} fill="#7c4860" delay={3} />
      {/* The ferry to the volcano */}
      <g transform="translate(566 296)"><g className="animate-bob">
        <path fill="#fff" d="M-74-22H70l-8-18h-26v-14h-62v14h-34z" /><path fill="#2c5a8c" d="M-86-22H84L68 6H-68z" /><path fill="#ffc81e" d="M-82-14H79l-3 5H-79z" />
        <g fill="#2b3a5c">{[-54, -36, -18, 0, 18, 36].map((x) => <rect key={x} x={x} y="-34" width="10" height="7" rx="1.5" />)}</g>
        <path fill="#d7263d" d="M-4-72h16v18H-4z" />
      </g></g>
      <path fill="#3f2f45" d="M0 334q160-16 360-8t440-4v60H0z" />
      <Pine x={74} y={346} size={0.9} fill="#33424a" /><Pine x={34} y={350} size={0.7} fill="#2b373f" />
    </>
  );
}

export function Kumamoto() {
  return (
    <>
      <Sky id="kumamoto" colors={["#7cc3ee", "#d5effa", "#f7f5e4"]} />
      <Cloud x={140} y={70} /><Cloud x={650} y={96} size={1.1} from={7} />
      <path fill="#a9cfae" d="M0 270q120-50 260-30t250-10 290 20v90H0z" />
      <Castle
        cx={400} base={332} stoneHeight={82}
        colors={{ wall: "#262a33", roof: "#59637a", edge: "#f2f4f8", window: "#f2f4f8", stone: "#a39c8f", stoneDark: "#756e63" }}
        tiers={[{ w: 236, h: 44 }, { w: 184, h: 40 }, { w: 134, h: 36 }, { w: 92, h: 34 }]}
      />
      <Castle
        cx={590} base={332} stoneHeight={62}
        colors={{ wall: "#262a33", roof: "#59637a", edge: "#f2f4f8", window: "#f2f4f8", stone: "#a39c8f", stoneDark: "#756e63" }}
        tiers={[{ w: 116, h: 36 }, { w: 80, h: 32 }]}
      />
      <path fill="#7fae74" d="M0 330q200-12 400-4t400 0v60H0z" />
      {[[90, 336, 1.1], [168, 340, 0.8], [724, 338, 1.05]].map(([x, y, s]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path fill="#7b5a43" d="M-5 0v-40h10V0z" /><circle cy="-58" r="34" fill="#4f9a5e" /><circle cx="-22" cy="-42" r="22" fill="#458b54" /><circle cx="22" cy="-44" r="22" fill="#5aa869" />
        </g>
      ))}
      {/* Banners in the wind */}
      {[250, 286].map((x, i) => (
        <g key={x} transform={`translate(${x} 338)`}><path stroke="#6b4a33" strokeWidth="3" d="M0 0v-76" /><g className="animate-sway origin-top" style={{ animationDelay: `${-i}s` }}><path fill="#fff" d="M2-74h18v54H2z" /><circle cx="11" cy="-58" r="5" fill="none" stroke="#1f3f7a" strokeWidth="3" /><path fill="#1f3f7a" d="M2-32h18v6H2z" /></g></g>
      ))}
    </>
  );
}

export function Fukuoka() {
  return (
    <>
      <Sky id="fukuoka" colors={["#0d1430", "#223064", "#4b3f78"]} />
      <Stars seed={21} height={130} />
      <circle cx="120" cy="70" r="24" fill="#fdf2c4" />
      <Towers boxes={[[0, 170, 70], [72, 130, 62], [140, 190, 58], [560, 150, 64], [628, 112, 58], [690, 176, 52], [744, 140, 56]]} fill="#1b2550" />
      <path fill="#18244f" d="M0 300h800v80H0z" />
      {scatter(46, 5).map(([x, y, z], i) => <rect key={i} x={x * 780} y={304 + y * 26} width={8 + z * 18} height="2" rx="1" fill={z > 0.5 ? "#ffcf6b" : "#ff7a5c"} opacity=".55" />)}
      <path fill="#2c3358" d="M0 334h800v44H0z" />
      {/* The yatai */}
      <ellipse cx="403" cy="300" rx="260" ry="70" fill="#ffb648" opacity=".14" />
      <g>
        <path fill="#5a3a24" d="M250 206h8v132h-8zM548 206h8v132h-8z" />
        <path fill="#ffdf9a" d="M258 226h290v66H258z" />
        <g fill="#c98a45">{[276, 318, 360, 402, 444, 486].map((x) => <rect key={x} x={x} y="234" width="32" height="14" rx="2" />)}</g>
        {/* Cook */}
        <circle cx="400" cy="252" r="13" fill="#f1c79b" /><path fill="#fff" d="M386 248q0-13 14-13t14 13z" /><path fill="#fff" d="M376 292q2-28 24-28t24 28z" /><circle cx="395.5" cy="253" r="1.600" /><circle cx="404.5" cy="253" r="1.600" /><path stroke="#7c4a2d" strokeWidth="1.600" fill="none" d="M396 258q4 3 8 0" />
        <Steam x={322} y={272} size={1.1} /><Steam x={482} y={272} size={1.1} />
        <path fill="#8b8f9e" d="M298 270h48v22h-48zM458 270h48v22h-48z" />
        <path fill="#8a5a34" d="M236 292h334v12H236z" /><path fill="#6d4526" d="M246 304h314v34H246z" />
        <path fill="#a3271f" d="M222 206q90-34 181-34t181 34z" /><path fill="#7e1b15" d="M222 206h362v8H222z" />
        {/* Noren */}
        {["ラ", "ー", "メ", "ン"].map((c, i) => (
          <g key={i} className="animate-sway origin-top" style={{ animationDelay: `${-i * 0.7}s` }}>
            <path fill="#d7352a" d={`M${270 + i * 67} 212h64v32h-64z`} />
            <text x={302 + i * 67} y="235" textAnchor="middle" fontSize="21" fontWeight="900" fill="#fff" lang="ja" className="font-display">{c}</text>
          </g>
        ))}
        <Lantern x={236} y={212} size={1.15} /><Lantern x={572} y={212} size={1.15} />
      </g>
      {/* Guests on stools */}
      {[[300, "#3c6ea8"], [352, "#cf7a3a"], [470, "#4d8d63"]].map(([x, c]) => (
        <g key={x} transform={`translate(${x} 336)`}><path fill="#4a3322" d="M-12-14h24v4h-24zM-9-10h4V6h-4zM5-10h4V6H5z" /><path fill={c as string} d="M-14-14q0-32 14-32t14 32z" /><circle cy="-54" r="11" fill="#2b2230" /></g>
      ))}
    </>
  );
}

export function Hiroshima() {
  return (
    <>
      <Sky id="hiroshima" colors={["#5a5aa8", "#ef8fa0", "#ffdca8"]} />
      <circle cx="400" cy="206" r="46" fill="#fff2c6" /><circle cx="400" cy="206" r="72" fill="#fff2c6" opacity=".3" />
      <Cloud x={150} y={80} fill="#fbc4bd" opacity={0.7} /><Cloud x={640} y={62} size={0.8} fill="#fbc4bd" opacity={0.7} from={9} />
      <path fill="#8a7cab" d="M0 240q70-70 150-40t130 10 120 34H0zM470 244q90-60 170-44t160-34v84H470z" />
      <path fill="#d98a94" d="M0 240h800v110H0z" /><path fill="#ffe3b0" opacity=".65" d="M320 248h160v5H320zM340 262h120v4H340zM330 276h140v4H330z" />
      <Waves y={270} fill="#a7729a" opacity={0.6} />
      {/* Its reflection, then the gate */}
      <g opacity=".3" fill="#7e2030" className="animate-bob"><path d="M322 306h22v44h-22zM456 306h22v44h-22zM286 336h228v8H286z" /></g>
      <g>
        <path fill="#c93c26" d="M320 176h26l6 134h-36zM454 176h26l4 134h-36z" />
        <path fill="#a92f1d" d="M290 216h12v94h-14zM498 216h12l2 94h-14zM364 216h10l2 90h-12zM426 216h10l-0 90h-12z" />
        <path fill="#c93c26" d="M282 222h236v13H282zM268 176h264v14H268z" />
        <path fill="#c93c26" d="M236 142q164 22 328 0l-6 24q-158 14-316 0z" /><path fill="#4a3340" d="M228 128q172 24 344 0l-4 16q-168 20-336 0z" />
        <path fill="#c93c26" d="M390 158h20v22h-20z" /><path fill="#2f3f6b" stroke="#e7b84a" strokeWidth="2.5" d="M389 160h22v26h-22z" />
        <path fill="#3b2430" d="M314 304h40v8h-40zM446 304h40v8h-40z" />
      </g>
      <Waves y={308} fill="#7d5688" delay={2} opacity={0.75} />
      <path fill="#6f5a63" d="M0 340q110-18 230-6t570 2v50H0z" />
      {/* A deer. They live on the island. */}
      <g transform="translate(646 340)">
        <path fill="#a5693f" d="M-26-34q20-8 44 0l6 2v32h-5l-3-20-26 1-4 19h-5l-3-22z" /><path fill="#a5693f" d="M16-34l12-26 10 3-8 27z" /><path fill="#a5693f" d="M26-58q8-9 18-2l10 7-8 4-14 1z" />
        <circle cx="40" cy="-57" r="1.700" fill="#2b1d14" /><path stroke="#5c3a22" strokeWidth="2.400" fill="none" d="M30-62l-5-16m3 8l-8-4m14 11l2-16m-1 8l7-5" />
        <g fill="#f4dcb8"><circle cx="-12" cy="-29" r="2" /><circle cx="-2" cy="-32" r="2" /><circle cx="6" cy="-27" r="2" /></g>
      </g>
      <Pine x={96} y={346} fill="#4e5a68" size={1.05} /><Pine x={48} y={352} fill="#434f5d" size={0.8} />
    </>
  );
}

export function Takamatsu() {
  const towers = [150, 400, 650];
  return (
    <>
      <Sky id="takamatsu" colors={["#62b8ea", "#c4e9f8", "#fdf6df"]} />
      <circle cx="96" cy="70" r="30" fill="#fff3b8" />
      <Cloud x={280} y={60} size={0.9} /><Cloud x={560} y={88} from={5} /><Cloud x={740} y={50} size={0.7} from={11} />
      <path fill="#a9cdd8" d="M0 250q50-36 110-8t120 8zM520 250l60-52q10-8 20 0l66 52zM690 250q40-28 110-16v16z" />
      <path fill="#2f93c4" d="M0 246h800v104H0z" />
      <Waves y={266} fill="#4aabd6" opacity={0.8} />
      <path fill="#4e9b63" d="M80 288q40-50 92-34t84 34zM584 292q50-46 98-30t92 30z" /><path fill="#fbe7bd" d="M74 288h188q-90 10-188 0zM578 292h202q-96 10-202 0z" />
      {/* The Seto bridge */}
      <g stroke="#f4f7fb" fill="none">
        {towers.map((t) => <path key={t} strokeWidth="9" d={`M${t - 15} 300V82M${t + 15} 300V82M${t - 15} 104h30M${t - 15} 146h30`} />)}
        <path strokeWidth="4" d="M-110 92Q20 230 150 86 275 270 400 86 525 270 650 86 780 230 910 92" />
        {Array.from({ length: 40 }, (_, i) => {
          const x = i * 20 + 10;
          const near = towers.reduce((a, b) => (Math.abs(b - x) < Math.abs(a - x) ? b : a));
          const part = Math.min(1, Math.abs(x - near) / 125);
          return <path key={i} strokeWidth="1.200" opacity=".8" d={`M${x} ${(178 - 92 * (1 - part) ** 2).toFixed(0)}V204`} />;
        })}
      </g>
      <path fill="#dfe6ef" d="M0 200h800v7H0zM0 228h800v6H0z" />
      <path stroke="#c3cfdd" strokeWidth="3" fill="none" d={`M0 230${Array.from({ length: 40 }, (_, i) => `L${i * 20 + 10} ${i % 2 ? 230 : 206}`).join("")}`} />
      <g fill="#33456b"><g className="animate-crossing"><rect x="0" y="189" width="20" height="10" rx="3" /><rect x="240" y="187" width="32" height="12" rx="2" fill="#d7263d" /><rect x="430" y="189" width="20" height="10" rx="3" fill="#ffc81e" /></g></g>
      <g transform="translate(300 284)"><g className="animate-bob"><path fill="#fff" d="M-3-4V-52L30-8z" /><path fill="#ffb3a7" d="M-7-6v-38l-22 34z" /><path fill="#7b4a30" d="M-34-2H36L24 12h-48z" /></g></g>
      <Waves y={306} fill="#2b83b3" delay={2} />
      <path fill="#6faa6a" d="M0 344q200-20 420-8t380-6v60H0z" />
      {[[60, 344], [748, 342]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}><path fill="#7b5a43" d="M-3 0v-22h6V0z" /><circle cy="-34" r="20" fill="#4a8d52" /><g fill="#ffa62b"><circle cx="-8" cy="-38" r="4" /><circle cx="6" cy="-30" r="4" /><circle cx="4" cy="-44" r="4" /></g></g>
      ))}
    </>
  );
}

export function Osaka() {
  return (
    <>
      <Sky id="osaka" colors={["#1a1240", "#3f2170", "#8a2f7a"]} />
      <Stars seed={9} count={26} height={110} />
      <Towers boxes={[[0, 180, 74], [80, 140, 56], [636, 150, 60], [700, 116, 50], [752, 178, 48]]} fill="#241a4d" light="#ff9de0" />
      {/* Tsutenkaku */}
      <g>
        <path fill="none" stroke="#9fb2dd" strokeWidth="5" d="M352 334 382 118M448 334 418 118M362 262h76M371 198h58M356 306l80-44M444 306l-80-44M364 262l64-64M436 262l-64-64M372 198l44-60M428 198l-44-60" />
        <path fill="#f4f6fb" d="M340 262h120l-9 24H349z" /><path fill="#ffc81e" d="M344 270h112v6H344z" />
        <path fill="#f4f6fb" d="M356 92h88l12 24H344z" /><path fill="#33406e" d="M358 98h84l5 11H353z" />
        <path fill="#e9ecf6" d="M368 74h64l6 18h-76z" /><path fill="#ff4f6d" className="animate-twinkle" d="M374 68h52v6h-52z" />
        <path stroke="#e9ecf6" strokeWidth="4" d="M400 68V30" /><circle cx="400" cy="28" r="5" fill="#ff4f6d" className="animate-twinkle" />
        <rect x="386" y="130" width="28" height="118" rx="5" fill="#151035" stroke="#ff5fa2" strokeWidth="3" />
        {["通", "天", "閣"].map((c, i) => <text key={c} x="400" y={161 + i * 34} textAnchor="middle" fontSize="22" fontWeight="900" fill="#ffe066" lang="ja" className="font-display">{c}</text>)}
      </g>
      {/* Shops */}
      <path fill="#2b1c57" d="M96 226h222v110H96zM478 226h246v110H478z" />
      <path fill="#ffcf70" d="M108 292h198v44H108zM490 292h222v44H490z" /><g fill="#a34a2a"><path d="M150 292h6v44h-6zM206 292h6v44h-6zM262 292h6v44h-6zM548 292h6v44h-6zM604 292h6v44h-6zM660 292h6v44h-6z" /></g>
      <path fill="#e23b2e" d="M96 278h222v16H96z" /><g fill="#fff">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${118 + i * 44} 278h22v16h-22z`} />)}</g>
      <path fill="#1f7fd1" d="M478 278h246v16H478z" /><g fill="#fff">{[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${502 + i * 48} 278h24v16h-24z`} />)}</g>
      <rect x="492" y="236" width="104" height="34" rx="6" fill="#fff" /><text x="544" y="260" textAnchor="middle" fontSize="20" fontWeight="900" fill="#d7263d" lang="ja" className="font-display">たこやき</text>
      <circle cx="642" cy="252" r="19" fill="#ffc81e" className="animate-twinkle" /><circle cx="688" cy="252" r="19" fill="#39d0c8" className="animate-twinkle" style={{ animationDelay: "-2s" }} />
      {/* The octopus on the roof */}
      <g transform="translate(206 226)">
        {[-62, -36, 36, 62].map((x, i) => <path key={x} className="animate-sway origin-top" style={{ animationDelay: `${-i}s` }} fill="none" stroke="#e8402f" strokeWidth="15" strokeLinecap="round" d={`M${x / 3}-26q${x * 0.6} 4 ${x * 0.5} 26t${x * 0.3} 14`} />)}
        <path fill="#e8402f" d="M-46-46c0-42 92-42 92 0 0 26-20 36-46 36s-46-10-46-36z" />
        <circle cx="-15" cy="-46" r="10" fill="#fff" /><circle cx="15" cy="-46" r="10" fill="#fff" /><circle cx="-12" cy="-45" r="4.5" /><circle cx="12" cy="-45" r="4.5" />
        <ellipse cy="-26" rx="8" ry="6" fill="#8f1d14" /><path fill="#fff" d="M-40-62q40-22 80 0l-3-9Q0-88-37-71z" /><circle cy="-72" r="4" fill="#d7263d" />
      </g>
      <path fill="#1c1440" d="M0 334h800v44H0z" />
    </>
  );
}

export function Kyoto() {
  const floors = [0, 1, 2, 3, 4];
  return (
    <>
      <Sky id="kyoto" colors={["#3c3472", "#c0618a", "#ffc58f"]} />
      <circle cx="610" cy="92" r="28" fill="#fff4d2" /><circle cx="610" cy="92" r="42" fill="#fff4d2" opacity=".2" />
      <path fill="#7d5089" d="M0 236q110-66 230-40t190-20 200 14 180-20v80H0z" /><path fill="#62416f" d="M0 260q140-40 300-18t500-14v60H0z" />
      {/* Yasaka pagoda */}
      <g>
        <path stroke="#4b3a44" strokeWidth="5" d="M400 78V24" /><g fill="none" stroke="#4b3a44" strokeWidth="3"><path d="M390 66h20M391 58h18M392 50h16M393 42h14M394 34h12" /></g>
        {floors.map((i) => {
          const y = 98 + (4 - i) * 44;
          const w = 196 - i * 16;
          return (
            <g key={i}>
              <rect x={400 - w * 0.29} y={y - 8} width={w * 0.58} height="44" fill="#8b4f36" />
              <rect x={400 - w * 0.29} y={y + 24} width={w * 0.58} height="6" fill="#5d3225" />
              <path fill="#ffd98a" d={`M${400 - 9} ${y + 4}h18v18h-18z`} /><path stroke="#5d3225" strokeWidth="3" d={`M400 ${y + 4}v18M${400 - w * 0.17} ${y + 2}v22M${400 + w * 0.17} ${y + 2}v22`} />
              <Roof cx={400} y={y} w={w} h={i === 4 ? 26 : 20} fill="#3e3a4e" top={i === 4 ? 0.08 : 0.56} />
            </g>
          );
        }).reverse()}
      </g>
      {/* The street */}
      <path fill="#4d3c4c" d="M0 278h800v68H0z" />
      {[[70, 150], [214, 130], [586, 130], [734, 156]].map(([x, w], i) => (
        <g key={x}>
          <rect x={x - w / 2} y="270" width={w} height="72" fill={i % 2 ? "#5b392c" : "#6b4433"} />
          <path fill="#ffcf82" d={`M${x - w / 2 + 14} 292h${w - 28}v26h-${w - 28}z`} /><path stroke="#5b392c" strokeWidth="2.5" d={Array.from({ length: Math.floor((w - 28) / 9) }, (_, k) => `M${x - w / 2 + 18 + k * 9} 292v26`).join("")} />
          <Roof cx={x} y={272} w={w + 26} h={34} fill={i % 2 ? "#3a3548" : "#46405a"} top={0.7} />
        </g>
      ))}
      <path fill="#7a6473" d="M296 342l40-46h128l40 46z" /><path stroke="#5f4d5c" strokeWidth="2" d="M322 312h156M310 326h180" />
      <Lantern x={142} y={276} text="京" /><Lantern x={286} y={276} fill="#f4e3c0" /><Lantern x={514} y={276} fill="#f4e3c0" /><Lantern x={656} y={276} text="京" />
      <path fill="#4d3c4c" d="M0 340h800v38H0z" />
    </>
  );
}
