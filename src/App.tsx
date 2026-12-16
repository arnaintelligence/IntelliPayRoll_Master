import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SalaryData } from './types';
import { SalarySlipForm } from './components/SalarySlipForm';
import { SalarySlipPreview } from './components/SalarySlipPreview';
import { Download, Loader2, AlertTriangle, X } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { defaultTaxConfigs } from './utils/taxCalculator';
import { ARNA_LOGO_DATA_URI } from './assets/arnaLogo';

/* ─── Validation types ─────────────────────────────────────── */
export interface FormErrors {
  companyName?: string;
  companyAddress?: string;
  employeeName?: string;
  employeeId?: string;
  designation?: string;
  department?: string;
  doj?: string;
  year?: string;
  paidDays?: string;
  basicSalary?: string;
  /* deduction row errors keyed by item id */
  deductions?: Record<string, { name?: string; amount?: string }>;
}

export type TouchedFields = Partial<Record<keyof Omit<FormErrors, 'deductions'>, boolean>> & {
  deductions?: Record<string, { name?: boolean; amount?: boolean }>;
};

function validateForm(data: SalaryData, brand: BrandConfig): FormErrors {
  const e: FormErrors = {};
  if (!brand.companyName.trim())          e.companyName    = 'Company name is required.';
  if (!brand.companyAddress.trim())       e.companyAddress = 'Company address is required.';
  if (!data.employee.name.trim())         e.employeeName   = 'Employee name is required.';
  if (!data.employee.id.trim())           e.employeeId     = 'Employee ID is required.';
  if (!data.employee.designation.trim())  e.designation    = 'Designation is required.';
  if (!data.employee.department.trim())   e.department     = 'Department is required.';
  if (!data.employee.doj)                 e.doj            = 'Date of joining is required.';
  if (!data.salary.year || String(data.salary.year).trim() === '') e.year = 'Year is required.';
  if (data.salary.paidDays === undefined || data.salary.paidDays === null || String(data.salary.paidDays) === '') e.paidDays = 'Paid days is required.';
  const hasBasic = data.earnings.some(i => i.name.toLowerCase().includes('basic') && Number(i.amount) > 0);
  const hasAnyEarning = data.earnings.some(i => Number(i.amount) > 0);
  if (!hasBasic && !hasAnyEarning)        e.basicSalary    = 'At least one earning component (Basic Salary) is required.';
  /* Deduction row validation — if any value entered, both fields must be filled */
  const dedErrs: Record<string, { name?: string; amount?: string }> = {};
  data.deductions.forEach(d => {
    const row: { name?: string; amount?: string } = {};
    if (d.name.trim() && !Number(d.amount)) row.amount = 'Amount required when name is set.';
    if (!d.name.trim() && Number(d.amount)) row.name   = 'Name required when amount is set.';
    if (row.name || row.amount) dedErrs[d.id] = row;
  });
  if (Object.keys(dedErrs).length) e.deductions = dedErrs;
  return e;
}

export interface BrandConfig {
  companyName: string;
  companyAddress: string;
  logoDataUri: string | null;
  primaryColour: string;
  secondaryColour: string;
  /* Optional company identity fields — only shown when non-empty */
  gstin?: string;
  pan?: string;
  website?: string;
  email?: string;
  phone?: string;
  /* Display flags — each controls one element */
  showLogo?: boolean;
  showCompanyName?: boolean;
  showCompanyAddress?: boolean;
  showGstin?: boolean;
  showPan?: boolean;
  showWebsite?: boolean;
  showEmail?: boolean;
  showPhone?: boolean;
  showNameWatermark?: boolean;
  showSignatory?: boolean;
  showPoweredBy?: boolean;
  showGeneratedDate?: boolean;
  showGeneratedTime?: boolean;
  signatoryName?: string;
  signatoryTitle?: string;
  signatoryImageUri?: string | null;
}

const ARNA_BRAND: BrandConfig = {
  companyName: 'Arnas Learning Intelligence Studio Pvt. Ltd.',
  companyAddress: 'Nexus Business Centre,\nLevel 4,\nPlot No 802 & 803,\nAyyappa Society Road,\nMadhapur,\nHyderabad – 500081,\nTelangana',
  logoDataUri: ARNA_LOGO_DATA_URI,
  primaryColour: '#0F172A',
  secondaryColour: '#5EEAD4',
  gstin: '',
  pan: '',
  website: '',
  email: '',
  phone: '',
  showLogo: true,
  showCompanyName: true,
  showCompanyAddress: true,
  showGstin: true,
  showPan: true,
  showWebsite: true,
  showEmail: true,
  showPhone: true,
  showNameWatermark: false,
  showSignatory: false,
  showPoweredBy: true,
  showGeneratedDate: true,
  showGeneratedTime: true,
  signatoryName: '',
  signatoryTitle: 'Authorised Signatory',
  signatoryImageUri: null,
};

