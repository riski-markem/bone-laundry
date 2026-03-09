import { useState, useEffect } from "react";
import { createClient } from '@supabase/supabase-js';

// ── database setup ────────────────────────────────────────────────────────────
const supabaseUrl = 'https://wawxlcgkozkpoofijgcd.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Indhd3hsY2drb3prcG9vZmlqZ2NkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMwMTE0NzYsImV4cCI6MjA4ODU4NzQ3Nn0.67k8xSseg_0rxzmnlLoANLogc7vbLm7EE17QZNvq5kU';
const supabase = createClient(supabaseUrl, supabaseKey);

// ── helpers ───────────────────────────────────────────────────────────────────
const fmt = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const fmtDate = (d) => new Date(d).toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" });
const today = () => new Date().toISOString().split("T")[0];
const uid = () => Math.random().toString(36).slice(2, 8).toUpperCase();

// ── static data ───────────────────────────────────────────────────────────────
const SERVICES = [
  { id: "s1", name: "Kiloan Reguler",  price: 7000,  unit: "kg",  duration: "2-3 Hari" },
  { id: "s2", name: "Kiloan Express",  price: 12000, unit: "kg",  duration: "1 Hari"   },
  { id: "s3", name: "Dry Clean",       price: 35000, unit: "pcs", duration: "3-4 Hari" },
  { id: "s4", name: "Satuan – Jaket",  price: 25000, unit: "pcs", duration: "2 Hari"   },
  { id: "s5", name: "Satuan – Sepatu", price: 30000, unit: "pcs", duration: "2 Hari"   },
  { id: "s6", name: "Satuan – Tas",    price: 40000, unit: "pcs", duration: "3 Hari"   },
];
const STATUSES = ["Antrian","Dicuci","Disetrika","Siap Diambil","Selesai"];
const STATUS_COLOR = {
  "Antrian":"#f59e0b","Dicuci":"#3b82f6","Disetrika":"#8b5cf6",
  "Siap Diambil":"#10b981","Selesai":"#6b7280",
};

