import { Event } from '../models/Event.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { recordActivity } from '../utils/activityLogger.js';

function formatEvent(ev) {
  const obj = typeof ev.toObject === 'function' ? ev.toObject() : { ...ev };
  const registrations = obj.rsvps?.length || 0;
  return {
    ...obj,
    id: obj._id.toString(),
    date: obj.date instanceof Date ? obj.date.toISOString().slice(0, 10) : String(obj.date).slice(0, 10),
    registrations,
    spotsLeft: Math.max(0, (obj.capacity || 0) - registrations),
    rsvps: undefined,
  };
}

export const listEvents = asyncHandler(async (req, res) => {
  const { category = 'All', status = 'All', search = '', includeUnpublished = 'false' } = req.query;
  const isAdmin = req.user && (req.user.role === 'Admin' || req.user.role === 'Super Admin');

  const query = {};
  if (!isAdmin || includeUnpublished !== 'true') {
    query.isPublished = true;
  }
  if (category && category !== 'All') {
    query.category = category;
  }
  if (status && status !== 'All') {
    query.status = status;
  }
  if (search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ title: regex }, { venue: regex }, { organizer: regex }];
  }

  const events = await Event.find(query).sort({ date: 1, createdAt: -1 });
  return sendSuccess(res, 200, 'Events fetched.', {
    events: events.map(formatEvent),
  });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }
  return sendSuccess(res, 200, 'Event fetched.', { event: formatEvent(event) });
});

export const createEvent = asyncHandler(async (req, res) => {
  const {
    title,
    category = 'Cultural Festival',
    date,
    time = '5:00 PM – 8:00 PM',
    venue,
    description = '',
    highlight = 'Club Program',
    capacity = 150,
    budget = 0,
    status = 'Upcoming',
    organizer = 'Executive Committee',
    isPublished = true,
  } = req.body;

  const created = await Event.create({
    title: title.trim(),
    category,
    date: new Date(date),
    time: time.trim(),
    venue: venue.trim(),
    description: description.trim(),
    highlight: highlight.trim(),
    capacity: Number(capacity) || 150,
    budget: Number(budget) || 0,
    status,
    organizer: organizer.trim(),
    isPublished,
    createdBy: req.user._id,
  });

  await recordActivity(`Created event "${created.title}"`, 'event', req.user._id);

  return sendSuccess(res, 201, 'Event created successfully.', { event: formatEvent(created) });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) {
    throw new ApiError(404, 'Event not found.');
  }

  const fields = [
    'title',
    'category',
    'time',
    'venue',
    'description',
    'highlight',
    'capacity',
    'budget',
    'status',
    'organizer',
    'isPublished',
  ];
  for (const field of fields) {
    if (req.body[field] !== undefined) event[field] = req.body[field];
  }
  if (req.body.date !== undefined) {
    event.date = new Date(req.body.date);
  }

  await event.save();
  await recordActivity(`Updated event "${event.title}"`, 'event', req.user._id);

  return sendSuccess(res, 200, 'Event updated successfully.', { event: formatEvent(event) });
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const deleted = await Event.findByIdAndDelete(req.params.id);
  if (!deleted) {
    throw new ApiError(404, 'Event not found.');
  }

  await recordActivity(`Deleted event "${deleted.title}"`, 'event', req.user._id);
  return sendSuccess(res, 200, 'Event deleted successfully.');
});

export const rsvpEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event || !event.isPublished) {
    throw new ApiError(404, 'Event not found.');
  }

  if (event.status !== 'Upcoming') {
    throw new ApiError(400, 'Seat reservation is only available for upcoming events.');
  }

  if (event.rsvps.length >= event.capacity) {
    throw new ApiError(400, 'This event has reached full capacity.');
  }

  const name = req.user?.name || req.body.name?.trim() || 'Community Guest';
  const phone = req.user?.phone || req.body.phone?.trim() || '';
  const email = req.user?.email || req.body.email?.trim().toLowerCase() || '';
  const memberId = req.memberProfile?.memberId || '';

  if (req.user) {
    const duplicate = event.rsvps.some(
      (r) => r.user && r.user.toString() === req.user._id.toString()
    );
    if (duplicate) {
      throw new ApiError(409, 'You have already reserved a seat for this event.');
    }
  } else if (phone) {
    const duplicatePhone = event.rsvps.some((r) => r.phone === phone);
    if (duplicatePhone) {
      throw new ApiError(409, 'A seat is already reserved with this phone number.');
    }
  }

  event.rsvps.push({
    user: req.user?._id || null,
    memberId,
    name,
    phone,
    email,
  });

  await event.save();

  return sendSuccess(res, 201, `Seat confirmed for "${event.title}"!`, {
    event: formatEvent(event),
  });
});
