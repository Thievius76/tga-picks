import { useState, useEffect, useRef, useCallback } from "react";
import { createClient } from "@supabase/supabase-js";

// ─── Supabase client (filled from env vars) ───────────────────────────────
const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

// ─── Default categories (fallback while website fetch loads) ──────────────
const DEFAULT_CATEGORIES = [
  { id: "goty", name: "Game of the Year", nominees: ["Clair Obscur: Expedition 33","Hollow Knight: Silksong","Kingdom Come: Deliverance II","Death Stranding 2: On the Beach","Ghost of Yotei","Hades II"] },
  { id: "direction", name: "Best Game Direction", nominees: ["Clair Obscur: Expedition 33","Hades II","Split Fiction","Death Stranding 2: On the Beach","Ghost of Yotei"] },
  { id: "narrative", name: "Best Narrative", nominees: ["Clair Obscur: Expedition 33","Kingdom Come: Deliverance II","Death Stranding 2: On the Beach","Ghost of Yotei","Silent Hill F"] },
  { id: "artdir", name: "Best Art Direction", nominees: ["Clair Obscur: Expedition 33","Hollow Knight: Silksong","Hades II","Death Stranding 2: On the Beach","Ghost of Yotei"] },
  { id: "score", name: "Best Score and Music", nominees: ["Lorien Testard (Clair Obscur: Expedition 33)","Christopher Larkin (Hollow Knight: Silksong)","Darren Korb (Hades II)","Woodkid and Ludvig Forssell (Death Stranding 2)","Toma Otowa (Ghost of Yotei)"] },
  { id: "audio", name: "Best Audio Design", nominees: ["Clair Obscur: Expedition 33","Death Stranding 2: On the Beach","Silent Hill F","Ghost of Yotei","Battlefield 6"] },
  { id: "perf", name: "Best Performance", nominees: ["Ben Starr (Clair Obscur: Expedition 33)","Jennifer English (Clair Obscur: Expedition 33)","Charlie Cox (Clair Obscur: Expedition 33)","Konatsu Kato (Silent Hill F)","Troy Baker (Indiana Jones)","Erika Ishii (Ghost of Yotei)"] },
  { id: "impact", name: "Games For Impact", nominees: ["South of Midnight","Consume Me","Despelote","Wanderstop","Lost Records: Bloom & Rage"] },
  { id: "ongoing", name: "Best Ongoing", nominees: ["Final Fantasy XIV","Helldivers 2","Marvel Rivals","Fortnite","No Man's Sky"] },
  { id: "indie", name: "Best Indie", nominees: ["Clair Obscur: Expedition 33","Hollow Knight: Silksong","Hades II","Blue Prince","Absolum"] },
  { id: "mobile", name: "Best Mobile Game", nominees: ["Wuthering Waves","Uma Musume: Pretty Derby","Persona 5: The Phantom X","Sonic Rumble","Destiny: Rising"] },
  { id: "community", name: "Best Community Support", nominees: ["Baldur's Gate 3","Final Fantasy XIV","Helldivers 2","No Man's Sky","Fortnite"] },
  { id: "access", name: "Innovation In Accessibility", nominees: ["South of Midnight","Doom: The Dark Ages","EA Sports FC 26","Atomfall","Assassin's Creed Shadows"] },
  { id: "vrar", name: "Best VR/AR Game", nominees: ["Alien: Rogue Incursion","Marvel's Deadpool VR","Ghost Town","The Midnight Walk","Arken Age"] },
  { id: "action", name: "Best Action", nominees: ["Hades II","Doom: The Dark Ages","Ninja Gaiden 4","Battlefield 6","Clair Obscur: Expedition 33"] },
  { id: "actadv", name: "Best Action/Adventure", nominees: ["Hollow Knight: Silksong","Death Stranding 2: On the Beach","Indiana Jones and the Great Circle","Ghost of Yotei","Split Fiction"] },
  { id: "rpg", name: "Best RPG", nominees: ["Clair Obscur: Expedition 33","Kingdom Come: Deliverance II","Monster Hunter Wilds","Avowed","The Outer Worlds 2"] },
  { id: "fight", name: "Best Fighting", nominees: ["Fatal Fury: City of the Wolves","Virtua Fighter 5 R.E.V.O.","2XKO","Capcom Fighting Collection 2","Mortal Kombat: Legacy Kollection"] },
  { id: "family", name: "Best Family", nominees: ["Donkey Kong Bananza","Mario Kart World","Split Fiction","Lego Party","Sonic Racing: Crossworlds"] },
  { id: "simstrat", name: "Best Sim/Strategy", nominees: ["Final Fantasy Tactics: The Ivalice Chronicles","Sid Meier's Civilization VII","The Alters","Jurassic World Evolution 3","Tempest Rising"] },
  { id: "sports", name: "Best Sports/Racing", nominees: ["Rematch","Mario Kart World","EA Sports FC 26","F1 25","Sonic Racing: Crossworlds"] },
  { id: "multi", name: "Best Multiplayer", nominees: ["Arc Raiders","Peak","Split Fiction","Elden Ring Nightreign","Battlefield 6"] },
  { id: "creator", name: "Content Creator of the Year", nominees: ["The Burnt Peanut","Moistcr1tikal","Caedrel","Kai Cenat","Sakura Miko"] },
  { id: "debutindie", name: "Best Debut Indie", nominees: ["Clair Obscur: Expedition 33","Blue Prince","Despelote","Dispatch","Wanderstop"] },
  { id: "anticipated", name: "Most Anticipated Game", nominees: ["GTA VI","The Witcher IV","Marvel's Wolverine","007 First Light","Resident Evil Requiem"] },
  { id: "adapt", name: "Best Adaptation", nominees: ["The Last of Us: Season 2","Devil May Cry","A Minecraft Movie","Splinter Cell: DeathWatch","Until Dawn"] },
  { id: "esportsgame", name: "Best Esports Game", nominees: ["Counter-Strike 2","League of Legends","Valorant","Dota 2","PUBG Mobile"] },
  { id: "esportsathlete", name: "Best Esports Athlete", nominees: ["Zyw0o (CS2)","Chovy (LoL)","Brawk (Valorant)","F0rsaken (Valorant)","Kakeru (Street Fighter)"] },
  { id: "esportsteam", name: "Best Esports Team", nominees: ["Gen.G (LoL)","Team Falcons (Dota 2)","Team Vitality (CS2)","NGR (Valorant)","Team Liquid PH"] }
];

