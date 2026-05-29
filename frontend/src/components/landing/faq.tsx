'use client';

import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

const faqs = [
  {
    q: 'How do teachers submit daily reports?',
    a: 'Teachers view their Today\'s Schedule and submit a report for each period with topic covered, homework, and attendance.',
  },
  {
    q: 'Can I upload schedules from Excel?',
    a: 'Yes! Upload CSV or Excel files, preview the parsed data, validate conflicts, and confirm import.',
  },
  {
    q: 'Is there a free trial?',
    a: 'All new admin accounts start with a 14-day Pro trial. No credit card required.',
  },
  {
    q: 'How does role-based access work?',
    a: 'Admins manage their school, teachers access only their schedules and reports, and super admins monitor the entire platform.',
  },
];

export function FAQ() {
  return (
    <section id="faq" className="bg-gray-50 py-24">
      <div className="mx-auto max-w-3xl px-6">
        <h2 className="text-center text-3xl font-bold text-gray-900">Frequently asked questions</h2>
        <Accordion.Root type="single" collapsible className="mt-12 space-y-4">
          {faqs.map((faq, i) => (
            <Accordion.Item key={i} value={`item-${i}`} className="rounded-2xl border border-gray-200 bg-white">
              <Accordion.Header>
                <Accordion.Trigger className="flex w-full items-center justify-between p-4 text-left font-medium [&[data-state=open]>svg]:rotate-180">
                  {faq.q}
                  <ChevronDown className="h-4 w-4 shrink-0 transition-transform" />
                </Accordion.Trigger>
              </Accordion.Header>
              <Accordion.Content className="overflow-hidden data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                <p className="px-4 pb-4 text-sm text-gray-600">{faq.a}</p>
              </Accordion.Content>
            </Accordion.Item>
          ))}
        </Accordion.Root>
      </div>
    </section>
  );
}
