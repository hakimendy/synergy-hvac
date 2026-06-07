// ╔══════════════════════════════════════════════════════════════════╗
// ║  SYNERGY HVAC — Full Platform with Supabase Auth                 ║
// ║  Drop this file into src/App.jsx in a Vite React project         ║
// ║                                                                  ║
// ║  SETUP (one-time):                                               ║
// ║    npm install @supabase/supabase-js                             ║
// ║                                                                  ║
// ║  Then replace the two values below with your Supabase project:   ║
// ║    SUPABASE_URL  → Settings → API → Project URL                  ║
// ║    SUPABASE_ANON → Settings → API → anon public key              ║
// ║                                                                  ║
// ║  Run this SQL in Supabase → SQL Editor once:                     ║
// ║  ┌─────────────────────────────────────────────────────────┐     ║
// ║  │ create table profiles (                                  │     ║
// ║  │   id uuid references auth.users primary key,            │     ║
// ║  │   full_name text,                                        │     ║
// ║  │   role text check(role in('customer','technician','admin'│     ║
// ║  │   phone text default '',                                 │     ║
// ║  │   created_at timestamptz default now()                   │     ║
// ║  │ );                                                       │     ║
// ║  │ alter table profiles enable row level security;          │     ║
// ║  │ create policy "Users manage own profile"                 │     ║
// ║  │   on profiles for all using (auth.uid() = id);           │     ║
// ║  └─────────────────────────────────────────────────────────┘     ║
// ╚══════════════════════════════════════════════════════════════════╝

import { useState, useEffect, useRef, createContext, useContext } from "react";
import { createClient } from '@supabase/supabase-js';

// ─── SUPABASE CONFIG ──────────────────────────────────────────────────────────
const SUPABASE_URL  = "https://nerkwjzcvniammhxcndm.supabase.co";   // ← replace
const SUPABASE_ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5lcmt3anpjdm5pYW1taHhjbmRtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA4MDQxMzgsImV4cCI6MjA5NjM4MDEzOH0.hWDf47NMxL3XHt0kymEuo7SLO-vzYnyFDeOfnJdhNE4";                      // ← replace

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON);

// Demo mode flag — set to true so the artifact works without real Supabase creds
const DEMO_MODE = false;

// ─── AUTH CONTEXT ──────────────────────────────────────────────────────────────
const AuthCtx = createContext(null);
const useAuth = () => useContext(AuthCtx);

