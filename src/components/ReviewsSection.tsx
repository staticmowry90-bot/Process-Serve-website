import { useEffect, useMemo, useState } from 'react';
import {
  Star,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  MessageSquarePlus,
  Trash2,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  SERVICE_TIERS,
  type ClientReview,
} from '../data/processServingData';

const STORAGE_KEY = 'cm_process_serving_website_reviews_v1';

const RATING_LABELS: Record<number, string> = {
  1: '1 out of 5 — Poor',
  2: '2 out of 5 — Fair',
  3: '3 out of 5 — Good',
  4: '4 out of 5 — Very Good',
  5: '5 out of 5 — Excellent',
};

function loadStoredReviews(): ClientReview[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is Record<string, unknown> =>
          typeof item === 'object' &&
          item !== null &&
          typeof item.id === 'string' &&
          typeof item.author === 'string' &&
          typeof item.comment === 'string' &&
          typeof item.rating === 'number' &&
          Number.isFinite(item.rating)
      )
      .map((item) => ({
        id: String(item.id),
        author: String(item.author),
        roleOrLocation:
          typeof item.roleOrLocation === 'string' && item.roleOrLocation.trim()
            ? item.roleOrLocation
            : 'Client',
        rating: Math.min(5, Math.max(1, Math.round(Number(item.rating)))),
        serviceUsed:
          typeof item.serviceUsed === 'string' && item.serviceUsed.trim()
            ? item.serviceUsed
            : SERVICE_TIERS[0].name,
        source: item.source === 'Google Listing' ? 'Google Listing' : 'Website',
        dateLabel:
          typeof item.dateLabel === 'string' && item.dateLabel.trim()
            ? item.dateLabel
            : 'Recent',
        comment: String(item.comment),
        userSubmitted: Boolean(item.userSubmitted),
      }));
  } catch {
    return [];
  }
}

