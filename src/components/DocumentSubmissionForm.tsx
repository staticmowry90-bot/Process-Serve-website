import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  FileText,
  Mail,
  Paperclip,
  Phone,
  RotateCcw,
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

interface DocumentSubmissionFormProps {
  selectedTier: ServiceTier['id'];
  onChangeTier: (tierId: ServiceTier['id']) => void;
  prefilledLocation: { zip: string; city: string; stateAbbr: 'ME' | 'NH' } | null;
  formOpenNonce: number;
  onOpenAssetModal: (asset: 'card' | 'flyer') => void;
}

interface FormValues {
  firmName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceTier: ServiceTier['id'];
  documentType: string;
  caseNumber: string;
  recipientName: string;
  streetAddress: string;
  city: string;
  state: 'ME' | 'NH';
  zipCode: string;
  deadlineDate: string;
  notarizationRequired: boolean;
  instructions: string;
}

type FormErrors = Partial<Record<keyof FormValues | 'files', string>>;

interface SubmittedReceipt {
  referenceId: string;
  submittedAt: string;
  values: FormValues;
  fileNames: string[];
  estimatedPrice: string;
  coverageNote: string;
}

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB

function getTodayLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatPhoneNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 10);
  if (digits.length <= 3) return digits;
  if (digits.length <= 6) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function generateReferenceId(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;
  const randomPart = String(Math.floor(1000 + Math.random() * 9000));
  return `CM-${datePart}-${randomPart}`;
}

