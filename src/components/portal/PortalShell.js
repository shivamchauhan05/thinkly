"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowRight, Award, Bell, BriefcaseBusiness, ChevronDown, ClipboardList, ExternalLink,
  FileText, GraduationCap, LayoutGrid, LogOut, Mail, Menu, Newspaper, Receipt, Search, Users, X,
} from "lucide-react";
import { clearToken } from "@/lib/blog-api";
import styles from "./portal-shell.module.css";

const adminLinks = [
  ["Dashboard", "/admin", LayoutGrid],
  ["Blog Manager", "/admin/posts", Newspaper],
  ["Intern Accounts", "/admin/interns", Users],
  ["Send Offer Emails", "/admin/interns/offers", Mail],
  ["Intern Tasks", "/admin/tasks", BriefcaseBusiness],
  ["Offer Letters", "/admin/documents/offer", FileText],
  ["Invoices & Receipts", "/admin/documents/invoice", Receipt],
  ["Certificates", "/admin/documents/certificate", Award],
];
const internLinks = [
  ["My Tasks", "/intern", ClipboardList],
  ["Blog Manager", "/intern/posts", Newspaper],
];

export function portalName(account) {
  return account?.name || account?.email?.split("@")[0].split(/[._-]+/).filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1)).join(" ") || "Admin";
}

export function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "T";
}

export function PortalBrand({ href = "/", compact = false }) {
  return <Link className={styles.brand} href={href}>
    <span className={styles.brandMark}><GraduationCap size={30} strokeWidth={2.2} /></span>
    <span><strong>ThinklyEdu</strong>{!compact && <small>Learn · Grow · Excel</small>}</span>
  </Link>;
}

function selectedLink(pathname, href) {
  if (href === "/admin/interns") return pathname === href;
  if (href === "/admin" || href === "/intern") return pathname === href;
  if (href === "/admin/documents/invoice" && pathname === "/admin/documents/receipt") return true;
  return pathname === href || pathname.startsWith(href + "/");
}

export default function PortalShell({ role, account, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const admin = role === "admin";
  const links = admin ? adminLinks : internLinks;
  const name = portalName(account);
  const [menu, setMenu] = useState(false);
  const [profile, setProfile] = useState(false);
  const [search, setSearch] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInput = useRef(null);
  const results = links.filter(([label]) => label.toLowerCase().includes(search.trim().toLowerCase()));

  useEffect(() => {
    function keyboard(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInput.current?.focus();
      }
      if (event.key === "Escape") {
        setSearchOpen(false);
        setMenu(false);
        setProfile(false);
      }
    }
    window.addEventListener("keydown", keyboard);
    return () => window.removeEventListener("keydown", keyboard);
  }, []);

  function signOut() {
    clearToken(role);
    router.replace(`/${role}/login`);
  }

  function goTo(href) {
    setSearch("");
    setSearchOpen(false);
    router.push(href);
  }

  return (
    <div className={styles.shell}>
      {menu && <button type="button" aria-label="Close navigation" className={styles.scrim} onClick={() => setMenu(false)} />}
      <aside className={styles.sidebar} id="portal-navigation" data-open={menu}>
        <div className={styles.sidebarBrand}>
          <PortalBrand href={`/${role}`} />
          <button type="button" className={styles.mobileClose} onClick={() => setMenu(false)} aria-label="Close navigation"><X size={19} /></button>
        </div>
        <nav className={styles.nav} aria-label={admin ? "Admin navigation" : "Intern navigation"}>
          {links.map(([label, href, Icon]) => (
            <Link key={href} href={href} aria-current={selectedLink(pathname, href) ? "page" : undefined}
              onClick={() => setMenu(false)}>
              <Icon size={18} strokeWidth={2} aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className={styles.sidebarBottom}>
          <button type="button" className={styles.logout} onClick={signOut}><LogOut size={18} /> Sign out</button>
          <Link className={styles.siteLink} href="/"><GraduationCap size={17} aria-hidden="true" /> Visit website <ExternalLink size={13} /></Link>
        </div>
      </aside>

      <div className={styles.workspace}>
        <header className={styles.topbar}>
          <button type="button" className={styles.menuButton} aria-label="Open navigation" aria-controls="portal-navigation"
            aria-expanded={menu} onClick={() => setMenu(true)}><Menu size={23} /></button>
          {admin && <div className={styles.searchArea} onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
          }}>
            <form role="search" className={styles.search} onSubmit={(event) => {
              event.preventDefault();
              if (results.length) goTo(results[0][1]);
            }}>
              <Search size={18} aria-hidden="true" />
              <input ref={searchInput} type="search" aria-label="Search portal pages" placeholder="Search portal pages…"
                value={search} onFocus={() => setSearchOpen(true)} onChange={(event) => {
                  setSearch(event.target.value);
                  setSearchOpen(true);
                }} />
              <kbd>Ctrl K</kbd>
            </form>
            {searchOpen && <div className={styles.searchResults}>
              {results.length ? results.map(([label, href, Icon]) => (
                <button type="button" key={href} onClick={() => goTo(href)}><Icon size={16} />{label}<ArrowRight size={14} /></button>
              )) : <p>No matching pages.</p>}
            </div>}
          </div>}
          <div className={styles.accountGroup}>
            {admin && <Link className={styles.bell} href="/admin/tasks?status=submitted" aria-label="Review submitted tasks" title="Review submitted tasks"><Bell size={19} /></Link>}
            <div className={styles.profileArea} onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setProfile(false);
            }}>
              <button className={styles.profile} type="button" onClick={() => setProfile((value) => !value)} aria-expanded={profile}>
                <span className={styles.avatar}>{initials(name)}</span>
                <span className={styles.profileName}>{name}<small>{admin ? "Administrator" : "Intern"}</small></span>
                <ChevronDown size={14} />
              </button>
              {profile && <div className={styles.profileMenu}>
                <span>{account.email}</span>
                <button type="button" onClick={signOut}><LogOut size={16} /> Sign out</button>
              </div>}
            </div>
          </div>
        </header>
        {children}
      </div>
    </div>
  );
}
