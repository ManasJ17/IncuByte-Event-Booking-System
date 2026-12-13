import { Types } from 'mongoose';
import { Booking } from '../models/Booking';
import { Event } from '../models/Event';
import { Organizer } from '../models/Organizer';
import { User } from '../models/User';

const recentBookingLookups = [
  { $lookup: { from: 'events', localField: 'event', foreignField: '_id', as: 'event' } },
  { $unwind: { path: '$event', preserveNullAndEmptyArrays: true } },
  { $lookup: { from: 'users', localField: 'user', foreignField: '_id', as: 'customer' } },
  { $unwind: { path: '$customer', preserveNullAndEmptyArrays: true } },
  {
    $project: {
      tickets: 1,
      unitPriceAtBooking: 1,
      totalPrice: 1,
      bookedAt: 1,
      status: 1,
      event: { _id: '$event._id', name: '$event.name', venue: '$event.venue', dateTime: '$event.dateTime' },
      customer: { _id: '$customer._id', name: '$customer.name', email: '$customer.email' }
    }
  }
];

export async function getOrganizerDashboard(organizerId: string) {
  const ownerId = new Types.ObjectId(organizerId);
  const now = new Date();
  const events = await Event.find({ organizerId: ownerId }).select('_id').lean();
  const eventIds = events.map((event) => event._id);
  const [totalEvents, upcomingEvents, sales, recentBookings, eventSales] = await Promise.all([
    Event.countDocuments({ organizerId: ownerId }),
    Event.countDocuments({ organizerId: ownerId, dateTime: { $gt: now } }),
    eventIds.length ? Booking.aggregate([
      { $match: { event: { $in: eventIds }, status: 'confirmed' } },
      { $group: { _id: null, confirmedBookings: { $sum: 1 }, ticketsSold: { $sum: '$tickets' }, revenue: { $sum: '$totalPrice' } } }
    ]) : [],
    eventIds.length ? Booking.aggregate([
      { $match: { event: { $in: eventIds } } },
      { $sort: { bookedAt: -1 } },
      { $limit: 10 },
      ...recentBookingLookups
    ]) : [],
    eventIds.length ? Booking.aggregate([
      { $match: { event: { $in: eventIds }, status: 'confirmed' } },
      { $group: { _id: '$event', ticketsSold: { $sum: '$tickets' }, revenue: { $sum: '$totalPrice' }, bookings: { $sum: 1 } } },
      { $lookup: { from: 'events', localField: '_id', foreignField: '_id', as: 'event' } },
      { $unwind: '$event' },
      { $project: { _id: 0, eventId: '$event._id', eventCode: '$event.eventCode', name: '$event.name', dateTime: '$event.dateTime', ticketsSold: 1, revenue: 1, bookings: 1 } },
      { $sort: { revenue: -1 } }
    ]) : []
  ]);
  return {
    totalEvents,
    upcomingEvents,
    confirmedBookings: sales[0]?.confirmedBookings || 0,
    ticketsSold: sales[0]?.ticketsSold || 0,
    revenue: sales[0]?.revenue || 0,
    recentBookings,
    eventSales
  };
}

export async function getAdminDashboard() {
  const [
    totalCustomers,
    totalOrganizers,
    pendingOrganizers,
    approvedOrganizers,
    totalEvents,
    sales,
    recentBookings,
    topOrganizers
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Organizer.countDocuments(),
    Organizer.countDocuments({ status: 'pending' }),
    Organizer.countDocuments({ status: 'approved' }),
    Event.countDocuments(),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $group: { _id: null, confirmedBookings: { $sum: 1 }, ticketsSold: { $sum: '$tickets' }, revenue: { $sum: '$totalPrice' } } }
    ]),
    Booking.aggregate([
      { $sort: { bookedAt: -1 } },
      { $limit: 10 },
      ...recentBookingLookups
    ]),
    Booking.aggregate([
      { $match: { status: 'confirmed' } },
      { $lookup: { from: 'events', localField: 'event', foreignField: '_id', as: 'event' } },
      { $unwind: '$event' },
      { $match: { 'event.organizerId': { $exists: true, $ne: null } } },
      {
        $group: {
          _id: '$event.organizerId',
          confirmedBookings: { $sum: 1 },
          ticketsSold: { $sum: '$tickets' },
          revenue: { $sum: '$totalPrice' }
        }
      },
      { $lookup: { from: 'organizers', localField: '_id', foreignField: '_id', as: 'organizer' } },
      { $unwind: '$organizer' },
      {
        $project: {
          _id: '$_id',
          name: '$organizer.name',
          organizationName: '$organizer.organizationName',
          email: '$organizer.email',
          status: '$organizer.status',
          confirmedBookings: 1,
          ticketsSold: 1,
          revenue: 1
        }
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 }
    ])
  ]);
  return {
    totalCustomers,
    totalOrganizers,
    pendingOrganizers,
    approvedOrganizers,
    totalEvents,
    confirmedBookings: sales[0]?.confirmedBookings || 0,
    ticketsSold: sales[0]?.ticketsSold || 0,
    revenue: sales[0]?.revenue || 0,
    recentBookings,
    topOrganizers
  };
}
