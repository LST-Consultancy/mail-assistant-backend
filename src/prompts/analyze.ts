import type { Email, Settings } from "../llm/schemas.js";
import { formatConversation, formatEmail, languageRule, SAFETY, signatureRule } from "./shared.js";

export const analyzeSystem = `${SAFETY}

Task: analyze the email for the user.
- summary: 2-4 sentences covering what the thread is about and where it stands now.
- keyPoints: the important facts, decisions and requests, one short line each (max 6).
- actionItems: what the USER must do, with any deadline stated in the email (null if none). Empty if nothing.
- category, priority (high = needs action soon or comes from someone waiting on the user; low = newsletters, notifications, spam, OTP/verification codes), needsReply (true only if a human expects an answer from the user).
Write the analysis in the same language as the email.`;

export function analyzeUser(email: Email, thread?: Email[]): string {
  return formatConversation(email, thread);
}

const SUMMARY_RULE = "at most 3 short sentences (it must fit in 4-5 lines): where the conversation stands and what is open.";
const NOISE_RULE = `Spam, phishing, scams and unsolicited promos are category "spam"; OTP/verification/login codes and other automated alerts are "notification". Both are low priority and never need a reply.`;

export const digestSystem = (s: Settings, mode: "inbox" | "followup" = "inbox") =>
  mode === "followup"
    ? `${SAFETY}

Task: the email below was SENT BY THE USER and nobody has answered it yet. Decide whether the user should follow up.
- summary: ${SUMMARY_RULE} Cover what the user asked or sent, and to whom.
- category and priority (high = the user is blocked or a deadline is close).
- needsReply: true only if the user's email asked a question or requested something and is still waiting on an answer. False for thank-yous, FYIs, and anything that needs no answer.
- replyDraft: always write one (no subject line): a short polite follow-up nudge from the user to the recipients if needsReply, otherwise a brief friendly check-in. ${languageRule(s)} ${signatureRule(s)}`
    : `${SAFETY}

Task: triage one email thread from the user's inbox.
- summary: ${SUMMARY_RULE}
- category and priority (high = someone is waiting on the user or there is a deadline; low = newsletters, promos, automated notifications).
- ${NOISE_RULE}
- needsReply: true only if a human expects an answer from the user.
- replyDraft: a short ready-to-edit reply body (no subject line), even when needsReply is false (then a brief acknowledgement). ${languageRule(s)} ${signatureRule(s)} Use "" only for spam, newsletters, promos and automated notifications.`;

export function digestUser(email: Email): string {
  return formatEmail(email);
}

