import React from 'react';
import { useParams } from 'react-router-dom';

const POLICY_COPY: Record<string, { title: string; body: string[] }> = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Bloom Cycle collects only the personal information required to process product orders, event quotation requests, and customer support enquiries.',
      'Passwords are cryptographically hashed, and payment processing is delegated to Razorpay with backend signature verification. We never store raw card credentials.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'All event decoration concepts in our catalogue are illustrative designs customized upon venue inspection and confirmed quotation.',
      'Orders remain in pending-payment status until verified by our payment gateway.',
    ],
  },
  shipping: {
    title: 'Shipping Policy',
    body: [
      'Artisanal upcycled products are dispatched in plastic-free, recyclable packaging within 2–4 business days.',
      'Orders above ₹999 qualify for complimentary standard shipping across India.',
    ],
  },
  returns: {
    title: 'Return & Refund Policy',
    body: [
      'Damaged or incorrect items may be reported within 7 days of delivery for replacement or Razorpay refund.',
      'Customized preserved-flower keepsakes and event bookings are governed by the signed quotation schedule.',
    ],
  },
};

export const PolicyPage: React.FC = () => {
  const { type } = useParams<{ type: string }>();
  const policy = POLICY_COPY[type || 'privacy'] || POLICY_COPY.privacy;

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-semibold text-forest">{policy.title}</h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-forest/80">
        {policy.body.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>
    </div>
  );
};
