/** Shared input limits for the contact form and the Ask API. */
export const CONTACT_LIMITS = { name: 100, email: 200, subject: 150, message: 5000 } as const;

export const ASK_LIMITS = {
  /** max characters per message sent to the model */
  messageChars: 1000,
  /** how many most-recent messages (user + assistant) are kept */
  historyMessages: 6,
} as const;
