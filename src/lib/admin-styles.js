export const pageStyle = {
  minHeight: "calc(100vh - 65px)",
  background: "#F3F6FC",
  color: "#101B38",
  fontFamily: "'Inter', -apple-system, sans-serif",
  padding: "24px clamp(14px, 2.1vw, 32px) 48px",
};

export const panelStyle = {
  background: "#fff",
  border: "1px solid #E0E8F6",
  borderRadius: 14,
  padding: 22,
};

export const inputStyle = {
  width: "100%",
  background: "#F9FBFF",
  border: "1px solid #CCD9ED",
  borderRadius: 10,
  color: "#17284C",
  padding: "12px 14px",
  fontSize: 14,
  boxSizing: "border-box",
};

export const textareaStyle = { ...inputStyle, minHeight: 110, resize: "vertical", lineHeight: 1.6 };

export const labelStyle = {
  display: "block",
  color: "#415574",
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  marginBottom: 8,
};

export const primaryButton = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "#1760DE",
  color: "#FFFFFF",
  border: "none",
  borderRadius: 10,
  padding: "12px 20px",
  fontSize: 14,
  fontWeight: 800,
  cursor: "pointer",
};

export const ghostButton = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 8,
  background: "#FFFFFF",
  color: "#254777",
  border: "1px solid #D5E1F3",
  borderRadius: 10,
  padding: "12px 20px",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
};

export const dangerButton = {
  ...ghostButton,
  color: "#AB2840",
  border: "1px solid #EAC6CF",
};

export const tagStyle = {
  display: "inline-flex",
  alignItems: "center",
  borderRadius: 999,
  padding: "4px 10px",
  fontSize: 11,
  fontWeight: 700,
  fontFamily: "'JetBrains Mono', ui-monospace, monospace",
};

export function slugify(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

export function today() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
