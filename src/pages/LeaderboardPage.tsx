import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Trophy,
  Flame,
  Camera,
  Calendar,
  Award,
  Eye,
  X,
  QrCode,
  Sparkles,
  KeyRound,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useDemerits } from '../context/DemeritsContext';
import {
  EnrichedDemeritSlip,
  Member,
  PeriodMode,
} from '../types/demerits';
import { SlipModalViewer } from '../components/SlipModalViewer';
import { maskSensitiveInfraction } from '../lib/moderation';
import {
  MichiganTeamEmblem,
  CopperMugMeter,
  DetroitSportsBannerStrip,
  getMichiganTeamMetaForType,
} from '../components/MichiganSportsGraphics';
import { normalizeSlipDemeritItems } from '../lib/defaultData';
import { PwaHelpIcon } from '../components/PwaTooltip';

function memberRecordTagline(members: Member[], memberId: string | null, fallback: string): string {
  if (!memberId) return fallback;
  const found = members.find((m) => m.id === memberId);
  if (found?.tagline && found.tagline.trim()) {
    return `"${found.tagline.trim().toUpperCase()}"`;
  }
  return fallback;
}

export const LeaderboardPage: React.FC = () => {
  const { computeStandings, loading, members, currentMember, openProfileModal } = useDemerits();

  const [periodKey, setPeriodKey] = useState<PeriodMode>('all-time');
  const [customStartDate, setCustomStartDate] = useState<string>('2026-10-01');
  const [customEndDate, setCustomEndDate] = useState<string>('2026-10-31');
  const [selectedDemeritType, setSelectedDemeritType] = useState<string | null>(null);
  const [activeSlipModal, setActiveSlipModal] = useState<EnrichedDemeritSlip | null>(null);

  const { patronStandings, typeSummaries, periodSlips } = computeStandings({
    mode: periodKey,
    startDate: periodKey === 'custom' ? customStartDate : undefined,
    endDate: periodKey === 'custom' ? customEndDate : undefined,
    demeritType: selectedDemeritType,
  });

  // Compute total points per demerit type across the selected period
  const typeCounts: Record<string, number> = {};
  for (const t of typeSummaries) {
    typeCounts[t.type] = t.totalPoints;
  }

  const totalPeriodPoints = periodSlips.reduce((sum, s) => sum + s.demerit_count, 0);
  const activeRankings = patronStandings.filter((p) => p.totalDemerits > 0 || !selectedDemeritType);

  // Collapsed by default: all patron cards start collapsed for a clean summary view
  const [expandedPatrons, setExpandedPatrons] = useState<Record<string, boolean>>({});

  const getPatronKey = (patron: (typeof patronStandings)[0]) =>
    patron.memberId || patron.displayName;

  const isPatronExpanded = (patron: (typeof patronStandings)[0]) =>
    Boolean(expandedPatrons[getPatronKey(patron)]);

  const togglePatronExpanded = (patron: (typeof patronStandings)[0]) => {
    const key = getPatronKey(patron);
    setExpandedPatrons((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const allExpanded =
    activeRankings.length > 0 &&
    activeRankings.every((p) => isPatronExpanded(p));

  const expandedCount = activeRankings.filter((p) => isPatronExpanded(p)).length;

  const handleToggleAll = () => {
    if (allExpanded) {
      setExpandedPatrons({});
    } else {
      const next: Record<string, boolean> = {};
      for (const p of activeRankings) {
        next[getPatronKey(p)] = true;
      }
      setExpandedPatrons(next);
    }
  };

  const periodOptions: { key: PeriodMode; label: string }[] = [
    { key: 'all-time', label: 'All-Time' },
    { key: 'this-month', label: 'This Month' },
    { key: 'this-week', label: 'This Week' },
    { key: 'today', label: 'Today' },
    { key: 'custom', label: 'Custom Dates' },
  ];

  // Dynamic sports rank calculation with tie detection
  const getPatronRankInfo = (patron: (typeof patronStandings)[0], allStandings: typeof patronStandings) => {
    // If no points, they are on a clean sheet
    if (patron.totalDemerits <= 0) {
      return {
        rankNumber: allStandings.length,
        isTied: false,
        rankIcon: '🟢 CLEAN SHEET',
        badgeBg: 'bg-emerald-600 text-white',
        border: 'border-emerald-500/40',
        cardBg: 'from-emerald-950/30 via-[#1B1613] to-[#121212]',
      };
    }

    // Find the first index with identical points to establish the true sports rank (1-indexed)
    const firstIndex = allStandings.findIndex((p) => p.totalDemerits === patron.totalDemerits);
    const rankNumber = firstIndex !== -1 ? firstIndex + 1 : 1;
    const tieCount = allStandings.filter((p) => p.totalDemerits === patron.totalDemerits).length;
    const isTied = tieCount > 1;

    // Leader (#1)
    if (rankNumber === 1) {
      return {
        rankNumber: 1,
        isTied,
        rankIcon: isTied ? '👑 CO-#1 LEADER' : '👑 #1 LEADER',
        badgeBg: 'bg-gradient-to-r from-[#FFCB05] to-[#DFC15E] text-[#121212] font-black shadow-[0_0_15px_rgba(255,203,5,0.4)]',
        border: 'border-[#DFC15E] shadow-[0_0_35px_rgba(223,193,94,0.35)]',
        cardBg: 'from-[#DFC15E]/30 via-[#261D12] to-[#121212]',
      };
    }

    // 2nd Place (Silver Podium)
    if (rankNumber === 2) {
      return {
        rankNumber: 2,
        isTied,
        rankIcon: isTied ? '🥈 T-#2 PODIUM' : '🥈 #2 PODIUM',
        badgeBg: 'bg-slate-200 text-slate-900 font-black shadow-[0_0_12px_rgba(226,232,240,0.3)]',
        border: 'border-slate-300/70 shadow-[0_0_25px_rgba(203,213,225,0.25)]',
        cardBg: 'from-slate-700/35 via-[#1E1B19] to-[#121212]',
      };
    }

    // 3rd Place (Bronze / Copper Podium)
    if (rankNumber === 3) {
      return {
        rankNumber: 3,
        isTied,
        rankIcon: isTied ? '🥉 T-#3 PODIUM' : '🥉 #3 PODIUM',
        badgeBg: 'bg-[#B87333] text-[#121212] font-black shadow-[0_0_12px_rgba(184,115,51,0.3)]',
        border: 'border-[#B87333]/80 shadow-[0_0_25px_rgba(184,115,51,0.25)]',
        cardBg: 'from-[#B87333]/30 via-[#241A13] to-[#121212]',
      };
    }

    // 4th and beyond: In the penalty box
    return {
      rankNumber,
      isTied,
      rankIcon: isTied ? `T-#${rankNumber} IN THE BOX` : `#${rankNumber} IN THE BOX`,
      badgeBg: 'bg-white/10 text-[#D6C7B8] border border-white/20',
      border: 'border-white/15 hover:border-[#B87333]/50',
      cardBg: 'from-white/5 via-[#1A1715] to-[#121212]',
    };
  };

  const getPlayerCardTheme = (
    patron: (typeof patronStandings)[0],
    allStandings: typeof patronStandings,
    memberRecord?: Member
  ) => {
    const rankInfo = getPatronRankInfo(patron, allStandings);

    // Determine Michigan team tag based on member profile favorite_team or roster nickname
    const team = memberRecord?.favorite_team;
    let teamTag = 'MARSHALL SPORTS LOUNGE ROSTER';
    if (team === 'red-wings') teamTag = 'RED WINGS HOCKEYTOWN PENALTY BOX';
    else if (team === 'pistons-bad-boys') teamTag = 'DETROIT BAD BOYS TECHNICAL FOUL';
    else if (team === 'lions') teamTag = 'HONOLULU BLUE LIONS COUNTRY';
    else if (team === 'michigan') teamTag = 'WOLVERINES MAIZE & BLUE';
    else if (team === 'msu') teamTag = 'SPARTAN GREEN & WHITE';
    else {
      const lower = patron.displayName.toLowerCase();
      if (lower.includes('burtis')) teamTag = 'RED WINGS HOCKEYTOWN PENALTY BOX';
      else if (lower.includes('rick') || lower.includes('ballz')) teamTag = 'HONOLULU BLUE LIONS COUNTRY';
      else if (lower.includes('david') || lower.includes('beans') || lower.includes('jai')) teamTag = 'DETROIT BAD BOYS TECHNICAL FOUL';
      else if (lower.includes('natalie') || lower.includes('hannah')) teamTag = 'SPARTAN GREEN & WHITE';
      else if (lower.includes('victoria')) teamTag = 'WOLVERINES MAIZE & BLUE';
    }

    // Fallback nickname if member has no custom tagline
    const lower = patron.displayName.toLowerCase();
    let fallbackNickname = '"COPPER AC REGULAR"';
    if (lower.includes('ballz')) fallbackNickname = '"GIN & DIET COKE PROHIBITION"';
    else if (lower.includes('burtis')) fallbackNickname = '"NO-SHOW & UNBOTHERED"';
    else if (lower.includes('rick')) fallbackNickname = '"THE SEAT-HOPPING HEADBAND"';
    else if (lower.includes('david')) fallbackNickname = '"1 DEMERIT — SO FAR"';
    else if (lower.includes('ziggie')) fallbackNickname = '"CHICKEN WING ETTE"';
    else if (lower.includes('blow dry')) fallbackNickname = '"THE STYLIST FOUL"';
    else if (lower.includes('beans')) fallbackNickname = '"I AM BEANS"';

    // Outside top 3 podium, allow subtle team color tinting on card background
    let cardBg = rankInfo.cardBg;
    if (rankInfo.rankNumber > 3) {
      if (team === 'red-wings' || lower.includes('burtis')) {
        cardBg = 'from-[#CE1126]/20 via-[#1B1613] to-[#121212]';
      } else if (team === 'pistons-bad-boys' || lower.includes('david')) {
        cardBg = 'from-[#1D42BA]/20 via-[#1B1613] to-[#121212]';
      } else if (team === 'lions') {
        cardBg = 'from-[#0076B6]/20 via-[#1B1613] to-[#121212]';
      } else if (team === 'michigan') {
        cardBg = 'from-[#00274C]/25 via-[#1B1613] to-[#121212]';
      } else if (team === 'msu') {
        cardBg = 'from-[#18453B]/20 via-[#1B1613] to-[#121212]';
      }
    }

    return {
      teamTag,
      nickname: fallbackNickname,
      cardBg,
      border: rankInfo.border,
      badgeBg: rankInfo.badgeBg,
      rankIcon: rankInfo.rankIcon,
      rankNumber: rankInfo.rankNumber,
      isTied: rankInfo.isTied,
    };
  };

  return (
    <div className="mx-auto max-w-6xl px-3 sm:px-4 pt-4 sm:pt-6 pb-14 space-y-8">
      {/* 1. HERO SCOREBOARD BANNER — Matches copperac.com Memorabilia Brick Wall */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#B87333]/50 bg-[#121212] shadow-[0_20px_60px_rgba(0,0,0,0.85)]">
        {/* Authentic Copper Athletic Club Brick Memorabilia Wall Background */}
        <div className="absolute inset-0">
          <img
            src="/brand/CAC_Homepage_Wall.jpg"
            alt="Copper Athletic Club Detroit Memorabilia Wall"
            className="h-full w-full object-cover object-center opacity-30 scale-105 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-[#121212]/80 to-[#121212]/55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#121212]/90 via-transparent to-[#121212]/90" />
        </div>

        <div className="relative z-10 p-5 sm:p-8">
          {/* Top Brand + Jumbotron Header */}
          <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row items-center text-center sm:text-left gap-5">
              <div className="relative shrink-0 rounded-2xl border-2 border-[#B87333]/60 bg-[#0E0C0B]/90 p-3.5 shadow-[0_0_30px_rgba(184,115,51,0.35)] animate-float-badge">
                <img
                  src="/brand/CopperLogo_Web.png"
                  alt="Copper Athletic Club Logo"
                  className="h-16 sm:h-20 w-auto object-contain"
                />
              </div>
              <div>
                <h1 className="font-display-tall text-4xl sm:text-6xl font-black uppercase tracking-wider text-[#F5F2EB] leading-none drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)]">
                  THE PENALTY <span className="text-[#B87333]">BOX</span>
                </h1>
              </div>
            </div>

            {/* Big Glowing Jumbotron Score Counter - Responsive Mobile Grid */}
            <div className="w-full lg:w-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 rounded-2xl border-2 border-[#B87333]/50 bg-[#0D0B0A]/95 p-3 sm:px-6 sm:py-3.5 shadow-[inset_0_0_25px_rgba(184,115,51,0.2)]">
              {/* Score Digits (2 columns on mobile) */}
              <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:gap-4">
                <div className="text-center px-2 py-2 sm:py-0 rounded-xl bg-white/5 sm:bg-transparent">
                  <span className="block font-display-tall text-4xl sm:text-5xl font-black text-[#E8B888] leading-none">
                    {totalPeriodPoints}
                  </span>
                  <span className="text-[10px] font-mono-docket uppercase tracking-widest text-[#D6C7B8]">
                    DEMERIT PTS
                  </span>
                </div>
                <div className="hidden sm:block h-10 w-px bg-[#B87333]/30" />
                <div className="text-center px-2 py-2 sm:py-0 rounded-xl bg-white/5 sm:bg-transparent">
                  <span className="block font-display-tall text-4xl sm:text-5xl font-black text-[#F5F2EB] leading-none">
                    {periodSlips.length}
                  </span>
                  <span className="text-[10px] font-mono-docket uppercase tracking-widest text-[#D6C7B8]">
                    SLIPS ON WALL
                  </span>
                </div>
              </div>

              <div className="hidden sm:block h-10 w-px bg-[#B87333]/30" />

              {/* Action Buttons (2 columns on mobile, min-h-[48px] touch targets) */}
              <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                <Link
                  to="/submit"
                  className="group flex flex-col items-center justify-center min-h-[48px] rounded-xl bg-gradient-to-b from-[#E08A4E] to-[#B87333] px-3 sm:px-4 py-2 text-[#121212] font-sans font-black uppercase tracking-tight shadow-[0_0_20px_rgba(184,115,51,0.5)] active:scale-95 touch-manipulation transition"
                >
                  <Camera className="h-5 w-5 mb-0.5" />
                  <span className="text-xs leading-none">ADD DEMERIT</span>
                </Link>
                <div className="hidden sm:block h-10 w-px bg-[#B87333]/30" />
                <Link
                  to="/share"
                  className="group flex flex-col items-center justify-center min-h-[48px] rounded-xl border border-[#DFC15E]/60 bg-[#DFC15E]/15 px-3 py-2 text-[#DFC15E] font-sans font-extrabold uppercase tracking-tight hover:bg-[#DFC15E] hover:text-[#121212] active:scale-95 touch-manipulation transition"
                  title="Share Scoreboard & Backbar QR Code"
                >
                  <QrCode className="h-5 w-5 mb-0.5" />
                  <span className="text-xs leading-none">SHARE QR</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Period Selector Pills */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 mr-1 text-xs font-sans font-bold uppercase tracking-wider text-[#DFC15E]">
                <Calendar className="h-4 w-4" />
                Season / Period:
              </span>
              <PwaHelpIcon
                tag="OFFLINE READY"
                content="Standings for all periods are cached locally in your browser so you can switch dates instantly without waiting."
              />
              <div className="flex flex-wrap items-center gap-1.5">
                {periodOptions.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPeriodKey(opt.key)}
                    className={`rounded-xl px-3.5 py-2 min-h-[44px] font-sans text-xs font-bold uppercase tracking-tight transition-all cursor-pointer touch-manipulation active:scale-95 ${
                      periodKey === opt.key
                        ? 'bg-[#B87333] text-[#121212] font-black shadow-[0_0_15px_rgba(184,115,51,0.5)] scale-105'
                        : 'bg-white/5 text-[#D6C7B8] border border-white/10 hover:bg-white/10'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {selectedDemeritType && (
              <button
                type="button"
                onClick={() => setSelectedDemeritType(null)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8B888] bg-[#B87333]/25 px-3.5 py-2 min-h-[44px] text-xs font-mono-docket text-[#E8B888] hover:bg-[#B87333]/40 cursor-pointer touch-manipulation active:scale-95"
              >
                <span>Filter: {selectedDemeritType}</span>
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          {periodKey === 'custom' && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-[#B87333]/30 bg-black/50 p-3 sm:p-4">
              <label className="flex items-center gap-2 text-xs font-mono-docket text-[#D6C7B8]">
                <span>FROM:</span>
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="rounded-xl border border-[#B87333]/40 bg-[#181412] px-3 py-2 min-h-[44px] text-base sm:text-xs text-white"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-mono-docket text-[#D6C7B8]">
                <span>TO:</span>
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="rounded-xl border border-[#B87333]/40 bg-[#181412] px-3 py-2 min-h-[44px] text-base sm:text-xs text-white"
                />
              </label>
            </div>
          )}
        </div>
      </section>

      {/* FIRST-TIME DEMERIT QUICK-CLAIM BANNER (When signed out) */}
      {!currentMember && (
        <section className="rounded-2xl border border-[#DFC15E]/45 bg-gradient-to-r from-[#241B11] via-[#181310] to-[#121212] p-4 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
          <div className="flex items-start sm:items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#DFC15E]/20 border border-[#DFC15E]/50 text-[#DFC15E]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-athletic text-lg sm:text-xl font-black uppercase text-white leading-tight">
                GOT YOUR FIRST DEMERIT? CLAIM YOUR NAME IN 10 SECONDS!
              </h2>
              <p className="font-mono-docket text-xs text-[#D6C7B8]">
                First time here? Tap <strong className="text-[#DFC15E]">⚡ CLAIM PROFILE</strong> on your card below (or tap <strong className="text-[#DFC15E]">Claim My Name</strong>) to pick your 4–8 digit Bar PIN. Returning regular? Sign in with your Name, Phone, or Email!
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => openProfileModal({ mode: 'claim' })}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#DFC15E] px-3.5 py-2 min-h-[42px] font-sans text-xs font-black uppercase tracking-tight text-[#121212] hover:brightness-110 active:scale-95 transition cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>First Time? Claim Name</span>
            </button>
            <button
              type="button"
              onClick={() => openProfileModal({ mode: 'login' })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/5 px-3.5 py-2 min-h-[42px] font-sans text-xs font-bold uppercase tracking-tight text-[#F5F2EB] hover:border-[#DFC15E] active:scale-95 transition cursor-pointer"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#DFC15E]" />
              <span>Sign In / Reset PIN</span>
            </button>
          </div>
        </section>
      )}

      {/* 2. INDIVIDUAL LEADERBOARD — SHOWCASED AT THE TOP (COLLAPSED BY DEFAULT FOR SUMMARY) */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <Trophy className="h-6 w-6 text-[#DFC15E]" />
            <h2 className="font-display-tall text-3xl sm:text-4xl uppercase tracking-wider text-[#F5F2EB]">
              INDIVIDUAL <span className="text-[#B87333]">LEADERBOARD</span>
            </h2>
            <span className="rounded-full bg-[#B87333]/20 border border-[#B87333]/40 px-2.5 py-0.5 font-mono-docket text-[10px] font-bold uppercase text-[#DFC15E]">
              RING OF HONOR
            </span>
          </div>

          {/* Master Expand / Collapse Toggle Button */}
          {activeRankings.length > 0 && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleAll}
                className="inline-flex items-center gap-2 rounded-xl border border-[#B87333]/60 bg-[#B87333]/20 hover:bg-[#B87333]/35 px-3.5 py-2 min-h-[44px] text-xs font-sans font-bold uppercase tracking-wider text-[#DFC15E] hover:text-white transition touch-manipulation active:scale-95 cursor-pointer shadow-sm"
                title={allExpanded ? 'Collapse all patron cards to summarized view' : 'Expand all patron cards to show slips and stats'}
              >
                {allExpanded ? (
                  <>
                    <ChevronUp className="h-4 w-4 text-[#DFC15E]" />
                    <span>Collapse All Slips ({activeRankings.length})</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4 text-[#DFC15E]" />
                    <span>Expand All Slips ({activeRankings.length})</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* View Indicator & Explanatory Subheader */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono-docket text-[#9E8F82] pb-1 border-b border-white/5">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-2 w-2 rounded-full ${
                expandedCount > 0 ? 'bg-[#DFC15E] animate-pulse' : 'bg-[#B87333]'
              }`}
            />
            <span>
              {expandedCount === 0
                ? 'Summarized View (Default)'
                : `${expandedCount} of ${activeRankings.length} Cards Expanded`}
            </span>
          </div>
          <span>
            Tap any card or expand button below to reveal slips &amp; foul details
          </span>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-56 rounded-3xl border border-white/10 bg-[#1A1614] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {activeRankings.map((patron) => {
              const patronKey = getPatronKey(patron);
              const isExpanded = isPatronExpanded(patron);
              const memberRecord = members.find((m) => m.id === patron.memberId);
              const theme = getPlayerCardTheme(patron, activeRankings, memberRecord);
              const allItems = patron.slips.flatMap((s) =>
                normalizeSlipDemeritItems(s).map((item) => ({
                  ...item,
                  slip: s,
                }))
              );

              return (
                <div
                  key={patronKey}
                  className={`group relative flex flex-col justify-between overflow-hidden rounded-3xl border-2 bg-gradient-to-b ${theme.cardBg} ${theme.border} p-5 transition-all duration-300 hover:-translate-y-1 shadow-lg`}
                >
                  {/* Top Rank Ribbon + Big Score (Clickable to toggle expand) */}
                  <div>
                    <div
                      className="cursor-pointer"
                      onClick={() => {
                        if (patron.slipCount > 0) {
                          togglePatronExpanded(patron);
                        }
                      }}
                      title={
                        patron.slipCount > 0
                          ? isExpanded
                            ? 'Click to collapse slips'
                            : 'Click to expand slips & foul details'
                          : undefined
                      }
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span
                              className={`inline-block rounded-lg px-2.5 py-0.5 font-athletic text-xs font-black uppercase tracking-wider ${theme.badgeBg}`}
                            >
                              {theme.rankIcon}
                            </span>
                            {(() => {
                              const isMe = currentMember?.id === patron.memberId;
                              return (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (isMe) {
                                      openProfileModal({ mode: 'my-locker' });
                                    } else if (memberRecord?.is_claimed) {
                                      openProfileModal({
                                        mode: 'login',
                                        memberId: patron.memberId || undefined,
                                      });
                                    } else {
                                      openProfileModal({
                                        mode: 'claim',
                                        memberId: patron.memberId || undefined,
                                      });
                                    }
                                  }}
                                  className={`inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 min-h-[40px] font-sans text-xs font-bold uppercase transition cursor-pointer touch-manipulation active:scale-95 ${
                                    isMe
                                      ? 'border-emerald-400/60 bg-emerald-500/20 text-emerald-200'
                                      : memberRecord?.is_claimed
                                      ? 'border-white/20 bg-black/50 text-[#D6C7B8] hover:border-[#B87333]'
                                      : 'border-[#DFC15E]/60 bg-[#DFC15E]/15 text-[#DFC15E] hover:bg-[#DFC15E] hover:text-[#121212]'
                                  }`}
                                >
                                  {isMe
                                    ? '✓ YOUR CARD'
                                    : memberRecord?.is_claimed
                                    ? '🔒 SIGN IN'
                                    : '⚡ CLAIM PROFILE'}
                                </button>
                              );
                            })()}
                          </div>
                          <h3 className="mt-2 font-display-tall text-4xl sm:text-5xl font-black uppercase tracking-wider text-[#F5F2EB] leading-none">
                            {patron.displayName}
                          </h3>
                          <p className="font-mono-docket text-xs font-bold text-[#DFC15E] mt-0.5">
                            {memberRecordTagline(members, patron.memberId, theme.nickname)}
                          </p>
                        </div>

                        {/* Jumbotron Digit Box */}
                        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-[#B87333]/60 bg-[#0D0B0A]/90 px-4 py-2.5 shadow-inner shrink-0">
                          <span className="font-display-tall text-5xl font-black leading-none text-[#E8B888]">
                            {patron.totalDemerits}
                          </span>
                          <span className="text-[9px] font-mono-docket uppercase tracking-widest text-[#D6C7B8]">
                            DEMERITS
                          </span>
                        </div>
                      </div>

                      {/* Visual Copper Moscow Mule Mug Counter & Summary Stats */}
                      <div className="mt-4 flex items-center justify-between rounded-2xl border border-white/10 bg-black/40 px-3.5 py-2.5">
                        <CopperMugMeter points={patron.totalDemerits} maxPoints={4} />
                        <div className="text-right font-mono-docket text-[10px] text-[#D6C7B8]">
                          <div>
                            {patron.slipCount} SLIP{patron.slipCount === 1 ? '' : 'S'}
                          </div>
                          <div className="text-[#E8B888] font-bold">
                            {patron.offenseCount} FOUL TYPES
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Expand / Collapse Button */}
                    <button
                      type="button"
                      onClick={() => togglePatronExpanded(patron)}
                      aria-expanded={isExpanded}
                      className={`mt-3.5 w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 min-h-[44px] font-sans text-xs font-bold uppercase tracking-wider transition-all duration-200 touch-manipulation cursor-pointer active:scale-98 ${
                        isExpanded
                          ? 'border-[#DFC15E]/60 bg-[#DFC15E]/15 text-[#DFC15E] hover:bg-[#DFC15E]/25'
                          : 'border-[#B87333]/50 bg-[#B87333]/15 text-[#E8B888] hover:bg-[#B87333]/30 hover:text-white'
                      }`}
                    >
                      <span className="inline-flex items-center gap-2">
                        <Eye className="h-4 w-4 text-[#DFC15E]" />
                        <span>
                          {isExpanded
                            ? 'Hide Slips & Extra Stats'
                            : patron.slipCount > 0
                            ? `Show ${patron.slipCount} Slip${
                                patron.slipCount === 1 ? '' : 's'
                              } & Foul Details`
                            : 'Clean Sheet — No Slips'}
                        </span>
                      </span>
                      {isExpanded ? (
                        <ChevronUp className="h-4 w-4 text-[#DFC15E]" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-[#DFC15E]" />
                      )}
                    </button>

                    {/* EXPANDED SECTION: Slips, Foul Badges & Evidence Photo Strip */}
                    {isExpanded && (
                      <div className="mt-4 pt-3.5 border-t border-white/10 space-y-4">
                        {/* Graphical Team Penalty Badges */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-mono-docket uppercase tracking-wider text-[#A6998C]">
                            <span>CITED FOULS &amp; VIOLATIONS</span>
                            <span className="text-[#E8B888]">
                              {allItems.length} ITEM{allItems.length === 1 ? '' : 'S'}
                            </span>
                          </div>
                          {allItems.map((item, i) => {
                            const meta = getMichiganTeamMetaForType(
                              item.type,
                              item.description
                            );
                            return (
                              <button
                                key={`${item.slip.id}-${i}`}
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSlipModal(item.slip);
                                }}
                                className={`w-full flex items-center justify-between gap-2.5 rounded-2xl border bg-gradient-to-r ${meta.bgGradient} ${meta.borderGlow} p-2.5 min-h-[48px] text-left transition hover:scale-[1.02] active:scale-98 touch-manipulation cursor-pointer`}
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <MichiganTeamEmblem iconType={meta.iconType} size="sm" />
                                  <div className="min-w-0">
                                    <span className="block font-sans text-xs font-black uppercase tracking-wider text-[#E8B888] truncate">
                                      {meta.shortTitle}
                                    </span>
                                    <span className="block font-handwriting text-base text-[#F5F2EB] leading-tight truncate">
                                      “{maskSensitiveInfraction(item.description)}”
                                    </span>
                                  </div>
                                </div>
                                <span className="shrink-0 rounded-xl bg-black/60 border border-white/15 px-2.5 py-1 font-display-tall text-xl font-black text-[#DFC15E]">
                                  +{item.points}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Physical Slip Photo Strip */}
                        <div className="pt-3 border-t border-white/10">
                          <div className="flex items-center justify-between text-[11px] font-mono-docket uppercase tracking-wider text-[#A6998C] mb-2">
                            <span>PHYSICAL SLIP EVIDENCE</span>
                            <span className="text-[#DFC15E]">TAP TO ENLARGE</span>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                              {patron.slips.map((slip) => (
                                <button
                                  key={slip.id}
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveSlipModal(slip);
                                  }}
                                  className="group/thumb relative h-12 w-16 min-h-[44px] shrink-0 overflow-hidden rounded-xl border border-[#B87333]/60 bg-black shadow hover:scale-110 active:scale-95 touch-manipulation transition cursor-pointer"
                                  aria-label={`View ${patron.displayName}'s ${slip.incident_time || ''} slip`}
                                  title={`View ${patron.displayName}'s ${slip.incident_time || ''} slip`}
                                >
                                  <img
                                    src={slip.image_url || '/slips/20261017_211324.jpg'}
                                    alt={slip.patronDisplayName || slip.raw_student}
                                    className="h-full w-full object-cover"
                                  />
                                  <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[9px] font-mono-docket text-center text-[#E8B888]">
                                    {slip.incident_time?.slice(0, 5) || 'SLIP'}
                                  </span>
                                </button>
                              ))}
                            </div>
                            {patron.slips[0] && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveSlipModal(patron.slips[0]);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-[#B87333]/50 bg-[#B87333]/15 px-3 py-2 min-h-[44px] font-sans font-bold text-xs uppercase tracking-tight text-[#E8B888] hover:bg-[#B87333] hover:text-[#121212] active:scale-95 touch-manipulation transition cursor-pointer shrink-0"
                              >
                                <Eye className="h-4 w-4" />
                                <span>Inspect</span>
                              </button>
                            )}
                          </div>
                        </div>

                        {/* Bottom Collapse Button */}
                        <button
                          type="button"
                          onClick={() => togglePatronExpanded(patron)}
                          className="w-full flex items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 py-2 min-h-[38px] text-[11px] font-mono-docket uppercase tracking-wider text-[#A6998C] hover:text-[#F5F2EB] transition touch-manipulation cursor-pointer"
                        >
                          <ChevronUp className="h-3.5 w-3.5" />
                          <span>Collapse Slips &amp; Stats</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. DEMERIT CATEGORIES & MICHIGAN SPORTS TEAMS */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-athletic text-base sm:text-lg font-bold uppercase tracking-wider text-[#F5F2EB]">
            DEMERIT CATEGORIES &amp; TEAM FOULS
          </span>
          <span className="text-xs font-mono-docket text-[#9E8F82]">
            Tap any category to filter standings
          </span>
        </div>
        <DetroitSportsBannerStrip
          activeFilter={selectedDemeritType}
          onSelectType={setSelectedDemeritType}
          typeCounts={typeCounts}
        />
      </section>

      {/* 4. HEAD REFEREE SPOTLIGHT — SARAH ("THE BOSS / BOSS LADY") + DETROIT LIONS HELMET BACKBAR */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#DFC15E]/50 bg-[#14110F] shadow-2xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-center">
          {/* Actual Copper Athletic Club Backbar Photo (Detroit Lions Helmet + Copper Mugs) */}
          <div className="relative h-64 lg:h-full lg:col-span-5 overflow-hidden">
            <img
              src="/brand/CAC_Homepage_About.jpg"
              alt="Detroit Lions Helmet & Copper Mugs at Copper Athletic Club"
              className="h-full w-full object-cover object-center transition-transform duration-700 hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-[#14110F]/40 to-[#14110F]" />
          </div>

          {/* Referee Stats & Signature Stamps */}
          <div className="p-5 sm:p-7 lg:col-span-7 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DFC15E]/20 border border-[#DFC15E]/50 px-3 py-0.5 text-[11px] font-mono-docket font-bold uppercase tracking-wider text-[#DFC15E]">
                  <Award className="h-3.5 w-3.5" />
                  HEAD REFEREE OF THE HOUSE • 100% OF CITATIONS
                </span>
                <h2 className="mt-1.5 font-display-tall text-3xl sm:text-5xl font-black uppercase tracking-wider text-[#F5F2EB] leading-none">
                  SARAH <span className="text-[#B87333]">“THE BOSS LADY”</span>
                </h2>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border border-[#DFC15E]/40 bg-black/50 px-4 py-2">
                <div className="text-center">
                  <span className="block font-display-tall text-3xl font-black text-[#DFC15E] leading-none">
                    {periodSlips.length}
                  </span>
                  <span className="text-[9px] font-mono-docket uppercase text-[#A3968A]">
                    SLIPS SUSTAINED
                  </span>
                </div>
                <div className="h-8 w-px bg-white/15" />
                <div className="text-center">
                  <span className="block font-display-tall text-3xl font-black text-[#E8B888] leading-none">
                    {totalPeriodPoints} PTS
                  </span>
                  <span className="text-[9px] font-mono-docket uppercase text-[#A3968A]">
                    HANDED OUT
                  </span>
                </div>
              </div>
            </div>

            {/* Sarah's 4 Official Handwritten Signature Stamps */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {[
                { sig: '“The Boss Lady”', victim: 'David Lee (6:27 PM)', pts: '+1 PT' },
                { sig: '“YOUR BOSS!”', victim: 'Burtis (8:50 PM)', pts: '+1 PT' },
                { sig: '“Cursive Signature”', victim: 'Burtis (8:56 PM)', pts: '+2 PTS' },
                { sig: '“The Boss - AKA Sarah”', victim: 'Rick (9:09 PM)', pts: '+3 PTS' },
              ].map((stamp, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-[#B87333]/40 bg-[#1C1613]/90 p-3 text-center shadow-inner hover:border-[#DFC15E] transition"
                >
                  <span className="inline-block rounded bg-[#B87333]/25 px-1.5 py-0.5 font-mono-docket text-[9px] font-bold text-[#E8B888]">
                    {stamp.pts}
                  </span>
                  <p className="mt-1 font-handwriting text-lg font-bold text-[#DFC15E] leading-tight">
                    {stamp.sig}
                  </p>
                  <p className="mt-0.5 font-mono-docket text-[10px] text-[#A3968A]">
                    → {stamp.victim}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. FRAMED ON THE BRICK WALL — VISUAL SLIP GALLERY */}
      <section className="relative overflow-hidden rounded-3xl border-2 border-[#B87333]/40 bg-[#121212] p-5 sm:p-7 shadow-2xl">
        {/* Subtle Brick Wall Texture */}
        <div className="absolute inset-0">
          <img
            src="/brand/CAC_Homepage_Wall.jpg"
            alt="Brick Wall"
            className="h-full w-full object-cover opacity-15"
          />
          <div className="absolute inset-0 bg-[#121212]/80" />
        </div>

        <div className="relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div className="flex items-center gap-2.5">
              <Flame className="h-6 w-6 text-[#C86D51]" />
              <h2 className="font-display-tall text-3xl sm:text-4xl uppercase tracking-wider text-[#F5F2EB]">
                FRAMED ON THE <span className="text-[#B87333]">BRICK WALL</span>
              </h2>
            </div>
            <Link
              to="/docket"
              className="rounded-xl border border-[#B87333]/50 bg-[#B87333]/15 px-3.5 py-1.5 font-athletic text-xs uppercase tracking-wider text-[#E8B888] hover:bg-[#B87333] hover:text-[#121212] transition"
            >
              Open Full Wall of Slips →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {periodSlips.map((slip, idx) => {
              const items = normalizeSlipDemeritItems(slip);
              const primaryMeta = getMichiganTeamMetaForType(
                items[0]?.type || '',
                items[0]?.description || ''
              );
              const tiltClass =
                idx % 2 === 0
                  ? 'sm:-rotate-1 hover:rotate-0'
                  : 'sm:rotate-1 hover:rotate-0';

              return (
                <div
                  key={slip.id}
                  onClick={() => setActiveSlipModal(slip)}
                  className={`group cursor-pointer rounded-2xl border-4 border-[#2A211B] bg-[#181412] p-3 shadow-[0_14px_30px_rgba(0,0,0,0.85)] transition-all duration-300 hover:scale-[1.03] hover:border-[#B87333] ${tiltClass}`}
                >
                  {/* Framed Slip Photo */}
                  <div className="relative h-48 w-full overflow-hidden rounded-xl border border-white/15 bg-black">
                    <img
                      src={slip.image_url || '/slips/20261017_211324.jpg'}
                      alt={`Demerit Slip for ${slip.patronDisplayName || slip.raw_student}`}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/30" />

                    {/* Top Left Time Badge */}
                    <span className="absolute top-2.5 left-2.5 rounded-lg bg-black/80 border border-white/15 px-2 py-0.5 font-mono-docket text-[10px] font-bold text-[#DFC15E]">
                      {slip.incident_time ? slip.incident_time.slice(0, 5) : 'SLIP'}
                    </span>

                    {/* Top Right Points Stamp */}
                    <span className="absolute top-2 right-2 rounded-xl bg-[#C86D51] px-2.5 py-0.5 font-display-tall text-2xl font-black text-[#121212] shadow-lg">
                      +{slip.demerit_count}
                    </span>

                    {/* Bottom Patron Name */}
                    <div className="absolute bottom-2 left-2.5 right-2.5 flex items-end justify-between">
                      <div>
                        <span className="block font-display-tall text-2xl font-black uppercase text-white leading-none">
                          {slip.patronDisplayName}
                        </span>
                        <span className="text-[10px] font-mono-docket text-[#E8B888]">
                          {slip.location_area}
                        </span>
                      </div>
                      <MichiganTeamEmblem iconType={primaryMeta.iconType} size="sm" />
                    </div>
                  </div>

                  {/* Minimal Handwritten Quote + Signature */}
                  <div className="mt-3 space-y-1.5 px-1">
                    <p className="font-handwriting text-lg text-[#F5F2EB] leading-snug line-clamp-2">
                      “{slip.infractions.map((i) => maskSensitiveInfraction(i)).join(' • ')}”
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-mono-docket text-[#9E8F82] pt-1 border-t border-white/10">
                      <span>REF: {slip.issuerDisplayName.toUpperCase()}</span>
                      <span className="text-[#DFC15E]">{slip.raw_signature}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Slip Photo Modal Viewer */}
      <SlipModalViewer slip={activeSlipModal} onClose={() => setActiveSlipModal(null)} />
    </div>
  );
};
