import type { EmailList } from "./email-list";

// The email list kept in Resend: confirmed addresses join one segment, so a
// broadcast can reach them.

const RESEND_API = "https://api.resend.com";

export function createResendEmailList(
  {
    apiKey,
    segmentId,
  }: {
    // A full-access key: Resend's "sending access" keys "can only send
    // emails" (resend.com/docs/api-reference/api-keys/create-api-key, checked
    // 2026-11-29), and adding a subscriber creates a contact.
    apiKey: string;
    segmentId: string;
  },
  fetchResend: typeof fetch,
): EmailList {
  const post = async (path: string, body?: Record<string, unknown>) => {
    try {
      const response = await fetchResend(`${RESEND_API}${path}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      return { isOk: response.ok, status: response.status };
    } catch {
      // Resend unreachable (a network failure): an ordinary failure for the
      // handler to log and answer, like an error status. The error itself
      // isn't kept: its message could quote the URL, which can hold the
      // address.
      return { isOk: false, status: 0 };
    }
  };

  return {
    // resend.com/docs/api-reference/emails/send-email (checked 2026-11-29).
    sendEmail: ({ to, ...rest }) => post("/emails", { ...rest, to: [to] }),

    async addSubscriber(address) {
      // resend.com/docs/api-reference/contacts/create-contact (checked
      // 2026-11-29).
      const created = await post("/contacts", {
        email: address,
        segments: [{ id: segmentId }],
      });
      if (created.isOk) return created;
      // Resend's docs don't say what creating an existing contact does
      // (checked 2026-11-29), so a failed create falls back to adding that
      // contact to the segment, named by email in the path
      // (resend.com/docs/api-reference/contacts/add-contact-to-segment). A
      // contact who unsubscribed stays unsubscribed, and Resend sends them no
      // broadcasts (resend.com/docs/dashboard/contacts/
      // managing-unsubscribe-list, checked 2026-11-29), so pressing an old
      // link can't sign them back up.
      return post(
        `/contacts/${encodeURIComponent(address)}/segments/${encodeURIComponent(segmentId)}`,
      );
    },
  };
}
