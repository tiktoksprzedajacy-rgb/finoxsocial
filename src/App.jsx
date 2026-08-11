import React, { useState, useEffect, useRef, useCallback, useMemo } from "react";
import {
  Home, Compass, PlusSquare, MessageCircle, User, Radio, ShoppingBag, Gift,
  Music2, Wallet, ShieldCheck, Send, Flame, Camera, MonitorUp, X, Check,
  Menu, Heart, Play, Lock, LogOut, Sparkles, Package, Crown, Coins, Users,
  ChevronLeft, Plus, Video, Star
} from "lucide-react";

const LTC_ADDRESS = "ltc1qedel67m755ac8yyq7cqztwcp2gu34y0p9pawq6";
const STORAGE_KEY = "finox:db";
const SESSION_KEY = "finox:session";

const GIFT_ITEMS = [
  ["Różyczka", "🌹"], ["Serduszko", "💗"], ["Gwiazdka", "⭐"], ["Konfetti", "🎊"], ["Balonik", "🎈"],
  ["Lizak", "🍭"], ["Kotek", "🐱"], ["Piesek", "🐶"], ["Motylek", "🦋"], ["Piorun", "⚡"],
  ["Płomień", "🔥"], ["Tęcza", "🌈"], ["Kwiatek", "🌸"], ["Cukierek", "🍬"], ["Kawałek Pizzy", "🍕"],
  ["Truskawka", "🍓"], ["Lody", "🍦"], ["Musujące", "🥂"], ["Kostka", "🎲"], ["Nutka", "🎵"],
  ["Latarnia", "🏮"], ["Klejnot", "💠"], ["Puchar", "🏆"], ["Serce Lasera", "💘"], ["Iskra", "✨"],
  ["Złota Moneta", "🪙"], ["Wachlarz", "🪭"], ["Maska", "🎭"], ["Kometa", "🌠"], ["Fala", "🌊"],
  ["Diament", "💎"], ["Korona", "👑"], ["Rakieta", "🚀"], ["Fajerwerk", "🎆"], ["Galaktyka", "🌌"],
  ["Feniks", "🦅"], ["Smok", "🐉"], ["Tytan", "🗿"], ["Anioł", "👼"], ["Demon", "😈"],
  ["Wilk", "🐺"], ["Lew", "🦁"], ["Tygrys", "🐯"], ["Rekin", "🦈"], ["Kraken", "🐙"],
  ["Jednorożec", "🦄"], ["Pegaz", "🐎"], ["Portal Czasu", "🌀"], ["Kryształowa Kula", "🔮"], ["Finox Legenda", "🏆"],
];
const GIFTS = GIFT_ITEMS.map(([name, icon], i) => ({
  id: "gift" + i, name, icon,
  price: Math.max(5, Math.round((5 * Math.pow(8000 / 5, i / (GIFT_ITEMS.length - 1))) / 5) * 5),
}));

const CRATE_TIERS = [
  { mult: 0.2, prob: 0.35 },
  { mult: 0.5, prob: 0.30 },
  { mult: 1, prob: 0.20 },
  { mult: 2, prob: 0.10 },
  { mult: 5, prob: 0.024 },
  { mult: 10, prob: 0.026 },
];

const CRATES = [
  { id: "start", name: "Skrzynka Startowa", price: 1, color: "#4ADE80" },
  { id: "bronze", name: "Skrzynka Brązowa", price: 10, color: "#B87333" },
  { id: "silver", name: "Skrzynka Srebrna", price: 25, color: "#94A3B8" },
  { id: "ruby", name: "Skrzynka Rubinowa", price: 75, color: "#FB7185" },
  { id: "gold", name: "Skrzynka Złota", price: 150, color: "#FBBF24" },
  { id: "sapphire", name: "Skrzynka Szafirowa", price: 250, color: "#38BDF8" },
  { id: "amethyst", name: "Skrzynka Ametystowa", price: 400, color: "#A78BFA" },
  { id: "emerald", name: "Skrzynka Szmaragdowa", price: 600, color: "#34D399" },
  { id: "diamond", name: "Skrzynka Diamentowa", price: 800, color: "#67E8F9" },
  { id: "legend", name: "Skrzynka Legendarna", price: 1000, color: "#F472B6" },
];

const BUBBLES = [
  { id: "b1", name: "Neon Róż", price: 150 },
  { id: "b2", name: "Elektryk", price: 250 },
  { id: "b3", name: "Złoty Połysk", price: 400 },
  { id: "b4", name: "Galaktyka", price: 600 },
  { id: "b5", name: "Ognisty", price: 900 },
  { id: "b6", name: "Diamentowy", price: 1500 },
];
const BANNERS = [
  { id: "ba1", name: "Fala Neonowa", price: 300 },
  { id: "ba2", name: "Cyber Grid", price: 500 },
  { id: "ba3", name: "Złota Rama", price: 800 },
  { id: "ba4", name: "Kosmos", price: 1200 },
  { id: "ba5", name: "Płomienie", price: 1800 },
  { id: "ba6", name: "Legenda", price: 3000 },
];
const DECO_ADJ = ["Świetlny", "Ognisty", "Lodowy", "Mroczny", "Złoty", "Srebrny", "Elektryczny", "Galaktyczny", "Szmaragdowy", "Diamentowy"];
const DECO_NOUN = ["Aura", "Pierścień", "Korona", "Skrzydła", "Płaszcz", "Zbroja", "Wir", "Blask", "Cień", "Portal"];
const DECORATIONS = [];
(function buildDecorations() {
  let i = 0;
  for (const noun of DECO_NOUN) for (const adj of DECO_ADJ) {
    DECORATIONS.push({ id: "deco" + i, name: `${adj} ${noun}`, price: 0 }); i++;
  }
  DECORATIONS.forEach((d, idx) => {
    d.price = Math.max(10, Math.round((10 * Math.pow(10000 / 10, idx / (DECORATIONS.length - 1))) / 5) * 5);
  });
})();
function rarityOf(price) {
  if (price < 150) return { label: "Pospolity", color: "#8A8A9A" };
  if (price < 1200) return { label: "Rzadki", color: "#38BDF8" };
  if (price < 4000) return { label: "Epicki", color: "#A78BFA" };
  return { label: "Legendarny", color: "#FBBF24" };
}
const POINT_PRICES = [
  { usd: 1, points: 15 }, { usd: 2, points: 35 }, { usd: 5, points: 250 },
  { usd: 15, points: 1000 }, { usd: 30, points: 2500 },
];

const GRADIENTS = [
  ["#FF3D7A", "#7C3AED"], ["#22E5C9", "#0EA5E9"], ["#FBBF24", "#EF4444"],
  ["#A78BFA", "#F472B6"], ["#34D399", "#3B82F6"], ["#F97316", "#EC4899"],
];

function uid() { return Math.random().toString(36).slice(2, 10); }
function encodePw(pw) { try { return btoa(unescape(encodeURIComponent(pw))); } catch { return pw; } }
function todayKey() { return new Date().toISOString().slice(0, 10); }
function fmtPts(n) { return Math.round(n).toLocaleString("pl-PL"); }
function gradFor(seed) { const s = String(seed).split("").reduce((a, c) => a + c.charCodeAt(0), 0); return GRADIENTS[s % GRADIENTS.length]; }

const storage = {
  async get(key) {
    const value = window.localStorage.getItem(key);
    return value === null ? null : { value };
  },
  async set(key, value) {
    window.localStorage.setItem(key, value);
  },
  async delete(key) {
    window.localStorage.removeItem(key);
  },
};

