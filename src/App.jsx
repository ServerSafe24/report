// src/App.jsx
// ═══════════════════════════════════════════════════════════════════
// SAFELAND SAFE-REPORT — Web Responsive + Supabase v2.0
// ✅ Auth real (email/password via Supabase)
// ✅ Base de datos centralizada (PostgreSQL en Supabase)
// ✅ Storage de imágenes y PDFs en Supabase Storage
// ✅ Historial compartido multiusuario
// ✅ Cola offline con sync automático al volver online
// ✅ Realtime: cambios de otros dispositivos en vivo
// ✅ Toda la UI/UX anterior preservada
// ═══════════════════════════════════════════════════════════════════
import React, { useState, useEffect, useRef, useCallback } from "react";
import { supabase, uploadPDF } from "./supabaseClient";
import { useClients } from "./useClients";
import { useReports } from "./useReports";

// ── COLORES ──────────────────────────────────────────────────────
const C = {
  brand:"#B9C937",brandD:"rgba(185,201,55,0.15)",brandG:"rgba(185,201,55,0.28)",
  carbon:"#3D434D",carbonL:"#4D5563",
  bg:"#F4F5F7",shell:"#FFFFFF",surf:"#F4F5F7",
  card:"#FFFFFF",card2:"#F8F9FA",card3:"#EEF0F2",
  t1:"#3D434D",t2:"#7A828E",t3:"#A8B0BA",
  b:"rgba(61,67,77,0.10)",b2:"rgba(61,67,77,0.18)",
  ok:"#4CAF50",warn:"#F59E0B",err:"#EF4444",
};

// ── ESTILOS GLOBALES ──────────────────────────────────────────────
const GS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;1,400&family=DM+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
html,body,#root{height:100%;width:100%;}
body{font-family:'DM Sans',sans-serif;background:#E8EAF0;color:#3D434D;-webkit-font-smoothing:antialiased;}
input,textarea,button,select{font-family:'DM Sans',sans-serif;}
textarea{resize:none;}
::-webkit-scrollbar{width:5px;height:5px;}
::-webkit-scrollbar-thumb{background:rgba(185,201,55,0.45);border-radius:3px;}
::-webkit-scrollbar-track{background:transparent;}
@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.fadeUp{animation:fadeUp .22s ease forwards;}
.spin{animation:spin .7s linear infinite;}

.app-root{display:flex;flex-direction:column;height:100vh;width:100vw;overflow:hidden;background:${C.bg};}
.app-header{background:${C.carbon};border-bottom:3px solid ${C.brand};display:flex;align-items:center;padding:0 20px;height:56px;flex-shrink:0;z-index:100;gap:16px;}
.app-header-logo{display:flex;align-items:center;gap:10px;}
.app-header-logo-icon{width:32px;height:32px;background:${C.brand};border-radius:8px;display:flex;align-items:center;justify-content:center;}
.app-header-title{font-size:15px;font-weight:700;color:white;letter-spacing:-.3px;}
.app-header-sub{font-size:10px;color:${C.brand};font-weight:600;letter-spacing:.08em;text-transform:uppercase;}
.app-header-spacer{flex:1;}
.app-header-user{display:flex;align-items:center;gap:8px;cursor:pointer;padding:5px 10px;border-radius:8px;transition:background .15s;}
.app-header-user:hover{background:rgba(255,255,255,0.08);}
.app-header-avatar{width:30px;height:30px;background:${C.brand};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:700;color:${C.carbon};}
.app-header-username{font-size:12px;color:white;font-weight:500;}
.app-body{display:flex;flex:1;overflow:hidden;}
.sidebar{width:220px;background:${C.carbon};display:flex;flex-direction:column;padding:16px 0;flex-shrink:0;border-right:1px solid rgba(255,255,255,0.07);}
.sidebar-nav-item{display:flex;align-items:center;gap:10px;padding:10px 20px;cursor:pointer;border:none;background:none;width:100%;text-align:left;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:500;color:rgba(255,255,255,0.5);transition:all .15s;position:relative;}
.sidebar-nav-item:hover{color:rgba(255,255,255,0.85);background:rgba(255,255,255,0.05);}
.sidebar-nav-item.active{color:${C.brand};background:rgba(185,201,55,0.1);}
.sidebar-nav-item.active::before{content:'';position:absolute;left:0;top:0;bottom:0;width:3px;background:${C.brand};border-radius:0 2px 2px 0;}
.sidebar-new-btn{margin:12px 16px 0;background:${C.brand};border:none;border-radius:10px;padding:11px 14px;display:flex;align-items:center;justify-content:center;gap:8px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;color:${C.carbon};cursor:pointer;box-shadow:0 4px 14px rgba(185,201,55,0.4);transition:transform .15s,box-shadow .15s;}
.sidebar-new-btn:hover{transform:translateY(-1px);box-shadow:0 6px 18px rgba(185,201,55,0.5);}
.main-content{flex:1;overflow:hidden;display:flex;flex-direction:column;background:${C.bg};}
.main-scroll{flex:1;overflow-y:auto;padding:24px;}
.content-card{background:white;border-radius:12px;border:1px solid ${C.b};box-shadow:0 2px 8px rgba(0,0,0,0.06);overflow:hidden;}
.content-card+.content-card{margin-top:16px;}
.section-header{background:${C.carbon};padding:10px 16px;display:flex;align-items:center;justify-content:space-between;}
.section-header-title{font-size:10px;font-weight:700;color:${C.brand};text-transform:uppercase;letter-spacing:.08em;}
.fields-grid{display:grid;grid-template-columns:1fr 1fr;gap:0;}
.stats-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:24px;}
.reports-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;}
.bottom-nav{display:none;background:${C.carbon};border-top:2px solid ${C.brand};padding:6px 0 env(safe-area-inset-bottom,10px);}
.bottom-nav-item{flex:1;display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:none;cursor:pointer;padding:4px 0;position:relative;font-family:'DM Sans',sans-serif;}
.bottom-nav-item.active::before{content:'';position:absolute;top:0;left:50%;transform:translateX(-50%);width:24px;height:2px;background:${C.brand};border-radius:1px;}
.bottom-nav-fab{width:46px;height:46px;background:${C.brand};border-radius:14px;display:flex;align-items:center;justify-content:center;color:${C.carbon};box-shadow:0 4px 14px rgba(185,201,55,0.5);margin-top:-14px;}


