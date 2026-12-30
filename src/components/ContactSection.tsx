import { CheckCircle2, Mail, MapPin, Phone } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { buildWhatsAppUrl, CONTACT_INFO, LocalizedContent } from '../data/content';
import { trackWhatsAppClick } from '../lib/analytics';
import { submitInquiry } from '../lib/siteConfig';
import { trackConversionEvent } from '../lib/trackingPixels';

interface ContactSectionProps {
  content: LocalizedContent['contactSection'];
  whatsappPreset: string;
  contactOverrides?: {
    address: string;
    phoneDisplay: string;
    phoneRaw: string;
    email: string;
    secondaryEmail: string;
  };
}

export function ContactSection({ content, whatsappPreset, contactOverrides }: ContactSectionProps) {
  const info = contactOverrides ?? {
    address: CONTACT_INFO.address,
    phoneDisplay: CONTACT_INFO.phoneDisplay,
    phoneRaw: CONTACT_INFO.phoneRaw,
    email: CONTACT_INFO.email,
    secondaryEmail: 'madtrackz@yahoo.com',
  };
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [service, setService] = useState(content.serviceOptions[0]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setService(content.serviceOptions[0]);
  }, [content.serviceOptions]);

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!name.trim() || !validEmail || !message.trim()) {
      setError(content.validationError);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await submitInquiry({ name, email, service, message });
    } catch (err) {
      console.warn('Could not store inquiry in Firestore:', err);
    } finally {
      trackConversionEvent('lead', { service });
      setSubmitting(false);
      setSubmitted(true);
    }
  };

  const handleReset = () => {
    setName('');
    setEmail('');
    setMessage('');
    setError('');
    setSubmitted(false);
  };

  return (
    <section
      id="contact"
      className="scroll-mt-20 py-20 sm:py-28 border-t border-neutral-200 dark:border-neutral-800/80"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Direct contact details */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
              {content.kicker}
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-neutral-950 dark:text-white leading-[1.1]">
              {content.heading}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-neutral-600 dark:text-neutral-400">
              {content.description}
            </p>

            <dl className="mt-8 divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-b border-neutral-200 dark:border-neutral-800">
              <div className="py-4 flex items-start gap-3.5">
                <MapPin className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                <div>
                  <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {content.addressLabel}
                  </dt>
                  <dd className="mt-0.5 text-sm sm:text-[15px] font-medium text-neutral-950 dark:text-white">
                    {info.address}
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Phone className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                <div>
                  <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {content.phoneLabel}
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${info.phoneRaw}`}
                      className="font-mono text-sm sm:text-[15px] tabular-nums font-medium text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                    >
                      {info.phoneDisplay}
                    </a>
                  </dd>
                </div>
              </div>

              <div className="py-4 flex items-start gap-3.5">
                <Mail className="h-4 w-4 text-amber-500 mt-1 shrink-0" />
                <div>
                  <dt className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                    {content.emailLabel}
                  </dt>
                  <dd className="mt-0.5 space-y-1">
                    <a
                      href={`mailto:${info.email}`}
                      className="block text-sm sm:text-[15px] font-medium text-neutral-950 dark:text-white hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                    >
                      {info.email}
                    </a>
                    <a
                      href={`mailto:${info.secondaryEmail}`}
                      className="block text-sm text-neutral-600 dark:text-neutral-400 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                    >
                      {info.secondaryEmail}
                    </a>
                  </dd>
                </div>
              </div>
            </dl>
          </div>

          {/* Validated inquiry form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#131317] p-6 sm:p-8">
              <h3 className="font-display text-xl font-semibold text-neutral-950 dark:text-white">
                {content.formTitle}
              </h3>

              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="h-10 w-10 text-amber-500 mx-auto" />
                  <h4 className="mt-3 font-display text-xl font-semibold text-neutral-950 dark:text-white">
                    {content.successTitle}
                  </h4>
                  <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400 max-w-md mx-auto">
                    {content.successBody}
                  </p>
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    <a
                      href={buildWhatsAppUrl(
                        `${whatsappPreset}\n\nName: ${name}\nService: ${service}\nDetails: ${message}`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackWhatsAppClick('confirmation');
                        trackConversionEvent('whatsappClick', { source: 'confirmation' });
                      }}
                      className="px-4 py-2.5 rounded-md bg-[#25D366] hover:bg-[#20bd5a] text-[#072b15] text-sm font-semibold transition-colors"
                    >
                      {content.whatsappAltLabel}
                    </a>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="px-4 py-2.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors cursor-pointer"
                    >
                      {content.resetForm}
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block">
                      <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                        {content.nameLabel}
                      </span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={content.namePlaceholder}
                        className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      />
                    </label>
                    <label className="block">
                      <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                        {content.emailFieldLabel}
                      </span>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={content.emailPlaceholder}
                        className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {content.serviceLabel}
                    </span>
                    <select
                      value={service}
                      onChange={(e) => setService(e.target.value)}
                      className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1a1a20] px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
                    >
                      {content.serviceOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block">
                    <span className="text-xs font-medium text-neutral-700 dark:text-neutral-300">
                      {content.messageLabel}
                    </span>
                    <textarea
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={content.messagePlaceholder}
                      className="mt-1.5 w-full rounded-md border border-neutral-300 dark:border-neutral-700 bg-transparent px-3.5 py-2.5 text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 resize-y"
                    />
                  </label>

                  {error && (
                    <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                      {error}
                    </p>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-3">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-md bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-neutral-950 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {submitting ? 'Sending...' : content.submitLabel}
                    </button>
                    <a
                      href={buildWhatsAppUrl(whatsappPreset)}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackWhatsAppClick('contact');
                        trackConversionEvent('whatsappClick', { source: 'contact' });
                      }}
                      className="px-5 py-2.5 rounded-md border border-neutral-300 dark:border-neutral-700 text-sm font-medium text-neutral-800 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors whitespace-nowrap shrink-0"
                    >
                      {content.whatsappAltLabel}
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
