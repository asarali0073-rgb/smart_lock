import ContactForm from '@/components/ContactForm';
import { getProducts } from '@/lib/db';
import { site, whatsappLink } from '@/lib/site';

export const metadata = { title: 'Contact Us | SecureLux' };

export const revalidate = 60;

export default async function Contact() {
  const productNames = (await getProducts()).map((p) => p.name);
  return (
    <>
      <section className="page-head">
        <div className="wrap">
          <p className="crumb">Contact</p>
          <h1>Get in touch</h1>
          <p className="lead">Have a question about a lock or need help choosing the right one? Send us a message and our team will be glad to assist.</p>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap contact-layout">
          <div className="card form-card">
            <h2>Send a message</h2>
            <p className="muted">Complete the form and it will open a prefilled email for you to send.</p>
            <ContactForm productNames={productNames} />
          </div>

          <aside className="card info-card">
            <h2>We are here to help</h2>
            <p>Reach out about product enquiries, bulk orders, warranty or support.</p>
            <dl>
              <div><dt>Business</dt><dd>{site.name}</dd></div>
              <div><dt>Phone</dt><dd><a href={site.phoneHref}>{site.phone}</a></dd></div>
              <div><dt>WhatsApp</dt><dd><a href={whatsappLink()} target="_blank" rel="noopener noreferrer">{site.phone}</a></dd></div>
              <div><dt>Email</dt><dd><a href={`mailto:${site.email}`}>{site.email}</a></dd></div>
              <div><dt>Visit us</dt><dd>{site.address}</dd></div>
            </dl>
          </aside>
        </div>
      </section>
    </>
  );
}
