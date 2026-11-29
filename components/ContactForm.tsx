'use client';

import { useState } from 'react';
import { site } from '@/lib/site';

const topics = ['Product enquiry', 'Bulk / wholesale enquiry', 'Warranty and support', 'General enquiry'];

export default function ContactForm({ productNames }: { productNames: string[] }) {
  const [sent, setSent] = useState(false);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? '').trim();
    const subject = `${get('topic')}${get('product') ? ` – ${get('product')}` : ''}`;
    const body = [
      `Name: ${get('name')}`,
      `Email: ${get('email')}`,
      `Phone: ${get('phone')}`,
      get('product') ? `Product: ${get('product')}` : '',
      '',
      get('message'),
    ].filter((line, i) => line !== '' || i === 4).join('\n');
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form className="form" onSubmit={handleSubmit}>
      <div className="field-row">
        <label>Full name *<input name="name" required autoComplete="name" /></label>
        <label>Email address *<input name="email" type="email" required autoComplete="email" /></label>
      </div>
      <div className="field-row">
        <label>Phone number *<input name="phone" type="tel" required autoComplete="tel" /></label>
        <label>
          What are you interested in? *
          <select name="topic" required defaultValue="">
            <option value="" disabled>Select a topic</option>
            {topics.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
      </div>
      <label>
        Product (optional)
        <select name="product" defaultValue="">
          <option value="">Not sure yet</option>
          {productNames.map((name) => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label>Message *<textarea name="message" rows={5} required /></label>
      <button type="submit" className="pbtn pbtn-gold">Send message</button>
      {sent && <p className="form-note" role="status">Your email app should open with the message filled in. Press send there to finish.</p>}
    </form>
  );
}
