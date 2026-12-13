import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { connectDB, disconnectDB } from '../config/db.js';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { Member } from '../models/Member.js';
import { Committee } from '../models/Committee.js';
import { Event } from '../models/Event.js';
import { Payment } from '../models/Payment.js';
import { Announcement } from '../models/Announcement.js';
import { Gallery } from '../models/Gallery.js';
import { MeetingMinutes } from '../models/MeetingMinutes.js';
import { ClubRules } from '../models/ClubRules.js';
import { Document } from '../models/Document.js';
import { ClubSettings } from '../models/ClubSettings.js';
import { ActivityLog } from '../models/ActivityLog.js';
import { generateMemberQrToken } from './qrToken.js';

dotenv.config();

export async function ensureDefaultData({ forceSeedContent = false } = {}) {
  // Always ensure singleton ClubSettings exists
  await ClubSettings.findOneAndUpdate(
    { key: 'default' },
    { $setOnInsert: { key: 'default' } },
    { upsert: true, new: true }
  );

  // Only seed full demo club dataset when database has zero members/committee or explicitly requested
  const memberCount = await Member.countDocuments();
  const userCount = await User.countDocuments();

  if (!forceSeedContent && (memberCount > 0 || userCount > 0)) {
    return { seeded: false };
  }

  const superAdminEmail = process.env.SEED_SUPER_ADMIN_EMAIL || 'superadmin@pascparakkalmukku.org';
  const superAdminPassword = process.env.SEED_SUPER_ADMIN_PASSWORD || 'ChangeMe@123!';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@pascparakkalmukku.org';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'AdminPass@123!';
  const memberEmail = process.env.SEED_MEMBER_EMAIL || 'arjun.menon@example.com';
  const memberPassword = process.env.SEED_MEMBER_PASSWORD || 'MemberPass@123!';

  const superAdmin = await User.create({
    name: process.env.SEED_SUPER_ADMIN_NAME || 'Abdul Rasheed K.P.',
    email: superAdminEmail,
    phone: process.env.SEED_SUPER_ADMIN_PHONE || '+91 98470 42190',
    passwordHash: superAdminPassword,
    role: 'Super Admin',
    isActive: true,
  });

  const adminUser = await User.create({
    name: 'Sreejith Nair M.',
    email: adminEmail,
    phone: '+91 98472 19833',
    passwordHash: adminPassword,
    role: 'Admin',
    isActive: true,
  });

  const memberUser = await User.create({
    name: 'Arjun Menon',
    email: memberEmail,
    phone: '+91 98471 11203',
    passwordHash: memberPassword,
    role: 'Member',
    isActive: true,
  });

  const initialMembers = [
    {
      user: memberUser._id,
      memberId: 'PASC-2026-001',
      name: 'Arjun Menon',
      phone: '+91 98471 11203',
      email: memberEmail,
      ward: 'Ward 4 - East',
      wing: 'Arts & Cultural Wing',
      joinedAt: new Date('2026-07-14'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Member',
      qrToken: generateMemberQrToken('PASC-2026-001'),
      approvedBy: superAdmin._id,
      approvedAt: new Date('2026-07-15'),
    },
    {
      memberId: 'PASC-2026-002',
      name: 'Naziya Banu K.',
      phone: '+91 97452 88910',
      email: 'naziya.k@example.com',
      ward: 'Ward 2 - Central',
      wing: 'Library & Literacy',
      joinedAt: new Date('2026-11-28'),
      status: 'Pending',
      isActive: true,
      clubRole: 'Applicant',
    },
    {
      memberId: 'PASC-2026-003',
      name: 'Vishnu Prasad R.',
      phone: '+91 94470 55412',
      email: 'vishnu.r@example.com',
      ward: 'Ward 6 - North',
      wing: 'Youth Sports Wing',
      joinedAt: new Date('2026-08-02'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Volunteer',
      qrToken: generateMemberQrToken('PASC-2026-003'),
      approvedBy: superAdmin._id,
      approvedAt: new Date('2026-08-03'),
    },
    {
      memberId: 'PASC-2026-004',
      name: 'Safeer Ali P.',
      phone: '+91 96331 44019',
      email: 'safeer.ali@example.com',
      ward: 'Ward 1 - Market',
      wing: 'Youth Sports Wing',
      joinedAt: new Date('2026-12-02'),
      status: 'Pending',
      isActive: true,
      clubRole: 'Applicant',
    },
    {
      memberId: 'PASC-2026-005',
      name: 'Meera Chandran',
      phone: '+91 98950 23176',
      email: 'meera.c@example.com',
      ward: 'Ward 3 - South',
      wing: 'Arts & Cultural Wing',
      joinedAt: new Date('2026-09-19'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Cultural Wing',
      qrToken: generateMemberQrToken('PASC-2026-005'),
      approvedBy: superAdmin._id,
      approvedAt: new Date('2026-09-20'),
    },
    {
      memberId: 'PASC-2026-006',
      name: 'Riyas Muhammed',
      phone: '+91 99461 77822',
      email: 'riyas.m@example.com',
      ward: 'Ward 5 - West',
      wing: 'Social Welfare & Care',
      joinedAt: new Date('2026-10-15'),
      status: 'Rejected',
      isActive: true,
      clubRole: 'Applicant',
      rejectionReason: 'Incomplete residence verification',
    },
    {
      memberId: 'PASC-2026-007',
      name: 'Devika Suresh',
      phone: '+91 98462 34098',
      email: 'devika.s@example.com',
      ward: 'Ward 2 - Central',
      wing: 'Arts & Cultural Wing',
      joinedAt: new Date('2026-10-11'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Member',
      qrToken: generateMemberQrToken('PASC-2026-007'),
      approvedBy: adminUser._id,
      approvedAt: new Date('2026-10-12'),
    },
    {
      memberId: 'PASC-2026-008',
      name: 'Fasil Rahman K.',
      phone: '+91 97440 61209',
      email: 'fasil.rk@example.com',
      ward: 'Ward 4 - East',
      wing: 'Social Welfare & Care',
      joinedAt: new Date('2026-12-09'),
      status: 'Pending',
      isActive: true,
      clubRole: 'Applicant',
    },
    {
      memberId: 'PASC-2026-009',
      name: 'Lakshmi Priya V.',
      phone: '+91 94955 78214',
      email: 'lakshmi.v@example.com',
      ward: 'Ward 1 - Market',
      wing: 'Library & Literacy',
      joinedAt: new Date('2026-07-05'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Senior Member',
      qrToken: generateMemberQrToken('PASC-2026-009'),
      approvedBy: superAdmin._id,
      approvedAt: new Date('2026-07-06'),
    },
    {
      memberId: 'PASC-2026-010',
      name: 'Jithin Das P.',
      phone: '+91 95671 20344',
      email: 'jithin.das@example.com',
      ward: 'Ward 3 - South',
      wing: 'Youth Sports Wing',
      joinedAt: new Date('2026-11-22'),
      status: 'Approved',
      isActive: true,
      clubRole: 'Member',
      qrToken: generateMemberQrToken('PASC-2026-010'),
      approvedBy: adminUser._id,
      approvedAt: new Date('2026-11-23'),
    },
  ];

  const createdMembers = await Member.insertMany(initialMembers);
  const memberByCode = new Map(createdMembers.map((m) => [m.memberId, m]));

  memberUser.memberProfile = memberByCode.get('PASC-2026-001')._id;
  await memberUser.save();

  await Payment.insertMany([
    {
      receiptId: 'RCP-2026-412',
      member: memberByCode.get('PASC-2026-001')._id,
      memberId: 'PASC-2026-001',
      memberName: 'Arjun Menon',
      year: 2026,
      amount: 300,
      method: 'UPI',
      status: 'Paid',
      verificationStatus: 'Verified',
      upiTransactionId: 'UPI/634218990412',
      reference: 'UPI/634218990412',
      paidAt: new Date('2026-12-08'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2026-12-08'),
    },
    {
      receiptId: 'RCP-2026-411',
      member: memberByCode.get('PASC-2026-004')._id,
      memberId: 'PASC-2026-004',
      memberName: 'Safeer Ali P.',
      year: 2026,
      amount: 300,
      method: 'UPI',
      status: 'Paid',
      verificationStatus: 'Verified',
      upiTransactionId: 'UPI/634091234871',
      reference: 'UPI/634091234871',
      paidAt: new Date('2026-12-06'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2026-12-06'),
    },
    {
      receiptId: 'RCP-2026-410',
      member: memberByCode.get('PASC-2026-003')._id,
      memberId: 'PASC-2026-003',
      memberName: 'Vishnu Prasad R.',
      year: 2026,
      amount: 300,
      method: 'Cash',
      status: 'Paid',
      verificationStatus: 'Verified',
      reference: 'CASH-BK-089',
      paidAt: new Date('2026-12-03'),
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-12-03'),
    },
    {
      receiptId: 'RCP-2026-409',
      member: memberByCode.get('PASC-2026-005')._id,
      memberId: 'PASC-2026-005',
      memberName: 'Meera Chandran',
      year: 2026,
      amount: 300,
      method: 'UPI',
      status: 'Paid',
      verificationStatus: 'Verified',
      upiTransactionId: 'UPI/633114502218',
      reference: 'UPI/633114502218',
      paidAt: new Date('2026-11-29'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2026-11-29'),
    },
    {
      receiptId: 'RCP-2026-408',
      member: memberByCode.get('PASC-2026-007')._id,
      memberId: 'PASC-2026-007',
      memberName: 'Devika Suresh',
      year: 2026,
      amount: 300,
      method: 'Cash',
      status: 'Paid',
      verificationStatus: 'Verified',
      reference: 'CASH-BK-084',
      paidAt: new Date('2026-11-22'),
      verifiedBy: adminUser._id,
      verifiedAt: new Date('2026-11-22'),
    },
    {
      receiptId: 'RCP-2026-407',
      member: memberByCode.get('PASC-2026-002')._id,
      memberId: 'PASC-2026-002',
      memberName: 'Naziya Banu K.',
      year: 2026,
      amount: 300,
      method: 'UPI',
      status: 'Pending',
      verificationStatus: 'Unverified',
      reference: 'Awaiting Confirmation',
      paidAt: new Date('2026-11-28'),
    },
    {
      receiptId: 'RCP-2026-406',
      member: memberByCode.get('PASC-2026-010')._id,
      memberId: 'PASC-2026-010',
      memberName: 'Jithin Das P.',
      year: 2026,
      amount: 300,
      method: 'Cash',
      status: 'Pending',
      verificationStatus: 'Unverified',
      reference: 'Due at Office',
      paidAt: new Date('2026-11-15'),
    },
    {
      receiptId: 'RCP-2025-318',
      member: memberByCode.get('PASC-2026-001')._id,
      memberId: 'PASC-2026-001',
      memberName: 'Arjun Menon',
      year: 2025,
      amount: 300,
      method: 'UPI',
      status: 'Paid',
      verificationStatus: 'Verified',
      upiTransactionId: 'UPI/504118993001',
      reference: 'UPI/504118993001',
      paidAt: new Date('2025-02-10'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2025-02-10'),
    },
    {
      receiptId: 'RCP-2025-317',
      member: memberByCode.get('PASC-2026-009')._id,
      memberId: 'PASC-2026-009',
      memberName: 'Lakshmi Priya V.',
      year: 2025,
      amount: 300,
      method: 'Cash',
      status: 'Paid',
      verificationStatus: 'Verified',
      reference: 'CASH-BK-041',
      paidAt: new Date('2025-01-18'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2025-01-18'),
    },
    {
      receiptId: 'RCP-2024-205',
      member: memberByCode.get('PASC-2026-003')._id,
      memberId: 'PASC-2026-003',
      memberName: 'Vishnu Prasad R.',
      year: 2024,
      amount: 300,
      method: 'Cash',
      status: 'Paid',
      verificationStatus: 'Verified',
      reference: 'CASH-BK-019',
      paidAt: new Date('2024-03-04'),
      verifiedBy: superAdmin._id,
      verifiedAt: new Date('2024-03-04'),
    },
  ]);

  await Committee.insertMany([
    {
      name: 'Abu Shiyaf',
      role: 'President',
      term: '2025–2027',
      since: 'Member since 2014',
      phone: '+91 98470 42190',
      ward: 'Ward 1 - Market',
      wing: 'Executive Board',
      status: 'Active',
      initials: 'AS',
      featured: true,
      displayOrder: 1,
      responsibilities:
        'Leads executive strategy, inter-club cultural partnerships, and annual general body governance.',
    },
    {
      name: 'Muhammed Juraij P.',
      role: 'General Secretary',
      term: '2025–2027',
      since: 'Member since 2015',
      phone: '+91 98472 19833',
      ward: 'Ward 2 - Central',
      wing: 'Executive Board',
      status: 'Active',
      initials: 'MJ',
      featured: true,
      displayOrder: 2,
      responsibilities:
        'Oversees official minutes, member onboarding approvals, and event operations across all wings.',
    },
    {
      name: 'Muhammed Shabeeb A.',
      role: 'Treasurer',
      term: '2025–2027',
      since: 'Member since 2016',
      phone: '+91 97450 88214',
      ward: 'Ward 4 - East',
      wing: 'Finance & Audit',
      status: 'Active',
      initials: 'MS',
      featured: true,
      displayOrder: 3,
      responsibilities:
        'Manages annual ₹300 membership ledgers, UPI reconciliation, and quarterly audit statements.',
    },
    {
      name: 'Muhammed Hafis M.K.',
      role: 'Vice President',
      term: '2025–2027',
      since: 'Member since 2015',
      phone: '+91 94471 63011',
      ward: 'Ward 5 - West',
      wing: 'Civic Welfare',
      status: 'Active',
      initials: 'MH',
      featured: false,
      displayOrder: 4,
      responsibilities:
        'Coordinates civic outreach, youth sports committees, and community welfare initiatives.',
    },
    {
      name: 'Muhammed Anshad K.',
      role: 'Cultural Convener',
      term: '2025–2027',
      since: 'Member since 2018',
      phone: '+91 98951 77420',
      ward: 'Ward 3 - South',
      wing: 'Arts & Culture',
      status: 'Active',
      initials: 'MA',
      featured: false,
      displayOrder: 5,
      responsibilities:
        'Curates stage arts festivals, Kalotsavam competitions, and heritage workshops.',
    },
    {
      name: 'Muhammed Sinan P.',
      role: 'Joint Secretary',
      term: '2025–2027',
      since: 'Member since 2019',
      phone: '+91 96330 51928',
      ward: 'Ward 6 - North',
      wing: 'Digital & Records',
      status: 'Active',
      initials: 'SP',
      featured: false,
      displayOrder: 6,
      responsibilities:
        'Leads digital records, QR ID card issuance, and volunteer scheduling for major club events.',
    },
    {
      name: 'K. V. Balachandran',
      role: 'Patron & Advisor',
      term: '2023–2025',
      since: 'Member since 2004',
      phone: '+91 94473 10294',
      ward: 'Ward 2 - Central',
      wing: 'Advisory Council',
      status: 'Emeritus',
      initials: 'KB',
      featured: false,
      displayOrder: 7,
      responsibilities:
        'Constitution advisory, scholarship fund mentorship, and mediation.',
    },
  ]);

  await Event.insertMany([
    {
      title: 'Parakkalmukku Kalotsavam 2026',
      category: 'Cultural Festival',
      date: new Date('2026-12-27'),
      time: '5:30 PM – 10:00 PM',
      venue: 'PASC School Auditorium, Parakkalmukku',
      description:
        'Annual flagship evening of classical dance, folk ensemble performances, and local talent awards.',
      highlight: 'Flagship Event',
      capacity: 200,
      budget: 28500,
      status: 'Upcoming',
      organizer: 'Muhammed Anshad K.',
      isPublished: true,
    },
    {
      title: 'Annual General Body & Audit Meet',
      category: 'Governance',
      date: new Date('2027-01-10'),
      time: '10:00 AM – 1:00 PM',
      venue: 'PASC Reading Hall, Ground Floor',
      description:
        'Presentation of the 2026 financial report, membership fee audit, and 2027 calendar ratification.',
      highlight: 'Members Mandatory',
      capacity: 200,
      budget: 4500,
      status: 'Upcoming',
      organizer: 'Muhammed Juraij P.',
      isPublished: true,
    },
    {
      title: 'Emerald Cup 7s Floodlit Football',
      category: 'Sports',
      date: new Date('2027-01-24'),
      time: '6:30 PM – 9:30 PM',
      venue: 'Parakkalmukku School Ground',
      description:
        'Inter-ward knockout tournament celebrating youth sportsmanship and community spirit.',
      highlight: '16 Teams',
      capacity: 40,
      budget: 18000,
      status: 'Upcoming',
      organizer: 'Muhammed Hafis M.K.',
      isPublished: true,
    },
    {
      title: 'Youth Career & AI Literacy Workshop',
      category: 'Workshop',
      date: new Date('2027-02-07'),
      time: '2:30 PM – 5:30 PM',
      venue: 'PASC Digital Learning Annex',
      description:
        'Practical mentoring on modern tech careers, scholarships, and creative digital tools for students.',
      highlight: 'Free for Members',
      capacity: 60,
      budget: 3200,
      status: 'Upcoming',
      organizer: 'Muhammed Sinan P.',
      isPublished: true,
    },
    {
      title: 'Onam Athappookkalam & Community Sadhya',
      category: 'Cultural Festival',
      date: new Date('2026-09-14'),
      time: '9:00 AM – 3:30 PM',
      venue: 'PASC Grounds, Parakkalmukku',
      description: 'Annual floral carpet showcase and community feast across all wards.',
      highlight: 'Completed',
      capacity: 420,
      budget: 42000,
      status: 'Completed',
      organizer: 'Executive Committee',
      isPublished: true,
    },
  ]);

  await Announcement.insertMany([
    {
      title: '2026–2027 Annual ₹300 Subscription Renewal Open',
      content:
        'Members may remit the annual ₹300 fee via UPI or Cash at the Reading Hall desk. Approved members receive active Digital QR Membership IDs immediately after verification.',
      category: 'Governance',
      pinned: true,
      isPublished: true,
    },
    {
      title: 'Kalotsavam 2026 Stage Rehearsal Schedule',
      content:
        'Cultural troupes performing at Parakkalmukku Kalotsavam 2026 are requested to report at the PASC Auditorium at 4:00 PM on December 26 for sound and lighting checks.',
      category: 'Event',
      pinned: false,
      isPublished: true,
    },
  ]);

  await Gallery.insertMany([
    {
      title: 'Onam Athappookkalam & Sadhya',
      category: 'Festivals',
      year: '2026',
      caption: 'Over 400 neighbors gathered for our annual floral carpet competition and traditional feast.',
      image:
        'https://images.unsplash.com/photo-1604608672516-f1b9b1d37076?auto=format&fit=crop&w=900&q=80',
      tone: 'from-emerald-900 via-emerald-700 to-amber-600',
      isPublished: true,
    },
    {
      title: 'Annual Kalotsavam Stage Night',
      category: 'Culture',
      year: '2026',
      caption: 'Young performers lighting up the main auditorium during the cultural finale.',
      image:
        'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=900&q=80',
      tone: 'from-emerald-950 via-teal-800 to-emerald-600',
      isPublished: true,
    },
    {
      title: 'Floodlit Sevens Football Final',
      category: 'Sports',
      year: '2025',
      caption: 'Packed sidelines cheering for the Parakkalmukku Emerald Cup championship match.',
      image:
        'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=900&q=80',
      tone: 'from-emerald-800 via-emerald-900 to-slate-900',
      isPublished: true,
    },
    {
      title: 'Community Reading Room Revival',
      category: 'Education',
      year: '2026',
      caption: 'New Malayalam and English literature wing inaugurated for students and senior citizens.',
      image:
        'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
      tone: 'from-teal-900 via-emerald-800 to-amber-700',
      isPublished: true,
    },
    {
      title: 'Blood Donation & Health Camp',
      category: 'Welfare',
      year: '2026',
      caption: '86 volunteer donors contributed in collaboration with Kozhikode Medical College.',
      image:
        'https://images.unsplash.com/photo-1559027615-cd4628902d4a?auto=format&fit=crop&w=900&q=80',
      tone: 'from-emerald-900 via-emerald-700 to-teal-600',
      isPublished: true,
    },
    {
      title: 'Student Excellence Award Ceremony',
      category: 'Education',
      year: '2025',
      caption: 'Honoring SSLC and Plus-Two top scorers from Parakkalmukku with gold medallions.',
      image:
        'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=900&q=80',
      tone: 'from-emerald-950 via-emerald-800 to-yellow-700',
      isPublished: true,
    },
  ]);

  await MeetingMinutes.insertMany([
    {
      minutesId: 'MIN-2026-12',
      title: 'December Executive Committee & Kalotsavam Planning',
      date: new Date('2026-12-05'),
      chairperson: 'Abdul Rasheed K.P.',
      attendeesCount: 14,
      quorum: 'Met (14/15)',
      status: 'Approved',
      fileName: 'PASC_Minutes_Dec_2026.pdf',
      fileSize: '420 KB',
      summary:
        'Finalized stage lighting budget, cultural troupe sequence, and QR ticket verification for Kalotsavam 2026.',
      resolutions: [
        'Approved ₹28,500 budget allocation for Parakkalmukku Kalotsavam 2026.',
        'Assigned volunteer marshals from Wards 1–6 for crowd & parking coordination.',
        'Verified 18 new membership applications for Q4 2026.',
      ],
      isPublished: true,
    },
    {
      minutesId: 'MIN-2026-11',
      title: 'Annual Fee Audit & Digital QR Card Rollout Review',
      date: new Date('2026-11-14'),
      chairperson: 'Abdul Rasheed K.P.',
      attendeesCount: 13,
      quorum: 'Met (13/15)',
      status: 'Approved',
      fileName: 'PASC_Minutes_Nov_2026.pdf',
      fileSize: '385 KB',
      summary:
        'Reviewed ₹300 annual fee collection across UPI & Cash channels and approved digital QR pass format.',
      resolutions: [
        'Confirmed 89% collection rate for 2026 cycle as of mid-November.',
        'Approved unified UPI QR desk receipts verified by Treasurer.',
        'Scheduled Annual General Body Meet for January 10, 2027.',
      ],
      isPublished: true,
    },
    {
      minutesId: 'MIN-2026-10',
      title: 'Reading Room Expansion & Student Award Committee',
      date: new Date('2026-10-18'),
      chairperson: 'Muhammed Hafis M.K.',
      attendeesCount: 11,
      quorum: 'Met (11/15)',
      status: 'Draft',
      fileName: 'PASC_Minutes_Oct_2026_Draft.pdf',
      fileSize: '295 KB',
      summary:
        'Discussed procurement of 240 new Malayalam literary titles and criteria for SSLC/Plus-Two merit awards.',
      resolutions: [
        'Allocated ₹12,000 towards new library shelving and Malayalam classics.',
        'Formed 3-member jury for annual student merit medallions.',
      ],
      isPublished: false,
    },
  ]);

  await ClubRules.insertMany([
    {
      chapter: 'Chapter I',
      title: 'Name, Identity & Objectives (പേരും ലക്ഷ്യങ്ങളും)',
      order: 1,
      isPublished: true,
      articles: [
        {
          code: 'Art. 1.1',
          heading: 'Official Name & Jurisdiction',
          text: 'The organization shall be known as Parakkalmukku Arts & Cultural Club (PASC), operating across Parakkalmukku and adjoining wards in Malappuram district, Kerala.',
        },
        {
          code: 'Art. 1.2',
          heading: 'Non-Partisan Cultural & Civic Mission',
          text: 'PASC functions strictly as a secular, non-partisan arts, sports, literary, and social welfare body dedicated to community harmony and youth development.',
        },
      ],
    },
    {
      chapter: 'Chapter II',
      title: 'Membership & Annual Subscription (അംഗത്വവും വാർഷിക വരിസംഖ്യയും)',
      order: 2,
      isPublished: true,
      articles: [
        {
          code: 'Art. 2.1',
          heading: 'Eligibility & Committee Approval',
          text: 'Any resident aged 18 or above who subscribes to PASC’s constitution may apply. Membership becomes active upon Executive Committee verification and fee settlement.',
        },
        {
          code: 'Art. 2.2',
          heading: 'Annual Fee of ₹300',
          text: 'Every active member shall remit an annual subscription of ₹300 (INR Three Hundred only) via official club UPI or Cash receipt at the club office before March 31 each year.',
        },
        {
          code: 'Art. 2.3',
          heading: 'Digital QR ID Card',
          text: 'Approved members receive an official PASC Digital QR ID Card granting entry to General Body sessions, voting rights, and priority event registration.',
        },
      ],
    },
    {
      chapter: 'Chapter III',
      title: 'Executive Committee & Financial Transparency (ഭരണസമിതിയും സാമ്പത്തിക സുതാര്യതയും)',
      order: 3,
      isPublished: true,
      articles: [
        {
          code: 'Art. 3.1',
          heading: 'Term & Office Bearers',
          text: 'The General Body elects a 15-member Executive Committee—including President, Vice President, General Secretary, Joint Secretary, Treasurer, and Wing Conveners—for a 2-year term.',
        },
        {
          code: 'Art. 3.2',
          heading: 'Open Audit Mandate',
          text: 'All income and expenditure vouchers shall be reconciled monthly by the Treasurer and presented openly at the Annual General Body Meet.',
        },
      ],
    },
  ]);

  await Document.insertMany([
    {
      docId: 'DOC-001',
      title: 'PASC Audited Financial Statement FY 2025–26',
      category: 'Financial',
      format: 'PDF',
      size: '1.4 MB',
      uploadedBy: 'Muhammed Shabeeb A.',
      uploadedAt: new Date('2026-11-30'),
      downloads: 94,
      access: 'All Members',
      summary: 'Complete income, ₹300 subscription ledger, event expenditure, and bank balance verification.',
    },
    {
      docId: 'DOC-002',
      title: 'PASC Niyamavali (Club Constitution) — Bilingual Edition',
      category: 'Governance',
      format: 'PDF',
      size: '860 KB',
      uploadedBy: 'Muhammed Juraij P.',
      uploadedAt: new Date('2026-01-15'),
      downloads: 172,
      access: 'Public',
      summary: 'Official bilingual Malayalam & English club bylaws, committee powers, and disciplinary rules.',
    },
    {
      docId: 'DOC-003',
      title: 'Kalotsavam 2026 Stage Schedule & Guidelines',
      category: 'Events',
      format: 'PDF',
      size: '610 KB',
      uploadedBy: 'Muhammed Anshad K.',
      uploadedAt: new Date('2026-12-07'),
      downloads: 63,
      access: 'Public',
      summary: 'Time slots, green-room reporting instructions, and judging rubric for all 14 stage items.',
    },
    {
      docId: 'DOC-004',
      title: 'Membership Application & Renewal Form (Printable)',
      category: 'Forms',
      format: 'DOCX',
      size: '245 KB',
      uploadedBy: 'Muhammed Sinan P.',
      uploadedAt: new Date('2026-02-01'),
      downloads: 128,
      access: 'Public',
      summary: 'Offline printable application sheet for residents registering via Cash at the club office.',
    },
    {
      docId: 'DOC-005',
      title: 'Emerald Cup 7s Football Tournament Rulebook',
      category: 'Sports',
      format: 'PDF',
      size: '510 KB',
      uploadedBy: 'Muhammed Hafis M.K.',
      uploadedAt: new Date('2026-12-01'),
      downloads: 47,
      access: 'All Members',
      summary: 'Team roster limits, match duration, fair-play points, and referee regulations.',
    },
  ]);

  await ActivityLog.insertMany([
    {
      title: 'UPI payment verified for Arjun Menon (₹300)',
      type: 'payment',
      actor: superAdmin._id,
    },
    {
      title: 'New membership application submitted by Fasil Rahman K.',
      type: 'member',
    },
    {
      title: 'December Executive Committee minutes published',
      type: 'document',
      actor: adminUser._id,
    },
    {
      title: 'Kalotsavam 2026 stage schedule PDF uploaded',
      type: 'event',
      actor: adminUser._id,
    },
  ]);

  return { seeded: true };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  connectDB(env.mongodbUri)
    .then(async () => {
      const result = await ensureDefaultData({ forceSeedContent: false });
      console.log(result.seeded ? 'Database seeded successfully.' : 'Database already initialized.');
      await disconnectDB();
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed error:', err);
      process.exit(1);
    });
}
