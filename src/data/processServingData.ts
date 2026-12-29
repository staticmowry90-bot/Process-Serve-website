export type ProcessTierId = 'standard' | 'rush' | 'same-day';

export type UiddaOptionId =
  | 'uidda-domestication'
  | 'uidda-all-in-one'
  | 'uidda-all-in-one-rush'
  | 'uidda-all-in-one-same-day';

export type ServiceOptionId = ProcessTierId | UiddaOptionId;

export interface ServiceTier {
  id: ProcessTierId;
  name: string;
  price: number;
  priceLabel: string;
  turnaround: string;
  attempts: string;
  highlight?: string;
  description: string;
  deliverables: string[];
}

export interface IntakeServiceOption {
  id: ServiceOptionId;
  group: 'process-serving' | 'uidda';
  name: string;
  priceLabel: string;
  turnaround: string;
}

export interface TownCoverage {
  town: string;
  zips: string[];
}

export interface CountyCoverage {
  id: string;
  county: string;
  state: 'Maine' | 'New Hampshire';
  stateAbbr: 'ME' | 'NH';
  coverageType: 'full' | 'selected';
  scopeNote: string;
  towns: TownCoverage[];
  additionalZips?: Record<string, string>;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ClientReview {
  id: string;
  author: string;
  roleOrLocation: string;
  rating: number;
  serviceUsed: string;
  source: 'Google Listing' | 'Website';
  dateLabel: string;
  comment: string;
  userSubmitted?: boolean;
}

export const NAV_LINKS = [
  { label: 'Services', footerLabel: 'Services & Proof', href: '#services' },
  { label: 'Turnaround', footerLabel: 'Turnaround & Flat Rates', href: '#turnaround' },
  { label: 'UIDDA', footerLabel: 'Subpoena Domestication (UIDDA)', href: '#uidda' },
  { label: 'Coverage', footerLabel: 'Maine & NH Coverage', href: '#coverage' },
  { label: 'FAQ', footerLabel: 'FAQ', href: '#faq' },
  { label: 'Reviews', footerLabel: 'Client Reviews', href: '#reviews' },
] as const;

export const BUSINESS_INFO = {
  brandName: 'Southern Maine Process Serve',
  domain: 'SouthernMaineProcessServe.com',
  owner: 'Christopher Mowry',
  title: 'Process Server',
  assumedNameDisclosure:
    'SouthernMaineProcessServe.com is operated by Christopher Mowry.',
  callScreeningShort:
    'Note: Incoming phone calls may be answered by an AI assistant to screen out spam and scam calls—please state your name and service request.',
  callScreeningFull:
    'Call Screening Notice: Incoming phone calls may be answered by an automated AI assistant to filter out spam and scam calls. Simply state your name and process serving inquiry to be connected or receive a prompt callback.',
  regionSummary: 'Southern Maine & Seacoast New Hampshire',
  baseLocation: 'Hollis Center, ME 04042',
  radiusSummary: 'Within 1 Hour 30 Minutes of Hollis, ME',
  phoneDisplay: '207-298-4404',
  phoneHref: 'tel:+12072984404',
  email: 'staticmowry90@gmail.com',
  emailHref: 'mailto:staticmowry90@gmail.com',
  // Google Apps Script Web App URL for automatic in-page document forwarding labeled with Form ID
  directUploadEndpoint:
    'https://script.google.com/macros/s/AKfycbya6PpJ8UYvuuxnaJRxoaY5_3Js5_e8vmtsZgtimvSh2PF1C8IcTw4VX0zE8_II7ljL/exec',
  googleReviewSearchUrl:
    'https://www.google.com/maps/search/?api=1&query=Christopher+Mowry+Process+Server+Hollis+Center+ME+04042',
  assets: {
    networkMeshBg: '/src/assets/images/glossy_network_mesh_bg_1797463759780.jpg',
    cityGridBg: '/assets/aistudio/watermarked_img_5028723418852966876_8420f11b.webp',
    scalesHero: '/assets/aistudio/AI-law_01131b39.webp',
    businessCard: '/assets/aistudio/Business_card_c4ee96ea.jpg',
    legalDeskScene: '/src/assets/images/legal_service_desk_scene_1797463761590.jpg',
    serviceAreasPdf: '/assets/aistudio/Service_areas_3b0da983.pdf',
  },
} as const;

export const EVERY_SERVICE_INCLUDES = [
  'GPS-stamped attempt log with exact date, time, and coordinates',
  'Time-stamped photo documentation on every attempt (body-cam available by request)',
  'Typed Return of Service / Affidavit emailed the same day',
  'Real-time text or email status updates after each attempt',
  'Notarized affidavit provided whenever required by the issuing court',
] as const;

export const WHY_FIRMS_SWITCH = [
  {
    number: '01.',
    title: 'Direct Contact — Never a Dispatch Call Center',
    detail:
      'Speak and text directly with Christopher Mowry from intake through final affidavit delivery. Questions on urgent court dates are answered immediately by the server in the field.',
  },
  {
    number: '02.',
    title: 'Documentation That Defeats Evasion Claims',
    detail:
      'Every attempt is backed by GPS coordinates and time-stamped photography—with body-cam recording available by request—so opposing counsel cannot credibly challenge service in court.',
  },
  {
    number: '03.',
    title: 'Same-Day Affidavit Turnaround',
    detail:
      'Your typed proof of service is prepared and emailed the same day service is completed so your paralegals can file promptly without chasing paperwork.',
  },
  {
    number: '04.',
    title: 'Flat-Rate Pricing with Zero Mileage Fees',
    detail:
      'One transparent flat rate covers any address inside our 1 hour 30 minute coverage zone across Maine and New Hampshire—with no mileage surcharges or surprise add-ons.',
  },
] as const;

export const DOCUMENTS_SERVED = [
  'Summons & Complaints',
  'Civil & Trial Subpoenas',
  'Out-of-State Subpoena Domestication (UIDDA)',
  'Eviction & Forcible Entry / Detainer Notices',
  'Divorce, Custody & Family Law Filings',
  'Small Claims & Debt Collection Papers',
  'Protection, Restraining & Court Orders',
  'Writs, Motions & Notices to Quit',
  'Out-of-State Civil Process for ME & NH',
] as const;

export const SERVICE_TIERS: ServiceTier[] = [
  {
    id: 'standard',
    name: 'Standard Service',
    price: 100,
    priceLabel: '$100 Flat',
    turnaround: 'First Attempt Within the First 5 Days',
    attempts: '3 Diligent Attempts',
    highlight: 'Most Common',
    description:
      'Reliable multi-window service across morning, afternoon, and evening hours with zero mileage surcharges anywhere in our coverage area.',
    deliverables: [
      'First attempt within the first 5 days (3 diligent attempts)',
      'GPS-stamped log + photo proof (body-cam by request)',
      'Typed affidavit emailed same day',
      'Text or email update after every attempt',
    ],
  },
  {
    id: 'rush',
    name: 'Rush Service',
    price: 150,
    priceLabel: '$150 Flat',
    turnaround: '24–48 Hours',
    attempts: 'Priority Dispatch',
    description:
      'Expedited routing for approaching hearing dates, statutory deadlines, and time-sensitive witness subpoenas.',
    deliverables: [
      'Priority service within 24–48 hours',
      'GPS-stamped log + photo proof (body-cam by request)',
      'Same-day typed affidavit return on completion',
      'Direct status alerts to attorney or paralegal',
    ],
  },
  {
    id: 'same-day',
    name: 'Same-Day / Emergency',
    price: 200,
    priceLabel: '$200 Flat',
    turnaround: 'Same Day',
    attempts: 'Immediate Field Action',
    description:
      'Dedicated urgent deployment for emergency motions, immediate court deadlines, and short-notice appearances.',
    deliverables: [
      'Immediate same-day field dispatch',
      'GPS-stamped log + photo proof (body-cam by request)',
      'Expedited affidavit delivery upon completion',
      'Notarization coordinated if required',
    ],
  },
];

export const UIDDA_SERVICE_OPTIONS: IntakeServiceOption[] = [
  {
    id: 'uidda-domestication',
    group: 'uidda',
    name: 'UIDDA Domestication Only',
    priceLabel: '$175 Flat',
    turnaround: '1–3 Bus. Days Clerk Filing & Issuance after signed CV-267',
  },
  {
    id: 'uidda-all-in-one',
    group: 'uidda',
    name: 'UIDDA All-in-One: Domesticate & Serve',
    priceLabel: '$250 Flat (Save $25)',
    turnaround: '1–3 Bus. Days Filing + Standard Service (first attempt within 5 days)',
  },
  {
    id: 'uidda-all-in-one-rush',
    group: 'uidda',
    name: 'UIDDA All-in-One + Rush Service',
    priceLabel: '$300 Total',
    turnaround: '1–3 Bus. Days Filing + 24–48 Hr Rush Service upon issuance',
  },
  {
    id: 'uidda-all-in-one-same-day',
    group: 'uidda',
    name: 'UIDDA All-in-One + Same-Day Service',
    priceLabel: '$350 Total',
    turnaround: '1–3 Bus. Days Filing + Same-Day Service upon issuance',
  },
];

export const ALL_SERVICE_OPTIONS: IntakeServiceOption[] = [
  ...SERVICE_TIERS.map((tier) => ({
    id: tier.id as ServiceOptionId,
    group: 'process-serving' as const,
    name: tier.name,
    priceLabel: tier.priceLabel,
    turnaround: tier.turnaround,
  })),
  ...UIDDA_SERVICE_OPTIONS,
];

// Full-county lookup dictionaries for York County & Cumberland County, Maine
// (matching "All of Cumberland and York county" in Service_areas_3b0da983.pdf)
const YORK_COUNTY_ZIPS: Record<string, string> = {
  '03901': 'Berwick',
  '03902': 'Cape Neddick',
  '03903': 'Eliot',
  '03904': 'Kittery',
  '03905': 'Kittery Point',
  '03906': 'North Berwick',
  '03907': 'Ogunquit',
  '03908': 'South Berwick',
  '03909': 'York',
  '03910': 'York Beach',
  '03911': 'York Harbor',
  '04001': 'Acton',
  '04002': 'Alfred',
  '04004': 'Bar Mills',
  '04005': 'Biddeford',
  '04006': 'Biddeford Pool',
  '04007': 'Biddeford',
  '04014': 'Cape Porpoise',
  '04020': 'Cornish',
  '04027': 'East Lebanon / Lebanon',
  '04030': 'East Waterboro',
  '04042': 'Hollis Center (Home Base)',
  '04043': 'Kennebunk',
  '04046': 'Kennebunkport',
  '04047': 'Parsonsfield / Kezar Falls',
  '04048': 'Limerick',
  '04049': 'Limington',
  '04054': 'Moody',
  '04056': 'Newfield',
  '04061': 'North Waterboro',
  '04063': 'Ocean Park',
  '04064': 'Old Orchard Beach',
  '04072': 'Saco',
  '04073': 'Sanford',
  '04076': 'Shapleigh',
  '04083': 'Springvale',
  '04087': 'Waterboro',
  '04090': 'Wells',
  '04093': 'Buxton',
  '04094': 'West Kennebunk',
  '04095': 'West Newfield',
};

const CUMBERLAND_COUNTY_ZIPS: Record<string, string> = {
  '04003': 'Bailey Island',
  '04009': 'Bridgton',
  '04011': 'Brunswick',
  '04015': 'Casco',
  '04017': 'Chebeague Island',
  '04019': 'Cliff Island',
  '04021': 'Cumberland Center',
  '04024': 'East Baldwin',
  '04029': 'Sebago',
  '04032': 'Freeport',
  '04038': 'Gorham',
  '04039': 'Gray',
  '04040': 'Harrison',
  '04050': 'Long Island',
  '04055': 'Naples',
  '04057': 'North Bridgton',
  '04062': 'Windham',
  '04066': 'Orrs Island',
  '04069': 'Pownal',
  '04071': 'Raymond',
  '04074': 'Scarborough',
  '04075': 'South Casco',
  '04077': 'South Freeport',
  '04078': 'South Harpswell',
  '04079': 'Harpswell',
  '04082': 'South Windham',
  '04084': 'Standish',
  '04085': 'Steep Falls',
  '04091': 'West Baldwin',
  '04092': 'Westbrook',
  '04096': 'Yarmouth',
  '04097': 'North Yarmouth',
  '04098': 'Westbrook',
  '04101': 'Portland',
  '04102': 'Portland',
  '04103': 'Portland',
  '04104': 'Portland',
  '04105': 'Falmouth',
  '04106': 'South Portland',
  '04107': 'Cape Elizabeth',
  '04108': 'Peaks Island',
  '04109': 'Portland',
  '04110': 'Cumberland Foreside',
  '04112': 'Portland',
  '04116': 'South Portland',
  '04122': 'Portland',
  '04123': 'Portland',
  '04124': 'Portland',
  '04260': 'New Gloucester',
};

export const COVERAGE_COUNTIES: CountyCoverage[] = [
  {
    id: 'york-me',
    county: 'York County',
    state: 'Maine',
    stateAbbr: 'ME',
    coverageType: 'full',
    scopeNote: 'All of York County covered (Home Base: Hollis Center, 04042)',
    towns: [
      { town: 'Hollis Center (Home Base)', zips: ['04042'] },
      { town: 'Biddeford / Saco', zips: ['04005', '04072'] },
      { town: 'Sanford / Springvale', zips: ['04073', '04083'] },
      { town: 'Kennebunk / Kennebunkport', zips: ['04043', '04046'] },
      { town: 'Kittery / Eliot / York', zips: ['03904', '03903', '03909'] },
      { town: 'Wells / Ogunquit / Berwick', zips: ['04090', '03907', '03901'] },
      { town: 'Buxton / Waterboro / Alfred', zips: ['04093', '04087', '04002'] },
      { town: 'Old Orchard Beach / Limerick', zips: ['04064', '04048'] },
    ],
    additionalZips: YORK_COUNTY_ZIPS,
  },
  {
    id: 'cumberland-me',
    county: 'Cumberland County',
    state: 'Maine',
    stateAbbr: 'ME',
    coverageType: 'full',
    scopeNote: 'All of Cumberland County covered — Greater Portland through Bridgton & Brunswick',
    towns: [
      { town: 'Portland', zips: ['04101', '04102', '04103', '04104'] },
      { town: 'South Portland / Cape Elizabeth', zips: ['04106', '04107'] },
      { town: 'Westbrook / Gorham', zips: ['04092', '04038'] },
      { town: 'Scarborough / Falmouth', zips: ['04074', '04105'] },
      { town: 'Windham / Standish / Gray', zips: ['04062', '04084', '04039'] },
      { town: 'Brunswick / Freeport / Yarmouth', zips: ['04011', '04032', '04096'] },
      { town: 'Bridgton / Naples / Raymond', zips: ['04009', '04055', '04071'] },
      { town: 'Cumberland / New Gloucester', zips: ['04021', '04260'] },
    ],
    additionalZips: CUMBERLAND_COUNTY_ZIPS,
  },
  {
    id: 'oxford-me',
    county: 'Oxford County',
    state: 'Maine',
    stateAbbr: 'ME',
    coverageType: 'selected',
    scopeNote: 'Southern & central Oxford County within 1 hr 30 min of Hollis, ME',
    towns: [
      { town: 'Porter', zips: ['04068'] },
      { town: 'Hiram', zips: ['04041'] },
      { town: 'Brownfield', zips: ['04010'] },
      { town: 'Denmark', zips: ['04022'] },
      { town: 'Fryeburg / Stow', zips: ['04037'] },
      { town: 'Lovell / Center Lovell', zips: ['04051', '04016'] },
      { town: 'Sweden', zips: ['04040'] },
      { town: 'Waterford / South Waterford', zips: ['04088', '04081'] },
      { town: 'Oxford / Otisfield', zips: ['04270'] },
      { town: 'Norway', zips: ['04268'] },
      { town: 'South Paris / Paris', zips: ['04281', '04271'] },
      { town: 'Hebron', zips: ['04238'] },
      { town: 'Buckfield / Hartford', zips: ['04220'] },
      { town: 'West Paris', zips: ['04289'] },
      { town: 'Sumner / East Sumner', zips: ['04292'] },
    ],
  },
  {
    id: 'androscoggin-me',
    county: 'Androscoggin County',
    state: 'Maine',
    stateAbbr: 'ME',
    coverageType: 'selected',
    scopeNote: '11 municipalities covered at flat rate with no mileage fees',
    towns: [
      { town: 'Durham', zips: ['04222'] },
      { town: 'Greene', zips: ['04236'] },
      { town: 'Lisbon', zips: ['04250'] },
      { town: 'Lisbon Falls', zips: ['04252'] },
      { town: 'Lisbon Center', zips: ['04253'] },
      { town: 'Mechanic Falls', zips: ['04256'] },
      { town: 'Minot', zips: ['04258'] },
      { town: 'Leeds', zips: ['04263'] },
      { town: 'Poland', zips: ['04274'] },
      { town: 'Sabattus', zips: ['04280'] },
      { town: 'Turner', zips: ['04282'] },
    ],
  },
  {
    id: 'strafford-nh',
    county: 'Strafford County',
    state: 'New Hampshire',
    stateAbbr: 'NH',
    coverageType: 'selected',
    scopeNote: 'Seacoast & Tri-City New Hampshire coverage',
    towns: [
      { town: 'Dover', zips: ['03820'] },
      { town: 'Somersworth', zips: ['03878'] },
      { town: 'Rochester', zips: ['03867', '03866', '03868', '03839'] },
      { town: 'Barrington', zips: ['03825'] },
      { town: 'Durham', zips: ['03824'] },
      { town: 'Madbury', zips: ['03823'] },
      { town: 'Lee', zips: ['03861'] },
      { town: 'Rollinsford', zips: ['03844'] },
      { town: 'Milton', zips: ['03851'] },
      { town: 'Farmington', zips: ['03835'] },
      { town: 'New Durham', zips: ['03855'] },
      { town: 'Strafford', zips: ['03884'] },
    ],
  },
  {
    id: 'rockingham-nh',
    county: 'Rockingham County',
    state: 'New Hampshire',
    stateAbbr: 'NH',
    coverageType: 'selected',
    scopeNote: 'Portsmouth, Exeter, Hampton & Seacoast corridor',
    towns: [
      { town: 'Portsmouth', zips: ['03801', '03802', '03803', '03804'] },
      { town: 'Newington', zips: ['03870'] },
      { town: 'Greenland', zips: ['03840'] },
      { town: 'Stratham', zips: ['03885'] },
      { town: 'Newmarket', zips: ['03857'] },
      { town: 'Exeter / Brentwood', zips: ['03833'] },
      { town: 'Epping', zips: ['03042'] },
      { town: 'Hampton', zips: ['03842', '03843'] },
      { town: 'North Hampton', zips: ['03862'] },
      { town: 'Rye', zips: ['03870'] },
      { town: 'Kingston', zips: ['03848'] },
    ],
  },
  {
    id: 'carroll-nh',
    county: 'Carroll County',
    state: 'New Hampshire',
    stateAbbr: 'NH',
    coverageType: 'selected',
    scopeNote: 'Southern Edge Only — within 1 hr 30 min of Hollis, ME',
    towns: [
      { town: 'Ossipee', zips: ['03864'] },
      { town: 'Center Ossipee', zips: ['03814'] },
      { town: 'Freedom', zips: ['03836'] },
      { town: 'Effingham', zips: ['03882'] },
      { town: 'Wakefield', zips: ['03872'] },
    ],
  },
];

export interface ZipLookupResult {
  found: boolean;
  query: string;
  matches: Array<{
    town: string;
    zip: string;
    county: string;
    state: 'Maine' | 'New Hampshire';
    stateAbbr: 'ME' | 'NH';
    fullCounty: boolean;
  }>;
}

export function lookupCoverage(rawQuery: string): ZipLookupResult {
  const query = rawQuery.trim();
  if (!query) {
    return { found: false, query: '', matches: [] };
  }

  const normalized = query.toLowerCase();
  const isFiveDigitZip = /^\d{5}$/.test(query);
  const matches: ZipLookupResult['matches'] = [];
  const seenKeys = new Set<string>();

  const addMatch = (
    town: string,
    zip: string,
    county: CountyCoverage
  ) => {
    const key = `${town.toLowerCase()}-${zip}-${county.id}`;
    if (!seenKeys.has(key)) {
      seenKeys.add(key);
      matches.push({
        town,
        zip,
        county: county.county,
        state: county.state,
        stateAbbr: county.stateAbbr,
        fullCounty: county.coverageType === 'full',
      });
    }
  };

  for (const county of COVERAGE_COUNTIES) {
    const coveredByFullDict = new Set<string>();

    // Search full county ZIP maps first for exact ZIP or town match
    if (county.additionalZips) {
      for (const [zip, townName] of Object.entries(county.additionalZips)) {
        coveredByFullDict.add(zip);
        if (
          (isFiveDigitZip && zip === query) ||
          (!isFiveDigitZip &&
            (zip.startsWith(query) ||
              townName.toLowerCase().includes(normalized) ||
              county.county.toLowerCase().includes(normalized)))
        ) {
          addMatch(townName, zip, county);
        }
      }
    }

    // Search listed towns & zips (skip ZIPs already represented individually in additionalZips)
    for (const entry of county.towns) {
      for (const zip of entry.zips) {
        if (coveredByFullDict.has(zip)) continue;
        if (
          (isFiveDigitZip && zip === query) ||
          (!isFiveDigitZip &&
            (zip.startsWith(query) ||
              entry.town.toLowerCase().includes(normalized) ||
              county.county.toLowerCase().includes(normalized)))
        ) {
          addMatch(entry.town, zip, county);
        }
      }
    }
  }

  return {
    found: matches.length > 0,
    query,
    matches: matches.slice(0, 12),
  };
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'mileage-fees',
    question: 'Are there any mileage fees or hidden printing surcharges?',
    answer:
      'No mileage fees apply anywhere inside the listed 1 hour 30 minute coverage zone across Maine and New Hampshire. Standard Service is $100 flat, Rush Service (24–48 hours) is $150 flat, and Same-Day / Emergency Service is $200 flat.',
  },
  {
    id: 'affidavit-turnaround',
    question: 'How quickly will I receive the signed Affidavit / Return of Service?',
    answer:
      'A typed Affidavit / Return of Service is emailed the same day service is completed along with your GPS-stamped attempt log. If your court requires a notarized original, notarization is available upon request.',
  },
  {
    id: 'body-cam-gps',
    question: 'What proof is captured to prevent claims of improper service or evasion?',
    answer:
      'Every field attempt includes GPS coordinate stamping, date/time verification, and photo documentation, with body-cam recording available by request. After each attempt, you also receive a direct text or email update detailing who was contacted or what was observed on site.',
  },
  {
    id: 'how-to-submit',
    question: 'How do I submit legal documents for service?',
    answer:
      'Complete the Document Submission form on this page to upload and forward your court documents directly online (automatically labeled with your Form ID), or email PDFs directly to staticmowry90@gmail.com. For urgent Same-Day or Emergency dispatch, call or text 207-298-4404 immediately after submitting.',
  },
  {
    id: 'notarization',
    question: 'Can you provide a notarized Affidavit / Return of Service?',
    answer:
      'Yes. Every service includes a typed Return of Service emailed the same day, and notarization is provided whenever required by the issuing court—simply check the notarization box on the intake form.',
  },
  {
    id: 'outside-area',
    question: 'What if my recipient lives just outside the listed ZIP codes?',
    answer:
      'If an address is just beyond our 1 hour 30 minute radius from Hollis Center (04042), call 207-298-4404 or include the ZIP in the form below. We will quickly confirm whether we can accommodate the serve directly or quote a clear flat rate upfront.',
  },
  {
    id: 'attempt-schedule',
    question: 'When are Standard Service attempts made?',
    answer:
      'Standard Service ($100 flat) includes a first attempt within the first 5 days and 3 diligent attempts, intentionally varied across morning, daytime, and evening windows to maximize personal service success—especially for individuals working standard shifts.',
  },
];
