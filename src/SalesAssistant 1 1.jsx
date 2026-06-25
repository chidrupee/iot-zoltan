/**
 * Vodafone Sales Assistant — React Frontend
 *
 * Dependencies: react, lucide-react, tailwindcss
 * Single default export: SalesAssistant
 *
 * Design language: restrained enterprise (Linear / Vercel / Stripe).
 * Brand red used sparingly. Single typeface (Inter via system stack).
 *
 * Workflow (single canonical pipeline):
 *   Configure drivers + exclusions → Upload company list → Enrich →
 *   Leads (prioritise + act). Lookalikes branch off as an upstream source,
 *   feeding generated candidates back into Enrichment when the user
 *   explicitly triggers it.
 *
 * Integration:
 *   - Replace VodafoneLogo with the official .svg asset.
 *   - Swap SEED_ constants with real API responses.
 *   - All components take data via props.
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  LayoutGrid, Target, Sparkles, ListChecks, Users, Database,
  Settings, Shield, Bell, Search, ChevronRight, ChevronLeft,
  ArrowRight, X, Plus, Upload, Link2, FileSpreadsheet, Download,
  Filter, RefreshCw, Send, Mail, Phone, Copy, ExternalLink,
  CheckCircle2, Circle, AlertCircle, Clock, Loader2, Building2,
  Globe2, TrendingUp, TrendingDown, Briefcase, Newspaper, MapPin,
  MessageSquare, ThumbsUp, ThumbsDown, Trash2, Cpu, Layers,
  Lightbulb, FileText, Zap, Info,
} from 'lucide-react';

/* ─────────────────────────────────────────────────────────────────────────
   DESIGN TOKENS
   ───────────────────────────────────────────────────────────────────────── */

const T = {
  red: '#E60000',
  redHover: '#CC0000',
  redSoft: '#FFF1F1',
  bg: '#FFFFFF',
  bgMuted: '#FAFAFA',
  bgSubtle: '#F4F4F5',
  border: '#E4E4E7',
  borderStrong: '#D4D4D8',
  text: '#09090B',
  textMuted: '#52525B',
  textSubtle: '#71717A',
  textFaint: '#A1A1AA',
  green: '#16A34A',
  greenSoft: '#F0FDF4',
  amber: '#CA8A04',
  amberSoft: '#FEFCE8',
  blue: '#2563EB',
  blueSoft: '#EFF6FF',
};

const FONT = '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", sans-serif';

/* ─────────────────────────────────────────────────────────────────────────
   VODAFONE LOGO
   ───────────────────────────────────────────────────────────────────────── */

const VodafoneLogo = ({ size = 26 }) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
    <div

      style={{borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', width: size, height: size,
        backgroundColor: T.red, color: '#fff',
        fontFamily: FONT, fontWeight: 700, fontSize: size * 0.5,
        letterSpacing: '-0.02em',}}
    >
      V
    </div>
    <span style={{ fontFamily: FONT, fontWeight: 600, fontSize: 15, color: T.text, letterSpacing: '-0.01em' }}>
      Vodafone
    </span>
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────
   SEED DATA
   ───────────────────────────────────────────────────────────────────────── */

const INITIAL_DRIVERS = [
  { id: 'd1', key: 'connected',         prompt: 'Is the company involved in IoT?',                eval: 'Return 1.0 if Yes, 0.0 if No',                            weight: 20 },
  { id: 'd2', key: 'cellular',          prompt: 'Which cellular networks (2G, 4G, NB-IoT, 5G)?',  eval: 'Return 1.0 if 5G/NB-IoT, 0.5 for 4G, 0.0 otherwise',      weight: 30 },
  { id: 'd3', key: 'involved',          prompt: 'Description of involvement in IoT value chain',  eval: 'Return 1.0 if they produce devices',                      weight: 15 },
  { id: 'd4', key: 'number_of_devices', prompt: 'Estimate of number of devices supported',        eval: 'Return 1.0 if >10,000; 0.5 if >1,000; 0.0 otherwise',     weight: 25 },
  { id: 'd5', key: 'regions',           prompt: 'Global or specific regions',                     eval: 'Return 1.0 if Global; 0.5 if Multi-region; 0.0 if Local', weight: 10 },
];

const INITIAL_EXCLUSIONS = [
  { id: 'e1', name: 'Cisco Systems',    reason: 'Competitor',        added: 'Mar 02', tag: 'competitor' },
  { id: 'e2', name: 'Ericsson',         reason: 'Competitor',        added: 'Mar 02', tag: 'competitor' },
  { id: 'e3', name: 'Deutsche Telekom', reason: 'Competitor',        added: 'Mar 02', tag: 'competitor' },
  { id: 'e4', name: 'Telefónica',       reason: 'Competitor',        added: 'Mar 02', tag: 'competitor' },
  { id: 'e5', name: 'Vaillant Group',   reason: 'Existing customer', added: 'Apr 12', tag: 'customer' },
  { id: 'e6', name: 'Liebherr',         reason: 'Existing customer', added: 'Apr 12', tag: 'customer' },
  { id: 'e7', name: 'EnBW',             reason: 'Existing customer', added: 'Apr 12', tag: 'customer' },
  { id: 'e8', name: 'Bayer AG',         reason: 'Reviewed — no fit', added: 'May 02', tag: 'reviewed' },
];

const COMPANIES = [
  {
    id: 'siemens', name: 'Siemens Mobility', industry: 'Rail & transport', region: 'DACH',
    hq: 'Munich, DE', geo: 'Global', employees: '40,200', revenue: '€10.5B',
    score: 92, confidence: 0.85, freshness: 5, priority: 'hot', delta: 7,
    source: 'Medica 2026 campaign',
    signals: [
      { type: 'expansion', label: 'EU rail IoT expansion announced', date: 'Apr 28' },
      { type: 'hiring', label: '15 IoT engineering roles in 30d', date: 'May 02' },
      { type: 'news', label: 'Smart railway PoC with Deutsche Bahn', date: 'Apr 19' },
    ],
    talkingPoints: [
      { headline: 'Lead with the rail IoT expansion', detail: 'They publicly committed to EU-wide rail IoT modernisation on Apr 28. Reference our existing Deutsche Bahn deployment.' },
      { headline: 'Position multi-network connectivity', detail: 'They use NB-IoT + 5G in parallel — our unified eSIM removes their current dual-contract complexity.' },
      { headline: 'Anchor on device fleet scale', detail: 'Their 10k+ device deployments justify our top-tier volume pricing.' },
    ],
    why: [
      'Strong IoT manufacturing footprint across rail signalling',
      'Multi-network connectivity (NB-IoT + 5G confirmed)',
      'High-volume device fleet (>10k devices/year)',
    ],
    nba: 'Contact within 7 days', nbaVia: 'call', nbaConfidence: 'high',
    products: ['Global IoT Connectivity', 'eSIM Manager', 'Private 5G'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 1.0, regions: 1.0 },
    sources: 6, ceo: 'Michael Peter',
    contact: { name: 'S. Wegener', role: 'VP Digitalisation', email: 'stefan.wegener@siemens.com' },
    description: 'Global leader in rail and intelligent mobility, deploying connected fleet, signalling and passenger-information systems across 60+ countries.',
    competitors: ['Alstom', 'Hitachi Rail', 'Wabtec'],
  },
  {
    id: 'bosch', name: 'Bosch Industrial', industry: 'Industrial automation', region: 'DACH',
    hq: 'Stuttgart, DE', geo: 'Global', employees: '420,000', revenue: '€91B',
    score: 88, confidence: 0.82, freshness: 3, priority: 'hot', delta: 4,
    source: 'Medica 2026 campaign',
    signals: [
      { type: 'hiring', label: '38 IoT roles open across DE & IN', date: 'May 09' },
      { type: 'product', label: 'New industrial IoT gateway launched', date: 'Apr 30' },
    ],
    talkingPoints: [
      { headline: 'Anchor on their gateway launch', detail: 'Their new industrial gateway needs reliable cellular backhaul — our private 5G is built for it.' },
      { headline: 'Hiring spike means budget exists', detail: '38 open IoT roles signals an FY budget cycle already approved. Move fast on commercial discussions.' },
      { headline: 'Cross-region pricing leverage', detail: 'DE + IN hiring = needs trans-region SLA which our global product delivers in one contract.' },
    ],
    why: [
      'Massive deployed IoT base in factories & automotive',
      'Hiring spike signals capability build-up',
      'Active multi-region expansion in APAC',
    ],
    nba: 'Send follow-up email today', nbaVia: 'email', nbaConfidence: 'high',
    products: ['Global IoT Connectivity', 'IoT Security Suite'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 1.0, regions: 1.0 },
    sources: 9, ceo: 'Stefan Hartung',
    contact: { name: 'A. Kühl', role: 'Head of IoT Cloud', email: 'andrea.kuehl@bosch.com' },
    description: 'Industrial and consumer goods conglomerate with deep capability in connected mobility, smart manufacturing and connected buildings.',
    competitors: ['Siemens', 'Honeywell', 'Schneider'],
  },
  {
    id: 'iberdrola', name: 'Iberdrola', industry: 'Energy & utilities', region: 'Iberia',
    hq: 'Bilbao, ES', geo: 'Multi-region', employees: '40,000', revenue: '€53B',
    score: 81, confidence: 0.78, freshness: 12, priority: 'hot', delta: 2,
    source: 'Enlit Europe campaign',
    signals: [
      { type: 'news', label: 'Smart-meter rollout in Brazil — phase 2', date: 'Apr 04' },
      { type: 'expansion', label: 'Wind farm IoT instrumentation tender', date: 'Mar 28' },
    ],
    talkingPoints: [
      { headline: 'Pitch the Brazil rollout angle', detail: 'Their LATAM expansion needs NB-IoT roaming — our footprint in Brazil + Spain is a direct match.' },
      { headline: 'Wind farm telemetry needs reliability', detail: 'Remote-site connectivity SLAs are our differentiator vs local MNO patchwork.' },
    ],
    why: [
      'Smart-grid and smart-metering at national scale',
      'Strong NB-IoT footprint across Iberia & LATAM',
      'Pipeline of renewable assets needing telemetry',
    ],
    nba: 'Schedule a discovery call', nbaVia: 'call', nbaConfidence: 'medium',
    products: ['NB-IoT Connectivity', 'eSIM Manager'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 0.5, devices: 1.0, regions: 1.0 },
    sources: 7, ceo: 'Ignacio Galán',
    contact: { name: 'C. Vázquez', role: 'Director Smart Grids', email: 'carlos.vazquez@iberdrola.es' },
    description: 'One of the world\'s largest electric utilities with a leading position in renewables, smart grid and smart-meter infrastructure.',
    competitors: ['EDP', 'Endesa', 'Enel'],
  },
  {
    id: 'schneider', name: 'Schneider Electric', industry: 'Energy management', region: 'France',
    hq: 'Rueil-Malmaison, FR', geo: 'Global', employees: '150,000', revenue: '€36B',
    score: 79, confidence: 0.80, freshness: 8, priority: 'hot', delta: -1,
    source: 'IoT World Congress',
    signals: [
      { type: 'product', label: 'EcoStruxure IoT platform v6 released', date: 'Apr 18' },
      { type: 'news', label: 'Microsoft AI factory deal', date: 'Apr 02' },
    ],
    talkingPoints: [
      { headline: 'EcoStruxure needs connectivity at scale', detail: 'Their v6 launch implies they\'re onboarding millions more devices — start commercial conversation now.' },
      { headline: 'Microsoft partnership = adjacent budget', detail: 'AI factory deal opens an adjacent budget line we could align with.' },
    ],
    why: [
      'Mature EcoStruxure IoT platform',
      'Confirmed 4G / 5G / NB-IoT usage across products',
      'Global manufacturing footprint suits multi-country billing',
    ],
    nba: 'Send tailored proposal', nbaVia: 'email', nbaConfidence: 'high',
    products: ['Global IoT Connectivity', 'Private 5G', 'Edge SIM'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 1.0, regions: 1.0 },
    sources: 8, ceo: 'Olivier Blum',
    contact: { name: 'M. Pant', role: 'EVP Industrial Automation', email: 'manish.pant@se.com' },
    description: 'Multinational specialist in energy management and industrial automation with the EcoStruxure platform connecting millions of devices.',
    competitors: ['ABB', 'Siemens', 'Rockwell'],
  },
  {
    id: 'abb', name: 'ABB Group', industry: 'Electrification & robotics', region: 'DACH',
    hq: 'Zürich, CH', geo: 'Global', employees: '105,000', revenue: '€30B',
    score: 76, confidence: 0.79, freshness: 10, priority: 'hot', delta: 1,
    source: 'IoT World Congress',
    signals: [
      { type: 'news', label: 'EV charging IoT platform expansion', date: 'Apr 15' },
      { type: 'hiring', label: '22 IoT roles in CH & PL', date: 'Apr 22' },
    ],
    talkingPoints: [
      { headline: 'EV charging is the wedge', detail: 'Their EV platform needs SIM-per-station at scale — our eSIM is the cheaper alternative to hardware SIM rotation.' },
      { headline: 'CH + PL footprint = roaming play', detail: 'Cross-border deployment makes a single global-SIM contract more attractive than country-by-country procurement.' },
    ],
    why: [
      'EV charging IoT is a fast-growing wedge',
      'Multi-country footprint matches roaming product',
      'Existing telco relationships — known buying centre',
    ],
    nba: 'Pursue — schedule deep-dive', nbaVia: 'email', nbaConfidence: 'high',
    products: ['Global IoT Connectivity', 'eSIM Manager'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 0.5, regions: 1.0 },
    sources: 7, ceo: 'Morten Wierod',
    contact: { name: 'T. Mehta', role: 'President Motion', email: 'tarak.mehta@abb.com' },
    description: 'Swiss-Swedish multinational in electrification and robotics with growing IoT platforms across EV charging, smart buildings and industrial automation.',
    competitors: ['Siemens', 'Schneider', 'GE'],
  },
  {
    id: 'huawei', name: 'Huawei Technologies', industry: 'Telecom equipment', region: 'APAC',
    hq: 'Shenzhen, CN', geo: 'Global', employees: '207,000', revenue: '€98B',
    score: 72, confidence: 0.74, freshness: 9, priority: 'medium', delta: 0,
    source: 'IoT World Congress',
    signals: [
      { type: 'product', label: 'NB-IoT module v7 announced', date: 'Apr 11' },
      { type: 'news', label: 'Cloud + AI factory partnership', date: 'Mar 30' },
    ],
    talkingPoints: [
      { headline: 'Treat as cautious opportunity', detail: 'Competitor-overlap in modules — pursue only specific verticals (logistics, smart city) where commercial conflict is low.' },
      { headline: 'Cloud partnership angle', detail: 'Their cloud + AI direction may need carrier-grade connectivity we could partner-supply.' },
    ],
    why: [
      'Manufactures connected modules — competitor-overlap risk',
      'Strong technical fit but commercial conflict',
      'Useful for specific verticals',
    ],
    nba: 'Nurture — review fit', nbaVia: 'nurture', nbaConfidence: 'medium',
    products: ['IoT Platform Services'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 1.0, regions: 1.0 },
    sources: 6, ceo: 'Ren Zhengfei',
    contact: { name: 'W. Tao', role: 'President IoT Solutions', email: 'wang.tao@huawei.com' },
    description: 'Global leader in telecommunications equipment with significant IoT module and platform business.',
    competitors: ['Ericsson', 'Nokia', 'ZTE'],
  },
  {
    id: 'gridspertise', name: 'Gridspertise', industry: 'Energy & utilities', region: 'Italy',
    hq: 'Milan, IT', geo: 'Multi-region', employees: '1,200', revenue: '€340M',
    score: 71, confidence: 0.71, freshness: 7, priority: 'medium', delta: 6,
    source: 'Enlit Europe campaign',
    signals: [
      { type: 'expansion', label: 'Brazil smart-meter contract signed', date: 'May 03' },
      { type: 'product', label: 'Next-gen DSO platform announced', date: 'Apr 20' },
    ],
    talkingPoints: [
      { headline: 'Brazil contract = immediate need', detail: 'New contract means immediate procurement window — beat competitors to the SIM procurement.' },
      { headline: 'Smaller decision unit than parent', detail: 'Spun out from Enel — faster procurement cycle than the parent group.' },
    ],
    why: [
      'Pure-play smart-grid — strong NB-IoT fit',
      'Active expansion across LATAM',
      'Smaller deal cycle than parent (Enel)',
    ],
    nba: 'Contact this week', nbaVia: 'call', nbaConfidence: 'high',
    products: ['NB-IoT Connectivity', 'Smart-meter SIM'],
    drivers: { connected: 1.0, cellular: 1.0, involved: 1.0, devices: 1.0, regions: 0.5 },
    sources: 5, ceo: 'Robert Denda',
    contact: { name: 'A. Ricci', role: 'CTO', email: 'andrea.ricci@gridspertise.com' },
    description: 'Smart-grid solutions provider spun out of Enel, delivering smart-meter and distribution-grid technology to DSOs worldwide.',
    competitors: ['Itron', 'Landis+Gyr', 'Kamstrup'],
  },
  {
    id: 'elevion', name: 'Elevion Group', industry: 'Energy services', region: 'CEE',
    hq: 'Prague, CZ', geo: 'Europe', employees: '6,500', revenue: '€1.2B',
    score: 65, confidence: 0.68, freshness: 14, priority: 'medium', delta: 5,
    source: 'Enlit Europe campaign',
    signals: [
      { type: 'expansion', label: 'HVAC acquisition in Poland', date: 'May 06' },
      { type: 'hiring', label: '12 facility-management roles', date: 'Apr 24' },
    ],
    talkingPoints: [
      { headline: 'M&A means new sites to connect', detail: 'Their Polish acquisition adds dozens of sites needing standardised connectivity — pitch our European single-contract model.' },
      { headline: 'Mid-market deal velocity', detail: 'Smaller size = faster procurement than tier-1. Target Q3 close.' },
    ],
    why: ['Active M&A — new sites need connectivity', 'Mid-market, faster to close than tier-1', 'CEE footprint matches roaming strength'],
    nba: 'Discovery call', nbaVia: 'call', nbaConfidence: 'medium',
    products: ['NB-IoT Connectivity'],
    drivers: { connected: 1.0, cellular: 0.5, involved: 0.5, devices: 0.5, regions: 0.5 },
    sources: 5, ceo: 'Tomáš Linda',
    contact: { name: 'P. Novotná', role: 'CTO', email: 'petra.novotna@elevion.eu' },
    description: 'Energy-efficiency services and HVAC group operating across central Europe with growing decarbonisation portfolio.',
    competitors: ['Veolia', 'Engie'],
  },
];

