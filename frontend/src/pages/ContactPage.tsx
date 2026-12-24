import React, { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { SITE_CONFIG, getMailtoUrl, getWhatsAppUrl } from '../data/siteConfig';
import { useApp } from '../context/AppContext';

export const ContactPage: React.FC = () => {
  const { language } = useApp();
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [lastQuery, setLastQuery] = useState({ subject: '', body: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const plainBody = `Name: ${form.name}\nEmail: ${form.email}\nSubject: ${form.subject}\n\nMessage:\n${form.message}`;
    const mailSubject = `[Bloom Cycle Query] ${form.subject}`;
    setLastQuery({ subject: mailSubject, body: plainBody });

    let emailSentOnServer = false;
    try {
      const res = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const data = await res.json();
        emailSentOnServer = Boolean(data.emailSent);
      }
    } catch {
      // Fallback handled below
    }

    // If backend SMTP/email service is not yet configured, open customer email client addressed to kruthikd836@gmail.com
    if (!emailSentOnServer) {
      window.location.href = getMailtoUrl(mailSubject, plainBody);
    }

    setForm({ name: '', email: '', subject: '', message: '' });
    setSent(true);
    setSubmitting(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="border-b border-forest/10 pb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-earth">
          Get in Touch
        </span>
        <h1 className="mt-2 font-display text-4xl font-semibold text-forest sm:text-5xl">
          Contact Bloom Cycle
        </h1>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-2">
          <div className="rounded-2xl border border-forest/10 bg-white p-6 shadow-soft space-y-4">
            <h2 className="font-display text-2xl font-semibold text-forest">Official Channels</h2>
            <div className="flex items-start gap-3 text-xs text-forest/80">
              <Mail className="h-4 w-4 shrink-0 text-gold-dark mt-0.5" />
              <div>
                <p className="font-semibold text-forest">Business Email (Gmail)</p>
                <a
                  href={`mailto:${SITE_CONFIG.businessEmail}`}
                  className="text-earth-dark hover:underline"
                >
                  {SITE_CONFIG.businessEmail}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3 text-xs text-forest/80">
              <Phone className="h-4 w-4 shrink-0 text-gold-dark mt-0.5" />
              <div>
                <p className="font-semibold text-forest">WhatsApp &amp; Contact Number</p>
                <p>{SITE_CONFIG.phone}</p>
              </div>
            </div>
            {SITE_CONFIG.address && (
              <div className="flex items-start gap-3 text-xs text-forest/80">
                <MapPin className="h-4 w-4 shrink-0 text-gold-dark mt-0.5" />
                <div>
                  <p className="font-semibold text-forest">Studio Location</p>
                  <p>{SITE_CONFIG.address}</p>
                </div>
              </div>
            )}
            <a
              href={getWhatsAppUrl()}
              target="_blank"
              rel="noreferrer"
              className="btn-primary w-full text-xs"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp ({SITE_CONFIG.phone})
            </a>
          </div>

          {SITE_CONFIG.googleMapsUrl && (
            <div className="overflow-hidden rounded-2xl border border-forest/10 bg-white shadow-soft">
              <iframe
                title="Bloom Cycle Location"
                src={`${SITE_CONFIG.googleMapsUrl}${SITE_CONFIG.googleMapsUrl.includes('?') ? '&' : '?'}hl=${language}`}
                className="h-56 w-full border-0"
                loading="lazy"
              />
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-forest/10 bg-white p-6 shadow-soft lg:col-span-3 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-forest">Send an Enquiry</h2>
          <p className="mt-1 text-xs text-forest/65">
            Queries are routed to <strong>{SITE_CONFIG.businessEmail}</strong>.
          </p>
          {sent && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-emerald-50 p-4 text-xs text-emerald-800">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Enquiry saved &amp; redirected to WhatsApp ({SITE_CONFIG.phone}). You can also
                  send via email to {SITE_CONFIG.businessEmail}.
                </span>
              </div>
              <a
                href={getMailtoUrl(lastQuery.subject, lastQuery.body)}
                className="font-semibold underline"
              >
                Send via Email →
              </a>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-forest">Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="input-luxury mt-1"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-forest">Email *</label>
                <input
                  required
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="input-luxury mt-1"
                />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">Subject *</label>
              <input
                required
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-forest">Message *</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="input-luxury mt-1"
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="submit" disabled={submitting} className="btn-primary">
                <Send className="h-4 w-4" />
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
              <a
                href={getMailtoUrl(
                  `[Bloom Cycle Query] ${form.subject || 'Enquiry'}`,
                  `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
                )}
                className="btn-secondary text-xs"
              >
                <Mail className="h-4 w-4" />
                Open in Gmail
              </a>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
