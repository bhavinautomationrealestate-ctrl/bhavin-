import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calculator, MessageCircle, RotateCcw } from 'lucide-react';
import type { Property, SiteSettings } from '../types';
import { buildWhatsAppUrl } from '../utils/format';

interface FinancialCalculatorProps {
  property: Property;
  settings: SiteSettings;
}

type CalcMode = 'deposit' | 'mortgage';
type DepositFinanceScope = 'deposit' | 'full';

function parseDepositLakhs(depositText: string, monthlyRentLakhs: number): number {
  const lower = (depositText || '').toLowerCase();
  const monthsMatch = lower.match(/(\d+(?:\.\d+)?)\s*month/);
  if (monthsMatch) {
    return parseFloat(monthsMatch[1]) * monthlyRentLakhs;
  }
  const crMatch = lower.match(/(\d+(?:\.\d+)?)\s*cr/);
  if (crMatch) {
    return parseFloat(crMatch[1]) * 100;
  }
  const lakhMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:l|lakh|lac)/);
  if (lakhMatch) {
    return parseFloat(lakhMatch[1]);
  }
  return monthlyRentLakhs * 3;
}

function formatLakhsCurrency(lakhs: number): string {
  const abs = Math.abs(lakhs);
  const sign = lakhs < 0 ? '-' : '';
  if (abs >= 100) {
    return `${sign}₹${(abs / 100).toFixed(2).replace(/\.?0+$/, '')} Cr`;
  }
  if (abs >= 1) {
    return `${sign}₹${abs.toFixed(2).replace(/\.?0+$/, '')} L`;
  }
  const inRupees = Math.round(abs * 100000);
  return `${sign}₹${inRupees.toLocaleString('en-IN')}`;
}

function calculateMonthlyEmi(principalLakhs: number, annualRatePct: number, tenureMonths: number): number {
  if (principalLakhs <= 0 || tenureMonths <= 0) return 0;
  const monthlyRate = annualRatePct / 12 / 100;
  if (monthlyRate === 0) {
    return principalLakhs / tenureMonths;
  }
  const factor = Math.pow(1 + monthlyRate, tenureMonths);
  return (principalLakhs * monthlyRate * factor) / (factor - 1);
}

function sliderTrackStyle(value: number, min: number, max: number): { background: string } {
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;
  return {
    background: `linear-gradient(to right, #8c6b4a 0%, #8c6b4a ${pct}%, #e6dfd7 ${pct}%, #e6dfd7 100%)`,
  };
}

function computeSuggestedPropertyValueLakhs(monthlyRentLakhs: number): number {
  // South Mumbai gross luxury residential rental yield ~3.2% p.a.
  const raw = (monthlyRentLakhs * 12) / 0.032;
  if (raw >= 500) return Math.round(raw / 25) * 25;
  if (raw >= 100) return Math.round(raw / 10) * 10;
  return Math.max(25, Math.round(raw / 5) * 5);
}