// ── icons ─────────────────────────────────────────────────────────────────────
const Icon = ({ path, size = 18, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={path}/>
  </svg>
);
const ICONS = {
  dashboard: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10",
  order:     "M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2 M9 5a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2 M9 5a2 2 0 0 0 2-2h2a2 2 0 0 0 2 2",
  customers: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 7a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75",
  inventory: "M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z",
  report:    "M18 20V10 M12 20V4 M6 20v-6",
  plus:      "M12 5v14 M5 12h14",
  search:    "M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0",
  bell:      "M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 0 1-3.46 0",
  close:     "M18 6L6 18 M6 6l12 12",
  check:     "M20 6L9 17l-5-5",
  print:     "M6 9V2h12v7 M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2 M6 14h12v8H6z",
  settings:  "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z",
  edit:      "M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7 M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z",
  trash:     "M3 6h18 M19 6l-1 14H6L5 6 M8 6V4h8v2",
  alert:     "M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z M12 9v4 M12 17h.01",
  refresh:   "M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0 1 14.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0 0 20.49 15",
};

// ── Peta role → cabang & akses ────────────────────────────────────────────────
const ROLE_MAP = {
  'admin@bonelaundry.com':   { role:'admin',   label:'Admin',        outlet:'Semua',        canSeeAll:true  },
  'kasir1@bonelaundry.com':  { role:'kasir1',  label:'Kasir Cabang Utama', outlet:'Cabang Utama', canSeeAll:false },
  'kasir2@bonelaundry.com':  { role:'kasir2',  label:'Kasir Cabang 2',     outlet:'Cabang 2',     canSeeAll:false },
};

// ═══════════════════════════════════════════════════════════════════════════════
//  LOGIN SCREEN
// ═══════════════════════════════════════════════════════════════════════════════
function LoginScreen({ onLogin }) {
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");

  const handleLogin = async () => {
    if (!email || !password) { setError("Email dan password wajib diisi!"); return; }
    setLoading(true);
    setError("");
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });
    if (authError) {
      setError("Email atau password salah. Coba lagi!");
      setLoading(false);
      return;
    }
    onLogin(data.user);
    setLoading(false);
  };

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;margin:0;padding:0}html,body,#root{height:100%;width:100%;overflow:hidden}`}</style>
      <div style={{ position:"fixed", inset:0, background:"linear-gradient(135deg,#0f172a 0%,#1e3a5f 50%,#0f172a 100%)", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Plus Jakarta Sans',sans-serif" }}>
        <div style={{ position:"absolute", top:"10%", right:"15%", width:400, height:400, background:"radial-gradient(circle,rgba(59,130,246,0.12) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", bottom:"10%", left:"10%", width:300, height:300, background:"radial-gradient(circle,rgba(99,102,241,0.1) 0%,transparent 70%)", borderRadius:"50%", pointerEvents:"none" }}/>
        <div style={{ position:"absolute", inset:0, backgroundImage:"radial-gradient(rgba(255,255,255,0.03) 1px,transparent 1px)", backgroundSize:"32px 32px", pointerEvents:"none" }}/>

        <div style={{ background:"rgba(255,255,255,0.97)", borderRadius:24, padding:40, width:"min(420px,90vw)", boxShadow:"0 32px 80px rgba(0,0,0,0.4)", position:"relative", border:"1px solid rgba(255,255,255,0.1)", backdropFilter:"blur(20px)" }}>
          {/* Logo */}
          <div style={{ textAlign:"center", marginBottom:32 }}>
            <div style={{ width:72, height:72, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", borderRadius:20, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 14px", boxShadow:"0 8px 24px rgba(59,130,246,0.4)" }}>
              <span style={{ fontSize:36 }}>🧺</span>
            </div>
            <div style={{ fontWeight:900, fontSize:24, color:"#0f172a", letterSpacing:"-0.8px" }}>BONE LAUNDRY</div>
            <div style={{ fontSize:13, color:"#94a3b8", marginTop:4, fontWeight:500 }}>Masuk ke sistem manajemen</div>
          </div>

          {/* Form */}
          <div style={{ marginBottom:16 }}>
            <label style={{ fontSize:12, fontWeight:700, color:"#64748b", marginBottom:6, display:"block" }}>Email</label>
            <input
              style={{ width:"100%", padding:"11px 14px", borderRadius:10, border:"1.5px solid #dde3ea", fontSize:13, outline:"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}
              type="email" placeholder="contoh: kasir1@bonelaundry.com"
              value={email} onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key==="Enter" && handleLogin()}
            />
          </div>
          <div style={{ marginBottom:20 }}>
            <label style={{ fontSize:12, fontWeight:700, color:"#64748b", marginBottom:6, display:"block" }}>Password</label>
            <input
              style={{ width:"100%", padding:"11px 14px", borderRadius:10, border:"1.5px solid #dde3ea", fontSize:13, outline:"none", fontFamily:"'Plus Jakarta Sans',sans-serif" }}
              type="password" placeholder="••••••••"
              value={password} onChange={e => setPassword(e.target.value)}
              onKeyDown={e => e.key==="Enter" && handleLogin()}
            />
          </div>

          {/* Error message */}
          {error && (
            <div style={{ marginBottom:16, padding:"10px 14px", background:"#fff5f5", border:"1px solid #fecaca", borderRadius:10, fontSize:13, color:"#e53935", fontWeight:600 }}>
              ⚠️ {error}
            </div>
          )}

          {/* Tombol Login */}
          <button
            onClick={handleLogin}
            disabled={loading}
            style={{ width:"100%", padding:"13px", borderRadius:12, border:"none", background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", color:"#fff", fontWeight:800, fontSize:15, cursor:"pointer", opacity:loading?0.7:1, fontFamily:"'Plus Jakarta Sans',sans-serif", boxShadow:"0 6px 20px rgba(59,130,246,0.4)", letterSpacing:"0.2px" }}
          >
            {loading ? "⏳ Memproses…" : "🔐 Masuk"}
          </button>

          {/* Info akun */}
          <div style={{ marginTop:20, padding:"12px 14px", background:"#f0f9ff", borderRadius:10 }}>
            <div style={{ fontSize:11, fontWeight:700, color:"#0369a1", marginBottom:6 }}>👥 Akun yang tersedia:</div>
            {Object.entries(ROLE_MAP).map(([email, info]) => (
              <div key={email} style={{ fontSize:11, color:"#64748b", marginBottom:2 }}>
                <span style={{ fontWeight:700 }}>{info.label}:</span> {email}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ROOT COMPONENT
// ═══════════════════════════════════════════════════════════════════════════════
export default function LaundryPOS() {
  const [page, setPage]                       = useState("dashboard");
  const [orders, setOrders]                   = useState([]);
  const [customers, setCustomers]             = useState([]);
  const [inventory, setInventory]             = useState([]);
  const [expenses, setExpenses]               = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [showNewOrder, setShowNewOrder]       = useState(false);
  const [showNewExpense, setShowNewExpense]   = useState(false);
  const [showNewCustomer, setShowNewCustomer] = useState(false);
  const [toast, setToast]                     = useState(null);
  const [selectedOrder, setSelectedOrder]     = useState(null);
  const [user, setUser]                       = useState(null);
  const [authChecked, setAuthChecked]         = useState(false);

  // ── cek session login saat pertama buka ──────────────────────────────────
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) setUser(session.user);
      setAuthChecked(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  // ── fetch semua data dari Supabase ───────────────────────────────────────
  const fetchAll = async () => {
    setLoading(true);
    try {
      // 1. Stok inventory
      const { data: dataStok } = await supabase.from('inventory').select('*');
      if (dataStok) setInventory(dataStok);

      // 2. Pelanggan
      const { data: dataPelanggan } = await supabase.from('customers').select('*');
      if (dataPelanggan) setCustomers(dataPelanggan);

      // 3. Orders — terjemahkan snake_case DB → camelCase layar
      const { data: dataOrder } = await supabase.from('orders').select('*').order('created_at', { ascending: false });
      if (dataOrder) {
        setOrders(dataOrder.map(o => ({
          id:          o.id,
          queue:       o.queue,
          customerName:o.customer_name,
          phone:       o.phone,
          serviceId:   o.service_id,
          serviceName: o.service_name,
          qty:         o.qty,
          total:       o.total,
          status:      o.status,
          payStatus:   o.pay_status,
          payMethod:   o.pay_method,
          outlet:      o.outlet,
          createdAt:   o.created_at,
          note:        o.note,
        })));
      }

      // 4. Pengeluaran
      const { data: dataPengeluaran } = await supabase.from('expenses').select('*').order('date', { ascending: false });
      if (dataPengeluaran) setExpenses(dataPengeluaran);

    } catch (err) {
      console.error("Gagal fetch:", err);
    }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  // ── toast helper ─────────────────────────────────────────────────────────
  const showToast = (msg, type = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  // ── derived stats ─────────────────────────────────────────────────────────
  const todayStr      = today();
  const currentMonth  = todayStr.slice(0, 7);
  const todayOrders   = orders.filter(o => o.createdAt === todayStr);
  const todayRevenue  = todayOrders.filter(o => o.payStatus === "Lunas").reduce((s, o) => s + o.total, 0);
  const monthOrders   = orders.filter(o => o.createdAt?.startsWith(currentMonth));
  const monthRevenue  = monthOrders.filter(o => o.payStatus === "Lunas").reduce((s, o) => s + o.total, 0);
  const totalExpenses = expenses.filter(e => e.date?.startsWith(currentMonth)).reduce((s, e) => s + e.amount, 0);
  const netProfit     = monthRevenue - totalExpenses;
  const lowStock      = inventory.filter(i => i.stock <= i.minStock);

  // ── styles ────────────────────────────────────────────────────────────────
  const S = {
    app:      { display:"flex", position:"fixed", inset:0, fontFamily:"'Plus Jakarta Sans',sans-serif", background:"#f0f4f8", color:"#1a2332", overflow:"hidden" },
    sidebar:  { width:220, background:"linear-gradient(180deg,#0f2942 0%,#1a4170 100%)", display:"flex", flexDirection:"column", padding:"0 0 16px 0", boxShadow:"4px 0 20px rgba(0,0,0,0.15)" },
    logo:     { padding:"20px 20px 24px", borderBottom:"1px solid rgba(255,255,255,0.1)", marginBottom:8 },
    navItem:  (a) => ({ display:"flex", alignItems:"center", gap:10, padding:"10px 20px", cursor:"pointer", borderRadius:"0 20px 20px 0", marginRight:12, color:a?"#fff":"rgba(255,255,255,0.6)", background:a?"rgba(255,255,255,0.15)":"transparent", fontWeight:a?700:500, fontSize:13, transition:"all 0.2s", borderLeft:a?"3px solid #4fc3f7":"3px solid transparent" }),
    main:     { flex:1, display:"flex", flexDirection:"column", overflow:"hidden" },
    header:   { background:"#fff", padding:"14px 24px", display:"flex", alignItems:"center", justifyContent:"space-between", boxShadow:"0 2px 8px rgba(0,0,0,0.06)", zIndex:10 },
    content:  { flex:1, overflow:"auto", padding:24 },
    card:     { background:"#fff", borderRadius:16, padding:20, boxShadow:"0 2px 12px rgba(0,0,0,0.06)" },
    statCard: (c) => ({ background:c, borderRadius:16, padding:"20px", color:"#fff", position:"relative", overflow:"hidden" }),
    btn: (v="primary") => ({
      padding:"9px 18px", borderRadius:10, border:"none", cursor:"pointer", fontWeight:700, fontSize:13, transition:"all 0.2s",
      ...(v==="primary" ? {background:"#1565c0",color:"#fff"} :
          v==="success" ? {background:"#0d9488",color:"#fff"} :
          v==="danger"  ? {background:"#e53935",color:"#fff"} :
          v==="ghost"   ? {background:"transparent",color:"#1565c0",border:"1.5px solid #1565c0"} :
                          {background:"#e8edf2",color:"#1a2332"})
    }),
    badge:    (s) => ({ padding:"3px 10px", borderRadius:20, fontSize:11, fontWeight:700, background:(STATUS_COLOR[s]||"#94a3b8")+"22", color:STATUS_COLOR[s]||"#94a3b8" }),
    input:    { padding:"9px 12px", borderRadius:8, border:"1.5px solid #dde3ea", fontSize:13, width:"100%", outline:"none", fontFamily:"'Plus Jakarta Sans',sans-serif" },
    label:    { fontSize:12, fontWeight:700, color:"#64748b", marginBottom:4, display:"block" },
    modal:    { position:"fixed", inset:0, background:"rgba(0,0,0,0.5)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:1000, backdropFilter:"blur(4px)" },
    modalBox: { background:"#fff", borderRadius:20, padding:28, width:"min(520px,95vw)", maxHeight:"90vh", overflowY:"auto" },
    table:    { width:"100%", borderCollapse:"collapse", fontSize:13 },
    th:       { padding:"10px 12px", textAlign:"left", background:"#f8fafc", color:"#64748b", fontWeight:700, fontSize:11, textTransform:"uppercase", letterSpacing:"0.5px", borderBottom:"2px solid #e2e8f0" },
    td:       { padding:"12px 12px", borderBottom:"1px solid #f1f5f9", verticalAlign:"middle" },
  };

  // ── Belum cek auth → layar kosong sebentar ───────────────────────────────
  if (!authChecked) return null;

  // ── Belum login → tampilkan Login Screen ─────────────────────────────────
  if (!user) return <LoginScreen onLogin={setUser} />;

  // ── Info role user yang sedang login ─────────────────────────────────────
  const userInfo = ROLE_MAP[user.email] || { role:'kasir1', label:'Kasir', outlet:'Cabang Utama', canSeeAll:false };
  const isAdmin = userInfo?.role === 'admin';

  const nav = [
    { id:"dashboard", label:"Dashboard",  icon:"dashboard",  adminOnly:false },
    { id:"orders",    label:"Transaksi",   icon:"order",      adminOnly:false },
    { id:"customers", label:"Pelanggan",   icon:"customers",  adminOnly:false },
    { id:"inventory", label:"Inventaris",  icon:"inventory",  adminOnly:false },
    { id:"reports",   label:"Laporan",     icon:"report",     adminOnly:true  },
    { id:"settings",  label:"Pengaturan",  icon:"settings",   adminOnly:true  },
  ].filter(n => !n.adminOnly || isAdmin);
  const visibleOrders = isAdmin
    ? orders
    : orders.filter(o => o.outlet === userInfo?.outlet);

  // ── Loading screen ────────────────────────────────────────────────────────
  if (loading) return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;margin:0;padding:0}html,body,#root{height:100%;width:100%;overflow:hidden}`}</style>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", position:"fixed", inset:0, fontFamily:"'Plus Jakarta Sans',sans-serif", flexDirection:"column", gap:16, background:"linear-gradient(135deg,#0f172a,#1e3a5f)" }}>
        <div style={{ width:72, height:72, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", borderRadius:20, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 12px 40px rgba(59,130,246,0.5)", fontSize:36 }}>🧺</div>
        <div style={{ fontWeight:800, fontSize:22, color:"#fff", letterSpacing:"-0.5px" }}>BONE LAUNDRY</div>
        <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)", fontWeight:500 }}>Memuat data dari database…</div>
        <div style={{ display:"flex", gap:6, marginTop:4 }}>
          {[0,1,2].map(i => <div key={i} style={{ width:8, height:8, borderRadius:"50%", background:"#3b82f6", opacity:0.6, animation:`pulse 1.2s ease-in-out ${i*0.2}s infinite` }}/>)}
        </div>
      </div>
    </>
  );

  return (
    <>
      <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;500;600;700;800;900&display=swap" rel="stylesheet"/>
      <style>{`*{box-sizing:border-box;margin:0;padding:0}html,body,#root{height:100%;width:100%;overflow:hidden}`}</style>
      <div style={S.app}>

        {/* ── Sidebar ── */}
        <div style={S.sidebar}>
          <div style={S.logo}>
            <div style={{ display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:40, height:40, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:"0 4px 14px rgba(59,130,246,0.5)", flexShrink:0 }}>
                <span style={{ fontSize:20 }}>🧺</span>
              </div>
              <div>
                <div style={{ color:"#fff", fontSize:15, fontWeight:800, letterSpacing:"-0.3px", lineHeight:1.2 }}>BONE LAUNDRY</div>
                <div style={{ color:"rgba(255,255,255,0.35)", fontSize:10, marginTop:2, fontWeight:500 }}>Management System</div>
              </div>
            </div>
          </div>
          <div style={{ flex:1, paddingTop:8 }}>
            {nav.map(n => (
              <div key={n.id} style={S.navItem(page===n.id)} onClick={() => setPage(n.id)}>
                <Icon path={ICONS[n.icon]} size={16}/> {n.label}
              </div>
            ))}
          </div>
          <div style={{ margin:"0 10px 8px", padding:"10px 14px", background:"rgba(59,130,246,0.12)", borderRadius:10, display:"flex", gap:8, alignItems:"center", cursor:"pointer", border:"1px solid rgba(59,130,246,0.2)" }} onClick={fetchAll}>
            <Icon path={ICONS.refresh} size={14} color="#60a5fa"/>
            <span style={{ color:"#60a5fa", fontSize:12, fontWeight:700 }}>Refresh Data</span>
          </div>
          {lowStock.length > 0 && (
            <div style={{ margin:"0 10px", padding:"10px 14px", background:"rgba(239,68,68,0.12)", borderRadius:10, display:"flex", gap:8, alignItems:"center", border:"1px solid rgba(239,68,68,0.2)" }}>
              <Icon path={ICONS.alert} size={14} color="#fca5a5"/>
              <span style={{ color:"#fca5a5", fontSize:12, fontWeight:700 }}>{lowStock.length} stok kritis!</span>
            </div>
          )}
        </div>

        {/* ── Main ── */}
        <div style={S.main}>
          <div style={S.header}>
            <div>
              <div style={{ fontWeight:800, fontSize:18, color:"#0f172a" }}>{nav.find(n=>n.id===page)?.label}</div>
              <div style={{ fontSize:12, color:"#94a3b8", marginTop:2, fontWeight:500 }}>{new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}</div>
            </div>
            <div style={{ display:"flex", gap:10, alignItems:"center" }}>
              {lowStock.length > 0 && (
                <div style={{ position:"relative" }}>
                  <Icon path={ICONS.bell} size={20} color="#ef4444"/>
                  <div style={{ position:"absolute", top:-4, right:-4, width:14, height:14, background:"#ef4444", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, color:"#fff", fontWeight:800 }}>{lowStock.length}</div>
                </div>
              )}
              <div style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 14px", background:"#f8faff", borderRadius:12, border:"1px solid #e8edf5" }}>
                <div style={{ width:32, height:32, background:"linear-gradient(135deg,#3b82f6,#1d4ed8)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:13, boxShadow:"0 2px 8px rgba(59,130,246,0.35)" }}>
                  {userInfo.label[0]}
                </div>
                <div>
                  <div style={{ fontSize:12, fontWeight:700, color:"#0f172a" }}>{userInfo.label}</div>
                  <div style={{ fontSize:10, color:"#94a3b8", fontWeight:500 }}>{userInfo.outlet}</div>
                </div>
              </div>
              <button
                onClick={async () => { await supabase.auth.signOut(); setUser(null); }}
                style={{ padding:"8px 14px", borderRadius:10, border:"1.5px solid #fee2e2", background:"#fff", fontSize:12, fontWeight:700, color:"#ef4444", cursor:"pointer" }}
              >
                🚪 Keluar
              </button>
            </div>
          </div>

          <div style={S.content}>
            {page==="dashboard" && <Dashboard S={S} orders={visibleOrders} todayRevenue={visibleOrders.filter(o=>o.createdAt===todayStr&&o.payStatus==="Lunas").reduce((s,o)=>s+o.total,0)} monthRevenue={visibleOrders.filter(o=>o.createdAt?.startsWith(currentMonth)&&o.payStatus==="Lunas").reduce((s,o)=>s+o.total,0)} netProfit={netProfit} todayOrders={visibleOrders.filter(o=>o.createdAt===todayStr)} monthOrders={visibleOrders.filter(o=>o.createdAt?.startsWith(currentMonth))} totalExpenses={totalExpenses} lowStock={lowStock} setPage={setPage} setShowNewOrder={setShowNewOrder}/>}
            {page==="orders"    && <Orders    S={S} orders={visibleOrders} setOrders={setOrders} showNewOrder={showNewOrder} setShowNewOrder={setShowNewOrder} customers={customers} showToast={showToast} selectedOrder={selectedOrder} setSelectedOrder={setSelectedOrder} inventory={inventory} setInventory={setInventory} fetchAll={fetchAll} isAdmin={isAdmin} defaultOutlet={userInfo?.outlet}/>}
            {page==="customers" && <Customers S={S} customers={customers} setCustomers={setCustomers} orders={visibleOrders} showNewCustomer={showNewCustomer} setShowNewCustomer={setShowNewCustomer} showToast={showToast} fetchAll={fetchAll}/>}
            {page==="inventory" && <Inventory S={S} inventory={inventory} setInventory={setInventory} expenses={expenses} setExpenses={setExpenses} showNewExpense={showNewExpense} setShowNewExpense={setShowNewExpense} showToast={showToast} fetchAll={fetchAll} isAdmin={isAdmin}/>}
            {page==="reports"   && isAdmin && <Reports   S={S} orders={orders} expenses={expenses} customers={customers}/>}
            {page==="settings"  && isAdmin && <Settings  S={S} showToast={showToast} fetchAll={fetchAll}/>}
          </div>
        </div>

        {/* ── Toast ── */}
        {toast && (
          <div style={{ position:"fixed", bottom:28, right:28, padding:"14px 22px", borderRadius:14, background:toast.type==="success"?"linear-gradient(135deg,#10b981,#059669)":"linear-gradient(135deg,#ef4444,#dc2626)", color:"#fff", fontWeight:700, fontSize:13, boxShadow:"0 12px 32px rgba(0,0,0,0.25)", zIndex:9999, display:"flex", alignItems:"center", gap:10, backdropFilter:"blur(8px)", border:"1px solid rgba(255,255,255,0.15)" }}>
            <Icon path={toast.type==="success"?ICONS.check:ICONS.alert} size={16}/>
            {toast.msg}
          </div>
        )}
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  DASHBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function Dashboard({ S, orders, todayRevenue, monthRevenue, netProfit, todayOrders, monthOrders, totalExpenses, lowStock, setPage, setShowNewOrder }) {
  const stats = [
    { label:"Pendapatan Hari Ini", value:fmt(todayRevenue),  sub:`${todayOrders.length} transaksi`, color:"linear-gradient(135deg,#1565c0,#0288d1)", icon:"💰" },
    { label:"Omzet Bulan Ini",     value:fmt(monthRevenue),  sub:`${monthOrders.length} order`,     color:"linear-gradient(135deg,#0d9488,#059669)", icon:"📈" },
    { label:"Total Pengeluaran",   value:fmt(totalExpenses), sub:"Bulan ini",                       color:"linear-gradient(135deg,#7c3aed,#a855f7)", icon:"💸" },
    { label:"Laba Bersih",         value:fmt(netProfit),     sub:"Estimasi bulan ini",              color:netProfit>=0?"linear-gradient(135deg,#d97706,#f59e0b)":"linear-gradient(135deg,#e53935,#ef4444)", icon:"🏆" },
  ];
  const statusCount = STATUSES.slice(0,4).map(s => ({ status:s, count:orders.filter(o=>o.status===s).length }));

  return (
    <div>
      <div style={{ display:"flex", gap:10, marginBottom:20, flexWrap:"wrap" }}>
        <button style={{ ...S.btn("primary"), display:"flex", alignItems:"center", gap:8, padding:"12px 20px", fontSize:14 }} onClick={() => { setPage("orders"); setShowNewOrder(true); }}>
          <Icon path={ICONS.plus} size={16}/> + Order Baru
        </button>
        <button style={{ ...S.btn("ghost"), display:"flex", alignItems:"center", gap:8, padding:"12px 20px", fontSize:14 }} onClick={() => setPage("reports")}>
          <Icon path={ICONS.report} size={16}/> Lihat Laporan
        </button>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(200px,1fr))", gap:16, marginBottom:20 }}>
        {stats.map(s => (
          <div key={s.label} style={S.statCard(s.color)}>
            <div style={{ fontSize:28, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:900 }}>{s.value}</div>
            <div style={{ fontSize:12, opacity:0.85, marginTop:2 }}>{s.label}</div>
            <div style={{ fontSize:11, opacity:0.65 }}>{s.sub}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={S.card}>
          <div style={{ fontWeight:800, marginBottom:14, fontSize:14 }}>📊 Status Cucian</div>
          {statusCount.map(({ status, count }) => (
            <div key={status} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
              <div style={{ ...S.badge(status), minWidth:110 }}>{status}</div>
              <div style={{ flex:1, height:8, background:"#f1f5f9", borderRadius:4, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${Math.min(100,count*20)}%`, background:STATUS_COLOR[status], borderRadius:4, transition:"width 0.5s" }}/>
              </div>
              <div style={{ fontWeight:700, fontSize:13, minWidth:24 }}>{count}</div>
            </div>
          ))}
        </div>

        <div style={S.card}>
          <div style={{ fontWeight:800, marginBottom:14, fontSize:14, display:"flex", justifyContent:"space-between" }}>
            <span>🧾 Order Terbaru</span>
            <span style={{ fontSize:12, color:"#1565c0", cursor:"pointer" }} onClick={() => setPage("orders")}>Lihat semua →</span>
          </div>
          {orders.slice(0,4).map(o => (
            <div key={o.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"8px 0", borderBottom:"1px solid #f1f5f9" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:13 }}>{o.customerName}</div>
                <div style={{ fontSize:11, color:"#64748b" }}>{o.serviceName}</div>
              </div>
              <div style={{ textAlign:"right" }}>
                <div style={{ fontWeight:700, fontSize:13 }}>{fmt(o.total)}</div>
                <div style={S.badge(o.status)}>{o.status}</div>
              </div>
            </div>
          ))}
          {orders.length===0 && <div style={{ color:"#94a3b8", fontSize:13, textAlign:"center", padding:20 }}>Belum ada order</div>}
        </div>
      </div>

      {lowStock.length > 0 && (
        <div style={{ ...S.card, marginTop:16, background:"#fff5f5", border:"1.5px solid #fecaca" }}>
          <div style={{ fontWeight:800, color:"#e53935", marginBottom:10, display:"flex", alignItems:"center", gap:8 }}>
            <Icon path={ICONS.alert} size={16} color="#e53935"/> ⚠️ Stok Hampir Habis!
          </div>
          <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
            {lowStock.map(i => (
              <div key={i.id} style={{ padding:"6px 14px", background:"#fee2e2", borderRadius:20, fontSize:12, fontWeight:700, color:"#b91c1c" }}>
                {i.name}: {i.stock} {i.unit}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  ORDERS
// ═══════════════════════════════════════════════════════════════════════════════
function Orders({ S, orders, setOrders, showNewOrder, setShowNewOrder, customers, showToast, selectedOrder, setSelectedOrder, inventory, setInventory, fetchAll, isAdmin=true, defaultOutlet="Cabang Utama" }) {
  const [search,       setSearch]       = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");
  const [filterOutlet, setFilterOutlet] = useState("Semua");
  const [saving,       setSaving]       = useState(false);
  const [editOrder,    setEditOrder]    = useState(null);

  const filtered = orders.filter(o =>
    (filterStatus==="Semua" || o.status===filterStatus) &&
    (filterOutlet==="Semua" || o.outlet===filterOutlet) &&
    (o.customerName?.toLowerCase().includes(search.toLowerCase()) || o.id?.toLowerCase().includes(search.toLowerCase()))
  );

  // ── hapus order → Supabase ───────────────────────────────────────────────
  const deleteOrder = async (id) => {
    if (!window.confirm("Hapus order ini? Tindakan tidak bisa dibatalkan!")) return;
    setSaving(true);
    const { error } = await supabase.from('orders').delete().eq('id', id);
    if (error) { showToast("Gagal hapus: " + error.message, "error"); }
    else { await fetchAll(); showToast("Order berhasil dihapus"); }
    setSaving(false);
  };

  // ── edit order → Supabase ─────────────────────────────────────────────────
  const saveEditOrder = async () => {
    if (!editOrder.customerName || !editOrder.qty) return showToast("Lengkapi data order", "error");
    setSaving(true);
    const { error } = await supabase.from('orders').update({
      customer_name: editOrder.customerName,
      phone:         editOrder.phone,
      service_name:  editOrder.serviceName,
      qty:           parseFloat(editOrder.qty),
      total:         parseFloat(editOrder.total),
      status:        editOrder.status,
      pay_status:    editOrder.payStatus,
      pay_method:    editOrder.payMethod,
      outlet:        editOrder.outlet,
      note:          editOrder.note,
    }).eq('id', editOrder.id);
    if (error) { showToast("Gagal edit: " + error.message, "error"); }
    else { await fetchAll(); showToast("Order berhasil diperbarui ✓"); setEditOrder(null); }
    setSaving(false);
  };

  // ── update status → Supabase ──────────────────────────────────────────────
  const updateStatus = async (id, newStatus) => {
    setSaving(true);
    const { error } = await supabase.from('orders').update({ status: newStatus }).eq('id', id);
    if (error) { showToast("Gagal update status: " + error.message, "error"); }
    else {
      setOrders(prev => prev.map(o => o.id===id ? { ...o, status:newStatus } : o));
      showToast(`Status diperbarui: ${newStatus}`);
    }
    setSaving(false);
  };

  // ── konfirmasi bayar → Supabase ───────────────────────────────────────────
  const markPaid = async (id) => {
    setSaving(true);
    const { error } = await supabase.from('orders').update({ pay_status: "Lunas" }).eq('id', id);
    if (error) { showToast("Gagal konfirmasi bayar: " + error.message, "error"); }
    else {
      setOrders(prev => prev.map(o => o.id===id ? { ...o, payStatus:"Lunas" } : o));
      showToast("Pembayaran dikonfirmasi ✓");
    }
    setSaving(false);
  };

  return (
    <div>
      <div style={{ display:"flex", gap:10, marginBottom:16, flexWrap:"wrap", alignItems:"center" }}>
        <button style={{ ...S.btn("primary"), display:"flex", alignItems:"center", gap:8 }} onClick={() => setShowNewOrder(true)}>
          <Icon path={ICONS.plus} size={14}/> Order Baru
        </button>
        <div style={{ position:"relative", flex:1, minWidth:200 }}>
          <input style={{ ...S.input, paddingLeft:36 }} placeholder="Cari nama / ID order…" value={search} onChange={e => setSearch(e.target.value)}/>
          <div style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)" }}><Icon path={ICONS.search} size={14} color="#94a3b8"/></div>
        </div>
        <select style={{ ...S.input, width:"auto" }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option>Semua</option>{STATUSES.map(s=><option key={s}>{s}</option>)}
        </select>
        {isAdmin && (
          <select style={{ ...S.input, width:"auto" }} value={filterOutlet} onChange={e => setFilterOutlet(e.target.value)}>
            <option>Semua</option><option>Cabang Utama</option><option>Cabang 2</option>
          </select>
        )}
        {saving && <span style={{ fontSize:12, color:"#94a3b8" }}>⏳ Menyimpan…</span>}
      </div>

      <div style={S.card}>
        <table style={S.table}>
          <thead>
            <tr>{["No.","ID Order","Pelanggan","Layanan","Qty","Total","Pembayaran","Status","Cabang","Aksi"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.length===0 && (
              <tr><td colSpan={9} style={{ ...S.td, textAlign:"center", color:"#94a3b8", padding:"32px" }}>Tidak ada order ditemukan</td></tr>
            )}
            {filtered.map(o => (
              <tr key={o.id} onMouseEnter={e=>e.currentTarget.style.background="#f8fafc"} onMouseLeave={e=>e.currentTarget.style.background=""}>
                <td style={S.td}><span style={{ fontWeight:900, color:"#fff", background:"#1565c0", borderRadius:8, padding:"2px 8px", fontSize:13 }}>{o.queue||"-"}</span></td>
                <td style={S.td}><span style={{ fontWeight:700, color:"#1565c0", fontSize:12 }}>{o.id}</span></td>
                <td style={S.td}>
                  <div style={{ fontWeight:700 }}>{o.customerName}</div>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>{o.phone}</div>
                </td>
                <td style={S.td}>{o.serviceName}</td>
                <td style={S.td}>{o.qty}</td>
                <td style={S.td}><span style={{ fontWeight:700 }}>{fmt(o.total)}</span></td>
                <td style={S.td}>
                  <span style={{ padding:"2px 8px", borderRadius:20, fontSize:11, fontWeight:700, background:o.payStatus==="Lunas"?"#d1fae5":"#fee2e2", color:o.payStatus==="Lunas"?"#065f46":"#b91c1c" }}>{o.payStatus}</span>
                  <div style={{ fontSize:10, color:"#94a3b8", marginTop:2 }}>{o.payMethod}</div>
                </td>
                <td style={S.td}><span style={S.badge(o.status)}>{o.status}</span></td>
                <td style={S.td}><span style={{ fontSize:11, color:"#64748b" }}>{o.outlet}</span></td>
                <td style={S.td}>
                  <div style={{ display:"flex", gap:4 }}>
                    <select style={{ fontSize:11, padding:"4px 6px", borderRadius:6, border:"1px solid #dde3ea", cursor:"pointer" }}
                      value={o.status} onChange={e => updateStatus(o.id, e.target.value)}>
                      {STATUSES.map(s=><option key={s}>{s}</option>)}
                    </select>
                    {o.payStatus!=="Lunas" && isAdmin && (
                      <button style={{ ...S.btn("success"), padding:"4px 8px", fontSize:11 }} onClick={() => markPaid(o.id)}>Bayar</button>
                    )}
                    <button style={{ ...S.btn(), padding:"4px 8px", fontSize:11 }} onClick={() => setSelectedOrder(o)}>📄</button>
                    {isAdmin && <>
                      <button style={{ ...S.btn("ghost"), padding:"4px 8px", fontSize:11 }} onClick={() => setEditOrder({...o})}>✏️</button>
                      <button style={{ ...S.btn("danger"), padding:"4px 8px", fontSize:11 }} onClick={() => deleteOrder(o.id)}>🗑️</button>
                    </>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showNewOrder  && <NewOrderModal   S={S} onClose={() => setShowNewOrder(false)} customers={customers} inventory={inventory} setInventory={setInventory} showToast={showToast} fetchAll={fetchAll}/>}
      {selectedOrder && <OrderDetailModal S={S} order={selectedOrder} onClose={() => setSelectedOrder(null)}/>}

      {/* ── Modal Edit Order ── */}
      {editOrder && (
        <div style={S.modal} onClick={e => e.target===e.currentTarget && setEditOrder(null)}>
          <div style={S.modalBox}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
              <div style={{ fontWeight:900, fontSize:18 }}>✏️ Edit Order <span style={{ color:"#3b82f6" }}>{editOrder.id}</span></div>
              <div style={{ cursor:"pointer" }} onClick={() => setEditOrder(null)}><Icon path={ICONS.close} size={20}/></div>
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
              {[
                ["Nama Pelanggan","customerName","text"],
                ["No. HP","phone","text"],
                ["Nama Layanan","serviceName","text"],
                ["Jumlah","qty","number"],
                ["Total (Rp)","total","number"],
                ["No. Antrian","queue","text"],
              ].map(([lbl,key,type]) => (
                <div key={key}>
                  <label style={S.label}>{lbl}</label>
                  <input style={S.input} type={type} value={editOrder[key]||""} onChange={e => setEditOrder({...editOrder,[key]:e.target.value})}/>
                </div>
              ))}
              <div>
                <label style={S.label}>Status Cucian</label>
                <select style={S.input} value={editOrder.status} onChange={e => setEditOrder({...editOrder,status:e.target.value})}>
                  {STATUSES.map(s=><option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Status Bayar</label>
                <select style={S.input} value={editOrder.payStatus} onChange={e => setEditOrder({...editOrder,payStatus:e.target.value})}>
                  <option>Belum Bayar</option><option>Lunas</option>
                </select>
              </div>
              <div>
                <label style={S.label}>Metode Bayar</label>
                <select style={S.input} value={editOrder.payMethod} onChange={e => setEditOrder({...editOrder,payMethod:e.target.value})}>
                  {["Tunai","QRIS","Transfer","E-Wallet"].map(m=><option key={m}>{m}</option>)}
                </select>
              </div>
              <div>
                <label style={S.label}>Cabang</label>
                <select style={S.input} value={editOrder.outlet} onChange={e => setEditOrder({...editOrder,outlet:e.target.value})}>
                  <option>Cabang Utama</option><option>Cabang 2</option>
                </select>
              </div>
            </div>
            <div style={{ marginTop:12 }}>
              <label style={S.label}>Catatan</label>
              <textarea style={{ ...S.input, resize:"vertical", minHeight:60 }} value={editOrder.note||""} onChange={e => setEditOrder({...editOrder,note:e.target.value})}/>
            </div>
            <div style={{ marginTop:16, padding:"10px 14px", background:"#fff7ed", borderRadius:10, fontSize:12, color:"#92400e" }}>
              ⚠️ Perubahan ini akan langsung tersimpan ke database. Pastikan data sudah benar.
            </div>
            <div style={{ display:"flex", gap:10, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={() => setEditOrder(null)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={saveEditOrder} disabled={saving}>
                {saving ? "⏳ Menyimpan…" : "💾 Simpan Perubahan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Modal: Order Baru (INSERT ke Supabase dengan mapping snake_case) ──────────
function NewOrderModal({ S, onClose, customers, inventory, setInventory, showToast, fetchAll, defaultOutlet="Cabang Utama" }) {
  const [form, setForm] = useState({
    customerName:"", phone:"", serviceId:"s1", qty:"",
    payMethod:"Tunai", payStatus:"Belum Bayar", outlet:defaultOutlet, note:""
  });
  const [saving, setSaving] = useState(false);

  const service = SERVICES.find(s => s.id===form.serviceId);
  const total   = service ? Math.round(parseFloat(form.qty||0) * service.price) : 0;

  const submit = async () => {
    if (!form.customerName || !form.qty) return showToast("Lengkapi data order", "error");
    setSaving(true);

    // Nomor antrian harian otomatis
    const todayOrders = await supabase.from('orders').select('id').eq('created_at', today());
    const queueNum = String((todayOrders.data?.length || 0) + 1).padStart(3, '0');
    const queueLabel = "A" + queueNum;
    const orderId = "ORD-" + uid();

    // Data format untuk layar (camelCase)
    const uiOrder = {
      id:          orderId,
      queue:       queueLabel,
      customerName:form.customerName,
      phone:       form.phone,
      serviceId:   form.serviceId,
      serviceName: service.name,
      qty:         parseFloat(form.qty),
      total,
      status:      "Antrian",
      payStatus:   form.payStatus,
      payMethod:   form.payMethod,
      outlet:      form.outlet,
      createdAt:   today(),
      note:        form.note,
    };

    // Data format untuk database Supabase (snake_case)
    const dbOrder = {
      id:           orderId,
      queue:        queueLabel,
      customer_name:form.customerName,
      phone:        form.phone,
      service_id:   form.serviceId,
      service_name: service.name,
      qty:          parseFloat(form.qty),
      total,
      status:       "Antrian",
      pay_status:   form.payStatus,
      pay_method:   form.payMethod,
      outlet:       form.outlet,
      created_at:   today(),
      note:         form.note,
    };

    // 1. Simpan order ke Supabase
    const { error: orderErr } = await supabase.from('orders').insert([dbOrder]);
    if (orderErr) {
      showToast("Gagal simpan order: " + orderErr.message, "error");
      setSaving(false);
      return;
    }

    // 2. Kurangi stok inventory otomatis berdasarkan usagePerKg / usagePerPcs
    const qtyFloat = parseFloat(form.qty);
    const isPerKg  = service.unit === "kg";  // kiloan pakai usagePerKg, satuan pakai usagePerPcs

    for (const item of inventory) {
      const usage = isPerKg
        ? (item.usagePerKg  || 0) * qtyFloat   // misal 0.03 kg deterjen per kg cucian
        : (item.usagePerPcs || 0) * qtyFloat;  // misal 1 plastik per pcs

      if (usage > 0) {
        const newStock = Math.max(0, (item.stock || 0) - usage);
        await supabase.from('inventory').update({ stock: newStock }).eq('id', item.id);
      }
    }

    // 3. Refresh semua data dari server
    await fetchAll();
    showToast(`Order ${orderId} berhasil disimpan! ✓`);
    setSaving(false);
    onClose();
  };

  return (
    <div style={S.modal} onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={S.modalBox}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontWeight:900, fontSize:18 }}>📝 Order Baru</div>
          <div style={{ cursor:"pointer" }} onClick={onClose}><Icon path={ICONS.close} size={20}/></div>
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          <div>
            <label style={S.label}>Nama Pelanggan *</label>
            <input style={S.input} value={form.customerName} onChange={e=>setForm({...form,customerName:e.target.value})} list="clist" placeholder="Nama pelanggan"/>
            <datalist id="clist">{customers.map(c=><option key={c.id} value={c.name}/>)}</datalist>
          </div>
          <div>
            <label style={S.label}>No. HP</label>
            <input style={S.input} value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="08xxxxxxxxxx"/>
          </div>
          <div>
            <label style={S.label}>Jenis Layanan *</label>
            <select style={S.input} value={form.serviceId} onChange={e=>setForm({...form,serviceId:e.target.value})}>
              {SERVICES.map(s=><option key={s.id} value={s.id}>{s.name} — {fmt(s.price)}/{s.unit}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Jumlah ({service?.unit}) *</label>
            <input style={S.input} type="number" step="0.1" value={form.qty} onChange={e=>setForm({...form,qty:e.target.value})} placeholder="0.0"/>
          </div>
          <div>
            <label style={S.label}>Metode Bayar</label>
            <select style={S.input} value={form.payMethod} onChange={e=>setForm({...form,payMethod:e.target.value})}>
              {["Tunai","QRIS","Transfer","E-Wallet"].map(m=><option key={m}>{m}</option>)}
            </select>
          </div>
          <div>
            <label style={S.label}>Status Bayar</label>
            <select style={S.input} value={form.payStatus} onChange={e=>setForm({...form,payStatus:e.target.value})}>
              <option>Belum Bayar</option><option>Lunas</option>
            </select>
          </div>
          <div>
            <label style={S.label}>Cabang</label>
            <select style={S.input} value={form.outlet} onChange={e=>setForm({...form,outlet:e.target.value})}>
              <option>Cabang Utama</option><option>Cabang 2</option>
            </select>
          </div>
          <div>
            <label style={S.label}>Estimasi Selesai</label>
            <input style={{ ...S.input, background:"#f8fafc", color:"#64748b" }} readOnly value={service?.duration||"-"}/>
          </div>
        </div>

        <div style={{ marginTop:12 }}>
          <label style={S.label}>Catatan</label>
          <textarea style={{ ...S.input, resize:"vertical", minHeight:60 }} value={form.note} onChange={e=>setForm({...form,note:e.target.value})} placeholder="Catatan khusus (opsional)"/>
        </div>

        <div style={{ marginTop:16, padding:"14px 16px", background:"#eff6ff", borderRadius:12, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
          <span style={{ fontWeight:700, color:"#1e40af" }}>Total Pembayaran</span>
          <span style={{ fontWeight:900, fontSize:22, color:"#1565c0" }}>{fmt(total)}</span>
        </div>

        <div style={{ display:"flex", gap:10, marginTop:16 }}>
          <button style={{ ...S.btn(), flex:1 }} onClick={onClose} disabled={saving}>Batal</button>
          <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={submit} disabled={saving}>
            {saving ? "⏳ Menyimpan…" : "✓ Buat & Simpan Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Modal: Detail Order (Print & WA aktif) ────────────────────────────────────
function OrderDetailModal({ S, order, onClose }) {

  const handleWA = () => {
    if (!order.phone) { alert("Nomor HP pelanggan belum diisi!"); return; }
    let phone = order.phone.replace(/[^0-9]/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.slice(1);
    const msg =
      `Halo Kak *${order.customerName}*,\n\n` +
      `Pesanan laundry Anda dengan ID *${order.id}* saat ini berstatus: *${order.status}*.\n\n` +
      `Layanan: ${order.serviceName}\n` +
      `Jumlah: ${order.qty}\n` +
      `Total Tagihan: ${fmt(order.total)}\n` +
      `Status Bayar: ${order.payStatus}\n\n` +
      `Terima kasih telah mempercayakan cucian Anda kepada kami! 🙏\n\n` +
      `— BONE LAUNDRY`;
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const handlePrint = () => {
    const printContent = `
      <div style="width:58mm;font-family:monospace;font-size:12px;color:#000;margin:0 auto;">
        <div style="text-align:center;font-weight:bold;margin-bottom:10px;font-size:15px;">
          BONE LAUNDRY<br>
          <span style="font-size:10px;font-weight:normal;">${order.outlet}</span>
        </div>
        <div style="border-bottom:1px dashed #000;margin-bottom:5px;"></div>
        <div>ID : ${order.id}</div>
        <div>Tgl: ${fmtDate(order.createdAt)}</div>
        <div>Plg: ${order.customerName}</div>
        <div>HP : ${order.phone||'-'}</div>
        <div style="border-bottom:1px dashed #000;margin:5px 0;"></div>
        <div>${order.serviceName} x${order.qty}</div>
        <div style="border-bottom:1px dashed #000;margin:5px 0;"></div>
        <div style="display:flex;justify-content:space-between;font-weight:bold;">
          <span>TOTAL</span><span>${fmt(order.total)}</span>
        </div>
        <div style="text-align:right;font-size:10px;margin-top:2px;">
          ${order.payStatus} (${order.payMethod})
        </div>
        <div style="text-align:center;margin-top:15px;font-size:10px;">
          Terima Kasih 🙏<br>Simpan struk ini sebagai bukti.
        </div>
      </div>`;
    const w = window.open('', '_blank', 'width=300,height=500');
    w.document.write(`<html><head><title>Struk</title></head><body style="margin:0;padding:10px;">${printContent}</body></html>`);
    w.document.close();
    setTimeout(() => { w.print(); w.close(); }, 250);
  };

  return (
    <div style={S.modal} onClick={e => e.target===e.currentTarget && onClose()}>
      <div style={S.modalBox}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div style={{ fontWeight:900, fontSize:18 }}>🧾 Detail Order</div>
          <div style={{ cursor:"pointer" }} onClick={onClose}><Icon path={ICONS.close} size={20}/></div>
        </div>
        <div style={{ background:"#f8fafc", borderRadius:12, padding:16, marginBottom:16 }}>
          <div style={{ textAlign:"center", marginBottom:12 }}>
            <div style={{ fontSize:11, color:"#94a3b8" }}>ID ORDER</div>
            <div style={{ fontSize:20, fontWeight:900, color:"#1565c0" }}>{order.id}</div>
          </div>
          {[
            ["Pelanggan",   order.customerName],
            ["No. HP",      order.phone||"-"],
            ["Layanan",     order.serviceName],
            ["Jumlah",      order.qty],
            ["Cabang",      order.outlet],
            ["Tanggal",     fmtDate(order.createdAt)],
            ["Metode Bayar",order.payMethod],
            ["Status Bayar",order.payStatus],
          ].map(([k,v]) => (
            <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid #e2e8f0" }}>
              <span style={{ fontSize:12, color:"#64748b" }}>{k}</span>
              <span style={{ fontSize:12, fontWeight:700 }}>{v}</span>
            </div>
          ))}
          {order.note && <div style={{ marginTop:10, fontSize:12, color:"#64748b" }}>📝 {order.note}</div>}
          <div style={{ marginTop:12, padding:"10px 0", borderTop:"2px dashed #cbd5e1", display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontWeight:800 }}>TOTAL</span>
            <span style={{ fontWeight:900, fontSize:18, color:"#1565c0" }}>{fmt(order.total)}</span>
          </div>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={handlePrint} style={{ ...S.btn("ghost"), flex:1, display:"flex", gap:6, alignItems:"center", justifyContent:"center" }}>
            <Icon path={ICONS.print} size={14}/> Cetak Struk
          </button>
          <button onClick={handleWA} style={{ ...S.btn("success"), flex:1, display:"flex", gap:6, alignItems:"center", justifyContent:"center" }}>
            📱 Kirim WA
          </button>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  CUSTOMERS
// ═══════════════════════════════════════════════════════════════════════════════
function Customers({ S, customers, setCustomers, orders, showNewCustomer, setShowNewCustomer, showToast, fetchAll }) {
  const [search, setSearch] = useState("");
  const [form,   setForm]   = useState({ name:"", phone:"", email:"" });
  const [saving, setSaving] = useState(false);

  const filtered = customers.filter(c =>
    c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)
  );

  const addCustomer = async () => {
    if (!form.name || !form.phone) return showToast("Nama dan HP wajib diisi", "error");
    setSaving(true);
    const newCust = {
      id: "c"+uid(), name:form.name, phone:form.phone, email:form.email,
      points:0, totalOrders:0, joinDate:today()
    };
    const { error } = await supabase.from('customers').insert([newCust]);
    if (error) { showToast("Gagal simpan: " + error.message, "error"); }
    else {
      await fetchAll();
      showToast("Pelanggan baru berhasil ditambahkan!");
      setShowNewCustomer(false);
      setForm({ name:"", phone:"", email:"" });
    }
    setSaving(false);
  };

  return (
    <div>
      <div style={{ display:"flex", gap:10, marginBottom:16 }}>
        <button style={{ ...S.btn("primary"), display:"flex", gap:8, alignItems:"center" }} onClick={() => setShowNewCustomer(true)}>
          <Icon path={ICONS.plus} size={14}/> Pelanggan Baru
        </button>
        <div style={{ position:"relative", flex:1 }}>
          <input style={{ ...S.input, paddingLeft:36 }} placeholder="Cari nama / nomor HP…" value={search} onChange={e=>setSearch(e.target.value)}/>
          <div style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)" }}><Icon path={ICONS.search} size={14} color="#94a3b8"/></div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))", gap:14 }}>
        {filtered.map(c => {
          const cOrders = orders.filter(o => o.customerName===c.name);
          const cSpend  = cOrders.filter(o => o.payStatus==="Lunas").reduce((s,o)=>s+o.total,0);
          return (
            <div key={c.id} style={{ ...S.card, borderLeft:"4px solid #1565c0" }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
                <div style={{ width:44, height:44, background:"linear-gradient(135deg,#1565c0,#0288d1)", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:800, fontSize:18 }}>
                  {c.name?.[0]||"?"}
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:11, color:"#94a3b8" }}>Poin</div>
                  <div style={{ fontWeight:900, color:"#f59e0b", fontSize:18 }}>⭐ {(c.points||0)+cOrders.length*10}</div>
                </div>
              </div>
              <div style={{ fontWeight:800, fontSize:15 }}>{c.name}</div>
              <div style={{ fontSize:12, color:"#64748b" }}>📱 {c.phone}</div>
              {c.email && <div style={{ fontSize:12, color:"#64748b" }}>✉️ {c.email}</div>}
              <div style={{ marginTop:10, display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
                <div style={{ padding:"8px", background:"#f0f9ff", borderRadius:8 }}>
                  <div style={{ fontSize:10, color:"#64748b" }}>Total Order</div>
                  <div style={{ fontWeight:800, color:"#0369a1" }}>{(c.totalOrders||0)+cOrders.length}</div>
                </div>
                <div style={{ padding:"8px", background:"#f0fdf4", borderRadius:8 }}>
                  <div style={{ fontSize:10, color:"#64748b" }}>Total Belanja</div>
                  <div style={{ fontWeight:800, color:"#15803d", fontSize:12 }}>{fmt(cSpend)}</div>
                </div>
              </div>
              <div style={{ fontSize:10, color:"#94a3b8", marginTop:8 }}>Bergabung: {fmtDate(c.joinDate)}</div>
            </div>
          );
        })}
        {filtered.length===0 && <div style={{ color:"#94a3b8", fontSize:13 }}>Belum ada pelanggan</div>}
      </div>

      {showNewCustomer && (
        <div style={S.modal} onClick={e=>e.target===e.currentTarget&&setShowNewCustomer(false)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:18, marginBottom:16 }}>👤 Tambah Pelanggan</div>
            {[["Nama *","name","text"],["No. HP *","phone","tel"],["Email","email","email"]].map(([lbl,key,type])=>(
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={form[key]} onChange={e=>setForm({...form,[key]:e.target.value})}/>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={()=>setShowNewCustomer(false)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={addCustomer} disabled={saving}>
                {saving?"⏳ Menyimpan…":"Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  INVENTORY
// ═══════════════════════════════════════════════════════════════════════════════
function Inventory({ S, inventory, setInventory, expenses, setExpenses, showNewExpense, setShowNewExpense, showToast, fetchAll, isAdmin=true }) {
  const [restockId,  setRestockId]  = useState(null);
  const [restockQty, setRestockQty] = useState("");
  const [expForm,    setExpForm]    = useState({ name:"", amount:"", category:"Utilitas" });
  const [saving,     setSaving]     = useState(false);

  const restock = async () => {
    if (!restockQty || isNaN(restockQty)) return;
    setSaving(true);
    const item     = inventory.find(i => i.id===restockId);
    const newStock = item.stock + parseFloat(restockQty);
    const { error } = await supabase.from('inventory').update({ stock: newStock }).eq('id', restockId);
    if (error) { showToast("Gagal restock: " + error.message, "error"); }
    else {
      await fetchAll();
      showToast("Stok berhasil ditambahkan!");
      setRestockId(null); setRestockQty("");
    }
    setSaving(false);
  };

  const addExpense = async () => {
    if (!expForm.name || !expForm.amount) return showToast("Lengkapi data pengeluaran", "error");
    setSaving(true);
    const newExp = { id:"e"+uid(), name:expForm.name, amount:parseInt(expForm.amount), category:expForm.category, date:today() };
    const { error } = await supabase.from('expenses').insert([newExp]);
    if (error) { showToast("Gagal simpan: " + error.message, "error"); }
    else {
      await fetchAll();
      showToast("Pengeluaran dicatat!");
      setShowNewExpense(false);
      setExpForm({ name:"", amount:"", category:"Utilitas" });
    }
    setSaving(false);
  };

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        {/* Stok */}
        <div style={S.card}>
          <div style={{ fontWeight:800, fontSize:14, marginBottom:14 }}>📦 Stok Bahan</div>
          {inventory.map(item => {
            const pct = Math.min(100, (item.stock / ((item.minStock||1)*5)) * 100);
            const low = item.stock <= item.minStock;
            return (
              <div key={item.id} style={{ marginBottom:16, padding:12, background:low?"#fff5f5":"#f8fafc", borderRadius:10, border:low?"1px solid #fecaca":"1px solid #f1f5f9" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
                  <span style={{ fontWeight:700 }}>{item.name}</span>
                  <span style={{ fontWeight:900, color:low?"#e53935":"#1565c0" }}>{item.stock} {item.unit}</span>
                </div>
                <div style={{ height:6, background:"#e2e8f0", borderRadius:3, overflow:"hidden", marginBottom:6 }}>
                  <div style={{ height:"100%", width:`${pct}%`, background:low?"#ef4444":"#1565c0", borderRadius:3 }}/>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                  <span style={{ fontSize:11, color:low?"#e53935":"#94a3b8" }}>{low?"⚠️ Stok kritis!":`Min: ${item.minStock} ${item.unit}`}</span>
                  {isAdmin && <button style={{ ...S.btn("ghost"), padding:"4px 10px", fontSize:11 }} onClick={() => setRestockId(item.id)}>+ Restock</button>}
                </div>
              </div>
            );
          })}
          {inventory.length===0 && <div style={{ color:"#94a3b8", fontSize:13 }}>Memuat stok…</div>}
        </div>

        {/* Pengeluaran */}
        <div style={S.card}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
            <div style={{ fontWeight:800, fontSize:14 }}>💸 Catatan Pengeluaran</div>
            {isAdmin && <button style={{ ...S.btn("primary"), padding:"6px 12px", fontSize:12 }} onClick={() => setShowNewExpense(true)}>+ Tambah</button>}
          </div>
          <div style={{ marginBottom:12, padding:"10px 14px", background:"#eff6ff", borderRadius:10, display:"flex", justifyContent:"space-between" }}>
            <span style={{ fontWeight:700, color:"#1e40af" }}>Total Bulan Ini</span>
            <span style={{ fontWeight:900, color:"#1565c0" }}>{fmt(expenses.reduce((s,e)=>s+e.amount,0))}</span>
          </div>
          {expenses.map(e => (
            <div key={e.id} style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"10px 0", borderBottom:"1px solid #f1f5f9" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:13 }}>{e.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{e.category} · {fmtDate(e.date)}</div>
              </div>
              <div style={{ fontWeight:800, color:"#e53935" }}>{fmt(e.amount)}</div>
            </div>
          ))}
          {expenses.length===0 && <div style={{ color:"#94a3b8", fontSize:13, textAlign:"center", padding:16 }}>Belum ada pengeluaran</div>}
        </div>
      </div>

      {/* Modal Restock */}
      {restockId && (
        <div style={S.modal} onClick={e=>e.target===e.currentTarget&&setRestockId(null)}>
          <div style={{ ...S.modalBox, maxWidth:360 }}>
            <div style={{ fontWeight:800, fontSize:16, marginBottom:14 }}>📦 Restock Stok</div>
            <div style={{ fontWeight:600, marginBottom:10, color:"#1565c0" }}>{inventory.find(i=>i.id===restockId)?.name}</div>
            <div style={{ marginBottom:12, padding:"10px 14px", background:"#f8fafc", borderRadius:8, fontSize:13, color:"#64748b" }}>
              Stok saat ini: <strong>{inventory.find(i=>i.id===restockId)?.stock} {inventory.find(i=>i.id===restockId)?.unit}</strong>
            </div>
            <label style={S.label}>Jumlah Tambah</label>
            <input style={S.input} type="number" value={restockQty} onChange={e=>setRestockQty(e.target.value)} placeholder="0"/>
            <div style={{ display:"flex", gap:8, marginTop:14 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={()=>setRestockId(null)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("success"), flex:2, opacity:saving?0.7:1 }} onClick={restock} disabled={saving}>
                {saving?"⏳ Menyimpan…":"✓ Konfirmasi Restock"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pengeluaran */}
      {showNewExpense && (
        <div style={S.modal} onClick={e=>e.target===e.currentTarget&&setShowNewExpense(false)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:18, marginBottom:16 }}>💸 Tambah Pengeluaran</div>
            {[["Nama Pengeluaran","name","text","cth: Tagihan Listrik"],["Jumlah (Rp)","amount","number","0"]].map(([lbl,key,type,ph])=>(
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={expForm[key]} onChange={e=>setExpForm({...expForm,[key]:e.target.value})} placeholder={ph}/>
              </div>
            ))}
            <div style={{ marginBottom:12 }}>
              <label style={S.label}>Kategori</label>
              <select style={S.input} value={expForm.category} onChange={e=>setExpForm({...expForm,category:e.target.value})}>
                {["Utilitas","SDM","Bahan Baku","Peralatan","Lain-lain"].map(c=><option key={c}>{c}</option>)}
              </select>
            </div>
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={()=>setShowNewExpense(false)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={addExpense} disabled={saving}>
                {saving?"⏳ Menyimpan…":"✓ Simpan Pengeluaran"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  REPORTS
// ═══════════════════════════════════════════════════════════════════════════════
function Reports({ S, orders, expenses, customers }) {
  const paidOrders   = orders.filter(o => o.payStatus==="Lunas");
  const totalRevenue = paidOrders.reduce((s,o)=>s+o.total,0);
  const totalExp     = expenses.reduce((s,e)=>s+e.amount,0);
  const profit       = totalRevenue - totalExp;

  const byService = SERVICES.map(s => ({
    name:    s.name,
    count:   orders.filter(o=>o.serviceId===s.id).length,
    revenue: orders.filter(o=>o.serviceId===s.id&&o.payStatus==="Lunas").reduce((sum,o)=>sum+o.total,0),
  })).filter(s=>s.count>0).sort((a,b)=>b.revenue-a.revenue);

  const byOutlet = ["Cabang Utama","Cabang 2"].map(name => ({
    name,
    count:   orders.filter(x=>x.outlet===name).length,
    revenue: orders.filter(x=>x.outlet===name&&x.payStatus==="Lunas").reduce((s,x)=>s+x.total,0),
  }));

  const expCats = [...new Set(expenses.map(e=>e.category))].map(c => ({
    cat:c, amount:expenses.filter(e=>e.category===c).reduce((s,e)=>s+e.amount,0),
  }));

  const maxRev = Math.max(...byService.map(s=>s.revenue), 1);

  return (
    <div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        {[
          { label:"Total Pendapatan",  value:fmt(totalRevenue), color:"#0d9488", icon:"📥" },
          { label:"Total Pengeluaran", value:fmt(totalExp),     color:"#e53935", icon:"📤" },
          { label:"Laba Bersih",       value:fmt(profit),       color:profit>=0?"#1565c0":"#e53935", icon:profit>=0?"🏆":"⚠️" },
        ].map(s=>(
          <div key={s.label} style={{ ...S.card, borderTop:`4px solid ${s.color}` }}>
            <div style={{ fontSize:24, marginBottom:4 }}>{s.icon}</div>
            <div style={{ fontSize:22, fontWeight:900, color:s.color }}>{s.value}</div>
            <div style={{ fontSize:12, color:"#64748b", fontWeight:600 }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div style={S.card}>
          <div style={{ fontWeight:800, fontSize:14, marginBottom:14 }}>📊 Analisa Layanan</div>
          {byService.map(s=>(
            <div key={s.name} style={{ marginBottom:12 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                <span style={{ fontSize:13, fontWeight:600 }}>{s.name}</span>
                <span style={{ fontSize:12, color:"#64748b" }}>{s.count}x · {fmt(s.revenue)}</span>
              </div>
              <div style={{ height:8, background:"#f1f5f9", borderRadius:4, overflow:"hidden" }}>
                <div style={{ height:"100%", width:`${(s.revenue/maxRev)*100}%`, background:"linear-gradient(90deg,#1565c0,#0288d1)", borderRadius:4 }}/>
              </div>
            </div>
          ))}
          {byService.length===0 && <div style={{ color:"#94a3b8", fontSize:13, textAlign:"center", padding:20 }}>Belum ada data</div>}
        </div>

        <div style={S.card}>
          <div style={{ fontWeight:800, fontSize:14, marginBottom:14 }}>🏪 Performa Per Cabang</div>
          {byOutlet.map(o=>(
            <div key={o.name} style={{ marginBottom:14, padding:12, background:"#f8fafc", borderRadius:10 }}>
              <div style={{ fontWeight:800, fontSize:14 }}>{o.name}</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginTop:8 }}>
                <div style={{ padding:8, background:"#eff6ff", borderRadius:8 }}>
                  <div style={{ fontSize:10, color:"#64748b" }}>Jumlah Order</div>
                  <div style={{ fontWeight:800, color:"#1565c0", fontSize:18 }}>{o.count}</div>
                </div>
                <div style={{ padding:8, background:"#f0fdf4", borderRadius:8 }}>
                  <div style={{ fontSize:10, color:"#64748b" }}>Pendapatan</div>
                  <div style={{ fontWeight:800, color:"#15803d", fontSize:13 }}>{fmt(o.revenue)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={S.card}>
          <div style={{ fontWeight:800, fontSize:14, marginBottom:14 }}>💸 Rincian Pengeluaran</div>
          {expCats.map(e=>(
            <div key={e.cat} style={{ display:"flex", justifyContent:"space-between", padding:"10px 0", borderBottom:"1px solid #f1f5f9", alignItems:"center" }}>
              <div style={{ fontSize:13, fontWeight:600 }}>{e.cat}</div>
              <div style={{ fontWeight:800, color:"#e53935" }}>{fmt(e.amount)}</div>
            </div>
          ))}
          {expCats.length===0 && <div style={{ color:"#94a3b8", fontSize:13, textAlign:"center", padding:16 }}>Belum ada pengeluaran</div>}
        </div>

        <div style={S.card}>
          <div style={{ fontWeight:800, fontSize:14, marginBottom:14 }}>👥 Ringkasan Pelanggan</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
            {[
              { label:"Total Pelanggan", value:customers.length,                                color:"#1565c0" },
              { label:"Total Order",     value:orders.length,                                   color:"#0d9488" },
              { label:"Order Lunas",     value:paidOrders.length,                               color:"#059669" },
              { label:"Pending Bayar",   value:orders.filter(o=>o.payStatus!=="Lunas").length,  color:"#e53935" },
            ].map(s=>(
              <div key={s.label} style={{ padding:12, background:"#f8fafc", borderRadius:10 }}>
                <div style={{ fontSize:10, color:"#64748b" }}>{s.label}</div>
                <div style={{ fontSize:24, fontWeight:900, color:s.color }}>{s.value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
//  SETTINGS — Edit Harga Layanan & Kelola Stok Bahan
// ═══════════════════════════════════════════════════════════════════════════════
function Settings({ S, showToast, fetchAll }) {
  // ── State layanan ──────────────────────────────────────────────────────────
  const DEFAULT_SERVICES = [
    { id:"s1", name:"Kiloan Reguler",  price:7000,  unit:"kg",  duration:"2-3 Hari" },
    { id:"s2", name:"Kiloan Express",  price:12000, unit:"kg",  duration:"1 Hari"   },
    { id:"s3", name:"Dry Clean",       price:35000, unit:"pcs", duration:"3-4 Hari" },
    { id:"s4", name:"Satuan – Jaket",  price:25000, unit:"pcs", duration:"2 Hari"   },
    { id:"s5", name:"Satuan – Sepatu", price:30000, unit:"pcs", duration:"2 Hari"   },
    { id:"s6", name:"Satuan – Tas",    price:40000, unit:"pcs", duration:"3 Hari"   },
  ];

  const loadServices = () => {
    try { return JSON.parse(localStorage.getItem('bone_services')) || DEFAULT_SERVICES; }
    catch { return DEFAULT_SERVICES; }
  };

  const [services,    setServices]    = useState(loadServices);
  const [editSvc,     setEditSvc]     = useState(null); // { id, name, price, unit, duration }
  const [showAddSvc,  setShowAddSvc]  = useState(false);
  const [newSvc,      setNewSvc]      = useState({ name:"", price:"", unit:"kg", duration:"" });

  // ── State inventory ────────────────────────────────────────────────────────
  const [inventory,   setInventory]   = useState([]);
  const [editItem,    setEditItem]    = useState(null);
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem,     setNewItem]     = useState({ name:"", stock:"", unit:"", minStock:"", usagePerKg:"", usagePerPcs:"" });
  const [saving,      setSaving]      = useState(false);

  useEffect(() => {
    supabase.from('inventory').select('*').then(({ data }) => { if (data) setInventory(data); });
  }, []);

  // simpan ke localStorage agar SERVICES seluruh app ikut update
  const saveServices = (list) => {
    setServices(list);
    localStorage.setItem('bone_services', JSON.stringify(list));
    showToast("Harga layanan berhasil disimpan!");
  };

  const saveEditSvc = () => {
    if (!editSvc.name || !editSvc.price) return showToast("Nama & harga wajib diisi", "error");
    const updated = services.map(s => s.id===editSvc.id ? { ...editSvc, price: parseInt(editSvc.price) } : s);
    saveServices(updated);
    setEditSvc(null);
  };

  const addService = () => {
    if (!newSvc.name || !newSvc.price) return showToast("Nama & harga wajib diisi", "error");
    const added = [...services, { id:"s"+uid(), ...newSvc, price:parseInt(newSvc.price) }];
    saveServices(added);
    setShowAddSvc(false);
    setNewSvc({ name:"", price:"", unit:"kg", duration:"" });
  };

  const deleteSvc = (id) => {
    if (!window.confirm("Hapus layanan ini?")) return;
    saveServices(services.filter(s => s.id !== id));
  };

  // ── Inventory CRUD ─────────────────────────────────────────────────────────
  const saveEditItem = async () => {
    if (!editItem.name) return showToast("Nama bahan wajib diisi", "error");
    setSaving(true);
    const { error } = await supabase.from('inventory').update({
      name: editItem.name, stock: parseFloat(editItem.stock)||0,
      unit: editItem.unit, minStock: parseFloat(editItem.minStock)||5,
      usagePerKg:  parseFloat(editItem.usagePerKg)||0,
      usagePerPcs: parseFloat(editItem.usagePerPcs)||0,
    }).eq('id', editItem.id);
    if (error) showToast("Gagal simpan: " + error.message, "error");
    else {
      const { data } = await supabase.from('inventory').select('*');
      if (data) setInventory(data);
      await fetchAll();
      showToast("Bahan berhasil diupdate!");
      setEditItem(null);
    }
    setSaving(false);
  };

  const addItem = async () => {
    if (!newItem.name || !newItem.unit) return showToast("Nama & satuan wajib diisi", "error");
    setSaving(true);
    const item = { id:"i"+uid(), name:newItem.name, stock:parseFloat(newItem.stock)||0, unit:newItem.unit, minStock:parseFloat(newItem.minStock)||5, usagePerKg:parseFloat(newItem.usagePerKg)||0, usagePerPcs:parseFloat(newItem.usagePerPcs)||0 };
    const { error } = await supabase.from('inventory').insert([item]);
    if (error) showToast("Gagal tambah: " + error.message, "error");
    else {
      const { data } = await supabase.from('inventory').select('*');
      if (data) setInventory(data);
      await fetchAll();
      showToast("Bahan baru ditambahkan!");
      setShowAddItem(false);
      setNewItem({ name:"", stock:"", unit:"", minStock:"" });
    }
    setSaving(false);
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Hapus bahan ini?")) return;
    setSaving(true);
    await supabase.from('inventory').delete().eq('id', id);
    const { data } = await supabase.from('inventory').select('*');
    if (data) setInventory(data);
    await fetchAll();
    showToast("Bahan dihapus");
    setSaving(false);
  };

  return (
    <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>

      {/* ── PANEL KIRI: Harga Layanan ── */}
      <div style={S.card}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div style={{ fontWeight:800, fontSize:15 }}>💰 Harga Layanan</div>
          <button style={{ ...S.btn("primary"), padding:"6px 12px", fontSize:12 }} onClick={() => setShowAddSvc(true)}>
            + Tambah
          </button>
        </div>

        {services.map(svc => (
          <div key={svc.id} style={{ marginBottom:10, padding:"12px 14px", background:"#f8fafc", borderRadius:10, border:"1px solid #e2e8f0" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:13 }}>{svc.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>{svc.unit} · {svc.duration}</div>
              </div>
              <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                <div style={{ fontWeight:900, color:"#1565c0", fontSize:14 }}>{fmt(svc.price)}</div>
                <button onClick={() => setEditSvc({...svc})} style={{ ...S.btn("ghost"), padding:"4px 8px", fontSize:11 }}>
                  <Icon path={ICONS.edit} size={12}/> Edit
                </button>
                <button onClick={() => deleteSvc(svc.id)} style={{ ...S.btn("danger"), padding:"4px 8px", fontSize:11 }}>
                  <Icon path={ICONS.trash} size={12}/>
                </button>
              </div>
            </div>
          </div>
        ))}

        <div style={{ marginTop:12, padding:"10px 14px", background:"#fffbeb", borderRadius:8, fontSize:12, color:"#92400e" }}>
          ⚠️ Perubahan harga berlaku untuk order baru. Order lama tidak berubah.
        </div>
      </div>

      {/* ── PANEL KANAN: Stok Bahan ── */}
      <div style={S.card}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
          <div style={{ fontWeight:800, fontSize:15 }}>📦 Kelola Stok Bahan</div>
          <button style={{ ...S.btn("primary"), padding:"6px 12px", fontSize:12 }} onClick={() => setShowAddItem(true)}>
            + Tambah Bahan
          </button>
        </div>

        {inventory.map(item => (
          <div key={item.id} style={{ marginBottom:10, padding:"12px 14px", background:"#f8fafc", borderRadius:10, border:"1px solid #e2e8f0" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center" }}>
              <div>
                <div style={{ fontWeight:700, fontSize:13 }}>{item.name}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>Stok: {item.stock} {item.unit} · Min: {item.minStock||5}</div>
                <div style={{ fontSize:11, color:"#94a3b8" }}>Per kg: {item.usagePerKg||0} · Per pcs: {item.usagePerPcs||0}</div>
              </div>
              <div style={{ display:"flex", gap:6 }}>
                <button onClick={() => setEditItem({...item})} style={{ ...S.btn("ghost"), padding:"4px 8px", fontSize:11 }}>
                  <Icon path={ICONS.edit} size={12}/> Edit
                </button>
                <button onClick={() => deleteItem(item.id)} style={{ ...S.btn("danger"), padding:"4px 8px", fontSize:11 }}>
                  <Icon path={ICONS.trash} size={12}/>
                </button>
              </div>
            </div>
          </div>
        ))}
        {inventory.length === 0 && <div style={{ color:"#94a3b8", fontSize:13 }}>Belum ada bahan</div>}
      </div>

      {/* ── Modal Edit Harga Layanan ── */}
      {editSvc && (
        <div style={S.modal} onClick={e => e.target===e.currentTarget && setEditSvc(null)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:16, marginBottom:16 }}>✏️ Edit Layanan</div>
            {[["Nama Layanan","name","text"],["Harga (Rp)","price","number"],["Satuan (kg/pcs)","unit","text"],["Estimasi Selesai","duration","text"]].map(([lbl,key,type]) => (
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={editSvc[key]} onChange={e => setEditSvc({...editSvc, [key]:e.target.value})}/>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={() => setEditSvc(null)}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2 }} onClick={saveEditSvc}>💾 Simpan</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Tambah Layanan Baru ── */}
      {showAddSvc && (
        <div style={S.modal} onClick={e => e.target===e.currentTarget && setShowAddSvc(false)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:16, marginBottom:16 }}>➕ Tambah Layanan Baru</div>
            {[["Nama Layanan","name","text"],["Harga (Rp)","price","number"],["Satuan (kg/pcs)","unit","text"],["Estimasi Selesai","duration","text"]].map(([lbl,key,type]) => (
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={newSvc[key]} onChange={e => setNewSvc({...newSvc, [key]:e.target.value})} placeholder={lbl}/>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={() => setShowAddSvc(false)}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2 }} onClick={addService}>✓ Tambahkan</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Edit Bahan ── */}
      {editItem && (
        <div style={S.modal} onClick={e => e.target===e.currentTarget && setEditItem(null)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:16, marginBottom:16 }}>✏️ Edit Bahan</div>
            {[["Nama Bahan","name","text"],["Stok Saat Ini","stock","number"],["Satuan","unit","text"],["Stok Minimum","minStock","number"],["Pakai per kg cucian (kg/liter/pcs)","usagePerKg","number"],["Pakai per pcs satuan (kg/liter/pcs)","usagePerPcs","number"]].map(([lbl,key,type]) => (
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={editItem[key]||""} onChange={e => setEditItem({...editItem, [key]:e.target.value})}/>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={() => setEditItem(null)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={saveEditItem} disabled={saving}>
                {saving ? "⏳ Menyimpan…" : "💾 Simpan"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Modal Tambah Bahan Baru ── */}
      {showAddItem && (
        <div style={S.modal} onClick={e => e.target===e.currentTarget && setShowAddItem(false)}>
          <div style={{ ...S.modalBox, maxWidth:400 }}>
            <div style={{ fontWeight:900, fontSize:16, marginBottom:16 }}>➕ Tambah Bahan Baru</div>
            {[["Nama Bahan","name","text"],["Stok Awal","stock","number"],["Satuan (kg/liter/pcs)","unit","text"],["Stok Minimum","minStock","number"],["Pakai per kg cucian","usagePerKg","number"],["Pakai per pcs satuan","usagePerPcs","number"]].map(([lbl,key,type]) => (
              <div key={key} style={{ marginBottom:12 }}>
                <label style={S.label}>{lbl}</label>
                <input style={S.input} type={type} value={newItem[key]} onChange={e => setNewItem({...newItem, [key]:e.target.value})} placeholder={lbl}/>
              </div>
            ))}
            <div style={{ display:"flex", gap:8, marginTop:16 }}>
              <button style={{ ...S.btn(), flex:1 }} onClick={() => setShowAddItem(false)} disabled={saving}>Batal</button>
              <button style={{ ...S.btn("primary"), flex:2, opacity:saving?0.7:1 }} onClick={addItem} disabled={saving}>
                {saving ? "⏳ Menyimpan…" : "✓ Tambahkan"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}