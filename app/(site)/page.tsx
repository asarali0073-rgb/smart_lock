import Link from 'next/link';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Headphones,
  Gem,
  Fingerprint,
  Wifi,
  KeyRound,
  CreditCard,
  LockKeyhole,
  Sparkles,
  Smartphone,
  DoorOpen,
} from 'lucide-react';
import ProductCard from '@/components/ProductCard';
import { HeroLock, Reveal } from '@/components/Motion';
import Lock3D from '@/components/Lock3D';
import AccessOrb from '@/components/AccessOrb';
import Stats from '@/components/Stats';
import Faq from '@/components/Faq';
import { getProducts } from '@/lib/db';

export const revalidate = 60;

const accessMethods = [
  { id: 'fingerprint', icon: Fingerprint, label: <>Fingerprint<br />access</> },
  { id: 'pin', icon: KeyRound, label: <>PIN code<br />entry</> },
  { id: 'rfid', icon: CreditCard, label: <>RFID card<br />access</> },
  { id: 'connected', icon: Wifi, label: <>Connected<br />convenience</> },
];

export default async function Home() {
  const products = (await getProducts()).slice(0, 4);
  return (
    <>
      <section className="hero">
        <div className="hero-bg" aria-hidden="true" />
        <Reveal className="hero-content">
          <p className="eyebrow gold">NEXT-GENERATION HOME ACCESS <span /></p>
          <h1>Smart Fingerprint<br /><em>Door Lock</em></h1>
          <h2>Your Home. Our Security.</h2>
          <p className="hero-copy">
            Experience intelligent access, advanced biometric security and timeless design.
          </p>
          <div className="hero-buttons">
            <Link className="btn gold-btn" href="/products">
              Explore Collection <ArrowRight size={17} />
            </Link>
            <Link className="text-link" href="/about">
              Discover SecureLux <span aria-hidden="true">↗</span>
            </Link>
          </div>
          <div className="hero-features" aria-label="Smart access methods">
            {accessMethods.map(({ id, icon: Icon, label }) => (
              <div key={id}>
                <Icon aria-hidden="true" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </Reveal>
        <HeroLock>
          <Lock3D />
        </HeroLock>
        <div className="hero-caption">SECURE ENTRY. ELEVATED LIVING.</div>
      </section>

      <section className="benefits" aria-label="Designed for everyday living">
        <div><ShieldCheck /><span><b>Thoughtful security</b><small>Access with confidence</small></span></div>
        <div><Gem /><span><b>Considered design</b><small>Made for modern spaces</small></span></div>
        <div><DoorOpen /><span><b>Keyless convenience</b><small>A simpler way to enter</small></span></div>
        <div><Truck /><span><b>Delivery options</b><small>See details at checkout</small></span></div>
        <div><Headphones /><span><b>Here to help</b><small>Ask us on WhatsApp</small></span></div>
      </section>

      <Stats />

      <section className="section collection" id="collection">
        <Reveal className="section-heading">
          <p className="eyebrow">THE SECURELUX EDIT</p>
          <h2>Smart locks for a <em>smarter home.</em></h2>
          <p>Discover a considered collection where innovation meets understated luxury.</p>
        </Reveal>
        <div className="product-grid">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
        <div className="center">
          <Link className="outline-btn" href="/products">
            Explore all smart locks <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      <section className="story-band">
        <Reveal className="story-image" aria-label="Warm, contemporary home interior" />
        <Reveal className="story-copy">
          <p className="eyebrow gold">A NEW STANDARD OF ENTRY</p>
          <h2>Confidence begins<br />at your <em>door.</em></h2>
          <p>
            We believe the way you enter your home should feel effortless. SecureLux brings
            together intuitive access, considered details and contemporary design.
          </p>
          <Link className="btn gold-btn" href="/about">
            Our philosophy <ArrowRight size={16} />
          </Link>
        </Reveal>
      </section>

      <section className="section access-section">
        <Reveal className="section-heading">
          <p className="eyebrow">INTUITIVE BY DESIGN</p>
          <h2>One considered lock.<br /><em>More ways to enter.</em></h2>
          <p>Explore the access features listed for the SecureLux S1.</p>
        </Reveal>
        <div className="access-grid">
          <Reveal className="access-card">
            <Fingerprint />
            <span className="access-index">01 / BIOMETRIC</span>
            <h3>A touch, and you’re in.</h3>
            <p>Fingerprint access puts a familiar gesture at the centre of your entry.</p>
          </Reveal>
          <Reveal className="access-card">
            <KeyRound />
            <span className="access-index">02 / PERSONAL</span>
            <h3>Your code, your entry.</h3>
            <p>PIN access offers another keyless option for day-to-day use.</p>
          </Reveal>
          <Reveal className="access-card">
            <Smartphone />
            <span className="access-index">03 / FLEXIBLE</span>
            <h3>Access that fits.</h3>
            <p>RFID card access and a mechanical key backup add flexibility.</p>
          </Reveal>
        </div>
      </section>

      <section className="section tech-section" aria-label="The secure core">
        <Reveal className="tech-copy">
          <p className="eyebrow gold">ENGINEERED TO REASSURE</p>
          <h2>Security you can <em>feel.</em></h2>
          <p>
            Layered access, encrypted credentials and a resilient core — designed so entry
            feels effortless while protection works quietly in the background. Move your
            cursor over the model to explore it.
          </p>
          <ul className="tech-points">
            <li><ShieldCheck size={16} aria-hidden="true" /> Encrypted fingerprint &amp; PIN storage</li>
            <li><KeyRound size={16} aria-hidden="true" /> Multiple independent ways to enter</li>
            <li><LockKeyhole size={16} aria-hidden="true" /> Mechanical backup on supported models</li>
          </ul>
        </Reveal>
        <div className="tech-stage" aria-hidden="true">
          <AccessOrb />
        </div>
      </section>

      <section className="quote-section">
        <Reveal className="story-quote">
          <div className="quote-mark"><Sparkles size={25} /></div>
          <p className="eyebrow">THE SECURELUX EXPERIENCE</p>
          <h2>“A more considered way<br />to come <em>home.</em>”</h2>
          <p className="quote-disclaimer">A brand statement, not a customer testimonial.</p>
        </Reveal>
        <div className="quote-side-note">
          <span className="quote-line" />
          <p>Customer stories will be shared here when verified feedback is available.</p>
        </div>
      </section>

      <Faq />

      <section className="final-cta">
        <div>
          <p className="eyebrow gold">MAKE YOUR ENTRY SMARTER</p>
          <h2>Secure your home.<br /><em>Elevate your everyday.</em></h2>
          <p>Explore smart access designed around modern living.</p>
          <Link className="btn gold-btn" href="/products">
            Shop smart locks <ArrowRight size={16} />
          </Link>
        </div>
        <div className="cta-orbit" aria-hidden="true"><LockKeyhole size={76} /></div>
      </section>
    </>
  );
}
