import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Clock, MapPin, TicketCheck, Users } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { upcomingEvents as fallbackEvents } from '@/data/clubData';
import { api, getApiErrorMessage } from '@/services/api';

function getDateParts(dateStr) {
  const date = new Date(dateStr);
  return {
    day: date.toLocaleDateString('en-IN', { day: '2-digit' }),
    month: date.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase(),
    year: date.getFullYear(),
  };
}

export function EventsSection() {
  const [events, setEvents] = useState(fallbackEvents);
  const [reservedIds, setReservedIds] = useState([]);

  useEffect(() => {
    api
      .get('/events?status=Upcoming')
      .then((res) => {
        const list = res.data?.data?.events;
        if (Array.isArray(list) && list.length > 0) setEvents(list.slice(0, 4));
      })
      .catch(() => {});
  }, []);

  const handleRsvp = async (eventItem) => {
    if (reservedIds.includes(eventItem.id)) {
      toast('You have already reserved a seat for this event.', { icon: '🎟️' });
      return;
    }
    try {
      const res = await api.post(`/events/${eventItem.id}/rsvp`, {});
      const updated = res.data?.data?.event;
      if (updated) {
        setEvents((prev) => prev.map((e) => (e.id === eventItem.id ? updated : e)));
      }
      setReservedIds((prev) => [...prev, eventItem.id]);
      toast.success(res.data?.message || `Seat reserved for "${eventItem.title}"!`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section id="events" className="py-20 sm:py-24 bg-white border-y border-[#E5ECE9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Events Calendar"
          title="Upcoming programs, meets & cultural evenings."
          description="Reserve your participation early for club gatherings, sports tournaments, and annual general body sessions."
        />

        <StaggerGrid className="mt-14 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {events.map((eventItem) => {
            const { day, month, year } = getDateParts(eventItem.date);
            const isReserved = reservedIds.includes(eventItem.id);

            return (
              <StaggerItem key={eventItem.id}>
                <Card hoverable className="h-full p-6 flex flex-col justify-between gap-6">
                  <div className="flex flex-col sm:flex-row gap-5">
                    {/* Calendar Tile */}
                    <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-0 rounded-2xl bg-gradient-to-b from-[#064E3B] to-[#047857] px-5 py-3 sm:py-4 text-white shrink-0 shadow-sm min-w-[84px]">
                      <span className="font-mono text-[11px] font-semibold tracking-widest text-[#F3E5AB]">
                        {month}
                      </span>
                      <span className="font-mono text-2xl sm:text-3xl font-bold leading-none sm:my-1">
                        {day}
                      </span>
                      <span className="font-mono text-[10px] text-emerald-100/75">{year}</span>
                    </div>

                    {/* Event Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="emerald">{eventItem.category}</Badge>
                        <Badge variant="gold">{eventItem.highlight}</Badge>
                      </div>

                      <h3 className="mt-3 text-xl font-bold text-[#064E3B] leading-snug">
                        {eventItem.title}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                        {eventItem.description}
                      </p>

                      <div className="mt-4 space-y-1.5 text-xs text-[#6B7280]">
                        <div className="flex items-center gap-2">
                          <Clock className="h-3.5 w-3.5 text-[#047857]" />
                          <span>{eventItem.time}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                          <span className="truncate">{eventItem.venue}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5ECE9] pt-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4B5563]">
                      <Users className="h-3.5 w-3.5 text-[#047857]" />
                      {Math.max(0, eventItem.spotsLeft ?? 0)} spots available
                    </span>

                    <Button
                      variant={isReserved ? 'secondary' : 'primary'}
                      size="sm"
                      onClick={() => handleRsvp(eventItem)}
                    >
                      {isReserved ? (
                        <>
                          <TicketCheck className="h-4 w-4" />
                          Seat Reserved
                        </>
                      ) : (
                        <>
                          <Calendar className="h-4 w-4" />
                          Reserve Seat
                        </>
                      )}
                    </Button>
                  </div>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