export function FinancialCalculator({ property, settings }: FinancialCalculatorProps) {
  const monthlyRent = property.rent;
  const depositLakhs = useMemo(
    () => parseDepositLakhs(property.deposit, monthlyRent),
    [property.deposit, monthlyRent]
  );

  const suggestedValueLakhs = useMemo(
    () => computeSuggestedPropertyValueLakhs(monthlyRent),
    [monthlyRent]
  );

  const valueMin = useMemo(() => {
    const raw = suggestedValueLakhs * 0.5;
    if (raw >= 100) return Math.max(50, Math.floor(raw / 25) * 25);
    return Math.max(20, Math.floor(raw / 5) * 5);
  }, [suggestedValueLakhs]);

  const valueMax = useMemo(() => {
    const raw = suggestedValueLakhs * 2;
    if (raw >= 500) return Math.ceil(raw / 50) * 50;
    return Math.ceil(raw / 10) * 10;
  }, [suggestedValueLakhs]);

  const valueStep = suggestedValueLakhs >= 500 ? 25 : suggestedValueLakhs >= 150 ? 10 : 5;

  const [mode, setMode] = useState<CalcMode>('deposit');

  // Rental Deposit EMI state
  const [leaseMonths, setLeaseMonths] = useState<11 | 24 | 36>(11);
  const [includeBrokerage, setIncludeBrokerage] = useState(true);
  const [depositScope, setDepositScope] = useState<DepositFinanceScope>('deposit');
  const [depositDownPct, setDepositDownPct] = useState(20);
  const [depositRatePct, setDepositRatePct] = useState(11.5);
  const [depositTenureMonths, setDepositTenureMonths] = useState(11);

  // Mortgage EMI state
  const [propertyValueLakhs, setPropertyValueLakhs] = useState(suggestedValueLakhs);
  const [mortgageDownPct, setMortgageDownPct] = useState(20);
  const [mortgageRatePct, setMortgageRatePct] = useState(8.75);
  const [mortgageTenureYears, setMortgageTenureYears] = useState(20);

  useEffect(() => {
    setPropertyValueLakhs(suggestedValueLakhs);
    setLeaseMonths(11);
    setDepositTenureMonths(11);
    setDepositDownPct(20);
    setDepositRatePct(11.5);
    setMortgageDownPct(20);
    setMortgageRatePct(8.75);
    setMortgageTenureYears(20);
  }, [property.id, suggestedValueLakhs]);

  // --- Rental Deposit / Move-In Cost Calculations ---
  const totalRentLicense = monthlyRent * leaseMonths;
  // Standard Maharashtra Leave & License: 0.25% of (total rent + 10% notional interest on deposit per year) + ₹1,000 reg
  const notionalDepositInterest = depositLakhs * 0.1 * (leaseMonths / 12);
  const stampDutyLakhs = (totalRentLicense + notionalDepositInterest) * 0.0025 + 0.01;
  const brokerageLakhs = includeBrokerage ? monthlyRent : 0;
  const totalUpfrontLakhs = monthlyRent + depositLakhs + stampDutyLakhs + brokerageLakhs;

  const financeBaseLakhs = depositScope === 'deposit' ? depositLakhs : totalUpfrontLakhs;
  const depositDownPaymentLakhs = financeBaseLakhs * (depositDownPct / 100);
  const depositPrincipalLakhs = Math.max(0, financeBaseLakhs - depositDownPaymentLakhs);
  const depositEmiLakhs = calculateMonthlyEmi(
    depositPrincipalLakhs,
    depositRatePct,
    depositTenureMonths
  );
  const depositTotalRepaymentLakhs = depositEmiLakhs * depositTenureMonths;
  const depositTotalInterestLakhs = Math.max(0, depositTotalRepaymentLakhs - depositPrincipalLakhs);
  const cashDueTodayLakhs =
    depositScope === 'deposit'
      ? depositDownPaymentLakhs + monthlyRent + stampDutyLakhs + brokerageLakhs
      : depositDownPaymentLakhs;
  const combinedMonthlyLakhs = monthlyRent + depositEmiLakhs;
  const depositPrincipalShare =
    depositTotalRepaymentLakhs > 0
      ? (depositPrincipalLakhs / depositTotalRepaymentLakhs) * 100
      : 100;

  // --- Mortgage EMI Calculations ---
  const mortgageDownPaymentLakhs = propertyValueLakhs * (mortgageDownPct / 100);
  const mortgagePrincipalLakhs = Math.max(0, propertyValueLakhs - mortgageDownPaymentLakhs);
  const mortgageTenureMonths = mortgageTenureYears * 12;
  const mortgageEmiLakhs = calculateMonthlyEmi(
    mortgagePrincipalLakhs,
    mortgageRatePct,
    mortgageTenureMonths
  );
  const mortgageTotalPayableLakhs = mortgageEmiLakhs * mortgageTenureMonths;
  const mortgageTotalInterestLakhs = Math.max(0, mortgageTotalPayableLakhs - mortgagePrincipalLakhs);
  const mortgagePrincipalShare =
    mortgageTotalPayableLakhs > 0
      ? (mortgagePrincipalLakhs / mortgageTotalPayableLakhs) * 100
      : 100;
  const impliedYieldPct =
    propertyValueLakhs > 0 ? ((monthlyRent * 12) / propertyValueLakhs) * 100 : 0;
  const rentVsEmiDiffLakhs = mortgageEmiLakhs - monthlyRent;

  const waMessage =
    mode === 'deposit'
      ? `Hi Bhavin, regarding ${property.title} (Ref #${property.id}): I ran the Rental Deposit EMI estimate — ${depositScope === 'deposit' ? 'Deposit' : 'Full Move-In'} (${formatLakhsCurrency(financeBaseLakhs)}), ${depositDownPct}% down payment, ${depositRatePct.toFixed(2)}% p.a. over ${depositTenureMonths} months (~${formatLakhsCurrency(depositEmiLakhs)}/mo EMI + ${formatLakhsCurrency(monthlyRent)}/mo rent). Can we discuss lease & deposit options?`
      : `Hi Bhavin, regarding ${property.title} (Ref #${property.id}): I ran the Mortgage EMI estimate — Est. Value ${formatLakhsCurrency(propertyValueLakhs)}, ${mortgageDownPct}% down payment (${formatLakhsCurrency(mortgageDownPaymentLakhs)}), ${mortgageRatePct.toFixed(2)}% p.a. for ${mortgageTenureYears} yrs (~${formatLakhsCurrency(mortgageEmiLakhs)}/mo EMI vs. ${formatLakhsCurrency(monthlyRent)}/mo rent). Would love your guidance.`;

  const waCalcUrl = buildWhatsAppUrl(settings.whatsapp, waMessage);

  return (
    <section
      aria-label="Mortgage and Rental Deposit EMI Calculator"
      className="rounded-2xl border border-hairline bg-surface p-6 sm:p-8"
    >
      {/* Header & Mode Switcher */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-hairline pb-5">
        <div>
          <h2 className="flex items-center gap-2 font-heading text-2xl font-medium text-charcoal sm:text-3xl">
            <Calculator className="h-5 w-5 text-bronze" />
            Financial &amp; EMI Calculator
          </h2>
          <p className="mt-1 text-xs font-light text-muted">
            Model upfront move-in costs, deposit financing, or home loan EMIs with live sliders.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Calculator mode"
          className="inline-flex items-center gap-1 rounded-full border border-hairline bg-alabaster p-1"
        >
          {(
            [
              { id: 'deposit', label: 'Rental Deposit EMI' },
              { id: 'mortgage', label: 'Mortgage EMI' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
                  active ? 'text-white' : 'text-muted hover:text-charcoal'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="financial-calc-mode"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-forest"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'deposit' ? (
          <motion.div
            key="deposit-mode"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 space-y-6"
          >
            {/* Lease Term & Scope Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-muted">Lease Term</span>
                <div className="inline-flex items-center gap-1 rounded-full border border-hairline bg-alabaster p-0.5">
                  {([11, 24, 36] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => {
                        setLeaseMonths(m);
                        setDepositTenureMonths(m);
                      }}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium tabular-nums cursor-pointer ${
                        leaseMonths === m
                          ? 'bg-charcoal text-white'
                          : 'text-muted hover:text-charcoal'
                      }`}
                    >
                      {m} mo
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] uppercase tracking-[0.14em] text-muted">Finance</span>
                <div className="inline-flex items-center gap-1 rounded-full border border-hairline bg-alabaster p-0.5">
                  {(
                    [
                      { id: 'deposit', label: 'Deposit Only' },
                      { id: 'full', label: 'Full Move-In' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDepositScope(opt.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                        depositScope === opt.id
                          ? 'bg-charcoal text-white'
                          : 'text-muted hover:text-charcoal'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Upfront Move-In Line Items */}
            <div className="grid gap-x-6 gap-y-3 rounded-xl border border-hairline/80 bg-alabaster/60 p-4 sm:grid-cols-2">
              <div className="flex items-baseline justify-between border-b border-hairline/80 pb-2.5 text-sm">
                <span className="text-muted">First Month&apos;s Rent</span>
                <span className="font-medium text-charcoal tabular-nums">
                  {formatLakhsCurrency(monthlyRent)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-hairline/80 pb-2.5 text-sm">
                <span className="text-muted">Refundable Deposit</span>
                <span className="font-medium text-charcoal tabular-nums">
                  {formatLakhsCurrency(depositLakhs)}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-hairline/80 pb-2.5 text-sm sm:border-b-0 sm:pb-0">
                <span className="text-muted">Est. Stamp Duty &amp; Reg.</span>
                <span className="font-medium text-charcoal tabular-nums">
                  {formatLakhsCurrency(stampDutyLakhs)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <label className="inline-flex items-center gap-2 text-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeBrokerage}
                    onChange={(e) => setIncludeBrokerage(e.target.checked)}
                    className="accent-forest cursor-pointer"
                  />
                  Advisory Fee (1 mo)
                </label>
                <span className="font-medium text-charcoal tabular-nums">
                  {formatLakhsCurrency(brokerageLakhs)}
                </span>
              </div>
            </div>

            {/* Dynamic Sliders */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="deposit-down-slider" className="text-xs font-medium text-charcoal">
                    Down Payment
                  </label>
                  <span className="text-sm font-medium text-charcoal tabular-nums">
                    {depositDownPct}%{' '}
                    <span className="text-xs font-normal text-muted">
                      ({formatLakhsCurrency(depositDownPaymentLakhs)})
                    </span>
                  </span>
                </div>
                <input
                  id="deposit-down-slider"
                  type="range"
                  min={0}
                  max={80}
                  step={5}
                  value={depositDownPct}
                  onChange={(e) => setDepositDownPct(Number(e.target.value))}
                  style={sliderTrackStyle(depositDownPct, 0, 80)}
                  className="luxury-slider w-full"
                />
                <div className="flex justify-between text-[10px] text-muted tabular-nums">
                  <span>0%</span>
                  <span>40%</span>
                  <span>80%</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="deposit-rate-slider" className="text-xs font-medium text-charcoal">
                    Interest Rate (p.a.)
                  </label>
                  <span className="text-sm font-medium text-charcoal tabular-nums">
                    {depositRatePct.toFixed(2)}%
                    {depositRatePct === 0 && (
                      <span className="ml-1 text-[10px] font-normal text-bronze">Zero-cost</span>
                    )}
                  </span>
                </div>
                <input
                  id="deposit-rate-slider"
                  type="range"
                  min={0}
                  max={20}
                  step={0.25}
                  value={depositRatePct}
                  onChange={(e) => setDepositRatePct(Number(e.target.value))}
                  style={sliderTrackStyle(depositRatePct, 0, 20)}
                  className="luxury-slider w-full"
                />
                <div className="flex justify-between text-[10px] text-muted tabular-nums">
                  <span>0%</span>
                  <span>10%</span>
                  <span>20%</span>
                </div>
              </div>

              <div className="space-y-2.5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="deposit-tenure-slider" className="text-xs font-medium text-charcoal">
                    Repayment Tenure
                  </label>
                  <div className="flex items-center gap-2">
                    {([6, 11, 12, 24, 36] as const).map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setDepositTenureMonths(m)}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums cursor-pointer ${
                          depositTenureMonths === m
                            ? 'border-bronze bg-bronze text-white'
                            : 'border-hairline text-muted hover:border-bronze hover:text-charcoal'
                        }`}
                      >
                        {m}m
                      </button>
                    ))}
                    <span className="ml-1 text-sm font-medium text-charcoal tabular-nums">
                      {depositTenureMonths} months
                    </span>
                  </div>
                </div>
                <input
                  id="deposit-tenure-slider"
                  type="range"
                  min={6}
                  max={36}
                  step={1}
                  value={depositTenureMonths}
                  onChange={(e) => setDepositTenureMonths(Number(e.target.value))}
                  style={sliderTrackStyle(depositTenureMonths, 6, 36)}
                  className="luxury-slider w-full"
                />
              </div>
            </div>

            {/* Summary Panel */}
            <div className="rounded-xl bg-espresso-dark p-6 text-white">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-bronze-soft">
                    Monthly {depositScope === 'deposit' ? 'Deposit' : 'Move-In'} EMI
                  </p>
                  <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
                    {formatLakhsCurrency(depositEmiLakhs)}
                    <span className="ml-1 font-sans text-xs font-light text-white/60">/ mo</span>
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-[11px] uppercase tracking-[0.16em] text-white/60">
                    Rent + EMI Outflow
                  </p>
                  <p className="mt-1 font-sans text-xl font-semibold text-bronze-soft tabular-nums">
                    {formatLakhsCurrency(combinedMonthlyLakhs)}
                    <span className="ml-1 font-sans text-xs font-light text-white/55">/ mo</span>
                  </p>
                </div>
              </div>

              {/* Principal vs. Interest Bar */}
              <div className="mt-5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-alabaster transition-all duration-300"
                    style={{ width: `${depositPrincipalShare}%` }}
                  />
                  <div
                    className="h-full bg-bronze-soft transition-all duration-300"
                    style={{ width: `${Math.max(0, 100 - depositPrincipalShare)}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-white/60">
                      <span className="h-2 w-2 rounded-full bg-alabaster" />
                      Financed Principal
                    </p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(depositPrincipalLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-white/60">
                      <span className="h-2 w-2 rounded-full bg-bronze-soft" />
                      Total Interest
                    </p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(depositTotalInterestLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60">Cash Due Today</p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(cashDueTodayLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60">Total Move-In Cost</p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(totalUpfrontLakhs)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="mortgage-mode"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 space-y-6"
          >
            {/* Estimated Property Value Slider */}
            <div className="rounded-xl border border-hairline/80 bg-alabaster/60 p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <label htmlFor="mortgage-value-slider" className="text-xs font-medium text-charcoal">
                    Estimated Property Value
                  </label>
                  <p className="text-[11px] font-light text-muted">
                    Indicative South Mumbai benchmark (~{impliedYieldPct.toFixed(1)}% gross rental yield)
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  {propertyValueLakhs !== suggestedValueLakhs && (
                    <button
                      type="button"
                      onClick={() => setPropertyValueLakhs(suggestedValueLakhs)}
                      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-surface px-2.5 py-1 text-[10px] font-medium text-muted hover:border-bronze hover:text-charcoal cursor-pointer"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset
                    </button>
                  )}
                  <span className="font-sans text-lg font-semibold text-charcoal tabular-nums">
                    {formatLakhsCurrency(propertyValueLakhs)}
                  </span>
                </div>
              </div>
              <input
                id="mortgage-value-slider"
                type="range"
                min={valueMin}
                max={valueMax}
                step={valueStep}
                value={propertyValueLakhs}
                onChange={(e) => setPropertyValueLakhs(Number(e.target.value))}
                style={sliderTrackStyle(propertyValueLakhs, valueMin, valueMax)}
                className="luxury-slider mt-3 w-full"
              />
              <div className="mt-1.5 flex justify-between text-[10px] text-muted tabular-nums">
                <span>{formatLakhsCurrency(valueMin)}</span>
                <span>{formatLakhsCurrency(suggestedValueLakhs)} (est.)</span>
                <span>{formatLakhsCurrency(valueMax)}</span>
              </div>
            </div>

            {/* Down Payment, Interest Rate & Tenure Sliders */}
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="mortgage-down-slider" className="text-xs font-medium text-charcoal">
                    Down Payment
                  </label>
                  <span className="text-sm font-medium text-charcoal tabular-nums">
                    {mortgageDownPct}%{' '}
                    <span className="text-xs font-normal text-muted">
                      ({formatLakhsCurrency(mortgageDownPaymentLakhs)})
                    </span>
                  </span>
                </div>
                <input
                  id="mortgage-down-slider"
                  type="range"
                  min={10}
                  max={80}
                  step={1}
                  value={mortgageDownPct}
                  onChange={(e) => setMortgageDownPct(Number(e.target.value))}
                  style={sliderTrackStyle(mortgageDownPct, 10, 80)}
                  className="luxury-slider w-full"
                />
                <div className="flex justify-between text-[10px] text-muted tabular-nums">
                  <span>10%</span>
                  <span>45%</span>
                  <span>80%</span>
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <label htmlFor="mortgage-rate-slider" className="text-xs font-medium text-charcoal">
                    Interest Rate (p.a.)
                  </label>
                  <span className="text-sm font-medium text-charcoal tabular-nums">
                    {mortgageRatePct.toFixed(2)}%
                  </span>
                </div>
                <input
                  id="mortgage-rate-slider"
                  type="range"
                  min={6.5}
                  max={14}
                  step={0.05}
                  value={mortgageRatePct}
                  onChange={(e) => setMortgageRatePct(Number(e.target.value))}
                  style={sliderTrackStyle(mortgageRatePct, 6.5, 14)}
                  className="luxury-slider w-full"
                />
                <div className="flex justify-between text-[10px] text-muted tabular-nums">
                  <span>6.5%</span>
                  <span>10.25%</span>
                  <span>14.0%</span>
                </div>
              </div>

              <div className="space-y-2.5 sm:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="mortgage-tenure-slider" className="text-xs font-medium text-charcoal">
                    Loan Tenure
                  </label>
                  <div className="flex items-center gap-2">
                    {([10, 15, 20, 25, 30] as const).map((yr) => (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setMortgageTenureYears(yr)}
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium tabular-nums cursor-pointer ${
                          mortgageTenureYears === yr
                            ? 'border-bronze bg-bronze text-white'
                            : 'border-hairline text-muted hover:border-bronze hover:text-charcoal'
                        }`}
                      >
                        {yr}y
                      </button>
                    ))}
                    <span className="ml-1 text-sm font-medium text-charcoal tabular-nums">
                      {mortgageTenureYears} years
                    </span>
                  </div>
                </div>
                <input
                  id="mortgage-tenure-slider"
                  type="range"
                  min={5}
                  max={30}
                  step={1}
                  value={mortgageTenureYears}
                  onChange={(e) => setMortgageTenureYears(Number(e.target.value))}
                  style={sliderTrackStyle(mortgageTenureYears, 5, 30)}
                  className="luxury-slider w-full"
                />
              </div>
            </div>

            {/* Summary Panel */}
            <div className="rounded-xl bg-espresso-dark p-6 text-white">
              <div className="flex flex-wrap items-end justify-between gap-5">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-bronze-soft">
                    Estimated Monthly Mortgage EMI
                  </p>
                  <p className="mt-1 font-sans text-3xl font-semibold tracking-tight text-white tabular-nums sm:text-4xl">
                    {formatLakhsCurrency(mortgageEmiLakhs)}
                    <span className="ml-1 font-sans text-xs font-light text-white/60">/ mo</span>
                  </p>
                </div>

                <div className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2 text-left sm:text-right">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-white/60">
                    Rent vs. Mortgage
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-bronze-soft tabular-nums">
                    {rentVsEmiDiffLakhs >= 0
                      ? `Renting saves ${formatLakhsCurrency(rentVsEmiDiffLakhs)}/mo`
                      : `EMI is ${formatLakhsCurrency(Math.abs(rentVsEmiDiffLakhs))}/mo lower`}
                  </p>
                </div>
              </div>

              {/* Principal vs. Interest Bar */}
              <div className="mt-5">
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full bg-alabaster transition-all duration-300"
                    style={{ width: `${mortgagePrincipalShare}%` }}
                  />
                  <div
                    className="h-full bg-bronze-soft transition-all duration-300"
                    style={{ width: `${Math.max(0, 100 - mortgagePrincipalShare)}%` }}
                  />
                </div>
                <div className="mt-3 grid grid-cols-2 gap-4 text-xs sm:grid-cols-4">
                  <div>
                    <p className="flex items-center gap-1.5 text-white/60">
                      <span className="h-2 w-2 rounded-full bg-alabaster" />
                      Loan Principal
                    </p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(mortgagePrincipalLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-white/60">
                      <span className="h-2 w-2 rounded-full bg-bronze-soft" />
                      Total Interest
                    </p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(mortgageTotalInterestLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60">Total Payable</p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(mortgageTotalPayableLakhs)}
                    </p>
                  </div>
                  <div>
                    <p className="text-white/60">Listed Monthly Rent</p>
                    <p className="mt-0.5 font-medium text-white tabular-nums">
                      {formatLakhsCurrency(monthlyRent)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer note & WhatsApp share */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="text-[11px] font-light text-muted">
          Indicative reducing-balance estimates · Final terms depend on lender approval and agreement drafting.
        </p>
        <a
          href={waCalcUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-alabaster px-3.5 py-1.5 text-xs font-medium text-charcoal hover:border-bronze hover:bg-forest hover:text-white"
        >
          <MessageCircle className="h-3.5 w-3.5" />
          Discuss estimate on WhatsApp
        </a>
      </div>
    </section>
  );
}
