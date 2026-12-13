import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, Image as ImageIcon, Sparkles } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { galleryItems as fallbackGalleryItems } from '@/data/clubData';
import { api, resolveAssetUrl } from '@/services/api';
import { cn } from '@/utils/cn';
import { PASC_EASE, Reveal } from '@/components/motion/MotionPrimitives';

const categories = ['All', 'Festivals', 'Culture', 'Sports', 'Education', 'Welfare'];

function GalleryThumbnail({ item, index, onSelect, prefersReduced }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.button
      layout={!prefersReduced}
      type="button"
      onClick={() => onSelect(item)}
      initial={prefersReduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      exit={prefersReduced ? undefined : { opacity: 0, scale: 0.92, y: 12 }}
      viewport={{ once: true, amount: 0.12 }}
      whileHover={prefersReduced ? undefined : { y: -6 }}
      whileTap={prefersReduced ? undefined : { scale: 0.985 }}
      transition={{
        duration: 0.42,
        delay: prefersReduced ? 0 : Math.min(index * 0.06, 0.3),
        ease: PASC_EASE,
      }}
      className="group relative overflow-hidden rounded-2xl border border-[#E5ECE9] bg-white text-left shadow-[var(--shadow-card)] hover:border-[#D4AF37]/45 hover:shadow-[var(--shadow-card-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] cursor-pointer"
    >
      <div className={cn('relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br', item.tone)}>
        {!imgError ? (
          <img
            src={resolveAssetUrl(item.image)}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white/90">
            <ImageIcon className="h-8 w-8 text-[#F3E5AB] mb-2" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#F3E5AB]">
              {item.category} • {item.year}
            </span>
          </div>
        )}

        {/* Gradient Scrim */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#022C22]/90 via-[#022C22]/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity duration-300" />

        {/* Subtle Gold Shimmer Sweep on Hover */}
        {!prefersReduced && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-[#F3E5AB]/15 to-transparent transition-transform duration-700 ease-out group-hover:translate-x-full"
          />
        )}

        {/* Animated Expand Action Pill */}
        <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-full border border-white/20 bg-[#022C22]/65 px-2.5 py-1.5 text-[11px] font-medium text-[#F3E5AB] backdrop-blur-md opacity-0 -translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
          <Expand className="h-3.5 w-3.5" />
          <span>View</span>
        </div>

        {/* Bottom Caption */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-white transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="flex items-center gap-2">
            <Badge variant="dark">{item.category}</Badge>
            <span className="font-mono text-[11px] text-[#F3E5AB]">{item.year}</span>
          </div>
          <h3 className="mt-2 text-base font-bold leading-snug">{item.title}</h3>
          <p className="mt-1 line-clamp-1 text-xs text-emerald-100/75 opacity-0 max-h-0 group-hover:opacity-100 group-hover:max-h-6 transition-all duration-300">
            {item.caption}
          </p>
        </div>
      </div>
    </motion.button>
  );
}

export function GallerySection() {
  const [items, setItems] = useState(fallbackGalleryItems);
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalImgError, setModalImgError] = useState(false);
  const [slideDirection, setSlideDirection] = useState(1);
  const prefersReduced = useReducedMotion();

  useEffect(() => {
    api
      .get('/gallery')
      .then((res) => {
        const list = res.data?.data?.items;
        if (Array.isArray(list) && list.length > 0) setItems(list);
      })
      .catch(() => {});
  }, []);

  const filtered =
    activeCategory === 'All'
      ? items
      : items.filter((item) => item.category === activeCategory);

  const selectedIndex = selectedItem
    ? filtered.findIndex((item) => item.id === selectedItem.id)
    : -1;

  const openModal = (item) => {
    setModalImgError(false);
    setSlideDirection(1);
    setSelectedItem(item);
  };

  const navigateLightbox = (direction) => {
    if (filtered.length <= 1 || selectedIndex < 0) return;
    setSlideDirection(direction);
    setModalImgError(false);
    const nextIndex = (selectedIndex + direction + filtered.length) % filtered.length;
    setSelectedItem(filtered[nextIndex]);
  };

  useEffect(() => {
    if (!selectedItem) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'ArrowRight') navigateLightbox(1);
      if (e.key === 'ArrowLeft') navigateLightbox(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedItem, selectedIndex, filtered]);

  return (
    <section id="gallery" className="relative overflow-hidden py-20 sm:py-24 bg-[#F8FAF9]">
      {/* Subtle Ambient Dot & Glow Backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-pasc-dots opacity-45" />
      <motion.div
        aria-hidden="true"
        animate={
          prefersReduced
            ? undefined
            : { scale: [1, 1.08, 1], opacity: [0.16, 0.28, 0.16] }
        }
        transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-80 w-[34rem] rounded-full bg-[#047857]/10 blur-3xl"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Moments & Memories"
          title="Life at Parakkalmukku Arts & Sports Club."
          description="Highlights from our festivals, sports cups, student recognition evenings, and community service camps."
        />

        {/* Animated Category Filter Tabs */}
        <Reveal delay={0.08} className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                  active
                    ? 'text-white'
                    : 'text-[#4B5563] hover:text-[#064E3B] bg-white border border-[#E5ECE9]'
                )}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'galleryFilterPill'}
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 rounded-full bg-[#047857] shadow-sm"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </motion.button>
            );
          })}
        </Reveal>

        {/* Animated Photo Grid */}
        <motion.div
          layout={!prefersReduced}
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item, idx) => (
              <GalleryThumbnail
                key={item.id}
                item={item}
                index={idx}
                onSelect={openModal}
                prefersReduced={prefersReduced}
              />
            ))}
          </AnimatePresence>
        </motion.div>

        <Reveal delay={0.12} className="mt-8 flex items-center justify-center gap-2 text-xs text-[#6B7280]">
          <Sparkles className="h-3.5 w-3.5 text-[#D4AF37]" />
          <span>Showing {filtered.length} curated moments • Click any card to inspect</span>
        </Reveal>
      </div>

      {/* Animated Lightbox Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title}
        subtitle={
          selectedItem
            ? `${selectedItem.category} • ${selectedItem.year} (${selectedIndex + 1} of ${filtered.length})`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {selectedItem && (
          <div className="space-y-4">
            <div className="relative overflow-hidden rounded-xl">
              <AnimatePresence mode="wait" custom={slideDirection}>
                <motion.div
                  key={selectedItem.id}
                  custom={slideDirection}
                  initial={
                    prefersReduced
                      ? false
                      : { opacity: 0, x: slideDirection * 32, scale: 0.98 }
                  }
                  animate={{ opacity: 1, x: 0, scale: 1 }}
                  exit={
                    prefersReduced
                      ? undefined
                      : { opacity: 0, x: slideDirection * -32, scale: 0.98 }
                  }
                  transition={{ duration: 0.28, ease: PASC_EASE }}
                  className={cn(
                    'overflow-hidden rounded-xl aspect-video bg-gradient-to-br flex items-center justify-center',
                    selectedItem.tone
                  )}
                >
                  {!modalImgError ? (
                    <img
                      src={resolveAssetUrl(selectedItem.image)}
                      alt={selectedItem.title}
                      onError={() => setModalImgError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="text-center text-white p-8">
                      <ImageIcon className="h-10 w-10 mx-auto text-[#F3E5AB] mb-2" />
                      <p className="text-sm font-semibold">{selectedItem.title}</p>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>

              {filtered.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    aria-label="Previous photo"
                    className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#022C22]/75 text-white backdrop-blur-md hover:bg-[#047857] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    aria-label="Next photo"
                    className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-[#022C22]/75 text-white backdrop-blur-md hover:bg-[#047857] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}
            </div>

            <p className="text-sm leading-relaxed text-[#4B5563]">{selectedItem.caption}</p>
          </div>
        )}
      </Modal>
    </section>
  );
}