@media(max-width:768px){
  .sidebar{display:none;}
  .bottom-nav{display:flex;}
  .main-scroll{padding:16px;}
  .app-header-username{display:none;}
  .reports-grid{grid-template-columns:1fr;}
  .stats-grid{gap:8px;grid-template-columns:1fr;}
  .editor-layout{grid-template-columns:1fr !important;}
  .preview-layout{grid-template-columns:1fr !important;}
  .detail-grid{grid-template-columns:1fr !important;}
  .prof-grid{grid-template-columns:1fr !important;}

  .page-title{font-size:18px;}
  .page-actions{
    width:100%;
    margin-left:0;
    display:grid;
    grid-template-columns:1fr 1fr;
    gap:8px;
  }
    .main-scroll{
    padding:16px;
    overflow-x:hidden;
  }

  .reports-grid{
    grid-template-columns:1fr;
    overflow-x:hidden;
  }

  .reports-grid > *{
    min-width:0;
  }

  .content-card{
    min-width:0;
  }
  .page-actions .btn-primary,
  .page-actions .btn-secondary{
    width:100%;
    justify-content:center;
  }
}
@media(min-width:769px) and (max-width:1024px){.sidebar{width:180px;}.main-scroll{padding:20px;}}
@media(min-width:769px){.bottom-nav{display:none !important;}}
.ai-panel-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.4);z-index:200;display:flex;align-items:flex-end;justify-content:center;}
@media(min-width:769px){.ai-panel-overlay{align-items:center;}}
.ai-panel{background:white;width:100%;max-width:520px;border-radius:16px 16px 0 0;padding:20px;max-height:65vh;overflow-y:auto;box-shadow:0 -8px 32px rgba(0,0,0,0.18);}
@media(min-width:769px){.ai-panel{border-radius:16px;max-height:70vh;box-shadow:0 20px 60px rgba(0,0,0,0.25);}}
.toast-wrap{position:fixed;top:68px;left:50%;transform:translateX(-50%);z-index:300;pointer-events:none;}
.toast-inner{background:${C.carbon};border:1.5px solid ${C.brand};border-radius:10px;padding:10px 18px;font-size:11px;color:white;text-align:center;box-shadow:0 8px 24px rgba(0,0,0,0.25);line-height:1.5;white-space:pre-line;animation:fadeIn .2s ease;}
.toast-inner.error{background:#5C1A1A;}.toast-inner.success{background:#1A4A1A;}.toast-inner.warn{background:#4A3000;}
.editor-layout{display:grid;grid-template-columns:300px 1fr;gap:20px;align-items:start;}
.preview-layout{display:grid;grid-template-columns:1fr 360px;gap:20px;align-items:start;}
.detail-grid{display:grid;grid-template-columns:300px 1fr;gap:16px;align-items:start;}
.prof-grid{display:grid;grid-template-columns:280px 1fr;gap:20px;align-items:start;}
.page-header{display:flex;align-items:center;gap:12px;margin-bottom:20px;flex-wrap:wrap;}
.page-back-btn{width:34px;height:34px;background:white;border:1.5px solid ${C.b2};border-radius:9px;display:flex;align-items:center;justify-content:center;cursor:pointer;color:${C.t1};flex-shrink:0;box-shadow:0 1px 3px rgba(0,0,0,0.06);}
.page-back-btn:hover{border-color:${C.brand};color:${C.carbon};}
.page-title{font-size:18px;font-weight:700;color:${C.t1};letter-spacing:-.4px;}
.page-subtitle{font-size:12px;color:${C.t2};margin-top:2px;}
.page-actions{width:100%; margin-left:0;display:grid;grid-template-columns:1fr 1fr;}
.page-actions .btn-primary,
  .page-actions .btn-secondary{
    justify-content:center;
    width:100%;
  }
 
.btn-primary{background:${C.brand};border:none;border-radius:9px;padding:10px 20px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:700;color:${C.carbon};cursor:pointer;display:inline-flex;align-items:center;gap:7px;box-shadow:0 4px 12px rgba(185,201,55,0.35);transition:all .15s;}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(185,201,55,0.45);}
.btn-primary:disabled{opacity:.55;cursor:not-allowed;transform:none;}
.btn-secondary{background:white;border:1.5px solid ${C.b2};border-radius:9px;padding:10px 20px;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;color:${C.t1};cursor:pointer;display:inline-flex;align-items:center;gap:7px;transition:all .15s;}
.btn-secondary:hover{border-color:${C.brand};color:${C.carbon};}
.btn-danger{background:rgba(239,68,68,0.07);border:1px solid rgba(239,68,68,0.2);border-radius:8px;padding:8px 14px;font-family:'DM Sans',sans-serif;font-size:12px;font-weight:600;color:#EF4444;cursor:pointer;display:inline-flex;align-items:center;gap:5px;}
.search-bar{display:flex;align-items:center;gap:10px;background:white;border:1.5px solid ${C.b2};border-radius:10px;padding:10px 14px;margin-bottom:14px;box-shadow:0 1px 4px rgba(0,0,0,0.06);}
.search-bar input{background:transparent;border:none;font-size:13px;color:${C.t1};outline:none;flex:1;}
.filter-chips{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px;}
.filter-chip{padding:5px 14px;border-radius:20px;font-size:11px;font-weight:600;border:1.5px solid ${C.b};background:white;color:${C.t2};cursor:pointer;transition:all .15s;white-space:nowrap;}
.filter-chip.active{border-color:${C.brand};background:rgba(185,201,55,0.12);color:${C.carbon};}

/* Sync indicator */
.sync-bar{display:flex;align-items:center;gap:8px;padding:6px 14px;background:rgba(245,158,11,0.1);border-bottom:1px solid rgba(245,158,11,0.25);font-size:11px;color:#7A4A00;font-weight:500;}
.online-dot{width:7px;height:7px;border-radius:50%;background:${C.ok};flex-shrink:0;}
.offline-dot{width:7px;height:7px;border-radius:50%;background:${C.t3};flex-shrink:0;}

.splash-screen{
  position:fixed;
  inset:0;
  overflow:hidden;
  display:flex;
  flex-direction:column;
  align-items:center;
  justify-content:center;
  background:
    radial-gradient(circle at top, rgba(185,201,55,0.10), transparent 28%),
    linear-gradient(180deg, #F7F8FA 0%, #EEF1F5 100%);
  z-index:99999;
}

.splash-bg-soft{
  position:absolute;
  inset:0;
  background:
    linear-gradient(rgba(47,53,66,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(47,53,66,0.03) 1px, transparent 1px);
  background-size:28px 28px;
  mask-image:radial-gradient(circle at center, black 35%, transparent 88%);
  opacity:.45;
}

.splash-glow{
  position:absolute;
  border-radius:50%;
  filter:blur(70px);
  opacity:.22;
  pointer-events:none;
}

.splash-glow-left{
  width:220px;
  height:220px;
  background:rgba(185,201,55,0.38);
  top:18%;
  left:18%;
}

.splash-glow-right{
  width:240px;
  height:240px;
  background:rgba(61,67,77,0.16);
  bottom:15%;
  right:15%;
}

.splash-logo-shell{
  position:relative;
  width:178px;
  height:178px;
  border-radius:42px;
  background:linear-gradient(180deg, rgba(255,255,255,0.82), rgba(255,255,255,0.58));
  border:1px solid rgba(61,67,77,0.08);
  box-shadow:
    0 20px 55px rgba(37,44,54,0.14),
    inset 0 1px 0 rgba(255,255,255,0.85);
  backdrop-filter:blur(12px);
  display:flex;
  align-items:center;
  justify-content:center;
  opacity:0;
  transform:translateY(16px) scale(.88);
}

.splash-logo-ring{
  position:absolute;
  inset:10px;
  border-radius:34px;
  border:1px solid rgba(185,201,55,0.22);
  box-shadow:
    0 0 0 1px rgba(255,255,255,0.45) inset,
    0 0 24px rgba(185,201,55,0.10);
}

.splash-logo-inner{
  width:138px;
  height:138px;
  border-radius:30px;
  background:linear-gradient(180deg, #FFFFFF 0%, #F3F5F8 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,0.95),
    0 10px 26px rgba(61,67,77,0.08);
  display:flex;
  align-items:center;
  justify-content:center;
  overflow:hidden;
}

.splash-logo-img{
  width:104px;
  height:104px;
  object-fit:contain;
  border-radius:24px;
  filter:drop-shadow(0 10px 20px rgba(185,201,55,0.16));
}

.splash-brand-wrap{
  margin-top:18px;
  text-align:center;
  opacity:0;
  transform:translateY(10px);
}

.splash-brand-name{
  font-size:28px;
  font-weight:800;
  letter-spacing:-0.03em;
  color:#2F3542;
}

.splash-brand-sub{
  margin-top:4px;
  font-size:11px;
  font-weight:800;
  letter-spacing:.22em;
  text-transform:uppercase;
  color:#B9C937;
}

.splash-screen.enter .splash-logo-shell{
  animation:splashLogoIn .95s cubic-bezier(.22,.9,.24,1) forwards;
}

.splash-screen.enter .splash-brand-wrap{
  animation:splashTextIn .75s ease .28s forwards;
}

.splash-screen.settle .splash-logo-shell{
  opacity:1;
  transform:translateY(0) scale(1);
  animation:splashFloat 2.2s ease-in-out infinite;
}

.splash-screen.settle .splash-logo-inner{
  animation:splashGlowPulse 2.2s ease-in-out infinite;
}

.splash-screen.settle .splash-brand-wrap{
  opacity:1;
  transform:translateY(0);
}

.splash-screen.exit{
  animation:splashFadeOut .42s ease forwards;
}

@keyframes splashLogoIn{
  0%{
    opacity:0;
    transform:translateY(20px) scale(.86);
    box-shadow:
      0 8px 20px rgba(37,44,54,0.08),
      inset 0 1px 0 rgba(255,255,255,0.75);
  }
  62%{
    opacity:1;
    transform:translateY(-2px) scale(1.02);
    box-shadow:
      0 26px 65px rgba(37,44,54,0.18),
      0 0 24px rgba(185,201,55,0.12),
      inset 0 1px 0 rgba(255,255,255,0.92);
  }
  100%{
    opacity:1;
    transform:translateY(0) scale(1);
    box-shadow:
      0 20px 55px rgba(37,44,54,0.14),
      inset 0 1px 0 rgba(255,255,255,0.85);
  }
}

@keyframes splashTextIn{
  from{
    opacity:0;
    transform:translateY(10px);
  }
  to{
    opacity:1;
    transform:translateY(0);
  }
}

@keyframes splashFloat{
  0%,100%{
    transform:translateY(0) scale(1);
  }
  50%{
    transform:translateY(-3px) scale(1.01);
  }
}

@keyframes splashGlowPulse{
  0%,100%{
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,0.95),
      0 10px 26px rgba(61,67,77,0.08);
  }
  50%{
    box-shadow:
      inset 0 1px 0 rgba(255,255,255,0.98),
      0 12px 32px rgba(61,67,77,0.10),
      0 0 20px rgba(185,201,55,0.12);
  }
}

@keyframes splashFadeOut{
  from{
    opacity:1;
  }
  to{
    opacity:0;
    visibility:hidden;
  }
}

.img-card-premium{
  background:white;
  border:1px solid #E4E8EE;
  border-radius:14px;
  padding:10px;
  box-shadow:0 4px 10px rgba(0,0,0,.05);
}

.img-preview-wrap{
  position:relative;
}

.img-thumb-premium{
  width:100%;
  height:120px;
  object-fit:cover;
  border-radius:12px;
  border:1px solid #DCE2EA;
  display:block;
}

.img-badge{
  position:absolute;
  top:8px;
  left:8px;
  background:rgba(61,67,77,.85);
  color:white;
  font-size:10px;
  font-weight:700;
  padding:4px 8px;
  border-radius:8px;
}

.img-remove-premium{
  position:absolute;
  top:8px;
  right:8px;
  width:26px;
  height:26px;
  border:none;
  border-radius:50%;
  background:rgba(255,255,255,.92);
  color:#D33;
  font-size:14px;
  cursor:pointer;
  box-shadow:0 2px 5px rgba(0,0,0,.12);
  display:flex;
  align-items:center;
  justify-content:center;
}

.img-caption-premium{
  margin-top:10px;
  width:100%;
  border:1px solid #D8DEE6;
  border-radius:10px;
  padding:10px 12px;
  font-size:12px;
  outline:none;
  color:${C.t1};
  background:white;
}

.img-caption-premium:focus{
  border-color:${C.brand};
  box-shadow:0 0 0 3px rgba(185,201,55,.12);
}

.img-viewer-overlay{
  position:fixed;
  inset:0;
  background:rgba(0,0,0,.78);
  display:flex;
  align-items:center;
  justify-content:center;
  padding:20px;
  z-index:9999;
  animation:fadeIn .18s ease;
}

.img-viewer-box{
  position:relative;
  max-width:min(92vw, 900px);
  max-height:90vh;
  display:flex;
  flex-direction:column;
  align-items:center;
  gap:10px;
}

.img-viewer-full{
  max-width:100%;
  max-height:75vh;
  object-fit:contain;
  border-radius:14px;
  box-shadow:0 12px 40px rgba(0,0,0,.35);
  background:white;
}

.img-viewer-close{
  position:absolute;
  top:-10px;
  right:-10px;
  width:34px;
  height:34px;
  border:none;
  border-radius:50%;
  background:white;
  color:#D33;
  font-size:18px;
  cursor:pointer;
  box-shadow:0 4px 12px rgba(0,0,0,.18);
  display:flex;
  align-items:center;
  justify-content:center;
}

.img-viewer-caption{
  background:rgba(255,255,255,.95);
  color:${C.t1};
  font-size:12px;
  padding:10px 14px;
  border-radius:10px;
  max-width:100%;
  text-align:center;
}

@media(max-width:768px){
  .img-thumb-premium{
    height:110px;
  }
}

`
;

// ── UTILS ──────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2, 9);
const nowStr = () => new Date().toLocaleDateString("es-ES", { day: "2-digit", month: "long", year: "numeric" });
const isEditable = (status) => !["sent"].includes(status);

// ── ICONOS ──────────────────────────────────────────────────────────
const Ico = {
  back:   <svg viewBox="0 0 16 16" fill="none" width="16" height="16"><path d="M10 3L5 8l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  plus:   <svg viewBox="0 0 16 16" fill="none" width="16" height="16"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"/></svg>,
  ai:     <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M8 2l1.5 4H14l-3.5 2.5 1.3 4L8 10 4.2 12.5l1.3-4L2 6h4.5z" stroke="currentColor" strokeWidth="1.2"/></svg>,
  cam:    <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><rect x="1" y="4" width="14" height="10" rx="2" stroke="currentColor" strokeWidth="1.2"/><circle cx="8" cy="9" r="2.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5.5 4l1-2h3l1 2" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>,
  doc:    <svg viewBox="0 0 16 16" fill="none" width="16" height="16"><rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/></svg>,
  send:   <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M14 2L2 7l5 2m7-7L9 14l-2-5m7-7L7 9" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>,
  pdf:    <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><rect x="2" y="1" width="10" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M5 5h4M5 8h4M5 11h2" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/><path d="M10 1v4h4" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/></svg>,
  search: <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><circle cx="6.5" cy="6.5" r="4.5" stroke="currentColor" strokeWidth="1.3"/><path d="M10 10l3.5 3.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>,
  check:  <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M3 8l3.5 3.5L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  trash:  <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M2 4h12M5 4V2.5A.5.5 0 015.5 2h5a.5.5 0 01.5.5V4M6 7v5M10 7v5M3 4l1 9.5A.5.5 0 004.5 14h7a.5.5 0 00.5-.5L13 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>,
  eye:    <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M1 8s2.5-5 7-5 7 5 7 5-2.5 5-7 5-7-5-7-5z" stroke="currentColor" strokeWidth="1.3"/><circle cx="8" cy="8" r="2" stroke="currentColor" strokeWidth="1.3"/></svg>,
  home:   <svg viewBox="0 0 16 16" fill="none" width="18" height="18"><path d="M2 7L8 2l6 5v7a1 1 0 01-1 1H3a1 1 0 01-1-1V7z" stroke="currentColor" strokeWidth="1.3"/><path d="M6 16V10h4v6" stroke="currentColor" strokeWidth="1.3"/></svg>,
  hist:   <svg viewBox="0 0 16 16" fill="none" width="18" height="18"><rect x="2" y="1" width="12" height="14" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"/></svg>,
  user:   <svg viewBox="0 0 16 16" fill="none" width="18" height="18"><circle cx="8" cy="5.5" r="3" stroke="currentColor" strokeWidth="1.3"/><path d="M2 14c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>,
  close:  <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>,
  edit:   <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M11 2l3 3-9 9H2v-3L11 2z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>,
  attach: <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M13.5 7.5l-6.5 6.5a4 4 0 01-5.7-5.7l7-7a2.5 2.5 0 013.5 3.5l-7 7a1 1 0 01-1.4-1.4l6.5-6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>,
  retry:  <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M2 8a6 6 0 106-6H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M5 5L2 8l3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  sync:   <svg viewBox="0 0 16 16" fill="none" width="13" height="13"><path d="M13 5A5.5 5.5 0 103 11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/><path d="M13 2v3h-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/></svg>,
  shield: <svg viewBox="0 0 20 22" fill="none" width="18" height="18"><path d="M10 1L3 4.5V10c0 4.4 2.9 8.5 7 10 4.1-1.5 7-5.6 7-10V4.5L10 1z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M7 11l2 2 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>,
};

// ── ESTADOS ──────────────────────────────────────────────────────
const ST = {
  draft:    {label:"Borrador",     color:C.t2,      bg:"rgba(122,130,142,0.12)"},
  sent:     {label:"Enviado",      color:C.ok,      bg:"rgba(76,175,80,0.1)"},
  pending:  {label:"Pendiente",    color:C.warn,    bg:"rgba(245,158,11,0.1)"},
  pdf_ready:{label:"PDF generado", color:"#2196F3", bg:"rgba(33,150,243,0.1)"},
  offline:  {label:"Sin sinc.",    color:C.t3,      bg:"rgba(168,176,186,0.15)"},
};
function Badge({s}){const c=ST[s]||ST.pending;return <span style={{display:"inline-flex",alignItems:"center",gap:4,padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:600,color:c.color,background:c.bg}}><span style={{width:5,height:5,borderRadius:"50%",background:c.color,display:"inline-block"}}/>{c.label}</span>;}
function Toast({ msg, type = "info" }) {
  if (!msg) return null;
  return (
    <div className="toast-wrap">
      <div className={`toast-inner ${type}`}>{msg}</div>
    </div>
  );
}
const AI_TIMEOUT_MS = 18000, AI_MAX_RETRIES = 2;

async function callAIWithRetry(text, attempt = 0, signal = null) {
  if (!navigator.onLine) throw new Error("OFFLINE");
  if (signal?.aborted) throw new Error("AbortError");

  const ctrl = new AbortController();
  const tid = setTimeout(() => ctrl.abort(), AI_TIMEOUT_MS);
  const onExt = () => ctrl.abort();
  if (signal) signal.addEventListener("abort", onExt);

  try {
    const res = await fetch("/api/improve-text", {
      method: "POST",
      signal: ctrl.signal,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ text })
    });

    clearTimeout(tid);
    if (signal) signal.removeEventListener("abort", onExt);

    if (!res.ok) {
      const d = await res.json().catch(() => ({}));
      const m = d?.error || `HTTP ${res.status}`;

      if ((res.status === 429 || res.status >= 500) && attempt < AI_MAX_RETRIES) {
        if (signal?.aborted) throw new Error("AbortError");
        await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
        return callAIWithRetry(text, attempt + 1, signal);
      }

      throw new Error("API_ERROR:" + m);
    }

    const data = await res.json();
    const result = (data.result || "").trim();

    if (!result) throw new Error("EMPTY_RESPONSE");
    return result;
  } catch (err) {
    clearTimeout(tid);
    if (signal) signal.removeEventListener("abort", onExt);

    if (err.name === "AbortError" || err.message === "AbortError") {
      if (signal?.aborted) throw new Error("AbortError");
      throw new Error("TIMEOUT");
    }

    if (["OFFLINE", "TIMEOUT", "EMPTY_RESPONSE"].includes(err.message)) throw err;
    if (err.message?.startsWith("API_ERROR:")) throw err;

    if (attempt < AI_MAX_RETRIES && !signal?.aborted) {
      await new Promise(r => setTimeout(r, 1500 * (attempt + 1)));
      return callAIWithRetry(text, attempt + 1, signal);
    }

    throw new Error("NETWORK:" + (err.message || "Sin conexión"));
  }
}

function aiErrMsg(err) {
  const m = err.message || "";
  if (m === "OFFLINE") return "⚠️ Sin conexión. Disponible al recuperar red.";
  if (m === "TIMEOUT") return "⚠️ Tardó demasiado. Intenta de nuevo.";
  if (m === "EMPTY_RESPONSE") return "⚠️ Sin respuesta. Intenta de nuevo.";
  if (m.startsWith("API_ERROR:")) return "⚠️ " + m.replace("API_ERROR:", "");
  return "⚠️ No fue posible conectar con la IA.";
}
// ═══════════════════════════════════════════════════════════════════
// AUTH SCREENS
// ═══════════════════════════════════════════════════════════════════
function AuthScreen({onAuth}){
  const [mode,setMode]=useState("login"); // login | signup | reset
  const [email,setEmail]=useState("");
  const [pass,setPass]=useState("");
  const [name,setName]=useState("");
  const [loading,setLoading]=useState(false);
  const [msg,setMsg]=useState({text:"",type:"info"});

  const showMsg=(text,type="info")=>{setMsg({text,type});setTimeout(()=>setMsg({text:"",type:"info"}),4000);};

  const handleLogin=async()=>{
    if(!email||!pass){showMsg("Completa usuario y contraseña","warn");return;}
    setLoading(true);
    const {data,error}=await supabase.auth.signInWithPassword({email,password:pass});
    setLoading(false);
    if(error){showMsg(error.message==="Invalid login credentials"?"Credenciales incorrectas":error.message,"error");return;}
    onAuth(data.user);
  };

  const handleSignup = async () => {
    if (!email || !pass || !name) {
      showMsg("Completa todos los campos", "warn");
      return;
    }

    if (pass.length < 6) {
      showMsg("La contraseña debe tener al menos 6 caracteres", "warn");
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: { full_name: name },
        emailRedirectTo: "https://fieldreport-safeland.netlify.app/#type=signup-confirmation",
      },
    });
    setLoading(false);

    if (error) {
      showMsg(error.message, "error");
      return;
    }

    if (data.user && !data.session) {
      showMsg("✅ Revisa tu correo para confirmar la cuenta", "success");
      setMode("login");
    } else if (data.user) {
      onAuth(data.user);
    }
  };

  const handleReset = async () => {
    if (!email?.trim()) {
      showMsg("Ingresa tu correo", "warn");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: "https://fieldreport-safeland.netlify.app/#type=recovery",
    });
    setLoading(false);

    if (error) {
      showMsg(error.message, "error");
      return;
    }

    showMsg("✅ Revisa tu correo para restablecer la contraseña", "success");
    setMode("login");
  };

  return(
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#3D434D 0%,#2A2F38 100%)",padding:16}}>
      <div style={{width:"100%",maxWidth:400,background:"white",borderRadius:16,overflow:"hidden",boxShadow:"0 24px 60px rgba(0,0,0,0.3)"}}>
        {/* Header */}
        <div style={{background:C.carbon,padding:"36px 32px 28px",textAlign:"center",borderBottom:`3px solid ${C.brand}`}}>
          <div style={{width:64,height:64,background:C.brand,borderRadius:18,display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 16px",boxShadow:`0 8px 24px rgba(185,201,55,0.4)`}}>
            <svg viewBox="0 0 20 22" fill="none" width="28" height="28"><path d="M10 1L3 4.5V10c0 4.4 2.9 8.5 7 10 4.1-1.5 7-5.6 7-10V4.5L10 1z" stroke="white" strokeWidth="1.6" strokeLinejoin="round"/><path d="M7 11l2 2 4-4" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div style={{fontSize:22,fontWeight:700,color:"white",letterSpacing:-.4}}>Safeland</div>
          <div style={{fontSize:11,color:C.brand,fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",marginTop:3}}>Safe-Report</div>
          <div style={{display:"flex",gap:0,marginTop:14,borderRadius:8,overflow:"hidden",border:`1px solid rgba(255,255,255,0.15)`}}>
            {[["login","Ingresar"],["signup","Registrarse"]].map(([m,l])=>(
              <button key={m} onClick={()=>setMode(m)} style={{flex:1,padding:"8px 0",background:mode===m?C.brand:"transparent",border:"none",cursor:"pointer",fontFamily:"'DM Sans',sans-serif",fontSize:12,fontWeight:700,color:mode===m?C.carbon:"rgba(255,255,255,0.55)",transition:"all .15s"}}>{l}</button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div style={{padding:"24px 28px"}}>
          {msg.text&&<div style={{padding:"9px 14px",borderRadius:8,marginBottom:14,fontSize:12,fontWeight:500,background:msg.type==="error"?"rgba(239,68,68,0.08)":msg.type==="success"?"rgba(76,175,80,0.08)":"rgba(245,158,11,0.08)",color:msg.type==="error"?C.err:msg.type==="success"?C.ok:"#7A4A00",border:`1px solid ${msg.type==="error"?"rgba(239,68,68,0.2)":msg.type==="success"?"rgba(76,175,80,0.2)":"rgba(245,158,11,0.2)"}`}}>{msg.text}</div>}

          {mode==="reset"?(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div style={{fontSize:13,color:C.t2,marginBottom:4}}>Ingresa tu correo para recibir el enlace de restablecimiento.</div>
              <div><div style={{fontSize:11,fontWeight:700,color:C.t2,letterSpacing:".07em",textTransform:"uppercase",marginBottom:7}}>Correo electrónico</div>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@empresa.com" style={{width:"100%",background:C.bg,border:`1.5px solid ${C.b2}`,borderRadius:10,padding:"11px 14px",fontSize:13,color:C.t1,outline:"none"}}/></div>
              <button onClick={handleReset} disabled={loading} className="btn-primary" style={{width:"100%",justifyContent:"center",padding:"13px",marginTop:4}}>
                {loading?<><span className="spin" style={{width:14,height:14,border:`2px solid rgba(61,67,77,0.3)`,borderTopColor:C.carbon,borderRadius:"50%",display:"inline-block"}}/>Enviando...</>:"Enviar enlace"}
              </button>
              <button onClick={()=>setMode("login")} style={{background:"none",border:"none",cursor:"pointer",fontSize:12,color:C.t2,textAlign:"center"}}>← Volver a ingresar</button>
            </div>
          ):(
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {mode==="signup"&&(
                <div><div style={{fontSize:11,fontWeight:700,color:C.t2,letterSpacing:".07em",textTransform:"uppercase",marginBottom:7}}>Nombre completo</div>
                <input type="text" value={name} onChange={e=>setName(e.target.value)} placeholder="Tu nombre" style={{width:"100%",background:C.bg,border:`1.5px solid ${C.b2}`,borderRadius:10,padding:"11px 14px",fontSize:13,color:C.t1,outline:"none"}}/></div>
              )}
              {[["Correo electrónico",email,setEmail,"email","tu@empresa.com"],["Contraseña",pass,setPass,"password","••••••••"]].map(([l,v,s,t,ph])=>(
                <div key={l}><div style={{fontSize:11,fontWeight:700,color:C.t2,letterSpacing:".07em",textTransform:"uppercase",marginBottom:7}}>{l}</div>
                <input type={t} value={v} onChange={e=>s(e.target.value)} placeholder={ph} onKeyDown={e=>e.key==="Enter"&&(mode==="login"?handleLogin():handleSignup())} style={{width:"100%",background:C.bg,border:`1.5px solid ${C.b2}`,borderRadius:10,padding:"11px 14px",fontSize:13,color:C.t1,outline:"none"}}/></div>
              ))}
              <button onClick={mode==="login"?handleLogin:handleSignup} disabled={loading} className="btn-primary" style={{width:"100%",justifyContent:"center",padding:"13px",fontSize:14,marginTop:4}}>
                {loading?<><span className="spin" style={{width:14,height:14,border:`2px solid rgba(61,67,77,0.3)`,borderTopColor:C.carbon,borderRadius:"50%",display:"inline-block"}}/>Procesando...</>:mode==="login"?"Ingresar":"Crear cuenta"}
              </button>
              {mode==="login"&&<button onClick={()=>setMode("reset")} style={{background:"none",border:"none",cursor:"pointer",fontSize:12,color:C.t2,textAlign:"center"}}>¿Olvidaste tu contraseña?</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// SYNC STATUS BAR
// ═══════════════════════════════════════════════════════════════════
function SyncBar({isOnline,syncing,pendingSync}){
  if(isOnline&&!syncing&&pendingSync===0)return null;
  return(
    <div className="sync-bar">
      {!isOnline
        ?<><div className="offline-dot"/><span>Sin conexión — los cambios se guardarán localmente</span></>
        :syncing
        ?<><span className="spin" style={{width:12,height:12,border:"1.5px solid rgba(245,158,11,0.3)",borderTopColor:"#F59E0B",borderRadius:"50%",display:"inline-block",flexShrink:0}}/><span>Sincronizando {pendingSync} cambio{pendingSync!==1?"s":""}...</span></>
        :pendingSync>0
        ?<><div className="offline-dot"/><span>{pendingSync} cambio{pendingSync!==1?"s":""} pendiente{pendingSync!==1?"s":""} de sincronizar</span></>
        :null
      }
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════
function DashScreen({user,reports,loading,goNew,goDetail,onDelete}){
  const recent=[...reports].slice(0,8);
  const sent=reports.filter(r=>r.status==="sent").length;
  const inProg=reports.filter(r=>isEditable(r.status)).length;
  return(
    <div className="main-scroll">
      <div className="page-header">
        <div><div className="page-title">Dashboard</div><div className="page-subtitle">Bienvenido, {user?.user_metadata?.full_name||user?.email?.split("@")[0]}</div></div>
        <div className="page-actions"><button onClick={goNew} className="btn-primary">{Ico.plus} Nuevo informe</button></div>
      </div>
      <div className="stats-grid">
        {[{n:reports.length,l:"Total",sub:"informes",hi:false},{n:sent,l:"Enviados",sub:"completados",hi:true},{n:inProg,l:"En proceso",sub:"pendientes",hi:false}].map((s,i)=>(
          <div key={i} style={{background:s.hi?C.carbon:"white",borderRadius:12,padding:"18px 20px",border:`1px solid ${s.hi?"transparent":C.b}`,boxShadow:s.hi?`0 4px 16px rgba(61,67,77,0.25)`:"0 2px 6px rgba(0,0,0,0.05)"}}>
            <div style={{fontFamily:"'DM Mono'",fontSize:28,fontWeight:600,color:s.hi?C.brand:C.t1,lineHeight:1}}>{loading?"—":s.n}</div>
            <div style={{fontSize:13,fontWeight:600,color:s.hi?"white":C.t1,marginTop:6}}>{s.l}</div>
            <div style={{fontSize:11,color:s.hi?"rgba(255,255,255,0.45)":C.t2,marginTop:2}}>{s.sub}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
        <div style={{fontSize:13,fontWeight:700,color:C.t2,textTransform:"uppercase",letterSpacing:".06em"}}>Informes recientes</div>
        {loading&&<span style={{fontSize:11,color:C.t2,display:"flex",alignItems:"center",gap:6}}><span className="spin" style={{width:12,height:12,border:`1.5px solid ${C.b2}`,borderTopColor:C.brand,borderRadius:"50%",display:"inline-block"}}/>Cargando...</span>}
      </div>
      {recent.length===0&&!loading?(
        <div style={{background:"white",borderRadius:12,border:`1.5px dashed ${C.b2}`,padding:"48px 24px",textAlign:"center"}}>
          <div style={{fontSize:32,marginBottom:10}}>📋</div>
          <div style={{fontSize:15,fontWeight:600,color:C.t1,marginBottom:6}}>Sin informes aún</div>
          <div style={{fontSize:13,color:C.t2,marginBottom:20}}>Crea tu primer informe técnico</div>
          <button onClick={goNew} className="btn-primary">{Ico.plus} Crear informe</button>
        </div>
      ):(
        <div className="reports-grid">
          {recent.map(r => (
            <ReportCard
              key={r.id}
              r={r}
              onClick={() => goDetail(r)}
              onDel={r.status === "pending" ? onDelete : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function ReportCard({r,onClick,onDel}){
  const c=ST[r.status]||ST.pending;
  const editable=isEditable(r.status);

  return(
    <div
      onClick={onClick}
      style={{
        background:"white",
        borderRadius:12,
        border:`1px solid ${C.b}`,
        padding:"16px",
        cursor:"pointer",
        transition:"all .15s",
        boxShadow:"0 2px 6px rgba(0,0,0,0.05)",
        position:"relative",
        overflow:"hidden",
        minWidth:0
      }}
      onMouseEnter={e=>{
        e.currentTarget.style.boxShadow="0 6px 20px rgba(0,0,0,0.1)";
        e.currentTarget.style.transform="translateY(-1px)";
      }}
      onMouseLeave={e=>{
        e.currentTarget.style.boxShadow="0 2px 6px rgba(0,0,0,0.05)";
        e.currentTarget.style.transform="none";
      }}
    >
      <div style={{display:"flex",alignItems:"flex-start",gap:12,marginBottom:10,minWidth:0}}>
        <div
          style={{
            width:38,
            height:38,
            borderRadius:10,
            background:C.bg,
            border:`1.5px solid ${c.color}44`,
            display:"flex",
            alignItems:"center",
            justifyContent:"center",
            color:c.color,
            flexShrink:0
          }}
        >
          {editable?Ico.edit:Ico.doc}
        </div>

        <div style={{flex:1,minWidth:0}}>
          <div
            style={{
              fontSize:14,
              fontWeight:600,
              color:C.t1,
              whiteSpace:"normal",
              wordBreak:"break-word",
              overflowWrap:"anywhere",
              lineHeight:1.35
            }}
          >
            {r.client||"(Sin cliente)"}
          </div>

          <div
            style={{
              fontSize:11,
              color:C.t2,
              marginTop:4,
              whiteSpace:"normal",
              wordBreak:"break-word",
              overflowWrap:"anywhere",
              lineHeight:1.35
            }}
          >
            {r.ref}
          </div>
        </div>

        {onDel&&(
          <button
            onClick={e=>{
              e.stopPropagation();
              if(confirm("¿Eliminar este informe?")) onDel(r.id);
            }}
            style={{
              background:"rgba(239,68,68,0.07)",
              border:"none",
              borderRadius:6,
              padding:"4px 6px",
              cursor:"pointer",
              color:"#EF4444",
              flexShrink:0
            }}
          >
            {Ico.trash}
          </button>
        )}
      </div>

      <div
        style={{
          fontSize:12,
          color:C.t2,
          marginBottom:10,
          whiteSpace:"normal",
          wordBreak:"break-word",
          overflowWrap:"anywhere",
          lineHeight:1.5
        }}
      >
        {r.type||"—"}
      </div>

      <div
        style={{
          display:"flex",
          alignItems:"flex-start",
          justifyContent:"space-between",
          flexWrap:"wrap",
          gap:8,
          minWidth:0
        }}
      >
        <Badge s={r.status}/>

        <div
          style={{
            display:"flex",
            alignItems:"flex-end",
            gap:6,
            flexWrap:"wrap",
            justifyContent:"flex-end",
            minWidth:0,
            maxWidth:"100%"
          }}
        >
          {r.user_name&&r.user_name!==r.tech&&(
            <span
              style={{
                fontSize:10,
                color:C.t3,
                background:C.bg,
                padding:"2px 7px",
                borderRadius:20,
                whiteSpace:"normal",
                wordBreak:"break-word",
                overflowWrap:"anywhere",
                lineHeight:1.3
              }}
            >
              {r.user_name}
            </span>
          )}

          <span
            style={{
              fontSize:11,
              color:C.t3,
              whiteSpace:"normal",
              wordBreak:"break-word",
              overflowWrap:"anywhere",
              lineHeight:1.3,
              textAlign:"right"
            }}
          >
            {r.date}
          </span>
        </div>
      </div>

      {editable&&(
        <div style={{marginTop:8,fontSize:10,color:C.brand,fontWeight:700}}>
          ↩ continuar editando
        </div>

        
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// EDITOR
// ═══════════════════════════════════════════════════════════════════
const SECS=["Requerimientos del Cliente","Detalle del Trabajo","Observaciones"];
const SICO={"Requerimientos del Cliente":"📋","Detalle del Trabajo":"🔧","Observaciones":"📝"};

function EditorScreen({draft,setDraft,clients,loadingClients,onBack,onSave,onPreview}){
  const [aiTarget,setAiTarget]=useState(null);
  const [aiLoading,setAiLoading]=useState(false);
  const [aiResult,setAiResult]=useState(null);
  const [aiErr,setAiErr]=useState("");
  const [toast,setToast]=useState({msg:"",type:"info"});
  const [saving,setSaving]=useState(false);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const [pendImg,setPendImg]=useState(null);
  const aiAbortRef=useRef(null);
  const aiActiveRef=useRef(false);

  useEffect(()=>{aiActiveRef.current=true;return()=>{aiActiveRef.current=false;if(aiAbortRef.current)aiAbortRef.current.abort();};},[]);

  const showT=(msg,type="info")=>{setToast({msg,type});setTimeout(()=>setToast({msg:"",type:"info"}),3000);};
  const selectClientById = (clientId) => {
	  if (!clientId) {
		setDraft((d) => ({
		  ...d,
		  client_id: null,
		  client: "",
		  ruc: "",
		  address: "",
		}));
		return;
	  }

	  const selectedClient = clients.find((c) => c.id === clientId);
	  if (!selectedClient) return;

	  setDraft((d) => ({
		...d,
		client_id: selectedClient.id,
		client: selectedClient.name || "",
		ruc: selectedClient.ruc || "",
		address: selectedClient.address || "",
	  }));
	};
  const updField = (k, v) =>
  setDraft(d => {
    const next = { ...d, [k]: v };

    if (k === "quotenumber") {
      const quote = (v || "").trim() || "0000";
      next.ref = `IT-${new Date().getFullYear()}-${quote}`;
    }

    return next;
  });
  const addPara=(sec)=>setDraft(d=>({...d,sections:{...d.sections,[sec]:[...d.sections[sec],{id:uid(),text:"",images:[]}]}}));
  const updPara=(sec,p)=>setDraft(d=>({...d,sections:{...d.sections,[sec]:d.sections[sec].map(x=>x.id===p.id?p:x)}}));
  const delPara=(sec,id)=>setDraft(d=>({...d,sections:{...d.sections,[sec]:d.sections[sec].filter(p=>p.id!==id)}}));
  const addImg=(sec,pid,file)=>{
    const r=new FileReader();
    r.onload=e=>setDraft(d=>({...d,sections:{...d.sections,[sec]:d.sections[sec].map(p=>p.id===pid?{...p,images:[...p.images,{id:uid(),src:e.target.result,name:file.name,caption:""}]}:p)}}));
    r.readAsDataURL(file);setPendImg(null);showT("Imagen agregada ✓","success");
  };
  const delImg=(sec,pid,iid)=>setDraft(d=>({...d,sections:{...d.sections,[sec]:d.sections[sec].map(p=>p.id===pid?{...p,images:p.images.filter(i=>i.id!==iid)}:p)}}));

  const runAI=useCallback(async(text)=>{
    if(!text?.trim()){setAiErr("Escribe algo primero.");return;}
    if(aiAbortRef.current)aiAbortRef.current.abort();
    const ctrl=new AbortController();aiAbortRef.current=ctrl;
    if(!aiActiveRef.current)return;
    setAiLoading(true);setAiResult(null);setAiErr("");
    try{const result=await callAIWithRetry(text,0,ctrl.signal);if(aiActiveRef.current&&!ctrl.signal.aborted){setAiResult(result);setAiLoading(false);}}
    catch(err){if(err.name==="AbortError"||err.message==="AbortError")return;if(aiActiveRef.current){setAiErr(aiErrMsg(err));setAiLoading(false);}}
  },[]);

  const openAI=(sec,pid,text)=>{if(aiAbortRef.current)aiAbortRef.current.abort();setAiTarget({sec,pid,text});setAiResult(null);setAiErr("");setAiLoading(false);setTimeout(()=>runAI(text),50);};
  const closeAI=()=>{if(aiAbortRef.current)aiAbortRef.current.abort();setAiTarget(null);setAiResult(null);setAiErr("");setAiLoading(false);};
  const retryAI=()=>{if(aiTarget?.text)runAI(aiTarget.text);};
  const acceptAI=()=>{if(!aiTarget||!aiResult)return;updPara(aiTarget.sec,{...draft.sections[aiTarget.sec].find(p=>p.id===aiTarget.pid),text:aiResult});closeAI();showT("Texto mejorado ✓","success");};

  const handleSave=async()=>{
    if(!draft.client.trim()){showT("⚠ Ingresa el cliente","warn");return;}
    setSaving(true);
    await onSave({...draft,status:draft.status==="sent"?"sent":"pending"});
    setSaving(false);showT("Guardado ✓","success");
  };
  
  const triggerCamera = (sec, pid) => {
	  setPendImg({ sec, pid });
	  setTimeout(() => cameraRef.current?.click(), 0);
	};
  const triggerGallery = (sec, pid) => {
	  setPendImg({ sec, pid });
	  setTimeout(() => galleryRef.current?.click(), 0);
	};

  const [showMaterialsModal, setShowMaterialsModal] = useState(false);
  const [materialForm, setMaterialForm] = useState({
    description: "",
    quantity: "",
  });

  const addMaterialRow = () => {
    if (!materialForm.description.trim() && !materialForm.quantity.trim()) {
      showT("Ingresa al menos un dato del material", "warn");
      return;
    }

    setDraft(d => ({
      ...d,
      materials: [
        ...(d.materials || []),
        {
          id: uid(),
          description: materialForm.description.trim(),
          quantity: materialForm.quantity.trim()
        }
      ]
    }));

    setMaterialForm({ description: "", quantity: "" });
  };

  const removeMaterialRow = (id) => {
    setDraft(d => ({
      ...d,
      materials: (d.materials || []).filter(m => m.id !== id)
    }));
  };


  return(
    <div className="main-scroll" style={{position:"relative"}}>
      <Toast msg={toast.msg} type={toast.type}/>
      <div className="page-header">
        <button className="page-back-btn" onClick={onBack}>{Ico.back}</button>
        <div>
          <div className="page-title">
            {draft.client ? `Informe: ${draft.client.slice(0,28)}` : "Nuevo informe técnico"}
          </div>
          <div className="page-subtitle">{draft.ref}</div>
        </div>
        <div className="page-actions">
          <button className="btn-secondary" onClick={handleSave} disabled={saving}>
            {saving
              ? <span className="spin" style={{width:12,height:12,border:`1.5px solid ${C.b2}`,borderTopColor:C.carbon,borderRadius:"50%",display:"inline-block"}}/>
              : Ico.doc}
            {" "}Guardar
          </button>
          <button className="btn-primary" onClick={()=>onPreview(draft)}>
            {Ico.eye} Vista previa
          </button>
        </div>
      </div>

      <div className="editor-layout">
        <div>
          <div className="content-card">
            <div className="section-header">
              <span className="section-header-title">📄 Datos del informe</span>
            </div>

            <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
              <div style={{borderBottom:`1px solid ${C.b}`,paddingBottom:10}}>
                <div style={{fontSize:10,fontWeight:700,color:C.t2,letterSpacing:".06em",textTransform:"uppercase",marginBottom:4}}>
                  Cliente registrado
                </div>

                <select
                  value={draft.client_id || ""}
                  onChange={(e) => selectClientById(e.target.value)}
                  style={{
                    width:"100%",
                    background:"transparent",
                    border:"none",
                    fontSize:13,
                    color:C.t1,
                    outline:"none",
                    paddingBottom:2
                  }}
                >
                  <option value="">
                    {loadingClients ? "Cargando clientes..." : "Selecciona un cliente"}
                  </option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} {c.ruc ? `— ${c.ruc}` : ""}
                    </option>
                  ))}
                </select>
              </div>

              <FField label="Cliente" value={draft.client||""} onChange={v=>updField("client",v)} ph="Razón social"/>
              <FField label="RUC / Identificación" value={draft.ruc||""} onChange={v=>updField("ruc",v)} ph="Ej: 0991234567001"/>
              <FField label="Dirección" value={draft.address||""} onChange={v=>updField("address",v)} ph="Dirección del cliente"/>

              {[
                ["Tipo de servicio","type","Ej: Instalación de punto de red"],
                ["# de cotización","quotenumber","Ej: 1996"],
                ["Técnico responsable","tech","Nombre del técnico"],
                ["Recibido por","receiver","Representante del cliente"]
              ].map(([l,k,ph])=>(
                <FField key={k} label={l} value={draft[k]||""} onChange={v=>updField(k,v)} ph={ph}/>
              ))}
            </div>
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:16}}>
          {SECS.map(sec => (
            <React.Fragment key={sec}>
              {sec === "Observaciones" && (
                <div className="content-card">
                  <div className="section-header">
                    <span className="section-header-title">🧱 Materiales</span>
                    <button
                      onClick={() => setShowMaterialsModal(true)}
                      style={{
                        fontSize:"11px",
                        color:C.brand,
                        background:"rgba(185,201,55,0.15)",
                        border:"none",
                        cursor:"pointer",
                        padding:"3px 10px",
                        borderRadius:5,
                        fontWeight:700
                      }}
                    >
                      + material
                    </button>
                  </div>

                  <div style={{ padding:"12px 16px" }}>
                    {!draft.materials || draft.materials.length === 0 ? (
                      <div style={{ fontSize:12, color:C.t2 }}>
                        No se han agregado materiales. Esta sección es opcional.
                      </div>
                    ) : (
                      <div style={{ overflowX:"auto" }}>
                        <table style={{ width:"100%", borderCollapse:"collapse", fontSize:12 }}>
                          <thead>
                            <tr style={{ textAlign:"left", borderBottom:`1px solid ${C.b2}` }}>
                              <th style={{ padding:"10px 8px", width:"22%" }}>Cantidad Usada</th>
                              <th style={{ padding:"10px 8px" }}>Descripción del Material</th>
                              <th style={{ padding:"10px 8px", width:50 }}></th>
                            </tr>
                          </thead>
                            <tbody>
                              {draft.materials.map((m) => (
                                <tr key={m.id} style={{ borderBottom:`1px solid ${C.b}` }}>
                                  <td style={{ padding:"10px 8px" }}>{m.quantity || "—"}</td>
                                  <td style={{ padding:"10px 8px" }}>{m.description || "—"}</td>
                                  <td style={{ padding:"10px 8px" }}>
                                    <button
                                      type="button"
                                      onClick={() => removeMaterialRow(m.id)}
                                      style={{
                                        border:"none",
                                        background:"transparent",
                                        color:"#EF4444",
                                        cursor:"pointer"
                                      }}
                                    >
                                      {Ico.trash}
                                    </button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="content-card">
                <div className="section-header">
                  <span className="section-header-title">{SICO[sec]} {sec}</span>
                  <button
                    onClick={()=>addPara(sec)}
                    style={{
                      fontSize:11,
                      color:C.brand,
                      background:"rgba(185,201,55,0.15)",
                      border:"none",
                      cursor:"pointer",
                      padding:"3px 10px",
                      borderRadius:5,
                      fontWeight:700
                    }}
                  >
                    + párrafo
                  </button>
                </div>

                <div style={{padding:"10px 0"}}>
                  {draft.sections[sec].map(para=>(
                    <PBlock
                      key={para.id}
                      para={para}
                      onUpdate={p=>updPara(sec,p)}
                      onDelete={()=>delPara(sec,para.id)}
                      onAI={()=>openAI(sec,para.id,para.text)}
                      onCamera={()=>triggerCamera(sec,para.id)}
                      onGallery={()=>triggerGallery(sec,para.id)}
                      onDelImg={iid=>delImg(sec,para.id,iid)}
                    />
                  ))}
                </div>
              </div>
            </React.Fragment>
          ))}

          <button
            className="btn-primary"
            onClick={()=>onPreview(draft)}
            style={{width:"100%",justifyContent:"center",padding:"13px",fontSize:14}}
          >
            {Ico.eye} Vista previa y exportar PDF
          </button>
        </div>
      </div>

      <input
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        style={{display:"none"}}
        onChange={e=>{
          const f=e.target.files?.[0];
          if(f && pendImg) addImg(pendImg.sec, pendImg.pid, f);
          e.target.value="";
        }}
      />

      <input
        ref={galleryRef}
        type="file"
        accept="image/*"
        style={{display:"none"}}
        onChange={e=>{
          const f=e.target.files?.[0];
          if(f && pendImg) addImg(pendImg.sec, pendImg.pid, f);
          e.target.value="";
        }}
      />

      {aiTarget&&(
        <div className="ai-panel-overlay" onClick={e=>e.target===e.currentTarget&&closeAI()}>
          <div className="ai-panel">
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:7,fontSize:14,fontWeight:700,color:C.carbon}}>
                {Ico.ai} Asistente IA Safeland
              </div>
              <button onClick={closeAI} style={{color:C.t3,background:"none",border:"none",cursor:"pointer"}}>
                {Ico.close}
              </button>
            </div>

            <div style={{fontSize:11,color:C.t2,fontStyle:"italic",marginBottom:12,padding:"10px 12px",background:C.bg,borderRadius:8,lineHeight:1.5,border:`1px solid ${C.b}`}}>
              "{aiTarget.text?.slice(0,150)||"(Proxima actualización)"}{aiTarget.text?.length>150?"…":""}"
            </div>

            {aiLoading&&(
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"10px 0",color:C.t2,fontSize:12}}>
                <span className="spin" style={{width:15,height:15,border:`2px solid rgba(185,201,55,0.3)`,borderTopColor:C.brand,borderRadius:"50%",display:"inline-block",flexShrink:0}}/>
                Mejorando redacción técnica...
              </div>
            )}

            {aiErr&&!aiLoading&&(
              <div style={{fontSize:11,color:"#7A1A1A",padding:"10px 12px",background:"rgba(239,68,68,0.08)",borderRadius:8,marginBottom:10,border:`1px solid rgba(239,68,68,0.18)`,lineHeight:1.5}}>
                {aiErr}
                <button onClick={retryAI} style={{display:"flex",alignItems:"center",gap:5,marginTop:10,fontSize:11,color:C.brand,background:"rgba(185,201,55,0.1)",border:`1px solid rgba(185,201,55,0.35)`,borderRadius:7,padding:"6px 12px",cursor:"pointer",fontWeight:700}}>
                  {Ico.retry} Reintentar
                </button>
              </div>
            )}

            {aiResult&&!aiLoading&&(
              <div className="fadeUp">
                <div style={{fontSize:11,fontWeight:700,color:C.t2,marginBottom:6,textTransform:"uppercase",letterSpacing:".05em"}}>
                  Texto mejorado
                </div>
                <div style={{fontSize:12,color:C.t1,lineHeight:1.7,padding:"12px 14px",background:`rgba(185,201,55,0.08)`,border:`1px solid rgba(185,201,55,0.3)`,borderRadius:9,marginBottom:12}}>
                  {aiResult}
                </div>
                <div style={{display:"flex",gap:8}}>
                  <button onClick={acceptAI} className="btn-primary" style={{flex:1,justifyContent:"center"}}>
                    {Ico.check} Aplicar
                  </button>
                  <button onClick={retryAI} className="btn-secondary">↻</button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showMaterialsModal && (
        <div className="ai-panel-overlay" onClick={(e) => e.target === e.currentTarget && setShowMaterialsModal(false)}>
          <div className="ai-panel" style={{ maxWidth: 720 }}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}>
              <div style={{fontSize:14,fontWeight:700,color:C.carbon}}>
                Agregar material
              </div>
              <button
                onClick={() => setShowMaterialsModal(false)}
                style={{color:C.t3,background:"none",border:"none",cursor:"pointer"}}
              >
                {Ico.close}
              </button>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 2fr",gap:10}}>
              <div>
                <div style={{fontSize:11,fontWeight:700,color:C.t2,marginBottom:6}}>
                  Cantidad Usada
                </div>
                <input
                  value={materialForm.quantity}
                  onChange={(e)=>setMaterialForm(f=>({...f,quantity:e.target.value}))}
                  placeholder="Ej: 15"
                  style={{
                    width:"100%",
                    background:C.bg,
                    border:`1.5px solid ${C.b2}`,
                    borderRadius:10,
                    padding:"11px 14px",
                    fontSize:13,
                    color:C.t1,
                    outline:"none"
                  }}
                />
              </div>

              <div>
                <div style={{fontSize:11,fontWeight:700,color:C.t2,marginBottom:6}}>
                  Descripción del Material
                </div>
                <input
                  value={materialForm.description}
                  onChange={(e)=>setMaterialForm(f=>({...f,description:e.target.value}))}
                  placeholder="Ej: Kit de exotérmica"
                  style={{
                    width:"100%",
                    background:C.bg,
                    border:`1.5px solid ${C.b2}`,
                    borderRadius:10,
                    padding:"11px 14px",
                    fontSize:13,
                    color:C.t1,
                    outline:"none"
                  }}
                />
              </div>
            </div>

            <div style={{display:"flex",justifyContent:"flex-end",gap:8,marginTop:16}}>
              <button
                className="btn-secondary"
                onClick={() => {
                  setMaterialForm({ description:"", quantity:""});
                  setShowMaterialsModal(false);
                }}
              >
                Cancelar
              </button>

              <button
                className="btn-primary"
                onClick={addMaterialRow}
              >
                {Ico.plus} Agregar a la tabla
              </button>
            </div>
          </div>
        </div>
      )}
    </div>

    

  );
}

function FField({label,value,onChange,ph}){
  const [f,setF]=useState(false);
  return(
    <div style={{borderBottom:`1px solid ${C.b}`,paddingBottom:10}}>
      <div style={{fontSize:10,fontWeight:700,color:C.t2,letterSpacing:".06em",textTransform:"uppercase",marginBottom:4}}>{label}</div>
      <input value={value} onChange={e=>onChange(e.target.value)} placeholder={ph} onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{width:"100%",background:"transparent",border:"none",fontSize:13,color:C.t1,outline:"none",borderBottom:f?`2px solid ${C.brand}`:"2px solid transparent",transition:"border-color .15s",paddingBottom:2}}/>
    </div>
  );
}

function PBlock({para,onUpdate,onDelete,onAI,onCamera,onGallery,onDelImg}){
  const [viewerImg,setViewerImg]=useState(null);

  const updCap=(iid,cap)=>onUpdate({
    ...para,
    images:para.images.map(i=>i.id===iid?{...i,caption:cap}:i)
  });

  return(
    <>
      <div style={{margin:"0 12px 8px",background:C.bg,borderRadius:9,overflow:"hidden",border:`1px solid ${C.b}`}}>
        <textarea
          value={para.text}
          onChange={e=>onUpdate({...para,text:e.target.value})}
          placeholder="Describe el trabajo realizado..."
          rows={3}
          style={{
            width:"100%",
            background:"transparent",
            border:"none",
            padding:"10px 14px 8px",
            fontSize:12,
            color:C.t1,
            lineHeight:1.6,
            outline:"none",
            minHeight:70
          }}
        />

        {para.images.length>0&&(
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(220px,1fr))",gap:12,padding:"0 12px 12px"}}>
            {para.images.map((img,idx)=>(
              <div key={img.id} className="img-card-premium">
                <div className="img-preview-wrap">
                  <img
                    src={img.src}
                    alt=""
                    className="img-thumb-premium"
                    onClick={()=>setViewerImg(img)}
                    style={{cursor:"zoom-in"}}
                  />

                  <span className="img-badge">
                    Fig. {idx+1}
                  </span>

                  <button
                    className="img-remove-premium"
                    onClick={()=>onDelImg(img.id)}
                    type="button"
                  >
                    ✕
                  </button>
                </div>

                <input
                  className="img-caption-premium"
                  value={img.caption||""}
                  onChange={e=>updCap(img.id,e.target.value)}
                  placeholder="Ej: Vista final del trabajo realizado"
                />
              </div>
            ))}
          </div>
        )}

        <div style={{display:"flex",gap:6,padding:"6px 12px 9px",borderTop:`1px solid ${C.b}`,flexWrap:"wrap"}}>
		  <button
			onClick={onCamera}
			type="button"
			style={{
			  display:"flex",
			  alignItems:"center",
			  gap:4,
			  padding:"5px 10px",
			  borderRadius:6,
			  background:"rgba(61,67,77,0.06)",
			  border:"none",
			  fontSize:10,
			  fontWeight:600,
			  color:C.t2,
			  cursor:"pointer"
			}}
		  >
			📷 Cámara
		  </button>

		  <button
			onClick={onGallery}
			type="button"
			style={{
			  display:"flex",
			  alignItems:"center",
			  gap:4,
			  padding:"5px 10px",
			  borderRadius:6,
			  background:"rgba(185,201,55,0.12)",
			  border:`1px solid rgba(185,201,55,0.3)`,
			  fontSize:10,
			  fontWeight:600,
			  color:C.carbon,
			  cursor:"pointer"
			}}
		  >
			🖼 Galería
		  </button>

      {/*
		  <button
			onClick={onAI}
			type="button"
			style={{
			  display:"flex",
			  alignItems:"center",
			  gap:4,
			  padding:"5px 10px",
			  borderRadius:6,
			  background:"rgba(185,201,55,0.12)",
			  border:`1px solid rgba(185,201,55,0.3)`,
			  fontSize:10,
			  fontWeight:600,
			  color:C.carbon,
			  cursor:"pointer"
			}}
		  >
			{Ico.ai} Mejorar IA
		  </button> */}

		  <button
			onClick={onDelete}
			type="button"
			style={{
			  display:"flex",
			  alignItems:"center",
			  gap:4,
			  padding:"5px 8px",
			  borderRadius:6,
			  background:"rgba(239,68,68,0.06)",
			  border:"none",
			  fontSize:10,
			  color:"#EF4444",
			  cursor:"pointer",
			  marginLeft:"auto"
			}}
		  >
			{Ico.trash}
		  </button>
		</div>
	 </div>

      {viewerImg && (
        <div className="img-viewer-overlay" onClick={()=>setViewerImg(null)}>
          <div className="img-viewer-box" onClick={e=>e.stopPropagation()}>
            <button
              className="img-viewer-close"
              onClick={()=>setViewerImg(null)}
              type="button"
            >
              ✕
            </button>

            <img
              src={viewerImg.src}
              alt=""
              className="img-viewer-full"
            />

            {viewerImg.caption && (
              <div className="img-viewer-caption">
                {viewerImg.caption}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PREVIEW + PDF + EMAIL
// ═══════════════════════════════════════════════════════════════════
function PreviewScreen({report,onBack,onMarkSent,onMarkPdfReady,onEditAgain,userId}){
  const [email,setEmail]=useState("");
  const [cc,setCc]=useState("");
  const [exporting,setExporting]=useState(false);
  const [sending,setSending]=useState(false);
  const [sent,setSent]=useState(false);
  const [toast,setToast]=useState({msg:"",type:"info"});
  const [pdfBlob,setPdfBlob]=useState(null);
  const [pdfUrl,setPdfUrl]=useState(null);

  const showT=(msg,type="info")=>{
    setToast({msg,type});
    setTimeout(()=>setToast({msg:"",type:"info"}),3500);
  };

  useEffect(()=>{
    return ()=>{
      if(pdfUrl) URL.revokeObjectURL(pdfUrl);
    };
  },[pdfUrl]);

  const safeFilePart = (text) =>
    (text || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[<>:"/\\|?*]+/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const buildFileName = () =>
    `INFORME TECNICO ${safeFilePart(report.client || "CLIENTE")} - ` +
    `COT ${safeFilePart(report.quotenumber || "S/N")} – ` +
    `${safeFilePart(report.type || "SERVICIO")}.pdf`;

  const buildPDF=async()=>{
    const ls=(src)=>new Promise((r,j)=>{
      if(document.querySelector(`script[src="${src}"]`)){r();return;}
      const s=document.createElement("script");
      s.src=src;
      s.onload=r;
      s.onerror=j;
      document.head.appendChild(s);
    });

    await ls("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");

    const {jsPDF}=window.jspdf;
    const doc=new jsPDF({unit:"mm",format:"a4"});
    const W=210, M=18;
    let y=0;

    doc.setFillColor(185,201,55);
    doc.rect(0,0,W,6,"F");

    doc.setFillColor(61,67,77);
    doc.rect(0,6,W,32,"F");

    doc.setTextColor(255,255,255);
    doc.setFontSize(16);
    doc.setFont("helvetica","bold");
    doc.text("SAFELAND S.A.",M,19);

    doc.setFontSize(8);
    doc.setFont("helvetica","normal");
    doc.setTextColor(185,201,55);
    doc.text("INFORME TÉCNICO",M,26);

    doc.setFontSize(7);
    doc.setFont("helvetica","bold");
    doc.text("Fecha",W-M,16,{align:"right"});

    doc.setTextColor(255,255,255);
    doc.setFont("helvetica","normal");
    doc.text(report.date||nowStr(),W-M,21,{align:"right"});

    doc.setTextColor(185,201,55);
    doc.setFont("helvetica","bold");
    doc.text("Ref",W-M,27,{align:"right"});

    doc.setTextColor(255,255,255);
    doc.setFont("helvetica","normal");
    doc.text(report.ref||"—",W-M,32,{align:"right"});

    doc.setFillColor(185,201,55);
    doc.rect(0,38,W,2,"F");
    y=46;

    doc.setFillColor(248,249,250);
    doc.rect(M,y,W-2*M,8,"F");

    doc.setTextColor(61,67,77);
    doc.setFontSize(9);
    doc.setFont("helvetica","bold");
    doc.text((report.type||"INFORME TÉCNICO").toUpperCase(),W/2,y+5.5,{align:"center"});
    y+=13;

    doc.setFillColor(248,249,250);
    doc.rect(M,y,W-2*M,28,"F");
    doc.setDrawColor(220,222,226);
    doc.rect(M,y,W-2*M,28);
    doc.line(W/2,y,W/2,y+28);

    [
      ["CLIENTE",report.client||"—",M+3,y+7],
      ["RUC",report.ruc||"—",M+3,y+17],
      ["DIRECCIÓN",report.address||"—",W/2+3,y+7],
      ["FECHA",report.date||nowStr(),W/2+3,y+17]
    ].forEach(([k,v,x,fy])=>{
      doc.setTextColor(122,130,142);
      doc.setFontSize(7);
      doc.setFont("helvetica","bold");
      doc.text(k,x,fy-2.5);

      doc.setTextColor(61,67,77);
      doc.setFontSize(9);
      doc.setFont("helvetica","bold");
      doc.text(doc.splitTextToSize(v,W/2-M-5)[0]||v,x,fy+3);
    });

    y+=33;

    

    const sn = {
      "Requerimientos del Cliente": 1,
      "Detalle del Trabajo": 2,
      "Observaciones": 4
    };

    const sectionOrder = [
      "Requerimientos del Cliente",
      "Detalle del Trabajo",
      "Observaciones"
    ];
    let pdfFigCounter = 1;

      for (const sec of sectionOrder) {
        const paras = report.sections?.[sec] || [];
        const hasContent = paras.some(p => p.text?.trim() || p.images?.length > 0);

        if (sec === "Observaciones" && report.materials?.length > 0) {
          if (y > 235) {
            doc.addPage();
            y = 20;
          }

          doc.setFillColor(185, 201, 55);
          doc.rect(M, y, 3, 8, "F");
          doc.setFillColor(244, 245, 247);
          doc.rect(M + 3, y, W - 2 * M - 3, 8, "F");

          doc.setTextColor(61, 67, 77);
          doc.setFontSize(9);
          doc.setFont("helvetica", "bold");
          doc.text("3. MATERIALES", M + 7, y + 5.5);

          y += 12;

          const colCant = M;
          const colDesc = M + 35;

          doc.setFillColor(248, 249, 250);
          doc.rect(M, y - 4, W - 2 * M, 8, "F");

          doc.setTextColor(61, 67, 77);
          doc.setFontSize(8);
          doc.setFont("helvetica", "bold");
          doc.text("Cantidad Usada", colCant + 17, y + 1, { align: "center" });
          doc.text("Descripción del Material", colDesc + 65, y + 1, { align: "center" });

          y += 6;

          doc.setDrawColor(220, 222, 226);
          doc.line(M, y - 2, W - M, y - 2);

          doc.setFont("helvetica", "normal");
          doc.setFontSize(8.5);

          for (const m of report.materials) {
            const qtyLines = doc.splitTextToSize(String(m.quantity || "—"), 28);
            const descLines = doc.splitTextToSize(String(m.description || "—"), 135);
            const rowLines = Math.max(descLines.length, qtyLines.length);
            const rowHeight = rowLines * 5 + 3;

            if (y + rowHeight > 278) {
              doc.addPage();
              y = 20;

              doc.setFillColor(248, 249, 250);
              doc.rect(M, y - 4, W - 2 * M, 8, "F");

              doc.setTextColor(61, 67, 77);
              doc.setFontSize(8);
              doc.setFont("helvetica", "bold");
              doc.text("Cantidad Usada", colCant + 17, y + 1, { align: "center" });
              doc.text("Descripción del Material", colDesc + 65, y + 1, { align: "center" });

              y += 6;

              doc.setDrawColor(220, 222, 226);
              doc.line(M, y - 2, W - M, y - 2);

              doc.setFont("helvetica", "normal");
              doc.setFontSize(8.5);
            }

            doc.text(qtyLines, colCant + 17, y + 2, { align: "center" });
            doc.text(descLines, colDesc + 65, y + 2, { align: "center" });

            y += rowHeight;
            doc.setDrawColor(230, 232, 236);
            doc.line(M, y - 1, W - M, y - 1);
          }

          y += 6;
        }

        if (!hasContent) continue;

      if (y > 255) {
        doc.addPage();
        y = 20;
      }

      doc.setFillColor(185,201,55);
      doc.rect(M, y, 3, 8, "F");
      doc.setFillColor(244,245,247);
      doc.rect(M + 3, y, W - 2 * M - 3, 8, "F");

      doc.setTextColor(61,67,77);
      doc.setFontSize(9);
      doc.setFont("helvetica", "bold");
      doc.text(`${sn[sec] || ""}. ${sec.toUpperCase()}`, M + 7, y + 5.5);

      y += 12;

      for (const para of paras) {
        if (!para.text?.trim() && !para.images?.length) continue;

        if (para.text?.trim()) {
          if (y > 265) {
            doc.addPage();
            y = 20;
          }

          doc.setFillColor(185,201,55);
          doc.circle(M + 3.5, y + 2, 1.3, "F");

          doc.setTextColor(61,67,77);
          doc.setFontSize(9.5);
          doc.setFont("helvetica", "normal");

          const lines = doc.splitTextToSize(para.text, W - M - (M + 8));
          for (const line of lines) {
            if (y > 272) {
              doc.addPage();
              y = 20;
            }
            doc.text(line, M + 8, y + 3.5);
            y += 5.8;
          }

          y += 3;
        }

        if (para.images?.length > 0) {
          for (const img of para.images) {
            if (y + 50 > 265) {
              doc.addPage();
              y = 20;
            }

            const ix = M + (W - 2 * M - 55) / 2;
            doc.setFillColor(250,251,252);
            doc.setDrawColor(210,214,220);
            doc.rect(ix - 2, y - 1, 59, 44, "FD");

            try {
              doc.addImage(img.src, "JPEG", ix, y, 55, 42);
            } catch {}

            const figNum = pdfFigCounter++;

            if (img.caption?.trim()) {
              doc.setTextColor(90,98,110);
              doc.setFontSize(8.5);
              doc.setFont("helvetica", "italic");
              doc.text(`Fig. ${figNum}. ${img.caption}`, W / 2, y + 46, { align: "center" });
            } else {
              doc.setTextColor(90,98,110);
              doc.setFontSize(8.5);
              doc.setFont("helvetica", "italic");
              doc.text(`Fig. ${figNum}.`, W / 2, y + 46, { align: "center" });
            }

            y += 52;
          }
        }
      }

      y += 5;
    }

    if (y > 240) {
      doc.addPage();
      y = 20;
    }

    doc.setFillColor(248,249,250);
    doc.setDrawColor(220,222,226);

    doc.rect(M, y, (W - 2 * M - 8) / 2, 22);
    doc.setFillColor(61,67,77);
    doc.rect(M, y, (W - 2 * M - 8) / 2, 6, "F");

    doc.setTextColor(255,255,255);
    doc.setFontSize(8);
    doc.setFont("helvetica","bold");
    doc.text("ENTREGADO POR:", M + 3, y + 4);

    doc.setTextColor(61,67,77);
    doc.setFontSize(10);
    doc.setFont("helvetica","normal");
    doc.text(report.tech || "—", M + 3, y + 13);

    doc.setFontSize(8);
    doc.setFont("helvetica","bold");
    doc.text("Safeland S.A.", M + 3, y + 18);

    const boxX = M + (W - 2 * M - 8) / 2 + 8;

    doc.setDrawColor(220,222,226);
    doc.rect(boxX, y, (W - 2 * M - 8) / 2, 22);

    doc.setFillColor(61,67,77);
    doc.rect(boxX, y, (W - 2 * M - 8) / 2, 6, "F");

    doc.setTextColor(255,255,255);
    doc.setFontSize(8);
    doc.setFont("helvetica","bold");
    doc.text("RECIBIDO POR:", boxX + 3, y + 4);

    doc.setTextColor(61,67,77);
    doc.setFontSize(10);
    doc.setFont("helvetica","normal");
    doc.text(report.receiver || "—", boxX + 3, y + 13);

    doc.setFontSize(8);
    doc.setFont("helvetica","bold");
    doc.text(report.client || "Cliente", boxX + 3, y + 18);

    y += 30;

    doc.setFillColor(61,67,77);
    doc.rect(0,285,W,12,"F");
    doc.setFillColor(185,201,55);
    doc.rect(0,283.5,W,1.5,"F");

    doc.setTextColor(185,201,55);
    doc.setFontSize(7);
    doc.setFont("helvetica","bold");
    doc.text("SAFELAND S.A.",M,292);

    doc.setTextColor(168,176,186);
    doc.setFont("helvetica","normal");
    doc.text(" Direccion: Km 14.5 Vía A Samborondón Almax Plus ",M+25,292);
    doc.text(new Date().toLocaleDateString("es-ES"),W-M-18,292);

    return doc;
  };

  const exportPDF = async () => {
    setExporting(true);
    try {
      const doc = await buildPDF();
      const blob = doc.output("blob");

      if (pdfUrl) URL.revokeObjectURL(pdfUrl);

      const url = URL.createObjectURL(blob);
      setPdfBlob(blob);
      setPdfUrl(url);

      doc.save(buildFileName());

      if (userId) uploadPDF(userId, report.id, blob).catch(() => {});

      if (report.status !== "sent") {
        await onMarkPdfReady(report.id);
      }

      showT("✅ PDF descargado", "success");
    } catch (e) {
      showT("❌ Error al generar PDF: " + e.message, "error");
    }
    setExporting(false);
  };

  const sendEmail = async () => {
    if (!email.trim()) {
      showT("⚠ Ingresa un correo destinatario", "warn");
      return;
    }

    setSending(true);

    const subj = encodeURIComponent(
      `Informe Técnico Safeland — ${report.client} — ${report.date || nowStr()}`
    );

    const body = encodeURIComponent(
      `Estimado/a,\n\nAdjunto el informe de "${report.type || "servicio"}" en ${report.client}.\n` +
      `Fecha: ${report.date || nowStr()}  Ref: ${report.ref || "—"}\n\n` +
      Object.entries(report.sections)
        .map(
          ([s, ps]) =>
            `=== ${s.toUpperCase()} ===\n` + ps.map(p => p.text).filter(Boolean).join("\n")
        )
        .join("\n\n") +
      `\n\nAtentamente,\n${report.tech || "Equipo Técnico"}\nSafeland S.A.`
    );

    const ccP = cc.trim() ? `&cc=${encodeURIComponent(cc)}` : "";

    const tryDl = async (blob, url) => {
      try {
        const a = document.createElement("a");
        a.href = url;
        a.download = buildFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await new Promise(r => setTimeout(r, 600));
      } catch {}
    };

    if (pdfBlob) {
      await tryDl(pdfBlob, pdfUrl);
    } else {
      try {
        const doc = await buildPDF();
        const blob = doc.output("blob");
        const url = URL.createObjectURL(blob);
        setPdfBlob(blob);
        setPdfUrl(url);
        await tryDl(blob, url);
      } catch {
        showT("⚠️ No fue posible adjuntar el PDF.", "warn");
      }
    }

    window.location.href = `mailto:${email}?subject=${subj}${ccP}&body=${body}`;

    setTimeout(() => {
      setSending(false);
      setSent(true);
      onMarkSent(report.id);
      showT("✅ PDF descargado y correo abierto.", "success");
      setTimeout(() => setSent(false), 4000);
    }, 800);
  };

  const sendWhatsApp = async () => {
    setSending(true);

    const phone = "593984494162";

    const text = encodeURIComponent(
      `Estimado cliente, adjunto informe técnico correspondiente al servicio realizado.\n\n` +
      `Cliente: ${report.client || "—"}\n` +
      `Fecha: ${report.date || nowStr()}\n` +
      `Ref: ${report.ref || "—"}\n\n` +
      `Safeland S.A.`
    );

    const tryDl = async (blob, url) => {
      try {
        const a = document.createElement("a");
        a.href = url;
        a.download = buildFileName();
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        await new Promise(r => setTimeout(r, 700));
      } catch {}
    };

    try {
      if (pdfBlob) {
        await tryDl(pdfBlob, pdfUrl);
      } else {
        const doc = await buildPDF();
        const blob = doc.output("blob");
        const url = URL.createObjectURL(blob);
        setPdfBlob(blob);
        setPdfUrl(url);
        await tryDl(blob, url);
      }

      window.open(`https://wa.me/${phone}?text=${text}`, "_blank");

      setTimeout(() => {
        setSending(false);
        showT("✅ PDF descargado y WhatsApp abierto.", "success");
      }, 700);
    } catch (e) {
      setSending(false);
      showT("❌ No fue posible preparar el envío por WhatsApp.", "error");
    }
  };

  return(
    <div className="main-scroll">
      <Toast msg={toast.msg} type={toast.type}/>

      <div className="page-header">
        <button className="page-back-btn" onClick={onBack}>{Ico.back}</button>
        <div>
          <div className="page-title">Vista previa del informe</div>
          <div className="page-subtitle">{report.ref} · {report.client}</div>
        </div>
        {isEditable(report.status)&&(
          <div className="page-actions">
            <button className="btn-secondary" onClick={onEditAgain}>{Ico.edit} Editar</button>
          </div>
        )}
      </div>

      <div className="preview-layout">
        <div className="content-card">
          <div style={{background:C.carbon,padding:"16px 18px 14px",borderBottom:`3px solid ${C.brand}`}}>
            <div style={{height:3,background:C.brand,borderRadius:1,marginBottom:10}}/>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
              <div>
                <div style={{fontSize:18,fontWeight:700,color:"white"}}>SAFELAND S.A.</div>
                <div style={{fontSize:10,color:C.brand,fontWeight:700,letterSpacing:".08em",marginTop:3}}>INFORME TÉCNICO</div>
              </div>
              <div style={{textAlign:"right"}}>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.5)"}}>Fecha</div>
                <div style={{fontSize:12,color:"white",fontWeight:600}}>{report.date||nowStr()}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.5)",marginTop:3}}>Ref</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,0.7)"}}>{report.ref}</div>
              </div>
            </div>
          </div>

          <div style={{background:C.bg,padding:"12px 18px",borderBottom:`1px solid ${C.b}`}}>
            <div style={{fontSize:10,fontWeight:700,color:C.carbon,textTransform:"uppercase",letterSpacing:".06em",marginBottom:8,borderBottom:`2px solid ${C.brand}`,paddingBottom:5}}>
              {(report.type||"Informe técnico").toUpperCase()}
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"8px 20px"}}>
              {[
                ["Cliente",report.client],
                ["RUC",report.ruc],
                ["Dirección",report.address],
                ["Cotización",report.quotenumber],
                ["Fecha",report.date||nowStr()]
              ].map(([k,v])=>(
                <div key={k}>
                  <div style={{fontSize:9,fontWeight:700,color:C.t2,textTransform:"uppercase"}}>{k}</div>
                  <div style={{fontSize:12,fontWeight:600,color:C.t1,marginTop:2}}>{v||"—"}</div>
                </div>
              ))}
            </div>
          </div>

          {["Requerimientos del Cliente","Detalle del Trabajo","Observaciones"].map((sec, si) => {
            const paras = report.sections?.[sec] || [];
            const has = paras.some(p=>p.text?.trim()||p.images?.length>0);

            return (
              <React.Fragment key={sec}>
                {sec === "Observaciones" && report.materials?.length > 0 && (
                  <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.b}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:10}}>
                      <div style={{width:3,height:16,background:C.brand,borderRadius:1,flexShrink:0}}/>
                      <div style={{fontSize:10,fontWeight:700,color:C.carbon,textTransform:"uppercase",letterSpacing:".07em"}}>
                        3. MATERIALES
                      </div>
                    </div>

                    <div
                      style={{
                        border:`1px solid ${C.b2}`,
                        borderRadius:8,
                        overflow:"hidden",
                        background:"white"
                      }}
                    >
                      <table
                        style={{
                          width:"100%",
                          borderCollapse:"collapse",
                          fontSize:12
                        }}
                      >
                        <thead>
                          <tr style={{background:C.bg}}>
                            <th
                              style={{
                                padding:"10px 12px",
                                textAlign:"center",
                                fontSize:10,
                                fontWeight:700,
                                color:C.t2,
                                textTransform:"uppercase",
                                letterSpacing:".05em",
                                borderBottom:`1px solid ${C.b2}`,
                                width:"22%"
                              }}
                            >
                              Cantidad usada
                            </th>

                            <th
                              style={{
                                padding:"10px 12px",
                                textAlign:"center",
                                fontSize:10,
                                fontWeight:700,
                                color:C.t2,
                                textTransform:"uppercase",
                                letterSpacing:".05em",
                                borderBottom:`1px solid ${C.b2}`
                              }}
                            >
                              Descripción del material
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {report.materials.map((m, idx) => (
                            <tr
                              key={m.id}
                              style={{
                                background: idx % 2 === 0 ? "white" : "rgba(244,245,247,0.55)"
                              }}
                            >
                              <td
                                style={{
                                  padding:"10px 12px",
                                  borderBottom:`1px solid ${C.b}`,
                                  color:C.t1,
                                  lineHeight:1.5,
                                  textAlign:"center",
                                  verticalAlign:"middle"
                                }}
                              >
                                {m.quantity || "—"}
                              </td>

                              <td
                                style={{
                                  padding:"10px 12px",
                                  borderBottom:`1px solid ${C.b}`,
                                  color:C.t1,
                                  lineHeight:1.5,
                                  fontWeight:500,
                                  textAlign:"center",
                                  verticalAlign:"middle"
                                }}
                              >
                                {m.description || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {has && (
                  <div style={{padding:"12px 18px",borderBottom:`1px solid ${C.b}`}}>
                    <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
                      <div style={{width:3,height:16,background:C.brand,borderRadius:1,flexShrink:0}}/>
                      <div style={{fontSize:10,fontWeight:700,color:C.carbon,textTransform:"uppercase",letterSpacing:".07em"}}>
                        {sec === "Observaciones" ? 4 : si+1}. {sec}
                      </div>
                    </div>

                    {paras.map((p,pi)=>(
                      <div key={p.id||pi} style={{marginBottom:8,paddingLeft:10}}>
                        {p.text && <div style={{fontSize:12,color:C.t1,lineHeight:1.7}}>{p.text}</div>}

                        {p.images?.length > 0 && (
                          <div
                            style={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 10,
                              marginTop: 8,
                              justifyContent: "center"
                            }}
                          >
                            {p.images.map((img) => {
                              const figNum = 1;
                              return (
                                <div
                                  key={img.id}
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    gap: 5,
                                    background: C.bg,
                                    borderRadius: 7,
                                    padding: "10px",
                                    border: `1px solid ${C.b}`
                                  }}
                                >
                                  <div style={{ position: "relative" }}>
                                    <img
                                      src={img.src}
                                      alt=""
                                      style={{
                                        width: 140,
                                        height: 100,
                                        objectFit: "cover",
                                        borderRadius: 5,
                                        border: `1px solid ${C.b2}`,
                                        display: "block"
                                      }}
                                    />
                                  </div>

                                  {img.caption && (
                                    <div
                                      style={{
                                        fontSize: 10,
                                        color: C.t2,
                                        fontStyle: "italic",
                                        textAlign: "center",
                                        maxWidth: 140
                                      }}
                                    >
                                      {img.caption}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </React.Fragment>
            );
          })}

          <div style={{padding:"12px 18px",display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
            {[["ENTREGADO POR:",report.tech||"—","Safeland S.A."],["RECIBIDO POR:",report.receiver||"—",report.client||"Cliente"]].map(([t,n,e])=>(
              <div key={t} style={{border:`1px solid ${C.b2}`,borderRadius:7,overflow:"hidden"}}>
                <div style={{background:C.carbon,padding:"5px 10px"}}>
                  <div style={{fontSize:8,fontWeight:700,color:"white"}}>{t}</div>
                </div>
                <div style={{padding:"10px"}}>
                  <div style={{fontSize:12,fontWeight:600,color:C.t1}}>{n}</div>
                  <div style={{fontSize:10,color:C.brand,fontWeight:600}}>{e}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div className="content-card" style={{padding:18}}>
            <div style={{fontSize:13,fontWeight:700,color:C.t1,marginBottom:14}}>Exportar documento</div>
            <button onClick={exportPDF} disabled={exporting} className="btn-primary" style={{width:"100%",justifyContent:"center",padding:"12px",marginBottom:8}}>
              {exporting
                ?<><span className="spin" style={{width:14,height:14,border:`2px solid rgba(61,67,77,0.3)`,borderTopColor:C.carbon,borderRadius:"50%",display:"inline-block"}}/>Generando PDF...</>
                :<>{Ico.pdf} {pdfBlob?"Descargar PDF de nuevo":"Exportar y descargar PDF"}</>
              }
            </button>

            {pdfBlob&&(
              <div style={{display:"flex",alignItems:"center",gap:6,padding:"8px 12px",background:"rgba(185,201,55,0.08)",border:`1px solid rgba(185,201,55,0.3)`,borderRadius:7,fontSize:11,color:C.carbon}}>
                {Ico.attach} <span style={{fontWeight:600}}>PDF listo · también guardado en la nube</span>
              </div>
            )}
          </div>

          <div className="content-card" style={{padding:18}}>
            <div style={{fontSize:13,fontWeight:700,color:C.t1,marginBottom:4,display:"flex",alignItems:"center",gap:7}}>
              {Ico.send} Enviar informe
            </div>

            {!pdfBlob&&(
              <div style={{fontSize:11,color:"#7A4A00",padding:"8px 12px",background:"rgba(245,158,11,0.08)",border:`1px solid rgba(245,158,11,0.25)`,borderRadius:7,marginBottom:12,lineHeight:1.5}}>
                ⚠ Genera el PDF primero para adjuntarlo.
              </div>
            )}

            <div style={{display:"flex",flexDirection:"column",gap:10,marginTop:12}}>
              {[["Para",email,setEmail,"destinatario@empresa.com"],["CC (opcional)",cc,setCc,"otro@empresa.com"]].map(([l,v,s,ph])=>(
                <div key={l}>
                  <div style={{fontSize:10,fontWeight:700,color:C.t2,textTransform:"uppercase",letterSpacing:".06em",marginBottom:5}}>
                    {l}
                  </div>
                  <input
                    type="email"
                    value={v}
                    onChange={e=>s(e.target.value)}
                    placeholder={ph}
                    style={{width:"100%",background:C.bg,border:`1.5px solid ${C.b2}`,borderRadius:8,padding:"9px 12px",fontSize:12,color:C.t1,outline:"none"}}
                  />
                </div>
              ))}

              <button
                onClick={sendEmail}
                disabled={sending}
                style={{
                  width:"100%",
                  background:sent?"rgba(76,175,80,0.1)":C.carbon,
                  border:`1px solid ${sent?C.ok:C.carbon}`,
                  borderRadius:9,
                  padding:"11px",
                  display:"flex",
                  alignItems:"center",
                  justifyContent:"center",
                  gap:7,
                  fontSize:12,
                  fontWeight:700,
                  color:sent?C.ok:"white",
                  cursor:"pointer"
                }}
              >
                {sending
                  ?<><span className="spin" style={{width:13,height:13,border:"1.5px solid rgba(255,255,255,0.3)",borderTopColor:"white",borderRadius:"50%",display:"inline-block"}}/>Preparando...</>
                  :sent
                  ?<>{Ico.check} Enviado</>
                  :<>{Ico.send} {pdfBlob?"Descargar PDF y abrir correo":"Generar PDF y abrir correo"}</>
                }
              </button>

              <button
                onClick={sendWhatsApp}
                disabled={sending}
                style={{
                  width:"100%",
                  background:"#25D366",
                  border:"1px solid #25D366",
                  borderRadius:9,
                  padding:"11px",
                  display:"flex",
                  alignItems:"center",
                  justifyContent:"center",
                  gap:7,
                  fontSize:12,
                  fontWeight:700,
                  color:"white",
                  cursor:"pointer",
                  marginTop:8
                }}
              >
                {sending ? "Preparando..." : "Enviar por WhatsApp"}
              </button>

              <div style={{fontSize:10,color:C.t3,textAlign:"center",lineHeight:1.5}}>
                El PDF se descargará primero. Luego podrás adjuntarlo manualmente por correo o WhatsApp.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HISTORIAL
// ═══════════════════════════════════════════════════════════════════
function HistScreen({reports,loading,onDetail,onDelete,onRefresh}){
  const [q,setQ]=useState("");
  const [filt,setFilt]=useState("all");
  const filtered=[...reports].filter(r=>{
    const mq=!q||r.client?.toLowerCase().includes(q.toLowerCase())||r.type?.toLowerCase().includes(q.toLowerCase())||r.date?.includes(q)||r.user_name?.toLowerCase().includes(q.toLowerCase());
    const ms=filt==="all"||r.status===filt;
    return mq&&ms;
  });
  return(
    <div className="main-scroll">
      <div className="page-header">
        <div className="page-title">Historial de informes</div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:10}}>
          <span style={{fontSize:12,color:C.t2}}>{filtered.length} informe{filtered.length!==1?"s":""}</span>
          <button onClick={onRefresh} style={{background:"none",border:`1px solid ${C.b2}`,borderRadius:7,padding:"6px 10px",cursor:"pointer",fontSize:11,color:C.t2,display:"flex",alignItems:"center",gap:5}}>{Ico.sync} Actualizar</button>
        </div>
      </div>
      <div className="search-bar">
        <span style={{color:C.t3,flexShrink:0}}>{Ico.search}</span>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por cliente, técnico, servicio, fecha..."/>
        {q&&<button onClick={()=>setQ("")} style={{color:C.t3,background:"none",border:"none",cursor:"pointer",fontSize:16}}>✕</button>}
      </div>
      <div className="filter-chips">
        {[["all","Todos"],["sent","Enviados"],["pending","Pendientes"],["draft","Borradores"]].map(([v,l])=>(
          <button key={v} onClick={()=>setFilt(v)} className={`filter-chip ${filt===v?"active":""}`}>{l}</button>
        ))}
      </div>
      {loading?(
        <div style={{textAlign:"center",padding:"40px",color:C.t2,fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}><span className="spin" style={{width:16,height:16,border:`2px solid ${C.b2}`,borderTopColor:C.brand,borderRadius:"50%",display:"inline-block"}}/>Cargando informes...</div>
      ):filtered.length===0?(
        <div style={{background:"white",borderRadius:12,border:`1.5px dashed ${C.b2}`,padding:"40px 24px",textAlign:"center",color:C.t3,fontSize:13}}>Sin informes que coincidan</div>
      ):(
        <div className="reports-grid">
          {filtered.map(r => (
            <ReportCard
              key={r.id}
              r={r}
              onClick={() => onDetail(r)}
              onDel={r.status === "pending" ? onDelete : undefined}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// DETALLE
// ═══════════════════════════════════════════════════════════════════
function DetailScreen({report,onBack,onPreview,onEdit}){
  const canEdit=isEditable(report.status);
  return(
    <div className="main-scroll">
      <div className="page-header">
        <button className="page-back-btn" onClick={onBack}>{Ico.back}</button>
        <div><div className="page-title">{report.ref||"Informe"}</div><div className="page-subtitle">{canEdit?"Editable — puedes continuar":"Solo lectura"}</div></div>
        <div className="page-actions">
          {canEdit&&<button className="btn-primary" onClick={()=>onEdit(report)}>{Ico.edit} Continuar</button>}
          <button className="btn-secondary" onClick={()=>onPreview(report)}>{Ico.pdf} Ver PDF</button>
        </div>
      </div>
      {canEdit&&<div style={{marginBottom:16,background:"rgba(185,201,55,0.1)",border:`1.5px solid rgba(185,201,55,0.4)`,borderRadius:10,padding:"10px 16px",display:"flex",alignItems:"center",gap:10,fontSize:13,color:C.carbon,fontWeight:500}}>{Ico.edit} Informe pendiente — puedes seguir editando.</div>}
      <div className="detail-grid">
        <div className="content-card">
          <div className="section-header"><span className="section-header-title">Datos del cliente</span></div>
          <div style={{padding:"12px 16px"}}>
            {[
			  ["Cliente",report.client],
			  ["RUC",report.ruc],
			  ["Dirección",report.address],
			  ["Servicio",report.type],
			  ["Cotización",report.quotenumber],
			  ["Técnico",report.tech],
			  ["Recibido por",report.receiver],
			  ["Fecha",report.date],
			  ["Ref.",report.ref],
			  ["Creado por",report.user_name]
			].filter(([,v])=>v).map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:`1px solid ${C.b}`}}>
                <span style={{fontSize:12,color:C.t2}}>{k}</span>
                <span style={{fontSize:12,fontWeight:600,color:C.t1,textAlign:"right",maxWidth:"55%",wordBreak:"break-word"}}>{v}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0"}}><span style={{fontSize:12,color:C.t2}}>Estado</span><Badge s={report.status}/></div>
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:12}}>
          {Object.entries(report.sections).map(([sec,paras],si)=>{
            const has=paras.some(p=>p.text?.trim()||p.images?.length>0);if(!has)return null;
            return <div key={sec} className="content-card">
              <div className="section-header" style={{gap:8}}><div style={{width:3,height:12,background:C.brand,borderRadius:1,flexShrink:0}}/><span className="section-header-title">{si+1}. {sec}</span></div>
              <div style={{padding:"12px 16px"}}>
                {paras.map((p,pi)=>(
                  <div key={p.id||pi} style={{marginBottom:10}}>
                    {p.text&&<div style={{fontSize:13,color:C.t1,lineHeight:1.7}}>{p.text}</div>}
                    {p.images?.length>0&&<div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:8}}>{p.images.map(img=><img key={img.id} src={img.src} alt="" style={{width:80,height:60,objectFit:"cover",borderRadius:6,border:`1px solid ${C.b}`}}/>)}</div>}
                  </div>
                ))}
              </div>
            </div>;
          })}
        </div>
      </div>
      <div style={{display:"flex",gap:10,marginTop:20}}>
        {canEdit&&<button className="btn-primary" onClick={()=>onEdit(report)} style={{flex:1,justifyContent:"center"}}>{Ico.edit} Continuar editando</button>}
        <button className="btn-secondary" onClick={()=>onPreview(report)} style={{flex:1,justifyContent:"center"}}>{Ico.pdf} Ver PDF / Enviar</button>
      </div>
    </div>
  );
}

function ClientsScreen({ clients, loading, onCreate, onUpdate, onDelete }) {
  const [q, setQ] = useState("");
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    name: "",
    ruc: "",
    address: "",
    phone: "",
    email: "",
  });

  const resetForm = () => {
    setForm({ name: "", ruc: "", address: "", phone: "", email: "" });
    setEditingId(null);
  };

  const submit = async () => {
    if (!form.name.trim()) return;

    setSaving(true);
    try {
      if (editingId) {
        await onUpdate(editingId, form);
        alert("Cliente actualizado correctamente");
      } else {
        await onCreate(form);
        alert("Cliente guardado correctamente");
      }
      resetForm();
    } catch (e) {
      alert("Error al guardar cliente: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const filtered = clients.filter((c) => {
    const text = `${c.name || ""} ${c.ruc || ""} ${c.address || ""}`.toLowerCase();
    return text.includes(q.toLowerCase());
  });

  return (
    <div className="main-scroll">
      <div className="page-header">
        <div>
          <div className="page-title">Clientes</div>
          <div className="page-subtitle">Base centralizada de clientes para todos los informes</div>
        </div>
      </div>

      <div className="detail-grid">
        <div className="content-card">
          <div className="section-header">
            <span className="section-header-title">
              {editingId ? "Editar cliente" : "Nuevo cliente"}
            </span>
          </div>

          <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
            <FField label="Nombre / Razón social" value={form.name} onChange={(v)=>setForm(f=>({...f,name:v}))} ph="Ej: Cliente S.A." />
            <FField label="RUC / Identificación" value={form.ruc} onChange={(v)=>setForm(f=>({...f,ruc:v}))} ph="Ej: 0999999999001" />
            <FField label="Dirección" value={form.address} onChange={(v)=>setForm(f=>({...f,address:v}))} ph="Dirección completa" />
            <FField label="Teléfono" value={form.phone} onChange={(v)=>setForm(f=>({...f,phone:v}))} ph="Opcional" />
            <FField label="Correo" value={form.email} onChange={(v)=>setForm(f=>({...f,email:v}))} ph="Opcional" />

            <div style={{display:"flex",gap:8,marginTop:8}}>
              <button className="btn-primary" onClick={submit} disabled={saving} style={{flex:1,justifyContent:"center"}}>
                {saving ? "Guardando..." : editingId ? "Actualizar" : "Crear cliente"}
              </button>
              <button className="btn-secondary" onClick={resetForm} style={{justifyContent:"center"}}>
                Limpiar
              </button>
            </div>
          </div>
        </div>

        <div>
          <div className="search-bar">
            <span style={{color:C.t3,flexShrink:0}}>{Ico.search}</span>
            <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Buscar por nombre, RUC o dirección..." />
          </div>

          {loading ? (
            <div style={{textAlign:"center",padding:"40px",color:C.t2}}>Cargando clientes...</div>
          ) : filtered.length === 0 ? (
            <div style={{background:"white",borderRadius:12,border:`1.5px dashed ${C.b2}`,padding:"40px 24px",textAlign:"center",color:C.t3,fontSize:13}}>
              No hay clientes registrados
            </div>
          ) : (
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              {filtered.map((c) => (
                <div key={c.id} className="content-card" style={{padding:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",gap:12}}>
                    <div style={{flex:1}}>
                      <div style={{fontSize:14,fontWeight:700,color:C.t1}}>{c.name}</div>
                      <div style={{fontSize:12,color:C.t2,marginTop:4}}>RUC: {c.ruc || "—"}</div>
                      <div style={{fontSize:12,color:C.t2,marginTop:4}}>Dirección: {c.address || "—"}</div>
                      {c.phone && <div style={{fontSize:12,color:C.t2,marginTop:4}}>Tel: {c.phone}</div>}
                      {c.email && <div style={{fontSize:12,color:C.t2,marginTop:4}}>Email: {c.email}</div>}
                    </div>

                    <div style={{display:"flex",gap:8,alignItems:"flex-start"}}>
                      <button
                        className="btn-secondary"
                        onClick={() => {
                          setEditingId(c.id);
                          setForm({
                            name: c.name || "",
                            ruc: c.ruc || "",
                            address: c.address || "",
                            phone: c.phone || "",
                            email: c.email || "",
                          });
                        }}
                      >
                        Editar
                      </button>

                      <button
                        className="btn-danger"
                        onClick={async () => {
                          if (!confirm(`¿Eliminar a ${c.name}?`)) return;
                          try {
                            await onDelete(c.id);
                            if (editingId === c.id) resetForm();
                          } catch (e) {
                            alert("Error al eliminar: " + e.message);
                          }
                        }}
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
// ═══════════════════════════════════════════════════════════════════
// PERFIL
// ═══════════════════════════════════════════════════════════════════
function ProfScreen({user,reports,onLogout,isOnline,pendingSync}){
  const sent=reports.filter(r=>r.status==="sent").length;
  const inProg=reports.filter(r=>isEditable(r.status)).length;
  const [changingPass,setChangingPass]=useState(false);
  const [newPass,setNewPass]=useState("");
  const [passMsg,setPassMsg]=useState("");

  const handleChangePass=async()=>{
    if(newPass.length<6){setPassMsg("Mínimo 6 caracteres");return;}
    const {error}=await supabase.auth.updateUser({password:newPass});
    if(error){setPassMsg("Error: "+error.message);return;}
    setPassMsg("✅ Contraseña actualizada");setNewPass("");setChangingPass(false);
  };

  return(
    <div className="main-scroll">
      <div className="page-header"><div className="page-title">Mi perfil</div></div>
      <div className="prof-grid">
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div className="content-card" style={{overflow:"visible"}}>
            <div style={{background:C.carbon,padding:"28px 20px 20px",textAlign:"center",borderBottom:`3px solid ${C.brand}`}}>
              <div style={{width:68,height:68,background:C.brand,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,color:C.carbon,fontWeight:700,margin:"0 auto 12px",boxShadow:`0 6px 18px rgba(185,201,55,0.4)`}}>
                {(user?.user_metadata?.full_name||user?.email||"U")[0].toUpperCase()}
              </div>
              <div style={{fontSize:16,fontWeight:700,color:"white"}}>{user?.user_metadata?.full_name||user?.email?.split("@")[0]}</div>
              <div style={{fontSize:12,color:C.brand,marginTop:3,fontWeight:600}}>Técnico de Campo</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:2}}>{user?.email}</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginTop:2}}>Safeland S.A.</div>
            </div>
            <div style={{padding:"14px 16px",display:"flex",flexDirection:"column",gap:8}}>
              <div style={{display:"flex",alignItems:"center",gap:8,padding:"8px 12px",background:isOnline?"rgba(76,175,80,0.08)":"rgba(168,176,186,0.1)",borderRadius:8,border:`1px solid ${isOnline?"rgba(76,175,80,0.2)":C.b}`}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:isOnline?C.ok:C.t3,flexShrink:0}}/>
                <span style={{fontSize:12,color:isOnline?C.ok:C.t2,fontWeight:500}}>{isOnline?"Conectado":"Sin conexión"}</span>
                {pendingSync>0&&<span style={{fontSize:11,color:C.warn,marginLeft:"auto"}}>{pendingSync} pendiente{pendingSync!==1?"s":""}</span>}
              </div>
              <button onClick={()=>setChangingPass(!changingPass)} className="btn-secondary" style={{width:"100%",justifyContent:"center",fontSize:12}}>Cambiar contraseña</button>
              {changingPass&&(
                <div style={{display:"flex",flexDirection:"column",gap:8}}>
                  <input type="password" value={newPass} onChange={e=>setNewPass(e.target.value)} placeholder="Nueva contraseña (min. 6)" style={{width:"100%",background:C.bg,border:`1.5px solid ${C.b2}`,borderRadius:8,padding:"9px 12px",fontSize:12,color:C.t1,outline:"none"}}/>
                  {passMsg&&<div style={{fontSize:11,color:passMsg.startsWith("✅")?C.ok:C.err}}>{passMsg}</div>}
                  <button onClick={handleChangePass} className="btn-primary" style={{width:"100%",justifyContent:"center",fontSize:12}}>Guardar contraseña</button>
                </div>
              )}
              <button onClick={onLogout} className="btn-danger" style={{width:"100%",justifyContent:"center"}}>Cerrar sesión</button>
            </div>
          </div>
        </div>
        <div style={{display:"flex",flexDirection:"column",gap:14}}>
          <div className="content-card">
            <div className="section-header"><span className="section-header-title">Estadísticas</span></div>
            {[["Informes totales",reports.length],["Enviados",sent],["En proceso",inProg]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 16px",borderBottom:`1px solid ${C.b}`}}>
                <span style={{fontSize:13,color:C.t2}}>{k}</span>
                <span style={{fontFamily:"'DM Mono'",fontSize:16,fontWeight:600,color:C.t1}}>{v}</span>
              </div>
            ))}
          </div>
          <div className="content-card" style={{padding:16}}>
            <div style={{fontSize:12,fontWeight:700,color:C.brand,marginBottom:10}}>Estados de informe</div>
            <div style={{display:"flex",flexDirection:"column",gap:8}}>
              {[["draft","Borrador — editable"],["pending","Pendiente — editable"],["pdf_ready","PDF generado — editable"],["sent","Enviado — solo lectura"]].map(([s,l])=>(
                <div key={s} style={{display:"flex",alignItems:"center",gap:10}}><Badge s={s}/><span style={{fontSize:12,color:C.t2}}>{l}</span></div>
              ))}
            </div>
          </div>
          <div className="content-card" style={{padding:16}}>
            <div style={{fontSize:12,color:C.t2,lineHeight:1.6}}>Safe-Report v5.0 Web + Supabase · Safeland S.A.<br/>Base de datos centralizada · Historial compartido · Offline sync · Multiusuario</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════
const emptyDraft = () => ({
  id: uid(),
  client_id: null,
  client: "",
  ruc: "",
  address: "",
  type: "",
  quotenumber: "",
  tech: "",
  receiver: "",
  date: nowStr(),
  status: "draft",
  ref: `IT-${new Date().getFullYear()}-0000`,
  materials: [],
  sections: SECS.reduce((a, s) => ({ ...a, [s]: [{ id: uid(), text: "", images: [] }] }), {})
});

function SplashScreen({ stage }) {
  return (
    <div className={`splash-screen ${stage}`}>
      <div className="splash-bg-soft" />
      <div className="splash-glow splash-glow-left" />
      <div className="splash-glow splash-glow-right" />

      <div className="splash-logo-shell">
        <div className="splash-logo-ring" />
        <div className="splash-logo-inner">
          <img src="/icon-512.png" alt="Safeland" className="splash-logo-img" />
        </div>
      </div>

      <div className="splash-brand-wrap">
        <div className="splash-brand-name">Safeland</div>
        <div className="splash-brand-sub">Safe-Report</div>
      </div>
    </div>
  );
}

export default function App(){
  const [authUser,setAuthUser]=useState(null);
  const [authLoading,setAuthLoading]=useState(true);
  const [screen,setScreen]=useState("dash");
  const [showResetModal, setShowResetModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [toast,setToast] = useState({ text:"", type:"info" });
  const [nav,setNav]=useState("dash");
  const [draft,setDraft]=useState(emptyDraft);
  const [selected,setSelected]=useState(null);
  const [previewRep,setPreviewRep]=useState(null);
  const [showSplash, setShowSplash] = useState(true);
  const [splashStage, setSplashStage] = useState("enter");
  useEffect(() => {
  const t1 = setTimeout(() => setSplashStage("settle"), 950);
  const t2 = setTimeout(() => setSplashStage("exit"), 2350);
  const t3 = setTimeout(() => setShowSplash(false), 2750);

  return () => {
    clearTimeout(t1);
    clearTimeout(t2);
    clearTimeout(t3);
  };
}, []);

  const {reports,loading,syncing,isOnline,saveReport,markSent,deleteReport,refresh,pendingSync}=useReports(authUser);
  const {
  clients,
  loadingClients,
  createClient,
  updateClient,
  deleteClient: removeClient,
} = useClients(authUser);

const markPdfReady = async (reportId) => {
  const target = reports.find(r => r.id === reportId);
  if (!target) return;

  await saveReport({
    ...target,
    status: "pdf_ready"
  });
};

const showToast = (text,type="info") => {
  setToast({ text,type });
  setTimeout(() => {
    setToast({ text:"", type:"info" });
  }, 4000);
};

  // ── Auth state listener ─────────────────────────────────────────
  useEffect(()=>{
    supabase.auth.getSession().then(({data:{session}})=>{
      setAuthUser(session?.user||null);
      setAuthLoading(false);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_,session)=>{
      setAuthUser(session?.user||null);
    });
    return()=>subscription.unsubscribe();
  },[]);

  useEffect(() => {
  const hash = (window.location.hash || "").toLowerCase();
  const search = (window.location.search || "").toLowerCase();
  const full = `${hash}${search}`;

  if (full.includes("type=recovery")) {
    setShowResetModal(true);
  }

  const { data: authListener } = supabase.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
      setShowResetModal(true);
    }
  });

  return () => {
    authListener?.subscription?.unsubscribe?.();
  };
}, []);

  const go=(s)=>{setScreen(s);if(["dash","hist","prof"].includes(s))setNav(s);};

  const handleSaveReport=async(d)=>{
    const saved=await saveReport(d);
    return saved||d;
  };

  async function handleUpdatePassword() {
    if (!newPassword || !confirmPassword) {
      showToast("Completa ambos campos.","warn");
      return;
    }

    if (newPassword.length < 6) {
      showToast("La contraseña debe tener al menos 6 caracteres.","warn");
      return;
    }

    if (newPassword !== confirmPassword) {
      showToast("Las contraseñas no coinciden.","warn");
      return;
    }

    try {
      setResetLoading(true);

      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });

      if (error) {
        showToast("No se pudo actualizar: " + error.message,"error");
        return;
      }

      showToast("✅ Contraseña actualizada correctamente.","success");

      setNewPassword("");
      setConfirmPassword("");
      setShowResetModal(false);

      window.history.replaceState({}, document.title, window.location.pathname);

      await supabase.auth.signOut();
      setAuthUser(null);
      setScreen("dash");

    } catch (err) {
      showToast("Ocurrió un error al actualizar.","error");
      console.error(err);
    } finally {
      setResetLoading(false);
    }
  }

  const openReport=(r)=>{if(isEditable(r.status)){setDraft(r);go("editor");}else{setSelected(r);go("detail");}};
  const openDetail=(r)=>{setSelected(r);go("detail");};
  const editFromDetail=(r)=>{setDraft(r);go("editor");};
  const startNew=()=>{setDraft(emptyDraft());go("editor");};
  const handleNav=(id)=>{if(id==="new"){startNew();return;}go(id);};
  const handleLogout=async()=>{await supabase.auth.signOut();setAuthUser(null);go("dash");};

  const navItems=[
	  {id:"dash",label:"Inicio",icon:Ico.home},
	  {id:"hist",label:"Historial",icon:Ico.hist},
	  {id:"clients",label:"Clientes",icon:Ico.user},
	  {id:"prof",label:"Perfil",icon:Ico.user},
	];
  const showMainNav=authUser&&["dash","hist","clients","prof"].includes(screen);

  // Loading inicial de auth
  if(authLoading)return(
    <>
      <style>{GS}</style>
      <div style={{height:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"linear-gradient(135deg,#3D434D,#2A2F38)",gap:14}}>
        <span className="spin" style={{width:20,height:20,border:`3px solid rgba(185,201,55,0.3)`,borderTopColor:C.brand,borderRadius:"50%",display:"inline-block"}}/>
        <span style={{color:"rgba(255,255,255,0.6)",fontSize:14,fontFamily:"'DM Sans',sans-serif"}}>Cargando SafelandReport...</span>
      </div>
    </>
  );
  
  if (showSplash) {
	  return (
		<>
		  <style>{GS}</style>
		  <SplashScreen stage={splashStage} />
		</>
	  );
	}

  // No autenticado
  if(!authUser)return <><style>{GS}</style><AuthScreen onAuth={setAuthUser}/></>;
  
  
  return(
    <>
      <style>{GS}</style>
      <div className="app-root">
        {/* SYNC BAR */}
        <SyncBar isOnline={isOnline} syncing={syncing} pendingSync={pendingSync}/>

        {/* HEADER */}
        <header className="app-header">
          <div className="app-header-logo">
            <div className="app-header-logo-icon">
              <svg viewBox="0 0 20 22" fill="none" width="16" height="16"><path d="M10 1L3 4.5V10c0 4.4 2.9 8.5 7 10 4.1-1.5 7-5.6 7-10V4.5L10 1z" stroke={C.carbon} strokeWidth="1.8" strokeLinejoin="round"/><path d="M7 11l2 2 4-4" stroke={C.carbon} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </div>
            <div><div className="app-header-title">Safeland</div><div className="app-header-sub">Safe-Report</div></div>
          </div>
          <div className="app-header-spacer"/>
          {!isOnline&&<div style={{display:"flex",alignItems:"center",gap:5,padding:"4px 10px",background:"rgba(168,176,186,0.15)",borderRadius:20,fontSize:11,color:C.t2}}>
            <div style={{width:6,height:6,borderRadius:"50%",background:C.t3}}/>Sin conexión
          </div>}
          <div className="app-header-user" onClick={()=>go("prof")}>
            <div className="app-header-avatar">{(authUser?.user_metadata?.full_name||authUser?.email||"U")[0].toUpperCase()}</div>
            <span className="app-header-username">{authUser?.user_metadata?.full_name||authUser?.email?.split("@")[0]}</span>
          </div>
        </header>

        {/* BODY */}
        <div className="app-body">
          {showMainNav&&(
            <nav className="sidebar">
              <button className="sidebar-new-btn" onClick={startNew}>{Ico.plus} Nuevo informe</button>
              <div style={{marginTop:20}}>
                {navItems.map(it=>(
                  <button key={it.id} className={`sidebar-nav-item ${nav===it.id?"active":""}`} onClick={()=>handleNav(it.id)}>
                    {it.icon} {it.label}
                  </button>
                ))}
              </div>
            </nav>
          )}
          <main className="main-content">
            {screen==="dash"   &&<DashScreen user={authUser} reports={reports} onDelete={deleteReport} loading={loading} goNew={startNew} goDetail={openReport}/>}
			{screen==="editor" && (
			  <EditorScreen
				draft={draft}
				setDraft={setDraft}
				clients={clients}
				loadingClients={loadingClients}
				onBack={()=>go("dash")}
				onSave={handleSaveReport}
				onPreview={async d=>{
				  const s=await handleSaveReport({...d,status:d.status==="sent"?"sent":"pending"});
				  setPreviewRep(s||d);
				  go("preview");
				}}
			  />
			)}
			{screen==="clients" && (
			  <ClientsScreen
				clients={clients}
				loading={loadingClients}
				onCreate={createClient}
				onUpdate={updateClient}
				onDelete={removeClient}
			  />
			)}
            {screen==="preview"&&previewRep&&<PreviewScreen report={previewRep} userId={authUser?.id}  onMarkPdfReady={markPdfReady} onBack={()=>go("editor")} onMarkSent={markSent} onEditAgain={()=>{if(isEditable(previewRep.status)){setDraft(previewRep);go("editor");}}}/>}
            {screen==="hist"   &&<HistScreen reports={reports} loading={loading} onDetail={openDetail} onDelete={deleteReport} onRefresh={refresh}/>}
            {screen==="detail" &&selected&&<DetailScreen report={selected} onBack={()=>go(nav)} onPreview={r=>{setPreviewRep(r);go("preview");}} onEdit={editFromDetail}/>}
            {screen==="prof"   &&<ProfScreen user={authUser} reports={reports} onLogout={handleLogout} isOnline={isOnline} pendingSync={pendingSync}/>}
          </main>
        </div>

        {showMainNav&&(
          <nav className="bottom-nav">
            {navItems.map(it=>(
              <button key={it.id} className={`bottom-nav-item ${nav===it.id?"active":""}`} onClick={()=>handleNav(it.id)}>
                <span style={{color:nav===it.id?C.brand:"rgba(255,255,255,0.4)"}}>{it.icon}</span>
                <span style={{fontSize:9,fontWeight:500,color:nav===it.id?C.brand:"rgba(255,255,255,0.4)"}}>{it.label}</span>
              </button>
            ))}
            <button className="bottom-nav-item" onClick={startNew}><div className="bottom-nav-fab">{Ico.plus}</div></button>
          </nav>
        )}
      </div>

      {showResetModal && (
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.45)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 99999,
          padding: 16,
        }}
      >
        <div
          style={{
            width: "100%",
            maxWidth: 420,
            background: "#FFFFFF",
            borderRadius: 16,
            padding: 24,
            boxShadow: "0 20px 60px rgba(0,0,0,0.22)",
            border: "1px solid rgba(61,67,77,0.12)",
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 20,
              fontWeight: 800,
              color: "#3D434D",
            }}
          >
            Restablecer contraseña
          </h3>

          <p
            style={{
              marginTop: 8,
              marginBottom: 18,
              fontSize: 13,
              color: "#7A828E",
              lineHeight: 1.5,
            }}
          >
            Ingresa tu nueva contraseña para completar el proceso.
          </p>

          <div style={{ display: "grid", gap: 12 }}>
            <input
              type="password"
              placeholder="Nueva contraseña"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                border: "1.5px solid rgba(61,67,77,0.18)",
                outline: "none",
                fontSize: 14,
              }}
            />

            <input
              type="password"
              placeholder="Confirmar contraseña"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={{
                width: "100%",
                padding: "12px 14px",
                borderRadius: 10,
                border: "1.5px solid rgba(61,67,77,0.18)",
                outline: "none",
                fontSize: 14,
              }}
            />
          </div>

          <div
            style={{
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
              marginTop: 18,
              flexWrap: "wrap",
            }}
          >
            <button
              type="button"
              onClick={() => {
                setShowResetModal(false);
                setNewPassword("");
                setConfirmPassword("");
                window.history.replaceState({}, document.title, window.location.pathname);
              }}
              style={{
                background: "#FFFFFF",
                border: "1.5px solid rgba(61,67,77,0.18)",
                borderRadius: 10,
                padding: "10px 16px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={handleUpdatePassword}
              disabled={resetLoading}
              style={{
                background: "#B9C937",
                color: "#3D434D",
                border: "none",
                borderRadius: 10,
                padding: "10px 16px",
                fontWeight: 800,
                cursor: resetLoading ? "not-allowed" : "pointer",
                opacity: resetLoading ? 0.7 : 1,
              }}
            >
              {resetLoading ? "Guardando..." : "Guardar contraseña"}
            </button>
          </div>
        </div>
      </div>
    )}

    {toast.text && (
      <div
        style={{
          position:"fixed",
          top:20,
          right:20,
          zIndex:999999,
          padding:"12px 18px",
          borderRadius:10,
          fontSize:13,
          fontWeight:600,
          background:
            toast.type==="error"
              ? "rgba(239,68,68,.95)"
              : toast.type==="success"
              ? "rgba(76,175,80,.95)"
              : "rgba(245,158,11,.95)",
          color:"white",
          boxShadow:"0 10px 30px rgba(0,0,0,.15)"
        }}
      >
        {toast.text}
      </div>
    )}
    </>
  );
}
