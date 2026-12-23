import { Castle, Cloud, Lantern, Pine, Roof, scatter, Sky, Stars, Towers, Waves } from "./parts";

/** Kanazawa to Wakkanai. What each scene shows is written in src/lib/journey/cities.ts. */

export function Kanazawa() {
  return (
    <>
      <Sky id="kanazawa" colors={["#9db9d6", "#d5e2ee", "#f4f1ea"]} />
      <path fill="#c3d2e0" d="M0 226q90-60 190-30t180-26 210 24 220-30v90H0z" />
      <Pine x={70} y={284} size={1.3} fill="#5f8577" snow="#fff" /><Pine x={744} y={280} size={1.5} fill="#5f8577" snow="#fff" /><Pine x={690} y={286} size={1} fill="#6d9384" snow="#fff" />
      <path fill="#f7fafd" d="M0 268q180-26 400-10t400-8v90H0z" />
      {/* The pond */}
      <path fill="#86aac4" d="M130 316q30-42 220-44t330 18q70 20 10 44H150q-26-4-20-18z" /><path fill="#a9c6d9" d="M230 296h120v3H230zM430 308h150v3H430zM280 318h90v3h-90z" />
      {/* The pine in its ropes */}
      <g transform="translate(540 300)">
        <path stroke="#a87d45" strokeWidth="5" d="M0 0v-226" />
        <path fill="#6b4a33" d="M-9 0q-2-60 0-112h16q-2 60 3 112z" />
        {[[-52, -78, 62], [48, -84, 64], [-30, -118, 54], [32, -124, 50], [0, -150, 44], [-74, -52, 46], [74, -56, 48]].map(([x, y, w]) => (
          <g key={x}><ellipse cx={x} cy={y} rx={w / 2 + 6} ry="15" fill="#3f7560" /><path fill="#fff" d={`M${x - w / 2 - 2} ${y - 5}q${w / 2} -22 ${w + 4} 0q-${w / 2} -6 -${w + 4} 0z`} /></g>
        ))}
        <g stroke="#c79a5a" strokeWidth="1.600">{[-104, -84, -62, -40, -20, 20, 40, 62, 84, 104].map((x) => <path key={x} d={`M0-226 ${x} ${-44 - (104 - Math.abs(x)) * 0.1}`} />)}</g>
        <circle cy="-228" r="5" fill="#a87d45" />
      </g>
      {/* Kotoji, the lantern with one foot in the water */}
      <g transform="translate(290 318)" fill="#7d8594">
        <path fill="none" stroke="#7d8594" strokeWidth="13" strokeLinecap="round" d="M-44 2q4-54 38-76M52-16q-10-40-44-58" />
        <path d="M-32-88h64l-8 16h-48zM-22-122h44v34h-44z" /><path fill="#ffdb8a" className="animate-twinkle" d="M-12-116h24v22h-24z" /><path fill="none" stroke="#7d8594" strokeWidth="3" d="M0-116v22M-12-105h24" />
        <path d="M-46-120q36-12 40-34h12q4 22 40 34l-6 6h-80z" /><circle cy="-160" r="8" /><path fill="#fff" d="M-47-121q36-11 41-33h12q5 22 41 33-24-4-47-4t-47 4zM-7-164q7-9 14 0z" />
        <path fill="#5f7f92" opacity=".5" d="M-62 4h36v4h-36z" />
      </g>
      <path fill="#fff" d="M0 332q100-14 210-4t240 2 350-8v60H0z" /><path fill="#8b93a2" d="M320 306q18-14 40-2l4 14h-52z" /><path fill="#fff" d="M318 308q20-14 44-3-20-2-44 3z" />
    </>
  );
}

