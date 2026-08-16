"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity, AlarmClock, ArrowRight, Bell, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, Clock3, Droplets, Dumbbell, Heart,
  HeartHandshake, HelpCircle, Laptop, LogIn, LogOut, MapPin, Menu, MessageCircle,
  Minus, Moon, Pencil, Phone, Pill, PlayCircle, Plus, Salad, Save, ShieldCheck, Sparkles, Star, Sun, Trash2,
  Users, UserRound, X, Gauge, ClipboardList, Bookmark
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";
import { useCloudCollection } from "../hooks/useCloudCollection";
import { useAuth } from "../providers/AuthProvider";
import { sampleImpact, sampleSurveys, sampleWorkshops } from "../lib/sample-data";
import type { AccessibilityPreferences, HelpContact, HelpContactCategory, HelpRequest, SavedResource, Workshop, WorkshopSurvey } from "../types/platform";

type WellnessState = { date: string; tasks: string[]; mood: string; notes: string };
type WellnessRecord = WellnessState & { id: string; wellnessStatus: string; percent: number };
type WellnessTask = { id: string; label: string };
type Reminder = { id: string; name: string; time: string; days: string[]; notes: string };
type Appointment = { id: string; doctor: string; location: string; date: string; time: string; reason: string; reminder: boolean };

const routes = [
  ["Home", "/"], ["Wellness Tracker", "/wellness-tracker"], ["Medication Reminders", "/medication-reminders"],
  ["Appointments", "/appointments"], ["Learn", "/learn"], ["Volunteer", "/volunteer"],
  ["About", "/about"], ["Contact", "/contact"],
] as const;

const configuredEnvironment = process.env.NEXT_PUBLIC_APP_ENV?.trim();
const appEnvironment = configuredEnvironment || (process.env.NODE_ENV === "production" ? "production" : "development");
const appEnvironmentLabel = process.env.NEXT_PUBLIC_APP_ENV_LABEL?.trim() || (appEnvironment === "development" ? "Local Test" : appEnvironment);
const showEnvironmentBanner = appEnvironment !== "production";

const impactData = [
  { month: "Mar", seniors: 42 }, { month: "Apr", seniors: 54 }, { month: "May", seniors: 66 },
  { month: "Jun", seniors: 72 }, { month: "Jul", seniors: 81 }, { month: "Aug", seniors: 87 },
];

const wellnessItems = [
  { id: "medication", label: "Took my medication", icon: Pill, color: "blue" },
  { id: "water", label: "Drank enough water", icon: Droplets, color: "cyan" },
  { id: "walk", label: "Went for a walk", icon: UserRound, color: "teal" },
  { id: "exercise", label: "Moved or exercised", icon: Dumbbell, color: "violet" },
  { id: "sleep", label: "Slept well", icon: Moon, color: "navy" },
  { id: "meal", label: "Ate healthy meals", icon: Salad, color: "green" },
];

const resourceItems = [
  { icon: Laptop, tag: "Patient portals", title: "Getting started with MyChart", text: "Learn how to sign in, find messages, and view visit details safely.", steps: "6 simple steps" },
  { icon: MessageCircle, tag: "Telehealth", title: "Joining a video appointment", text: "A calm, step-by-step guide to checking your sound and joining your visit.", steps: "5 minute guide" },
  { icon: Bell, tag: "Phone basics", title: "Creating phone reminders", text: "Use the clock or calendar on your phone to remember everyday tasks.", steps: "4 simple steps" },
  { icon: ShieldCheck, tag: "Online safety", title: "Recognizing health scams", text: "Spot urgent messages, suspicious links, and requests for personal information.", steps: "Safety checklist" },
  { icon: AlarmClock, tag: "Helpful tools", title: "Using medication alarms", text: "Set a general reminder for the schedule your healthcare professional gave you.", steps: "3 minute guide" },
  { icon: Activity, tag: "Digital health", title: "Understanding health apps", text: "Learn what common tools can do, what they cannot do, and when to ask for help.", steps: "Plain-language guide" },
];

function cn(...classes: Array<string | false | undefined>) { return classes.filter(Boolean).join(" "); }

function Button({ children, variant = "primary", className = "", type = "button", onClick, disabled, ariaLabel }: {
  children: ReactNode; variant?: "primary" | "secondary" | "ghost" | "danger"; className?: string;
  type?: "button" | "submit"; onClick?: () => void; disabled?: boolean; ariaLabel?: string;
}) {
  return <button type={type} onClick={onClick} disabled={disabled} aria-label={ariaLabel} className={cn("button", `button-${variant}`, className)}>{children}</button>;
}

function PageHeader({ eyebrow, title, text, icon }: { eyebrow: string; title: string; text: string; icon: ReactNode }) {
  return <section className="page-hero"><div className="container page-hero-inner">
    <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{text}</p></div>
    <div className="page-icon" aria-hidden="true">{icon}</div>
  </div></section>;
}

function Modal({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const fn = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) document.addEventListener("keydown", fn);
    return () => document.removeEventListener("keydown", fn);
  }, [open, onClose]);
  if (!open) return null;
  return <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title" onMouseDown={e => e.stopPropagation()}>
      <div className="modal-head"><h2 id="modal-title">{title}</h2><button className="icon-button" onClick={onClose} aria-label="Close dialog"><X /></button></div>
      {children}
    </div>
  </div>;
}

function Navbar({ dark, setDark }: { dark: boolean; setDark: (v: boolean) => void }) {
  const pathname = usePathname();
  const {user,logout}=useAuth();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return <><a className="skip-link" href="#main">Skip to main content</a><header className="topbar">
    <div className="container nav-inner">
      <Link href="/" className="brand" aria-label="HealthConnect Seniors home">
        <span className="brand-mark"><Heart fill="currentColor" /></span><span>HealthConnect <b>Seniors</b></span>
      </Link>
      <nav className={cn("main-nav", open && "is-open")} aria-label="Main navigation">
        {routes.map(([label, href]) => <Link key={href} href={href} className={pathname === href ? "active" : ""}>{label}</Link>)}
      </nav>
      <div className="nav-actions">
        <button className="icon-button" onClick={() => setDark(!dark)} aria-label={dark ? "Use light mode" : "Use dark mode"}>{dark ? <Sun /> : <Moon />}</button>
        {user?<Link href={user.role==="volunteer"?"/admin":"/dashboard"} className="account-button" aria-label="Open your dashboard"><UserRound/><span>{user.name.split(" ")[0]}</span></Link>:<Link href="/login" className="account-button"><LogIn/><span>Sign in</span></Link>}
        {user&&<button className="icon-button signout-button" onClick={()=>logout()} aria-label="Sign out"><LogOut/></button>}
        <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open navigation menu">{open ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header></>;
}

function AccessibilityBar(){
  const [large,setLarge]=useLocalStorage("hc-large-text",false);
  const [simple,setSimple]=useLocalStorage("hc-simple-nav",false);
  useEffect(()=>{document.documentElement.classList.toggle("large-text",large);document.documentElement.classList.toggle("simple-nav",simple)},[large,simple]);
  return <div className="accessibility-bar"><div className="container"><span><ShieldCheck/> Technology education only — no medical advice</span><div><button onClick={()=>setLarge(!large)} aria-pressed={large}>{large?<Minus/>:<Plus/>} Text size</button><button onClick={()=>setSimple(!simple)} aria-pressed={simple}><Menu/> {simple?"Full navigation":"Simple navigation"}</button></div></div></div>;
}

function EnvironmentBanner(){
  if(!showEnvironmentBanner)return null;
  return <div className="environment-banner" role="status" aria-label={`${appEnvironmentLabel} environment`}><div className="container"><ShieldCheck/><span><b>{appEnvironmentLabel}</b><small>Testing environment - use test accounts only.</small></span></div></div>;
}

function Footer() {
  return <footer><div className="container footer-grid">
    <div><Link href="/" className="brand footer-brand"><span className="brand-mark"><Heart fill="currentColor" /></span><span>HealthConnect <b>Seniors</b></span></Link>
      <p>Simple technology guidance that helps older adults feel confident and connected.</p>
      <div className="socials"><a href="#" aria-label="Community messages"><MessageCircle /></a><a href="#" aria-label="Community stories"><Users /></a><a href="#" aria-label="Video guides"><PlayCircle /></a></div>
    </div>
    <div><h3>Explore</h3><Link href="/wellness-tracker">Wellness Tracker</Link><Link href="/medication-reminders">Reminders</Link><Link href="/learn">Learning Guides</Link></div>
    <div><h3>Community</h3><Link href="/volunteer">Volunteer</Link><Link href="/about">Our Mission</Link><Link href="/contact">Contact Us</Link></div>
    <div className="footer-note"><ShieldCheck /><p><b>Important:</b> HealthConnect Seniors provides technology education only. It does not provide medical advice or replace a healthcare professional.</p></div>
  </div><div className="container copyright">© 2026 HealthConnect Seniors. Built with care for our community.</div></footer>;
}

function StatCard({ value, label, icon }: { value: string; label: string; icon: ReactNode }) {
  return <div className="stat-card"><span>{icon}</span><strong>{value}</strong><p>{label}</p></div>;
}

function WorkshopCard({ date, title, location, spots }: { date: string; title: string; location: string; spots: string }) {
  return <article className="workshop-card"><div className="date-tile"><b>{date.split(" ")[0]}</b><span>{date.split(" ")[1]}</span></div><div><span className="chip">Free workshop</span><h3>{title}</h3><p><MapPin /> {location}</p><p><Users /> {spots}</p></div><Link href="/workshops" className="circle-link" aria-label={`Learn about ${title}`}><ArrowRight /></Link></article>;
}

