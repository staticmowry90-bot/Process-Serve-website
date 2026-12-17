import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Mail,
  Paperclip,
  Phone,
  Trash2,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  DOCUMENTS_SERVED,
  SERVICE_TIERS,
  lookupCoverage,
  type ServiceTier,
} from '../data/processServingData';
import { NetworkBackdrop } from './NetworkBackdrop';
import {
  SubmissionReceipt,
  buildPlainTextSummary,
  type IntakeFormValues,
  type SubmittedReceipt,
} from './SubmissionReceipt';

interface DocumentSubmissionFormProps {
  selectedTier: ServiceTier['id'];
  onChangeTier: (tierId: ServiceTier['id']) => void;
  prefilledLocation: { zip: string; city: string; stateAbbr: 'ME' | 'NH' } | null;
  formOpenNonce: number;
  onOpenAssetModal: (asset: 'card' | 'flyer') => void;
}

type FormErrors = Partial<Record<keyof IntakeFormValues | 'files', string>>;

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function getTodayLocalDate(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

function formatPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function generateReferenceId(): string {
  const datePart = getTodayLocalDate().replace(/-/g, '');
  const randomPart = String(Math.floor(1000 + Math.random() * 9000));
  return `CM-${datePart}-${randomPart}`;
}

function validateForm(values: IntakeFormValues, files: File[]): FormErrors {
  const errors: FormErrors = {};

  if (values.contactName.trim().length < 2) {
    errors.contactName = 'Enter the attorney, paralegal, or client contact name.';
  }
  if (!values.email.trim()) {
    errors.email = 'Enter an email address for status updates and your affidavit.';
  } else if (!EMAIL_REGEX.test(values.email.trim())) {
    errors.email = 'Enter a valid email address (for example: name@firm.com).';
  }
  const phoneDigits = values.phone.replace(/\D/g, '');
  if (!phoneDigits) {
    errors.phone = 'Enter a phone number for direct field updates.';
  } else if (phoneDigits.length !== 10) {
    errors.phone = 'Enter a valid 10-digit U.S. phone number.';
  }
  if (values.recipientName.trim().length < 2) {
    errors.recipientName = 'Enter the full name of the individual or entity to serve.';
  }
  if (values.streetAddress.trim().length < 4) {
    errors.streetAddress = 'Enter the street address where service should be attempted.';
  }
  if (!values.city.trim()) {
    errors.city = 'Enter the municipality or city.';
  }
  if (!/^\d{5}$/.test(values.zipCode.trim())) {
    errors.zipCode = 'Enter a valid 5-digit ZIP code (for example: 04042).';
  }
  if (values.deadlineDate && values.deadlineDate < getTodayLocalDate()) {
    errors.deadlineDate = 'Court or service deadline cannot be in the past.';
  }

  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      errors.files = `Unsupported file "${file.name}". Upload PDF, DOC, DOCX, JPG, or PNG files.`;
      break;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      errors.files = `"${file.name}" exceeds the 25 MB limit per file.`;
      break;
    }
  }

  return errors;
}

function FieldLabel({
  htmlFor,
  label,
  required,
  optionalNote,
}: {
  htmlFor: string;
  label: string;
  required?: boolean;
  optionalNote?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-medium text-slate-200 mb-1.5">
      {label}{' '}
      {required && <span className="text-rose-400">*</span>}
      {optionalNote && <span className="text-slate-400 font-normal">{optionalNote}</span>}
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </p>
  );
}

const inputClass = (hasError?: boolean, extra = '') =>
  `w-full px-3.5 py-2.5 text-base sm:text-sm rounded-md gloss-input ${extra} ${
    hasError ? '!border-rose-400' : ''
  }`.trim();

