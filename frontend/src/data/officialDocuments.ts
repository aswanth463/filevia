import { Ionicons } from '@expo/vector-icons';

export interface OfficialDocumentGuide {
  slug: string;
  name: string;
  shortName: string;
  category: string;
  authority: string;
  referenceCode: string;
  officialUrl: string;
  description: string;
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
