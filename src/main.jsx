import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import RecruitScreen from "./RecruitScreen";
import { isMuted, playSound, setMuted as saveMuted } from "./audio";

const MOVES = {
  pep: {
    name: "Pep Talk",
    kind: "Popular",
    pow: 18,
    cd: 0,
    desc: "Reliable encouragement",
  },
  logic: {
    name: "Quick Logic",
    kind: "Smart",
    pow: 22,
    cd: 0,
    desc: "Reliable analysis",
  },
  joke: {
    name: "Perfect Comeback",
    kind: "Popular",
    pow: 25,
    cd: 2,
    desc: "Powerful · 2-turn cooldown",
  },
  breathe: {
    name: "Box Breathing",
    kind: "Tough",
    pow: 14,
    heal: 12,
    cd: 1,
    desc: "Heal 12 · 1-turn cooldown",
  },
  notes: {
    name: "Share Notes",
    kind: "Smart",
    pow: 24,
    cd: 1,
    desc: "Powerful · 1-turn cooldown",
  },
  distract: {
    name: "Hallway Diversion",
    kind: "Popular",
    pow: 20,
    cd: 0,
    desc: "Reliable diversion",
  },
  ace: {
    name: "Ace the Question",
    kind: "Smart",
    pow: 29,
    desc: "Show your work",
  },
  snack: {
    name: "Emergency Snack",
    kind: "Tough",
    pow: 0,
    heal: 28,
    cd: 3,
    desc: "Heal 28 · 3-turn cooldown",
  },
};
Object.assign(MOVES, {
  pep: {
    ...MOVES.pep,
    kind: "Popular",
    cost: 2,
    desc: "18 power. Reliable Popular move. Costs 2 Energy.",
  },
  logic: {
    ...MOVES.logic,
    kind: "Smart",
    cost: 2,
    desc: "22 power. Reliable Smart move. Costs 2 Energy.",
  },
  joke: {
    ...MOVES.joke,
    kind: "Popular",
    cost: 5,
    desc: "25 power. Strong Popular move. Costs 5 Energy.",
  },
  breathe: {
    ...MOVES.breathe,
    kind: "Tough",
    cost: 3,
    desc: "14 power and restore 12 Composure. Costs 3 Energy.",
  },
  notes: {
    ...MOVES.notes,
    kind: "Smart",
    cost: 4,
    desc: "24 power. Strong Smart move. Costs 4 Energy.",
  },
  distract: {
    ...MOVES.distract,
    kind: "Popular",
    cost: 3,
    desc: "20 power. Buys time using confidence. Costs 3 Energy.",
  },
  ace: {
    ...MOVES.ace,
    kind: "Smart",
    cost: 5,
    desc: "29 power. Heavy Smart move. Costs 5 Energy.",
  },
  snack: {
    ...MOVES.snack,
    kind: "Tough",
    cost: 4,
    desc: "Restore 28 Composure. Costs 4 Energy.",
  },
});
const ENEMY_MOVES = {
  Popular: ["Cutting Remark", "Popular", "A sharp comment lands."],
  Tough: ["Pressure Play", "Tough", "The tension keeps building."],
  Smart: ["Pop Question", "Smart", "You are put on the spot."],
};
const FRIENDS = {
  efe: {
    name: "Efe",
    role: "Determined Freshman",
    max: 100,
    moves: ["logic", "pep", "breathe", "joke"],
    sprite: "efe",
    affinity: "Smart",
  },
  mira: {
    name: "Elif",
    role: "Study Buddy",
    max: 82,
    moves: ["notes", "pep", "snack"],
    sprite: "mira",
    affinity: "Smart",
    bio: "Solves problems under pressure and shares notes that hit hard in Wits challenges.",
  },
  jay: {
    name: "Adam",
    role: "Hallway Expert",
    max: 88,
    moves: ["distract", "joke", "breathe"],
    sprite: "jay",
    affinity: "Popular",
    bio: "Knows every shortcut and uses humor to defuse Charm challenges.",
  },
  nia: {
    name: "Zeynep",
    role: "Debate Captain",
    max: 78,
    affinity: "Popular",
    moves: ["pep", "joke", "logic"],
    sprite: "mira",
    bio: "Turns tense conversations around with confidence and quick thinking.",
  },
  leo: {
    name: "Michael",
    role: "Wellness Monitor",
    max: 94,
    affinity: "Tough",
    moves: ["breathe", "snack", "distract"],
    sprite: "jay",
    bio: "Keeps the crew steady and restores Composure when a fight drags on.",
  },
  dj: {
    name: "DJ",
    role: "Team Motivator",
    max: 86,
    affinity: "Popular",
    moves: ["pep", "distract", "snack"],
    sprite: "jay",
    bio: "Keeps everyone moving with confidence and timely recovery.",
  },
  ruzgar: {
    name: "Ruzgar",
    role: "Chess Club Tactician",
    max: 80,
    affinity: "Smart",
    moves: ["logic", "notes", "breathe"],
    sprite: "jay",
    bio: "Reads the next move and excels in Smart challenges.",
  },
};
const NODES = {
  start: {
    time: "7:52 AM",
    place: "Outside • Main Steps",
    title: "First bell in 8 minutes",
    text: "Bartram High towers above you. Two ways in—and neither looks simple.",
    choices: [
      ["Face the bullies", "bullies"],
      ["Try the front office", "secretary"],
    ],
  },
  bullies: {
    time: "7:53 AM",
    place: "Outside • Main Steps",
    enemy: "The Gatekeepers",
    max: 78,
    kind: "Popular",
    text: "Dre and his crew block the stairs. “Freshmen use the side door.”",
    reward: "jay",
    win: "hall",
  },
  secretary: {
    time: "7:54 AM",
    place: "Front Office",
    enemy: "Ms. Clipboard",
    max: 72,
    kind: "Smart",
    text: "“Late slip, student ID, and a reason you’re not in homeroom?”",
    reward: "mira",
    win: "hall",
  },
  hall: {
    time: "8:06 AM",
    place: "First Floor • Main Hall",
    title: "Made it inside!",
    text: "The warning bell echoes. Your schedule says Biology, but a Math quiz is posted down the hall.",
    choices: [
      ["Go to Biology", "bio"],
      ["Take on Math", "math"],
    ],
  },
  bio: {
    time: "8:12 AM",
    place: "Room 214 • Biology",
    enemy: "Pop Quiz: Cell Division",
    max: 86,
    kind: "Smart",
    text: "Mr. Moss flips the board. “Clear your desks. Five questions.”",
    win: "lunch",
  },
  math: {
    time: "8:12 AM",
    place: "Room 108 • Algebra",
    enemy: "The Variable X",
    max: 90,
    kind: "Tough",
    text: "A problem fills the board. Everyone turns to see who will solve it.",
    win: "lunch",
  },
  lunch: {
    time: "11:31 AM",
    place: "Cafeteria Junction",
    title: "Lunch rush",
    text: "The cafeteria is packed. You can brave the lunch line, or join students eating in the courtyard.",
    choices: [
      ["Enter the lunch line", "line"],
      ["Eat outside", "outside"],
    ],
  },
  line: {
    time: "11:34 AM",
    place: "Cafeteria • Lunch Line",
    enemy: "The Lunch Rush",
    max: 102,
    kind: "Popular",
    text: "Trays clatter. Someone cuts the line. The last pizza slice is getting away.",
    win: "end",
  },
  outside: {
    time: "11:35 AM",
    place: "Courtyard",
    enemy: "Coach Whistle",
    max: 96,
    kind: "Smart",
    text: "“Courtyard is for clubs today!” You’ll need a convincing case to stay.",
    win: "end",
  },
  end: {
    time: "3:04 PM",
    place: "Front Steps • Dismissal",
    title: "Day one: survived!",
    text: "The final bell rings. You didn’t just get through Bartram High—you found your people.",
    choices: [],
  },
};
const strong = { Popular: "Tough", Tough: "Smart", Smart: "Popular" };

