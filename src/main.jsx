import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowUpRight, BadgeCheck, BookOpen, Check, ChevronDown, ChevronLeft, CircleHelp,
  Cloud, Coins, Copy, Crown, Gift, Hand, House, Link2, Menu, Minus, Plus, Radio,
  Rocket, Share2, ShieldCheck, Sparkles, Ticket, UserRound, Users, WalletCards,
  X, Zap
} from "lucide-react";
import "./styles.css";

const tasks = [
  ["Weryfikacja aktywności konta", "Potwierdź, że jesteś aktywnym górnikiem", "0.005", ShieldCheck],
  ["Wyślij zaproszenie do czatu grupowego", "Zaproś znajomego do społeczności", "0.001", Share2],
  ["Udostępnij aplikację w Historii", "Pokaż Litecoin Miner swoim znajomym", "0.0005", Share2],
  ["Dodaj aplikację do ekranu głównego", "Miej koparkę zawsze pod ręką", "0.0025", House],
  ["Dołącz do PRISM", "Odbierz bonus za dołączenie", "0.001", Crown],
  ["Obserwuj nas na Telegramie", "Bądź na bieżąco z aktualizacjami", "0.0008", Radio]
];

const payouts = [
  ["M***7", "0.042 LTC", "3m temu", "a91f…7c2"],
  ["K***x", "0.018 LTC", "8m temu", "0b42…1ae"],
  ["T***_pl", "0.125 LTC", "14m temu", "cf88…9d0"],
  ["A***son", "0.009 LTC", "22m temu", "3e1a…8b4"]
];

function LtcMark({ small = false }) {
  return <span className={`ltc-mark ${small ? "small" : ""}`}>Ł</span>;
}

