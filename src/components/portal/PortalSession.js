"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearToken, getToken, isAuthError, portalRequest } from "@/lib/blog-api";
import { ghostButton, pageStyle } from "@/lib/admin-styles";
import PortalShell from "./PortalShell";

const Session = createContext(null);
export const usePortalSession = () => useContext(Session);

export default function PortalSession({ role, children }) {
  const pathname = usePathname();
  if (pathname === `/${role}/login`) return children;
  return <ProtectedPortal role={role}>{children}</ProtectedPortal>;
}

function ProtectedPortal({ role, children }) {
  const router = useRouter();
  const [session, setSession] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let current = true;
    if (!getToken(role)) {
      router.replace(`/${role}/login`);
      return;
    }
    const path = role === "admin" ? "/api/auth/me" : "/api/auth/intern/me";
    portalRequest(role, path).then((account) => {
      if (current) setSession(account);
    }).catch((err) => {
      if (!current) return;
      if (isAuthError(err)) {
        clearToken(role);
        router.replace(`/${role}/login`);
      } else {
        setError("Could not connect to the portal. Please try again.");
      }
    });
    return () => { current = false; };
  }, [role, router, attempt]);

  if (session) return (
    <Session.Provider value={session}>
      <PortalShell role={role} account={session}>{children}</PortalShell>
    </Session.Provider>
  );

  return (
    <main style={{ ...pageStyle, display: "grid", placeContent: "center", gap: 16 }}>
      {error ? <>
        <p role="alert">{error}</p>
        <button style={ghostButton} onClick={() => { setError(""); setAttempt((value) => value + 1); }}>Retry</button>
      </> : <p role="status">Verifying session…</p>}
    </main>
  );
}
