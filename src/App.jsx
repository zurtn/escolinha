import { useState, useEffect, useRef, useCallback } from "react";

/* ═══════════════════════════════════════════════════════════════════
   STORAGE
   ═══════════════════════════════════════════════════════════════════ */
const K = { dn: "esc-donations-v3", ex: "esc-expenses-v3", dr: "esc-donors-v3", gl: "esc-goals-v3" };
async function ld(k) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } }
async function sv(k, d) { try { localStorage.setItem(k, JSON.stringify(d)); } catch(e) { console.error(e); } }
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2,7);

/* ═══════════════════════════════════════════════════════════════════
   SEED DATA
   ═══════════════════════════════════════════════════════════════════ */
const S_DONORS = [
  { id:"dr1", name:"DAMA Investimentos", type:"pj", logo:null, since:"2026-04-27", tagline:"Assessoria de investimentos independente" },
];
const S_DONATIONS = [
  { id:"d1", donorId:"dr1", amount:4500, date:"2026-04-27", cat:"dinheiro", msg:"" },
];
const S_EXPENSES = [];
const S_GOALS = [];

/* ═══════════════════════════════════════════════════════════════════
   CONSTANTS & HELPERS
   ═══════════════════════════════════════════════════════════════════ */
const CATS = {
  dinheiro:{ l:"Dinheiro", c:"#1a7a3a" },
  alimentacao:{ l:"Alimentação", c:"#c2590a" },
  material:{ l:"Material Esportivo", c:"#2455a4" },
  saude:{ l:"Saúde", c:"#b91c1c" },
  infra:{ l:"Infraestrutura", c:"#6d28d9" },
  admin:{ l:"Administrativo", c:"#57534e" },
  transporte:{ l:"Transporte", c:"#0e7490" },
};
const TIERS = [
  { key:"ouro", label:"OURO", min:2000, fg:"#92702a", bg:"#faf6eb", border:"#e0d5b0" },
  { key:"prata", label:"PRATA", min:500, fg:"#5a6370", bg:"#f4f5f7", border:"#d0d4da" },
  { key:"bronze", label:"BRONZE", min:0, fg:"#8b5e34", bg:"#faf5f0", border:"#e0cdb8" },
];
const getTier = v => TIERS.find(t => v >= t.min) || TIERS[2];
const fmt = v => v.toLocaleString("pt-BR",{style:"currency",currency:"BRL"});
const fmtD = d => new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"short",year:"numeric"});
const fmtDshort = d => new Date(d+"T12:00:00").toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"});
const donorVal = (dr, dns) => dns.filter(d=>d.donorId===dr.id).reduce((s,d)=>s+(d.amount||0)+(d.est||0),0);

/* ═══════════════════════════════════════════════════════════════════
   STYLES
   ═══════════════════════════════════════════════════════════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&display=swap');

:root {
  --bg: #f8f6f1;
  --surface: #ffffff;
  --ink: #1a1a18;
  --ink2: #4a4a44;
  --ink3: #8a8a80;
  --ink4: #b8b8ae;
  --rule: #e2e0d8;
  --rule-light: #eeecea;
  --green: #1a7a3a;
  --green-bg: #edf5f0;
  --green-light: #d4e8db;
  --red: #b91c1c;
  --red-bg: #fdf2f2;
  --accent: #c2590a;
  --display: 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
  --body: 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif;
}

* { margin:0; padding:0; box-sizing:border-box; }

body, html { background: var(--bg); }

.wrap {
  font-family: var(--body);
  color: var(--ink);
  background: var(--bg);
  min-height: 100vh;
  max-width: 680px;
  margin: 0 auto;
  padding: 0 20px 60px;
}

/* Typography */
.display { font-family: var(--display); }
.mono { font-family: 'DM Mono', 'SF Mono', monospace; font-size: 12px; }

/* Masthead */
.masthead {
  text-align: center;
  padding: 32px 0 20px;
  border-bottom: 3px double var(--ink);
  margin-bottom: 0;
}
.masthead-edition {
  font-family: var(--body);
  font-size: 10px;
  letter-spacing: 4px;
  text-transform: uppercase;
  color: var(--ink3);
  margin-bottom: 8px;
}
.masthead h1 {
  font-family: var(--display);
  font-size: clamp(36px, 8vw, 56px);
  font-weight: 700;
  line-height: 0.95;
  letter-spacing: -0.02em;
  color: var(--ink);
}
.masthead h1 em {
  font-style: italic;
  color: var(--green);
}
.masthead-sub {
  font-family: var(--display);
  font-size: 15px;
  font-style: italic;
  color: var(--ink3);
  margin-top: 6px;
}
.masthead-rule {
  border: none;
  border-top: 1px solid var(--ink);
  margin-top: 16px;
}

/* Ticker */
.ticker {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-bottom: 1px solid var(--rule);
  background: var(--surface);
}
.ticker-item {
  padding: 14px 12px;
  text-align: center;
  border-right: 1px solid var(--rule);
}
.ticker-item:last-child { border-right: none; }
.ticker-val {
  font-family: var(--display);
  font-size: clamp(18px, 4vw, 26px);
  font-weight: 700;
  line-height: 1;
}
.ticker-label {
  font-size: 9px;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--ink3);
  margin-top: 4px;
}

