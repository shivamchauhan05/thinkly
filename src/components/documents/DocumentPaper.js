import { paymentTotals } from "../../../server/portal-documents.mjs";

export const defaultLogo = "/documents/certificate-logo.png";

const dates = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
});

export function formatDate(value) {
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? "" : dates.format(parsed);
}

/* Exported markup uses the original image source for standalone HTML and printing. */
/* eslint-disable @next/next/no-img-element */
export default function DocumentPaper({ type, fields, number, logo, signature, paperRef }) {
  const props = { fields, number, logo: logo || defaultLogo, paperRef };
  if (type === "certificate") return <Certificate {...props} />;
  if (type === "offer") return <OfferLetter {...props} signature={signature} />;
  return <PaymentDocument {...props} invoice={type === "invoice"} />;
}

function Certificate({ fields: f, number, logo, paperRef }) {
  const contact = [f.companyEmail, f.companyPhone, f.website].filter(Boolean);
  const replacements = { DOMAIN: f.domain, ORG: f.company, START: formatDate(f.startDate), END: formatDate(f.endDate) };
  const body = f.body.split(/(\[(?:DOMAIN|ORG|START|END)\])/g);
  const skills = f.skills.split(",").map((skill) => skill.trim()).filter(Boolean);

  return (
    <article ref={paperRef} className="portal-paper certificate-paper">
      <div className="cert-top-wave" aria-hidden="true">
        <svg viewBox="0 0 794 130" width="100%" height="100%" preserveAspectRatio="none">
          <path d="M0 0 L794 0 L794 90 Q650 130 400 100 Q200 75 0 110 Z" fill="#0D1F3C" />
          <path d="M0 0 L794 0 L794 70 Q600 110 380 85 Q180 60 0 90 Z" fill="#22C55E" opacity=".18" />
        </svg>
      </div>
      <div className="cert-bottom-wave" aria-hidden="true">
        <svg viewBox="0 0 794 130" width="100%" height="100%" preserveAspectRatio="none">
          <path d="M0 130 L794 130 L794 20 Q600 0 400 30 Q200 55 0 20 Z" fill="#0D1F3C" />
          <path d="M0 130 L794 130 L794 40 Q580 10 400 45 Q200 70 0 38 Z" fill="#22C55E" opacity=".18" />
        </svg>
      </div>
      {["tl", "tr", "bl", "br"].map((corner) => (
        <div key={corner} className={`cert-corner ${corner}`} aria-hidden="true">
          <svg viewBox="0 0 52 52" fill="none">
            <path d="M2 2 L50 2 L50 14 M2 2 L2 50 L14 50" stroke="#c9a227" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="2" cy="2" r="3" fill="#c9a227" />
          </svg>
        </div>
      ))}
      <div className="cert-content">
        <header className="cert-header">
          <div className="cert-logo"><img src={logo} alt="Organization logo" /></div>
          <div className="cert-org">{f.company}</div>
          <div className="cert-tagline">{contact.join("  |  ")}</div>
        </header>
        <div className="cert-divider-gold" />
        <div className="cert-title-main">Certificate</div>
        <div className="cert-title-sub">of Internship Completion</div>
        <div className="cert-present">This certificate is proudly presented to</div>
        <div className="cert-name">{f.name || "Recipient name"}</div>
        <div className="cert-name-underline" />
        <div className="cert-body">
          {body.map((part, index) => index % 2 ? <strong key={index}>{replacements[part.slice(1, -1)]}</strong> : part)}
          {f.duration && <div>Duration: <strong>{f.duration}</strong></div>}
        </div>
        {skills.length > 0 && (
          <div className="cert-skills">
            {skills.map((skill, index) => <span key={index} className="cert-skill-tag">{skill}</span>)}
          </div>
        )}
        <div className="cert-bottom">
          <div className="cert-sig-block">
            <div className="cert-sig-cursive">{f.signatory}</div>
            <div className="cert-sig-flourish" />
            <div className="cert-sig-name">{f.signatory}</div>
            <div className="cert-sig-title">{[f.signatoryTitle, f.company].filter(Boolean).join(", ")}</div>
          </div>
          <div className="cert-seal">
            <div className="cert-seal-circle"><div className="cert-seal-inner">
              <div className="cert-seal-check">✓</div>
              <div className="cert-seal-text">Verified</div>
            </div></div>
            <div className="cert-seal-label">Official Seal</div>
          </div>
          <div className="cert-meta-block">
            <div className="cert-meta-date">{formatDate(f.issuedOn)}</div>
            <div className="cert-meta-label">Date of Issue</div>
            <div className="cert-meta-id">ID: <strong>{number || "Assigned on save"}</strong></div>
            <div className="cert-msme">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="#0D1F3C" aria-hidden="true"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" /></svg>
              <span>Ministry of MSME, Govt. of India</span>
            </div>
          </div>
        </div>
        <footer className="cert-footer-strip"><p>{[f.company, ...contact].join("  ·  ")}</p></footer>
      </div>
    </article>
  );
}

