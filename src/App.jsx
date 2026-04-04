import { useState, useEffect } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, LineChart, Line, Legend, AreaChart, Area
} from "recharts";

// ══════════════════════════════════════════════════════════════
//  SEED DATA
// ══════════════════════════════════════════════════════════════
const today = new Date().toISOString().split("T")[0];

const INIT_DEPARTMENTS = [
  { id: 1, name: "Engineering",      head: "Arjun Sharma",  budget: 500000 },
  { id: 2, name: "Human Resources",  head: "Priya Nair",    budget: 200000 },
  { id: 3, name: "Finance",          head: "Karthik Raj",   budget: 300000 },
  { id: 4, name: "Marketing",        head: "Sneha Patel",   budget: 250000 },
];

const INIT_EMPLOYEES = [
  { id:1, name:"Arjun Sharma",  email:"arjun@ecms.com",  phone:"9876543210", deptId:1, salary:85000, role:"Senior Developer",   joinDate:"2022-01-15", status:"Active" },
  { id:2, name:"Priya Nair",    email:"priya@ecms.com",  phone:"9876543211", deptId:2, salary:75000, role:"HR Manager",          joinDate:"2021-06-01", status:"Active" },
  { id:3, name:"Karthik Raj",   email:"karthik@ecms.com",phone:"9876543212", deptId:3, salary:90000, role:"Finance Lead",        joinDate:"2020-03-10", status:"Active" },
  { id:4, name:"Sneha Patel",   email:"sneha@ecms.com",  phone:"9876543213", deptId:4, salary:70000, role:"Marketing Head",      joinDate:"2022-09-20", status:"Active" },
  { id:5, name:"Rohit Kumar",   email:"rohit@ecms.com",  phone:"9876543214", deptId:1, salary:65000, role:"Frontend Developer",  joinDate:"2023-02-14", status:"Active" },
  { id:6, name:"Divya Menon",   email:"divya@ecms.com",  phone:"9876543215", deptId:1, salary:68000, role:"Backend Developer",   joinDate:"2023-05-01", status:"Active" },
];

const INIT_PROJECTS = [
  { id:1, name:"ECMS v2.0",           deptId:1, lead:"Arjun Sharma",  deadline:"2025-12-31", status:"In Progress", progress:65  },
  { id:2, name:"HR Portal Revamp",    deptId:2, lead:"Priya Nair",    deadline:"2025-09-30", status:"Planning",    progress:20  },
  { id:3, name:"Q4 Budget Analysis",  deptId:3, lead:"Karthik Raj",   deadline:"2025-10-15", status:"In Progress", progress:80  },
  { id:4, name:"Brand Campaign 2025", deptId:4, lead:"Sneha Patel",   deadline:"2025-08-01", status:"Completed",   progress:100 },
  { id:5, name:"AI Chatbot Module",   deptId:1, lead:"Rohit Kumar",   deadline:"2026-02-28", status:"Planning",    progress:10  },
];

const INIT_ATTENDANCE = INIT_EMPLOYEES.map((e,i) => ({
  id:e.id, employeeId:e.id, date:today,
  status:["Present","Present","Present","Present","Present","Absent"][i]||"Present"
}));

const INIT_LEAVES = [
  { id:1, employeeId:5, type:"Casual",  from:"2025-07-10", to:"2025-07-11", days:2, reason:"Family function",    status:"Approved",  appliedOn:"2025-07-05" },
  { id:2, employeeId:6, type:"Medical", from:"2025-07-14", to:"2025-07-15", days:2, reason:"Doctor appointment", status:"Pending",   appliedOn:"2025-07-10" },
  { id:3, employeeId:1, type:"Earned",  from:"2025-08-01", to:"2025-08-05", days:5, reason:"Vacation",           status:"Pending",   appliedOn:"2025-07-20" },
];

const INIT_NOTIFICATIONS = [
  { id:1, msg:"Rohit Kumar applied for Casual Leave",           time:"2h ago",   read:false, type:"leave"   },
  { id:2, msg:"Divya Menon applied for Medical Leave",          time:"5h ago",   read:false, type:"leave"   },
  { id:3, msg:"Arjun Sharma applied for Earned Leave",          time:"1d ago",   read:true,  type:"leave"   },
  { id:4, msg:"Brand Campaign 2025 marked as Completed",        time:"2d ago",   read:true,  type:"project" },
  { id:5, msg:"New employee Divya Menon added to Engineering",  time:"3d ago",   read:true,  type:"employee"},
];

const USERS = [
  { email:"admin@ecms.com",  password:"admin123", role:"admin",    name:"Admin User",   empId:null },
  ...INIT_EMPLOYEES.map(e=>({ email:e.email, password:"emp123", role:"employee", name:e.name, empId:e.id }))
];

// ══════════════════════════════════════════════════════════════
//  DESIGN TOKENS
// ══════════════════════════════════════════════════════════════
const C = {
  bg:      "#070b14",
  surface: "#0d1220",
  card:    "#111827",
  border:  "#1a2744",
  border2: "#243050",
  text:    "#e2e8f0",
  muted:   "#64748b",
  accent:  "#3b82f6",
  green:   "#10b981",
  red:     "#ef4444",
  amber:   "#f59e0b",
  purple:  "#8b5cf6",
};

const S = {
  app:     { minHeight:"100vh", background:C.bg, fontFamily:"'DM Sans',sans-serif", color:C.text },
  sidebar: { width:248, background:C.surface, borderRight:`1px solid ${C.border}`, display:"flex", flexDirection:"column", position:"fixed", top:0, bottom:0, zIndex:200 },
  main:    { marginLeft:248, minHeight:"100vh", background:C.bg },
  header:  { background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"0 28px", height:64, display:"flex", alignItems:"center", justifyContent:"space-between", position:"sticky", top:0, zIndex:100 },
  content: { padding:28 },
  card:    { background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:24 },
  input:   { background:C.bg, border:`1px solid ${C.border2}`, borderRadius:9, color:C.text, padding:"10px 14px", fontSize:14, width:"100%", fontFamily:"'DM Sans',sans-serif", outline:"none", boxSizing:"border-box" },
  select:  { background:C.bg, border:`1px solid ${C.border2}`, borderRadius:9, color:C.text, padding:"10px 14px", fontSize:14, width:"100%", fontFamily:"'DM Sans',sans-serif", outline:"none", boxSizing:"border-box" },
  label:   { fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:1.2, marginBottom:6, display:"block" },
  table:   { width:"100%", borderCollapse:"collapse", fontSize:14 },
  th:      { background:"#090d18", color:C.muted, fontSize:11, fontWeight:700, textTransform:"uppercase", letterSpacing:1, padding:"12px 16px", textAlign:"left", borderBottom:`1px solid ${C.border}` },
  td:      { padding:"13px 16px", borderBottom:`1px solid #0a0e18`, color:"#cbd5e1", verticalAlign:"middle" },
  modal:   { position:"fixed", inset:0, background:"#000000bb", zIndex:9999, display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(4px)" },
  modalBox:{ background:C.card, border:`1px solid ${C.border2}`, borderRadius:18, padding:32, width:540, maxWidth:"94vw", maxHeight:"90vh", overflowY:"auto" },
  btn: (color="#3b82f6")=>({ background:`linear-gradient(135deg,${color},${color}cc)`, color:"#fff", border:"none", borderRadius:9, padding:"9px 20px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:14, fontWeight:600, display:"inline-flex", alignItems:"center", gap:6, transition:"all .2s", letterSpacing:.3 }),
  ghost:   { background:"transparent", color:C.muted, border:`1px solid ${C.border2}`, borderRadius:9, padding:"8px 16px", cursor:"pointer", fontFamily:"'DM Sans',sans-serif", fontSize:13, display:"inline-flex", alignItems:"center", gap:6 },
  badge: (c)=>({ background:c+"22", color:c, border:`1px solid ${c}44`, borderRadius:6, padding:"3px 10px", fontSize:12, fontWeight:600, display:"inline-block", whiteSpace:"nowrap" }),
  navItem:(a)=>({ display:"flex", alignItems:"center", gap:10, padding:"10px 18px", borderRadius:10, margin:"2px 10px", cursor:"pointer", fontSize:14, fontWeight:a?600:400, transition:"all .15s", background:a?"#3b82f611":"transparent", color:a?"#60a5fa":C.muted, borderLeft:a?"3px solid #3b82f6":"3px solid transparent" }),
};

// ══════════════════════════════════════════════════════════════
//  ICON LIBRARY
// ══════════════════════════════════════════════════════════════
const I = ({ n, size=18, c="currentColor" }) => ({
  dashboard:  <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  users:      <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  dept:       <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  calendar:   <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  salary:     <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  project:    <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
  leave:      <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/></svg>,
  reports:    <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  settings:   <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>,
  logout:     <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  plus:       <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2.5}><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  edit:       <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  trash:      <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>,
  search:     <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>,
  bell:       <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
  close:      <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  eye:        <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>,
  check:      <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2.5}><polyline points="20 6 9 17 4 12"/></svg>,
  x:          <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2.5}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
  download:   <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>,
  star:       <svg width={size} height={size} fill={c} stroke={c} viewBox="0 0 24 24" strokeWidth={1.5}><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
  info:       <svg width={size} height={size} fill="none" stroke={c} viewBox="0 0 24 24" strokeWidth={2}><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
})[n] || null;

// ══════════════════════════════════════════════════════════════
//  REUSABLE COMPONENTS
// ══════════════════════════════════════════════════════════════
const Avatar = ({ name, size=36 }) => {
  const hue = (name.charCodeAt(0)*37 + name.charCodeAt(1||0)*13) % 360;
  const initials = name.split(" ").map(n=>n[0]).join("").slice(0,2).toUpperCase();
  return (
    <div style={{ width:size, height:size, borderRadius:"50%", background:`hsl(${hue},55%,32%)`, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontWeight:700, fontSize:size*0.38, flexShrink:0, border:`2px solid hsl(${hue},55%,45%)` }}>
      {initials}
    </div>
  );
};