// ─── Styles ────────────────────────────────────────────────────────────────
const S = {
  app: { fontFamily: "'Georgia', serif", background: "#0a0a0f", color: "#e8e0cc", minHeight: "100vh" },
  splash: { minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "2rem", textAlign: "center", background: "radial-gradient(ellipse at 50% 0%, rgba(201,168,76,0.08) 0%, transparent 60%), #0a0a0f" },
  trophyIcon: { fontSize: 56, marginBottom: "1rem" },
  tgaTitle: { fontSize: 13, letterSpacing: 4, textTransform: "uppercase", color: "#c9a84c", marginBottom: "0.5rem" },
  bigTitle: { fontSize: 36, fontWeight: "normal", color: "#e8e0cc", marginBottom: "0.5rem", lineHeight: 1.2 },
  subTitle: { fontSize: 14, color: "#8a8070", marginBottom: "2.5rem" },
  input: { width: "100%", padding: "12px 16px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.5)", color: "#e8e0cc", fontSize: 16, fontFamily: "inherit", borderRadius: 6, outline: "none", textAlign: "center", boxSizing: "border-box" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 20px", borderBottom: "1px solid rgba(201,168,76,0.2)", background: "#0a0a0f", position: "sticky", top: 0, zIndex: 10 },
  logo: { fontSize: 13, letterSpacing: 3, textTransform: "uppercase", color: "#c9a84c" },
  tabBar: { display: "flex", borderBottom: "1px solid rgba(201,168,76,0.2)", background: "#12121a", overflowX: "auto" },
};

function btn(variant = "outline", extra = {}) {
  const base = { padding: "10px 22px", border: "1px solid #c9a84c", background: "transparent", color: "#c9a84c", fontSize: 13, letterSpacing: 1, cursor: "pointer", borderRadius: 4, fontFamily: "inherit", transition: "all 0.2s", textTransform: "uppercase", ...extra };
  if (variant === "primary") return { ...base, background: "#c9a84c", color: "#0a0a0f", fontWeight: "bold" };
  if (variant === "danger") return { ...base, borderColor: "#c84040", color: "#c84040" };
  if (variant === "sm") return { ...base, padding: "5px 12px", fontSize: 11 };
  if (variant === "ghost") return { ...base, border: "none", color: "#8a8070", letterSpacing: 0 };
  return base;
}

// ─── Main App ─────────────────────────────────────────────────────────────
export default function App() {
  const [screen, setScreen] = useState("splash"); // splash | app
  const [tab, setTab] = useState("picks");
  const [currentUser, setCurrentUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [catSource, setCatSource] = useState("default"); // default | website | cached
  const [players, setPlayers] = useState({});
  const [winners, setWinners] = useState({});
  const [locked, setLocked] = useState(false);
  const [toast, setToast] = useState(null);
  const [openCats, setOpenCats] = useState({});
  const [autoDetecting, setAutoDetecting] = useState(false);
  const [lastAutoCheck, setLastAutoCheck] = useState(null);
  const [catFetching, setCatFetching] = useState(false);
  const autoDetectRef = useRef(null);
  const picksRef = useRef({});

  // ── Toast helper ──────────────────────────────────────────────────────
  const showToast = useCallback((msg, dur = 2500) => {
    setToast(msg);
    setTimeout(() => setToast(null), dur);
  }, []);

  // ── Load state from Supabase on mount ────────────────────────────────
  useEffect(() => {
    loadFromSupabase();
    fetchCategoriesFromWebsite();
  }, []);

  // ── Supabase realtime subscription ───────────────────────────────────
  useEffect(() => {
    const channel = supabase
      .channel("tga-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "tga_state" }, (payload) => {
        const row = payload.new;
        if (!row) return;
        if (row.key === "winners") setWinners(row.value || {});
        if (row.key === "locked") setLocked(row.value?.locked || false);
        if (row.key === "categories") {
          setCategories(row.value?.categories || DEFAULT_CATEGORIES);
          setCatSource("website");
        }
      })
      .on("postgres_changes", { event: "*", schema: "public", table: "tga_players" }, () => {
        loadPlayers();
      })
      .subscribe();
    return () => supabase.removeChannel(channel);
  }, []);

  async function loadFromSupabase() {
    await loadPlayers();
    const { data } = await supabase.from("tga_state").select("*");
    if (data) {
      data.forEach((row) => {
        if (row.key === "winners") setWinners(row.value || {});
        if (row.key === "locked") setLocked(row.value?.locked || false);
        if (row.key === "categories" && row.value?.categories?.length) {
          setCategories(row.value.categories);
          setCatSource("cached");
        }
      });
    }
  }

  async function loadPlayers() {
    const { data } = await supabase.from("tga_players").select("*");
    if (data) {
      const map = {};
      data.forEach((p) => (map[p.name] = p));
      setPlayers(map);
    }
  }

  async function upsertState(key, value) {
    await supabase.from("tga_state").upsert({ key, value }, { onConflict: "key" });
  }

  // ── Fetch categories from TGA website via Claude ──────────────────────
  async function fetchCategoriesFromWebsite() {
    setCatFetching(true);
    try {
      // Use Claude with web search to get current nominees from TGA
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: `You fetch the current year's Game Awards nominees from https://thegameawards.com/nominees and return ONLY a JSON array. 
Each element: { "id": "snake_case_id", "name": "Category Name", "nominees": ["Nominee 1", ...] }.
No markdown, no explanation, no backticks. Pure JSON array only.
Use the exact nominee names as shown on the website.
If the nominees page isn't available yet, return an empty array [].`,
          messages: [{ role: "user", content: "Fetch the current Game Awards nominees from thegameawards.com/nominees and return the JSON array." }],
        }),
      });
      const data = await res.json();
      const text = data.content?.filter((b) => b.type === "text").map((b) => b.text).join("");
      if (text) {
        const clean = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCategories(parsed);
          setCatSource("website");
          await upsertState("categories", { categories: parsed, fetched: new Date().toISOString() });
          showToast("✓ Categories updated from TGA website");
        }
      }
    } catch (e) {
      console.log("Category fetch failed, using cached/default", e);
    }
    setCatFetching(false);
  }

  // ── Auto-detect winners during show ──────────────────────────────────
  async function checkForNewWinners(currentWinners) {
    setLastAutoCheck(new Date());
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 2000,
          tools: [{ type: "web_search_20250305", name: "web_search" }],
          system: `You check The Game Awards website and social media for newly announced winners during the live show.
Return ONLY a JSON object mapping category_id to winner_name for any categories where a winner has been announced.
Only include categories where you are CERTAIN a winner was announced tonight.
Use these exact category IDs: ${categories.map((c) => c.id).join(", ")}.
No markdown, no explanation. Pure JSON object like: {"goty": "Game Name", "direction": "Game Name"}
If no new winners found beyond what's already known, return: {}`,
          messages: [{
            role: "user",
            content: `Check for newly announced Game Awards winners. Already known winners: ${JSON.stringify(currentWinners)}. Return only NEW winners not in that list.`,
          }],
        }),
      });
      const data = await res.json();
      const text = data.content?.filter((b) => b.type === "text").map((b) => b.text).join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      if (!clean || clean === "{}") return;
      const newWinners = JSON.parse(clean);
      const validNewWinners = {};
      Object.entries(newWinners).forEach(([catId, winner]) => {
        const cat = categories.find((c) => c.id === catId);
        if (cat && winner && !currentWinners[catId]) {
          validNewWinners[catId] = winner;
        }
      });
      if (Object.keys(validNewWinners).length > 0) {
        const merged = { ...currentWinners, ...validNewWinners };
        await upsertState("winners", merged);
        setWinners(merged);
        const catNames = Object.keys(validNewWinners).map((id) => categories.find((c) => c.id === id)?.name).filter(Boolean);
        showToast(`🏆 ${catNames.join(", ")} announced!`, 4000);
      }
    } catch (e) {
      console.log("Auto-detect check failed:", e);
    }
  }

  function startAutoDetect() {
    setAutoDetecting(true);
    checkForNewWinners(winners);
    autoDetectRef.current = setInterval(() => {
      setWinners((w) => { checkForNewWinners(w); return w; });
    }, 3 * 60 * 1000); // every 3 minutes
  }

  function stopAutoDetect() {
    setAutoDetecting(false);
    clearInterval(autoDetectRef.current);
  }

  useEffect(() => () => clearInterval(autoDetectRef.current), []);

  // ── Join ──────────────────────────────────────────────────────────────
  async function joinAs(role) {
    const name = nameInput.trim();
    if (!name) { showToast("Enter your name first!"); return; }
    if (role === "admin") {
      setIsAdmin(true);
    } else {
      setIsAdmin(false);
      if (!players[name]) {
        await supabase.from("tga_players").upsert({ name, picks: {}, updated_at: new Date().toISOString() }, { onConflict: "name" });
        await loadPlayers();
      }
    }
    setCurrentUser(name);
    picksRef.current = players[name]?.picks || {};
    setScreen("app");
    setTab("picks");
  }

  // ── Save picks ────────────────────────────────────────────────────────
  async function savePicks(picks) {
    if (!currentUser || isAdmin) return;
    picksRef.current = picks;
    await supabase.from("tga_players").upsert({ name: currentUser, picks, updated_at: new Date().toISOString() }, { onConflict: "name" });
    showToast("✓ Picks saved");
    loadPlayers();
  }

  async function setWinner(catId, value) {
    const updated = { ...winners };
    if (value) updated[catId] = value;
    else delete updated[catId];
    setWinners(updated);
    await upsertState("winners", updated);
    showToast(value ? `🏆 Winner set: ${value}` : "Winner cleared");
  }

  async function toggleLock() {
    const next = !locked;
    setLocked(next);
    await upsertState("locked", { locked: next });
    showToast(next ? "🔒 Picks locked!" : "🔓 Picks unlocked");
  }

  function calcScore(playerName) {
    const p = players[playerName];
    if (!p) return 0;
    let total = 0;
    categories.forEach((cat) => {
      const w = winners[cat.id];
      if (!w) return;
      const picks = p.picks?.[cat.id] || [];
      const rank = picks.indexOf(w);
      if (rank === 0) total += 3;
      else if (rank === 1) total += 2;
      else if (rank === 2) total += 1;
    });
    return total;
  }

  // ── Render ────────────────────────────────────────────────────────────
  if (screen === "splash") return (
    <Splash
      nameInput={nameInput} setNameInput={setNameInput}
      joinAs={joinAs} players={players}
      catSource={catSource} catFetching={catFetching}
      categories={categories} fetchCategoriesFromWebsite={fetchCategoriesFromWebsite}
      toast={toast}
    />
  );

  return (
    <div style={S.app}>
      <Header currentUser={currentUser} isAdmin={isAdmin} onExit={() => { setScreen("splash"); stopAutoDetect(); }} />
      <TabBar tab={tab} setTab={setTab} isAdmin={isAdmin} />
      {tab === "picks" && (
        <PicksView
          categories={categories} players={players} currentUser={currentUser}
          winners={winners} locked={locked && !isAdmin}
          initialPicks={players[currentUser]?.picks || {}}
          onSave={savePicks} showToast={showToast}
        />
      )}
      {tab === "scores" && <ScoreboardView categories={categories} players={players} winners={winners} calcScore={calcScore} currentUser={currentUser} />}
      {tab === "breakdown" && <BreakdownView categories={categories} players={players} winners={winners} calcScore={calcScore} currentUser={currentUser} />}
      {tab === "admin" && isAdmin && (
        <AdminView
          categories={categories} winners={winners} locked={locked}
          setWinner={setWinner} toggleLock={toggleLock}
          players={players} calcScore={calcScore}
          autoDetecting={autoDetecting} lastAutoCheck={lastAutoCheck}
          startAutoDetect={startAutoDetect} stopAutoDetect={stopAutoDetect}
          fetchCategoriesFromWebsite={fetchCategoriesFromWebsite} catFetching={catFetching}
          catSource={catSource}
        />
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
function Splash({ nameInput, setNameInput, joinAs, players, catSource, catFetching, categories, fetchCategoriesFromWebsite, toast }) {
  const playerNames = Object.keys(players);
  return (
    <div style={S.splash}>
      <div style={S.trophyIcon}>🏆</div>
      <div style={S.tgaTitle}>The Game Awards</div>
      <div style={S.bigTitle}>Picks Challenge</div>
      <div style={S.subTitle}>Predict the winners. Watch live. Compete with friends.</div>

      <div style={{ width: "100%", maxWidth: 320, marginBottom: "1rem" }}>
        <input
          style={S.input} value={nameInput} placeholder="Enter your name"
          onChange={(e) => setNameInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && joinAs("player")}
          maxLength={24} autoComplete="off"
        />
      </div>
      <div style={{ display: "flex", gap: 12, marginBottom: "1.5rem", flexWrap: "wrap", justifyContent: "center" }}>
        <button style={btn("primary")} onClick={() => joinAs("player")}>Join as Player</button>
        <button style={btn()} onClick={() => joinAs("admin")}>Admin Login</button>
      </div>

      <div style={{ width: "100%", maxWidth: 360, textAlign: "left" }}>
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030", marginBottom: 12, paddingBottom: 8, borderBottom: "1px solid rgba(201,168,76,0.2)" }}>
          {catFetching ? "⟳ Syncing nominees from TGA website..." : `Nominees: ${catSource === "website" ? "✓ Live from TGA" : catSource === "cached" ? "Cached" : "Default"} · ${categories.length} categories`}
        </div>
        {playerNames.length === 0 ? (
          <div style={{ fontSize: 13, color: "#5a5448" }}>No players yet — be the first!</div>
        ) : playerNames.map((n) => {
          const p = players[n];
          const done = categories.filter((c) => (p.picks?.[c.id] || []).filter(Boolean).length === 3).length;
          return (
            <div key={n} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 14px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 20, marginBottom: 8 }}>
              <span style={{ color: "#c9a84c", fontSize: 14 }}>🎮 {n}</span>
              <span style={{ fontSize: 11, color: "#5a5448" }}>{done}/{categories.length} categories</span>
            </div>
          );
        })}
      </div>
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
      <div style={S.logo}>TGA Picks</div>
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
    ...(isAdmin ? [{ id: "admin", label: "⚙ Admin" }] : []),
  ];
  return (
    <div style={S.tabBar}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => setTab(t.id)}
          style={{ padding: "12px 20px", fontSize: 13, letterSpacing: 1, textTransform: "uppercase", border: "none", background: "transparent", color: tab === t.id ? "#c9a84c" : "#8a8070", cursor: "pointer", borderBottom: tab === t.id ? "2px solid #c9a84c" : "2px solid transparent", whiteSpace: "nowrap", fontFamily: "inherit" }}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

// ─── Picks View ───────────────────────────────────────────────────────────
function PicksView({ categories, players, currentUser, winners, locked, initialPicks, onSave, showToast }) {
  const [picks, setPicks] = useState(initialPicks);
  const [openCats, setOpenCats] = useState({});
  const saveTimer = useRef(null);

  useEffect(() => { setPicks(initialPicks); }, [JSON.stringify(initialPicks)]);

  const done = categories.filter((c) => (picks[c.id] || []).filter(Boolean).length === 3).length;

  function updatePick(catId, rank, value) {
    if (locked) return;
    setPicks((prev) => {
      const updated = { ...prev, [catId]: [...(prev[catId] || ["", "", ""])] };
      updated[catId][rank] = value;
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => onSave(updated), 800);
      return updated;
    });
  }

  return (
    <div style={{ padding: 16, paddingBottom: 80 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8, flexWrap: "wrap", gap: 8 }}>
        <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030" }}>
          Your selections — pick 3 and rank them per category
        </div>
        <div style={{ fontSize: 12, color: "#5a5448" }}>{done} / {categories.length} complete</div>
      </div>
      <div style={{ background: "#1a1a26", borderRadius: 4, height: 4, marginBottom: 16, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "#c9a84c", borderRadius: 4, width: `${Math.round(done / categories.length * 100)}%`, transition: "width 0.4s" }} />
      </div>
      {locked && (
        <div style={{ padding: "12px 16px", borderRadius: 6, marginBottom: 12, background: "rgba(201,168,76,0.08)", border: "1px solid rgba(201,168,76,0.5)", fontSize: 13, color: "#8a8070", textAlign: "center" }}>
          <strong style={{ color: "#c9a84c" }}>Picks are locked.</strong> The show is live — sit back and watch the scores roll in!
        </div>
      )}
      {categories.map((cat) => {
        const catPicks = picks[cat.id] || ["", "", ""];
        const validCount = catPicks.filter(Boolean).length;
        const winner = winners[cat.id];
        const isOpen = openCats[cat.id];

        let statusEl;
        if (validCount === 0) statusEl = <span style={{ fontSize: 11, color: "#5a5448" }}>No picks</span>;
        else if (validCount < 3) statusEl = <span style={{ fontSize: 11, color: "#c9a84c" }}>{validCount}/3 picked</span>;
        else statusEl = <span style={{ fontSize: 11, color: "#40a870" }}>✓ Complete</span>;

        return (
          <div key={cat.id} style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, marginBottom: 10, overflow: "hidden" }}>
            <div
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", cursor: "pointer" }}
              onClick={() => setOpenCats((o) => ({ ...o, [cat.id]: !o[cat.id] }))}
            >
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
                  const otherPicks = catPicks.filter((_, i) => i !== rank);
                  return (
                    <div key={rank} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
                      <div style={{ width: 28, height: 28, borderRadius: "50%", border: `1px solid ${rankColors[rank]}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: "bold", color: rankColors[rank], flexShrink: 0, background: `${rankColors[rank]}18` }}>
                        {rank + 1}
                      </div>
                      <span style={{ fontSize: 10, color: "#5a5448", width: 52, flexShrink: 0 }}>{rankLabels[rank]}</span>
                      <select
                        disabled={locked}
                        value={catPicks[rank] || ""}
                        onChange={(e) => updatePick(cat.id, rank, e.target.value)}
                        style={{ flex: 1, padding: "7px 10px", background: "#1f1f30", border: "1px solid rgba(201,168,76,0.2)", color: "#e8e0cc", fontSize: 13, borderRadius: 4, fontFamily: "inherit", outline: "none" }}
                      >
                        <option value="">— Select —</option>
                        {cat.nominees.map((n) => (
                          <option key={n} value={n} disabled={otherPicks.includes(n)}>{n}</option>
                        ))}
                      </select>
                    </div>
                  );
                })}
                {winner && (() => {
                  const rank = catPicks.indexOf(winner);
                  const pts = [0, 3, 2, 1];
                  return rank >= 0
                    ? <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 4, background: "rgba(64,168,112,0.12)", border: "1px solid rgba(64,168,112,0.3)", fontSize: 12, color: "#40a870" }}>🏆 You had {winner} at #{rank + 1} — +{pts[rank]} pts!</div>
                    : <div style={{ marginTop: 8, padding: "8px 12px", borderRadius: 4, background: "rgba(90,84,72,0.3)", border: "1px solid rgba(90,84,72,0.4)", fontSize: 12, color: "#5a5448" }}>Winner: {winner} — not in your picks</div>;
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
function ScoreboardView({ categories, players, winners, calcScore, currentUser }) {
  const playerNames = Object.keys(players);
  const scored = playerNames.map((n) => ({ name: n, pts: calcScore(n) })).sort((a, b) => b.pts - a.pts);
  const wonCats = categories.filter((c) => winners[c.id]).length;
  const medals = ["🥇", "🥈", "🥉"];

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(201,168,76,0.2)" }}>
        Live Standings
      </div>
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
            <th style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#5a5448", borderBottom: "1px solid rgba(201,168,76,0.2)", fontWeight: "normal" }}>#</th>
            <th style={{ textAlign: "left", padding: "8px 12px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#5a5448", borderBottom: "1px solid rgba(201,168,76,0.2)", fontWeight: "normal" }}>Player</th>
            <th style={{ textAlign: "right", padding: "8px 12px", fontSize: 11, letterSpacing: 1, textTransform: "uppercase", color: "#5a5448", borderBottom: "1px solid rgba(201,168,76,0.2)", fontWeight: "normal" }}>Points</th>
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
              <td style={{ padding: "10px 12px", textAlign: "right", fontSize: 18, color: "#c9a84c", fontWeight: "bold" }}>{p.pts}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Breakdown View ───────────────────────────────────────────────────────
function BreakdownView({ categories, players, winners, calcScore, currentUser }) {
  const [selectedPlayer, setSelectedPlayer] = useState(currentUser);
  const playerNames = Object.keys(players);
  const p = players[selectedPlayer];

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030", marginBottom: 12, paddingBottom: 8, borderBottom: "1px solid rgba(201,168,76,0.2)" }}>
        Category-by-category breakdown
      </div>
      <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 12 }}>
        <select
          value={selectedPlayer || ""}
          onChange={(e) => setSelectedPlayer(e.target.value)}
          style={{ padding: "7px 12px", background: "#1a1a26", border: "1px solid rgba(201,168,76,0.3)", color: "#e8e0cc", fontSize: 13, borderRadius: 4, fontFamily: "inherit" }}
        >
          {playerNames.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <span style={{ fontSize: 14, color: "#c9a84c", fontWeight: "bold" }}>{calcScore(selectedPlayer)} pts total</span>
      </div>
      <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, overflow: "hidden" }}>
        {!p ? (
          <div style={{ textAlign: "center", padding: "40px 20px", color: "#5a5448", fontSize: 14 }}>No picks yet</div>
        ) : categories.map((cat, idx) => {
          const catPicks = p.picks?.[cat.id] || [];
          const winner = winners[cat.id];
          let pts = 0, ptLabel = "—", ptColor = "#5a5448";
          if (winner) {
            const rank = catPicks.indexOf(winner);
            if (rank === 0) { pts = 3; ptLabel = "+3"; ptColor = "#c9a84c"; }
            else if (rank === 1) { pts = 2; ptLabel = "+2"; ptColor = "#aaaaaa"; }
            else if (rank === 2) { pts = 1; ptLabel = "+1"; ptColor = "#a0704a"; }
            else { ptLabel = "0"; ptColor = "#5a5448"; }
          }
          return (
            <div key={cat.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 14px", borderBottom: idx < categories.length - 1 ? "1px solid rgba(201,168,76,0.06)" : "none", fontSize: 13 }}>
              <span style={{ color: "#8a8070", flex: 1 }}>{cat.name}</span>
              <span style={{ color: "#5a5448", fontSize: 11, flex: 1 }}>{winner ? winner.substring(0, 28) + (winner.length > 28 ? "…" : "") : "—"}</span>
              {winner && <span style={{ padding: "2px 10px", borderRadius: 10, fontSize: 11, fontWeight: "bold", background: `${ptColor}22`, color: ptColor, border: `1px solid ${ptColor}44` }}>{ptLabel}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Admin View ───────────────────────────────────────────────────────────
function AdminView({ categories, winners, locked, setWinner, toggleLock, players, calcScore, autoDetecting, lastAutoCheck, startAutoDetect, stopAutoDetect, fetchCategoriesFromWebsite, catFetching, catSource }) {
  const announced = categories.filter((c) => winners[c.id]).length;

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontSize: 11, letterSpacing: 3, textTransform: "uppercase", color: "#7a6030", marginBottom: 16, paddingBottom: 8, borderBottom: "1px solid rgba(201,168,76,0.2)" }}>
        Admin Panel
      </div>

      {/* Controls row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
        <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#5a5448", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>Picks lock</div>
          <button style={locked ? btn("danger") : btn()} onClick={toggleLock}>
            {locked ? "🔒 Locked — Unlock" : "🔓 Open — Lock Now"}
          </button>
        </div>
        <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, padding: 14 }}>
          <div style={{ fontSize: 11, color: "#5a5448", marginBottom: 8, textTransform: "uppercase", letterSpacing: 1 }}>
            Auto-detect winners
          </div>
          <button
            style={autoDetecting ? btn("danger") : btn("primary")}
            onClick={autoDetecting ? stopAutoDetect : startAutoDetect}
          >
            {autoDetecting ? "⬛ Stop Watching" : "▶ Start Live Watch"}
          </button>
          {lastAutoCheck && <div style={{ fontSize: 10, color: "#5a5448", marginTop: 6 }}>Last check: {lastAutoCheck.toLocaleTimeString()}</div>}
          {autoDetecting && <div style={{ fontSize: 11, color: "#40a870", marginTop: 4 }}>● Watching TGA live...</div>}
        </div>
      </div>

      {/* Nominee refresh */}
      <div style={{ background: "#12121a", border: "1px solid rgba(201,168,76,0.2)", borderRadius: 8, padding: 14, marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
          <div>
            <div style={{ fontSize: 13, color: "#e8e0cc", marginBottom: 4 }}>Nominees source</div>
            <div style={{ fontSize: 12, color: "#5a5448" }}>
              {catSource === "website" ? "✓ Live from TGA website" : catSource === "cached" ? "Cached from last fetch" : "Default / fallback"} · {categories.length} categories
            </div>
          </div>
          <button style={btn()} onClick={fetchCategoriesFromWebsite} disabled={catFetching}>
            {catFetching ? "⟳ Fetching..." : "Refresh Nominees"}
          </button>
        </div>
      </div>

      {/* Winner announcement */}
      <div style={{ fontSize: 11, letterSpacing: 2, textTransform: "uppercase", color: "#7a6030", marginBottom: 10 }}>
        Announce winners — {announced}/{categories.length} announced
      </div>
      <div style={{ background: "#1a1a26", borderRadius: 4, height: 3, marginBottom: 16, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "#c9a84c", width: `${Math.round(announced / categories.length * 100)}%` }} />
      </div>
      {categories.map((cat) => {
        const winner = winners[cat.id];
        return (
          <div key={cat.id} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", padding: "10px 14px", background: "#12121a", border: `1px solid ${winner ? "rgba(64,168,112,0.4)" : "rgba(201,168,76,0.15)"}`, borderRadius: 6, marginBottom: 8 }}>
            <span style={{ fontSize: 13, color: "#e8e0cc", flex: 1, minWidth: 140 }}>{cat.name}</span>
            <select
              value={winner || ""}
              onChange={(e) => setWinner(cat.id, e.target.value)}
              style={{ flex: 2, minWidth: 180, padding: "6px 10px", background: "#1f1f30", border: `1px solid ${winner ? "rgba(64,168,112,0.6)" : "rgba(201,168,76,0.2)"}`, color: winner ? "#40a870" : "#e8e0cc", fontSize: 12, borderRadius: 4, fontFamily: "inherit" }}
            >
              <option value="">— Not announced —</option>
              {cat.nominees.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
            {winner && <span style={{ fontSize: 10, padding: "2px 8px", background: "rgba(64,168,112,0.15)", color: "#40a870", borderRadius: 10, border: "1px solid rgba(64,168,112,0.3)", whiteSpace: "nowrap" }}>✓ Announced</span>}
          </div>
        );
      })}
    </div>
  );
}
