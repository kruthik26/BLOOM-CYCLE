import nodemailer from 'nodemailer';

export async function sendEmail(params: {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT || 465),
        secure: Number(process.env.SMTP_PORT || 465) === 465,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.SMTP_USER,
        to: params.to,
        replyTo: params.replyTo,
        subject: params.subject,
        text: params.text,
      });
      return true;
    } catch (err) {
      console.warn('[BloomCycle Mail Warning]', (err as Error).message);
    }
  } else if (process.env.EMAIL_SERVICE_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.EMAIL_SERVICE_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'Bloom Cycle <onboarding@resend.dev>',
          to: [params.to],
          reply_to: params.replyTo,
          subject: params.subject,
          text: params.text,
        }),
      });
      if (res.ok) return true;
    } catch (err) {
      console.warn('[BloomCycle Resend Warning]', (err as Error).message);
    }
  }

  return false;
}

export async function sendBusinessNotificationEmail(params: {
  subject: string;
  text: string;
  replyTo?: string;
}): Promise<boolean> {
  const targetEmail = process.env.BUSINESS_EMAIL || 'kruthikd836@gmail.com';
  return sendEmail({
    to: targetEmail,
    subject: params.subject,
    text: params.text,
    replyTo: params.replyTo,
  });
}
