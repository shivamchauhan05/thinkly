"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { clearToken, isAuthError, portalRequest } from "@/lib/blog-api";

export function usePortalData(path, role = "admin") {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    portalRequest(role, path).then((result) => {
      if (active) setData(result);
    }).catch((err) => {
      if (!active) return;
      if (isAuthError(err)) {
        clearToken(role);
        router.replace(`/${role}/login`);
        return;
      }
      setError(err.message);
    });
    return () => { active = false; };
  }, [path, role, attempt, router]);

  function refresh() {
    setError("");
    setAttempt((value) => value + 1);
  }

  return { data, setData, error, refresh };
}