function HomePage() {
  return <div>
    <section className="hero"><div className="container hero-grid">
      <div className="hero-copy"><span className="eyebrow"><Sparkles /> Technology made friendlier</span>
        <h1>Making Health Technology <span>Simple for Seniors</span></h1>
        <p>Friendly, step-by-step tools that help older adults use health technology with confidence—at their own pace.</p>
        <div className="hero-actions"><Link className="button button-primary" href="/login">Get Started <ArrowRight /></Link><Link className="button button-secondary" href="/workshops"><CalendarDays /> Find a Workshop</Link></div>
        <p className="reassurance"><ShieldCheck /> Free to use · No account needed · Your information stays on this device</p>
      </div>
      <div className="hero-visual" aria-label="A friendly overview of HealthConnect Seniors tools">
        <div className="visual-card main"><div className="visual-top"><span><Sun /> Good morning!</span><span className="avatar">HC</span></div><h2>Your day at a glance</h2>
          <div className="mini-progress"><div><b>Daily wellness</b><span>4 of 6 done</span></div><div className="progress"><span style={{width:"67%"}} /></div></div>
          <div className="mini-row"><span className="mini-icon blue"><Pill /></span><div><b>Medication reminder</b><small>Today at 9:00 AM</small></div><CheckCircle2 className="success" /></div>
          <div className="mini-row"><span className="mini-icon teal"><CalendarDays /></span><div><b>Next appointment</b><small>Thursday at 2:30 PM</small></div><ArrowRight /></div>
        </div>
        <div className="floating-card top"><ShieldCheck /><span><b>Private by design</b><small>Saved on your device</small></span></div>
        <div className="floating-card bottom"><Heart fill="currentColor" /><span><b>5 day streak!</b><small>Keep going</small></span></div>
      </div>
    </div></section>
    <section className="trust-strip"><div className="container"><p>Created with seniors, families, and community volunteers</p><div><span><ShieldCheck /> Safe & private</span><span><BookOpen /> Simple language</span><span><Users /> Human support</span><span><HeartHandshake /> Always free</span></div></div></section>
    <section className="section"><div className="container"><div className="section-heading"><span className="eyebrow">Start with one small step</span><h2>Tools for everyday confidence</h2><p>Everything is designed to be clear, calm, and easy to use.</p></div>
      <div className="feature-grid">
        <Link href="/wellness-tracker" className="feature-card"><span className="feature-icon teal"><Activity /></span><span className="number">01</span><h3>Daily Wellness</h3><p>Check in with healthy routines, mood, and notes in just a few taps.</p><b>Start today <ArrowRight /></b></Link>
        <Link href="/medication-reminders" className="feature-card"><span className="feature-icon blue"><Bell /></span><span className="number">02</span><h3>Helpful Reminders</h3><p>Create simple visual reminders for the schedule you already follow.</p><b>Set a reminder <ArrowRight /></b></Link>
        <Link href="/learn" className="feature-card"><span className="feature-icon violet"><BookOpen /></span><span className="number">03</span><h3>Learning Guides</h3><p>Follow plain-language lessons for portals, telehealth, safety, and more.</p><b>Explore guides <ArrowRight /></b></Link>
      </div>
    </div></section>
    <section className="section soft"><div className="container analytics-grid"><div><span className="eyebrow">Growing together</span><h2>A little help makes a big difference</h2><p>Our workshops pair patient, friendly volunteers with older adults for hands-on technology practice.</p><div className="stats-row"><StatCard value="87" label="Seniors Helped" icon={<Users />} /><StatCard value="320" label="Volunteer Hours" icon={<Clock3 />} /><StatCard value="24" label="Workshops" icon={<Laptop />} /><StatCard value="94%" label="Satisfaction" icon={<Heart />} /></div></div>
      <div className="chart-card"><div><b>Community reach</b><span>Last 6 months</span></div><ResponsiveContainer width="100%" height={240}><AreaChart data={impactData}><defs><linearGradient id="colorSeniors" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#167f82" stopOpacity={0.35}/><stop offset="95%" stopColor="#167f82" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="month" tickLine={false} axisLine={false}/><YAxis hide/><Tooltip/><Area type="monotone" dataKey="seniors" stroke="#167f82" strokeWidth={3} fill="url(#colorSeniors)"/></AreaChart></ResponsiveContainer></div>
    </div></section>
    <section className="section"><div className="container"><div className="split-heading"><div><span className="eyebrow">Learn together</span><h2>Upcoming workshops</h2></div><Link href="/contact">See all workshops <ArrowRight /></Link></div><div className="workshop-grid">
      <WorkshopCard date="12 AUG" title="Smartphone Basics for Health" location="Cedar Grove Library" spots="8 spots available" />
      <WorkshopCard date="19 AUG" title="Telehealth Made Easy" location="Riverside Senior Center" spots="12 spots available" />
      <WorkshopCard date="26 AUG" title="Staying Safe Online" location="Community Room A" spots="6 spots available" />
    </div></div></section>
    <section className="section testimonial-section"><div className="container"><span className="quote-mark">“</span><blockquote>“I used to feel nervous every time my doctor asked me to join a video visit. Now I know exactly what to do—and I even helped my friend learn.”</blockquote><div className="person"><span>MR</span><div><b>Margaret R.</b><small>Workshop participant, age 72</small></div></div></div></section>
    <section className="section"><div className="container volunteer-cta"><div><span className="eyebrow light">For students who care</span><h2>Your patience can open a whole new world.</h2><p>Help a senior feel confident with technology. No expert skills needed—just kindness, curiosity, and a willingness to listen.</p><Link href="/volunteer" className="button button-light">Become a Volunteer <ArrowRight /></Link></div><div className="cta-icon"><HeartHandshake /></div></div></section>
  </div>;
}

function WellnessTaskForm({onSave,onCancel}:{onSave:(task:WellnessTask)=>void;onCancel:()=>void}){
  const [label,setLabel]=useState("");
  return <form className="form-stack" onSubmit={e=>{e.preventDefault();const trimmed=label.trim();if(trimmed)onSave({id:crypto.randomUUID(),label:trimmed})}}><p className="form-instruction"><ClipboardList/><span>Add a simple personal task you would like to remember each day.</span></p><label>Task name<input required maxLength={80} value={label} onChange={e=>setLabel(e.target.value)} placeholder="Example: Call a friend" autoFocus/></label><div className="form-actions"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit"><Plus/> Add task</Button></div></form>;
}

function WellnessPage() {
  const {user,loading:authLoading}=useAuth();
  const today = new Date().toISOString().slice(0, 10);
  const entries=useCloudCollection<WellnessRecord>("wellness_entries",[]);
  const customTasks=useCloudCollection<WellnessTask>("wellness_tasks",[]);
  const [state, setState] = useState<WellnessState>({ date: today, tasks: [], mood: "", notes: "" });
  const [message,setMessage]=useState("");
  const [taskOpen,setTaskOpen]=useState(false);
  const allWellnessItems=[...wellnessItems,...customTasks.items.map(task=>({...task,icon:ClipboardList,color:"teal"}))];
  useEffect(()=>{const saved=entries.items.find(x=>x.date===today);if(saved)setState({date:saved.date,tasks:saved.tasks||[],mood:saved.wellnessStatus||saved.mood||"",notes:saved.notes||""})},[entries.items,today]);
  const completedCount=state.tasks.filter(id=>allWellnessItems.some(item=>item.id===id)).length;
  const completion = Math.round((completedCount / allWellnessItems.length) * 100);
  const toggle = (id: string) => setState(s => ({...s, date: today, tasks: s.tasks.includes(id) ? s.tasks.filter(x => x !== id) : [...s.tasks, id]}));
  const save=async()=>{try{const record:WellnessRecord={id:today,date:today,tasks:state.tasks,mood:state.mood,wellnessStatus:state.mood||"Not selected",notes:state.notes,percent:completion};await entries.save([...entries.items.filter(x=>x.id!==today),record]);setMessage("Today’s wellness check-in was saved.");setTimeout(()=>setMessage(""),4000)}catch{/* The collection hook presents a clear error. */}};
  if(authLoading)return <LoadingState label="Opening your wellness tracker…"/>;
  if(!user)return <SignInRequired/>;
  return <><PageHeader eyebrow="Your daily check-in" title="How are you doing today?" text="Take a quiet moment to notice your everyday routines. This is for personal reflection only." icon={<Activity />} />
    <section className="section compact"><div className="container tracker-layout">
      <div>{message&&<div className="success-banner" role="status" aria-live="polite"><CheckCircle2/>{message}</div>}{(entries.error||customTasks.error)&&<div className="form-error" role="alert">{entries.error||customTasks.error}</div>}<div className="progress-card"><div><span className="progress-ring" style={{"--value": `${completion * 3.6}deg`} as React.CSSProperties}><b>{completion}%</b></span><div><span className="eyebrow">Today’s progress</span><h2>{completion === 100 ? "Wonderful work!" : "One step at a time"}</h2><p>{completedCount} of {allWellnessItems.length} daily items completed</p></div></div><div className="progress large"><span style={{width:`${completion}%`}} /></div></div>
        <div className="checklist-card"><div className="checklist-heading"><div><h2>Daily wellness checklist</h2><p>Choose the items you completed today.</p></div><Button onClick={()=>setTaskOpen(true)}><Plus/> Add new task</Button></div><div className="wellness-grid">{allWellnessItems.map(item => { const Icon = item.icon; const checked = state.tasks.includes(item.id); return <button key={item.id} className={cn("wellness-item", checked && "checked")} onClick={() => toggle(item.id)} aria-pressed={checked}><span className={`mini-icon ${item.color}`}><Icon /></span><b>{item.label}</b><span className="check-circle">{checked && <Check />}</span></button>;})}</div></div>
      </div>
      <aside><div className="side-card"><span className="streak-icon">🔥</span><b>5 day streak</b><p>You checked in five days in a row.</p><div className="week-dots">{["M","T","W","T","F","S","S"].map((d,i)=><span key={i} className={i<5?"done":""}>{i<5?<Check />:d}</span>)}</div></div>
        <div className="side-card"><h2>How do you feel?</h2><div className="moods">{[["Great","😊"],["Okay","🙂"],["Tired","😴"],["Low","😔"]].map(([m,e])=><button key={m} className={state.mood===m?"selected":""} onClick={()=>setState(s=>({...s,mood:m}))}><span>{e}</span>{m}</button>)}</div></div>
        <div className="side-card"><label htmlFor="wellness-notes"><b>Notes for yourself</b><span>Optional</span></label><textarea id="wellness-notes" placeholder="What would you like to remember?" value={state.notes} onChange={e=>setState(s=>({...s,notes:e.target.value}))}/><Button className="full" onClick={save} disabled={entries.saving}><Save/> {entries.saving?"Saving…":"Save today’s check-in"}</Button><p className="saved-note"><ShieldCheck /> Saved securely to your account</p></div>
      </aside>
    </div></section><Modal title="Add a daily task" open={taskOpen} onClose={()=>setTaskOpen(false)}><WellnessTaskForm onCancel={()=>setTaskOpen(false)} onSave={async task=>{try{await customTasks.save([...customTasks.items,task]);setTaskOpen(false);setMessage(`${task.label} was added to your daily checklist.`);setTimeout(()=>setMessage(""),4000)}catch{/* The collection hook presents a clear error. */}}}/></Modal></>;
}

