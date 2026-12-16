import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import mongoose from 'mongoose';
import authRoutes from '../src/routes/authRoutes.js';
import employeeRoutes from '../src/routes/employeeRoutes.js';
import adminRoutes from '../src/routes/adminRoutes.js';
import sharedRoutes from '../src/routes/sharedRoutes.js';
import { ensureSeeded } from '../src/seed/seedData.js';

let server;
let baseUrl;

async function req(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json().catch(() => ({}));
  return { status: res.status, body };
}

before(async () => {
  process.env.SEED_PASSWORD = 'UnitTest_Pass_Only!';
  process.env.ADMIN_INVITE_KEY = 'UnitTest_Admin_Key!';
  await mongoose.connect('mongodb://127.0.0.1:27017/pulsework_ems_test');
  await ensureSeeded(true);

  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  app.use('/api/employee', employeeRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/shared', sharedRoutes);

  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

test('Domain routing detects Admin vs Employee portals accurately', async () => {
  const adminCheck = await req('/api/auth/detect-domain', {
    method: 'POST',
    body: JSON.stringify({ email: 'ceo@admin.pulsework.io' }),
  });
  assert.equal(adminCheck.status, 200);
  assert.equal(adminCheck.body.role, 'admin');
  assert.equal(adminCheck.body.targetPortal, '/admin');

  const engCheck = await req('/api/auth/detect-domain', {
    method: 'POST',
    body: JSON.stringify({ email: 'dev@eng.pulsework.io' }),
  });
  assert.equal(engCheck.status, 200);
  assert.equal(engCheck.body.role, 'employee');
  assert.equal(engCheck.body.targetPortal, '/employee');
  assert.equal(engCheck.body.detectedDepartment, 'Engineering');
});

test('Full onboarding, approval, profile, work, ticket, growth, and recognition lifecycle', async () => {
  // 1. Register new employee -> enters pending state
  const reg = await req('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: 'Vikram Menon',
      email: 'vikram@design.pulsework.io',
      password: process.env.SEED_PASSWORD,
      designation: 'UI Systems Specialist',
      skills: ['Figma', 'Tailwind CSS'],
    }),
  });
  assert.equal(reg.status, 201);
  assert.equal(reg.body.portalRoute, '/employee');
  assert.equal(reg.body.user.approvalStatus, 'pending');
  assert.equal(reg.body.user.department, 'Design');

  // 2. Pending employee cannot access approved workspace APIs
  const blocked = await req('/api/employee/overview', {
    headers: { Authorization: `Bearer ${reg.body.token}` },
  });
  assert.equal(blocked.status, 403);

  // 3. Admin logs in & sees pending user, then approves them
  const adminLogin = await req('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: 'elena@admin.pulsework.io', password: process.env.SEED_PASSWORD }),
  });
  assert.equal(adminLogin.status, 200);
  assert.equal(adminLogin.body.portalRoute, '/admin');
  const adminToken = adminLogin.body.token;

  const dash = await req('/api/admin/dashboard', {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(dash.status, 200);
  assert.ok(dash.body.kpis.pendingApprovals >= 1);

  const approveRes = await req(`/api/admin/employees/${reg.body.user._id}/approval`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ approvalStatus: 'approved', salaryBand: 'Band L4 · $115,000' }),
  });
  assert.equal(approveRes.status, 200);
  assert.equal(approveRes.body.employee.approvalStatus, 'approved');
  assert.match(approveRes.body.employee.employeeCode, /^EMP-/);

  // 4. Approved employee updates details, logs work, raises permission & complaint
  const empToken = reg.body.token;
  const profRes = await req('/api/employee/profile', {
    method: 'PUT',
    headers: { Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({
      phone: '+91 99000 12345',
      bio: 'Designing high-clarity SaaS interfaces.',
      location: 'Bengaluru HQ',
      address: 'Indiranagar, Bengaluru',
      education: { degree: 'B.Des', institution: 'NID', graduationYear: '2022' },
      emergencyContact: { name: 'Meera Menon', relation: 'Mother', phone: '+91 99000 54321' },
    }),
  });
  assert.equal(profRes.status, 200);
  assert.ok(profRes.body.user.profileCompletion >= 70);

  const workRes = await req('/api/employee/work-records', {
    method: 'POST',
    headers: { Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({
      title: 'Design Token Audit v2',
      category: 'Feature Delivery',
      description: 'Unified spacing and contrast tokens across dashboard widgets.',
      hoursLogged: 14,
      impactPoints: 65,
    }),
  });
  assert.equal(workRes.status, 201);

  const permRes = await req('/api/employee/tickets', {
    method: 'POST',
    headers: { Authorization: `Bearer ${empToken}` },
    body: JSON.stringify({
      type: 'permission',
      subCategory: 'Work From Home',
      subject: 'WFH Permission Friday',
      description: 'Working remotely due to home fiber installation.',
      permissionDates: { startDate: '2026-12-18', endDate: '2026-12-18', durationLabel: '1 Day' },
    }),
  });
  assert.equal(permRes.status, 201);

  // 5. Admin verifies work, grades employee, publishes annual recognition, approves permission, logs growth & announcement
  const verifyRes = await req(`/api/admin/work-records/${workRes.body.record._id}/verify`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'verified', adminScore: 94, adminNotes: 'Great precision!' }),
  });
  assert.equal(verifyRes.status, 200);

  const evalRes = await req('/api/admin/performance', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      employeeId: reg.body.user._id,
      year: 2026,
      period: 'Annual',
      metrics: { quality: 92, velocity: 90, collaboration: 94, ownership: 91, innovation: 93 },
      managerRemarks: 'Strong onboarding and immediate UI delivery.',
    }),
  });
  assert.equal(evalRes.status, 201);

  const pubRes = await req('/api/admin/recognition/publish', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ year: 2026, announceToAll: true }),
  });
  assert.equal(pubRes.status, 200);
  assert.equal(pubRes.body.podium.length, 3);

  const ticketPatch = await req(`/api/admin/tickets/${permRes.body.ticket._id}`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({ status: 'approved', responseMessage: 'Approved by HR Admin.' }),
  });
  assert.equal(ticketPatch.status, 200);
  assert.equal(ticketPatch.body.ticket.status, 'approved');

  const growthRes = await req('/api/admin/growth', {
    method: 'POST',
    headers: { Authorization: `Bearer ${adminToken}` },
    body: JSON.stringify({
      period: 'Q1 2027',
      year: 2027,
      quarterNumber: 1,
      revenueMillions: 12.8,
      growthPercent: 44,
      headcount: 92,
      targetHeadcount: 95,
      productivityIndex: 96,
      clientSatisfaction: 97,
      milestoneHighlight: 'Q1 Expansion Milestone',
    }),
  });
  assert.equal(growthRes.status, 201);

  // 6. Employee inspects shared Annual Leaderboard & Announcements
  const lbRes = await req('/api/shared/leaderboard?year=2026', {
    headers: { Authorization: `Bearer ${empToken}` },
  });
  assert.equal(lbRes.status, 200);
  assert.ok(lbRes.body.myStanding.rank >= 1);

  const annRes = await req('/api/employee/announcements', {
    headers: { Authorization: `Bearer ${empToken}` },
  });
  assert.equal(annRes.status, 200);
  assert.ok(annRes.body.announcements.length >= 3);
});