function emptyDb() {
  return { users: { finox: makeAdminUser() }, posts: [], sounds: [
    { id: uid(), title: "Letni Vibe", artist: "DJ Finox" },
    { id: uid(), title: "Nocna Jazda", artist: "Kompas" },
    { id: uid(), title: "Elektryczne Serce", artist: "Neo Fala" },
  ], streams: [], messages: {}, pointsRequests: [] };
}
function makeAdminUser() {
  return {
    username: "finox", pw: encodePw("Essa123456!"), points: 999999, followers: 0, following: 0,
    bio: "Administrator Finoxa", ownedBubbles: [], ownedBanners: [], ownedDecorations: [],
    equippedBubble: null, equippedBanner: null, equippedDecoration: null,
    createdAt: Date.now(), lastSeenAt: Date.now(), accruedSeconds: 0, isAdmin: true,
  };
}
function ensureAdmin(dbObj) {
  if (dbObj.users["finox"]) return dbObj;
  return { ...dbObj, users: { ...dbObj.users, finox: makeAdminUser() } };
}

function threadKey(a, b) { return [a, b].sort().join("|"); }

function calcStreak(days) {
  if (!days || !days.length) return 0;
  const set = new Set(days);
  let d = new Date();
  if (!set.has(d.toISOString().slice(0, 10))) d.setDate(d.getDate() - 1);
  let streak = 0;
  while (set.has(d.toISOString().slice(0, 10))) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}

function rollCrate(price) {
  const r = Math.random();
  let acc = 0;
  for (const t of CRATE_TIERS) { acc += t.prob; if (r <= acc) return Math.max(1, Math.round(price * t.mult)); }
  return price;
}
function nearestGift(value) {
  let best = GIFTS[0];
  for (const g of GIFTS) if (Math.abs(g.price - value) < Math.abs(best.price - value)) best = g;
  return best;
}

export default function FinoxApp() {
  const [db, setDb] = useState(null);
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState(null);
  const [view, setView] = useState("feed");
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeThread, setActiveThread] = useState(null);
  const [toast, setToast] = useState(null);
  const [authMode, setAuthMode] = useState("login");
  const [authForm, setAuthForm] = useState({ username: "", password: "" });
  const dbRef = useRef(db);
  dbRef.current = db;

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get(STORAGE_KEY);
        const loaded = ensureAdmin(res ? JSON.parse(res.value) : emptyDb());
        setDb(loaded);
        if (!res) await storage.set(STORAGE_KEY, JSON.stringify(loaded));
      } catch { setDb(emptyDb()); }
      try {
        const s = await storage.get(SESSION_KEY);
        if (s) setSession(JSON.parse(s.value));
      } catch {}
      setReady(true);
    })();
  }, []);

  const persist = useCallback(async (next) => {
    setDb(next);
    try { await storage.set(STORAGE_KEY, JSON.stringify(next)); } catch {}
  }, []);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2600); };

  const user = session && db ? db.users[session.username] : null;

  useEffect(() => {
    if (!user) return;
    const iv = setInterval(() => {
      setDb((prev) => {
        if (!prev) return prev;
        const u = prev.users[user.username];
        if (!u) return prev;
        const now = Date.now();
        const last = u.lastSeenAt || now;
        let delta = (now - last) / 1000;
        if (delta > 120) delta = 30;
        let accrued = (u.accruedSeconds || 0) + delta;
        let points = u.points;
        while (accrued >= 3600) { accrued -= 3600; points += 1; }
        const nu = { ...u, accruedSeconds: accrued, points, lastSeenAt: now };
        const next = { ...prev, users: { ...prev.users, [user.username]: nu } };
        storage.set(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
        return next;
      });
    }, 30000);
    return () => clearInterval(iv);
  }, [user?.username]);

  function updateUser(username, patch) {
    setDb((prev) => {
      const u = prev.users[username];
      if (!u) return prev;
      const nu = typeof patch === "function" ? patch(u) : { ...u, ...patch };
      const next = { ...prev, users: { ...prev.users, [username]: nu } };
      storage.set(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }

  function register() {
    const uname = authForm.username.trim().toLowerCase();
    if (!uname || uname.length < 3) return showToast("Nazwa użytkownika min. 3 znaki");
    if (!authForm.password || authForm.password.length < 4) return showToast("Hasło min. 4 znaki");
    if (db.users[uname]) return showToast("Ta nazwa jest zajęta");
    const newUser = {
      username: uname, pw: encodePw(authForm.password), points: 0, followers: 0, following: 0,
      bio: "", ownedBubbles: [], ownedBanners: [], ownedDecorations: [],
      equippedBubble: null, equippedBanner: null, equippedDecoration: null,
      createdAt: Date.now(), lastSeenAt: Date.now(), accruedSeconds: 0, isAdmin: false,
    };
    const next = { ...db, users: { ...db.users, [uname]: newUser } };
    persist(next);
    setSession({ username: uname }); storage.set(SESSION_KEY, JSON.stringify({ username: uname })).catch(() => {});
    showToast("Witaj w Finox!");
  }
  function login() {
    const uname = authForm.username.trim().toLowerCase();
    const u = db.users[uname];
    if (!u || u.pw !== encodePw(authForm.password)) return showToast("Błędny login lub hasło");
    setSession({ username: uname }); storage.set(SESSION_KEY, JSON.stringify({ username: uname })).catch(() => {});
    showToast(`Cześć, ${uname}!`);
  }
  function logout() { setSession(null); storage.delete(SESSION_KEY).catch(() => {}); setView("feed"); }

  if (!ready || !db) return <div style={S.pageWrap}><div style={S.phone}><div style={S.centerFill}>Ładowanie Finox…</div></div></div>;

  if (!session || !user) {
    return (
      <div style={S.pageWrap}>
        <div style={S.phone}>
          <div style={{ ...S.centerFill, flexDirection: "column", gap: 18, padding: "0 26px" }}>
            <div style={S.logo}>FIN<span style={{ color: S.pink }}>OX</span></div>
            <p style={{ color: S.textDim, textAlign: "center", fontSize: 13, margin: 0 }}>
              Twórz, oglądaj, transmituj na żywo. To jest demo — konta i hasła są przechowywane w prosty sposób do celów pokazowych.
            </p>
            <input style={S.input} placeholder="nazwa użytkownika" value={authForm.username}
              onChange={(e) => setAuthForm({ ...authForm, username: e.target.value })} />
            <input style={S.input} placeholder="hasło" type="password" value={authForm.password}
              onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })} />
            <button style={S.primaryBtn} onClick={authMode === "login" ? login : register}>
              {authMode === "login" ? "Zaloguj się" : "Zarejestruj się"}
            </button>
            <button style={S.linkBtn} onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}>
              {authMode === "login" ? "Nie masz konta? Zarejestruj się" : "Masz już konto? Zaloguj się"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={S.pageWrap}>
      <div style={S.phone}>
        <TopBar user={user} onMenu={() => setMenuOpen(true)} view={view} setView={setView} activeThread={activeThread} setActiveThread={setActiveThread} />
        <div style={S.content}>
          {view === "feed" && <Feed db={db} showToast={showToast} />}
          {view === "sounds" && <Sounds db={db} persist={persist} user={user} showToast={showToast} />}
          {view === "add" && <AddPost db={db} persist={persist} user={user} setView={setView} showToast={showToast} />}
          {view === "live" && <LiveHub db={db} persist={persist} user={user} updateUser={updateUser} showToast={showToast} />}
          {view === "messages" && !activeThread && <MessagesList db={db} user={user} setActiveThread={setActiveThread} />}
          {view === "messages" && activeThread && (
            <ChatThread db={db} persist={persist} user={user} otherUser={activeThread} onBack={() => setActiveThread(null)} showToast={showToast} />
          )}
          {view === "profile" && <Profile db={db} user={user} updateUser={updateUser} onLogout={logout} />}
          {view === "shop" && <Shop db={db} user={user} updateUser={updateUser} showToast={showToast} />}
          {view === "crates" && <Crates user={user} updateUser={updateUser} showToast={showToast} />}
          {view === "topup" && <TopUp db={db} persist={persist} user={user} showToast={showToast} />}
          {view === "admin" && <AdminPanel db={db} persist={persist} user={user} showToast={showToast} />}
        </div>
        <BottomNav view={view} setView={(v) => { setView(v); setActiveThread(null); }} />
        {menuOpen && <SideMenu user={user} setView={setView} close={() => setMenuOpen(false)} />}
        {toast && <div style={S.toast}>{toast}</div>}
      </div>
    </div>
  );
}

function TopBar({ user, onMenu, view, setView, activeThread, setActiveThread }) {
  const titles = { feed: "Dla Ciebie", sounds: "Dźwięki", add: "Nowy filmik", live: "Na żywo", messages: activeThread ? "@" + activeThread : "Wiadomości", profile: "Profil", shop: "Sklep", crates: "Skrzynki", topup: "Doładuj punkty", admin: "Panel administratora" };
  const back = activeThread ? () => setActiveThread(null) : null;
  return (
    <div style={S.topBar}>
      {back ? <button style={S.iconBtn} onClick={back}><ChevronLeft size={20} /></button> : <button style={S.iconBtn} onClick={onMenu}><Menu size={20} /></button>}
      <div style={{ fontWeight: 700, fontSize: 15 }}>{titles[view] || "Finox"}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 4, fontSize: 12, fontWeight: 700, color: S.pink }}>
        <Coins size={14} /> {fmtPts(user.points)}
      </div>
    </div>
  );
}