export function DocumentSubmissionForm({
  selectedTier,
  onChangeTier,
  prefilledLocation,
  formOpenNonce,
  onOpenAssetModal,
}: DocumentSubmissionFormProps) {
  const [values, setValues] = useState<IntakeFormValues>({
    firmName: '',
    contactName: '',
    email: '',
    phone: '',
    serviceTier: selectedTier,
    documentType: DOCUMENTS_SERVED[0],
    caseNumber: '',
    recipientName: '',
    streetAddress: '',
    city: '',
    state: 'ME',
    zipCode: '',
    deadlineDate: '',
    notarizationRequired: false,
    instructions: '',
  });
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const fileButtonRef = useRef<HTMLButtonElement | null>(null);
  const copyTimerRef = useRef<number | null>(null);
  const todayLocalDate = getTodayLocalDate();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  useEffect(() => {
    setValues((prev) => ({ ...prev, serviceTier: selectedTier }));
  }, [selectedTier]);

  useEffect(() => {
    if (formOpenNonce > 0) setReceipt(null);
  }, [formOpenNonce]);

  useEffect(() => {
    if (!prefilledLocation) return;
    setValues((prev) => ({
      ...prev,
      zipCode: prefilledLocation.zip,
      city: prefilledLocation.city,
      state: prefilledLocation.stateAbbr,
    }));
    setErrors((prev) => ({ ...prev, zipCode: undefined, city: undefined }));
  }, [prefilledLocation]);

  const zipCoverageCheck = useMemo(() => {
    const zip = values.zipCode.trim();
    return /^\d{5}$/.test(zip) ? lookupCoverage(zip) : null;
  }, [values.zipCode]);

  const activeTierObj =
    SERVICE_TIERS.find((t) => t.id === values.serviceTier) ?? SERVICE_TIERS[0];

  const updateField = <K extends keyof IntakeFormValues>(
    key: K,
    value: IntakeFormValues[K]
  ) => {
    const nextValues: IntakeFormValues = { ...values, [key]: value };

    if (key === 'zipCode' && typeof value === 'string' && /^\d{5}$/.test(value)) {
      const lookup = lookupCoverage(value);
      if (lookup.found) {
        const states = new Set(lookup.matches.map((m) => m.stateAbbr));
        if (states.size === 1) nextValues.state = lookup.matches[0].stateAbbr;
      }
    }

    setValues(nextValues);
    if (key === 'serviceTier') onChangeTier(value as ServiceTier['id']);
    if (hasAttemptedSubmit) {
      setErrors(validateForm(nextValues, files));
    } else if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    if (!incoming.length) return;
    const combined = [...files, ...incoming];
    const merged = combined.slice(0, MAX_FILES);
    setFiles(merged);
    const nextErrors = validateForm(values, merged);
    setErrors((prev) => ({
      ...prev,
      files:
        nextErrors.files ??
        (combined.length > MAX_FILES
          ? `Maximum ${MAX_FILES} files can be attached per request. Additional files were not added.`
          : undefined),
    }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const removeFile = (index: number) => {
    const nextFiles = files.filter((_, i) => i !== index);
    setFiles(nextFiles);
    setErrors((prev) => ({ ...prev, files: validateForm(values, nextFiles).files }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);
    const validationErrors = validateForm(values, files);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstKey = Object.keys(validationErrors)[0];
      if (firstKey === 'files') fileButtonRef.current?.focus();
      else document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    const zipResult = lookupCoverage(values.zipCode.trim());
    const coverageNote = zipResult.found
      ? `Confirmed inside flat-rate coverage area (${zipResult.matches[0].county}, ${zipResult.matches[0].stateAbbr} — No mileage fees)`
      : `ZIP ${values.zipCode.trim()} is outside the standard 1 hr 30 min flat-rate zone — Christopher will confirm pricing before dispatch.`;

    setReceipt({
      referenceId: generateReferenceId(),
      submittedAt: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      values: { ...values },
      fileNames: files.map((f) => f.name),
      estimatedPrice: activeTierObj.priceLabel,
      coverageNote,
    });
  };

  const handleCopySummary = async () => {
    if (!receipt) return;
    const summaryText = buildPlainTextSummary(receipt);
    let copied = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(summaryText);
        copied = true;
      }
    } catch {
      copied = false;
    }
    if (!copied) {
      try {
        const tempArea = document.createElement('textarea');
        tempArea.value = summaryText;
        tempArea.setAttribute('readonly', '');
        tempArea.style.position = 'fixed';
        tempArea.style.opacity = '0';
        document.body.appendChild(tempArea);
        tempArea.select();
        copied = document.execCommand('copy');
        document.body.removeChild(tempArea);
      } catch {
        copied = false;
      }
    }
    setCopiedSummary(copied);
    if (copied) {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedSummary(false), 2500);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setHasAttemptedSubmit(false);
    setErrors({});
    setFiles([]);
    setValues((prev) => ({
      ...prev,
      caseNumber: '',
      recipientName: '',
      streetAddress: '',
      city: '',
      zipCode: '',
      deadlineDate: '',
      notarizationRequired: false,
      instructions: '',
    }));
  };

  const errorEntries = Object.entries(errors).filter(
    (entry): entry is [string, string] => Boolean(entry[1])
  );

  return (
    <section
      id="submit-documents"
      className="relative overflow-hidden py-16 lg:py-24 bg-[#040B16]"
    >
      <NetworkBackdrop variant="subtle" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12 items-start">
          {/* Left Rail: Direct Contact & Compact Business Card */}
          <div className="lg:col-span-4 space-y-6">
            <div>
              <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
                Submit Documents &amp; Direct Dispatch
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                Send Your Serve Directly to Christopher Mowry.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                Complete the intake form to validate your service details and prepare an
                immediate dispatch summary, or contact Christopher directly for same-day
                emergencies.
              </p>
            </div>

            <div className="gloss-surface rounded-xl p-5 sm:p-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-slate-400">Direct Phone / Text</p>
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="mt-1 inline-flex items-center gap-2 text-lg font-bold text-white hover:text-sky-300 transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                  <span>{BUSINESS_INFO.phoneDisplay}</span>
                </a>
                <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                  {BUSINESS_INFO.callScreeningFull}
                </p>
              </div>

              <div className="pt-4 border-t border-sky-300/15">
                <p className="text-xs font-medium text-slate-400">Email Documents Directly</p>
                <a
                  href={BUSINESS_INFO.emailHref}
                  className="mt-1 inline-flex items-center gap-2 text-sm font-semibold text-sky-200 hover:text-white transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#DFC38C] shrink-0" aria-hidden="true" />
                  <span>{BUSINESS_INFO.email}</span>
                </a>
              </div>

              <div className="pt-4 border-t border-sky-300/15">
                <p className="text-xs font-medium text-slate-400">Website &amp; Operator</p>
                <p className="mt-1 text-sm font-semibold text-white break-all">
                  {BUSINESS_INFO.domain}
                </p>
                <p className="text-xs text-[#DFC38C] mt-0.5">
                  {BUSINESS_INFO.assumedNameDisclosure}
                </p>
                <p className="text-xs text-slate-300 mt-1">
                  {BUSINESS_INFO.baseLocation} · {BUSINESS_INFO.radiusSummary}
                </p>
              </div>

              <div className="pt-5 border-t border-sky-300/15 flex items-center gap-3.5 sm:gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAssetModal('card')}
                  aria-label="Expand Christopher Mowry official business card"
                  className="group w-32 sm:w-40 shrink-0 rounded-md overflow-hidden border border-[#DFC38C]/35 bg-[#030A15] shadow-md focus-visible:outline-2 focus-visible:outline-sky-400"
                >
                  <img
                    src={BUSINESS_INFO.assets.businessCard}
                    alt="Christopher Mowry Legal Process Server business card"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto block transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="min-w-0 flex flex-col gap-2 text-xs">
                  <p className="font-semibold text-[#DFC38C]">Business Card</p>
                  <button
                    type="button"
                    onClick={() => onOpenAssetModal('card')}
                    className="text-left font-medium text-sky-200 hover:text-white transition-colors py-0.5"
                  >
                    Expand / Download Card
                  </button>
                  <a
                    href={BUSINESS_INFO.assets.serviceAreasPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors py-0.5"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#DFC38C] shrink-0" aria-hidden="true" />
                    <span>Coverage ZIP PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenAssetModal('flyer')}
                    className="text-left font-medium text-slate-300 hover:text-white transition-colors py-0.5"
                  >
                    Printable Rate Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Area: Intake Form or Confirmation Receipt */}
          <div className="lg:col-span-8 gloss-surface rounded-xl p-5 sm:p-9">
            {receipt ? (
              <SubmissionReceipt
                receipt={receipt}
                copiedSummary={copiedSummary}
                onCopySummary={handleCopySummary}
                onReset={handleReset}
              />
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="pb-6 border-b border-sky-300/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      Document Submission &amp; Service Request
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      Fields marked with <span className="text-rose-400 font-semibold">*</span>{' '}
                      are required.
                    </p>
                  </div>
                  <div className="text-sm font-semibold text-sky-300 tabular-nums">
                    Selected: {activeTierObj.name} ({activeTierObj.priceLabel})
                  </div>
                </div>

                {hasAttemptedSubmit && errorEntries.length > 0 && (
                  <div
                    role="alert"
                    className="mt-6 p-4 bg-rose-950/70 border border-rose-400/45 rounded-md text-sm text-rose-100"
                  >
                    <div className="flex items-center gap-2 font-semibold mb-1.5">
                      <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
                      <span>
                        Please correct {errorEntries.length}{' '}
                        {errorEntries.length === 1 ? 'field' : 'fields'} before submitting:
                      </span>
                    </div>
                    <ul className="list-disc pl-6 space-y-1 text-xs text-rose-200">
                      {errorEntries.map(([key, message]) => (
                        <li key={key}>{message}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Section 1: Client / Law Firm Contact */}
                <fieldset className="mt-7">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    01. Client or Law Firm Contact
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <FieldLabel htmlFor="field-contactName" label="Your Full Name" required />
                      <input
                        id="field-contactName"
                        type="text"
                        required
                        value={values.contactName}
                        onChange={(e) => updateField('contactName', e.target.value)}
                        aria-invalid={Boolean(errors.contactName)}
                        placeholder="Attorney, paralegal, or client name"
                        className={inputClass(Boolean(errors.contactName))}
                      />
                      <FieldError message={errors.contactName} />
                    </div>

                    <div>
                      <FieldLabel
                        htmlFor="field-firmName"
                        label="Law Firm or Organization"
                        optionalNote="(Optional)"
                      />
                      <input
                        id="field-firmName"
                        type="text"
                        value={values.firmName}
                        onChange={(e) => updateField('firmName', e.target.value)}
                        placeholder="Firm name or Pro Se"
                        className={inputClass()}
                      />
                    </div>

                    <div>
                      <FieldLabel htmlFor="field-email" label="Email Address" required />
                      <input
                        id="field-email"
                        type="email"
                        required
                        value={values.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="paralegal@lawfirm.com"
                        className={inputClass(Boolean(errors.email))}
                      />
                      <FieldError message={errors.email} />
                    </div>

                    <div>
                      <FieldLabel
                        htmlFor="field-phone"
                        label="Phone Number (Text/Call Updates)"
                        required
                      />
                      <input
                        id="field-phone"
                        type="tel"
                        required
                        value={values.phone}
                        onChange={(e) => updateField('phone', formatPhone(e.target.value))}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="207-555-0148"
                        className={inputClass(Boolean(errors.phone), 'tabular-nums')}
                      />
                      <FieldError message={errors.phone} />
                    </div>
                  </div>
                </fieldset>

                {/* Section 2: Turnaround Speed & Filing Details */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    02. Turnaround Speed &amp; Filing Details
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <FieldLabel htmlFor="field-serviceTier" label="Service Turnaround" required />
                      <select
                        id="field-serviceTier"
                        value={values.serviceTier}
                        onChange={(e) =>
                          updateField('serviceTier', e.target.value as ServiceTier['id'])
                        }
                        className={inputClass()}
                      >
                        {SERVICE_TIERS.map((tier) => (
                          <option key={tier.id} value={tier.id} className="bg-[#08162B] text-white">
                            {tier.name} ({tier.turnaround}) — {tier.priceLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <FieldLabel htmlFor="field-documentType" label="Document Type" />
                      <select
                        id="field-documentType"
                        value={values.documentType}
                        onChange={(e) => updateField('documentType', e.target.value)}
                        className={inputClass()}
                      >
                        {DOCUMENTS_SERVED.map((doc) => (
                          <option key={doc} value={doc} className="bg-[#08162B] text-white">
                            {doc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <FieldLabel
                        htmlFor="field-caseNumber"
                        label="Case / Docket Number"
                        optionalNote="(Optional)"
                      />
                      <input
                        id="field-caseNumber"
                        type="text"
                        value={values.caseNumber}
                        onChange={(e) => updateField('caseNumber', e.target.value)}
                        placeholder="e.g. PORSC-CV-2026-00142"
                        className={inputClass(false, 'font-mono')}
                      />
                    </div>
                  </div>
                </fieldset>

                {/* Section 3: Recipient & Service Location */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    03. Recipient &amp; Service Location
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                    <div className="sm:col-span-6">
                      <FieldLabel
                        htmlFor="field-recipientName"
                        label="Person or Registered Agent to Serve"
                        required
                      />
                      <input
                        id="field-recipientName"
                        type="text"
                        required
                        value={values.recipientName}
                        onChange={(e) => updateField('recipientName', e.target.value)}
                        aria-invalid={Boolean(errors.recipientName)}
                        placeholder="Full legal name"
                        className={inputClass(Boolean(errors.recipientName))}
                      />
                      <FieldError message={errors.recipientName} />
                    </div>

                    <div className="sm:col-span-6">
                      <FieldLabel
                        htmlFor="field-deadlineDate"
                        label="Service / Court Deadline"
                        optionalNote="(Optional)"
                      />
                      <input
                        id="field-deadlineDate"
                        type="date"
                        min={todayLocalDate}
                        value={values.deadlineDate}
                        onChange={(e) => updateField('deadlineDate', e.target.value)}
                        aria-invalid={Boolean(errors.deadlineDate)}
                        className={inputClass(Boolean(errors.deadlineDate), 'tabular-nums')}
                      />
                      <FieldError message={errors.deadlineDate} />
                    </div>

                    <div className="sm:col-span-12">
                      <FieldLabel
                        htmlFor="field-streetAddress"
                        label="Service Street Address & Unit"
                        required
                      />
                      <input
                        id="field-streetAddress"
                        type="text"
                        required
                        value={values.streetAddress}
                        onChange={(e) => updateField('streetAddress', e.target.value)}
                        aria-invalid={Boolean(errors.streetAddress)}
                        placeholder="123 Main Street, Apt 2B"
                        className={inputClass(Boolean(errors.streetAddress))}
                      />
                      <FieldError message={errors.streetAddress} />
                    </div>

                    <div className="sm:col-span-5">
                      <FieldLabel htmlFor="field-city" label="Town / City" required />
                      <input
                        id="field-city"
                        type="text"
                        required
                        value={values.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        aria-invalid={Boolean(errors.city)}
                        placeholder="Portland"
                        className={inputClass(Boolean(errors.city))}
                      />
                      <FieldError message={errors.city} />
                    </div>

                    <div className="sm:col-span-3">
                      <FieldLabel htmlFor="field-state" label="State" required />
                      <select
                        id="field-state"
                        value={values.state}
                        onChange={(e) => updateField('state', e.target.value as 'ME' | 'NH')}
                        className={inputClass()}
                      >
                        <option value="ME" className="bg-[#08162B] text-white">Maine (ME)</option>
                        <option value="NH" className="bg-[#08162B] text-white">New Hampshire (NH)</option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <FieldLabel htmlFor="field-zipCode" label="ZIP Code" required />
                      <input
                        id="field-zipCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={5}
                        required
                        value={values.zipCode}
                        onChange={(e) =>
                          updateField('zipCode', e.target.value.replace(/\D/g, '').slice(0, 5))
                        }
                        aria-invalid={Boolean(errors.zipCode)}
                        placeholder="04042"
                        className={inputClass(Boolean(errors.zipCode), 'font-mono tabular-nums')}
                      />
                      <FieldError message={errors.zipCode} />
                    </div>

                    {zipCoverageCheck && (
                      <div className="sm:col-span-12">
                        {zipCoverageCheck.found ? (
                          <p className="text-xs font-medium text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              Verified in flat-rate service area:{' '}
                              {zipCoverageCheck.matches[0].town},{' '}
                              {zipCoverageCheck.matches[0].stateAbbr} (
                              {zipCoverageCheck.matches[0].county}) — Zero mileage fees.
                            </span>
                          </p>
                        ) : (
                          <p className="text-xs font-medium text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              ZIP {values.zipCode} is outside our standard 1 hr 30 min list.
                              Submit anyway or call {BUSINESS_INFO.phoneDisplay} for a quick quote.
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </fieldset>

                {/* Section 4: Court Documents & Field Notes */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15 space-y-5">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-2">
                    04. Court Documents &amp; Special Field Instructions
                  </legend>

                  <div>
                    <FieldLabel
                      htmlFor="field-files"
                      label="Prepare Document Files"
                      optionalNote={`(PDF, DOC, DOCX, JPG, PNG · max ${MAX_FILES} files, 25 MB each)`}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        id="field-files"
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                      <button
                        ref={fileButtonRef}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-sky-100 gloss-btn-secondary rounded-md whitespace-nowrap"
                      >
                        <Paperclip className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                        <span>Select Legal Documents</span>
                      </button>
                      <span className="text-xs text-slate-400">
                        {files.length === 0
                          ? `Optional — you can also email PDFs directly to ${BUSINESS_INFO.email}`
                          : `${files.length} file${files.length === 1 ? '' : 's'} attached`}
                      </span>
                    </div>
                    <FieldError message={errors.files} />

                    {files.length > 0 && (
                      <ul className="mt-3 divide-y divide-sky-300/15 border border-sky-300/20 rounded-md bg-[#040E1F]/80">
                        {files.map((file, index) => (
                          <li
                            key={`${file.name}-${index}`}
                            className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="font-mono text-sky-100 truncate">
                              {file.name}{' '}
                              <span className="text-slate-400">
                                ({(file.size / (1024 * 1024)).toFixed(2)} MB)
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeFile(index)}
                              aria-label={`Remove ${file.name}`}
                              className="text-slate-400 hover:text-rose-300 p-1 shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div>
                    <FieldLabel
                      htmlFor="field-instructions"
                      label="Field Notes, Access Codes, or Best Times"
                      optionalNote="(Optional)"
                    />
                    <textarea
                      id="field-instructions"
                      rows={3}
                      value={values.instructions}
                      onChange={(e) => updateField('instructions', e.target.value)}
                      placeholder="Gate codes, vehicle description, known work schedule, or evasion history..."
                      className={inputClass()}
                    />
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      id="field-notarization"
                      type="checkbox"
                      checked={values.notarizationRequired}
                      onChange={(e) => updateField('notarizationRequired', e.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-sky-300/40 bg-[#040C1A] text-sky-500 focus:ring-sky-400"
                    />
                    <label htmlFor="field-notarization" className="text-sm text-slate-200">
                      Notarized Affidavit / Return of Service required by issuing court
                    </label>
                  </div>
                </fieldset>

                <div className="mt-8 pt-6 border-t border-sky-300/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-slate-300">
                    For urgent same-day dispatch, call{' '}
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="font-semibold text-sky-300 hover:text-white tabular-nums"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>{' '}
                    immediately after submitting.
                  </p>
                  <button
                    type="submit"
                    className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 sm:py-3 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                  >
                    Validate &amp; Prepare Service Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
