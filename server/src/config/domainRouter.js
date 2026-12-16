import CompanySettings from '../models/CompanySettings.js';

export const DEFAULT_DOMAIN_SETTINGS = {
  companyName: 'PulseWork Technologies',
  adminDomains: ['admin.pulsework.io', 'exec.pulsework.io', 'leadership.pulsework.io', 'admin.company.com'],
  employeeDomains: [
    'pulsework.io',
    'team.pulsework.io',
    'eng.pulsework.io',
    'design.pulsework.io',
    'sales.pulsework.io',
    'ops.pulsework.io',
    'hr.pulsework.io',
    'product.pulsework.io',
    'finance.pulsework.io',
    'emp.company.com',
    'company.com',
  ],
  allowOpenEmployeeDomains: true,
};

const SUBDOMAIN_DEPARTMENT_MAP = {
  eng: 'Engineering',
  engineering: 'Engineering',
  dev: 'Engineering',
  design: 'Design',
  ux: 'Design',
  product: 'Product',
  pm: 'Product',
  sales: 'Sales & Growth',
  growth: 'Sales & Growth',
  ops: 'Operations',
  operations: 'Operations',
  hr: 'People & HR',
  people: 'People & HR',
  finance: 'Finance',
};

/**
 * Load active company domain routing rules, creating default singleton if absent.
 */
export async function getDomainSettings() {
  let settings = await CompanySettings.findOne({ singletonKey: 'primary' });
  if (!settings) {
    settings = await CompanySettings.create({
      singletonKey: 'primary',
      ...DEFAULT_DOMAIN_SETTINGS,
      currentRecognitionYear: 2026,
      publishedRecognitionYears: [2024, 2025, 2026],
      annualAwardHeadline: '2026 Annual Excellence & Impact Recognition',
    });
  }
  return settings;
}

/**
 * Classify an email address by domain into Admin Portal or Employee Portal routing.
 * Also infers department when corporate department subdomains (e.g. @eng.pulsework.io) are used.
 */
export async function resolveDomainRouting(rawEmail) {
  const email = String(rawEmail || '').trim().toLowerCase();
  if (!email.includes('@')) {
    return {
      valid: false,
      reason: 'Enter a valid corporate or personal email address',
    };
  }

  const parts = email.split('@');
  const domain = parts[1];
  if (!domain || !domain.includes('.')) {
    return {
      valid: false,
      reason: 'Email domain appears incomplete (e.g. name@pulsework.io)',
    };
  }

  const settings = await getDomainSettings();
  const adminDomains = (settings.adminDomains || []).map((d) => d.toLowerCase());
  const employeeDomains = (settings.employeeDomains || []).map((d) => d.toLowerCase());

  const isExactAdmin = adminDomains.includes(domain);
  const isAdminPrefix = domain.startsWith('admin.') || domain.startsWith('exec.') || domain.startsWith('leadership.');

  if (isExactAdmin || isAdminPrefix) {
    return {
      valid: true,
      email,
      domain,
      role: 'admin',
      targetPortal: '/admin',
      portalLabel: 'Admin Command Portal',
      matchedRule: isExactAdmin ? `Matched executive domain @${domain}` : `Matched administrative prefix @${domain.split('.')[0]}.*`,
      detectedDepartment: 'Executive',
      requiresAdminKey: true,
    };
  }

  const firstSegment = domain.split('.')[0];
  const detectedDepartment = SUBDOMAIN_DEPARTMENT_MAP[firstSegment] || 'Engineering';
  const isVerifiedCorpDomain = employeeDomains.includes(domain);

  if (!isVerifiedCorpDomain && !settings.allowOpenEmployeeDomains) {
    return {
      valid: false,
      email,
      domain,
      reason: `Domain @${domain} is not in the authorized corporate directory.`,
    };
  }

  return {
    valid: true,
    email,
    domain,
    role: 'employee',
    targetPortal: '/employee',
    portalLabel: 'Employee Workspace Portal',
    matchedRule: isVerifiedCorpDomain
      ? `Verified corporate domain @${domain}`
      : `External onboarding domain @${domain} (Admin approval required)`,
    detectedDepartment,
    requiresAdminKey: false,
    isVerifiedCorpDomain,
  };
}
