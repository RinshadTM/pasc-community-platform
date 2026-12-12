import React from 'react';
import {
  BookOpen,
  HeartHandshake,
  Lightbulb,
  Music,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { StaggerGrid, StaggerItem } from '@/components/motion/MotionPrimitives';
import { clubActivities } from '@/data/clubData';

const activityIconMap = {
  Music,
  Trophy,
  BookOpen,
  HeartHandshake,
  Sparkles,
  Lightbulb,
};

export function ActivitiesSection() {
  return (
    <section id="activities" className="py-20 sm:py-24 bg-white border-y border-[#E5ECE9]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Our Activities"
          title="Six active wings shaping everyday life in Parakkalmukku."
          description="From cultural stage nights and reading rooms to floodlit football and civic care, PASC keeps every generation engaged."
        />

        <StaggerGrid className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {clubActivities.map((activity) => {
            const Icon = activityIconMap[activity.icon] || Sparkles;
            return (
              <StaggerItem key={activity.id}>
                <Card hoverable className="h-full flex flex-col justify-between p-6">
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#047857] ring-1 ring-[#047857]/15">
                        <Icon className="h-6 w-6" />
                      </div>
                      <Badge variant="gold">{activity.category}</Badge>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#064E3B]">{activity.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[#4B5563]">
                      {activity.description}
                    </p>
                  </div>

                  <CardContent className="p-0 pt-6 mt-6 border-t border-[#E5ECE9] flex items-center justify-between text-xs font-semibold">
                    <span className="text-[#047857]">{activity.metrics}</span>
                    <span className="text-[#9CA3AF]">Active Year-Round</span>
                  </CardContent>
                </Card>
              </StaggerItem>
            );
          })}
        </StaggerGrid>
      </div>
    </section>
  );
}
