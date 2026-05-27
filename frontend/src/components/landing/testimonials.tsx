'use client';

import { motion } from 'framer-motion';
import { Card, CardContent } from '@/components/ui/card';

const testimonials = [
  {
    quote: 'TeacherReport transformed how we track daily teaching. Our admins save hours every week.',
    author: 'Sarah Mitchell',
    role: 'Principal, Westview Academy',
  },
  {
    quote: 'The schedule upload feature is incredible. We imported our entire timetable in minutes.',
    author: 'James Chen',
    role: 'Admin, Riverside High',
  },
  {
    quote: 'Teachers love submitting reports directly from their daily schedule view.',
    author: 'Emily Rodriguez',
    role: 'Department Head, Oakwood School',
  },
];

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="mx-auto max-w-7xl px-6">
        <h2 className="text-center text-3xl font-bold md:text-4xl">Loved by schools worldwide</h2>
        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <Card className="h-full">
                <CardContent className="p-6">
                  <p className="text-muted-foreground">&ldquo;{t.quote}&rdquo;</p>
                  <div className="mt-6">
                    <p className="font-semibold">{t.author}</p>
                    <p className="text-sm text-muted-foreground">{t.role}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
