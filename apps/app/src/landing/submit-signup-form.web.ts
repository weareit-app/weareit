// Posts the address to Buttondown as a plain HTML form, in this tab.
// Buttondown's docs say its embed-subscribe endpoint "must be the `action` of
// a standard HTML `<form>`", not a `fetch`, because subscribers may need to
// follow its response through a CAPTCHA or a correction
// (docs.buttondown.com "Building your subscriber base", checked 2026-11-29).
export function submitSignupForm(action: string, email: string) {
  const form = document.createElement("form");
  form.method = "post";
  form.action = action;
  const input = document.createElement("input");
  input.type = "hidden";
  input.name = "email";
  input.value = email;
  form.append(input);
  document.body.append(form);
  form.submit();
}
