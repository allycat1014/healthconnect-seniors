"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity, AlarmClock, ArrowRight, Bell, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, Clock3, Droplets, Dumbbell, Heart,
  HeartHandshake, HelpCircle, Laptop, MapPin, Menu, MessageCircle,
  Moon, Pencil, Phone, Pill, PlayCircle, Plus, Salad, ShieldCheck, Sparkles, Sun, Trash2,
  Users, UserRound, X
} from "lucide-react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { FormEvent, ReactNode, useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "../hooks/useLocalStorage";

type WellnessState = { date: string; tasks: string[]; mood: string; notes: string };
type Reminder = { id: string; name: string; time: string; days: string[]; notes: string };
type Appointment = { id: string; doctor: string; location: string; date: string; time: string; reason: string; reminder: boolean };

const routes = [
  ["Home", "/"], ["Wellness Tracker", "/wellness-tracker"], ["Medication Reminders", "/medication-reminders"],
  ["Appointments", "/appointments"], ["Learn", "/learn"], ["Volunteer", "/volunteer"],
  ["About", "/about"], ["Contact", "/contact"],
] as const;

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
        <button className="icon-button mobile-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-label="Open navigation menu">{open ? <X /> : <Menu />}</button>
      </div>
    </div>
  </header></>;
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
  return <article className="workshop-card"><div className="date-tile"><b>{date.split(" ")[0]}</b><span>{date.split(" ")[1]}</span></div><div><span className="chip">Free workshop</span><h3>{title}</h3><p><MapPin /> {location}</p><p><Users /> {spots}</p></div><Link href="/contact" className="circle-link" aria-label={`Learn about ${title}`}><ArrowRight /></Link></article>;
}

