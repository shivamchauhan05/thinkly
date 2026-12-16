import { inputStyle, labelStyle, textareaStyle } from "@/lib/admin-styles";

export default function PortalField({ label, as, children, className, ...props }) {
  const Element = as || "input";
  return (
    <label className={className}>
      <span style={labelStyle}>{label}</span>
      <Element {...props} style={as === "textarea" ? textareaStyle : inputStyle}>{children}</Element>
    </label>
  );
}
