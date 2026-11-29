import { ConfirmSignup } from "../src/components/landing/confirm-signup";
import { confirmSignup } from "../src/landing/signup-client";
import { useLinkToken } from "../src/landing/use-link-token";

// Where the confirmation email's link opens: /confirm#t=<token>.
export default function ConfirmScreen() {
  return <ConfirmSignup token={useLinkToken()} confirmSignup={confirmSignup} />;
}
