"use client";

import { useId, useState } from "react";
import Link from "next/link";
import {
  Activity, ArrowRight, Award, BarChart3, CalendarDays, ClipboardCheck, FilePlus2, GraduationCap,
  History, Mail, Newspaper, Receipt, UserPlus, Users, Zap,
} from "lucide-react";
import PortalPage from "./PortalPage";
import { initials, portalName } from "./PortalShell";
import { usePortalSession } from "./PortalSession";
import { usePortalData } from "./usePortalData";
import styles from "./admin-dashboard.module.css";
import portalStyles from "./portal.module.css";

const number = new Intl.NumberFormat("en-IN");
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const fullDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dateTime = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

const metrics = [
  { key: "posts", label: "Total blog posts", icon: Newspaper, tone: "blue", href: "/admin/posts" },
  { key: "interns", label: "Intern accounts", icon: Users, tone: "mint", href: "/admin/interns" },
  { key: "tasks", label: "Active tasks", icon: ClipboardCheck, tone: "violet", href: "/admin/tasks" },
  { key: "offers", label: "Offer letters", icon: Mail, tone: "amber", href: "/admin/documents/offer" },
  { key: "payments", label: "Invoices & receipts", icon: Receipt, tone: "aqua", href: "/admin/documents/invoice" },
];
const shortcuts = [
  { label: "Add blog post", icon: FilePlus2, tone: "blue", href: "/admin/posts/new" },
  { label: "Add intern", icon: UserPlus, tone: "mint", href: "/admin/interns#create-account" },
  { label: "Create task", icon: ClipboardCheck, tone: "violet", href: "/admin/tasks#assign-task" },
  { label: "Create offer letter", icon: Mail, tone: "amber", href: "/admin/documents/offer?create=1" },
  { label: "Add invoice", icon: Receipt, tone: "aqua", href: "/admin/documents/invoice?create=1" },
  { label: "Generate certificate", icon: Award, tone: "violet", href: "/admin/documents/certificate?create=1" },
];

const activityDetails = {
  post: { text: "Blog post created", icon: Newspaper, tone: "blue", href: "/admin/posts" },
  intern: { text: "Intern account created", icon: Users, tone: "mint", href: "/admin/interns" },
  task: { text: "Task updated", icon: ClipboardCheck, tone: "violet", href: "/admin/tasks" },
  offer: { text: "Offer letter created", icon: Mail, tone: "amber", href: "/admin/documents/offer" },
  invoice: { text: "Invoice created", icon: Receipt, tone: "aqua", href: "/admin/documents/invoice" },
  receipt: { text: "Payment receipt created", icon: Receipt, tone: "aqua", href: "/admin/documents/receipt" },
  certificate: { text: "Certificate created", icon: Award, tone: "violet", href: "/admin/documents/certificate" },
};
const taskEvents = { assigned: "Task assigned", "in-progress": "Task in progress", submitted: "Task submitted", completed: "Task completed" };