function ReminderForm({ initial, onSave, onCancel }: { initial?: Reminder; onSave: (r: Reminder) => void; onCancel: () => void }) {
  const [name,setName]=useState(initial?.name||""); const [time,setTime]=useState(initial?.time||"09:00"); const [days,setDays]=useState(initial?.days||["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]); const [notes,setNotes]=useState(initial?.notes||"");
  const submit=(e:FormEvent)=>{e.preventDefault();onSave({id:initial?.id||crypto.randomUUID(),name,time,days,notes})};
  return <form className="form-stack" onSubmit={submit}><label>Medication name<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Example: Morning tablet" /></label><label>Reminder time<input required type="time" value={time} onChange={e=>setTime(e.target.value)} /></label><fieldset><legend>Days of the week</legend><div className="day-picker">{["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(d=><button type="button" key={d} className={days.includes(d)?"selected":""} onClick={()=>setDays(x=>x.includes(d)?x.filter(v=>v!==d):[...x,d])}>{d}</button>)}</div></fieldset><label>Notes <span>Optional</span><textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="General note for yourself"/></label><div className="form-actions"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit"><Check /> Save reminder</Button></div></form>;
}

function MedicationPage() {
  const [items,setItems]=useLocalStorage<Reminder[]>("hc-reminders",[{id:"demo",name:"Morning medication",time:"09:00",days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],notes:"Take according to my healthcare professional’s instructions."}]);
  const [editing,setEditing]=useState<Reminder|undefined>(); const [open,setOpen]=useState(false); const [confirm,setConfirm]=useState<string|null>(null); const [notification,setNotification]=useState<NotificationPermission|undefined>();
  useEffect(()=>{if("Notification" in window)setNotification(Notification.permission)},[]);
  const save=(r:Reminder)=>{setItems(x=>x.some(i=>i.id===r.id)?x.map(i=>i.id===r.id?r:i):[...x,r]);setOpen(false);setEditing(undefined)};
  const requestNotifications=async()=>{if("Notification" in window)setNotification(await Notification.requestPermission())};
  return <><PageHeader eyebrow="Helpful prompts" title="Medication reminders" text="Create general reminders for the medication schedule given to you by your healthcare professional." icon={<Bell />} />
    <section className="section compact"><div className="container"><div className="disclaimer"><ShieldCheck /><div><b>Technology support—not medical advice</b><p>HealthConnect Seniors does not recommend medicines, doses, or schedules. Always follow your healthcare professional’s instructions. Call your healthcare provider or pharmacist with medication questions.</p></div></div>
      <div className="toolbar"><div><h2>Your reminders</h2><p>{items.length} {items.length===1?"reminder":"reminders"} saved on this device</p></div><Button onClick={()=>{setEditing(undefined);setOpen(true)}}><Plus /> Add new reminder</Button></div>
      {notification !== "granted" && <div className="notification-banner"><Bell /><div><b>Want browser notifications?</b><p>If you allow them, this browser can show reminders. Visual reminders always remain available here.</p></div><Button variant="secondary" onClick={requestNotifications}>Allow notifications</Button></div>}
      <div className="reminder-grid">{items.map(item=><article className="reminder-card" key={item.id}><div className="reminder-accent"/><div className="reminder-head"><span className="feature-icon blue"><Pill /></span><div><span className="chip">Active reminder</span><h3>{item.name}</h3></div><div className="card-actions"><button onClick={()=>{setEditing(item);setOpen(true)}} aria-label={`Edit ${item.name}`}><Pencil /></button><button onClick={()=>setConfirm(item.id)} aria-label={`Delete ${item.name}`}><Trash2 /></button></div></div><div className="time-display"><Clock3/><strong>{new Date(`2000-01-01T${item.time}`).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}</strong></div><p className="days-text">{item.days.length===7?"Every day":item.days.join(", ")}</p>{item.notes&&<p className="note-box">{item.notes}</p>}<p className="visual-status"><CheckCircle2 /> Visual reminder ready</p></article>)}</div>
      {items.length===0&&<div className="empty-state"><Bell/><h2>No reminders yet</h2><p>Add a general reminder whenever you are ready.</p><Button onClick={()=>{setEditing(undefined);setOpen(true)}}><Plus/> Add new reminder</Button></div>}
    </div></section>
    <Modal title={editing?"Edit reminder":"Add a reminder"} open={open} onClose={()=>setOpen(false)}><ReminderForm initial={editing} onSave={save} onCancel={()=>setOpen(false)}/></Modal>
    <Modal title="Delete this reminder?" open={!!confirm} onClose={()=>setConfirm(null)}><p>This removes the reminder from this device. It cannot be undone.</p><div className="form-actions"><Button variant="ghost" onClick={()=>setConfirm(null)}>Keep reminder</Button><Button variant="danger" onClick={()=>{setItems(x=>x.filter(i=>i.id!==confirm));setConfirm(null)}}><Trash2/> Delete</Button></div></Modal>
  </>;
}

function AppointmentForm({ onSave, onCancel }: { onSave:(a:Appointment)=>void; onCancel:()=>void }) {
  const [form,setForm]=useState({doctor:"",location:"",date:"",time:"",reason:""});
  return <form className="form-stack" onSubmit={e=>{e.preventDefault();onSave({id:crypto.randomUUID(),...form,reminder:true})}}>
    <label>Doctor or clinic<input required value={form.doctor} onChange={e=>setForm({...form,doctor:e.target.value})} placeholder="Example: Dr. Lee" /></label>
    <label>Location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Clinic name or address" /></label>
    <div className="form-row"><label>Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Time<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label></div>
    <label>Reason for visit<input required value={form.reason} onChange={e=>setForm({...form,reason:e.target.value})} placeholder="General note for yourself" /></label>
    <div className="form-actions"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit"><CalendarDays/> Save appointment</Button></div>
  </form>;
}

function AppointmentsPage() {
  const [items,setItems]=useLocalStorage<Appointment[]>("hc-appointments",[
    {id:"a1",doctor:"Dr. Maya Chen",location:"Cedar Family Clinic",date:"2026-08-14",time:"10:30",reason:"Annual wellness visit",reminder:true},
    {id:"a2",doctor:"Riverside Eye Center",location:"224 Oak Street",date:"2026-09-03",time:"14:00",reason:"Routine eye exam",reminder:true}
  ]); const [open,setOpen]=useState(false);
  const ordered=useMemo(()=>[...items].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time)),[items]);
  return <><PageHeader eyebrow="Plan with confidence" title="Your appointments" text="Keep visit details together in one simple, private timeline on this device." icon={<CalendarDays />} />
    <section className="section compact"><div className="container narrow"><div className="toolbar"><div><h2>Upcoming visits</h2><p>Details are stored only in this browser.</p></div><Button onClick={()=>setOpen(true)}><Plus/> Add new appointment</Button></div>
      <div className="timeline">{ordered.map((a,i)=>{const d=new Date(`${a.date}T12:00:00`);return <article className="appointment-card" key={a.id}><div className="timeline-dot"/><div className="date-block"><b>{d.toLocaleDateString("en-US",{month:"short"})}</b><strong>{d.getDate()}</strong><span>{d.toLocaleDateString("en-US",{weekday:"short"})}</span></div><div className="appointment-info"><span className="chip">{i===0?"Next appointment":"Upcoming"}</span><h3>{a.doctor}</h3><p><Clock3/> {new Date(`2000-01-01T${a.time}`).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</p><p><MapPin/> {a.location}</p><div className="reason">{a.reason}</div><span className="reminder-on"><Bell/> Reminder indicator on</span></div><button className="delete-plain" aria-label={`Delete appointment with ${a.doctor}`} onClick={()=>setItems(x=>x.filter(v=>v.id!==a.id))}><Trash2/></button></article>})}</div>
      {ordered.length===0&&<div className="empty-state"><CalendarDays/><h2>No appointments yet</h2><p>Add an appointment whenever you are ready.</p><Button onClick={()=>setOpen(true)}><Plus/> Add new appointment</Button></div>}
    </div></section><Modal title="Add an appointment" open={open} onClose={()=>setOpen(false)}><AppointmentForm onCancel={()=>setOpen(false)} onSave={a=>{setItems(x=>[...x,a]);setOpen(false)}}/></Modal></>;
}

function LearnPage() {
  return <><PageHeader eyebrow="Learn at your own pace" title="Simple technology guides" text="Clear, step-by-step lessons for common digital health tools. No technical experience needed." icon={<BookOpen />} />
    <section className="section compact"><div className="container"><div className="learning-note"><HeartHandshake/><p><b>Take your time.</b> You can read each guide more than once, ask a trusted person for help, or bring your device to a workshop.</p></div><div className="resource-grid">{resourceItems.map((r,i)=>{const Icon=r.icon;return <article className="resource-card" key={r.title}><div className="resource-top"><span className={`feature-icon ${["blue","teal","violet"][i%3]}`}><Icon/></span><span className="chip">{r.tag}</span></div><h2>{r.title}</h2><p>{r.text}</p><button className="text-button" onClick={()=>alert("Demo guide: full lesson content can be added here.")}>Read guide <ArrowRight/></button><small><Clock3/> {r.steps}</small></article>})}</div>
      <div className="disclaimer learning"><HelpCircle/><div><b>Need help with your health?</b><p>These guides explain technology only. For symptoms, medicines, treatment, or medical decisions, contact a qualified healthcare professional.</p></div></div>
    </div></section></>;
}

function VolunteerPage() {
  const [sent,setSent]=useState(false);
  return <><PageHeader eyebrow="Students making a difference" title="Share your tech confidence" text="Help older adults feel safer, more independent, and more connected—one patient conversation at a time." icon={<HeartHandshake />} />
    <section className="section compact"><div className="container volunteer-layout"><div>
      <div className="section-heading left"><span className="eyebrow">What volunteers do</span><h2>Kindness matters more than expertise</h2><p>We provide simple training and workshop materials. You bring patience, clear communication, and a friendly attitude.</p></div>
      <div className="responsibility-list">{[
        ["Sit side-by-side","Guide seniors through phone and computer basics without taking over."],
        ["Explain clearly","Use plain language and repeat steps whenever someone asks."],
        ["Practice online safety","Help participants recognize suspicious links and protect private details."],
        ["Celebrate progress","Encourage every question and every small success."]
      ].map(([t,p],i)=><div key={t}><span>{i+1}</span><div><h3>{t}</h3><p>{p}</p></div></div>)}</div>
      <div className="schedule-card"><CalendarDays/><div><h3>Workshop schedule</h3><p>Most workshops are Saturdays, 10:00 AM–12:00 PM, with occasional weekday afternoons. Volunteers choose dates that fit their schedule.</p></div></div>
    </div><div className="signup-card"><span className="eyebrow">Join the team</span><h2>Volunteer sign-up</h2><p>Tell us a little about yourself. This demo form does not send data.</p>{sent?<div className="success-state"><CheckCircle2/><h3>Thank you!</h3><p>Your demo response is complete. In a future version, a coordinator would contact you.</p></div>:<form className="form-stack" onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Full name<input required placeholder="Your name"/></label><label>Email address<input required type="email" placeholder="you@example.com"/></label><div className="form-row"><label>School<input required placeholder="School name"/></label><label>Grade<select required defaultValue=""><option value="" disabled>Select</option><option>9</option><option>10</option><option>11</option><option>12</option></select></label></div><label>Interests<select required defaultValue=""><option value="" disabled>What interests you most?</option><option>Teaching phone basics</option><option>Online safety</option><option>Workshop support</option><option>Community outreach</option></select></label><label>Availability<textarea required placeholder="Example: Saturday mornings"/></label><Button type="submit" className="full">Send interest form <ArrowRight/></Button></form>}</div></div>
      <div className="container impact-band"><StatCard value="87" label="Seniors Helped" icon={<Users/>}/><StatCard value="320" label="Volunteer Hours" icon={<Clock3/>}/><StatCard value="24" label="Workshops Held" icon={<Laptop/>}/><StatCard value="12" label="Community Partners" icon={<HeartHandshake/>}/></div>
    </section></>;
}

function AboutPage() {
  return <><PageHeader eyebrow="Our purpose" title="Confidence should be for everyone" text="We are bridging the digital divide so older adults can take part in an increasingly connected world." icon={<Users />} />
    <section className="section compact"><div className="container about-grid"><div><span className="eyebrow">Why we exist</span><h2>Technology changes quickly. Support should feel human.</h2><p>Health tools can be helpful, but unfamiliar screens, small text, and confusing instructions often leave older adults behind. HealthConnect Seniors creates a calmer path forward.</p><p>We turn common digital tasks into clear steps and pair practical tools with patient community support. Our goal is confidence—not dependence.</p><div className="values-grid"><div><Heart/><h3>Respect</h3><p>We listen without judgment.</p></div><div><BookOpen/><h3>Clarity</h3><p>We use simple, direct language.</p></div><div><ShieldCheck/><h3>Safety</h3><p>We teach privacy-first habits.</p></div><div><Users/><h3>Community</h3><p>We learn better together.</p></div></div></div>
      <div className="mission-card"><span className="feature-icon teal"><HeartHandshake/></span><h2>Our promise</h2><p>HealthConnect Seniors supplements the guidance of healthcare professionals. It never diagnoses, treats, recommends medication, or replaces qualified care.</p><hr/><h3>What we help with</h3><ul><li><Check/> Understanding how technology works</li><li><Check/> Building confidence through practice</li><li><Check/> Finding safer digital habits</li><li><Check/> Connecting to local learning support</li></ul></div>
    </div></section></>;
}