function App() {
  const [view, setView] = useState("start");
  const [balance, setBalance] = useState(0.057);
  const [tickets, setTickets] = useState(30);
  const [energy, setEnergy] = useState(292);
  const [mining, setMining] = useState(true);
  const [showWithdrawal, setShowWithdrawal] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [spin, setSpin] = useState(false);

  useEffect(() => {
    window.Telegram?.WebApp?.ready?.();
    window.Telegram?.WebApp?.expand?.();
    const timer = setInterval(() => {
      if (mining) {
        setBalance((value) => +(value + 0.0001).toFixed(6));
        setEnergy((value) => value >= 1000 ? 0 : value + 1);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [mining]);

  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  };

  const activateGift = () => {
    setTickets((value) => value + 30);
    notify("Dodano 30 biletów do Twojego salda");
  };

  const spinWheel = () => {
    if (!tickets) return notify("Potrzebujesz biletu, aby zakręcić");
    setTickets((value) => value - 1);
    setSpin(true);
    window.setTimeout(() => {
      setSpin(false);
      setBalance((value) => +(value + 0.01).toFixed(6));
      notify("Gratulacje! Wygrałeś 0.01 LTC");
    }, 1800);
  };

  return (
    <main className="app-shell">
      <section className="app">
        <header className="telegram-bar">
          <button className="ghost icon-only"><ChevronLeft size={19} /></button>
          <div className="brand-title"><strong>Litecoin Miner</strong><span>mini app</span></div>
          <button className="ghost icon-only"><Menu size={18} /></button>
        </header>
        <div className="app-content">
          {view === "start" && <StartView balance={balance} tickets={tickets} energy={energy} mining={mining} setMining={setMining} activateGift={activateGift} setModal={setModal} />}
          {view === "earn" && <EarnView notify={notify} />}
          {view === "friends" && <FriendsView notify={notify} />}
          {view === "roulette" && <RouletteView tickets={tickets} spin={spin} spinWheel={spinWheel} />}
          {view === "withdraw" && <WithdrawView balance={balance} showWithdrawal={showWithdrawal} setShowWithdrawal={setShowWithdrawal} setModal={setModal} notify={notify} />}
        </div>
        <BottomNav view={view} setView={setView} />
        {toast && <div className="toast"><Check size={14} />{toast}</div>}
        {modal === "turbo" && <TurboModal close={() => setModal(null)} notify={notify} />}
        {modal === "transaction" && <TransactionModal close={() => setModal(null)} setView={setView} />}
      </section>
    </main>
  );
}

function TopStat({ balance, tickets }) {
  return <div className="balance-row">
    <div><span className="eyebrow">TWOJE SALDO</span><strong className="balance">{balance.toFixed(6)} <em>LTC</em></strong><span className="usd">≈ ${(balance * 72.4).toFixed(2)} USD</span></div>
    <div className="ticket-stat"><Ticket size={17} /><strong>{tickets}</strong><span>BILETY</span></div>
  </div>;
}

function StartView({ balance, tickets, energy, mining, setMining, activateGift, setModal }) {
  return <div className="view">
    <div className="online"><span className="status-dot" />5 556 górników online <span>•</span> sieć stabilna</div>
    <div className="reward-card">
      <div className="reward-icon"><Gift size={20} /></div><div><strong>Nagroda dostępna!</strong><span>Otrzymałeś 30 biletów</span></div><button className="gold-btn compact" onClick={activateGift}>Aktywuj</button>
    </div>
    <TopStat balance={balance} tickets={tickets} />
    <div className="miner-card">
      <div className={`mining-ring ${mining ? "is-mining" : ""}`}><div className="ring-core"><LtcMark /></div></div>
      <span className="miner-label">LITECOIN MINER</span><h1>{mining ? "Wydobywanie" : "Koparka zatrzymana"}</h1>
      <div className="speed"><Zap size={14} /> Prędkość kopania <strong>0.0001 LTC/s</strong></div>
      <div className="energy-row"><span>Energia</span><strong>{energy.toLocaleString("pl-PL")} / 1 000</strong></div>
      <div className="progress"><i style={{ width: `${(energy / 1000) * 100}%` }} /></div>
      <button className={`mining-toggle ${mining ? "" : "paused"}`} onClick={() => setMining((value) => !value)}><span className="stop-square">{mining ? "Ⅱ" : "▶"}</span><span><strong>{mining ? "Zatrzymaj kopanie" : "Wznów kopanie"}</strong><small>0.0001 LTC / sek.</small></span></button>
    </div>
    <div className="offline-card"><div className="cloud-icon"><Cloud size={19} /></div><div><strong>Zarabiaj nawet gdy jesteś offline</strong><span>Wynajmij serwer w chmurze, który pracuje dla Ciebie 24/7.</span></div><button className="gold-btn compact" onClick={() => setModal("turbo")}>Zacznij</button></div>
    <div className="section-heading"><span>BOOSTERY</span><button className="text-button" onClick={() => setModal("turbo")}>Zobacz wszystkie <ArrowUpRight size={14} /></button></div>
    <div className="booster-grid"><Booster icon="⚡" title="Turbo x1.5" price="10 COIN" onClick={() => setModal("turbo")} /><Booster icon="☁️" title="Chmura 24h" price="100 Stars" onClick={() => setModal("turbo")} /></div>
  </div>;
}

function Booster({ icon, title, price, onClick }) {
  return <button className="booster" onClick={onClick}><span className="booster-art">{icon}</span><span><strong>{title}</strong><small>{price}</small></span><ChevronDown size={15} /></button>;
}

function EarnView({ notify }) {
  return <div className="view"><div className="page-intro"><div className="intro-icon"><BadgeCheck size={24} /></div><h1>41 dostępnych zadań</h1><p>Nagrodzimy Cię punktami natychmiast po wykonaniu każdego zadania.</p></div><div className="task-list">{tasks.map(([title, desc, reward, Icon]) => <div className="task" key={title}><div className="task-icon"><Icon size={18} /></div><div className="task-copy"><strong>{title}</strong><span>{desc}</span><b>+ {reward} LTC</b></div><button className="gold-btn compact" onClick={() => notify("Zadanie ukończone — nagroda dodana")}>Odbierz</button></div>)}</div></div>;
}

function FriendsView({ notify }) {
  return <div className="view"><div className="page-intro"><div className="intro-icon friends-icon"><Users size={24} /></div><h1>Zaproś znajomych</h1><p>Zarabiaj więcej, dzieląc się koparką z przyjaciółmi.</p></div><div className="challenge-card"><div className="challenge-top"><span className="fire">🔥</span><div><span className="eyebrow">WYZWANIE DNIA</span><strong>Zaproś 3 znajomych</strong></div><span className="timer">10:07:51</span></div><div className="challenge-rewards"><span><b>+ 0.01 LTC</b><small>≈ 0,72 USD</small></span><span><b>+ 5 COIN</b><small>bonus</small></span></div><div className="progress-label"><span>0 / 3 zaproszonych</span><strong>0%</strong></div><div className="progress"><i style={{ width: "0%" }} /></div><button className="gold-btn" onClick={() => notify("Link zaproszenia skopiowany")}><Users size={17} /> Zaproś jeszcze 3 znajomych</button></div><div className="friends-earn"><div className="handshake">🤝</div><span className="eyebrow">ZARABIAJ Z PRZYJACIÓŁMI</span><h2>Im więcej zapraszasz,<br /><em>tym więcej zarabiasz.</em></h2><p><b>+ 0.002 LTC</b> za każde zaproszenie<br /><b>+ 5%</b> dochodu pasywnego od przyjaciół na zawsze<br /><b>+ 2%</b> od przyjaciół Twoich przyjaciół</p><button className="gold-btn" onClick={() => notify("Link zaproszenia skopiowany")}><Share2 size={16} /> Zaproś znajomego</button></div></div>;
}

function RouletteView({ tickets, spin, spinWheel }) {
  return <div className="view roulette-view"><div className="roulette-balance"><span>Twoje bilety</span><strong><Ticket size={18} /> {tickets}</strong></div><div className="roulette-title"><span>KRĘĆ I WYGRYWAJ DO</span><strong><Coins size={18} /> 100K <em>$LTC</em></strong></div><div className={`wheel ${spin ? "spinning" : ""}`}><div className="wheel-center"><Hand size={19} /><strong>TAP TO<br />SPIN</strong></div><span className="slice s1">0.01</span><span className="slice s2">1 LTC</span><span className="slice s3">0.1</span><span className="slice s4">10 LTC</span><span className="slice s5">0.05</span><span className="slice s6">100</span></div><button className="gold-btn spin-button" onClick={spinWheel} disabled={spin}><Hand size={17} /> {spin ? "LOSOWANIE..." : "ZAKRĘĆ KOŁEM"}</button><div className="switch-grid"><div><span><Zap size={16} /> Tryb turbo</span><i className="switch on" /></div><div><span><Sparkles size={16} /> Automatyczne losowanie</span><i className="switch on" /></div></div><p className="roulette-foot">Zagraj w Spin i wygraj <b>$LTC</b></p></div>;
}

function WithdrawView({ balance, showWithdrawal, setShowWithdrawal, setModal, notify }) {
  if (showWithdrawal) return <WithdrawalForm balance={balance} close={() => setShowWithdrawal(false)} notify={notify} setModal={setModal} />;
  return <div className="view"><div className="page-intro"><div className="intro-icon"><WalletCards size={24} /></div><h1>Wypłać</h1><p>Ukończ zadania weryfikacji konta, aby włączyć wypłaty na zewnętrzne portfele krypto.</p></div><div className="verify-card"><div className="verify-title"><ShieldCheck size={19} /><strong>Zdobądź 0.1 LTC</strong><X size={16} /></div><div className="verify-progress"><span>0.057 / 0.1 LTC</span><strong>57%</strong></div><div className="progress"><i style={{ width: "57%" }} /></div><small>Wydobądź jeszcze 0.043 LTC, aby odblokować wypłaty.</small></div><div className="withdraw-balance"><LtcMark /><span>Twoje dostępne saldo</span><strong>{balance.toFixed(6)} <em>LTC</em></strong><small>≈ ${(balance * 72.4).toFixed(2)} USD</small></div><button className="gold-btn withdraw-button" onClick={() => setShowWithdrawal(true)}><ArrowUpRight size={18} /> Wypłać LTC</button><div className="section-heading live-heading"><span><i /> WYPŁATY NA ŻYWO</span><CircleHelp size={15} /></div><div className="payout-table"><div className="table-head"><span>UŻYTKOWNIK</span><span>KWOTA</span><span>CZAS</span><span>TX</span></div>{payouts.map(([user, amount, time, tx]) => <div className="table-row" key={tx}><span>{user}</span><b>{amount}</b><span>{time}</span><a href="#tx"><Link2 size={14} />{tx}</a></div>)}</div></div>;
}

function WithdrawalForm({ balance, close, notify, setModal }) {
  const [amount, setAmount] = useState("");
  return <div className="view form-view"><div className="form-header"><div><span className="eyebrow">WYPŁATA</span><h1>Wyślij</h1></div><button className="ghost icon-only" onClick={close}><X size={19} /></button></div><div className="form-field"><label>Sieć</label><div className="input-wrap"><LtcMark small /><strong>LITECOIN (LTC)</strong><ChevronDown size={16} /></div></div><div className="form-field"><label>Adres portfela</label><div className="input-wrap"><input placeholder="Adres LTC" /><button onClick={() => notify("Brak adresu w schowku")}>Wklej</button></div></div><div className="form-field"><label>Kwota</label><div className="input-wrap"><input type="number" placeholder="0" value={amount} onChange={(event) => setAmount(event.target.value)} /><button onClick={() => setAmount(balance.toFixed(6))}>MAKS</button><strong>LTC</strong></div><div className="field-hint">≈ {((Number(amount) || 0) * 72.4).toFixed(2)} USD <span>Pozostało {balance.toFixed(6)} LTC MAKS</span></div></div><div className="form-field"><label>Komentarz <small>opcjonalnie</small></label><div className="input-wrap"><input placeholder="Komentarz" /><button onClick={() => notify("Brak tekstu w schowku")}>Wklej</button></div></div><div className="form-note"><ShieldCheck size={16} /><span>Wypłaty są dostępne po ukończeniu weryfikacji konta.</span></div><button className="gold-btn continue-button" onClick={() => setModal("transaction")}>Kontynuuj <ArrowUpRight size={17} /></button></div>;
}

function BottomNav({ view, setView }) {
  const items = [["start", House, "Start"], ["earn", BookOpen, "Zarabiaj"], ["friends", Users, "Znajomi"], ["roulette", Radio, "Ruletka"], ["withdraw", WalletCards, "Wypłać"]];
  return <nav className="bottom-nav">{items.map(([id, Icon, label]) => <button className={view === id ? "active" : ""} onClick={() => setView(id)} key={id}><Icon size={19} /><span>{label}</span></button>)}</nav>;
}

function TurboModal({ close, notify }) {
  return <div className="modal-backdrop" onClick={close}><div className="modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={close}><X size={18} /></button><div className="modal-hero rocket"><Rocket size={31} /></div><span className="eyebrow">ULEPSZENIE KOPARKI</span><h2>Odblokuj Tryb Turbo</h2><p>Znacznie zwiększ wskaźnik zarobków z wydobycia. Każdy poziom ulepszenia dodaje więcej do Twoich zarobków.</p><div className="social-proof"><span>🔥</span> 1 068 użytkowników kupiło to w ciągu ostatnich 24 godzin.</div><div className="rate-change"><span>Zarabiaj LTC/s</span><strong>0.0001 <b>→</b> 0.00015</strong></div><div className="payment-grid">{[["0.71", "Płać GRAM (TON)", "💎"], ["100", "Płać Stars", "⭐"], ["1.00", "Płać krypto", "₿"], ["10", "Zapłać Coin", "🪙"]].map(([price, label, icon]) => <button key={label} onClick={() => { close(); notify("Wybrano płatność za Tryb Turbo"); }}><span>{icon}</span><strong>{price}</strong><small>{label}</small></button>)}</div></div></div>;
}

function TransactionModal({ close, setView }) {
  return <div className="modal-backdrop" onClick={close}><div className="modal error-modal" onClick={(event) => event.stopPropagation()}><button className="modal-close" onClick={close}><X size={18} /></button><div className="error-icon"><X size={31} /></div><h2>Transakcja nie powiodła się</h2><p>Tylko zweryfikowane konta mogą wysyłać transakcje do zewnętrznych portfeli kryptowalutowych.</p><button className="gold-btn" onClick={() => { close(); setView("withdraw"); }}>Zweryfikuj konto</button></div></div>;
}

createRoot(document.getElementById("root")).render(<App />);
