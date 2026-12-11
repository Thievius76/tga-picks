import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── Supabase client (filled from env vars) ───────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ─── Season settings — update these each year ─────────────────────────────
const SEASON = "2026";
const PK = `y${SEASON}`; // picks are stored under this key so old years never mix in
const SHOW_TIME = new Date("2026-12-10T19:30:00-05:00"); // 7:30 PM ET
const LOCK_TIME = new Date("2026-12-10T19:00:00-05:00"); // picks lock 30 min before
const ADMIN_PIN = "doritospope"; // case-insensitive
const WINNERS_KEY = `winners_${SEASON}`;
const LOCKED_KEY = `locked_${SEASON}`;

// ─── 2026 nominees (from the official Nov 17 announcement) ────────────────
const CATEGORIES = [
  { id: "goty", name: "Game of the Year", nominees: ["007 First Light", "CONTROL Resonant", "Grand Theft Auto VI", "The Legend of Zelda: Ocarina of Time", "Phantom Blade Zero", "Resident Evil Requiem"] },
  { id: "direction", name: "Best Game Direction", nominees: ["CONTROL Resonant", "Grand Theft Auto VI", "Phantom Blade Zero", "PRAGMATA", "Resident Evil Requiem"] },
  { id: "narrative", name: "Best Narrative", nominees: ["007 First Light", "The Blood of Dawnwalker", "CONTROL Resonant", "Grand Theft Auto VI", "Resident Evil Requiem"] },
  { id: "artdir", name: "Best Art Direction", nominees: ["CONTROL Resonant", "Grand Theft Auto VI", "MOUSE: P.I. for Hire", "The Legend of Zelda: Ocarina of Time", "Phantom Blade Zero"] },
  { id: "score", name: "Best Score and Music", nominees: ["Ace Combat 8: Wings of Theve", "Grand Theft Auto VI", "Mixtape", "The Legend of Zelda: Ocarina of Time", "Phantom Blade Zero"] },
  { id: "audio", name: "Best Audio Design", nominees: ["Ace Combat 8: Wings of Theve", "CONTROL Resonant", "Grand Theft Auto VI", "Resident Evil Requiem", "Star Wars: Galactic Racer"] },
  { id: "perf", name: "Best Performance", nominees: ["Angela Sant'albo (Resident Evil Requiem)", "Liam McIntyre (Marvel's Wolverine)", "Manni L. Perez (Grand Theft Auto VI)", "Patrick Gibson (007 First Light)", "Rahul Kohli (Saros)"] },
  { id: "access", name: "Innovation in Accessibility", nominees: ["Assassin's Creed Black Flag Resynced", "Forza Horizon 6", "Gears of War: E-Day", "Marvel's Wolverine", "Rhythm Heaven Groove"] },
  { id: "impact", name: "Games for Impact", nominees: ["Big Walk", "Cairn", "Forever Ago", "Life is Strange: Reunion", "Lily's World XD", "Mixtape"] },
  { id: "ongoing", name: "Best Ongoing Game", nominees: ["ARC Raiders", "Final Fantasy XIV", "Fortnite", "No Man's Sky", "The Witcher 3: Wild Hunt"] },
  { id: "community", name: "Best Community Support", nominees: ["Crimson Desert", "Helldivers II", "No Man's Sky", "The Witcher 3: Wild Hunt", "Warframe"] },
  { id: "indie", name: "Best Independent Game", nominees: ["Big Walk", "Cairn", "Denshattack!", "Mewgenics!", "Mina the Hollower"] },
  { id: "debutindie", name: "Best Debut Indie Game", nominees: ["Dressmaker", "Esoteric Ebb", "Orbitals", "REPLACED", "Silver Pines"] },
  { id: "mobile", name: "Best Mobile Game", nominees: ["Arknights: Endfield", "Monster Hunter Outlanders", "Neverness to Everness", "Pokemon Champions", "Where Winds Meet"] },
  { id: "vrar", name: "Best VR / AR", nominees: ["Forefront", "Into the Radius 2", "Little Nightmares VR: Altered Echoes", "Teenage Mutant Ninja Turtles: Empire City", "Thief VR: Legacy of Shadow"] },
  { id: "action", name: "Best Action Game", nominees: ["Ace Combat 8: Wings of Theve", "Gears of War: E-Day", "Onimusha: Way of the Sword", "Phantom Blade Zero", "Saros"] },
  { id: "actadv", name: "Best Action / Adventure", nominees: ["007 First Light", "CONTROL Resonant", "Grand Theft Auto VI", "PRAGMATA", "Resident Evil Requiem", "The Legend of Zelda: Ocarina of Time"] },
  { id: "rpg", name: "Best Role-Playing", nominees: ["The Blood of Dawnwalker", "Final Fantasy Resonance", "Fire Emblem: Fortune's Weave", "Monster Hunter Stories 3: Twisted Reflection", "Trails in the Sky 2nd Chapter"] },
  { id: "fight", name: "Best Fighting", nominees: ["2XKO", "Avatar Legends: The Fighting Game", "Invincible VS", "MARVEL Tokon: Fighting Souls", "My Hero Academia: All's Justice"] },
  { id: "family", name: "Best Family", nominees: ["Big Walk", "LEGO Batman: Legacy of the Dark Knight", "Nintendo Switch Sports Resort", "Pokemon Pokopia", "Yoshi and the Mysterious Book"] },
  { id: "simstrat", name: "Best Simulation / Strategy", nominees: ["Mewgenics!", "Planet Zoo 2", "Pokemon Pokopia", "Slay the Spire 2", "Star Wars Zero Company"] },
  { id: "sports", name: "Best Sports / Racing", nominees: ["EA Sports FC 27", "Forza Horizon 6", "Nintendo Switch Sports Resort", "Screamer", "Star Wars: Galactic Racer"] },
  { id: "multi", name: "Best Multiplayer", nominees: ["Big Walk", "Call of Duty: Modern Warfare 4", "Gears of War: E-Day", "Marathon", "Meccha Chameleon", "Orbitals"] },
  { id: "adapt", name: "Best Adaptation", nominees: ["Cyberpunk: Edgerunners 2", "Fallout (Season 2)", "Mortal Kombat II", "Resident Evil", "The Super Mario Galaxy Movie"] },
  { id: "ugc", name: "Best User Creation", nominees: ["A Dream of Silence: Revamped", "Create Aeronautics", "Nopixel V", "Star Wars Droid Tycoon", "TTK"] },
  { id: "creator", name: "Content Creator of the Year", nominees: ["CDawg", "Cellbit", "iShowSpeed", "LilSimsie", "OhnePixel"] },
  { id: "esportsathlete", name: "Best Esports Athlete", nominees: ["Chovy", "Donk", "Erde", "Yatoro", "ZywOo"] },
  { id: "esportsgame", name: "Best Esports Game", nominees: ["Counter-Strike 2", "Dota 2", "League of Legends", "Mobile Legends: Bang Bang", "VALORANT"] },
  { id: "esportsteam", name: "Best Esports Team", nominees: ["Gen.G (LoL)", "LOUD (VALORANT)", "Team Falcons (CS2)", "Team Falcons (Rocket League)", "Team Spirit (Dota 2)", "Team Vitality (CS2)"] },
  { id: "anticipated", name: "Most Anticipated Game", nominees: ["Fable", "Final Fantasy VII Revelation", "God of War Laufey", "Resident Evil Veronica", "The Witcher IV"] },
];
const categories = CATEGORIES;

