import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Expand, Image as ImageIcon } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { galleryItems } from '@/data/clubData';
import { cn } from '@/utils/cn';
import { PASC_EASE } from '@/components/motion/MotionPrimitives';

const categories = ['All', 'Festivals', 'Culture', 'Sports', 'Education', 'Welfare'];

function GalleryThumbnail({ item, onSelect }) {
  const [imgError, setImgError] = useState(false);

  return (
    <motion.button
      layout
      type="button"
      onClick={() => onSelect(item)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.25, ease: PASC_EASE }}
      className="group relative overflow-hidden rounded-2xl border border-[#E5ECE9] bg-white text-left shadow-[var(--shadow-card)] hover:shadow-[var(--shadow-card-hover)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#047857] cursor-pointer"
    >
      <div className={cn('relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br', item.tone)}>
        {!imgError ? (
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white/90">
            <ImageIcon className="h-8 w-8 text-[#F3E5AB] mb-2" />
            <span className="text-xs font-semibold uppercase tracking-widest text-[#F3E5AB]">
              {item.category} • {item.year}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#022C22]/85 via-[#022C22]/20 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />

        <div className="absolute top-3 right-3 rounded-full bg-black/35 p-2 text-white backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">
          <Expand className="h-4 w-4" />
        </div>

        <div className="absolute inset-x-0 bottom-0 p-4 text-white">
          <div className="flex items-center gap-2">
            <Badge variant="dark">{item.category}</Badge>
            <span className="font-mono text-[11px] text-[#F3E5AB]">{item.year}</span>
          </div>
          <h3 className="mt-2 text-base font-bold leading-snug">{item.title}</h3>
        </div>
      </div>
    </motion.button>
  );
}

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalImgError, setModalImgError] = useState(false);
  const prefersReduced = useReducedMotion();

  const filtered =
    activeCategory === 'All'
      ? galleryItems
      : galleryItems.filter((item) => item.category === activeCategory);

  const openModal = (item) => {
    setModalImgError(false);
    setSelectedItem(item);
  };

  return (
    <section id="gallery" className="py-20 sm:py-24 bg-[#F8FAF9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Moments & Memories"
          title="Life at Parakkalmukku Arts & Cultural Club."
          description="Highlights from our festivals, sports cups, student recognition evenings, and community service camps."
        />

        {/* Category Filter Tabs */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  'relative rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer',
                  active ? 'text-white' : 'text-[#4B5563] hover:text-[#064E3B] bg-white border border-[#E5ECE9]'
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
              </button>
            );
          })}
        </div>

        {/* Photo Grid */}
        <motion.div
          layout
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((item) => (
              <GalleryThumbnail key={item.id} item={item} onSelect={openModal} />
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Lightbox Modal */}
      <Modal
        open={Boolean(selectedItem)}
        onClose={() => setSelectedItem(null)}
        title={selectedItem?.title}
        subtitle={selectedItem ? `${selectedItem.category} • ${selectedItem.year}` : ''}
        maxWidth="max-w-2xl"
      >
        {selectedItem && (
          <div className="space-y-4">
            <div
              className={cn(
                'overflow-hidden rounded-xl aspect-video bg-gradient-to-br flex items-center justify-center',
                selectedItem.tone
              )}
            >
              {!modalImgError ? (
                <img
                  src={selectedItem.image}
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
            </div>
            <p className="text-sm leading-relaxed text-[#4B5563]">{selectedItem.caption}</p>
          </div>
        )}
      </Modal>
    </section>
  );
}