function OfferLetter({ fields: f, number, logo, signature, paperRef }) {
  const position = /\bintern(?:ship)?\b/i.test(f.domain) ? f.domain : `${f.domain} Intern`.trim();
  return (
    <article ref={paperRef} className="portal-paper offer-paper">
      <header className="letter-header">
        <div className="letter-logo">
          <img src={logo} alt="Organization logo" />
          <div className="letter-company-name">{f.company}</div>
        </div>
        <div className="letter-contact">
          {f.companyPhone && <div>📞 {f.companyPhone}</div>}
          {f.companyEmail && <div>✉️ {f.companyEmail}</div>}
          {f.website && <div>🌐 {f.website}</div>}
        </div>
      </header>
      <div className="hr-line" />
      <h1 className="letter-title">Offer Letter</h1>
      <div className="to-date-row">
        <div className="to-block"><b>To</b><div>{f.name}</div><div className="addr-line">{f.address}</div></div>
        <div>{formatDate(f.issuedOn)}<br /><small>{number || "Number assigned on save"}</small></div>
      </div>
      <div className="letter-body">
        <p>Dear {f.name || "Candidate"},</p>
        <p><b>Congratulations!</b></p>
        <p>We are pleased to offer you the position of <b>{position}</b> at <b>{f.company}</b>. After reviewing your qualifications and potential, we are confident that you will be a valuable addition to our team. We look forward to supporting your learning and professional growth during your internship.</p>
        <p>Your internship ({f.employment}) will commence on {formatDate(f.startDate)}. You will report to <b>{f.manager}</b>, and your working hours will be {f.workStart} to {f.workEnd}, Monday to Friday.</p>
        <p>This offer is subject to the successful completion of all required pre-employment formalities, including document verification and compliance with company policies. During your internship, you are expected to maintain professionalism, confidentiality, and adhere to the organization&apos;s policies and code of conduct.</p>
        <p>We are excited to welcome you to <b>{f.company}</b> and wish you a successful and rewarding internship experience.</p>
      </div>
      <p className="deadline">Please confirm your acceptance by {formatDate(f.deadline)}.</p>
      <div className="sign-block">
        Best Regards,<br /><br />
        <div className="hr-cursive">
          {signature ? <img className="signature-image" src={signature} alt="Signatory signature" /> : f.signatory}
        </div>
        <b>{f.signatory}</b><br />
        <span>{f.signatoryTitle}</span><br />
        <span>{f.company}</span>
      </div>
      <div className="content-spacer" />
      <div className="wave-decoration" aria-hidden="true">
        <svg viewBox="0 0 794 130" width="794" height="130" preserveAspectRatio="none">
          <path d="M0,90 C150,20 350,130 794,50 L794,130 L0,130 Z" fill="#22c55e" />
          <path d="M0,110 C200,60 450,140 794,80 L794,130 L0,130 Z" fill="#0d1f3c" />
        </svg>
      </div>
    </article>
  );
}

const smallNumbers = "Zero One Two Three Four Five Six Seven Eight Nine Ten Eleven Twelve Thirteen Fourteen Fifteen Sixteen Seventeen Eighteen Nineteen".split(" ");
const tens = "Zero Ten Twenty Thirty Forty Fifty Sixty Seventy Eighty Ninety".split(" ");

function numberWords(number, indian) {
  const scales = indian
    ? [[10_000_000, "Crore"], [100_000, "Lakh"], [1000, "Thousand"], [100, "Hundred"]]
    : [[1_000_000_000, "Billion"], [1_000_000, "Million"], [1000, "Thousand"], [100, "Hundred"]];
  if (number < 20) return smallNumbers[number];
  if (number < 100) return tens[Math.floor(number / 10)] + (number % 10 ? `-${smallNumbers[number % 10]}` : "");
  const [divisor, label] = scales.find(([value]) => number >= value);
  const remainder = number % divisor;
  return `${numberWords(Math.floor(number / divisor), indian)} ${label}${remainder ? ` ${numberWords(remainder, indian)}` : ""}`;
}

