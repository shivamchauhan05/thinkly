export function validRecipient({ name, email, domain = "" } = {}) {
  return [name, email, domain].every(v => typeof v === "string" && v === v.trim() && !/[\r\n]/.test(v)) &&
    name.length > 0 && name.length <= 120 && domain.length <= 120 && email.length <= 254 &&
    /^[\w+%-]+(?:\.[\w+%-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/i.test(email);
}

const escape = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

export const logoCid = "logo@thinklyedu.com";
const website = "https://thinklyedu.com";
const contacts = [
  ["thinklyedu.com", website],
  ["supportthinkly.co@gmail.com", "mailto:supportthinkly.co@gmail.com"],
  ["+91 98185 09083", "tel:+919818509083"],
];
const socials = [
  ["LinkedIn", "https://www.linkedin.com/company/thinklyedu/"],
  ["WhatsApp", "https://wa.me/919818509083"],
];

export function offer({ name, domain }, note = "", inlineLogo = false) {
  const subject = "Internship offer from ThinklyEdu";
  const intro = `We’re delighted to offer you ${domain ? "an internship in " + domain : "an internship"} at ThinklyEdu. We look forward to working with you and seeing what you create.`;
  const nextStep = "Reply to this email to confirm your acceptance. We’ll send your onboarding details and introduce you to your team.";
  const signoff = "Warm regards,\nThinklyEdu Hiring Team";
  return {
    subject,
    text: [`Dear ${name},`, intro, note, nextStep, signoff, contacts.map(([label]) => label).join("\n"),
      socials.map(([label, url]) => label + ": " + url).join("\n")].filter(Boolean).join("\n\n"),
    html: `<div style="max-width:600px;margin:auto;border:1px solid #dce5ef;border-radius:16px;overflow:hidden;overflow-wrap:anywhere;font:16px/1.65 Arial,sans-serif;color:#273c56;background:#fff">
      <div style="background:#0b2346;padding:26px 28px 30px">
        <table role="presentation" cellpadding="0" cellspacing="0"><tr>
          <td width="52"><a href="${website}"><img src="${inlineLogo ? "cid:" + logoCid : "/thinkly_logo.jpeg"}" alt="ThinklyEdu" width="44" height="44" style="display:block;border-radius:50%"></a></td>
          <td style="font:bold 21px Arial,sans-serif;color:#fff">Thinkly<span style="color:#85e398">Edu</span></td>
        </tr></table>
        <div style="margin-top:26px;color:#85e398;font:bold 11px/1.5 Arial,sans-serif;letter-spacing:2px">INTERNSHIP OFFER</div>
        <h1 style="margin:6px 0 0;color:#fff;font:bold 30px/1.2 Arial,sans-serif">Welcome to ThinklyEdu!</h1>
      </div>
      <div style="padding:28px">
        <p style="margin:0 0 12px;font-weight:bold">Dear ${escape(name)},</p>
        <p style="margin:0">${escape(intro)}</p>
        ${note ? `<p style="margin:18px 0 0">${escape(note).replaceAll("\n", "<br>")}</p>` : ""}
        <div style="margin:24px 0;padding:16px 18px;background:#eff9f3;border-left:4px solid #229456;color:#193d32">
          <strong>How to accept your offer</strong>
          <p style="margin:4px 0 0;font-size:15px">${nextStep}</p>
        </div>
        <p style="margin:0">Warm regards,<br><strong style="color:#0b2346">ThinklyEdu Hiring Team</strong></p>
      </div>
      <div style="background:#f3f7fc;border-top:1px solid #dce5ef;padding:20px 16px;text-align:center;font:14px/1.9 Arial,sans-serif">
        <strong style="color:#0b2346">Questions about your offer?</strong><br>
        ${contacts.slice(1).map(([label, url]) => `<a href="${url}" style="color:#235487;text-decoration:underline">${label}</a>`).join("<br>")}
        <div style="margin-top:12px">
          ${[contacts[0], ...socials].map(([label, url]) => `<a href="${url}" style="display:inline-block;margin:0 7px;color:#105f49;font-weight:bold;text-decoration:underline">${label}</a>`).join(" ")}
        </div>
      </div></div>`,
  };
}