function ContactPage() {
  const [sent,setSent]=useState(false); const [faq,setFaq]=useState<number|null>(0);
  const faqs=[["Is HealthConnect Seniors a medical service?","No. We provide technology education only and do not give medical advice."],["Do I need an account?","No. The demo tools work without an account, and personal entries stay in your browser."],["Are workshops free?","Yes, our listed community workshops are free for older adults and caregivers."],["Can a family member come with me?","Absolutely. A trusted family member, friend, or caregiver is welcome."],["How can my organization partner with you?","Send a message using the form and choose Community partnership as the topic."]];
  return <><PageHeader eyebrow="We are here to help" title="Talk with our team" text="Ask about workshops, volunteering, partnerships, or general technology learning." icon={<MessageCircle />} />
    <section className="section compact"><div className="container contact-grid"><div className="contact-card"><span className="eyebrow">Send a message</span><h2>How can we help?</h2>{sent?<div className="success-state"><CheckCircle2/><h3>Message ready</h3><p>This is a demonstration, so no information was sent. Thank you for reaching out.</p></div>:<form className="form-stack" onSubmit={e=>{e.preventDefault();setSent(true)}}><label>Your name<input required placeholder="Your name"/></label><label>Email address<input required type="email" placeholder="you@example.com"/></label><label>What is this about?<select required defaultValue=""><option value="" disabled>Choose a topic</option><option>Workshop question</option><option>Volunteer question</option><option>Community partnership</option><option>General question</option></select></label><label>Your message<textarea required rows={5} placeholder="Write your message here"/></label><Button type="submit" className="full">Prepare message <ArrowRight/></Button></form>}</div>
      <div><div className="quick-contact"><div><span className="feature-icon blue"><Phone/></span><div><h3>Call our workshop desk</h3><p>(555) 014-2026</p><small>Monday–Friday, 9 AM–4 PM</small></div></div><div><span className="feature-icon teal"><MapPin/></span><div><h3>Visit a workshop</h3><p>Hosted at local libraries and senior centers</p><Link href="/">View upcoming workshops</Link></div></div></div>
      <div className="faq"><span className="eyebrow">Common questions</span><h2>Frequently asked questions</h2>{faqs.map(([q,a],i)=><div className="faq-item" key={q}><button onClick={()=>setFaq(faq===i?null:i)} aria-expanded={faq===i}>{q}<ChevronDown className={faq===i?"rotate":""}/></button>{faq===i&&<p>{a}</p>}</div>)}</div></div>
    </div></section></>;
}

function LoginPage(){
  const {user,login,signup,firebaseReady}=useAuth();
  const router=useRouter();
  const [mode,setMode]=useState<"login"|"signup">("login");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("senior@healthconnect.demo");
  const [password,setPassword]=useState("Senior123!");
  const [confirmPassword,setConfirmPassword]=useState("");
  const [largeText,setLargeText]=useState(false);
  const [simpleNavigation,setSimpleNavigation]=useState(false);
  const [privacyAccepted,setPrivacyAccepted]=useState(false);
  const [verificationNotice,setVerificationNotice]=useState("");
  const [busy,setBusy]=useState(false);const [error,setError]=useState("");
  if(user)return <><PageHeader eyebrow="Welcome back" title={`Hello, ${user.name.split(" ")[0]}`} text="Your account is ready. Open your personalized workspace below." icon={<UserRound/>}/><section className="section compact"><div className="container narrow center-card"><CheckCircle2/><h2>You are signed in</h2><p>Role: {user.role==="senior"?"Senior User":"Volunteer / Admin"}</p>{verificationNotice&&<p className="success-note">{verificationNotice}</p>}<Link className="button button-primary" href={user.role==="senior"?"/dashboard":"/admin"}>Open dashboard <ArrowRight/></Link></div></section></>;
  const friendlyAuthError=(err:unknown)=>{
    const code=typeof err==="object"&&err&&"code" in err?String((err as {code:unknown}).code):"";
    if(code.includes("email-already-in-use"))return "That email already has an account. Choose Sign in instead.";
    if(code.includes("weak-password"))return "Please choose a stronger password with at least 6 characters.";
    if(code.includes("invalid-email"))return "Please enter a complete email address, such as name@example.com.";
    if(code.includes("invalid-credential")||code.includes("wrong-password")||code.includes("user-not-found"))return "The email or password does not match. Please try again.";
    if(code.includes("network-request-failed"))return "We could not connect. Please check your internet connection and try again.";
    return err instanceof Error?err.message:"We could not complete that request. Please try again.";
  };
  const openSignup=()=>{setMode("signup");setName("");setEmail("");setPassword("");setConfirmPassword("");setPrivacyAccepted(false);setVerificationNotice("");setError("")};
  const openLogin=()=>{setMode("login");setName("");setEmail("");setPassword("");setConfirmPassword("");setVerificationNotice("");setError("")};
  const submit=async(e:FormEvent)=>{
    e.preventDefault();setError("");
    if(mode==="signup"){
      if(!firebaseReady){setError("Firebase is not connected yet, so real account creation is not available. Please use a demo account for now.");return}
      if(!name.trim()||!email.trim()||!password||!confirmPassword){setError("Please complete all four account fields before creating your account.");return}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setError("Please enter a complete email address, such as name@example.com.");return}
      if(password.length<8){setError("Please choose a password with at least 8 characters.");return}
      if(password!==confirmPassword){setError("Your passwords do not match. Please enter the same password in both boxes.");return}
      if(!privacyAccepted){setError("Please confirm that this account is for learning, scheduling, and support information only.");return}
    }
    if(mode==="login"&&(!email.trim()||!password)){setError("Please enter your email address and password.");return}
    setBusy(true);
    try{
      if(mode==="signup"){
        const accessibility:AccessibilityPreferences={largeText,simpleNavigation};
        window.localStorage.setItem("hc-large-text",JSON.stringify(largeText));
        window.localStorage.setItem("hc-simple-nav",JSON.stringify(simpleNavigation));
        document.documentElement.classList.toggle("large-text",largeText);
        document.documentElement.classList.toggle("simple-nav",simpleNavigation);
        const result=await signup(name.trim(),email.trim(),password,accessibility);
        setVerificationNotice(result.verificationEmailSent?"Account created. Please check your email to verify the address.":"Account created. Email verification could not be sent, but you can still continue.");
        router.replace("/dashboard");
      }else await login(email.trim(),password);
    }catch(err){setError(friendlyAuthError(err))}
    finally{setBusy(false)}
  };
  const choose=(role:"senior"|"volunteer")=>{setMode("login");setError("");setVerificationNotice("");if(role==="senior"){setEmail("senior@healthconnect.demo");setPassword("Senior123!")}else{setEmail("volunteer@healthconnect.demo");setPassword("Volunteer123!")}};
  return <><PageHeader eyebrow="Your personal workspace" title={mode==="login"?"Sign in to HealthConnect":"Create your HealthConnect account"} text={mode==="login"?"Use a demo account for presentations, or sign in with your Firebase account.":"Create a senior account for learning, reminders, appointments, and trusted support contacts."} icon={<LogIn/>}/>
    <section className="section compact"><div className="container login-layout"><div className="login-card"><span className="eyebrow">Secure account access</span><h2>{mode==="login"?"Welcome back":"Create a senior account"}</h2><p className="muted">We store learning and scheduling information only, not medical records or sensitive health details.</p><form className="form-stack" onSubmit={submit} noValidate>{mode==="signup"&&<label>Full name<input required autoComplete="name" value={name} onChange={e=>setName(e.target.value)} placeholder="Example: Margaret Reed"/></label>}<label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)}/></label><label>Password<input required minLength={mode==="signup"?8:6} type="password" autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)}/>{mode==="signup"&&<small>Use at least 8 characters. Write it down somewhere safe.</small>}</label>{mode==="signup"&&<><label>Confirm password<input required minLength={8} type="password" autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} aria-describedby="confirm-password-help"/><small id="confirm-password-help">Enter the same password again.</small></label><fieldset className="preference-fieldset"><legend>Accessibility preferences</legend><label className="check-option"><input type="checkbox" checked={largeText} onChange={e=>setLargeText(e.target.checked)}/><span><b>Use larger text</b><small>Makes the app easier to read on this device.</small></span></label><label className="check-option"><input type="checkbox" checked={simpleNavigation} onChange={e=>setSimpleNavigation(e.target.checked)}/><span><b>Use simpler navigation</b><small>Shows fewer top menu items after sign in.</small></span></label></fieldset><label className="check-option privacy-confirm"><input type="checkbox" required checked={privacyAccepted} onChange={e=>setPrivacyAccepted(e.target.checked)}/><span><b>I understand what HealthConnect stores</b><small>This account is for technology learning, schedules, reminders, and support contacts only. I will not enter diagnoses, test results, insurance numbers, or medication doses.</small></span></label></>}{error&&<div className="form-error" role="alert" aria-live="assertive">{error}</div>}<Button type="submit" disabled={busy} className="full">{busy?(mode==="signup"?"Creating your account…":"Signing in…"):<>{mode==="signup"?"Create my account":"Sign in"} <ArrowRight/></>}</Button></form>{mode==="login"?<button type="button" className="button button-secondary full create-account-button" onClick={openSignup}><UserRound/> Create Account</button>:<button type="button" className="back-to-signin" onClick={openLogin}>Back to Sign In</button>}<p className="service-status"><span className={firebaseReady?"online":"demo"}/>{firebaseReady?"Firebase connected":"Demo mode — Firebase ready to configure"}</p></div>
      <aside className="demo-accounts"><span className="eyebrow">Presentation accounts</span><h2>Try both experiences</h2><button onClick={()=>choose("senior")}><span className="feature-icon teal"><UserRound/></span><span><b>Senior User</b><small>Wellness, reminders, progress, saved guides</small><code>senior@healthconnect.demo</code></span><ArrowRight/></button><button onClick={()=>choose("volunteer")}><span className="feature-icon blue"><HeartHandshake/></span><span><b>Volunteer / Admin</b><small>Workshops, attendance, surveys, impact</small><code>volunteer@healthconnect.demo</code></span><ArrowRight/></button><div className="privacy-mini"><ShieldCheck/><p><b>Privacy first</b><br/>Demo information stays in this browser. Real accounts use Firebase security rules and per-user records.</p></div>{mode==="signup"&&<div className="account-preview"><CheckCircle2/><div><b>After account creation</b><p>You will land on a simple setup checklist for contacts, wellness, reminders, and workshops.</p></div></div>}</aside>
    </div></section></>;
}