export function ReviewsSection() {
  const [websiteReviews, setWebsiteReviews] = useState<ClientReview[]>(() =>
    loadStoredReviews()
  );
  const [showForm, setShowForm] = useState(false);

  // Review submission form state
  const [author, setAuthor] = useState('');
  const [roleOrLocation, setRoleOrLocation] = useState('');
  const [serviceUsed, setServiceUsed] = useState<string>(SERVICE_TIERS[0].name);
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedNotice, setSubmittedNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(websiteReviews));
    } catch {
      // Ignore storage quota issues in restricted browsing modes
    }
  }, [websiteReviews]);

  const averageRating = useMemo(() => {
    if (websiteReviews.length === 0) return null;
    const sum = websiteReviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / websiteReviews.length).toFixed(1);
  }, [websiteReviews]);

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedNotice(null);

    const trimmedAuthor = author.trim();
    const trimmedComment = comment.trim();

    if (trimmedAuthor.length < 2) {
      setFormError('Please enter your name before posting your review.');
      return;
    }
    if (trimmedComment.length < 15) {
      setFormError('Please share at least a brief sentence about your experience.');
      return;
    }

    const newReview: ClientReview = {
      id: `web-${Date.now()}`,
      author: trimmedAuthor,
      roleOrLocation: roleOrLocation.trim() || 'Client',
      rating,
      serviceUsed,
      source: 'Website',
      dateLabel: new Date().toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      }),
      comment: trimmedComment,
      userSubmitted: true,
    };

    setWebsiteReviews((prev) => [newReview, ...prev]);
    setAuthor('');
    setRoleOrLocation('');
    setServiceUsed(SERVICE_TIERS[0].name);
    setRating(5);
    setComment('');
    setShowForm(false);
    setSubmittedNotice('Thank you—your review has been posted below.');
  };

  const handleDeleteUserReview = (id: string) => {
    setWebsiteReviews((prev) => prev.filter((r) => r.id !== id));
  };

  const displayedRating = hoverRating ?? rating;

  return (
    <section
      id="reviews"
      className="relative py-16 lg:py-24 bg-[#040B16] border-b border-sky-300/15"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 85% 20%, rgba(245, 158, 11, 0.08) 0%, transparent 65%), radial-gradient(ellipse 50% 45% at 15% 80%, rgba(14, 165, 233, 0.1) 0%, transparent 65%)',
        }}
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6">
        {/* Top Row: Heading + Real Rating (only when reviews exist) + Actions */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-[#DFC38C] tracking-wide mb-2">
              Client Feedback · Google Listing &amp; Direct Reviews
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
              Read Verified Google Reviews or Share Your Experience.
            </h2>
            {averageRating ? (
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
                <div className="inline-flex items-center gap-2">
                  <span className="font-serif text-2xl font-bold text-white tabular-nums">
                    {averageRating}
                  </span>
                  <span
                    className="inline-flex items-center gap-0.5 text-[#FBBF24]"
                    aria-label={`Average website rating ${averageRating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((n) => {
                      const filled = n <= Math.round(Number(averageRating));
                      return (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            filled
                              ? 'fill-[#FBBF24] text-[#FBBF24]'
                              : 'text-slate-600'
                          }`}
                          aria-hidden="true"
                        />
                      );
                    })}
                  </span>
                </div>
                <span aria-hidden="true" className="text-sky-400/40">·</span>
                <span className="tabular-nums">
                  {websiteReviews.length} website{' '}
                  {websiteReviews.length === 1 ? 'review' : 'reviews'} submitted
                </span>
              </div>
            ) : (
              <p className="mt-3 text-base text-slate-300 leading-relaxed">
                Check verified client feedback on our Google Business Profile or leave a
                direct review right here after your serve is completed.
              </p>
            )}
          </div>

          {/* Actions: Leave a Website Review + Google Listing Review */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => {
                setShowForm((prev) => !prev);
                setFormError(null);
                setSubmittedNotice(null);
              }}
              aria-expanded={showForm}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap"
            >
              <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
              <span>{showForm ? 'Close Review Form' : 'Leave a Review Here'}</span>
            </button>

            <a
              href={BUSINESS_INFO.googleReviewSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-md whitespace-nowrap"
            >
              <span>View / Review on Google</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#DFC38C]" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* Success confirmation banner */}
        {submittedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mb-8 px-5 py-3.5 rounded-lg bg-emerald-950/60 border border-emerald-400/40 text-emerald-100 text-sm flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" aria-hidden="true" />
            <span>{submittedNotice}</span>
          </div>
        )}

        {/* Inline Website Review Submission Form */}
        {showForm && (
          <div className="mb-10 gloss-surface-featured rounded-xl p-6 sm:p-8">
            <div className="pb-5 border-b border-sky-300/20">
              <h3 className="font-serif text-xl font-bold text-white">
                Leave a Client Review for Christopher Mowry
              </h3>
              <p className="mt-1 text-sm text-slate-300">
                Share real feedback on communication, turnaround speed, or court-ready
                documentation.
              </p>
            </div>

            {formError && (
              <div
                role="alert"
                className="mt-5 px-4 py-3 rounded-md bg-rose-950/70 border border-rose-400/45 text-rose-100 text-sm flex items-center gap-2"
              >
                <AlertCircle className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmitReview} noValidate className="mt-6 space-y-5">
              {/* Interactive Star Rating Selector */}
              <div>
                <span className="block text-sm font-medium text-slate-200 mb-2">
                  Overall Rating <span className="text-rose-400">*</span>
                </span>
                <div className="flex flex-wrap items-center gap-4">
                  <div
                    role="radiogroup"
                    aria-label="Star rating"
                    className="inline-flex items-center gap-1"
                  >
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const active = starValue <= displayedRating;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          role="radio"
                          aria-checked={rating === starValue}
                          aria-label={RATING_LABELS[starValue]}
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="p-1.5 rounded focus-visible:outline-2 focus-visible:outline-sky-400 transition-transform hover:scale-110"
                        >
                          <Star
                            className={`w-6 h-6 transition-colors ${
                              active
                                ? 'fill-[#FBBF24] text-[#FBBF24]'
                                : 'text-slate-500'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <span className="text-xs font-medium text-[#DFC38C] tabular-nums">
                    {RATING_LABELS[displayedRating]}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                <div>
                  <label
                    htmlFor="review-author"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Your Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    id="review-author"
                    type="text"
                    required
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="Your name"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-role"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Firm, Role, or Town{' '}
                    <span className="text-slate-400 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="review-role"
                    type="text"
                    value={roleOrLocation}
                    onChange={(e) => setRoleOrLocation(e.target.value)}
                    placeholder="e.g. Paralegal · Saco, ME"
                    className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-service"
                    className="block text-sm font-medium text-slate-200 mb-1.5"
                  >
                    Service Used
                  </label>
                  <select
                    id="review-service"
                    value={serviceUsed}
                    onChange={(e) => setServiceUsed(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                  >
                    {SERVICE_TIERS.map((t) => (
                      <option key={t.id} value={t.name} className="bg-[#08162B] text-white">
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-sm font-medium text-slate-200 mb-1.5"
                >
                  Your Review <span className="text-rose-400">*</span>
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share how turnaround speed, communication, or proof of service went..."
                  className="w-full px-3.5 py-2.5 text-sm rounded-md gloss-input"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap"
                >
                  Post Review
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Genuine Reviews Display: Google Listing Card + User-Submitted Website Reviews */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Google Business Profile Card */}
          <div className="lg:col-span-5 gloss-surface rounded-xl p-6 sm:p-7 flex flex-col justify-between">
            <div>
              <p className="text-xs font-semibold text-[#DFC38C] mb-2">
                Verified Google Business Profile
              </p>
              <h3 className="font-serif text-xl font-bold text-white">
                See Live Reviews on Google
              </h3>
              <p className="mt-3 text-sm text-slate-300 leading-relaxed">
                We only publish authentic client feedback—never placeholder testimonials.
                Visit our Google listing to read verified client reviews or post your own
                rating directly on Google.
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-sky-300/15 flex flex-wrap items-center gap-3">
              <a
                href={BUSINESS_INFO.googleReviewSearchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-sky-100 gloss-btn-secondary rounded-md whitespace-nowrap"
              >
                <span>Open Google Listing</span>
                <ExternalLink className="w-4 h-4 text-[#DFC38C]" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Real Website Reviews Column */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {websiteReviews.length === 0 ? (
              <div className="flex-1 gloss-surface rounded-xl p-7 sm:p-8 flex flex-col justify-center">
                <p className="font-serif text-xl font-bold text-white">
                  Be the First to Leave a Website Review
                </p>
                <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-lg">
                  Recently used {BUSINESS_INFO.owner} for process serving in Southern Maine
                  or Seacoast New Hampshire? Leave your review directly on this page so
                  attorneys and clients know what to expect.
                </p>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => setShowForm(true)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white gloss-btn-primary rounded-md whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-4 h-4" aria-hidden="true" />
                    <span>Write a Review</span>
                  </button>
                </div>
              </div>
            ) : (
              websiteReviews.map((review) => (
                <article
                  key={review.id}
                  className="gloss-surface rounded-xl p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                      <div
                        className="inline-flex items-center gap-0.5 text-[#FBBF24]"
                        aria-label={`${review.rating} out of 5 stars`}
                      >
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            className={`w-4 h-4 ${
                              n <= review.rating
                                ? 'fill-[#FBBF24] text-[#FBBF24]'
                                : 'text-slate-600'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-300">
                        <span className="font-medium text-sky-300">{review.source}</span>
                        <span aria-hidden="true" className="text-slate-600">·</span>
                        <span>{review.dateLabel}</span>
                        {review.userSubmitted && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUserReview(review.id)}
                            aria-label={`Remove review from ${review.author}`}
                            className="ml-1 p-1 text-slate-400 hover:text-rose-300 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed">
                      &ldquo;{review.comment}&rdquo;
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-sky-300/15 flex flex-wrap items-baseline justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-white">{review.author}</p>
                      <p className="text-xs text-slate-300 mt-0.5">{review.roleOrLocation}</p>
                    </div>
                    <p className="text-xs font-medium text-[#DFC38C]">{review.serviceUsed}</p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