const StatCard = ({ label, value, icon, color, sub }) => (
  <div style={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:14, padding:"20px 22px", position:"relative", overflow:"hidden", borderTop:`3px solid ${color}` }}>
    <div style={{ position:"absolute", top:-15, right:-15, width:70, height:70, background:color+"0d", borderRadius:"50%" }} />
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12 }}>
      <div style={{ fontSize:11, fontWeight:700, color:C.muted, textTransform:"uppercase", letterSpacing:1.2 }}>{label}</div>
      <div style={{ background:color+"20", padding:8, borderRadius:10 }}><I n={icon} size={17} c={color}/></div>
    </div>
    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:30, fontWeight:800, color:C.text, lineHeight:1 }}>{value}</div>
    {sub && <div style={{ fontSize:12, color:C.muted, marginTop:6 }}>{sub}</div>}
  </div>
);

const SectionHeader = ({ title, sub, children }) => (
  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:22 }}>
    <div>
      <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, color:C.text }}>{title}</div>
      {sub && <div style={{ color:C.muted, fontSize:13, marginTop:3 }}>{sub}</div>}
    </div>
    <div style={{ display:"flex", gap:10, alignItems:"center" }}>{children}</div>
  </div>
);

const Modal = ({ title, onClose, children, width=540 }) => (
  <div style={S.modal} onClick={e=>e.target===e.currentTarget&&onClose()}>
    <div style={{ ...S.modalBox, width }}>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:18, fontWeight:700, color:C.text }}>{title}</div>
        <button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={onClose}><I n="close" size={16}/></button>
      </div>
      {children}
    </div>
  </div>
);

const FormRow = ({ children, cols=2 }) => (
  <div style={{ display:"grid", gridTemplateColumns:`repeat(${cols},1fr)`, gap:16, marginBottom:16 }}>{children}</div>
);

const Field = ({ label, children, span }) => (
  <div style={{ gridColumn: span ? `span ${span}` : undefined }}>
    <label style={S.label}>{label}</label>
    {children}
  </div>
);

const ProgressBar = ({ value, color=C.accent, height=8 }) => (
  <div style={{ background:"#0a0d18", borderRadius:height, height, overflow:"hidden" }}>
    <div style={{ width:`${value}%`, background:value===100?C.green:`linear-gradient(90deg,${color},${color}aa)`, height:"100%", borderRadius:height, transition:"width .6s ease" }}/>
  </div>
);

// ══════════════════════════════════════════════════════════════
//  LOGIN
// ══════════════════════════════════════════════════════════════
function LoginPage({ onLogin }) {
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [err,setErr]=useState("");
  const [loading,setLoading]=useState(false);

  const handle = () => {
    setLoading(true);
    const API_URL = import.meta.env.VITE_API_URL || "";
    fetch(`${API_URL}/api/auth/login`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass })
    }).then(r=>r.json()).then(data=>{
      if(data.success) onLogin({ ...data.user, role: data.user.is_admin ? "admin" : "employee", empId: data.user.id });
      else setErr(data.error);
      setLoading(false);
    }).catch(e=>{
      setErr("Failed to connect to backend");
      setLoading(false);
    });
  };

  return (
    <div style={{ minHeight:"100vh", background:`radial-gradient(ellipse at 20% 50%,#1a2744 0%,${C.bg} 60%)`, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'DM Sans',sans-serif" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet"/>
      {/* Decorative orbs */}
      {[["-80px","20%","200px","#3b82f611"],["-60px","60%","160px","#8b5cf611"],["auto","30%","120px","#10b98108"]].map(([t,l,s,bg],i)=>(
        <div key={i} style={{ position:"fixed", top:t==="auto"?"auto":t, bottom:t==="auto"?"-40px":undefined, left:l, width:s, height:s, background:bg, borderRadius:"50%", filter:"blur(40px)", pointerEvents:"none" }}/>
      ))}
      <div style={{ background:"#0d1220ee", border:`1px solid ${C.border2}`, borderRadius:22, padding:"44px 42px", width:430, backdropFilter:"blur(20px)" }}>
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:36 }}>
          <div style={{ display:"inline-flex", width:60, height:60, background:"linear-gradient(135deg,#3b82f6,#2563eb)", borderRadius:16, alignItems:"center", justifyContent:"center", marginBottom:16, boxShadow:"0 0 40px #3b82f644" }}>
            <I n="dashboard" size={26} c="#fff"/>
          </div>
          <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:30, fontWeight:800, color:C.text, letterSpacing:-1 }}>ECMS</div>
          <div style={{ color:C.muted, fontSize:13, marginTop:3 }}>Enterprise Company Management System</div>
        </div>

        <Field label="Email Address">
          <div style={{ position:"relative" }}>
            <input style={{ ...S.input, paddingLeft:38 }} value={email} onChange={e=>{setEmail(e.target.value);setErr("");}} placeholder="admin@ecms.com" type="email" onKeyDown={e=>e.key==="Enter"&&handle()}/>
            <span style={{ position:"absolute", left:11, top:"50%", transform:"translateY(-50%)", color:"#374151" }}><I n="users" size={15}/></span>
          </div>
        </Field>
        <div style={{ marginBottom:22 }}>
          <Field label="Password">
            <input style={S.input} value={pass} onChange={e=>{setPass(e.target.value);setErr("");}} placeholder="••••••••" type="password" onKeyDown={e=>e.key==="Enter"&&handle()}/>
          </Field>
        </div>

        {err && <div style={{ background:"#ef444422", border:"1px solid #ef444433", borderRadius:9, padding:"10px 14px", color:"#fca5a5", fontSize:13, marginBottom:18 }}>⚠ {err}</div>}

        <button style={{ ...S.btn(), width:"100%", justifyContent:"center", padding:"13px", fontSize:15, boxShadow:"0 0 28px #3b82f633", borderRadius:11 }} onClick={handle} disabled={loading}>
          {loading?"Authenticating…":"Sign In →"}
        </button>

        <div style={{ marginTop:22, background:"#090d18", borderRadius:11, padding:"14px 16px" }}>
          <div style={{ fontSize:11, color:C.muted, fontWeight:700, marginBottom:8, textTransform:"uppercase", letterSpacing:1 }}>Demo Credentials</div>
          <div style={{ fontSize:13, color:"#94a3b8" }}>👑 Admin: <span style={{ color:"#60a5fa" }}>admin@ecms.com</span> / admin123</div>
          <div style={{ fontSize:13, color:"#94a3b8", marginTop:4 }}>👤 Employee: <span style={{ color:"#60a5fa" }}>arjun@ecms.com</span> / emp123</div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  DASHBOARD