export default function AdminDashboard() {
  const account = usePortalSession();
  const { data, error, refresh } = usePortalData("/api/portal/dashboard");
  const [range, setRange] = useState(30);
  const firstName = portalName(account).split(" ")[0];

  return (
    <PortalPage title={`Welcome back, ${firstName}!`} subtitle="Manage your team, track tasks, and publish with ThinklyEdu."
      action={data && <time className={styles.datePill} dateTime={data.updatedAt}>
        <CalendarDays size={17} aria-hidden="true" />{dateTime.format(new Date(data.updatedAt))}
      </time>}>
      {error && <div className={`${portalStyles.error} ${styles.errorBanner}`} role="alert">
        <span>Dashboard data is unavailable.</span>
        <button type="button" onClick={refresh}>Retry</button>
      </div>}
      <div className={styles.dashboard}>
        <div className={styles.stats} aria-label="Portal totals">
          {metrics.map((metric) => <Metric key={metric.key} metric={metric} data={data} />)}
        </div>
        <div className={styles.middle}>
          <section className={styles.card} aria-labelledby="overview-title">
            <div className={styles.cardHeader}>
              <h2 id="overview-title"><BarChart3 size={19} /> Platform Overview</h2>
              <select aria-label="Overview date range" value={range} onChange={(event) => setRange(Number(event.target.value))}>
                {[7, 14, 30].map((days) => <option key={days} value={days}>Last {days} days</option>)}
              </select>
            </div>
            {data ? <ActivityChart days={data.days.slice(-range)} /> : <Empty text={error ? "Activity data is unavailable." : "Loading platform activity…"} />}
          </section>
          <section className={styles.card} aria-labelledby="quick-actions-title">
            <div className={styles.cardHeader}><h2 id="quick-actions-title"><Zap size={19} /> Quick Actions</h2></div>
            <div className={styles.shortcuts}>
              {shortcuts.map(({ label, icon: Icon, href, tone }) => <Link key={href} className={styles.shortcut} data-tone={tone} href={href}>
                <Icon size={20} aria-hidden="true" /><span>{label}<ArrowRight size={13} aria-hidden="true" /></span>
              </Link>)}
            </div>
          </section>
          <section className={styles.brandCard} aria-label="ThinklyEdu website">
            <div className={styles.brandContent}>
              <strong>ThinklyEdu</strong>
              <p>Learn. Grow. Excel.</p>
              <Link href="/">Visit website <ArrowRight size={15} /></Link>
            </div>
            <div className={styles.illustration} aria-hidden="true">
              <div className={styles.orbit} />
              <div className={styles.desk}>
                <div className={styles.cap}><GraduationCap size={56} strokeWidth={1.45} /></div>
                <div className={styles.book} /><div className={styles.book} /><div className={styles.book} />
              </div>
            </div>
          </section>
        </div>
        <div className={styles.bottom}>
          <section className={styles.card} aria-labelledby="activity-title">
            <div className={styles.cardHeader}>
              <h2 id="activity-title"><History size={19} /> Recent Activity</h2>
            </div>
            {data?.activity.length ? <ul className={styles.activityList}>
              {data.activity.map((item) => <ActivityRow key={`${item.kind}:${item.id}`} item={item} />)}
            </ul> : <Empty text={data ? "No activity has been recorded yet." : error ? "Recent activity is unavailable." : "Loading recent activity…"} />}
          </section>
          <section className={styles.card} aria-labelledby="interns-title">
            <div className={styles.cardHeader}>
              <h2 id="interns-title"><Users size={19} /> Latest Interns</h2>
              <Link href="/admin/interns">View all <ArrowRight size={14} /></Link>
            </div>
            {data?.interns.length ? <div className={styles.tableWrap}><table className={styles.table}>
              <thead><tr><th scope="col">Name</th><th scope="col">Domain</th><th scope="col">Join date</th></tr></thead>
              <tbody>
                {data.interns.map((intern) => <tr key={intern._id}>
                  <td><div className={styles.internName}><span aria-hidden="true">{initials(intern.name || intern.email)}</span><strong>{intern.name || intern.email}</strong></div></td>
                  <td>{intern.domain || "—"}</td>
                  <td>{intern.createdAt ? fullDate.format(new Date(intern.createdAt)) : "—"}</td>
                </tr>)}
              </tbody>
            </table></div> : <Empty text={data ? "No intern accounts have been created yet." : error ? "Intern accounts are unavailable." : "Loading intern accounts…"} />}
          </section>
        </div>
      </div>
    </PortalPage>
  );
}

function Empty({ text }) {
  return <p className={styles.empty}>{text}</p>;
}

function ActivityRow({ item }) {
  const { icon: Icon, tone, text, href } = activityDetails[item.kind];
  const label = item.kind === "task" ? taskEvents[item.status] || text : text;
  return (
    <li className={styles.activity}>
      <Link href={href} className={styles.activityLabel}>
        <span className={styles.activityIcon} data-tone={tone}><Icon size={15} aria-hidden="true" /></span>
        <span>{label} <strong>{item.label}</strong></span>
      </Link>
      <time dateTime={item.date}>{shortDate.format(new Date(item.date))}</time>
    </li>
  );
}