const REGIONS  = ['DACH', 'Iberia', 'France', 'Italy', 'CEE', 'APAC', 'UK', 'Nordics'];
const INDUSTRIES = ['Rail & transport', 'Industrial automation', 'Energy & utilities', 'Energy management', 'Energy services', 'Electrification & robotics', 'Telecom equipment'];

const DATA_POINTS = [
  'Company Name', 'Company Website', 'Industry', 'Annual Revenue', 'Employee Count',
  'CEO Name', 'Geographic Presence', 'Company Overview', 'Contact Phone', 'Contact Email',
  'Key Telco Contact', 'Products and Services', 'Main Competitors', 'Key Clients',
  'Strategic Objectives', 'Revenue Model', 'Revenue Trends', 'Industry Trends',
  'Positive News', 'Negative News', 'Regional News', 'New Locations', 'Pain Points',
  'Open Job Titles', 'Vacancy Count', 'Voice of Customer', 'IoT Score', 'Score Confidence',
  'Talking Points', 'Next Best Action', 'Sources', 'Last Refreshed', 'Campaign Source',
];

const SF_FIELDS = [
  'Account.Name', 'Account.Website', 'Account.Industry', 'Account.AnnualRevenue',
  'Account.NumberOfEmployees', 'Account.BillingCountry', 'Account.Description',
  'Account.Phone', 'Lead.Email', 'Lead.Title', 'Opportunity.LeadSource',
  'Custom.IoT_Score__c', 'Custom.IoT_Signals__c', 'Custom.Talking_Points__c',
  'Custom.Confidence__c', '(skip)',
];

/* ─────────────────────────────────────────────────────────────────────────
   ATOMS
   ───────────────────────────────────────────────────────────────────────── */

const Button = ({ variant = 'secondary', size = 'md', leftIcon, rightIcon, children, className = '', disabled = false, ...rest }) => {
  const sizes = {
    sm: { padding: '6px 10px', fontSize: 12 },
    md: { padding: '8px 14px', fontSize: 13 },
    lg: { padding: '10px 18px', fontSize: 14 },
  };
  const variants = {
    primary: { backgroundColor: T.red, color: '#fff', border: `1px solid ${T.red}` },
    secondary: { backgroundColor: T.bg, color: T.text, border: `1px solid ${T.border}` },
    ghost: { backgroundColor: 'transparent', color: T.textMuted, border: '1px solid transparent' },
    dark: { backgroundColor: T.text, color: '#fff', border: `1px solid ${T.text}` },
    danger: { backgroundColor: T.bg, color: T.red, border: `1px solid ${T.border}` },
  };
  return (
    <button
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-1.5 rounded-md transition-colors ${className}`}
      style={{
        ...variants[variant], ...sizes[size],
        fontFamily: FONT, fontWeight: 500, lineHeight: 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
      }}
      {...rest}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
};

const Badge = ({ tone = 'default', children }) => {
  const tones = {
    default: { bg: T.bgSubtle, color: T.textMuted, border: T.border },
    hot:     { bg: T.redSoft,  color: T.red,       border: '#FFE0E0' },
    medium:  { bg: T.amberSoft, color: T.amber,    border: '#FDE68A' },
    low:     { bg: T.bgSubtle, color: T.textSubtle, border: T.border },
    success: { bg: T.greenSoft, color: T.green,    border: '#BBF7D0' },
    info:    { bg: T.blueSoft, color: T.blue,      border: '#DBEAFE' },
  };
  const c = tones[tone];
  return (
    <span

      style={{display: 'inline-flex', alignItems: 'center', gap: 4, borderRadius: 4, paddingLeft: 6, paddingRight: 6, paddingTop: 2, paddingBottom: 2, backgroundColor: c.bg, color: c.color, border: `1px solid ${c.border}`,
        fontFamily: FONT, fontWeight: 500, fontSize: 11, lineHeight: 1.4,}}
    >
      {children}
    </span>
  );
};

const StatCard = ({ label, value, sublabel, accent = false }) => (
  <div

    style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8}}
  >
    <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, fontWeight: 500 }}>{label}</div>
    <div
      style={{
        fontFamily: FONT, fontSize: 26, fontWeight: 600,
        color: accent ? T.red : T.text,
        marginTop: 6, letterSpacing: '-0.02em', lineHeight: 1.1,
      }}
    >
      {value}
    </div>
    {sublabel && <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 4 }}>{sublabel}</div>}
  </div>
);

const PageHeader = ({ title, subtitle, actions, breadcrumb }) => (
  <div style={{marginBottom: 32}}>
    {breadcrumb && (
      <div style={{marginBottom: 12, fontFamily: FONT, fontSize: 12, color: T.textSubtle}}>
        {breadcrumb}
      </div>
    )}
    <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between'}}>
      <div>
        <h1 style={{ fontFamily: FONT, fontSize: 22, fontWeight: 600, color: T.text, letterSpacing: '-0.02em', lineHeight: 1.2 }}>
          {title}
        </h1>
        {subtitle && <p style={{ fontFamily: FONT, fontSize: 13.5, color: T.textMuted, marginTop: 4, maxWidth: 720 }}>{subtitle}</p>}
      </div>
      {actions && <div style={{display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, marginLeft: 16}}>{actions}</div>}
    </div>
  </div>
);

const SectionTitle = ({ title, action, hint }) => (
  <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12}}>
    <div>
      <h2 style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
        {title}
      </h2>
      {hint && <p style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 2 }}>{hint}</p>}
    </div>
    {action}
  </div>
);

const Label = ({ children }) => (
  <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textMuted, fontWeight: 500, marginBottom: 6 }}>
    {children}
  </div>
);

/* Back navigation bar — universal pattern used on all secondary pages */
const BackBar = ({ to = 'Overview', onClick }) => (
  <button
    onClick={onClick}
    style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      fontFamily: FONT, fontSize: 12.5, color: T.textMuted,
      background: 'transparent', border: 'none', cursor: 'pointer',
      padding: 0, marginBottom: 16,
    }}
    onMouseEnter={e => e.currentTarget.style.color = T.text}
    onMouseLeave={e => e.currentTarget.style.color = T.textMuted}
  >
    <ChevronLeft size={14} />
    Back to {to}
  </button>
);

/* Toast — non-blocking notification, auto-dismisses */
const Toast = ({ toast, onClose }) => {
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onClose, toast.duration || 3500);
    return () => clearTimeout(id);
  }, [toast, onClose]);

  if (!toast) return null;

  const tones = {
    success: { bg: '#0F2A1A', border: '#1B4231', icon: CheckCircle2, iconColor: '#4ADE80' },
    info:    { bg: '#0F1B2E', border: '#1E3454', icon: Info,        iconColor: '#60A5FA' },
    error:   { bg: '#2E0F0F', border: '#542525', icon: AlertCircle, iconColor: '#F87171' },
  };
  const c = tones[toast.tone || 'success'];
  const Ic = c.icon;

  return (
    <div
      style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 100,
        backgroundColor: c.bg, color: '#fff',
        border: `1px solid ${c.border}`,
        borderRadius: 8, padding: '12px 16px',
        minWidth: 280, maxWidth: 480,
        display: 'flex', alignItems: 'flex-start', gap: 10,
        boxShadow: '0 12px 40px rgba(0,0,0,0.25)',
        fontFamily: FONT, fontSize: 13,
        animation: 'toastIn 0.2s ease-out',
      }}
    >
      <Ic size={16} style={{ color: c.iconColor, flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500 }}>{toast.title}</div>
        {toast.detail && (
          <div style={{ fontSize: 12, color: '#A1A1AA', marginTop: 2 }}>{toast.detail}</div>
        )}
      </div>
      <button
        onClick={onClose}
        style={{ background: 'transparent', border: 'none', color: '#A1A1AA', cursor: 'pointer', padding: 0 }}
      >
        <X size={14} />
      </button>
    </div>
  );
};

/* Confirm dialog — used before destructive actions */
const ConfirmDialog = ({ open, title, body, confirmLabel = 'Confirm', destructive = false, onConfirm, onCancel }) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: 'fixed', top: 0, right: 0, bottom: 0, left: 0,
        backgroundColor: 'rgba(9,9,11,0.5)', zIndex: 60,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onClick={onCancel}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: 420, backgroundColor: T.bg, borderRadius: 8,
          boxShadow: '0 24px 56px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ padding: 20 }}>
          <div style={{ fontFamily: FONT, fontSize: 15, fontWeight: 600, color: T.text }}>{title}</div>
          {body && (
            <div style={{ fontFamily: FONT, fontSize: 13, color: T.textMuted, marginTop: 6, lineHeight: 1.5 }}>
              {body}
            </div>
          )}
        </div>
        <div style={{
          padding: '12px 16px', display: 'flex', justifyContent: 'flex-end', gap: 8,
          borderTop: `1px solid ${T.border}`, backgroundColor: T.bgMuted,
          borderRadius: '0 0 8px 8px',
        }}>
          <Button variant="secondary" size="sm" onClick={onCancel}>Cancel</Button>
          <Button variant={destructive ? 'primary' : 'dark'} size="sm" onClick={onConfirm}>{confirmLabel}</Button>
        </div>
      </div>
    </div>
  );
};

const Th = ({ children, align = 'left', width }) => (
  <th
    style={{
      fontFamily: FONT, fontSize: 11, fontWeight: 600,
      color: T.textSubtle, textTransform: 'uppercase', letterSpacing: '0.04em',
      padding: '10px 16px', textAlign: align, width,
    }}
  >
    {children}
  </th>
);

const Td = ({ children, align = 'left', muted = false, onClick, width }) => (
  <td
    onClick={onClick}
    style={{
      fontFamily: FONT, fontSize: 13,
      color: muted ? T.textMuted : T.text,
      padding: '12px 16px', textAlign: align, width,
    }}
  >
    {children}
  </td>
);

const Field = ({ label, value }) => (
  <div>
    <dt style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
      {label}
    </dt>
    <dd style={{ fontFamily: FONT, fontSize: 13, color: T.text, marginTop: 4 }}>{value}</dd>
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────
   HEADER + SIDEBAR
   ───────────────────────────────────────────────────────────────────────── */

function Header() {
  return (
    <header style={{ backgroundColor: T.bg, borderBottom: `1px solid ${T.border}` }}>
      <div style={{paddingLeft: 24, paddingRight: 24, paddingTop: 12, paddingBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <VodafoneLogo size={26} />
          <div style={{ height: 18, width: 1, backgroundColor: T.border }} />
          <span style={{ fontFamily: FONT, fontSize: 13, color: T.textMuted, fontWeight: 500 }}>
            Sales Assistant
          </span>
        </div>

        <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <div

            style={{display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, borderRadius: 6, backgroundColor: T.bgMuted, border: `1px solid ${T.border}`, width: 280}}
          >
            <Search size={13} style={{ color: T.textFaint }} />
            <input

              placeholder="Search leads, companies, campaigns…"
              style={{backgroundColor: 'transparent', outline: 'none', flex: 1, fontFamily: FONT, fontSize: 12.5, color: T.text}}
            />
          </div>
          <button

            style={{padding: 8, borderRadius: 6, color: T.textMuted, backgroundColor: 'transparent', border: 'none', cursor: 'pointer'}}
          >
            <Bell size={15} />
          </button>
          <div

            style={{borderRadius: 9999, display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 4, width: 28, height: 28,
              backgroundColor: T.bgSubtle, color: T.textMuted,
              fontFamily: FONT, fontSize: 11, fontWeight: 600,
              border: `1px solid ${T.border}`,}}
          >
            VB
          </div>
        </div>
      </div>
    </header>
  );
}

function Sidebar({ view, setView }) {
  const items = [
    { key: 'overview',   label: 'Overview',   icon: LayoutGrid },
    { key: 'research',   label: 'Research',   icon: Zap, accent: true },
    { key: 'leads',      label: 'Leads',      icon: ListChecks, count: 8 },
    { key: 'lookalikes', label: 'Lookalikes', icon: Users },
    { key: 'accounts',   label: 'Accounts',   icon: Database },
  ];
  const secondary = [
    { key: 'drivers',    label: 'Scoring drivers', icon: Settings },
    { key: 'exclusions', label: 'Exclusions',      icon: Shield },
  ];

  const Item = ({ item }) => {
    const Icon = item.icon;
    const active = view === item.key;
    return (
      <button
        onClick={() => setView(item.key)}

        style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 10, paddingRight: 10, paddingTop: 6, paddingBottom: 6, borderRadius: 6, backgroundColor: active ? T.bg : 'transparent',
          color: active ? T.text : T.textMuted,
          border: active ? `1px solid ${T.border}` : '1px solid transparent',
          fontFamily: FONT, fontSize: 13, fontWeight: active ? 500 : 400,
          cursor: 'pointer', width: '100%', textAlign: 'left',}}
      >
        <span style={{display: 'flex', alignItems: 'center', gap: 8}}>
          <Icon size={14} style={{ color: active ? T.text : T.textSubtle }} />
          {item.label}
        </span>
        {item.count !== undefined && (
          <span style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle }}>{item.count}</span>
        )}
      </button>
    );
  };

  return (
    <aside

      style={{flexShrink: 0, display: 'flex', flexDirection: 'column', paddingTop: 16, paddingBottom: 16, paddingLeft: 12, paddingRight: 12, width: 220, backgroundColor: T.bgMuted, borderRight: `1px solid ${T.border}`}}
    >
      <nav style={{display: 'flex', flexDirection: 'column', gap: 2}}>
        {items.map(item => <Item key={item.key} item={item} />)}
      </nav>

      <div style={{marginTop: 24}}>
        <div
          style={{
            fontFamily: FONT, fontSize: 10.5, color: T.textFaint,
            fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase',
            padding: '0 10px 6px',
          }}
        >
          Configuration
        </div>
        <nav style={{display: 'flex', flexDirection: 'column', gap: 2}}>
          {secondary.map(item => <Item key={item.key} item={item} />)}
        </nav>
      </div>
    </aside>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · OVERVIEW (hub)
   ───────────────────────────────────────────────────────────────────────── */

function Overview({ setView, drivers, exclusions, onStartEnrichment, showWizard, onCloseWizard }) {
  const sorted = useMemo(() => [...COMPANIES].sort((a, b) => b.score - a.score), []);
  const top5 = sorted.slice(0, 5);

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1280}}>
      <PageHeader
        title="Overview"
        subtitle="Pipeline status and the starting point for a new research run."
      />

      {showWizard && <Wizard onClose={onCloseWizard} />}

      {/* RESEARCH HUB */}
      <div

        style={{marginBottom: 40, backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8}}
      >
        <div style={{paddingLeft: 24, paddingRight: 24, paddingTop: 20, paddingBottom: 20, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.border}`}}>
          <div>
            <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
              <Zap size={15} style={{ color: T.red }} />
              <h2 style={{ fontFamily: FONT, fontSize: 16, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
                Start a research run
              </h2>
            </div>
            <p style={{ fontFamily: FONT, fontSize: 13, color: T.textMuted, marginTop: 4 }}>
              Upload your list, configure scoring and exclusions, then enrich. Results land in Leads.
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setView('research')}>Open research workspace</Button>
        </div>

        <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 0}}>
          <HubStep
            num={1}
            title="Scoring drivers"
            summary={`${drivers.length} drivers · weights sum to ${drivers.reduce((s, d) => s + d.weight, 0)}`}
            cta="Configure"
            onClick={() => setView('drivers')}
          />
          <HubStep
            num={2}
            title="Exclusions"
            summary={`${exclusions.length} companies excluded`}
            cta="Manage"
            onClick={() => setView('exclusions')}
            divider
          />
          <HubStep
            num={3}
            title="Companies to research"
            summary="Upload CSV, URL, or paste"
            cta="Start research"
            primary
            onClick={() => setView('research')}
            divider
          />
        </div>
      </div>

      {/* KPI strip */}
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12, marginBottom: 40}}>
        <StatCard label="Leads in pipeline" value="1,234" sublabel="84 added this week" />
        <StatCard label="Hot leads"         value="109"   sublabel="12 vs. last week" accent />
        <StatCard label="New signals · 24h" value="23"    sublabel="3 vs. yesterday" />
        <StatCard label="Average score"     value="64"    sublabel="↑ 2.4 points" />
        <StatCard label="Enriched (30d)"    value="1,843" sublabel="2 active campaigns" />
      </div>

      <SectionTitle
        title="Top opportunities"
        action={<Button variant="ghost" size="sm" rightIcon={<ChevronRight size={13} />} onClick={() => setView('leads')}>View all leads</Button>}
      />

      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
              <Th>Company</Th>
              <Th>Industry</Th>
              <Th align="right">Score</Th>
              <Th>Priority</Th>
              <Th>Talking points</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {top5.map(c => (
              <tr
                key={c.id}
                onClick={() => setView({ name: 'lead', leadId: c.id })}
                style={{ borderBottom: `1px solid ${T.border}`, cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = T.bgMuted}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = T.bg}
              >
                <Td>
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500, color: T.text }}>{c.name}</div>
                  <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 1 }}>{c.hq}</div>
                </Td>
                <Td muted>{c.industry}</Td>
                <Td align="right">
                  <span style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600 }}>{c.score}</span>
                </Td>
                <Td>
                  {c.priority === 'hot'    && <Badge tone="hot">Hot</Badge>}
                  {c.priority === 'medium' && <Badge tone="medium">Medium</Badge>}
                </Td>
                <Td>
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500, color: T.text }}>
                    {c.talkingPoints[0]?.headline}
                  </div>
                  <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 2 }}>
                    Signal: {c.signals[0]?.label}
                  </div>
                </Td>
                <Td align="right"><ChevronRight size={14} style={{ color: T.textFaint }} /></Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function HubStep({ num, title, summary, cta, onClick, primary = false, divider = false }) {
  return (
    <div

      style={{paddingLeft: 24, paddingRight: 24, paddingTop: 20, paddingBottom: 20, borderLeft: divider ? `1px solid ${T.border}` : 'none'}}
    >
      <div style={{display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6}}>
        <span
          style={{
            width: 20, height: 20, borderRadius: '50%',
            backgroundColor: primary ? T.red : T.bgSubtle,
            color: primary ? '#fff' : T.textMuted,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: FONT, fontSize: 11, fontWeight: 600,
          }}
        >
          {num}
        </span>
        <span style={{ fontFamily: FONT, fontSize: 13.5, fontWeight: 500, color: T.text }}>{title}</span>
      </div>
      <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted, marginBottom: 12 }}>{summary}</div>
      <Button variant={primary ? 'primary' : 'secondary'} size="sm" onClick={onClick} rightIcon={primary ? <ArrowRight size={12} /> : undefined}>
        {cta}
      </Button>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   WIZARD (first-time)
   ───────────────────────────────────────────────────────────────────────── */