export function DocumentSubmissionForm({
  selectedTier,
  onChangeTier,
  prefilledLocation,
  formOpenNonce,
  onOpenAssetModal,
}: DocumentSubmissionFormProps) {
  const [values, setValues] = useState<FormValues>({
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
  const todayLocalDate = getTodayLocalDateString();

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setValues((prev) => ({ ...prev, serviceTier: selectedTier }));
  }, [selectedTier]);

  useEffect(() => {
    if (formOpenNonce > 0) {
      setReceipt(null);
    }
  }, [formOpenNonce]);

  useEffect(() => {
    if (prefilledLocation) {
      setValues((prev) => ({
        ...prev,
        zipCode: prefilledLocation.zip,
        city: prefilledLocation.city,
        state: prefilledLocation.stateAbbr,
      }));
      setErrors((prev) => ({ ...prev, zipCode: undefined, city: undefined }));
    }
  }, [prefilledLocation]);

  const zipCoverageCheck = useMemo(() => {
    if (!/^\d{5}$/.test(values.zipCode.trim())) return null;
    return lookupCoverage(values.zipCode.trim());
  }, [values.zipCode]);

  const activeTierObj =
    SERVICE_TIERS.find((t) => t.id === values.serviceTier) ?? SERVICE_TIERS[0];

  const validate = (candidate: FormValues, candidateFiles: File[]): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!candidate.contactName.trim() || candidate.contactName.trim().length < 2) {
      nextErrors.contactName = 'Enter the attorney, paralegal, or client contact name.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!candidate.email.trim()) {
      nextErrors.email = 'Enter an email address for status updates and your affidavit.';
    } else if (!emailRegex.test(candidate.email.trim())) {
      nextErrors.email = 'Enter a valid email address (for example: name@firm.com).';
    }

    const phoneDigits = candidate.phone.replace(/\D/g, '');
    if (!phoneDigits) {
      nextErrors.phone = 'Enter a phone number for direct field updates.';
    } else if (phoneDigits.length !== 10) {
      nextErrors.phone = 'Enter a valid 10-digit U.S. phone number.';
    }

    if (!candidate.recipientName.trim() || candidate.recipientName.trim().length < 2) {
      nextErrors.recipientName = 'Enter the full name of the individual or entity to serve.';
    }

    if (!candidate.streetAddress.trim() || candidate.streetAddress.trim().length < 4) {
      nextErrors.streetAddress = 'Enter the street address where service should be attempted.';
    }

    if (!candidate.city.trim()) {
      nextErrors.city = 'Enter the municipality or city.';
    }

    if (!/^\d{5}$/.test(candidate.zipCode.trim())) {
      nextErrors.zipCode = 'Enter a valid 5-digit ZIP code (for example: 04042).';
    }

    if (candidate.deadlineDate) {
      const todayStr = getTodayLocalDateString();
      if (candidate.deadlineDate < todayStr) {
        nextErrors.deadlineDate = 'Court or service deadline cannot be in the past.';
      }
    }

    for (const file of candidateFiles) {
      const lowerName = file.name.toLowerCase();
      const hasAllowedExt = ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
      if (!hasAllowedExt) {
        nextErrors.files = `Unsupported file "${file.name}". Upload PDF, DOC, DOCX, JPG, or PNG files.`;
        break;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        nextErrors.files = `"${file.name}" exceeds the 25 MB limit per file.`;
        break;
      }
    }

    return nextErrors;
  };

  const updateField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    const nextValues: FormValues = { ...values, [key]: value };

    // Auto-sync ME / NH state when a 5-digit covered ZIP belongs unambiguously to one state
    if (key === 'zipCode' && typeof value === 'string' && /^\d{5}$/.test(value)) {
      const lookup = lookupCoverage(value);
      if (lookup.found && lookup.matches.length > 0) {
        const states = new Set(lookup.matches.map((m) => m.stateAbbr));
        if (states.size === 1) {
          nextValues.state = lookup.matches[0].stateAbbr;
        }
      }
    }

    setValues(nextValues);
    if (key === 'serviceTier') {
      onChangeTier(value as ServiceTier['id']);
    }
    if (hasAttemptedSubmit) {
      setErrors(validate(nextValues, files));
    } else if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const incoming = Array.from(e.target.files ?? []);
    if (!incoming.length) return;
    const combined = [...files, ...incoming];
    const exceededLimit = combined.length > MAX_FILES;
    const merged = combined.slice(0, MAX_FILES);
    setFiles(merged);
    const nextErrors = validate(values, merged);
    setErrors((prev) => ({
      ...prev,
      files:
        nextErrors.files ??
        (exceededLimit
          ? `Maximum ${MAX_FILES} files can be attached per request. Additional files were not added.`
          : undefined),
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeFile = (index: number) => {
    const nextFiles = files.filter((_, i) => i !== index);
    setFiles(nextFiles);
    const nextErrors = validate(values, nextFiles);
    setErrors((prev) => ({ ...prev, files: nextErrors.files }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const validationErrors = validate(values, files);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstErrorKey = Object.keys(validationErrors)[0];
      if (firstErrorKey === 'files') {
        fileButtonRef.current?.focus();
      } else {
        const fieldEl = document.getElementById(`field-${firstErrorKey}`);
        fieldEl?.focus();
      }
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

  const buildPlainTextSummary = (data: SubmittedReceipt): string => {
    const tier =
      SERVICE_TIERS.find((t) => t.id === data.values.serviceTier) ?? SERVICE_TIERS[0];
    return [
      `PROCESS SERVING DOCUMENT SUBMISSION — ${data.referenceId}`,
      `${BUSINESS_INFO.domain} (Operated by ${BUSINESS_INFO.owner})`,
      `Submitted: ${data.submittedAt}`,
      ``,
      `CLIENT / FIRM DETAILS`,
      `Contact Name: ${data.values.contactName}`,
      `Law Firm / Organization: ${data.values.firmName || 'Individual / Pro Se'}`,
      `Email: ${data.values.email}`,
      `Phone: ${data.values.phone}`,
      ``,
      `SERVICE REQUEST`,
      `Service Speed: ${tier.name} (${tier.priceLabel} · ${tier.turnaround})`,
      `Document Type: ${data.values.documentType}`,
      `Case / Docket Number: ${data.values.caseNumber || 'Not provided'}`,
      `Notarized Affidavit Required: ${data.values.notarizationRequired ? 'Yes' : 'No'}`,
      `Court / Filing Deadline: ${data.values.deadlineDate || 'None specified'}`,
      ``,
      `RECIPIENT & LOCATION`,
      `Recipient Name: ${data.values.recipientName}`,
      `Address: ${data.values.streetAddress}, ${data.values.city}, ${data.values.state} ${data.values.zipCode}`,
      `Coverage Verification: ${data.coverageNote}`,
      `Files Noted for Attachment: ${
        data.fileNames.length > 0 ? data.fileNames.join(', ') : 'None attached yet'
      }`,
      `Special Instructions: ${data.values.instructions || 'None'}`,
    ].join('\n');
  };

  const handleCopySummary = async () => {
    if (!receipt) return;
    const summaryText = buildPlainTextSummary(receipt);
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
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
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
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

      <div className="relative z-10 max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Rail: Direct Contact & Credentials */}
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

            <div className="gloss-surface rounded-xl p-6 space-y-5">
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
                  Call Screening Notice: Incoming phone calls may be answered by an automated
                  AI assistant to filter out spam and scam calls. Simply state your name and
                  process serving inquiry to be connected or receive a prompt callback.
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

              {/* Compact real business card neatly fitted alongside quick links */}
              <div className="pt-5 border-t border-sky-300/15 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onOpenAssetModal('card')}
                  aria-label="Expand Christopher Mowry official business card"
                  className="group w-36 sm:w-40 shrink-0 rounded-md overflow-hidden border border-[#DFC38C]/35 bg-[#030A15] shadow-md focus-visible:outline-2 focus-visible:outline-sky-400"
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
                    className="text-left font-medium text-sky-200 hover:text-white transition-colors"
                  >
                    Expand / Download Card
                  </button>
                  <a
                    href={BUSINESS_INFO.assets.serviceAreasPdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#DFC38C] shrink-0" aria-hidden="true" />
                    <span>Coverage ZIP PDF</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => onOpenAssetModal('flyer')}
                    className="text-left font-medium text-slate-300 hover:text-white transition-colors"
                  >
                    Printable Rate Sheet
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Main Area: Document Submission Form or Confirmation Receipt */}
          <div className="lg:col-span-8 gloss-surface rounded-xl p-6 sm:p-9">
            {receipt ? (
              <div role="status" aria-live="polite">
                <div className="flex items-start gap-3 pb-6 border-b border-sky-300/15">
                  <CheckCircle2
                    className="w-6 h-6 text-emerald-400 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-mono font-medium text-emerald-300 tabular-nums">
                      Reference {receipt.referenceId} · {receipt.submittedAt}
                    </p>
                    <h3 className="mt-1 font-serif text-2xl font-bold text-white">
                      Service Intake Validated &amp; Ready for Dispatch
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      Your service request has been validated. Click below to open a pre-filled
                      email to <strong className="text-white">{BUSINESS_INFO.email}</strong> and
                      attach your court PDFs, or copy this structured summary for your case file.
                    </p>
                  </div>
                </div>

                {/* Structured Summary */}
                <dl className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm pb-6 border-b border-sky-300/15">
                  <div>
                    <dt className="text-xs text-slate-400">Contact &amp; Firm</dt>
                    <dd className="mt-0.5 font-semibold text-white">
                      {receipt.values.contactName}
                      {receipt.values.firmName ? ` · ${receipt.values.firmName}` : ''}
                    </dd>
                    <dd className="text-xs text-slate-300 tabular-nums">
                      {receipt.values.email} · {receipt.values.phone}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-slate-400">Selected Tier</dt>
                    <dd className="mt-0.5 font-semibold text-sky-300 tabular-nums">
                      {SERVICE_TIERS.find((t) => t.id === receipt.values.serviceTier)?.name} —{' '}
                      {receipt.estimatedPrice}
                    </dd>
                    <dd className="text-xs text-slate-300">
                      Flat Rate · No Mileage Fees
                      {receipt.values.notarizationRequired ? ' · Notarization Requested' : ''}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-slate-400">Recipient &amp; Address</dt>
                    <dd className="mt-0.5 font-semibold text-white">
                      {receipt.values.recipientName}
                    </dd>
                    <dd className="text-xs text-slate-300 tabular-nums">
                      {receipt.values.streetAddress}, {receipt.values.city},{' '}
                      {receipt.values.state} {receipt.values.zipCode}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-xs text-slate-400">Document &amp; Coverage Status</dt>
                    <dd className="mt-0.5 font-semibold text-white">
                      {receipt.values.documentType}
                      {receipt.values.caseNumber ? ` (${receipt.values.caseNumber})` : ''}
                    </dd>
                    <dd className="text-xs text-slate-300">{receipt.coverageNote}</dd>
                  </div>

                  {receipt.fileNames.length > 0 && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs text-slate-400">
                        Files Selected (Remember to attach in your email client)
                      </dt>
                      <dd className="mt-1 text-xs font-mono text-sky-200">
                        {receipt.fileNames.join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Dispatch Actions */}
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <a
                    href={`mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(
                      `Process Serving Request (${receipt.referenceId}) — ${receipt.values.recipientName} (${receipt.values.city}, ${receipt.values.state})`
                    )}&body=${encodeURIComponent(buildPlainTextSummary(receipt))}`}
                    className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap"
                  >
                    <Mail className="w-4 h-4" aria-hidden="true" />
                    <span>Email Intake to {BUSINESS_INFO.email}</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-md whitespace-nowrap"
                  >
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>{copiedSummary ? 'Copied to Clipboard' : 'Copy Intake Summary'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>Submit Another Serve</span>
                  </button>
                </div>
              </div>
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

                {/* Accessible Validation Error Summary */}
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

                {/* Section 1: Client / Law Firm Information */}
                <fieldset className="mt-7">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    01. Client or Law Firm Contact
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="field-contactName"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Your Full Name <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-contactName"
                        type="text"
                        required
                        value={values.contactName}
                        onChange={(e) => updateField('contactName', e.target.value)}
                        aria-invalid={Boolean(errors.contactName)}
                        placeholder="Attorney, paralegal, or client name"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input ${
                          errors.contactName ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.contactName && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.contactName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="field-firmName"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Law Firm or Organization{' '}
                        <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        id="field-firmName"
                        type="text"
                        value={values.firmName}
                        onChange={(e) => updateField('firmName', e.target.value)}
                        placeholder="Firm name or Pro Se"
                        className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="field-email"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Email Address <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-email"
                        type="email"
                        required
                        value={values.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="paralegal@lawfirm.com"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input ${
                          errors.email ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.email}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="field-phone"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Phone Number (Text/Call Updates) <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-phone"
                        type="tel"
                        required
                        value={values.phone}
                        onChange={(e) =>
                          updateField('phone', formatPhoneNumber(e.target.value))
                        }
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="207-555-0148"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input tabular-nums ${
                          errors.phone ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.phone && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.phone}</span>
                        </p>
                      )}
                    </div>
                  </div>
                </fieldset>

                {/* Section 2: Turnaround Speed & Document Type */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    02. Turnaround Speed &amp; Filing Details
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="field-serviceTier"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Service Turnaround <span className="text-rose-400">*</span>
                      </label>
                      <select
                        id="field-serviceTier"
                        value={values.serviceTier}
                        onChange={(e) =>
                          updateField('serviceTier', e.target.value as ServiceTier['id'])
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                      >
                        {SERVICE_TIERS.map((tier) => (
                          <option
                            key={tier.id}
                            value={tier.id}
                            className="bg-[#08162B] text-white"
                          >
                            {tier.name} ({tier.turnaround}) — {tier.priceLabel}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="field-documentType"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Document Type
                      </label>
                      <select
                        id="field-documentType"
                        value={values.documentType}
                        onChange={(e) => updateField('documentType', e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                      >
                        {DOCUMENTS_SERVED.map((doc) => (
                          <option key={doc} value={doc} className="bg-[#08162B] text-white">
                            {doc}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor="field-caseNumber"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Case / Docket Number{' '}
                        <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        id="field-caseNumber"
                        type="text"
                        value={values.caseNumber}
                        onChange={(e) => updateField('caseNumber', e.target.value)}
                        placeholder="e.g. PORSC-CV-2026-00142"
                        className="w-full px-3.5 py-2.5 text-sm font-mono rounded-md gloss-input"
                      />
                    </div>
                  </div>
                </fieldset>

                {/* Section 3: Recipient & Service Address */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-4">
                    03. Recipient &amp; Service Location
                  </legend>
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                    <div className="sm:col-span-6">
                      <label
                        htmlFor="field-recipientName"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Person or Registered Agent to Serve{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-recipientName"
                        type="text"
                        required
                        value={values.recipientName}
                        onChange={(e) => updateField('recipientName', e.target.value)}
                        aria-invalid={Boolean(errors.recipientName)}
                        placeholder="Full legal name"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input ${
                          errors.recipientName ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.recipientName && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.recipientName}</span>
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-6">
                      <label
                        htmlFor="field-deadlineDate"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Service / Court Deadline{' '}
                        <span className="text-slate-400 font-normal">(Optional)</span>
                      </label>
                      <input
                        id="field-deadlineDate"
                        type="date"
                        min={todayLocalDate}
                        value={values.deadlineDate}
                        onChange={(e) => updateField('deadlineDate', e.target.value)}
                        aria-invalid={Boolean(errors.deadlineDate)}
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input tabular-nums ${
                          errors.deadlineDate ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.deadlineDate && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.deadlineDate}</span>
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-12">
                      <label
                        htmlFor="field-streetAddress"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Service Street Address &amp; Unit{' '}
                        <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-streetAddress"
                        type="text"
                        required
                        value={values.streetAddress}
                        onChange={(e) => updateField('streetAddress', e.target.value)}
                        aria-invalid={Boolean(errors.streetAddress)}
                        placeholder="123 Main Street, Apt 2B"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input ${
                          errors.streetAddress ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.streetAddress && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.streetAddress}</span>
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-5">
                      <label
                        htmlFor="field-city"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        Town / City <span className="text-rose-400">*</span>
                      </label>
                      <input
                        id="field-city"
                        type="text"
                        required
                        value={values.city}
                        onChange={(e) => updateField('city', e.target.value)}
                        aria-invalid={Boolean(errors.city)}
                        placeholder="Portland"
                        className={`w-full px-3.5 py-2.5 text-sm rounded-md gloss-input ${
                          errors.city ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.city && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.city}</span>
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor="field-state"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        State <span className="text-rose-400">*</span>
                      </label>
                      <select
                        id="field-state"
                        value={values.state}
                        onChange={(e) =>
                          updateField('state', e.target.value as 'ME' | 'NH')
                        }
                        className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                      >
                        <option value="ME" className="bg-[#08162B] text-white">
                          Maine (ME)
                        </option>
                        <option value="NH" className="bg-[#08162B] text-white">
                          New Hampshire (NH)
                        </option>
                      </select>
                    </div>

                    <div className="sm:col-span-4">
                      <label
                        htmlFor="field-zipCode"
                        className="block text-sm font-medium text-slate-200 mb-1.5"
                      >
                        ZIP Code <span className="text-rose-400">*</span>
                      </label>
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
                        className={`w-full px-3.5 py-2.5 text-sm font-mono tabular-nums rounded-md gloss-input ${
                          errors.zipCode ? '!border-rose-400' : ''
                        }`}
                      />
                      {errors.zipCode && (
                        <p className="mt-1.5 text-xs text-rose-300 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors.zipCode}</span>
                        </p>
                      )}
                    </div>

                    {/* Live ZIP Coverage Confirmation */}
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
                              Submit anyway or call {BUSINESS_INFO.phoneDisplay} for a quick
                              quote.
                            </span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </fieldset>

                {/* Section 4: Attachments & Field Notes */}
                <fieldset className="mt-8 pt-7 border-t border-sky-300/15 space-y-5">
                  <legend className="text-sm font-semibold text-[#DFC38C] mb-2">
                    04. Court Documents &amp; Special Field Instructions
                  </legend>

                  <div>
                    <label
                      htmlFor="field-files"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      Prepare Document Files{' '}
                      <span className="text-slate-400 font-normal">
                        (PDF, DOC, DOCX, JPG, PNG · max {MAX_FILES} files, 25 MB each)
                      </span>
                    </label>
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
                          ? 'Optional — you can also email PDFs directly to staticmowry90@gmail.com'
                          : `${files.length} file${files.length === 1 ? '' : 's'} attached`}
                      </span>
                    </div>

                    {errors.files && (
                      <p className="mt-2 text-xs text-rose-300 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.files}</span>
                      </p>
                    )}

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
                    <label
                      htmlFor="field-instructions"
                      className="block text-sm font-medium text-slate-200 mb-1.5"
                    >
                      Field Notes, Access Codes, or Best Times{' '}
                      <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="field-instructions"
                      rows={3}
                      value={values.instructions}
                      onChange={(e) => updateField('instructions', e.target.value)}
                      placeholder="Gate codes, vehicle description, known work schedule, or evasion history..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                    />
                  </div>

                  <div className="flex items-start gap-3">
                    <input
                      id="field-notarization"
                      type="checkbox"
                      checked={values.notarizationRequired}
                      onChange={(e) =>
                        updateField('notarizationRequired', e.target.checked)
                      }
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
                    className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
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