function HomePage() {
  return <div>
    <section className="hero"><div className="container hero-grid">
      <div className="hero-copy"><span className="eyebrow"><Sparkles /> Technology made friendlier</span>
        <h1>Making Health Technology <span>Simple for Seniors</span></h1>
        <p>Friendly, step-by-step tools that help older adults use health technology with confidence—at their own pace.</p>
        <div className="hero-actions"><Link className="button button-primary" href="/wellness-tracker">Get Started <ArrowRight /></Link><Link className="button button-secondary" href="/contact"><CalendarDays /> Find a Workshop</Link></div>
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

function WellnessPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [state, setState] = useLocalStorage<WellnessState>("hc-wellness", { date: today, tasks: [], mood: "", notes: "" });
  const completion = Math.round((state.tasks.length / wellnessItems.length) * 100);
  const toggle = (id: string) => setState(s => ({...s, date: today, tasks: s.tasks.includes(id) ? s.tasks.filter(x => x !== id) : [...s.tasks, id]}));
  return <><PageHeader eyebrow="Your daily check-in" title="How are you doing today?" text="Take a quiet moment to notice your everyday routines. This is for personal reflection only." icon={<Activity />} />
    <section className="section compact"><div className="container tracker-layout">
      <div><div className="progress-card"><div><span className="progress-ring" style={{"--value": `${completion * 3.6}deg`} as React.CSSProperties}><b>{completion}%</b></span><div><span className="eyebrow">Today’s progress</span><h2>{completion === 100 ? "Wonderful work!" : "One step at a time"}</h2><p>{state.tasks.length} of {wellnessItems.length} daily items completed</p></div></div><div className="progress large"><span style={{width:`${completion}%`}} /></div></div>
        <div className="checklist-card"><h2>Daily wellness checklist</h2><p>Choose the items you completed today.</p><div className="wellness-grid">{wellnessItems.map(item => { const Icon = item.icon; const checked = state.tasks.includes(item.id); return <button key={item.id} className={cn("wellness-item", checked && "checked")} onClick={() => toggle(item.id)} aria-pressed={checked}><span className={`mini-icon ${item.color}`}><Icon /></span><b>{item.label}</b><span className="check-circle">{checked && <Check />}</span></button>;})}</div></div>
      </div>
      <aside><div className="side-card"><span className="streak-icon">🔥</span><b>5 day streak</b><p>You checked in five days in a row.</p><div className="week-dots">{["M","T","W","T","F","S","S"].map((d,i)=><span key={i} className={i<5?"done":""}>{i<5?<Check />:d}</span>)}</div></div>
        <div className="side-card"><h2>How do you feel?</h2><div className="moods">{[["Great","😊"],["Okay","🙂"],["Tired","😴"],["Low","😔"]].map(([m,e])=><button key={m} className={state.mood===m?"selected":""} onClick={()=>setState(s=>({...s,mood:m}))}><span>{e}</span>{m}</button>)}</div></div>
        <div className="side-card"><label htmlFor="wellness-notes"><b>Notes for yourself</b><span>Optional</span></label><textarea id="wellness-notes" placeholder="What would you like to remember?" value={state.notes} onChange={e=>setState(s=>({...s,notes:e.target.value}))}/><p className="saved-note"><CheckCircle2 /> Saved automatically on this device</p></div>
      </aside>
    </div></section></>;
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
      <div className="toolbar"><div><h2>Your reminders</h2><p>{items.length} {items.length===1?"reminder":"reminders"} saved on this device</p></div><Button onClick={()=>{setEditing(undefined);setOpen(true)}}><Plus /> Add reminder</Button></div>
      {notification !== "granted" && <div className="notification-banner"><Bell /><div><b>Want browser notifications?</b><p>If you allow them, this browser can show reminders. Visual reminders always remain available here.</p></div><Button variant="secondary" onClick={requestNotifications}>Allow notifications</Button></div>}
      <div className="reminder-grid">{items.map(item=><article className="reminder-card" key={item.id}><div className="reminder-accent"/><div className="reminder-head"><span className="feature-icon blue"><Pill /></span><div><span className="chip">Active reminder</span><h3>{item.name}</h3></div><div className="card-actions"><button onClick={()=>{setEditing(item);setOpen(true)}} aria-label={`Edit ${item.name}`}><Pencil /></button><button onClick={()=>setConfirm(item.id)} aria-label={`Delete ${item.name}`}><Trash2 /></button></div></div><div className="time-display"><Clock3/><strong>{new Date(`2000-01-01T${item.time}`).toLocaleTimeString([], {hour:"numeric",minute:"2-digit"})}</strong></div><p className="days-text">{item.days.length===7?"Every day":item.days.join(", ")}</p>{item.notes&&<p className="note-box">{item.notes}</p>}<p className="visual-status"><CheckCircle2 /> Visual reminder ready</p></article>)}</div>
      {items.length===0&&<div className="empty-state"><Bell/><h2>No reminders yet</h2><p>Add a general reminder whenever you are ready.</p></div>}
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
    <section className="section compact"><div className="container narrow"><div className="toolbar"><div><h2>Upcoming visits</h2><p>Details are stored only in this browser.</p></div><Button onClick={()=>setOpen(true)}><Plus/> Add appointment</Button></div>
      <div className="timeline">{ordered.map((a,i)=>{const d=new Date(`${a.date}T12:00:00`);return <article className="appointment-card" key={a.id}><div className="timeline-dot"/><div className="date-block"><b>{d.toLocaleDateString("en-US",{month:"short"})}</b><strong>{d.getDate()}</strong><span>{d.toLocaleDateString("en-US",{weekday:"short"})}</span></div><div className="appointment-info"><span className="chip">{i===0?"Next appointment":"Upcoming"}</span><h3>{a.doctor}</h3><p><Clock3/> {new Date(`2000-01-01T${a.time}`).toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})}</p><p><MapPin/> {a.location}</p><div className="reason">{a.reason}</div><span className="reminder-on"><Bell/> Reminder indicator on</span></div><button className="delete-plain" aria-label={`Delete appointment with ${a.doctor}`} onClick={()=>setItems(x=>x.filter(v=>v.id!==a.id))}><Trash2/></button></article>})}</div>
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

export function HealthConnectApp() {
  const pathname=usePathname(); const [dark,setDark]=useLocalStorage("hc-dark-mode",false);
  useEffect(()=>{document.documentElement.classList.toggle("dark",dark)},[dark]);
  const page = pathname === "/wellness-tracker" ? <WellnessPage/> : pathname === "/medication-reminders" ? <MedicationPage/> : pathname === "/appointments" ? <AppointmentsPage/> : pathname === "/learn" ? <LearnPage/> : pathname === "/volunteer" ? <VolunteerPage/> : pathname === "/about" ? <AboutPage/> : pathname === "/contact" ? <ContactPage/> : <HomePage/>;
  return <><Navbar dark={dark} setDark={setDark}/><main id="main">{page}</main><Footer/></>;
}
