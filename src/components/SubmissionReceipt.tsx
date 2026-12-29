import { CheckCircle2, Copy, Mail, RotateCcw } from 'lucide-react';
import {
  ALL_SERVICE_OPTIONS,
  BUSINESS_INFO,
  type ServiceOptionId,
} from '../data/processServingData';

export interface IntakeFormValues {
  firmName: string;
  contactName: string;
  email: string;
  phone: string;
  serviceTier: ServiceOptionId;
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

export interface SubmittedReceipt {
  referenceId: string;
  submittedAt: string;
  deliveryMethod: 'direct' | 'email';
  values: IntakeFormValues;
  fileNames: string[];
  estimatedPrice: string;
  coverageNote: string;
}

export function buildPlainTextSummary(data: SubmittedReceipt): string {
  const tier =
    ALL_SERVICE_OPTIONS.find((t) => t.id === data.values.serviceTier) ??
    ALL_SERVICE_OPTIONS[0];

  return [
    `PROCESS SERVING DOCUMENT SUBMISSION — ${data.referenceId}`,
    `${BUSINESS_INFO.domain} (Operated by ${BUSINESS_INFO.owner})`,
    `Submitted: ${data.submittedAt}`,
    `Delivery Method: ${
      data.deliveryMethod === 'direct'
        ? 'Uploaded & Forwarded via Website'
        : 'Prepared for Direct Email'
    }`,
    '',
    'CLIENT / FIRM DETAILS',
    `Contact Name: ${data.values.contactName}`,
    `Law Firm / Organization: ${data.values.firmName || 'Individual / Pro Se'}`,
    `Email: ${data.values.email}`,
    `Phone: ${data.values.phone}`,
    '',
    'SERVICE REQUEST',
    `Service Speed: ${tier.name} (${tier.priceLabel} · ${tier.turnaround})`,
    `Document Type: ${data.values.documentType}`,
    `Case / Docket Number: ${data.values.caseNumber || 'Not provided'}`,
    `Notarized Affidavit Required: ${data.values.notarizationRequired ? 'Yes' : 'No'}`,
    `Court / Filing Deadline: ${data.values.deadlineDate || 'None specified'}`,
    '',
    'RECIPIENT & LOCATION',
    `Recipient Name: ${data.values.recipientName}`,
    `Address: ${data.values.streetAddress}, ${data.values.city}, ${data.values.state} ${data.values.zipCode}`,
    `Coverage Verification: ${data.coverageNote}`,
    `${
      data.deliveryMethod === 'direct'
        ? 'Files Uploaded & Forwarded'
        : 'Files Noted for Attachment'
    }: ${data.fileNames.length > 0 ? data.fileNames.join(', ') : 'None attached'}`,
    `Special Instructions: ${data.values.instructions || 'None'}`,
  ].join('\n');
}

interface SubmissionReceiptProps {
  receipt: SubmittedReceipt;
  copiedSummary: boolean;
  onCopySummary: () => void;
  onReset: () => void;
}

export function SubmissionReceipt({
  receipt,
  copiedSummary,
  onCopySummary,
  onReset,
}: SubmissionReceiptProps) {
  const selectedTier = ALL_SERVICE_OPTIONS.find((t) => t.id === receipt.values.serviceTier);
  const isDirect = receipt.deliveryMethod === 'direct';
  const mailtoHref = `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(
    `${selectedTier?.group === 'uidda' ? 'Maine UIDDA Subpoena Request' : 'Process Serving Request'} (${receipt.referenceId}) — ${receipt.values.recipientName} (${receipt.values.city}, ${receipt.values.state})`
  )}&body=${encodeURIComponent(buildPlainTextSummary(receipt))}`;

  return (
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
            {isDirect
              ? 'Service Request & Documents Sent to Christopher'
              : 'Service Intake Ready for Email Dispatch'}
          </h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            {isDirect ? (
              <>
                Your intake details
                {receipt.fileNames.length > 0
                  ? ` and uploaded documents (labeled with Form ID ${receipt.referenceId}) have`
                  : ' have'}{' '}
                been forwarded directly to{' '}
                <strong className="text-white">{BUSINESS_INFO.email}</strong>. For urgent
                same-day dispatch, call or text{' '}
                <a
                  href={BUSINESS_INFO.phoneHref}
                  className="font-semibold text-sky-300 hover:text-white tabular-nums"
                >
                  {BUSINESS_INFO.phoneDisplay}
                </a>
                .
              </>
            ) : (
              <>
                Your service request has been validated. Click below to open a pre-filled
                email to <strong className="text-white">{BUSINESS_INFO.email}</strong> and
                attach your court PDFs, or copy this structured summary for your case file.
              </>
            )}
          </p>
        </div>
      </div>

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
            {selectedTier?.name} — {receipt.estimatedPrice}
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
            {receipt.values.streetAddress}, {receipt.values.city}, {receipt.values.state}{' '}
            {receipt.values.zipCode}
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
              {isDirect
                ? 'Files Uploaded & Forwarded'
                : 'Files Selected (Remember to attach in your email client)'}
            </dt>
            <dd className="mt-1 text-xs font-mono text-sky-200">
              {receipt.fileNames.join(' · ')}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-6 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
        {isDirect ? (
          <>
            <button
              type="button"
              onClick={onCopySummary}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold gloss-btn-gold rounded-lg whitespace-nowrap"
            >
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{copiedSummary ? 'Copied to Clipboard' : 'Copy Confirmation Summary'}</span>
            </button>

            <a
              href={mailtoHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg text-center"
            >
              <Mail className="w-4 h-4 shrink-0 text-[#DFC38C]" aria-hidden="true" />
              <span>Send Additional Files via Email</span>
            </a>
          </>
        ) : (
          <>
            <a
              href={mailtoHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white gloss-btn-primary gloss-btn-shine rounded-lg text-center break-all sm:break-normal"
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Email Intake to {BUSINESS_INFO.email}</span>
            </a>

            <button
              type="button"
              onClick={onCopySummary}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-lg whitespace-nowrap"
            >
              <Copy className="w-4 h-4 shrink-0 text-[#DFC38C]" aria-hidden="true" />
              <span>{copiedSummary ? 'Copied to Clipboard' : 'Copy Intake Summary'}</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onReset}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3 py-3 text-sm font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>Submit Another Serve</span>
        </button>
      </div>
    </div>
  );
}
