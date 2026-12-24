import { Ionicons } from '@expo/vector-icons';

export interface GovService {
  id: string;
  title: string;
  department: string;
  description: string;
  category: 'identity' | 'tax' | 'certificates' | 'health' | 'housing' | 'transport';
  icon: keyof typeof Ionicons.glyphMap;
  processingTime: string;
  fee: string;
  requirements: string[];
  featured?: boolean;
}

export interface CitizenApplication {
  id: string;
  serviceTitle: string;
  referenceNo: string;
  submittedAt: string;
  status: 'Approved' | 'In Review' | 'Action Needed';
  department: string;
}

export const GOV_SERVICES: GovService[] = [
  {
    id: 'passport-renewal',
    title: 'Passport & National ID',
    department: 'Department of Civil Registration',
    description: 'Apply for a new citizen ID, renew an expiring passport, or update address records.',
    category: 'identity',
    icon: 'id-card-outline',
    processingTime: '5-7 Business Days',
    fee: '$35.00',
    featured: true,
    requirements: [
      'Existing National ID or Birth Certificate',
      'Recent passport-size photograph',
      'Proof of current residential address',
    ],
  },
  {
    id: 'tax-filing',
    title: 'Tax & Revenue Portal',
    department: 'Internal Revenue Authority',
    description: 'File annual income returns, download tax clearance certificates, and view receipts.',
    category: 'tax',
    icon: 'receipt-outline',
    processingTime: 'Instant Digital Receipt',
    fee: 'Free',
    featured: true,
    requirements: [
      'Taxpayer Identification Number (TIN)',
      'Annual income statement',
      'Bank account details for refunds',
    ],
  },
  {
    id: 'business-license',
    title: 'Business & Trade License',
    department: 'Ministry of Commerce',
    description: 'Register a new sole proprietorship, LLC, or renew your annual commercial permit.',
    category: 'certificates',
    icon: 'briefcase-outline',
    processingTime: '3 Business Days',
    fee: '$60.00',
    featured: true,
    requirements: [
      'Applicant National ID',
      'Business name reservation approval',
      'Commercial lease or address proof',
    ],
  },
  {
    id: 'vital-records',
    title: 'Birth & Marriage Certificates',
    department: 'Vital Statistics Office',
    description: 'Request certified digital and stamped copies of civil vital records.',
    category: 'certificates',
    icon: 'document-text-outline',
    processingTime: '2 Business Days',
    fee: '$15.00',
    requirements: [
      'Full legal names and date of event',
      'Hospital or registry reference number',
      'Applicant photo ID',
    ],
  },
  {
    id: 'health-card',
    title: 'Public Health Insurance',
    department: 'Ministry of Health',
    description: 'Enroll dependents, download your digital health card, and locate public clinics.',
    category: 'health',
    icon: 'medkit-outline',
    processingTime: '24 Hours',
    fee: 'Free',
    requirements: [
      'National ID for primary applicant',
      'Household member details',
    ],
  },
  {
    id: 'driver-license',
    title: 'Driver & Vehicle Licensing',
    department: 'Transport & Motor Authority',
    description: 'Renew your driving permit, pay vehicle registration, or check penalty points.',
    category: 'transport',
    icon: 'car-outline',
    processingTime: 'Same Day Digital Pass',
    fee: '$25.00',
    requirements: [
      'Current driver license number',
      'Valid vehicle insurance certificate',
      'Vision test declaration (if over 60)',
    ],
  },
];

export const SAMPLE_APPLICATIONS: CitizenApplication[] = [
  {
    id: 'app-1',
    serviceTitle: 'Passport Renewal',
    referenceNo: 'GOV-2026-88412',
    submittedAt: 'Dec 18, 2026',
    status: 'Approved',
    department: 'Civil Registration',
  },
  {
    id: 'app-2',
    serviceTitle: 'Business Trade License',
    referenceNo: 'GOV-2026-90145',
    submittedAt: 'Dec 22, 2026',
    status: 'In Review',
    department: 'Ministry of Commerce',
  },
  {
    id: 'app-3',
    serviceTitle: 'Vehicle Registration',
    referenceNo: 'GOV-2026-91204',
    submittedAt: 'Dec 23, 2026',
    status: 'Action Needed',
    department: 'Transport Authority',
  },
];