const STORAGE_KEY = 'salary_slip_brand_v1';

function loadBrand(): BrandConfig {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<BrandConfig>;
      return { ...ARNA_BRAND, ...parsed };
    }
  } catch {
    /* ignore */
  }
  return ARNA_BRAND;
}

function saveBrand(b: BrandConfig) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(b));
  } catch {
    /* ignore */
  }
}

const initialData: SalaryData = {
  company: { name: '', address: '', logo: null },
  employee: {
    name: 'John Doe',
    id: 'EMP-001',
    designation: 'Software Engineer',
    department: 'Engineering',
    doj: '2026-01-01',
    email: '',
    panNumber: '',
    bankAccount: '',
    bankName: '',
    ifscCode: ''
  },
  salary: {
    month: 'January',
    year: '2026',
    paidDays: 30,
    lopDays: 0,
  },
  earnings: [
    { id: '1', name: 'Basic Salary', amount: 30000 },
    { id: '2', name: 'House Rent Allowance', amount: 12000 },
    { id: '3', name: 'Special Allowance', amount: 5000 },
  ],
  deductions: [
    { id: '4', name: 'Provident Fund', amount: 3600 },
    { id: '5', name: 'Professional Tax', amount: 200 },
  ],
};

const fixedTaxConfig = defaultTaxConfigs[0];