function FirstRunChecklist({contactsCount,remindersCount,hasWellnessToday}:{contactsCount:number;remindersCount:number;hasWellnessToday:boolean}){
  const items=[
    {done:contactsCount>0,icon:<Phone/>,title:"Add a trusted contact",text:"Keep one familiar person easy to reach.",href:"/help-contacts"},
    {done:hasWellnessToday,icon:<Activity/>,title:"Try today’s wellness check-in",text:"Track everyday routines without medical details.",href:"/dashboard"},
    {done:remindersCount>0,icon:<Bell/>,title:"Create a general reminder",text:"Add a visual prompt for a schedule you already follow.",href:"/dashboard"},
    {done:false,icon:<Users/>,title:"Find a workshop",text:"Practice technology skills with patient community help.",href:"/workshops"},
  ];
  return <section className="dashboard-card span-2 first-run-card" aria-labelledby="first-run-title"><div className="card-title"><div><span className="eyebrow">First setup</span><h2 id="first-run-title">Start with these simple steps</h2></div><span className="chip">{items.filter(item=>item.done).length} of {items.length} done</span></div><div className="first-run-list">{items.map(item=><Link href={item.href} key={item.title} className={item.done?"done":""}><span>{item.done?<CheckCircle2/>:item.icon}</span><div><b>{item.title}</b><small>{item.text}</small></div><ArrowRight/></Link>)}</div></section>;
}

