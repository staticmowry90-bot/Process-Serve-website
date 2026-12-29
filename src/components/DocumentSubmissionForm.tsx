import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Loader2,
  Mail,
  Paperclip,
  Phone,
  Send,
  Trash2,
} from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  BUSINESS_INFO,
  DOCUMENTS_SERVED,
  SERVICE_TIERS,
  UIDDA_SERVICE_OPTIONS,
  lookupCoverage,
  type ServiceOptionId,
} from '../data/processServingData';
import {
  SubmissionReceipt,
  buildPlainTextSummary,
  type IntakeFormValues,
  type SubmittedReceipt,
} from './SubmissionReceipt';

interface DocumentSubmissionFormProps {
  selectedTier: ServiceOptionId;
  onChangeTier: (tierId: ServiceOptionId) => void;
  prefilledLocation: { zip: string; city: string; stateAbbr: 'ME' | 'NH' } | null;
  formOpenNonce: number;
  onOpenAssetModal: (asset: 'card' | 'flyer') => void;
}

type FormErrors = Partial<Record<keyof IntakeFormValues | 'files', string>>;

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'];
const MAX_FILES = 5;
const MAX_DIRECT_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB combined for direct website upload
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_DIRECT_UPLOAD = BUSINESS_INFO.directUploadEndpoint.trim().length > 0;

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

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIndex = result.indexOf(',');
      resolve(commaIndex >= 0 ? result.slice(commaIndex + 1) : result);
    };
    reader.onerror = () => reject(new Error(`Could not read file "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

function validateForm(
  values: IntakeFormValues,
  files: File[],
  options?: { checkDirectUploadLimit?: boolean }
): FormErrors {
  const errors: FormErrors = {};
  const checkDirectUploadLimit = options?.checkDirectUploadLimit ?? true;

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

  let totalBytes = 0;
  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      errors.files = `Unsupported file "${file.name}". Upload PDF, DOC, DOCX, JPG, or PNG files.`;
      break;
    }
    totalBytes += file.size;
  }

  if (!errors.files && checkDirectUploadLimit && totalBytes > MAX_DIRECT_TOTAL_BYTES) {
    errors.files =
      'Attached files exceed the 10 MB combined limit for direct website upload. Remove a file or use "Send via Email Instead" below for larger files.';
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
  const [honeypot, setHoneypot] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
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

  const isUiddaSelected = values.serviceTier.startsWith('uidda-');

  useEffect(() => {
    const isUidda = selectedTier.startsWith('uidda-');
    setValues((prev) => ({
      ...prev,
      serviceTier: selectedTier,
      documentType: isUidda
        ? 'Out-of-State Subpoena Domestication (UIDDA)'
        : prev.documentType === 'Out-of-State Subpoena Domestication (UIDDA)'
          ? DOCUMENTS_SERVED[0]
          : prev.documentType,
      state: isUidda ? 'ME' : prev.state,
    }));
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
    ALL_SERVICE_OPTIONS.find((t) => t.id === values.serviceTier) ?? ALL_SERVICE_OPTIONS[0];

  const updateField = <K extends keyof IntakeFormValues>(
    key: K,
    value: IntakeFormValues[K]
  ) => {
    const nextValues: IntakeFormValues = { ...values, [key]: value };

    if (key === 'serviceTier' && typeof value === 'string') {
      if (value.startsWith('uidda-')) {
        nextValues.documentType = 'Out-of-State Subpoena Domestication (UIDDA)';
        nextValues.state = 'ME';
      } else if (nextValues.documentType === 'Out-of-State Subpoena Domestication (UIDDA)') {
        nextValues.documentType = DOCUMENTS_SERVED[0];
      }
    }

    if (key === 'zipCode' && typeof value === 'string' && /^\d{5}$/.test(value)) {
      const lookup = lookupCoverage(value);
      if (lookup.found) {
        const states = new Set(lookup.matches.map((m) => m.stateAbbr));
        if (states.size === 1) nextValues.state = lookup.matches[0].stateAbbr;
      }
    }

    setValues(nextValues);
    if (key === 'serviceTier') onChangeTier(value as ServiceOptionId);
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
    const nextErrors = validateForm(values, merged, {
      checkDirectUploadLimit: HAS_DIRECT_UPLOAD,
    });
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
    setErrors((prev) => ({
      ...prev,
      files: validateForm(values, nextFiles, {
        checkDirectUploadLimit: HAS_DIRECT_UPLOAD,
      }).files,
    }));
  };

  const totalFileBytes = useMemo(
    () => files.reduce((sum, file) => sum + file.size, 0),
    [files]
  );

  const buildReceipt = (deliveryMethod: 'direct' | 'email'): SubmittedReceipt => {
    const zipResult = lookupCoverage(values.zipCode.trim());
    const isMaineZip = zipResult.found && zipResult.matches.some((m) => m.stateAbbr === 'ME');
    const coverageNote = isUiddaSelected
      ? isMaineZip
        ? `Confirmed Maine UIDDA county (${zipResult.matches[0].county}, ME — Zero mileage fees)`
        : `Note: Maine UIDDA applies to York, Cumberland, Androscoggin, and Oxford Counties, ME — Christopher will confirm jurisdiction and pricing before filing.`
      : zipResult.found
        ? `Confirmed inside flat-rate coverage area (${zipResult.matches[0].county}, ${zipResult.matches[0].stateAbbr} — No mileage fees)`
        : `ZIP ${values.zipCode.trim()} is outside the standard 1 hr 30 min flat-rate zone — Christopher will confirm pricing before dispatch.`;

    return {
      referenceId: generateReferenceId(),
      submittedAt: new Date().toLocaleString('en-US', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      deliveryMethod,
      values: { ...values },
      fileNames: files.map((f) => f.name),
      estimatedPrice: activeTierObj.priceLabel,
      coverageNote,
    };
  };

  const handlePrepareEmail = () => {
    setSubmitError(null);
    setHasAttemptedSubmit(true);
    const validationErrors = validateForm(values, files, {
      checkDirectUploadLimit: false,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstKey = Object.keys(validationErrors)[0];
      if (firstKey === 'files') fileButtonRef.current?.focus();
      else document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    setReceipt(buildReceipt('email'));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (!HAS_DIRECT_UPLOAD) {
      handlePrepareEmail();
      return;
    }

    setSubmitError(null);
    setHasAttemptedSubmit(true);
    const validationErrors = validateForm(values, files, {
      checkDirectUploadLimit: true,
    });
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      const firstKey = Object.keys(validationErrors)[0];
      if (firstKey === 'files') fileButtonRef.current?.focus();
      else document.getElementById(`field-${firstKey}`)?.focus();
      return;
    }

    const nextReceipt = buildReceipt('direct');

    if (honeypot.trim().length > 0) {
      setReceipt(nextReceipt);
      return;
    }

    setIsSubmitting(true);

    try {
      const endpoint = BUSINESS_INFO.directUploadEndpoint.trim();
      const encodedFiles = await Promise.all(
        files.map(async (file) => ({
          name: file.name,
          mimeType: file.type || 'application/octet-stream',
          base64: await fileToBase64(file),
        }))
      );

      const response = await fetch(endpoint, {
        method: 'POST',
        redirect: 'follow',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({
          honeypot,
          referenceId: nextReceipt.referenceId,
          submittedAt: nextReceipt.submittedAt,
          website: `${BUSINESS_INFO.domain} (Operated by ${BUSINESS_INFO.owner})`,
          contactName: values.contactName.trim(),
          firmName: values.firmName.trim() || 'Individual / Pro Se',
          email: values.email.trim(),
          phone: values.phone.trim(),
          serviceTier: `${activeTierObj.name} (${activeTierObj.priceLabel} · ${activeTierObj.turnaround})`,
          documentType: values.documentType,
          caseNumber: values.caseNumber.trim() || 'Not provided',
          recipientName: values.recipientName.trim(),
          serviceAddress: `${values.streetAddress.trim()}, ${values.city.trim()}, ${values.state} ${values.zipCode.trim()}`,
          coverageNote: nextReceipt.coverageNote,
          deadlineDate: values.deadlineDate || 'None specified',
          notarizationRequired: values.notarizationRequired ? 'Yes' : 'No',
          instructions: values.instructions.trim() || 'None',
          files: encodedFiles,
        }),
      });

      const resultText = await response.text();
      let parsed: { ok?: boolean; error?: string } | null = null;
      try {
        parsed = JSON.parse(resultText) as { ok?: boolean; error?: string };
      } catch {
        parsed = null;
      }

      if (!response.ok || !parsed || parsed.ok !== true) {
        throw new Error(
          parsed?.error ||
            'Direct upload could not be completed right now. Click "Send via Email Instead" below to email your documents.'
        );
      }

      setReceipt(nextReceipt);
      setFiles([]);
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Direct upload could not be completed right now. Click "Send via Email Instead" below to email your documents.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
    setSubmitError(null);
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
                Upload your court documents directly through this form to forward them
                straight to Christopher, or use the email option if you prefer sending
                from your own inbox.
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
                    alt="Christopher Mowry Process Server business card"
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
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="field-website-hp">Leave this blank</label>
                  <input
                    id="field-website-hp"
                    name="_honey"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>
                <div className="pb-6 border-b border-sky-300/15 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-2xl font-bold text-white">
                      Document Submission &amp; Service Request
                    </h3>
                    <p className="mt-1 text-sm text-slate-300">
                      Upload and submit directly online, or choose to send via email. Fields
                      marked with <span className="text-rose-400 font-semibold">*</span> are
                      required.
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
                        name="Contact Name"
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
                        name="Law Firm / Organization"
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
                        name="email"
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
                        name="Phone Number"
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
                      <FieldLabel
                        htmlFor="field-serviceTier"
                        label="Service Option & Turnaround"
                        required
                      />
                      <select
                        id="field-serviceTier"
                        value={values.serviceTier}
                        onChange={(e) =>
                          updateField('serviceTier', e.target.value as ServiceOptionId)
                        }
                        className={inputClass()}
                      >
                        <optgroup label="Civil Process Serving" className="bg-[#08162B] text-slate-300">
                          {SERVICE_TIERS.map((tier) => (
                            <option key={tier.id} value={tier.id} className="bg-[#08162B] text-white">
                              {tier.name} ({tier.turnaround}) — {tier.priceLabel}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup
                          label="Maine Out-of-State Subpoena Domestication (UIDDA)"
                          className="bg-[#08162B] text-slate-300"
                        >
                          {UIDDA_SERVICE_OPTIONS.map((opt) => (
                            <option key={opt.id} value={opt.id} className="bg-[#08162B] text-white">
                              {opt.name} ({opt.turnaround}) — {opt.priceLabel}
                            </option>
                          ))}
                        </optgroup>
                      </select>
                    </div>

                    <div>
                      <FieldLabel htmlFor="field-documentType" label="Document Type" />
                      <select
                        id="field-documentType"
                        name="Document Type"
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
                        name="Case / Docket Number"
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
                        name="Recipient Name"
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
                        name="Court / Service Deadline"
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
                        name="Service Street Address"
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
                        name="Town / City"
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
                        name="State"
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
                        name="ZIP Code"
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
                        {isUiddaSelected &&
                        (!zipCoverageCheck.found ||
                          !zipCoverageCheck.matches.some((m) => m.stateAbbr === 'ME')) ? (
                          <p className="text-xs font-medium text-amber-300 flex items-center gap-1.5">
                            <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              Maine UIDDA subpoena domestication applies to Maine witnesses in
                              York, Cumberland, Androscoggin, and Oxford Counties, ME. For NH
                              subpoenas or other counties, call {BUSINESS_INFO.phoneDisplay} or
                              submit for a custom quote.
                            </span>
                          </p>
                        ) : zipCoverageCheck.found ? (
                          <p className="text-xs font-medium text-emerald-300 flex items-center gap-1.5">
                            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>
                              {isUiddaSelected
                                ? `Verified Maine UIDDA coverage area: ${zipCoverageCheck.matches[0].town}, ME (${zipCoverageCheck.matches[0].county}) — Zero mileage fees.`
                                : `Verified in flat-rate service area: ${zipCoverageCheck.matches[0].town}, ${zipCoverageCheck.matches[0].stateAbbr} (${zipCoverageCheck.matches[0].county}) — Zero mileage fees.`}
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
                      label="Upload Legal Documents to Forward"
                      optionalNote={`(PDF, DOC, DOCX, JPG, PNG · up to ${MAX_FILES} files, 10 MB total for direct upload)`}
                    />
                    <div className="flex flex-wrap items-center gap-3">
                      <input
                        ref={fileInputRef}
                        id="field-files"
                        name="attachments[]"
                        type="file"
                        multiple
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,image/png,image/jpeg"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                      <button
                        ref={fileButtonRef}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
                      >
                        <Paperclip className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                        <span>
                          {files.length === 0 ? 'Attach Court Documents' : 'Add Another Document'}
                        </span>
                      </button>
                      <span className="text-xs text-slate-400 tabular-nums">
                        {files.length === 0
                          ? `Optional — PDF, DOC, DOCX, JPG, or PNG`
                          : `${files.length} file${files.length === 1 ? '' : 's'} selected (${(
                              totalFileBytes /
                              (1024 * 1024)
                            ).toFixed(2)} MB${HAS_DIRECT_UPLOAD ? ' / 10 MB' : ''})`}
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
                      label={
                        isUiddaSelected
                          ? 'Counsel of Record Contact Info, Target Compliance Date & Field Notes'
                          : 'Field Notes, Access Codes, or Best Times'
                      }
                      optionalNote="(Optional)"
                    />
                    <textarea
                      id="field-instructions"
                      name="Special Instructions"
                      rows={3}
                      value={values.instructions}
                      onChange={(e) => updateField('instructions', e.target.value)}
                      placeholder={
                        isUiddaSelected
                          ? 'Include full contact info for all counsel of record, target compliance date, NET 15 billing preference, or witness/custodian details...'
                          : 'Gate codes, vehicle description, known work schedule, or evasion history...'
                      }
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

                {submitError && (
                  <div
                    role="alert"
                    className="mt-6 p-4 bg-rose-950/70 border border-rose-400/45 rounded-md text-sm text-rose-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{submitError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={handlePrepareEmail}
                      className="px-3.5 py-2 text-xs font-semibold text-white gloss-btn-secondary rounded-lg whitespace-nowrap shrink-0"
                    >
                      <span>Send via Email Instead</span>
                    </button>
                  </div>
                )}

                <div className="mt-8 pt-6 border-t border-sky-300/15 flex flex-col gap-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">
                    {HAS_DIRECT_UPLOAD && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={handlePrepareEmail}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3.5 sm:py-3 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap shrink-0 disabled:opacity-60"
                      >
                        <Mail className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
                        <span>Send via Email Instead</span>
                      </button>
                    )}

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 sm:py-3 text-sm font-semibold text-white gloss-btn-primary gloss-btn-shine rounded-lg whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 disabled:opacity-70"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Uploading &amp; Forwarding...</span>
                        </>
                      ) : HAS_DIRECT_UPLOAD ? (
                        <>
                          <Send className="w-4 h-4" aria-hidden="true" />
                          <span>Submit &amp; Forward Documents</span>
                        </>
                      ) : (
                        <>
                          <Mail className="w-4 h-4" aria-hidden="true" />
                          <span>Validate &amp; Prepare Email Dispatch</span>
                        </>
                      )}
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 sm:text-right">
                    For urgent same-day dispatch, call{' '}
                    <a
                      href={BUSINESS_INFO.phoneHref}
                      className="font-semibold text-sky-300 hover:text-white tabular-nums"
                    >
                      {BUSINESS_INFO.phoneDisplay}
                    </a>{' '}
                    immediately after submitting.
                  </p>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