// ─── Styles ────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'Georgia', serif", background: "#0a0a0f", color: "#e8e0cc", minHeight: "100vh" },
  splash: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center", background: "radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 60%), #0a0a0f" },
  trophyIcon: { fontSize: 56, marginBottom: "1rem" },
  tgaTitle: { fontSize: 13, letterSpacing: 4, textTransform: "uppercase", color: "#c9a84c", marginBottom: "0.5rem" },
  bigTitle: { fontSize: 36, fontWeight: "normal", color: "#e8e0cc", marginBottom: "0.5rem", lineHeight: 1.2 },
  subTitle: { fontSize: 14, color: "#8a8070", marginBottom: "1.5rem" },
  input: { width: "100%", padding: "12px 16px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.5)", color: "#e8e0cc", fontSize: 16, fontFamily: "inherit", borderRadius: 6, outline: "none", textAlign: "center", boxSizing: "border-box" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid rgba(201,168,76,0.2)", background: "#0a0a0f", position: "sticky", top: 0, zIndex: 10 },
  logo: { fontSize: 13, letterSpacing: 3, textTransform: "uppercase", color: "#c9a84c" },
  tabBar: { display: "flex", borderBottom: "1px solid rgba(201,168,76,0.2)", background: "#12121a", overflowX: "auto" },
  sectionLabel: { fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030", marginBottom: 12, paddingBottom: 8, borderBottom: "1px solid rgba(201,168,76,0.2)" },
};

function btn(variant = "outline", extra = {}) {
  const base = { padding: "10px 22px", border: "1px solid #c9a84c", background: "transparent", color: "#c9a84c", fontSize: 13, letterSpacing: 1, cursor: "pointer", borderRadius: 4, fontFamily: "inherit", transition: "all 0.2s", textTransform: "uppercase" };
  // `extra` is applied last so custom colors/sizes always win
  if (variant === "primary") return { ...base, background: "#c9a84c", color: "#0a0a0f", fontWeight: "bold", ...extra };
  if (variant === "danger") return { ...base, borderColor: "#c84040", color: "#c84040", ...extra };
  if (variant === "sm") return { ...base, padding: "5px 12px", fontSize: 11, ...extra };
  return { ...base, ...extra };
}

function timeLeft(target, now) {
  const ms = target - now;
  if (ms <= 0) return null;
  const d = Math.floor(ms / 86400000);
  const h = Math.floor((ms % 86400000) / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  if (d > 0) return `${d}d ${h}h`;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const LOCK_LABEL = "Thu Dec 10 · 7:00 PM ET";

// Names that can't join as a player (compared ignoring case, spaces and punctuation)
const OPENS_KEY = `${PK}_opens`; // per-player count of times they opened their picks page
// Keep any picks already made; fill every empty slot with a random unused nominee
function fillEmpty(picks) {
  const next = {};
  categories.forEach((c) => {
    const slots = [...(picks[c.id] || [])];
    while (slots.length < 3) slots.push("");
    const pool = c.nominees.filter((n) => !slots.includes(n));
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    next[c.id] = slots.map((v) => v || pool.shift() || "");
  });
  return next;
}

const BLOCKED_NAMES = ["ron", "ronald"];
const isBlockedName = (n) => BLOCKED_NAMES.includes(n.toLowerCase().replace(/[^a-z]/g, ""));

// ─── Winner's Circle — past champions (shown until the first admin edit saves to the database)
const HISTORY_KEY = "winners_circle"; // not season-scoped: carries over every year
const DEFAULT_HISTORY = [
  { year: 2025, name: "Zach" }, { year: 2024, name: "Ron" }, { year: 2023, name: "Zach" },
  { year: 2022, name: "Matt" }, { year: 2021, name: "Zach" }, { year: 2020, name: "Zach" },
  { year: 2019, name: "Matt" }, { year: 2018, name: "Zach" }, { year: 2017, name: "Matt" },
  { year: 2016, name: "Matt" },
];

// Points + tiebreaker (most correct #1 picks)
function statsFor(player, winners) {
  let pts = 0, firsts = 0;
  if (!player) return { pts, firsts };
  categories.forEach((cat) => {
    const w = winners[cat.id];
    if (!w) return;
    const rank = (player.picks?.[cat.id] || []).indexOf(w);
    if (rank === 0) { pts += 3; firsts += 1; }
    else if (rank === 1) pts += 2;
    else if (rank === 2) pts += 1;
  });
  return { pts, firsts };
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("splash"); // splash | app
  const [tab, setTab] = useState("picks");
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [players, setPlayers] = useState({});
  const [winners, setWinners] = useState({});
  const [manualLock, setManualLock] = useState(false);
  const [dbError, setDbError] = useState(false);
  const [toast, setToast] = useState(null);
  const [accessDenied, setAccessDenied] = useState(false);
  const [history, setHistory] = useState(DEFAULT_HISTORY);
  const [now, setNow] = useState(Date.now());

  const locked = manualLock || now >= LOCK_TIME.getTime();

  const showToast = useCallback((msg, dur = 2500) => {
    setToast(msg);
    setTimeout(() => setToast(null), dur);
  }, []);

  // Clock tick for countdown + auto-lock
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(t);
  }, []);

  // Load + realtime
  useEffect(() => {
    loadAll();
    const channel = supabase
      .channel("tga-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tga_state" }, (payload) => {
        const row = payload.new;
        if (!row) return;
        if (row.key === WINNERS_KEY) setWinners(row.value || {});
        if (row.key === LOCKED_KEY) setManualLock(row.value?.locked || false);
        if (row.key === HISTORY_KEY && Array.isArray(row.value?.list)) setHistory(row.value.list);
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "tga_players" }, () => loadPlayers())
      .subscribe();
    // Fallback refresh every 30s in case realtime drops (phones sleeping, etc.)
    const poll = setInterval(loadAll, 30000);
    return () => { supabase.removeChannel(channel); clearInterval(poll); };
  }, []);

  async function loadAll() {
    await loadPlayers();
    const { data, error } = await supabase.from("tga_state").select("*");
    if (error) { setDbError(true); return; }
    (data || []).forEach((row) => {
      if (row.key === WINNERS_KEY) setWinners(row.value || {});
      if (row.key === LOCKED_KEY) setManualLock(row.value?.locked || false);
      if (row.key === HISTORY_KEY && Array.isArray(row.value?.list)) setHistory(row.value.list);
    });
  }

  async function loadPlayers() {
    const { data, error } = await supabase.from("tga_players").select("*");
    if (error) { setDbError(true); return {}; }
    setDbError(false);
    const map = {};
    (data || []).forEach((p) => {
      if (p.picks && p.picks[PK]) map[p.name] = { ...p, picks: p.picks[PK], opens: p.picks[OPENS_KEY] || 0 };
    });
    setPlayers(map);
    return map;
  }

  async function upsertState(key, value) {
    const { error } = await supabase.from("tga_state").upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
    if (error) showToast("⚠ Couldn't save — check connection");
  }

  // ── Join ──────────────────────────────────────────────────────────────
  async function joinAs(role, pin) {
    const typed = nameInput.trim();
    if (role === "admin") {
      if ((pin || "").trim().toLowerCase() !== ADMIN_PIN) { showToast("Wrong admin PIN"); return; }
      setIsAdmin(true);
      setCurrentUser(typed || "Admin");
      setScreen("app");
      setTab("admin");
      return;
    }
    if (!typed) { showToast("Enter your name first!"); return; }
    if (isBlockedName(typed)) { setAccessDenied(true); return; }
    // Match an existing player regardless of capitalization ("zach" = "Zach")
    const existing = Object.keys(players).find((n) => n.toLowerCase() === typed.toLowerCase());
    const name = existing || typed;
    if (!existing) {
      if (locked) { showToast("Picks are locked — joining is closed"); return; }
      const { error } = await supabase.from("tga_players").upsert({ name, picks: { [PK]: {}, [OPENS_KEY]: 1 }, updated_at: new Date().toISOString() }, { onConflict: "name" });
      if (error) { showToast("⚠ Couldn't join — check connection"); return; }
      await loadPlayers();
    } else {
      // Count this visit. Read the latest row first so nothing else gets overwritten.
      const { data: row } = await supabase.from("tga_players").select("*").eq("name", name).maybeSingle();
      if (row?.picks) {
        await supabase.from("tga_players").upsert({ name, picks: { ...row.picks, [OPENS_KEY]: (row.picks[OPENS_KEY] || 0) + 1 }, updated_at: row.updated_at }, { onConflict: "name" });
        await loadPlayers();
      }
    }
    setIsAdmin(false);
    setCurrentUser(name);
    setScreen("app");
    setTab("picks");
  }

  async function savePicks(picks) {
    if (!currentUser || isAdmin) return;
    if (manualLock || Date.now() >= LOCK_TIME.getTime()) { showToast("🔒 Picks are locked"); return; }
    const { error } = await supabase.from("tga_players").upsert({ name: currentUser, picks: { [PK]: picks, [OPENS_KEY]: players[currentUser]?.opens || 0 }, updated_at: new Date().toISOString() }, { onConflict: "name" });
    if (error) { showToast("⚠ Not saved — check connection"); return; }
    showToast("✓ Picks saved");
    loadPlayers();
  }

  async function setWinner(catId, value) {
    const updated = { ...winners };
    if (value) updated[catId] = value;
    else delete updated[catId];
    setWinners(updated);
    await upsertState(WINNERS_KEY, updated);
    showToast(value ? `🏆 Winner set: ${value}` : "Winner cleared");
  }

  async function saveHistory(list) {
    setHistory(list);
    await upsertState(HISTORY_KEY, { list });
  }

  // Admin override: works even after the lock, but not once winners are being announced
  async function adminRoll(name) {
    if (!isAdmin) return;
    if (Object.keys(winners).length > 0) { showToast("Winners already announced — picks can't be filled now"); return; }
    const { data: row, error } = await supabase.from("tga_players").select("*").eq("name", name).maybeSingle();
    if (error || !row) { showToast("⚠ Couldn't load that player"); return; }
    const filled = fillEmpty(row.picks?.[PK] || {});
    const { error: e2 } = await supabase.from("tga_players").upsert({ name, picks: { ...row.picks, [PK]: filled }, updated_at: new Date().toISOString() }, { onConflict: "name" });
    if (e2) { showToast("⚠ Couldn't save — try again"); return; }
    showToast(`🎲 Picks filled in for ${name}`);
    loadPlayers();
  }

  async function deletePlayer(name) {
    const { error } = await supabase.from("tga_players").delete().eq("name", name);
    if (error) { showToast("⚠ Couldn't remove — check connection"); return; }
    showToast(`🗑 ${name} removed`);
    loadPlayers();
  }

  async function toggleLock() {
    const next = !manualLock;
    setManualLock(next);
    await upsertState(LOCKED_KEY, { locked: next });
    showToast(next ? "🔒 Picks locked!" : "🔓 Manual lock removed");
  }

  const calc = (name) => statsFor(players[name], winners);

  if (screen === "splash") return (
    <Splash nameInput={nameInput} setNameInput={setNameInput} joinAs={joinAs}
      players={players} locked={locked} now={now} dbError={dbError} toast={toast}
      accessDenied={accessDenied} closeDenied={() => setAccessDenied(false)} />
  );

  return (
    <div style={S.app}>
      <Header currentUser={currentUser} isAdmin={isAdmin} onExit={() => setScreen("splash")} />
      <TabBar tab={tab} setTab={setTab} isAdmin={isAdmin} />
      {dbError && <div style={{ padding: "8px 16px", background: "rgba(200,64,64,0.15)", color: "#e08080", fontSize: 12, textAlign: "center" }}>⚠ Can't reach the database right now — changes may not save.</div>}
      {tab === "picks" && (
        isAdmin
          ? <div style={{ padding: 24, color: "#8a8070", fontSize: 14, textAlign: "center" }}>You're in admin mode. To make your own picks, exit and join as a player.</div>
          : <PicksView key={currentUser} winners={winners} locked={locked} now={now}
              initialPicks={players[currentUser]?.picks || {}} onSave={savePicks} />
      )}
      {tab === "scores" && <ScoreboardView players={players} winners={winners} calc={calc} currentUser={currentUser} locked={locked} />}
      {tab === "breakdown" && <BreakdownView players={players} winners={winners} calc={calc} currentUser={currentUser} locked={locked} />}
      {tab === "circle" && <WinnersCircleView history={history} isAdmin={isAdmin} onSave={saveHistory} showToast={showToast} playerNames={Object.keys(players)} />}
      {tab === "players" && isAdmin && <PlayersView players={players} calc={calc} onDelete={deletePlayer} onRoll={adminRoll} winnersStarted={Object.keys(winners).length > 0} />}
      {tab === "admin" && isAdmin && (
        <AdminView winners={winners} manualLock={manualLock} locked={locked} now={now}
          setWinner={setWinner} toggleLock={toggleLock} players={players} />
      )}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.5)", color: "#e8e0cc", padding: "10px 20px", borderRadius: 6, fontSize: 13, zIndex: 999, whiteSpace: "nowrap", pointerEvents: "none" }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ─── Splash Screen ────────────────────────────────────────────────────────
function Splash({ nameInput, setNameInput, joinAs, players, locked, now, dbError, toast, accessDenied, closeDenied }) {
  const [showPin, setShowPin] = useState(false);
  const [pin, setPin] = useState("");
  const playerNames = Object.keys(players).sort((a, b) => a.localeCompare(b));
  const left = timeLeft(LOCK_TIME, now);
  return (
    <div style={S.splash}>
      <div style={S.trophyIcon}>🏆</div>
      <div style={S.tgaTitle}>The Game Awards {SEASON}</div>
      <div style={S.bigTitle}>Picks Challenge</div>
      <div style={S.subTitle}>Rank your top 3 in every category. 3 · 2 · 1 points.</div>

      <div style={{ fontSize: 13, marginBottom: "1.5rem", padding: "8px 16px", border: "1px solid rgba(201,168,76,0.3)", borderRadius: 20, color: locked ? "#c84040" : "#c9a84c" }}>
        {locked ? "🔒 Picks are locked — enjoy the show!" : `⏳ Picks lock ${LOCK_LABEL} · ${left} left`}
      </div>

      <div style={{ width: "100%", maxWidth: 320, marginBottom: "1rem" }}>
        <input style={S.input} value={nameInput} placeholder="Enter your name"
          onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && joinAs("player")}
          maxLength={24} autoComplete="off" />
        <div style={{ fontSize: 11, color: "#5a5448", marginTop: 6 }}>Coming back? Type the same name to pick up where you left off.</div>
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.5rem", flexWrap: "wrap", justifyContent: "center" }}>
        <button style={btn("primary")} onClick={() => joinAs("player")}>{locked ? "View my picks" : "Make my picks"}</button>
        {!showPin && <button style={btn("sm", { border: "none", color: "#5a5448" })} onClick={() => setShowPin(true)}>Admin</button>}
      </div>
      {showPin && (
        <div style={{ display: "flex", gap: 8, marginBottom: "1.5rem", width: "100%", maxWidth: 320 }}>
          <input style={{ ...S.input, fontSize: 14, padding: "8px 12px" }} type="password" value={pin} placeholder="Admin PIN"
            onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === "Enter" && joinAs("admin", pin)} />
          <button style={btn("sm")} onClick={() => joinAs("admin", pin)}>Go</button>
        </div>
      )}
      {dbError && <div style={{ fontSize: 12, color: "#e08080", marginBottom: 12 }}>⚠ Can't reach the database — try again in a minute.</div>}

      <div style={{ width: "100%", maxWidth: 360, textAlign: "left" }}>
        <div style={S.sectionLabel}>Who's in · {playerNames.length} player{playerNames.length === 1 ? "" : "s"}</div>
        {playerNames.length === 0 ? (
          <div style={{ fontSize: 13, color: "#5a5448" }}>No players yet — be the first!</div>
        ) : playerNames.map((n) => {
          const done = categories.filter((c) => (players[n].picks?.[c.id] || []).filter(Boolean).length === 3).length;
          const complete = done === categories.length;
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 20, marginBottom: 8 }}>
              <span style={{ color: "#c9a84c", fontSize: 14 }}>🎮 {n}</span>
              <span style={{ fontSize: 11, color: complete ? "#40a870" : "#5a5448" }}>{complete ? "✓ all set" : `${done}/${categories.length}`}</span>
            </div>
          );
        })}
      </div>
      {accessDenied && (
        <div onClick={closeDenied} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#12121a", border: "1px solid #c84040", borderRadius: 10, padding: 24, maxWidth: 320, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🚫</div>
            <div style={{ fontSize: 20, color: "#e08080", marginBottom: 18 }}>You Do Not Have Access</div>
            <button style={btn("danger", { padding: "9px 22px", fontSize: 11 })} onClick={closeDenied}>OK</button>
          </div>
        </div>
      )}
      {toast && (
        <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.5)", color: "#e8e0cc", padding: "10px 20px", borderRadius: 6, fontSize: 13, zIndex: 999 }}>
          {toast}
        </div>
      )}
    </div>
  );
}