function SeniorDashboard(){
  const {user,loading:authLoading}=useAuth();
  const today=new Date().toISOString().slice(0,10);
  const wellness=useCloudCollection<WellnessRecord>("wellness_entries",[
    {id:"2026-07-20",date:"2026-07-20",tasks:["water","walk","sleep","meal"],mood:"Okay",wellnessStatus:"Okay",notes:"",percent:67},
    {id:"2026-07-21",date:"2026-07-21",tasks:["medication","water","walk","sleep","meal"],mood:"Great",wellnessStatus:"Great",notes:"",percent:83},
    {id:"2026-07-22",date:"2026-07-22",tasks:["medication","water","walk","exercise","sleep","meal"],mood:"Great",wellnessStatus:"Great",notes:"",percent:100},
    {id:"2026-07-23",date:"2026-07-23",tasks:["water","exercise","sleep","meal"],mood:"Okay",wellnessStatus:"Okay",notes:"",percent:67},
    {id:"2026-07-24",date:"2026-07-24",tasks:["medication","water","walk","meal"],mood:"Okay",wellnessStatus:"Okay",notes:"",percent:67},
    {id:"2026-07-25",date:"2026-07-25",tasks:["medication","water","walk","sleep","meal"],mood:"Great",wellnessStatus:"Great",notes:"",percent:83}
  ]);
  const reminders=useCloudCollection<Reminder>("reminders",[{id:"r1",name:"Morning medication",time:"09:00",days:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"],notes:"Follow the schedule from my healthcare professional."}]);
  const appointments=useCloudCollection<Appointment>("appointments",[{id:"a1",doctor:"Dr. Maya Chen",location:"Cedar Family Clinic",date:"2026-08-14",time:"10:30",reason:"Annual wellness visit",reminder:true}]);
  const saved=useCloudCollection<SavedResource>("saved-resources",[{id:"guide-telehealth",title:"Joining a video appointment",category:"Telehealth"}]);
  const helpContacts=useCloudCollection<HelpContact>("contacts",sampleHelpContacts);
  const helpRequests=useCloudCollection<HelpRequest>("helpRequests",[],"shared");
  const [tasks,setTasks]=useState<string[]>(wellness.items.find(x=>x.date===today)?.tasks||[]);
  const [mood,setMood]=useState("Okay"); const [message,setMessage]=useState("");
  const [reminderOpen,setReminderOpen]=useState(false);const [appointmentOpen,setAppointmentOpen]=useState(false);const [helpOpen,setHelpOpen]=useState(false);
  useEffect(()=>{const entry=wellness.items.find(x=>x.date===today);if(entry){setTasks(entry.tasks);setMood(entry.mood)}},[today,wellness.items]);
  if(authLoading)return <LoadingState label="Opening your dashboard…"/>;
  if(!user)return <SignInRequired/>;
  if(user.role!=="senior")return <RoleNotice role="volunteer"/>;
  const completion=Math.round(tasks.length/wellnessItems.length*100);
  const saveToday=async()=>{const record={id:today,date:today,tasks,mood,wellnessStatus:mood,notes:"",percent:completion};try{await wellness.save([...wellness.items.filter(x=>x.id!==today),record]);setMessage("Today’s check-in was saved safely.");setTimeout(()=>setMessage(""),4000)}catch{/* The collection hook presents a clear error. */}};
  const chart=[...wellness.items,{id:today,date:today,tasks,mood,wellnessStatus:mood,notes:"",percent:completion}].slice(-7).map((x,i)=>({day:i===6?"Today":new Date(`${x.date}T12:00`).toLocaleDateString("en-US",{weekday:"short"}),progress:x.percent}));
  return <><PageHeader eyebrow="Senior dashboard" title={`Good day, ${user.name.split(" ")[0]}`} text="Your simple home for daily routines, reminders, appointments, and learning." icon={<Gauge/>}/>
    <section className="section compact"><div className="container dashboard-shell">{message&&<div className="success-banner" role="status"><CheckCircle2/>{message}</div>}{wellness.error&&<div className="form-error" role="alert">{wellness.error}</div>}<div className="privacy-banner"><ShieldCheck/><div><b>Your privacy matters</b><p>HealthConnect stores general learning and scheduling information. Do not enter diagnoses, test results, insurance numbers, or other sensitive medical details.</p></div></div>
      {!user.demo&&user.emailVerified===false&&<div className="verification-banner" role="status"><ShieldCheck/><div><b>Please verify your email address</b><p>We sent a verification link when your account was created. You can continue using HealthConnect, but checking your email helps protect your account.</p></div></div>}
      <button className="need-help-button" onClick={()=>setHelpOpen(true)} aria-label="I need help. Show trusted support options now."><span className="need-help-icon"><Phone/></span><span><small>Technology feels confusing?</small><strong>I Need Help</strong><p>See trusted people or ask a volunteer in one click.</p></span><span className="need-help-action">Show help <ArrowRight/></span></button>
      <div className="dashboard-summary"><StatCard value={`${completion}%`} label="Today complete" icon={<Activity/>}/><StatCard value="6 days" label="Current streak" icon={<Sparkles/>}/><StatCard value={String(reminders.items.length)} label="Reminders" icon={<Bell/>}/><StatCard value={String(saved.items.length)} label="Saved guides" icon={<Bookmark/>}/></div>
      <div className="dashboard-grid"><FirstRunChecklist contactsCount={helpContacts.items.length} remindersCount={reminders.items.length} hasWellnessToday={wellness.items.some(item=>item.date===today)}/><section className="dashboard-card span-2"><div className="card-title"><div><span className="eyebrow">Today</span><h2>Daily wellness check-in</h2></div><strong>{completion}%</strong></div><p className="muted">This is a personal routine checklist, not a health assessment.</p><div className="dashboard-checks">{wellnessItems.map(item=>{const Icon=item.icon;const checked=tasks.includes(item.id);return <button key={item.id} className={checked?"done":""} onClick={()=>setTasks(x=>x.includes(item.id)?x.filter(v=>v!==item.id):[...x,item.id])} aria-pressed={checked}><Icon/><span>{item.label}</span>{checked&&<Check/>}</button>})}</div><div className="dashboard-save"><div className="quick-mood"><span>How do you feel?</span>{[["Great","😊"],["Okay","🙂"],["Tired","😴"]].map(([label,emoji])=><button key={label} className={mood===label?"active":""} onClick={()=>setMood(label)} aria-pressed={mood===label}>{emoji} {label}</button>)}</div><Button onClick={saveToday}><Save/> Save today</Button></div></section>
        <section className="dashboard-card"><div className="card-title"><div><span className="eyebrow">Last 7 days</span><h2>Weekly progress</h2></div></div><ResponsiveContainer width="100%" height={250}><AreaChart data={chart}><defs><linearGradient id="weekly" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#167f82" stopOpacity={.35}/><stop offset="95%" stopColor="#167f82" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tickLine={false} axisLine={false}/><YAxis domain={[0,100]} tickFormatter={v=>`${v}%`}/><Tooltip formatter={v=>`${v}%`}/><Area type="monotone" dataKey="progress" stroke="#167f82" strokeWidth={3} fill="url(#weekly)"/></AreaChart></ResponsiveContainer><p className="chart-summary"><Sparkles/> Your average is {Math.round(chart.reduce((a,b)=>a+b.progress,0)/chart.length)}% this week.</p></section>
        <section className="dashboard-card"><div className="card-title"><div><span className="eyebrow">General reminders</span><h2>Medication schedule</h2></div><button className="small-action" onClick={()=>setReminderOpen(true)}><Plus/> Add</button></div><div className="compact-list">{reminders.items.map(r=><div key={r.id}><span className="mini-icon blue"><Pill/></span><div><b>{r.name}</b><small>{new Date(`2000-01-01T${r.time}`).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})} · {r.days.length===7?"Every day":r.days.join(", ")}</small></div><button onClick={()=>reminders.save(reminders.items.filter(x=>x.id!==r.id))} aria-label={`Delete ${r.name}`}><Trash2/></button></div>)}</div><p className="medical-note"><ShieldCheck/> Follow only the schedule given by your healthcare professional.</p></section>
        <section className="dashboard-card"><div className="card-title"><div><span className="eyebrow">Coming up</span><h2>Appointments</h2></div><button className="small-action" onClick={()=>setAppointmentOpen(true)}><Plus/> Add</button></div><div className="compact-list">{appointments.items.map(a=><div key={a.id}><span className="mini-icon teal"><CalendarDays/></span><div><b>{a.doctor}</b><small>{new Date(`${a.date}T12:00`).toLocaleDateString("en-US",{month:"short",day:"numeric"})} · {a.time}</small><small>{a.location}</small></div><button onClick={()=>appointments.save(appointments.items.filter(x=>x.id!==a.id))} aria-label={`Delete ${a.doctor}`}><Trash2/></button></div>)}</div></section>
        <section className="dashboard-card"><div className="card-title"><div><span className="eyebrow">Learn</span><h2>Saved guides</h2></div><Link className="small-action" href="/learn">Browse</Link></div><div className="compact-list">{saved.items.map(r=><div key={r.id}><span className="mini-icon violet"><BookOpen/></span><div><b>{r.title}</b><small>{r.category}</small></div><button onClick={()=>saved.save(saved.items.filter(x=>x.id!==r.id))} aria-label={`Remove ${r.title}`}><X/></button></div>)}</div>{saved.items.length===0&&<EmptyState text="No guides saved yet."/>}</section>
      </div>
    </div></section>
    <Modal title="Add a medication reminder" open={reminderOpen} onClose={()=>setReminderOpen(false)}><div className="disclaimer mini"><ShieldCheck/><p>This is a general reminder only. HealthConnect does not recommend medicines, doses, or schedules.</p></div><ReminderForm onCancel={()=>setReminderOpen(false)} onSave={r=>{reminders.save([...reminders.items,r]);setReminderOpen(false);setMessage("Medication reminder saved.")}}/></Modal>
    <Modal title="Add an appointment" open={appointmentOpen} onClose={()=>setAppointmentOpen(false)}><AppointmentForm onCancel={()=>setAppointmentOpen(false)} onSave={a=>{appointments.save([...appointments.items,a]);setAppointmentOpen(false);setMessage("Appointment saved.")}}/></Modal>
    <HelpNowModal open={helpOpen} onClose={()=>setHelpOpen(false)} contacts={helpContacts.items} userId={user.uid} userName={user.name} requests={helpRequests.items} saveRequests={helpRequests.save} onMessage={setMessage}/>
  </>;
}

function HelpNowModal({open,onClose,contacts,userId,userName,requests,saveRequests,onMessage}:{open:boolean;onClose:()=>void;contacts:HelpContact[];userId:string;userName:string;requests:HelpRequest[];saveRequests:(next:HelpRequest[])=>Promise<void>;onMessage:(text:string)=>void}){
  const [requesting,setRequesting]=useState(false);const [issueType,setIssueType]=useState("Phone or tablet");const [description,setDescription]=useState("");const [preferredTime,setPreferredTime]=useState("Morning");
  const quickContacts=[contacts.find(c=>c.isDefault),...contacts.filter(c=>!c.isDefault)].filter(Boolean).slice(0,3) as HelpContact[];
  const activeRequest=requests.filter(r=>r.seniorId===userId&&r.status!=="Completed").slice(-1)[0];
  const submit=async(e:FormEvent)=>{e.preventDefault();const request:HelpRequest={id:crypto.randomUUID(),seniorId:userId,seniorName:userName,issueType,description,preferredTime,status:"New",createdAt:new Date().toISOString()};await saveRequests([...requests,request]);onMessage("Your help request was sent. A HealthConnect volunteer will respond.");setRequesting(false);onClose()};
  return <Modal title="I Need Help" open={open} onClose={onClose}>{requesting?<form className="form-stack help-request-form" onSubmit={submit}><div className="calm-instructions"><HeartHandshake/><div><b>You are in the right place.</b><p>Tell us what feels confusing. A trained technology volunteer can respond and arrange a time to help.</p></div></div><label>What do you need help with?<select value={issueType} onChange={e=>setIssueType(e.target.value)}><option>Phone or tablet</option><option>Patient portal</option><option>Video or telehealth technology</option><option>Password or sign-in</option><option>Online safety concern</option><option>Other technology question</option></select></label><label>Describe the problem in your own words<textarea required value={description} onChange={e=>setDescription(e.target.value)} placeholder="Example: I cannot find the button to join my video appointment."/></label><label>Best time for help<select value={preferredTime} onChange={e=>setPreferredTime(e.target.value)}><option>Morning</option><option>Afternoon</option><option>Evening</option><option>Any time</option></select></label><div className="form-actions"><Button variant="ghost" onClick={()=>setRequesting(false)}>Back</Button><Button type="submit"><HeartHandshake/> Send help request</Button></div></form>:<div className="help-now-content"><div className="calm-instructions"><HeartHandshake/><div><b>Take a breath. You do not have to solve it alone.</b><p>Choose one of these simple options.</p></div></div>{activeRequest&&<div className="active-help-request"><Clock3/><div><b>Your volunteer request: {activeRequest.status}</b><p>{activeRequest.assignedVolunteerName?`${activeRequest.assignedVolunteerName} is helping you.`:"A volunteer will respond soon."}{activeRequest.scheduledAt?` Session: ${new Date(activeRequest.scheduledAt).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}.`:""}</p></div></div>}<div className="help-steps"><span><b>1</b>Choose a trusted person.</span><span><b>2</b>Tap the large call button.</span><span><b>3</b>Tell them what feels confusing.</span></div><div className="quick-help-contacts">{quickContacts.map(contact=><article key={contact.id}>{contact.photoUrl?<img src={contact.photoUrl} alt={`Profile picture of ${contact.name}`}/>:<span>{contact.name.slice(0,1)}</span>}<div><small>{contact.role}</small><strong>{contact.name}</strong><p>{contact.organization}</p></div><a href={`tel:${contact.phone.replace(/[^\d+]/g,"")}`} onClick={()=>onMessage(`Calling ${contact.role}, ${contact.name}.`)} aria-label={`Call ${contact.role}, ${contact.name}`}><Phone/> Call</a></article>)}</div><button className="request-volunteer-button" onClick={()=>setRequesting(true)}><HeartHandshake/><span><strong>Ask a HealthConnect Volunteer</strong><small>Send a request and schedule patient technology help.</small></span><ArrowRight/></button><Link href="/help-contacts" className="all-contacts-link" onClick={onClose}>See all My Help Contacts <ArrowRight/></Link><p className="help-safety-note"><ShieldCheck/> HealthConnect offers technology support only. For medical questions, contact a healthcare professional. For an immediate emergency, contact your local emergency service.</p></div>}</Modal>;
}

function WorkshopsPage(){
  const {user}=useAuth();const workshops=useCloudCollection<Workshop>("workshops",sampleWorkshops,"shared");const surveys=useCloudCollection<WorkshopSurvey>("surveys",sampleSurveys,"shared");
  const [feedbackFor,setFeedbackFor]=useState<Workshop|null>(null);const [message,setMessage]=useState("");
  const register=async(ws:Workshop)=>{if(!user){setMessage("Please sign in before registering.");return}const registered=ws.registeredUserIds.includes(user.uid);const next={...ws,registeredUserIds:registered?ws.registeredUserIds.filter(x=>x!==user.uid):[...ws.registeredUserIds,user.uid]};await workshops.save(workshops.items.map(x=>x.id===ws.id?next:x));setMessage(registered?"Registration canceled.":"You are registered. We look forward to seeing you!")};
  return <><PageHeader eyebrow="Community learning" title="Workshops and registration" text="Practice useful technology skills with patient volunteers at libraries and community centers." icon={<Users/>}/><section className="section compact"><div className="container">{message&&<div className="success-banner" role="status"><CheckCircle2/>{message}</div>}<div className="workshop-manage-grid">{workshops.loading?<LoadingState label="Loading workshops…"/>:workshops.items.map(ws=>{const registered=!!user&&ws.registeredUserIds.includes(user.uid);const seats=ws.capacity-ws.registeredUserIds.length;return <article className="managed-workshop" key={ws.id}><div className="managed-date"><b>{new Date(`${ws.date}T12:00`).toLocaleDateString("en-US",{month:"short"})}</b><strong>{new Date(`${ws.date}T12:00`).getDate()}</strong></div><div className="managed-body"><div><span className="chip">{ws.topic}</span><span className="spots">{seats} seats open</span></div><h2>{ws.title}</h2><p><Clock3/> {new Date(`2000-01-01T${ws.time}`).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</p><p><MapPin/> {ws.location}</p><p><UserRound/> Led by {ws.facilitator}</p><div className="attendance-bar"><span style={{width:`${ws.registeredUserIds.length/ws.capacity*100}%`}}/></div><small>{ws.registeredUserIds.length} of {ws.capacity} registered</small><div className="managed-actions"><Button variant={registered?"secondary":"primary"} onClick={()=>register(ws)}>{registered?<><Check/> Registered</>:<>Register <ArrowRight/></>}</Button>{user?.role==="senior"&&ws.attendedUserIds.includes(user.uid)&&<Button variant="ghost" onClick={()=>setFeedbackFor(ws)}><Star/> Give feedback</Button>}</div></div></article>})}</div><div className="privacy-banner workshop-privacy"><ShieldCheck/><div><b>What registration stores</b><p>Your account ID and attendance status only. Workshops do not collect diagnoses, medical records, treatment information, or insurance details.</p></div></div></div></section><SurveyModal workshop={feedbackFor} open={!!feedbackFor} onClose={()=>setFeedbackFor(null)} onSave={s=>{surveys.save([...surveys.items,s]);setFeedbackFor(null);setMessage("Thank you. Your feedback was saved.")}} userId={user?.uid||""}/></>;
}

function SurveyModal({workshop,open,onClose,onSave,userId}:{workshop:Workshop|null;open:boolean;onClose:()=>void;onSave:(s:WorkshopSurvey)=>void;userId:string}){
  const [before,setBefore]=useState(2);const [after,setAfter]=useState(4);const [helpful,setHelpful]=useState(5);const [comments,setComments]=useState("");
  return <Modal title={`Workshop feedback${workshop?`: ${workshop.title}`:""}`} open={open} onClose={onClose}><form className="form-stack" onSubmit={e=>{e.preventDefault();if(workshop)onSave({id:crypto.randomUUID(),workshopId:workshop.id,userId,beforeConfidence:before,afterConfidence:after,helpfulness:helpful,comments,createdAt:new Date().toISOString()})}}><p className="muted">This survey measures confidence using technology, not health outcomes.</p><Rating label="Before the workshop, how confident did you feel?" value={before} setValue={setBefore}/><Rating label="After the workshop, how confident do you feel?" value={after} setValue={setAfter}/><Rating label="How helpful was the workshop?" value={helpful} setValue={setHelpful}/><label>What helped you most? <span>Optional</span><textarea value={comments} onChange={e=>setComments(e.target.value)} placeholder="Share a short comment"/></label><div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit"><Save/> Save feedback</Button></div></form></Modal>;
}

function Rating({label,value,setValue}:{label:string;value:number;setValue:(n:number)=>void}){return <fieldset className="rating"><legend>{label}</legend><div>{[1,2,3,4,5].map(n=><button type="button" key={n} className={value===n?"active":""} onClick={()=>setValue(n)} aria-label={`${n} out of 5`} aria-pressed={value===n}>{n}<Star fill={value>=n?"currentColor":"none"}/></button>)}</div><small>1 = not confident · 5 = very confident</small></fieldset>}

const helpContactCategories:HelpContactCategory[]=["Medical Support","Technology Help","Family & Friends","Community Support","Emergency"];
const sampleHelpContacts:HelpContact[]=[
  {id:"healthconnect-help",name:"HealthConnect Volunteer Team",role:"HealthConnect Help",phone:"555-014-2026",organization:"HealthConnect Seniors",category:"Technology Help",notes:"Friendly help with phones, patient portals, video visits, and other technology questions.",photoUrl:"https://i.pravatar.cc/200?img=12",isDefault:true},
  {id:"doctor-demo",name:"Dr. Maya Chen",role:"My Doctor",phone:"555-013-1180",organization:"Cedar Family Clinic",category:"Medical Support",notes:"Call the clinic with medical questions or concerns.",photoUrl:"https://i.pravatar.cc/200?img=47"},
  {id:"nurse-demo",name:"Maria Rodriguez, RN",role:"My Nurse Helper",phone:"555-013-2291",organization:"Cedar Family Clinic",category:"Medical Support",notes:"Helps me understand how to use the clinic’s online tools.",photoUrl:"https://i.pravatar.cc/200?img=49"},
  {id:"tech-demo",name:"Alex Rivera",role:"Technology Volunteer",phone:"555-014-3382",organization:"HealthConnect Seniors",category:"Technology Help",notes:"Ask for patient, step-by-step help with my phone or computer.",photoUrl:"https://i.pravatar.cc/200?img=11"},
  {id:"family-demo",name:"Elena Reed",role:"My Daughter",phone:"555-015-4417",organization:"Family",category:"Family & Friends",notes:"Call when I want a familiar person to help me.",photoUrl:"https://i.pravatar.cc/200?img=45"},
  {id:"center-demo",name:"Samuel Brooks",role:"Senior Center Coordinator",phone:"555-016-5524",organization:"Riverside Senior Center",category:"Community Support",notes:"Questions about classes, transportation, or center hours.",photoUrl:"https://i.pravatar.cc/200?img=15"}
];

function HelpContactsPage(){
  const {user,loading:authLoading}=useAuth();
  const profileUid=user?.role==="volunteer"?"demo-senior":user?.uid;
  const contacts=useCloudCollection<HelpContact>("contacts",sampleHelpContacts,"user",profileUid);
  const [category,setCategory]=useState<HelpContactCategory|"All">("All");const [open,setOpen]=useState(false);const [editing,setEditing]=useState<HelpContact|undefined>();const [remove,setRemove]=useState<HelpContact|null>(null);const [message,setMessage]=useState("");
  if(authLoading)return <LoadingState label="Opening your help contacts…"/>;if(!user)return <SignInRequired/>;
  const visible=category==="All"?contacts.items:contacts.items.filter(c=>c.category===category);
  const saveContact=async(contact:HelpContact)=>{const next=contacts.items.some(c=>c.id===contact.id)?contacts.items.map(c=>c.id===contact.id?contact:c):[...contacts.items,contact];await contacts.save(next);setOpen(false);setEditing(undefined);setMessage(`${contact.role} was saved to your trusted contacts.`);setTimeout(()=>setMessage(""),5000)};
  const call=(contact:HelpContact)=>{setMessage(`Calling ${contact.role}, ${contact.name}. Your device may ask you to confirm the call.`)};
  const speak=(contact:HelpContact)=>{if("speechSynthesis" in window){window.speechSynthesis.cancel();window.speechSynthesis.speak(new SpeechSynthesisUtterance(`${contact.role}. ${contact.name}. ${contact.organization}. Phone number ${contact.phone}. ${contact.notes}`));setMessage(`Reading ${contact.role} aloud.`)}else setMessage("Read aloud is not available on this device.")};
  return <><PageHeader eyebrow="Your digital safety net" title="My Help Contacts" text="When technology feels confusing, reach a trusted person in one simple step." icon={<Phone/>}/>
    <section className="section compact"><div className="container contacts-shell">{user.role==="volunteer"&&<div className="assist-banner"><HeartHandshake/><div><b>Workshop assisted setup</b><p>You are helping Margaret Reed organize her trusted contacts. Confirm each detail with her before saving.</p></div></div>}{message&&<div className="success-banner" role="status" aria-live="polite"><CheckCircle2/>{message}</div>}{contacts.error&&<div className="form-error" role="alert">{contacts.error}</div>}
      <div className="support-disclaimer"><ShieldCheck/><div><b>For assistance and support only</b><p>These contacts can help with technology, daily support, or connecting you to professional services. HealthConnect does not provide medical advice, emergency response, or replace healthcare professionals. For an immediate emergency, contact your local emergency service.</p></div></div>
      <div className="contacts-toolbar"><div><span className="eyebrow">People you trust</span><h2>Who would you like to reach?</h2><p>Choose a category or view everyone.</p></div><Button onClick={()=>{setEditing(undefined);setOpen(true)}}><Plus/> Add a help contact</Button></div>
      <div className="contact-filters" aria-label="Filter contacts by category"><button className={category==="All"?"active":""} onClick={()=>setCategory("All")} aria-pressed={category==="All"}>All contacts</button>{helpContactCategories.map(c=><button key={c} className={category===c?"active":""} onClick={()=>setCategory(c)} aria-pressed={category===c}>{c}</button>)}</div>
      {contacts.loading?<LoadingState label="Loading trusted contacts…"/>:<div className="help-contact-grid">{visible.map(contact=><article className={cn("help-contact-card",contact.isDefault&&"featured",contact.category==="Emergency"&&"emergency")} key={contact.id} aria-labelledby={`role-${contact.id}`}><div className="contact-purpose"><span className="contact-category">{contact.category}</span>{contact.isDefault&&<span className="default-badge"><Heart fill="currentColor"/> Always here to help</span>}<h2 id={`role-${contact.id}`}>{contact.role}</h2></div><div className="contact-person">{contact.photoUrl?<img className="contact-avatar photo" src={contact.photoUrl} alt={`Profile picture of ${contact.name}`}/>:<span className="contact-avatar" aria-hidden="true">{contact.name.split(" ").map(n=>n[0]).slice(0,2).join("")}</span>}<div><h3>{contact.name}</h3><p>{contact.organization}</p></div></div><a className="contact-phone" href={`tel:${contact.phone.replace(/[^\d+]/g,"")}`} onClick={()=>call(contact)} aria-label={`Call ${contact.role}, ${contact.name}, at ${contact.phone}`}><Phone/><span><small>Phone number</small><strong>{contact.phone}</strong></span></a>{contact.notes&&<p className="contact-notes"><MessageCircle/>{contact.notes}</p>}<div className="contact-card-actions"><a className="button button-primary contact-call" href={`tel:${contact.phone.replace(/[^\d+]/g,"")}`} onClick={()=>call(contact)} aria-label={`Call ${contact.role}, ${contact.name}`}><Phone/> Call now</a><button onClick={()=>speak(contact)} aria-label={`Read ${contact.role} contact details aloud`}><PlayCircle/> Read aloud</button><button onClick={()=>{setEditing(contact);setOpen(true)}} aria-label={`Edit ${contact.role}`}><Pencil/> Edit</button>{!contact.isDefault&&<button onClick={()=>setRemove(contact)} aria-label={`Delete ${contact.role}`}><Trash2/> Delete</button>}</div></article>)}</div>}
      {!contacts.loading&&visible.length===0&&<div className="empty-state"><Phone/><h2>No contacts in this category</h2><p>Add someone you trust whenever you are ready.</p><Button onClick={()=>setOpen(true)}><Plus/> Add a contact</Button></div>}
      <div className="print-actions"><div><ClipboardList/><span><b>Keep a paper copy nearby</b><small>Print a large, simple “My Important Contacts” card.</small></span></div><Button onClick={()=>window.print()}><Save/> Print important contacts</Button></div><PrintableContacts contacts={contacts.items}/>
      <div className="contacts-privacy"><ShieldCheck/><div><h2>Stored with care</h2><p>Contacts belong to this user profile and sync through Firebase Firestore when connected. Only the senior and authorized volunteers helping with setup can access them. Do not add medical records, diagnoses, insurance numbers, or other sensitive health details.</p></div></div>
    </div></section>
    <Modal title={editing?"Edit help contact":"Add a help contact"} open={open} onClose={()=>{setOpen(false);setEditing(undefined)}}><HelpContactForm initial={editing} onCancel={()=>{setOpen(false);setEditing(undefined)}} onSave={saveContact}/></Modal>
    <Modal title="Delete this help contact?" open={!!remove} onClose={()=>setRemove(null)}><p>Remove <b>{remove?.role}</b>, {remove?.name}, from this trusted contact list?</p><div className="form-actions"><Button variant="ghost" onClick={()=>setRemove(null)}>Keep contact</Button><Button variant="danger" onClick={()=>{if(remove){contacts.save(contacts.items.filter(c=>c.id!==remove.id));setMessage(`${remove.role} was removed.`)}setRemove(null)}}><Trash2/> Delete contact</Button></div></Modal>
  </>;
}

function HelpContactForm({initial,onCancel,onSave}:{initial?:HelpContact;onCancel:()=>void;onSave:(contact:HelpContact)=>void}){
  const [form,setForm]=useState<Omit<HelpContact,"id">>({name:initial?.name||"",role:initial?.role||"",phone:initial?.phone||"",organization:initial?.organization||"",category:initial?.category||"Family & Friends",notes:initial?.notes||"",photoUrl:initial?.photoUrl||"",isDefault:initial?.isDefault});
  return <form className="form-stack help-contact-form" onSubmit={e=>{e.preventDefault();onSave({id:initial?.id||crypto.randomUUID(),...form})}}><p className="form-instruction"><HeartHandshake/> Use the words the senior recognizes, such as “My Daughter” or “Technology Volunteer.”</p><label>Purpose or role/title<input required value={form.role} onChange={e=>setForm({...form,role:e.target.value})} placeholder="Example: My Nurse Helper" aria-describedby="role-help"/><small id="role-help">This appears in large text at the top of the contact card.</small></label><label>Person’s name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name"/></label><label>Phone number<input required type="tel" autoComplete="tel" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="555-123-4567"/></label><label>Organization<input required value={form.organization} onChange={e=>setForm({...form,organization:e.target.value})} placeholder="Clinic, senior center, family, or organization"/></label><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value as HelpContactCategory})}>{helpContactCategories.map(c=><option key={c}>{c}</option>)}</select></label><label>Profile picture URL <span>Optional</span><input type="url" value={form.photoUrl} onChange={e=>setForm({...form,photoUrl:e.target.value})} placeholder="https://example.com/photo.jpg"/><small>Use a picture the senior easily recognizes.</small></label><label>Helpful note <span>Optional</span><textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} placeholder="Example: Call when I need help with my phone."/></label><div className="form-actions"><Button variant="ghost" onClick={onCancel}>Cancel</Button><Button type="submit"><Save/> Save help contact</Button></div></form>;
}

function PrintableContacts({contacts}:{contacts:HelpContact[]}){return <section className="printable-contacts" aria-hidden="true"><header><Heart fill="currentColor"/><div><h1>My Important Contacts</h1><p>Trusted people I can call when I need help</p></div></header><div>{contacts.slice(0,8).map(contact=><article key={contact.id}><span>{contact.category}</span><h2>{contact.role}</h2><p>{contact.name} · {contact.organization}</p><strong>{contact.phone}</strong></article>)}</div><footer>HealthConnect Seniors · Technology education and support only · Not an emergency or medical service</footer></section>}

function HelpRequestQueue({requests,save,volunteerId,volunteerName,onMessage}:{requests:HelpRequest[];save:(next:HelpRequest[])=>Promise<void>;volunteerId:string;volunteerName:string;onMessage:(text:string)=>void}){
  const [selected,setSelected]=useState<HelpRequest|null>(null);const [date,setDate]=useState("");const [time,setTime]=useState("10:00");const [response,setResponse]=useState("");
  const update=async(request:HelpRequest)=>save(requests.map(r=>r.id===request.id?request:r));
  const assign=async(request:HelpRequest)=>{await update({...request,status:"Matched",assignedVolunteerId:volunteerId,assignedVolunteerName:volunteerName});onMessage(`${volunteerName} is now matched with ${request.seniorName}.`)};
  const schedule=async(e:FormEvent)=>{e.preventDefault();if(!selected)return;await update({...selected,status:"Scheduled",assignedVolunteerId:selected.assignedVolunteerId||volunteerId,assignedVolunteerName:selected.assignedVolunteerName||volunteerName,scheduledAt:`${date}T${time}`,volunteerResponse:response});onMessage(`Support session scheduled with ${selected.seniorName}.`);setSelected(null)};
  return <section className="dashboard-card span-2 help-request-queue"><div className="card-title"><div><span className="eyebrow">Volunteer connection system</span><h2>Technology help requests</h2></div><span className="request-count">{requests.filter(r=>r.status!=="Completed").length} need attention</span></div>{requests.length===0?<EmptyState text="No help requests right now."/>:<div className="request-list">{requests.map(request=><article key={request.id}><div className="request-person"><span>{request.seniorName.split(" ").map(n=>n[0]).join("").slice(0,2)}</span><div><h3>{request.seniorName}</h3><p>{request.issueType} · Prefers {request.preferredTime.toLowerCase()}</p></div><b className={`request-status status-${request.status.toLowerCase()}`}>{request.status}</b></div><blockquote>“{request.description}”</blockquote>{request.assignedVolunteerName&&<p className="assignment"><HeartHandshake/> Matched with {request.assignedVolunteerName}</p>}{request.scheduledAt&&<p className="assignment"><CalendarDays/> {new Date(request.scheduledAt).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</p>}{request.volunteerResponse&&<p className="response-note">{request.volunteerResponse}</p>}<div className="request-actions">{!request.assignedVolunteerId&&<Button onClick={()=>assign(request)}><Users/> Match with me</Button>}<Button variant="secondary" onClick={()=>{setSelected(request);setResponse(request.volunteerResponse||"");setDate(request.scheduledAt?.slice(0,10)||"")}}><CalendarDays/> Schedule session</Button>{request.status!=="Completed"&&<Button variant="ghost" onClick={()=>update({...request,status:"Completed"})}><Check/> Mark complete</Button>}</div></article>)}</div>}<Modal title={`Schedule support with ${selected?.seniorName||""}`} open={!!selected} onClose={()=>setSelected(null)}><form className="form-stack" onSubmit={schedule}><div className="calm-instructions"><HeartHandshake/><div><b>Confirm a clear time and next step.</b><p>The senior will see this session in their help request history.</p></div></div><div className="form-row"><label>Date<input required type="date" value={date} onChange={e=>setDate(e.target.value)}/></label><label>Time<input required type="time" value={time} onChange={e=>setTime(e.target.value)}/></label></div><label>Message to the senior<textarea required value={response} onChange={e=>setResponse(e.target.value)} placeholder="Example: I will call you and help with the text-size settings."/></label><div className="form-actions"><Button variant="ghost" onClick={()=>setSelected(null)}>Cancel</Button><Button type="submit"><CalendarDays/> Save support session</Button></div></form></Modal></section>;
}

function AdminDashboard(){
  const {user,loading}=useAuth();const workshops=useCloudCollection<Workshop>("workshops",sampleWorkshops,"shared");const surveys=useCloudCollection<WorkshopSurvey>("surveys",sampleSurveys,"shared");
  const helpRequests=useCloudCollection<HelpRequest>("helpRequests",[
    {id:"help-demo-1",seniorId:"senior-2",seniorName:"Helen Thompson",issueType:"Patient portal",description:"I can sign in, but I cannot find the messages from my clinic.",preferredTime:"Afternoon",status:"New",createdAt:"2026-07-26T16:00:00.000Z"},
    {id:"help-demo-2",seniorId:"senior-3",seniorName:"Robert Williams",issueType:"Phone or tablet",description:"The text on my phone became very small.",preferredTime:"Morning",status:"Scheduled",assignedVolunteerId:"demo-volunteer",assignedVolunteerName:"Maya Patel",scheduledAt:"2026-07-28T10:00",volunteerResponse:"We will practice the text-size controls together.",createdAt:"2026-07-25T18:00:00.000Z"}
  ],"shared");
  const [open,setOpen]=useState(false);const [message,setMessage]=useState("");
  if(loading)return <LoadingState label="Opening admin dashboard…"/>;if(!user)return <SignInRequired/>;if(user.role!=="volunteer")return <RoleNotice role="senior"/>;
  const avgBefore=surveys.items.reduce((a,s)=>a+s.beforeConfidence,0)/Math.max(surveys.items.length,1);const avgAfter=surveys.items.reduce((a,s)=>a+s.afterConfidence,0)/Math.max(surveys.items.length,1);const improvement=Math.round((avgAfter-avgBefore)/Math.max(avgBefore,1)*100);const attendance=workshops.items.reduce((a,w)=>a+w.attendedUserIds.length,0);const registered=workshops.items.reduce((a,w)=>a+w.registeredUserIds.length,0);
  const analytics=[{name:"Before",confidence:Number(avgBefore.toFixed(1))},{name:"After",confidence:Number(avgAfter.toFixed(1))}];
  return <><PageHeader eyebrow="Volunteer / Admin dashboard" title="Community impact at a glance" text="Manage workshops, track participation, and measure growth in digital health technology confidence." icon={<ClipboardList/>}/><section className="section compact"><div className="container dashboard-shell">{message&&<div className="success-banner"><CheckCircle2/>{message}</div>}<div className="dashboard-summary admin"><StatCard value={String(sampleImpact.seniorsHelped)} label="Seniors helped" icon={<Users/>}/><StatCard value={String(sampleImpact.workshopsCompleted)} label="Workshops completed" icon={<Laptop/>}/><StatCard value={String(sampleImpact.volunteerHours)} label="Volunteer hours" icon={<Clock3/>}/><StatCard value={`${sampleImpact.satisfaction}%`} label="Satisfaction" icon={<Heart/>}/><StatCard value={`${improvement}%`} label="Confidence improvement" icon={<Sparkles/>}/></div>
      <div className="admin-grid"><section className="dashboard-card span-2 contact-setup-card"><div><span className="feature-icon teal"><Phone/></span><div><span className="eyebrow">Workshop support</span><h2>Set up a senior’s trusted contacts</h2><p>Help a participant create their digital safety net during a workshop. Ask permission before entering or changing any contact.</p></div></div><Link href="/help-contacts" className="button button-primary">Open contact setup <ArrowRight/></Link></section><HelpRequestQueue requests={helpRequests.items} save={helpRequests.save} volunteerId={user.uid} volunteerName={user.name} onMessage={setMessage}/><section className="dashboard-card span-2"><div className="card-title"><div><span className="eyebrow">Workshop operations</span><h2>Upcoming workshops</h2></div><button className="button button-primary" onClick={()=>setOpen(true)}><Plus/> Create workshop</button></div><div className="admin-table" role="table" aria-label="Workshop management"><div className="admin-row header" role="row"><span>Workshop</span><span>Registration</span><span>Attendance</span><span>Actions</span></div>{workshops.items.map(ws=><div className="admin-row" role="row" key={ws.id}><span><b>{ws.title}</b><small>{new Date(`${ws.date}T12:00`).toLocaleDateString()} · {ws.location}</small></span><span>{ws.registeredUserIds.length} / {ws.capacity}</span><span>{ws.attendedUserIds.length} checked in</span><span><button onClick={()=>{const next={...ws,attendedUserIds:ws.registeredUserIds};workshops.save(workshops.items.map(x=>x.id===ws.id?next:x));setMessage("Attendance marked for registered participants.")}}><Check/> Mark attendance</button></span></div>)}</div></section>
        <section className="dashboard-card"><span className="eyebrow">Learning outcomes</span><h2>Confidence change</h2><ResponsiveContainer width="100%" height={230}><AreaChart data={analytics}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="name"/><YAxis domain={[0,5]}/><Tooltip/><Area type="monotone" dataKey="confidence" stroke="#167f82" strokeWidth={4} fill="#dff2f1"/></AreaChart></ResponsiveContainer><div className="metric-callout"><Sparkles/><div><strong>{improvement}% improvement</strong><p>Average confidence rose from {avgBefore.toFixed(1)} to {avgAfter.toFixed(1)} out of 5.</p></div></div></section>
        <section className="dashboard-card"><span className="eyebrow">Participation</span><h2>Attendance overview</h2><div className="big-metric">{registered?Math.round(attendance/registered*100):0}%</div><div className="progress large"><span style={{width:`${registered?attendance/registered*100:0}%`}}/></div><p className="muted">{attendance} attended out of {registered} registrations across current workshop records.</p></section>
        <section className="dashboard-card span-2"><div className="card-title"><div><span className="eyebrow">Senior feedback</span><h2>Recent survey responses</h2></div><span className="chip">{surveys.items.length} responses</span></div><div className="feedback-grid">{surveys.items.slice(-4).map(s=><blockquote key={s.id}><div>{[1,2,3,4,5].map(n=><Star key={n} fill={n<=s.helpfulness?"currentColor":"none"}/>)}</div><p>“{s.comments||"Helpful workshop."}”</p><small>Confidence: {s.beforeConfidence} → {s.afterConfidence}</small></blockquote>)}</div></section>
      </div>
    </div></section><WorkshopForm open={open} onClose={()=>setOpen(false)} onSave={ws=>{workshops.save([...workshops.items,ws]);setOpen(false);setMessage("Workshop created successfully.")}} facilitator={user.name}/></>;
}

function WorkshopForm({open,onClose,onSave,facilitator}:{open:boolean;onClose:()=>void;onSave:(w:Workshop)=>void;facilitator:string}){
  const [form,setForm]=useState({title:"",date:"",time:"10:00",location:"",capacity:16,topic:"Phone basics"});
  return <Modal title="Create a workshop" open={open} onClose={onClose}><form className="form-stack" onSubmit={e=>{e.preventDefault();onSave({id:crypto.randomUUID(),...form,facilitator,registeredUserIds:[],attendedUserIds:[]})}}><label>Workshop title<input required value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="Example: Telehealth Made Easy"/></label><div className="form-row"><label>Date<input required type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label><label>Time<input required type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})}/></label></div><label>Location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Library or senior center"/></label><div className="form-row"><label>Topic<select value={form.topic} onChange={e=>setForm({...form,topic:e.target.value})}><option>Phone basics</option><option>Telehealth</option><option>Patient portals</option><option>Online safety</option></select></label><label>Capacity<input min={1} max={100} type="number" value={form.capacity} onChange={e=>setForm({...form,capacity:Number(e.target.value)})}/></label></div><div className="form-actions"><Button variant="ghost" onClick={onClose}>Cancel</Button><Button type="submit"><Plus/> Create workshop</Button></div></form></Modal>;
}

