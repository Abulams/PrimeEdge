import React, { useState, useEffect } from 'react';
import {
  Compass,
  Sliders,
  TrendingUp,
  Zap,
  BookOpen,
  CheckCircle,
  XCircle,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Activity,
  Layers,
  Database,
  Lock,
  RefreshCw,
  Eye,
  Terminal,
  Server,
  Star as StarIcon,
  Shield,
  Crown,
  ChevronRight,
  Sparkles,
  GitBranch,
  Cpu
} from 'lucide-react';
import './LandingPage.css';

interface LandingPageProps {
  onEnterApp?: () => void;
  onOpenWaitlist?: () => void;
  isAuthenticated?: boolean;
}

const PIPELINE_NODES = [
  {
    id: 'find',
    step: '01',
    title: 'T₀ Regime & Opportunity Scan',
    status: 'READY',
    statusColor: '#10b981',
    metric: 'MSS 81.4 / 100',
    detail: 'Evaluates DXY alignment, 20d/50d trend structure, and session liquidity windows across FX & XAUUSD.',
    code: 'scan.regime(symbol="XAUUSD", session="LONDON_NY") -> READY'
  },
  {
    id: 'plan',
    step: '02',
    title: 'Empirical Corridor & Stop',
    status: 'GROUNDED',
    statusColor: '#00f2fe',
    metric: 'P90 Stop • P75 Target',
    detail: 'Computes historical MAE/MFE envelopes so invalidation sits outside routine intraday noise.',
    code: 'corridor.compute(mae_p90=1.0R, mfe_p75=2.4R) -> VALID'
  },
  {
    id: 'why',
    step: '03',
    title: 'Historical Analogue Evidence',
    status: 'VERIFIED',
    statusColor: '#c4b5fd',
    metric: 'Cont. Prob 0.68',
    detail: 'Audits matching past market signatures to quantify continuation probability before risking capital.',
    code: 'evidence.match(min_samples=15, prob>=0.60) -> PASS'
  },
  {
    id: 'execute',
    step: '04',
    title: 'Guard LB-2B & cTrader Bridge',
    status: 'ENFORCED',
    statusColor: '#38bdf8',
    metric: '1 Trade / Day / Pair',
    detail: 'Broker-ledger verification prevents duplicate entries, enforces session gates, and dispatches exact lots.',
    code: 'guard.lb2b(broker="cTrader", daily_limit=1) -> ARMED'
  },
  {
    id: 'learn',
    step: '05',
    title: 'Automated R-Multiple Journal',
    status: 'SYNCED',
    statusColor: '#f59e0b',
    metric: 'MAE / MFE Telemetry',
    detail: 'Captures every fill, commission, slippage, and excursion automatically for continuous edge auditing.',
    code: 'journal.record(r_multiple=+2.15R, slippage=0.1p) -> LOGGED'
  }
] as const;