// ─── Header ───────────────────────────────────────────────────────────────
function Header({ currentUser, isAdmin, onExit }) {
  return (
    <div style={S.header}>
      <div style={S.logo}>TGA Picks {SEASON}</div>
      <div style={{ fontSize: 12, color: "#8a8070", display: "flex", alignItems: "center", gap: 8 }}>
        <span style={{ color: "#e8e0cc" }}>{currentUser}</span>
        {isAdmin && <span style={{ fontSize: 10, color: "#c9a84c", padding: "2px 6px", border: "1px solid rgba(201,168,76,0.4)", borderRadius: 10 }}>admin</span>}
        <button style={btn("sm")} onClick={onExit}>Exit</button>
      </div>
    </div>
  );
}

// ─── Tab Bar ──────────────────────────────────────────────────────────────
function TabBar({ tab, setTab, isAdmin }) {
  const tabs = [
    { id: "picks", label: "My Picks" },
    { id: "scores", label: "Scoreboard" },
    { id: "breakdown", label: "Breakdown" },
    { id: "circle", label: "🏆 Winner's Circle" },
    ...(isAdmin ? [{ id: "admin", label: "⚙ Admin" }, { id: "players", label: "👥 Players" }] : []),
  ];
  return (
    <div style={S.tabBar}>
      {tabs.map((t) => (
        <button key={t.id} onClick={() => setTab(t.id)}
          style={{ padding: "12px 20px", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", border: "none", background: "transparent", color: tab === t.id ? "#c9a84c" : "#8a8070", cursor: "pointer", borderBottom: tab === t.id ? "2px solid #c9a84c" : "2px solid transparent", whiteSpace: "nowrap", fontFamily: "inherit" }}>
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── Picks View ───────────────────────────────────────────────────────────
function PicksView({ winners, locked, now, initialPicks, onSave }) {
  const [picks, setPicks] = useState(initialPicks);
  const [openCats, setOpenCats] = useState(() => {
    // Open the first unfinished category so people know where to start
    const first = categories.find((c) => (initialPicks[c.id] || []).filter(Boolean).length < 3);
    return first ? { [first.id]: true } : {};
  });
  const saveTimer = useRef(null);
  const dirty = useRef(false);

  // Only accept server updates when we have no unsaved local edits
  useEffect(() => { if (!dirty.current) setPicks(initialPicks); }, [JSON.stringify(initialPicks)]);

  const done = categories.filter((c) => (picks[c.id] || []).filter(Boolean).length === 3).length;
  const left = timeLeft(LOCK_TIME, now);
  const [confirm, setConfirm] = useState(null); // { action: "reset" | "dice", step: 1 | 2 }

  // Replace every pick at once and save right away
  async function replaceAll(next) {
    if (locked) return;
    clearTimeout(saveTimer.current);
    dirty.current = true;
    setPicks(next);
    const first = categories.find((c) => (next[c.id] || []).filter(Boolean).length < 3);
    setOpenCats(first ? { [first.id]: true } : {});
    await onSave(next);
    dirty.current = false;
  }

  function rollDice() {
    const next = {};
    categories.forEach((c) => {
      const pool = [...c.nominees];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      next[c.id] = pool.slice(0, 3);
    });
    return next;
  }

  // Count empty slots so the button can say how many it will fill
  const emptySlots = categories.reduce((n, c) => n + (3 - (picks[c.id] || []).filter(Boolean).length), 0);

  // Keep every manual pick; fill only empty slots with random unused nominees
  function autofillRest() {
    const next = {};
    categories.forEach((c) => {
      const slots = [...(picks[c.id] || ["", "", ""])];
      while (slots.length < 3) slots.push("");
      const pool = c.nominees.filter((n) => !slots.includes(n));
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      next[c.id] = slots.map((v) => v || pool.shift() || "");
    });
    return next;
  }

  async function runConfirmed(action) {
    setConfirm(null);
    if (action === "fill") await replaceAll(autofillRest());
    if (action === "reset") await replaceAll({});
    if (action === "dice") await replaceAll(rollDice());
  }

  const CONFIRM_TEXT = {
    reset: {
      title: "Reset all picks?",
      1: "This clears your selections in every category.",
      2: "Last chance — all of your picks will be erased. This can't be undone.",
      yes: ["Yes, reset", "Erase everything"],
    },
    fill: {
      steps: 1,
      title: "✨ Autofill the rest?",
      1: "Your picks stay exactly as they are. Every empty slot gets a random nominee you haven't already picked in that category.",
      yes: ["Fill them in"],
    },
    dice: {
      title: "🎲 Roll the dice?",
      1: "This randomly fills all 3 picks in every category.",
      2: "Any picks you've already made will be replaced with random ones. This can't be undone.",
      yes: ["Yes, roll", "Roll it!"],
    },
  };

  function updatePick(catId, rank, value) {
    if (locked) return;
    dirty.current = true;
    setPicks((prev) => {
      const updated = { ...prev, [catId]: [...(prev[catId] || ["", "", ""])] };
      // If this game is already in another slot, clear that slot (move it here)
      if (value) updated[catId] = updated[catId].map((v, i) => (i !== rank && v === value ? "" : v));
      updated[catId][rank] = value;
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(async () => { await onSave(updated); dirty.current = false; }, 700);
      // Auto-advance: when a category is complete, open the next unfinished one
      if (updated[catId].filter(Boolean).length === 3) {
        const idx = categories.findIndex((c) => c.id === catId);
        const next = categories.slice(idx + 1).find((c) => (updated[c.id] || []).filter(Boolean).length < 3);
        if (next) setOpenCats({ [next.id]: true });
      }
      return updated;
    });
  }

  return (
    <div style={{ padding: 16, paddingBottom: 80 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030" }}>Pick 3 and rank them</div>
        <div style={{ fontSize: 12, color: done === categories.length ? "#40a870" : "#5a5448" }}>{done} / {categories.length} complete</div>
      </div>
      <div style={{ background: "#1a1a26", borderRadius: 4, height: 4, marginBottom: 12, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "#c9a84c", borderRadius: 4, width: `${Math.round(done / categories.length * 100)}%`, transition: "width 0.4s" }} />
      </div>
      {locked ? (
        <div style={{ padding: "12px 16px", borderRadius: 6, marginBottom: 12, background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.5)", fontSize: 13, color: "#8a8070", textAlign: "center" }}>
          <strong style={{ color: "#c9a84c" }}>Picks are locked.</strong> Sit back and watch the scoreboard.
        </div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: "#8a8070", marginBottom: 12 }}>Saves automatically · you can change picks until {LOCK_LABEL} ({left} left)</div>
          {/* Shows once they've made at least one pick and something is still empty */}
          {emptySlots > 0 && Object.values(picks).some((v) => (v || []).some(Boolean)) && (
            <button style={btn("primary", { width: "100%", padding: "11px 12px", fontSize: 12, marginBottom: 10 })} onClick={() => setConfirm({ action: "fill", step: 1 })}>
              ✨ Autofill all other categories
            </button>
          )}
          <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
            <button style={btn("sm", { flex: 1, padding: "9px 12px" })} onClick={() => setConfirm({ action: "dice", step: 1 })}>🎲 Roll the dice</button>
            <button style={btn("danger", { flex: 1, padding: "9px 12px", fontSize: 11 })} onClick={() => setConfirm({ action: "reset", step: 1 })}>↺ Reset all picks</button>
          </div>
        </>
      )}
      {confirm && (() => {
        const t = CONFIRM_TEXT[confirm.action];
        const isReset = confirm.action === "reset";
        return (
          <div onClick={() => setConfirm(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
            <div onClick={(e) => e.stopPropagation()} style={{ background: "#12121a", border: `1px solid ${isReset ? "#c84040" : "#c9a84c"}`, borderRadius: 10, padding: 22, maxWidth: 340, width: "100%", textAlign: "center" }}>
              {(t.steps || 2) > 1 && <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#5a5448", marginBottom: 6 }}>Step {confirm.step} of 2</div>}
              <div style={{ fontSize: 18, color: "#e8e0cc", marginBottom: 10 }}>{confirm.step === 2 ? "Are you sure?" : t.title}</div>
              <div style={{ fontSize: 13, color: "#8a8070", marginBottom: 20, lineHeight: 1.5 }}>{t[confirm.step]}</div>
              <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
                <button style={btn("sm", { padding: "9px 16px", borderColor: "#5a5448", color: "#8a8070" })} onClick={() => setConfirm(null)}>Cancel</button>
                <button
                  style={isReset ? btn("danger", { padding: "9px 16px", fontSize: 11, ...(confirm.step === 2 ? { background: "#c84040", color: "#fff" } : {}) }) : btn(confirm.step === (t.steps || 2) ? "primary" : "sm", { padding: "9px 16px" })}
                  onClick={() => confirm.step < (t.steps || 2) ? setConfirm({ ...confirm, step: confirm.step + 1 }) : runConfirmed(confirm.action)}>
                  {t.yes[confirm.step - 1]}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {categories.map((cat) => {
        const catPicks = picks[cat.id] || ["", "", ""];
        const validCount = catPicks.filter(Boolean).length;
        const winner = winners[cat.id];
        const isOpen = openCats[cat.id];

        let statusEl;
        if (validCount === 0) statusEl = <span style={{ fontSize: 11, color: "#5a5448" }}>No picks</span>;
        else if (validCount < 3) statusEl = <span style={{ fontSize: 11, color: "#c9a84c" }}>{validCount}/3</span>;
        else statusEl = <span style={{ fontSize: 11, color: "#40a870" }}>✓</span>;

        return (
          <div key={cat.id} style={{ background: "#12121a", border: `1px solid ${isOpen ? "rgba(201,168,76,0.5)" : "rgba(201,168,76,0.2)"}`, borderRadius: 8, marginBottom: 10, overflow: "hidden" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", cursor: "pointer" }}
              onClick={() => setOpenCats((o) => ({ ...o, [cat.id]: !o[cat.id] }))}>
              <span style={{ fontSize: 14, color: "#e8e0cc" }}>{cat.name}</span>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {winner && <span style={{ fontSize: 10, color: "#5a5448" }}>🏆 {winner.substring(0, 20)}{winner.length > 20 ? "…" : ""}</span>}
                {statusEl}
                <span style={{ color: "#5a5448", fontSize: 12 }}>{isOpen ? "▲" : "▼"}</span>
              </div>
            </div>
            {isOpen && (
              <div style={{ padding: "12px 16px", borderTop: "1px solid rgba(201,168,76,0.15)" }}>
                {[0, 1, 2].map((rank) => {
                  const rankColors = ["#c9a84c", "#aaaaaa", "#a0704a"];
                  const rankLabels = ["1st · 3pts", "2nd · 2pts", "3rd · 1pt"];
                  return (
                    <div key={rank} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", border: `1px solid ${rankColors[rank]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: "bold", color: rankColors[rank], flexShrink: 0, background: `${rankColors[rank]}18` }}>{rank + 1}</div>
                      <span style={{ fontSize: 10, color: "#5a5448", width: 52, flexShrink: 0 }}>{rankLabels[rank]}</span>
                      <select disabled={locked} value={catPicks[rank] || ""}
                        onChange={(e) => updatePick(cat.id, rank, e.target.value)}
                        style={{ flex: 1, minWidth: 0, padding: "9px 10px", background: "#1f1f30", border: "1px solid rgba(201,168,76,0.2)", color: "#e8e0cc", fontSize: 14, borderRadius: 4, fontFamily: "inherit", outline: "none" }}>
                        <option value="">— Select —</option>
                        {cat.nominees.map((n) => <option key={n} value={n}>{n}</option>)}
                      </select>
                    </div>
                  );
                })}
                {winner && (() => {
                  const rank = catPicks.indexOf(winner);
                  const pts = [3, 2, 1];
                  return rank >= 0
                    ? <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 4, background: "rgba(64,168,112,0.12)", border: "1px solid rgba(64,168,112,0.3)", fontSize: 12, color: "#40a870" }}>🏆 You had {winner} at #{rank + 1} — +{pts[rank]} pts!</div>
                    : <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 4, background: "rgba(90,84,72,0.3)", border: "1px solid rgba(90,84,72,0.4)", fontSize: 12, color: "#8a8070" }}>Winner: {winner} — not in your picks</div>;
                })()}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Scoreboard View ──────────────────────────────────────────────────────
function rankPlayers(players, calc) {
  return Object.keys(players)
    .map((n) => ({ name: n, ...calc(n) }))
    .sort((a, b) => b.pts - a.pts || b.firsts - a.firsts || a.name.localeCompare(b.name));
}

function ScoreboardView({ players, winners, calc, currentUser }) {
  const scored = rankPlayers(players, calc);
  const wonCats = categories.filter((c) => winners[c.id]).length;
  const medals = ["🥇", "🥈", "🥉"];
  const th = { padding: "8px 12px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#5a5448", borderBottom: "1px solid rgba(201,168,76,0.2)", fontWeight: "normal" };

  return (
    <div style={{ padding: 16 }}>
      <div style={S.sectionLabel}>Live Standings</div>
      {scored.length === 0 && <div style={{ textAlign: "center", padding: "40px 20px", color: "#5a5448", fontSize: 14 }}>No players yet</div>}
      <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
        {scored.slice(0, 3).map((p, i) => (
          <div key={p.name} style={{ flex: 1, minWidth: 100, background: "#12121a", border: `1px solid ${i === 0 ? "#c9a84c" : "rgba(201,168,76,0.2)"}`, borderRadius: 8, padding: 16, textAlign: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: i === 0 ? "#c9a84c" : "#5a5448", marginBottom: 4 }}>{medals[i]} {["1st", "2nd", "3rd"][i]}</div>
            <div style={{ fontSize: 15, color: "#e8e0cc", marginBottom: 4 }}>{p.name}</div>
            <div style={{ fontSize: i === 0 ? 36 : 28, color: "#c9a84c" }}>{p.pts}</div>
          </div>
        ))}
      </div>
      <div style={{ fontSize: 12, color: "#5a5448", marginBottom: 8 }}>{wonCats} of {categories.length} categories announced</div>
      <div style={{ background: "#1a1a26", borderRadius: 4, height: 4, marginBottom: 16, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "#c9a84c", width: `${Math.round(wonCats / categories.length * 100)}%`, transition: "width 0.4s" }} />
      </div>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
        <thead>
          <tr>
            <th style={{ ...th, textAlign: "left" }}>#</th>
            <th style={{ ...th, textAlign: "left" }}>Player</th>
            <th style={{ ...th, textAlign: "right" }} title="Correct #1 picks — breaks ties">#1 hits</th>
            <th style={{ ...th, textAlign: "right" }}>Points</th>
          </tr>
        </thead>
        <tbody>
          {scored.map((p, i) => (
            <tr key={p.name} style={{ borderBottom: "1px solid rgba(201,168,76,0.06)" }}>
              <td style={{ padding: "10px 12px", color: "#5a5448" }}>{i + 1}</td>
              <td style={{ padding: "10px 12px", color: "#e8e0cc" }}>
                {p.name}
                {p.name === currentUser && <span style={{ fontSize: 10, color: "#c9a84c", marginLeft: 6 }}>you</span>}
              </td>
              <td style={{ padding: "10px 12px", textAlign: "right", color: "#8a8070" }}>{p.firsts}</td>
              <td style={{ padding: "10px 12px", textAlign: "right", fontSize: 18, color: "#c9a84c", fontWeight: "bold" }}>{p.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div style={{ fontSize: 11, color: "#5a5448", marginTop: 12 }}>Ties are broken by most correct #1 picks.</div>
    </div>
  );
}

// ─── Breakdown View ───────────────────────────────────────────────────────
function BreakdownView({ players, winners, calc, currentUser, locked }) {
  const playerNames = Object.keys(players).sort((a, b) => a.localeCompare(b));
  const [selectedPlayer, setSelectedPlayer] = useState(players[currentUser] ? currentUser : playerNames[0]);
  const p = players[selectedPlayer];
  // Other people's picks stay hidden until picks lock (no copying!)
  const canSeePicks = locked || selectedPlayer === currentUser;

  return (
    <div style={{ padding: 16 }}>
      <div style={S.sectionLabel}>Category-by-category breakdown</div>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
        <select value={selectedPlayer || ""} onChange={(e) => setSelectedPlayer(e.target.value)}
          style={{ padding: "7px 12px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.3)", color: "#e8e0cc", fontSize: 13, borderRadius: 4, fontFamily: "inherit" }}>
          {playerNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <span style={{ fontSize: 14, color: "#c9a84c", fontWeight: "bold" }}>{calc(selectedPlayer).pts} pts total</span>
      </div>
      {!canSeePicks && <div style={{ fontSize: 12, color: "#8a8070", marginBottom: 12 }}>🙈 {selectedPlayer}'s picks are hidden until picks lock.</div>}
      <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, overflow: "hidden" }}>
        {!p ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#5a5448", fontSize: 14 }}>No picks yet</div>
        ) : categories.map((cat, idx) => {
          const catPicks = p.picks?.[cat.id] || [];
          const winner = winners[cat.id];
          let ptLabel = "", ptColor = "#5a5448";
          if (winner) {
            const rank = catPicks.indexOf(winner);
            if (rank === 0) { ptLabel = "+3"; ptColor = "#c9a84c"; }
            else if (rank === 1) { ptLabel = "+2"; ptColor = "#aaaaaa"; }
            else if (rank === 2) { ptLabel = "+1"; ptColor = "#a0704a"; }
            else ptLabel = "0";
          }
          return (
            <div key={cat.id} style={{ padding: "9px 14px", borderBottom: idx < categories.length - 1 ? "1px solid rgba(201,168,76,0.06)" : "none", fontSize: 13 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                <span style={{ color: "#e8e0cc" }}>{cat.name}</span>
                {winner && <span style={{ padding: "2px 10px", borderRadius: 10, fontSize: 11, fontWeight: "bold", background: `${ptColor}22`, color: ptColor, border: `1px solid ${ptColor}44` }}>{ptLabel}</span>}
              </div>
              {canSeePicks && (
                <div style={{ fontSize: 11, color: "#8a8070", marginTop: 3 }}>
                  {[0, 1, 2].map((r) => catPicks[r] ? (
                    <span key={r} style={{ marginRight: 10, color: catPicks[r] === winner ? "#40a870" : "#8a8070" }}>{r + 1}. {catPicks[r]}</span>
                  ) : null)}
                  {catPicks.filter(Boolean).length === 0 && <span style={{ color: "#5a5448" }}>no picks</span>}
                </div>
              )}
              {winner && <div style={{ fontSize: 11, color: "#5a5448", marginTop: 2 }}>🏆 {winner}</div>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Admin View ───────────────────────────────────────────────────────────
function AdminView({ winners, manualLock, locked, now, setWinner, toggleLock, players }) {
  const announced = categories.filter((c) => winners[c.id]).length;
  const autoLocked = now >= LOCK_TIME.getTime();
  const names = Object.keys(players);
  const complete = names.filter((n) => categories.every((c) => (players[n].picks?.[c.id] || []).filter(Boolean).length === 3));
  const [query, setQuery] = useState("");
  const searchRef = useRef(null);
  const q = query.trim().toLowerCase();
  // Matches category name, nominee name, or nominee initials ("gta" → Grand Theft Auto VI)
  const initials = (s) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean).map((w) => w[0]).join("");
  const matches = (c) => !q || c.name.toLowerCase().includes(q) ||
    c.nominees.some((n) => n.toLowerCase().includes(q) || (q.length >= 2 && initials(n).startsWith(q)));
  const pending = categories.filter((c) => !winners[c.id] && matches(c));
  const done = categories.filter((c) => winners[c.id] && matches(c));
  // After setting a winner, clear the search so you're ready for the next award
  function pick(catId, value) {
    setWinner(catId, value);
    if (value) setQuery("");
  }

  return (
    <div style={{ padding: 16 }}>
      <div style={S.sectionLabel}>Admin Panel</div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12, marginBottom: 20 }}>
        <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#5a5448", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Picks lock</div>
          <div style={{ fontSize: 13, color: locked ? "#c84040" : "#40a870", marginBottom: 8 }}>
            {locked ? "🔒 Locked" : `🔓 Open · auto-locks ${LOCK_LABEL}`}
          </div>
          {!autoLocked && (
            <button style={manualLock ? btn("danger", { padding: "6px 14px", fontSize: 11 }) : btn("sm")} onClick={toggleLock}>
              {manualLock ? "Remove early lock" : "Lock early"}
            </button>
          )}
        </div>
        <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#5a5448", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Players · {complete.length}/{names.length} finished</div>
          <div style={{ fontSize: 12, color: "#8a8070", lineHeight: 1.6 }}>
            {names.length === 0 ? "Nobody yet" : names.map((n) => (
              <span key={n} style={{ marginRight: 10, color: complete.includes(n) ? "#40a870" : "#c9a84c" }}>{complete.includes(n) ? "✓" : "…"} {n}</span>
            ))}
          </div>
        </div>
      </div>

      <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#7a6030", marginBottom: 10 }}>
        Announce winners — {announced}/{categories.length}
      </div>
      <div style={{ background: "#1a1a26", borderRadius: 4, height: 3, marginBottom: 16, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "#c9a84c", width: `${Math.round(announced / categories.length * 100)}%` }} />
      </div>
      {/* Search — sticks under the tab bar while scrolling */}
      <div style={{ position: "sticky", top: 49, zIndex: 5, background: "#0a0a0f", padding: "8px 0 12px" }}>
        <div style={{ position: "relative" }}>
          <input ref={searchRef} value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="🔍 Search category or nominee…" autoComplete="off"
            style={{ ...S.input, textAlign: "left", fontSize: 15, padding: "11px 40px 11px 14px" }} />
          {query && (
            <button onClick={() => { setQuery(""); searchRef.current?.focus(); }}
              style={{ position: "absolute", right: 6, top: "50%", transform: "translateY(-50%)", background: "transparent", border: "none", color: "#8a8070", fontSize: 18, cursor: "pointer", padding: "4px 8px" }}>×</button>
          )}
        </div>
      </div>

      <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#c9a84c", margin: "4px 0 10px" }}>
        Not announced · {pending.length}
      </div>
      {pending.length === 0 && (
        <div style={{ fontSize: 13, color: "#5a5448", marginBottom: 16 }}>
          {q ? "No unannounced categories match." : "🎉 Every category has a winner!"}
        </div>
      )}
      {pending.map((cat) => <WinnerRow key={cat.id} cat={cat} winner={winners[cat.id]} onPick={pick} />)}

      <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#40a870", margin: "24px 0 10px", paddingTop: 16, borderTop: "1px solid rgba(201,168,76,0.2)" }}>
        Announced · {done.length}
      </div>
      {done.length === 0 && <div style={{ fontSize: 13, color: "#5a5448" }}>{q ? "No announced categories match." : "Nothing announced yet."}</div>}
      {done.map((cat) => <WinnerRow key={cat.id} cat={cat} winner={winners[cat.id]} onPick={pick} />)}
    </div>
  );
}

function WinnerRow({ cat, winner, onPick }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "10px 14px", background: "#12121a", border: `1px solid ${winner ? "rgba(64,168,112,0.4)" : "rgba(201,168,76,0.15)"}`, borderRadius: 6, marginBottom: 8 }}>
      <span style={{ fontSize: 13, color: winner ? "#8a8070" : "#e8e0cc", flex: 1, minWidth: 140 }}>{winner ? "✓ " : ""}{cat.name}</span>
      <select value={winner || ""} onChange={(e) => onPick(cat.id, e.target.value)}
        style={{ flex: 2, minWidth: 180, padding: "8px 10px", background: "#1f1f30", border: `1px solid ${winner ? "rgba(64,168,112,0.6)" : "rgba(201,168,76,0.2)"}`, color: winner ? "#40a870" : "#e8e0cc", fontSize: 13, borderRadius: 4, fontFamily: "inherit" }}>
        <option value="">— Not announced —</option>
        {cat.nominees.map((n) => <option key={n} value={n}>{n}</option>)}
      </select>
    </div>
  );
}

// ─── Players View (admin only) ────────────────────────────────────────────
function PlayersView({ players, calc, onDelete, onRoll, winnersStarted }) {
  const [confirm, setConfirm] = useState(null); // { name, step: 1 | 2, type: "delete" | "roll" }
  const names = Object.keys(players).sort((a, b) => a.localeCompare(b));
  const progress = (n) => categories.filter((c) => (players[n].picks?.[c.id] || []).filter(Boolean).length === 3).length;
  const lastSeen = (n) => {
    const t = players[n].updated_at ? new Date(players[n].updated_at) : null;
    return t ? t.toLocaleString([], { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  };
  const isRoll = confirm?.type === "roll";

  return (
    <div style={{ padding: 16 }}>
      <div style={S.sectionLabel}>Players · {names.length}</div>
      {names.length === 0 && <div style={{ fontSize: 13, color: "#5a5448" }}>Nobody has joined yet.</div>}
      {names.map((n) => {
        const done = progress(n);
        const complete = done === categories.length;
        return (
          <div key={n} style={{ display: "flex", alignItems: "center", gap: 8, padding: "12px 14px", background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, marginBottom: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 15, color: "#e8e0cc", overflow: "hidden", textOverflow: "ellipsis" }}>🎮 {n}</div>
              <div style={{ fontSize: 11, color: "#5a5448", marginTop: 3 }}>
                <span style={{ color: complete ? "#40a870" : "#c9a84c" }}>{complete ? "✓ all picks in" : `${done}/${categories.length} picked`}</span>
                {" · "}{calc(n).pts} pts · opened {players[n].opens || 0}× · last saved {lastSeen(n)}
              </div>
            </div>
            {!complete && (
              <button disabled={winnersStarted} style={btn("sm", { padding: "6px 10px", fontSize: 11, opacity: winnersStarted ? 0.35 : 1 })}
                onClick={() => setConfirm({ name: n, step: 1, type: "roll" })}>🎲 Roll</button>
            )}
            <button style={btn("danger", { padding: "6px 10px", fontSize: 11 })} onClick={() => setConfirm({ name: n, step: 1, type: "delete" })}>Remove</button>
          </div>
        );
      })}
      <div style={{ fontSize: 11, color: "#5a5448", marginTop: 12, lineHeight: 1.5 }}>
        🎲 Roll fills a player's empty slots with random picks, even after the lock. Anything they already picked stays. It turns off once winners start being announced.
        <br /><br />"Opened" counts each time a player enters their picks page, starting from the moment that update went live. Earlier visits weren't tracked.
        <br /><br />Removing a player deletes their picks and takes them off the scoreboard. They can rejoin by typing their name again (before picks lock) but will start from scratch.
      </div>

      {confirm && (
        <div onClick={() => setConfirm(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#12121a", border: `1px solid ${isRoll ? "#c9a84c" : "#c84040"}`, borderRadius: 10, padding: 22, maxWidth: 340, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#5a5448", marginBottom: 6 }}>Step {confirm.step} of 2</div>
            <div style={{ fontSize: 18, color: "#e8e0cc", marginBottom: 10 }}>
              {confirm.step === 2 ? "Are you sure?" : isRoll ? `🎲 Roll for ${confirm.name}?` : `Remove ${confirm.name}?`}
            </div>
            <div style={{ fontSize: 13, color: "#8a8070", marginBottom: 20, lineHeight: 1.5 }}>
              {isRoll
                ? (confirm.step === 1
                    ? `Fills ${confirm.name}'s empty slots with random picks, overriding the lock. Picks they already made are kept.`
                    : `${confirm.name} will be locked in with random picks for the rest of the show.`)
                : (confirm.step === 1
                    ? `This takes ${confirm.name} out of the game and off the scoreboard.`
                    : `All of ${confirm.name}'s picks will be permanently deleted. This can't be undone.`)}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button style={btn("sm", { padding: "9px 16px", borderColor: "#5a5448", color: "#8a8070" })} onClick={() => setConfirm(null)}>Cancel</button>
              <button
                style={isRoll ? btn(confirm.step === 2 ? "primary" : "sm", { padding: "9px 16px" }) : btn("danger", { padding: "9px 16px", fontSize: 11, ...(confirm.step === 2 ? { background: "#c84040", color: "#fff" } : {}) })}
                onClick={() => {
                  if (confirm.step === 1) setConfirm({ ...confirm, step: 2 });
                  else { (isRoll ? onRoll : onDelete)(confirm.name); setConfirm(null); }
                }}>
                {isRoll ? (confirm.step === 1 ? "Yes, roll" : "Roll it!") : (confirm.step === 1 ? "Yes, remove" : "Delete player")}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Winner's Circle ──────────────────────────────────────────────────────
function WinnersCircleView({ history, isAdmin, onSave, showToast, playerNames }) {
  const [year, setYear] = useState(String(Number(SEASON)));
  const [name, setName] = useState("");
  const [confirm, setConfirm] = useState(null); // { entry, step }

  const byYear = [...history].sort((a, b) => b.year - a.year);

  // Leaderboard: group names case-insensitively, most wins first, then most recent win
  const tally = {};
  history.forEach(({ year, name }) => {
    const k = name.trim().toLowerCase();
    if (!tally[k]) tally[k] = { name: name.trim(), wins: 0, years: [] };
    tally[k].wins += 1;
    tally[k].years.push(year);
  });
  const leaders = Object.values(tally)
    .map((t) => ({ ...t, years: t.years.sort((a, b) => b - a) }))
    .sort((a, b) => b.wins - a.wins || b.years[0] - a.years[0] || a.name.localeCompare(b.name));
  const leaderRank = (i) => {
    // Shared rank for ties on wins
    let r = i;
    while (r > 0 && leaders[r - 1].wins === leaders[i].wins) r--;
    return r;
  };
  const medals = ["🥇", "🥈", "🥉"];

  async function addWinner() {
    const y = parseInt(year, 10);
    const typed = name.trim();
    // Reuse an existing spelling ("nancy" → "Nancy") so win counts stay together
    const n = [...history.map((h) => h.name), ...playerNames].find((x) => x.toLowerCase() === typed.toLowerCase()) || typed;
    if (!y || y < 1990 || y > 2100) { showToast("Enter a valid year"); return; }
    if (!n) { showToast("Enter the winner's name"); return; }
    if (history.some((h) => h.year === y)) { showToast(`${y} already has a winner — remove it first`); return; }
    await onSave([...history, { year: y, name: n }]);
    setName("");
    showToast(`🏆 ${n} added as the ${y} champion!`);
  }

  async function removeEntry(entry) {
    await onSave(history.filter((h) => !(h.year === entry.year && h.name === entry.name)));
    showToast(`Removed ${entry.year} · ${entry.name}`);
  }

  const card = { background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, overflow: "hidden", marginBottom: 24 };
  const row = (last) => ({ display: "flex", alignItems: "center", gap: 12, padding: "11px 14px", borderBottom: last ? "none" : "1px solid rgba(201,168,76,0.08)", fontSize: 14 });

  return (
    <div style={{ padding: 16, paddingBottom: 60 }}>
      {isAdmin && (
        <div style={{ ...card, padding: 14, border: "1px solid rgba(201,168,76,0.5)" }}>
          <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#c9a84c", marginBottom: 10 }}>Add a champion</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input value={year} onChange={(e) => setYear(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))} inputMode="numeric" placeholder="Year"
              style={{ ...S.input, width: 90, flex: "none", fontSize: 15, padding: "10px 8px" }} />
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Winner's name" list="wc-names"
              onKeyDown={(e) => e.key === "Enter" && addWinner()}
              style={{ ...S.input, flex: 1, minWidth: 140, textAlign: "left", fontSize: 15, padding: "10px 12px" }} />
            <datalist id="wc-names">
              {[...new Set([...playerNames, ...leaders.map((l) => l.name)])].map((n) => <option key={n} value={n} />)}
            </datalist>
            <button style={btn("primary", { padding: "10px 16px" })} onClick={addWinner}>Add</button>
          </div>
        </div>
      )}

      <div style={S.sectionLabel}>All-time wins</div>
      <div style={card}>
        {leaders.map((l, i) => {
          const r = leaderRank(i);
          return (
            <div key={l.name} style={row(i === leaders.length - 1)}>
              <span style={{ width: 28, textAlign: "center", fontSize: r < 3 ? 18 : 13, color: "#5a5448" }}>{r < 3 ? medals[r] : r + 1}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: "#e8e0cc" }}>{l.name}</div>
                <div style={{ fontSize: 11, color: "#5a5448", marginTop: 2 }}>{l.years.join(" · ")}</div>
              </div>
              <span style={{ color: "#c9a84c", fontSize: 22, fontWeight: "bold" }}>{l.wins}</span>
              <span style={{ fontSize: 11, color: "#5a5448", width: 30 }}>{l.wins === 1 ? "win" : "wins"}</span>
            </div>
          );
        })}
      </div>

      <div style={S.sectionLabel}>Champions by year</div>
      <div style={card}>
        {byYear.length === 0 && <div style={{ padding: 20, fontSize: 13, color: "#5a5448", textAlign: "center" }}>No champions yet</div>}
        {byYear.map((h, i) => (
          <div key={`${h.year}-${h.name}`} style={row(i === byYear.length - 1)}>
            <span style={{ color: "#c9a84c", fontWeight: "bold", width: 48 }}>{h.year}</span>
            <span style={{ color: "#e8e0cc", flex: 1 }}>{i === 0 ? "👑 " : ""}{h.name}</span>
            {isAdmin && (
              <button style={btn("danger", { padding: "4px 10px", fontSize: 10 })} onClick={() => setConfirm({ entry: h, step: 1 })}>Delete</button>
            )}
          </div>
        ))}
      </div>

      {confirm && (
        <div onClick={() => setConfirm(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 20 }}>
          <div onClick={(e) => e.stopPropagation()} style={{ background: "#12121a", border: "1px solid #c84040", borderRadius: 10, padding: 22, maxWidth: 340, width: "100%", textAlign: "center" }}>
            <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#5a5448", marginBottom: 6 }}>Step {confirm.step} of 2</div>
            <div style={{ fontSize: 18, color: "#e8e0cc", marginBottom: 10 }}>{confirm.step === 1 ? `Delete ${confirm.entry.year} · ${confirm.entry.name}?` : "Are you sure?"}</div>
            <div style={{ fontSize: 13, color: "#8a8070", marginBottom: 20, lineHeight: 1.5 }}>
              {confirm.step === 1 ? "This removes the title from the Winner's Circle and their win count." : "This can't be undone — you'd have to add it back by hand."}
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
              <button style={btn("sm", { padding: "9px 16px", borderColor: "#5a5448", color: "#8a8070" })} onClick={() => setConfirm(null)}>Cancel</button>
              <button style={btn("danger", { padding: "9px 16px", fontSize: 11, ...(confirm.step === 2 ? { background: "#c84040", color: "#fff" } : {}) })}
                onClick={() => { if (confirm.step === 1) setConfirm({ ...confirm, step: 2 }); else { removeEntry(confirm.entry); setConfirm(null); } }}>
                {confirm.step === 1 ? "Yes, delete" : "Delete title"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
