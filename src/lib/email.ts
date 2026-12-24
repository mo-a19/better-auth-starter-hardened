import { Resend } from "resend";

export async function sendEmail(payload: {
  to: string;
  subject: string;
  text: string;
}) {
  if (!process.env.RESEND_API_KEY) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("RESEND_API_KEY is not set, so no email can be sent");
    }
    console.info(`[email not sent] ${payload.subject}: ${payload.text}`);
    return;
  }

  const from = process.env.EMAIL_FROM;
  if (!from) throw new Error("EMAIL_FROM is not set");

  const resend = new Resend(process.env.RESEND_API_KEY);
  // Resend returns failures instead of throwing them.
  const { error } = await resend.emails.send({ from, ...payload });
  if (error) throw new Error(`Email was not sent: ${error.name}`);
}
