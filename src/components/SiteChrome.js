"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export default function SiteChrome({ children }) {
  const pathname = usePathname();
  const isPortal = /^\/(admin|intern)(\/|$)/.test(pathname || "");

  return (
    <>
      {!isPortal && <Navbar />}
      {children}
      {!isPortal && <Footer />}
    </>
  );
}
