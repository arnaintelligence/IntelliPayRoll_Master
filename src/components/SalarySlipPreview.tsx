import React from 'react';
import { SalaryData, TaxConfig } from '../types';
import { formatCurrency, amountToWords } from '../utils/currency';
import { BrandConfig } from '../App';

/* ── Inline SVG icons for employee cards ──────────────────────── */
const IconUser = ({ c }: { c: string }) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
  </svg>
);
const IconBriefcase = ({ c }: { c: string }) => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>
  </svg>
);

/* ── Inline SVG icons for contact info row ────────────────────── */
const IcoGstin = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2"/><line x1="7" y1="9" x2="17" y2="9"/><line x1="7" y1="13" x2="13" y2="13"/>
  </svg>
);
const IcoPan = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="9" cy="12" r="2.5"/><line x1="14" y1="9" x2="19" y2="9"/><line x1="14" y1="12" x2="19" y2="12"/><line x1="14" y1="15" x2="17" y2="15"/>
  </svg>
);
const IcoWeb = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
  </svg>
);
const IcoEmail = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>
  </svg>
);
const IcoPhone = () => (
  <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 12 19.79 19.79 0 0 1 1.61 3.37 2 2 0 0 1 3.6 1h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 8.56a16 16 0 0 0 6.29 6.29l1.62-.87a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

interface Props {
  data: SalaryData;
  previewRef: React.RefObject<HTMLDivElement | null>;
  taxConfig?: TaxConfig;
  brand: BrandConfig;
}

export function SalarySlipPreview({ data, previewRef, taxConfig, brand }: Props) {

  /* ── Brand tokens ─────────────────────────────────────────── */
  const primary   = brand.primaryColour   || '#0F172A';
  const secondary = brand.secondaryColour || '#5EEAD4';

  /* ── Company identity ─────────────────────────────────────── */
  const companyName    = brand.companyName    || 'Company Name';
  const companyAddress = brand.companyAddress || '';
  const logoSrc        = brand.logoDataUri    || null;

  /* ── 13 granular display flags ────────────────────────────── */
  const showLogo          = brand.showLogo          ?? true;
  const showCompanyName   = brand.showCompanyName   ?? true;
  const showCompanyAddr   = brand.showCompanyAddress ?? true;
  const showGstin         = brand.showGstin         ?? true;
  const showPan           = brand.showPan           ?? true;
  const showWebsite       = brand.showWebsite       ?? true;
  const showEmail         = brand.showEmail         ?? true;
  const showPhone         = brand.showPhone         ?? true;
  const showNameWatermark = brand.showNameWatermark ?? false;
  const showSignatory     = brand.showSignatory     ?? false;
  const showPoweredBy     = brand.showPoweredBy     ?? true;
  const showGeneratedDate = brand.showGeneratedDate ?? true;
  const showGeneratedTime = brand.showGeneratedTime ?? true;

  const signatoryName     = brand.signatoryName     || '';
  const signatoryTitle    = brand.signatoryTitle    || 'Authorised Signatory';
  const signatoryImageUri = brand.signatoryImageUri || null;

  /* ── Contact row: only show field when flag is ON and value exists */
  const hasGstin   = showGstin   && !!brand.gstin?.trim();
  const hasPan     = showPan     && !!brand.pan?.trim();
  const hasWebsite = showWebsite && !!brand.website?.trim();
  const hasEmail   = showEmail   && !!brand.email?.trim();
  const hasPhone   = showPhone   && !!brand.phone?.trim();
  const hasContact = hasGstin || hasPan || hasWebsite || hasEmail || hasPhone;

  /* ── Calculations (untouched) ─────────────────────────────── */
  const totalEarnings   = data.earnings.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const totalDeductions = data.deductions.reduce((s, i) => s + (Number(i.amount) || 0), 0);
  const netPay          = totalEarnings - totalDeductions;

  const currency    = taxConfig?.currency || 'INR';
  const locale      = taxConfig?.locale   || 'en-IN';
  const fmt         = (n: number) => formatCurrency(n, currency, locale);
  const netPayWords = amountToWords(netPay, currency);

  const now   = new Date();
  const today = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' });
  const time  = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });

  const formatDate = (d: string) => {
    if (!d) return '—';
    try {
      const dt = new Date(d);
      return isNaN(dt.getTime()) ? d : dt.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return d; }
  };

  /* ── Watermark: -30deg, uniform grey, opacity on wrapper ──────── */
  const wmWords = companyName.split(' ');
  const wmHalf  = Math.ceil(wmWords.length / 2);
  const wmLine1 = wmWords.slice(0, wmHalf).join(' ');
  const wmLine2 = wmWords.slice(wmHalf).join(' ');
  const longestLine = Math.max(wmLine1.length, wmLine2.length);
  const wmFontSize  = Math.min(72, Math.max(48, Math.floor(760 / (longestLine * 0.58))));

  /* ── Table rows ───────────────────────────────────────────── */
  const dataRows = Math.max(data.earnings.length, data.deductions.length);
  const minRows  = Math.max(dataRows, 8);

  /* Alternate tint only on populated rows — semi-transparent so watermark shows */
  const rowBg = (idx: number): string => {
    const populated = !!(data.earnings[idx] || data.deductions[idx]);
    return (populated && idx % 2 === 1) ? `${secondary}22` : 'rgba(255,255,255,0.55)';
  };

  /* ── Shared tokens ────────────────────────────────────────── */
  const FONT   = "'Inter', 'Segoe UI', system-ui, Arial, sans-serif";
  const BORDER = `1px solid ${primary}18`;

  const cellSt: React.CSSProperties = {
    padding: '9px 13px',
    fontSize: '8pt',
    lineHeight: 1.5,
    verticalAlign: 'middle',
    color: '#1F2937',
  };

  /* contact chip helper */
  const ContactChip = ({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) => (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
      <span style={{ color: '#9CA3AF', display: 'flex', alignItems: 'center' }}>{icon}</span>
      <strong style={{ color: '#475569', fontWeight: 600 }}>{label}:</strong>
      <span style={{ color: '#64748B' }}>{value}</span>
    </span>
  );

  /* pipe divider — with horizontal padding so items breathe */
  const Pipe = () => (
    <span style={{ color: '#CBD5E1', padding: '0 5px', userSelect: 'none', lineHeight: 1 }}>|</span>
  );

  /* ─────────────────────────────────────────────────────────── */

  return (
    <div
      ref={previewRef}
      id="printable-area"
      style={{
        width: '210mm',
        height: '297mm',
        padding: '10mm 14mm 8mm',
        boxSizing: 'border-box',
        fontFamily: FONT,
        fontSize: '9pt',
        lineHeight: 1.5,
        color: '#111827',
        backgroundColor: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        position: 'relative',
      }}
    >

      {/* ══ COMPANY NAME WATERMARK ══════════════════════════════ */}
      {showNameWatermark && (
        <div style={{
          position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          pointerEvents: 'none', zIndex: 2, userSelect: 'none',
          overflow: 'hidden',
        }}>
            {/* Single composited unit — opacity on wrapper so every letter is identical */}
          <div style={{ transform: 'rotate(-30deg)', textAlign: 'center', lineHeight: 1.3, whiteSpace: 'nowrap', opacity: 0.18 }}>
            {[wmLine1, wmLine2].filter(Boolean).map((line, li) => (
              <div key={li} style={{
                fontSize: wmFontSize,
                fontWeight: 700,
                color: '#94A3B8',
                letterSpacing: '3px',
                textTransform: 'uppercase',
                display: 'block',
              }}>
                {line}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ══ CONTENT LAYER ══════════════════════════════════════ */}
      <div style={{ display: 'flex', flexDirection: 'column', flex: 1, position: 'relative', zIndex: 3 }}>

        {/* ── HEADER ─────────────────────────────────────────── */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'stretch',
          gap: 0,
          paddingBottom: 10,
          flexShrink: 0,
        }}>

          {/* ── LEFT (~72%): logo + company block ─────────────── */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 18, flex: '0 0 72%', minWidth: 0, paddingRight: 18 }}>

            {/* Logo — 60px, top-aligned with company name first line */}
            {showLogo && logoSrc && (
              <div style={{ flexShrink: 0, display: 'flex', alignItems: 'flex-start', paddingTop: 2 }}>
                <img
                  src={logoSrc}
                  alt={companyName}
                  style={{ height: 60, width: 'auto', maxWidth: 120, objectFit: 'contain', display: 'block' }}
                />
              </div>
            )}

            {/* Company text block */}
            <div style={{ flex: 1, minWidth: 0 }}>

              {/* Company name — 24px, auto-reduces for very long names */}
              {showCompanyName && (
                <div style={{
                  fontSize: companyName.length > 44 ? 20 : companyName.length > 32 ? 22 : 24,
                  fontWeight: 700,
                  color: primary,
                  lineHeight: 1.22,
                  letterSpacing: '-0.01em',
                  wordBreak: 'break-word',
                  overflowWrap: 'break-word',
                  marginBottom: 6,
                }}>
                  {companyName}
                </div>
              )}

              {/* Address — 11px, 1.7 line-height, max 3 wrapped lines */}
              {showCompanyAddr && companyAddress && (
                <div style={{
                  fontSize: '7.5pt',
                  color: '#64748B',
                  lineHeight: 1.7,
                  marginBottom: hasContact ? 6 : 0,
                  wordBreak: 'break-word',
                }}>
                  {companyAddress
                    .split(/\n+/)
                    .map(s => s.trim())
                    .filter(Boolean)
                    .join(', ')}
                </div>
              )}

              {/* Contact: row1 = GSTIN/PAN/Ph, row2 = Email/Web — 10px font, no overflow */}
              {hasContact && (() => {
                const row1: React.ReactNode[] = [];
                const row2: React.ReactNode[] = [];
                if (hasGstin)   row1.push(<ContactChip icon={<IcoGstin />} label="GSTIN" value={brand.gstin!} />);
                if (hasPan)     row1.push(<ContactChip icon={<IcoPan />}   label="PAN"   value={brand.pan!} />);
                if (hasPhone)   row1.push(<ContactChip icon={<IcoPhone />} label="Ph"    value={brand.phone!} />);
                if (hasEmail)   row2.push(<ContactChip icon={<IcoEmail />} label="Email" value={brand.email!} />);
                if (hasWebsite) row2.push(<ContactChip icon={<IcoWeb />}   label="Web"   value={brand.website!} />);
                const Row = ({ chips }: { chips: React.ReactNode[] }) => chips.length === 0 ? null : (
                  <div style={{ display: 'flex', flexWrap: 'nowrap', alignItems: 'center', gap: 0, fontSize: '10px', color: '#6B7280' }}>
                    {chips.map((chip, i) => (
                      <React.Fragment key={i}>{i > 0 && <Pipe />}{chip}</React.Fragment>
                    ))}
                  </div>
                );
                return (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <Row chips={row1} />
                    <Row chips={row2} />
                  </div>
                );
              })()}
            </div>
          </div>

          {/* ── RIGHT (~28%): Salary Slip badge ───────────────── */}
          <div style={{
            flex: '0 0 28%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingLeft: 14,
            borderLeft: `1.5px solid ${primary}15`,
          }}>
            {/* Badge — uniform pill, equal padding all sides */}
            <div style={{
              backgroundColor: primary,
              color: '#ffffff',
              padding: '7px 20px',
              borderRadius: 6,
              fontSize: '10pt',
              fontWeight: 700,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              marginBottom: 8,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              whiteSpace: 'nowrap',
            }}>
              Salary Slip
            </div>
            {/* Month + Year */}
            <div style={{ fontSize: '9.5pt', fontWeight: 700, color: '#111827', marginBottom: 3, textAlign: 'right' }}>
              {data.salary.month} {data.salary.year}
            </div>
            {/* Pay Period label */}
            <div style={{
              fontSize: '6.5pt',
              color: '#9CA3AF',
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              fontWeight: 600,
              textAlign: 'right',
            }}>
              Pay Period
            </div>
          </div>
        </div>

        {/* ── SECONDARY DIVIDER — 2px, full width ─────────────── */}
        <div style={{ height: 2, backgroundColor: secondary, borderRadius: 1, marginBottom: 9, flexShrink: 0 }} />

        {/* ── EMPLOYEE INFO CARDS ─────────────────────────────── */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 9, flexShrink: 0 }}>
          {([
            {
              title: 'Employee Details',
              Icon: IconUser,
              rows: [
                ['Name',        data.employee.name],
                ['Designation', data.employee.designation],
                ['Department',  data.employee.department],
              ] as [string, string][],
              lw: 82,
            },
            {
              title: 'Employment Information',
              Icon: IconBriefcase,
              rows: [
                ['Employee ID',     data.employee.id],
                ['Date of Joining', formatDate(data.employee.doj)],
                ['Paid Days',       String(data.salary.paidDays)],
                ['LOP Days',        String(data.salary.lopDays)],
              ] as [string, string][],
              lw: 108,
            },
          ]).map(card => (
            <div key={card.title} style={{
              flex: 1,
              border: BORDER,
              borderTop: `2.5px solid ${secondary}`,
              borderRadius: 6,
              padding: '10px 14px 11px',
              backgroundColor: 'rgba(249,250,251,0.55)',
            }}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 5,
                fontSize: '7pt', fontWeight: 700, color: primary,
                textTransform: 'uppercase', letterSpacing: '0.06em',
                marginBottom: 8, paddingBottom: 7,
                borderBottom: `1px solid ${primary}12`,
              }}>
                <card.Icon c={secondary} />
                {card.title}
              </div>
              {card.rows.map(([label, value]) => (
                <div key={label} style={{ display: 'flex', marginBottom: 4, alignItems: 'baseline' }}>
                  <span style={{ width: card.lw, flexShrink: 0, fontSize: '7.5pt', color: '#9CA3AF', lineHeight: 1.5 }}>
                    {label}
                  </span>
                  <span style={{ fontSize: '7.5pt', color: '#D1D5DB', marginRight: 7, lineHeight: 1.5 }}>:</span>
                  <span style={{ fontSize: '8pt', fontWeight: 600, color: '#1F2937', flex: 1, lineHeight: 1.5 }}>
                    {value || '—'}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* ── EARNINGS / DEDUCTIONS TABLE ─────────────────────── */}
        <div style={{
          flex: 1, marginBottom: 9,
          border: `1.5px solid ${primary}28`,
          borderRadius: 6, overflow: 'hidden',
          display: 'flex', flexDirection: 'column', minHeight: 0,
        }}>

          {/* Header */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 112px 1fr 112px', backgroundColor: primary, flexShrink: 0 }}>
            {([
              { label: 'Earnings',   align: 'left'  as const },
              { label: 'Amount',     align: 'right' as const },
              { label: 'Deductions', align: 'left'  as const, div: true },
              { label: 'Amount',     align: 'right' as const },
            ]).map((col, i) => (
              <div key={i} style={{
                padding: '9px 13px',
                fontSize: '7pt', fontWeight: 700,
                color: '#ffffff',
                textTransform: 'uppercase', letterSpacing: '0.08em',
                textAlign: col.align,
                borderLeft: col.div ? '1px solid rgba(255,255,255,0.1)' : undefined,
              }}>
                {col.label}
              </div>
            ))}
          </div>

          {/* Body */}
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            {Array.from({ length: minRows }).map((_, idx) => {
              const e = data.earnings[idx];
              const d = data.deductions[idx];
              return (
                <div key={idx} style={{
                  display: 'grid', gridTemplateColumns: '1fr 112px 1fr 112px',
                  backgroundColor: rowBg(idx),
                  borderBottom: `1px solid ${primary}08`,
                  position: 'relative', zIndex: 1,
                }}>
                  <div style={{ ...cellSt }}>{e?.name || ''}</div>
                  <div style={{ ...cellSt, textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap', color: e?.amount ? '#111827' : 'transparent' }}>
                    {e?.amount ? fmt(e.amount) : '·'}
                  </div>
                  <div style={{ ...cellSt, borderLeft: `1px solid ${primary}0C` }}>{d?.name || ''}</div>
                  <div style={{ ...cellSt, textAlign: 'right', fontWeight: 600, whiteSpace: 'nowrap', color: d?.amount ? '#111827' : 'transparent' }}>
                    {d?.amount ? fmt(d.amount) : '·'}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Totals */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 112px 1fr 112px', backgroundColor: `${secondary}28`, borderTop: `2px solid ${primary}`, flexShrink: 0 }}>
            <div style={{ ...cellSt, fontWeight: 800, color: primary, fontSize: '8.5pt' }}>Total Earnings</div>
            <div style={{ ...cellSt, textAlign: 'right', fontWeight: 800, color: primary, whiteSpace: 'nowrap', fontSize: '8.5pt' }}>{fmt(totalEarnings)}</div>
            <div style={{ ...cellSt, fontWeight: 800, color: primary, borderLeft: `1.5px solid ${primary}20`, fontSize: '8.5pt' }}>Total Deductions</div>
            <div style={{ ...cellSt, textAlign: 'right', fontWeight: 800, color: primary, whiteSpace: 'nowrap', fontSize: '8.5pt' }}>{fmt(totalDeductions)}</div>
          </div>
        </div>

        {/* ── NET PAY ─────────────────────────────────────────── */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.65fr 1.35fr', gap: 10, marginBottom: 9, flexShrink: 0 }}>

          {/* Amount in words — same height as net pay card */}
          <div style={{
            border: BORDER, borderLeft: `4px solid ${secondary}`,
            borderRadius: 6, padding: '16px 20px',
            minHeight: 88,
            backgroundColor: 'rgba(249,250,251,0.55)',
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <div style={{ fontSize: '6pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: '#94A3B8', marginBottom: 8 }}>
              Amount in Words
            </div>
            <div style={{ fontSize: '10pt', fontWeight: 600, color: primary, lineHeight: 1.55 }}>
              {netPayWords}
            </div>
          </div>

          {/* Net Pay — balanced padding, perfectly centred in both preview and PDF */}
          <div style={{
            backgroundColor: primary, borderRadius: 6, padding: '16px 20px',
            minHeight: 88,
            display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <div style={{ fontSize: '6pt', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.12em', color: secondary, marginBottom: 10, textAlign: 'center', width: '100%' }}>
              Net Payable Amount
            </div>
            <div style={{ fontSize: 36, fontWeight: 800, color: '#ffffff', letterSpacing: '-0.025em', lineHeight: 1.0, textAlign: 'center', width: '100%' }}>
              {fmt(netPay)}
            </div>
          </div>
        </div>

        {/* ── FOOTER ──────────────────────────────────────────── */}
        <div style={{
          borderTop: `1.5px solid ${primary}12`, paddingTop: 8,
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          gap: 16, flexShrink: 0,
        }}>

          {/* Footer left */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '7pt', color: '#64748B', fontStyle: 'italic', lineHeight: 1.65, marginBottom: 10 }}>
              This is a computer-generated salary slip and does not require a physical signature.
            </div>
            {showGeneratedDate && (
              <div style={{ fontSize: '7pt', color: '#94A3B8', lineHeight: 1.7, marginBottom: 4 }}>
                <strong style={{ color: '#64748B', fontWeight: 600 }}>Generated on:</strong>{' '}{today}
              </div>
            )}
            {showGeneratedTime && (
              <div style={{ fontSize: '7pt', color: '#94A3B8', lineHeight: 1.7, marginBottom: 4 }}>
                <strong style={{ color: '#64748B', fontWeight: 600 }}>Generated at:</strong>{' '}{time}
              </div>
            )}
            <div style={{ fontSize: '7pt', color: '#94A3B8', lineHeight: 1.7, marginBottom: 4 }}>
              <strong style={{ color: '#64748B', fontWeight: 600 }}>Company:</strong>{' '}{companyName}
            </div>
            {showPoweredBy && (
              <div style={{ fontSize: '6.5pt', color: '#CBD5E1', marginTop: 8, letterSpacing: '0.03em' }}>
                Powered by ARNA Salary Slip Generator
              </div>
            )}
          </div>

          {/* Footer right — Signatory */}
          {showSignatory && (
            <div style={{ flexShrink: 0, textAlign: 'center' }}>
              <div style={{
                width: 175, height: 64,
                border: `1px solid ${primary}28`,
                borderRadius: 5,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                backgroundColor: '#FAFAFA', overflow: 'hidden',
              }}>
                {signatoryImageUri
                  ? <img src={signatoryImageUri} alt="Signature" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  : <span style={{ fontSize: '6.5pt', color: '#D1D5DB', fontStyle: 'italic', userSelect: 'none' }}>Signature Here</span>
                }
              </div>
              <div style={{ borderTop: `1px solid ${primary}30`, paddingTop: 5, width: 175, marginTop: 0 }}>
                {signatoryName && (
                  <div style={{ fontSize: '7.5pt', fontWeight: 700, color: '#1F2937', marginBottom: 1 }}>{signatoryName}</div>
                )}
                <div style={{ fontSize: '6.5pt', color: '#6B7280', letterSpacing: '0.02em' }}>{signatoryTitle}</div>
              </div>
            </div>
          )}
        </div>

      </div>{/* /content layer */}
    </div>
  );
}
