export interface NamingSuggestion {
  id: string;
  label: string;
  filename: string;
  explanation: string;
  recommended?: boolean;
}

export interface NamingExample {
  bad: string;
  good: string;
  reason: string;
}

export const DOC_TYPE_OPTIONS = [
  { key: 'AADHAAR', label: 'Aadhaar' },
  { key: 'PAN', label: 'PAN' },
  { key: 'VOTER_ID', label: 'Voter ID' },
  { key: 'PASSPORT', label: 'Passport' },
  { key: 'DRIVING_LICENCE', label: 'Driving Licence' },
  { key: 'GOV_DOC', label: 'Other' },
] as const;

export const NAMING_EXAMPLES: NamingExample[] = [
  {
    bad: 'IMG_20261224_001 (1).jpg',
    good: 'GOV_AADHAAR_Arjun_Sharma_2026.pdf',
    reason: 'Replaces generic camera names and parentheses with clear document type, owner, and year.',
  },
  {
    bad: 'my pan card final NEW!!.pdf',
    good: '2026-12-24_pan-card_arjun-sharma.pdf',
    reason: 'Removes spaces and punctuation that can fail government portal uploads, while sorting by date.',
  },
  {
    bad: 'dl front back.png',
    good: 'driving-licence-arjun-sharma-2026.png',
    reason: 'Uses lowercase kebab-case so web portals and email attachments preserve the exact filename.',
  },
];

function sanitizeSegment(raw: string, separator: '_' | '-'): string {
  return raw
    .trim()
    .replace(/[^a-zA-Z0-9\s]+/g, ' ')
    .trim()
    .replace(/\s+/g, separator);
}

export function generateStandardizedNames(params: {
  rawName: string;
  docType: string;
  ownerName: string;
  year: string;
  extension?: string;
}): NamingSuggestion[] {
  const ext = (params.extension || 'pdf').replace(/^\./, '').toLowerCase();
  const cleanTitle = sanitizeSegment(params.rawName || 'Document', '_') || 'Document';
  const cleanTitleKebab = sanitizeSegment(params.rawName || 'document', '-').toLowerCase() || 'document';
  const ownerTitle = sanitizeSegment(params.ownerName || 'Citizen', '_');
  const ownerKebab = sanitizeSegment(params.ownerName || 'citizen', '-').toLowerCase();
  const year = (params.year || String(new Date().getFullYear())).replace(/[^0-9]/g, '').slice(0, 4) || '2026';
  const today = new Date().toISOString().slice(0, 10);
  const typeUpper = params.docType.toUpperCase();
  const typeKebab = params.docType.toLowerCase().replace(/_/g, '-');

  return [
    {
      id: 'official',
      label: 'Official Portal Standard',
      recommended: true,
      filename: `GOV_${typeUpper}_${cleanTitle}_${ownerTitle}_${year}.${ext}`,
      explanation:
        'Best for official government portals. Groups files by agency prefix, document type, citizen name, and year.',
    },
    {
      id: 'date-stamped',
      label: 'Chronological Date-Stamped',
      filename: `${today}_${typeKebab}-${cleanTitleKebab}_${ownerKebab}.${ext}`,
      explanation:
        'Starts with ISO date (YYYY-MM-DD) so tax receipts, renewals, and certificates sort chronologically.',
    },
    {
      id: 'kebab-safe',
      label: 'Web & Upload Safe (Kebab-Case)',
      filename: `${typeKebab}-${cleanTitleKebab}-${ownerKebab}-${year}.${ext}`,
      explanation:
        'All-lowercase with hyphens only—prevents encoding errors or rejected uploads on strict portals.',
    },
    {
      id: 'kyc-compact',
      label: 'Compact KYC Verification',
      filename: `VERIFIED_${typeUpper}_${ownerTitle.toUpperCase()}_${year}.${ext}`,
      explanation:
        'Short, high-clarity label designed for bank KYC, DigiLocker backups, and quick reviewer scanning.',
    },
  ];
}
