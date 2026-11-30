// What the signup handler needs from an email provider, in its own terms, so
// changing provider means a new implementation of this and nothing in the
// handler. Resend's is `resend-email-list.ts`.

export interface EmailListResult {
  isOk: boolean;
  // The provider's HTTP status, for the failure log; 0 when the provider
  // couldn't be reached at all.
  status: number;
}

interface OutgoingEmail {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface EmailList {
  sendEmail(email: OutgoingEmail): Promise<EmailListResult>;
  // Puts a confirmed address on the list, whether or not the provider
  // already knows it.
  addSubscriber(address: string): Promise<EmailListResult>;
}
