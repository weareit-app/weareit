// The Worker's only door to Resend, so swapping the email provider touches
// this file and not the request handler. Each call answers with whether it
// worked and Resend's status code, for the handler to log.

const RESEND_API = "https://api.resend.com";

export interface ResendResult {
  isOk: boolean;
  status: number;
}

interface ResendEmail {
  from: string;
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface ResendClient {
  sendEmail(email: ResendEmail): Promise<ResendResult>;
  createContactInSegment(
    email: string,
    segmentId: string,
  ): Promise<ResendResult>;
  addContactToSegment(email: string, segmentId: string): Promise<ResendResult>;
}

export function createResendClient(
  apiKey: string,
  fetchResend: typeof fetch,
): ResendClient {
  const post = async (path: string, body?: Record<string, unknown>) => {
    const response = await fetchResend(`${RESEND_API}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    return { isOk: response.ok, status: response.status };
  };
  return {
    // resend.com/docs/api-reference/emails/send-email (checked 2026-11-29).
    sendEmail: ({ to, ...rest }) => post("/emails", { ...rest, to: [to] }),
    // resend.com/docs/api-reference/contacts/create-contact (checked
    // 2026-11-29).
    createContactInSegment: (email, segmentId) =>
      post("/contacts", { email, segments: [{ id: segmentId }] }),
    // resend.com/docs/api-reference/contacts/add-contact-to-segment (checked
    // 2026-11-29): the contact can be named by email in the path.
    addContactToSegment: (email, segmentId) =>
      post(
        `/contacts/${encodeURIComponent(email)}/segments/${encodeURIComponent(segmentId)}`,
      ),
  };
}