function SideMenu({ user, setView, close }) {
  const items = [
    { id: "shop", label: "Sklep (dymki, banery, dodatki)", icon: ShoppingBag },
    { id: "crates", label: "Skrzynki losowe", icon: Package },
    { id: "sounds", label: "Biblioteka dźwięków", icon: Music2 },
    { id: "topup", label: "Doładuj punkty Finoxa", icon: Wallet },
  ];
  if (user.isAdmin) items.push({ id: "admin", label: "Panel administratora", icon: ShieldCheck });
  return (
    <div style={S.overlay} onClick={close}>
      <div style={S.sideMenu} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700 }}>Menu</div>
          <button style={S.iconBtn} onClick={close}><X size={18} /></button>
        </div>
        {items.map((it) => (
          <button key={it.id} style={S.menuItem} onClick={() => { setView(it.id); close(); }}>
            <it.icon size={17} /> <span>{it.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function BottomNav({ view, setView }) {
  const items = [
    { id: "feed", icon: Home }, { id: "live", icon: Radio }, { id: "add", icon: PlusSquare, big: true },
    { id: "messages", icon: MessageCircle }, { id: "profile", icon: User },
  ];
  return (
    <div style={S.bottomNav}>
      {items.map((it) => (
        <button key={it.id} onClick={() => setView(it.id)}
          style={{ ...S.navBtn, ...(it.big ? S.navBtnBig : {}), color: view === it.id ? S.pink : S.textDim }}>
          <it.icon size={it.big ? 26 : 22} />
        </button>
      ))}
    </div>
  );
}

function Feed({ db, showToast }) {
  const posts = [...db.posts].sort((a, b) => b.createdAt - a.createdAt);
  if (!posts.length) return <Empty icon={Video} title="Brak filmików" body="Bądź pierwszą osobą, która doda film w Finox." />;
  return (
    <div style={{ padding: 12, display: "flex", flexDirection: "column", gap: 12 }}>
      {posts.map((p) => <PostCard key={p.id} post={p} db={db} showToast={showToast} />)}
    </div>
  );
}

function PostCard({ post, db, showToast }) {
  const [likes, setLikes] = useState(post.likes);
  const [liked, setLiked] = useState(false);
  const [g1, g2] = gradFor(post.id);
  const author = db.users[post.author];
  return (
    <div style={S.card}>
      <div style={{ height: 210, borderRadius: 12, background: `linear-gradient(135deg, ${g1}, ${g2})`, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        {post.videoUrl ? <video src={post.videoUrl} controls playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <Play size={40} color="rgba(255,255,255,0.85)" />}
        <div style={{ position: "absolute", bottom: 8, left: 10, fontSize: 11, background: "rgba(0,0,0,0.4)", padding: "3px 8px", borderRadius: 20, display: "flex", alignItems: "center", gap: 4 }}>
          <Music2 size={11} /> {post.sound}
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Avatar name={post.author} decoration={author?.equippedDecoration} size={30} />
          <div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>@{post.author}</div>
            <div style={{ fontSize: 11, color: S.textDim }}>{post.caption}</div>
          </div>
        </div>
        <button style={{ ...S.iconBtn, color: liked ? S.pink : S.textDim }} onClick={() => { setLiked(!liked); setLikes(likes + (liked ? -1 : 1)); }}>
          <Heart size={18} fill={liked ? S.pink : "none"} />
        </button>
      </div>
      <div style={{ fontSize: 11, color: S.textDim, marginTop: 4 }}>{likes} polubień</div>
    </div>
  );
}

function AddPost({ db, persist, user, setView, showToast }) {
  const [caption, setCaption] = useState("");
  const [sound, setSound] = useState(db.sounds[0]?.title || "");
  const [videoFile, setVideoFile] = useState(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [camOn, setCamOn] = useState(false);
  const [camErr, setCamErr] = useState("");
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  async function toggleCamera() {
    if (camOn) {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      setCamOn(false); return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
      setCamOn(true); setCamErr("");
    } catch {
      setCamErr("Brak dostępu do kamery w tym podglądzie — w pełnej wersji (własny hosting) działa to jak w TikToku.");
    }
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach((t) => t.stop()), []);

  function publish() {
    if (!caption.trim()) return showToast("Dodaj opis filmiku");
    const randomSound = db.sounds[Math.floor(Math.random() * db.sounds.length)];
    const post = { id: uid(), author: user.username, caption: caption.trim(), sound: randomSound ? `${randomSound.title} — ${randomSound.artist}` : sound, videoName: videoFile?.name || "", videoUrl, likes: 0, createdAt: Date.now() };
    persist({ ...db, posts: [post, ...db.posts] });
    setCaption(""); setVideoFile(null); setVideoUrl(""); streamRef.current?.getTracks().forEach((t) => t.stop()); setCamOn(false);
    showToast("Opublikowano! Losowy dźwięk został dobrany.");
    setView("feed");
  }

  return (
    <div style={{ padding: 14 }}>
      <div style={{ height: 260, borderRadius: 14, background: "#000", display: "flex", alignItems: "center", justifyContent: "center", overflow: "hidden", marginBottom: 12, border: `1px solid ${S.border}` }}>
        {camOn ? <video ref={videoRef} autoPlay muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} /> :
          <div style={{ textAlign: "center", color: S.textDim, padding: 16, fontSize: 12 }}>
            <Camera size={30} style={{ marginBottom: 8 }} />
            <div>{camErr || "Włącz kamerkę, żeby nagrać podgląd jak w TikToku"}</div>
          </div>}
      </div>
      <button style={S.secondaryBtn} onClick={toggleCamera}><Camera size={15} /> {camOn ? "Wyłącz kamerkę" : "Włącz kamerkę"}</button>
      <label style={{ ...S.secondaryBtn, marginTop: 8 }}>
        <Video size={15} /> {videoFile ? videoFile.name : "Wybierz film z urządzenia"}
        <input type="file" accept="video/*" hidden onChange={(e) => {
          const file = e.target.files?.[0];
          if (!file) return;
          if (videoUrl) URL.revokeObjectURL(videoUrl);
          setVideoFile(file);
          setVideoUrl(URL.createObjectURL(file));
        }} />
      </label>
      <textarea style={{ ...S.input, marginTop: 12, minHeight: 60 }} placeholder="Opisz swój filmik…" value={caption} onChange={(e) => setCaption(e.target.value)} />
      <div style={{ fontSize: 12, color: S.textDim, margin: "10px 0 4px" }}>Dźwięk zostanie wylosowany z biblioteki przy publikacji ({db.sounds.length} dostępnych)</div>
      <button style={S.primaryBtn} onClick={publish}>Opublikuj</button>
    </div>
  );
}

function Sounds({ db, persist, user, showToast }) {
  const [title, setTitle] = useState(""); const [artist, setArtist] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  function addSound() {
    if (!title.trim()) return showToast("Podaj tytuł utworu");
    const s = { id: uid(), title: title.trim(), artist: artist.trim() || "Nieznany", fileName: audioFile?.name || "", addedBy: user.username };
    persist({ ...db, sounds: [s, ...db.sounds] });
    setTitle(""); setArtist(""); setAudioFile(null); showToast("Dodano dźwięk do biblioteki");
  }
  return (
    <div style={{ padding: 14 }}>
      <div style={S.card}>
        <div style={{ fontWeight: 700, marginBottom: 8, fontSize: 13 }}>Dodaj nowy dźwięk</div>
        <input style={S.input} placeholder="Tytuł utworu" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input style={{ ...S.input, marginTop: 8 }} placeholder="Wykonawca" value={artist} onChange={(e) => setArtist(e.target.value)} />
        <label style={{ ...S.secondaryBtn, marginTop: 8 }}>
          <Music2 size={15} /> {audioFile ? audioFile.name : "Dodaj MP3, M4A lub WAV"}
          <input type="file" accept=".mp3,.m4a,.wav,audio/mpeg,audio/mp4,audio/wav" hidden onChange={(e) => setAudioFile(e.target.files?.[0] || null)} />
        </label>
        <button style={{ ...S.primaryBtn, marginTop: 10 }} onClick={addSound}>Dodaj do biblioteki</button>
      </div>
      <div style={{ marginTop: 14, fontSize: 12, color: S.textDim, marginBottom: 6 }}>Biblioteka ({db.sounds.length})</div>
      {db.sounds.map((s) => (
        <div key={s.id} style={S.row}>
          <div style={{ width: 34, height: 34, borderRadius: 8, background: S.pink, display: "flex", alignItems: "center", justifyContent: "center" }}><Music2 size={16} /></div>
          <div><div style={{ fontWeight: 600, fontSize: 13 }}>{s.title}</div><div style={{ fontSize: 11, color: S.textDim }}>{s.artist}{s.fileName ? ` · ${s.fileName}` : ""}</div></div>
        </div>
      ))}
    </div>
  );
}

function LiveHub({ db, persist, user, updateUser, showToast }) {
  const [setup, setSetup] = useState(false);
  const [giftFor, setGiftFor] = useState(null);
  const ended = [...db.streams].sort((a, b) => b.startedAt - a.startedAt);

  function sendGift(stream, gift) {
    if (user.points < gift.price) return showToast("Za mało punktów na ten gift");
    updateUser(user.username, (u) => ({ ...u, points: u.points - gift.price }));
    if (db.users[stream.author]) {
      const receiverPatch = { ...db.users[stream.author], giftsReceived: (db.users[stream.author].giftsReceived || 0) + gift.price };
      persist({ ...db, users: { ...db.users, [stream.author]: receiverPatch } });
    }
    showToast(`Wysłano ${gift.icon} ${gift.name} dla @${stream.author}`);
    setGiftFor(null);
  }

  return (
    <div style={{ padding: 14 }}>
      <button style={{ ...S.primaryBtn, marginTop: 4 }} onClick={() => setSetup(true)}>
        <Radio size={16} /> Rozpocznij transmisję na żywo
      </button>
      {setup && <LiveSetup db={db} persist={persist} user={user} close={() => setSetup(false)} showToast={showToast} />}
      <div style={{ marginTop: 18, fontSize: 12, color: S.textDim, marginBottom: 6 }}>Historia transmisji</div>
      {!ended.length && <Empty icon={Radio} title="Brak transmisji" body="Nikt jeszcze nie transmitował na żywo." small />}
      {ended.map((s) => (
        <div key={s.id} style={S.row}>
          <Avatar name={s.author} size={34} />
          <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13 }}>@{s.author}</div><div style={{ fontSize: 11, color: S.textDim }}>{s.title} · {s.mode}</div></div>
          {s.author !== user.username && <button style={{ ...S.smallBtn, width: "auto", padding: "6px 10px" }} onClick={() => setGiftFor(s)}><Gift size={12} style={{ verticalAlign: -2 }} /> Gift</button>}
        </div>
      ))}
      {giftFor && (
        <div style={S.overlay} onClick={() => setGiftFor(null)}>
          <div style={{ ...S.sideMenu, width: "88%" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
              <div style={{ fontWeight: 700 }}>Wyślij gift dla @{giftFor.author}</div>
              <button style={S.iconBtn} onClick={() => setGiftFor(null)}><X size={18} /></button>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, maxHeight: 340, overflowY: "auto" }}>
              {GIFTS.map((g) => (
                <button key={g.id} style={{ ...S.card, padding: 8, textAlign: "center", cursor: "pointer", opacity: user.points < g.price ? 0.4 : 1 }} onClick={() => sendGift(giftFor, g)}>
                  <div style={{ fontSize: 24 }}>{g.icon}</div>
                  <div style={{ fontSize: 10, fontWeight: 600 }}>{g.name}</div>
                  <div style={{ fontSize: 10, color: S.pink, fontWeight: 700 }}>{fmtPts(g.price)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function LiveSetup({ db, persist, user, close, showToast }) {
  const [mode, setMode] = useState("camera");
  const [title, setTitle] = useState("");
  const [preview, setPreview] = useState(null);
  const [err, setErr] = useState("");
  const [gifts, setGifts] = useState([]);
  const streamRef = useRef(null);
  const rtmpKey = useMemo(() => `rtmp://finox-ingest.local/live/${user.username}-${uid()}`, []);

  async function startCapture(kind) {
    try {
      const stream = kind === "screen" ? await navigator.mediaDevices.getDisplayMedia({ video: true }) : await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      streamRef.current = stream; setPreview(stream); setErr("");
    } catch { setErr("Ta przeglądarka/podgląd zablokowały dostęp. W wersji hostowanej na własnej domenie działa to normalnie."); }
  }
  useEffect(() => { if (mode === "camera" || mode === "screen") startCapture(mode); return () => streamRef.current?.getTracks().forEach((t) => t.stop()); }, [mode]);

  function goLive() {
    const s = { id: uid(), author: user.username, title: title.trim() || "Transmisja na żywo", mode, startedAt: Date.now() };
    persist({ ...db, streams: [s, ...db.streams] });
    showToast("Transmisja rozpoczęta (demo)");
    close();
  }

  return (
    <div style={S.overlay}>
      <div style={{ ...S.sideMenu, width: "88%" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontWeight: 700 }}>Konfiguracja transmisji</div>
          <button style={S.iconBtn} onClick={close}><X size={18} /></button>
        </div>
        <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
          {[["camera", "Kamerka", Camera], ["screen", "Ekran / telefon", MonitorUp], ["obs", "OBS (RTMP)", Radio]].map(([id, label, Icon]) => (
            <button key={id} style={{ ...S.chip, ...(mode === id ? S.chipActive : {}) }} onClick={() => setMode(id)}><Icon size={13} /> {label}</button>
          ))}
        </div>
        {(mode === "camera" || mode === "screen") && (
          <div style={{ height: 160, borderRadius: 10, background: "#000", overflow: "hidden", marginBottom: 8, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {preview ? <VideoPreview stream={preview} /> : <div style={{ color: S.textDim, fontSize: 12, padding: 10, textAlign: "center" }}>{err || "Uruchamianie podglądu…"}</div>}
          </div>
        )}
        {mode === "obs" && (
          <div style={{ ...S.card, marginBottom: 8 }}>
            <div style={{ fontSize: 12, color: S.textDim, marginBottom: 6 }}>Wpisz w OBS: Ustawienia → Transmisja → Niestandardowy serwer</div>
            <div style={{ fontSize: 11, fontFamily: "monospace", background: S.surface2, padding: 8, borderRadius: 6, wordBreak: "break-all" }}>{rtmpKey}</div>
            <div style={{ fontSize: 11, color: S.textDim, marginTop: 6 }}>Uwaga: to demonstracyjny klucz — realny odbiór strumienia RTMP wymaga serwera streamingowego na Twoim hostingu.</div>
          </div>
        )}
        <input style={S.input} placeholder="Tytuł transmisji" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button style={{ ...S.primaryBtn, marginTop: 10 }} onClick={goLive}>Wejdź na żywo</button>
      </div>
    </div>
  );
}
function VideoPreview({ stream }) { const ref = useRef(null); useEffect(() => { if (ref.current) ref.current.srcObject = stream; }, [stream]); return <video ref={ref} autoPlay muted playsInline style={{ width: "100%", height: "100%", objectFit: "cover" }} />; }

function MessagesList({ db, user, setActiveThread }) {
  const otherUsers = Object.keys(db.users).filter((u) => u !== user.username);
  const threads = otherUsers.map((u) => {
    const t = db.messages[threadKey(user.username, u)];
    return { username: u, streak: t ? calcStreak(t.days) : 0, last: t?.messages?.[t.messages.length - 1] };
  }).filter((t) => t.last).sort((a, b) => b.last.at - a.last.at);
  const noThreadUsers = otherUsers.filter((u) => !threads.find((t) => t.username === u));
  return (
    <div style={{ padding: 14 }}>
      {!threads.length && !noThreadUsers.length && <Empty icon={MessageCircle} title="Brak wiadomości" body="Zarejestruj drugie konto, aby przetestować czat." />}
      {threads.map((t) => (
        <button key={t.username} style={S.rowBtn} onClick={() => setActiveThread(t.username)}>
          <Avatar name={t.username} size={38} />
          <div style={{ flex: 1, textAlign: "left" }}>
            <div style={{ fontWeight: 700, fontSize: 13 }}>@{t.username}</div>
            <div style={{ fontSize: 11, color: S.textDim, maxWidth: 170, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.last.text}</div>
          </div>
          {t.streak > 0 && <div style={{ display: "flex", alignItems: "center", gap: 3, color: S.orange, fontSize: 12, fontWeight: 700 }}><Flame size={13} fill={S.orange} />{t.streak}</div>}
        </button>
      ))}
      {noThreadUsers.length > 0 && <div style={{ fontSize: 12, color: S.textDim, margin: "14px 0 6px" }}>Rozpocznij nową rozmowę</div>}
      {noThreadUsers.map((u) => (
        <button key={u} style={S.rowBtn} onClick={() => setActiveThread(u)}>
          <Avatar name={u} size={38} /><div style={{ fontWeight: 700, fontSize: 13 }}>@{u}</div>
        </button>
      ))}
    </div>
  );
}

function ChatThread({ db, persist, user, otherUser, onBack, showToast }) {
  const key = threadKey(user.username, otherUser);
  const thread = db.messages[key] || { messages: [], days: [] };
  const [text, setText] = useState("");
  const streak = calcStreak(thread.days);
  const bottomRef = useRef(null);
  useEffect(() => { bottomRef.current?.scrollIntoView(); }, [thread.messages.length]);

  function send() {
    if (!text.trim()) return;
    const msg = { from: user.username, text: text.trim(), at: Date.now() };
    const day = todayKey();
    const days = thread.days.includes(day) ? thread.days : [...thread.days, day];
    const nextThread = { messages: [...thread.messages, msg], days };
    persist({ ...db, messages: { ...db.messages, [key]: nextThread } });
    setText("");
  }
  const bubbleStyle = db.users[user.username]?.equippedBubble;
  const otherBubbleStyle = db.users[otherUser]?.equippedBubble;

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      {streak > 0 && (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "6px 0", fontSize: 12, color: S.orange, fontWeight: 700 }}>
          <Flame size={14} fill={S.orange} /> Passa {streak} {streak === 1 ? "dzień" : "dni"} z @{otherUser}
        </div>
      )}
      <div style={{ flex: 1, overflowY: "auto", padding: 12, display: "flex", flexDirection: "column", gap: 8 }}>
        {!thread.messages.length && <Empty icon={MessageCircle} title="Napisz coś" body={`Rozpocznij rozmowę z @${otherUser}`} small />}
        {thread.messages.map((m, i) => (
          <div key={i} style={{ alignSelf: m.from === user.username ? "flex-end" : "flex-start", maxWidth: "75%" }}>
            <div style={{ ...S.bubble, ...(m.from === user.username ? S.bubbleMine(bubbleStyle) : S.bubbleTheirs(otherBubbleStyle)) }}>{m.text}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div style={{ display: "flex", gap: 8, padding: 10, borderTop: `1px solid ${S.border}` }}>
        <input style={{ ...S.input, flex: 1 }} placeholder="Napisz wiadomość…" value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send()} />
        <button style={S.iconCircle} onClick={send}><Send size={16} /></button>
      </div>
    </div>
  );
}

function Profile({ db, user, updateUser, onLogout }) {
  const [bio, setBio] = useState(user.bio || "");
  return (
    <div style={{ padding: 14 }}>
      {user.equippedBanner && <div style={{ height: 70, borderRadius: 12, background: `linear-gradient(120deg, ${gradFor(user.equippedBanner)[0]}, ${gradFor(user.equippedBanner)[1]})`, marginBottom: -30 }} />}
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: user.equippedBanner ? 6 : 0 }}>
        <Avatar name={user.username} decoration={user.equippedDecoration} size={72} />
        <div style={{ fontWeight: 800, fontSize: 17, marginTop: 8 }}>@{user.username}</div>
        {user.equippedDecoration && <div style={{ fontSize: 11, color: S.pink, marginTop: 2 }}><Sparkles size={11} style={{ verticalAlign: -1 }} /> {user.equippedDecoration}</div>}
        <div style={{ display: "flex", gap: 18, marginTop: 10, fontSize: 12 }}>
          <div style={{ textAlign: "center" }}><div style={{ fontWeight: 700 }}>{user.following}</div><div style={{ color: S.textDim }}>Obserwuje</div></div>
          <div style={{ textAlign: "center" }}><div style={{ fontWeight: 700 }}>{user.followers}</div><div style={{ color: S.textDim }}>Obserwujący</div></div>
          <div style={{ textAlign: "center" }}><div style={{ fontWeight: 700, color: S.pink }}>{fmtPts(user.points)}</div><div style={{ color: S.textDim }}>Punkty</div></div>
        </div>
      </div>
      <textarea style={{ ...S.input, marginTop: 16, minHeight: 50 }} placeholder="Opis profilu…" value={bio} onChange={(e) => setBio(e.target.value)} onBlur={() => updateUser(user.username, { bio })} />
      <div style={S.card}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Tryb testowy</div>
        <div style={{ fontSize: 11, color: S.textDim, marginBottom: 8 }}>Punkty naliczają się 1/godzinę aktywności. Poniżej możesz przyspieszyć testy tej funkcji.</div>
        <button style={S.secondaryBtn} onClick={() => updateUser(user.username, { points: user.points + 1 })}>+1 punkt (symulacja godziny)</button>
        <button style={{ ...S.secondaryBtn, marginTop: 8 }} onClick={() => updateUser(user.username, { followers: user.followers + 1 })}>+1 obserwujący (symulacja)</button>
      </div>
      <div style={{ marginTop: 14 }}>
        <div style={{ fontSize: 12, color: S.textDim, marginBottom: 6 }}>Posiadane przedmioty</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {[...user.ownedBubbles, ...user.ownedBanners, ...user.ownedDecorations].length === 0 && <div style={{ fontSize: 12, color: S.textDim }}>Brak — odwiedź sklep.</div>}
          {user.ownedBubbles.map((n) => <span key={n} style={S.tag}>{n}</span>)}
          {user.ownedBanners.map((n) => <span key={n} style={S.tag}>{n}</span>)}
          {user.ownedDecorations.map((n) => <span key={n} style={S.tag}>{n}</span>)}
        </div>
      </div>
      <button style={{ ...S.secondaryBtn, marginTop: 18, color: S.red }} onClick={onLogout}><LogOut size={14} /> Wyloguj się</button>
    </div>
  );
}

function ShopSection({ title, items, owned, equipped, onBuy, onEquip, user, showRarity }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>{title} ({items.length})</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {items.map((it) => {
          const isOwned = owned.includes(it.name);
          const isEq = equipped === it.name;
          const rarity = showRarity ? rarityOf(it.price) : null;
          return (
            <div key={it.id} style={{ ...S.card, padding: 10 }}>
              <div style={{ height: 46, borderRadius: 8, background: `linear-gradient(120deg, ${gradFor(it.id)[0]}, ${gradFor(it.id)[1]})`, marginBottom: 6, position: "relative" }}>
                {rarity && <span style={{ position: "absolute", top: 4, left: 4, fontSize: 9, fontWeight: 700, background: "rgba(0,0,0,0.5)", color: rarity.color, padding: "2px 6px", borderRadius: 8 }}>{rarity.label}</span>}
              </div>
              <div style={{ fontWeight: 600, fontSize: 12 }}>{it.name}</div>
              <div style={{ fontSize: 11, color: S.pink, fontWeight: 700, margin: "3px 0 6px" }}><Coins size={11} style={{ verticalAlign: -1 }} /> {fmtPts(it.price)}</div>
              {isOwned ? (
                <button style={{ ...S.smallBtn, ...(isEq ? { background: S.pink, color: "#fff" } : {}) }} onClick={() => onEquip(it.name)}>{isEq ? "Założone" : "Załóż"}</button>
              ) : (
                <button style={S.smallBtn} disabled={user.points < it.price} onClick={() => onBuy(it)}>{user.points < it.price ? "Za mało punktów" : "Kup"}</button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Shop({ db, user, updateUser, showToast }) {
  const [decoFilter, setDecoFilter] = useState("Wszystkie");
  function buy(item, kind) {
    if (user.points < item.price) return showToast("Za mało punktów Finoxa");
    const field = kind === "bubble" ? "ownedBubbles" : kind === "banner" ? "ownedBanners" : "ownedDecorations";
    updateUser(user.username, (u) => ({ ...u, points: u.points - item.price, [field]: [...u[field], item.name] }));
    showToast(`Kupiono: ${item.name}`);
  }
  function equip(kind, name) {
    const field = kind === "bubble" ? "equippedBubble" : kind === "banner" ? "equippedBanner" : "equippedDecoration";
    updateUser(user.username, { [field]: name });
  }
  const rarityTabs = ["Wszystkie", "Pospolity", "Rzadki", "Epicki", "Legendarny"];
  const filteredDecorations = decoFilter === "Wszystkie" ? DECORATIONS : DECORATIONS.filter((d) => rarityOf(d.price).label === decoFilter);
  return (
    <div style={{ padding: 14 }}>
      <ShopSection title="Dymki czatu" items={BUBBLES} owned={user.ownedBubbles} equipped={user.equippedBubble} user={user}
        onBuy={(it) => buy(it, "bubble")} onEquip={(n) => equip("bubble", n)} />
      <ShopSection title="Banery profilu" items={BANNERS} owned={user.ownedBanners} equipped={user.equippedBanner} user={user}
        onBuy={(it) => buy(it, "banner")} onEquip={(n) => equip("banner", n)} />
      <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Dodatki nad profilowym ({DECORATIONS.length})</div>
      <div style={{ display: "flex", gap: 5, marginBottom: 10, overflowX: "auto" }}>
        {rarityTabs.map((t) => (
          <button key={t} style={{ ...S.chip, flex: "none", padding: "6px 10px", ...(decoFilter === t ? S.chipActive : {}) }} onClick={() => setDecoFilter(t)}>{t}</button>
        ))}
      </div>
      <ShopSection title="Wyniki" items={filteredDecorations} owned={user.ownedDecorations} equipped={user.equippedDecoration} user={user}
        onBuy={(it) => buy(it, "decoration")} onEquip={(n) => equip("decoration", n)} showRarity />
    </div>
  );
}

function Crates({ user, updateUser, showToast }) {
  const [opening, setOpening] = useState(null);
  const [result, setResult] = useState(null);

  function open(crate) {
    if (user.points < crate.price) return showToast("Za mało punktów na tę skrzynkę");
    updateUser(user.username, (u) => ({ ...u, points: u.points - crate.price }));
    setOpening(crate.id); setResult(null);
    setTimeout(() => {
      const won = rollCrate(crate.price);
      updateUser(user.username, (u) => ({ ...u, points: u.points + won }));
      setResult({ crate, won, gift: nearestGift(won) });
      setOpening(null);
    }, 1000);
  }

  return (
    <div style={{ padding: 14 }}>
      <div style={{ fontSize: 12, color: S.textDim, marginBottom: 12 }}>
        Skrzynki losowe na punkty Finoxa (nie prawdziwe pieniądze). Szanse są matematycznie wyrównane — średnia długoterminowa wygrana równa się cenie skrzynki.
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {CRATES.map((c) => (
          <div key={c.id} style={S.card}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 44, height: 44, borderRadius: 10, background: c.color, display: "flex", alignItems: "center", justifyContent: "center" }}><Package size={20} color="#111" /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>{c.name}</div>
                <div style={{ fontSize: 11, color: S.pink, fontWeight: 700 }}>{fmtPts(c.price)} pkt</div>
              </div>
              <button style={S.smallBtn} disabled={opening === c.id || user.points < c.price} onClick={() => open(c)}>
                {opening === c.id ? "Otwieranie…" : "Otwórz"}
              </button>
            </div>
          </div>
        ))}
      </div>
      {result && (
        <div style={S.overlay} onClick={() => setResult(null)}>
          <div style={{ ...S.card, textAlign: "center", width: "70%" }} onClick={(e) => e.stopPropagation()}>
            <div style={{ fontSize: 40, margin: "6px 0" }}>{result.gift.icon}</div>
            <div style={{ fontWeight: 700 }}>{result.gift.name}</div>
            <div style={{ color: S.pink, fontWeight: 700, marginTop: 4 }}>+{fmtPts(result.won)} pkt</div>
            <div style={{ fontSize: 11, color: S.textDim, marginTop: 6 }}>z {result.crate.name}</div>
            <button style={{ ...S.primaryBtn, marginTop: 12 }} onClick={() => setResult(null)}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}

function TopUp({ db, persist, user, showToast }) {
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const myRequests = db.pointsRequests.filter((r) => r.username === user.username).sort((a, b) => b.createdAt - a.createdAt);

  function submit() {
    if (!amount.trim()) return showToast("Podaj kwotę wysłanej kryptowaluty");
    const r = { id: uid(), username: user.username, amountLTC: amount.trim(), note: note.trim(), status: "oczekuje", createdAt: Date.now() };
    persist({ ...db, pointsRequests: [r, ...db.pointsRequests] });
    setAmount(""); setNote("");
    showToast("Zgłoszenie wysłane — poczekaj na ręczne zatwierdzenie");
  }

  return (
    <div style={{ padding: 14 }}>
      <div style={S.card}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 6 }}>Adres LTC do wpłaty</div>
        <div style={{ fontSize: 11, fontFamily: "monospace", background: S.surface2, padding: 8, borderRadius: 6, wordBreak: "break-all" }}>{LTC_ADDRESS}</div>
        <div style={{ fontSize: 11, color: S.textDim, marginTop: 8 }}>
          Wyślij Litecoin na powyższy adres, a następnie podaj wysłaną kwotę i swoją nazwę użytkownika poniżej. Punkty zostaną naliczone ręcznie po weryfikacji.
        </div>
      </div>
      <div style={S.card}>
        <div style={{ fontWeight: 700, fontSize: 13, marginBottom: 8 }}>Cennik punktów</div>
        {POINT_PRICES.map((p) => (
          <div key={p.usd} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, padding: "4px 0", borderBottom: "1px solid #1D1D29" }}>
            <span style={{ color: S.textDim }}>${p.usd}</span>
            <span style={{ fontWeight: 700, color: S.pink }}>{fmtPts(p.points)} pkt</span>
          </div>
        ))}
        <div style={{ fontSize: 10, color: S.textDim, marginTop: 6 }}>Podaj równowartość w LTC dla wybranej kwoty $ w momencie wpłaty.</div>
      </div>
      <input style={{ ...S.input, marginTop: 12 }} placeholder="Wysłana kwota LTC (np. 0.05)" value={amount} onChange={(e) => setAmount(e.target.value)} />
      <input style={{ ...S.input, marginTop: 8 }} placeholder="Dodatkowa notatka (opcjonalnie)" value={note} onChange={(e) => setNote(e.target.value)} />
      <button style={{ ...S.primaryBtn, marginTop: 10 }} onClick={submit}>Wyślij zgłoszenie jako @{user.username}</button>
      <div style={{ marginTop: 16, fontSize: 12, color: S.textDim, marginBottom: 6 }}>Twoje zgłoszenia</div>
      {!myRequests.length && <div style={{ fontSize: 12, color: S.textDim }}>Brak zgłoszeń.</div>}
      {myRequests.map((r) => (
        <div key={r.id} style={S.row}>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 600, fontSize: 13 }}>{r.amountLTC} LTC</div>
            <div style={{ fontSize: 11, color: S.textDim }}>{r.note}</div>
          </div>
          <span style={{ ...S.tag, ...(r.status === "zatwierdzono" ? { color: S.green, borderColor: S.green } : r.status === "odrzucono" ? { color: S.red, borderColor: S.red } : {}) }}>{r.status}</span>
        </div>
      ))}
    </div>
  );
}

function AdminPanel({ db, persist, user, showToast }) {
  const [tab, setTab] = useState("payments");
  if (!user.isAdmin) return <Empty icon={Lock} title="Brak dostępu" body="Ten panel jest dostępny tylko z konta administratora." />;
  const pending = db.pointsRequests.filter((r) => r.status === "oczekuje").sort((a, b) => b.createdAt - a.createdAt);
  const [pointsFor, setPointsFor] = useState({});

  function decide(reqId, approve) {
    const req = db.pointsRequests.find((r) => r.id === reqId);
    if (!req) return;
    const grant = Number(pointsFor[reqId] || 0);
    let nextUsers = db.users;
    if (approve && grant > 0 && db.users[req.username]) {
      nextUsers = { ...db.users, [req.username]: { ...db.users[req.username], points: db.users[req.username].points + grant } };
    }
    const nextReqs = db.pointsRequests.map((r) => r.id === reqId ? { ...r, status: approve ? "zatwierdzono" : "odrzucono", grantedPoints: approve ? grant : 0 } : r);
    persist({ ...db, users: nextUsers, pointsRequests: nextReqs });
    showToast(approve ? `Nadano ${grant} pkt dla @${req.username}` : "Zgłoszenie odrzucone");
  }

  function deletePost(id) {
    persist({ ...db, posts: db.posts.filter((p) => p.id !== id) });
    showToast("Film usunięty");
  }
  function deleteUser(uname) {
    if (uname === user.username) return showToast("Nie możesz usunąć własnego konta administratora");
    const { [uname]: _, ...rest } = db.users;
    persist({ ...db, users: rest, posts: db.posts.filter((p) => p.author !== uname) });
    showToast(`Profil @${uname} usunięty`);
  }

  return (
    <div style={{ padding: 14 }}>
      <div style={{ display: "flex", gap: 5, marginBottom: 12 }}>
        {[["payments", "Wpłaty"], ["posts", "Filmy"], ["users", "Profile"]].map(([id, label]) => (
          <button key={id} style={{ ...S.chip, ...(tab === id ? S.chipActive : {}) }} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "payments" && (
        <>
          <div style={{ fontSize: 12, color: S.textDim, marginBottom: 10 }}>Zgłoszenia oczekujące na weryfikację wpłaty LTC</div>
          {!pending.length && <Empty icon={ShieldCheck} title="Brak zgłoszeń" body="Wszystkie zgłoszenia zostały obsłużone." small />}
          {pending.map((r) => (
            <div key={r.id} style={S.card}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 700, fontSize: 13 }}>@{r.username}</div>
                <div style={{ fontSize: 11, color: S.textDim }}>{new Date(r.createdAt).toLocaleString("pl-PL")}</div>
              </div>
              <div style={{ fontSize: 13, margin: "4px 0" }}>{r.amountLTC} LTC</div>
              {r.note && <div style={{ fontSize: 11, color: S.textDim, marginBottom: 6 }}>{r.note}</div>}
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                <input style={{ ...S.input, flex: 1 }} placeholder="Punkty do nadania" type="number" value={pointsFor[r.id] || ""} onChange={(e) => setPointsFor({ ...pointsFor, [r.id]: e.target.value })} />
                <button style={S.iconCircle} onClick={() => decide(r.id, true)}><Check size={16} /></button>
                <button style={{ ...S.iconCircle, background: S.red }} onClick={() => decide(r.id, false)}><X size={16} /></button>
              </div>
            </div>
          ))}
          <div style={{ marginTop: 18, fontSize: 12, color: S.textDim, marginBottom: 6 }}>Pełna historia wpłat</div>
          {!db.pointsRequests.length && <div style={{ fontSize: 12, color: S.textDim }}>Brak zgłoszeń.</div>}
          {db.pointsRequests.slice().sort((a, b) => b.createdAt - a.createdAt).map((r) => (
            <div key={r.id} style={S.row}>
              <div style={{ flex: 1 }}><div style={{ fontWeight: 600, fontSize: 13 }}>@{r.username} — {r.amountLTC} LTC</div></div>
              <span style={{ ...S.tag, ...(r.status === "zatwierdzono" ? { color: S.green, borderColor: S.green } : r.status === "odrzucono" ? { color: S.red, borderColor: S.red } : {}) }}>{r.status}{r.grantedPoints ? ` +${r.grantedPoints}` : ""}</span>
            </div>
          ))}
        </>
      )}

      {tab === "posts" && (
        <>
          <div style={{ fontSize: 12, color: S.textDim, marginBottom: 10 }}>Wszystkie filmy ({db.posts.length})</div>
          {!db.posts.length && <Empty icon={Video} title="Brak filmów" body="Nikt jeszcze nic nie opublikował." small />}
          {db.posts.map((p) => (
            <div key={p.id} style={S.row}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>@{p.author}</div>
                <div style={{ fontSize: 11, color: S.textDim }}>{p.caption}</div>
              </div>
              <button style={{ ...S.iconCircle, background: S.red }} onClick={() => deletePost(p.id)}><X size={16} /></button>
            </div>
          ))}
        </>
      )}

      {tab === "users" && (
        <>
          <div style={{ fontSize: 12, color: S.textDim, marginBottom: 10 }}>Wszystkie profile ({Object.keys(db.users).length})</div>
          {Object.values(db.users).map((u) => (
            <div key={u.username} style={S.row}>
              <Avatar name={u.username} size={32} />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>@{u.username} {u.isAdmin && <ShieldCheck size={12} style={{ verticalAlign: -2, color: S.pink }} />}</div>
                <div style={{ fontSize: 11, color: S.textDim }}>{fmtPts(u.points)} pkt · {u.followers} obserwujących</div>
              </div>
              {!u.isAdmin && <button style={{ ...S.iconCircle, background: S.red }} onClick={() => deleteUser(u.username)}><X size={16} /></button>}
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function Avatar({ name, size = 34, decoration }) {
  const [g1, g2] = gradFor(name);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <div style={{ width: size, height: size, borderRadius: "50%", background: `linear-gradient(135deg, ${g1}, ${g2})`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: size * 0.4, color: "#fff", border: decoration ? `2px solid ${S.pink}` : "none" }}>
        {name?.[0]?.toUpperCase()}
      </div>
      {decoration && <Sparkles size={size * 0.34} color={S.pink} style={{ position: "absolute", top: -4, right: -4 }} />}
    </div>
  );
}
function Empty({ icon: Icon, title, body, small }) {
  return (
    <div style={{ textAlign: "center", padding: small ? "20px 10px" : "60px 20px", color: S.textDim }}>
      <Icon size={small ? 22 : 32} style={{ marginBottom: 8, opacity: 0.6 }} />
      <div style={{ fontWeight: 700, fontSize: 13, color: S.text }}>{title}</div>
      <div style={{ fontSize: 12, marginTop: 3 }}>{body}</div>
    </div>
  );
}

const S = {
  pink: "#FF2E63", orange: "#FF9F45", green: "#2ECC71", red: "#FF5C5C", warn: "#FBBF24",
  bg: "#0A0A0F", surface1: "#15151F", surface2: "#1D1D29", border: "#2A2A38",
  text: "#F4F4F8", textDim: "#8A8A9A",
  pageWrap: { minHeight: "100vh", background: "radial-gradient(circle at 50% 0%, #1a1024, #0A0A0F)", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px 0", fontFamily: "system-ui, -apple-system, sans-serif", color: "#F4F4F8" },
  phone: { width: 390, height: 760, background: "#0A0A0F", borderRadius: 34, border: "8px solid #1D1D29", display: "flex", flexDirection: "column", overflow: "hidden", boxShadow: "0 0 0 1px #2A2A38" },
  centerFill: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center" },
  logo: { fontSize: 34, fontWeight: 900, letterSpacing: -1 },
  content: { flex: 1, overflowY: "auto" },
  topBar: { display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 14px", borderBottom: "1px solid #2A2A38" },
  bottomNav: { display: "flex", justifyContent: "space-around", alignItems: "center", padding: "10px 6px", borderTop: "1px solid #2A2A38" },
  navBtn: { background: "none", border: "none", cursor: "pointer", padding: 6, display: "flex" },
  navBtnBig: { background: "#FF2E63", borderRadius: 10, padding: 8, color: "#fff" },
  iconBtn: { background: "none", border: "none", color: "#F4F4F8", cursor: "pointer", display: "flex", padding: 4 },
  iconCircle: { background: "#FF2E63", border: "none", color: "#fff", borderRadius: "50%", width: 34, height: 34, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 },
  input: { width: "100%", background: "#15151F", border: "1px solid #2A2A38", borderRadius: 10, padding: "10px 12px", color: "#F4F4F8", fontSize: 13, boxSizing: "border-box", fontFamily: "inherit" },
  primaryBtn: { width: "100%", background: "#FF2E63", border: "none", borderRadius: 10, padding: "11px 12px", color: "#fff", fontWeight: 700, fontSize: 13, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },
  secondaryBtn: { width: "100%", background: "#15151F", border: "1px solid #2A2A38", borderRadius: 10, padding: "9px 12px", color: "#F4F4F8", fontWeight: 600, fontSize: 12, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 6 },
  smallBtn: { width: "100%", background: "#FF2E63", border: "none", borderRadius: 8, padding: "6px 8px", color: "#fff", fontWeight: 700, fontSize: 11, cursor: "pointer" },
  linkBtn: { background: "none", border: "none", color: "#8A8A9A", fontSize: 12, cursor: "pointer", textDecoration: "underline" },
  card: { background: "#15151F", border: "1px solid #2A2A38", borderRadius: 14, padding: 12, marginBottom: 10 },
  row: { display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: "1px solid #1D1D29" },
  rowBtn: { display: "flex", alignItems: "center", gap: 10, padding: "9px 4px", width: "100%", background: "none", border: "none", cursor: "pointer", color: "#F4F4F8", textAlign: "left" },
  tag: { fontSize: 10, border: "1px solid #2A2A38", borderRadius: 20, padding: "3px 9px", color: "#F4F4F8" },
  chip: { flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 4, fontSize: 11, padding: "7px 4px", borderRadius: 8, border: "1px solid #2A2A38", background: "#15151F", color: "#8A8A9A", cursor: "pointer" },
  chipActive: { background: "#FF2E63", color: "#fff", borderColor: "#FF2E63" },
  overlay: { position: "absolute", inset: 0, background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "flex-end", justifyContent: "center", zIndex: 10 },
  sideMenu: { background: "#15151F", borderRadius: "16px 16px 0 0", padding: 16, width: "78%", maxHeight: "80%", overflowY: "auto", alignSelf: "flex-end" },
  menuItem: { display: "flex", alignItems: "center", gap: 10, width: "100%", background: "none", border: "none", color: "#F4F4F8", padding: "10px 4px", fontSize: 13, cursor: "pointer", textAlign: "left", borderBottom: "1px solid #1D1D29" },
  toast: { position: "absolute", bottom: 78, left: "50%", transform: "translateX(-50%)", background: "#1D1D29", border: "1px solid #2A2A38", padding: "8px 16px", borderRadius: 20, fontSize: 12, zIndex: 20 },
  bubble: { padding: "8px 12px", borderRadius: 16, fontSize: 13 },
  bubbleMine: (style) => ({ background: style ? "linear-gradient(120deg, #FF2E63, #7C3AED)" : "#FF2E63", color: "#fff", borderBottomRightRadius: 4 }),
  bubbleTheirs: (style) => ({ background: style ? "linear-gradient(120deg, #1D1D29, #2A2A38)" : "#1D1D29", border: "1px solid #2A2A38", borderBottomLeftRadius: 4 }),
};
