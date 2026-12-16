import React from 'react';
import { SalaryData, SalaryItem } from '../types';
import { Plus, Trash2, Upload, X, CircleDollarSign } from 'lucide-react';
import { BrandConfig, FormErrors, TouchedFields } from '../App';

interface Props {
  data: SalaryData;
  onChange: (data: SalaryData) => void;
  brand: BrandConfig;
  onBrandChange: (b: BrandConfig) => void;
  onResetBrand: () => void;
  errors?: FormErrors;
  touched?: TouchedFields;
  onBlurField?: (field: keyof Omit<FormErrors, 'deductions'>) => void;
  onBlurDeduction?: (id: string, col: 'name' | 'amount') => void;
}

/* ─── Sub-components ──────────────────────────────────────── */

function FieldGroup({ title, children, icon }: { title: string; children: React.ReactNode; icon?: React.ReactNode }) {
  return (
    <div className="card animate-fade-in-up">
      <div className="card-header">
        <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
          {icon && <span style={{ color: 'var(--clr-accent)', opacity: 0.8 }}>{icon}</span>}
          {title}
        </span>
      </div>
      <div className="card-body">
        {children}
      </div>
    </div>
  );
}

function FieldLabel({ children, required }: { children: React.ReactNode; required?: boolean }) {
  return (
    <label className="field-label">
      {children}
      {required && <span style={{ color: '#DC2626', marginLeft: 3, fontWeight: 700 }}>*</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div style={{ fontSize: 11, color: '#DC2626', marginTop: 3, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}>
      <span style={{ width: 3, height: 3, borderRadius: '50%', background: '#DC2626', flexShrink: 0, display: 'inline-block' }} />
      {message}
    </div>
  );
}

function InlineInput({
  label: lbl,
  required,
  error,
  ...props
}: { label: string; required?: boolean; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <FieldLabel required={required}>{lbl}</FieldLabel>
      <input
        {...props}
        className="field"
        style={{
          ...(props.style || {}),
          borderColor: error ? '#FCA5A5' : undefined,
          boxShadow: error ? '0 0 0 3px rgba(220,38,38,0.10)' : undefined,
        }}
      />
      <FieldError message={error} />
    </div>
  );
}

function InlineTextarea({
  label: lbl,
  required,
  error,
  ...props
}: { label: string; required?: boolean; error?: string } & React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <div>
      <FieldLabel required={required}>{lbl}</FieldLabel>
      <textarea
        {...props}
        className="field"
        style={{
          ...(props.style || {}),
          borderColor: error ? '#FCA5A5' : undefined,
          boxShadow: error ? '0 0 0 3px rgba(220,38,38,0.10)' : undefined,
        }}
      />
      <FieldError message={error} />
    </div>
  );
}

interface SalaryRowProps {
  item: SalaryItem;
  onNameChange: (v: string) => void;
  onAmountChange: (v: number) => void;
  onRemove: () => void;
  onBlurName?: () => void;
  onBlurAmount?: () => void;
  nameError?: string;
  amountError?: string;
}

function SalaryRow({ item, onNameChange, onAmountChange, onRemove, onBlurName, onBlurAmount, nameError, amountError }: SalaryRowProps) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div className="salary-row" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <input
          type="text"
          placeholder="Component name"
          value={item.name}
          onChange={e => onNameChange(e.target.value)}
          style={{
            flex: 1,
            padding: '7px 10px',
            background: nameError ? '#FFF5F5' : '#f9fafb',
            border: nameError ? '1.5px solid #FCA5A5' : '1.5px solid transparent',
            borderRadius: 7,
            fontSize: 12.5,
            color: 'var(--clr-text)',
            fontFamily: 'inherit',
            fontWeight: 500,
            transition: 'all 150ms',
            outline: 'none',
          }}
          onFocus={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#5B6CFF'; e.currentTarget.style.boxShadow = '0 0 0 3px rgb(91 108 255 / .12)'; }}
          onBlur={e => { e.currentTarget.style.background = nameError ? '#FFF5F5' : '#f9fafb'; e.currentTarget.style.borderColor = nameError ? '#FCA5A5' : 'transparent'; e.currentTarget.style.boxShadow = 'none'; onBlurName?.(); }}
        />
        <input
          type="number"
          placeholder="0"
          value={item.amount || ''}
          onChange={e => onAmountChange(Number(e.target.value))}
          style={{
            width: 88,
            padding: '7px 10px',
            background: amountError ? '#FFF5F5' : '#f9fafb',
            border: amountError ? '1.5px solid #FCA5A5' : '1.5px solid transparent',
            borderRadius: 7,
            fontSize: 12.5,
            color: 'var(--clr-text)',
            fontFamily: 'inherit',
            fontWeight: 700,
            textAlign: 'right',
            transition: 'all 150ms',
            outline: 'none',
          }}
          onFocus={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#5B6CFF'; e.currentTarget.style.boxShadow = '0 0 0 3px rgb(91 108 255 / .12)'; }}
          onBlur={e => { e.currentTarget.style.background = amountError ? '#FFF5F5' : '#f9fafb'; e.currentTarget.style.borderColor = amountError ? '#FCA5A5' : 'transparent'; e.currentTarget.style.boxShadow = 'none'; onBlurAmount?.(); }}
        />
        <button
          onClick={onRemove}
          className="salary-row-delete"
          title="Remove"
          style={{
            padding: 5, borderRadius: 6, border: 'none',
            background: 'transparent', cursor: 'pointer',
            color: '#d1d5db', transition: 'all 150ms',
            display: 'flex', alignItems: 'center', flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = '#fef2f2'; e.currentTarget.style.color = '#dc2626'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#d1d5db'; }}
        >
          <Trash2 size={13} />
        </button>
      </div>
      {/* Inline row errors */}
      {(nameError || amountError) && (
        <div style={{ display: 'flex', gap: 8, paddingLeft: 2 }}>
          {nameError && <span style={{ fontSize: 10.5, color: '#DC2626', fontWeight: 500 }}>{nameError}</span>}
          {amountError && !nameError && <span style={{ fontSize: 10.5, color: '#DC2626', fontWeight: 500 }}>{amountError}</span>}
        </div>
      )}
    </div>
  );
}

interface SalaryColHeaderProps {
  label: string;
  onAdd: () => void;
}

function SalaryColHeader({ label: lbl, onAdd }: SalaryColHeaderProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
      <span className="field-label" style={{ marginBottom: 0 }}>{lbl}</span>
      <button
        onClick={onAdd}
        style={{
          display: 'flex', alignItems: 'center', gap: 4,
          padding: '4px 9px', borderRadius: 6,
          border: '1.5px dashed var(--clr-border)',
          background: 'transparent', cursor: 'pointer',
          fontSize: 11, fontWeight: 600, color: 'var(--clr-text-muted)',
          transition: 'all 150ms',
        }}
        onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.color = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
        onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; e.currentTarget.style.background = 'transparent'; }}
      >
        <Plus size={12} />
        Add
      </button>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────── */

export function SalarySlipForm({ data, onChange, brand, onBrandChange, onResetBrand, errors = {}, touched = {}, onBlurField, onBlurDeduction }: Props) {
  /* Helper: only show error if field has been touched */
  const err = (field: keyof Omit<FormErrors, 'deductions'>) =>
    touched[field] ? errors[field] : undefined;
  const dedErr = (id: string, col: 'name' | 'amount') =>
    touched.deductions?.[id]?.[col] ? errors.deductions?.[id]?.[col] : undefined;

  /* Brand company fields — brand is single source of truth */
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => onBrandChange({ ...brand, logoDataUri: reader.result as string });
    reader.readAsDataURL(file);
  };

  /* Employee */
  const handleEmployeeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...data, employee: { ...data.employee, [e.target.name]: e.target.value } });
  };

  /* Salary period */
  const handleSalaryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const value = e.target.type === 'number' ? Number(e.target.value) : e.target.value;
    onChange({ ...data, salary: { ...data.salary, [e.target.name]: value } });
  };

  /* Earnings */
  const addEarning = () =>
    onChange({ ...data, earnings: [...data.earnings, { id: Date.now().toString(), name: '', amount: 0 }] });
  const removeEarning = (id: string) =>
    onChange({ ...data, earnings: data.earnings.filter(e => e.id !== id) });
  const updateEarning = (id: string, f: keyof SalaryItem, v: string | number) =>
    onChange({ ...data, earnings: data.earnings.map(e => e.id === id ? { ...e, [f]: v } : e) });

  /* Deductions */
  const addDeduction = () =>
    onChange({ ...data, deductions: [...data.deductions, { id: Date.now().toString(), name: '', amount: 0 }] });
  const removeDeduction = (id: string) =>
    onChange({ ...data, deductions: data.deductions.filter(d => d.id !== id) });
  const updateDeduction = (id: string, f: keyof SalaryItem, v: string | number) =>
    onChange({ ...data, deductions: data.deductions.map(d => d.id === id ? { ...d, [f]: v } : d) });

  /* Totals */
  const totalEarnings   = data.earnings.reduce((s, e) => s + (Number(e.amount) || 0), 0);
  const totalDeductions = data.deductions.reduce((s, d) => s + (Number(d.amount) || 0), 0);
  const netPay          = totalEarnings - totalDeductions;

  const currency = 'INR';

  const fmt = (n: number) =>
    n.toLocaleString('en-IN', { style: 'currency', currency, minimumFractionDigits: 2 });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }} className="stagger-children">

      {/* Brand Settings card (full width) */}
      <div className="card animate-fade-in-up">
        <div className="card-header">
          <span className="card-title">Brand Settings</span>
          <button
            onClick={onResetBrand}
            style={{
              fontSize: 11, fontWeight: 600, color: 'var(--clr-text-muted)',
              background: 'transparent', border: '1px solid var(--clr-border)',
              borderRadius: 6, padding: '4px 10px', cursor: 'pointer',
              transition: 'all 150ms',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#dc2626'; e.currentTarget.style.color = '#dc2626'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; }}
          >
            Reset to Default
          </button>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>

            {/* Left: Logo + Company details */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {/* Logo upload */}
              <div>
                <FieldLabel>Company Logo</FieldLabel>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {brand.logoDataUri && (
                    <div style={{ position: 'relative' }}>
                      <img
                        src={brand.logoDataUri}
                        alt="Company logo"
                        style={{ height: 40, width: 'auto', maxWidth: 80, objectFit: 'contain', borderRadius: 8, border: '1px solid var(--clr-border)', padding: 4 }}
                      />
                      <button
                        onClick={() => onBrandChange({ ...brand, logoDataUri: null })}
                        title="Remove logo"
                        style={{
                          position: 'absolute', top: -6, right: -6,
                          width: 18, height: 18, borderRadius: '50%',
                          background: '#374151', color: '#fff', border: 'none',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', boxShadow: '0 1px 3px rgb(0 0 0 / .3)',
                        }}
                      >
                        <X size={9} />
                      </button>
                    </div>
                  )}
                  <label
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '7px 12px',
                      border: '1.5px dashed var(--clr-border)',
                      borderRadius: 8, cursor: 'pointer',
                      fontSize: 11.5, fontWeight: 600, color: 'var(--clr-text-muted)',
                      transition: 'all 150ms',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.color = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                  >
                    <Upload size={13} />
                    {brand.logoDataUri ? 'Change Logo' : 'Upload Logo'}
                    <input type="file" accept="image/*" style={{ display: 'none' }} onChange={handleLogoUpload} />
                  </label>
                </div>
              </div>
              <InlineInput
                label="Company Name" type="text" name="companyName" required
                value={brand.companyName}
                onChange={e => onBrandChange({ ...brand, companyName: e.target.value })}
                onBlur={() => onBlurField?.('companyName')}
                placeholder="Acme Corporation"
                error={err('companyName')}
              />
              <InlineTextarea
                label="Company Address" name="companyAddress" required
                value={brand.companyAddress}
                onChange={e => onBrandChange({ ...brand, companyAddress: e.target.value })}
                onBlur={() => onBlurField?.('companyAddress')}
                rows={4} style={{ resize: 'none' }} placeholder="Full address..."
                error={err('companyAddress')}
              />
            </div>

            {/* Right: Colour pickers + optional fields + display flags */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

              {/* Primary colour */}
              <div>
                <FieldLabel>Primary Brand Colour</FieldLabel>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="color"
                    value={brand.primaryColour}
                    onChange={e => onBrandChange({ ...brand, primaryColour: e.target.value })}
                    style={{ width: 40, height: 36, padding: 2, borderRadius: 6, border: '1.5px solid var(--clr-border)', cursor: 'pointer', background: 'none' }}
                  />
                  <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--clr-text-muted)', fontWeight: 600 }}>{brand.primaryColour}</span>
                  <div style={{ width: 20, height: 20, borderRadius: 4, background: brand.primaryColour, border: '1px solid var(--clr-border)', flexShrink: 0 }} />
                </div>
              </div>

              {/* Secondary colour */}
              <div>
                <FieldLabel>Secondary Brand Colour</FieldLabel>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="color"
                    value={brand.secondaryColour}
                    onChange={e => onBrandChange({ ...brand, secondaryColour: e.target.value })}
                    style={{ width: 40, height: 36, padding: 2, borderRadius: 6, border: '1.5px solid var(--clr-border)', cursor: 'pointer', background: 'none' }}
                  />
                  <span style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--clr-text-muted)', fontWeight: 600 }}>{brand.secondaryColour}</span>
                  <div style={{ width: 20, height: 20, borderRadius: 4, background: brand.secondaryColour, border: '1px solid var(--clr-border)', flexShrink: 0 }} />
                </div>
              </div>

              {/* Optional company identity fields */}
              <div style={{ borderTop: '1px solid var(--clr-border)', paddingTop: 12 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                  Optional Company Fields
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <InlineInput label="GSTIN" type="text" name="gstin" value={brand.gstin || ''}
                    onChange={e => onBrandChange({ ...brand, gstin: e.target.value })} placeholder="22AAAAA0000A1Z5" />
                  <InlineInput label="PAN" type="text" name="pan" value={brand.pan || ''}
                    onChange={e => onBrandChange({ ...brand, pan: e.target.value })} placeholder="AAAPL1234C" />
                  <InlineInput label="Phone" type="text" name="phone" value={brand.phone || ''}
                    onChange={e => onBrandChange({ ...brand, phone: e.target.value })} placeholder="+91 98765 43210" />
                  <InlineInput label="Email" type="text" name="email" value={brand.email || ''}
                    onChange={e => onBrandChange({ ...brand, email: e.target.value })} placeholder="hr@company.com" />
                  <div style={{ gridColumn: '1 / -1' }}>
                    <InlineInput label="Website" type="text" name="website" value={brand.website || ''}
                      onChange={e => onBrandChange({ ...brand, website: e.target.value })} placeholder="www.company.com" />
                  </div>
                </div>
              </div>

              {/* Display toggles */}
              <div style={{ borderTop: '1px solid var(--clr-border)', paddingTop: 12 }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: 'var(--clr-text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em', margin: '0 0 10px' }}>
                  Display Options
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  {([
                    { key: 'showLogo'            as const, label: 'Show Company Logo' },
                    { key: 'showCompanyName'     as const, label: 'Show Company Name' },
                    { key: 'showCompanyAddress'  as const, label: 'Show Company Address' },
                    { key: 'showGstin'           as const, label: 'Show GSTIN' },
                    { key: 'showPan'             as const, label: 'Show PAN' },
                    { key: 'showWebsite'         as const, label: 'Show Website' },
                    { key: 'showEmail'           as const, label: 'Show Email' },
                    { key: 'showPhone'           as const, label: 'Show Phone Number' },
                    { key: 'showNameWatermark'   as const, label: 'Show Name Watermark' },
                    { key: 'showSignatory'       as const, label: 'Show Authorised Signatory' },
                    { key: 'showPoweredBy'       as const, label: 'Show “Powered by ARNA”' },
                    { key: 'showGeneratedDate'   as const, label: 'Show Generated Date' },
                    { key: 'showGeneratedTime'   as const, label: 'Show Generated Time' },
                  ] as { key: keyof typeof brand; label: string }[]).map(({ key, label }) => (
                    <label key={key} style={{ display: 'flex', alignItems: 'center', gap: 7, cursor: 'pointer', fontSize: 12, color: 'var(--clr-text)', fontWeight: 500 }}>
                      <input
                        type="checkbox"
                        checked={!!brand[key]}
                        onChange={e => onBrandChange({ ...brand, [key]: e.target.checked })}
                        style={{ width: 13, height: 13, cursor: 'pointer', accentColor: brand.primaryColour }}
                      />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              {/* Signatory name + title + signature image — shown only when signatory is enabled */}
              {brand.showSignatory && (
                    <div style={{ marginTop: 4, display: 'flex', flexDirection: 'column', gap: 8, paddingLeft: 22 }}>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                        <InlineInput label="Signatory Name" type="text" name="signatoryName"
                          value={brand.signatoryName || ''}
                          onChange={e => onBrandChange({ ...brand, signatoryName: e.target.value })}
                          placeholder="e.g. Rajesh Kumar" />
                        <InlineInput label="Signatory Title" type="text" name="signatoryTitle"
                          value={brand.signatoryTitle || 'Authorised Signatory'}
                          onChange={e => onBrandChange({ ...brand, signatoryTitle: e.target.value })}
                          placeholder="Authorised Signatory" />
                      </div>
                      {/* Signature image upload */}
                      <div>
                        <FieldLabel>Signature Image (optional)</FieldLabel>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          {brand.signatoryImageUri && (
                            <div style={{ position: 'relative' }}>
                              <img
                                src={brand.signatoryImageUri}
                                alt="Signature"
                                style={{ height: 36, width: 'auto', maxWidth: 120, objectFit: 'contain', borderRadius: 4, border: '1px solid var(--clr-border)', padding: 3, background: '#fff' }}
                              />
                              <button
                                onClick={() => onBrandChange({ ...brand, signatoryImageUri: null })}
                                title="Remove signature"
                                style={{ position: 'absolute', top: -6, right: -6, width: 16, height: 16, borderRadius: '50%', background: '#374151', color: '#fff', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                              >
                                <X size={8} />
                              </button>
                            </div>
                          )}
                          <label style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 10px', border: '1.5px dashed var(--clr-border)', borderRadius: 6, cursor: 'pointer', fontSize: 11, fontWeight: 600, color: 'var(--clr-text-muted)', transition: 'all 150ms' }}
                            onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.color = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
                            onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; e.currentTarget.style.background = 'transparent'; }}>
                            <Upload size={11} />
                            {brand.signatoryImageUri ? 'Change' : 'Upload Signature'}
                            <input type="file" accept="image/*" style={{ display: 'none' }} onChange={e => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onloadend = () => onBrandChange({ ...brand, signatoryImageUri: reader.result as string });
                              reader.readAsDataURL(file);
                            }} />
                          </label>
                        </div>
                      </div>
                    </div>
                  )}

            </div>
          </div>
        </div>
      </div>

      {/* Row 1: Employee (Company info moved into Brand Settings) */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>

        {/* Employee */}
        <FieldGroup title="Employee">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <InlineInput label="Full Name" type="text" name="name" required value={data.employee.name}
                onChange={handleEmployeeChange} onBlur={() => onBlurField?.('employeeName')}
                placeholder="John Doe" error={err('employeeName')} />
              <InlineInput label="Employee ID" type="text" name="id" required value={data.employee.id}
                onChange={handleEmployeeChange} onBlur={() => onBlurField?.('employeeId')}
                placeholder="EMP-001" error={err('employeeId')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <InlineInput label="Designation" type="text" name="designation" required value={data.employee.designation}
                onChange={handleEmployeeChange} onBlur={() => onBlurField?.('designation')}
                placeholder="Engineer" error={err('designation')} />
              <InlineInput label="Department" type="text" name="department" required value={data.employee.department}
                onChange={handleEmployeeChange} onBlur={() => onBlurField?.('department')}
                placeholder="Engineering" error={err('department')} />
            </div>
            <InlineInput label="Date of Joining" type="date" name="doj" required value={data.employee.doj}
              onChange={handleEmployeeChange} onBlur={() => onBlurField?.('doj')}
              error={err('doj')} />
          </div>
        </FieldGroup>
      </div>

      {/* Row 2: Period + Signatures + Salary Breakdown */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>

        {/* Period */}
        <FieldGroup title="Pay Period">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <div>
                <FieldLabel required>Month</FieldLabel>
                <select name="month" value={data.salary.month} onChange={handleSalaryChange} className="field" style={{ fontSize: 13 }}>
                  {['January','February','March','April','May','June','July','August','September','October','November','December'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
              <InlineInput label="Year" type="number" name="year" required value={data.salary.year}
                onChange={handleSalaryChange} onBlur={() => onBlurField?.('year')}
                error={err('year')} />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <InlineInput label="Paid Days" type="number" name="paidDays" required value={data.salary.paidDays}
                onChange={handleSalaryChange} onBlur={() => onBlurField?.('paidDays')}
                min={0} max={31} error={err('paidDays')} />
              <InlineInput label="LOP Days" type="number" name="lopDays" value={data.salary.lopDays}
                onChange={handleSalaryChange} min={0} max={31} />
            </div>
          </div>
        </FieldGroup>

      </div>

      {/* Row 3: Salary Breakdown (full width) */}
      <div className="card animate-fade-in-up">
        <div className="card-header">
          <span className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
            <CircleDollarSign size={13} style={{ color: 'var(--clr-text-muted)', opacity: 0.8 }} />
            Salary Breakdown
          </span>
          {/* Summary chips */}
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 500 }}>
              Gross: <strong style={{ color: 'var(--clr-text)' }}>{fmt(totalEarnings)}</strong>
            </span>
            <span style={{ fontSize: 11, color: 'var(--clr-text-muted)', fontWeight: 500 }}>
              Ded: <strong style={{ color: 'var(--clr-danger)' }}>{fmt(totalDeductions)}</strong>
            </span>
          </div>
        </div>
        <div className="card-body">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>

            {/* Earnings */}
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="field-label" style={{ marginBottom: 0 }}>
                  Earnings
                  <span style={{ color: '#DC2626', marginLeft: 3, fontWeight: 700 }}>*</span>
                </span>
                <button
                  onClick={addEarning}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 4,
                    padding: '4px 9px', borderRadius: 6,
                    border: '1.5px dashed var(--clr-border)',
                    background: 'transparent', cursor: 'pointer',
                    fontSize: 11, fontWeight: 600, color: 'var(--clr-text-muted)',
                    transition: 'all 150ms',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#0D9488'; e.currentTarget.style.color = '#0D9488'; e.currentTarget.style.background = '#F0FDFA'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--clr-border)'; e.currentTarget.style.color = 'var(--clr-text-muted)'; e.currentTarget.style.background = 'transparent'; }}
                >
                  <Plus size={12} /> Add
                </button>
              </div>
              {/* Basic salary validation banner */}
              {touched.basicSalary && errors.basicSalary && (
                <div style={{
                  background: '#FEF2F2', border: '1px solid #FEE2E2',
                  borderRadius: 6, padding: '6px 10px', marginBottom: 6,
                  fontSize: 11, color: '#DC2626', fontWeight: 500,
                }}>
                  {errors.basicSalary}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {data.earnings.map(item => (
                  <React.Fragment key={item.id}>
                    <SalaryRow
                      item={item}
                      onNameChange={v => updateEarning(item.id, 'name', v)}
                      onAmountChange={v => updateEarning(item.id, 'amount', v)}
                      onRemove={() => removeEarning(item.id)}
                    />
                  </React.Fragment>
                ))}
                {data.earnings.length === 0 && (
                  <p style={{ fontSize: 12, color: 'var(--clr-text-subtle)', textAlign: 'center', padding: '12px 0' }}>
                    No earnings added
                  </p>
                )}
              </div>
            </div>

            {/* Deductions */}
            <div>
              <SalaryColHeader label="Deductions" onAdd={addDeduction} />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {data.deductions.map(item => (
                  <React.Fragment key={item.id}>
                    <SalaryRow
                      item={item}
                      onNameChange={v => updateDeduction(item.id, 'name', v)}
                      onAmountChange={v => updateDeduction(item.id, 'amount', v)}
                      onRemove={() => removeDeduction(item.id)}
                      onBlurName={() => onBlurDeduction?.(item.id, 'name')}
                      onBlurAmount={() => onBlurDeduction?.(item.id, 'amount')}
                      nameError={dedErr(item.id, 'name')}
                      amountError={dedErr(item.id, 'amount')}
                    />
                  </React.Fragment>
                ))}
                {data.deductions.length === 0 && (
                  <p style={{ fontSize: 12, color: 'var(--clr-text-subtle)', textAlign: 'center', padding: '12px 0' }}>
                    No deductions added
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Net Pay Summary Bar */}
          <div style={{
            marginTop: 20,
            padding: '14px 16px',
            background: 'var(--arna-offwhite, #F8FAFC)',
            borderRadius: 10,
            border: '1px solid var(--clr-border)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 12,
          }}>
            <div style={{ display: 'flex', gap: 20 }}>
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>Gross Pay</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--clr-text)', margin: 0 }}>{fmt(totalEarnings)}</p>
              </div>
              <div>
                <p style={{ fontSize: 10, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>Total Deductions</p>
                <p style={{ fontSize: 14, fontWeight: 700, color: 'var(--clr-danger)', margin: 0 }}>- {fmt(totalDeductions)}</p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: 10, fontWeight: 700, color: '#71717a', textTransform: 'uppercase', letterSpacing: '0.07em', margin: 0 }}>Net Payable</p>
              <p style={{ fontSize: 22, fontWeight: 900, color: '#09090b', margin: 0, letterSpacing: '-0.03em', lineHeight: 1.1 }}>{fmt(netPay)}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