// ══════════════════════════════════════════════════════════════
function Dashboard({ employees, departments, attendance, projects, leaves, user }) {
  const todayAtt = attendance.filter(a=>a.date===today);
  const present = todayAtt.filter(a=>a.status==="Present").length;
  const absent  = todayAtt.filter(a=>a.status==="Absent").length;
  const onLeave = todayAtt.filter(a=>a.status==="On Leave").length;
  const totalSalary = employees.reduce((s,e)=>s+(+e.salary),0);
  const pendingLeaves = leaves.filter(l=>l.status==="Pending").length;

  const deptSalary = departments.map(d=>({
    name:d.name.split(" ")[0],
    salary:employees.filter(e=>e.deptId===d.id).reduce((s,e)=>s+(+e.salary),0)/1000,
    count:employees.filter(e=>e.deptId===d.id).length
  }));

  const attPie = [
    { name:"Present", value:present, color:C.green },
    { name:"Absent",  value:absent,  color:C.red   },
    { name:"On Leave",value:onLeave, color:C.amber  },
  ].filter(x=>x.value>0);

  const projStatus = [
    { name:"Planning",    value:projects.filter(p=>p.status==="Planning").length,    color:C.amber  },
    { name:"In Progress", value:projects.filter(p=>p.status==="In Progress").length, color:C.accent },
    { name:"Completed",   value:projects.filter(p=>p.status==="Completed").length,   color:C.green  },
  ];

  const monthlyPayroll = [
    { m:"Jan",val:totalSalary*0.91/1000 },{ m:"Feb",val:totalSalary*0.95/1000 },
    { m:"Mar",val:totalSalary*0.98/1000 },{ m:"Apr",val:totalSalary*1.00/1000 },
    { m:"May",val:totalSalary*1.02/1000 },{ m:"Jun",val:totalSalary*0.99/1000 },
    { m:"Jul",val:totalSalary*1.00/1000 },
  ];

  const getDept = id=>departments.find(d=>d.id===id)?.name||"—";

  return (
    <div>
      <div style={{ marginBottom:26 }}>
        <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:22, fontWeight:700, color:C.text }}>
          {["Good Morning","Good Afternoon","Good Evening"][Math.floor(new Date().getHours()/8)]}, {user.name.split(" ")[0]}! 👋
        </div>
        <div style={{ color:C.muted, fontSize:13, marginTop:4 }}>{new Date().toLocaleDateString("en-IN",{ weekday:"long", year:"numeric", month:"long", day:"numeric" })}</div>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:16, marginBottom:22 }}>
        <StatCard label="Employees"     value={employees.length}   icon="users"    color={C.accent} sub={`${departments.length} departments`}/>
        <StatCard label="Present Today" value={present}            icon="calendar" color={C.green}  sub={`${absent} absent`}/>
        <StatCard label="Active Projects" value={projects.filter(p=>p.status==="In Progress").length} icon="project" color={C.purple} sub={`${projects.filter(p=>p.status==="Completed").length} completed`}/>
        <StatCard label="Pending Leaves" value={pendingLeaves}     icon="leave"    color={C.amber}  sub="Need approval"/>
        <StatCard label="Monthly Payroll" value={`₹${(totalSalary/100000).toFixed(1)}L`} icon="salary" color="#06b6d4" sub="All departments"/>
      </div>

      {/* Charts Row 1 */}
      <div style={{ display:"grid", gridTemplateColumns:"2fr 1fr", gap:18, marginBottom:18 }}>
        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>PAYROLL TREND (₹ Thousands)</div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={monthlyPayroll}>
              <defs>
                <linearGradient id="pg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="m" tick={{ fill:C.muted, fontSize:12 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
              <Area type="monotone" dataKey="val" stroke="#3b82f6" strokeWidth={2.5} fill="url(#pg)"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>TODAY'S ATTENDANCE</div>
          <ResponsiveContainer width="100%" height={155}>
            <PieChart>
              <Pie data={attPie} cx="50%" cy="50%" innerRadius={48} outerRadius={68} paddingAngle={4} dataKey="value">
                {attPie.map((e,i)=><Cell key={i} fill={e.color}/>)}
              </Pie>
              <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
            </PieChart>
          </ResponsiveContainer>
          <div style={{ display:"flex", justifyContent:"center", flexWrap:"wrap", gap:12, marginTop:6 }}>
            {attPie.map(d=>(
              <div key={d.name} style={{ fontSize:12, color:C.muted, display:"flex", alignItems:"center", gap:5 }}>
                <span style={{ width:8, height:8, borderRadius:"50%", background:d.color, display:"inline-block" }}/>{d.name}: <b style={{ color:C.text }}>{d.value}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:18, marginBottom:18 }}>
        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>DEPT HEADCOUNT</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={deptSalary}>
              <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
              <Bar dataKey="count" fill={C.purple} radius={[5,5,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>PROJECT STATUS</div>
          <div style={{ display:"flex", flexDirection:"column", gap:14, paddingTop:8 }}>
            {projStatus.map(p=>(
              <div key={p.name}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:13, color:C.muted }}>{p.name}</span>
                  <span style={{ fontSize:13, fontWeight:700, color:p.color }}>{p.value}</span>
                </div>
                <ProgressBar value={(p.value/projects.length)*100} color={p.color} height={6}/>
              </div>
            ))}
          </div>
        </div>

        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>SALARY BY DEPT (₹K)</div>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={deptSalary} layout="vertical">
              <XAxis type="number" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
              <YAxis type="category" dataKey="name" tick={{ fill:"#94a3b8", fontSize:11 }} width={58} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
              <Bar dataKey="salary" fill={C.accent} radius={[0,5,5,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Row */}
      <div style={{ display:"grid", gridTemplateColumns:"3fr 2fr", gap:18 }}>
        {/* Recent Projects */}
        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>ACTIVE PROJECTS</div>
          {projects.filter(p=>p.status!=="Completed").slice(0,4).map(p=>{
            const col = { "Planning":C.amber, "In Progress":C.accent, "On Hold":C.red }[p.status]||C.muted;
            return (
              <div key={p.id} style={{ display:"flex", alignItems:"center", gap:14, paddingBottom:14, marginBottom:14, borderBottom:`1px solid ${C.border}` }}>
                <div style={{ flex:1 }}>
                  <div style={{ color:C.text, fontWeight:600, fontSize:14 }}>{p.name}</div>
                  <div style={{ color:C.muted, fontSize:12, marginTop:2 }}>{getDept(p.deptId)} · {p.lead}</div>
                  <div style={{ marginTop:8 }}><ProgressBar value={p.progress} color={col}/></div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={S.badge(col)}>{p.status}</span>
                  <div style={{ fontSize:11, color:C.muted, marginTop:4 }}>{p.progress}%</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Pending Leaves */}
        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>PENDING LEAVES ({pendingLeaves})</div>
          {leaves.filter(l=>l.status==="Pending").length===0 && <div style={{ color:C.muted, fontSize:13, padding:"20px 0", textAlign:"center" }}>No pending leaves 🎉</div>}
          {leaves.filter(l=>l.status==="Pending").map(l=>{
            const emp = employees.find(e=>e.id===l.employeeId);
            return (
              <div key={l.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom:`1px solid ${C.border}` }}>
                {emp && <Avatar name={emp.name} size={34}/>}
                <div style={{ flex:1 }}>
                  <div style={{ color:C.text, fontWeight:600, fontSize:13 }}>{emp?.name||"Unknown"}</div>
                  <div style={{ color:C.muted, fontSize:12 }}>{l.type} · {l.days} day{l.days>1?"s":""}</div>
                </div>
                <span style={S.badge(C.amber)}>Pending</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  EMPLOYEE MODULE
// ══════════════════════════════════════════════════════════════
function EmployeeModule({ employees, setEmployees, departments, user }) {
  const [search,setSearch]=useState("");
  const [deptFilter,setDeptFilter]=useState("all");
  const [modal,setModal]=useState(null);
  const [selected,setSelected]=useState(null);
  const [form,setForm]=useState({});
  const isAdmin=user.role==="admin";

  const filtered = employees.filter(e=>{
    const q=search.toLowerCase();
    const match = e.name.toLowerCase().includes(q)||e.email.toLowerCase().includes(q)||e.role.toLowerCase().includes(q);
    const dept  = deptFilter==="all" || e.deptId===+deptFilter;
    return match&&dept;
  });

  const getDept = id=>departments.find(d=>d.id===id)?.name||"—";
  const emptyForm = { name:"",email:"",phone:"",deptId:departments[0]?.id||"",salary:"",role:"",joinDate:today,status:"Active" };

  const openAdd  = ()=>{ setForm(emptyForm); setModal("form"); setSelected(null); };
  const openEdit = e=>{ setSelected(e); setForm({...e}); setModal("form"); };
  const openView = e=>{ setSelected(e); setModal("view"); };

  const save = ()=>{
    if(!form.name||!form.email) return;
    if(selected) setEmployees(p=>p.map(e=>e.id===selected.id?{...e,...form,deptId:+form.deptId,salary:+form.salary}:e));
    else         setEmployees(p=>[...p,{...form,id:Date.now(),deptId:+form.deptId,salary:+form.salary}]);
    setModal(null);
  };

  const del = id=>{ if(window.confirm("Delete this employee?")) setEmployees(p=>p.filter(e=>e.id!==id)); };

  return (
    <div>
      <SectionHeader title="Employee Management" sub={`${employees.length} employees`}>
        <div style={{ position:"relative" }}>
          <input style={{ ...S.input, width:220, paddingLeft:36 }} value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search..."/>
          <span style={{ position:"absolute", left:10, top:"50%", transform:"translateY(-50%)", color:"#374151" }}><I n="search" size={15}/></span>
        </div>
        <select style={{ ...S.select, width:180 }} value={deptFilter} onChange={e=>setDeptFilter(e.target.value)}>
          <option value="all">All Departments</option>
          {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        {isAdmin && <button style={S.btn()} onClick={openAdd}><I n="plus" size={15}/>Add Employee</button>}
      </SectionHeader>

      <div style={S.card}>
        <table style={S.table}>
          <thead><tr>{["Employee","Department","Role","Salary","Join Date","Status","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map(emp=>(
              <tr key={emp.id} onMouseEnter={e=>e.currentTarget.style.background="#090d18"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={S.td}><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar name={emp.name}/><div><div style={{ color:C.text, fontWeight:600 }}>{emp.name}</div><div style={{ color:C.muted, fontSize:12 }}>{emp.email}</div></div></div></td>
                <td style={S.td}>{getDept(emp.deptId)}</td>
                <td style={S.td}>{emp.role}</td>
                <td style={S.td}><span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:600, color:"#60a5fa" }}>₹{(+emp.salary).toLocaleString("en-IN")}</span></td>
                <td style={S.td}>{emp.joinDate}</td>
                <td style={S.td}><span style={S.badge(emp.status==="Active"?C.green:emp.status==="On Leave"?C.amber:C.red)}>{emp.status}</span></td>
                <td style={S.td}>
                  <div style={{ display:"flex", gap:5 }}>
                    <button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={()=>openView(emp)} title="View"><I n="eye" size={14} c="#60a5fa"/></button>
                    {isAdmin&&<><button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={()=>openEdit(emp)} title="Edit"><I n="edit" size={14} c={C.amber}/></button>
                    <button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={()=>del(emp.id)} title="Delete"><I n="trash" size={14} c={C.red}/></button></>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ textAlign:"center", padding:"40px 0", color:C.muted }}>No employees match your search</div>}
      </div>

      {/* Add/Edit Modal */}
      {modal==="form" && (
        <Modal title={selected?"Edit Employee":"Add New Employee"} onClose={()=>setModal(null)}>
          <FormRow>
            <Field label="Full Name" span={2}><input style={S.input} value={form.name||""} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></Field>
          </FormRow>
          <FormRow>
            <Field label="Email"><input style={S.input} type="email" value={form.email||""} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></Field>
            <Field label="Phone"><input style={S.input} value={form.phone||""} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></Field>
          </FormRow>
          <FormRow>
            <Field label="Role/Designation"><input style={S.input} value={form.role||""} onChange={e=>setForm(f=>({...f,role:e.target.value}))}/></Field>
            <Field label="Department">
              <select style={S.select} value={form.deptId||""} onChange={e=>setForm(f=>({...f,deptId:e.target.value}))}>
                {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
          </FormRow>
          <FormRow>
            <Field label="Monthly Salary (₹)"><input style={S.input} type="number" value={form.salary||""} onChange={e=>setForm(f=>({...f,salary:e.target.value}))}/></Field>
            <Field label="Join Date"><input style={S.input} type="date" value={form.joinDate||today} onChange={e=>setForm(f=>({...f,joinDate:e.target.value}))}/></Field>
          </FormRow>
          <FormRow cols={1}>
            <Field label="Status">
              <select style={S.select} value={form.status||"Active"} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                {["Active","Inactive","On Leave"].map(s=><option key={s}>{s}</option>)}
              </select>
            </Field>
          </FormRow>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
            <button style={S.ghost} onClick={()=>setModal(null)}>Cancel</button>
            <button style={S.btn()} onClick={save}>Save Employee</button>
          </div>
        </Modal>
      )}

      {/* View Modal */}
      {modal==="view" && selected && (
        <Modal title="Employee Profile" onClose={()=>setModal(null)}>
          <div style={{ textAlign:"center", marginBottom:24 }}>
            <div style={{ display:"flex", justifyContent:"center", marginBottom:12 }}><Avatar name={selected.name} size={72}/></div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:20, fontWeight:700, color:C.text }}>{selected.name}</div>
            <div style={{ color:C.muted, fontSize:14 }}>{selected.role}</div>
            <span style={{ ...S.badge(selected.status==="Active"?C.green:C.amber), marginTop:8, display:"inline-block" }}>{selected.status}</span>
          </div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
            {[["Email",selected.email],["Phone",selected.phone||"—"],["Department",departments.find(d=>d.id===selected.deptId)?.name||"—"],["Monthly Salary",`₹${(+selected.salary).toLocaleString("en-IN")}`],["Join Date",selected.joinDate],["Employee ID",`EMP-${String(selected.id).padStart(4,"0")}`]].map(([k,v])=>(
              <div key={k} style={{ background:"#090d18", borderRadius:10, padding:"12px 15px" }}>
                <div style={{ fontSize:11, color:C.muted, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:4 }}>{k}</div>
                <div style={{ color:C.text, fontWeight:500, wordBreak:"break-all" }}>{v}</div>
              </div>
            ))}
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  DEPARTMENT MODULE
// ══════════════════════════════════════════════════════════════
function DepartmentModule({ departments, setDepartments, employees, user }) {
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({ name:"",head:"",budget:"" });
  const isAdmin=user.role==="admin";
  const COLORS=[C.accent,C.purple,C.green,C.amber,"#06b6d4","#ec4899"];

  const empCount = id=>employees.filter(e=>e.deptId===id).length;
  const deptSalary = id=>employees.filter(e=>e.deptId===id).reduce((s,e)=>s+(+e.salary),0);

  const openAdd  = ()=>{ setEditing(null); setForm({ name:"",head:"",budget:"" }); setModal(true); };
  const openEdit = d=>{ setEditing(d); setForm({ name:d.name,head:d.head,budget:d.budget }); setModal(true); };

  const save = ()=>{
    if(!form.name) return;
    if(editing) setDepartments(p=>p.map(d=>d.id===editing.id?{...d,...form,budget:+form.budget}:d));
    else        setDepartments(p=>[...p,{...form,id:Date.now(),budget:+form.budget}]);
    setModal(false);
  };

  const del = id=>{
    if(employees.some(e=>e.deptId===id)){ alert("Cannot delete: employees exist in this department"); return; }
    if(window.confirm("Delete department?")) setDepartments(p=>p.filter(d=>d.id!==id));
  };

  return (
    <div>
      <SectionHeader title="Departments" sub={`${departments.length} departments`}>
        {isAdmin && <button style={S.btn()} onClick={openAdd}><I n="plus" size={15}/>New Department</button>}
      </SectionHeader>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:18 }}>
        {departments.map((d,i)=>{
          const col=COLORS[i%COLORS.length];
          const emps=employees.filter(e=>e.deptId===d.id);
          const sal=deptSalary(d.id);
          const budgetUsed=sal/d.budget*100;
          return (
            <div key={d.id} style={{ ...S.card, borderTop:`3px solid ${col}` }}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:18 }}>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ background:col+"20", padding:12, borderRadius:12 }}><I n="dept" size={22} c={col}/></div>
                  <div>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:17, fontWeight:700, color:C.text }}>{d.name}</div>
                    <div style={{ fontSize:13, color:C.muted }}>Head: {d.head}</div>
                  </div>
                </div>
                {isAdmin && <div style={{ display:"flex", gap:6 }}>
                  <button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={()=>openEdit(d)}><I n="edit" size={14} c={C.amber}/></button>
                  <button style={{ ...S.ghost, padding:"6px 10px", border:"none" }} onClick={()=>del(d.id)}><I n="trash" size={14} c={C.red}/></button>
                </div>}
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10, marginBottom:16 }}>
                {[["Employees",empCount(d.id),col],[`Budget`,`₹${(d.budget/1000).toFixed(0)}K`,C.amber],[`Payroll`,`₹${(sal/1000).toFixed(0)}K`,C.green]].map(([l,v,c])=>(
                  <div key={l} style={{ background:"#090d18", borderRadius:10, padding:"10px 12px", textAlign:"center" }}>
                    <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:18, fontWeight:700, color:c }}>{v}</div>
                    <div style={{ fontSize:11, color:C.muted, marginTop:2 }}>{l}</div>
                  </div>
                ))}
              </div>

              <div style={{ marginBottom:14 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:12, color:C.muted }}>Budget utilization</span>
                  <span style={{ fontSize:12, fontWeight:700, color:budgetUsed>90?C.red:budgetUsed>70?C.amber:C.green }}>{budgetUsed.toFixed(0)}%</span>
                </div>
                <ProgressBar value={Math.min(budgetUsed,100)} color={budgetUsed>90?C.red:budgetUsed>70?C.amber:C.green}/>
              </div>

              <div>
                <div style={{ fontSize:11, color:C.muted, marginBottom:8, textTransform:"uppercase", letterSpacing:1, fontWeight:700 }}>TEAM</div>
                <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                  {emps.map(e=>(
                    <div key={e.id} style={{ display:"flex", alignItems:"center", gap:5, background:"#090d18", borderRadius:20, padding:"4px 10px 4px 4px", border:`1px solid ${C.border}` }}>
                      <Avatar name={e.name} size={20}/>
                      <span style={{ fontSize:12, color:"#94a3b8" }}>{e.name.split(" ")[0]}</span>
                    </div>
                  ))}
                  {emps.length===0 && <span style={{ color:C.muted, fontSize:12 }}>No employees</span>}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {modal && (
        <Modal title={editing?"Edit Department":"New Department"} onClose={()=>setModal(false)} width={420}>
          <Field label="Department Name"><input style={{ ...S.input, marginBottom:16 }} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></Field>
          <Field label="Department Head"><input style={{ ...S.input, marginBottom:16 }} value={form.head} onChange={e=>setForm(f=>({...f,head:e.target.value}))}/></Field>
          <Field label="Annual Budget (₹)"><input style={{ ...S.input, marginBottom:24 }} type="number" value={form.budget} onChange={e=>setForm(f=>({...f,budget:e.target.value}))}/></Field>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={S.ghost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn()} onClick={save}>Save</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  ATTENDANCE MODULE
// ══════════════════════════════════════════════════════════════
function AttendanceModule({ employees, attendance, setAttendance, departments, user }) {
  const [selDate,setSelDate]=useState(today);
  const [selDept,setSelDept]=useState("all");
  const isAdmin=user.role==="admin";

  const getStatus = empId=>{
    const r=attendance.find(a=>a.employeeId===empId&&a.date===selDate);
    return r?.status||"Not Marked";
  };

  const mark = (empId, status)=>{
    setAttendance(prev=>{
      const ex=prev.find(a=>a.employeeId===empId&&a.date===selDate);
      if(ex) return prev.map(a=>a.employeeId===empId&&a.date===selDate?{...a,status}:a);
      return [...prev,{id:Date.now(),employeeId:empId,date:selDate,status}];
    });
  };

  const filtEmps = employees.filter(e=>selDept==="all"||e.deptId===+selDept);
  const present  = filtEmps.filter(e=>getStatus(e.id)==="Present").length;
  const absent   = filtEmps.filter(e=>getStatus(e.id)==="Absent").length;
  const onLeave  = filtEmps.filter(e=>getStatus(e.id)==="On Leave").length;
  const unmarked = filtEmps.filter(e=>getStatus(e.id)==="Not Marked").length;

  const canMark = empId=>{
    if(isAdmin) return true;
    if(user.role==="employee" && user.empId===empId && selDate===today) return true;
    return false;
  };

  return (
    <div>
      <SectionHeader title="Attendance System" sub={selDate}>
        <input style={{ ...S.input, width:180 }} type="date" value={selDate} onChange={e=>setSelDate(e.target.value)} max={today}/>
        <select style={{ ...S.select, width:200 }} value={selDept} onChange={e=>setSelDept(e.target.value)}>
          <option value="all">All Departments</option>
          {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        {isAdmin && selDate===today && <>
          <button style={S.btn(C.green)} onClick={()=>filtEmps.forEach(e=>mark(e.id,"Present"))}><I n="check" size={14}/>All Present</button>
          <button style={S.btn(C.red)}   onClick={()=>filtEmps.forEach(e=>mark(e.id,"Absent"))}><I n="x" size={14}/>All Absent</button>
        </>}
      </SectionHeader>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:18 }}>
        {[[`${present}`,`Present`,C.green],[`${absent}`,`Absent`,C.red],[`${onLeave}`,`On Leave`,C.amber],[`${unmarked}`,`Not Marked`,C.muted]].map(([v,l,c])=>(
          <div key={l} style={{ ...S.card, textAlign:"center", borderTop:`3px solid ${c}` }}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:28, fontWeight:800, color:c }}>{v}</div>
            <div style={{ fontSize:12, color:C.muted, marginTop:4 }}>{l}</div>
          </div>
        ))}
      </div>

      <div style={S.card}>
        <table style={S.table}>
          <thead><tr>{["Employee","Department","Status","Mark Attendance"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {filtEmps.map(emp=>{
              const status=getStatus(emp.id);
              const dept=departments.find(d=>d.id===emp.deptId)?.name||"—";
              const sCol={Present:C.green,Absent:C.red,"On Leave":C.amber,"Not Marked":C.muted}[status]||C.muted;
              return (
                <tr key={emp.id} onMouseEnter={e=>e.currentTarget.style.background="#090d18"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={S.td}><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar name={emp.name} size={32}/><div><div style={{ color:C.text, fontWeight:600 }}>{emp.name}</div><div style={{ color:C.muted, fontSize:12 }}>{emp.role}</div></div></div></td>
                  <td style={S.td}>{dept}</td>
                  <td style={S.td}><span style={S.badge(sCol)}>{status}</span></td>
                  <td style={S.td}>
                    {canMark(emp.id) ? (
                      <div style={{ display:"flex", gap:6 }}>
                        {["Present","Absent","On Leave"].map(s=>{
                          const sc={Present:C.green,Absent:C.red,"On Leave":C.amber}[s];
                          return <button key={s} onClick={()=>mark(emp.id,s)} style={{ ...S.ghost, fontSize:12, padding:"5px 11px", ...(status===s?{background:sc+"22",color:sc,border:`1px solid ${sc}44`}:{}) }}>{s==="Present"?"✓":s==="Absent"?"✗":"🏖"} {s}</button>;
                        })}
                      </div>
                    ) : <span style={{ color:C.muted, fontSize:12 }}>No access</span>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SALARY MODULE
// ══════════════════════════════════════════════════════════════
function SalaryModule({ employees, departments, attendance, user }) {
  const [selMonth,setSelMonth]=useState(new Date().toISOString().slice(0,7));
  const [payslipEmp,setPayslipEmp]=useState(null);
  const isAdmin=user.role==="admin";
  const viewable = isAdmin ? employees : employees.filter(e=>e.id===user.empId);

  const calc = emp=>{
    const monthAtt=attendance.filter(a=>a.employeeId===emp.id&&a.date.startsWith(selMonth));
    const workingDays=26;
    const present=monthAtt.filter(a=>a.status==="Present").length;
    const absent=monthAtt.filter(a=>a.status==="Absent").length;
    const basic=+emp.salary;
    const hra=Math.round(basic*0.40);
    const da=Math.round(basic*0.10);
    const ta=Math.round(basic*0.05);
    const gross=basic+hra+da+ta;
    const pf=Math.round(basic*0.12);
    const esi=Math.round(basic*0.0075);
    const tax=Math.round(basic*0.05);
    const deduction=Math.round((absent/workingDays)*basic);
    const net=gross-pf-esi-tax-deduction;
    return { basic,hra,da,ta,gross,pf,esi,tax,deduction,net,present,absent,workingDays };
  };

  const total=viewable.reduce((s,e)=>s+calc(e).net,0);

  return (
    <div>
      <SectionHeader title="Salary Management" sub={`Total Payroll: ₹${total.toLocaleString("en-IN")} for ${new Date(selMonth+"-01").toLocaleString("en-IN",{month:"long",year:"numeric"})}`}>
        <input style={{ ...S.input, width:180 }} type="month" value={selMonth} onChange={e=>setSelMonth(e.target.value)}/>
      </SectionHeader>

      <div style={S.card}>
        <table style={S.table}>
          <thead><tr>{["Employee","Basic","HRA","DA","PF","ESI","Tax","Deduc.","Net Salary","Payslip"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {viewable.map(emp=>{
              const s=calc(emp);
              return (
                <tr key={emp.id} onMouseEnter={e=>e.currentTarget.style.background="#090d18"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={S.td}><div style={{ display:"flex", alignItems:"center", gap:10 }}><Avatar name={emp.name} size={32}/><div><div style={{ color:C.text, fontWeight:600 }}>{emp.name}</div><div style={{ color:C.muted, fontSize:12 }}>{emp.role}</div></div></div></td>
                  <td style={S.td}>₹{s.basic.toLocaleString("en-IN")}</td>
                  <td style={S.td}><span style={{ color:C.green }}>+₹{s.hra.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color:C.green }}>+₹{s.da.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color:C.red }}>-₹{s.pf.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color:C.red }}>-₹{s.esi.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color:C.red }}>-₹{s.tax.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ color:C.red }}>-₹{s.deduction.toLocaleString()}</span></td>
                  <td style={S.td}><span style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, color:"#60a5fa", fontSize:15 }}>₹{s.net.toLocaleString("en-IN")}</span></td>
                  <td style={S.td}><button style={{ ...S.btn(), padding:"6px 13px", fontSize:12 }} onClick={()=>setPayslipEmp(emp)}><I n="download" size={13}/>Payslip</button></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Payslip Modal */}
      {payslipEmp && (()=>{
        const s=calc(payslipEmp);
        const dept=departments.find(d=>d.id===payslipEmp.deptId)?.name||"—";
        const monthStr=new Date(selMonth+"-01").toLocaleString("en-IN",{month:"long",year:"numeric"});
        return (
          <Modal title="" onClose={()=>setPayslipEmp(null)} width={520}>
            <div style={{ textAlign:"center", background:"linear-gradient(135deg,#1a2744,#0d1525)", borderRadius:12, padding:"22px 20px", border:`1px solid ${C.border2}`, marginBottom:22 }}>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:800, color:"#60a5fa", letterSpacing:-1 }}>ECMS</div>
              <div style={{ color:C.muted, fontSize:12 }}>Enterprise Company Management System</div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:18, fontWeight:700, color:C.text, marginTop:10 }}>SALARY PAYSLIP</div>
              <div style={{ color:C.muted, fontSize:13 }}>{monthStr}</div>
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:18 }}>
              {[["Employee",payslipEmp.name],["ID",`EMP-${String(payslipEmp.id).padStart(4,"0")}`],["Designation",payslipEmp.role],["Department",dept],["Days Worked",`${s.present} / ${s.workingDays}`],["Absent Days",s.absent]].map(([k,v])=>(
                <div key={k} style={{ background:"#090d18", borderRadius:9, padding:"10px 13px" }}>
                  <div style={{ fontSize:11, color:C.muted, marginBottom:3 }}>{k}</div>
                  <div style={{ color:C.text, fontWeight:500 }}>{v}</div>
                </div>
              ))}
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:18 }}>
              <div style={{ background:"#090d18", borderRadius:10, padding:16 }}>
                <div style={{ fontSize:12, color:C.green, fontWeight:700, marginBottom:12 }}>EARNINGS</div>
                {[["Basic Salary",s.basic],["HRA (40%)",s.hra],["DA (10%)",s.da],["TA (5%)",s.ta]].map(([l,v])=>(
                  <div key={l} style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <span style={{ fontSize:13, color:"#94a3b8" }}>{l}</span><span style={{ fontSize:13, color:C.text }}>₹{v.toLocaleString("en-IN")}</span>
                  </div>
                ))}
                <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:8, marginTop:8, display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontWeight:600, color:C.text, fontSize:13 }}>Gross</span>
                  <span style={{ fontWeight:700, color:C.green }}>₹{s.gross.toLocaleString("en-IN")}</span>
                </div>
              </div>
              <div style={{ background:"#090d18", borderRadius:10, padding:16 }}>
                <div style={{ fontSize:12, color:C.red, fontWeight:700, marginBottom:12 }}>DEDUCTIONS</div>
                {[["PF (12%)",s.pf],["ESI (0.75%)",s.esi],["Income Tax (5%)",s.tax],["LOP / Absent",s.deduction]].map(([l,v])=>(
                  <div key={l} style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                    <span style={{ fontSize:13, color:"#94a3b8" }}>{l}</span><span style={{ fontSize:13, color:C.text }}>₹{v.toLocaleString("en-IN")}</span>
                  </div>
                ))}
                <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:8, marginTop:8, display:"flex", justifyContent:"space-between" }}>
                  <span style={{ fontWeight:600, color:C.text, fontSize:13 }}>Total</span>
                  <span style={{ fontWeight:700, color:C.red }}>₹{(s.pf+s.esi+s.tax+s.deduction).toLocaleString("en-IN")}</span>
                </div>
              </div>
            </div>

            <div style={{ background:"linear-gradient(135deg,#1a2744,#1d4ed822)", border:`1px solid ${C.border2}`, borderRadius:12, padding:"18px 22px", display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
              <span style={{ fontSize:16, fontWeight:600, color:C.text }}>NET TAKE HOME</span>
              <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:28, fontWeight:800, color:"#60a5fa" }}>₹{s.net.toLocaleString("en-IN")}</span>
            </div>
            <div style={{ fontSize:11, color:C.muted, textAlign:"center", marginBottom:16 }}>This is a computer-generated payslip and does not require a signature.</div>
            <button style={{ ...S.ghost, width:"100%", justifyContent:"center", display:"flex" }} onClick={()=>setPayslipEmp(null)}>Close</button>
          </Modal>
        );
      })()}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  PROJECT MODULE
// ══════════════════════════════════════════════════════════════
function ProjectModule({ projects, setProjects, departments, employees, user }) {
  const [modal,setModal]=useState(false);
  const [editing,setEditing]=useState(null);
  const [form,setForm]=useState({});
  const [filter,setFilter]=useState("all");
  const isAdmin=user.role==="admin";
  const STATUS_COLORS={ Planning:C.amber,"In Progress":C.accent,Completed:C.green,"On Hold":C.red };

  const openAdd  = ()=>{ setEditing(null); setForm({ name:"",deptId:departments[0]?.id||"",lead:"",deadline:today,status:"Planning",progress:0 }); setModal(true); };
  const openEdit = p=>{ setEditing(p); setForm({...p}); setModal(true); };

  const save = ()=>{
    if(!form.name) return;
    if(editing) setProjects(p=>p.map(x=>x.id===editing.id?{...x,...form,deptId:+form.deptId,progress:+form.progress}:x));
    else        setProjects(p=>[...p,{...form,id:Date.now(),deptId:+form.deptId,progress:+form.progress}]);
    setModal(false);
  };

  const filtered = filter==="all" ? projects : projects.filter(p=>p.status===filter);
  const getDept  = id=>departments.find(d=>d.id===id)?.name||"—";

  return (
    <div>
      <SectionHeader title="Project Management" sub={`${projects.length} total projects`}>
        <select style={{ ...S.select, width:160 }} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">All Status</option>
          {Object.keys(STATUS_COLORS).map(s=><option key={s}>{s}</option>)}
        </select>
        {isAdmin && <button style={S.btn()} onClick={openAdd}><I n="plus" size={15}/>New Project</button>}
      </SectionHeader>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
        {Object.entries(STATUS_COLORS).map(([st,col])=>(
          <div key={st} style={{ ...S.card, textAlign:"center", cursor:"pointer", borderTop:`3px solid ${col}`, opacity:filter!=="all"&&filter!==st?.7:1 }} onClick={()=>setFilter(f=>f===st?"all":st)}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:26, fontWeight:800, color:col }}>{projects.filter(p=>p.status===st).length}</div>
            <div style={{ fontSize:12, color:C.muted, marginTop:4 }}>{st}</div>
          </div>
        ))}
      </div>

      <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
        {filtered.map(proj=>{
          const col=STATUS_COLORS[proj.status]||C.muted;
          const daysLeft=Math.ceil((new Date(proj.deadline)-new Date())/86400000);
          return (
            <div key={proj.id} style={{ ...S.card, display:"flex", gap:20, alignItems:"center" }}>
              <div style={{ width:4, alignSelf:"stretch", background:col, borderRadius:4, flexShrink:0 }}/>
              <div style={{ flex:1 }}>
                <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:8 }}>
                  <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:16, fontWeight:700, color:C.text }}>{proj.name}</div>
                  <span style={S.badge(col)}>{proj.status}</span>
                </div>
                <div style={{ display:"flex", gap:20, color:C.muted, fontSize:13, marginBottom:12, flexWrap:"wrap" }}>
                  <span>🏢 {getDept(proj.deptId)}</span>
                  <span>👤 {proj.lead}</span>
                  <span>📅 Deadline: {proj.deadline}</span>
                  <span style={{ color:daysLeft<0?C.red:daysLeft<30?C.amber:C.muted }}>
                    {daysLeft<0?`${Math.abs(daysLeft)}d overdue`:proj.status==="Completed"?"✅ Done":`${daysLeft}d left`}
                  </span>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:12 }}>
                  <div style={{ flex:1 }}><ProgressBar value={proj.progress} color={col}/></div>
                  <span style={{ fontSize:13, fontWeight:700, color:col, minWidth:36 }}>{proj.progress}%</span>
                </div>
              </div>
              {isAdmin && <div style={{ display:"flex", gap:6, flexShrink:0 }}>
                <button style={{ ...S.ghost, padding:"7px 12px", border:"none" }} onClick={()=>openEdit(proj)}><I n="edit" size={14} c={C.amber}/></button>
                <button style={{ ...S.ghost, padding:"7px 12px", border:"none" }} onClick={()=>{ if(window.confirm("Delete?")) setProjects(p=>p.filter(x=>x.id!==proj.id)); }}><I n="trash" size={14} c={C.red}/></button>
              </div>}
            </div>
          );
        })}
        {filtered.length===0 && <div style={{ ...S.card, textAlign:"center", color:C.muted, padding:"40px 0" }}>No projects with this status</div>}
      </div>

      {modal && (
        <Modal title={editing?"Edit Project":"New Project"} onClose={()=>setModal(false)}>
          <FormRow cols={1}><Field label="Project Name" span={1}><input style={S.input} value={form.name||""} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></Field></FormRow>
          <FormRow>
            <Field label="Department">
              <select style={S.select} value={form.deptId||""} onChange={e=>setForm(f=>({...f,deptId:e.target.value}))}>
                {departments.map(d=><option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </Field>
            <Field label="Project Lead"><input style={S.input} value={form.lead||""} onChange={e=>setForm(f=>({...f,lead:e.target.value}))}/></Field>
          </FormRow>
          <FormRow>
            <Field label="Deadline"><input style={S.input} type="date" value={form.deadline||today} onChange={e=>setForm(f=>({...f,deadline:e.target.value}))}/></Field>
            <Field label="Status">
              <select style={S.select} value={form.status||"Planning"} onChange={e=>setForm(f=>({...f,status:e.target.value}))}>
                {Object.keys(STATUS_COLORS).map(s=><option key={s}>{s}</option>)}
              </select>
            </Field>
          </FormRow>
          <Field label={`Progress: ${form.progress||0}%`}>
            <input type="range" min={0} max={100} value={form.progress||0} onChange={e=>setForm(f=>({...f,progress:+e.target.value}))} style={{ width:"100%", accentColor:C.accent, marginBottom:24 }}/>
          </Field>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={S.ghost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn()} onClick={save}>Save Project</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  LEAVE MODULE
// ══════════════════════════════════════════════════════════════
function LeaveModule({ leaves, setLeaves, employees, user }) {
  const [modal,setModal]=useState(false);
  const [form,setForm]=useState({ type:"Casual", from:today, to:today, reason:"" });
  const [filter,setFilter]=useState("all");
  const isAdmin=user.role==="admin";

  const getEmp = id=>employees.find(e=>e.id===id);
  const calcDays = (f,t)=>Math.max(1,Math.ceil((new Date(t)-new Date(f))/86400000)+1);

  const viewable = isAdmin ? leaves : leaves.filter(l=>l.employeeId===user.empId);
  const filtered = filter==="all" ? viewable : viewable.filter(l=>l.status===filter);

  const applyLeave = ()=>{
    if(!form.from||!form.to||!form.reason) return;
    const newLeave = { id:Date.now(), employeeId:user.empId, type:form.type, from:form.from, to:form.to, days:calcDays(form.from,form.to), reason:form.reason, status:"Pending", appliedOn:today };
    setLeaves(p=>[...p,newLeave]);
    setModal(false);
    setForm({ type:"Casual", from:today, to:today, reason:"" });
  };

  const updateStatus = (id,status)=>setLeaves(p=>p.map(l=>l.id===id?{...l,status}:l));

  const STATUS_COLORS={ Pending:C.amber, Approved:C.green, Rejected:C.red };
  const LEAVE_TYPES=["Casual","Medical","Earned","Maternity","Paternity","Study"];

  // Leave balance summary (per employee if admin, own if employee)
  const myLeaves = leaves.filter(l=>l.employeeId===user.empId&&l.status==="Approved");
  const usedDays = { Casual:0, Medical:0, Earned:0 };
  myLeaves.forEach(l=>{ if(usedDays[l.type]!==undefined) usedDays[l.type]+=l.days; });

  return (
    <div>
      <SectionHeader title="Leave Management" sub={isAdmin?`${leaves.filter(l=>l.status==="Pending").length} pending approvals`:"Apply and track your leaves"}>
        <select style={{ ...S.select, width:160 }} value={filter} onChange={e=>setFilter(e.target.value)}>
          <option value="all">All Status</option>
          {Object.keys(STATUS_COLORS).map(s=><option key={s}>{s}</option>)}
        </select>
        {!isAdmin && <button style={S.btn()} onClick={()=>setModal(true)}><I n="plus" size={15}/>Apply Leave</button>}
      </SectionHeader>

      {/* Leave Balance Cards (employee view) */}
      {!isAdmin && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
          {[["Casual",12,usedDays.Casual],[`Medical`,8,usedDays.Medical],[`Earned`,15,usedDays.Earned]].map(([t,total,used])=>(
            <div key={t} style={{ ...S.card }}>
              <div style={{ fontSize:12, color:C.muted, fontWeight:700, textTransform:"uppercase", letterSpacing:1, marginBottom:10 }}>{t} Leave</div>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                <span style={{ fontSize:13, color:C.muted }}>Used: <b style={{ color:C.text }}>{used}</b></span>
                <span style={{ fontSize:13, color:C.muted }}>Balance: <b style={{ color:C.green }}>{total-used}</b></span>
              </div>
              <ProgressBar value={(used/total)*100} color={used/total>0.8?C.red:C.accent}/>
              <div style={{ fontSize:11, color:C.muted, marginTop:6 }}>{total} days / year</div>
            </div>
          ))}
        </div>
      )}

      {/* Leave Table */}
      <div style={S.card}>
        <table style={S.table}>
          <thead><tr>{[isAdmin?"Employee":"","Leave Type","From","To","Days","Reason","Applied On","Status",isAdmin?"Actions":""].filter(Boolean).map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
          <tbody>
            {filtered.map(l=>{
              const emp=getEmp(l.employeeId);
              const col=STATUS_COLORS[l.status]||C.muted;
              return (
                <tr key={l.id} onMouseEnter={e=>e.currentTarget.style.background="#090d18"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  {isAdmin && <td style={S.td}>{emp?<div style={{ display:"flex", alignItems:"center", gap:8 }}><Avatar name={emp.name} size={30}/><span style={{ fontWeight:500, color:C.text }}>{emp.name}</span></div>:"—"}</td>}
                  <td style={S.td}><span style={S.badge(C.purple)}>{l.type}</span></td>
                  <td style={S.td}>{l.from}</td>
                  <td style={S.td}>{l.to}</td>
                  <td style={S.td}><span style={{ fontWeight:700, color:C.accent }}>{l.days}d</span></td>
                  <td style={S.td}><span style={{ color:C.muted }}>{l.reason}</span></td>
                  <td style={S.td}>{l.appliedOn}</td>
                  <td style={S.td}><span style={S.badge(col)}>{l.status}</span></td>
                  {isAdmin && (
                    <td style={S.td}>
                      {l.status==="Pending" ? (
                        <div style={{ display:"flex", gap:6 }}>
                          <button style={{ ...S.btn(C.green), padding:"5px 12px", fontSize:12 }} onClick={()=>updateStatus(l.id,"Approved")}><I n="check" size={13}/>Approve</button>
                          <button style={{ ...S.btn(C.red),   padding:"5px 12px", fontSize:12 }} onClick={()=>updateStatus(l.id,"Rejected")}><I n="x"     size={13}/>Reject</button>
                        </div>
                      ) : <span style={{ color:C.muted, fontSize:12 }}>—</span>}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length===0 && <div style={{ textAlign:"center", padding:"36px 0", color:C.muted }}>No leave records</div>}
      </div>

      {/* Apply Leave Modal */}
      {modal && (
        <Modal title="Apply for Leave" onClose={()=>setModal(false)} width={440}>
          <Field label="Leave Type">
            <select style={{ ...S.select, marginBottom:16 }} value={form.type} onChange={e=>setForm(f=>({...f,type:e.target.value}))}>
              {LEAVE_TYPES.map(t=><option key={t}>{t}</option>)}
            </select>
          </Field>
          <FormRow>
            <Field label="From Date"><input style={S.input} type="date" value={form.from} min={today} onChange={e=>setForm(f=>({...f,from:e.target.value}))}/></Field>
            <Field label="To Date"><input style={S.input} type="date" value={form.to} min={form.from||today} onChange={e=>setForm(f=>({...f,to:e.target.value}))}/></Field>
          </FormRow>
          <div style={{ marginBottom:16 }}>
            <label style={S.label}>Duration</label>
            <div style={{ ...S.card, padding:"10px 14px", fontSize:14, color:C.accent, fontWeight:700 }}>{calcDays(form.from,form.to)} day{calcDays(form.from,form.to)>1?"s":""}</div>
          </div>
          <Field label="Reason for Leave">
            <textarea style={{ ...S.input, minHeight:80, resize:"vertical", marginBottom:20 }} value={form.reason} onChange={e=>setForm(f=>({...f,reason:e.target.value}))} placeholder="Briefly describe your reason..."/>
          </Field>
          <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
            <button style={S.ghost} onClick={()=>setModal(false)}>Cancel</button>
            <button style={S.btn()} onClick={applyLeave}>Submit Application</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  REPORTS MODULE
// ══════════════════════════════════════════════════════════════
function ReportsModule({ employees, departments, attendance, projects, leaves }) {
  const [tab,setTab]=useState("overview");

  const totalSalary=employees.reduce((s,e)=>s+(+e.salary),0);
  const todayAtt=attendance.filter(a=>a.date===today);
  const attRate=todayAtt.length?((todayAtt.filter(a=>a.status==="Present").length/employees.length)*100).toFixed(1):0;

  const deptStats=departments.map(d=>{
    const emps=employees.filter(e=>e.deptId===d.id);
    const sal=emps.reduce((s,e)=>s+(+e.salary),0);
    const avgSal=emps.length?sal/emps.length:0;
    return { name:d.name, employees:emps.length, totalSalary:sal, avgSalary:Math.round(avgSal), budget:d.budget, utilization:Math.round((sal/d.budget)*100) };
  });

  const salaryRanges=[
    { range:"< 50K",    count:employees.filter(e=>e.salary<50000).length },
    { range:"50K–70K",  count:employees.filter(e=>e.salary>=50000&&e.salary<70000).length },
    { range:"70K–90K",  count:employees.filter(e=>e.salary>=70000&&e.salary<90000).length },
    { range:"> 90K",    count:employees.filter(e=>e.salary>=90000).length },
  ];

  const exportCSV = ()=>{
    const rows=[["Name","Email","Department","Role","Salary","Status","Join Date"],...employees.map(e=>[e.name,e.email,departments.find(d=>d.id===e.deptId)?.name||"",e.role,e.salary,e.status,e.joinDate])];
    const csv=rows.map(r=>r.join(",")).join("\n");
    const blob=new Blob([csv],{type:"text/csv"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a"); a.href=url; a.download="employees_report.csv"; a.click();
  };

  const TABS=[["overview","Overview"],["dept","Department Analysis"],["salary","Salary Distribution"]];

  return (
    <div>
      <SectionHeader title="Reports & Analytics" sub="Data-driven insights">
        <button style={S.btn(C.green)} onClick={exportCSV}><I n="download" size={14}/>Export CSV</button>
      </SectionHeader>

      {/* Tab Navigation */}
      <div style={{ display:"flex", gap:4, marginBottom:22, background:C.card, padding:4, borderRadius:11, width:"fit-content", border:`1px solid ${C.border}` }}>
        {TABS.map(([id,label])=>(
          <button key={id} onClick={()=>setTab(id)} style={{ padding:"8px 18px", borderRadius:9, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", background:tab===id?"#3b82f6":"transparent", color:tab===id?"#fff":C.muted, transition:"all .15s" }}>{label}</button>
        ))}
      </div>

      {tab==="overview" && (
        <div>
          {/* KPI Grid */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:16, marginBottom:22 }}>
            {[[`₹${(totalSalary/100000).toFixed(1)}L`,"Monthly Payroll","salary",C.accent],[`${attRate}%`,"Attendance Rate","calendar",C.green],[`${leaves.filter(l=>l.status==="Pending").length}`,"Pending Leaves","leave",C.amber],[`${projects.filter(p=>p.status==="Completed").length}/${projects.length}`,"Projects Done","project",C.purple]].map(([v,l,ic,col])=>(
              <StatCard key={l} label={l} value={v} icon={ic} color={col}/>
            ))}
          </div>

          {/* Charts */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18 }}>
            <div style={S.card}>
              <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>EMPLOYEES PER DEPARTMENT</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={deptStats}>
                  <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
                  <Bar dataKey="employees" fill={C.accent} radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={S.card}>
              <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>SALARY DISTRIBUTION</div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={salaryRanges}>
                  <XAxis dataKey="range" tick={{ fill:C.muted, fontSize:12 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                  <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }}/>
                  <Bar dataKey="count" fill={C.purple} radius={[6,6,0,0]}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {tab==="dept" && (
        <div style={S.card}>
          <table style={S.table}>
            <thead><tr>{["Department","Head","Employees","Total Salary","Avg Salary","Budget","Utilization"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
            <tbody>
              {deptStats.map(d=>(
                <tr key={d.name} onMouseEnter={e=>e.currentTarget.style.background="#090d18"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={S.td}><span style={{ fontWeight:600, color:C.text }}>{d.name}</span></td>
                  <td style={S.td}>{departments.find(x=>x.name===d.name)?.head||"—"}</td>
                  <td style={S.td}><span style={{ fontWeight:700, color:C.accent }}>{d.employees}</span></td>
                  <td style={S.td}>₹{d.totalSalary.toLocaleString("en-IN")}</td>
                  <td style={S.td}>₹{d.avgSalary.toLocaleString("en-IN")}</td>
                  <td style={S.td}>₹{d.budget.toLocaleString("en-IN")}</td>
                  <td style={S.td}>
                    <div style={{ display:"flex", alignItems:"center", gap:10 }}>
                      <ProgressBar value={Math.min(d.utilization,100)} color={d.utilization>90?C.red:d.utilization>70?C.amber:C.green} height={6}/>
                      <span style={{ fontSize:12, fontWeight:700, color:d.utilization>90?C.red:d.utilization>70?C.amber:C.green, minWidth:38 }}>{d.utilization}%</span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab==="salary" && (
        <div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:18, marginBottom:18 }}>
            <div style={S.card}>
              <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>SALARY BREAKDOWN BY DEPT (₹K)</div>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={deptStats}>
                  <XAxis dataKey="name" tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false}/>
                  <YAxis tick={{ fill:C.muted, fontSize:11 }} axisLine={false} tickLine={false} tickFormatter={v=>`${v/1000}K`}/>
                  <Tooltip contentStyle={{ background:C.card, border:`1px solid ${C.border}`, borderRadius:9, color:C.text }} formatter={v=>`₹${v.toLocaleString("en-IN")}`}/>
                  <Bar dataKey="totalSalary" name="Total Salary" fill={C.accent} radius={[6,6,0,0]}/>
                  <Bar dataKey="avgSalary" name="Avg Salary" fill={C.purple} radius={[6,6,0,0]}/>
                  <Legend wrapperStyle={{ color:C.muted, fontSize:12 }}/>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div style={S.card}>
              <div style={{ fontSize:12, fontWeight:700, color:C.muted, letterSpacing:1, textTransform:"uppercase", marginBottom:16 }}>INDIVIDUAL SALARY RANKING</div>
              <div style={{ display:"flex", flexDirection:"column", gap:10, maxHeight:280, overflowY:"auto" }}>
                {[...employees].sort((a,b)=>(+b.salary)-(+a.salary)).map((emp,i)=>(
                  <div key={emp.id} style={{ display:"flex", alignItems:"center", gap:12 }}>
                    <div style={{ fontSize:13, fontWeight:700, color:i<3?C.amber:C.muted, minWidth:22 }}>#{i+1}</div>
                    <Avatar name={emp.name} size={30}/>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, color:C.text, fontWeight:600 }}>{emp.name}</div>
                      <ProgressBar value={(+emp.salary/Math.max(...employees.map(e=>+e.salary)))*100} color={C.accent} height={5}/>
                    </div>
                    <span style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:14, fontWeight:700, color:C.accent }}>₹{(+emp.salary).toLocaleString("en-IN")}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  SETTINGS MODULE
// ══════════════════════════════════════════════════════════════
function SettingsModule({ user, employees, setEmployees }) {
  const emp=employees.find(e=>e.id===user.empId);
  const [form,setForm]=useState(emp ? { name:emp.name, email:emp.email, phone:emp.phone||"", role:emp.role } : { name:user.name, email:user.email, phone:"", role:"Administrator" });
  const [saved,setSaved]=useState(false);
  const [tab,setTab]=useState("profile");

  const save=()=>{
    if(emp) setEmployees(p=>p.map(e=>e.id===emp.id?{...e,...form}:e));
    setSaved(true);
    setTimeout(()=>setSaved(false),2500);
  };

  return (
    <div>
      <SectionHeader title="Settings" sub="Manage your profile and preferences"/>

      <div style={{ display:"flex", gap:4, marginBottom:24, background:C.card, padding:4, borderRadius:11, width:"fit-content", border:`1px solid ${C.border}` }}>
        {[["profile","Profile"],["security","Security"],["system","System Info"]].map(([id,l])=>(
          <button key={id} onClick={()=>setTab(id)} style={{ padding:"8px 18px", borderRadius:9, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", background:tab===id?"#3b82f6":"transparent", color:tab===id?"#fff":C.muted, transition:"all .15s" }}>{l}</button>
        ))}
      </div>

      {tab==="profile" && (
        <div style={{ display:"grid", gridTemplateColumns:"280px 1fr", gap:20 }}>
          {/* Profile Card */}
          <div style={S.card}>
            <div style={{ textAlign:"center", marginBottom:20 }}>
              <div style={{ display:"flex", justifyContent:"center", marginBottom:14 }}><Avatar name={user.name} size={80}/></div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:18, fontWeight:700, color:C.text }}>{user.name}</div>
              <div style={{ color:C.muted, fontSize:13, marginTop:4 }}>{user.role==="admin"?"Administrator":form.role}</div>
              <span style={{ ...S.badge(user.role==="admin"?C.accent:C.purple), marginTop:10, display:"inline-block" }}>{user.role==="admin"?"👑 Admin":"👤 Employee"}</span>
            </div>
            <div style={{ borderTop:`1px solid ${C.border}`, paddingTop:16 }}>
              {emp && [["Employee ID",`EMP-${String(emp.id).padStart(4,"0")}`],["Department",emp.deptId],["Join Date",emp.joinDate]].map(([k,v])=>(
                <div key={k} style={{ display:"flex", justifyContent:"space-between", marginBottom:10, fontSize:13 }}>
                  <span style={{ color:C.muted }}>{k}</span><span style={{ color:C.text, fontWeight:500 }}>{v}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Edit Form */}
          <div style={S.card}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:16, fontWeight:700, color:C.text, marginBottom:20 }}>Edit Profile</div>
            <FormRow>
              <Field label="Full Name"><input style={S.input} value={form.name} onChange={e=>setForm(f=>({...f,name:e.target.value}))}/></Field>
              <Field label="Email"><input style={S.input} type="email" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))}/></Field>
            </FormRow>
            <FormRow>
              <Field label="Phone Number"><input style={S.input} value={form.phone} onChange={e=>setForm(f=>({...f,phone:e.target.value}))}/></Field>
              <Field label="Designation"><input style={S.input} value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value}))} disabled={user.role==="admin"}/></Field>
            </FormRow>
            <div style={{ display:"flex", gap:12, alignItems:"center", marginTop:8 }}>
              <button style={S.btn()} onClick={save}>Save Changes</button>
              {saved && <span style={{ color:C.green, fontSize:14, fontWeight:600 }}>✓ Saved successfully!</span>}
            </div>
          </div>
        </div>
      )}

      {tab==="security" && (
        <div style={{ maxWidth:500 }}>
          <div style={S.card}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:16, fontWeight:700, color:C.text, marginBottom:20 }}>Change Password</div>
            <Field label="Current Password"><input style={{ ...S.input, marginBottom:16 }} type="password" placeholder="••••••••"/></Field>
            <Field label="New Password"><input style={{ ...S.input, marginBottom:16 }} type="password" placeholder="••••••••"/></Field>
            <Field label="Confirm New Password"><input style={{ ...S.input, marginBottom:20 }} type="password" placeholder="••••••••"/></Field>
            <button style={S.btn()}>Update Password</button>
          </div>
        </div>
      )}

      {tab==="system" && (
        <div style={{ maxWidth:600 }}>
          <div style={S.card}>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:16, fontWeight:700, color:C.text, marginBottom:20 }}>System Information</div>
            {[["System","ECMS - Enterprise Company Management System"],["Version","v2.0.0"],["Build Date","2025"],["Tech Stack","React.js + Recharts"],["Database","MySQL (via Flask Backend)"],["Deployed By","Admin"],["Modules","8 (Dashboard, Employees, Departments, Attendance, Salary, Projects, Leave, Reports)"]].map(([k,v])=>(
              <div key={k} style={{ display:"flex", gap:20, padding:"12px 0", borderBottom:`1px solid ${C.border}`, fontSize:14 }}>
                <span style={{ color:C.muted, minWidth:140 }}>{k}</span>
                <span style={{ color:C.text, fontWeight:500 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════
//  ROOT APP
// ══════════════════════════════════════════════════════════════
export default function App() {
  const [user,setUser]           = useState(null);
  const [page,setPage]           = useState("dashboard");
  const [employees,setEmployees] = useState([]);
  const [departments,setDepts]   = useState([]);
  const [attendance,setAtten]    = useState([]);
  const [projects,setProjects]   = useState([]);
  const [leaves,setLeaves]       = useState([]);
  const [notifs,setNotifs]       = useState(INIT_NOTIFICATIONS);
  const [showNotifs,setShowNotifs]=useState(false);

  useEffect(() => {
    if (!user) return;
    const API_URL = import.meta.env.VITE_API_URL || "";
    Promise.all([
      fetch(`${API_URL}/api/employees`).then(r=>r.json()).then(d=>d.map(e=>({...e, deptId: e.dept_id, joinDate: e.join_date}))),
      fetch(`${API_URL}/api/departments`).then(r=>r.json()),
      fetch(`${API_URL}/api/attendance?date=${today}`).then(r=>r.json()).then(d=>d.map(a=>({...a, employeeId: a.employee_id}))),
      fetch(`${API_URL}/api/projects`).then(r=>r.json()).then(d=>d.map(p=>({...p, deptId: p.dept_id}))),
      fetch(`${API_URL}/api/leaves`).then(r=>r.json()).then(d=>d.map(l=>({...l, employeeId: l.employee_id, type: l.leave_type, from: l.from_date, to: l.to_date, appliedOn: l.applied_on})))
    ]).then(([emp, dep, att, proj, lev]) => {
      setEmployees(emp);
      setDepts(dep);
      setAtten(att);
      setProjects(proj);
      setLeaves(lev);
    }).catch(err => console.error("Data load error", err));
  }, [user]);

  if(!user) return <LoginPage onLogin={u=>{setUser(u);setPage("dashboard");}}/>;

  const unread=notifs.filter(n=>!n.read).length;

  const NAV=[
    { id:"dashboard",  label:"Dashboard",   icon:"dashboard" },
    { id:"employees",  label:"Employees",   icon:"users"     },
    { id:"departments",label:"Departments", icon:"dept"      },
    { id:"attendance", label:"Attendance",  icon:"calendar"  },
    { id:"salary",     label:"Salary",      icon:"salary"    },
    { id:"projects",   label:"Projects",    icon:"project"   },
    { id:"leaves",     label:"Leave",       icon:"leave"     },
    { id:"reports",    label:"Reports",     icon:"reports",  admin:true },
    { id:"settings",   label:"Settings",    icon:"settings"  },
  ].filter(n=>!n.admin||user.role==="admin");

  const PAGE_TITLES={ dashboard:"Dashboard", employees:"Employees", departments:"Departments", attendance:"Attendance", salary:"Salary Management", projects:"Projects", leaves:"Leave Management", reports:"Reports & Analytics", settings:"Settings" };

  return (
    <div style={S.app}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Space+Grotesk:wght@600;700;800&display=swap" rel="stylesheet"/>

      {/* ── SIDEBAR ── */}
      <div style={S.sidebar}>
        <div style={{ padding:"20px 18px", borderBottom:`1px solid ${C.border}` }}>
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ background:"linear-gradient(135deg,#3b82f6,#2563eb)", borderRadius:11, padding:"9px 10px", boxShadow:"0 0 20px #3b82f633" }}><I n="dashboard" size={19} c="#fff"/></div>
            <div>
              <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontSize:18, fontWeight:800, color:C.text, letterSpacing:-0.5 }}>ECMS</div>
              <div style={{ fontSize:10, color:C.muted, letterSpacing:1.5, textTransform:"uppercase" }}>Enterprise</div>
            </div>
          </div>
        </div>

        <div style={{ flex:1, overflowY:"auto", padding:"10px 0" }}>
          {NAV.map(n=>(
            <div key={n.id} style={S.navItem(page===n.id)} onClick={()=>setPage(n.id)}>
              <I n={n.icon} size={16} c={page===n.id?"#60a5fa":"#475569"}/>
              {n.label}
              {n.id==="leaves" && leaves.filter(l=>l.status==="Pending").length>0 && user.role==="admin" &&
                <span style={{ marginLeft:"auto", background:C.amber+"33", color:C.amber, fontSize:11, fontWeight:700, borderRadius:10, padding:"1px 7px" }}>{leaves.filter(l=>l.status==="Pending").length}</span>
              }
            </div>
          ))}
        </div>

        <div style={{ borderTop:`1px solid ${C.border}`, padding:"14px 10px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, padding:"10px 10px", marginBottom:6, background:"#090d18", borderRadius:10 }}>
            <Avatar name={user.name} size={36}/>
            <div style={{ flex:1, minWidth:0 }}>
              <div style={{ fontSize:13, fontWeight:600, color:C.text, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{user.name}</div>
              <div style={{ fontSize:11, color:C.muted }}>{user.role==="admin"?"Administrator":"Employee"}</div>
            </div>
          </div>
          <div style={S.navItem(false)} onClick={()=>setUser(null)}>
            <I n="logout" size={15} c={C.red}/><span style={{ color:C.red }}>Sign Out</span>
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={S.main}>
        {/* Header */}
        <div style={S.header}>
          <div>
            <div style={{ fontFamily:"'Space Grotesk',sans-serif", fontWeight:700, fontSize:17, color:C.text }}>{PAGE_TITLES[page]}</div>
            <div style={{ fontSize:12, color:C.muted }}>ECMS · {new Date().toLocaleDateString("en-IN")}</div>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <span style={S.badge(user.role==="admin"?C.accent:C.purple)}>{user.role==="admin"?"👑 Admin":"👤 Employee"}</span>

            {/* Notification Bell */}
            <div style={{ position:"relative" }}>
              <button style={{ ...S.ghost, padding:"8px 12px", position:"relative" }} onClick={()=>setShowNotifs(s=>!s)}>
                <I n="bell" size={17}/>
                {unread>0 && <span style={{ position:"absolute", top:4, right:4, width:8, height:8, background:C.red, borderRadius:"50%", border:`2px solid ${C.surface}` }}/>}
              </button>

              {showNotifs && (
                <div style={{ position:"absolute", right:0, top:"110%", width:320, background:C.card, border:`1px solid ${C.border2}`, borderRadius:14, zIndex:500, boxShadow:"0 20px 60px #000a" }}>
                  <div style={{ padding:"14px 16px", borderBottom:`1px solid ${C.border}`, display:"flex", justifyContent:"space-between", alignItems:"center" }}>
                    <span style={{ fontWeight:700, color:C.text, fontSize:14 }}>Notifications</span>
                    <button style={{ ...S.ghost, fontSize:12, padding:"3px 8px", border:"none" }} onClick={()=>setNotifs(p=>p.map(n=>({...n,read:true})))}>Mark all read</button>
                  </div>
                  <div style={{ maxHeight:280, overflowY:"auto" }}>
                    {notifs.map(n=>(
                      <div key={n.id} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,read:true}:x))} style={{ padding:"12px 16px", borderBottom:`1px solid ${C.border}`, cursor:"pointer", background:n.read?"transparent":"#3b82f60a" }}>
                        <div style={{ fontSize:13, color:n.read?C.muted:C.text }}>{n.msg}</div>
                        <div style={{ fontSize:11, color:C.muted, marginTop:3 }}>{n.time}</div>
                        {!n.read && <div style={{ width:6, height:6, borderRadius:"50%", background:C.accent, position:"absolute", right:16, top:"50%", transform:"translateY(-50%)" }}/>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div style={S.content}>
          {page==="dashboard"   && <Dashboard   employees={employees} departments={departments} attendance={attendance} projects={projects} leaves={leaves} user={user}/>}
          {page==="employees"   && <EmployeeModule employees={employees} setEmployees={setEmployees} departments={departments} user={user}/>}
          {page==="departments" && <DepartmentModule departments={departments} setDepartments={setDepts} employees={employees} user={user}/>}
          {page==="attendance"  && <AttendanceModule employees={employees} attendance={attendance} setAttendance={setAtten} departments={departments} user={user}/>}
          {page==="salary"      && <SalaryModule employees={employees} departments={departments} attendance={attendance} user={user}/>}
          {page==="projects"    && <ProjectModule projects={projects} setProjects={setProjects} departments={departments} employees={employees} user={user}/>}
          {page==="leaves"      && <LeaveModule leaves={leaves} setLeaves={setLeaves} employees={employees} user={user}/>}
          {page==="reports"     && <ReportsModule employees={employees} departments={departments} attendance={attendance} projects={projects} leaves={leaves}/>}
          {page==="settings"    && <SettingsModule user={user} employees={employees} setEmployees={setEmployees}/>}
        </div>
      </div>

      {/* Click outside to close notifications */}
      {showNotifs && <div style={{ position:"fixed", inset:0, zIndex:499 }} onClick={()=>setShowNotifs(false)}/>}
    </div>
  );
}