function PaymentDocument({ fields: f, number, logo, paperRef, invoice }) {
  const totals = paymentTotals(f);
  const indian = f.currency !== "USD";
  const money = new Intl.NumberFormat(indian ? "en-IN" : "en-US", {
    style: "currency", currency: indian ? "INR" : "USD",
  });
  const formatted = (cents) => money.format(cents / 100);
  const wordAmount = invoice ? totals.balance : totals.paid;
  const words = `${indian ? "Rupees" : "Dollars"} ${numberWords(Math.floor(wordAmount / 100), indian)}`;
  const minor = wordAmount % 100;
  const paymentLabel = { full: "Full payment", half: "Half payment (50%)", custom: "Payment entered" };
  const company = f.company.match(/^(.*?)(edu)$/i);
  const contact = [f.companyEmail, f.companyPhone, f.website].filter(Boolean);
  const studentInfo = [["Phone", f.phone], ["Email", f.email], ["College", f.college]];
  const paymentInfo = [
    ["Type", totals.paid ? paymentLabel[f.paymentType] : ""],
    ["Mode", f.mode], ["Txn ID", f.transaction], ["Status", totals.status],
    ["Balance Due By", totals.balance > 0 ? formatDate(f.dueDate) : ""],
  ];
  const rows = [
    ["Subtotal", totals.amount], ["Discount", -totals.discount], [`Tax (${f.tax || 0}%)`, totals.tax],
    ["Total Fee", totals.total, "fee"],
    ...(totals.previous > 0 ? [["Previously Paid", totals.previous]] : []),
    ["Amount Paid Now", totals.paid, "grand"],
    [totals.balance ? "Balance Due" : "Balance Due (Cleared)", totals.balance, totals.balance ? "bal" : "bal clear"],
  ];

  return (
    <article ref={paperRef} className="portal-paper payment-paper">
      <div className="topwave" aria-hidden="true">
        <svg viewBox="0 0 794 110" preserveAspectRatio="none">
          <path d="M0 0H794V70Q620 112 400 80Q190 52 0 88Z" fill="#0D1F3C" />
          <path d="M0 0H794V52Q600 92 390 62Q190 36 0 70Z" fill="#22C55E" opacity=".22" />
        </svg>
      </div>
      <div className="body">
        <header className="head">
          <div className="logo-box"><img src={logo} alt="Organization logo" /></div>
          <div className="co">
            <h2>{company ? <>{company[1]}<span>{company[2]}</span></> : f.company}</h2>
            {contact.map((value, index) => <p key={index}>{value}</p>)}
          </div>
        </header>
        <div className="titlebar">
          <h1>{invoice ? "INVOICE" : "PAYMENT RECEIPT"}</h1>
          <div className="meta">{invoice ? "Invoice No." : "Receipt No."} <b>{number || "Assigned on save"}</b><br />Date: <b>{formatDate(f.issuedOn)}</b></div>
        </div>
        <div className="boxes">
          <div className="box"><h4>{invoice ? "Bill To" : "Received From"}</h4><div className="nm">{f.name}</div><PaymentDetails entries={studentInfo} /></div>
          <div className="box"><h4>Payment Details</h4><PaymentDetails entries={paymentInfo} /></div>
        </div>
        <table>
          <thead><tr><th style={{ width: 44 }}>#</th><th>Description</th><th>Duration</th><th>Amount</th></tr></thead>
          <tbody><tr><td>1</td><td><b>{f.description}</b>{f.domain && <small>Domain: {f.domain}</small>}</td><td>{f.duration}</td><td>{formatted(totals.amount)}</td></tr></tbody>
        </table>
        <div className="totals">
          <div className="words"><small>{invoice ? "Balance Due in Words" : "Amount Paid in Words"}</small>
            <p>{words}{minor > 0 && ` and ${numberWords(minor, indian)} ${indian ? "Paise" : "Cents"}`} Only</p>
          </div>
          <div className="tb">
            {rows.map(([label, value, className]) => (
              <div key={label} className={`tr ${className || ""}`}><span>{label}</span><span>{formatted(value)}</span></div>
            ))}
          </div>
        </div>
        {f.notes && <div className="notes"><b>Note:</b> {f.notes}</div>}
        <div className="sigrow"><div className={`stamp${totals.status === "PAID" ? "" : " pending"}`}>{totals.status}</div></div>
        <div className="thanks">Thank you for choosing <b>{f.company}</b>! We wish you a great learning journey.</div>
      </div>
      <footer className="botwave">
        <svg viewBox="0 0 794 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70H794V22Q600 0 400 24Q190 48 0 16Z" fill="#0D1F3C" />
          <path d="M0 70H794V36Q590 12 390 38Q190 60 0 32Z" fill="#22C55E" opacity=".22" />
        </svg>
        <p>{[f.company, ...contact].filter(Boolean).join("  ·  ")}</p>
      </footer>
    </article>
  );
}

function PaymentDetails({ entries }) {
  return entries.filter(([, value]) => value).map(([label, value]) => <p key={label}>{label}: <b>{value}</b></p>);
}