function Wizard({ onClose }) {
  const [step, setStep] = useState(0);
  const steps = [
    { title: 'Welcome to Sales Assistant', body: 'A guided walk-through to set up your first research run. Takes 60 seconds.' },
    { title: '1 · Configure scoring drivers', body: 'Drivers define how leads are scored. You can edit prompts, weights and evaluation logic from the Configuration menu at any time.' },
    { title: '2 · Manage exclusions', body: 'Add companies (competitors, existing customers, reviewed-no-fit) that should never appear in your research results.' },
    { title: '3 · Upload companies + enrich', body: 'Paste a list, upload Excel, or extract from a URL. Hit Enrich. Results land in Leads with talking points ready for outreach.' },
    { title: 'You\'re set', body: 'Open Research whenever you have a new list. Use Lookalikes to expand from your best accounts. All enriched leads converge in the Leads view.' },
  ];
  const s = steps[step];
  return (
    <div

      style={{position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, backgroundColor: 'rgba(9,9,11,0.55)'}}
    >
      <div
        style={{
          width: 480, backgroundColor: T.bg, borderRadius: 10,
          boxShadow: '0 24px 56px rgba(0,0,0,0.22)',
          border: `1px solid ${T.border}`,
        }}
      >
        <div style={{paddingLeft: 24, paddingRight: 24, paddingTop: 20, paddingBottom: 20}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16}}>
            {steps.map((_, i) => (
              <div
                key={i}
                style={{
                  height: 4, flex: 1, borderRadius: 2,
                  backgroundColor: i <= step ? T.red : T.bgSubtle,
                }}
              />
            ))}
          </div>
          <h3 style={{ fontFamily: FONT, fontSize: 18, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
            {s.title}
          </h3>
          <p style={{ fontFamily: FONT, fontSize: 13.5, color: T.textMuted, marginTop: 8, lineHeight: 1.55 }}>
            {s.body}
          </p>
        </div>
        <div

          style={{paddingLeft: 24, paddingRight: 24, paddingTop: 16, paddingBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderTop: `1px solid ${T.border}`, backgroundColor: T.bgMuted}}
        >
          <Button variant="ghost" size="sm" onClick={onClose}>Skip walk-through</Button>
          <div style={{display: 'flex', gap: 8}}>
            {step > 0 && <Button variant="secondary" size="sm" onClick={() => setStep(step - 1)}>Back</Button>}
            {step < steps.length - 1
              ? <Button variant="primary" size="sm" onClick={() => setStep(step + 1)} rightIcon={<ArrowRight size={12} />}>Next</Button>
              : <Button variant="primary" size="sm" onClick={onClose}>Get started</Button>}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · RESEARCH (the new workflow page)
   ───────────────────────────────────────────────────────────────────────── */

function Research({ setView, drivers, exclusions, onEnrich }) {
  const [intakeMethod, setIntakeMethod] = useState('upload');
  const [uploaded, setUploaded] = useState(null);
  const [urls, setUrls] = useState('');
  const [pasted, setPasted] = useState('');

  const ready = uploaded || urls.trim() || pasted.trim();
  const companyCount = uploaded?.rows
    || urls.split('\n').filter(Boolean).length * 8
    || pasted.split('\n').filter(Boolean).length;

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1100}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Research"
        subtitle="Upload your list, confirm configuration, then enrich. Each company is researched against your scoring drivers and synthesised into talking points for outreach."
      />

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 24}}>
        {/* Left: 3 inline sections */}
        <div className="space-y-4" style={{gridColumn: 'span 2 / span 2'}}>
          {/* Section 1: scoring drivers (summary, edit elsewhere) */}
          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8 }}>
            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <span style={StepNumStyle(true)}>1</span>
                <div>
                  <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600 }}>Scoring drivers</div>
                  <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 2 }}>
                    {drivers.length} drivers · weights sum to {drivers.reduce((s, d) => s + d.weight, 0)}
                  </div>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setView('drivers')}>Configure</Button>
            </div>
            <div style={{paddingLeft: 20, paddingRight: 20, paddingBottom: 16, display: 'flex', flexWrap: 'wrap', gap: 6}}>
              {drivers.map(d => (
                <Badge tone="default" key={d.id}>{d.key} · {d.weight}</Badge>
              ))}
            </div>
          </div>

          {/* Section 2: exclusions (summary) */}
          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8 }}>
            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <span style={StepNumStyle(true)}>2</span>
                <div>
                  <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600 }}>Exclusions</div>
                  <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 2 }}>
                    {exclusions.length} companies excluded · {exclusions.filter(e => e.tag === 'customer').length} existing customers
                  </div>
                </div>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setView('exclusions')}>Manage</Button>
            </div>
          </div>

          {/* Section 3: companies to research */}
          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8 }}>
            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, borderBottom: `1px solid ${T.border}`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <span style={StepNumStyle(true)}>3</span>
                <div>
                  <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600 }}>Companies to research</div>
                  <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 2 }}>
                    Upload Excel/CSV, extract from URLs, or paste manually
                  </div>
                </div>
              </div>
            </div>

            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16}}>
              <div style={{display: 'flex', gap: 4, padding: 4, borderRadius: 6, marginBottom: 16, backgroundColor: T.bgSubtle, width: 'fit-content'}}>
                {[
                  { k: 'upload', label: 'File upload', icon: FileSpreadsheet },
                  { k: 'urls',   label: 'From URLs',   icon: Link2 },
                  { k: 'paste',  label: 'Paste',       icon: Copy },
                ].map(t => {
                  const Ic = t.icon;
                  const active = intakeMethod === t.k;
                  return (
                    <button
                      key={t.k}
                      onClick={() => setIntakeMethod(t.k)}

                      style={{display: 'flex', alignItems: 'center', gap: 6, paddingLeft: 12, paddingRight: 12, paddingTop: 4, paddingBottom: 4, borderRadius: 4, backgroundColor: active ? T.bg : 'transparent',
                        color: active ? T.text : T.textMuted,
                        fontFamily: FONT, fontSize: 12.5, fontWeight: 500,
                        border: active ? `1px solid ${T.border}` : '1px solid transparent',
                        cursor: 'pointer',}}
                    >
                      <Ic size={11} />
                      {t.label}
                    </button>
                  );
                })}
              </div>

              {intakeMethod === 'upload' && (
                !uploaded ? (
                  <div

                    style={{textAlign: 'center', paddingTop: 40, paddingBottom: 40, borderRadius: 6, border: `1px dashed ${T.borderStrong}`, backgroundColor: T.bgMuted}}
                  >
                    <Upload size={20} style={{ color: T.textFaint, margin: '0 auto 8px' }} />
                    <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>Drop a CSV or Excel file</div>
                    <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 4 }}>
                      Company-name column auto-detected
                    </div>
                    <Button variant="secondary" size="sm" style={{marginTop: 12}} onClick={() => setUploaded({ name: 'medica_2026.xlsx', rows: 312 })}>
                      Browse files
                    </Button>
                  </div>
                ) : (
                  <div

                    style={{padding: 12, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${T.border}`, backgroundColor: T.bgMuted}}
                  >
                    <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                      <FileSpreadsheet size={16} />
                      <div>
                        <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>{uploaded.name}</div>
                        <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle }}>
                          {uploaded.rows} rows · column detected: company_name
                        </div>
                      </div>
                    </div>
                    <button onClick={() => setUploaded(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                      <X size={14} style={{ color: T.textSubtle }} />
                    </button>
                  </div>
                )
              )}

              {intakeMethod === 'urls' && (
                <textarea
                  rows={5}
                  value={urls}
                  onChange={e => setUrls(e.target.value)}
                  placeholder={'https://www.enlit.world/enlit-europe/exhibition\nhttps://medica-tradefair.com/exhibitors'}

                  style={{width: '100%', padding: 12, borderRadius: 6, outline: 'none', fontFamily: FONT, fontSize: 12.5, border: `1px solid ${T.border}`}}
                />
              )}

              {intakeMethod === 'paste' && (
                <textarea
                  rows={5}
                  value={pasted}
                  onChange={e => setPasted(e.target.value)}
                  placeholder={'Siemens Mobility\nBosch Industrial\nABB Group'}

                  style={{width: '100%', padding: 12, borderRadius: 6, outline: 'none', fontFamily: FONT, fontSize: 12.5, border: `1px solid ${T.border}`}}
                />
              )}

              {ready && (
                <div

                  style={{marginTop: 16, padding: 12, borderRadius: 6, display: 'flex', alignItems: 'flex-start', gap: 8, backgroundColor: T.amberSoft, border: '1px solid #FDE68A'}}
                >
                  <AlertCircle size={13} style={{ color: T.amber, marginTop: 2, flexShrink: 0 }} />
                  <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.text }}>
                    <span style={{ fontWeight: 500 }}>12 will be auto-excluded</span>
                    <span style={{ color: T.textMuted }}> · 4 already enriched · 8 on exclusion list</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: action card */}
        <div style={{gridColumn: 'span 1 / span 1'}}>
          <div
            style={{
              backgroundColor: T.bg, border: `1px solid ${T.border}`,
              borderRadius: 8, padding: 20, position: 'sticky', top: 20,
            }}
          >
            <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600, marginBottom: 4 }}>Ready to enrich</div>
            <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted, marginBottom: 16 }}>
              Deep research, scoring against your drivers, talking-points synthesis.
            </div>

            <dl style={{ marginBottom: 16 }}>
              <SummaryRow label="Drivers"        value={`${drivers.length} configured`} />
              <SummaryRow label="Exclusions"     value={`${exclusions.length} active`} />
              <SummaryRow label="Companies"      value={ready ? `${companyCount} (12 will be excluded)` : 'None added yet'} accent={ready} />
              <SummaryRow label="Estimated time" value={ready ? `~${Math.ceil(companyCount * 0.4)}s` : '—'} />
            </dl>

            <Button
              variant="primary" size="md"
              style={{width: '100%'}}
              disabled={!ready}
              rightIcon={<Sparkles size={13} />}
              onClick={() => onEnrich(companyCount)}
            >
              Enrich {ready ? `${companyCount - 12} companies` : 'companies'}
            </Button>

            <div style={{marginTop: 16, paddingTop: 16, borderTop: `1px solid ${T.border}`}}>
              <div style={{display: 'flex', alignItems: 'flex-start', gap: 8}}>
                <Info size={12} style={{ color: T.textSubtle, marginTop: 3, flexShrink: 0 }} />
                <p style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, lineHeight: 1.5 }}>
                  After enrichment, you can optionally generate lookalikes from your highest-scoring leads to expand the pipeline.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const StepNumStyle = (filled) => ({
  width: 22, height: 22, borderRadius: '50%',
  backgroundColor: filled ? T.text : T.bgSubtle,
  color: filled ? '#fff' : T.textMuted,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  fontFamily: FONT, fontSize: 11.5, fontWeight: 600, flexShrink: 0,
});

const SummaryRow = ({ label, value, accent = false }) => (
  <div style={{display: 'flex', justifyContent: 'space-between', paddingTop: 6, paddingBottom: 6, borderBottom: `1px solid ${T.border}`}}>
    <dt style={{ fontFamily: FONT, fontSize: 12, color: T.textMuted }}>{label}</dt>
    <dd style={{ fontFamily: FONT, fontSize: 12.5, fontWeight: accent ? 600 : 500, color: accent ? T.text : T.textMuted }}>
      {value}
    </dd>
  </div>
);

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · ENRICHMENT (live progress)
   ───────────────────────────────────────────────────────────────────────── */

function Enrichment({ setView, companyCount = 10 }) {
  const [progress, setProgress] = useState(0);
  const [talkingPoints, setTalkingPoints] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setProgress(p => Math.min(100, p + 6));
      setTalkingPoints(t => Math.min(companyCount * 3, t + 1));
    }, 400);
    return () => clearInterval(id);
  }, [companyCount]);

  const total = Math.min(companyCount, 10);
  const done = Math.floor((progress / 100) * total);
  const names = ['Siemens Mobility', 'Bosch Industrial', 'Iberdrola', 'Schneider Electric', 'ABB Group', 'Huawei Technologies', 'Gridspertise', 'Elevion Group', 'Kraken Technologies', 'Kaluza'].slice(0, total);

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 880}}>
      <PageHeader
        title="Enrichment in progress"
        subtitle="Grounding research with Google Search · scoring against drivers · synthesising talking points"
      />

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 16}}>
        <StatCard label="Companies processed" value={`${done} / ${total}`} sublabel={progress >= 100 ? 'Complete' : 'In progress'} />
        <StatCard label="Talking points synthesised" value={talkingPoints} sublabel="across all leads" />
        <StatCard label="ETA" value={`${Math.max(0, Math.round((100 - progress) * 1.2))}s`} />
      </div>

      <div

        style={{paddingLeft: 24, paddingRight: 24, paddingTop: 20, paddingBottom: 20, marginBottom: 16, backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8}}
      >
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12}}>
          <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>Overall progress</div>
          <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>{progress}%</div>
        </div>
        <div style={{ height: 6, borderRadius: 3, backgroundColor: T.bgSubtle, overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progress}%`, backgroundColor: T.red, transition: 'width 0.4s ease' }} />
        </div>
      </div>

      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8 }}>
        {names.map((name, i) => {
          const state =
            progress > (i + 1) * 10 ? 'done' :
            progress > i * 10 ? 'running' : 'pending';
          return (
            <div
              key={name}

              style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, borderTop: i > 0 ? `1px solid ${T.border}` : 'none'}}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                {state === 'done' && <CheckCircle2 size={14} style={{ color: T.green }} />}
                {state === 'running' && <Loader2 size={14} className="animate-spin" style={{ color: T.red }} />}
                {state === 'pending' && <Circle size={14} style={{ color: T.textFaint }} />}
                <span
                  style={{
                    fontFamily: FONT, fontSize: 13,
                    color: state === 'pending' ? T.textSubtle : T.text,
                    fontWeight: state === 'pending' ? 400 : 500,
                  }}
                >
                  {name}
                </span>
              </div>
              <span style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle }}>
                {state === 'done' && 'Scored · 3 talking points'}
                {state === 'running' && 'Researching…'}
                {state === 'pending' && 'Queued'}
              </span>
            </div>
          );
        })}
      </div>

      {progress >= 100 && (
        <div style={{marginTop: 24, display: 'flex', justifyContent: 'flex-end', gap: 8}}>
          <Button variant="secondary" onClick={() => setView('lookalikes')}>Expand via lookalikes</Button>
          <Button variant="primary" rightIcon={<ChevronRight size={13} />} onClick={() => setView('leads')}>
            Review leads
          </Button>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · LEADS
   ───────────────────────────────────────────────────────────────────────── */

function Leads({ setView, onOpenExport, onGenerateLookalikes }) {
  const [priority, setPriority] = useState('all');
  const [regionFilter, setRegionFilter] = useState([]);
  const [industryFilter, setIndustryFilter] = useState([]);
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(new Set());

  const filtered = useMemo(() => {
    let list = COMPANIES;
    if (priority !== 'all') list = list.filter(c => c.priority === priority);
    if (regionFilter.length) list = list.filter(c => regionFilter.includes(c.region));
    if (industryFilter.length) list = list.filter(c => industryFilter.includes(c.industry));
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(c =>
        c.name.toLowerCase().includes(q) ||
        c.industry.toLowerCase().includes(q) ||
        c.hq.toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => b.score - a.score);
  }, [priority, regionFilter, industryFilter, query]);

  const counts = {
    all: COMPANIES.length,
    hot: COMPANIES.filter(c => c.priority === 'hot').length,
    medium: COMPANIES.filter(c => c.priority === 'medium').length,
    low: COMPANIES.filter(c => c.priority === 'low').length,
  };

  const toggle = id => setSelected(s => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  const hasFilters = regionFilter.length > 0 || industryFilter.length > 0;

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1400, paddingBottom: 96}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Leads"
        subtitle="Enriched leads from your research runs, sorted by score. Select rows to export, or generate lookalikes from a chosen pattern."
      />

      {/* Filter strip */}
      <div style={{display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 16}}>
        {/* Priority tabs */}
        <div style={{display: 'flex', alignItems: 'center', gap: 4, paddingRight: 12, borderRight: `1px solid ${T.border}`}}>
          {[
            { k: 'all',    label: 'All' },
            { k: 'hot',    label: 'Hot' },
            { k: 'medium', label: 'Medium' },
            { k: 'low',    label: 'Low' },
          ].map(t => {
            const active = priority === t.k;
            return (
              <button
                key={t.k}
                onClick={() => setPriority(t.k)}

                style={{paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, borderRadius: 6, backgroundColor: active ? T.bg : 'transparent',
                  color: active ? T.text : T.textMuted,
                  border: `1px solid ${active ? T.border : 'transparent'}`,
                  fontFamily: FONT, fontSize: 12.5, fontWeight: active ? 500 : 400,
                  cursor: 'pointer',}}
              >
                {t.label}
                <span style={{ color: T.textFaint, marginLeft: 6 }}>{counts[t.k]}</span>
              </button>
            );
          })}
        </div>

        {/* Region multi-select */}
        <MultiSelect label="Region" options={REGIONS} value={regionFilter} onChange={setRegionFilter} />
        {/* Industry multi-select */}
        <MultiSelect label="Industry" options={INDUSTRIES} value={industryFilter} onChange={setIndustryFilter} />

        {hasFilters && (
          <Button
            variant="ghost" size="sm"
            onClick={() => { setRegionFilter([]); setIndustryFilter([]); }}
          >
            Clear filters
          </Button>
        )}

        <div
          style={{marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, borderRadius: 6, backgroundColor: T.bg, border: `1px solid ${T.border}`, width: 280}}
        >
          <MessageSquare size={13} style={{ color: T.textFaint }} />
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search or ask…"

            style={{backgroundColor: 'transparent', outline: 'none', flex: 1, fontFamily: FONT, fontSize: 12.5, color: T.text}}
          />
        </div>
      </div>

      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
              <Th width={40}>
                <input
                  type="checkbox"
                  onChange={e => setSelected(e.target.checked ? new Set(filtered.map(c => c.id)) : new Set())}
                  checked={selected.size === filtered.length && filtered.length > 0}
                />
              </Th>
              <Th>Company</Th>
              <Th align="right">Score</Th>
              <Th>Priority</Th>
              <Th>Region</Th>
              <Th>Talking points</Th>
              <Th>Next action</Th>
              <Th></Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(c => (
              <tr
                key={c.id}
                onClick={() => setView({ name: 'lead', leadId: c.id })}
                style={{ borderBottom: `1px solid ${T.border}`, cursor: 'pointer' }}
                onMouseEnter={e => e.currentTarget.style.backgroundColor = T.bgMuted}
                onMouseLeave={e => e.currentTarget.style.backgroundColor = T.bg}
              >
                <td style={{ padding: '12px 16px' }} onClick={e => e.stopPropagation()}>
                  <input type="checkbox" checked={selected.has(c.id)} onChange={() => toggle(c.id)} />
                </td>
                <Td>
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500, color: T.text }}>{c.name}</div>
                  <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 1 }}>
                    {c.industry} · {c.hq}
                  </div>
                </Td>
                <Td align="right">
                  <span style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600 }}>{c.score}</span>
                  {c.delta !== 0 && (
                    <span style={{
                      fontFamily: FONT, fontSize: 11, marginLeft: 6,
                      color: c.delta > 0 ? T.green : T.textSubtle,
                    }}>
                      {c.delta > 0 ? '+' : ''}{c.delta}
                    </span>
                  )}
                </Td>
                <Td>
                  {c.priority === 'hot'    && <Badge tone="hot">Hot</Badge>}
                  {c.priority === 'medium' && <Badge tone="medium">Medium</Badge>}
                  {c.priority === 'low'    && <Badge tone="low">Low</Badge>}
                </Td>
                <Td muted>{c.region}</Td>
                <Td>
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500, color: T.text, maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {c.talkingPoints[0]?.headline}
                  </div>
                  <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, marginTop: 2, maxWidth: 320, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    Signal: {c.signals[0]?.label}
                  </div>
                </Td>
                <Td muted>{c.nba}</Td>
                <Td align="right"><ChevronRight size={14} style={{ color: T.textFaint }} /></Td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} style={{ padding: 40, textAlign: 'center', fontFamily: FONT, fontSize: 13, color: T.textSubtle }}>
                  No leads match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Sticky selection action bar */}
      {selected.size > 0 && (
        <div
          style={{
            position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
            backgroundColor: T.text, color: '#fff', borderRadius: 8,
            padding: '10px 12px 10px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
            boxShadow: '0 12px 32px rgba(0,0,0,0.18)', zIndex: 30,
            fontFamily: FONT,
          }}
        >
          <span style={{ fontSize: 13 }}>
            <span style={{ fontWeight: 600 }}>{selected.size}</span> selected
          </span>
          <button
            onClick={() => setSelected(new Set())}
            style={{
              background: 'transparent', border: 'none', color: '#A1A1AA',
              fontFamily: FONT, fontSize: 12.5, cursor: 'pointer', padding: '4px 6px',
            }}
          >
            Clear
          </button>
          <div style={{ height: 18, width: 1, backgroundColor: '#404040' }} />
          <Button
            variant="secondary" size="sm"
            leftIcon={<Users size={12} />}
            onClick={() => onGenerateLookalikes(Array.from(selected))}
          >
            Generate lookalikes
          </Button>
          <Button
            variant="primary" size="sm"
            leftIcon={<Download size={12} />}
            onClick={onOpenExport}
          >
            Export to Salesforce
          </Button>
        </div>
      )}
    </div>
  );
}