export default function LandingPage({ onEnterApp, onOpenWaitlist, isAuthenticated }: LandingPageProps) {
  const [tiers, setTiers] = useState<any[]>([]);
  const [activePipelineIdx, setActivePipelineIdx] = useState<number>(0);
  const [activeWorkflowTab, setActiveWorkflowTab] = useState<'find' | 'plan' | 'why' | 'execute' | 'learn'>('find');
  const [activeProductTab, setActiveProductTab] = useState<'radar' | 'planner' | 'journal'>('radar');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch('/api/v1/subscription/tiers')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setTiers(data);
      })
      .catch(err => console.error('Failed to fetch tiers:', err));
  }, []);

  const handleAppClick = () => {
    if (onEnterApp) {
      onEnterApp();
    } else {
      window.location.href = isAuthenticated ? '/' : '/login';
    }
  };

  const handleWaitlistClick = () => {
    if (onOpenWaitlist) {
      onOpenWaitlist();
    } else {
      window.location.href = '/register';
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const activeNode = PIPELINE_NODES[activePipelineIdx];

  return (
    <div className="pe-landing">
      {/* Architectural Grid + Aurora Mesh */}
      <div className="pe-grid-bg" />
      <div className="pe-aurora" />

      {/* FLOATING GLASS NAVIGATION BAR */}
      <div className="pe-header-wrap">
        <header className="pe-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '36px',
              height: '36px',
              background: 'linear-gradient(135deg, #9d4edd, #7c3aed 55%, #00f2fe)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontWeight: 900,
              fontSize: '18px',
              color: '#ffffff',
              boxShadow: '0 0 20px rgba(124, 58, 237, 0.45)'
            }}>
              P
            </div>
            <div>
              <div style={{ fontSize: '17px', fontWeight: 800, letterSpacing: '-0.3px', color: '#fff', lineHeight: 1.1 }}>
                PrimeEdge
              </div>
              <div style={{ fontSize: '10px', color: '#a5b4fc', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                Decision OS
              </div>
            </div>
          </div>

          <nav className="pe-nav-links">
            <a href="#problem" className="pe-nav-link">The Challenge</a>
            <a href="#workflow" className="pe-nav-link">Pipeline</a>
            <a href="#differentiation" className="pe-nav-link">Architecture</a>
            <a href="#product" className="pe-nav-link">Terminal</a>
            <a href="/pricing" className="pe-nav-link">Pricing</a>
          </nav>

          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <button
              onClick={handleAppClick}
              className="pe-btn-glass"
              style={{ padding: '8px 15px', fontSize: '13px', borderRadius: '10px' }}
            >
              {isAuthenticated ? 'Open Terminal' : 'Sign In'}
            </button>
            <button
              onClick={handleWaitlistClick}
              className="pe-btn-primary"
              style={{ padding: '8px 16px', fontSize: '13px', borderRadius: '10px' }}
            >
              Deploy Setup
              <ArrowRight size={14} />
            </button>
          </div>
        </header>
      </div>

      <main>
        {/* ========================================================================= */}
        {/* SECTION 1: RAILWAY-INSPIRED ASYMMETRICAL HERO + GLASS PIPELINE CANVAS     */}
        {/* ========================================================================= */}
        <section className="pe-section" style={{ paddingTop: '56px', paddingBottom: '64px' }}>
          {/* Launch Offer & Status Pills */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
            <div
              onClick={() => window.location.href = '/pricing'}
              className="pe-glass-pill"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '7px 14px',
                borderRadius: '999px',
                cursor: 'pointer',
                borderColor: 'rgba(245, 158, 11, 0.4)',
                background: 'rgba(245, 158, 11, 0.1)'
              }}
            >
              <Sparkles size={14} color="#fbbf24" />
              <span style={{ fontSize: '12px', fontWeight: 700, color: '#fbbf24' }}>
                50% OFF ALL PLANS — Launch Offer
              </span>
              <ArrowRight size={12} color="#fbbf24" />
            </div>

            <div className="pe-eyebrow">
              <span style={{
                width: '7px',
                height: '7px',
                borderRadius: '50%',
                backgroundColor: '#00f2fe',
                boxShadow: '0 0 10px #00f2fe'
              }} />
              EVIDENCE-BASED DECISION ENGINE
            </div>
          </div>

          <div className="pe-hero-grid">
            {/* Left Column: Editorial Headline & CTAs */}
            <div>
              <h1 style={{
                fontSize: 'clamp(36px, 5vw, 58px)',
                fontWeight: 800,
                letterSpacing: '-1.8px',
                lineHeight: 1.08,
                color: '#ffffff',
                marginBottom: '20px'
              }}>
                Ship High-Conviction Trades.{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #e9d5ff 0%, #c084fc 35%, #38bdf8 70%, #00f2fe 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent'
                }}>
                  Backtested Before Execution.
                </span>
              </h1>

              <p style={{
                fontSize: 'clamp(16px, 1.8vw, 18px)',
                color: '#94a3b8',
                lineHeight: 1.65,
                marginBottom: '32px',
                maxWidth: '560px'
              }}>
                PrimeEdge turns fragmented FX and Gold setups into a deterministic decision pipeline—grounding entries in historical MAE/MFE distributions, enforcing strict daily guardrails, and journaling every fill automatically.
              </p>

              <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '28px' }}>
                <button
                  onClick={() => window.location.href = '/pricing'}
                  className="pe-btn-primary"
                >
                  Start Free Workspace
                  <ArrowRight size={17} />
                </button>

                <button
                  onClick={handleAppClick}
                  className="pe-btn-glass"
                >
                  <Terminal size={16} color="#00f2fe" />
                  {isAuthenticated ? 'Enter Trading Terminal' : 'Sign In to Workspace'}
                </button>
              </div>

              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '22px',
                flexWrap: 'wrap',
                fontSize: '12px',
                color: '#94a3b8'
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldCheck size={15} color="#10b981" /> Zero Black-Box Claims
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Activity size={15} color="#00f2fe" /> Historical MAE/MFE
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                  <Server size={15} color="#c084fc" /> Isolated cTrader Bridge
                </span>
              </div>
            </div>

            {/* Right Column: Railway-Inspired Glassmorphic Pipeline Canvas */}
            <div className="pe-glass" style={{
              borderRadius: '20px',
              padding: '20px',
              position: 'relative',
              overflow: 'hidden'
            }}>
              {/* Subtle top glow inside canvas */}
              <div style={{
                position: 'absolute',
                top: '-60px',
                right: '-40px',
                width: '220px',
                height: '220px',
                background: 'radial-gradient(circle, rgba(157, 78, 221, 0.25), transparent 70%)',
                pointerEvents: 'none'
              }} />

              <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
                paddingBottom: '12px',
                borderBottom: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#e2e8f0' }}>
                  <GitBranch size={14} color="#c084fc" />
                  <span>primeedge-pipeline / main</span>
                </div>
                <span style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '11px',
                  color: '#10b981',
                  background: 'rgba(16, 185, 129, 0.12)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  padding: '2px 8px',
                  borderRadius: '999px'
                }}>
                  ● ONLINE
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {PIPELINE_NODES.map((node, idx) => {
                  const isActive = idx === activePipelineIdx;
                  return (
                    <button
                      key={node.id}
                      onClick={() => setActivePipelineIdx(idx)}
                      className={`pe-pipeline-node ${isActive ? 'active' : ''}`}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{
                          fontFamily: "'JetBrains Mono', monospace",
                          fontSize: '11px',
                          color: isActive ? '#00f2fe' : '#64748b',
                          fontWeight: 700
                        }}>
                          {node.step}
                        </span>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#f8fafc' }}>
                          {node.title}
                        </span>
                      </div>
                      <span style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: '10px',
                        fontWeight: 700,
                        color: node.statusColor,
                        background: 'rgba(0, 0, 0, 0.3)',
                        padding: '3px 8px',
                        borderRadius: '6px',
                        border: '1px solid rgba(255, 255, 255, 0.07)'
                      }}>
                        {node.status}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Active Node Telemetry Inspector */}
              <div style={{
                marginTop: '14px',
                padding: '14px',
                borderRadius: '12px',
                background: 'rgba(7, 6, 11, 0.72)',
                border: '1px solid rgba(255, 255, 255, 0.08)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#c4b5fd', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Stage Telemetry
                  </span>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: activeNode.statusColor }}>
                    {activeNode.metric}
                  </span>
                </div>
                <p style={{ fontSize: '12.5px', color: '#94a3b8', lineHeight: 1.5, marginBottom: '8px' }}>
                  {activeNode.detail}
                </p>
                <div style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: '11px',
                  color: '#00f2fe',
                  background: 'rgba(0, 242, 254, 0.06)',
                  border: '1px solid rgba(0, 242, 254, 0.16)',
                  padding: '7px 10px',
                  borderRadius: '8px',
                  overflowX: 'auto',
                  whiteSpace: 'nowrap'
                }}>
                  $ {activeNode.code}
                </div>
              </div>
            </div>
          </div>

          {/* FULL GLASS TERMINAL PREVIEW */}
          <div className="pe-glass" style={{
            borderRadius: '20px',
            overflow: 'hidden',
            borderColor: 'rgba(167, 139, 250, 0.24)',
            boxShadow: '0 28px 70px rgba(0, 0, 0, 0.65), 0 0 45px rgba(124, 58, 237, 0.16)'
          }}>
            <div style={{
              padding: '12px 18px',
              background: 'rgba(12, 11, 20, 0.88)',
              borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#ef4444' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#f59e0b' }} />
                <span style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#10b981' }} />
                <span style={{ fontSize: '12px', color: '#94a3b8', marginLeft: '10px', fontFamily: "'JetBrains Mono', monospace" }}>
                  PrimeEdge Terminal v2.4 • London Core
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', color: '#10b981', fontFamily: "'JetBrains Mono', monospace" }}>
                <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px #10b981' }} />
                LIVE RADAR
              </div>
            </div>
            <img
              src="/screenshots/radar.png"
              alt="PrimeEdge Live Opportunity Radar showing GBPUSD READY, EURUSD WAIT, and AUDUSD setups with evidence scores"
              style={{ width: '100%', display: 'block' }}
            />
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 2: THE PROBLEM                                                    */}
        {/* ========================================================================= */}
        <section id="problem" className="pe-section-band">
          <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <span className="pe-eyebrow">The Decision Paradox</span>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 42px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
                Trading Information Isn&apos;t the Problem. <br />
                Turning It Into a Decision Is.
              </h2>
              <p style={{ fontSize: '16px', color: '#94a3b8', maxWidth: '680px', margin: '14px auto 0' }}>
                Traders don&apos;t blow accounts because they lack indicators. They struggle because their decision process is fragmented across disjointed tools, discretionary second-guessing, and uncontrolled execution slip.
              </p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '22px' }}>
              {[
                {
                  icon: XCircle,
                  color: '#ef4444',
                  bg: 'rgba(239, 68, 68, 0.14)',
                  title: 'Arbitrary Invalidation & Hope',
                  desc: 'Setting stop losses at random round numbers or tight swings leads to premature stops on routine intraday noise—without historical evidence on whether excursions are normal or thesis-breaking.'
                },
                {
                  icon: Eye,
                  color: '#f59e0b',
                  bg: 'rgba(245, 158, 11, 0.14)',
                  title: 'FOMO vs. Waiting Cost Paralysis',
                  desc: 'Should you market execute right now, or place a limit deeper in the corridor? Without empirical fill rates vs. miss-rate costs, every entry becomes an emotional guess.'
                },
                {
                  icon: RefreshCw,
                  color: '#c084fc',
                  bg: 'rgba(192, 132, 252, 0.14)',
                  title: 'Manual & Sloppy Journaling',
                  desc: 'By the time you open a spreadsheet hours later, your memory of setup context, regime alignment, and intra-trade drawdowns is distorted. You cannot compound what you do not objectively record.'
                }
              ].map((card, i) => {
                const Icon = card.icon;
                return (
                  <div key={i} className="pe-glass pe-glass-hover" style={{ borderRadius: '16px', padding: '26px' }}>
                    <div style={{
                      width: '42px',
                      height: '42px',
                      borderRadius: '10px',
                      backgroundColor: card.bg,
                      border: `1px solid ${card.color}40`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      marginBottom: '16px'
                    }}>
                      <Icon size={21} color={card.color} />
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 700, color: '#fff', marginBottom: '8px' }}>
                      {card.title}
                    </h3>
                    <p style={{ fontSize: '14px', color: '#94a3b8', lineHeight: 1.65 }}>
                      {card.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 3: THE 5-STEP WORKFLOW                                            */}
        {/* ========================================================================= */}
        <section id="workflow" className="pe-section">
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="pe-eyebrow">Deterministic Workflow</span>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
              From Raw Market Noise to Audited Execution
            </h2>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '28px' }}>
            {[
              { id: 'find', label: '1. Find', icon: Compass },
              { id: 'plan', label: '2. Plan', icon: Sliders },
              { id: 'why', label: '3. Why', icon: Database },
              { id: 'execute', label: '4. Execute', icon: Zap },
              { id: 'learn', label: '5. Learn', icon: BookOpen }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeWorkflowTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveWorkflowTab(tab.id as any)}
                  className={active ? 'pe-btn-primary' : 'pe-btn-glass'}
                  style={{ padding: '10px 18px', fontSize: '13px', borderRadius: '10px' }}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="pe-glass" style={{ borderRadius: '20px', padding: '32px' }}>
            {activeWorkflowTab === 'find' && (
              <div className="pe-two-col" style={{ alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#00f2fe', fontWeight: 700 }}>STAGE 01 // RADAR</span>
                  <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }}>
                    Filter Out Low-Conviction Noise Automatically
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: 1.7 }}>
                    PrimeEdge continuously scans FX majors and Gold at T₀ daily grounding levels, scoring macro DXY alignment, volatility regimes, and session windows so only high-conviction setups surface.
                  </p>
                </div>
                <div style={{ background: 'rgba(7, 6, 11, 0.65)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#10b981', marginBottom: '8px' }}>● XAUUSD • LONG • READY</div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.8 }}>
                    <div>Market Signature Score: <strong style={{ color: '#fff' }}>82.5 / 100</strong></div>
                    <div>Continuation Prob: <strong style={{ color: '#00f2fe' }}>0.68</strong></div>
                    <div>Session Gate: <strong style={{ color: '#c4b5fd' }}>London / NY Active</strong></div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkflowTab === 'plan' && (
              <div className="pe-two-col" style={{ alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#00f2fe', fontWeight: 700 }}>STAGE 02 // PLANNER</span>
                  <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }}>
                    Mathematically Grounded Entry & Stop Corridors
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: 1.7 }}>
                    Compare aggressive market entry against patient limit placement using historical fill rates and waiting-cost analytics—paired with P90 invalidation stops and exact risk-weighted lot sizing.
                  </p>
                </div>
                <div style={{ background: 'rgba(7, 6, 11, 0.65)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#00f2fe', marginBottom: '8px' }}>CORRIDOR DISTRIBUTION</div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.8 }}>
                    <div>P90 Invalidation Stop: <strong style={{ color: '#ef4444' }}>-1.00 R</strong></div>
                    <div>P75 Feasible Target: <strong style={{ color: '#10b981' }}>+2.35 R</strong></div>
                    <div>Position Risk: <strong style={{ color: '#fff' }}>Fixed 1.0% Equity</strong></div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkflowTab === 'why' && (
              <div className="pe-two-col" style={{ alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#c4b5fd', fontWeight: 700 }}>STAGE 03 // EVIDENCE</span>
                  <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }}>
                    Inspect Historical Analogues Before Risking Capital
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: 1.7 }}>
                    Every setup is backed by traceable historical regime matches across 5+ years of daily and intraday data. See win-rate distributions, sample counts, and MAE/MFE curves in seconds.
                  </p>
                </div>
                <div style={{ background: 'rgba(7, 6, 11, 0.65)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#c4b5fd', marginBottom: '8px' }}>HISTORICAL COHORT</div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.8 }}>
                    <div>5Y XAUUSD Profit Factor: <strong style={{ color: '#10b981' }}>2.24 PF</strong></div>
                    <div>Matched Analogues: <strong style={{ color: '#fff' }}>38 Sessions</strong></div>
                    <div>Transparent Audit: <strong style={{ color: '#00f2fe' }}>100% Reproducible</strong></div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkflowTab === 'execute' && (
              <div className="pe-two-col" style={{ alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#38bdf8', fontWeight: 700 }}>STAGE 04 // EXECUTION</span>
                  <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }}>
                    Guarded cTrader Execution Without Overtrading
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: 1.7 }}>
                    Orders pass through strict broker-level guardrails—including our 1-trade-per-day ledger lock (Guard LB-2B) and session gating—eliminating revenge trading and duplicate entries.
                  </p>
                </div>
                <div style={{ background: 'rgba(7, 6, 11, 0.65)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#38bdf8', marginBottom: '8px' }}>BROKER GUARDRAILS</div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.8 }}>
                    <div>Daily Pair Ceiling: <strong style={{ color: '#10b981' }}>1 Trade / Day</strong></div>
                    <div>cTrader Ledger Check: <strong style={{ color: '#00f2fe' }}>Active</strong></div>
                    <div>Credential Isolation: <strong style={{ color: '#fff' }}>Encrypted Node</strong></div>
                  </div>
                </div>
              </div>
            )}

            {activeWorkflowTab === 'learn' && (
              <div className="pe-two-col" style={{ alignItems: 'center' }}>
                <div>
                  <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '11px', color: '#f59e0b', fontWeight: 700 }}>STAGE 05 // JOURNAL</span>
                  <h3 style={{ fontSize: '24px', fontWeight: 800, color: '#fff', margin: '8px 0 12px' }}>
                    Automatic R-Multiple & Excursion Feedback
                  </h3>
                  <p style={{ fontSize: '14.5px', color: '#94a3b8', lineHeight: 1.7 }}>
                    Every executed trade is synced directly from cTrader OpenAPI with exact fill timestamps, slippage, commission, MAE, and MFE—turning every session into clean empirical feedback.
                  </p>
                </div>
                <div style={{ background: 'rgba(7, 6, 11, 0.65)', borderRadius: '14px', padding: '20px', border: '1px solid rgba(255,255,255,0.08)' }}>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '12px', color: '#f59e0b', marginBottom: '8px' }}>AUTO-JOURNAL SYNC</div>
                  <div style={{ fontSize: '13px', color: '#cbd5e1', lineHeight: 1.8 }}>
                    <div>Manual Logging Required: <strong style={{ color: '#10b981' }}>0%</strong></div>
                    <div>Excursion Metrics: <strong style={{ color: '#fff' }}>MAE & MFE Tracked</strong></div>
                    <div>Outcome Unit: <strong style={{ color: '#00f2fe' }}>Normalized R-Multiples</strong></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 4: ARCHITECTURE & DIFFERENTIATION                                 */}
        {/* ========================================================================= */}
        <section id="differentiation" className="pe-section-band">
          <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '44px' }}>
              <span className="pe-eyebrow">Built Like Infrastructure</span>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
                Not Another Indicator. A Trading Operating System.
              </h2>
            </div>

            <div className="pe-two-col">
              <div className="pe-glass" style={{ borderRadius: '18px', padding: '28px', borderColor: 'rgba(239, 68, 68, 0.22)' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#ef4444', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
                  Typical Retail Tools & Black-Box Bots
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: '#94a3b8', fontSize: '14px' }}>
                  {[
                    'Lagging oscillator arrows with zero statistical backing',
                    'Opaque martingale or grid EAs that hide tail risk',
                    'Arbitrary stop-loss placement with no MAE calibration',
                    'Unchecked overtrading during choppy off-session hours'
                  ].map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <XCircle size={16} color="#ef4444" style={{ flexShrink: 0 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pe-glass" style={{ borderRadius: '18px', padding: '28px', borderColor: 'rgba(0, 242, 254, 0.32)' }}>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#00f2fe', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '16px' }}>
                  PrimeEdge Decision Architecture
                </div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', color: '#e2e8f0', fontSize: '14px' }}>
                  {[
                    'Every setup scored 0–100 with transparent historical analogues',
                    'P90 invalidation & P75 expansion targets grounded in data',
                    'Broker-ledger 1-trade/day guard prevents duplicate entries',
                    'Full R-multiple auto-journal synced directly from cTrader'
                  ].map((item, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <CheckCircle size={16} color="#10b981" style={{ flexShrink: 0 }} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 5: SHOW THE PRODUCT (Interactive Feature Deep Dive)               */}
        {/* ========================================================================= */}
        <section id="product" className="pe-section">
          <div style={{ textAlign: 'center', marginBottom: '36px' }}>
            <span className="pe-eyebrow">Evidence Interface</span>
            <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
              Engineered for High-Conviction Intraday Execution
            </h2>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '12px', flexWrap: 'wrap', marginBottom: '28px' }}>
            {[
              { id: 'radar', label: 'Opportunity Radar', icon: Compass },
              { id: 'planner', label: 'Trade Planner & Corridors', icon: Sliders },
              { id: 'journal', label: 'Integrated Auto-Journal', icon: BookOpen }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeProductTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveProductTab(tab.id as any)}
                  className={active ? 'pe-btn-primary' : 'pe-btn-glass'}
                  style={{ padding: '10px 18px', fontSize: '13px', borderRadius: '10px' }}
                >
                  <Icon size={15} />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="pe-glass" style={{ borderRadius: '20px', padding: '32px' }}>
            {activeProductTab === 'radar' && (
              <div>
                <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  Opportunity Radar: Session Opportunity Scanning
                </h3>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '24px', maxWidth: '780px' }}>
                  Filters the noise by surfacing only setups that meet strict threshold criteria. Every card provides the exact quantitative thesis, DXY regime alignment, and session viability rating.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #00f2fe', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Market Signature Score (MSS)</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Composite score (0–100) combining structural alignment, macro regimes, and news buffer windows.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #10b981', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Status State Pipeline</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Transitions cleanly from WAIT (waiting for zone) to READY (actionable trigger) with zero ambiguity.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #c084fc', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Corridor Guidance</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Identifies whether current market price is inside the acceptable entry band or already extended.</div>
                  </div>
                </div>
              </div>
            )}

            {activeProductTab === 'planner' && (
              <div>
                <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  Empirical Trade Planner & Waiting Cost Engine
                </h3>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '24px', maxWidth: '780px' }}>
                  Before you risk a single dollar, know your exact numbers. The Trade Planner models Option A (aggressive entry) vs Option B (patient limit entry) with empirical historical fill rates.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #ef4444', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>P90 Invalidation Stop</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Place stop-loss where 90% of successful historical trades never ventured.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #10b981', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>P75 Feasible Target</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Exit targets set at realistic historical expansion zones, not wishful projections.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #00f2fe', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Risk-Weighted Position Size</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Automatically calculates exact lot sizes based on your personal account equity and risk budget.</div>
                  </div>
                </div>
              </div>
            )}

            {activeProductTab === 'journal' && (
              <div>
                <h3 style={{ fontSize: '21px', fontWeight: 800, color: '#fff', marginBottom: '8px' }}>
                  Automated Trade Journal & Performance Analytics
                </h3>
                <p style={{ fontSize: '14px', color: '#94a3b8', marginBottom: '24px', maxWidth: '780px' }}>
                  Trading journals fail when they depend on manual entry. PrimeEdge automatically captures every fill, tracks continuous price evolution, and calculates real R-multiple payoffs without manual friction.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '16px' }}>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #00f2fe', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Direct cTrader Telemetry</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Tracks open tickets, fill timestamps, commission, swap, and slippage in real time.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #10b981', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>Excursion Tracking</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Records maximum adverse excursion (MAE) and favorable excursion (MFE) for every trade.</div>
                  </div>
                  <div style={{ background: 'rgba(7,6,11,0.55)', padding: '18px', borderRadius: '12px', borderLeft: '3px solid #f59e0b', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                    <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff' }}>R-Multiple Win/Loss Curve</div>
                    <div style={{ fontSize: '12.5px', color: '#94a3b8', marginTop: '6px' }}>Plots performance in pure risk units (R), freeing your psychology from arbitrary dollar swings.</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 6 & 7: METHODOLOGY & EXECUTION GUARDRAILS                         */}
        {/* ========================================================================= */}
        <section className="pe-section-band">
          <div style={{ maxWidth: '1150px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '44px' }}>
              <span className="pe-eyebrow">Institutional Guardrails</span>
              <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
                Addition by Subtraction: Fewer Trades, Higher Edge
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '18px' }}>
              {[
                { icon: Shield, color: '#00f2fe', title: 'Broker 1-Trade/Day Lock', desc: 'Guard LB-2B queries cTrader deals directly from 00:00 UTC so a pair can never be double-entered.' },
                { icon: Cpu, color: '#c084fc', title: 'High-Conviction Threshold', desc: 'Filters out noise by requiring strong Market Signature Score convergence and continuation probability.' },
                { icon: Lock, color: '#10b981', title: 'Session-Window Gating', desc: 'Restricts execution to peak liquidity sessions (London & New York) when spreads and follow-through are cleanest.' },
                { icon: Layers, color: '#f59e0b', title: 'Zero Martingale or Grid', desc: 'Every position carries a hard mathematical P90 invalidation stop from the moment it enters the market.' }
              ].map((g, idx) => {
                const Icon = g.icon;
                return (
                  <div key={idx} className="pe-glass pe-glass-hover" style={{ borderRadius: '16px', padding: '22px' }}>
                    <Icon size={22} color={g.color} style={{ marginBottom: '12px' }} />
                    <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{g.title}</h3>
                    <p style={{ fontSize: '13.5px', color: '#94a3b8', lineHeight: 1.6 }}>{g.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 11: PRICING & TIERS                                               */}
        {/* ========================================================================= */}
        <section id="pricing" className="pe-section" style={{ textAlign: 'center' }}>
          <span className="pe-eyebrow">Transparent Access</span>
          <h2 style={{ fontSize: 'clamp(28px, 4vw, 40px)', fontWeight: 800, marginTop: '14px', color: '#fff', letterSpacing: '-0.8px' }}>
            Start Free. Scale With Your Account.
          </h2>
          <p style={{ fontSize: '15px', color: '#94a3b8', maxWidth: '620px', margin: '12px auto 28px' }}>
            Explore historical evidence and trade planning for free, or unlock guarded cTrader execution.
          </p>

          <button
            onClick={() => window.location.href = '/pricing'}
            className="pe-btn-primary"
            style={{ marginBottom: '36px' }}
          >
            View Pricing Plans
            <ChevronRight size={18} />
          </button>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '20px', maxWidth: '1120px', margin: '0 auto' }}>
            {tiers.map((tier) => {
              const isPremium = tier.name === 'premium';
              const isPro = tier.name === 'pro';
              const isFree = tier.name === 'free';
              const Icon = isFree ? Zap : tier.name === 'starter' ? StarIcon : isPro ? Shield : Crown;

              return (
                <div
                  key={tier.tier_id}
                  className="pe-glass pe-glass-hover"
                  style={{
                    borderRadius: '18px',
                    padding: '26px',
                    textAlign: 'left',
                    position: 'relative',
                    borderColor: isPremium ? 'rgba(0, 242, 254, 0.5)' : isPro ? 'rgba(167, 139, 250, 0.45)' : undefined
                  }}
                >
                  {isPro && (
                    <div style={{
                      position: 'absolute',
                      top: '-12px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      background: 'linear-gradient(135deg, #9d4edd, #00f2fe)',
                      color: '#ffffff',
                      padding: '4px 12px',
                      borderRadius: '999px',
                      fontSize: '10px',
                      fontWeight: 800,
                      textTransform: 'uppercase',
                      letterSpacing: '0.06em'
                    }}>
                      Most Popular
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <Icon size={20} color={isPremium ? '#00f2fe' : isPro ? '#c084fc' : '#94a3b8'} />
                    <h3 style={{ fontSize: '19px', fontWeight: 800, color: '#fff', margin: 0 }}>{tier.display_name}</h3>
                  </div>

                  <div style={{ fontSize: '34px', fontWeight: 900, color: '#fff', marginBottom: '4px' }}>
                    ${tier.price_monthly === 0 ? '0' : tier.price_monthly}
                    <span style={{ fontSize: '14px', color: '#64748b', fontWeight: 500 }}>
                      {tier.price_monthly === 0 ? '/forever' : '/mo'}
                    </span>
                  </div>

                  <p style={{ fontSize: '13px', color: '#94a3b8', marginBottom: '16px' }}>{tier.description}</p>

                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, color: '#cbd5e1', fontSize: '13px', lineHeight: 1.75 }}>
                    {Array.isArray(tier.features) && tier.features.map((feature: string, idx: number) => (
                      <li key={idx} style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <CheckCircle size={15} color="#10b981" style={{ flexShrink: 0 }} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {tier.auto_execution_enabled && (
                    <div style={{ marginTop: '14px', display: 'flex', alignItems: 'center', gap: '6px', color: '#00f2fe', fontSize: '12px', fontWeight: 700 }}>
                      <Zap size={15} />
                      Auto-Execution Enabled
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* ========================================================================= */}
        {/* SECTION 12: FAQ ACCORDION                                                 */}
        {/* ========================================================================= */}
        <section className="pe-section-band">
          <div style={{ maxWidth: '840px', margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: '36px' }}>
              <span className="pe-eyebrow">Got Questions?</span>
              <h2 style={{ fontSize: 'clamp(26px, 4vw, 36px)', fontWeight: 800, marginTop: '12px', color: '#fff' }}>
                Frequently Answered Questions
              </h2>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                {
                  q: 'How does PrimeEdge connect to my broker?',
                  a: 'PrimeEdge connects to your broker via isolated, sandboxed execution controls. Your credentials are encrypted and stored securely on dedicated worker nodes. We do not hold client capital, pool deposits, or broker trades directly.'
                },
                {
                  q: 'Is PrimeEdge an automated black-box EA?',
                  a: 'No. PrimeEdge is a trading decision system. It discovers high-probability session setups and computes exact mathematical invalidation stops. You review and authorize setups in the Trade Planner before they execute through the guarded cTrader bridge.'
                },
                {
                  q: 'What instruments does PrimeEdge support?',
                  a: 'PrimeEdge currently specializes in major foreign exchange pairs (GBPUSD, EURUSD, USDJPY, AUDUSD, USDCAD) and Gold (XAUUSD). We deliberately focus on liquid markets where microstructure and volatility models remain statistically reliable.'
                },
                {
                  q: 'What is the Market Signature Score (MSS)?',
                  a: 'The MSS is a 0 to 100 composite probability metric. It decomposes session liquidity sweeps, Dollar Index (DXY) alignment, Treasury yield trends, and multi-timeframe structural momentum. An MSS above 70 indicates high statistical convergence.'
                },
                {
                  q: 'Can I change my plan later?',
                  a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately for upgrades and at the next billing cycle for downgrades.'
                }
              ].map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div key={index} className="pe-glass" style={{ borderRadius: '14px', overflow: 'hidden' }}>
                    <button
                      onClick={() => toggleFaq(index)}
                      style={{
                        width: '100%',
                        padding: '18px 20px',
                        background: 'none',
                        border: 'none',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        color: '#fff',
                        fontSize: '15px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <span>{faq.q}</span>
                      {isOpen ? <ChevronUp size={18} color="#00f2fe" /> : <ChevronDown size={18} color="#94a3b8" />}
                    </button>
                    {isOpen && (
                      <div style={{
                        padding: '14px 20px 20px',
                        fontSize: '14px',
                        color: '#94a3b8',
                        lineHeight: 1.7,
                        borderTop: '1px solid rgba(255,255,255,0.06)'
                      }}>
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ========================================================================= */}
        {/* FOOTER & REGULATORY DISCLOSURES                                           */}
        {/* ========================================================================= */}
        <footer style={{
          position: 'relative',
          zIndex: 1,
          padding: '56px 24px 40px',
          backgroundColor: 'rgba(7, 6, 11, 0.9)',
          borderTop: '1px solid rgba(255, 255, 255, 0.08)'
        }}>
          <div style={{ maxWidth: '1120px', margin: '0 auto' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '24px',
              paddingBottom: '28px',
              borderBottom: '1px solid rgba(255, 255, 255, 0.06)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '30px',
                  height: '30px',
                  background: 'linear-gradient(135deg, #9d4edd, #00f2fe)',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 900,
                  fontSize: '14px',
                  color: '#fff'
                }}>
                  P
                </div>
                <span style={{ fontSize: '18px', fontWeight: 800, color: '#fff' }}>PrimeEdge</span>
              </div>

              <div style={{ display: 'flex', gap: '16px 24px', fontSize: '13px', flexWrap: 'wrap' }}>
                <a href="/terms.html" style={{ color: '#94a3b8', textDecoration: 'none' }}>Terms of Service &amp; Risk Disclosure</a>
                <a href="/privacy.html" style={{ color: '#94a3b8', textDecoration: 'none' }}>Privacy &amp; Data Policy</a>
                <a href="/register" style={{ color: '#00f2fe', textDecoration: 'none', fontWeight: 600 }}>Create Free Account</a>
              </div>
            </div>

            <div style={{ marginTop: '24px', fontSize: '11.5px', color: '#64748b', lineHeight: 1.65 }}>
              <p style={{ marginBottom: '10px' }}>
                <strong>REGULATORY &amp; RISK DISCLOSURE:</strong> PrimeEdge provides trading decision support software and statistical analytical models. PrimeEdge is not a registered broker-dealer, commodity trading advisor (CTA), or financial advisory firm. All trading models, Market Signature Scores (MSS), and empirical distributions are provided strictly for educational and analytical purposes. Past performance and statistical analogies do not guarantee future results. Trading foreign exchange and leveraged financial contracts carries significant risk of capital loss and is not suitable for all investors.
              </p>
              <p>
                &copy; {new Date().getFullYear()} PrimeEdge. All rights reserved. Encrypted institutional infrastructure.
              </p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