function Pixel({ who = "efe", big = false }) {
  return (
    <div
      role="img"
      aria-label={FRIENDS[who]?.name || who}
      className={"pixel " + who + (big ? " big" : "")}
    />
  );
}
function App() {
  const [node, setNode] = useState("start"),
    [party, setParty] = useState(["efe"]),
    [active, setActive] = useState("efe"),
    [hp, setHp] = useState({
      efe: 100,
      mira: 82,
      jay: 88,
      nia: 78,
      leo: 94,
      dj: 86,
      ruzgar: 80,
    }),
    [enemyHp, setEnemyHp] = useState(0),
    [log, setLog] = useState([]),
    [turn, setTurn] = useState(true),
    [flash, setFlash] = useState(""),
    [heroFlash, setHeroFlash] = useState(""),
    [effect, setEffect] = useState(null),
    [energy, setEnergy] = useState(10),
    [braced, setBraced] = useState(false),
    [recruit, setRecruit] = useState(null),
    [muted, setMuted] = useState(isMuted());
  const scene = NODES[node],
    fighter = FRIENDS[active];
  useEffect(() => {
    if (scene.enemy) {
      setEnemyHp(scene.max);
      setLog([`${scene.enemy} challenges Efe!`]);
      setTurn(true);
      setActive("efe");
      setEnergy(10);
      setBraced(false);
      setEffect(null);
    }
  }, [node]);
  const go = (n) => setNode(n);
  function attack(id) {
    if (!turn || energy < MOVES[id].cost) return;
    const m = MOVES[id],
      boost =
        strong[m.kind] === scene.kind
          ? 1.45
          : strong[scene.kind] === m.kind
            ? 0.72
            : 1;
    const dmg = Math.round((m.pow || 0) * boost + Math.random() * 5);
    const heal = m.heal || 0;
    setTurn(false);
    setEnergy((e) => Math.max(0, e - m.cost));
    setEffect({
      side: "enemy",
      name: m.name,
      kind: m.kind,
      dmg,
      quality: boost > 1 ? "great" : boost < 1 ? "poor" : "normal",
    });
    playSound("attack", m.kind);
    if (dmg) setTimeout(() => playSound("damage", boost > 1 ? "great" : "normal"), 90);
    if (heal) playSound("heal");
    setFlash(boost > 1 ? "hit greatHit" : boost < 1 ? "hit poorHit" : "hit");
    setTimeout(() => {
      setFlash("");
      setEffect(null);
    }, 5000);
    let next = Math.max(0, enemyHp - dmg);
    setEnemyHp(next);
    setHp((x) => ({ ...x, [active]: Math.min(fighter.max, x[active] + heal) }));
    let msg = `${fighter.name} used ${m.name}! ${dmg ? dmg + " Composure damage." : ""}${boost > 1 ? " Super effective!" : ""}${heal ? " +" + heal + " Composure." : ""}`;
    setLog((x) => [msg, ...x].slice(0, 4));
    if (next <= 0) {
      setTimeout(() => victory(), 5200);
      return;
    }
    setTimeout(() => enemyTurn(), 5200);
  }
  function enemyTurn(forceBrace = false) {
    const [name, kind, desc] = ENEMY_MOVES[scene.kind],
      base = 10 + Math.floor(Math.random() * 8),
      mod =
        strong[scene.kind] === fighter.affinity
          ? 1.25
          : strong[fighter.affinity] === scene.kind
            ? 0.75
            : 1,
      dmg = Math.round(base * mod * (braced || forceBrace ? 0.5 : 1));
    setBraced(false);
    setEffect({
      side: "hero",
      name,
      kind,
      dmg,
      quality: dmg >= 17 ? "great" : "normal",
    });
    playSound("attack", kind);
    setTimeout(() => playSound("damage", dmg >= 17 ? "great" : "normal"), 90);
    setHeroFlash(dmg >= 17 ? "heroHit greatHit" : "heroHit");
    setTimeout(() => {
      setHeroFlash("");
      setEffect(null);
    }, 5000);
    setHp((x) => {
      let left = Math.max(0, x[active] - dmg);
      setLog((l) =>
        [
          `${scene.enemy} used ${name} (${kind})! ${dmg} composure lost.`,
          ...l,
        ].slice(0, 4),
      );
      if (left === 0)
        setTimeout(() => {
          const alive = party.find((p) => p !== active && x[p] > 0);
          if (alive) {
            setActive(alive);
            setLog((l) => [`${FRIENDS[alive].name} steps in!`, ...l]);
          } else {
            setEnemyHp(scene.max);
            setHp((h) =>
              Object.fromEntries(
                Object.keys(h).map((k) => [k, FRIENDS[k].max]),
              ),
            );
            setLog(["Efe takes a breath and tries the encounter again."]);
          }
        }, 5200);
      return { ...x, [active]: left };
    });
    setTimeout(() => {
      setEnergy((e) => Math.min(10, e + 1));
      setTurn(true);
    }, 5200);
  }
  function brace() {
    if (!turn) return;
    setTurn(false);
    playSound("brace");
    setBraced(true);
    setEnergy((e) => Math.min(10, e + 3));
    setLog((l) =>
      [`${fighter.name} braces: next damage halved, +3 Energy.`, ...l].slice(
        0,
        4,
      ),
    );
    setTimeout(() => enemyTurn(true), 500);
  }
  function victory() {
    playSound("victory");
    const options =
      node === "bullies" || node === "secretary"
        ? ["jay", "mira"]
        : node === "bio" || node === "math"
          ? party.includes("jay")
            ? ["leo", "nia"]
            : ["dj", "ruzgar"]
          : null;
    if (options && options.some((id) => !party.includes(id))) {
      setTimeout(
        () =>
          setRecruit({
            candidates: options.filter((id) => !party.includes(id)),
            next: scene.win,
          }),
        850,
      );
    } else setTimeout(() => go(scene.win), 700);
  }
  function chooseRecruit(id) {
    playSound("recruit");
    setParty((p) => (p.includes(id) ? p : [...p, id]));
    setHp((current) => ({ ...current, [id]: FRIENDS[id].max }));
    setLog([`${FRIENDS[id].name} joined your crew!`]);
    const next = recruit.next;
    setRecruit(null);
    go(next);
  }
  function reset() {
    setNode("start");
    setParty(["efe"]);
    setHp({
      efe: 100,
      mira: 82,
      jay: 88,
      nia: 78,
      leo: 94,
      dj: 86,
      ruzgar: 80,
    });
    setActive("efe");
    setLog([]);
  }
  return (
    <main>
      <header>
        <div className="brand">
          <span>BARTRAM</span>
          <strong>HIGH</strong>
          <small>★ A SCHOOL DAY RPG ★</small>
        </div>
        <div className="time">
          DAY 1 <b>{scene.time}</b>
        </div>
        <button className="soundToggle" aria-label={muted ? "Turn sound on" : "Mute sound"} aria-pressed={muted} title={muted ? "Turn sound on" : "Mute sound"} onClick={() => { const next = !muted; setMuted(next); saveMuted(next); }}>
          {muted ? "SOUND OFF" : "SOUND ON"}
        </button>
      </header>
      {recruit ? (
        <RecruitScreen
          candidates={recruit.candidates}
          friends={FRIENDS}
          moves={MOVES}
          onChoose={chooseRecruit}
        />
      ) : (
        <>
      <section className={"scene " + (scene.enemy ? "battle " : "") + node} onClick={() => effect && setEffect(null)}>
            <div className="location">⌖ {scene.place}</div>
            <div className="cloud c1" />
            <div className="cloud c2" />
            <div className="campusShade" />
            {scene.enemy ? (
              <Battle
                scene={scene}
                fighter={fighter}
                hp={hp}
                enemyHp={enemyHp}
                active={active}
                flash={flash}
                heroFlash={heroFlash}
                effect={effect}
              />
            ) : (
              <Pixel who="efe" big />
            )}
          </section>
          <section className="panel">
            {scene.enemy ? (
              <>
                <div className="dialog">
                  <span>{scene.enemy}</span>
                  {scene.text}
                  <div className="matchupReadout">
                    <b>{scene.kind} opponent</b>
                    <span>
                      {fighter.name}: {fighter.affinity}
                    </span>
                    <strong>
                      {strong[scene.kind] === fighter.affinity
                        ? `WEAK: switch or Brace before the next attack.`
                        : strong[fighter.affinity] === scene.kind
                          ? `RESISTS: ${fighter.name} is a good matchup.`
                          : `NEUTRAL: switching is optional.`}
                    </strong>
                  </div>
                  <div
                    className="enemyIntent"
                    title="The opponent will use this ability after your action."
                  >
                    <b>NEXT:</b> {ENEMY_MOVES[scene.kind][0]}{" "}
                    <i>{scene.kind}</i> · 10–17 damage
                  </div>
                </div>
                <details className="battleGuide">
                  <summary>How to battle</summary>
                  <div>
                    <p>
                      Reduce their <b>Composure</b> before your crew loses all of theirs.
                    </p>
                    <p>
                      <strong>Charm beats Toughness</strong> ·{" "}
                      <strong>Toughness beats Wits</strong> ·{" "}
                      <strong>Wits beats Charm</strong>
                    </p>
                    <p>
                      This is a <b>{scene.kind}</b> challenge. Use{" "}
                      <b>
                        {Object.keys(strong).find(
                          (k) => strong[k] === scene.kind,
                        )}
                      </b>{" "}
                      moves for extra damage. Moves spend shared Energy, which
                      refills by 1 after each enemy turn. Brace to halve the
                      next hit and restore 3 Energy. Composure persists between
                      encounters.
                    </p>
                  </div>
                </details>
                <details className="helpDrawer">
                  <summary>?</summary>
                  <div>
                    <h3>Battle help</h3>
                    <p>
                      Both sides use <b>Composure</b> as health.
                    </p>
                    <p>
                      <b>
                        Popular beats Tough · Tough beats Smart · Smart beats
                        Popular.
                      </b>
                    </p>
                    <p>
                      The NEXT box previews the incoming attack. If it says
                      WEAK, switch to a friend who resists that type or use
                      Brace. Switching changes your active fighter immediately.
                    </p>
                    <p>
                      Moves spend Energy. Brace halves the next hit and restores
                      3 Energy.
                    </p>
                  </div>
                </details>
                <div className="combat">
                  <div className="moves">
                    <div
                      className="energyBar"
                      title="Shared resource. Refills 1 after each enemy turn; Brace restores 3."
                    >
                      <b>ENERGY {energy}/10</b>
                      <meter min="0" max="10" value={energy} />
                    </div>
                    {fighter.moves.map((id) => (
                      <button
                        key={id}
                        onClick={() => attack(id)}
                        disabled={
                          !turn || hp[active] <= 0 || energy < MOVES[id].cost
                        }
                        title={MOVES[id].desc}
                      >
                        <i>{MOVES[id].kind}</i>
                        <b>{MOVES[id].name}</b>
                        <small>
                          {MOVES[id].cost} ENERGY · {MOVES[id].desc}
                        </small>
                      </button>
                    ))}
                    <button
                      className="braceMove"
                      onClick={brace}
                      disabled={!turn}
                      title="Costs 0. Halves the next incoming hit and restores 3 Energy."
                    >
                      <i>Guard</i>
                      <b>Brace</b>
                      <small>
                        0 ENERGY · Halve next hit · Restore 3 Energy
                      </small>
                    </button>
                  </div>
                  <div className="log">
                    {log.map((x, i) => (
                      <p key={i}>
                        {i === 0 ? "› " : ""}
                        {x}
                      </p>
                    ))}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="story">
                  <span>{scene.title}</span>
                  <p>{scene.text}</p>
                </div>
                <div className="choices">
                  {scene.choices.map(([a, b]) => (
                    <button onClick={() => go(b)} key={b}>
                      {a}
                      <b>›</b>
                    </button>
                  ))}
                  {node === "end" && (
                    <button onClick={reset}>
                      Play again <b>↻</b>
                    </button>
                  )}
                </div>
              </>
            )}
          </section>
        </>
      )}
      <footer>
        <span>CREW</span>
        {party.map((p) => (
          <button
            className={p === active ? "on" : ""}
            onClick={() => { if (scene.enemy && hp[p] > 0 && p !== active) { playSound("switch"); setActive(p); } }}
            key={p}
          >
            <Pixel who={p} />
            <b>{FRIENDS[p].name}</b>
            <em className="crewType">{FRIENDS[p].affinity}</em>
            <small>
              {hp[p]}/{FRIENDS[p].max}
            </small>
          </button>
        ))}
        <div className="hint">TIP: Charm → Toughness → Wits → Charm</div>
      </footer>
    </main>
  );
}
function Battle({
  scene,
  fighter,
  hp,
  enemyHp,
  active,
  flash,
  heroFlash,
  effect,
}) {
  let look =
    scene.enemy === "The Gatekeepers"
      ? "gatekeepers"
      : scene.enemy === "Ms. Clipboard"
        ? "secretary"
        : scene.enemy.includes("Cell Division")
          ? "biology"
          : scene.enemy === "The Variable X"
            ? "algebra"
            : scene.enemy === "The Lunch Rush"
              ? "cafeteriaEnemy"
              : "coach";
  return (
    <>
      <div className={"enemy " + flash}>
        <div className={"enemySprite " + look}>
          <div>!</div>
        </div>
        <div className="card">
          <b>{scene.enemy}</b>
          <small>{scene.kind} challenge</small>
          <meter min="0" max={scene.max} value={enemyHp} />
          <span>
            {enemyHp}/{scene.max} COMPOSURE
          </span>
        </div>
      </div>
      <div className={"hero " + heroFlash}>
        <Pixel who={fighter.sprite} big />
        <div className="card">
          <b>{fighter.name}</b>
          <small>{fighter.role}</small>
          <meter min="0" max={fighter.max} value={hp[active]} />
          <span>
            {hp[active]}/{fighter.max} COMPOSURE
          </span>
        </div>
      </div>
      {effect && (
        <div
          className={`attackFx ${effect.side} ${effect.kind.toLowerCase()} ${effect.quality}`}
          role="button"
          tabIndex="0"
          aria-label={`${effect.name}, ${effect.dmg} damage. Click to dismiss.`}
          onClick={(event) => { event.stopPropagation(); setEffect(null); }}
          onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setEffect(null); }}
        >
          <span>{effect.name}</span>
          <b>-{effect.dmg}</b>
          <small>
            {effect.kind}{" "}
            {effect.quality === "great"
              ? "★ SUPER EFFECTIVE"
              : effect.quality === "poor"
                ? "• RESISTED"
                : ""}
          </small>
          <i />
          <i />
          <i />
        </div>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
