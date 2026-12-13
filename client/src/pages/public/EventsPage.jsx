import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Calendar, Clock, MapPin, Search, TicketCheck, Users } from 'lucide-react';
import { PublicLayout } from '@/layouts/PublicLayout';
import { PageHero } from '@/components/ui/PageHero';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { PageTransition } from '@/components/motion/MotionPrimitives';
import { adminEventsList as fallbackEvents } from '@/data/adminData';
import { api, getApiErrorMessage } from '@/services/api';
import { cn } from '@/utils/cn';

const categories = ['All', 'Cultural Festival', 'Governance', 'Sports', 'Workshop'];

export function EventsPage() {
  const [events, setEvents] = useState(fallbackEvents);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [reserved, setReserved] = useState([]);

  useEffect(() => {
    api
      .get('/events')
      .then((res) => {
        const list = res.data?.data?.events;
        if (Array.isArray(list)) setEvents(list);
      })
      .catch(() => {});
  }, []);

  const filtered = events.filter((ev) => {
    const matchesCat = category === 'All' || ev.category === category;
    const matchesSearch =
      ev.title.toLowerCase().includes(search.toLowerCase()) ||
      ev.venue.toLowerCase().includes(search.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const handleRsvp = async (ev) => {
    if (ev.status === 'Completed') {
      toast('This event has already concluded.', { icon: '📅' });
      return;
    }
    if (reserved.includes(ev.id)) {
      toast('Seat already reserved for this event.', { icon: '🎟️' });
      return;
    }
    try {
      const res = await api.post(`/events/${ev.id}/rsvp`, {});
      const updated = res.data?.data?.event;
      if (updated) {
        setEvents((prev) => prev.map((item) => (item.id === ev.id ? updated : item)));
      }
      setReserved((prev) => [...prev, ev.id]);
      toast.success(res.data?.message || `Seat confirmed for ${ev.title}!`);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <PublicLayout>
      <PageTransition>
        <PageHero
          eyebrow="Programs & Calendar"
          title="Cultural festivals, sports leagues & community workshops."
          description="Browse upcoming gatherings and past milestones organized by PASC Parakkalmukku."
        />

        <section className="py-16 bg-[#F8FAF9]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'rounded-full px-4 py-2 text-xs font-semibold transition-colors cursor-pointer',
                      category === cat
                        ? 'bg-[#047857] text-white shadow-sm'
                        : 'bg-white text-[#4B5563] border border-[#E5ECE9] hover:border-[#047857]/40'
                    )}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="relative w-full md:w-72">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#9CA3AF]" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search events or venue..."
                  className="pl-10"
                />
              </div>
            </div>

            {filtered.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-base font-semibold text-[#064E3B]">No events match your filter.</p>
                <p className="mt-1 text-sm text-[#6B7280]">Try clearing the search query or selecting All categories.</p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {filtered.map((ev) => {
                  const isReserved = reserved.includes(ev.id);
                  const dateObj = new Date(ev.date);
                  const day = dateObj.toLocaleDateString('en-IN', { day: '2-digit' });
                  const month = dateObj.toLocaleDateString('en-IN', { month: 'short' }).toUpperCase();
                  return (
                    <Card key={ev.id} hoverable className="p-6 flex flex-col justify-between gap-5">
                      <div className="flex flex-col sm:flex-row gap-5">
                        <div className="flex sm:flex-col items-center justify-center gap-2 sm:gap-0 rounded-2xl bg-[#064E3B] px-5 py-3 text-white shrink-0 min-w-[84px]">
                          <span className="font-mono text-[11px] font-semibold text-[#F3E5AB]">
                            {month}
                          </span>
                          <span className="font-mono text-2xl font-bold">{day}</span>
                          <span className="font-mono text-[10px] text-emerald-100/75">
                            {dateObj.getFullYear()}
                          </span>
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap gap-2">
                            <Badge variant="emerald">{ev.category}</Badge>
                            <Badge variant={ev.status === 'Completed' ? 'neutral' : 'gold'}>
                              {ev.status}
                            </Badge>
                          </div>
                          <h3 className="mt-2.5 text-xl font-bold text-[#064E3B]">{ev.title}</h3>
                          <div className="mt-3 space-y-1.5 text-xs text-[#6B7280]">
                            <div className="flex items-center gap-2">
                              <Clock className="h-3.5 w-3.5 text-[#047857]" />
                              <span>{ev.time}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="h-3.5 w-3.5 text-[#047857]" />
                              <span>{ev.venue}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Users className="h-3.5 w-3.5 text-[#047857]" />
                              <span>
                                {ev.registrations} / {ev.capacity} registered
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#E5ECE9] pt-4">
                        <span className="text-xs text-[#6B7280]">Convener: {ev.organizer}</span>
                        <Button
                          variant={
                            ev.status === 'Completed'
                              ? 'outline'
                              : isReserved
                                ? 'secondary'
                                : 'primary'
                          }
                          size="sm"
                          onClick={() => handleRsvp(ev)}
                        >
                          {ev.status === 'Completed' ? (
                            'Archive Summary'
                          ) : isReserved ? (
                            <>
                              <TicketCheck className="h-4 w-4" />
                              Reserved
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
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </PageTransition>
    </PublicLayout>
  );
}
