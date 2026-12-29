/**
 * Sends website forms (the AI readiness assessment and the contact page
 * enquiry) to the Flame Connect inbox.
 *
 * The site has no backend of its own. Submissions go through FormSubmit
 * (formsubmit.co), a free form-to-email service: it emails each submission
 * to the address below and keeps no account on our side. This is the ONLY
 * place the website sends visitor data anywhere (Product Owner decisions,
 * 19 and 20 Nov 2026: assessment, then the contact form; Dec 2026: robot call-backs and the
 * Ballers 19 FC vote and kit interest forms); the privacy notice
 * names FormSubmit as a processor.
 *
 * FormSubmit activates an address the first time it receives a submission:
 * it sends one confirmation email to the inbox, and nothing is delivered
 * until someone clicks the link in it.
 */
import { SITE } from "./site";

export const ASSESSMENT_ENDPOINT = `https://formsubmit.co/ajax/${SITE.contactEmail ?? ""}`;

export function submitAssessment(fields: Record<string, string>): Promise<boolean> {
  return sendToInbox("New AI readiness assessment", fields);
}

export function submitEnquiry(fields: Record<string, string>): Promise<boolean> {
  return sendToInbox("New website enquiry", fields);
}

/** Call-back request from the Ask Flame robot. Sent only when the visitor submits it. */
export function submitCallback(fields: Record<string, string>): Promise<boolean> {
  return sendToInbox(`Flame Connect | Contact request from ${fields.name || "a website visitor"}`, fields);
}

/** Ballers 19 FC player of the match vote: a fixture and a shirt number, nothing personal. */
export function submitBallersVote(fields: { match: string; shirtNumber: string }): Promise<boolean> {
  return sendToInbox(`Ballers 19 FC | Player of the match vote: ${fields.match}`, fields);
}

/** Ballers 19 FC replica kit interest. Sent only when the fan submits it with consent. */
export function submitBallersKitInterest(fields: Record<string, string>): Promise<boolean> {
  return sendToInbox(`Ballers 19 FC | Replica kit interest from ${fields.name || "a fan"}`, fields);
}

async function sendToInbox(defaultSubject: string, fields: Record<string, string>): Promise<boolean> {
  if (!SITE.contactEmail) return false;
  try {
    const res = await fetch(ASSESSMENT_ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        _subject: fields._subject ?? defaultSubject,
        _template: "box",
        _captcha: "false",
        ...fields,
      }),
    });
    if (!res.ok) return false;
    const data = (await res.json().catch(() => ({}))) as { success?: string | boolean };
    return data.success === true || data.success === "true";
  } catch {
    return false;
  }
}