function MultiSelect({ label, options, value, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{position: 'relative'}}>
      <button
        onClick={() => setOpen(!open)}

        style={{paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, borderRadius: 6, display: 'flex', alignItems: 'center', gap: 6, backgroundColor: value.length > 0 ? T.bg : 'transparent',
          color: value.length > 0 ? T.text : T.textMuted,
          border: `1px solid ${value.length > 0 ? T.border : 'transparent'}`,
          fontFamily: FONT, fontSize: 12.5, fontWeight: value.length > 0 ? 500 : 400,
          cursor: 'pointer',}}
      >
        {label}
        {value.length > 0 && <span style={{ color: T.textFaint }}>· {value.length}</span>}
        <ChevronRight size={11} style={{ transform: open ? 'rotate(90deg)' : 'rotate(0)', transition: 'transform 0.15s' }} />
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 30}} />
          <div

            style={{position: 'absolute', marginTop: 4, borderRadius: 6, paddingTop: 4, paddingBottom: 4, top: '100%', left: 0,
              backgroundColor: T.bg, border: `1px solid ${T.border}`,
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              minWidth: 180, zIndex: 40, maxHeight: 280, overflowY: 'auto',}}
          >
            {options.map(opt => {
              const checked = value.includes(opt);
              return (
                <label
                  key={opt}

                  style={{display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, fontFamily: FONT, fontSize: 12.5, cursor: 'pointer'}}
                  onMouseEnter={e => e.currentTarget.style.backgroundColor = T.bgMuted}
                  onMouseLeave={e => e.currentTarget.style.backgroundColor = T.bg}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onChange(checked ? value.filter(v => v !== opt) : [...value, opt])}
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · LEAD WORKSPACE (talking points headline)
   ───────────────────────────────────────────────────────────────────────── */

function LeadWorkspace({ leadId, onBack }) {
  const c = COMPANIES.find(x => x.id === leadId) || COMPANIES[0];
  const [tab, setTab] = useState('signals');
  const [feedback, setFeedback] = useState(null);

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1400}}>
      <button
        onClick={onBack}

        style={{display: 'flex', alignItems: 'center', gap: 6, marginBottom: 20, fontFamily: FONT, fontSize: 12.5, color: T.textMuted,
          background: 'transparent', border: 'none', cursor: 'pointer', padding: 0,}}
      >
        <ChevronLeft size={14} />
        Back to leads
      </button>

      {/* Breadcrumb showing source */}
      <div style={{marginBottom: 20, fontFamily: FONT, fontSize: 11.5, color: T.textSubtle}}>
        Source · <span style={{ color: T.text }}>{c.source}</span>
      </div>

      {/* Hero */}
      <div style={{display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 12}}>
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6}}>
            <h1 style={{ fontFamily: FONT, fontSize: 24, fontWeight: 600, color: T.text, letterSpacing: '-0.02em' }}>
              {c.name}
            </h1>
            {c.priority === 'hot' && <Badge tone="hot">Hot</Badge>}
            {c.priority === 'medium' && <Badge tone="medium">Medium</Badge>}
            {c.priority === 'low' && <Badge tone="low">Low</Badge>}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 13, color: T.textMuted }}>
            {c.industry} · {c.hq} · {c.geo}
          </div>
        </div>
        <div style={{display: 'flex', alignItems: 'flex-end', gap: 32}}>
          <div style={{textAlign: 'right'}}>
            <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
              Score
            </div>
            <div style={{ fontFamily: FONT, fontSize: 32, fontWeight: 600, letterSpacing: '-0.02em', lineHeight: 1, marginTop: 4 }}>
              {c.score}<span style={{ fontSize: 16, color: T.textFaint, fontWeight: 500 }}>/100</span>
            </div>
          </div>
          <div style={{textAlign: 'right'}}>
            <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600 }}>
              Confidence
            </div>
            <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 500, marginTop: 6 }}>
              {Math.round(c.confidence * 100)}%
              <span style={{ fontSize: 12, color: T.textSubtle, marginLeft: 6 }}>· {c.freshness}d fresh</span>
            </div>
          </div>
        </div>
      </div>

      <p style={{ fontFamily: FONT, fontSize: 14, color: T.textMuted, lineHeight: 1.55, marginBottom: 28, maxWidth: 820 }}>
        {c.description}
      </p>

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 24}}>
        <div className="space-y-6" style={{gridColumn: 'span 2 / span 2'}}>
          {/* TALKING POINTS — the new headline section */}
          <div
            style={{
              backgroundColor: T.bg,
              border: `1px solid ${T.border}`,
              borderRadius: 8,
            }}
          >
            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: `1px solid ${T.border}`}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                <Lightbulb size={15} style={{ color: T.red }} />
                <h2 style={{ fontFamily: FONT, fontSize: 14, fontWeight: 600, color: T.text }}>
                  Talking points
                </h2>
                <span style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle }}>
                  synthesised from {c.sources} sources
                </span>
              </div>
              <button
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  color: T.textMuted, fontFamily: FONT, fontSize: 12,
                  display: 'flex', alignItems: 'center', gap: 4,
                }}
              >
                <RefreshCw size={11} /> Regenerate
              </button>
            </div>
            <div className="space-y-4" style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16}}>
              {c.talkingPoints.map((tp, i) => (
                <div key={i} style={{display: 'flex', alignItems: 'flex-start', gap: 12, paddingTop: i > 0 ? 12 : 0,
                  borderTop: i > 0 ? `1px solid ${T.border}` : 'none',}}>
                  <div
                    style={{
                      width: 22, height: 22, borderRadius: 4,
                      backgroundColor: T.redSoft, color: T.red,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: FONT, fontSize: 11, fontWeight: 600, flexShrink: 0,
                      marginTop: 1,
                    }}
                  >
                    {i + 1}
                  </div>
                  <div>
                    <div style={{ fontFamily: FONT, fontSize: 14, color: T.text, fontWeight: 500, lineHeight: 1.4 }}>
                      {tp.headline}
                    </div>
                    <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted, marginTop: 4, lineHeight: 1.55 }}>
                      {tp.detail}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Tabs for the underlying research */}
          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8 }}>
            <div style={{display: 'flex', borderBottom: `1px solid ${T.border}`}}>
              {[
                { k: 'signals',    label: 'Signals' },
                { k: 'overview',   label: 'Overview' },
                { k: 'financials', label: 'Financials' },
                { k: 'jobs',       label: 'Jobs' },
                { k: 'sources',    label: 'Sources' },
              ].map(t => (
                <button
                  key={t.k}
                  onClick={() => setTab(t.k)}
                  style={{
                    padding: '10px 14px', background: 'transparent', border: 'none',
                    fontFamily: FONT, fontSize: 12.5,
                    color: tab === t.k ? T.text : T.textMuted,
                    fontWeight: tab === t.k ? 500 : 400,
                    borderBottom: tab === t.k ? `2px solid ${T.red}` : '2px solid transparent',
                    cursor: 'pointer', marginBottom: -1,
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 20, paddingBottom: 20}}>
              {tab === 'signals' && (
                <ul>
                  {c.signals.map((s, i) => (
                    <li
                      key={i}

                      style={{display: 'flex', alignItems: 'flex-start', gap: 12, paddingTop: 12, paddingBottom: 12, borderTop: i > 0 ? `1px solid ${T.border}` : 'none'}}
                    >
                      {s.type === 'expansion' && <TrendingUp size={14} style={{ marginTop: 2 }} />}
                      {s.type === 'hiring' && <Briefcase size={14} style={{ marginTop: 2 }} />}
                      {s.type === 'news' && <Newspaper size={14} style={{ marginTop: 2 }} />}
                      {s.type === 'product' && <Cpu size={14} style={{ marginTop: 2 }} />}
                      <div style={{flex: 1}}>
                        <div style={{ fontFamily: FONT, fontSize: 13, color: T.text, fontWeight: 500 }}>
                          {s.label}
                        </div>
                        <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 2, textTransform: 'capitalize' }}>
                          {s.type} · {s.date}
                        </div>
                      </div>
                      <ExternalLink size={12} style={{ color: T.textFaint }} />
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'overview' && (
                <dl style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', rowGap: 16, columnGap: 32}}>
                  <Field label="CEO" value={c.ceo} />
                  <Field label="Employees" value={c.employees} />
                  <Field label="Revenue" value={c.revenue} />
                  <Field label="Geography" value={c.geo} />
                  <Field label="Competitors" value={c.competitors.join(', ')} />
                  <Field label="Key contact" value={`${c.contact.name} · ${c.contact.role}`} />
                  <Field label="Email" value={c.contact.email} />
                </dl>
              )}
              {tab === 'financials' && (
                <dl style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', rowGap: 16, columnGap: 32}}>
                  <Field label="Annual revenue" value={c.revenue} />
                  <Field label="Revenue trend" value="Growth — single digits" />
                  <Field label="Funding raised" value="—" />
                  <Field label="Revenue model" value="Hardware + services + recurring" />
                </dl>
              )}
              {tab === 'jobs' && (
                <ul>
                  {['Senior IoT Architect — Munich', 'IoT Cloud Engineer — Bangalore', 'Telecom Engineer — Istanbul', 'Chief Cloud Architect — Bangalore'].map((j, i) => (
                    <li key={j}
                      style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, paddingBottom: 10, borderTop: i > 0 ? `1px solid ${T.border}` : 'none'}}
                    >
                      <span style={{ fontFamily: FONT, fontSize: 13 }}>{j}</span>
                      <ExternalLink size={12} style={{ color: T.textFaint }} />
                    </li>
                  ))}
                </ul>
              )}
              {tab === 'sources' && (
                <ul>
                  {['company.com', 'investor-relations Q1 2026', 'reuters.com', 'linkedin.com', 'crunchbase.com', 'gartner.com'].slice(0, c.sources).map((s, i) => (
                    <li key={i}
                      style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, paddingBottom: 10, borderTop: i > 0 ? `1px solid ${T.border}` : 'none'}}
                    >
                      <span style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted }}>{s}</span>
                      <Badge tone="success">Verified</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* Side column */}
        <div className="space-y-4" style={{gridColumn: 'span 1 / span 1'}}>
          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 20 }}>
            <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 600, marginBottom: 8 }}>
              Next best action
            </div>
            <div style={{ fontFamily: FONT, fontSize: 16, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
              {c.nba}
            </div>
            <div style={{marginTop: 8}}>
              <Badge tone={c.nbaConfidence === 'high' ? 'hot' : c.nbaConfidence === 'medium' ? 'medium' : 'low'}>
                {c.nbaConfidence} confidence
              </Badge>
            </div>
            <div
              style={{
                marginTop: 16, padding: 12, borderRadius: 6,
                backgroundColor: T.bgMuted, border: `1px solid ${T.border}`,
              }}
            >
              <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                Draft outreach
              </div>
              <p style={{ fontFamily: FONT, fontSize: 12.5, color: T.text, lineHeight: 1.55 }}>
                Hi {c.contact.name.split(' ')[1] || c.contact.name} — {c.talkingPoints[0]?.headline.toLowerCase()}. We help companies like yours connect IoT fleets across {c.geo.toLowerCase()}. Would a 20-min call next week be useful?
              </p>
              <div style={{display: 'flex', gap: 8, marginTop: 12}}>
                <Button variant="dark" size="sm" leftIcon={<Send size={11} />}>Send</Button>
                <Button variant="secondary" size="sm" leftIcon={<Copy size={11} />}>Copy</Button>
              </div>
            </div>
          </div>

          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 20 }}>
            <SectionTitle title="Score breakdown" />
            <div className="space-y-3" style={{marginTop: 12}}>
              {Object.entries(c.drivers).map(([k, v]) => (
                <div key={k}>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: 4}}>
                    <span style={{ fontFamily: FONT, fontSize: 12, color: T.text, textTransform: 'capitalize' }}>
                      {k.replace(/_/g, ' ')}
                    </span>
                    <span style={{ fontFamily: FONT, fontSize: 11.5, color: T.textMuted }}>{v.toFixed(1)}</span>
                  </div>
                  <div style={{ height: 3, borderRadius: 2, backgroundColor: T.bgSubtle, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${v * 100}%`, backgroundColor: v >= 0.8 ? T.text : v >= 0.5 ? T.amber : T.textFaint }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 20 }}>
            <SectionTitle title="Suggested products" />
            <ul className="space-y-1.5" style={{marginTop: 8}}>
              {c.products.map(p => (
                <li key={p} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6, paddingBottom: 6}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                    <Layers size={12} style={{ color: T.textSubtle }} />
                    <span style={{ fontFamily: FONT, fontSize: 12.5, color: T.text }}>{p}</span>
                  </div>
                  <ChevronRight size={12} style={{ color: T.textFaint }} />
                </li>
              ))}
            </ul>
          </div>

          <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, padding: 20 }}>
            <SectionTitle title="Mark outcome" hint="Refines future scoring across the team." />
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 8, marginTop: 12}}>
              {[
                { k: 'good', label: 'Good lead', icon: ThumbsUp },
                { k: 'bad', label: 'Not a fit', icon: ThumbsDown },
                { k: 'converted', label: 'Converted', icon: CheckCircle2 },
                { k: 'irrelevant', label: 'Irrelevant', icon: X },
              ].map(f => {
                const Ic = f.icon;
                const active = feedback === f.k;
                return (
                  <button
                    key={f.k}
                    onClick={() => setFeedback(f.k)}

                    style={{display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, paddingTop: 8, paddingBottom: 8, borderRadius: 6, backgroundColor: active ? T.text : T.bg,
                      color: active ? '#fff' : T.textMuted,
                      border: `1px solid ${active ? T.text : T.border}`,
                      fontFamily: FONT, fontSize: 12, fontWeight: 500,
                      cursor: 'pointer',}}
                  >
                    <Ic size={12} /> {f.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · LOOKALIKES (with selection → enrichment)
   ───────────────────────────────────────────────────────────────────────── */

function Lookalikes({ setView, onEnrichLookalikes, seedSelection, onClearSeedSelection }) {
  const [seedMode, setSeedMode] = useState(seedSelection?.length ? 'leads' : 'account'); // account | url | file | leads
  const [seed, setSeed] = useState('siemens');
  const [urlInput, setUrlInput] = useState('');
  const [fileInput, setFileInput] = useState(null);
  const [region, setRegion] = useState([]);
  const [industry, setIndustry] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [count, setCount] = useState(8);
  const [similarity, setSimilarity] = useState('medium');
  const [generated, setGenerated] = useState(false);
  const [selected, setSelected] = useState(new Set());

  // If user arrives here from Leads bulk action, default to 'leads' seed mode
  useEffect(() => {
    if (seedSelection?.length) setSeedMode('leads');
  }, [seedSelection]);

  const lookalikes = [
    { id: 'la1', name: 'Alstom Mobility',  why: 'Direct rail competitor — high IoT exposure, multi-country fleet', score: 84, region: 'France', industry: 'Rail & transport' },
    { id: 'la2', name: 'Hitachi Rail',     why: 'Rail signalling + connected fleet, growing IoT footprint',         score: 81, region: 'APAC',   industry: 'Rail & transport' },
    { id: 'la3', name: 'CAF',              why: 'Rail manufacturer adopting connected diagnostics',                  score: 73, region: 'Iberia', industry: 'Rail & transport' },
    { id: 'la4', name: 'Stadler Rail',     why: 'Smart-train manufacturer, NB-IoT pilots underway',                  score: 71, region: 'DACH',   industry: 'Rail & transport' },
    { id: 'la5', name: 'Wabtec',           why: 'Rail tech, growing telemetry product line',                         score: 69, region: 'APAC',   industry: 'Rail & transport' },
    { id: 'la6', name: 'Knorr-Bremse',     why: 'Rail components with growing IoT services portfolio',               score: 67, region: 'DACH',   industry: 'Rail & transport' },
    { id: 'la7', name: 'Trainline',        why: 'Connected travel — adjacency to rail IoT',                          score: 58, region: 'UK',     industry: 'Rail & transport' },
    { id: 'la8', name: 'Thales Transport', why: 'Rail signalling and supervision systems',                            score: 64, region: 'France', industry: 'Rail & transport' },
  ];

  const ready = seedMode === 'account' ? seed
    : seedMode === 'url' ? urlInput.trim()
    : seedMode === 'leads' ? (seedSelection?.length > 0)
    : fileInput;

  const seedSelectionCompanies = useMemo(() => {
    if (!seedSelection) return [];
    return COMPANIES.filter(c => seedSelection.includes(c.id));
  }, [seedSelection]);

  const toggle = id => setSelected(s => {
    const n = new Set(s);
    n.has(id) ? n.delete(id) : n.add(id);
    return n;
  });

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1400, paddingBottom: 96}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Lookalikes"
        subtitle="Generate net-new leads that share patterns with your best accounts. Selected candidates are sent through the same enrichment pipeline and land in Leads."
      />

      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 24}}>
        {/* CONFIG (left, sticky) */}
        <div style={{gridColumn: 'span 1 / span 1'}}>
          <div
            style={{
              backgroundColor: T.bg, border: `1px solid ${T.border}`,
              borderRadius: 8, padding: 20, position: 'sticky', top: 20,
            }}
          >
            <SectionTitle title="Seed" hint="Where the pattern comes from" />
            <div style={{display: 'flex', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: 6, marginBottom: 12, marginTop: 4, backgroundColor: T.bgSubtle}}>
              {[
                { k: 'account', label: 'Account' },
                { k: 'leads',   label: `From Leads${seedSelection?.length ? ` · ${seedSelection.length}` : ''}` },
                { k: 'url',     label: 'URL' },
                { k: 'file',    label: 'File' },
              ].map(t => {
                const active = seedMode === t.k;
                return (
                  <button
                    key={t.k}
                    onClick={() => setSeedMode(t.k)}
                    style={{
                      flex: 1, padding: '4px 8px', borderRadius: 4,
                      backgroundColor: active ? T.bg : 'transparent',
                      color: active ? T.text : T.textMuted,
                      border: active ? `1px solid ${T.border}` : '1px solid transparent',
                      fontFamily: FONT, fontSize: 11.5, fontWeight: 500,
                      cursor: 'pointer', whiteSpace: 'nowrap',
                    }}
                  >
                    {t.label}
                  </button>
                );
              })}
            </div>

            {seedMode === 'account' && (
              <select
                value={seed}
                onChange={e => setSeed(e.target.value)}

                style={{width: '100%', paddingLeft: 12, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 6, outline: 'none', marginBottom: 16, fontFamily: FONT, fontSize: 12.5, color: T.text,
                  border: `1px solid ${T.border}`, backgroundColor: T.bg,}}
              >
                {COMPANIES.map(c => (
                  <option key={c.id} value={c.id}>{c.name} (score {c.score})</option>
                ))}
              </select>
            )}

            {seedMode === 'leads' && (
              <div style={{ marginBottom: 16 }}>
                {seedSelectionCompanies.length === 0 ? (
                  <div style={{
                    padding: 12, borderRadius: 6,
                    backgroundColor: T.bgMuted, border: `1px solid ${T.border}`,
                    fontFamily: FONT, fontSize: 12, color: T.textMuted,
                  }}>
                    No leads selected. Go to <button
                      onClick={() => setView('leads')}
                      style={{ background: 'transparent', border: 'none', color: T.red, textDecoration: 'underline', cursor: 'pointer', fontFamily: FONT, fontSize: 12, padding: 0 }}
                    >Leads</button> to choose accounts to seed from.
                  </div>
                ) : (
                  <div style={{
                    padding: 10, borderRadius: 6,
                    backgroundColor: T.blueSoft, border: '1px solid #DBEAFE',
                  }}>
                    <div style={{ fontFamily: FONT, fontSize: 11, color: T.blue, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 6 }}>
                      Seeded from {seedSelectionCompanies.length} selected {seedSelectionCompanies.length === 1 ? 'lead' : 'leads'}
                    </div>
                    <div style={{ fontFamily: FONT, fontSize: 12, color: T.text, lineHeight: 1.5 }}>
                      {seedSelectionCompanies.map(c => c.name).join(', ')}
                    </div>
                    <button
                      onClick={onClearSeedSelection}
                      style={{
                        marginTop: 8, background: 'transparent', border: 'none',
                        color: T.textMuted, fontFamily: FONT, fontSize: 11,
                        cursor: 'pointer', padding: 0, textDecoration: 'underline',
                      }}
                    >
                      Clear and choose different seed
                    </button>
                  </div>
                )}
              </div>
            )}

            {seedMode === 'url' && (
              <textarea
                rows={2}
                value={urlInput}
                onChange={e => setUrlInput(e.target.value)}
                placeholder="https://www.enlit.world/exhibitors"

                style={{width: '100%', padding: 8, borderRadius: 6, outline: 'none', marginBottom: 16, fontFamily: FONT, fontSize: 12, border: `1px solid ${T.border}`}}
              />
            )}

            {seedMode === 'file' && (
              !fileInput ? (
                <div

                  style={{textAlign: 'center', paddingTop: 20, paddingBottom: 20, borderRadius: 6, marginBottom: 16, border: `1px dashed ${T.borderStrong}`, backgroundColor: T.bgMuted}}
                >
                  <Upload size={16} style={{ color: T.textFaint, margin: '0 auto 6px' }} />
                  <div style={{ fontFamily: FONT, fontSize: 12, color: T.text }}>Upload seed accounts</div>
                  <Button variant="secondary" size="sm" style={{marginTop: 8}} onClick={() => setFileInput({ name: 'gold_accounts.xlsx', rows: 100 })}>
                    Browse
                  </Button>
                </div>
              ) : (
                <div

                  style={{padding: 8, marginBottom: 16, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `1px solid ${T.border}`, backgroundColor: T.bgMuted}}
                >
                  <div style={{display: 'flex', alignItems: 'center', gap: 8}}>
                    <FileSpreadsheet size={14} />
                    <div>
                      <div style={{ fontFamily: FONT, fontSize: 12, fontWeight: 500 }}>{fileInput.name}</div>
                      <div style={{ fontFamily: FONT, fontSize: 11, color: T.textSubtle }}>{fileInput.rows} accounts</div>
                    </div>
                  </div>
                  <button onClick={() => setFileInput(null)} style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}>
                    <X size={12} />
                  </button>
                </div>
              )
            )}

            <SectionTitle title="Filters" />
            <div className="space-y-3" style={{marginBottom: 16}}>
              <div>
                <Label>Region</Label>
                <MultiSelectCompact options={REGIONS} value={region} onChange={setRegion} placeholder="Any region" />
              </div>
              <div>
                <Label>Industry</Label>
                <MultiSelectCompact options={INDUSTRIES} value={industry} onChange={setIndustry} placeholder="Any industry" />
              </div>
            </div>

            <SectionTitle title="Refine with a prompt" hint="Optional natural-language brief" />
            <textarea
              rows={3}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              placeholder='e.g. "Mid-size German manufacturers with EV-charging plans, multi-region footprint"'

              style={{width: '100%', padding: 8, borderRadius: 6, outline: 'none', marginBottom: 16, fontFamily: FONT, fontSize: 12, border: `1px solid ${T.border}`}}
            />

            <div style={{marginBottom: 12}}>
              <Label>Similarity</Label>
              <div style={{display: 'flex', gap: 6}}>
                {['high', 'medium', 'low'].map(s => (
                  <button
                    key={s}
                    onClick={() => setSimilarity(s)}
                    style={{
                      flex: 1, padding: '6px 8px', borderRadius: 4,
                      backgroundColor: similarity === s ? T.text : T.bg,
                      color: similarity === s ? '#fff' : T.textMuted,
                      border: `1px solid ${similarity === s ? T.text : T.border}`,
                      fontFamily: FONT, fontSize: 12, fontWeight: 500,
                      cursor: 'pointer', textTransform: 'capitalize',
                    }}
                  >
                    {s === 'high' ? 'Tight' : s === 'medium' ? 'Balanced' : 'Loose'}
                  </button>
                ))}
              </div>
            </div>

            <div style={{marginBottom: 16}}>
              <Label>Count: <span style={{ color: T.text, fontWeight: 500 }}>{count}</span></Label>
              <input
                type="range" min="3" max="25" value={count}
                onChange={e => setCount(+e.target.value)}

                style={{width: '100%', accentColor: T.red}}
              />
            </div>

            <Button variant="primary" size="md" style={{width: '100%'}} onClick={() => setGenerated(true)} disabled={!ready}>
              Generate
            </Button>
          </div>
        </div>

        {/* RESULTS (right) */}
        <div style={{gridColumn: 'span 2 / span 2'}}>
          {!generated ? (
            <div

              style={{display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', backgroundColor: T.bg, border: `1px dashed ${T.borderStrong}`,
                borderRadius: 8, padding: 60, height: 420,}}
            >
              <div style={{ maxWidth: 320 }}>
                <Users size={20} style={{ color: T.textFaint, margin: '0 auto 8px' }} />
                <div style={{ fontFamily: FONT, fontSize: 14, fontWeight: 500 }}>No lookalikes generated yet</div>
                <p style={{ fontFamily: FONT, fontSize: 12.5, color: T.textSubtle, marginTop: 4 }}>
                  Choose a seed (an account, URL, or file), add region/industry filters and an optional prompt, then generate.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div

                style={{marginBottom: 12, padding: 12, borderRadius: 6, backgroundColor: T.blueSoft, border: '1px solid #DBEAFE'}}
              >
                <div style={{ fontFamily: FONT, fontSize: 11, color: T.blue, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: 3 }}>
                  Pattern identified
                </div>
                <div style={{ fontFamily: FONT, fontSize: 13, color: T.text, lineHeight: 1.5 }}>
                  Global rail-transport IoT manufacturers with multi-network connectivity and high device-volume footprint.
                  {prompt && <> Filtered for: <em style={{ fontStyle: 'normal', color: T.textMuted }}>"{prompt}"</em></>}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: T.bg, border: `1px solid ${T.border}`,
                  borderRadius: 8, overflow: 'hidden',
                }}
              >
                <table style={{width: '100%', borderCollapse: 'collapse'}}>
                  <thead>
                    <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
                      <Th width={40}>
                        <input
                          type="checkbox"
                          onChange={e => setSelected(e.target.checked ? new Set(lookalikes.slice(0, count).map(l => l.id)) : new Set())}
                          checked={selected.size === Math.min(lookalikes.length, count) && selected.size > 0}
                        />
                      </Th>
                      <Th>Company</Th>
                      <Th>Why it matches</Th>
                      <Th>Region</Th>
                      <Th align="right">Est. score</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {lookalikes.slice(0, count).map(la => (
                      <tr key={la.id} style={{ borderBottom: `1px solid ${T.border}` }}>
                        <td style={{ padding: '12px 16px' }}>
                          <input
                            type="checkbox"
                            checked={selected.has(la.id)}
                            onChange={() => toggle(la.id)}
                          />
                        </td>
                        <Td>
                          <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>{la.name}</span>
                          <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle, marginTop: 1 }}>
                            {la.industry}
                          </div>
                        </Td>
                        <Td muted>{la.why}</Td>
                        <Td muted>{la.region}</Td>
                        <Td align="right">
                          <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>~{la.score}</span>
                        </Td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Selection action bar */}
              {selected.size > 0 && (
                <div

                  style={{marginTop: 16, paddingLeft: 16, paddingRight: 16, paddingTop: 12, paddingBottom: 12, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', backgroundColor: T.text, color: '#fff'}}
                >
                  <div style={{ fontFamily: FONT, fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{selected.size}</span> selected — ready to send to enrichment
                  </div>
                  <div style={{display: 'flex', gap: 8}}>
                    <Button variant="ghost" size="sm" onClick={() => setSelected(new Set())} style={{color: '#fff', color: '#fff'}}>
                      Clear
                    </Button>
                    <Button variant="primary" size="sm" rightIcon={<Sparkles size={12} />} onClick={() => onEnrichLookalikes(selected.size)}>
                      Send {selected.size} to enrichment
                    </Button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function MultiSelectCompact({ options, value, onChange, placeholder }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{position: 'relative'}}>
      <button
        onClick={() => setOpen(!open)}

        style={{paddingLeft: 10, paddingRight: 10, paddingTop: 6, paddingBottom: 6, borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%', backgroundColor: T.bg, border: `1px solid ${T.border}`,
          fontFamily: FONT, fontSize: 12.5, color: value.length ? T.text : T.textSubtle,
          cursor: 'pointer',}}
      >
        <span>{value.length ? value.join(', ') : placeholder}</span>
        <ChevronRight size={11} style={{ transform: open ? 'rotate(90deg)' : 'rotate(0)' }} />
      </button>
      {open && (
        <>
          <div onClick={() => setOpen(false)} style={{position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 30}} />
          <div

            style={{position: 'absolute', marginTop: 4, borderRadius: 6, paddingTop: 4, paddingBottom: 4, top: '100%', left: 0, right: 0,
              backgroundColor: T.bg, border: `1px solid ${T.border}`,
              boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
              zIndex: 40, maxHeight: 200, overflowY: 'auto',}}
          >
            {options.map(opt => {
              const checked = value.includes(opt);
              return (
                <label
                  key={opt}

                  style={{display: 'flex', alignItems: 'center', gap: 8, paddingLeft: 10, paddingRight: 10, paddingTop: 6, paddingBottom: 6, fontFamily: FONT, fontSize: 12, cursor: 'pointer'}}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onChange(checked ? value.filter(v => v !== opt) : [...value, opt])}
                  />
                  {opt}
                </label>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · ACCOUNTS
   ───────────────────────────────────────────────────────────────────────── */

function Accounts({ setView }) {
  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1280}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Accounts"
        subtitle="Existing Vodafone Business book — surface upsell, cross-sell and subsidiary opportunities."
      />
      <div style={{display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12, marginBottom: 32}}>
        <StatCard label="Active customers"         value="2,418" sublabel="42 added this quarter" />
        <StatCard label="Whitespace opportunities" value="186"   sublabel="18 detected this week" />
        <StatCard label="Subsidiary signals"       value="74"    sublabel="across 31 parents" />
      </div>

      <SectionTitle title="Top whitespace opportunities · last 14 days" />
      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
              <Th>Account</Th>
              <Th>Current product</Th>
              <Th>Detected signal</Th>
              <Th>Suggested</Th>
              <Th align="right">Opportunity</Th>
            </tr>
          </thead>
          <tbody>
            {[
              { acc: 'Deutsche Post DHL', cur: 'Mobile voice + data',   sig: 'Logistics fleet expanding to 18k assets', up: 'Global IoT Connectivity', val: '€2.4M' },
              { acc: 'Vaillant Group',    cur: 'Fixed line + MPLS',     sig: 'Smart-thermostat product launch',          up: 'NB-IoT + eSIM Manager',   val: '€1.1M' },
              { acc: 'EnBW',              cur: 'NB-IoT smart-metering', sig: 'EV-charging network growth',               up: 'Private 5G',              val: '€3.8M' },
              { acc: 'Liebherr',          cur: 'Mobile + global SIM',   sig: 'Crane telemetry project announced',        up: 'Edge SIM + analytics',    val: '€940K' },
            ].map((r, i) => (
              <tr key={i} style={{ borderBottom: `1px solid ${T.border}` }}>
                <Td><span style={{ fontWeight: 500 }}>{r.acc}</span></Td>
                <Td muted>{r.cur}</Td>
                <Td>{r.sig}</Td>
                <Td muted>{r.up}</Td>
                <Td align="right">
                  <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 600 }}>{r.val}</span>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · SCORING DRIVERS (working Add Driver)
   ───────────────────────────────────────────────────────────────────────── */

function DriversView({ drivers, setDrivers, setView, notify, askConfirm }) {
  const [editingId, setEditingId] = useState(null);

  const total = drivers.reduce((s, d) => s + d.weight, 0);

  const addDriver = () => {
    const newId = `d${Date.now()}`;
    setDrivers([
      ...drivers,
      { id: newId, key: 'new_driver', prompt: '', eval: '', weight: 0 },
    ]);
    setEditingId(newId);
    notify('New driver added', 'Configure prompt, evaluation logic and weight.', 'info');
  };

  const updateDriver = (id, field, value) => {
    setDrivers(drivers.map(d => d.id === id ? { ...d, [field]: value } : d));
  };

  const removeDriver = (id) => {
    const d = drivers.find(x => x.id === id);
    askConfirm({
      title: `Remove driver "${d?.key}"?`,
      body: 'This change takes effect on the next enrichment run.',
      confirmLabel: 'Remove',
      destructive: false,
      onConfirm: () => {
        setDrivers(drivers.filter(x => x.id !== id));
        if (editingId === id) setEditingId(null);
        notify('Driver removed', `"${d?.key}" will not be used in future runs.`);
      },
    });
  };

  const saveChanges = () => {
    if (total !== 100) {
      notify('Weights must sum to 100', `Currently ${total}. Adjust before saving.`, 'error');
      return;
    }
    setEditingId(null);
    notify('Scoring drivers saved', 'Changes will apply to the next enrichment run.');
  };

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1200}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Scoring drivers"
        subtitle="Each driver becomes a research prompt + evaluation rule. Weights determine influence on the overall lead score."
        actions={
          <>
            <Button variant="secondary" leftIcon={<Plus size={13} />} onClick={addDriver}>Add driver</Button>
            <Button variant="primary" onClick={saveChanges}>Save changes</Button>
          </>
        }
      />

      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
              <Th width={200}>Driver key</Th>
              <Th>Research prompt</Th>
              <Th>Evaluation logic</Th>
              <Th align="right" width={100}>Weight</Th>
              <Th width={40}></Th>
            </tr>
          </thead>
          <tbody>
            {drivers.map((d, i) => {
              const isEditing = editingId === d.id;
              return (
                <tr
                  key={d.id}
                  style={{ borderBottom: i < drivers.length - 1 ? `1px solid ${T.border}` : 'none' }}
                  onClick={() => setEditingId(d.id)}
                >
                  <Td>
                    {isEditing ? (
                      <input
                        autoFocus
                        value={d.key}
                        onChange={e => updateDriver(d.id, 'key', e.target.value)}
                        onClick={e => e.stopPropagation()}
                        style={{
                          fontFamily: 'ui-monospace, monospace', fontSize: 12,
                          padding: '4px 8px', borderRadius: 4,
                          border: `1px solid ${T.border}`, width: '100%', outline: 'none',
                        }}
                      />
                    ) : (
                      <code style={{ fontFamily: 'ui-monospace, monospace', fontSize: 12, color: T.text }}>
                        {d.key}
                      </code>
                    )}
                  </Td>
                  <Td muted>
                    {isEditing ? (
                      <input
                        value={d.prompt}
                        onChange={e => updateDriver(d.id, 'prompt', e.target.value)}
                        onClick={e => e.stopPropagation()}
                        placeholder="What should the AI research?"
                        style={{
                          fontFamily: FONT, fontSize: 12.5,
                          padding: '4px 8px', borderRadius: 4,
                          border: `1px solid ${T.border}`, width: '100%', outline: 'none',
                        }}
                      />
                    ) : (
                      d.prompt || <span style={{ color: T.textFaint }}>Click to add prompt</span>
                    )}
                  </Td>
                  <Td muted>
                    {isEditing ? (
                      <input
                        value={d.eval}
                        onChange={e => updateDriver(d.id, 'eval', e.target.value)}
                        onClick={e => e.stopPropagation()}
                        placeholder="How to score the result?"
                        style={{
                          fontFamily: FONT, fontSize: 12.5,
                          padding: '4px 8px', borderRadius: 4,
                          border: `1px solid ${T.border}`, width: '100%', outline: 'none',
                        }}
                      />
                    ) : (
                      d.eval || <span style={{ color: T.textFaint }}>Click to add logic</span>
                    )}
                  </Td>
                  <Td align="right">
                    {isEditing ? (
                      <input
                        type="number" min="0" max="100"
                        value={d.weight}
                        onChange={e => updateDriver(d.id, 'weight', parseInt(e.target.value || 0))}
                        onClick={e => e.stopPropagation()}
                        style={{
                          fontFamily: FONT, fontSize: 13, fontWeight: 500,
                          padding: '4px 8px', borderRadius: 4, textAlign: 'right',
                          border: `1px solid ${T.border}`, width: 70, outline: 'none',
                        }}
                      />
                    ) : (
                      <span style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>{d.weight}</span>
                    )}
                  </Td>
                  <Td align="right">
                    <button
                      onClick={e => { e.stopPropagation(); removeDriver(d.id); }}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}
                    >
                      <Trash2 size={13} style={{ color: T.textFaint }} />
                    </button>
                  </Td>
                </tr>
              );
            })}
            <tr style={{ backgroundColor: T.bgMuted }}>
              <td colSpan={3} style={{ padding: '10px 16px', fontFamily: FONT, fontSize: 12.5, color: T.textMuted, fontWeight: 500 }}>
                Total weight {total !== 100 && '(should sum to 100)'}
              </td>
              <td style={{ padding: '10px 16px', textAlign: 'right', fontFamily: FONT, fontSize: 13, fontWeight: 600, color: total === 100 ? T.text : T.amber }}>
                {total}
              </td>
              <td></td>
            </tr>
          </tbody>
        </table>
      </div>

      <p style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 12 }}>
        Click any row to edit. Changes affect new enrichment runs.
      </p>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   VIEW · EXCLUSIONS (with upload + manual add)
   ───────────────────────────────────────────────────────────────────────── */

function ExclusionsView({ exclusions, setExclusions, setView, notify, askConfirm }) {
  const [tagFilter, setTagFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [uploaded, setUploaded] = useState(null);

  const filtered = useMemo(() => {
    if (tagFilter === 'all') return exclusions;
    return exclusions.filter(e => e.tag === tagFilter);
  }, [tagFilter, exclusions]);

  const counts = {
    all: exclusions.length,
    competitor: exclusions.filter(e => e.tag === 'competitor').length,
    customer: exclusions.filter(e => e.tag === 'customer').length,
    reviewed: exclusions.filter(e => e.tag === 'reviewed').length,
  };

  const handleUploadConfirm = () => {
    if (!uploaded) return;
    const newOnes = ['Vodacom', 'O2', 'Three Group'].map((n, i) => ({
      id: `e${Date.now()}_${i}`,
      name: n,
      reason: 'Existing customer (bulk upload)',
      added: 'Today',
      tag: 'customer',
    }));
    setExclusions([...exclusions, ...newOnes]);
    setUploaded(null);
    notify(`${newOnes.length} companies added to exclusions`, 'They will be filtered from all future research runs.');
  };

  const handleRemove = (id) => {
    const item = exclusions.find(e => e.id === id);
    askConfirm({
      title: `Remove "${item?.name}" from exclusions?`,
      body: 'This company will be eligible for future research runs again.',
      confirmLabel: 'Remove',
      onConfirm: () => {
        setExclusions(exclusions.filter(x => x.id !== id));
        notify('Removed from exclusions', `"${item?.name}" can now appear in research results.`);
      },
    });
  };

  return (
    <div style={{paddingLeft: 40, paddingRight: 40, paddingTop: 32, paddingBottom: 32, maxWidth: 1100}}>
      <BackBar to="Overview" onClick={() => setView('overview')} />
      <PageHeader
        title="Exclusions"
        subtitle="Companies excluded from research across all campaigns. Used to deduplicate uploads automatically."
        actions={
          <>
            <Button variant="secondary" leftIcon={<Upload size={13} />} onClick={() => setUploaded({ pending: true })}>
              Upload customer file
            </Button>
            <Button variant="primary" leftIcon={<Plus size={13} />} onClick={() => setShowAddModal(true)}>
              Add company
            </Button>
          </>
        }
      />

      {/* Upload pending bar */}
      {uploaded?.pending && (
        <div

          style={{marginBottom: 16, padding: 16, borderRadius: 6, backgroundColor: T.bg, border: `1px solid ${T.border}`}}
        >
          {!uploaded.name ? (
            <div

              style={{textAlign: 'center', paddingTop: 24, paddingBottom: 24, borderRadius: 6, border: `1px dashed ${T.borderStrong}`, backgroundColor: T.bgMuted}}
            >
              <Upload size={18} style={{ color: T.textFaint, margin: '0 auto 6px' }} />
              <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>Upload existing customer list</div>
              <div style={{ fontFamily: FONT, fontSize: 12, color: T.textSubtle, marginTop: 4 }}>
                CSV or Excel — companies will be tagged as Existing customer
              </div>
              <Button variant="secondary" size="sm" style={{marginTop: 12}} onClick={() => setUploaded({ pending: true, name: 'vodafone_customers_q2.xlsx', rows: 3 })}>
                Browse files
              </Button>
            </div>
          ) : (
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}>
              <div style={{display: 'flex', alignItems: 'center', gap: 12}}>
                <FileSpreadsheet size={16} />
                <div>
                  <div style={{ fontFamily: FONT, fontSize: 13, fontWeight: 500 }}>{uploaded.name}</div>
                  <div style={{ fontFamily: FONT, fontSize: 11.5, color: T.textSubtle }}>
                    {uploaded.rows} companies will be added as Existing customer
                  </div>
                </div>
              </div>
              <div style={{display: 'flex', gap: 8}}>
                <Button variant="ghost" size="sm" onClick={() => setUploaded(null)}>Cancel</Button>
                <Button variant="primary" size="sm" onClick={handleUploadConfirm}>Confirm upload</Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Filter tabs */}
      <div style={{display: 'flex', alignItems: 'center', gap: 4, marginBottom: 16}}>
        {[
          { k: 'all',        label: 'All' },
          { k: 'competitor', label: 'Competitors' },
          { k: 'customer',   label: 'Existing customers' },
          { k: 'reviewed',   label: 'Reviewed — no fit' },
        ].map(t => {
          const active = tagFilter === t.k;
          return (
            <button
              key={t.k}
              onClick={() => setTagFilter(t.k)}

              style={{paddingLeft: 12, paddingRight: 12, paddingTop: 6, paddingBottom: 6, borderRadius: 6, backgroundColor: active ? T.bg : 'transparent',
                color: active ? T.text : T.textMuted,
                border: `1px solid ${active ? T.border : 'transparent'}`,
                fontFamily: FONT, fontSize: 12.5, fontWeight: active ? 500 : 400,
                cursor: 'pointer',}}
            >
              {t.label}
              <span style={{ color: T.textFaint, marginLeft: 6 }}>{counts[t.k]}</span>
            </button>
          );
        })}
      </div>

      <div style={{ backgroundColor: T.bg, border: `1px solid ${T.border}`, borderRadius: 8, overflow: 'hidden' }}>
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{ borderBottom: `1px solid ${T.border}`, backgroundColor: T.bgMuted }}>
              <Th>Company</Th>
              <Th>Reason</Th>
              <Th>Tag</Th>
              <Th>Added</Th>
              <Th width={40}></Th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, i) => (
              <tr key={e.id} style={{ borderBottom: i < filtered.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <Td><span style={{ fontWeight: 500 }}>{e.name}</span></Td>
                <Td muted>{e.reason}</Td>
                <Td>
                  <Badge tone={e.tag === 'competitor' ? 'default' : e.tag === 'customer' ? 'success' : 'medium'}>
                    {e.tag === 'competitor' ? 'Competitor' : e.tag === 'customer' ? 'Existing customer' : 'Reviewed'}
                  </Badge>
                </Td>
                <Td muted>{e.added}</Td>
                <Td align="right">
                  <button
                    onClick={() => handleRemove(e.id)}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}
                  >
                    <Trash2 size={13} style={{ color: T.textFaint }} />
                  </button>
                </Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <AddExclusionModal
          onClose={() => setShowAddModal(false)}
          onAdd={(item) => {
            setExclusions([...exclusions, { ...item, id: `e${Date.now()}`, added: 'Today' }]);
            setShowAddModal(false);
            notify(`"${item.name}" added to exclusions`, 'It will be filtered from all future research runs.');
          }}
        />
      )}
    </div>
  );
}

function AddExclusionModal({ onClose, onAdd }) {
  const [name, setName] = useState('');
  const [reason, setReason] = useState('');
  const [tag, setTag] = useState('competitor');

  return (
    <ModalShell title="Add company to exclusions" onClose={onClose}>
      <div className="space-y-4">
        <div>
          <Label>Company name</Label>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g. Vodacom Business"

            style={{width: '100%', paddingLeft: 12, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 6, outline: 'none', fontFamily: FONT, fontSize: 13, border: `1px solid ${T.border}`}}
          />
        </div>
        <div>
          <Label>Reason</Label>
          <input
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="e.g. Existing customer · ACME contract Q1"

            style={{width: '100%', paddingLeft: 12, paddingRight: 12, paddingTop: 8, paddingBottom: 8, borderRadius: 6, outline: 'none', fontFamily: FONT, fontSize: 13, border: `1px solid ${T.border}`}}
          />
        </div>
        <div>
          <Label>Category</Label>
          <div style={{display: 'flex', gap: 8}}>
            {[
              { k: 'competitor', label: 'Competitor' },
              { k: 'customer', label: 'Existing customer' },
              { k: 'reviewed', label: 'Reviewed — no fit' },
            ].map(t => (
              <button
                key={t.k}
                onClick={() => setTag(t.k)}

                style={{flex: 1, paddingTop: 8, paddingBottom: 8, borderRadius: 6, backgroundColor: tag === t.k ? T.text : T.bg,
                  color: tag === t.k ? '#fff' : T.textMuted,
                  border: `1px solid ${tag === t.k ? T.text : T.border}`,
                  fontFamily: FONT, fontSize: 12.5, fontWeight: 500,
                  cursor: 'pointer',}}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" disabled={!name || !reason} onClick={() => onAdd({ name, reason, tag })}>Add</Button>
      </ModalFooter>
    </ModalShell>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   MODAL · EXPORT
   ───────────────────────────────────────────────────────────────────────── */

function ExportModal({ open, onClose, onDownload }) {
  const [mapping, setMapping] = useState(() => {
    const m = {};
    DATA_POINTS.forEach(d => { m[d] = '(skip)'; });
    m['Company Name'] = 'Account.Name';
    m['Company Website'] = 'Account.Website';
    m['Industry'] = 'Account.Industry';
    m['Annual Revenue'] = 'Account.AnnualRevenue';
    m['Employee Count'] = 'Account.NumberOfEmployees';
    m['Geographic Presence'] = 'Account.BillingCountry';
    m['Company Overview'] = 'Account.Description';
    m['Contact Phone'] = 'Account.Phone';
    m['Contact Email'] = 'Lead.Email';
    m['IoT Score'] = 'Custom.IoT_Score__c';
    m['Talking Points'] = 'Custom.Talking_Points__c';
    return m;
  });

  if (!open) return null;
  const mapped = Object.values(mapping).filter(v => v !== '(skip)').length;

  const handleDownload = () => {
    // Build CSV: header from mapped Salesforce field names; rows from COMPANIES
    const usedFields = Object.entries(mapping).filter(([_, v]) => v !== '(skip)');
    const header = usedFields.map(([_, sf]) => sf).join(',');
    const fieldMap = {
      'Company Name': c => c.name,
      'Company Website': c => `https://${c.id}.example.com`,
      'Industry': c => c.industry,
      'Annual Revenue': c => c.revenue,
      'Employee Count': c => c.employees,
      'CEO Name': c => c.ceo,
      'Geographic Presence': c => c.geo,
      'Company Overview': c => c.description,
      'Contact Phone': c => '+44 20 0000 0000',
      'Contact Email': c => c.contact?.email || '',
      'Key Telco Contact': c => `${c.contact?.name} (${c.contact?.role})`,
      'Products and Services': c => (c.products || []).join('; '),
      'Main Competitors': c => (c.competitors || []).join('; '),
      'IoT Score': c => c.score,
      'Score Confidence': c => Math.round((c.confidence || 0) * 100) + '%',
      'Talking Points': c => (c.talkingPoints || []).map(t => t.headline).join(' | '),
      'Next Best Action': c => c.nba,
      'Sources': c => c.sources,
      'Campaign Source': c => c.source,
    };
    const escape = v => {
      if (v == null) return '';
      const s = String(v).replace(/"/g, '""');
      return /[",\n]/.test(s) ? `"${s}"` : s;
    };
    const rows = COMPANIES.map(c =>
      usedFields.map(([dp]) => escape((fieldMap[dp] || (() => ''))(c))).join(',')
    );
    const csv = [header, ...rows].join('\n');

    // Trigger download
    try {
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `salesforce_export_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (err) {
      console.error('Download failed', err);
    }
    onDownload?.(mapped);
  };

  return (
    <ModalShell
      title="Export to Salesforce-ready file"
      subtitle="Map each enrichment field to its Salesforce destination. The output is a CSV your admin can upload via Data Loader."
      onClose={onClose}
      wide
    >
      <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12}}>
        <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted }}>
          {mapped} of {DATA_POINTS.length} fields mapped
        </div>
        <Button variant="ghost" size="sm">Reset to default</Button>
      </div>
      <div
        style={{
          backgroundColor: T.bg, border: `1px solid ${T.border}`,
          borderRadius: 6, maxHeight: 360, overflowY: 'auto',
        }}
      >
        <table style={{width: '100%', borderCollapse: 'collapse'}}>
          <thead style={{ position: 'sticky', top: 0, backgroundColor: T.bgMuted }}>
            <tr style={{ borderBottom: `1px solid ${T.border}` }}>
              <Th>Enrichment field</Th>
              <Th>Salesforce field</Th>
            </tr>
          </thead>
          <tbody>
            {DATA_POINTS.map((dp, i) => (
              <tr key={dp} style={{ borderBottom: i < DATA_POINTS.length - 1 ? `1px solid ${T.border}` : 'none' }}>
                <Td>{dp}</Td>
                <td style={{ padding: '6px 16px' }}>
                  <select
                    value={mapping[dp]}
                    onChange={e => setMapping({ ...mapping, [dp]: e.target.value })}
                    style={{
                      fontFamily: 'ui-monospace, monospace', fontSize: 11.5,
                      padding: '4px 8px', borderRadius: 4,
                      border: `1px solid ${T.border}`,
                      backgroundColor: mapping[dp] === '(skip)' ? T.bgSubtle : T.bg,
                      color: mapping[dp] === '(skip)' ? T.textSubtle : T.text,
                      width: '100%', maxWidth: 280, outline: 'none',
                    }}
                  >
                    {SF_FIELDS.map(f => <option key={f}>{f}</option>)}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>Cancel</Button>
        <Button variant="primary" leftIcon={<Download size={13} />} onClick={handleDownload} disabled={mapped === 0}>
          Download {mapped} fields × {COMPANIES.length} leads
        </Button>
      </ModalFooter>
    </ModalShell>
  );
}

function ModalShell({ title, subtitle, onClose, children, wide = false }) {
  return (
    <div

      style={{position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 50, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16, overflowY: 'auto', backgroundColor: 'rgba(9,9,11,0.5)'}}
      onClick={onClose}
    >
      <div

        style={{width: '100%', marginTop: 32, marginBottom: 32, borderRadius: 8, maxWidth: wide ? 920 : 520,
          backgroundColor: T.bg,
          boxShadow: '0 24px 56px rgba(0,0,0,0.18)',}}
        onClick={e => e.stopPropagation()}
      >
        <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 16, paddingBottom: 16, display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', borderBottom: `1px solid ${T.border}`}}>
          <div>
            <div style={{ fontFamily: FONT, fontSize: 15, fontWeight: 600, color: T.text, letterSpacing: '-0.01em' }}>
              {title}
            </div>
            {subtitle && (
              <div style={{ fontFamily: FONT, fontSize: 12.5, color: T.textMuted, marginTop: 3, maxWidth: 600 }}>
                {subtitle}
              </div>
            )}
          </div>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}>
            <X size={15} style={{ color: T.textMuted }} />
          </button>
        </div>
        <div style={{paddingLeft: 20, paddingRight: 20, paddingTop: 20, paddingBottom: 20}}>{children}</div>
      </div>
    </div>
  );
}

function ModalFooter({ children }) {
  return (
    <div style={{display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 24, paddingTop: 16, borderTop: `1px solid ${T.border}`}}>
      {children}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────────────────
   ROOT
   ───────────────────────────────────────────────────────────────────────── */

export default function SalesAssistant() {
  const [viewState, setViewState] = useState('overview');
  const [drivers, setDrivers] = useState(INITIAL_DRIVERS);
  const [exclusions, setExclusions] = useState(INITIAL_EXCLUSIONS);
  const [companyCount, setCompanyCount] = useState(10);
  const [showExport, setShowExport] = useState(false);
  const [showWizard, setShowWizard] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirm, setConfirm] = useState(null); // { title, body, onConfirm, ... }
  const [lookalikesSeedSelection, setLookalikesSeedSelection] = useState(null); // company IDs to seed Lookalikes with

  const notify = (title, detail, tone = 'success') => {
    setToast({ title, detail, tone });
  };
  const askConfirm = (config) => setConfirm(config);

  // ESC key closes modals
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') {
        if (showExport) setShowExport(false);
        else if (showWizard) setShowWizard(false);
        else if (confirm) setConfirm(null);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [showExport, showWizard, confirm]);

  // view state can be a string OR { name, leadId }
  const view = typeof viewState === 'string' ? viewState : viewState.name;
  const leadId = typeof viewState === 'string' ? null : viewState.leadId;

  const setView = (v) => setViewState(v);

  const startEnrichment = (n) => {
    setCompanyCount(n);
    setView('enrichment');
  };

  // Triggered from Leads when user selects rows and clicks "Generate lookalikes"
  const generateLookalikesFromSelection = (companyIds) => {
    setLookalikesSeedSelection(companyIds);
    setView('lookalikes');
    notify(
      `Seeded with ${companyIds.length} selected ${companyIds.length === 1 ? 'lead' : 'leads'}`,
      'Configure filters and generate to expand your pipeline.',
      'info'
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: T.bg, color: T.text, fontFamily: FONT }}>
      <style>{`
        body { -webkit-font-smoothing: antialiased; }
        ::selection { background: ${T.red}; color: white; }
        input[type="checkbox"], input[type="radio"], input[type="range"] {
          accent-color: ${T.red};
        }
        button { font-family: ${FONT}; }
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes toastIn { from { transform: translateY(8px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
        .animate-spin { animation: spin 1s linear infinite; }
        .space-y-1\\.5 > * + * { margin-top: 6px; }
        .space-y-3 > * + * { margin-top: 12px; }
        .space-y-4 > * + * { margin-top: 16px; }
        .space-y-6 > * + * { margin-top: 24px; }

      `}</style>

      <Header />

      <div style={{display: 'flex', minHeight: 'calc(100vh - 53px)'}}>
        <Sidebar view={view} setView={setView} />

        <main style={{flex: 1, backgroundColor: T.bg, overflowY: 'auto'}}>
          {view === 'overview' && (
            <Overview
              setView={setView}
              drivers={drivers}
              exclusions={exclusions}
              onStartEnrichment={startEnrichment}
              showWizard={showWizard}
              onCloseWizard={() => setShowWizard(false)}
            />
          )}
          {view === 'research' && (
            <Research
              setView={setView}
              drivers={drivers}
              exclusions={exclusions}
              onEnrich={startEnrichment}
            />
          )}
          {view === 'enrichment' && <Enrichment setView={setView} companyCount={companyCount} />}
          {view === 'leads' && (
            <Leads
              setView={setView}
              onOpenExport={() => setShowExport(true)}
              onGenerateLookalikes={generateLookalikesFromSelection}
            />
          )}
          {view === 'lead' && <LeadWorkspace leadId={leadId} onBack={() => setView('leads')} />}
          {view === 'lookalikes' && (
            <Lookalikes
              setView={setView}
              onEnrichLookalikes={(n) => {
                notify(`Sending ${n} lookalikes to enrichment`, 'You will see them in Leads once research completes.', 'info');
                startEnrichment(n);
              }}
              seedSelection={lookalikesSeedSelection}
              onClearSeedSelection={() => setLookalikesSeedSelection(null)}
            />
          )}
          {view === 'accounts' && <Accounts setView={setView} />}
          {view === 'drivers' && (
            <DriversView
              drivers={drivers}
              setDrivers={setDrivers}
              setView={setView}
              notify={notify}
              askConfirm={askConfirm}
            />
          )}
          {view === 'exclusions' && (
            <ExclusionsView
              exclusions={exclusions}
              setExclusions={setExclusions}
              setView={setView}
              notify={notify}
              askConfirm={askConfirm}
            />
          )}
        </main>
      </div>

      <ExportModal
        open={showExport}
        onClose={() => setShowExport(false)}
        onDownload={(count) => {
          setShowExport(false);
          notify(
            'Export downloaded',
            `Salesforce-ready CSV with ${count} fields generated. Check your downloads folder.`,
          );
        }}
      />

      <Toast toast={toast} onClose={() => setToast(null)} />
      <ConfirmDialog
        open={!!confirm}
        title={confirm?.title}
        body={confirm?.body}
        confirmLabel={confirm?.confirmLabel}
        destructive={confirm?.destructive}
        onConfirm={() => { confirm?.onConfirm?.(); setConfirm(null); }}
        onCancel={() => setConfirm(null)}
      />
    </div>
  );
}
