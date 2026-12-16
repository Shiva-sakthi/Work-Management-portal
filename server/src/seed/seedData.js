import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import 'dotenv/config';
import User from '../models/User.js';
import WorkRecord from '../models/WorkRecord.js';
import PerformanceReview from '../models/PerformanceReview.js';
import Announcement from '../models/Announcement.js';
import Ticket from '../models/Ticket.js';
import CompanyMetric from '../models/CompanyMetric.js';
import CompanySettings from '../models/CompanySettings.js';
import { DEFAULT_DOMAIN_SETTINGS } from '../config/domainRouter.js';
import { buildAnnualLeaderboard } from '../utils/performanceEngine.js';

export async function ensureSeeded(forceReset = false) {
  const userCount = await User.countDocuments();
  if (userCount > 0 && !forceReset) {
    return;
  }

  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      WorkRecord.deleteMany({}),
      PerformanceReview.deleteMany({}),
      Announcement.deleteMany({}),
      Ticket.deleteMany({}),
      CompanyMetric.deleteMany({}),
      CompanySettings.deleteMany({}),
    ]);
  }

  console.log('[Seed] Initializing PulseWork EMS company dataset...');

  await CompanySettings.create({
    singletonKey: 'primary',
    ...DEFAULT_DOMAIN_SETTINGS,
    currentRecognitionYear: 2026,
    publishedRecognitionYears: [2024, 2025, 2026],
    annualAwardHeadline: '2026 Annual Excellence & Impact Recognition',
  });

  const seedPassword = process.env.SEED_PASSWORD;
  if (!seedPassword) {
    throw new Error('SEED_PASSWORD environment variable is required to seed initial users.');
  }
  const passwordHash = await bcrypt.hash(seedPassword, 10);

  const admin = await User.create({
    fullName: 'Elena Vance',
    email: 'elena@admin.pulsework.io',
    passwordHash,
    role: 'admin',
    domain: 'admin.pulsework.io',
    employeeCode: 'ADM-2026-001',
    approvalStatus: 'approved',
    approvedAt: new Date('2024-01-10'),
    department: 'Executive',
    designation: 'VP of People & Operations',
    employmentType: 'Full-Time',
    workMode: 'Hybrid',
    location: 'Bengaluru HQ',
    joiningDate: new Date('2023-03-01'),
    managerName: 'Board of Directors',
    salaryBand: 'Executive Tier',
    phone: '+91 98450 11200',
    bio: 'Leading workforce excellence, company scaling, and transparent performance recognition at PulseWork.',
    avatarColor: 'indigo',
    skills: ['Executive Leadership', 'People Operations', 'Org Scaling', 'OKR Strategy'],
    currentPulseScore: 98,
  });

  const employeeSpecs = [
    {
      fullName: 'Aarav Sharma',
      email: 'aarav@eng.pulsework.io',
      employeeCode: 'EMP-2026-001',
      department: 'Engineering',
      designation: 'Principal Platform Architect',
      workMode: 'Hybrid',
      location: 'Bengaluru HQ',
      salaryBand: 'Band L6 · $148,000',
      phone: '+91 98801 44510',
      avatarColor: 'indigo',
      bio: 'Architecting distributed microservices, real-time telemetry pipelines, and zero-downtime deployment workflows.',
      skills: ['Node.js', 'React', 'MongoDB', 'Kubernetes', 'System Design', 'TypeScript'],
      certifications: [
        { title: 'AWS Solutions Architect Professional', issuer: 'Amazon Web Services', year: '2025' },
        { title: 'MongoDB Certified Developer', issuer: 'MongoDB University', year: '2024' },
      ],
      education: { degree: 'B.Tech in Computer Science', institution: 'NIT Surathkal', graduationYear: '2019' },
      emergencyContact: { name: 'Kavita Sharma', relation: 'Mother', phone: '+91 98801 99100' },
      socialLinks: { linkedin: 'https://linkedin.com/in/aaravsharma', github: 'https://github.com/aaravsharma' },
      address: 'Indiranagar, Bengaluru 560038',
      bankAccountLast4: '4821',
      scores: {
        2026: { q: 97, v: 95, c: 93, o: 96, i: 95, award: 'Employee of the Year' },
        2025: { q: 92, v: 91, c: 89, o: 93, i: 90, award: 'Excellence Gold Award' },
        2024: { q: 88, v: 87, c: 86, o: 89, i: 88, award: '' },
      },
    },
    {
      fullName: 'Maya Lin',
      email: 'maya@design.pulsework.io',
      employeeCode: 'EMP-2026-002',
      department: 'Design',
      designation: 'Principal Product Designer',
      workMode: 'Remote',
      location: 'Singapore / Remote',
      salaryBand: 'Band L5 · $136,000',
      phone: '+65 8123 7740',
      avatarColor: 'violet',
      bio: 'Crafting enterprise design systems, accessibility-first workflows, and crisp executive dashboards.',
      skills: ['Figma', 'Design Systems', 'Tailwind CSS', 'User Research', 'Prototyping'],
      certifications: [{ title: 'NN/g UX Master Certification', issuer: 'Nielsen Norman Group', year: '2025' }],
      education: { degree: 'M.Des Human-Computer Interaction', institution: 'NUS Singapore', graduationYear: '2020' },
      emergencyContact: { name: 'Daniel Lin', relation: 'Spouse', phone: '+65 9001 3312' },
      socialLinks: { linkedin: 'https://linkedin.com/in/mayalinux', portfolio: 'https://mayalin.design' },
      address: 'Tiong Bahru, Singapore',
      bankAccountLast4: '9104',
      scores: {
        2026: { q: 96, v: 92, c: 95, o: 93, i: 94, award: 'Excellence Gold Award' },
        2025: { q: 96, v: 94, c: 96, o: 95, i: 95, award: 'Employee of the Year' },
        2024: { q: 91, v: 90, c: 93, o: 91, i: 92, award: 'Excellence Gold Award' },
      },
    },
    {
      fullName: 'Marcus Sterling',
      email: 'marcus@sales.pulsework.io',
      employeeCode: 'EMP-2026-003',
      department: 'Sales & Growth',
      designation: 'Director of Enterprise Partnerships',
      workMode: 'Hybrid',
      location: 'Mumbai Hub',
      salaryBand: 'Band L5 · $132,000',
      phone: '+91 98204 66231',
      avatarColor: 'emerald',
      bio: 'Driving global ARR expansion, strategic enterprise accounts, and long-term customer retention.',
      skills: ['Enterprise Sales', 'Revenue Strategy', 'Account Expansion', 'Negotiation', 'CRM Analytics'],
      certifications: [{ title: 'MEDDPICC Enterprise Revenue Certified', issuer: 'Force Management', year: '2025' }],
      education: { degree: 'MBA Strategy & Marketing', institution: 'IIM Kozhikode', graduationYear: '2020' },
      emergencyContact: { name: 'Claire Sterling', relation: 'Spouse', phone: '+91 98204 11220' },
      socialLinks: { linkedin: 'https://linkedin.com/in/marcussterling' },
      address: 'Bandra West, Mumbai 400050',
      bankAccountLast4: '7732',
      scores: {
        2026: { q: 91, v: 95, c: 92, o: 94, i: 89, award: 'Innovation & Impact Star' },
        2025: { q: 90, v: 93, c: 91, o: 90, i: 87, award: 'Innovation & Impact Star' },
        2024: { q: 94, v: 95, c: 92, o: 95, i: 91, award: 'Employee of the Year' },
      },
    },
    {
      fullName: 'Priya Nair',
      email: 'priya@pulsework.io',
      employeeCode: 'EMP-2026-004',
      department: 'Engineering',
      designation: 'Staff Backend Engineer',
      workMode: 'Hybrid',
      location: 'Bengaluru HQ',
      salaryBand: 'Band L4 · $118,000',
      phone: '+91 97412 88390',
      avatarColor: 'sky',
      bio: 'Building secure authentication workflows, database indexing optimizations, and resilient REST APIs.',
      skills: ['Express.js', 'MongoDB', 'Redis', 'Security Audits', 'GraphQL'],
      certifications: [{ title: 'Certified Kubernetes Application Developer', issuer: 'CNCF', year: '2025' }],
      education: { degree: 'B.E. Information Science', institution: 'RVCE Bengaluru', graduationYear: '2021' },
      emergencyContact: { name: 'Suresh Nair', relation: 'Father', phone: '+91 97412 00119' },
      socialLinks: { github: 'https://github.com/priyanair', linkedin: 'https://linkedin.com/in/priyanair' },
      address: 'Koramangala 4th Block, Bengaluru',
      bankAccountLast4: '3319',
      scores: {
        2026: { q: 90, v: 88, c: 91, o: 89, i: 87, award: 'Honor Roll Achiever' },
        2025: { q: 87, v: 85, c: 88, o: 86, i: 84, award: '' },
        2024: { q: 84, v: 82, c: 86, o: 83, i: 81, award: '' },
      },
    },
    {
      fullName: 'Lucas Fernandez',
      email: 'lucas@ops.pulsework.io',
      employeeCode: 'EMP-2026-005',
      department: 'Operations',
      designation: 'Operations & SLA Lead',
      workMode: 'On-site',
      location: 'Hyderabad Campus',
      salaryBand: 'Band L4 · $108,000',
      phone: '+91 99081 55210',
      avatarColor: 'amber',
      bio: 'Streamlining onboarding turnaround, compliance automation, and cross-functional sprint readiness.',
      skills: ['Operations Analytics', 'ITIL', 'Process Automation', 'Vendor Management'],
      certifications: [{ title: 'Lean Six Sigma Green Belt', issuer: 'ASQ', year: '2024' }],
      education: { degree: 'BBA Operations Management', institution: 'Christ University', graduationYear: '2020' },
      emergencyContact: { name: 'Maria Fernandez', relation: 'Sister', phone: '+91 99081 44001' },
      socialLinks: { linkedin: 'https://linkedin.com/in/lucasfernandez' },
      address: 'Jubilee Hills, Hyderabad',
      bankAccountLast4: '6502',
      scores: {
        2026: { q: 86, v: 85, c: 89, o: 88, i: 82, award: '' },
        2025: { q: 84, v: 84, c: 87, o: 85, i: 80, award: '' },
        2024: { q: 81, v: 80, c: 84, o: 82, i: 79, award: '' },
      },
    },
    {
      fullName: 'Sofia Patel',
      email: 'sofia@product.pulsework.io',
      employeeCode: 'EMP-2026-006',
      department: 'Product',
      designation: 'Senior Product Manager',
      workMode: 'Hybrid',
      location: 'Bengaluru HQ',
      salaryBand: 'Band L4 · $124,000',
      phone: '+91 96111 72045',
      avatarColor: 'rose',
      bio: 'Shaping roadmap priorities, telemetry KPIs, and customer-centric feature releases across core suites.',
      skills: ['Product Strategy', 'SQL', 'Roadmapping', 'A/B Experimentation', 'Stakeholder Alignment'],
      certifications: [{ title: 'Pragmatic Institute Certified PM', issuer: 'Pragmatic Institute', year: '2025' }],
      education: { degree: 'B.Tech & Minor in Management', institution: 'IIT Gandhinagar', graduationYear: '2021' },
      emergencyContact: { name: 'Rajesh Patel', relation: 'Father', phone: '+91 96111 00912' },
      socialLinks: { linkedin: 'https://linkedin.com/in/sofiapatel' },
      address: 'HSR Layout, Bengaluru',
      bankAccountLast4: '1198',
      scores: {
        2026: { q: 89, v: 87, c: 92, o: 88, i: 90, award: '' },
        2025: { q: 86, v: 86, c: 90, o: 87, i: 86, award: '' },
        2024: { q: 83, v: 82, c: 88, o: 84, i: 83, award: '' },
      },
    },
  ];

  const createdEmployees = [];
  for (const spec of employeeSpecs) {
    const emp = await User.create({
      fullName: spec.fullName,
      email: spec.email,
      passwordHash,
      role: 'employee',
      domain: spec.email.split('@')[1],
      employeeCode: spec.employeeCode,
      approvalStatus: 'approved',
      approvedAt: new Date('2024-02-01'),
      approvedBy: admin._id,
      department: spec.department,
      designation: spec.designation,
      employmentType: 'Full-Time',
      workMode: spec.workMode,
      location: spec.location,
      joiningDate: new Date('2024-02-01'),
      managerName: admin.fullName,
      salaryBand: spec.salaryBand,
      phone: spec.phone,
      bio: spec.bio,
      avatarColor: spec.avatarColor,
      skills: spec.skills,
      certifications: spec.certifications,
      education: spec.education,
      emergencyContact: spec.emergencyContact,
      socialLinks: spec.socialLinks,
      address: spec.address,
      bankAccountLast4: spec.bankAccountLast4,
    });
    createdEmployees.push({ emp, spec });
  }

  // Pending new employee registrations awaiting Admin approval
  await User.create([
    {
      fullName: 'Rohan Kapoor',
      email: 'rohan@eng.pulsework.io',
      passwordHash,
      role: 'employee',
      domain: 'eng.pulsework.io',
      approvalStatus: 'pending',
      department: 'Engineering',
      designation: 'Full-Stack MERN Developer',
      workMode: 'Hybrid',
      location: 'Pune',
      phone: '+91 98230 77812',
      bio: 'Newly joined MERN specialist excited to contribute to PulseWork platform services.',
      skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Tailwind CSS'],
      avatarColor: 'emerald',
      currentPulseScore: 76,
    },
    {
      fullName: 'Chloe Bennett',
      email: 'chloe@design.pulsework.io',
      passwordHash,
      role: 'employee',
      domain: 'design.pulsework.io',
      approvalStatus: 'pending',
      department: 'Design',
      designation: 'Product Visual Designer',
      workMode: 'Remote',
      location: 'London / Remote',
      phone: '+44 7700 900421',
      bio: 'Interaction and brand systems designer ready for onboarding verification.',
      skills: ['Figma', 'Motion UI', 'Design Tokens', 'Accessibility'],
      avatarColor: 'rose',
      currentPulseScore: 76,
    },
  ]);

  // Seed Performance Reviews (2024, 2025, 2026)
  for (const { emp, spec } of createdEmployees) {
    for (const yr of [2024, 2025, 2026]) {
      const s = spec.scores[yr];
      const overall = Number(((s.q + s.v + s.c + s.o + s.i) / 5).toFixed(1));
      await PerformanceReview.create({
        employee: emp._id,
        reviewer: admin._id,
        year: yr,
        period: 'Annual',
        metrics: {
          quality: s.q,
          velocity: s.v,
          collaboration: s.c,
          ownership: s.o,
          innovation: s.i,
        },
        overallScore: overall,
        goalsCompleted: yr === 2026 ? 5 : 4,
        goalsTotal: 5,
        strengths: `Consistent excellence in ${spec.department} execution and cross-team ownership.`,
        growthAreas: 'Continue mentoring junior teammates and documenting architectural decisions.',
        managerRemarks: s.award
          ? `Awarded ${s.award} for ${yr} after delivering extraordinary measurable business impact.`
          : `Strong, dependable execution throughout ${yr} across quarterly milestones.`,
        awardTag: s.award,
        isAnnualPublished: true,
      });
    }
  }

  // Seed Work Records across 2025 and 2026 (verified + submitted awaiting review)
  const workTemplates = [
    {
      empIndex: 0,
      title: 'Zero-Downtime MongoDB Sharding Migration',
      category: 'Feature Delivery',
      description: 'Migrated high-throughput telemetry collections to sharded clusters reducing p99 API latency by 44%.',
      hoursLogged: 42,
      impactPoints: 95,
      adminScore: 98,
      status: 'verified',
      workDate: '2026-03-18',
      quarter: 'Q1',
      year: 2026,
    },
    {
      empIndex: 0,
      title: 'Unified Domain-Aware SSO Gateway',
      category: 'Research & Innovation',
      description: 'Designed domain-based identity routing service supporting multi-org subdomain rules.',
      hoursLogged: 36,
      impactPoints: 92,
      adminScore: 96,
      status: 'verified',
      workDate: '2026-06-14',
      quarter: 'Q2',
      year: 2026,
    },
    {
      empIndex: 0,
      title: 'Q3 Microservice Observability Mesh',
      category: 'Process Optimization',
      description: 'Rolled out distributed tracing across 14 backend services with automated alert thresholds.',
      hoursLogged: 30,
      impactPoints: 84,
      adminScore: 95,
      status: 'verified',
      workDate: '2026-09-20',
      quarter: 'Q3',
      year: 2026,
    },
    {
      empIndex: 0,
      title: 'Q4 Automated Failover Load Testing Suite',
      category: 'Feature Delivery',
      description: 'Completed chaos engineering verification ahead of annual enterprise traffic peak.',
      hoursLogged: 18,
      impactPoints: 45,
      adminScore: null,
      status: 'submitted',
      workDate: '2026-11-28',
      quarter: 'Q4',
      year: 2026,
    },
    {
      empIndex: 1,
      title: 'PulseUI v4 Component Token System',
      category: 'Feature Delivery',
      description: 'Standardized 64 responsive Tailwind & Figma tokens across Admin and Employee portals.',
      hoursLogged: 48,
      impactPoints: 90,
      adminScore: 96,
      status: 'verified',
      workDate: '2026-02-22',
      quarter: 'Q1',
      year: 2026,
    },
    {
      empIndex: 1,
      title: 'Executive Analytics Accessibility Overhaul',
      category: 'Client Impact',
      description: 'Elevated WCAG AA contrast compliance and keyboard flows across all core dashboards.',
      hoursLogged: 34,
      impactPoints: 88,
      adminScore: 94,
      status: 'verified',
      workDate: '2026-07-11',
      quarter: 'Q3',
      year: 2026,
    },
    {
      empIndex: 1,
      title: '2026 Hall of Excellence Interactive Podium UI',
      category: 'Research & Innovation',
      description: 'Prototyped and shipped annual recognition cards and employee percentile visualizers.',
      hoursLogged: 26,
      impactPoints: 70,
      adminScore: 95,
      status: 'verified',
      workDate: '2026-10-15',
      quarter: 'Q4',
      year: 2026,
    },
    {
      empIndex: 2,
      title: 'APAC Enterprise SaaS Expansion Deal ($1.4M ARR)',
      category: 'Client Impact',
      description: 'Closed flagship 3-year multi-seat expansion with 98% customer onboarding satisfaction.',
      hoursLogged: 52,
      impactPoints: 96,
      adminScore: 94,
      status: 'verified',
      workDate: '2026-04-28',
      quarter: 'Q2',
      year: 2026,
    },
    {
      empIndex: 2,
      title: 'Partner Referral Enablement Playbook',
      category: 'Process Optimization',
      description: 'Shortened enterprise sales evaluation cycles from 45 days to 26 days.',
      hoursLogged: 28,
      impactPoints: 82,
      adminScore: 91,
      status: 'verified',
      workDate: '2026-08-19',
      quarter: 'Q3',
      year: 2026,
    },
    {
      empIndex: 3,
      title: 'JWT Session Hardening & Rate Limiter',
      category: 'Feature Delivery',
      description: 'Implemented strict token rotation and brute-force mitigation on login endpoints.',
      hoursLogged: 32,
      impactPoints: 84,
      adminScore: 90,
      status: 'verified',
      workDate: '2026-05-10',
      quarter: 'Q2',
      year: 2026,
    },
    {
      empIndex: 3,
      title: 'Backend Query Indexing Sprint',
      category: 'Process Optimization',
      description: 'Reduced Mongoose aggregation report time from 1.2s to 85ms for HR dashboards.',
      hoursLogged: 24,
      impactPoints: 76,
      adminScore: 91,
      status: 'verified',
      workDate: '2026-10-04',
      quarter: 'Q4',
      year: 2026,
    },
    {
      empIndex: 3,
      title: 'Automated CSV Payroll Export Endpoint',
      category: 'Operations',
      description: 'Drafted audit-ready export generator awaiting final Admin review.',
      hoursLogged: 14,
      impactPoints: 35,
      adminScore: null,
      status: 'submitted',
      workDate: '2026-12-05',
      quarter: 'Q4',
      year: 2026,
    },
    {
      empIndex: 4,
      title: 'Employee Onboarding SLA Reduction (-35%)',
      category: 'Operations',
      description: 'Automated IT provisioning checklists for newly approved domain accounts.',
      hoursLogged: 38,
      impactPoints: 78,
      adminScore: 88,
      status: 'verified',
      workDate: '2026-05-19',
      quarter: 'Q2',
      year: 2026,
    },
    {
      empIndex: 5,
      title: 'Q3 Self-Service Employee Desk Rollout',
      category: 'Client Impact',
      description: 'Defined requirements and user validation for unified Queries, Permissions & Complaints.',
      hoursLogged: 40,
      impactPoints: 86,
      adminScore: 90,
      status: 'verified',
      workDate: '2026-09-02',
      quarter: 'Q3',
      year: 2026,
    },
    // 2025 highlights so 2025 leaderboard also has rich data
    {
      empIndex: 1,
      title: '2025 Enterprise Rebrand & Design Language',
      category: 'Research & Innovation',
      description: 'Led complete product redesign resulting in +28% user retention across enterprise accounts.',
      hoursLogged: 60,
      impactPoints: 98,
      adminScore: 97,
      status: 'verified',
      workDate: '2025-09-14',
      quarter: 'Q3',
      year: 2025,
    },
    {
      empIndex: 0,
      title: '2025 Core Platform Event Bus v3',
      category: 'Feature Delivery',
      description: 'Scaled event throughput 4x with zero data loss during peak customer onboarding.',
      hoursLogged: 54,
      impactPoints: 92,
      adminScore: 94,
      status: 'verified',
      workDate: '2025-06-21',
      quarter: 'Q2',
      year: 2025,
    },
    {
      empIndex: 2,
      title: '2025 EMEA Strategic Accounts Launch',
      category: 'Client Impact',
      description: 'Established 12 flagship EMEA logos contributing $2.1M net new revenue.',
      hoursLogged: 50,
      impactPoints: 90,
      adminScore: 92,
      status: 'verified',
      workDate: '2025-11-03',
      quarter: 'Q4',
      year: 2025,
    },
  ];

  for (const w of workTemplates) {
    const targetEmp = createdEmployees[w.empIndex].emp;
    await WorkRecord.create({
      employee: targetEmp._id,
      title: w.title,
      category: w.category,
      description: w.description,
      hoursLogged: w.hoursLogged,
      impactPoints: w.impactPoints,
      deliverableUrl: 'https://github.com/pulsework-io/releases',
      workDate: new Date(w.workDate),
      year: w.year,
      quarter: w.quarter,
      status: w.status,
      adminScore: w.adminScore,
      adminNotes: w.status === 'verified' ? 'Verified impact metrics and production delivery.' : '',
      verifiedBy: w.status === 'verified' ? admin._id : undefined,
      verifiedAt: w.status === 'verified' ? new Date(w.workDate) : undefined,
    });
  }

  // Sync calculated annual recognition records for 2024, 2025, 2026 onto users
  for (const yr of [2024, 2025, 2026]) {
    const lb = await buildAnnualLeaderboard(yr);
    const defaultBadges = ['Employee of the Year', 'Excellence Gold Award', 'Innovation & Impact Star'];
    for (let i = 0; i < lb.length; i++) {
      const entry = lb[i];
      const u = await User.findById(entry.employeeId);
      if (!u) continue;
      const spec = employeeSpecs.find((s) => s.email === u.email);
      const badge = spec?.scores[yr]?.award || (i < 3 ? defaultBadges[i] : '');
      u.annualRecognitions.push({
        year: yr,
        rank: entry.rank,
        score: entry.compositeScore,
        badge,
        commendation: badge
          ? `Recognized as ${badge} (${yr}) with composite impact score ${entry.compositeScore}.`
          : `Valued ${yr} contributor ranking #${entry.rank} across ${u.department}.`,
        published: true,
        awardedAt: new Date(`${yr}-12-10`),
      });
      if (yr === 2026) {
        u.currentPulseScore = Math.round(entry.compositeScore);
      }
      await u.save();
    }
  }

  // Seed Announcements
  await Announcement.create([
    {
      title: '2026 Annual Top Performers & Hall of Excellence Published',
      content:
        'Congratulations to Aarav Sharma (#1 Employee of the Year), Maya Lin (#2 Excellence Gold Award), and Marcus Sterling (#3 Innovation & Impact Star) for leading PulseWork to 38% YoY growth!',
      category: 'Recognition',
      priority: 'celebration',
      targetDepartment: 'All',
      pinned: true,
      createdBy: admin._id,
      acknowledgedBy: [createdEmployees[0].emp._id, createdEmployees[1].emp._id],
    },
    {
      title: 'Updated Hybrid Work & Quarterly Permission Policy (2026)',
      content:
        'Employees can now submit Work-From-Home, Half-Day, and Annual Leave permissions directly through the Requests & Desk tab for 24-hour Admin SLA approval.',
      category: 'Policy Update',
      priority: 'important',
      targetDepartment: 'All',
      pinned: false,
      createdBy: admin._id,
      acknowledgedBy: [createdEmployees[3].emp._id],
    },
    {
      title: 'Year-End Engineering Reliability Freeze & Demo Day',
      content:
        'Please log all Q4 verified work deliverables before December 22 so performance analytics and annual bonus multipliers reflect your latest contributions.',
      category: 'Company News',
      priority: 'normal',
      targetDepartment: 'Engineering',
      pinned: false,
      createdBy: admin._id,
      acknowledgedBy: [],
    },
  ]);

  // Seed Tickets (Queries, Permissions, Complaints)
  await Ticket.create([
    {
      ticketCode: 'TKT-2026-101',
      employee: createdEmployees[3].emp._id,
      type: 'permission',
      subCategory: 'Work From Home',
      subject: 'Remote work permission for family travel week',
      description: 'Requesting approval to work remotely from Kochi from Dec 21 to Dec 24 while remaining online during core IST hours.',
      priority: 'medium',
      permissionDates: { startDate: '2026-12-21', endDate: '2026-12-24', durationLabel: '4 Working Days' },
      status: 'open',
      responses: [],
    },
    {
      ticketCode: 'TKT-2026-102',
      employee: createdEmployees[0].emp._id,
      type: 'query',
      subCategory: 'Payroll & Benefits',
      subject: 'Annual Certification Reimbursement Process',
      description: 'Could you confirm whether the Kubernetes Security renewal receipt should be attached here or emailed to Finance?',
      priority: 'low',
      status: 'resolved',
      responses: [
        {
          sender: admin._id,
          senderName: admin.fullName,
          senderRole: 'admin',
          message: 'Hi Aarav, please upload the invoice receipt under your Learning Allowance claim; it is automatically approved within 3 business days.',
        },
      ],
      resolvedBy: admin._id,
      resolvedAt: new Date('2026-12-10'),
    },
    {
      ticketCode: 'TKT-2026-103',
      employee: createdEmployees[4].emp._id,
      type: 'complaint',
      subCategory: 'IT / Hardware',
      subject: 'Recurring conference room audio drop & docking delays',
      description: 'Floor 3 conference pods have intermittent USB-C hub disconnects during client calls, impacting daily ops standups.',
      priority: 'high',
      isConfidential: false,
      status: 'in_review',
      responses: [
        {
          sender: admin._id,
          senderName: admin.fullName,
          senderRole: 'admin',
          message: 'IT Facilities has been assigned to replace the Floor 3 docks this Friday morning.',
        },
      ],
    },
    {
      ticketCode: 'TKT-2026-104',
      employee: createdEmployees[5].emp._id,
      type: 'permission',
      subCategory: 'Half-Day / Early Leave',
      subject: 'Half-day medical appointment leave',
      description: 'Need permission for second-half leave on Dec 18 after completing the 11 AM sprint review.',
      priority: 'medium',
      permissionDates: { startDate: '2026-12-18', endDate: '2026-12-18', durationLabel: 'Half Day (PM)' },
      status: 'approved',
      responses: [
        {
          sender: admin._id,
          senderName: admin.fullName,
          senderRole: 'admin',
          message: 'Approved. Take care and hand over any blockers to Priya beforehand.',
        },
      ],
      resolvedBy: admin._id,
      resolvedAt: new Date('2026-12-14'),
    },
  ]);

  // Seed 8 Quarters of Company Growth Metrics (2025 - 2026)
  await CompanyMetric.create([
    {
      period: 'Q1 2025',
      year: 2025,
      quarterNumber: 1,
      revenueMillions: 3.8,
      growthPercent: 18,
      headcount: 42,
      targetHeadcount: 45,
      productivityIndex: 79,
      clientSatisfaction: 90,
      milestoneHighlight: 'Launched PulseWork v3 Multi-Tenant Core',
      updatedBy: admin._id,
    },
    {
      period: 'Q2 2025',
      year: 2025,
      quarterNumber: 2,
      revenueMillions: 4.5,
      growthPercent: 22,
      headcount: 48,
      targetHeadcount: 50,
      productivityIndex: 82,
      clientSatisfaction: 91,
      milestoneHighlight: 'Expanded Bengaluru Engineering & Design Hubs',
      updatedBy: admin._id,
    },
    {
      period: 'Q3 2025',
      year: 2025,
      quarterNumber: 3,
      revenueMillions: 5.3,
      growthPercent: 27,
      headcount: 55,
      targetHeadcount: 55,
      productivityIndex: 85,
      clientSatisfaction: 93,
      milestoneHighlight: 'Enterprise Rebrand & SOC2 Type II Certification',
      updatedBy: admin._id,
    },
    {
      period: 'Q4 2025',
      year: 2025,
      quarterNumber: 4,
      revenueMillions: 6.4,
      growthPercent: 31,
      headcount: 61,
      targetHeadcount: 62,
      productivityIndex: 87,
      clientSatisfaction: 94,
      milestoneHighlight: 'Crossed $20M Annualized Run-Rate',
      updatedBy: admin._id,
    },
    {
      period: 'Q1 2026',
      year: 2026,
      quarterNumber: 1,
      revenueMillions: 7.2,
      growthPercent: 33,
      headcount: 66,
      targetHeadcount: 68,
      productivityIndex: 89,
      clientSatisfaction: 94,
      milestoneHighlight: 'Zero-Downtime Sharded Cluster Architecture',
      updatedBy: admin._id,
    },
    {
      period: 'Q2 2026',
      year: 2026,
      quarterNumber: 2,
      revenueMillions: 8.4,
      growthPercent: 35,
      headcount: 72,
      targetHeadcount: 75,
      productivityIndex: 91,
      clientSatisfaction: 95,
      milestoneHighlight: 'APAC Flagship Enterprise Partnerships Closed',
      updatedBy: admin._id,
    },
    {
      period: 'Q3 2026',
      year: 2026,
      quarterNumber: 3,
      revenueMillions: 9.6,
      growthPercent: 37,
      headcount: 78,
      targetHeadcount: 80,
      productivityIndex: 93,
      clientSatisfaction: 96,
      milestoneHighlight: 'Self-Service Employee Desk & Analytics Rollout',
      updatedBy: admin._id,
    },
    {
      period: 'Q4 2026',
      year: 2026,
      quarterNumber: 4,
      revenueMillions: 11.1,
      growthPercent: 41,
      headcount: 84,
      targetHeadcount: 85,
      productivityIndex: 95,
      clientSatisfaction: 97,
      milestoneHighlight: 'Record $11.1M Quarter & 2026 Annual Recognition',
      updatedBy: admin._id,
    },
  ]);

  console.log('[Seed] Successfully populated users, work records, reviews, announcements, tickets, and company growth.');
}

// Allow running directly: `node src/seed/seedData.js`
if (process.argv[1] && process.argv[1].endsWith('seedData.js')) {
  const uri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/pulsework_ems';
  mongoose
    .connect(uri)
    .then(() => ensureSeeded(true))
    .then(() => {
      console.log('[Seed] Done.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Failed:', err);
      process.exit(1);
    });
}