function Metric({ metric, data }) {
  const { key, label, icon: Icon, tone, href } = metric;
  const values = data?.days.map((entry) => entry[key]);
  const newRecords = values?.slice(-7).reduce((sum, value) => sum + value, 0);
  return (
    <Link className={styles.metric} data-tone={tone} href={href}>
      {values && <Sparkline values={values} />}
      <span className={styles.metricIcon}><Icon size={19} aria-hidden="true" /></span>
      <strong>{data ? number.format(data.totals[key]) : "—"}</strong>
      <span className={styles.metricLabel}>{label}</span>
      {values && <small>+{number.format(newRecords)} new in 7 days</small>}
    </Link>
  );
}

function points(values, left, top, width, height, max) {
  return values.map((value, index) => [left + width * index / (values.length - 1), top + height * (1 - value / max)]);
}

function curve(coordinates) {
  const [first, ...rest] = coordinates;
  let path = `M ${first[0]} ${first[1]}`;
  let previous = first;
  for (const point of rest) {
    const center = (previous[0] + point[0]) / 2;
    path += ` C ${center} ${previous[1]}, ${center} ${point[1]}, ${point[0]} ${point[1]}`;
    previous = point;
  }
  return path;
}

function Sparkline({ values }) {
  const gradient = useId();
  const path = curve(points(values, 0, 4, 110, 41, Math.max(1, ...values)));
  return (
    <svg className={styles.sparkline} viewBox="0 0 110 48" aria-hidden="true">
      <defs><linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
        <stop stopColor="currentColor" stopOpacity=".35" /><stop offset="1" stopColor="currentColor" stopOpacity="0" />
      </linearGradient></defs>
      <path d={`${path} V 48 H 0 Z`} fill={`url(#${gradient})`} /><path d={path} fill="none" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function ActivityChart({ days }) {
  const gradient = useId();
  const values = days.map(({ date, ...counts }) => Object.values(counts).reduce((sum, count) => sum + count, 0));
  const total = values.reduce((sum, value) => sum + value, 0);
  const step = Math.max(1, Math.ceil(Math.max(...values) / 4));
  const coordinates = points(values, 30, 16, 482, 134, step * 4);
  const path = curve(coordinates);
  const labels = Array.from({ length: 5 }, (_, index) => Math.round((days.length - 1) * index / 4));
  return (
    <>
      <svg role="img" aria-label={`New records per day over the last ${days.length} days`} className={styles.chart} viewBox="0 0 524 178">
        <defs><linearGradient id={gradient} x1="0" x2="0" y1="0" y2="1">
          <stop stopColor="#377cfa" stopOpacity=".23" /><stop offset="1" stopColor="#377cfa" stopOpacity=".04" />
        </linearGradient></defs>
        {[0, 1, 2, 3, 4].map((index) => {
          const y = 150 - index * 33.5;
          return <g key={index}><line x1="30" x2="512" y1={y} y2={y} stroke="#e5ecf8" /><text x="23" y={y + 3} textAnchor="end">{index * step}</text></g>;
        })}
        {labels.map((index, i) => {
          const x = coordinates[index][0];
          return <g key={index}><line x1={x} x2={x} y1="16" y2="150" stroke="#edf1f9" />
            <text x={x} y="170" textAnchor={i === 0 ? "start" : i === labels.length - 1 ? "end" : "middle"}>
              {shortDate.format(new Date(`${days[index].date}T00:00:00Z`))}
            </text>
          </g>;
        })}
        <path d={`${path} V 150 H 30 Z`} fill={`url(#${gradient})`} />
        <path d={path} fill="none" stroke="#2575fa" strokeWidth="2.7" strokeLinecap="round" />
        {coordinates.map(([x, y], index) => <circle key={days[index].date} cx={x} cy={y} r={index === coordinates.length - 1 ? 4 : 5}
          fill={index === coordinates.length - 1 ? "#2575fa" : "transparent"}>
          <title>{days[index].date} · {values[index]} new records</title>
        </circle>)}
      </svg>
      <div className={styles.chartLegend}><Activity size={15} aria-hidden="true" /> {number.format(total)} new records in this period</div>
    </>
  );
}