/* Nav */
.nav {
  display: flex;
  border-bottom: 1px solid var(--rule);
  background: var(--surface);
  overflow-x: auto;
  scrollbar-width: none;
}
.nav::-webkit-scrollbar { display: none; }
.nav button {
  flex: 0 0 auto;
  padding: 10px 16px;
  font-family: var(--body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.5px;
  text-transform: uppercase;
  color: var(--ink3);
  background: none;
  border: none;
  border-bottom: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  white-space: nowrap;
}
.nav button:hover { color: var(--ink); }
.nav button.active {
  color: var(--ink);
  border-bottom-color: var(--ink);
}

/* Sections */
.section { padding: 24px 0; }
.section + .section { border-top: 1px solid var(--rule); }
.section-head {
  font-family: var(--display);
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 4px;
}
.section-sub {
  font-size: 13px;
  color: var(--ink3);
  margin-bottom: 20px;
  line-height: 1.5;
}

/* Cards */
.card {
  background: var(--surface);
  border: 1px solid var(--rule);
  padding: 16px;
  margin-bottom: 8px;
  transition: box-shadow 0.2s;
}
.card:hover { box-shadow: 0 2px 12px rgba(0,0,0,0.04); }

/* Ranking */
.rank-card {
  background: var(--surface);
  border: 1px solid var(--rule);
  padding: 20px;
  margin-bottom: 10px;
  display: flex;
  gap: 16px;
  align-items: center;
  position: relative;
  overflow: hidden;
}
.rank-card::before {
  content: '';
  position: absolute;
  left: 0; top: 0; bottom: 0;
  width: 4px;
}
.rank-pos {
  font-family: var(--display);
  font-size: 32px;
  font-weight: 700;
  color: var(--ink4);
  width: 40px;
  text-align: center;
  flex-shrink: 0;
}
.rank-logo {
  width: 52px; height: 52px;
  border-radius: 6px;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
  letter-spacing: 1px;
}
.rank-logo img { width:100%; height:100%; object-fit:contain; }
.rank-info { flex:1; min-width:0; }
.rank-name { font-weight: 700; font-size: 15px; }
.rank-tag { font-size: 12px; color: var(--ink3); font-style: italic; margin-top: 1px; }
.rank-meta { font-size: 11px; color: var(--ink4); margin-top: 4px; display:flex; gap:12px; flex-wrap:wrap; }
.rank-total {
  text-align: right;
  flex-shrink: 0;
}
.rank-total-val {
  font-family: var(--display);
  font-size: 22px;
  font-weight: 700;
}
.rank-total-label { font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: var(--ink4); }

/* Tier badge */
.tier-badge {
  display: inline-block;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 2px;
  padding: 2px 8px;
  border: 1px solid;
}

/* Donation row */
.don-row {
  background: var(--surface);
  border: 1px solid var(--rule);
  padding: 14px 16px;
  margin-bottom: 6px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.don-donor { font-weight: 600; font-size: 14px; }
.don-detail { font-size: 12px; color: var(--ink3); margin-top: 3px; line-height:1.4; }
.don-val { font-family: var(--display); font-weight: 700; font-size: 18px; flex-shrink:0; }
.don-val.green { color: var(--green); }
.don-inkind {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 1px;
  text-transform: uppercase;
  color: var(--accent);
  border: 1px solid var(--accent);
  padding: 2px 8px;
  display: inline-block;
}
.don-msg { font-size: 12px; color: var(--ink3); font-style: italic; margin-top: 6px; border-left: 2px solid var(--rule); padding-left: 10px; }

/* Expense row */
.exp-row {
  background: var(--surface);
  border: 1px solid var(--rule);
  padding: 12px 16px;
  margin-bottom: 6px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.exp-desc { font-weight: 500; font-size: 13px; }
.exp-meta { font-size: 11px; color: var(--ink4); margin-top: 3px; display:flex; gap:10px; align-items:center; }
.exp-cat { font-size: 10px; font-weight: 600; letter-spacing: 1px; text-transform: uppercase; padding: 1px 6px; border: 1px solid; }
.exp-nf { font-size: 10px; color: var(--green); font-weight: 600; }
.exp-val { font-family: var(--display); font-weight: 700; font-size: 16px; color: var(--red); flex-shrink:0; }

/* Goal */
.goal-card {
  background: var(--surface);
  border: 1px solid var(--rule);
  padding: 18px;
  margin-bottom: 8px;
}
.goal-bar-track { height: 6px; background: var(--rule-light); margin-top: 10px; }
.goal-bar-fill { height: 100%; background: var(--green); transition: width 0.6s ease; }

/* Summary boxes */
.sum-grid { display:grid; grid-template-columns:1fr 1fr; gap:1px; background:var(--rule); border:1px solid var(--rule); margin-bottom:20px; }
.sum-box { background:var(--surface); padding:16px; text-align:center; }
.sum-val { font-family:var(--display); font-size:24px; font-weight:700; }
.sum-label { font-size:9px; letter-spacing:2px; text-transform:uppercase; color:var(--ink3); margin-top:2px; }

/* Chart bars */
.chart-row { display:flex; align-items:center; gap:10px; margin-bottom:8px; }
.chart-label { font-size:11px; color:var(--ink3); width:90px; text-align:right; flex-shrink:0; }
.chart-track { flex:1; height:18px; background:var(--rule-light); position:relative; overflow:hidden; }
.chart-fill { height:100%; transition:width 0.6s ease; }
.chart-val { font-size:11px; font-weight:600; width:70px; flex-shrink:0; }

/* Filter buttons */
.filters { display:flex; gap:0; border:1px solid var(--rule); margin-bottom:16px; width:fit-content; }
.filters button {
  padding:6px 14px;
  font-family:var(--body);
  font-size:11px;
  font-weight:600;
  color:var(--ink3);
  background:var(--surface);
  border:none;
  border-right:1px solid var(--rule);
  cursor:pointer;
  transition:all 0.15s;
}
.filters button:last-child { border-right:none; }
.filters button.active { background:var(--ink); color:var(--bg); }

/* Admin forms */
.form-group { margin-bottom: 14px; }
.form-label {
  display: block;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: var(--ink3);
  margin-bottom: 5px;
}
.form-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--rule);
  background: var(--surface);
  font-family: var(--body);
  font-size: 14px;
  color: var(--ink);
  outline: none;
  transition: border-color 0.2s;
}
.form-input:focus { border-color: var(--ink); }
.form-input::placeholder { color: var(--ink4); }
select.form-input { cursor:pointer; }
.form-row { display:grid; grid-template-columns:1fr 1fr; gap:10px; }

.btn {
  padding: 10px 20px;
  font-family: var(--body);
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.5px;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}
.btn-primary { background: var(--ink); color: var(--bg); }
.btn-primary:hover { background: #333; }
.btn-ghost { background:none; border:1px solid var(--rule); color:var(--ink3); }
.btn-ghost:hover { border-color:var(--ink); color:var(--ink); }
.btn-danger { background:var(--red-bg); color:var(--red); border:1px solid #fecaca; }
.btn-sm { padding:5px 10px; font-size:11px; }

.admin-item {
  display:flex; justify-content:space-between; align-items:center;
  padding:10px 14px; background:var(--surface); border:1px solid var(--rule);
  margin-bottom:4px;
}
.admin-item-info { flex:1; min-width:0; }
.admin-item-name { font-weight:600; font-size:13px; }
.admin-item-meta { font-size:11px; color:var(--ink4); }
.admin-item-actions { display:flex; gap:4px; flex-shrink:0; }
.admin-item-actions button {
  background:none; border:1px solid var(--rule); padding:4px 8px;
  font-size:11px; cursor:pointer; color:var(--ink3); transition:all 0.15s;
}
.admin-item-actions button:hover { border-color:var(--ink); color:var(--ink); }

/* Upload button */
.upload-btn {
  display:flex; align-items:center; gap:8px;
  padding:10px 12px; border:1px dashed var(--rule); background:var(--surface);
  cursor:pointer; font-size:13px; color:var(--ink3); width:100%;
  font-family:var(--body); transition:border-color 0.2s;
}
.upload-btn:hover { border-color:var(--ink3); }
.upload-btn img { width:24px; height:24px; border-radius:3px; object-fit:contain; }

/* Confirm modal */
.modal-overlay {
  position:fixed; inset:0; background:rgba(0,0,0,0.3);
  display:flex; align-items:center; justify-content:center; z-index:100; padding:20px;
}
.modal-box {
  background:var(--surface); border:1px solid var(--rule);
  padding:28px; max-width:360px; width:100%;
}
.modal-box p { font-size:14px; line-height:1.6; margin-bottom:20px; }
.modal-actions { display:flex; gap:8px; justify-content:flex-end; }

/* Transparency stamp */
.stamp {
  border: 2px solid var(--green);
  padding: 16px 20px;
  text-align: center;
  position: relative;
  margin-top: 8px;
}
.stamp::before {
  content: 'VERIFICADO';
  position: absolute;
  top: -8px; left: 50%;
  transform: translateX(-50%);
  background: var(--bg);
  padding: 0 10px;
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 3px;
  color: var(--green);
}
.stamp-text { font-family: var(--display); font-size: 15px; font-style: italic; color: var(--ink2); line-height: 1.5; }

/* Pin modal */
.pin-input {
  text-align:center;
  font-size:24px;
  letter-spacing:8px;
  font-family:var(--display);
  font-weight:700;
}

/* Responsive */
@media (max-width: 480px) {
  .ticker { grid-template-columns: repeat(2, 1fr); }
  .form-row { grid-template-columns: 1fr; }
  .rank-card { flex-wrap: wrap; }
  .rank-total { width:100%; text-align:left; padding-top:8px; border-top:1px solid var(--rule-light); }
}
`;

/* ═══════════════════════════════════════════════════════════════════
   APP
   ═══════════════════════════════════════════════════════════════════ */
export default function App() {
  const [tab, setTab] = useState("painel");
  const [donations, setDonations] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [donors, setDonors] = useState([]);
  const [goals, setGoals] = useState([]);
  const [ready, setReady] = useState(false);
  const [admin, setAdmin] = useState(false);
  const [pinModal, setPinModal] = useState(false);
  const [pin, setPin] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    (async () => {
      const [a,b,c,d] = await Promise.all([ld(K.dn),ld(K.ex),ld(K.dr),ld(K.gl)]);
      setDonations(a||S_DONATIONS); setExpenses(b||S_EXPENSES);
      setDonors(c||S_DONORS); setGoals(d||S_GOALS);
      setReady(true);
    })();
  },[]);

  useEffect(()=>{ if(ready) sv(K.dn, donations); },[donations,ready]);
  useEffect(()=>{ if(ready) sv(K.ex, expenses); },[expenses,ready]);
  useEffect(()=>{ if(ready) sv(K.dr, donors); },[donors,ready]);
  useEffect(()=>{ if(ready) sv(K.gl, goals); },[goals,ready]);

  const totalCash = donations.filter(d=>d.cat==="dinheiro").reduce((s,d)=>s+d.amount,0);
  const totalSpent = expenses.reduce((s,e)=>s+e.amount,0);
  const balance = totalCash - totalSpent;
  const totalInKindEst = donations.filter(d=>d.cat!=="dinheiro").reduce((s,d)=>s+(d.est||0),0);

  const enriched = donors.map(dr => ({
    ...dr,
    _val: donorVal(dr, donations),
    _count: donations.filter(d=>d.donorId===dr.id).length,
  })).sort((a,b)=>b._val - a._val);

  const getDonor = id => enriched.find(d=>d.id===id) || {name:"—",type:"pf",_val:0};

  const tabs = [
    {id:"painel",l:"Painel"},{id:"ranking",l:"Ranking"},{id:"doacoes",l:"Doações"},
    {id:"contas",l:"Prestação de Contas"},{id:"metas",l:"Metas"},
    ...(admin ? [{id:"admin",l:"Admin"}] : []),
  ];

  const handleAdmin = () => { if(admin){setAdmin(false);return;} setPinModal(true); };
  const submitPin = () => { if(pin==="1234"){setAdmin(true);setPinModal(false);} setPin(""); };

  if(!ready) return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#f8f6f1",fontFamily:"Georgia,serif"}}>
      <p style={{fontSize:14,color:"#8a8a80",letterSpacing:2}}>Carregando…</p>
    </div>
  );

  return (
    <>
      <style>{CSS}</style>
      <div className="wrap">
        {/* Masthead */}
        <header className="masthead">
          <div className="masthead-edition">Manaus, Amazonas — Atualizado em {new Date().toLocaleDateString("pt-BR",{day:"2-digit",month:"long",year:"numeric"})}</div>
          <h1>Escolinha<br/>de <em>Futebol</em></h1>
          <p className="masthead-sub">Plataforma de transparência — cada real, cada doação, visível para todos</p>
          <hr className="masthead-rule" />
        </header>

        {/* Ticker */}
        <div className="ticker" style={{gridTemplateColumns:"1fr 1fr"}}>
          <div className="ticker-item">
            <div className="ticker-val">{enriched.length}</div>
            <div className="ticker-label">Doadores</div>
          </div>
          <div className="ticker-item">
            <div className="ticker-val">{fmt(totalInKindEst)}</div>
            <div className="ticker-label">In-Kind (est.)</div>
          </div>
        </div>

        {/* Nav */}
        <nav className="nav">
          {tabs.map(t=>(
            <button key={t.id} className={tab===t.id?"active":""} onClick={()=>setTab(t.id)}>{t.l}</button>
          ))}
          <button onClick={handleAdmin} style={{marginLeft:"auto",fontSize:10,letterSpacing:0,textTransform:"none",color:admin?"var(--green)":"var(--ink4)"}}>
            {admin ? "Sair Admin" : "Admin"}
          </button>
        </nav>

        {/* Content */}
        {tab==="painel" && <Painel donations={donations} expenses={expenses} enriched={enriched} totalCash={totalCash} totalSpent={totalSpent}/>}
        {tab==="ranking" && <Ranking enriched={enriched} donations={donations}/>}
        {tab==="doacoes" && <Doacoes donations={donations} getDonor={getDonor}/>}
        {tab==="contas" && <Contas expenses={expenses} totalCash={totalCash} totalSpent={totalSpent}/>}
        {tab==="metas" && <Metas goals={goals}/>}
        {tab==="admin" && admin && <Admin donors={donors} setDonors={setDonors} donations={donations} setDonations={setDonations} expenses={expenses} setExpenses={setExpenses} goals={goals} setGoals={setGoals} enriched={enriched} setConfirm={setConfirm}/>}

        {/* Footer */}
        <footer style={{borderTop:"3px double var(--ink)",paddingTop:16,marginTop:32,textAlign:"center"}}>
          <p style={{fontFamily:"var(--display)",fontSize:13,color:"var(--ink3)",lineHeight:1.6,fontStyle:"italic"}}>
            Projeto social sem fins lucrativos · Manaus, AM<br/>
            Apoio <span style={{color:"var(--ink)",fontWeight:700,fontStyle:"normal"}}>DAMA Investimentos</span>
          </p>
        </footer>
      </div>

      {/* Pin modal */}
      {pinModal && (
        <div className="modal-overlay" onClick={()=>setPinModal(false)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <p style={{fontFamily:"var(--display)",fontSize:18,fontWeight:700,marginBottom:16}}>Acesso restrito</p>
            <div className="form-group">
              <input className="form-input pin-input" type="password" maxLength={4} placeholder="••••" value={pin} onChange={e=>setPin(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submitPin()} autoFocus />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={()=>setPinModal(false)}>Cancelar</button>
              <button className="btn btn-primary" onClick={submitPin}>Entrar</button>
            </div>
            <p style={{fontSize:10,color:"var(--ink4)",marginTop:12,textAlign:"center"}}>PIN padrão: 1234</p>
          </div>
        </div>
      )}

      {/* Confirm modal */}
      {confirm && (
        <div className="modal-overlay" onClick={()=>setConfirm(null)}>
          <div className="modal-box" onClick={e=>e.stopPropagation()}>
            <p>{confirm.msg}</p>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={()=>setConfirm(null)}>Cancelar</button>
              <button className="btn btn-danger" onClick={()=>{confirm.action();setConfirm(null);}}>Remover</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   PAINEL
   ═══════════════════════════════════════════════════════════════════ */
function Painel({donations,expenses,enriched,totalCash,totalSpent}) {
  // Monthly
  const months = {};
  donations.filter(d=>d.cat==="dinheiro").forEach(d=>{ const m=d.date.slice(0,7); months[m]=months[m]||{i:0,o:0}; months[m].i+=d.amount; });
  expenses.forEach(e=>{ const m=e.date.slice(0,7); months[m]=months[m]||{i:0,o:0}; months[m].o+=e.amount; });
  const mArr = Object.entries(months).sort((a,b)=>a[0].localeCompare(b[0]));
  const mMax = Math.max(...mArr.flatMap(([,v])=>[v.i,v.o]),1);
  const mNames = {"01":"Jan","02":"Fev","03":"Mar","04":"Abr","05":"Mai","06":"Jun","07":"Jul","08":"Ago","09":"Set","10":"Out","11":"Nov","12":"Dez"};

  // Expense by category
  const ec = {};
  expenses.forEach(e=>{ec[e.cat]=(ec[e.cat]||0)+e.amount;});
  const ecArr = Object.entries(ec).sort((a,b)=>b[1]-a[1]);

  return (
    <div>
      <div className="section">
        <h2 className="section-head display">Fluxo mensal</h2>
        <p className="section-sub">Entradas e saídas de recursos financeiros, mês a mês.</p>
        {mArr.map(([m,v])=>(
          <div key={m} style={{marginBottom:14}}>
            <div style={{fontSize:11,fontWeight:600,color:"var(--ink3)",marginBottom:4}}>{mNames[m.slice(5)]||m} {m.slice(0,4)}</div>
            <div className="chart-row">
              <div className="chart-label" style={{color:"var(--green)",width:70}}>Entrada</div>
              <div className="chart-track"><div className="chart-fill" style={{width:`${(v.i/mMax)*100}%`,background:"var(--green)"}}/></div>
              <div className="chart-val" style={{color:"var(--green)"}}>{fmt(v.i)}</div>
            </div>
            <div className="chart-row">
              <div className="chart-label" style={{color:"var(--red)",width:70}}>Saída</div>
              <div className="chart-track"><div className="chart-fill" style={{width:`${(v.o/mMax)*100}%`,background:"var(--red)"}}/></div>
              <div className="chart-val" style={{color:"var(--red)"}}>{fmt(v.o)}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="section">
        <h2 className="section-head display">Para onde vai o dinheiro</h2>
        <p className="section-sub">Distribuição dos gastos por categoria.</p>
        {ecArr.map(([cat,val])=>{
          const pct = totalSpent>0?(val/totalSpent*100):0;
          const info = CATS[cat]||{l:cat,c:"#888"};
          return (
            <div className="chart-row" key={cat}>
              <div className="chart-label">{info.l}</div>
              <div className="chart-track"><div className="chart-fill" style={{width:`${pct}%`,background:info.c}}/></div>
              <div className="chart-val">{fmt(val)}</div>
            </div>
          );
        })}
      </div>

      <div className="section">
        <div className="stamp">
          <p className="stamp-text">
            Cada entrada e cada saída é registrada publicamente nesta plataforma.
            Todos os gastos são acompanhados de nota fiscal. Qualquer doador pode solicitar uma auditoria completa.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   RANKING
   ═══════════════════════════════════════════════════════════════════ */
function Ranking({enriched,donations}) {
  return (
    <div className="section">
      <h2 className="section-head display">Ranking de apoiadores</h2>
      <p className="section-sub">Classificação pelo total de contribuições — dinheiro e valor estimado de doações in-kind.</p>
      {enriched.map((dr,i) => {
        const tier = getTier(dr._val);
        const dons = donations.filter(d=>d.donorId===dr.id);
        return (
          <div className="rank-card" key={dr.id} style={{borderLeftColor: tier.border}}>
            <div style={{position:"absolute",left:0,top:0,bottom:0,width:4,background:tier.fg}} />
            <div className="rank-pos" style={{color:tier.fg}}>{i+1}</div>
            <div className="rank-logo" style={{background:tier.bg,border:`1px solid ${tier.border}`,color:tier.fg}}>
              {dr.logo ? <img src={dr.logo} alt={dr.name}/> : dr.name.split(" ").slice(0,2).map(w=>w[0]).join("")}
            </div>
            <div className="rank-info">
              <div className="rank-name">{dr.name}</div>
              {dr.tagline && <div className="rank-tag">"{dr.tagline}"</div>}
              <div className="rank-meta">
                <span className="tier-badge" style={{color:tier.fg,borderColor:tier.fg,background:tier.bg}}>{tier.label}</span>
                <span>{dr.type==="pj"?"Empresa":"Pessoa Física"}</span>
                <span>{dr._count} doaç{dr._count===1?"ão":"ões"}</span>
                <span>desde {fmtD(dr.since)}</span>
              </div>
              {dons.length > 0 && (
                <div style={{marginTop:8,paddingTop:8,borderTop:"1px solid var(--rule-light)"}}>
                  {dons.slice(0,3).map(dn=>(
                    <div key={dn.id} style={{fontSize:11,color:"var(--ink3)",display:"flex",justifyContent:"space-between",padding:"2px 0"}}>
                      <span>{dn.cat!=="dinheiro" ? dn.item : fmt(dn.amount)}</span>
                      <span style={{color:"var(--ink4)"}}>{fmtDshort(dn.date)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="rank-total">
              <div className="rank-total-val" style={{color:tier.fg}}>{fmt(dr._val)}</div>
              <div className="rank-total-label">Total</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   DOAÇÕES
   ═══════════════════════════════════════════════════════════════════ */
function Doacoes({donations,getDonor}) {
  const [f,setF] = useState("all");
  const sorted = [...donations].sort((a,b)=>b.date.localeCompare(a.date));
  const list = f==="all"?sorted : f==="dinheiro"?sorted.filter(d=>d.cat==="dinheiro") : sorted.filter(d=>d.cat!=="dinheiro");
  return (
    <div className="section">
      <h2 className="section-head display">Registro de doações</h2>
      <p className="section-sub">Histórico completo e público de todas as contribuições recebidas.</p>
      <div className="filters">
        {[{id:"all",l:"Todas"},{id:"dinheiro",l:"Dinheiro"},{id:"inkind",l:"In-Kind"}].map(x=>(
          <button key={x.id} className={f===x.id?"active":""} onClick={()=>setF(x.id)}>{x.l}</button>
        ))}
      </div>
      {list.map(d=>{
        const dr = getDonor(d.donorId);
        const cat = CATS[d.cat]||{l:d.cat,c:"#888"};
        return (
          <div className="don-row" key={d.id}>
            <div style={{flex:1,minWidth:0}}>
              <div className="don-donor">{dr.name}</div>
              <div className="don-detail">
                <span style={{color:cat.c,fontWeight:600}}>{cat.l}</span>
                <span style={{margin:"0 6px",color:"var(--ink4)"}}>·</span>
                {fmtD(d.date)}
                {d.item && <><br/>{d.item}</>}
              </div>
              {d.msg && <div className="don-msg">{d.msg}</div>}
            </div>
            <div style={{textAlign:"right",flexShrink:0}}>
              {d.amount > 0
                ? <div className="don-val green">{fmt(d.amount)}</div>
                : <div>
                    <div className="don-inkind">In-Kind</div>
                    {d.est>0 && <div style={{fontSize:11,color:"var(--ink4)",marginTop:3}}>~{fmt(d.est)}</div>}
                  </div>
              }
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   CONTAS
   ═══════════════════════════════════════════════════════════════════ */
function Contas({expenses,totalCash,totalSpent}) {
  const sorted = [...expenses].sort((a,b)=>b.date.localeCompare(a.date));
  return (
    <div className="section">
      <h2 className="section-head display">Prestação de contas</h2>
      <p className="section-sub">Cada gasto possui nota fiscal e está disponível para auditoria.</p>
      <div className="sum-grid">
        <div className="sum-box">
          <div className="sum-val" style={{color:"var(--red)"}}>{fmt(totalSpent)}</div>
          <div className="sum-label">Total gasto</div>
        </div>
        <div className="sum-box">
          <div className="sum-val" style={{color:"var(--green)"}}>{fmt(totalCash-totalSpent)}</div>
          <div className="sum-label">Saldo</div>
        </div>
      </div>
      {sorted.map(e=>{
        const cat = CATS[e.cat]||{l:e.cat,c:"#888"};
        return (
          <div className="exp-row" key={e.id}>
            <div style={{flex:1}}>
              <div className="exp-desc">{e.desc}</div>
              <div className="exp-meta">
                <span className="exp-cat" style={{color:cat.c,borderColor:cat.c}}>{cat.l}</span>
                <span>{fmtD(e.date)}</span>
                {e.nf && <span className="exp-nf">NF Comprovada</span>}
              </div>
            </div>
            <div className="exp-val">–{fmt(e.amount)}</div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   METAS
   ═══════════════════════════════════════════════════════════════════ */
function Metas({goals}) {
  return (
    <div className="section">
      <h2 className="section-head display">Metas do projeto</h2>
      <p className="section-sub">Acompanhe o progresso de cada objetivo em tempo real.</p>
      {goals.map(g=>{
        const pct = g.target>0?Math.min((g.raised/g.target)*100,100):0;
        const done = pct>=100;
        return (
          <div className="goal-card" key={g.id} style={done?{borderColor:"var(--green-light)"}:{}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div>
                <div style={{fontSize:15,fontWeight:700}}>{g.title}{done && <span style={{color:"var(--green)",marginLeft:8,fontSize:12}}>Concluída</span>}</div>
                <div style={{fontSize:12,color:"var(--ink3)",marginTop:2}}>{fmt(g.raised)} de {fmt(g.target)}</div>
              </div>
              <div style={{fontFamily:"var(--display)",fontSize:22,fontWeight:700,color:done?"var(--green)":pct>50?"var(--accent)":"var(--ink4)"}}>{pct.toFixed(0)}%</div>
            </div>
            <div className="goal-bar-track">
              <div className="goal-bar-fill" style={{width:`${pct}%`,background:done?"var(--green)":"var(--ink)"}} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ═══════════════════════════════════════════════════════════════════
   ADMIN
   ═══════════════════════════════════════════════════════════════════ */
function Admin({donors,setDonors,donations,setDonations,expenses,setExpenses,goals,setGoals,enriched,setConfirm}) {
  const [sec,setSec] = useState("donors");
  const secs = [{id:"donors",l:"Doadores"},{id:"donations",l:"Doações"},{id:"expenses",l:"Gastos"},{id:"goals",l:"Metas"}];
  return (
    <div className="section">
      <h2 className="section-head display">Painel administrativo</h2>
      <div className="filters" style={{marginBottom:20}}>
        {secs.map(s=><button key={s.id} className={sec===s.id?"active":""} onClick={()=>setSec(s.id)}>{s.l}</button>)}
      </div>
      {sec==="donors" && <AdminDonors donors={donors} setDonors={setDonors} enriched={enriched} setConfirm={setConfirm}/>}
      {sec==="donations" && <AdminDonations donors={donors} donations={donations} setDonations={setDonations} setConfirm={setConfirm}/>}
      {sec==="expenses" && <AdminExpenses expenses={expenses} setExpenses={setExpenses} setConfirm={setConfirm}/>}
      {sec==="goals" && <AdminGoals goals={goals} setGoals={setGoals} setConfirm={setConfirm}/>}
    </div>
  );
}

function AdminDonors({donors,setDonors,enriched,setConfirm}) {
  const empty = {name:"",type:"pj",tagline:"",logo:null};
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState(null);
  const fRef = useRef(null);
  const handleLogo = e => {
    const f = e.target.files?.[0]; if(!f) return;
    const r = new FileReader();
    r.onload = ev => setForm(p=>({...p,logo:ev.target.result}));
    r.readAsDataURL(f);
  };
  const save = () => {
    if(!form.name.trim()) return;
    if(editing) { setDonors(p=>p.map(d=>d.id===editing?{...d,...form}:d)); setEditing(null); }
    else { setDonors(p=>[...p,{id:uid(),...form,since:new Date().toISOString().slice(0,10)}]); }
    setForm(empty);
  };
  return (
    <div>
      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700,fontSize:14,marginBottom:12}}>{editing?"Editar doador":"Novo doador"}</div>
        <div className="form-group"><label className="form-label">Nome</label><input className="form-input" placeholder="Ex: Brothers Lanches" value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Tipo</label>
            <select className="form-input" value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              <option value="pj">Empresa</option><option value="pf">Pessoa Física</option>
            </select>
          </div>
          <div className="form-group"><label className="form-label">Logomarca</label>
            <input ref={fRef} type="file" accept="image/*" onChange={handleLogo} style={{display:"none"}}/>
            <button className="upload-btn" onClick={()=>fRef.current?.click()}>
              {form.logo ? <><img src={form.logo} alt=""/> Logo selecionada</> : "Fazer upload da logo"}
            </button>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Tagline (opcional)</label><input className="form-input" placeholder="Uma frase da empresa" value={form.tagline} onChange={e=>setForm(f=>({...f,tagline:e.target.value}))}/></div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-primary" onClick={save}>{editing?"Salvar":"Cadastrar"}</button>
          {editing && <button className="btn btn-ghost" onClick={()=>{setEditing(null);setForm(empty);}}>Cancelar</button>}
        </div>
      </div>
      {enriched.map(d=>(
        <div className="admin-item" key={d.id}>
          <div className="admin-item-info">
            <div style={{display:"flex",alignItems:"center",gap:8}}>
              {d.logo && <img src={d.logo} style={{width:20,height:20,borderRadius:3,objectFit:"contain"}} alt=""/>}
              <span className="admin-item-name">{d.name}</span>
            </div>
            <div className="admin-item-meta">{d._count} doações · {fmt(d._val)}</div>
          </div>
          <div className="admin-item-actions">
            <button onClick={()=>{setForm({name:d.name,type:d.type,tagline:d.tagline||"",logo:d.logo});setEditing(d.id);}}>Editar</button>
            <button onClick={()=>setConfirm({msg:`Remover "${d.name}"?`,action:()=>setDonors(p=>p.filter(x=>x.id!==d.id))})}>Remover</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminDonations({donors,donations,setDonations,setConfirm}) {
  const empty = {donorId:"",cat:"dinheiro",amount:"",item:"",est:"",msg:"",date:new Date().toISOString().slice(0,10)};
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState(null);
  const save = () => {
    if(!form.donorId) return;
    const rec = {...form, amount:form.cat==="dinheiro"?parseFloat(form.amount)||0:0, est:form.cat!=="dinheiro"?parseFloat(form.est)||0:undefined};
    if(editing) { setDonations(p=>p.map(d=>d.id===editing?{...d,...rec}:d)); setEditing(null); }
    else { setDonations(p=>[...p,{id:uid(),...rec}]); }
    setForm(empty);
  };
  return (
    <div>
      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700,fontSize:14,marginBottom:12}}>{editing?"Editar doação":"Registrar doação"}</div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Doador</label>
            <select className="form-input" value={form.donorId} onChange={e=>setForm(f=>({...f,donorId:e.target.value}))}>
              <option value="">Selecionar…</option>
              {donors.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <div className="form-group"><label className="form-label">Categoria</label>
            <select className="form-input" value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))}>
              {Object.entries(CATS).filter(([k])=>!["infra","admin"].includes(k)).map(([k,v])=><option key={k} value={k}>{v.l}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group"><label className="form-label">Data</label><input className="form-input" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
        {form.cat==="dinheiro"
          ? <div className="form-group"><label className="form-label">Valor (R$)</label><input className="form-input" type="number" placeholder="0.00" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/></div>
          : <>
              <div className="form-group"><label className="form-label">Descrição do item</label><input className="form-input" placeholder="Ex: 50 sanduíches naturais" value={form.item} onChange={e=>setForm(f=>({...f,item:e.target.value}))}/></div>
              <div className="form-group"><label className="form-label">Valor estimado (R$)</label><input className="form-input" type="number" placeholder="0.00" value={form.est} onChange={e=>setForm(f=>({...f,est:e.target.value}))}/></div>
            </>
        }
        <div className="form-group"><label className="form-label">Mensagem (opcional)</label><input className="form-input" placeholder="Palavras de apoio…" value={form.msg} onChange={e=>setForm(f=>({...f,msg:e.target.value}))}/></div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-primary" onClick={save}>{editing?"Salvar":"Registrar"}</button>
          {editing && <button className="btn btn-ghost" onClick={()=>{setEditing(null);setForm(empty);}}>Cancelar</button>}
        </div>
      </div>
      {[...donations].sort((a,b)=>b.date.localeCompare(a.date)).map(d=>{
        const dr = donors.find(x=>x.id===d.donorId);
        return (
          <div className="admin-item" key={d.id}>
            <div className="admin-item-info">
              <div className="admin-item-name">{dr?.name||"?"}</div>
              <div className="admin-item-meta">{d.cat!=="dinheiro"?d.item:fmt(d.amount)} · {fmtDshort(d.date)}</div>
            </div>
            <div className="admin-item-actions">
              <button onClick={()=>{setForm({...d,amount:d.amount?.toString()||"",est:d.est?.toString()||""});setEditing(d.id);}}>Editar</button>
              <button onClick={()=>setConfirm({msg:"Remover esta doação?",action:()=>setDonations(p=>p.filter(x=>x.id!==d.id))})}>Remover</button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AdminExpenses({expenses,setExpenses,setConfirm}) {
  const empty = {desc:"",amount:"",cat:"infra",date:new Date().toISOString().slice(0,10),nf:true};
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState(null);
  const save = () => {
    if(!form.desc||!form.amount) return;
    const rec = {...form,amount:parseFloat(form.amount)};
    if(editing) { setExpenses(p=>p.map(e=>e.id===editing?{...e,...rec}:e)); setEditing(null); }
    else { setExpenses(p=>[...p,{id:uid(),...rec}]); }
    setForm(empty);
  };
  return (
    <div>
      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700,fontSize:14,marginBottom:12}}>{editing?"Editar gasto":"Registrar gasto"}</div>
        <div className="form-group"><label className="form-label">Descrição</label><input className="form-input" placeholder="Ex: Aluguel do campo — maio" value={form.desc} onChange={e=>setForm(f=>({...f,desc:e.target.value}))}/></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Valor (R$)</label><input className="form-input" type="number" placeholder="0.00" value={form.amount} onChange={e=>setForm(f=>({...f,amount:e.target.value}))}/></div>
          <div className="form-group"><label className="form-label">Categoria</label>
            <select className="form-input" value={form.cat} onChange={e=>setForm(f=>({...f,cat:e.target.value}))}>
              {Object.entries(CATS).map(([k,v])=><option key={k} value={k}>{v.l}</option>)}
            </select>
          </div>
        </div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Data</label><input className="form-input" type="date" value={form.date} onChange={e=>setForm(f=>({...f,date:e.target.value}))}/></div>
          <div className="form-group"><label className="form-label">Nota Fiscal</label>
            <label style={{display:"flex",alignItems:"center",gap:8,padding:"10px 12px",border:"1px solid var(--rule)",cursor:"pointer",fontSize:13,background:"var(--surface)"}}>
              <input type="checkbox" checked={form.nf} onChange={e=>setForm(f=>({...f,nf:e.target.checked}))} style={{accentColor:"var(--green)"}}/>
              {form.nf?"Com NF":"Sem NF"}
            </label>
          </div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-primary" onClick={save}>{editing?"Salvar":"Registrar"}</button>
          {editing && <button className="btn btn-ghost" onClick={()=>{setEditing(null);setForm(empty);}}>Cancelar</button>}
        </div>
      </div>
      {[...expenses].sort((a,b)=>b.date.localeCompare(a.date)).map(e=>(
        <div className="admin-item" key={e.id}>
          <div className="admin-item-info">
            <div className="admin-item-name">{e.desc}</div>
            <div className="admin-item-meta">{fmt(e.amount)} · {fmtDshort(e.date)} {e.nf&&"· NF"}</div>
          </div>
          <div className="admin-item-actions">
            <button onClick={()=>{setForm({...e,amount:e.amount.toString()});setEditing(e.id);}}>Editar</button>
            <button onClick={()=>setConfirm({msg:"Remover este gasto?",action:()=>setExpenses(p=>p.filter(x=>x.id!==e.id))})}>Remover</button>
          </div>
        </div>
      ))}
    </div>
  );
}

function AdminGoals({goals,setGoals,setConfirm}) {
  const empty = {title:"",target:"",raised:""};
  const [form,setForm] = useState(empty);
  const [editing,setEditing] = useState(null);
  const save = () => {
    if(!form.title||!form.target) return;
    const rec = {title:form.title,target:parseFloat(form.target),raised:parseFloat(form.raised)||0};
    if(editing) { setGoals(p=>p.map(g=>g.id===editing?{...g,...rec}:g)); setEditing(null); }
    else { setGoals(p=>[...p,{id:uid(),...rec}]); }
    setForm(empty);
  };
  return (
    <div>
      <div className="card" style={{marginBottom:16}}>
        <div style={{fontWeight:700,fontSize:14,marginBottom:12}}>{editing?"Editar meta":"Nova meta"}</div>
        <div className="form-group"><label className="form-label">Título</label><input className="form-input" placeholder="Ex: Uniformes completos — 30 kits" value={form.title} onChange={e=>setForm(f=>({...f,title:e.target.value}))}/></div>
        <div className="form-row">
          <div className="form-group"><label className="form-label">Meta (R$)</label><input className="form-input" type="number" placeholder="0.00" value={form.target} onChange={e=>setForm(f=>({...f,target:e.target.value}))}/></div>
          <div className="form-group"><label className="form-label">Arrecadado (R$)</label><input className="form-input" type="number" placeholder="0.00" value={form.raised} onChange={e=>setForm(f=>({...f,raised:e.target.value}))}/></div>
        </div>
        <div style={{display:"flex",gap:8}}>
          <button className="btn btn-primary" onClick={save}>{editing?"Salvar":"Criar"}</button>
          {editing && <button className="btn btn-ghost" onClick={()=>{setEditing(null);setForm(empty);}}>Cancelar</button>}
        </div>
      </div>
      {goals.map(g=>(
        <div className="admin-item" key={g.id}>
          <div className="admin-item-info">
            <div className="admin-item-name">{g.title}</div>
            <div className="admin-item-meta">{fmt(g.raised)} / {fmt(g.target)}</div>
          </div>
          <div className="admin-item-actions">
            <button onClick={()=>{setForm({title:g.title,target:g.target.toString(),raised:g.raised.toString()});setEditing(g.id);}}>Editar</button>
            <button onClick={()=>setConfirm({msg:`Remover "${g.title}"?`,action:()=>setGoals(p=>p.filter(x=>x.id!==g.id))})}>Remover</button>
          </div>
        </div>
      ))}
    </div>
  );
}