function LoadingState({label}:{label:string}){return <section className="section"><div className="container loading-state" role="status"><span/><span/><span/><p>{label}</p></div></section>}
function EmptyState({text}:{text:string}){return <div className="empty-inline"><BookOpen/><p>{text}</p></div>}
function SignInRequired(){return <><PageHeader eyebrow="Account needed" title="Please sign in first" text="Your dashboard keeps your tools and progress together." icon={<LogIn/>}/><section className="section compact"><div className="container center-card"><ShieldCheck/><h2>Your information stays private</h2><p>Use a demo account or your organization’s Firebase account.</p><Link className="button button-primary" href="/login">Go to sign in <ArrowRight/></Link></div></section></>}
function RoleNotice({role}:{role:"senior"|"volunteer"}){return <section className="section"><div className="container center-card"><Users/><h2>This dashboard is for {role==="senior"?"Senior Users":"Volunteers and Admins"}</h2><p>Open the dashboard that matches your account role.</p><Link className="button button-primary" href={role==="senior"?"/dashboard":"/admin"}>Open my dashboard</Link></div></section>}

export function HealthConnectApp() {
  const pathname=usePathname(); const [dark,setDark]=useLocalStorage("hc-dark-mode",false);
  useEffect(()=>{document.documentElement.classList.toggle("dark",dark)},[dark]);
  const page = pathname === "/login" ? <LoginPage/> : pathname === "/dashboard" ? <SeniorDashboard/> : pathname === "/help-contacts" ? <HelpContactsPage/> : pathname === "/admin" ? <AdminDashboard/> : pathname === "/workshops" ? <WorkshopsPage/> : pathname === "/wellness-tracker" ? <WellnessPage/> : pathname === "/medication-reminders" ? <MedicationPage/> : pathname === "/appointments" ? <AppointmentsPage/> : pathname === "/learn" ? <LearnPage/> : pathname === "/volunteer" ? <VolunteerPage/> : pathname === "/about" ? <AboutPage/> : pathname === "/contact" ? <ContactPage/> : <HomePage/>;
  return <><AccessibilityBar/><EnvironmentBanner/><Navbar dark={dark} setDark={setDark}/><main id="main">{page}</main><Footer/></>;
}
