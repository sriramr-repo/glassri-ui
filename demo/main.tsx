import { StrictMode, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import type { GlassDeal, GlassTask } from "../src";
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
};

const TAB_ORDER = ["overview", "controls", "navigation", "data", "studio", "ai", "liquid", "crm"];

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
  const [prompt, setPrompt] = useState("Draft a launch note for Glassri UI 0.4");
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
          <GlassBadge tone="emerald">Version 0.4 · MIT License</GlassBadge>
          <h1>
            Glass, cut like <em>a jewel.</em>
          </h1>
          <p>
            Glassri UI is a luxury glass component pack for React. Matte Liquid Glass surfaces, champagne accents,
            accessible controls, and zero runtime dependencies. Reading first, glass second.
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
            <GlassBadge>86 components</GlassBadge>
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
                  <div style={{ margin: "22px 0" }}>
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
              <h2 className="card-title" style={{ marginTop: 18 }}>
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
                <div style={{ marginTop: 18 }}>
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
                    <div className="stack" style={{ flex: 1, gap: 10 }}>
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
                    "Sixty-four React components in TypeScript, one stylesheet of design tokens, and this demo. Copy the source into your project or install the package and import what you need.",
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
                <div style={{ margin: "22px 0" }}>
                  <GlassDivider label="Loading states" />
                </div>
                <div className="row" style={{ gap: 22 }}>
                  <span className="row" style={{ gap: 10 }}>
                    <GlassSpinner size="sm" /> <span className="card-sub" style={{ margin: 0 }}>Small</span>
                  </span>
                  <span className="row" style={{ gap: 10 }}>
                    <GlassSpinner /> <span className="card-sub" style={{ margin: 0 }}>Polishing</span>
                  </span>
                  <span className="row" style={{ gap: 10 }}>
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
                <div style={{ margin: "24px 0" }}>
                  <GlassDivider label="Recent movement" />
                </div>
                <GlassTimeline
                  items={[
                    { title: "Glassri UI 0.4 scoped", description: "The Liquid release, 22 new components.", time: "Tonight", tone: "champagne" },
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
                features={["All 86 components", "MIT license", "Light and dark themes"]}
                ctaLabel="Start free"
              />
              <GlassPricingCard
                name="Atelier"
                price="$49"
                description="For client work that needs the full house treatment."
                features={["All 86 components", "AI and CRM sets", "Priority updates", "Client project rights"]}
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
              title="The AI set"
              description="Seven pieces built for agent interfaces: prompt, chat, typing, status, tool calls, citations, and streaming text."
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
                    <GlassAgentStatus name="Build agent" status="done" detail="86 components compiled clean" progress={100} />
                  </div>
                </GlassCard>
                <GlassCard>
                  <h2 className="card-title">Tool calls, shown honestly</h2>
                  <p className="card-sub">What ran, with what input, and what came back.</p>
                  <div className="stack" style={{ gap: 12 }}>
                    <GlassToolCallCard name="search_components" status="done" input="query: glass, limit: 86" output="86 matches, all matte, all accessible" duration="0.8s" />
                    <GlassToolCallCard name="render_screenshots" status="running" input="tabs: 8, widths: desktop, tablet, mobile" />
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
                    <GlassStreamingText text="Glassri UI 0.4 ships 86 components. The Liquid release bends light at the rim, lenses the thumbs, morphs the menus, and keeps every surface readable." />
                  </p>
                </GlassCard>
              </div>
            </div>
          </section>
        )}


        {tab === "liquid" && (
          <section className={`section stack section--from-${direction}`} id="liquid">
            <GlassRefractionDefs />
            <GlassAlert
              tone="info"
              title="The Liquid release"
              description="Rim refraction, named materials, adaptive tint, lensing thumbs, morphing overlays, confirm patterns, and product surfaces. Eighty-six components, zero runtime dependencies."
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
                <div className="stack" style={{ gap: 14 }}>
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
                <div className="stack" style={{ gap: 18 }}>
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
                    <GlassCopyPill text="glassri-ui@0.4.0" label="Copy install tag" onCopy={() => setLiquidNotice("Install tag copied.")} />
                    <GlassMergeButton
                      label="Deploy workspace"
                      workingLabel="Deploying"
                      doneLabel="Deployed"
                      onAction={() => new Promise((resolve) => window.setTimeout(resolve, 1100))}
                    />
                  </div>
                  <div style={{ paddingTop: 54 }}>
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
                    <div className="stack" style={{ gap: 10, padding: 4 }}>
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
                  { id: "build", name: "Build agent", status: "done", detail: "86 components clean", icon: "◎" },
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

            <div className="grid grid--crm-charts">
              <GlassCard>
                <h2 className="card-title">Revenue, month by month</h2>
                <p className="card-sub">Area and line over 6 or 12 months, dashed monthly average, hover any point for its value.</p>
                <GlassRevenueChart data={REVENUE} label="Revenue by month" />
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

<footer className="footer">
          Glassri UI · Built by Sri · MIT License
          <br />
          Install with <code className="inline">npm install glassri-ui</code> and import{" "}
          <code className="inline">glassri-ui/glassri.css</code>
        </footer>
      </div>


      
      <GlassSheet open={sheet} onClose={() => setSheet(false)} title="Meridian Bank, deal detail">
        <div className="stack" style={{ gap: 14 }}>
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
          if (item.id === "vault") setModal(true);
          if (item.id === "drawer") setDrawer(true);
        }}
        items={[
          { id: "studio", label: "Go to Studio", hint: "Wave 2 components", icon: "◆", group: "Navigate" },
          { id: "ai", label: "Go to AI set", hint: "Prompt, chat, agents", icon: "✦", group: "Navigate" },
          { id: "liquid", label: "Go to Liquid", hint: "Refraction, lensing, morphs", icon: "◍", group: "Navigate" },
          { id: "crm", label: "Go to CRM workspace", hint: "Pipeline, revenue, customers", icon: "◆", group: "Navigate" },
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
            description="Eighty-six components, one stylesheet, zero runtime dependencies."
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
