import { Ionicons } from '@expo/vector-icons';

export interface VerifiedLink {
  label: string;
  url: string;
  badge: string;
}

export interface OfficialDocumentGuide {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  authority: string;
  referenceCode: string;
  officialUrl: string;
  description: string;
  purpose: string;
  commonUses: string[];
  namingExamples: string[];
  namingGuidance: string[];
  verifiedLinks: VerifiedLink[];
  processingTime: string;
  fee: string;
  icon: keyof typeof Ionicons.glyphMap;
  requiredDocs: string[];
  highlights: string[];
}

export const OFFICIAL_DOCUMENTS: OfficialDocumentGuide[] = [
  {
    slug: 'aadhaar',
    name: 'Aadhaar Card',
    shortName: 'Aadhaar',
    category: 'Identity & Biometrics',
    authority: 'Unique Identification Authority of India (UIDAI)',
    referenceCode: 'UIDAI · e-Aadhaar / Enrolment Form',
    officialUrl: 'https://myaadhaar.uidai.gov.in',
    description:
      '12-digit unique biometric and demographic identity number issued to residents of India for identity verification and direct benefit transfers.',
    purpose:
      'Serves as the primary proof of identity and residence across public welfare schemes, banking, telecom, and digital authentication.',
    commonUses: [
      'Bank account opening & instant e-KYC verification',
      'Linking with PAN for Income Tax e-filing',
      'Mobile SIM activation and DigiLocker access',
      'Receiving Direct Benefit Transfer (DBT) government subsidies',
    ],
    namingExamples: [
      'GOV_AADHAAR_Citizen_Name_2026.pdf',
      '2026-12-24_masked-e-aadhaar_citizen.pdf',
    ],
    namingGuidance: [
      'Label masked copies clearly with "masked" when sharing for non-banking KYC.',
      'Use underscores or hyphens instead of spaces so government portals accept the upload.',
      'Keep PDFs unlocked or note the 8-character e-Aadhaar password separately—never in the filename.',
    ],
    verifiedLinks: [
      { label: 'myAadhaar Self-Service Portal', url: 'https://myaadhaar.uidai.gov.in', badge: 'Official UIDAI' },
      { label: 'UIDAI Main Portal', url: 'https://uidai.gov.in', badge: 'Verified .gov.in' },
    ],
    processingTime: '7–15 Days',
    fee: 'Free (Updates ₹50)',
    icon: 'finger-print-outline',
    requiredDocs: [
      'Proof of Identity (Passport, PAN, or Voter ID)',
      'Proof of Address (Utility bill, Bank statement, or Rent agreement)',
      'Date of Birth Proof (Birth Certificate or Matriculation certificate)',
    ],
    highlights: [
      'Download password-protected e-Aadhaar PDF anytime',
      'Update address online with valid supporting proof',
      'Lock/unlock biometrics for enhanced security',
    ],
  },
  {
    slug: 'pan',
    name: 'PAN Card',
    shortName: 'PAN',
    category: 'Tax & Finance',
    authority: 'Income Tax Department (Protean / UTIITSL)',
    referenceCode: 'Form 49A · Instant e-PAN',
    officialUrl: 'https://www.incometax.gov.in',
    description:
      '10-character alphanumeric Permanent Account Number mandatory for income tax filing, banking, investments, and high-value financial transactions.',
    purpose:
      'Links all financial, tax, and investment records of an individual or entity to the Income Tax Department.',
    commonUses: [
      'Filing annual Income Tax Returns (ITR)',
      'Opening demat, mutual fund, and high-value bank accounts',
      'Property purchases, vehicle transactions, and TDS deductions',
      'Business registration and GST compliance',
    ],
    namingExamples: [
      'GOV_PAN_Citizen_Name_2026.pdf',
      '2026-12-24_instant-e-pan_citizen.pdf',
    ],
    namingGuidance: [
      'Avoid putting your 10-digit PAN number directly in shared filenames.',
      'Use ".pdf" for digitally signed e-PAN downloads from the Income Tax portal.',
      'Include the year of issue or reprint for easier tax-folder sorting.',
    ],
    verifiedLinks: [
      { label: 'Income Tax e-Filing Portal', url: 'https://www.incometax.gov.in', badge: 'Official Tax' },
      { label: 'Protean (NSDL) PAN Services', url: 'https://www.onlineservices.nsdl.com', badge: 'Authorized' },
    ],
    processingTime: 'Instant e-PAN / 10 Days Physical',
    fee: '₹107 (e-PAN Free)',
    icon: 'card-outline',
    requiredDocs: [
      'Aadhaar Card for instant e-KYC verification',
      'Two recent passport-size photographs (physical form)',
      'Proof of Address and Date of Birth',
    ],
    highlights: [
      'Instant Aadhaar-based e-PAN generation',
      'Mandatory link with Aadhaar for active tax status',
      'Digital PAN accepted across banks and portals',
    ],
  },
  {
    slug: 'voter-id',
    name: 'Voter ID (EPIC)',
    shortName: 'Voter ID',
    category: 'Electoral & Civic',
    authority: 'Election Commission of India (ECI)',
    referenceCode: 'NVSP · Form 6 / e-EPIC',
    officialUrl: 'https://voters.eci.gov.in',
    description:
      'Electors Photo Identity Card issued to eligible citizens aged 18+ for participating in national, state, and local elections.',
    purpose:
      'Establishes electoral eligibility in a parliamentary/assembly constituency and acts as a recognized government photo ID.',
    commonUses: [
      'Casting votes in Lok Sabha, Vidhan Sabha, and local elections',
      'Secondary proof of identity and address for passport/banking',
      'Verifying polling booth and electoral roll inclusion',
    ],
    namingExamples: [
      'GOV_VOTER_ID_Citizen_Name_2026.pdf',
      '2026-12-24_e-epic-card_citizen.pdf',
    ],
    namingGuidance: [
      'Include "e-EPIC" for digital downloads from the Election Commission portal.',
      'If scanning a physical card, combine front and back into one PDF.',
      'Keep filenames lowercase or underscored with no brackets.',
    ],
    verifiedLinks: [
      { label: 'Voters’ Service Portal (ECI)', url: 'https://voters.eci.gov.in', badge: 'Official ECI' },
      { label: 'Election Commission of India', url: 'https://eci.gov.in', badge: 'Verified .gov.in' },
    ],
    processingTime: '15–30 Days',
    fee: 'Free',
    icon: 'checkbox-outline',
    requiredDocs: [
      'Age Proof (Birth Certificate, Aadhaar, or Class 10 marksheet)',
      'Address Proof of current constituency',
      'Passport-size colour photograph',
    ],
    highlights: [
      'Download digital e-EPIC card from Voters Service Portal',
      'Track constituency polling booth and electoral roll status',
      'Transfer constituency online via Form 8',
    ],
  },
  {
    slug: 'passport',
    name: 'Indian Passport',
    shortName: 'Passport',
    category: 'Travel & Citizenship',
    authority: 'Ministry of External Affairs (Passport Seva)',
    referenceCode: 'Passport Seva · Form No. 1',
    officialUrl: 'https://www.passportindia.gov.in',
    description:
      'Official international travel document certifying the holder’s identity and Indian citizenship for global travel and consular services.',
    purpose:
      'Enables international travel, visa applications, and serves as the highest-tier proof of citizenship and address.',
    commonUses: [
      'International travel, visa applications, and immigration clearance',
      'Primary citizenship & identity proof for overseas employment/study',
      'High-trust KYC for banking and government clearances',
    ],
    namingExamples: [
      'GOV_PASSPORT_Citizen_Name_2026.pdf',
      '2026-12-24_passport-front-back_citizen.pdf',
    ],
    namingGuidance: [
      'Scan both the bio-data page (front) and address page (last) into a single PDF.',
      'Include the expiry or issue year (e.g., 2026) when archiving renewals.',
      'Never include your passport number in public or shared filenames.',
    ],
    verifiedLinks: [
      { label: 'Passport Seva Portal (MEA)', url: 'https://www.passportindia.gov.in', badge: 'Official MEA' },
      { label: 'mPassport Seva / Consular Info', url: 'https://portal2.passportindia.gov.in', badge: 'Verified .gov.in' },
    ],
    processingTime: '7–14 Days (Tatkaal: 1–3 Days)',
    fee: '₹1,500 (36 pages)',
    icon: 'airplane-outline',
    requiredDocs: [
      'Proof of Present Address (Aadhaar, Utility bill, or Bank passbook)',
      'Proof of Date of Birth (Birth Certificate or PAN/Aadhaar)',
      'Old Passport (for renewal or re-issue)',
    ],
    highlights: [
      'Book Passport Seva Kendra (PSK) appointments online',
      'Normal and Tatkaal processing tracks available',
      'Real-time police verification status tracking',
    ],
  },
  {
    slug: 'driving-licence',
    name: 'Driving Licence',
    shortName: 'Driving Licence',
    category: 'Transport & Motor',
    authority: 'Ministry of Road Transport & Highways (Parivahan)',
    referenceCode: 'Sarathi Parivahan · Form 2 / Form 4',
    officialUrl: 'https://parivahan.gov.in',
    description:
      'Official motor vehicle authorization issued by Regional Transport Offices (RTOs) permitting legal driving across India.',
    purpose:
      'Certifies authorization to drive specific vehicle classes (MCWG, LMV, Transport) and serves as valid photo ID.',
    commonUses: [
      'Legal authorization to drive two-wheelers and four-wheelers',
      'Traffic police verification via DigiLocker or mParivahan',
      'Vehicle insurance claims and car rental verification',
    ],
    namingExamples: [
      'GOV_DRIVING_LICENCE_Citizen_Name_2026.pdf',
      '2026-12-24_dl-lmv-mcwg_citizen.pdf',
    ],
    namingGuidance: [
      'Include vehicle class (e.g., LMV or MCWG) if storing multiple licences.',
      'Combine front and back smart-card scans into one clear PDF.',
      'Add renewal year so expiring licences are easy to spot.',
    ],
    verifiedLinks: [
      { label: 'Parivahan Sewa Portal', url: 'https://parivahan.gov.in', badge: 'Official MoRTH' },
      { label: 'Sarathi Driving Licence Services', url: 'https://sarathi.parivahan.gov.in', badge: 'Verified .gov.in' },
    ],
    processingTime: '7–14 Days after Driving Test',
    fee: '₹200–₹700 (by vehicle class)',
    icon: 'car-sport-outline',
    requiredDocs: [
      'Learner’s Licence (held for at least 30 days)',
      'Age & Address Proof (Aadhaar, Passport, or Voter ID)',
      'Medical Certificate Form 1A (if applicable)',
    ],
    highlights: [
      'Apply for Learner’s Licence and slot booking online',
      'Digital DL valid nationwide via DigiLocker / mParivahan',
      'Renew or request duplicate DL without visiting RTO',
    ],
  },
];
