import fs from 'node:fs';
import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import { ensureDefaultData } from '../src/utils/seed.js';

let mongod;
let app;
let superAdminToken;
let adminToken;
let memberToken;
let registeredPendingToken;
let registeredMemberMongoId;
let pendingPaymentMongoId;

function findLocalMongod() {
  const candidates = [
    process.env.MONGOMS_SYSTEM_BINARY,
    'C:\\Program Files\\MongoDB\\Server\\9.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\8.0\\bin\\mongod.exe',
    'C:\\Program Files\\MongoDB\\Server\\7.0\\bin\\mongod.exe',
  ].filter(Boolean);
  return candidates.find((p) => fs.existsSync(p));
}

before(async () => {
  const systemBinary = findLocalMongod();
  mongod = await MongoMemoryServer.create({
    ...(systemBinary ? { binary: { systemBinary } } : {}),
    instance: { launchTimeout: 30000 },
  });
  await connectDB(mongod.getUri());
  await ensureDefaultData({ forceSeedContent: true });
  app = createApp();
});

after(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

describe('PASC MERN API Integration & Security Suite', () => {
  it('GET /api/health returns healthy status', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates a Pending member and never exposes passwordHash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      fullName: 'Kiran Raj',
      phone: '+91 98470 99881',
      email: 'kiran.raj@example.com',
      password: 'SecretPassword123',
      ward: 'Ward 2 - Central',
      wing: 'Youth Sports Wing',
      paymentMethod: 'UPI',
      upiTransactionId: 'UTR99887766',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, 'Member');
    assert.equal(res.body.data.user.memberProfile.status, 'Pending');
    assert.equal(res.body.data.user.memberProfile.hasDigitalId, false);
    assert.equal(res.body.data.user.passwordHash, undefined);
    assert.ok(res.body.data.applicationRef.startsWith('PASC-'));

    registeredPendingToken = res.body.data.token;
    registeredMemberMongoId = res.body.data.user.memberProfile.id;
  });

  it('Pending member cannot access active Digital Membership ID', async () => {
    const res = await request(app)
      .get('/api/members/me/digital-id')
      .set('Authorization', `Bearer ${registeredPendingToken}`);

    assert.equal(res.status, 403);
    assert.equal(res.body.success, false);
  });

  it('Unauthenticated requests to protected routes return 401', async () => {
    const res = await request(app).get('/api/members');
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/login authenticates Super Admin, Admin, and Member with JWT + cookie', async () => {
    const saRes = await request(app).post('/api/auth/login').send({
      identifier: process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@pascparakkalmukku.org',
      password: process.env.SEED_SUPER_ADMIN_PASSWORD || 'ChangeMe@123!',
    });
    assert.equal(saRes.status, 200);
    assert.equal(saRes.body.data.user.role, 'Super Admin');
    assert.ok(saRes.headers['set-cookie']);
    superAdminToken = saRes.body.data.token;

    const admRes = await request(app).post('/api/auth/login').send({
      identifier: process.env.SEED_ADMIN_EMAIL || 'admin@pascparakkalmukku.org',
      password: process.env.SEED_ADMIN_PASSWORD || 'AdminPass@123!',
    });
    assert.equal(admRes.status, 200);
    assert.equal(admRes.body.data.user.role, 'Admin');
    adminToken = admRes.body.data.token;

    const memRes = await request(app).post('/api/auth/login').send({
      identifier: 'PASC-2026-001',
      password: process.env.SEED_MEMBER_PASSWORD || 'MemberPass@123!',
    });
    assert.equal(memRes.status, 200);
    assert.equal(memRes.body.data.user.role, 'Member');
    memberToken = memRes.body.data.token;
  });

  it('Authorization blocks Members from Admin endpoints (RBAC)', async () => {
    const endpoints = [
      ['get', '/api/members'],
      ['get', '/api/payments'],
      ['get', '/api/dashboard/admin'],
      ['post', '/api/events'],
      ['post', '/api/committee'],
      ['post', '/api/announcements'],
      ['put', '/api/settings'],
    ];

    for (const [method, path] of endpoints) {
      const res = await request(app)[method](path)
        .set('Authorization', `Bearer ${memberToken}`)
        .send({ title: 'Unauthorized test' });
      assert.equal(res.status, 403, `Expected 403 for member on ${method.toUpperCase()} ${path}`);
    }
  });

  it('Admin approves pending registration and Digital QR ID becomes active & publicly verifiable', async () => {
    const approveRes = await request(app)
      .patch(`/api/members/${registeredMemberMongoId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Approved' });

    assert.equal(approveRes.status, 200);
    assert.equal(approveRes.body.data.member.status, 'Approved');

    const idRes = await request(app)
      .get('/api/members/me/digital-id')
      .set('Authorization', `Bearer ${registeredPendingToken}`);

    assert.equal(idRes.status, 200);
    assert.equal(idRes.body.data.digitalId.status, 'Approved');
    assert.ok(idRes.body.data.digitalId.qrToken);
    assert.ok(idRes.body.data.digitalId.verificationUrl.includes('/verify/'));

    const verifyRes = await request(app).get(
      `/api/verify/${encodeURIComponent(idRes.body.data.digitalId.qrToken)}`
    );
    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.valid, true);
    assert.equal(verifyRes.body.data.member.name, 'Kiran Raj');
    // Ensure sensitive personal info is NOT exposed in public verification
    assert.equal(verifyRes.body.data.member.email, undefined);
    assert.equal(verifyRes.body.data.member.phone, undefined);
  });

  it('Deactivating a member revokes Digital ID access and invalidates QR verification', async () => {
    const beforeId = await request(app)
      .get('/api/members/me/digital-id')
      .set('Authorization', `Bearer ${registeredPendingToken}`);
    const qrToken = beforeId.body.data.digitalId.qrToken;

    try {
      const deactRes = await request(app)
        .patch(`/api/members/${registeredMemberMongoId}/active`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ isActive: false });

      assert.equal(deactRes.status, 200);
      assert.equal(deactRes.body.data.member.isActive, false);

      const idRes = await request(app)
        .get('/api/members/me/digital-id')
        .set('Authorization', `Bearer ${registeredPendingToken}`);
      assert.ok([401, 403].includes(idRes.status));

      const verifyRes = await request(app).get(`/api/verify/${encodeURIComponent(qrToken)}`);
      assert.equal(verifyRes.status, 200);
      assert.equal(verifyRes.body.data.valid, false);
    } finally {
      await request(app)
        .patch(`/api/members/${registeredMemberMongoId}/active`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ isActive: true });
    }
  });

  it('Payment management enforces UPI verification before marking Paid', async () => {
    // Member submits UPI payment for 2027
    const submitRes = await request(app)
      .post('/api/payments/submit')
      .set('Authorization', `Bearer ${registeredPendingToken}`)
      .send({
        year: 2027,
        method: 'UPI',
        upiTransactionId: 'UPI/2027/991122',
      });

    assert.equal(submitRes.status, 201);
    assert.equal(submitRes.body.data.payment.status, 'Pending');
    assert.equal(submitRes.body.data.payment.verificationStatus, 'Unverified');
    pendingPaymentMongoId = submitRes.body.data.payment.mongoId;

    // Admin tries to record an immediately verified UPI payment WITHOUT reference -> rejected 400
    const badUpi = await request(app)
      .post('/api/payments')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        memberId: 'PASC-2026-003',
        year: 2027,
        method: 'UPI',
        reference: '',
        verifyNow: true,
      });
    assert.equal(badUpi.status, 400);

    // Admin verifies the member-submitted UPI payment
    const verifyRes = await request(app)
      .patch(`/api/payments/${pendingPaymentMongoId}/verify`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        action: 'verify',
        reference: 'UPI/2027/991122',
      });

    assert.equal(verifyRes.status, 200);
    assert.equal(verifyRes.body.data.payment.status, 'Paid');
    assert.equal(verifyRes.body.data.payment.verificationStatus, 'Verified');
  });

  it('CRUD operations work across Events, Announcements, Committee, Rules, Minutes, and Inquiries', async () => {
    // Event CRUD + RSVP
    const evCreate = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Monsoon Literary Night',
        category: 'Cultural Festival',
        date: '2027-03-15',
        venue: 'PASC Reading Hall',
        capacity: 50,
        budget: 5000,
      });
    assert.equal(evCreate.status, 201);
    const eventId = evCreate.body.data.event.id;

    const rsvpRes = await request(app)
      .post(`/api/events/${eventId}/rsvp`)
      .set('Authorization', `Bearer ${memberToken}`)
      .send({});
    assert.equal(rsvpRes.status, 201);
    assert.equal(rsvpRes.body.data.event.registrations, 1);

    const evDel = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(evDel.status, 200);

    // Announcements CRUD
    const annCreate = await request(app)
      .post('/api/announcements')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Special Cleanliness Drive',
        content: 'Assemble at Parakkalmukku junction at 7 AM Sunday.',
        category: 'Welfare',
      });
    assert.equal(annCreate.status, 201);

    const publicAnn = await request(app).get('/api/announcements');
    assert.equal(publicAnn.status, 200);
    assert.ok(publicAnn.body.data.announcements.some((a) => a.title === 'Special Cleanliness Drive'));

    // Contact inquiry
    const inqRes = await request(app).post('/api/inquiries').send({
      name: 'Salman Faris',
      phone: '+91 98470 12345',
      topic: 'Membership Inquiry',
      message: 'When is the next committee meeting?',
    });
    assert.equal(inqRes.status, 201);

    // Committee, Rules, Minutes, Documents, Gallery, Settings read/write checks
    const commCreate = await request(app)
      .post('/api/committee')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'Rafeeq K.', role: 'Wing Convener', term: '2025–2027' });
    assert.equal(commCreate.status, 201);

    const rulesGet = await request(app).get('/api/rules');
    assert.equal(rulesGet.status, 200);
    assert.ok(rulesGet.body.data.chapters.length >= 3);

    const minutesCreate = await request(app)
      .post('/api/minutes')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Test Committee Session',
        summary: 'Discussed annual sports day logistics.',
        resolutionsText: 'Approved ground booking',
      });
    assert.equal(minutesCreate.status, 201);

    const docsGet = await request(app)
      .get('/api/documents')
      .set('Authorization', `Bearer ${memberToken}`);
    assert.equal(docsGet.status, 200);

    const galleryGet = await request(app).get('/api/gallery');
    assert.equal(galleryGet.status, 200);

    const settingsGet = await request(app).get('/api/settings');
    assert.equal(settingsGet.status, 200);
    assert.equal(settingsGet.body.data.settings.annualFee, 300);

    // Member update & delete
    const memberCreate = await request(app)
      .post('/api/members')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Temporary Member',
        phone: '+91 90000 11111',
        ward: 'Ward 1 - Market',
        feeStatus: 'Pending',
      });
    assert.equal(memberCreate.status, 201);
    const tempId = memberCreate.body.data.member.mongoId;

    const memberUpdate = await request(app)
      .put(`/api/members/${tempId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ ward: 'Ward 3 - South' });
    assert.equal(memberUpdate.status, 200);
    assert.equal(memberUpdate.body.data.member.ward, 'Ward 3 - South');

    const memberDelete = await request(app)
      .delete(`/api/members/${tempId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(memberDelete.status, 200);
  });

  it('Handles invalid inputs and logout cleanly', async () => {
    const invalidId = await request(app)
      .get('/api/events/not-a-valid-mongo-id')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(invalidId.status, 400);

    const logoutRes = await request(app).post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);
  });
});
