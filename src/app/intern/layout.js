import PortalSession from "@/components/portal/PortalSession";

export const metadata = { title: "Intern Portal | Thinklyedu", robots: { index: false, follow: false } };

export default function InternLayout({ children }) {
  return <PortalSession role="intern">{children}</PortalSession>;
}
