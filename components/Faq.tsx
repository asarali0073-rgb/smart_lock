'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

type QA = { q: string; a: string };

const faqs: QA[] = [
  {
    q: 'How does a SecureLux lock open?',
    a: 'Depending on the model, you can enter with a fingerprint, a PIN code, an RFID card, the mobile app or a mechanical key backup. Each product page lists the exact methods it supports.',
  },
  {
    q: 'What happens if the battery runs out?',
    a: 'The lock warns you well in advance as the battery gets low. Every model also keeps a mechanical or emergency-power option so you are never locked out.',
  },
  {
    q: 'Do you deliver and install?',
    a: 'Delivery options are available across the UAE and are confirmed at checkout on WhatsApp. Let us know your location and we will share timing and any installation support.',
  },
  {
    q: 'Is there a warranty?',
    a: 'Yes. Every SecureLux lock includes a warranty, and our team is reachable every day on WhatsApp for setup questions and after-sales help.',
  },
  {
    q: 'Can I manage access for family or guests?',
    a: 'On app-enabled models you can add and remove fingerprints, PINs and cards whenever you like, so you stay in control of who can enter.',
  },
];

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="section faq-section" aria-label="Frequently asked questions">
      <div className="section-heading">
        <p className="eyebrow">GOOD TO KNOW</p>
        <h2>
          Questions, <em>answered.</em>
        </h2>
        <p>The essentials before you choose your smart lock.</p>
      </div>
      <div className="faq-list">
        {faqs.map((item, i) => {
          const isOpen = open === i;
          return (
            <div className={`faq-item${isOpen ? ' open' : ''}`} key={item.q}>
              <button
                type="button"
                className="faq-q"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : i)}
              >
                <span>{item.q}</span>
                <Plus size={18} aria-hidden="true" className="faq-icon" />
              </button>
              <div className="faq-a" role="region">
                <p>{item.a}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