export default function App() {
  const [data, setData] = useState<SalaryData>(initialData);
  const [isGenerating, setIsGenerating] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [brand, setBrandState] = useState<BrandConfig>(loadBrand);
  const [previewScale, setPreviewScale] = useState(0.5);
  const [validationErrors, setValidationErrors] = useState<FormErrors>({});
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [touchedFields, setTouchedFields] = useState<TouchedFields>({});
  const previewRef = useRef<HTMLDivElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);

  /* Re-run validation on every data/brand change so errors clear as user types */
  useEffect(() => {
    setValidationErrors(validateForm(data, brand));
  }, [data, brand]);

  const handleBlurField = useCallback((field: keyof Omit<FormErrors, 'deductions'>) => {
    setTouchedFields(prev => ({ ...prev, [field]: true }));
  }, []);

  const handleBlurDeduction = useCallback((id: string, col: 'name' | 'amount') => {
    setTouchedFields(prev => ({
      ...prev,
      deductions: { ...(prev.deductions || {}), [id]: { ...(prev.deductions?.[id] || {}), [col]: true } },
    }));
  }, []);

  /* Recalculate scale whenever the shell container resizes */
  const recalcScale = useCallback(() => {
    if (!shellRef.current) return;
    const shellW = shellRef.current.clientWidth - 48; /* subtract padding */
    const a4Px = 794; /* 210mm at 96dpi */
    setPreviewScale(Math.min(1, shellW / a4Px));
  }, []);

  useEffect(() => {
    recalcScale();
    const ro = new ResizeObserver(recalcScale);
    if (shellRef.current) ro.observe(shellRef.current);
    return () => ro.disconnect();
  }, [recalcScale]);

  const setBrand = (b: BrandConfig) => {
    setBrandState(b);
    saveBrand(b);
  };

  const handleResetBrand = () => setBrand(ARNA_BRAND);

  useEffect(() => { saveBrand(brand); }, []);

  const handleDownloadPDF = async () => {
    /* Touch all fields to show errors, then abort if invalid */
    const errors = validateForm(data, brand);
    if (Object.keys(errors).length > 0) {
      setTouchedFields({
        companyName: true, companyAddress: true,
        employeeName: true, employeeId: true, designation: true,
        department: true, doj: true, year: true, paidDays: true,
        basicSalary: true,
      });
      setShowValidationDialog(true);
      return;
    }
    if (!previewRef.current) return;
    try {
      setIsGenerating(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      const canvas = await html2canvas(previewRef.current, {
        scale: 2.5,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
        allowTaint: true,
        imageTimeout: 0,
        onclone: (clonedDoc) => {
          const preview = clonedDoc.getElementById('printable-area');
          if (preview) {
            preview.style.transform = 'none';
            preview.style.margin = '0';
          }
        }
      });
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'JPEG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Salary_Slip_${data.employee.name.replace(/\s+/g, '_')}_${data.salary.month}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      setPdfError('Failed to generate PDF. Please try again.');
      setTimeout(() => setPdfError(null), 4000);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--clr-bg)' }}>

      {pdfError && (
        <div style={{
          position: 'fixed', top: 16, right: 16, zIndex: 9999,
          padding: '10px 16px', background: 'var(--clr-danger)', color: '#fff',
          borderRadius: 8, fontSize: 13, fontWeight: 500,
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
        }}>
          {pdfError}
        </div>
      )}

      {/* ── VALIDATION DIALOG ───────────────────────────────────────── */}
      {showValidationDialog && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 10000,
          background: 'rgba(15,23,42,0.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 24,
        }}
          onClick={() => setShowValidationDialog(false)}
        >
          <div
            style={{
              background: '#fff', borderRadius: 14, boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
              padding: '28px 32px', maxWidth: 440, width: '100%',
              position: 'relative',
            }}
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => setShowValidationDialog(false)}
              style={{
                position: 'absolute', top: 14, right: 14,
                background: '#F1F5F9', border: 'none', borderRadius: 6,
                width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', color: '#64748B',
              }}
            >
              <X size={14} />
            </button>

            {/* Icon + Title */}
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 10,
                background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <AlertTriangle size={20} color="#DC2626" />
              </div>
              <div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#111827', marginBottom: 4 }}>
                  Mandatory Fields Required
                </div>
                <div style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5 }}>
                  Please complete all mandatory fields before generating the Salary Slip.
                  The highlighted fields require your attention.
                </div>
              </div>
            </div>

            {/* Error list */}
            <div style={{
              background: '#FEF2F2', border: '1px solid #FEE2E2',
              borderRadius: 8, padding: '12px 14px', marginBottom: 20,
            }}>
              {(Object.entries(validationErrors) as [string, string | Record<string, unknown>][]).filter(([k]) => k !== 'deductions').map(([, msg]) => (
                <div key={msg as string} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#B91C1C', marginBottom: 3 }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#DC2626', flexShrink: 0, display: 'inline-block' }} />
                  {msg as string}
                </div>
              ))}
              {validationErrors.deductions && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: '#B91C1C', marginBottom: 3 }}>
                  <span style={{ width: 4, height: 4, borderRadius: '50%', background: '#DC2626', flexShrink: 0, display: 'inline-block' }} />
                  Some deduction rows have incomplete name or amount.
                </div>
              )}
            </div>

            <button
              onClick={() => setShowValidationDialog(false)}
              style={{
                width: '100%', padding: '10px 0', background: '#0F172A',
                color: '#fff', border: 'none', borderRadius: 8,
                fontSize: 13, fontWeight: 600, cursor: 'pointer',
                letterSpacing: '0.01em',
              }}
            >
              Review Fields
            </button>
          </div>
        </div>
      )}

      <main className="page-container">
        <div className="main-grid">

          {/* ── LEFT: Form ──────────────────────────────── */}
          <div className="animate-fade-in-up" style={{ minWidth: 0 }}>
            <div style={{ marginBottom: 20 }}>
              <h1 style={{ fontSize: 17, fontWeight: 800, color: 'var(--clr-text)', margin: 0, letterSpacing: '-0.02em' }}>
                Salary Slip Generator
              </h1>
              <p style={{ fontSize: 12, color: 'var(--clr-text-muted)', margin: '2px 0 0' }}>
                Fill in the details — the preview updates live
              </p>
            </div>
            <SalarySlipForm
              data={data}
              onChange={setData}
              brand={brand}
              onBrandChange={setBrand}
              onResetBrand={handleResetBrand}
              errors={validationErrors}
              touched={touchedFields}
              onBlurField={handleBlurField}
              onBlurDeduction={handleBlurDeduction}
            />
          </div>

          {/* ── RIGHT: Live Preview ─────────────────────── */}
          <aside className="preview-panel animate-fade-in-up" style={{ animationDelay: '80ms' }}>
            <div style={{ marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: 13, fontWeight: 700, color: 'var(--clr-text)', margin: 0 }}>Live Preview</p>
                <p style={{ fontSize: 11, color: 'var(--clr-text-muted)', margin: '2px 0 0' }}>A4 · Updates instantly</p>
              </div>
              <button
                onClick={handleDownloadPDF}
                disabled={isGenerating}
                className="btn btn-dark"
                style={{ fontSize: 12, opacity: isGenerating ? 0.7 : 1 }}
              >
                {isGenerating ? <Loader2 size={13} className="animate-spin" /> : <Download size={13} />}
                {isGenerating ? 'Exporting…' : 'Export PDF'}
              </button>
            </div>
            <div className="preview-shell" ref={shellRef}>
              <div style={{
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                /* collapsed height = A4 height × scale; A4 = 1123px at 96dpi */
                height: `${Math.round(1123 * previewScale)}px`,
              }}>
                <div
                  style={{
                    width: 794,
                    transformOrigin: 'top left',
                    transform: `scale(${previewScale})`,
                    flexShrink: 0,
                    boxShadow: '0 4px 24px rgba(0,0,0,0.10)',
                    borderRadius: 3,
                  }}
                >
                  <SalarySlipPreview data={data} previewRef={previewRef} taxConfig={fixedTaxConfig} brand={brand} />
                </div>
              </div>
            </div>
          </aside>

        </div>
      </main>
    </div>
  );
}
