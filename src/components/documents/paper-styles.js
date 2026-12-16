export const paperStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&family=Playfair+Display:ital,wght@1,700&family=Great+Vibes&display=swap');

.portal-paper {
  --paper: #fff;
  --navy: #0d1f3c;
  --gold: #c9a227;
  color: #0d1f3c;
  font-family: Inter, Arial, sans-serif;
  line-height: normal;
  overflow-wrap: anywhere;
  text-align: left;
}

.portal-paper *, .portal-paper { box-sizing: border-box; }
.portal-paper p, .portal-paper h1, .portal-paper h2, .portal-paper h4 { margin: 0; }



.certificate-paper {
    width:794px;
    min-height:1123px;
    background:#fffdf4;
    position:relative;
    overflow:hidden;
    font-family:'Inter',sans-serif;
    box-shadow:0 20px 60px rgba(0,0,0,.18);
  }
/* Gold border frame — removed */
/* Corner ornaments */
.certificate-paper .cert-corner {position:absolute;width:52px;height:52px;z-index:11}
.certificate-paper .cert-corner svg {width:100%;height:100%}
.certificate-paper .cert-corner.tl {top:8px;left:8px}
.certificate-paper .cert-corner.tr {top:8px;right:8px;transform:scaleX(-1)}
.certificate-paper .cert-corner.bl {bottom:8px;left:8px;transform:scaleY(-1)}
.certificate-paper .cert-corner.br {bottom:8px;right:8px;transform:scale(-1,-1)}
/* Blue wave top */
.certificate-paper .cert-top-wave {position:absolute;top:0;left:0;right:0;height:130px;overflow:hidden;z-index:1}
/* Blue wave bottom */
.certificate-paper .cert-bottom-wave {position:absolute;bottom:0;left:0;right:0;height:130px;overflow:hidden;z-index:1}
/* Content */
.certificate-paper .cert-content {position:relative;z-index:5;padding:140px 70px 140px}
.certificate-paper .cert-header {text-align:center;margin-bottom:28px}
.certificate-paper .cert-logo {width:80px;height:80px;border-radius:50%;background:#0D1F3C;display:flex;align-items:center;justify-content:center;margin:0 auto 14px;box-shadow:0 0 0 4px rgba(201,162,39,.3),0 0 0 8px rgba(201,162,39,.1)}
.certificate-paper .cert-logo img {width:70px;height:70px;border-radius:50%;object-fit:contain}
.certificate-paper .cert-org {font-size:13px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;color:#0D1F3C;margin-bottom:6px}
.certificate-paper .cert-tagline {font-size:11px;color:#94a3b8;letter-spacing:.08em}
.certificate-paper .cert-divider-gold {width:120px;height:2px;background:linear-gradient(90deg,transparent,#c9a227,transparent);margin:18px auto}
.certificate-paper .cert-title-main {font-size:52px;font-weight:900;text-align:center;color:#0D1F3C;letter-spacing:.06em;text-transform:uppercase;line-height:1;margin-bottom:6px}
.certificate-paper .cert-title-sub {font-size:13px;font-weight:600;text-align:center;letter-spacing:.22em;text-transform:uppercase;color:#64748b;margin-bottom:24px}
.certificate-paper .cert-present {font-size:14px;color:#64748b;text-align:center;margin-bottom:10px;font-style:italic}
.certificate-paper .cert-name {font-family:'Playfair Display',serif;font-size:48px;font-style:italic;text-align:center;color:#0D1F3C;margin-bottom:6px;line-height:1.1}
.certificate-paper .cert-name-underline {width:380px;height:1.5px;background:linear-gradient(90deg,transparent,#0D1F3C 20%,#0D1F3C 80%,transparent);margin:0 auto 28px}
.certificate-paper .cert-body {font-size:14px;color:#374151;text-align:center;line-height:1.85;max-width:580px;margin:0 auto 32px}
.certificate-paper .cert-body strong {color:#0D1F3C;font-weight:700}
.certificate-paper .cert-skills {display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-bottom:32px}
.certificate-paper .cert-skill-tag {background:rgba(13,31,60,.06);border:1px solid rgba(13,31,60,.12);border-radius:999px;padding:5px 14px;font-size:11px;font-weight:600;color:#0D1F3C;letter-spacing:.04em}
/* Bottom section */
.certificate-paper .cert-bottom {display:flex;align-items:flex-end;justify-content:space-between;margin-top:8px}
/* Signature */
.certificate-paper .cert-sig-block {text-align:center;min-width:180px}
.certificate-paper .cert-sig-name {margin-top:6px}
.certificate-paper .cert-sig-name {font-size:12.5px;font-weight:700;color:#0D1F3C}
.certificate-paper .cert-sig-title {font-size:11px;color:#64748b}
/* Seal */
.certificate-paper .cert-seal {text-align:center}
.certificate-paper .cert-seal-circle {width:90px;height:90px;border-radius:50%;border:2.5px solid #c9a227;display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 6px;background:rgba(201,162,39,.05);box-shadow:0 0 0 4px rgba(201,162,39,.1),inset 0 0 0 1px rgba(201,162,39,.2)}
.certificate-paper .cert-seal-inner {width:74px;height:74px;border-radius:50%;border:1px dashed rgba(201,162,39,.5);display:flex;flex-direction:column;align-items:center;justify-content:center}
.certificate-paper .cert-seal-check {font-size:28px;line-height:1}
.certificate-paper .cert-seal-text {font-size:8px;font-weight:700;letter-spacing:.12em;color:#c9a227;text-transform:uppercase;margin-top:2px}
.certificate-paper .cert-seal-label {font-size:10px;color:#94a3b8;font-weight:600}
/* Cert ID + date block */
.certificate-paper .cert-meta-block {text-align:center;min-width:160px}
.certificate-paper .cert-meta-date {font-size:13px;font-weight:700;color:#0D1F3C;margin-bottom:4px}
.certificate-paper .cert-meta-label {font-size:10px;color:#94a3b8;margin-bottom:10px}
.certificate-paper .cert-meta-id {font-size:10px;color:#94a3b8}
.certificate-paper .cert-meta-id strong {color:#0D1F3C;font-size:10.5px}
/* Footer strip */
.certificate-paper .cert-footer-strip {text-align:center;margin-top:32px;padding-top:16px;border-top:1px solid rgba(201,162,39,.2)}
.certificate-paper .cert-footer-strip p {font-size:10px;color:#94a3b8;letter-spacing:.08em}
/* MSME badge */
.certificate-paper .cert-msme {display:inline-flex;align-items:center;gap:6px;background:rgba(13,31,60,.04);border:1px solid rgba(13,31,60,.1);border-radius:999px;padding:4px 12px;margin-top:8px}
.certificate-paper .cert-msme span {font-size:10px;font-weight:600;color:#0D1F3C}
/* ── MOBILE RESPONSIVE ── */
.certificate-paper @media(max-width:900px) {
    .page-wrap{grid-template-columns:1fr;min-height:auto}
.certificate-paper .form-panel {position:static;height:auto;max-height:none}
.certificate-paper .preview-panel {padding:24px 12px}
.certificate-paper .preview-scale-wrap {transform:scale(0.42);transform-origin:top center;margin-bottom:calc((1123px * 0.42) - 1123px)}
  }
.certificate-paper @media(max-width:480px) {
    .preview-scale-wrap{transform:scale(0.36);transform-origin:top center;margin-bottom:calc((1123px * 0.36) - 1123px)}
  }
/* ── Cursive signature using Google Font ── */
.certificate-paper .cert-sig-cursive {
    font-family: 'Great Vibes', cursive;
    font-size: 32px;
    color: #0D1F3C;
    line-height: 1;
    margin-bottom: 0px;
    display: block;
    text-align: center;
    letter-spacing: 0.02em;
  }
.certificate-paper .cert-sig-flourish {
    width: 140px;
    height: 1.5px;
    background: linear-gradient(90deg, transparent 0%, #c9a227 30%, #c9a227 70%, transparent 100%);
    margin: 8px auto 8px;
    border-radius: 2px;
  }
.certificate-paper .cert-sig-cursive {
    font-family: 'Great Vibes', cursive;
    font-size: 32px;
    color: #0D1F3C;
    line-height: 1;
    margin-bottom: 0px;
    display: block;
    text-align: center;
    letter-spacing: 0.02em;
  }
.certificate-paper .cert-sig-flourish {
    width: 140px;
    height: 1.5px;
    background: linear-gradient(90deg, transparent 0%, #c9a227 30%, #c9a227 70%, transparent 100%);
    margin: 8px auto 8px;
    border-radius: 2px;
  }


.offer-paper {
    width:794px;
    min-height:1123px;
    background:var(--paper);
    position:relative;
    padding:56px 64px 0 64px;
    box-shadow:0 4px 24px rgba(0,0,0,0.12);
    font-family:'Georgia','Times New Roman',serif;
    color:#242424;
    overflow:hidden;
  }
.offer-paper .letter-header {
    display:flex;
    justify-content:space-between;
    align-items:flex-start;
    font-family:'Segoe UI', Arial, sans-serif;
  }
.offer-paper .letter-logo {
    display:flex;
    align-items:center;
    gap:10px;
  }
.offer-paper .letter-logo img {
    height:90px;
    width:90px;
    object-fit:contain;
  }
.offer-paper .letter-logo .logo-placeholder {
    width:52px;
    height:52px;
    border-radius:6px;
    background:linear-gradient(135deg,var(--gold),var(--navy));
  }
.offer-paper .letter-logo-brand {
    font-size:15px;
    font-weight:700;
    color:var(--navy);
    letter-spacing:0.3px;
    white-space:nowrap;
    padding-right:10px;
    border-right:1px solid #d6dbe0;
    margin-right:2px;
  }
.offer-paper .letter-company-name {
    font-size:13px;
    font-weight:700;
    color:var(--navy);
    letter-spacing:0.5px;
    line-height:1.25;
    text-transform:uppercase;
  }
.offer-paper .letter-contact {
    text-align:right;
    font-size:11px;
    color:#333;
    line-height:1.7;
    align-self:center;
  }
.offer-paper .letter-contact div {
    display:flex;
    align-items:center;
    justify-content:flex-end;
    gap:6px;
  }
.offer-paper .hr-line {
    height:3px;
    background:linear-gradient(90deg,#0d1f3c 60%,#22c55e 100%);
    margin:18px 0 24px 0;
  }
.offer-paper .letter-title {
    text-align:center;
    font-size:32px;
    font-weight:700;
    letter-spacing:0.5px;
    color:#1a1a1a;
    margin:0 0 34px 0;
  }
.offer-paper .to-date-row {
    display:flex;
    justify-content:space-between;
    align-items:flex-start;
    font-size:13.5px;
    margin-bottom:22px;
  }
.offer-paper .to-block b {
    display:block;
    margin-bottom:2px;
  }
.offer-paper .to-block .addr-line {
    line-height:1.5;
  }
.offer-paper .letter-body p {
    font-size:13.5px;
    line-height:1.85;
    text-align:justify;
    margin:0 0 18px 0;
  }
.offer-paper .sign-block {
    margin-top:8px;
    font-size:13.5px;
    line-height:1.7;
  }
.offer-paper .wave-decoration {
    position:absolute;
    bottom:0;
    left:0;
    width:100%;
    line-height:0;
  }
.offer-paper .content-spacer {
    height:150px;
  }
.offer-paper .to-block .addr-line {white-space:pre-line;overflow-wrap:anywhere;}
.offer-paper .letter-company-name {overflow-wrap:anywhere;}
.payment-paper {width:794px;min-height:1123px;background:#fff;position:relative;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.18);display:flex;flex-direction:column}
.payment-paper .topwave {height:110px;position:relative;flex-shrink:0}
.payment-paper .topwave svg {position:absolute;inset:0;width:100%;height:100%}
.payment-paper .body {padding:0 56px;flex:1;position:relative;z-index:2}
.payment-paper .head {display:flex;justify-content:space-between;align-items:flex-start;margin-top:-62px;margin-bottom:26px}
.payment-paper .logo-box {width:110px;height:110px;border-radius:50%;background:#fff;padding:5px;box-shadow:0 6px 24px rgba(13,31,60,.25)}
.payment-paper .logo-box img {width:100%;height:100%;object-fit:contain;border-radius:50%}
.payment-paper .co {text-align:right;padding-top:72px}
.payment-paper .co h2 {font-size:22px;font-weight:900;color:#0D1F3C;letter-spacing:-.01em}
.payment-paper .co h2 span {color:#22C55E}
.payment-paper .co p {font-size:11.5px;color:#64748b;line-height:1.7}
.payment-paper .titlebar {display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2.5px solid #22C55E;padding-bottom:12px;margin-bottom:22px}
.payment-paper .titlebar h1 {font-size:30px;font-weight:900;color:#0D1F3C;letter-spacing:.04em}
.payment-paper .meta {text-align:right;font-size:12px;color:#64748b;line-height:1.8}
.payment-paper .meta b {color:#0D1F3C}
.payment-paper .boxes {display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-bottom:22px}
.payment-paper .box {background:#F8FAFC;border:1.5px solid #E2E8F0;border-radius:12px;padding:14px 16px}
.payment-paper .box h4 {font-size:10.5px;font-weight:800;color:#22C55E;text-transform:uppercase;letter-spacing:.12em;margin-bottom:8px}
.payment-paper .box .nm {font-size:16px;font-weight:800;color:#0D1F3C;margin-bottom:4px}
.payment-paper .box p {font-size:12px;color:#475569;line-height:1.75}
.payment-paper .box p b {color:#0D1F3C}
.payment-paper table {width:100%;border-collapse:collapse;margin-bottom:16px}
.payment-paper th {background:#0D1F3C;color:#fff;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;padding:11px 14px;text-align:left}
.payment-paper th:last-child, .payment-paper td:last-child {text-align:right}
.payment-paper td {padding:14px;font-size:13px;color:#334155;border-bottom:1px solid #E2E8F0;vertical-align:top}
.payment-paper td b {color:#0D1F3C;font-size:14px}
.payment-paper td small {display:block;color:#94a3b8;font-size:11.5px;margin-top:3px}
.payment-paper .totals {display:flex;justify-content:space-between;gap:24px;align-items:flex-start;margin-bottom:20px}
.payment-paper .words {flex:1;background:rgba(34,197,94,.07);border:1px dashed rgba(34,197,94,.45);border-radius:12px;padding:12px 16px}
.payment-paper .words small {font-size:10px;font-weight:800;color:#16a34a;text-transform:uppercase;letter-spacing:.1em}
.payment-paper .words p {font-size:13px;font-weight:700;color:#0D1F3C;margin-top:4px;line-height:1.5}
.payment-paper .tb {width:250px}
.payment-paper .tr {display:flex;justify-content:space-between;font-size:13px;color:#475569;padding:6px 0}
.payment-paper .tr.grand {background:#0D1F3C;color:#fff;border-radius:10px;padding:12px 14px;margin-top:6px;font-size:15px;font-weight:800}
.payment-paper .tr.grand span:last-child {color:#22C55E}
.payment-paper .tr.fee {font-weight:800;color:#0D1F3C;border-top:1px solid #E2E8F0;margin-top:4px;padding-top:9px}
.payment-paper .tr.bal {color:#B45309;font-weight:800;background:#FEF3C7;border-radius:10px;padding:10px 14px;margin-top:6px}
.payment-paper .tr.bal.clear {color:#166534;background:#DCFCE7}
.payment-paper .notes {font-size:11.5px;color:#64748b;line-height:1.75;margin-bottom:18px}
.payment-paper .notes b {color:#0D1F3C}
.payment-paper .sigrow {display:flex;justify-content:space-between;align-items:flex-end;margin-top:6px;padding-bottom:20px}
.payment-paper .stamp {border:3px solid #22C55E;color:#22C55E;border-radius:10px;padding:6px 20px;font-size:28px;font-weight:900;letter-spacing:.14em;transform:rotate(-8deg);opacity:.85}
.payment-paper .stamp.pending {border-color:#F59E0B;color:#F59E0B}
.payment-paper .thanks {text-align:center;font-size:12px;color:#64748b;padding:6px 0 18px}
.payment-paper .thanks b {color:#0D1F3C}
.payment-paper .botwave {height:70px;position:relative;flex-shrink:0}
.payment-paper .botwave svg {position:absolute;inset:0;width:100%;height:100%}
.payment-paper .botwave p {position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:10.5px;color:rgba(255,255,255,.75);letter-spacing:.05em;z-index:2}


.offer-paper .hr-cursive {
  display: flex;
  align-items: center;
  min-height: 68px;
  font: 40px 'Great Vibes', cursive;
  color: #0d1f3c;
}
.offer-paper .signature-image { width: 220px; height: 88px; object-fit: contain; object-position: left center; }
.offer-paper .letter-contact { max-width: 48%; }
.offer-paper .deadline { font-size: 13.5px; }
.portal-paper svg { display: block; }
`;