// ─── RESPONSIVE HOOK ──────────────────────────────────────────────────────────
function useBreakpoint() {
  const [bp, setBp] = useState(() => {
    const w = typeof window !== "undefined" ? window.innerWidth : 1200;
    return w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop";
  });
  useEffect(() => {
    const fn = () => {
      const w = window.innerWidth;
      setBp(w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop");
    };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);
  return { bp, isMobile: bp === "mobile", isTablet: bp === "tablet", isDesktop: bp === "desktop" };
}

// ─── DESIGN TOKENS ────────────────────────────────────────────────────────────
const C = {
  primary:"#0F172A", secondary:"#2563EB", accent:"#06B6D4",
  success:"#10B981", warning:"#F59E0B", danger:"#EF4444",
  surface:"#1E293B", surfaceLight:"#334155", border:"#334155",
  text:"#F8FAFC", textMuted:"#94A3B8", textDim:"#64748B",
};

// ─── GLOBAL CSS ───────────────────────────────────────────────────────────────
const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
  *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
  :root{
    --primary:#0F172A;--secondary:#2563EB;--accent:#06B6D4;
    --success:#10B981;--warning:#F59E0B;--danger:#EF4444;
    --surface:#1E293B;--sl:#334155;--border:#334155;
    --text:#F8FAFC;--muted:#94A3B8;--dim:#64748B;
    --fd:'Syne',sans-serif;--fb:'DM Sans',sans-serif;
    --r:12px;--rl:20px;
  }
  html{scroll-behavior:smooth}
  body{font-family:var(--fb);background:var(--primary);color:var(--text);min-height:100vh;-webkit-font-smoothing:antialiased;overflow-x:hidden}
  ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:var(--primary)}::-webkit-scrollbar-thumb{background:var(--sl);border-radius:2px}

  @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes fadeIn{from{opacity:0}to{opacity:1}}
  @keyframes slideLeft{from{opacity:0;transform:translateX(-100%)}to{opacity:1;transform:translateX(0)}}
  @keyframes slideUp{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}
  @keyframes pulse{0%,100%{box-shadow:0 0 0 0 rgba(6,182,212,.4)}70%{box-shadow:0 0 0 8px rgba(6,182,212,0)}}
  @keyframes spin{to{transform:rotate(360deg)}}
  @keyframes gradshift{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}

  .afu{animation:fadeUp .5s ease both}.afi{animation:fadeIn .3s ease both}
  .d1{animation-delay:.08s}.d2{animation-delay:.16s}.d3{animation-delay:.24s}.d4{animation-delay:.32s}
  .spin{animation:spin .8s linear infinite}

  .glass{background:rgba(30,41,59,.75);backdrop-filter:blur(16px);border:1px solid rgba(51,65,85,.5)}
  .glass-strong{background:rgba(15,23,42,.9);backdrop-filter:blur(24px);border:1px solid rgba(51,65,85,.6)}
  .gt{background:linear-gradient(135deg,#06B6D4,#2563EB);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-clip:text}
  .lift{transition:transform .2s,box-shadow .2s}.lift:hover{transform:translateY(-2px);box-shadow:0 16px 32px rgba(0,0,0,.25)}
  .card{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:20px}
  .card-sm{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:14px}

  .btn{display:inline-flex;align-items:center;gap:7px;padding:10px 18px;border-radius:var(--r);font-family:var(--fb);font-weight:500;font-size:14px;cursor:pointer;border:none;transition:all .18s;white-space:nowrap;touch-action:manipulation}
  .btn:disabled{opacity:.5;cursor:not-allowed;transform:none!important}
  .btn-primary{background:linear-gradient(135deg,#2563EB,#1D4ED8);color:#fff;box-shadow:0 4px 12px rgba(37,99,235,.3)}
  .btn-primary:hover:not(:disabled){box-shadow:0 6px 18px rgba(37,99,235,.5);transform:translateY(-1px)}
  .btn-accent{background:linear-gradient(135deg,#06B6D4,#0891B2);color:#fff;box-shadow:0 4px 12px rgba(6,182,212,.3)}
  .btn-accent:hover:not(:disabled){box-shadow:0 6px 18px rgba(6,182,212,.5);transform:translateY(-1px)}
  .btn-ghost{background:transparent;color:var(--muted);border:1px solid var(--border)}
  .btn-ghost:hover:not(:disabled){background:var(--surface);color:var(--text)}
  .btn-success{background:linear-gradient(135deg,#10B981,#059669);color:#fff}
  .btn-danger{background:linear-gradient(135deg,#EF4444,#DC2626);color:#fff}
  .btn-sm{padding:7px 14px;font-size:13px}.btn-xs{padding:5px 10px;font-size:12px}

  .badge{display:inline-flex;align-items:center;gap:3px;padding:3px 9px;border-radius:999px;font-size:11px;font-weight:600}
  .b-blue{background:rgba(37,99,235,.15);color:#60A5FA;border:1px solid rgba(37,99,235,.3)}
  .b-cyan{background:rgba(6,182,212,.15);color:#22D3EE;border:1px solid rgba(6,182,212,.3)}
  .b-green{background:rgba(16,185,129,.15);color:#34D399;border:1px solid rgba(16,185,129,.3)}
  .b-yellow{background:rgba(245,158,11,.15);color:#FBBF24;border:1px solid rgba(245,158,11,.3)}
  .b-red{background:rgba(239,68,68,.15);color:#FCA5A5;border:1px solid rgba(239,68,68,.3)}
  .b-gray{background:rgba(100,116,139,.15);color:#94A3B8;border:1px solid rgba(100,116,139,.3)}

  .inp{width:100%;background:var(--primary);border:1px solid var(--border);border-radius:var(--r);color:var(--text);padding:11px 14px;font-family:var(--fb);font-size:14px;outline:none;transition:border-color .2s;-webkit-appearance:none}
  .inp:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(6,182,212,.1)}
  .inp::placeholder{color:var(--dim)}
  .inp.err{border-color:var(--danger)}
  select.inp{cursor:pointer}
  textarea.inp{resize:vertical}
  .lbl{display:block;font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:5px}

  .scard{background:var(--surface);border:1px solid var(--border);border-radius:var(--rl);padding:18px 20px;position:relative;overflow:hidden}
  .scard::before{content:'';position:absolute;top:0;left:0;width:100%;height:2px;background:linear-gradient(90deg,var(--secondary),var(--accent))}

  .tbl{width:100%;border-collapse:collapse}
  .tbl th{text-align:left;padding:9px 12px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.07em;color:var(--dim);border-bottom:1px solid var(--border)}
  .tbl td{padding:11px 12px;font-size:13px;border-bottom:1px solid rgba(51,65,85,.35);color:var(--muted)}
  .tbl tr:hover td{background:rgba(30,41,59,.5)}
  .tbl td:first-child,.tbl th:first-child{padding-left:0}

  .pbar{height:5px;background:var(--sl);border-radius:999px;overflow:hidden}
  .pfill{height:100%;background:linear-gradient(90deg,var(--secondary),var(--accent));border-radius:999px;transition:width .6s ease}

  .tabbar{display:flex;gap:3px;background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:3px;flex-wrap:wrap}
  .tab{padding:7px 14px;border-radius:8px;font-size:13px;font-weight:500;cursor:pointer;border:none;background:transparent;color:var(--muted);transition:all .15s}
  .tab.on{background:var(--secondary);color:#fff}
  .tab:not(.on):hover{background:var(--sl);color:var(--text)}

  .slink{display:flex;align-items:center;gap:11px;padding:10px 13px;border-radius:var(--r);color:var(--muted);cursor:pointer;transition:all .15s;font-size:14px;font-weight:500;border:none;background:transparent;width:100%;text-align:left}
  .slink:hover{background:var(--sl);color:var(--text)}
  .slink.on{background:rgba(37,99,235,.15);color:#60A5FA;border:1px solid rgba(37,99,235,.2)}

  .bnav{position:fixed;bottom:0;left:0;right:0;z-index:300;display:flex;background:rgba(15,23,42,.96);backdrop-filter:blur(20px);border-top:1px solid var(--border);padding:8px 4px calc(8px + env(safe-area-inset-bottom))}
  .bnav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px 4px;cursor:pointer;border:none;background:transparent;color:var(--muted);transition:color .15s;font-size:10px;font-weight:600;border-radius:8px}
  .bnav-item.on{color:var(--accent)}

  .drawer-overlay{position:fixed;inset:0;background:rgba(0,0,0,.6);z-index:250;animation:fadeIn .2s ease}
  .drawer{position:fixed;left:0;top:0;bottom:0;width:260px;z-index:260;animation:slideLeft .25s ease;overflow-y:auto}

  .cbar{flex:1;display:flex;flex-direction:column;align-items:center;gap:5px}
  .cbar-fill{width:100%;border-radius:3px 3px 0 0;background:linear-gradient(180deg,#2563EB,#06B6D4);transition:height .7s ease;min-height:3px}

  .av{border-radius:50%;background:linear-gradient(135deg,var(--secondary),var(--accent));display:flex;align-items:center;justify-content:center;font-weight:700;color:#fff;flex-shrink:0}

  .scircle{width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;flex-shrink:0}
  .sc-done{background:var(--success);color:#fff}
  .sc-active{background:var(--secondary);color:#fff;animation:pulse 2s infinite}
  .sc-pending{background:var(--sl);color:var(--dim)}
  .sline{flex:1;height:2px;background:var(--border);margin:0 4px}
  .sline.done{background:var(--success)}

  .mrow{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid rgba(51,65,85,.4)}
  .mrow:last-child{border-bottom:none}
  .ndot{width:7px;height:7px;background:var(--accent);border-radius:50%;display:inline-block;animation:pulse 2s infinite}
  .hmesh{position:absolute;inset:0;background:radial-gradient(ellipse at 20% 50%,rgba(37,99,235,.15) 0%,transparent 60%),radial-gradient(ellipse at 80% 20%,rgba(6,182,212,.12) 0%,transparent 50%),radial-gradient(ellipse at 60% 80%,rgba(37,99,235,.08) 0%,transparent 40%);pointer-events:none}
  .mgrid{position:absolute;inset:0;background-image:linear-gradient(rgba(6,182,212,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(6,182,212,.05) 1px,transparent 1px);background-size:40px 40px}
  .star{color:#FBBF24}

  .g2{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
  .g3{display:grid;grid-template-columns:repeat(3,1fr);gap:14px}
  .g4{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}
  @media(max-width:1023px){.g4{grid-template-columns:repeat(2,1fr)}.g3{grid-template-columns:repeat(2,1fr)}}
  @media(max-width:639px){
    .g4,.g3,.g2{grid-template-columns:1fr}
    .card{padding:14px}.scard{padding:14px 16px}
    .btn{font-size:13px}.btn:not(.btn-xs):not(.btn-sm){min-height:44px}
    .inp{min-height:44px;font-size:16px}select.inp{min-height:44px;font-size:16px}
  }

  /* Auth specific */
  .auth-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;position:relative;overflow:hidden}
  .auth-card{width:100%;max-width:440px;animation:fadeUp .5s ease both;position:relative;z-index:1}
  .auth-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 30% 40%,rgba(37,99,235,.12) 0%,transparent 60%),radial-gradient(ellipse at 70% 70%,rgba(6,182,212,.1) 0%,transparent 50%)}
  .input-group{position:relative;margin-bottom:14px}
  .input-icon{position:absolute;left:12px;top:50%;transform:translateY(-50%);pointer-events:none;z-index:1}
  .input-icon+.inp{padding-left:38px}
  .inp-pw{padding-right:44px!important}
  .pw-toggle{position:absolute;right:12px;top:50%;transform:translateY(-50%);background:none;border:none;cursor:pointer;color:var(--dim);padding:4px;display:flex;align-items:center}
  .divider{display:flex;align-items:center;gap:12px;margin:18px 0;color:var(--dim);font-size:12px}
  .divider::before,.divider::after{content:'';flex:1;height:1px;background:var(--border)}
  .social-btn{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;padding:10px;border-radius:var(--r);border:1px solid var(--border);background:transparent;color:var(--muted);font-family:var(--fb);font-size:13px;font-weight:500;cursor:pointer;transition:all .15s;margin-bottom:8px}
  .social-btn:hover{background:var(--surface);color:var(--text);border-color:var(--accent)}
  .err-box{background:rgba(239,68,68,.1);border:1px solid rgba(239,68,68,.3);border-radius:var(--r);padding:10px 14px;font-size:13px;color:#FCA5A5;margin-bottom:14px;display:flex;align-items:flex-start;gap:8px}
  .ok-box{background:rgba(16,185,129,.1);border:1px solid rgba(16,185,129,.3);border-radius:var(--r);padding:10px 14px;font-size:13px;color:#34D399;margin-bottom:14px;display:flex;align-items:flex-start;gap:8px}
  .strength-bar{height:3px;border-radius:999px;margin-top:5px;transition:all .3s}
  .role-card{border:1px solid var(--border);border-radius:var(--r);padding:12px;cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:10px}
  .role-card:hover{border-color:var(--accent);background:rgba(6,182,212,.05)}
  .role-card.sel{border-color:var(--secondary);background:rgba(37,99,235,.1)}
  .terms{font-size:12px;color:var(--dim);line-height:1.5;margin-top:14px;text-align:center}
  .terms a{color:var(--accent);cursor:pointer;text-decoration:underline}
  .verified-banner{background:linear-gradient(135deg,rgba(16,185,129,.15),rgba(6,182,212,.1));border:1px solid rgba(16,185,129,.3);border-radius:var(--rl);padding:20px;text-align:center;margin-bottom:16px}
`;

// ─── ICONS ────────────────────────────────────────────────────────────────────
const PATHS = {
  home:"M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z M9 22V12h6v10",
  calendar:"M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z",
  tool:"M14.7 6.3a1 1 0 000 1.4l1.6 1.6a1 1 0 001.4 0l3.77-3.77a6 6 0 01-7.94 7.94l-6.91 6.91a2.12 2.12 0 01-3-3l6.91-6.91a6 6 0 017.94-7.94l-3.76 3.76z",
  user:"M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 11a4 4 0 100-8 4 4 0 000 8z",
  users:"M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75",
  chart:"M18 20V10 M12 20V4 M6 20v-6",
  star:"M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  map:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z M12 7a3 3 0 100 6 3 3 0 000-6z",
  bell:"M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9 M13.73 21a2 2 0 01-3.46 0",
  settings:"M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z",
  dollar:"M12 1v22 M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6",
  check:"M20 6L9 17l-5-5",
  x:"M18 6L6 18 M6 6l12 12",
  plus:"M12 5v14 M5 12h14",
  arrow:"M5 12h14 M12 5l7 7-7 7",
  camera:"M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 17a4 4 0 100-8 4 4 0 000 8z",
  file:"M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  wind:"M9.59 4.59A2 2 0 1111 8H2m10.59 11.41A2 2 0 1014 16H2m15.73-8.27A2.5 2.5 0 1119.5 12H2",
  zap:"M13 2L3 14h9l-1 8 10-12h-9l1-8z",
  shield:"M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  clock:"M12 2a10 10 0 100 20A10 10 0 0012 2z M12 6v6l4 2",
  phone:"M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
  logout:"M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4 M16 17l5-5-5-5 M21 12H9",
  menu:"M3 12h18 M3 6h18 M3 18h18",
  droplet:"M12 2.69l5.66 5.66a8 8 0 11-11.31 0z",
  thermometer:"M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z",
  package:"M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z",
  activity:"M22 12h-4l-3 9L9 3l-3 9H2",
  inbox:"M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 002 2h16a2 2 0 002-2v-6l-3.45-6.89A2 2 0 0016.76 4H7.24a2 2 0 00-1.79 1.11z",
  send:"M22 2L11 13 M22 2l-7 20-4-9-9-4 20-7z",
  edit:"M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z",
  download:"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3",
  upload:"M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12",
  eye:"M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeoff:"M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94 M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19 M1 1l22 22",
  list:"M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01",
  layer:"M12 2L2 7l10 5 10-5-10-5z M2 17l10 5 10-5 M2 12l10 5 10-5",
  snow:"M2 12h20 M12 2v20 M4.93 4.93l14.14 14.14 M19.07 4.93L4.93 19.07",
  mail:"M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6",
  lock:"M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4",
  info:"M12 22a10 10 0 100-20 10 10 0 000 20z M12 8v4 M12 16h.01",
  refresh:"M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15",
};
const Ic = ({ n, s=18, c="currentColor", st={} }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c}
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, ...st }}>
    {(PATHS[n]||"").split(" M").map((d,i) => <path key={i} d={i===0?d:"M"+d}/>)}
  </svg>
);

// ─── DATA ─────────────────────────────────────────────────────────────────────
const BOOKINGS = [
  {id:"BK-2401",customer:"Ahmad Razif",service:"A/C Servicing",type:"Residential",status:"In Progress",date:"2026-06-07",time:"10:00 AM",tech:"Hafiz Rahman",address:"Jln Tungku, BSB",amount:"B$85",priority:"normal"},
  {id:"BK-2402",customer:"Siti Noraini",service:"Chemical Cleaning",type:"Residential",status:"Assigned",date:"2026-06-07",time:"2:00 PM",tech:"Rizwan Ali",address:"Kg Beribi, BSB",amount:"B$150",priority:"high"},
  {id:"BK-2403",customer:"Lee Cheng Huat",service:"Gas Top-Up",type:"Residential",status:"Pending",date:"2026-06-08",time:"9:00 AM",tech:"Unassigned",address:"Seria, Belait",amount:"B$65",priority:"normal"},
  {id:"BK-2404",customer:"Brunei Darussalam Hotel",service:"Chiller Systems",type:"Commercial",status:"Completed",date:"2026-06-06",time:"8:00 AM",tech:"Hafiz Rahman",address:"Jln Kumbang Pasang",amount:"B$1,200",priority:"critical"},
  {id:"BK-2405",customer:"Rosnah Abdullah",service:"Troubleshooting",type:"Residential",status:"On The Way",date:"2026-06-07",time:"11:30 AM",tech:"Syafiq Hasan",address:"Kg Anggerek Desa",amount:"B$45",priority:"high"},
  {id:"BK-2406",customer:"PGGMB Office",service:"VRF Systems",type:"Commercial",status:"Pending",date:"2026-06-09",time:"8:00 AM",tech:"Unassigned",address:"Gadong Commercial",amount:"B$2,400",priority:"critical"},
];
const TECHS = [
  {id:"T001",name:"Hafiz Rahman",rating:4.9,jobs:284,status:"Busy",cert:"ASHRAE Certified",area:"BSB, Muara",av:"HR",earnings:"B$4,820"},
  {id:"T002",name:"Rizwan Ali",rating:4.7,jobs:156,status:"Available",cert:"RAC Certified",area:"BSB, Tutong",av:"RA",earnings:"B$3,240"},
  {id:"T003",name:"Syafiq Hasan",rating:4.8,jobs:201,status:"On The Way",cert:"HVAC Level 3",area:"BSB, Belait",av:"SH",earnings:"B$3,980"},
  {id:"T004",name:"Firdaus Musa",rating:4.5,jobs:98,status:"Available",cert:"RAC Certified",area:"Seria, KB",av:"FM",earnings:"B$1,940"},
];
const SERVICES = [
  {icon:"snow",label:"A/C Installation",cat:"Residential",price:"from B$180",time:"3–5 hrs",desc:"Full installation of wall-mounted, cassette, or ceiling units"},
  {icon:"tool",label:"A/C Servicing",cat:"Residential",price:"from B$65",time:"1–2 hrs",desc:"Filter cleaning, coil wash, drain check & system inspection"},
  {icon:"droplet",label:"Chemical Cleaning",cat:"Residential",price:"from B$120",time:"2–3 hrs",desc:"Deep chemical wash for heavily fouled evaporator coils"},
  {icon:"thermometer",label:"Gas Top-Up",cat:"Residential",price:"from B$60",time:"30–60 min",desc:"Refrigerant recharge (R32, R410A, R22 supported)"},
  {icon:"zap",label:"Troubleshooting",cat:"Residential",price:"from B$45",time:"30–90 min",desc:"Fault diagnosis & root cause analysis"},
  {icon:"settings",label:"Repair",cat:"Residential",price:"from B$80",time:"1–4 hrs",desc:"PCB, compressor, fan motor & capacitor replacement"},
  {icon:"layer",label:"VRF Systems",cat:"Commercial",price:"from B$800",time:"1–3 days",desc:"Installation and maintenance of VRF multi-split systems"},
  {icon:"package",label:"Chiller Systems",cat:"Commercial",price:"from B$600",time:"1 day",desc:"Screw & centrifugal chiller maintenance and diagnostics"},
  {icon:"wind",label:"AHU Maintenance",cat:"Commercial",price:"from B$250",time:"4–6 hrs",desc:"Air Handling Unit coil, filter, belt & bearing service"},
  {icon:"activity",label:"Duct Cleaning",cat:"Commercial",price:"from B$400",time:"4–8 hrs",desc:"Industrial duct sanitization and particulate removal"},
];
const CHART = [
  {m:"Jan",b:48,r:6200},{m:"Feb",b:55,r:7100},{m:"Mar",b:62,r:8400},
  {m:"Apr",b:71,r:9800},{m:"May",b:80,r:10200},{m:"Jun",b:94,r:13400},
];
const NOTIFS = [
  {id:1,text:"New booking BK-2406 needs assignment",time:"2 min ago",read:false},
  {id:2,text:"Syafiq is on the way to BK-2405",time:"15 min ago",read:false},
  {id:3,text:"BK-2404 completed — invoice ready",time:"1 hr ago",read:true},
  {id:4,text:"New technician registration pending review",time:"3 hrs ago",read:true},
];

// ─── PASSWORD STRENGTH ────────────────────────────────────────────────────────
function pwStrength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/[0-9]/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  const labels = ["","Weak","Fair","Good","Strong"];
  const colors = ["","#EF4444","#F59E0B","#06B6D4","#10B981"];
  return { score: s, label: labels[s] || "", color: colors[s] || "" };
}

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────
const Av = ({ init, size=36, g }) => (
  <div className="av" style={{ width:size, height:size, fontSize:size*0.36,
    background: g || "linear-gradient(135deg,#2563EB,#06B6D4)" }}>{init}</div>
);
const SBadge = ({ s }) => {
  const m = {"Pending":"b-yellow","Assigned":"b-blue","On The Way":"b-cyan","In Progress":"b-blue","Completed":"b-green","Available":"b-green","Busy":"b-yellow","Offline":"b-gray"};
  return <span className={`badge ${m[s]||"b-gray"}`}>{s}</span>;
};
const Stars = ({ r }) => (
  <span style={{ display:"flex", alignItems:"center", gap:2 }}>
    {[1,2,3,4,5].map(i => <span key={i} className="star" style={{ fontSize:11, opacity:i<=Math.round(r)?1:0.25 }}>★</span>)}
    <span style={{ fontSize:11, color:C.textMuted, marginLeft:3 }}>{r}</span>
  </span>
);
const SparkLine = ({ data, color="#06B6D4" }) => {
  const max=Math.max(...data), min=Math.min(...data), range=max-min||1;
  const w=72, h=28;
  const pts=data.map((v,i)=>`${(i/(data.length-1))*w},${h-((v-min)/range)*h}`).join(" ");
  return <svg width={w} height={h}><polyline points={pts} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>;
};
const PBar = ({ pct }) => (
  <div className="pbar"><div className="pfill" style={{ width:`${pct}%` }}/></div>
);
const Spinner = () => (
  <svg className="spin" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
  </svg>
);

// ─── AUTH PAGES ───────────────────────────────────────────────────────────────
function AuthScreen({ onAuth }) {
  const [view, setView] = useState("landing"); // landing | login | signup | forgot | verify
  const { isMobile } = useBreakpoint();

  if (view === "login")  return <LoginPage onAuth={onAuth} goBack={()=>setView("landing")} goSignup={()=>setView("signup")} goForgot={()=>setView("forgot")} isMobile={isMobile}/>;
  if (view === "signup") return <SignupPage onAuth={onAuth} goBack={()=>setView("landing")} goLogin={()=>setView("login")} isMobile={isMobile}/>;
  if (view === "forgot") return <ForgotPage goBack={()=>setView("login")} isMobile={isMobile}/>;
  return <LandingAuth onLogin={()=>setView("login")} onSignup={()=>setView("signup")} isMobile={isMobile}/>;
}

// Landing / hero with login options
function LandingAuth({ onLogin, onSignup, isMobile }) {
  const features = [
    {n:"map",t:"Live Tracking",d:"Watch your technician navigate in real time"},
    {n:"zap",t:"AI Diagnostics",d:"Photo upload → instant fault analysis"},
    {n:"file",t:"Digital Reports",d:"Professional PDF reports after every job"},
    {n:"bell",t:"Smart Reminders",d:"Automated 3, 6 & 12-month maintenance alerts"},
    {n:"shield",t:"Certified Techs",d:"Background-checked & certified professionals"},
    {n:"dollar",t:"Transparent Pricing",d:"Upfront quotations, no hidden charges"},
  ];
  return (
    <div style={{ minHeight:"100vh" }}>
      {/* Nav */}
      <nav style={{ padding:isMobile?"14px 16px":"16px 48px", display:"flex", justifyContent:"space-between", alignItems:"center", borderBottom:`1px solid ${C.border}`, position:"sticky", top:0, zIndex:100 }} className="glass-strong">
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ width:34,height:34,borderRadius:10,background:"linear-gradient(135deg,#2563EB,#06B6D4)",display:"flex",alignItems:"center",justifyContent:"center" }}>
            <Ic n="snow" s={18} c="white"/>
          </div>
          <span style={{ fontFamily:"var(--fd)",fontWeight:800,fontSize:isMobile?15:17,letterSpacing:"-0.02em" }}>Synergy HVAC</span>
        </div>
        <div style={{ display:"flex", gap:8 }}>
          <button className="btn btn-ghost btn-sm" onClick={onLogin}>Sign In</button>
          <button className="btn btn-accent btn-sm" onClick={onSignup}>Get Started</button>
        </div>
      </nav>

      {/* Hero */}
      <section style={{ padding:isMobile?"60px 16px 48px":"90px 48px 70px", textAlign:"center", position:"relative", overflow:"hidden" }}>
        <div className="hmesh"/>
        <div className="afu">
          <span className="badge b-cyan" style={{ margin:"0 auto 18px", width:"fit-content", fontSize:11 }}>🇧🇳 Serving Brunei Darussalam</span>
          <h1 style={{ fontFamily:"var(--fd)",fontSize:isMobile?36:58,fontWeight:800,letterSpacing:"-0.04em",lineHeight:1.1,marginBottom:18,maxWidth:700,margin:"0 auto 18px" }}>
            HVAC Services,<br/><span className="gt">On Demand.</span>
          </h1>
          <p style={{ fontSize:isMobile?15:18,color:C.textMuted,maxWidth:500,margin:"0 auto 30px",lineHeight:1.6 }}>
            Book certified air conditioning technicians in minutes. Real-time tracking, transparent pricing, every time.
          </p>
          <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap", padding:"0 16px" }}>
            <button className="btn btn-primary" style={{ fontSize:isMobile?14:15, padding:isMobile?"12px 20px":"13px 26px" }} onClick={onSignup}>
              Book a Service <Ic n="arrow" s={15}/>
            </button>
            <button className="btn btn-ghost" style={{ fontSize:isMobile?14:15, padding:isMobile?"12px 20px":"13px 26px" }} onClick={onLogin}>
              Sign In
            </button>
          </div>
        </div>
        <div style={{ display:"flex", justifyContent:"center", gap:isMobile?24:48, marginTop:48, paddingTop:40, borderTop:`1px solid ${C.border}`, flexWrap:"wrap" }}>
          {[["500+","Completed"],["4.8★","Avg Rating"],["20+","Certified Techs"],["<2hr","Response Time"]].map(([v,l],i)=>(
            <div key={i} className={`afu d${i+1}`} style={{ textAlign:"center" }}>
              <div style={{ fontFamily:"var(--fd)",fontSize:isMobile?22:30,fontWeight:800,letterSpacing:"-0.03em" }} className="gt">{v}</div>
              <div style={{ fontSize:11,color:C.textMuted,marginTop:2 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Services strip */}
      <section style={{ padding:isMobile?"32px 16px":"48px 48px", borderTop:`1px solid ${C.border}` }}>
        <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?20:30,fontWeight:800,textAlign:"center",marginBottom:24,letterSpacing:"-0.03em" }}>
          Everything HVAC, <span className="gt">Covered</span>
        </h2>
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"repeat(3,1fr)":"repeat(5,1fr)", gap:10 }}>
          {SERVICES.slice(0,isMobile?6:10).map((s,i)=>(
            <div key={i} className="card lift" style={{ textAlign:"center", cursor:"pointer", padding:isMobile?10:16 }} onClick={onSignup}>
              <div style={{ width:36,height:36,borderRadius:10,background:"linear-gradient(135deg,rgba(37,99,235,.2),rgba(6,182,212,.2))",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 8px" }}>
                <Ic n={s.icon} s={16} c={C.accent}/>
              </div>
              <div style={{ fontWeight:700, fontSize:11, marginBottom:2 }}>{s.label}</div>
              <div style={{ fontSize:10, color:C.textMuted }}>{s.price}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section style={{ padding:isMobile?"32px 16px":"48px 48px", background:C.surface, borderTop:`1px solid ${C.border}`, borderBottom:`1px solid ${C.border}` }}>
        <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?20:30,fontWeight:800,textAlign:"center",marginBottom:isMobile?20:36,letterSpacing:"-0.03em" }}>
          Why <span className="gt">Synergy HVAC</span>?
        </h2>
        <div style={{ display:"grid", gridTemplateColumns:isMobile?"1fr":"repeat(3,1fr)", gap:isMobile?12:20, maxWidth:900, margin:"0 auto" }}>
          {features.map((f,i)=>(
            <div key={i} className={`afu d${(i%4)+1}`} style={{ display:"flex", gap:12 }}>
              <div style={{ width:36,height:36,borderRadius:9,background:"rgba(37,99,235,.15)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}>
                <Ic n={f.n} s={16} c={C.secondary}/>
              </div>
              <div>
                <div style={{ fontWeight:700, fontSize:13, marginBottom:2 }}>{f.t}</div>
                <div style={{ fontSize:12, color:C.textMuted, lineHeight:1.6 }}>{f.d}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding:isMobile?"40px 16px":"60px 48px", textAlign:"center" }}>
        <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?22:36,fontWeight:800,letterSpacing:"-0.03em",marginBottom:10 }}>Ready to get started?</h2>
        <p style={{ fontSize:14, color:C.textMuted, marginBottom:24 }}>Join hundreds of customers across Brunei</p>
        <div style={{ display:"flex", gap:10, justifyContent:"center", flexWrap:"wrap" }}>
          <button className="btn btn-accent" style={{ fontSize:15, padding:"13px 28px" }} onClick={onSignup}>
            Create Free Account <Ic n="arrow" s={15}/>
          </button>
          <button className="btn btn-ghost" style={{ fontSize:15, padding:"13px 28px" }} onClick={onLogin}>
            Sign In
          </button>
        </div>
      </section>

      <footer style={{ borderTop:`1px solid ${C.border}`, padding:isMobile?"16px":"18px 48px", display:"flex", justifyContent:"space-between", alignItems:"center", flexWrap:"wrap", gap:8 }}>
        <div style={{ fontSize:12, color:C.textDim }}>© 2026 Synergy HVAC · Brunei Darussalam</div>
        <div style={{ display:"flex", gap:16, fontSize:12 }}>
          {["Privacy","Terms","Contact"].map(l=><span key={l} style={{ color:C.textDim, cursor:"pointer" }}>{l}</span>)}
        </div>
      </footer>
    </div>
  );
}

// ─── LOGIN PAGE ───────────────────────────────────────────────────────────────
function LoginPage({ onAuth, goBack, goSignup, goForgot, isMobile }) {
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    if (!email || !pw) { setError("Please fill in all fields."); return; }
    setLoading(true); setError("");

    if (DEMO_MODE) {
      // Demo: map email prefix to role
      const role = email.startsWith("admin") ? "admin" : email.startsWith("tech") ? "technician" : "customer";
      const name = email.split("@")[0];
      setTimeout(() => { setLoading(false); onAuth({ role, name, email }); }, 900);
      return;
    }

    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password: pw });
    if (err) { setError(err.message); setLoading(false); return; }
    const { data: profile } = await supabase.from("profiles").select("role,full_name").eq("id", data.user.id).single();
    setLoading(false);
    onAuth({ role: profile?.role || "customer", name: profile?.full_name || email, email, id: data.user.id });
  };

  return (
    <div className="auth-wrap">
      <div className="auth-bg"/>
      <div className="auth-card">
        {/* Logo */}
        <div style={{ textAlign:"center", marginBottom:28 }}>
          <div style={{ width:48,height:48,borderRadius:14,background:"linear-gradient(135deg,#2563EB,#06B6D4)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 12px" }}>
            <Ic n="snow" s={24} c="white"/>
          </div>
          <h1 style={{ fontFamily:"var(--fd)",fontWeight:800,fontSize:22,letterSpacing:"-0.02em",marginBottom:4 }}>Welcome back</h1>
          <p style={{ fontSize:13, color:C.textMuted }}>Sign in to your Synergy HVAC account</p>
        </div>

        <div className="card">
          {DEMO_MODE && (
            <div className="ok-box" style={{ marginBottom:16 }}>
              <Ic n="info" s={15} c={C.success}/>
              <div>
                <strong>Demo mode.</strong> Use any email/password.<br/>
                <span style={{ fontSize:11 }}>admin@… → Admin · tech@… → Technician · anything else → Customer</span>
              </div>
            </div>
          )}

          {error && (
            <div className="err-box"><Ic n="info" s={15} c={C.danger}/>{error}</div>
          )}

          <div style={{ marginBottom:14 }}>
            <label className="lbl">Email Address</label>
            <div className="input-group" style={{ marginBottom:0 }}>
              <div className="input-icon"><Ic n="mail" s={15} c={C.textDim}/></div>
              <input className="inp" type="email" placeholder="you@example.com"
                value={email} onChange={e=>setEmail(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&handle()}
                style={{ paddingLeft:38 }}/>
            </div>
          </div>

          <div style={{ marginBottom:20 }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:5 }}>
              <label className="lbl" style={{ marginBottom:0 }}>Password</label>
              <button onClick={goForgot} style={{ background:"none",border:"none",color:C.accent,fontSize:12,cursor:"pointer",padding:0 }}>
                Forgot password?
              </button>
            </div>
            <div style={{ position:"relative" }}>
              <div className="input-icon" style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}>
                <Ic n="lock" s={15} c={C.textDim}/>
              </div>
              <input className="inp inp-pw" type={showPw?"text":"password"} placeholder="••••••••"
                value={pw} onChange={e=>setPw(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&handle()}
                style={{ paddingLeft:38 }}/>
              <button className="pw-toggle" onClick={()=>setShowPw(!showPw)}>
                <Ic n={showPw?"eyeoff":"eye"} s={15} c={C.textDim}/>
              </button>
            </div>
          </div>

          <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center",fontSize:14 }}
            onClick={handle} disabled={loading}>
            {loading ? <><Spinner/>Signing in…</> : <>Sign In <Ic n="arrow" s={14}/></>}
          </button>

          <p style={{ textAlign:"center", marginTop:16, fontSize:13, color:C.textMuted }}>
            Don't have an account?{" "}
            <span style={{ color:C.accent,cursor:"pointer",fontWeight:600 }} onClick={goSignup}>Create one</span>
          </p>
        </div>

        <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center",marginTop:10,fontSize:13 }} onClick={goBack}>
          ← Back to home
        </button>
      </div>
    </div>
  );
}

// ─── SIGN UP PAGE ─────────────────────────────────────────────────────────────
function SignupPage({ onAuth, goBack, goLogin, isMobile }) {
  const [step, setStep] = useState(1); // 1=role, 2=details, 3=verify
  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const strength = pwStrength(pw);

  const roles = [
    {id:"customer",icon:"user",title:"Customer",desc:"Book HVAC services for home or office",color:C.secondary},
    {id:"technician",icon:"tool",title:"Technician",desc:"Join as a certified HVAC professional",color:C.accent},
  ];

  const handleSubmit = async () => {
    if (!name || !email || !pw || !pw2) { setError("Please fill in all fields."); return; }
    if (pw !== pw2) { setError("Passwords do not match."); return; }
    if (pw.length < 8) { setError("Password must be at least 8 characters."); return; }
    if (!agreed) { setError("Please agree to the Terms of Service."); return; }
    setLoading(true); setError("");

    if (DEMO_MODE) {
      setTimeout(() => { setLoading(false); setStep(3); }, 1200);
      return;
    }

    const { data, error: err } = await supabase.auth.signUp({
      email, password: pw,
      options: { data: { full_name: name, role } }
    });
    if (err) { setError(err.message); setLoading(false); return; }

    await supabase.from("profiles").insert({ id: data.user?.id, full_name: name, role, phone });
    setLoading(false);

    // If email confirmation is disabled in Supabase, log them in directly
    if (data.session) {
      onAuth({ role, name, email, id: data.user.id });
    } else {
      setStep(3); // Show verify email screen
    }
  };

  const initials = name.split(" ").map(w=>w[0]||"").join("").slice(0,2).toUpperCase() || "?";

  return (
    <div className="auth-wrap">
      <div className="auth-bg"/>
      <div className="auth-card" style={{ maxWidth: step===1?480:440 }}>
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ width:44,height:44,borderRadius:13,background:"linear-gradient(135deg,#2563EB,#06B6D4)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px" }}>
            <Ic n="snow" s={22} c="white"/>
          </div>
          <h1 style={{ fontFamily:"var(--fd)",fontWeight:800,fontSize:20,letterSpacing:"-0.02em",marginBottom:3 }}>
            {step===1?"Choose your role":step===2?"Create your account":"Verify your email"}
          </h1>
          <p style={{ fontSize:13, color:C.textMuted }}>
            {step===1?"How will you use Synergy HVAC?":step===2?"Fill in your details to get started":"Almost there!"}
          </p>
        </div>

        {/* Step indicator */}
        {step < 3 && (
          <div style={{ display:"flex", alignItems:"center", marginBottom:20, padding:"0 8px" }}>
            {["Role","Details","Done"].map((s,i)=>(
              <div key={i} style={{ display:"flex", alignItems:"center", flex:1 }}>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:3 }}>
                  <div className={`scircle ${i+1<step?"sc-done":i+1===step?"sc-active":"sc-pending"}`} style={{ width:22,height:22,fontSize:10 }}>
                    {i+1<step?<Ic n="check" s={11} c="white"/>:i+1}
                  </div>
                  <span style={{ fontSize:9,fontWeight:600,color:i+1===step?C.text:C.textDim }}>{s}</span>
                </div>
                {i<2&&<div className={`sline ${i+1<step?"done":""}`} style={{ margin:"0 4px",marginBottom:14 }}/>}
              </div>
            ))}
          </div>
        )}

        {/* Step 1 — Role selection */}
        {step===1 && (
          <div className="card">
            <div style={{ display:"flex", flexDirection:"column", gap:10, marginBottom:20 }}>
              {roles.map(r=>(
                <div key={r.id} className={`role-card ${role===r.id?"sel":""}`} onClick={()=>setRole(r.id)}>
                  <div style={{ width:42,height:42,borderRadius:11,background:role===r.id?`${r.color}25`:"rgba(51,65,85,.5)",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s" }}>
                    <Ic n={r.icon} s={20} c={role===r.id?r.color:C.textDim}/>
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontWeight:700, fontSize:14, marginBottom:2 }}>{r.title}</div>
                    <div style={{ fontSize:12, color:C.textMuted }}>{r.desc}</div>
                  </div>
                  <div style={{ width:18,height:18,borderRadius:"50%",border:`2px solid ${role===r.id?r.color:C.border}`,background:role===r.id?r.color:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s" }}>
                    {role===r.id&&<Ic n="check" s={10} c="white"/>}
                  </div>
                </div>
              ))}
            </div>
            {role==="technician" && (
              <div style={{ background:"rgba(6,182,212,.07)",border:`1px solid ${C.accent}30`,borderRadius:10,padding:12,fontSize:12,color:C.textMuted,marginBottom:16,lineHeight:1.6 }}>
                <strong style={{ color:C.accent }}>Note:</strong> Technician accounts require admin approval and certificate upload before accepting jobs.
              </div>
            )}
            <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center" }} onClick={()=>setStep(2)}>
              Continue as {role==="customer"?"Customer":"Technician"} <Ic n="arrow" s={14}/>
            </button>
            <p style={{ textAlign:"center",marginTop:14,fontSize:13,color:C.textMuted }}>
              Already have an account?{" "}
              <span style={{ color:C.accent,cursor:"pointer",fontWeight:600 }} onClick={goLogin}>Sign in</span>
            </p>
          </div>
        )}

        {/* Step 2 — Details form */}
        {step===2 && (
          <div className="card">
            {error && <div className="err-box" style={{ marginBottom:14 }}><Ic n="info" s={15} c={C.danger}/>{error}</div>}

            {/* Avatar preview */}
            <div style={{ display:"flex",alignItems:"center",gap:12,marginBottom:18,padding:"12px",background:C.primary,borderRadius:10 }}>
              <Av init={initials} size={42}/>
              <div>
                <div style={{ fontWeight:600,fontSize:14 }}>{name||"Your Name"}</div>
                <span className={`badge ${role==="technician"?"b-cyan":"b-blue"}`} style={{ fontSize:10 }}>
                  {role==="customer"?"👤 Customer":"🔧 Technician"}
                </span>
              </div>
            </div>

            <div style={{ marginBottom:12 }}>
              <label className="lbl">Full Name</label>
              <div style={{ position:"relative" }}>
                <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="user" s={15} c={C.textDim}/></div>
                <input className="inp" placeholder="Ahmad bin Razif" value={name}
                  onChange={e=>setName(e.target.value)} style={{ paddingLeft:38 }}/>
              </div>
            </div>

            <div style={{ marginBottom:12 }}>
              <label className="lbl">Phone Number</label>
              <div style={{ position:"relative" }}>
                <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="phone" s={15} c={C.textDim}/></div>
                <input className="inp" type="tel" placeholder="+673 7XX XXXX" value={phone}
                  onChange={e=>setPhone(e.target.value)} style={{ paddingLeft:38 }}/>
              </div>
            </div>

            <div style={{ marginBottom:12 }}>
              <label className="lbl">Email Address</label>
              <div style={{ position:"relative" }}>
                <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="mail" s={15} c={C.textDim}/></div>
                <input className="inp" type="email" placeholder="you@example.com" value={email}
                  onChange={e=>setEmail(e.target.value)} style={{ paddingLeft:38 }}/>
              </div>
            </div>

            <div style={{ marginBottom:12 }}>
              <label className="lbl">Password</label>
              <div style={{ position:"relative" }}>
                <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="lock" s={15} c={C.textDim}/></div>
                <input className="inp inp-pw" type={showPw?"text":"password"} placeholder="Min. 8 characters"
                  value={pw} onChange={e=>setPw(e.target.value)} style={{ paddingLeft:38 }}/>
                <button className="pw-toggle" onClick={()=>setShowPw(!showPw)}>
                  <Ic n={showPw?"eyeoff":"eye"} s={15} c={C.textDim}/>
                </button>
              </div>
              {pw && (
                <div style={{ marginTop:6 }}>
                  <div style={{ display:"flex",gap:4 }}>
                    {[1,2,3,4].map(i=>(
                      <div key={i} className="strength-bar" style={{ flex:1,background:i<=strength.score?strength.color:C.surfaceLight }}/>
                    ))}
                  </div>
                  <div style={{ fontSize:11,color:strength.color,marginTop:3,fontWeight:600 }}>{strength.label}</div>
                </div>
              )}
            </div>

            <div style={{ marginBottom:16 }}>
              <label className="lbl">Confirm Password</label>
              <div style={{ position:"relative" }}>
                <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="lock" s={15} c={pw2&&pw2!==pw?C.danger:C.textDim}/></div>
                <input className={`inp ${pw2&&pw2!==pw?"err":""}`} type="password" placeholder="Re-enter password"
                  value={pw2} onChange={e=>setPw2(e.target.value)} style={{ paddingLeft:38 }}/>
              </div>
              {pw2&&pw2!==pw&&<div style={{ fontSize:11,color:C.danger,marginTop:4 }}>Passwords don't match</div>}
            </div>

            <div style={{ display:"flex",alignItems:"flex-start",gap:10,marginBottom:16,cursor:"pointer" }} onClick={()=>setAgreed(!agreed)}>
              <div style={{ width:18,height:18,borderRadius:5,border:`2px solid ${agreed?C.secondary:C.border}`,background:agreed?C.secondary:"transparent",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1,transition:"all .15s" }}>
                {agreed&&<Ic n="check" s={11} c="white"/>}
              </div>
              <p className="terms" style={{ textAlign:"left",marginTop:0 }}>
                I agree to the <a>Terms of Service</a> and <a>Privacy Policy</a>
              </p>
            </div>

            <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center" }}
              onClick={handleSubmit} disabled={loading}>
              {loading?<><Spinner/>Creating account…</>:<>Create Account <Ic n="arrow" s={14}/></>}
            </button>

            <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center",marginTop:8,fontSize:13 }} onClick={()=>setStep(1)}>
              ← Change role
            </button>
          </div>
        )}

        {/* Step 3 — Email verification */}
        {step===3 && (
          <div className="card" style={{ textAlign:"center" }}>
            <div className="verified-banner">
              <div style={{ fontSize:40,marginBottom:8 }}>📧</div>
              <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:17,marginBottom:6 }}>Check your inbox</div>
              <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.6 }}>
                We sent a confirmation link to<br/>
                <strong style={{ color:C.text }}>{email}</strong>
              </div>
            </div>
            <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.6,marginBottom:20 }}>
              Click the link in the email to verify your account. Once verified, you can sign in.
            </div>
            {DEMO_MODE && (
              <div className="ok-box" style={{ marginBottom:16,textAlign:"left" }}>
                <Ic n="info" s={14} c={C.success}/>
                <span>Demo mode: click Sign In to skip verification.</span>
              </div>
            )}
            <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center",marginBottom:8 }} onClick={goLogin}>
              Go to Sign In <Ic n="arrow" s={14}/>
            </button>
            <p style={{ fontSize:12,color:C.textDim }}>
              Didn't receive it? Check spam, or{" "}
              <span style={{ color:C.accent,cursor:"pointer" }} onClick={()=>setStep(2)}>try a different email</span>
            </p>
          </div>
        )}

        {step===1 && (
          <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center",marginTop:8,fontSize:13 }} onClick={goBack}>← Back to home</button>
        )}
      </div>
    </div>
  );
}

// ─── FORGOT PASSWORD ──────────────────────────────────────────────────────────
function ForgotPage({ goBack, isMobile }) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handle = async () => {
    if (!email) { setError("Please enter your email address."); return; }
    setLoading(true); setError("");
    if (DEMO_MODE) { setTimeout(()=>{ setLoading(false); setSent(true); }, 800); return; }
    const { error: err } = await supabase.auth.resetPasswordForEmail(email);
    setLoading(false);
    if (err) setError(err.message);
    else setSent(true);
  };

  return (
    <div className="auth-wrap">
      <div className="auth-bg"/>
      <div className="auth-card">
        <div style={{ textAlign:"center", marginBottom:24 }}>
          <div style={{ width:44,height:44,borderRadius:13,background:"rgba(37,99,235,.15)",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 10px" }}>
            <Ic n="lock" s={22} c={C.secondary}/>
          </div>
          <h1 style={{ fontFamily:"var(--fd)",fontWeight:800,fontSize:20,letterSpacing:"-0.02em",marginBottom:3 }}>Reset password</h1>
          <p style={{ fontSize:13, color:C.textMuted }}>We'll send you a link to reset your password</p>
        </div>
        <div className="card">
          {sent ? (
            <div style={{ textAlign:"center", padding:"10px 0" }}>
              <div style={{ fontSize:36, marginBottom:12 }}>✅</div>
              <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:16,marginBottom:8 }}>Email sent!</div>
              <div style={{ fontSize:13,color:C.textMuted,lineHeight:1.6,marginBottom:20 }}>
                Check your inbox at <strong style={{ color:C.text }}>{email}</strong> for the reset link.
              </div>
              <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center" }} onClick={goBack}>
                ← Back to Sign In
              </button>
            </div>
          ) : (
            <>
              {error && <div className="err-box"><Ic n="info" s={15} c={C.danger}/>{error}</div>}
              <div style={{ marginBottom:20 }}>
                <label className="lbl">Email Address</label>
                <div style={{ position:"relative" }}>
                  <div style={{ position:"absolute",left:12,top:"50%",transform:"translateY(-50%)" }}><Ic n="mail" s={15} c={C.textDim}/></div>
                  <input className="inp" type="email" placeholder="you@example.com"
                    value={email} onChange={e=>setEmail(e.target.value)}
                    onKeyDown={e=>e.key==="Enter"&&handle()}
                    style={{ paddingLeft:38 }}/>
                </div>
              </div>
              <button className="btn btn-primary" style={{ width:"100%",justifyContent:"center" }}
                onClick={handle} disabled={loading}>
                {loading?<><Spinner/>Sending…</>:<>Send Reset Link <Ic n="send" s={14}/></>}
              </button>
              <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center",marginTop:8,fontSize:13 }} onClick={goBack}>
                ← Back to Sign In
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── NAV CONFIG ───────────────────────────────────────────────────────────────
const NAV = {
  admin:[
    {n:"chart",l:"Analytics",p:"dashboard"},{n:"inbox",l:"Bookings",p:"bookings"},
    {n:"users",l:"Customers",p:"customers"},{n:"tool",l:"Technicians",p:"technicians"},
    {n:"dollar",l:"Revenue",p:"revenue"},{n:"map",l:"Live Map",p:"map"},
    {n:"star",l:"Reviews",p:"reviews"},{n:"settings",l:"Settings",p:"settings"},
  ],
  customer:[
    {n:"home",l:"Dashboard",p:"dashboard"},{n:"plus",l:"Book Service",p:"book"},
    {n:"list",l:"My Bookings",p:"bookings"},{n:"clock",l:"History",p:"history"},
    {n:"file",l:"Invoices",p:"invoices"},{n:"user",l:"Profile",p:"profile"},
  ],
  technician:[
    {n:"home",l:"Dashboard",p:"dashboard"},{n:"inbox",l:"My Jobs",p:"jobs"},
    {n:"calendar",l:"Calendar",p:"calendar"},{n:"map",l:"Navigation",p:"map"},
    {n:"dollar",l:"Earnings",p:"earnings"},{n:"user",l:"Profile",p:"profile"},
  ],
};
const BNAV = {
  admin:[{n:"chart",l:"Stats",p:"dashboard"},{n:"inbox",l:"Bookings",p:"bookings"},{n:"tool",l:"Techs",p:"technicians"},{n:"dollar",l:"Revenue",p:"revenue"},{n:"map",l:"Map",p:"map"}],
  customer:[{n:"home",l:"Home",p:"dashboard"},{n:"plus",l:"Book",p:"book"},{n:"list",l:"Bookings",p:"bookings"},{n:"file",l:"Invoices",p:"invoices"},{n:"user",l:"Profile",p:"profile"}],
  technician:[{n:"home",l:"Home",p:"dashboard"},{n:"inbox",l:"Jobs",p:"jobs"},{n:"calendar",l:"Calendar",p:"calendar"},{n:"dollar",l:"Earnings",p:"earnings"},{n:"user",l:"Profile",p:"profile"}],
};

// ─── SIDEBAR ──────────────────────────────────────────────────────────────────
const SidebarContent = ({ role, activePage, setPage, onClose, user }) => {
  const { logout } = useAuth();
  const initials = (user?.name||"").split(" ").map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"U";
  return (
    <div style={{ background:C.surface,height:"100%",display:"flex",flexDirection:"column",borderRight:`1px solid ${C.border}` }}>
      <div style={{ padding:"16px 14px 12px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between" }}>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <div style={{ width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#2563EB,#06B6D4)",display:"flex",alignItems:"center",justifyContent:"center" }}>
            <Ic n="snow" s={15} c="white"/>
          </div>
          <div>
            <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,letterSpacing:"-0.02em" }}>Synergy</div>
            <div style={{ fontSize:9,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em" }}>HVAC</div>
          </div>
        </div>
        {onClose&&<button onClick={onClose} className="btn btn-ghost btn-xs"><Ic n="x" s={14}/></button>}
      </div>
      {/* User info */}
      <div style={{ padding:"12px 14px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",gap:10 }}>
        <Av init={initials} size={32}/>
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ fontSize:13,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{user?.name||"User"}</div>
          <span className={`badge ${role==="admin"?"b-red":role==="technician"?"b-cyan":"b-blue"}`} style={{ fontSize:9 }}>
            {role==="admin"?"🛡 Admin":role==="technician"?"🔧 Technician":"👤 Customer"}
          </span>
        </div>
      </div>
      <nav style={{ flex:1,padding:"4px 8px",display:"flex",flexDirection:"column",gap:2,overflowY:"auto" }}>
        {(NAV[role]||[]).map(item=>(
          <button key={item.p} className={`slink ${activePage===item.p?"on":""}`}
            onClick={()=>{ setPage(item.p); onClose&&onClose(); }}>
            <Ic n={item.n} s={15}/> {item.l}
          </button>
        ))}
      </nav>
      <div style={{ padding:"10px 8px",borderTop:`1px solid ${C.border}` }}>
        <button className="slink" style={{ color:C.danger }} onClick={logout}>
          <Ic n="logout" s={15}/>Sign Out
        </button>
      </div>
    </div>
  );
};

// ─── TOP BAR ──────────────────────────────────────────────────────────────────
const TopBar = ({ title, role, isMobile, isTablet, onMenuOpen, user }) => {
  const [showN, setShowN] = useState(false);
  const unread = NOTIFS.filter(n=>!n.read).length;
  const initials = (user?.name||"").split(" ").map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"U";
  return (
    <header style={{ padding:isMobile?"11px 14px":"13px 22px",borderBottom:`1px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:C.surface,position:"sticky",top:0,zIndex:200 }}>
      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
        {(isMobile||isTablet)&&<button className="btn btn-ghost btn-xs" onClick={onMenuOpen} style={{ padding:"7px" }}><Ic n="menu" s={17}/></button>}
        <h1 style={{ fontFamily:"var(--fd)",fontSize:isMobile?15:17,fontWeight:700,letterSpacing:"-0.02em" }}>{title}</h1>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
        <div style={{ position:"relative" }}>
          <button className="btn btn-ghost btn-xs" style={{ padding:"7px",position:"relative" }} onClick={()=>setShowN(!showN)}>
            <Ic n="bell" s={16}/>
            {unread>0&&<span style={{ position:"absolute",top:3,right:3,width:14,height:14,borderRadius:"50%",background:C.accent,fontSize:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",color:"#fff" }}>{unread}</span>}
          </button>
          {showN&&(
            <div className="glass-strong" style={{ position:"absolute",right:0,top:"calc(100% + 6px)",width:isMobile?300:330,borderRadius:12,zIndex:300,padding:8,maxHeight:380,overflowY:"auto" }}>
              <div style={{ padding:"5px 10px 8px",fontSize:10,fontWeight:700,color:C.textMuted,textTransform:"uppercase",letterSpacing:"0.07em" }}>Notifications</div>
              {NOTIFS.map(n=>(
                <div key={n.id} style={{ padding:"9px 10px",borderRadius:8,marginBottom:2,background:n.read?"transparent":"rgba(37,99,235,.08)",border:n.read?"none":"1px solid rgba(37,99,235,.15)",cursor:"pointer" }}>
                  <div style={{ fontSize:12,color:n.read?C.textMuted:C.text,lineHeight:1.4 }}>{n.text}</div>
                  <div style={{ fontSize:10,color:C.textDim,marginTop:2 }}>{n.time}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        <Av init={initials} size={28}/>
        {!isMobile&&<div style={{ fontSize:12,color:C.textMuted,maxWidth:100,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap" }}>{user?.name}</div>}
      </div>
    </header>
  );
};

// ─── BOTTOM NAV ───────────────────────────────────────────────────────────────
const BottomNav = ({ role, activePage, setPage }) => (
  <nav className="bnav">
    {(BNAV[role]||[]).map(item=>(
      <button key={item.p} className={`bnav-item ${activePage===item.p?"on":""}`} onClick={()=>setPage(item.p)}>
        <Ic n={item.n} s={20} c={activePage===item.p?C.accent:C.textDim}/>
        {item.l}
      </button>
    ))}
  </nav>
);

// ─── PAGE WRAPPER ──────────────────────────────────────────────────────────────
const Pg = ({ children, isMobile, raw }) => (
  <div style={{ padding:raw?0:isMobile?"14px 14px":"22px 26px",
    paddingBottom:isMobile?(raw?0:"calc(76px + env(safe-area-inset-bottom))"):raw?0:22 }}>
    {children}
  </div>
);

// ─── DASHBOARD PAGES (reused from previous version) ───────────────────────────
const AdminDash = ({ setPage, isMobile }) => {
  const stats = [
    {l:"Bookings",v:"94",d:"+18%",n:"inbox",c:C.secondary,spark:[48,55,62,71,80,94]},
    {l:"Revenue",v:"B$13.4K",d:"+31%",n:"dollar",c:C.accent,spark:[6200,7100,8400,9800,10200,13400]},
    {l:"Active Techs",v:"4/6",d:"2 on job",n:"tool",c:C.success,spark:[3,4,4,5,5,4]},
    {l:"Avg Rating",v:"4.75★",d:"100 reviews",n:"star",c:C.warning,spark:[4.5,4.6,4.7,4.7,4.8,4.75]},
  ];
  return (
    <Pg isMobile={isMobile}>
      <div className="g4" style={{ marginBottom:16 }}>
        {stats.map((s,i)=>(
          <div key={i} className={`scard afu d${i+1}`}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10 }}>
              <div>
                <div style={{ fontSize:10,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4 }}>{s.l}</div>
                <div style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:22,fontWeight:700,letterSpacing:"-0.03em" }}>{s.v}</div>
              </div>
              <div style={{ width:32,height:32,borderRadius:9,background:`${s.c}20`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Ic n={s.n} s={15} c={s.c}/>
              </div>
            </div>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
              <span style={{ fontSize:11,color:C.success,fontWeight:600 }}>{s.d}</span>
              <SparkLine data={s.spark} color={s.c}/>
            </div>
          </div>
        ))}
      </div>
      <div className={isMobile?"":"g2"} style={{ gap:14,marginBottom:14 }}>
        <div className="card" style={{ marginBottom:isMobile?12:0 }}>
          <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:14 }}>Booking Overview</div>
          <div style={{ display:"flex",alignItems:"flex-end",gap:8,height:100 }}>
            {CHART.map((d,i)=>(
              <div key={i} className="cbar">
                <div className="cbar-fill" style={{ height:`${(d.b/94)*90}px` }}/>
                <div style={{ fontSize:10,color:C.textDim,fontWeight:600 }}>{d.m}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10 }}>
            <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14 }}>Live Jobs</div>
            <button className="btn btn-ghost btn-xs" onClick={()=>setPage("bookings")}>All →</button>
          </div>
          {BOOKINGS.filter(b=>["In Progress","On The Way","Assigned"].includes(b.status)).map(b=>(
            <div key={b.id} style={{ display:"flex",alignItems:"center",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.border}` }}>
              <div>
                <div style={{ fontSize:11,fontWeight:700,color:C.accent }}>{b.id}</div>
                <div style={{ fontSize:11,color:C.textMuted }}>{b.service}</div>
              </div>
              <SBadge s={b.status}/>
            </div>
          ))}
        </div>
      </div>
      <div className={isMobile?"":"g2"} style={{ gap:14 }}>
        <div className="card" style={{ marginBottom:isMobile?12:0 }}>
          <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:10 }}>Top Technicians</div>
          {TECHS.map((t,i)=>(
            <div key={t.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:i<TECHS.length-1?`1px solid ${C.border}`:"none" }}>
              <span style={{ fontSize:11,color:C.textDim,width:14,fontWeight:700 }}>#{i+1}</span>
              <Av init={t.av} size={30}/>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12,fontWeight:600 }}>{t.name}</div>
                <Stars r={t.rating}/>
              </div>
              <SBadge s={t.status}/>
            </div>
          ))}
        </div>
        <div className="card">
          <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:12 }}>Common Issues</div>
          {[["A/C Not Cooling",78],["Water Leaking",55],["Noisy Unit",42],["Bad Smell",34],["Won't Turn On",28]].map(([l,p],i)=>(
            <div key={i} style={{ marginBottom:10 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:4,fontSize:12 }}>
                <span style={{ color:C.textMuted }}>{l}</span><span style={{ fontWeight:600 }}>{p}%</span>
              </div>
              <PBar pct={p}/>
            </div>
          ))}
        </div>
      </div>
    </Pg>
  );
};

const BookingsPage = ({ isMobile }) => {
  const [filter,setFilter]=useState("All");
  const [search,setSearch]=useState("");
  const filtered=BOOKINGS.filter(b=>(filter==="All"||b.status===filter)&&(b.id+b.customer+b.service).toLowerCase().includes(search.toLowerCase()));
  return (
    <Pg isMobile={isMobile}>
      <div style={{ display:"flex",flexDirection:isMobile?"column":"row",gap:10,marginBottom:14 }}>
        <input className="inp" placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)} style={{ flex:1 }}/>
        <div className="tabbar" style={{ flexWrap:"wrap" }}>
          {["All","Pending","In Progress","Completed"].map(s=>(
            <button key={s} className={`tab ${filter===s?"on":""}`} onClick={()=>setFilter(s)}>{s}</button>
          ))}
        </div>
      </div>
      {isMobile?(
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {filtered.map(b=>(
            <div key={b.id} className="card" style={{ padding:14 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:8 }}>
                <span style={{ fontSize:12,fontWeight:700,color:C.accent }}>{b.id}</span>
                <SBadge s={b.status}/>
              </div>
              <div style={{ fontSize:13,fontWeight:600,marginBottom:2 }}>{b.customer}</div>
              <div style={{ fontSize:12,color:C.textMuted,marginBottom:6 }}>{b.service} · {b.date}</div>
              <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center" }}>
                <span style={{ fontFamily:"var(--fd)",fontWeight:700,color:C.success }}>{b.amount}</span>
                <button className="btn btn-ghost btn-xs"><Ic n="eye" s={13}/>View</button>
              </div>
            </div>
          ))}
        </div>
      ):(
        <div className="card" style={{ padding:0,overflow:"hidden" }}>
          <div style={{ overflowX:"auto" }}>
            <table className="tbl">
              <thead><tr><th style={{ paddingLeft:18 }}>ID</th><th>Customer</th><th>Service</th><th>Tech</th><th>Date</th><th>Amount</th><th>Status</th></tr></thead>
              <tbody>
                {filtered.map(b=>(
                  <tr key={b.id}>
                    <td style={{ paddingLeft:18 }}><div style={{ fontWeight:700,color:C.accent,fontSize:12 }}>{b.id}</div></td>
                    <td><div style={{ display:"flex",alignItems:"center",gap:8 }}><Av init={b.customer.split(" ").map(w=>w[0]).join("").slice(0,2)} size={24}/><span style={{ fontSize:13,color:C.text }}>{b.customer}</span></div></td>
                    <td style={{ fontSize:13 }}>{b.service}</td>
                    <td style={{ fontSize:13,color:b.tech==="Unassigned"?C.textDim:C.text }}>{b.tech}</td>
                    <td style={{ fontSize:12 }}>{b.date}</td>
                    <td style={{ fontFamily:"var(--fd)",fontWeight:700,color:C.success }}>{b.amount}</td>
                    <td><SBadge s={b.status}/></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Pg>
  );
};

const TechsPage = ({ isMobile }) => (
  <Pg isMobile={isMobile}>
    <div className={isMobile?"":"g2"} style={{ gap:14 }}>
      {TECHS.map((t,i)=>(
        <div key={t.id} className={`card afu d${i+1}`} style={{ marginBottom:isMobile?12:0 }}>
          <div style={{ display:"flex",gap:12,alignItems:"flex-start",marginBottom:12 }}>
            <Av init={t.av} size={44}/>
            <div style={{ flex:1 }}>
              <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3 }}>
                <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:15 }}>{t.name}</div>
                <SBadge s={t.status}/>
              </div>
              <div style={{ fontSize:11,color:C.textMuted,marginBottom:4 }}>{t.cert}</div>
              <Stars r={t.rating}/>
            </div>
          </div>
          <div className="g2" style={{ gap:8,marginBottom:12 }}>
            {[["Jobs",t.jobs],["Earnings",t.earnings],["Area",t.area]].map(([k,v],j)=>(
              <div key={j} style={j===2?{gridColumn:"1/-1"}:{}}>
                <div style={{ fontSize:9,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.05em",marginBottom:2 }}>{k}</div>
                <div style={{ fontSize:12,fontWeight:600 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display:"flex",gap:8 }}>
            <button className="btn btn-ghost btn-sm" style={{ flex:1,justifyContent:"center" }}><Ic n="eye" s={13}/>Profile</button>
            <button className="btn btn-primary btn-sm" style={{ flex:1,justifyContent:"center" }}><Ic n="send" s={13}/>Assign</button>
          </div>
        </div>
      ))}
    </div>
  </Pg>
);

const MapPage = ({ isMobile }) => (
  <Pg isMobile={isMobile} raw={isMobile}>
    <div style={{ display:"flex",flexDirection:isMobile?"column":"row",gap:14,padding:isMobile?"14px":0 }}>
      <div style={{ flex:1 }}>
        <div style={{ height:isMobile?280:460,background:"linear-gradient(135deg,#0F172A,#1E293B)",borderRadius:14,position:"relative",overflow:"hidden",border:`1px solid ${C.border}` }}>
          <div className="mgrid"/>
          <div style={{ position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",flexDirection:"column",gap:5 }}>
            <div style={{ fontSize:13,color:C.textMuted }}>🗺 Live Map · OpenStreetMap</div>
            <div style={{ fontSize:11,color:C.textDim }}>Bandar Seri Begawan, Brunei</div>
          </div>
          {[{x:42,y:35,n:"Hafiz",c:C.warning},{x:60,y:55,n:"Syafiq",c:C.accent},{x:28,y:62,n:"Rizwan",c:C.success},{x:75,y:40,n:"Firdaus",c:C.success}].map((p,i)=>(
            <div key={i} style={{ position:"absolute",left:`${p.x}%`,top:`${p.y}%`,transform:"translate(-50%,-50%)",zIndex:10 }}>
              <div style={{ width:30,height:30,borderRadius:"50%",background:`${p.c}25`,border:`2px solid ${p.c}`,display:"flex",alignItems:"center",justifyContent:"center" }}>
                <Ic n="tool" s={12} c={p.c}/>
              </div>
              <div className="glass" style={{ position:"absolute",bottom:"calc(100% + 4px)",left:"50%",transform:"translateX(-50%)",padding:"2px 6px",borderRadius:5,whiteSpace:"nowrap",fontSize:9,fontWeight:600 }}>{p.n}</div>
            </div>
          ))}
          <svg style={{ position:"absolute",inset:0,width:"100%",height:"100%",pointerEvents:"none" }}>
            <line x1="60%" y1="55%" x2="62%" y2="30%" stroke={C.accent} strokeWidth="1.5" strokeDasharray="5 4" opacity="0.6"/>
          </svg>
        </div>
      </div>
      {!isMobile&&(
        <div style={{ width:200,display:"flex",flexDirection:"column",gap:10 }}>
          <div className="card-sm">
            <div style={{ fontSize:9,color:C.textMuted,fontWeight:700,marginBottom:8,textTransform:"uppercase",letterSpacing:"0.06em" }}>Field Status</div>
            {TECHS.map(t=>(
              <div key={t.id} style={{ display:"flex",alignItems:"center",gap:8,padding:"6px 0",borderBottom:`1px solid ${C.border}` }}>
                <Av init={t.av} size={24}/>
                <div style={{ flex:1,fontSize:11,fontWeight:600 }}>{t.name.split(" ")[0]}</div>
                <SBadge s={t.status}/>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  </Pg>
);

const BookPage = ({ isMobile, setPage }) => {
  const [step,setStep]=useState(1);
  const [sel,setSel]=useState(null);
  const [cat,setCat]=useState("All");
  const steps=["Service","Location","Photos","Confirm"];
  const srvs=cat==="All"?SERVICES:SERVICES.filter(s=>s.cat===cat);
  return (
    <Pg isMobile={isMobile}>
      <div style={{ display:"flex",alignItems:"center",marginBottom:24 }}>
        {steps.map((s,i)=>(
          <div key={i} style={{ display:"flex",alignItems:"center",flex:1 }}>
            <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:3 }}>
              <div className={`scircle ${i+1<step?"sc-done":i+1===step?"sc-active":"sc-pending"}`}>
                {i+1<step?<Ic n="check" s={12} c="white"/>:i+1}
              </div>
              <span style={{ fontSize:isMobile?9:11,fontWeight:600,color:i+1===step?C.text:C.textDim,whiteSpace:"nowrap" }}>{s}</span>
            </div>
            {i<steps.length-1&&<div className={`sline ${i+1<step?"done":""}`}/>}
          </div>
        ))}
      </div>

      {step===1&&(
        <div className="afu">
          <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:21,fontWeight:700,marginBottom:4 }}>Select a service</h2>
          <div className="tabbar" style={{ marginBottom:14,width:"fit-content" }}>
            {["All","Residential","Commercial"].map(c=><button key={c} className={`tab ${cat===c?"on":""}`} onClick={()=>setCat(c)}>{c}</button>)}
          </div>
          <div className={isMobile?"g2":"g3"} style={{ gap:10,marginBottom:18 }}>
            {srvs.map((s,i)=>(
              <div key={i} onClick={()=>setSel(s)} style={{ background:sel===s?"rgba(37,99,235,.15)":C.surface,border:`1px solid ${sel===s?C.secondary:C.border}`,borderRadius:13,padding:13,cursor:"pointer",transition:"all .2s" }}>
                <div style={{ width:34,height:34,borderRadius:9,background:sel===s?`${C.secondary}30`:C.surfaceLight,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:8 }}>
                  <Ic n={s.icon} s={16} c={sel===s?C.secondary:C.accent}/>
                </div>
                <div style={{ fontSize:12,fontWeight:700,marginBottom:2 }}>{s.label}</div>
                {!isMobile&&<div style={{ fontSize:11,color:C.textMuted,marginBottom:6,lineHeight:1.4 }}>{s.desc}</div>}
                <div style={{ display:"flex",justifyContent:"space-between",gap:4,flexWrap:"wrap" }}>
                  <span style={{ fontSize:11,fontWeight:700,color:C.success }}>{s.price}</span>
                  <span style={{ fontSize:10,color:C.textDim }}>{s.time}</span>
                </div>
              </div>
            ))}
          </div>
          <button className="btn btn-primary" disabled={!sel} onClick={()=>setStep(2)} style={{ opacity:sel?1:0.4 }}>
            Continue <Ic n="arrow" s={14}/>
          </button>
        </div>
      )}

      {step===2&&(
        <div className="afu">
          <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:21,fontWeight:700,marginBottom:4 }}>Location & Schedule</h2>
          <p style={{ fontSize:13,color:C.textMuted,marginBottom:18 }}>Service: <strong style={{ color:C.accent }}>{sel?.label}</strong></p>
          <div style={{ display:"flex",flexDirection:"column",gap:12,marginBottom:18 }}>
            <div><label className="lbl">Service Address</label><input className="inp" defaultValue="Jalan Tungku, Gadong, BSB"/></div>
            <div className={isMobile?"":"g2"} style={{ gap:12 }}>
              <div style={{ marginBottom:isMobile?12:0 }}><label className="lbl">Preferred Date</label><input className="inp" type="date" defaultValue="2026-06-08"/></div>
              <div><label className="lbl">Preferred Time</label><select className="inp"><option>9:00 AM</option><option>10:00 AM</option><option>2:00 PM</option></select></div>
            </div>
            <div><label className="lbl">Notes (optional)</label><textarea className="inp" rows={3} placeholder="Describe the issue…"/></div>
          </div>
          <div style={{ display:"flex",gap:8 }}>
            <button className="btn btn-ghost btn-sm" onClick={()=>setStep(1)}>← Back</button>
            <button className="btn btn-primary btn-sm" onClick={()=>setStep(3)}>Continue <Ic n="arrow" s={14}/></button>
          </div>
        </div>
      )}

      {step===3&&(
        <div className="afu">
          <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:21,fontWeight:700,marginBottom:4 }}>Upload Photos</h2>
          <p style={{ fontSize:13,color:C.textMuted,marginBottom:18 }}>Help our tech diagnose faster</p>
          <div style={{ border:`2px dashed ${C.border}`,borderRadius:13,padding:isMobile?24:40,display:"flex",flexDirection:"column",alignItems:"center",gap:10,cursor:"pointer",marginBottom:14,background:"rgba(37,99,235,.03)" }}>
            <div style={{ width:44,height:44,borderRadius:12,background:`${C.secondary}20`,display:"flex",alignItems:"center",justifyContent:"center" }}><Ic n="upload" s={20} c={C.secondary}/></div>
            <div style={{ textAlign:"center" }}>
              <div style={{ fontSize:13,fontWeight:600,marginBottom:2 }}>Drop photos or videos here</div>
              <div style={{ fontSize:11,color:C.textMuted }}>JPG, PNG, MP4 up to 50MB</div>
            </div>
            <button className="btn btn-ghost btn-sm">Choose Files</button>
          </div>
          <div className="card" style={{ background:"rgba(6,182,212,.06)",border:`1px solid ${C.accent}30`,marginBottom:16 }}>
            <div style={{ display:"flex",gap:10,alignItems:"flex-start" }}>
              <div style={{ width:32,height:32,borderRadius:9,background:`${C.accent}20`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}><Ic n="zap" s={15} c={C.accent}/></div>
              <div>
                <div style={{ fontSize:12,fontWeight:700,color:C.accent,marginBottom:2 }}>AI HVAC Analysis</div>
                <div style={{ fontSize:12,color:C.textMuted,lineHeight:1.5 }}>Our AI will analyze your photos to identify probable faults.</div>
              </div>
            </div>
          </div>
          <div style={{ display:"flex",gap:8,flexWrap:"wrap" }}>
            <button className="btn btn-ghost btn-sm" onClick={()=>setStep(2)}>← Back</button>
            <button className="btn btn-ghost btn-sm" onClick={()=>setStep(4)}>Skip</button>
            <button className="btn btn-primary btn-sm" onClick={()=>setStep(4)}><Ic n="zap" s={13}/>Analyze & Continue</button>
          </div>
        </div>
      )}

      {step===4&&(
        <div className="afu">
          <h2 style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:21,fontWeight:700,marginBottom:4 }}>Confirm Booking</h2>
          <p style={{ fontSize:13,color:C.textMuted,marginBottom:16 }}>Review before submitting</p>
          <div className="card" style={{ marginBottom:12 }}>
            {[["Service",sel?.label],["Category",sel?.cat],["Address","Jalan Tungku, Gadong, BSB"],["Date & Time","Jun 8, 2026 · 9:00 AM"],["Est. Price",sel?.price],["Est. Duration",sel?.time]].map(([k,v],i,arr)=>(
              <div key={i} style={{ display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:i<arr.length-1?`1px solid ${C.border}`:"none" }}>
                <span style={{ fontSize:13,color:C.textMuted }}>{k}</span>
                <span style={{ fontSize:13,fontWeight:600 }}>{v}</span>
              </div>
            ))}
          </div>
          <div className="card" style={{ background:"rgba(16,185,129,.06)",border:`1px solid ${C.success}30`,marginBottom:16 }}>
            <div style={{ fontSize:13,color:C.success,fontWeight:700,marginBottom:2 }}>✓ 3 Nearby Technicians Available</div>
            <div style={{ fontSize:12,color:C.textMuted }}>You'll be matched automatically and can track in real time.</div>
          </div>
          <div style={{ display:"flex",gap:8 }}>
            <button className="btn btn-ghost btn-sm" onClick={()=>setStep(3)}>← Back</button>
            <button className="btn btn-accent" style={{ flex:1,justifyContent:"center" }} onClick={()=>setPage("dashboard")}><Ic n="check" s={14}/>Confirm Booking</button>
          </div>
        </div>
      )}
    </Pg>
  );
};

const CustomerDash = ({ setPage, isMobile, user }) => (
  <Pg isMobile={isMobile}>
    <div style={{ marginBottom:16 }}>
      <div style={{ fontSize:13,color:C.textMuted,marginBottom:3 }}>Good morning 👋</div>
      <h2 style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:isMobile?19:22,letterSpacing:"-0.02em" }}>
        {user?.name?.split(" ")[0]||"Welcome"}
      </h2>
    </div>
    <div className="card afu" style={{ background:"rgba(37,99,235,.06)",border:`1px solid ${C.secondary}30`,marginBottom:14 }}>
      <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:10,flexWrap:"wrap",gap:6 }}>
        <div>
          <div style={{ fontSize:10,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:3 }}>Active · BK-2401</div>
          <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:isMobile?15:18 }}>Air Conditioner Servicing</div>
          <div style={{ fontSize:11,color:C.textMuted,marginTop:2 }}>Jalan Tungku · Today, 10:00 AM</div>
        </div>
        <SBadge s="In Progress"/>
      </div>
      <div style={{ display:"flex",overflowX:"auto",gap:0,marginBottom:12,paddingBottom:2 }}>
        {["Confirmed","Assigned","On The Way","Arrived","In Progress","Done"].map((s,i)=>(
          <div key={i} style={{ display:"flex",alignItems:"center",flexShrink:0 }}>
            <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:2 }}>
              <div style={{ width:20,height:20,borderRadius:"50%",fontSize:9,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",background:i<=4?C.success:C.surfaceLight,color:i<=4?"white":C.textDim }}>
                {i<=4?"✓":i+1}
              </div>
              <div style={{ fontSize:8,color:i<=4?C.success:C.textDim,fontWeight:600,whiteSpace:"nowrap" }}>{s}</div>
            </div>
            {i<5&&<div style={{ height:2,width:14,background:i<4?C.success:C.border,marginBottom:12,flexShrink:0 }}/>}
          </div>
        ))}
      </div>
      <div style={{ background:C.surface,borderRadius:9,padding:11,display:"flex",alignItems:"center",gap:10 }}>
        <Av init="HR" size={36}/>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700,fontSize:13 }}>Hafiz Rahman</div>
          <Stars r={4.9}/>
        </div>
        <button className="btn btn-ghost btn-xs" style={{ padding:"6px" }}><Ic n="phone" s={14}/></button>
        <button className="btn btn-primary btn-xs"><Ic n="map" s={13}/>Track</button>
      </div>
    </div>
    <div className="g3" style={{ marginBottom:14 }}>
      {[["Bookings","12","inbox",C.secondary],["Spent","B$840","dollar",C.success],["Due","Sep 26","calendar",C.warning]].map(([l,v,n,c],i)=>(
        <div key={i} className={`scard afu d${i+1}`}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
            <div>
              <div style={{ fontSize:9,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4 }}>{l}</div>
              <div style={{ fontFamily:"var(--fd)",fontSize:isMobile?15:19,fontWeight:700 }}>{v}</div>
            </div>
            <div style={{ width:28,height:28,borderRadius:8,background:`${c}20`,display:"flex",alignItems:"center",justifyContent:"center" }}><Ic n={n} s={13} c={c}/></div>
          </div>
        </div>
      ))}
    </div>
    <div className="card" style={{ background:"rgba(245,158,11,.06)",border:`1px solid ${C.warning}30`,marginBottom:14 }}>
      <div style={{ display:"flex",gap:10,alignItems:"flex-start" }}>
        <div style={{ width:32,height:32,borderRadius:8,background:`${C.warning}20`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}><Ic n="bell" s={15} c={C.warning}/></div>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:13,fontWeight:700,marginBottom:2 }}>Maintenance Due in 3 Weeks</div>
          <div style={{ fontSize:12,color:C.textMuted,marginBottom:10 }}>Your Daikin 1.5HP unit is due for chemical cleaning.</div>
          <button className="btn btn-primary btn-sm" onClick={()=>setPage("book")}>Schedule Now <Ic n="arrow" s={12}/></button>
        </div>
      </div>
    </div>
    <div className="card">
      <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:10 }}>Recent Bookings</div>
      {BOOKINGS.slice(0,isMobile?3:4).map(b=>(
        <div key={b.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:`1px solid ${C.border}` }}>
          <div style={{ flex:1 }}>
            <span style={{ fontSize:11,fontWeight:700,color:C.accent }}>{b.id}</span>
            <div style={{ fontSize:12,fontWeight:500,marginTop:1 }}>{b.service}</div>
            <div style={{ fontSize:11,color:C.textMuted }}>{b.date}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:"var(--fd)",fontWeight:700,color:C.success,fontSize:13 }}>{b.amount}</div>
            <SBadge s={b.status}/>
          </div>
        </div>
      ))}
    </div>
  </Pg>
);

const TechDash = ({ isMobile, user }) => {
  const myJobs=BOOKINGS.filter(b=>b.tech==="Hafiz Rahman");
  return (
    <Pg isMobile={isMobile}>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontSize:13,color:C.textMuted,marginBottom:2 }}>Welcome back 👋</div>
        <h2 style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:isMobile?19:22,letterSpacing:"-0.02em" }}>
          {user?.name?.split(" ")[0]||"Technician"}
        </h2>
      </div>
      <div className="card afu" style={{ marginBottom:12 }}>
        <div style={{ display:"flex",alignItems:isMobile?"flex-start":"center",gap:12,flexDirection:isMobile?"column":"row" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <Av init={user?.name?.split(" ").map(w=>w[0]).join("").slice(0,2)||"TC"} size={44}/>
            <div>
              <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:16 }}>{user?.name||"Technician"}</div>
              <div style={{ fontSize:12,color:C.textMuted }}>ASHRAE Certified</div>
              <Stars r={4.9}/>
            </div>
          </div>
          <div style={{ display:"flex",gap:8,marginLeft:isMobile?0:"auto" }}>
            <button className="btn btn-success btn-sm"><span className="ndot"/>Available</button>
            <button className="btn btn-ghost btn-sm">Offline</button>
          </div>
        </div>
      </div>
      <div className="g4" style={{ marginBottom:12 }}>
        {[["Today","3","tool",C.accent],["Month","22","calendar",C.secondary],["Earnings","B$1,840","dollar",C.success],["Rating","4.9★","star",C.warning]].map(([l,v,n,c],i)=>(
          <div key={i} className={`scard afu d${i+1}`}>
            <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
              <div>
                <div style={{ fontSize:9,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:4 }}>{l}</div>
                <div style={{ fontFamily:"var(--fd)",fontSize:isMobile?14:18,fontWeight:700 }}>{v}</div>
              </div>
              <div style={{ width:28,height:28,borderRadius:8,background:`${c}20`,display:"flex",alignItems:"center",justifyContent:"center" }}><Ic n={n} s={13} c={c}/></div>
            </div>
          </div>
        ))}
      </div>
      <div className="card" style={{ border:`1px solid ${C.accent}40`,background:"rgba(6,182,212,.05)",marginBottom:12 }}>
        <div style={{ fontSize:10,color:C.accent,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.07em",marginBottom:7 }}>Current Job · BK-2401</div>
        <div style={{ display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:6,marginBottom:10 }}>
          <div>
            <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:15 }}>A/C Servicing</div>
            <div style={{ fontSize:12,color:C.textMuted,marginTop:1 }}>Ahmad Razif · Jalan Tungku</div>
          </div>
          <SBadge s="In Progress"/>
        </div>
        <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
          {[["map","Navigate"],["camera","Photos"],["file","Report"],["check","Complete","btn-success"]].map(([n,l,cls],i)=>(
            <button key={i} className={`btn ${cls||"btn-ghost"} btn-sm`} style={{ flex:isMobile?"1 1 40%":"1",justifyContent:"center" }}><Ic n={n} s={12}/>{l}</button>
          ))}
        </div>
      </div>
      <div className="card">
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:10 }}>Upcoming Jobs</div>
        {myJobs.filter(b=>b.status!=="Completed").map(b=>(
          <div key={b.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"9px 0",borderBottom:`1px solid ${C.border}` }}>
            <div style={{ width:34,height:34,borderRadius:9,background:C.surfaceLight,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0 }}><Ic n="tool" s={14} c={C.accent}/></div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:13,fontWeight:600 }}>{b.service}</div>
              <div style={{ fontSize:11,color:C.textMuted }}>{b.customer} · {b.time}</div>
            </div>
            <SBadge s={b.status}/>
          </div>
        ))}
      </div>
    </Pg>
  );
};

const RevenuePage = ({ isMobile }) => (
  <Pg isMobile={isMobile}>
    <div className="g3" style={{ marginBottom:14 }}>
      {[["Revenue MTD","B$13,400","+31%",C.success],["Outstanding","B$2,840","5 invoices",C.warning],["Total YTD","B$55,100","+44%",C.accent]].map(([l,v,d,c],i)=>(
        <div key={i} className={`scard afu d${i+1}`}>
          <div style={{ fontSize:9,color:C.textDim,fontWeight:600,textTransform:"uppercase",letterSpacing:"0.06em",marginBottom:6 }}>{l}</div>
          <div style={{ fontFamily:"var(--fd)",fontSize:isMobile?18:24,fontWeight:700,marginBottom:4 }}>{v}</div>
          <span style={{ fontSize:11,color:c,fontWeight:600 }}>{d}</span>
        </div>
      ))}
    </div>
    <div className={isMobile?"":"g2"} style={{ gap:14,marginBottom:14 }}>
      <div className="card" style={{ marginBottom:isMobile?12:0 }}>
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:14 }}>Revenue Trend</div>
        <div style={{ display:"flex",alignItems:"flex-end",gap:8,height:100 }}>
          {CHART.map((d,i)=>(
            <div key={i} className="cbar">
              <div style={{ fontSize:9,color:C.textMuted,marginBottom:2 }}>B${(d.r/1000).toFixed(1)}K</div>
              <div className="cbar-fill" style={{ height:`${(d.r/13400)*88}px` }}/>
              <div style={{ fontSize:9,color:C.textDim,fontWeight:600 }}>{d.m}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:12 }}>By Category</div>
        {[["Residential",52,"B$6,968"],["Commercial",31,"B$4,154"],["Chemical",10,"B$1,340"],["Gas",7,"B$938"]].map(([l,p,a],i)=>(
          <div key={i} style={{ marginBottom:10 }}>
            <div style={{ display:"flex",justifyContent:"space-between",marginBottom:3,fontSize:12 }}>
              <span style={{ color:C.textMuted }}>{l}</span><span style={{ fontWeight:600,color:C.success }}>{a}</span>
            </div>
            <PBar pct={p}/>
          </div>
        ))}
      </div>
    </div>
    <div className="card">
      <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:10 }}>Transactions</div>
      {BOOKINGS.map(b=>(
        <div key={b.id} style={{ display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${C.border}` }}>
          <div style={{ flex:1 }}>
            <span style={{ fontSize:11,fontWeight:700,color:C.accent }}>INV-{b.id.replace("BK-","")}</span>
            <div style={{ fontSize:12,marginTop:1 }}>{b.customer}</div>
          </div>
          <div style={{ textAlign:"right" }}>
            <div style={{ fontFamily:"var(--fd)",fontWeight:700,color:C.success,fontSize:13 }}>{b.amount}</div>
            <span className={`badge ${b.status==="Completed"?"b-green":"b-yellow"}`}>{b.status==="Completed"?"Paid":"Pending"}</span>
          </div>
        </div>
      ))}
    </div>
  </Pg>
);

// ─── PROFILE PAGE ──────────────────────────────────────────────────────────────
const ProfilePage = ({ isMobile, user, role }) => {
  const { logout } = useAuth();
  const initials=(user?.name||"").split(" ").map(w=>w[0]||"").join("").slice(0,2).toUpperCase()||"U";
  return (
    <Pg isMobile={isMobile}>
      <div className="card afu" style={{ textAlign:"center",marginBottom:14 }}>
        <Av init={initials} size={64} g="linear-gradient(135deg,#2563EB,#06B6D4)" st={{ margin:"0 auto 12px" }}/>
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:20,marginBottom:4 }}>{user?.name||"User"}</div>
        <div style={{ fontSize:13,color:C.textMuted,marginBottom:8 }}>{user?.email}</div>
        <span className={`badge ${role==="admin"?"b-red":role==="technician"?"b-cyan":"b-blue"}`}>
          {role==="admin"?"🛡 Admin":role==="technician"?"🔧 Technician":"👤 Customer"}
        </span>
      </div>
      <div className="card" style={{ marginBottom:12 }}>
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:14 }}>Account Details</div>
        {[["Full Name",user?.name||"—"],["Email",user?.email||"—"],["Role",role],["Member Since","June 2026"]].map(([k,v],i)=>(
          <div key={i} style={{ display:"flex",justifyContent:"space-between",padding:"10px 0",borderBottom:i<3?`1px solid ${C.border}`:"none" }}>
            <span style={{ fontSize:13,color:C.textMuted }}>{k}</span>
            <span style={{ fontSize:13,fontWeight:500 }}>{v}</span>
          </div>
        ))}
      </div>
      <div className="card" style={{ marginBottom:12 }}>
        <div style={{ fontFamily:"var(--fd)",fontWeight:700,fontSize:14,marginBottom:12 }}>Security</div>
        <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center",marginBottom:8 }}>
          <Ic n="lock" s={14}/>Change Password
        </button>
        <button className="btn btn-ghost" style={{ width:"100%",justifyContent:"center" }}>
          <Ic n="bell" s={14}/>Notification Preferences
        </button>
      </div>
      <button className="btn btn-danger" style={{ width:"100%",justifyContent:"center" }} onClick={logout}>
        <Ic n="logout" s={14}/>Sign Out
      </button>
    </Pg>
  );
};

// ─── PAGE TITLES ──────────────────────────────────────────────────────────────
const TITLES = {
  dashboard:"Dashboard",bookings:"Bookings",customers:"Customers",
  technicians:"Technicians",revenue:"Revenue",map:"Live Map",
  reviews:"Reviews",settings:"Settings",book:"Book a Service",
  history:"History",invoices:"Invoices",profile:"My Profile",
  jobs:"My Jobs",calendar:"Calendar",earnings:"Earnings",
};

// ─── AUTH PROVIDER ────────────────────────────────────────────────────────────
function AuthProvider({ children }) {
  const [user, setUser]   = useState(null);   // { name, email, role, id }
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Restore session from localStorage
    const saved = localStorage.getItem("synergy_user");
    if (saved) { try { setUser(JSON.parse(saved)); } catch {} }
    setReady(true);
  }, []);

  const login = (u) => {
    setUser(u);
    localStorage.setItem("synergy_user", JSON.stringify(u));
  };
  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("synergy_user");
    localStorage.removeItem("sb_session");
    setUser(null);
  };

  return (
    <AuthCtx.Provider value={{ user, login, logout, ready }}>
      {children}
    </AuthCtx.Provider>
  );
}

// ─── MAIN SHELL ───────────────────────────────────────────────────────────────
function Shell() {
  const { user, login, ready } = useAuth();
  const [page, setPage] = useState("dashboard");
  const [drawer, setDrawer] = useState(false);
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  if (!ready) return (
    <div style={{ minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center" }}>
      <div style={{ textAlign:"center" }}>
        <Spinner/>
        <div style={{ marginTop:10,fontSize:13,color:C.textMuted }}>Loading…</div>
      </div>
    </div>
  );

  if (!user) return <AuthScreen onAuth={login}/>;

  const role = user.role;
  const title = TITLES[page] || page;

  const renderPage = () => {
    const p = { isMobile, setPage, user, role };
    if (role==="admin") {
      if (page==="dashboard")   return <AdminDash {...p}/>;
      if (page==="bookings")    return <BookingsPage {...p}/>;
      if (page==="technicians") return <TechsPage {...p}/>;
      if (page==="revenue")     return <RevenuePage {...p}/>;
      if (page==="map")         return <MapPage {...p}/>;
      if (page==="profile")     return <ProfilePage {...p}/>;
    }
    if (role==="customer") {
      if (page==="dashboard") return <CustomerDash {...p}/>;
      if (page==="book")      return <BookPage {...p}/>;
      if (page==="bookings")  return <BookingsPage {...p}/>;
      if (page==="profile")   return <ProfilePage {...p}/>;
    }
    if (role==="technician") {
      if (page==="dashboard") return <TechDash {...p}/>;
      if (page==="map")       return <MapPage {...p}/>;
      if (page==="earnings")  return <RevenuePage {...p}/>;
      if (page==="profile")   return <ProfilePage {...p}/>;
    }
    return (
      <Pg isMobile={isMobile}>
        <div style={{ textAlign:"center",padding:"40px 0" }}>
          <Ic n="settings" s={36} c={C.border}/>
          <div style={{ marginTop:12,fontFamily:"var(--fd)",fontSize:17,fontWeight:700 }}>{title}</div>
          <div style={{ marginTop:6,fontSize:13,color:C.textMuted }}>Coming soon</div>
        </div>
      </Pg>
    );
  };

  return (
    <>
      {/* Mobile drawer */}
      {drawer && (
        <>
          <div className="drawer-overlay" onClick={()=>setDrawer(false)}/>
          <div className="drawer glass-strong">
            <SidebarContent role={role} activePage={page} setPage={setPage} onClose={()=>setDrawer(false)} user={user}/>
          </div>
        </>
      )}

      <div style={{ display:"flex",minHeight:"100vh" }}>
        {/* Desktop sidebar */}
        {isDesktop && (
          <div style={{ width:210,flexShrink:0,position:"sticky",top:0,height:"100vh",overflowY:"auto" }}>
            <SidebarContent role={role} activePage={page} setPage={setPage} user={user}/>
          </div>
        )}

        {/* Main */}
        <div style={{ flex:1,display:"flex",flexDirection:"column",minWidth:0,overflowX:"hidden" }}>
          <TopBar title={title} role={role} isMobile={isMobile} isTablet={isTablet}
            onMenuOpen={()=>setDrawer(true)} user={user}/>
          <main style={{ flex:1,overflowY:"auto" }}>
            {renderPage()}
          </main>
        </div>
      </div>

      {/* Mobile bottom nav */}
      {isMobile && <BottomNav role={role} activePage={page} setPage={setPage}/>}
    </>
  );
}

// ─── ROOT ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <>
      <style>{CSS}</style>
      <AuthProvider>
        <Shell/>
      </AuthProvider>
    </>
  );
}