export function Nagoya() {
  return (
    <>
      <Sky id="nagoya" colors={["#4faee6", "#bfe6f8", "#fdf4d9"]} />
      <circle cx="140" cy="86" r="32" fill="#fff3b8" /><Cloud x={250} y={62} size={0.8} /><Cloud x={640} y={84} from={6} />
      <path fill="#b5d9c2" d="M0 276q160-34 340-20t460-14v90H0z" />
      <g fill="#9db4cc"><path d="M640 196h34v90h-34zM684 170h28v116h-28zM60 206h40v80H60zM722 214h44v72h-44z" /></g>
      <Castle
        cx={400} base={334} stoneHeight={70}
        colors={{ wall: "#f8f8f4", roof: "#4f9b86", edge: "#f3d27a", window: "#39506b", stone: "#b0a897", stoneDark: "#857c6c" }}
        tiers={[{ w: 268, h: 42 }, { w: 224, h: 38 }, { w: 180, h: 36 }, { w: 136, h: 34 }, { w: 98, h: 32 }]}
      >
        {/* The golden pair */}
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${400 + side * 15} 65) scale(${side * 0.8} .8)`}>
            <path fill="#f5b914" stroke="#b27d00" strokeWidth="1.200" d="M-10 0q0-14 9-17 8-4 4-16 9 4 8 12 7-2 8 4-9 2-12 10-2 8-8 8z" />
          </g>
        ))}
        <g fill="#fff"><path className="animate-twinkle" d="M366 28l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /><path className="animate-twinkle" style={{ animationDelay: "-2s" }} d="M440 22l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" /></g>
      </Castle>
      <path fill="#77b07b" d="M0 332q200-12 400-4t400-2v56H0z" />
      {[[84, 0.95], [160, 0.7], [660, 0.8], [730, 1.05]].map(([x, s]) => <Pine key={x} x={x} y={342} size={s} fill="#3c7d57" />)}
    </>
  );
}

export function Shizuoka() {
  return (
    <>
      <Sky id="shizuoka" colors={["#6fb0e4", "#ffd9cf", "#fff1cf"]} />
      <circle cx="650" cy="140" r="34" fill="#fff" opacity=".9" /><circle cx="650" cy="140" r="56" fill="#fff" opacity=".3" />
      {/* Mt. Fuji, the same shape as on the winter background */}
      <g transform="translate(-34 34) scale(.6)">
        <path fill="#6f8fc0" d="M190 470C420 400 560 250 655 92Q664 78 680 82L700 76 722 84 744 76 762 82Q776 80 785 92C880 250 1020 400 1250 470V520H190Z" />
        <path fill="#fff" d="M655 92Q664 78 680 82L700 76 722 84 744 76 762 82Q776 80 785 92 820 152 860 208L836 200 846 252 806 214 790 282 757 218 733 306 704 222 672 272 655 212 616 246 618 198 580 208Q620 152 655 92Z" />
      </g>
      <Cloud x={240} y={196} size={1.1} /><Cloud x={560} y={214} size={1.2} from={8} /><Cloud x={120} y={90} size={0.7} from={14} />
      <path fill="#8fbf9b" d="M0 286q130-40 290-24t250-10 260 6v70H0z" />
      {/* Tea fields */}
      {[0, 1, 2, 3, 4].map((row) => {
        const y = 276 + row * 15 + row * row * 1.2;
        const bump = 22 + row * 7;
        return <path key={row} fill={["#5aa35f", "#4d9656", "#43894e", "#387b45", "#2f6d3d"][row]} d={`M-20 ${y}${Array.from({ length: Math.ceil(860 / bump) }, () => `q${bump / 2} -${9 + row * 2} ${bump} 0`).join("")}V400H-20z`} />;
      })}
      {/* Picking tea */}
      {[[210, 318], [286, 306]].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="animate-bob" style={{ animationDelay: `${-i}s` }}><path fill="#2d4f92" d="M-13 0q0-30 13-30T13 0z" /><path fill="#d7263d" d="M-13-14h26v5h-26z" /><circle cy="-35" r="9" fill="#f1c79b" /><path fill="#e7cf94" d="M-22-36Q0-60 22-36q-22 7-44 0z" /></g></g>
      ))}
    </>
  );
}

export function Tokyo() {
  return (
    <>
      <Sky id="tokyo" colors={["#0b1030", "#262a68", "#7a4478"]} />
      <Stars seed={31} count={30} height={120} />
      <Towers boxes={[[-6, 190, 66], [40, 150, 52], [628, 128, 58], [700, 160, 70], [760, 110, 50]]} fill="#1a2154" light="#9fc4ff" seed={8} />
      {/* Tokyo Tower */}
      <circle cx="400" cy="190" r="150" fill="#ff8a3c" opacity=".12" />
      <g fill="none" stroke="#ff6a2b" strokeLinecap="round">
        <path strokeWidth="8" d="M312 336Q376 236 391 96M488 336Q424 236 409 96" /><path strokeWidth="4" d="M334 300h132M352 268h96M366 236h68M376 204h48M383 172h34M387 140h26" />
        <path strokeWidth="2.600" d="M322 322l126-54M478 322l-126-54M340 296l94-60M460 296l-94-60M356 264l68-60M444 264l-68-60M368 232l49-60M432 232l-49-60M378 200l35-60M422 200l-35-60M385 168l24-60M415 168l-24-60" />
        <path strokeWidth="5" d="M400 96V22" />
      </g>
      <path fill="#fff" d="M358 216h84v22h-84z" /><path fill="#ffd77a" d="M362 222h76v8h-76z" /><path fill="#fff" d="M382 126h36v13h-36z" /><path fill="#ffd77a" d="M385 130h30v5h-30z" />
      <path fill="#fff" d="M397 52h6v14h-6zM397 78h6v12h-6z" /><circle cx="400" cy="20" r="4" fill="#ff4040" className="animate-twinkle" />
      <Towers boxes={[[90, 204, 76], [172, 176, 54], [232, 236, 66], [500, 226, 60], [566, 184, 58], [676, 232, 72], [752, 214, 60], [-10, 244, 90]]} fill="#111842" seed={17} />
      <path fill="#0d1236" d="M0 336h800v44H0z" />
    </>
  );
}

export function Sendai() {
  const balls = [
    { x: 150, y: 48, c: "#ff6f91", p: "#ffd1dc" }, { x: 275, y: 30, c: "#ffc75f", p: "#fff0c9" }, { x: 400, y: 52, c: "#4fc1e0", p: "#d6f3fb" },
    { x: 525, y: 30, c: "#9b7ede", p: "#e6dcfb" }, { x: 650, y: 48, c: "#5cc98b", p: "#d7f5e4" },
  ];
  return (
    <>
      <Sky id="sendai" colors={["#8fd0f4", "#e4f5fb", "#fff3dd"]} />
      {/* The arcade */}
      <path fill="#dbe7ef" d="M0 60h176v280H0zM624 60h176v280H624z" /><path fill="#c5d5e1" d="M176 100h54v240h-54zM570 100h54v240h-54z" />
      <g fill="#fff" opacity=".85">{[0, 1, 2].flatMap((r) => [18, 72, 126, 642, 696, 750].map((x) => <rect key={`${r}-${x}`} x={x} y={92 + r * 54} width="34" height="32" rx="3" />))}</g>
      <g><path fill="#e2574c" d="M0 262h176v22H0z" /><path fill="#3c8fc0" d="M624 262h176v22H624z" /><path fill="#ffe2a6" d="M8 284h160v56H8zM632 284h160v56H632z" /></g>
      <path fill="none" stroke="#a9bccb" strokeWidth="7" d="M0 40Q400-46 800 40M176 92Q400 30 624 92" /><path stroke="#a9bccb" strokeWidth="3" d="M150 12v26M275 0v22M400 0v44M525 0v22M650 12v26" />
      <path fill="#b98" opacity=".35" d="M176 340 330 236h140l154 104z" />
      {/* Bamboo */}
      {[[204, 1], [596, -1]].map(([x, s]) => (
        <g key={x} transform={`translate(${x} 344) scale(${s} 1)`}><path fill="none" stroke="#6aa84f" strokeWidth="6" d="M0 0Q0-120 34-186" /><g fill="#7cc05f">{[-60, -92, -124, -152].map((y) => <path key={y} d={`M4 ${y}q24-18 42-8-20 10-42 8zM4 ${y}q-20-16-36-4 18 8 36 4z`} />)}</g><g>{[["#ff6f91", -70], ["#ffc75f", -104], ["#4fc1e0", -138]].map(([c, y]) => <rect key={y} x="26" y={y} width="9" height="26" fill={c as string} className="animate-sway origin-top" />)}</g></g>
      ))}
      {balls.map(({ x, y, c, p }, i) => (
        <g key={x} transform={`translate(${x} ${y})`}><g className="animate-sway origin-top" style={{ animationDelay: `${-i * 1.1}s` }}>
          {[-30, -18, -6, 6, 18, 30].map((dx, k) => <path key={dx} fill={k % 2 ? c : p} d={`M${dx - 6} 44h12q6 60-2 ${140 + (k % 3) * 12}h-9q7-70-1-${140 + (k % 3) * 12}z`} />)}
          <circle cy="28" r="36" fill={c} />
          {scatter(26, i + 3).map(([a, b, z], k) => { const r = Math.sqrt(b) * 30; return <circle key={k} cx={Math.cos(a * 6.283) * r} cy={28 + Math.sin(a * 6.283) * r} r={4 + z * 3} fill={k % 2 ? p : "#fff"} opacity=".85" />; })}
          <path fill={p} d="M-34 42q34 16 68 0v8q-34 14-68 0z" />
        </g></g>
      ))}
      <path fill="#cdb9a2" d="M0 338h800v44H0z" />
      {[[330, "#4d6fb3"], [366, "#e2574c"], [440, "#5a9a78"], [480, "#c86fa0"]].map(([x, c]) => <g key={x} transform={`translate(${x} 328)`}><path fill={c as string} d="M-11 0q0-36 11-36T11 0z" /><path fill="#ffdf8a" d="M-10-18h20v5h-20z" /><circle cy="-42" r="9" fill="#3b2a26" /></g>)}
    </>
  );
}

export function Morioka() {
  return (
    <>
      <Sky id="morioka" colors={["#5ea5dc", "#c8e4f5", "#fdeedd"]} />
      <Cloud x={620} y={80} /><Cloud x={150} y={64} size={0.75} from={7} />
      {/* Mt. Iwate: gentle on one side, ragged on the other */}
      <path fill="#7d9cc4" d="M40 262Q230 214 336 108q14-16 34-12l18 10 34 14 22 24 38 10 40 34 60 14Q700 236 800 250v20H40z" />
      <path fill="#fff" d="M336 108q14-16 34-12l18 10 34 14 22 24 38 10 24 21-30-3-10 22-22-28-16 30-20-38-18 46-18-46-24 34-6-30-34 34-10-14q24-22 38-41z" />
      <path fill="#a8c3d6" d="M0 262q200-20 400-8t400-4v40H0z" />
      <g>{[[30, 90], [130, 60], [560, 70], [640, 84], [730, 66]].map(([x, h], i) => <g key={x}><rect x={x} y={286 - h} width={i % 2 ? 54 : 72} height={h} fill={i % 2 ? "#e3d6c4" : "#cfd8e4"} /><g fill="#7f93ae">{Array.from({ length: Math.floor(h / 18) }, (_, r) => [0, 1, 2].map((k) => <rect key={`${r}${k}`} x={x + 9 + k * (i % 2 ? 14 : 20)} y={294 - h + r * 17} width="8" height="9" />))}</g></g>)}</g>
      {/* The river and Kaiun Bridge */}
      <path fill="#5b9cc6" d="M0 286h800v64H0z" /><Waves y={312} fill="#4a8ab5" opacity={0.7} />
      <g fill="none" stroke="#f7f9fc"><path strokeWidth="11" d="M190 296Q400 118 610 296" /><path strokeWidth="6" d="M226 292Q400 150 574 292" /><g strokeWidth="4">{Array.from({ length: 13 }, (_, i) => 232 + i * 28).map((x) => { const t = (x - 190) / 420; return <path key={x} d={`M${x} ${(296 - 356 * t * (1 - t)).toFixed(0)}V292`} />; })}</g></g>
      <path fill="#e8edf4" d="M110 288h580v13H110z" /><path fill="#b9c6d6" d="M110 301h580v5H110zM170 304h26v40h-26zM604 304h26v40h-26z" />
      <g><g className="animate-crossing"><rect x="60" y="274" width="44" height="15" rx="4" fill="#d7263d" /><rect x="66" y="277" width="32" height="6" rx="2" fill="#dcecf7" /><rect x="420" y="279" width="22" height="10" rx="3" fill="#ffc81e" /></g></g>
      <path fill="#f4f8fc" d="M0 344q180-22 330-6t470-10v60H0z" />
      <Pine x={70} y={350} size={0.95} fill="#4c7a68" snow="#fff" /><Pine x={742} y={346} size={1.05} fill="#4c7a68" snow="#fff" />
    </>
  );
}

export function Aomori() {
  return (
    <>
      <Sky id="aomori" colors={["#0a0f2c", "#2a1b4e", "#6b2a4c"]} />
      <Stars seed={13} count={44} height={130} />
      <circle cx="400" cy="190" r="190" fill="#ff9a3c" opacity=".12" />
      {/* Fireworks over the bay */}
      {[[110, 84, "#ff8fb0"], [692, 74, "#8fe3ff"]].map(([x, y, c], n) => (
        <g key={n} transform={`translate(${x} ${y})`}><g className="animate-burst" style={{ animationDelay: `${-n * 1.6}s` }} stroke={c as string} strokeWidth="3" strokeLinecap="round">{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d="M0-16v-28" />)}</g></g>
      ))}
      {/* The float: a paper warrior lit from inside */}
      <g className="animate-float-sway origin-bottom">
        <path fill="#2f7fd0" d="M176 306q-10-60 34-70-10-36 30-40 0-34 40-24l240 4q38-12 42 24 40 2 30 40 44 10 32 66z" /><g fill="none" stroke="#dff2ff" strokeWidth="5" strokeLinecap="round"><path d="M200 292q0-36 34-36t24 30q-12 12-20 0M600 292q0-36-34-36t-24 30q12 12 20 0M238 236q4-24 28-20M562 236q-4-24-28-20" /></g>
        {/* Armour and arms */}
        <path fill="#d8362a" d="M276 306q0-74 124-74t124 74z" /><g fill="none" stroke="#ffd257" strokeWidth="5"><path d="M292 282q108-34 216 0M306 262q94-30 188 0" /></g>
        <path fill="#fbe9cf" stroke="#1c1420" strokeWidth="4" d="M250 262q-46-34-30-92l26 4q-4 44 32 62zM550 262q46-34 30-92l-26 4q4 44-32 62z" /><circle cx="234" cy="162" r="19" fill="#fbe9cf" stroke="#1c1420" strokeWidth="4" /><circle cx="566" cy="162" r="19" fill="#fbe9cf" stroke="#1c1420" strokeWidth="4" />
        <path fill="#cfd8e6" stroke="#1c1420" strokeWidth="3" d="M560 176 640 34l12 8-76 142z" /><path fill="#ffd257" stroke="#1c1420" strokeWidth="3" d="M546 166l38 22-6 9-38-22z" />
        {/* Hair */}
        <path fill="#17121d" d="M296 152q-34-30-22-76 18 18 28 12-4-40 34-58 2 22 20 22 16-30 44-32 28 2 44 32 18 0 20-22 38 18 34 58 10 6 28-12 12 46-22 76z" />
        {/* Face with kumadori make-up */}
        <path fill="#fff1dc" stroke="#1c1420" strokeWidth="4" d="M314 126q0-58 86-58t86 58q4 62-34 92-24 18-52 18t-52-18q-38-30-34-92z" />
        <g fill="none" stroke="#e0301e" strokeWidth="8" strokeLinecap="round"><path d="M330 116q18-28 48-18M470 116q-18-28-48-18M328 168q18 6 34 26M472 168q-18 6-34 26M344 204q10 6 16 16M456 204q-10 6-16 16M394 78v18M406 78v18" /></g>
        <g fill="none" stroke="#17121d" strokeWidth="9" strokeLinecap="round"><path d="M334 128q24-22 52 2M466 128q-24-22-52 2" /></g>
        <ellipse cx="360" cy="146" rx="21" ry="13" fill="#fff" stroke="#17121d" strokeWidth="3.5" /><ellipse cx="440" cy="146" rx="21" ry="13" fill="#fff" stroke="#17121d" strokeWidth="3.5" /><circle cx="367" cy="147" r="6.5" /><circle cx="433" cy="147" r="6.5" />
        <path fill="none" stroke="#17121d" strokeWidth="4" strokeLinecap="round" d="M390 150q-6 20-10 26 8 8 20 5 12 3 20-5-4-6-10-26" /><path fill="#8e1d18" stroke="#17121d" strokeWidth="4" d="M364 200q36-14 72 0-8 20-36 20t-36-20z" /><path fill="#fff" d="M372 199q28-9 56 0l-3 6q-25-7-50 0z" />
        <path fill="#ffd257" stroke="#1c1420" strokeWidth="3" d="M318 92q82-46 164 0l-3 13q-79-42-158 0z" /><circle cx="400" cy="74" r="11" fill="#e0301e" stroke="#1c1420" strokeWidth="3" />
      </g>
      <path fill="#30203c" d="M160 304h480v24H160z" /><path fill="#ffd257" d="M160 304h480v5H160z" />
      {Array.from({ length: 10 }, (_, i) => <Lantern key={i} x={184 + i * 48} y={302} size={0.62} fill={i % 2 ? "#ffb52e" : "#ff5a3c"} />)}
      {/* The dancers */}
      <path fill="#1a1230" d="M0 332h800v48H0z" />
      {Array.from({ length: 13 }, (_, i) => 30 + i * 62).map((x, i) => (
        <g key={x} transform={`translate(${x} 352)`}><g className="animate-hop" style={{ animationDelay: `${-(i % 4) * 0.22}s` }}><path fill="#f3f0ff" d="M-11 0q0-30 11-30T11 0z" /><path fill={i % 2 ? "#ff6f91" : "#5fd0c5"} d="M-11-16h22v7h-22z" /><circle cy="-35" r="7" fill="#f1c79b" /><path fill={i % 3 ? "#ffd257" : "#ff5a3c"} d="M-13-38q13-24 26 0-13-6-26 0z" /></g></g>
      ))}
    </>
  );
}

/** Half the width of the land at a height in the picture: the town stands on a strip that is narrow in the middle. */
const width = (y: number) => 84 + ((y - 236) / 60) ** 2 * (y < 236 ? 150 : 132);
/** The lights of the town, larger towards the viewer. */
const LIGHTS = scatter(520, 29).map(([a, b]) => {
  const y = 168 + b ** 0.8 * 170;
  return { x: Math.round(400 + (a * 2 - 1) * (width(y) - 3)), y: Math.round(y), near: y < 215 ? 0 : y < 275 ? 1 : 2 };
});

export function Hakodate() {
  return (
    <>
      <Sky id="hakodate" colors={["#0b1233", "#25346e", "#67568e"]} />
      <Stars seed={17} count={50} height={120} />
      <path fill="#1a2350" d="M0 156q120-34 250-14t210-16 200 16 140-12v40H0z" />
      <path fill="#0e1a42" d="M0 164h800v190H0z" />
      <path fill="#2b2f58" d={`M${Array.from({ length: 19 }, (_, i) => 164 + i * 10).map((y) => `${(400 - width(y)).toFixed(0)} ${y}`).join("L")}L${Array.from({ length: 19 }, (_, i) => 344 - i * 10).map((y) => `${(400 + width(y)).toFixed(0)} ${y}`).join("L")}Z`} />
      <path fill="#ffb84d" opacity=".16" d={`M${Array.from({ length: 19 }, (_, i) => 164 + i * 10).map((y) => `${(400 - width(y)).toFixed(0)} ${y}`).join("L")}L${Array.from({ length: 19 }, (_, i) => 344 - i * 10).map((y) => `${(400 + width(y)).toFixed(0)} ${y}`).join("L")}Z`} />
      {["#ffd98a", "#fff3cf", "#ffb35c", "#ff8f6b", "#a8dcff"].flatMap((color, c) =>
        [0, 1, 2].map((far) => (
          <path
            key={`${color}${far}`} stroke={color} strokeWidth={[2, 3, 4.2][far]} strokeLinecap="round" opacity={0.85} className={c === 1 ? "animate-twinkle" : undefined} style={{ animationDelay: `${-far}s` }}
            d={LIGHTS.filter((l, i) => i % 5 === c && l.near === far).map((l) => `M${l.x} ${l.y}h0`).join("")}
          />
        )),
      )}
      <g fill="none" stroke="#ffe7ad" strokeWidth="2.5" strokeDasharray="2 6" strokeLinecap="round"><path d="M392 340Q408 260 396 168M330 340Q392 252 372 168M474 340Q412 252 424 168" /></g>
      {/* Squid boats */}
      {[[92, 214], [170, 252], [690, 206], [628, 262]].map(([x, y], i) => <g key={x} transform={`translate(${x} ${y})`}><g className="animate-bob" style={{ animationDelay: `${-i}s` }}><circle r="16" cy="-4" fill="#dff6ff" opacity=".25" /><path fill="#e8f7ff" d="M-9-6H9v3H-9z" /><path fill="#8fa2c8" d="M-12 0h24l-4 6H-8z" /></g></g>)}
      {/* The mountain and its cable car */}
      <path fill="#10173a" d="M0 322q150 24 300 26t500-26v60H0z" />
      <path stroke="#5d6a99" strokeWidth="2.5" d="M0 318 800 66" />
      <g className="animate-cable"><path stroke="#5d6a99" strokeWidth="3" d="M560 142v20" /><rect x="532" y="160" width="56" height="34" rx="7" fill="#f7f9fc" /><path fill="#ffdf8a" d="M538 166h44v13h-44z" /><path fill="#d7263d" d="M532 183h56v5h-56z" /></g>
      <Pine x={62} y={354} size={0.9} fill="#1c2b4d" snow="#8fa3cf" /><Pine x={110} y={360} size={0.65} fill="#1c2b4d" snow="#8fa3cf" /><Pine x={738} y={352} size={0.95} fill="#1c2b4d" snow="#8fa3cf" />
    </>
  );
}

export function Sapporo() {
  return (
    <>
      <Sky id="sapporo" colors={["#27356f", "#6d6fae", "#f1b9b0"]} />
      <Stars seed={5} count={24} height={90} />
      <Towers boxes={[[0, 156, 78], [84, 190, 60], [612, 176, 62], [680, 130, 60], [746, 170, 54]]} fill="#39457f" />
      <path fill="#dfe8f6" d="M0 316q200-20 400-10t400-6v80H0z" />
      <path fill="none" stroke="#28325f" strokeWidth="2" d={`M0 200${Array.from({ length: 16 }, (_, i) => `L${i * 50 + 50} ${(200 + Math.sin((i + 1) * 1.57) * 9).toFixed(0)}`).join("")}`} />
      <g>{Array.from({ length: 17 }, (_, i) => <circle key={i} cx={i * 50} cy={200 + Math.sin(i * 1.57) * 9} r="4.5" fill={["#ffd257", "#ff8f8f", "#8fe3ff"][i % 3]} className="animate-twinkle" style={{ animationDelay: `${-(i % 5)}s` }} />)}</g>
      {/* The Clock Tower */}
      <g>
        <path fill="#f6f4ec" d="M262 214h236v112H262z" /><g stroke="#d9d5c6" strokeWidth="1.5">{[232, 250, 268, 286, 304].map((y) => <path key={y} d={`M262 ${y}h236`} />)}</g>
        <path fill="#b8322a" d="M246 218 288 158h184l42 60z" /><path fill="#fff" d="M288 158h184l16 23q-24-8-40 2t-44-4-44 6-42-6-46 2z" />
        <path fill="#f6f4ec" d="M344 96h72v78h-72z" /><path fill="#b8322a" d="M334 100 380 48l46 52z" /><path fill="#fff" d="M358 73l22-25 22 25q-10 5-22 0t-22 0z" /><path stroke="#b8322a" strokeWidth="4" d="M380 50V30" /><path fill="#d7263d" d="m380 20 3 7 7 .6-5.400 4.600L386 39l-6-4-6 4 1.400-6.800L370 27.600l7-.6z" />
        <circle cx="380" cy="132" r="25" fill="#fff" stroke="#2f3c5c" strokeWidth="4" /><g stroke="#2f3c5c" strokeLinecap="round"><path strokeWidth="4" d="M380 132v-14" /><path strokeWidth="3" d="M380 132l13 8" /><path strokeWidth="2" d="M380 112v3M380 149v3M360 132h3M397 132h3" /></g>
        <g fill="#ffd77a" stroke="#8a2a22" strokeWidth="3">{[278, 318, 418, 458].map((x) => <path key={x} d={`M${x} 238h24v34h-24z`} />)}{[278, 318, 418, 458].map((x) => <path key={`l${x}`} d={`M${x} 288h24v26h-24z`} />)}</g>
        <path fill="#8a2a22" d="M362 268h36v58h-36z" /><path fill="#ffd77a" d="M367 274h11v26h-11zM382 274h11v26h-11z" /><path fill="#b8322a" d="M350 268 380 248l30 20z" /><path fill="#fff" d="M362 260l18-12 18 12q-18 4-36 0z" />
      </g>
      {/* Poko in snow */}
      <g transform="translate(590 344)">
        <path fill="#c4d6ee" d="M-62 0h124v-20H-62z" /><g fill="#fff" stroke="#b5c9e6" strokeWidth="2.5"><path d="M-42-18q-4-52 42-54 46 2 42 54z" /><path d="M-32-104l-6-24 24 8zM32-104l6-24-24 8z" /><ellipse cy="-90" rx="42" ry="32" /></g>
        <path fill="#dce8f7" d="M-34-94q8-12 24-6 0 16-16 16-10 0-8-10zM34-94q-8-12-24-6 0 16 16 16 10 0 8-10z" /><circle cx="-18" cy="-93" r="4" fill="#33406e" /><circle cx="18" cy="-93" r="4" fill="#33406e" /><ellipse cy="-80" rx="9" ry="6" fill="#33406e" /><path fill="none" stroke="#33406e" strokeWidth="2.5" strokeLinecap="round" d="M-9-72q5 6 9 0 4 6 9 0" />
        <path fill="#fff" stroke="#b5c9e6" strokeWidth="2.5" d="M-30-114q0-26 30-26t30 26q-30 9-60 0z" /><circle cy="-126" r="6" fill="#dce8f7" /><path fill="#d7263d" d="M-28-60q28 12 56 0v9q-28 12-56 0zM14-52h11l2 22H16z" />
      </g>
      <path fill="#f7faff" d="M0 340q120-16 260-4t540-6v52H0z" />
      <Pine x={66} y={346} size={1.05} fill="#3f6a74" snow="#fff" /><Pine x={178} y={350} size={0.8} fill="#3f6a74" snow="#fff" /><Pine x={728} y={348} size={0.95} fill="#3f6a74" snow="#fff" />
    </>
  );
}

export function Wakkanai() {
  return (
    <>
      <Sky id="wakkanai" colors={["#31508f", "#d98ba0", "#ffe0ad"]} />
      <circle cx="560" cy="236" r="34" fill="#fff6d6" /><circle cx="560" cy="236" r="58" fill="#fff6d6" opacity=".3" />
      <Cloud x={160} y={92} fill="#f3c1c4" opacity={0.7} /><Cloud x={690} y={70} size={0.8} fill="#f3c1c4" opacity={0.7} from={8} />
      <path fill="#8a86b0" d="M430 240q60-22 130-16t110-12 130 14v16z" />
      <path fill="#4c7aa0" d="M0 238h800v110H0z" /><path fill="#ffe7b8" opacity=".6" d="M500 246h120v4H500zM516 260h88v4h-88zM508 276h104v4H508z" />
      <Waves y={270} fill="#3f6a92" opacity={0.7} />
      {/* Wind turbines on the hills */}
      <path fill="#cfdcec" d="M0 252q90-46 190-30 90 14 190 84v40H0z" />
      {[[66, 238, 1], [142, 226, 0.85], [214, 234, 0.7]].map(([x, y, s], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}><path fill="#fff" d="M-3 0-1.5-92h3L3 0z" /><g transform="translate(0 -92)"><g className="animate-turn" style={{ animationDelay: `${-i * 1.7}s` }}>{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} fill="#fff" d="M-2 0 0-46 3 0z" />)}</g><circle r="4" fill="#dfe6ef" /></g></g>
      ))}
      <Waves y={306} fill="#335a80" delay={2} />
      <path fill="#eef4fb" d="M0 336q160-22 330-14t470-8v70H0z" />
      {/* The monument to the northernmost point */}
      <g transform="translate(400 326)">
        <path fill="#9aa5b8" d="M-86 0h172v-10H-86zM-68-10H68v-10H-68z" />
        <path fill="#7e8a9f" d="M0-190 58-20H40L0-146z" /><path fill="#b7c0cf" d="M0-190-58-20h18L0-146z" /><path fill="#e8edf4" d="M-6-190h12L4-140h-8z" />
        <circle cy="-50" r="25" fill="none" stroke="#8d98ab" strokeWidth="7" /><text y="-41" textAnchor="middle" fontSize="26" fontWeight="900" fill="#4b5872" className="font-display">N</text>
      </g>
      {/* The lighthouse */}
      <g transform="translate(676 326)"><path fill="#fff" d="M-19 0l5-96h28l5 96z" /><path fill="#d7263d" d="M-17.700-24h35.400L19 0h-38zM-15.600-68h31.200l1.200 22h-33.600z" /><path fill="#33406e" d="M-11-114h22v18h-22z" /><path fill="#fff0a8" className="animate-twinkle" d="M-7-111H7v12H-7z" /><path fill="#d7263d" d="M-14-114Q0-134 14-114z" /></g>
      <Roof cx={228} y={318} w={96} h={24} fill="#4b5872" top={0.6} /><path fill="#c9b79a" d="M190 316h76v24h-76z" /><path fill="#ffd77a" d="M202 322h16v12h-16zM238 322h16v12h-16z" />
    </>
  );
}
