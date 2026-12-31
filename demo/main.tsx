import { StrictMode, useEffect, useMemo, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import type { GlassApprovalStatus, GlassDeal, GlassElicitationValues, GlassGanttTask, GlassTask, GlassVoiceState } from "../src";
import { createRoot } from "react-dom/client";
import {
  GlassAccordion,
  GlassActivityFeed,
  GlassAgendaList,
  GlassAppearanceSwitcher,
  GlassBarChart,
  GlassCalendar,
  GlassCustomerCard,
  GlassDealCard,
  GlassDonutChart,
  GlassFilterBar,
  GlassFunnelChart,
  GlassInvoiceCard,
  GlassPipelineBoard,
  GlassQuickActions,
  GlassQuotaRing,
  GlassRevenueChart,
  GlassTaskList,
  GlassAgentStatus,
  GlassAlert,
  GlassChatBubble,
  GlassCitationChip,
  GlassCombobox,
  GlassCommandPalette,
  GlassDatePicker,
  GlassDrawer,
  GlassDropdownMenu,
  GlassPopover,
  GlassPricingCard,
  GlassPromptInput,
  GlassRadioGroup,
  GlassSegmentedControl,
  GlassSpinner,
  GlassStepper,
  GlassStreamingText,
  GlassTimeline,
  GlassToolCallCard,
  GlassTypingIndicator,
  GlassAvatar,
  GlassBadge,
  GlassBreadcrumb,
  GlassButton,
  GlassCard,
  GlassCheckbox,
  GlassDivider,
  GlassEmptyState,
  GlassIconButton,
  GlassInput,
  GlassModal,
  GlassOTP,
  GlassPagination,
  GlassProgress,
  GlassSearch,
  GlassSelect,
  GlassSidebar,
  GlassSkeleton,
  GlassSlider,
  GlassStatCard,
  GlassSwitch,
  GlassTable,
  GlassTabs,
  GlassTextarea,
  GlassToast,
  GlassTooltip,
  GlassAdaptiveSidebar,
  GlassAdaptiveSurface,
  GlassAgentPanel,
  GlassCopyPill,
  GlassElasticSlider,
  GlassHoldToConfirm,
  GlassLensSegmented,
  GlassLensSlider,
  GlassLensSwitch,
  GlassMaterialDials,
  GlassMergeButton,
  GlassMorphMenu,
  GlassMorphSelect,
  GlassRefractSurface,
  GlassRefractionDefs,
  GlassScrollEdge,
  GlassSearchMorph,
  GlassShareBloom,
  GlassSheet,
  GlassShrinkNavbar,
  GlassSlideToConfirm,
  GlassTabBar,
  GlassApprovalCard,
  GlassAttachmentChip,
  GlassBranchPicker,
  GlassChartA11y,
  GlassChartDataTable,
  GlassChartCrosshair,
  GlassClusterPill,
  GlassComposer,
  GlassConversationBar,
  GlassElasticLine,
  GlassElicitationForm,
  GlassField,
  GlassGantt,
  GlassGauge,
  GlassGravityTags,
  GlassHeatmap,
  GlassLeaderboard,
  GlassLetterSwap,
  GlassLiveLine,
  GlassMapCard,
  GlassMapMarker,
  GlassMeter,
  GlassMilestoneBadge,
  GlassNumberField,
  GlassNumberTicker,
  GlassOtpField,
  GlassPointsFeed,
  GlassRadarChart,
  GlassReasoningGroup,
  GlassRouteProgress,
  GlassSlashMenu,
  GlassStackingCards,
  GlassStreakCard,
  GlassSuggestionChips,
  GlassToolbar,
  GlassViewSwitcher,
  GlassVoiceButton,
  GlassVoiceOrb,
  GlassWaveform,
  GlassLoginCard,
  GlassPasswordField,
  GlassSocialButton,
  createGlassDemoAuthDelegate,
  glassFieldStateClass,
  GLASSRI_GEM_THEMES,
} from "../src";
import type { GlassAppearance, GlassMaterialVars } from "../src";
import "../src/glassri.css";
import "./demo.css";

const TAB_ACCENTS: Record<string, string> = {
  overview: "linear-gradient(160deg, rgba(201,168,106,0.85), rgba(140,108,58,0.85))",
  controls: "linear-gradient(160deg, rgba(47,191,155,0.8), rgba(23,122,98,0.8))",
  navigation: "linear-gradient(160deg, rgba(110,168,255,0.8), rgba(62,102,190,0.8))",
  data: "linear-gradient(160deg, rgba(177,140,255,0.8), rgba(112,78,190,0.8))",
  studio: "linear-gradient(160deg, rgba(255,143,171,0.82), rgba(190,72,105,0.82))",
  ai: "linear-gradient(160deg, rgba(45,212,191,0.82), rgba(13,128,118,0.82))",
  crm: "linear-gradient(160deg, rgba(255,183,94,0.85), rgba(198,110,36,0.85))",
  liquid: "linear-gradient(160deg, rgba(94,234,212,0.85), rgba(124,92,255,0.85))",
  play: "linear-gradient(160deg, rgba(240,171,252,0.88), rgba(192,38,211,0.85))",
  auth: "linear-gradient(160deg, rgba(99,102,241,0.88), rgba(168,85,247,0.85))",
};

const TAB_ORDER = ["overview", "controls", "navigation", "data", "studio", "ai", "liquid", "crm", "play", "auth"];

const CRM_STAGES = [
  { id: "qualification", label: "Qualification", tone: "sapphire" as const },
  { id: "proposal", label: "Proposal", tone: "amethyst" as const },
  { id: "negotiation", label: "Negotiation", tone: "rose" as const },
  { id: "closing", label: "Closing", tone: "emerald" as const },
];

const INITIAL_DEALS: GlassDeal[] = [
  { id: "d1", company: "Northwind Retail", title: "Storefront glass rollout, 14 locations", value: 86000, stage: "qualification", probability: 30, owner: "Pri Krish", closeDate: "Feb 12" },
  { id: "d2", company: "Helios Health", title: "Patient portal redesign", value: 124000, stage: "qualification", probability: 35, owner: "Adam Chan", closeDate: "Feb 20", hot: true },
  { id: "d3", company: "Meridian Bank", title: "Private client dashboard suite", value: 210000, stage: "proposal", probability: 55, owner: "Sri Ramanan", closeDate: "Jan 28", hot: true },
  { id: "d4", company: "Atlas Logistics", title: "Fleet tracking console", value: 64000, stage: "proposal", probability: 50, owner: "Rohit Banda", closeDate: "Feb 4" },
  { id: "d5", company: "Cedar and Co", title: "Boutique booking experience", value: 48000, stage: "negotiation", probability: 70, owner: "Pri Krish", closeDate: "Jan 16" },
  { id: "d6", company: "Vantage Media", title: "Creator analytics workspace", value: 152000, stage: "negotiation", probability: 75, owner: "Adam Chan", closeDate: "Jan 22", hot: true },
  { id: "d7", company: "Orbit Fitness", title: "Member app shell and billing", value: 92000, stage: "closing", probability: 90, owner: "William Ruiz", closeDate: "Jan 9" },
  { id: "d8", company: "Summit Legal", title: "Client intake and e-sign flow", value: 118000, stage: "closing", probability: 85, owner: "Sri Ramanan", closeDate: "Jan 14" },
];

const CUSTOMERS = [
  { name: "Pri Krish", company: "Cedar and Co", stage: "Negotiation", stageTone: "rose" as const, lifetimeValue: 186000, lastActivity: "Call today", health: 92, owner: "Pri Krish" },
  { name: "Adam Chan", company: "Vantage Media", stage: "Negotiation", stageTone: "rose" as const, lifetimeValue: 342000, lastActivity: "Email yesterday", health: 84, owner: "Adam Chan" },
  { name: "Rohit Banda", company: "Atlas Logistics", stage: "Proposal", stageTone: "amethyst" as const, lifetimeValue: 98000, lastActivity: "Demo Dec 27", health: 67, owner: "Rohit Banda" },
  { name: "William Ruiz", company: "Orbit Fitness", stage: "Closing", stageTone: "emerald" as const, lifetimeValue: 214000, lastActivity: "Meeting today", health: 95, owner: "William Ruiz" },
  { name: "Maya Chen", company: "Helios Health", stage: "Qualification", stageTone: "sapphire" as const, lifetimeValue: 46000, lastActivity: "Intro Dec 22", health: 58, owner: "Adam Chan" },
  { name: "Jordan Ellis", company: "Meridian Bank", stage: "Proposal", stageTone: "amethyst" as const, lifetimeValue: 527000, lastActivity: "Proposal sent", health: 78, owner: "Sri Ramanan" },
];

const REVENUE = [
  { label: "Jan", value: 42000 }, { label: "Feb", value: 48000 }, { label: "Mar", value: 45000 },
  { label: "Apr", value: 56000 }, { label: "May", value: 61000 }, { label: "Jun", value: 58000 },
  { label: "Jul", value: 67000 }, { label: "Aug", value: 72000 }, { label: "Sep", value: 69000 },
  { label: "Oct", value: 81000 }, { label: "Nov", value: 88000 }, { label: "Dec", value: 96000 },
];

const INITIAL_TASKS: GlassTask[] = [
  { id: "t1", title: "Send Meridian Bank revised proposal", due: "Today", priority: "high", assignee: "Sri Ramanan" },
  { id: "t2", title: "Call Cedar and Co about contract terms", due: "Today", priority: "high", assignee: "Pri Krish" },
  { id: "t3", title: "Prepare Orbit Fitness signing packet", due: "Tomorrow", priority: "medium", assignee: "William Ruiz" },
  { id: "t4", title: "Book Helios Health discovery session", due: "Jan 6", priority: "medium", assignee: "Adam Chan", done: true },
  { id: "t5", title: "Export December growth report as CSV", due: "Jan 7", priority: "low", assignee: "Rohit Banda" },
];

/* ------------------------------------------------------------------ */
/* 0.5.0 showcase: Play tab sections and AI depth                      */
/* ------------------------------------------------------------------ */

const LEADERBOARD = [
  { id: "pri", name: "Pri Krish", score: 1840, subtitle: "Cedar and Co close", delta: 2 },
  { id: "sri", name: "Sri Ramanan", score: 1725, subtitle: "Meridian Bank proposal", delta: 1, current: true },
  { id: "adam", name: "Adam Chan", score: 1690, subtitle: "Vantage Media review", delta: -1 },
  { id: "william", name: "William Ruiz", score: 1515, subtitle: "Orbit Fitness signing", delta: 0 },
  { id: "rohit", name: "Rohit Banda", score: 1380, subtitle: "Atlas Logistics renewal", delta: -2 },
];

const STREAK_WEEK = [
  { label: "Mon", done: true },
  { label: "Tue", done: true },
  { label: "Wed", done: true },
  { label: "Thu", done: true },
  { label: "Fri", done: true },
  { label: "Sat", done: true },
  { label: "Sun", today: true },
];

function SectionHead({ title, sub, badge }: { title: string; sub: string; badge: string }) {
  return (
    <div className="play-head">
      <div>
        <h2 className="play-head__title">{title}</h2>
        <p className="card-sub" style={{ margin: 0 }}>{sub}</p>
      </div>
      <GlassBadge tone="amethyst">{badge}</GlassBadge>
    </div>
  );
}

function VoiceSection() {
  const states: GlassVoiceState[] = ["idle", "listening", "thinking", "talking"];
  const [state, setState] = useState<GlassVoiceState>("listening");
  const [muted, setMuted] = useState(false);
  const [notice, setNotice] = useState("Tap the voice button to cycle idle, listening, thinking, and talking.");
  const cycle = () => {
    const next = states[(states.indexOf(state) + 1) % states.length];
    setState(next);
    setMuted(false);
    setNotice(`Voice state: ${next}.`);
  };
  return (
    <div className="stack">
      <SectionHead title="Voice" sub="An orb that breathes with the conversation, a waveform that keeps time, and a bar that holds the call." badge="4 components" />
      <div className="grid grid--two">
        <GlassCard>
          <h3 className="card-title">Voice orb and button</h3>
          <p className="card-sub">The button cycles the orb through every state. No microphone needed for the demo.</p>
          <div className="voice-stage">
            <GlassVoiceOrb state={muted ? "idle" : state} size={132} level={state === "talking" ? 0.8 : state === "listening" ? 0.55 : 0.25} />
            <GlassVoiceButton state={muted ? "muted" : state} showLabel size={64} onToggle={cycle} />
          </div>
          <p className="card-sub play-status" role="status">{notice}</p>
        </GlassCard>
        <GlassCard>
          <h3 className="card-title">Waveform</h3>
          <p className="card-sub">Bars follow the same state, so listening, thinking, and talking each read at a glance.</p>
          <GlassWaveform state={muted ? "muted" : state} bars={36} height={72} label={`Waveform, ${muted ? "muted" : state}`} />
          <div className="row" style={{ marginTop: 16 }}>
            {states.map((item) => (
              <GlassButton key={item} size="sm" variant={state === item && !muted ? "gold" : "ghost"} onClick={() => { setState(item); setMuted(false); setNotice(`Voice state: ${item}.`); }}>
                {item}
              </GlassButton>
            ))}
          </div>
        </GlassCard>
      </div>
      <GlassConversationBar
        state={state}
        muted={muted}
        statusText={muted ? "Muted. The room is yours." : state === "talking" ? "Pavlova is speaking" : state === "thinking" ? "Pavlova is thinking" : state === "listening" ? "Listening to Sri" : "Ready when you are"}
        onMuteToggle={(next) => { setMuted(next); setNotice(next ? "Microphone muted." : "Microphone live."); }}
        onEnd={() => { setState("idle"); setMuted(false); setNotice("Conversation ended. Tap the voice button to start again."); }}
        onOrbPress={cycle}
      />
    </div>
  );
}

function GamificationSection() {
  const now = Date.now();
  return (
    <div className="stack">
      <SectionHead title="Gamification" sub="Streaks, milestones, a leaderboard with you in it, and points that land like coins in a glass tray." badge="4 components" />
      <div className="grid grid--two">
        <GlassStreakCard streak={12} title="Follow up streak" unit="days" week={STREAK_WEEK} nextMilestone={14} milestoneLabel="Two week streak badge at 14 days" />
        <GlassLeaderboard entries={LEADERBOARD} title="Pipeline points" unit="pts" />
      </div>
      <div className="grid grid--milestones">
        <GlassMilestoneBadge title="First close" description="Closed a first deal in the workspace." rarity="bronze" unlocked earnedLabel="Earned Dec 12" />
        <GlassMilestoneBadge title="Proposal pro" description="Sent ten proposals in one quarter." rarity="silver" unlocked earnedLabel="Earned Dec 20" />
        <GlassMilestoneBadge title="Quota crusher" description="Beat team quota before close week." rarity="gold" unlocked earnedLabel="Earned Dec 28" />
        <GlassMilestoneBadge title="Champagne closer" description="Close three hot deals in one week." rarity="champagne" unlocked={false} progress={72} />
      </div>
      <GlassPointsFeed
        title="Points this week"
        total={640}
        events={[
          { id: "p1", label: "Proposal sent to Meridian Bank", points: 180, at: now - 1000 * 60 * 42, detail: "Proposal stage" },
          { id: "p2", label: "Call logged with Cedar and Co", points: 90, at: now - 1000 * 60 * 60 * 3, detail: "Negotiation" },
          { id: "p3", label: "Orbit Fitness moved to Closing", points: 220, at: now - 1000 * 60 * 60 * 26, detail: "Stage advance" },
          { id: "p4", label: "Discovery booked with Helios Health", points: 150, at: now - 1000 * 60 * 60 * 50, detail: "Qualification" },
        ]}
      />
    </div>
  );
}

function MapSection() {
  const [zoom, setZoom] = useState(13);
  const [layers, setLayers] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [progress, setProgress] = useState(0.46);
  const [notice, setNotice] = useState("Tap a marker for its popup. Zoom, locate, and layers all keep state.");
  const scale = 1 + (zoom - 13) * 0.14;
  return (
    <div className="stack">
      <SectionHead title="Map chrome" sub="Glass controls over any map canvas. Here the canvas is a hand drawn street backdrop in CSS and SVG." badge="4 components" />
      <GlassMapCard
        title="Downtown client visits"
        subtitle={`Zoom ${zoom} · ${layers ? "Labels and route on" : "Labels and route off"}`}
        height={420}
        layersActive={layers}
        onZoomIn={() => { setZoom((z) => Math.min(17, z + 1)); setNotice("Zoomed in. Streets scale under the glass."); }}
        onZoomOut={() => { setZoom((z) => Math.max(11, z - 1)); setNotice("Zoomed out. The whole route fits again."); }}
        onLocate={() => setNotice("Centered on your location, near the champagne marker.")}
        onLayers={() => { setLayers((v) => !v); setNotice(layers ? "Street labels and route layer hidden." : "Street labels and route layer shown."); }}
        attribution="Stylized demo streets"
        overlay={
          <>
            <GlassMapMarker label="Meridian Bank" title="Meridian Bank" description="Proposal review, 1:00 PM. Owner Sri Ramanan." x={40} y={46} tone="champagne" defaultOpen />
            <GlassMapMarker label="Cedar and Co" title="Cedar and Co" description="Contract call, 10:15 AM. Owner Pri Krish." x={58} y={58} tone="rose" />
            <GlassMapMarker label="Orbit Fitness" title="Orbit Fitness" description="Signing packet drop, 3:30 PM." x={76} y={30} tone="emerald" />
            {expanded ? (
              <>
                <GlassMapMarker label="Helios Health" title="Helios Health" description="Discovery session, tomorrow." x={44} y={74} tone="sapphire" />
                <GlassMapMarker label="Summit Legal" title="Summit Legal" description="Intake flow review, Friday." x={84} y={66} tone="champagne" />
              </>
            ) : (
              <GlassClusterPill count={5} label="5 visits" x={66} y={80} onExpand={() => { setExpanded(true); setNotice("Cluster expanded into individual visit markers."); }} />
            )}
          </>
        }
        footer={
          <GlassRouteProgress
            progress={progress}
            title="Route to Orbit Fitness"
            distanceLabel="2.4 mi left"
            etaLabel="ETA 12 min"
            stops={[
              { id: "s1", label: "Studio", detail: "Departed" },
              { id: "s2", label: "Meridian Bank", detail: "Done" },
              { id: "s3", label: "Cedar and Co", detail: "Next" },
              { id: "s4", label: "Orbit Fitness", detail: "3:30 PM" },
            ]}
          />
        }
      >
        <div className={`demo-map${layers ? " demo-map--labels" : ""}`} aria-hidden="true">
          <svg className="demo-map__svg" viewBox="0 0 800 500" preserveAspectRatio="none" style={{ transform: `scale(${scale})` }}>
            <rect width="800" height="500" fill="#12202b" />
            <path d="M0 390 C180 340 260 430 430 385 C590 345 680 400 800 360 L800 500 L0 500 Z" fill="#14313a" />
            <rect x="60" y="50" width="150" height="100" rx="14" fill="#18352c" />
            <rect x="560" y="300" width="170" height="90" rx="14" fill="#18352c" />
            <g stroke="#2c4256" strokeWidth="26" strokeLinecap="round">
              <path d="M-20 120 H820" /><path d="M-20 250 H820" /><path d="M-20 370 H820" />
              <path d="M140 -20 V520" /><path d="M330 -20 V520" /><path d="M520 -20 V520" /><path d="M680 -20 V520" />
            </g>
            <g stroke="#49657e" strokeWidth="3" strokeDasharray="14 12">
              <path d="M-20 120 H820" /><path d="M-20 250 H820" /><path d="M140 -20 V520" /><path d="M330 -20 V520" /><path d="M520 -20 V520" />
            </g>
            <path className="demo-map__route" d="M240 190 C330 240 390 300 465 290 C540 280 575 210 608 150" fill="none" stroke="#e6c98c" strokeWidth="6" strokeLinecap="round" strokeDasharray="2 12" />
            <g fill="#22394e">
              <rect x="170" y="145" width="120" height="72" rx="8" /><rect x="365" y="145" width="118" height="72" rx="8" />
              <rect x="555" y="145" width="92" height="72" rx="8" /><rect x="170" y="278" width="120" height="64" rx="8" />
              <rect x="365" y="278" width="118" height="64" rx="8" /><rect x="555" y="40" width="92" height="52" rx="8" />
            </g>
          </svg>
          <span className="demo-map__label" style={{ left: "18%", top: "22%" }}>Champagne Ave</span>
          <span className="demo-map__label" style={{ left: "52%", top: "47%" }}>Meridian Row</span>
          <span className="demo-map__label" style={{ left: "70%", top: "72%" }}>River Walk</span>
        </div>
      </GlassMapCard>
      <div className="row">
        <GlassButton size="sm" variant="gold" onClick={() => { setProgress((p) => Math.min(1, Math.round((p + 0.18) * 100) / 100)); setNotice("Route advanced. The traveler dot and stops follow."); }}>Advance route</GlassButton>
        {expanded ? <GlassButton size="sm" variant="ghost" onClick={() => setExpanded(false)}>Collapse cluster</GlassButton> : null}
        <span className="card-sub play-status" role="status">{notice}</span>
      </div>
    </div>
  );
}

const INITIAL_GANTT: GlassGanttTask[] = [
  { id: "g1", title: "Discovery and audit", start: "2027-01-04", end: "2027-01-15", progress: 1, owner: "Sri Ramanan" },
  { id: "g2", title: "Design system pass", start: "2027-01-11", end: "2027-01-29", progress: 0.72, owner: "Pri Krish" },
  { id: "g3", title: "Voice and map build", start: "2027-01-18", end: "2027-02-05", progress: 0.45, owner: "Adam Chan" },
  { id: "g4", title: "AI depth build", start: "2027-01-25", end: "2027-02-10", progress: 0.3, owner: "Sri Ramanan" },
  { id: "g5", title: "Charts and forms build", start: "2027-02-01", end: "2027-02-12", progress: 0.12, owner: "William Ruiz" },
  { id: "g6", title: "Play set polish", start: "2027-02-03", end: "2027-02-13", progress: 0, owner: "Rohit Banda" },
  { id: "g7", title: "Glassri 0.5 launch", start: "2027-02-14", end: "2027-02-14", progress: 0, owner: "Sri Ramanan", milestone: true },
];

function GanttSection() {
  const [view, setView] = useState<string>("gantt");
  const [tasks, setTasks] = useState<GlassGanttTask[]>(INITIAL_GANTT);
  const [selected, setSelected] = useState<string>("g3");
  const [notice, setNotice] = useState("Drag a bar, or focus one and use arrow keys. Dates persist across every view.");
  const fmt = (value: Date | string) => new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
  const groups = [
    { label: "Done", items: tasks.filter((t) => !t.milestone && (t.progress ?? 0) >= 1) },
    { label: "In progress", items: tasks.filter((t) => !t.milestone && (t.progress ?? 0) > 0 && (t.progress ?? 0) < 1) },
    { label: "Upcoming", items: tasks.filter((t) => !t.milestone && (t.progress ?? 0) === 0) },
    { label: "Milestone", items: tasks.filter((t) => t.milestone) },
  ];
  return (
    <div className="stack">
      <SectionHead title="Gantt and views" sub="One dataset, four views. Six weeks, seven tasks, one milestone, drag changes that stick." badge="2 components" />
      <div className="row" style={{ justifyContent: "space-between" }}>
        <GlassViewSwitcher value={view} onChange={setView} label="Project view" />
        <span className="card-sub play-status" role="status">{notice}</span>
      </div>
      {view === "gantt" ? (
        <GlassGantt
          tasks={tasks}
          title="Glassri 0.5 plan"
          today="2027-01-20"
          rangeStart="2027-01-04"
          rangeEnd="2027-02-14"
          selectedId={selected}
          onSelect={(task) => { setSelected(task.id); setNotice(`${task.title}, ${fmt(task.start)} to ${fmt(task.end)}, owner ${task.owner}.`); }}
          onTaskChange={({ task, start, end }) => {
            setTasks((current) => current.map((item) => (item.id === task.id ? { ...item, start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) } : item)));
            setNotice(`${task.title} moved to ${fmt(start)} to ${fmt(end)}. Switch views, it stays.`);
          }}
        />
      ) : null}
      {view === "board" ? (
        <div className="grid grid--board">
          {groups.map((group) => (
            <GlassCard key={group.label}>
              <h3 className="card-title" style={{ fontSize: 19 }}>{group.label}</h3>
              <div className="stack" style={{ gap: 8 }}>
                {group.items.length === 0 ? <p className="card-sub" style={{ margin: 0 }}>Nothing here yet.</p> : group.items.map((task) => (
                  <button key={task.id} type="button" className="play-task" onClick={() => { setSelected(task.id); setNotice(`${task.title}, ${fmt(task.start)} to ${fmt(task.end)}, owner ${task.owner}.`); }}>
                    <strong>{task.milestone ? "◆ " : ""}{task.title}</strong>
                    <span>{fmt(task.start)} to {fmt(task.end)} · {task.owner}</span>
                  </button>
                ))}
              </div>
            </GlassCard>
          ))}
        </div>
      ) : null}
      {view === "calendar" ? (
        <GlassCard>
          <h3 className="card-title">Six weeks at a glance</h3>
          <div className="stack" style={{ gap: 12 }}>
            {[0, 1, 2, 3, 4, 5].map((week) => {
              const weekStart = new Date(Date.UTC(2027, 0, 4 + week * 7));
              const weekEnd = new Date(Date.UTC(2027, 0, 10 + week * 7));
              const items = tasks.filter((task) => new Date(task.start) <= weekEnd && new Date(task.end) >= weekStart);
              return (
                <div key={week} className="play-week">
                  <strong>Week {week + 1}</strong>
                  <span>{fmt(weekStart)} to {fmt(weekEnd)}</span>
                  <div className="row">
                    {items.map((task) => <GlassBadge key={task.id} tone={task.milestone ? "rose" : "sapphire"}>{task.title}</GlassBadge>)}
                  </div>
                </div>
              );
            })}
          </div>
        </GlassCard>
      ) : null}
      {view === "table" ? (
        <GlassTable
          caption="Glassri 0.5 plan tasks"
          columns={["Task", "Owner", "Start", "End", "Progress"]}
          rows={tasks.map((task) => [task.milestone ? `◆ ${task.title}` : task.title, task.owner ?? "", fmt(task.start), fmt(task.end), task.milestone ? "Milestone" : `${Math.round((task.progress ?? 0) * 100)}%`])}
        />
      ) : null}
    </div>
  );
}

