# Spec Delta

## Purpose

The public site before launch: a landing page with an email signup and an About page, built so that no other page exists in it.

## ADDED Requirements

### Requirement: Only the landing pages exist
A landing build SHALL contain only the Home, About, Confirm, and not-found pages, and no other page's content SHALL be in its HTML or JavaScript. The host SHALL answer every other address with the not-found page and a 404 status.

#### Scenario: An app address
- **WHEN** someone opens `/onboarding/world` on the landing site
- **THEN** they see "There's nothing here yet." with a link home, and the response is a 404

### Requirement: Email signup
Home SHALL offer an email field that sends the address to the configured signup Worker, and SHALL say before sending what we'll email and that people can unsubscribe anytime. An address that is clearly incomplete SHALL get a plain error without leaving the page. Without a configured list, the field SHALL not be shown.

#### Scenario: Bots
- **WHEN** a request fills the hidden field people never see
- **THEN** the Worker answers as if it worked and sends nothing

#### Scenario: Incomplete address
- **WHEN** someone enters "josh@" and presses Sign up
- **THEN** they see "That email address doesn't look complete." and stay on the page

#### Scenario: Valid address
- **WHEN** someone enters a complete address and presses Sign up
- **THEN** the page sends it to the signup Worker, stays put, and says "Check your email."
- **AND** the Worker emails a confirmation link and adds nothing to the list yet

### Requirement: Double opt-in
An address SHALL join the list only after its owner presses "Confirm my email" on the page a confirmation link opens. Links SHALL expire after seven days, SHALL be signed so they can't be forged or changed, SHALL confirm nothing when merely opened, and SHALL carry their token after `#`, so the address never reaches the static host.

#### Scenario: Confirm
- **WHEN** someone opens the emailed link and presses "Confirm my email"
- **THEN** the address joins the list and the page says "You're on the list."

#### Scenario: Expired or altered link
- **WHEN** someone presses Confirm on a link older than seven days, or one whose address was changed
- **THEN** nothing joins the list and the page says "That link didn't work." with a way back to sign up

### Requirement: Search engines
Home and About SHALL be indexable, each with its own title and description; the confirm and not-found pages SHALL carry `noindex`, and the landing site's `robots.txt` SHALL ask search engines to skip `/confirm`. Every full-app web export SHALL ask search engines not to index or follow it until launch.

#### Scenario: Full-app preview
- **WHEN** a crawler loads any page of a full-app build
- **THEN** the page carries `<meta name="robots" content="noindex, nofollow">`

### Requirement: Privacy
The landing site SHALL store nothing on the device beyond the light or dark choice, SHALL make no request to It's API, and SHALL measure no visits. The only personal data it sends is the email address a person submits, to the signup Worker, which passes it to Resend and keeps nothing.

#### Scenario: Visit without signing up
- **WHEN** someone reads Home and About and leaves
- **THEN** no request carrying anything about them has gone to It, the signup Worker, or Resend

### Requirement: Honest status
The site SHALL NOT describe anything as available to try; About SHALL say nothing is ready yet. No subscriber counts or other social proof SHALL be shown.

#### Scenario: About page
- **WHEN** someone reads About
- **THEN** it says nothing is ready to try yet

### Requirement: Accessibility
The email field SHALL have a label, every control SHALL be reachable by keyboard with a target at least 44 points tall (links inside running text excepted, as WCAG 2.2's target-size rule allows), meaning SHALL never rest on color alone, and the living mark SHALL hold still under reduced motion.

#### Scenario: Keyboard
- **WHEN** a keyboard user tabs through Home
- **THEN** they reach the About link, the theme switch, the email field, and Sign up, each with a target at least 44 points tall

### Requirement: Announcements
Errors and results ("Check your email.", "You're on the list.", "That link didn't work.") SHALL be announced politely to screen readers from a live region already on the page, and focus SHALL move to a result that replaces the control that had it.

#### Scenario: Screen reader
- **WHEN** a screen-reader user submits an incomplete address
- **THEN** the error is announced

#### Scenario: Result replaces the button
- **WHEN** someone presses "Confirm my email" and the confirmation goes through
- **THEN** "You're on the list." is announced and has focus
