import PortalSession from "@/components/portal/PortalSession";

export const metadata = { title: "Admin Portal | Thinklyedu", robots: { index: false, follow: false } };

export default function AdminLayout({ children }) {
  return <PortalSession role="admin">{children}</PortalSession>;
}