function ChartsSection() {
  const [variant, setVariant] = useState("line");
  const [gauge, setGauge] = useState(76);
  const [live, setLive] = useState<number[]>([42, 45, 44, 48, 52, 50, 55, 58, 56, 61]);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setLive((current) => {
        const last = current[current.length - 1] ?? 50;
        const next = Math.max(24, Math.min(92, Math.round(last + (Math.random() * 14 - 6))));
        return [...current.slice(-23), next];
      });
    }, 1100);
    return () => window.clearInterval(timer);
  }, [paused]);
  return (
    <div className="stack">
      <SectionHead title="Charts with depth" sub="Crosshair reading, heatmaps, radar, a live line, and a gauge. Data tables ride along where they help." badge="7 components" />
      <div className="grid grid--two">
        <GlassCard>
          <h3 className="card-title">Crosshair chart</h3>
          <p className="card-sub">Hover, tap, or arrow through the points. The readout snaps to the nearest value.</p>
          <GlassSegmentedControl label="Crosshair variant" value={variant} onChange={setVariant} options={[{ value: "line", label: "Line" }, { value: "bar", label: "Bar" }]} />
          <div style={{ marginTop: 16 }}>
            <GlassChartCrosshair
              key={variant}
              variant={variant === "bar" ? "bar" : "line"}
              label="Weekly qualified pipeline, thousands"
              data={[{ label: "W1", value: 42 }, { label: "W2", value: 51 }, { label: "W3", value: 47 }, { label: "W4", value: 63 }, { label: "W5", value: 71 }, { label: "W6", value: 68 }, { label: "W7", value: 84 }, { label: "W8", value: 92 }]}
              formatValue={(v) => `$${v}k`}
              showDataTable
            />
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="card-title">Live line</h3>
          <p className="card-sub">Fed by an interval every second or so. Pause it when the room needs quiet.</p>
          <GlassLiveLine points={live} label="Live demo requests per hour" formatValue={(v) => `${v}/hr`} paused={paused} onPausedChange={setPaused} showDataTable />
        </GlassCard>
      </div>
      <div className="grid grid--two">
        <GlassCard>
          <h3 className="card-title">Activity heatmap</h3>
          <p className="card-sub">Calls, emails, and meetings by weekday. Darker glass, busier day.</p>
          <GlassHeatmap
            label="Outreach activity by weekday"
            columns={["Mon", "Tue", "Wed", "Thu", "Fri"]}
            rows={[
              { label: "Calls", values: [4, 7, 6, 9, 5] },
              { label: "Emails", values: [9, 12, 8, 11, 7] },
              { label: "Meetings", values: [2, 4, 5, 3, 6] },
            ]}
            showValues
            showDataTable
          />
        </GlassCard>
        <GlassCard>
          <h3 className="card-title">Radar comparison</h3>
          <p className="card-sub">Two reps across the same five motions, one honest shape each.</p>
          <GlassRadarChart
            label="Rep skill radar"
            axes={["Discovery", "Proposal", "Negotiation", "Closing", "Follow up"]}
            series={[
              { label: "Sri", values: [88, 92, 76, 81, 95], tone: "champagne" },
              { label: "Team average", values: [72, 74, 70, 68, 79], tone: "sapphire" },
            ]}
            max={100}
            formatValue={(v) => `${v}`}
            showDataTable
          />
        </GlassCard>
      </div>
      <GlassCard>
        <h3 className="card-title">Quota gauge</h3>
        <p className="card-sub">Thresholds mark the road from warming up to champagne. Drag the slider and watch the needle cross them.</p>
        <div className="grid grid--two" style={{ alignItems: "center" }}>
          <GlassGauge
            value={gauge}
            min={0}
            max={100}
            label="Team quota"
            unit="%"
            thresholds={[{ value: 50, tone: "rose", label: "Warming up" }, { value: 75, tone: "sapphire", label: "On pace" }, { value: 100, tone: "champagne", label: "Quota" }]}
            showDataTable
          />
          <div className="stack" style={{ gap: 12 }}>
            <GlassSlider label="Quota percent" min={0} max={100} value={gauge} formatValue={(v) => `${v}%`} onChange={(e) => setGauge(Number(e.target.value))} />
            <GlassChartDataTable label="Quota thresholds" columns={["Threshold", "Percent"]} rows={[["Warming up", 50], ["On pace", 75], ["Quota", 100], ["Current", gauge]]} formatValue={(v) => `${v}%`} />
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function FormsSection() {
  const [seats, setSeats] = useState<number | null>(12);
  const [otp, setOtp] = useState("");
  const [otpStatus, setOtpStatus] = useState("Enter the six digit code. Completion announces itself.");
  const [email, setEmail] = useState("sri@example");
  const [strength, setStrength] = useState(64);
  const [pressed, setPressed] = useState<string[]>(["bold"]);
  const [toolStatus, setToolStatus] = useState("Overflow items live in the More menu. Arrow keys rove the toolbar.");
  const emailState = email.includes("@") && email.includes(".") ? "success" : email.length > 3 ? "warning" : "error";
  const toggleTool = (id: string, label: string) => {
    setPressed((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    setToolStatus(`${label} toggled.`);
  };
  const tools = [
    { id: "bold", label: "Bold", icon: "B" },
    { id: "italic", label: "Italic", icon: "I" },
    { id: "link", label: "Link", icon: "◎" },
    { id: "quote", label: "Quote", icon: "❝" },
    { id: "code", label: "Code", icon: "</>" },
    { id: "table", label: "Table", icon: "▦" },
    { id: "image", label: "Image", icon: "◇" },
    { id: "divider", label: "Divider", icon: "─" },
  ].map((tool) => ({ ...tool, pressed: pressed.includes(tool.id), onSelect: () => toggleTool(tool.id, tool.label) }));
  return (
    <div className="stack">
      <SectionHead title="Form depth" sub="Number fields with steppers, a real code field, meter zones, a toolbar that folds, and validation states." badge="5 components" />
      <div className="grid grid--two">
        <GlassCard>
          <h3 className="card-title">Number and code</h3>
          <div className="stack" style={{ gap: 16 }}>
            <GlassNumberField label="Team seats" value={seats} onChange={setSeats} min={1} max={100} suffix="seats" hint="Stepper, arrow keys, and typing all agree." />
            <GlassOtpField
              label="Verification code"
              length={6}
              value={otp}
              onChange={(next) => { setOtp(next); if (next.length < 6) setOtpStatus("Enter the six digit code. Completion announces itself."); }}
              onComplete={(code) => setOtpStatus(`Code ${code} complete. Welcome back.`)}
              hint="Paste works too."
            />
            <p className="card-sub play-status" role="status">{otpStatus}</p>
          </div>
        </GlassCard>
        <GlassCard>
          <h3 className="card-title">Validation, wrapped</h3>
          <p className="card-sub">GlassField wraps the existing GlassInput and wires label, message, and invalid state.</p>
          <GlassField
            label="Work email"
            required
            error={emailState === "error" ? "That email needs a second look." : undefined}
            warning={emailState === "warning" ? "Almost there. A domain ending would help." : undefined}
            success={emailState === "success" ? "That email reads clean." : undefined}
          >
            {({ id, describedBy, invalid, state }) => (
              <GlassInput
                id={id}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-describedby={describedBy}
                aria-invalid={invalid || undefined}
                className={glassFieldStateClass(state)}
                placeholder="you@example.com"
              />
            )}
          </GlassField>
          <div style={{ marginTop: 20 }}>
            <GlassMeter
              label="Password strength"
              value={strength}
              zones={[{ upTo: 40, tone: "rose", label: "Weak" }, { upTo: 75, tone: "sapphire", label: "Fair" }, { upTo: 100, tone: "emerald", label: "Strong" }]}
              formatValue={(v) => `${v}%`}
            />
            <div style={{ marginTop: 12 }}>
              <GlassSlider label="Strength" min={0} max={100} value={strength} formatValue={(v) => `${v}%`} onChange={(e) => setStrength(Number(e.target.value))} />
            </div>
          </div>
        </GlassCard>
      </div>
      <GlassCard>
        <h3 className="card-title">Toolbar with overflow</h3>
        <p className="card-sub">{toolStatus}</p>
        <GlassToolbar label="Formatting toolbar" items={tools} overflow="menu" maxVisible={4} />
      </GlassCard>
    </div>
  );
}

function PlaySection() {
  const [tagStatus, setTagStatus] = useState("Throw the tags. Tap one to select it.");
  const [stats, setStats] = useState({ revenue: 184500, clients: 1284, conversion: 38.6 });
  const [deck, setDeck] = useState(0);
  const [navStatus, setNavStatus] = useState("Hover or focus a label. Letters roll, meaning stays.");
  const cards = [
    { title: "Matte first", content: "Glass holds the light still so words stay in charge. Scroll inside this deck and watch the cards stack." },
    { title: "Champagne moments", content: "Gold marks the primary action, the featured tier, the key number. One moment per view is plenty." },
    { title: "Snap fit", content: "Grids reflow and fill width evenly at phone, tablet, and desktop. Nothing dangles, nothing crowds." },
    { title: "Quiet motion", content: "One spring language, transform and opacity only, reduced motion honored everywhere." },
  ];
  const rotated = cards.map((_, index) => cards[(index + deck) % cards.length]);
  return (
    <div className="stack">
      <SectionHead title="Play" sub="Gravity, odometers, a stacking deck, an elastic line, and letters that roll. Accents, never noise." badge="5 components" />
      <div className="grid grid--two">
        <GlassCard>
          <h3 className="card-title">Gravity tags</h3>
          <p className="card-sub" role="status">{tagStatus}</p>
          <GlassGravityTags
            label="Glassri themes, draggable tags"
            height={240}
            items={[
              { label: "Matte glass", tone: "champagne" },
              { label: "Voice", tone: "emerald" },
              { label: "Maps", tone: "sapphire" },
              { label: "Gantt", tone: "amethyst" },
              { label: "AI depth", tone: "rose" },
              { label: "Charts", tone: "neutral" },
              { label: "Recipes", tone: "champagne" },
            ]}
            onSelect={(tag) => setTagStatus(`Selected: ${tag.label}.`)}
          />
        </GlassCard>
        <div className="stack">
          <GlassCard>
            <h3 className="card-title">Number tickers</h3>
            <p className="card-sub">Odometer columns roll to the new value. Randomize and watch them settle.</p>
            <div className="play-tickers">
              <span><small>Revenue</small><GlassNumberTicker value={stats.revenue} prefix="$" label="Revenue" /></span>
              <span><small>Clients</small><GlassNumberTicker value={stats.clients} label="Clients" /></span>
              <span><small>Conversion</small><GlassNumberTicker value={stats.conversion} suffix="%" decimals={1} label="Conversion" /></span>
            </div>
            <GlassButton
              variant="gold"
              onClick={() => setStats({
                revenue: 120000 + Math.round(Math.random() * 160000),
                clients: 900 + Math.round(Math.random() * 900),
                conversion: Math.round((28 + Math.random() * 24) * 10) / 10,
              })}
            >
              <GlassLetterSwap text="Randomize stats" />
            </GlassButton>
          </GlassCard>
          <GlassCard>
            <h3 className="card-title">Letter swap nav</h3>
            <p className="card-sub" role="status">{navStatus}</p>
            <nav className="row" aria-label="Play demo">
              {["Overview", "Voice", "Maps", "Recipes"].map((label) => (
                <GlassButton key={label} variant="ghost" size="sm" onClick={() => setNavStatus(`${label} selected.`)} aria-label={label}>
                  <GlassLetterSwap text={label} />
                </GlassButton>
              ))}
            </nav>
            <div style={{ margin: "16px 0 8px" }}>
              <GlassElasticLine label="Elastic divider. Drag to pluck it." />
            </div>
            <p className="card-sub" style={{ margin: 0 }}>Pluck the line. It bends, springs home, and rests.</p>
          </GlassCard>
        </div>
      </div>
      <GlassCard>
        <div className="row" style={{ justifyContent: "space-between" }}>
          <div>
            <h3 className="card-title">Stacking cards</h3>
            <p className="card-sub" style={{ margin: 0 }}>Scroll inside the deck. Deal again to rotate the order.</p>
          </div>
          <GlassButton variant="gold" size="sm" onClick={() => setDeck((d) => d + 1)}>Deal the deck</GlassButton>
        </div>
        <div style={{ marginTop: 16 }}>
          <GlassStackingCards
            key={deck}
            label="Glassri principles deck"
            height={330}
            items={rotated.map((card, index) => ({
              id: `${deck}-${index}`,
              title: card.title,
              content: <p style={{ margin: 0, lineHeight: 1.65 }}>{card.content}</p>,
            }))}
          />
        </div>
      </GlassCard>
    </div>
  );
}

function RecipeFrame({ title, components, children }: { title: string; components: string; children: ReactNode }) {
  return (
    <GlassCard className="recipe-frame">
      <div className="recipe-frame__head">
        <h3 className="card-title" style={{ margin: 0 }}>{title}</h3>
        <span>{components}</span>
      </div>
      {children}
    </GlassCard>
  );
}

function RecipesSection() {
  const [authStatus, setAuthStatus] = useState("");
  const [digest, setDigest] = useState(true);
  const [region, setRegion] = useState("us");
  const [billing, setBilling] = useState("monthly");
  const [density, setDensity] = useState("calm");
  const [crmSearch, setCrmSearch] = useState("");
  const [agentStatus, setAgentStatus] = useState("Agent console ready.");
  const price = billing === "monthly" ? "$49" : "$470";
  return (
    <div className="stack">
      <SectionHead title="Recipes" sub="Five framed compositions built from existing components. Recipes add zero components to the count." badge="5 recipes" />
      <div className="grid grid--two">
        <RecipeFrame title="Auth form" components="GlassCard · GlassInput · GlassCheckbox · GlassButton · GlassDivider · GlassAlert">
          <div className="stack" style={{ gap: 12 }}>
            <GlassInput label="Email" type="email" placeholder="you@example.com" autoComplete="email" />
            <GlassInput label="Password" type="password" placeholder="Your password" autoComplete="current-password" />
            <GlassCheckbox title="Remember me" description="Stay signed in on this device." defaultChecked />
            <GlassButton variant="gold" onClick={() => setAuthStatus("Sign in requested. Verification code step would follow.")}>Sign in</GlassButton>
            <GlassDivider label="or" />
            <GlassButton variant="ghost" onClick={() => setAuthStatus("Passkey flow requested.")}>Continue with passkey</GlassButton>
            {authStatus ? <GlassAlert tone="success" title="Auth recipe" description={authStatus} onClose={() => setAuthStatus("")} /> : null}
          </div>
        </RecipeFrame>
        <RecipeFrame title="Settings form" components="GlassCard · GlassLensSwitch · GlassMorphSelect · GlassElasticSlider · GlassSegmentedControl · GlassHoldToConfirm">
          <div className="stack" style={{ gap: 16 }}>
            <GlassLensSwitch title="Weekly digest" description="One calm summary every Monday." checked={digest} onChange={setDigest} />
            <GlassMorphSelect label="Region" value={region} onChange={setRegion} options={[{ value: "us", label: "United States" }, { value: "eu", label: "Europe" }, { value: "apac", label: "Asia Pacific" }]} />
            <GlassElasticSlider label="Frost depth" defaultValue={62} formatValue={(v) => `${v}%`} />
            <GlassSegmentedControl label="Density" value={density} onChange={setDensity} options={[{ value: "calm", label: "Calm" }, { value: "compact", label: "Compact" }]} />
            <GlassHoldToConfirm label="Hold to delete workspace" doneLabel="Workspace deleted" onConfirm={() => setAgentStatus("Settings recipe confirmed a destructive action by hold.")} />
          </div>
        </RecipeFrame>
      </div>
      <RecipeFrame title="Pricing block" components="GlassSegmentedControl · GlassPricingCard · GlassBadge · GlassAccordion">
        <div className="stack" style={{ gap: 16 }}>
          <div className="row" style={{ justifyContent: "center" }}>
            <GlassSegmentedControl label="Billing period" value={billing} onChange={setBilling} options={[{ value: "monthly", label: "Monthly" }, { value: "yearly", label: "Yearly" }]} />
          </div>
          <div className="grid grid--pricing" style={{ paddingTop: 0 }}>
            <GlassPricingCard name="Salon" price="$0" description="For personal projects." features={["All 133 components", "MIT license"]} ctaLabel="Start free" />
            <GlassPricingCard name="Atelier" price={price} period={billing === "monthly" ? "/month" : "/year"} description="For client work." features={["All 133 components", "Voice, maps, gantt, AI depth", "Priority updates"]} ctaLabel="Choose Atelier" featured badge="Most loved" />
            <GlassPricingCard name="Vault" price={billing === "monthly" ? "$149" : "$1,430"} period={billing === "monthly" ? "/month" : "/year"} description="For teams." features={["Everything in Atelier", "Team seats"]} ctaLabel="Choose Vault" />
          </div>
          <GlassAccordion items={[{ title: "Can I switch billing periods?", content: "Yes. The segmented control above reprices the block in place, the same pattern a real checkout would use." }]} />
        </div>
      </RecipeFrame>
      <div className="grid grid--two">
        <RecipeFrame title="CRM header" components="GlassSearchMorph · GlassQuickActions · GlassAvatar · GlassMorphMenu · GlassBadge">
          <div className="stack" style={{ gap: 12 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong style={{ fontSize: 18 }}>Sales workspace</strong>
              <span className="row">
                <GlassBadge tone="rose">Q4 close week</GlassBadge>
                <GlassAvatar name="Sri Ramanan" status="online" />
              </span>
            </div>
            <GlassSearchMorph placeholder="Search customers or companies" value={crmSearch} onValueChange={setCrmSearch} onSubmit={(value) => setAgentStatus(value ? `CRM recipe searching for ${value}.` : "CRM recipe search cleared.")} />
            <GlassQuickActions actions={[
              { id: "deal", label: "New deal", icon: "＋", primary: true, onClick: () => setAgentStatus("CRM recipe opened a new deal draft.") },
              { id: "call", label: "Log call", icon: "☎", onClick: () => setAgentStatus("CRM recipe logged a call.") },
              { id: "export", label: "Export", icon: "↓", onClick: () => setAgentStatus("CRM recipe queued an export.") },
            ]} />
            <GlassMorphMenu label="Workspace actions" items={[
              { label: "Invite teammate", onSelect: () => setAgentStatus("CRM recipe opened invites.") },
              { label: "Manage stages", onSelect: () => setAgentStatus("CRM recipe opened stage settings.") },
            ]} />
          </div>
        </RecipeFrame>
        <RecipeFrame title="Agent console" components="GlassAgentStatus · GlassChatBubble · GlassToolCallCard · GlassCitationChip · GlassComposer">
          <div className="stack" style={{ gap: 12 }}>
            <GlassAgentStatus name="Research agent" status="working" detail="Reading the component audit" progress={72} />
            <GlassChatBubble role="assistant" name="Pavlova">The 0.5 set is wired: voice, gamification, maps, gantt, AI depth, charts, forms, and play.</GlassChatBubble>
            <GlassToolCallCard name="search_components" status="done" input="query: glass, limit: 133" output="133 matches, all matte, all accessible" duration="0.8s" />
            <div className="row">
              <GlassCitationChip index={1} label="llms.txt index" href="#play" />
              <GlassCitationChip index={2} label="Agent skill" href="#play" />
            </div>
            <p className="card-sub play-status" role="status" style={{ margin: 0 }}>{agentStatus}</p>
          </div>
        </RecipeFrame>
      </div>
    </div>
  );
}


function AuthTab({ direction }: { direction: string }) {
  const [notice, setNotice] = useState("Demo delegate wired. Any email works, password needs eight characters, reset code is 123456.");
  const [standalonePassword, setStandalonePassword] = useState("");
  const delegate = useMemo(() => createGlassDemoAuthDelegate({ latency: 700, code: "123456" }), []);
  return (
    <section className={`section stack section--from-${direction}`} id="auth" style={{ gap: 32 }}>
      <GlassAlert
        tone="info"
        title="The 0.6 auth set"
        description="Eight new components: wave header, auth shell, login card, social buttons, password field, auth tabs, divider, and success state. One hundred thirty-three in all, zero runtime dependencies."
      />
      <div className="stack">
        <SectionHead title="Login, the reel pattern" sub="Gradient waves over a curved glass sheet, underline fields, social tiles, and modes that morph in place. Try sign up, forgot password, and the verification code." badge="8 components" />
        <p className="card-sub" role="status" style={{ margin: 0 }}>{notice}</p>
        <div style={{ maxWidth: 440, marginInline: "auto", width: "100%" }}>
          <GlassLoginCard
            delegate={delegate}
            brand="◆ Glassri"
            onAuthenticated={(mode) => setNotice(`Authenticated through ${mode}. The delegate resolved, the card celebrated.`)}
          />
        </div>
      </div>
      <div className="stack">
        <SectionHead title="Split shell" sub="The story panel beside the form on desktop, stacked on mobile. Same card, same delegate, wider stage." badge="Split variant" />
        <GlassLoginCard
          delegate={delegate}
          variant="split"
          brand="◆ Glassri"
          providers={["google", "apple", "github"]}
          onAuthenticated={(mode) => setNotice(`Split shell authenticated through ${mode}.`)}
        />
      </div>
      <div className="grid grid--two">
        <GlassCard>
          <h2 className="card-title">Password field, standalone</h2>
          <p className="card-sub">Show and hide toggle, strength meter with four bars, error and hint wiring included.</p>
          <GlassPasswordField
            label="New password"
            value={standalonePassword}
            onChange={setStandalonePassword}
            strength
            autoComplete="new-password"
            hint="Twelve characters with mixed case, a digit, and a symbol earns Excellent."
          />
        </GlassCard>
        <GlassCard>
          <h2 className="card-title">Social buttons, wide</h2>
          <p className="card-sub">Tile layout for the card row, wide layout for a dedicated provider step.</p>
          <div className="stack">
            <GlassSocialButton provider="google" layout="wide" onClick={() => setNotice("Google picked. The delegate would open the provider flow here.")} />
            <GlassSocialButton provider="apple" layout="wide" onClick={() => setNotice("Apple picked. The delegate would open the provider flow here.")} />
            <GlassSocialButton provider="github" layout="wide" onClick={() => setNotice("GitHub picked. The delegate would open the provider flow here.")} />
          </div>
        </GlassCard>
      </div>
      <div className="stack">
        <SectionHead title="Centered shell" sub="The card floats over the ambient backdrop when the page itself carries the story." badge="Centered variant" />
        <GlassLoginCard delegate={delegate} variant="centered" providers={["google", "apple"]} />
      </div>
    </section>
  );
}

function PlayTab({ direction }: { direction: string }) {
  return (
    <section className={`section stack section--from-${direction}`} id="play" style={{ gap: 32 }}>
      <GlassAlert
        tone="info"
        title="The 0.5 families"
        description="Thirty-nine new components: voice, gamification, map chrome, gantt, AI thread depth, accessible charts, form depth, and play. One hundred thirty-three in all, zero runtime dependencies."
      />
      <VoiceSection />
      <GamificationSection />
      <MapSection />
      <GanttSection />
      <ChartsSection />
      <FormsSection />
      <PlaySection />
      <RecipesSection />
    </section>
  );
}

function AiDepthSection() {
  const [approval, setApproval] = useState<GlassApprovalStatus>("pending");
  const [approvalNote, setApprovalNote] = useState("Approve, edit, or reject. The card keeps the decision on record.");
  const [elicitStatus, setElicitStatus] = useState("Answer inline. Required fields validate before submit.");
  const [branch, setBranch] = useState(0);
  const [composer, setComposer] = useState("");
  const [composerModel, setComposerModel] = useState("Glassri One");
  const [composerStatus, setComposerStatus] = useState("Try a suggestion, type / for slash commands, or attach a file.");
  const [sampleAttachment, setSampleAttachment] = useState(true);
  const [slashPreview, setSlashPreview] = useState(false);
  const branches = [
    "Short version: matte glass gives hierarchy back, the reading layer stays calm, and champagne marks the one action that matters.",
    "Story version: flat interfaces shout at one volume. Glassri lowers the chrome, lifts the content, and lets light do the pointing.",
    "Numbers version: 133 components, ten tabs in this demo, zero runtime dependencies, one stylesheet.",
  ];
  return (
    <div className="stack">
      <SectionHead title="AI thread depth" sub="Reasoning you can unfold, approvals with a record, questions answered inline, branches, and a composer with reach." badge="8 components" />
      <GlassReasoningGroup
        title="How Pavlova reached the answer"
        duration="12s"
        status="done"
        defaultOpen
        steps={[
          { id: "r1", title: "Read the release notes", detail: "Waves D, E, and F: families, depth, and play.", status: "done", duration: "3s", toolCalls: [{ name: "read_index", status: "done", input: "llms.txt", output: "133 components indexed", duration: "0.6s" }] },
          { id: "r2", title: "Checked every new component renders", detail: "Voice, gamification, maps, gantt, charts, forms, play.", status: "done", duration: "6s", toolCalls: [{ name: "render_tabs", status: "done", input: "tabs: 10", output: "No console errors", duration: "2.1s" }] },
          { id: "r3", title: "Drafted the launch note", detail: "Reading first, glass second, champagne where it matters.", status: "done", duration: "3s" },
        ]}
      />
      <div className="grid grid--two">
        <div className="stack" style={{ gap: 12 }}>
          <GlassApprovalCard
            title="Send the launch note?"
            summary="Pavlova wants to email 1,284 clients about Glassri UI 0.5."
            detail={<span>Subject: Glass, cut like a jewel, now with voice and maps. Audience: all clients. Send time: now.</span>}
            status={approval}
            onApprove={() => { setApproval("approved"); setApprovalNote("Approved. The note is on its way, and the decision stays in the thread."); }}
            onEdit={() => { setApproval("edited"); setApprovalNote("Edited and sent. Your wording replaced the draft subject."); }}
            onReject={() => { setApproval("rejected"); setApprovalNote("Rejected. Nothing was sent."); }}
          />
          <p className="card-sub play-status" role="status">{approvalNote}</p>
          {approval !== "pending" ? (
            <div className="row"><GlassButton size="sm" variant="ghost" onClick={() => { setApproval("pending"); setApprovalNote("Reset. Approve, edit, or reject again."); }}>Reset approval</GlassButton></div>
          ) : null}
        </div>
        <div className="stack" style={{ gap: 12 }}>
          <GlassElicitationForm
            title="Before I draft the brief"
            description="Three quick answers, asked mid thread instead of blocking the run."
            fields={[
              { id: "audience", label: "Audience", type: "text", placeholder: "For example: design engineers", required: true },
              { id: "tone", label: "Tone", type: "select", options: [{ value: "calm", label: "Calm and direct" }, { value: "playful", label: "Playful" }, { value: "formal", label: "Formal" }] },
              { id: "includeNumbers", label: "Include component counts", type: "checkbox", defaultChecked: true },
            ]}
            submitLabel="Continue"
            onSubmit={(values: GlassElicitationValues) => setElicitStatus(`Received: audience ${String(values.audience)}, tone ${String(values.tone)}, counts ${values.includeNumbers ? "included" : "omitted"}. Drafting now.`)}
            onCancel={() => setElicitStatus("Skipped. Pavlova will draft with sensible defaults.")}
          />
          <p className="card-sub play-status" role="status">{elicitStatus}</p>
        </div>
      </div>
      <GlassCard>
        <h3 className="card-title">Branch picker</h3>
        <p className="card-sub">Three takes on the same answer. Step through them, the thread keeps its place.</p>
        <GlassChatBubble role="assistant" name="Pavlova">{branches[branch]}</GlassChatBubble>
        <div style={{ marginTop: 16 }}>
          <GlassBranchPicker index={branch} count={branches.length} onChange={setBranch} label="Answer variant" />
        </div>
        <div style={{ marginTop: 16 }}>
          <GlassSuggestionChips
            label="Follow up takes"
            suggestions={["Make it shorter", "Try a story opening", "Add the numbers"]}
            onSelect={(value) => {
              setBranch(value === "Make it shorter" ? 0 : value === "Try a story opening" ? 1 : 2);
              setComposerStatus(`Follow up picked: ${value}. The branch above switched.`);
            }}
          />
        </div>
      </GlassCard>
      <GlassCard>
        <h3 className="card-title">Composer</h3>
        <p className="card-sub" role="status">{composerStatus}</p>
        <GlassComposer
          value={composer}
          onChange={setComposer}
          placeholder="Ask anything. Type / for commands, drop files to attach"
          models={["Glassri One", "Glassri Deep", "Glassri Swift"]}
          model={composerModel}
          onModelChange={setComposerModel}
          suggestions={["Summarize the 0.5 release", "Draft a launch post", "Compare voice and map chrome"]}
          onSuggestion={(value) => { setComposer(value); setComposerStatus(`Suggestion loaded: ${value}. Press send when ready.`); }}
          slashCommands={[
            { command: "summarize", label: "Summarize", description: "Condense the thread", hint: "/summarize" },
            { command: "draft", label: "Draft", description: "Start a fresh draft", hint: "/draft" },
            { command: "search", label: "Search components", description: "Find a component by name", hint: "/search" },
            { command: "clear", label: "Clear", description: "Clear the composer", hint: "/clear" },
          ]}
          onSlashCommand={(command) => {
            setComposerStatus(`Slash command picked: /${command.command}.`);
            return command.command === "clear" ? "" : `${command.label}: `;
          }}
          onAttachmentsChange={(attachments) => setComposerStatus(attachments.length ? `${attachments.length} file${attachments.length === 1 ? "" : "s"} attached: ${attachments.map((a) => a.name).join(", ")}.` : "Attachments cleared.")}
          onAttachmentReject={(file, reason) => setComposerStatus(`Could not attach ${file.name}: ${reason}.`)}
          onSubmit={({ value, attachments }) => {
            if (!value.trim() && attachments.length === 0) { setComposerStatus("Write something or attach a file first."); return; }
            setComposerStatus(`Sent with ${composerModel}: ${value.trim() || "(attachment only)"}${attachments.length ? ` plus ${attachments.length} attachment${attachments.length === 1 ? "" : "s"}` : ""}.`);
            setComposer("");
          }}
        />
        <div className="row" style={{ marginTop: 16 }}>
          {sampleAttachment ? (
            <GlassAttachmentChip
              attachment={{ id: "sample", name: "glassri-0.5-launch-notes.pdf", size: 248000, status: "ready" }}
              onRemove={() => { setSampleAttachment(false); setComposerStatus("Sample attachment removed. Attach a real file above, or restore the sample."); }}
            />
          ) : (
            <GlassButton size="sm" variant="ghost" onClick={() => setSampleAttachment(true)}>Restore sample attachment</GlassButton>
          )}
          <GlassButton size="sm" variant="ghost" onClick={() => setSlashPreview((v) => !v)} aria-expanded={slashPreview}>
            {slashPreview ? "Hide slash menu" : "Preview slash menu"}
          </GlassButton>
        </div>
        {slashPreview ? (
          <div style={{ marginTop: 12, maxWidth: 420 }}>
            <GlassSlashMenu
              open
              label="Slash commands preview"
              commands={[
                { command: "summarize", label: "Summarize", description: "Condense the thread", hint: "/summarize" },
                { command: "draft", label: "Draft", description: "Start a fresh draft", hint: "/draft" },
                { command: "search", label: "Search components", description: "Find a component by name", hint: "/search" },
              ]}
              onSelect={(command) => { setComposer(`${command.label}: `); setSlashPreview(false); setComposerStatus(`Slash command picked: /${command.command}. The composer is primed.`); }}
            />
          </div>
        ) : null}
      </GlassCard>
    </div>
  );
}


function App() {
  const [tab, setTab] = useState("overview");
  const [side, setSide] = useState("overview");
  const [modal, setModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [otp, setOtp] = useState("");
  const [page, setPage] = useState(3);
  const [notifications, setNotifications] = useState(true);
  const [concierge, setConcierge] = useState(false);
  const [terms, setTerms] = useState(true);
  const [volume, setVolume] = useState(64);
  const [direction, setDirection] = useState<"left" | "right">("right");
  const [command, setCommand] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [alert, setAlert] = useState(true);
  const [view, setView] = useState("grid");
  const [finish, setFinish] = useState("matte");
  const [city, setCity] = useState("");
  const [step, setStep] = useState(1);
  const [date, setDate] = useState<Date | null>(new Date(2026, 11, 29));
  const [prompt, setPrompt] = useState("Draft a launch note for Glassri UI 0.6");
  const [model, setModel] = useState("Glassri One");
  const [deals, setDeals] = useState<GlassDeal[]>(INITIAL_DEALS);
  const [crmTasks, setCrmTasks] = useState<GlassTask[]>(INITIAL_TASKS);
  const [crmDay, setCrmDay] = useState<Date | null>(new Date(2026, 11, 30));
  const [crmQuery, setCrmQuery] = useState("");
  const [crmStage, setCrmStage] = useState("All");
  const [crmOwner, setCrmOwner] = useState("All owners");
  const [crmSort, setCrmSort] = useState("value");
  const [crmNotice, setCrmNotice] = useState("");
  const [liquidTab, setLiquidTab] = useState("home");
  const [sheet, setSheet] = useState(false);
  const [liquidNotice, setLiquidNotice] = useState("");
  const [appearance, setAppearance] = useState<GlassAppearance>({ look: "Clear Crystal", palette: "champagne", frost: 62, roundness: 22, material: "regular", solid: false });
  const [gem, setGem] = useState("");
  const [materialVars, setMaterialVars] = useState<GlassMaterialVars>({});
  const [frostTier, setFrostTier] = useState(false);
  const [backdropLum, setBackdropLum] = useState(55);
  const [messages, setMessages] = useState<Array<{ role: "user" | "assistant"; text: string }>>([
    { role: "user", text: "Give me the short version. Why glass, why now?" },
    {
      role: "assistant",
      text: "Interfaces feel flat because every surface shouts at the same volume. Matte glass gives hierarchy back: the reading layer stays calm, the action layer catches the light.",
    },
  ]);

  const changeTab = (next: string) => {
    setDirection(TAB_ORDER.indexOf(next) >= TAB_ORDER.indexOf(tab) ? "right" : "left");
    setTab(next);
  };

  const sendPrompt = () => {
    const text = prompt.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { role: "user", text },
      { role: "assistant", text: `On it. ${model} is drafting with the house rules in mind: reading first, glass second, champagne only where it matters.` },
    ]);
    setPrompt("");
  };

  const openPipeline = deals.reduce((sum, deal) => sum + deal.value, 0);
  const hotDeals = deals.filter((deal) => deal.hot);
  const visibleCustomers = useMemo(() => {
    const query = crmQuery.trim().toLowerCase();
    const filtered = CUSTOMERS.filter((customer) => {
      const matchesQuery = !query || `${customer.name} ${customer.company}`.toLowerCase().includes(query);
      const matchesStage = crmStage === "All" || customer.stage === crmStage;
      const matchesOwner = crmOwner === "All owners" || customer.owner === crmOwner;
      return matchesQuery && matchesStage && matchesOwner;
    });
    return [...filtered].sort((a, b) =>
      crmSort === "health" ? b.health - a.health : crmSort === "name" ? a.name.localeCompare(b.name) : b.lifetimeValue - a.lifetimeValue,
    );
  }, [crmQuery, crmStage, crmOwner, crmSort]);

  const moveDeal = (dealId: string, stageId: string) => {
    setDeals((current) => current.map((deal) => (deal.id === dealId ? { ...deal, stage: stageId } : deal)));
  };

  return (
    <div className={appearance.solid ? "glassri glassri-solid" : "glassri"}>
      <div className="backdrop" aria-hidden="true" />
      <div className="shell">
        <GlassShrinkNavbar
          brand="Glassri UI"
          mark="G"
          links={[
            { label: "Overview", href: "#overview", current: tab === "overview" },
            { label: "Controls", href: "#controls", current: tab === "controls" },
            { label: "Navigation", href: "#navigation", current: tab === "navigation" },
            { label: "Data", href: "#data", current: tab === "data" },
            { label: "Studio", href: "#studio", current: tab === "studio" },
            { label: "AI", href: "#ai", current: tab === "ai" },
            { label: "Liquid", href: "#liquid", current: tab === "liquid" },
            { label: "CRM", href: "#crm", current: tab === "crm" },
            { label: "Play", href: "#play", current: tab === "play" },
            { label: "Auth", href: "#auth", current: tab === "auth" },
          ]}
          actions={
            <>
              <GlassTooltip label="Notifications">
                <GlassIconButton label="Notifications" onClick={() => setToast(true)}>
                  ♪
                </GlassIconButton>
              </GlassTooltip>
              <GlassAvatar name="Sri Ramanan" status="online" />
            </>
          }
        />

        <header className="hero">
          <GlassBadge tone="emerald">Version 0.6 · MIT License</GlassBadge>
          <h1>
            Glass, cut like <em>a jewel.</em>
          </h1>
          <p>
            Glassri UI is a luxury glass component pack for React. Matte Liquid Glass surfaces, champagne accents,
            voice, gamification, maps, gantt timelines, AI depth, charts, forms, and play, with zero runtime
            dependencies. Reading first, glass second.
          </p>
          <div className="hero__actions">
            <GlassButton variant="gold" size="lg" onClick={() => setModal(true)}>
              Open the vault
            </GlassButton>
            <GlassButton size="lg" onClick={() => changeTab("controls")}>
              Explore components
            </GlassButton>
          </div>
          <div className="hero__meta">
            <GlassBadge>133 components</GlassBadge>
            <GlassBadge tone="sapphire">React 18+</GlassBadge>
            <GlassBadge tone="amethyst">TypeScript</GlassBadge>
            <GlassBadge tone="rose">Reduced motion ready</GlassBadge>
          </div>
        </header>

        <div className="tabs-row">
          <GlassTabs
            label="Showcase sections"
            value={tab}
            onChange={changeTab}
            items={[
              { value: "overview", label: "Overview", accent: TAB_ACCENTS.overview },
              { value: "controls", label: "Controls", accent: TAB_ACCENTS.controls },
              { value: "navigation", label: "Navigation", accent: TAB_ACCENTS.navigation },
              { value: "data", label: "Data", accent: TAB_ACCENTS.data },
              { value: "studio", label: "Studio", accent: TAB_ACCENTS.studio },
              { value: "ai", label: "AI", accent: TAB_ACCENTS.ai },
              { value: "liquid", label: "Liquid", accent: TAB_ACCENTS.liquid },
              { value: "crm", label: "CRM", accent: TAB_ACCENTS.crm },
              { value: "play", label: "Play", accent: TAB_ACCENTS.play },
              { value: "auth", label: "Auth", accent: TAB_ACCENTS.auth },
            ]}
          />
        </div>

        {tab === "overview" && (
          <section className={`section stack section--from-${direction}`} id="overview">
            <div className="dashboard">
              <GlassSidebar
                heading="Atelier"
                value={side}
                onChange={setSide}
                items={[
                  { value: "overview", label: "Overview", icon: "◆" },
                  { value: "portfolio", label: "Portfolio", icon: "◈", count: 12 },
                  { value: "clients", label: "Clients", icon: "◎", count: 64 },
                  { value: "calendar", label: "Calendar", icon: "▦" },
                  { value: "settings", label: "Settings", icon: "⚙" },
                ]}
              />
              <div className="stack">
                <div className="grid grid--stats">
                  <GlassStatCard label="Assets under glass" value="$4.28M" delta="▲ 12.4% this quarter" sparkline={[3, 4, 3.6, 5, 5.4, 6.2, 7]} />
                  <GlassStatCard label="Active clients" value="1,284" delta="▲ 8.1% this month" sparkline={[5, 5.2, 6, 5.8, 6.6, 7.1, 7.8]} />
                  <GlassStatCard label="Conversion" value="38.6%" delta="▼ 1.2% this week" trend="down" sparkline={[7, 6.6, 6.8, 6.1, 5.9, 5.6, 5.8]} />
                </div>
                <GlassCard>
                  <h2 className="card-title">The house rules</h2>
                  <p className="card-sub">
                    Matte surfaces with a soft inner light. Champagne for the moments that matter. Every control keeps a
                    visible focus ring, honors reduced motion, and stays readable when transparency is reduced.
                  </p>
                  <div className="row">
                    <GlassButton variant="gold">Primary action</GlassButton>
                    <GlassButton variant="emerald">Confirm</GlassButton>
                    <GlassButton>Glass</GlassButton>
                    <GlassButton variant="ghost">Ghost</GlassButton>
                    <GlassButton variant="danger">Remove</GlassButton>
                    <GlassButton loading>Saving</GlassButton>
                  </div>
                  <div style={{ margin: "20px 0" }}>
                    <GlassDivider label="Progress" />
                  </div>
                  <div className="stack">
                    <GlassProgress label="Collection launch" value={82} />
                    <GlassProgress label="Client onboarding" value={57} />
                  </div>
                </GlassCard>
              </div>
            </div>
          </section>
        )}

        {tab === "controls" && (
          <section className={`section grid grid--two section--from-${direction}`} id="controls">
            <GlassCard>
              <h2 className="card-title">Private client intake</h2>
              <p className="card-sub">Fields with labels, hints, and errors wired for assistive technology.</p>
              <div className="stack">
                <GlassSearch label="Search the collection" />
                <GlassInput label="Full name" placeholder="Sri Ramanan" />
                <GlassInput label="Email" type="email" placeholder="you@example.com" error="That email needs a second look." />
                <GlassSelect label="Membership tier" defaultValue="atelier">
                  <option value="atelier">Atelier</option>
                  <option value="salon">Salon</option>
                  <option value="vault">Vault</option>
                </GlassSelect>
                <GlassTextarea label="Notes for the concierge" placeholder="Tell us what you are building." hint="We reply within one business day." />
              </div>
            </GlassCard>
            <div className="stack">
              <GlassCard>
                <h2 className="card-title">Preferences</h2>
                <p className="card-sub">Switches, checkboxes, and sliders with springy, quiet motion.</p>
                <div className="stack">
                  <GlassSwitch title="Notifications" description="A gentle note when something moves." checked={notifications} onChange={setNotifications} />
                  <GlassSwitch title="Concierge mode" description="White glove handling on every request." checked={concierge} onChange={setConcierge} />
                  <GlassCheckbox title="Accept the house terms" description="One page, plain language." checked={terms} onChange={(e) => setTerms(e.target.checked)} />
                  <GlassSlider label="Ambience" value={volume} onChange={(e) => setVolume(Number(e.target.value))} formatValue={(v) => `${v}%`} />
                </div>
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Verify it is you</h2>
                <p className="card-sub">One-time code boxes with auto-advance, paste support, and arrow keys.</p>
                <GlassOTP value={otp} onChange={setOtp} />
                <p className="card-sub" style={{ marginTop: 16, marginBottom: 0 }}>
                  {otp.length === 4 ? "Code complete. Welcome back." : "Enter the four digit code we sent you."}
                </p>
              </GlassCard>
            </div>
          </section>
        )}

        {tab === "navigation" && (
          <section className={`section stack section--from-${direction}`} id="navigation">
            <GlassCard>
              <GlassBreadcrumb
                items={[{ label: "Home", href: "#" }, { label: "Atelier", href: "#" }, { label: "Glassri UI" }]}
              />
              <h2 className="card-title" style={{ marginTop: 20 }}>
                Wayfinding, polished
              </h2>
              <p className="card-sub">
                A floating navbar, a sidebar with counts, breadcrumbs, and pagination. Chrome stays quiet and
                the reading screen stays yours.
              </p>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <GlassPagination page={page} total={9} onChange={setPage} />
                <div className="row">
                  <GlassAvatar name="Pri Krish" status="online" />
                  <GlassAvatar name="Adam Chan" />
                  <GlassAvatar name="Rohit Banda" status="away" />
                  <GlassBadge tone="emerald">3 online</GlassBadge>
                </div>
              </div>
            </GlassCard>
            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Adaptive sidebar</h2>
                <p className="card-sub">Collapses to an icon rail with snap widths.</p>
                <GlassAdaptiveSidebar
                  heading="Workspace"
                  brand="Glassri"
                  value={side}
                  onChange={setSide}
                  items={[
                    { value: "overview", label: "Overview", icon: "⌂", count: 3 },
                    { value: "pipeline", label: "Pipeline", icon: "◆", count: 8 },
                    { value: "customers", label: "Customers", icon: "◎", count: 24 },
                  ]}
                />
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Liquid tab bar</h2>
                <p className="card-sub">Name pill expands on the active item, highlight stretches and snaps.</p>
                <GlassTabBar
                  value={side}
                  onChange={setSide}
                  items={[
                    { value: "overview", label: "Overview", icon: "⌂" },
                    { value: "pipeline", label: "Pipeline", icon: "◆", badge: 8 },
                    { value: "customers", label: "Customers", icon: "◎" },
                  ]}
                />
                <div style={{ marginTop: 20 }}>
                  <GlassSearchMorph placeholder="Search the workspace" />
                </div>
              </GlassCard>
            </div>
            <div className="grid grid--two">
              <GlassEmptyState
                icon="◇"
                title="The shelf is empty"
                description="Nothing lives here yet. Add your first piece and it will catch the light."
                action={<GlassButton variant="gold">Add a piece</GlassButton>}
              />
              <GlassCard>
                <h2 className="card-title">While it loads</h2>
                <p className="card-sub">Skeletons keep the layout calm and the spacing honest.</p>
                <div className="stack">
                  <div className="row">
                    <GlassSkeleton width={48} height={48} circle />
                    <div className="stack" style={{ flex: 1, gap: 8 }}>
                      <GlassSkeleton width="55%" height={16} />
                      <GlassSkeleton width="35%" height={13} />
                    </div>
                  </div>
                  <GlassSkeleton height={14} />
                  <GlassSkeleton width="82%" height={14} />
                  <GlassSkeleton width="64%" height={14} />
                </div>
              </GlassCard>
            </div>
          </section>
        )}

        {tab === "data" && (
          <section className={`section stack section--from-${direction}`} id="data">
            <GlassTable
              caption="Recent commissions"
              columns={["Client", "Piece", "Status", "Value"]}
              rows={[
                ["Pri Krish", "Bridgerton shower suite", <GlassBadge key="a" tone="emerald">Delivered</GlassBadge>, "$12,400"],
                ["Adam Chan", "HackerSquad stage kit", <GlassBadge key="b" tone="sapphire">In production</GlassBadge>, "$8,900"],
                ["Rohit Banda", "AI News glass refresh", <GlassBadge key="c" tone="amethyst">In review</GlassBadge>, "$5,250"],
                ["William Ruiz", "Workout app shell", <GlassBadge key="d">Queued</GlassBadge>, "$3,700"],
              ]}
            />
            <GlassAccordion
              items={[
                {
                  title: "What ships in the pack?",
                  content:
                    "133 React components in TypeScript, one stylesheet of design tokens, and this demo. Copy the source into your project or install the package and import what you need.",
                },
                {
                  title: "Does it need Tailwind?",
                  content:
                    "No. Glassri UI ships its own CSS with custom properties, so it drops into Next.js, Vite, or any React setup. Theme it by overriding the --glassri- variables.",
                },
                {
                  title: "How does accessibility hold up?",
                  content:
                    "Labels, roles, focus rings, keyboard support on tabs and the code boxes, plus reduced motion and reduced transparency handling built into the stylesheet.",
                },
              ]}
            />
          </section>
        )}

        
        {tab === "studio" && (
          <section className={`section stack section--from-${direction}`} id="studio">
            {alert && (
              <GlassAlert
                tone="success"
                title="Wave 2 is in the house"
                description="Thirteen new pieces: palette, menus, drawer, choices, feedback, pricing, and a calendar. Every one keyboard friendly."
                onClose={() => setAlert(false)}
              />
            )}
            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Overlays, on cue</h2>
                <p className="card-sub">Open each one. Escape closes, focus stays visible, the glass stays matte.</p>
                <div className="row">
                  <GlassButton variant="gold" onClick={() => setCommand(true)}>
                    Command palette ⌘K
                  </GlassButton>
                  <GlassButton onClick={() => setDrawer(true)}>Open drawer</GlassButton>
                  <GlassDropdownMenu
                    label="Actions"
                    items={[
                      { label: "Duplicate piece", icon: "◈", shortcut: "⌘D" },
                      { label: "Share with client", icon: "◎", shortcut: "⌘S" },
                      { label: "Archive", icon: "▦" },
                      { label: "Delete", icon: "✕", danger: true },
                    ]}
                  />
                  <GlassPopover trigger="Why matte wins" title="Why matte wins">
                    Glossy glass fights the text under it. Matte glass holds the light still, so the words stay in charge.
                  </GlassPopover>
                </div>
                <div style={{ margin: "20px 0" }}>
                  <GlassDivider label="Loading states" />
                </div>
                <div className="row" style={{ gap: 20 }}>
                  <span className="row" style={{ gap: 8 }}>
                    <GlassSpinner size="sm" /> <span className="card-sub" style={{ margin: 0 }}>Small</span>
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    <GlassSpinner /> <span className="card-sub" style={{ margin: 0 }}>Polishing</span>
                  </span>
                  <span className="row" style={{ gap: 8 }}>
                    <GlassSpinner size="lg" /> <span className="card-sub" style={{ margin: 0 }}>Large</span>
                  </span>
                </div>
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Choices, refined</h2>
                <p className="card-sub">A sliding segmented control, radio cards in miniature, and a combobox that filters as you type.</p>
                <div className="stack">
                  <GlassSegmentedControl
                    label="Gallery view"
                    value={view}
                    onChange={setView}
                    options={[
                      { value: "grid", label: "Grid" },
                      { value: "list", label: "List" },
                      { value: "vault", label: "Vault" },
                    ]}
                  />
                  <GlassRadioGroup
                    label="Glass finish"
                    value={finish}
                    onChange={setFinish}
                    options={[
                      { value: "matte", label: "Matte", description: "The house default. Calm under text." },
                      { value: "frosted", label: "Frosted", description: "A touch more blur for busy backdrops." },
                      { value: "clear", label: "Clear", description: "For hero moments with quiet imagery." },
                    ]}
                  />
                  <GlassCombobox
                    label="Client city"
                    value={city}
                    onChange={setCity}
                    placeholder="Try San, New, or Aus"
                    options={["San Jose", "San Francisco", "New York", "Austin", "Seattle", "Chicago", "Houston", "Los Angeles"]}
                  />
                </div>
              </GlassCard>
            </div>
            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">The commission path</h2>
                <p className="card-sub">A stepper that keeps the journey legible at a glance. Tap a step to move.</p>
                <GlassStepper steps={["Brief", "Design", "Build", "Launch"]} current={step} onChange={setStep} />
                <div style={{ margin: "20px 0" }}>
                  <GlassDivider label="Recent movement" />
                </div>
                <GlassTimeline
                  items={[
                    { title: "Glassri UI 0.5 scoped", description: "Voice, gamification, maps, gantt, AI depth, charts, forms, and play. 39 new components.", time: "Tonight", tone: "champagne" },
                    { title: "Chrome kept quiet", description: "Floating bars retired. The reading screen stays yours.", time: "Earlier", tone: "rose" },
                    { title: "First 28 shipped locally", description: "Matte surfaces, champagne accents, zero dependencies.", time: "Dec 29", tone: "emerald" },
                  ]}
                />
              </GlassCard>
              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Book the fitting</h2>
                  <p className="card-sub">A calendar grid with month navigation and a champagne selected day.</p>
                  <GlassDatePicker label="Fitting date" value={date} onChange={setDate} />
                </GlassCard>
              </div>
            </div>
            <div className="grid grid--pricing">
              <GlassPricingCard
                name="Salon"
                price="$0"
                description="For personal projects and first pieces."
                features={["All 133 components", "MIT license", "Light and dark themes"]}
                ctaLabel="Start free"
              />
              <GlassPricingCard
                name="Atelier"
                price="$49"
                description="For client work that needs the full house treatment."
                features={["All 133 components", "AI and CRM sets", "Priority updates", "Client project rights"]}
                ctaLabel="Choose Atelier"
                featured
                badge="Most loved"
              />
              <GlassPricingCard
                name="Vault"
                price="$149"
                description="For teams shipping glass across every surface."
                features={["Everything in Atelier", "Team seats", "Design tokens pack", "Direct support"]}
                ctaLabel="Choose Vault"
              />
            </div>
          </section>
        )}

        {tab === "ai" && (
          <section className={`section stack section--from-${direction}`} id="ai">
            <GlassAlert
              tone="info"
              title="The AI set, with depth"
              description="The original seven agent pieces, prompt, chat, typing, status, tool calls, citations, and streaming text, plus reasoning groups, approvals, elicitation, branches, and the composer below."
            />
            <div className="grid grid--ai">
              <GlassCard>
                <h2 className="card-title">Conversation, in glass</h2>
                <p className="card-sub">Send a prompt and watch the thread grow. Enter sends, Shift Enter breaks the line.</p>
                <div className="stack" style={{ gap: 20 }}>
                  {messages.map((message, index) => (
                    <GlassChatBubble key={index} role={message.role} name={message.role === "user" ? "Sri" : "Pavlova"} time={index === 0 ? "11:32 PM" : undefined}>
                      {message.text}
                    </GlassChatBubble>
                  ))}
                  <div className="row" style={{ alignItems: "flex-start" }}>
                    <span className="glassri-chat__avatar" aria-hidden="true">✦</span>
                    <GlassTypingIndicator />
                  </div>
                  <GlassPromptInput
                    value={prompt}
                    onChange={setPrompt}
                    onSubmit={sendPrompt}
                    models={["Glassri One", "Glassri Deep", "Glassri Swift"]}
                    model={model}
                    onModelChange={setModel}
                    placeholder="Ask for a launch note, a summary, a plan"
                  />
                </div>
              </GlassCard>
              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Agents at work</h2>
                  <p className="card-sub">Status you can read from across the room.</p>
                  <div className="stack" style={{ gap: 12 }}>
                    <GlassAgentStatus name="Research agent" status="working" detail="Reading the component audit" progress={72} />
                    <GlassAgentStatus name="Design agent" status="thinking" detail="Balancing champagne against rose" />
                    <GlassAgentStatus name="Build agent" status="done" detail="133 components compiled clean" progress={100} />
                  </div>
                </GlassCard>
                <GlassCard>
                  <h2 className="card-title">Tool calls, shown honestly</h2>
                  <p className="card-sub">What ran, with what input, and what came back.</p>
                  <div className="stack" style={{ gap: 12 }}>
                    <GlassToolCallCard name="search_components" status="done" input="query: glass, limit: 133" output="133 matches, all matte, all accessible" duration="0.8s" />
                    <GlassToolCallCard name="render_screenshots" status="running" input="tabs: 10, widths: desktop, tablet, mobile" />
                  </div>
                  <div style={{ margin: "20px 0" }}>
                    <GlassDivider label="Sources" />
                  </div>
                  <div className="row">
                    <GlassCitationChip index={1} label="Design tokens" href="#ai" />
                    <GlassCitationChip index={2} label="Accessibility audit" href="#ai" />
                    <GlassCitationChip index={3} label="Release notes" href="#ai" />
                  </div>
                </GlassCard>
                <GlassAgentPanel
                  title="Agent panel"
                  agents={[
                    { id: "research", name: "Research agent", status: "working", detail: "Reading the audit", icon: "✦" },
                    { id: "design", name: "Design agent", status: "thinking", detail: "Balancing champagne", icon: "◆" },
                  ]}
                  automations={[{ id: "brief", name: "Morning brief", detail: "Weekdays at 6 AM", enabled: true }]}
                  call={{ name: "Pri Krish", detail: "Workspace review", durationLabel: "04:12", onEndCall: () => setToast(true) }}
                />
                <GlassCard>
                  <h2 className="card-title">Streaming, with a caret</h2>
                  <p className="card-sub">Text arrives like it is being cut live, then rests.</p>
                  <p style={{ margin: 0, fontSize: 16 }}>
                    <GlassStreamingText text="Glassri UI 0.6 ships 133 components. Voice, gamification, maps, gantt, AI depth, accessible charts, form depth, and play join the Liquid material set, and every surface stays readable." />
                  </p>
                </GlassCard>
              </div>
            </div>
            <AiDepthSection />
          </section>
        )}


        {tab === "liquid" && (
          <section className={`section stack section--from-${direction}`} id="liquid">
            <GlassRefractionDefs />
            <GlassAlert
              tone="info"
              title="The Liquid release"
              description="Rim refraction, named materials, adaptive tint, lensing thumbs, morphing overlays, confirm patterns, and product surfaces. One hundred twenty-five components, zero runtime dependencies."
            />

            <div className="liquid-stage">
              <div className="liquid-stage__art" aria-hidden="true" />
              <div className="liquid-stage__row">
                <GlassRefractSurface className="liquid-hero" radius={28} strength={24} tier={frostTier ? "frost" : undefined}>
                  <GlassBadge tone="emerald">Rim refraction</GlassBadge>
                  <h2 className="card-title" style={{ marginTop: 12 }}>Light bends at the edge. Words stay calm.</h2>
                  <p className="card-sub" style={{ marginBottom: 0 }}>
                    A displacement map warps the backdrop at the rim while the center stays neutral and readable.
                    Safari and Firefox take the frost tier automatically.
                  </p>
                </GlassRefractSurface>
                <div className="stack" style={{ gap: 12 }}>
                  <GlassRefractSurface className="liquid-chip" radius={999} strength={18} tier={frostTier ? "frost" : undefined}>
                    <strong>Refraction pill</strong>
                  </GlassRefractSurface>
                  <GlassRefractSurface className="liquid-chip" radius={20} strength={16} look="frost-veil" tier={frostTier ? "frost" : undefined}>
                    <strong>Frost Veil</strong>
                  </GlassRefractSurface>
                  <GlassRefractSurface className="liquid-chip" radius={20} strength={16} look="prism-warp" tier={frostTier ? "frost" : undefined}>
                    <strong>Prism Warp</strong>
                  </GlassRefractSurface>
                  <GlassSwitch
                    title="Force frost tier"
                    description="Preview the Safari and Firefox fallback."
                    checked={frostTier}
                    onChange={setFrostTier}
                  />
                </div>
              </div>
            </div>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Lensing controls</h2>
                <p className="card-sub">Press and drag. Thumbs swell into clear lenses and spring home.</p>
                <div className="stack" style={{ gap: 16 }}>
                  <GlassLensSwitch title="Champagne accents" description="Gold for the moments that matter." defaultChecked />
                  <GlassLensSlider label="Frost depth" defaultValue={62} formatValue={(v) => `${v}%`} />
                  <GlassLensSegmented
                    label="Pipeline view"
                    options={[
                      { value: "board", label: "Board" },
                      { value: "list", label: "List" },
                      { value: "chart", label: "Chart" },
                    ]}
                    defaultValue="board"
                  />
                  <GlassElasticSlider label="Elastic volume" defaultValue={40} formatValue={(v) => `${v}%`} />
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="card-title">Morphing overlays</h2>
                <p className="card-sub">Menus grow out of their trigger and fold back in. Escape always works.</p>
                <div className="row" style={{ alignItems: "flex-start", minHeight: 190 }}>
                  <GlassMorphMenu
                    label="Deal actions"
                    items={[
                      { label: "Advance stage", shortcut: "A", onSelect: () => setLiquidNotice("Deal advanced a stage.") },
                      { label: "Assign owner", shortcut: "O", onSelect: () => setLiquidNotice("Owner picker opened.") },
                      { label: "Archive deal", danger: true, onSelect: () => setLiquidNotice("Deal archived.") },
                    ]}
                  />
                  <GlassMorphSelect
                    label="Stage"
                    options={[
                      { value: "qualification", label: "Qualification" },
                      { value: "proposal", label: "Proposal" },
                      { value: "negotiation", label: "Negotiation" },
                      { value: "closing", label: "Closing" },
                    ]}
                    defaultValue="proposal"
                    onChange={(value) => setLiquidNotice(`Stage set to ${value}.`)}
                  />
                  <GlassSearchMorph placeholder="Search deals" onSubmit={(value) => setLiquidNotice(value ? `Searching for ${value}.` : "Search cleared.")} />
                </div>
                {liquidNotice ? <GlassBadge tone="emerald">{liquidNotice}</GlassBadge> : null}
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Confirm with intent</h2>
                <p className="card-sub">Destructive and high value actions earn a deliberate gesture, keyboard included.</p>
                <div className="stack" style={{ gap: 16 }}>
                  <GlassHoldToConfirm label="Hold to delete deal" doneLabel="Deal deleted" onConfirm={() => setLiquidNotice("Hold confirmed. Deal deleted.")} />
                  <GlassSlideToConfirm label="Slide to send invoice" doneLabel="Invoice sent" onConfirm={() => setLiquidNotice("Slide confirmed. Invoice sent.")} />
                  <div className="row">
                    <GlassCopyPill text="glassri-ui@0.5.0" label="Copy install tag" onCopy={() => setLiquidNotice("Install tag copied.")} />
                    <GlassMergeButton
                      label="Deploy workspace"
                      workingLabel="Deploying"
                      doneLabel="Deployed"
                      onAction={() => new Promise((resolve) => window.setTimeout(resolve, 1100))}
                    />
                  </div>
                  <div style={{ paddingTop: 32 }}>
                    <GlassShareBloom
                      actions={[
                        { label: "Copy link", icon: "⧉", onSelect: () => setLiquidNotice("Link copied.") },
                        { label: "Email", icon: "✉", onSelect: () => setLiquidNotice("Email draft opened.") },
                        { label: "Message", icon: "✦", onSelect: () => setLiquidNotice("Message draft opened.") },
                      ]}
                    />
                  </div>
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="card-title">Adaptive tint and ink</h2>
                <p className="card-sub">Drag the backdrop luminance. Tint density and ink tone hold 4.5 to 1 contrast.</p>
                <GlassSlider label="Backdrop luminance" min={0} max={100} value={backdropLum} formatValue={(v) => `${v}%`} onChange={(e) => setBackdropLum(Number(e.target.value))} />
                <div
                  className="liquid-adaptive-stage"
                  style={{ background: `linear-gradient(140deg, hsl(42 60% ${8 + backdropLum * 0.8}%), hsl(210 55% ${6 + backdropLum * 0.75}%))` }}
                >
                  <GlassAdaptiveSurface className="liquid-adaptive-card" backdropLuminance={backdropLum / 100}>
                    <strong>Readable over anything</strong>
                    <span>Photos, charts, busy boards. The surface solves its own tint.</span>
                  </GlassAdaptiveSurface>
                </div>
                <div className="row" style={{ marginTop: 16 }}>
                  <span className="glassri-surface glassri-material-regular liquid-material-chip">Regular material</span>
                  <span className="glassri-surface glassri-material-clear liquid-material-chip">Clear, dimmed</span>
                  <span className="glassri-surface glassri-elev-5 glassri-rim glassri-noise liquid-material-chip">Elevation 5, rim, noise</span>
                </div>
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Material dials</h2>
                <p className="card-sub">Refraction, depth, dispersion, and frost, driving CSS variables live. Dispersion ships at zero, matte first.</p>
                <GlassMaterialDials onChange={(_values, vars) => setMaterialVars(vars)} />
                <div className="liquid-dial-preview" style={materialVars as CSSProperties}>
                  <strong>Preview surface</strong>
                  <span>Variables apply to any target you choose.</span>
                </div>
              </GlassCard>

              <GlassCard>
                <h2 className="card-title">Appearance, materials, solid tier</h2>
                <p className="card-sub">Named looks, regular and clear materials, gemstone themes, and the solid surfaces toggle.</p>
                <div className={gem}>
                  <GlassAppearanceSwitcher value={appearance} onChange={setAppearance} />
                </div>
                <div className="row" style={{ marginTop: 16 }} role="radiogroup" aria-label="Gemstone theme">
                  <GlassButton variant={gem === "" ? "gold" : "ghost"} size="sm" onClick={() => setGem("")}>Champagne</GlassButton>
                  {GLASSRI_GEM_THEMES.map((theme) => (
                    <GlassButton key={theme.className} variant={gem === theme.className ? "gold" : "ghost"} size="sm" onClick={() => setGem(theme.className)}>
                      {theme.name}
                    </GlassButton>
                  ))}
                </div>
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Adaptive sidebar</h2>
                  <p className="card-sub">Snaps between full width and icon rail. Badges become dots.</p>
                  <GlassAdaptiveSidebar
                    heading="Workspace"
                    brand="Glassri"
                    value={liquidTab}
                    onChange={setLiquidTab}
                    items={[
                      { value: "home", label: "Home", icon: "⌂", count: 3 },
                      { value: "pipeline", label: "Pipeline", icon: "◆", count: 8 },
                      { value: "customers", label: "Customers", icon: "◎", count: 24 },
                      { value: "reports", label: "Reports", icon: "▦" },
                    ]}
                  />
                </GlassCard>
                <GlassCard>
                  <h2 className="card-title">Liquid tab bar</h2>
                  <p className="card-sub">The active name pill expands. The highlight stretches, then snaps home.</p>
                  <GlassTabBar
                    value={liquidTab}
                    onChange={setLiquidTab}
                    items={[
                      { value: "home", label: "Home", icon: "⌂" },
                      { value: "pipeline", label: "Pipeline", icon: "◆", badge: 8 },
                      { value: "customers", label: "Customers", icon: "◎" },
                      { value: "reports", label: "Reports", icon: "▦" },
                    ]}
                  />
                </GlassCard>
              </div>

              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Scroll edge fade</h2>
                  <p className="card-sub">Content dissolves under the glass edge. Scroll inside the list.</p>
                  <GlassScrollEdge label="Activity, scrollable" height={230}>
                    <div className="stack" style={{ gap: 8, padding: 4 }}>
                      {["Meridian Bank moved to Proposal", "Helios Health opened the deck", "Orbit Fitness signed the packet", "Summit Legal requested terms", "Vantage Media booked a review", "Northwind Retail expanded locations", "Atlas Logistics renewed support", "Cedar and Co approved pricing", "Jordan Ellis replied to the thread", "Maya Chen joined the workspace"].map((line) => (
                        <div key={line} className="glassri-surface glassri-surface--soft liquid-scroll-row">{line}</div>
                      ))}
                    </div>
                  </GlassScrollEdge>
                </GlassCard>
                <GlassCard>
                  <h2 className="card-title">Sheet with detents</h2>
                  <p className="card-sub">Drag between 40, 70, and 100 percent. Flick to dismiss.</p>
                  <GlassButton variant="gold" onClick={() => setSheet(true)}>Open deal sheet</GlassButton>
                </GlassCard>
              </div>
            </div>

            <div className="grid grid--two">
              <GlassAgentPanel
                title="Agents"
                agents={[
                  { id: "research", name: "Research agent", status: "working", detail: "Reading the audit", icon: "✦" },
                  { id: "design", name: "Design agent", status: "thinking", detail: "Balancing champagne", icon: "◆" },
                  { id: "build", name: "Build agent", status: "done", detail: "133 components clean", icon: "◎" },
                ]}
                automations={[
                  { id: "brief", name: "Morning brief", detail: "Weekdays at 6 AM", enabled: true },
                  { id: "digest", name: "Pipeline digest", detail: "Fridays", enabled: false },
                ]}
                call={{ name: "Pri Krish", detail: "Workspace review", durationLabel: "04:12", onEndCall: () => setLiquidNotice("Call ended.") }}
              />
              <GlassCard>
                <h2 className="card-title">Container query snap fit</h2>
                <p className="card-sub">Cards read their slot width and adapt, in a sidebar, a grid, or a modal alike.</p>
                <div className="glassri-cq">
                  <div className="glassri-cq-card">
                    <div className="glassri-cq-card__head">
                      <span className="glassri-cq-card__title">Meridian Bank</span>
                      <GlassBadge tone="amethyst">Proposal</GlassBadge>
                    </div>
                    <span className="glassri-cq-card__meta">Private client dashboard suite · Owner Sri Ramanan</span>
                    <span className="glassri-cq-card__value">$210,000</span>
                    <span className="glassri-cq-card__actions">
                      <GlassButton size="sm" variant="gold">Advance</GlassButton>
                      <GlassButton size="sm" variant="ghost">Open</GlassButton>
                    </span>
                  </div>
                </div>
              </GlassCard>
            </div>


          </section>
        )}

        {tab === "crm" && (
          <section className={`section stack section--from-${direction}`} id="crm">
            <GlassAlert
              tone="warning"
              title="The CRM set"
              description="Sixteen sales workspace pieces: pipeline board, deal and customer cards, quota ring, revenue and segment charts, funnel, activity, tasks, calendar, agenda, invoices, filters, quick actions, and appearance."
            />
            <div className="row" style={{ justifyContent: "space-between" }}>
              <GlassQuickActions
                actions={[
                  { id: "new-deal", label: "New deal", icon: "＋", primary: true, onClick: () => setCrmNotice("New deal draft opened. The pipeline board below is ready for it.") },
                  { id: "log-call", label: "Log call", icon: "☎", onClick: () => setCrmNotice("Call logged against Cedar and Co. Activity feed updated in spirit.") },
                  { id: "schedule", label: "Schedule", icon: "◷", onClick: () => setCrmNotice("Scheduling opened for the selected day on the calendar.") },
                  { id: "export", label: "Export CSV", icon: "↓", onClick: () => setCrmNotice("Growth report queued for CSV export, segment revenue and win rate included.") },
                ]}
              />
              <GlassBadge tone="rose">Q4 close week</GlassBadge>
            </div>
            {crmNotice ? (
              <GlassAlert tone="success" title="Quick action" description={crmNotice} onClose={() => setCrmNotice("")} />
            ) : null}

            <div className="grid grid--crm-kpis">
              <GlassStatCard label="Money won this month" value="$184,500" delta="▲ 18.2% against November" sparkline={[4, 4.6, 5.1, 5, 6.2, 7, 8.1]} />
              <GlassStatCard label="Open pipeline" value={`$${openPipeline.toLocaleString("en-US")}`} delta="▲ 8 live deals across 4 stages" sparkline={[5, 5.4, 6, 6.8, 6.5, 7.4, 8]} />
              <GlassStatCard label="Win rate" value="41%" delta="▲ 3 points this quarter" sparkline={[3.4, 3.6, 3.5, 3.8, 4, 4.05, 4.1]} />
              <GlassCard className="crm-quota-card">
                <GlassQuotaRing percent={76} label="Team quota" detail="$684k of $900k" />
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <GlassStreakCard streak={12} title="Follow up streak" unit="days" week={STREAK_WEEK} nextMilestone={14} milestoneLabel="Two week streak badge at 14 days" />
              <GlassLeaderboard entries={LEADERBOARD} title="Pipeline points" unit="pts" />
            </div>

            <div className="grid grid--crm-charts">
              <GlassCard>
                <h2 className="card-title">Revenue, month by month</h2>
                <p className="card-sub">Area and line over 6 or 12 months, dashed monthly average, hover any point for its value. Toggle to the data table for the same numbers in rows.</p>
                <GlassChartA11y label="Revenue by month" data={REVENUE} summary="Revenue grows from $42,000 in January to $96,000 in December, with small dips in March, June, and September." formatValue={(v) => `$${v.toLocaleString("en-US")}`}>
                  <GlassRevenueChart data={REVENUE} label="Revenue by month" />
                </GlassChartA11y>
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Stage mix</h2>
                <p className="card-sub">Where open pipeline value sits right now, by stage.</p>
                <GlassDonutChart
                  label="Pipeline stage mix"
                  centerLabel="Open pipeline"
                  data={CRM_STAGES.map((stage) => ({
                    label: stage.label,
                    tone: stage.tone,
                    value: deals.filter((deal) => deal.stage === stage.id).reduce((sum, deal) => sum + deal.value, 0),
                  }))}
                />
              </GlassCard>
            </div>

            <GlassCard>
              <h2 className="card-title">Pipeline board</h2>
              <p className="card-sub">Drag a deal to its next stage, or use the Back and Advance buttons on each card. Totals follow the cards.</p>
              <GlassPipelineBoard stages={CRM_STAGES} deals={deals} onMove={moveDeal} label="Glassri sales pipeline board" />
            </GlassCard>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Hot deals</h2>
                <p className="card-sub">The three deals closest to the light this week.</p>
                <div className="stack" style={{ gap: 12 }}>
                  {hotDeals.map((deal) => (
                    <GlassDealCard key={deal.id} deal={deal} stageLabel={CRM_STAGES.find((stage) => stage.id === deal.stage)?.label} />
                  ))}
                </div>
              </GlassCard>
              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Pipeline funnel</h2>
                  <p className="card-sub">Cumulative value reaching each stage, with conversion from the stage before.</p>
                  <GlassFunnelChart
                    label="Pipeline funnel by value"
                    data={CRM_STAGES.map((stage, stageIndex) => ({
                      label: stage.label,
                      tone: stage.tone,
                      value: deals
                        .filter((deal) => CRM_STAGES.findIndex((item) => item.id === deal.stage) >= stageIndex)
                        .reduce((sum, deal) => sum + deal.value, 0),
                    }))}
                  />
                </GlassCard>
                <GlassCard>
                  <h2 className="card-title">Segment revenue</h2>
                  <p className="card-sub">Closed revenue by segment this quarter.</p>
                  <GlassBarChart
                    label="Segment revenue this quarter"
                    data={[
                      { label: "Finance", value: 312000, tone: "champagne" },
                      { label: "Health", value: 228000, tone: "emerald" },
                      { label: "Retail", value: 174000, tone: "sapphire" },
                      { label: "Media", value: 196000, tone: "amethyst" },
                      { label: "Legal", value: 141000, tone: "rose" },
                    ]}
                  />
                </GlassCard>
              </div>
            </div>

            <div className="stack">
              <GlassFilterBar
                query={crmQuery}
                onQueryChange={setCrmQuery}
                stages={CRM_STAGES.map((stage) => stage.label)}
                stage={crmStage}
                onStageChange={setCrmStage}
                owners={["Sri Ramanan", "Pri Krish", "Adam Chan", "Rohit Banda", "William Ruiz"]}
                owner={crmOwner}
                onOwnerChange={setCrmOwner}
                sort={crmSort}
                sortOptions={[
                  { value: "value", label: "Sort: lifetime value" },
                  { value: "health", label: "Sort: health" },
                  { value: "name", label: "Sort: name" },
                ]}
                onSortChange={setCrmSort}
                onClear={() => { setCrmQuery(""); setCrmStage("All"); setCrmOwner("All owners"); setCrmSort("value"); }}
                placeholder="Search customers or companies"
              />
              <p className="card-sub" style={{ margin: 0 }} role="status">
                {visibleCustomers.length} of {CUSTOMERS.length} customers shown.
              </p>
              {visibleCustomers.length > 0 ? (
                <div className="grid grid--crm-customers">
                  {visibleCustomers.map((customer) => (
                    <GlassCustomerCard
                      key={customer.company}
                      name={customer.name}
                      company={customer.company}
                      stage={customer.stage}
                      stageTone={customer.stageTone}
                      lifetimeValue={customer.lifetimeValue}
                      lastActivity={customer.lastActivity}
                      health={customer.health}
                    />
                  ))}
                </div>
              ) : (
                <GlassEmptyState
                  icon="◎"
                  title="No customers match"
                  description="Loosen the search or clear the filters and the full book comes back."
                  action={<GlassButton variant="gold" onClick={() => { setCrmQuery(""); setCrmStage("All"); setCrmOwner("All owners"); }}>Clear filters</GlassButton>}
                />
              )}
            </div>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Recent activity</h2>
                <p className="card-sub">Calls, emails, meetings, and notes across the book.</p>
                <GlassActivityFeed
                  items={[
                    { id: "a1", kind: "call", title: "Call with Cedar and Co", detail: "Contract terms agreed in principle, redlines due Thursday.", time: "Today, 10:15 AM", actor: "Pri Krish" },
                    { id: "a2", kind: "deal", title: "Orbit Fitness moved to Closing", detail: "$92,000 member app shell, signing packet in prep.", time: "Today, 9:02 AM", actor: "William Ruiz" },
                    { id: "a3", kind: "email", title: "Proposal sent to Meridian Bank", detail: "Private client dashboard suite, $210,000 with phased rollout.", time: "Yesterday", actor: "Sri Ramanan" },
                    { id: "a4", kind: "meeting", title: "Vantage Media working session", detail: "Creator analytics scope locked, security review scheduled.", time: "Yesterday", actor: "Adam Chan" },
                    { id: "a5", kind: "note", title: "Helios Health discovery notes", detail: "Portal pain points mapped, champion identified in operations.", time: "Dec 27", actor: "Adam Chan" },
                  ]}
                />
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Tasks</h2>
                <p className="card-sub">Checklist with due dates, priority, and owners. Check one off.</p>
                <GlassTaskList
                  tasks={crmTasks}
                  onToggle={(taskId, done) =>
                    setCrmTasks((current) => current.map((task) => (task.id === taskId ? { ...task, done } : task)))
                  }
                />
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <GlassCard>
                <h2 className="card-title">Schedule</h2>
                <p className="card-sub">Month view with event dots. Arrow keys move the selected day.</p>
                <GlassCalendar
                  value={crmDay}
                  onChange={setCrmDay}
                  initialMonth={new Date(2026, 11, 1)}
                  label="Sales schedule calendar"
                  events={{ "2026-12-29": 3, "2026-12-30": 4, "2026-12-31": 1, "2027-01-05": 2, "2027-01-09": 2, "2027-01-14": 1, "2027-01-16": 1, "2027-01-22": 2, "2027-01-28": 1 }}
                />
              </GlassCard>
              <GlassCard>
                <h2 className="card-title">Agenda</h2>
                <p className="card-sub">
                  {crmDay
                    ? crmDay.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })
                    : "Pick a day"} in the sales workspace.
                </p>
                <GlassAgendaList
                  items={[
                    { id: "g1", time: "9:00 AM", duration: "30 min", kind: "meeting", title: "Pipeline standup", detail: "Hot deals first, then blockers by stage." },
                    { id: "g2", time: "10:15 AM", duration: "45 min", kind: "call", title: "Cedar and Co contract call", detail: "Pri Krish leads, terms and start date." },
                    { id: "g3", time: "1:00 PM", duration: "60 min", kind: "focus", title: "Meridian Bank proposal polish", detail: "Pricing page and phased rollout timeline." },
                    { id: "g4", time: "3:30 PM", duration: "30 min", kind: "task", title: "Orbit Fitness signing packet", detail: "William Ruiz to countersign and file." },
                  ]}
                />
              </GlassCard>
            </div>

            <div className="grid grid--two">
              <div className="stack">
                <GlassCard>
                  <h2 className="card-title">Invoices</h2>
                  <p className="card-sub">Paid, pending, and overdue at a glance.</p>
                  <div className="stack" style={{ gap: 12 }}>
                    <GlassInvoiceCard number="INV-2041" client="Orbit Fitness" amount={46000} status="pending" issuedDate="Dec 18" dueDate="Jan 9" />
                    <GlassInvoiceCard number="INV-2036" client="Summit Legal" amount={59000} status="paid" issuedDate="Dec 2" dueDate="Dec 20" />
                    <GlassInvoiceCard number="INV-2029" client="Northwind Retail" amount={21500} status="overdue" issuedDate="Nov 24" dueDate="Dec 24" />
                  </div>
                </GlassCard>
              </div>
              <GlassCard>
                <h2 className="card-title">Appearance</h2>
                <p className="card-sub">Named materials, regular and clear, gemstone themes, solid tier, frost, and roundness, live.</p>
                <div className={gem}>
                  <GlassAppearanceSwitcher value={appearance} onChange={setAppearance} />
                </div>
                <div className="row" style={{ marginTop: 16 }} role="radiogroup" aria-label="Gemstone theme">
                  <GlassButton variant={gem === "" ? "gold" : "ghost"} size="sm" onClick={() => setGem("")}>Champagne</GlassButton>
                  {GLASSRI_GEM_THEMES.map((theme) => (
                    <GlassButton key={theme.className} variant={gem === theme.className ? "gold" : "ghost"} size="sm" onClick={() => setGem(theme.className)}>
                      {theme.name}
                    </GlassButton>
                  ))}
                </div>
              </GlassCard>
            </div>
          </section>
        )}

{tab === "play" && <PlayTab direction={direction} />}
        {tab === "auth" && <AuthTab direction={direction} />}

        <footer className="footer">
          Glassri UI · Built by Sri · MIT License
          <br />
          Install with <code className="inline">npm install glassri-ui</code> and import{" "}
          <code className="inline">glassri-ui/glassri.css</code>
        </footer>
      </div>


      
      <GlassSheet open={sheet} onClose={() => setSheet(false)} title="Meridian Bank, deal detail">
        <div className="stack" style={{ gap: 12 }}>
          <p style={{ margin: 0, lineHeight: 1.65 }}>
            Private client dashboard suite. Proposal stage, 55 percent probability, close date Jan 28.
            Drag the sheet between detents, or flick it down to dismiss.
          </p>
          <GlassHoldToConfirm label="Hold to advance stage" doneLabel="Stage advanced" onConfirm={() => setLiquidNotice("Meridian Bank advanced.")} />
          <GlassButton variant="ghost" onClick={() => setSheet(false)}>Close sheet</GlassButton>
        </div>
      </GlassSheet>

      <GlassCommandPalette
        open={command}
        onClose={() => setCommand(false)}
        onSelect={(item) => {
          if (item.id === "studio") changeTab("studio");
          if (item.id === "ai") changeTab("ai");
          if (item.id === "crm") changeTab("crm");
          if (item.id === "liquid") changeTab("liquid");
          if (item.id === "play") changeTab("play");
          if (item.id === "vault") setModal(true);
          if (item.id === "drawer") setDrawer(true);
        }}
        items={[
          { id: "studio", label: "Go to Studio", hint: "Wave 2 components", icon: "◆", group: "Navigate" },
          { id: "ai", label: "Go to AI set", hint: "Prompt, chat, agents", icon: "✦", group: "Navigate" },
          { id: "liquid", label: "Go to Liquid", hint: "Refraction, lensing, morphs", icon: "◍", group: "Navigate" },
          { id: "crm", label: "Go to CRM workspace", hint: "Pipeline, revenue, customers", icon: "◆", group: "Navigate" },
          { id: "play", label: "Go to Play", hint: "Voice, maps, gantt, charts, recipes", icon: "✦", group: "Navigate" },
          { id: "vault", label: "Open the vault", hint: "License and pack details", icon: "◎", group: "Actions" },
          { id: "drawer", label: "Open the fitting drawer", hint: "Side sheet with actions", icon: "▦", group: "Actions" },
          { id: "price", label: "See pricing", hint: "Salon, Atelier, Vault", icon: "◈", group: "Studio" },
        ]}
      />

      <GlassDrawer
        open={drawer}
        title="The fitting room"
        onClose={() => setDrawer(false)}
        actions={
          <>
            <GlassButton variant="gold" onClick={() => setDrawer(false)}>
              Keep this finish
            </GlassButton>
            <GlassButton variant="ghost" onClick={() => setDrawer(false)}>
              Close
            </GlassButton>
          </>
        }
      >
        <p>
          A side sheet for detail work: settings, filters, a client brief. It slides from the edge, keeps the page
          behind it calm, and closes on Escape.
        </p>
        <GlassSwitch title="Champagne accents" description="Gold for the moments that matter." checked={notifications} onChange={setNotifications} />
        <GlassSlider label="Blur depth" value={volume} onChange={(e) => setVolume(Number(e.target.value))} formatValue={(v) => `${v}%`} />
        <GlassBadge tone="emerald">Drawer ready</GlassBadge>
      </GlassDrawer>

<GlassModal
        open={modal}
        title="Inside the vault"
        onClose={() => setModal(false)}
        actions={
          <>
            <GlassButton variant="ghost" onClick={() => setModal(false)}>
              Keep browsing
            </GlassButton>
            <GlassButton
              variant="gold"
              onClick={() => {
                setModal(false);
                setToast(true);
              }}
            >
              Claim the pack
            </GlassButton>
          </>
        }
      >
        Every component in Glassri UI is original, MIT licensed, and yours to use in personal and client work. The
        modal closes on Escape, on a backdrop click, and returns focus politely.
      </GlassModal>

      {toast && (
        <div className="glassri glassri-toast-stack">
          <GlassToast
            title="Glassri UI is yours"
            description="One hundred twenty-five components, one stylesheet, zero runtime dependencies."
            onClose={() => setToast(false)}
          />
        </div>
      )}
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
