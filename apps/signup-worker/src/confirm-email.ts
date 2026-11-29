// The confirmation email: plain words, one link, and what happens if the
// person didn't ask for it.

export function confirmEmail(confirmUrl: string) {
  const subject = "Confirm your email for We Are It";
  const text = [
    "Someone, hopefully you, asked to get emails from We Are It at this address.",
    "",
    "To confirm, open this link and press the button on the page:",
    confirmUrl,
    "",
    "The link works for seven days. If you didn't ask for this, ignore this email and we won't write again.",
    "",
    "We Are It",
  ].join("\n");
  const html = `<p>Someone, hopefully you, asked to get emails from We Are It at this address.</p>
<p><a href="${escapeHtml(confirmUrl)}">Confirm your email</a></p>
<p>The link works for seven days. If you didn't ask for this, ignore this email and we won't write again.</p>
<p>We Are It</p>`;
  return { subject, text, html };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
