# Story 04: Log in

## Application Overview

OWASP Juice Shop at http://localhost:3001. Login page at #/login (heading "Login"). Fields: Email (aria-label "Text field for the login email", id #email), Password ("Text field for the login password", id #password) with "Show password" toggle, button "Log in" (#loginButton, disabled while the form is invalid), checkbox "Remember me" ("Checkbox to stay logged in or not logged in"), "Log in with Passkey" button, and links to register ("Not yet a customer?"). Observed: empty email shows mat-error "Please provide an email address." and Log in stays disabled. Wrong credentials: stays on #/login and an error "Invalid email or password." is shown (.error element); a 401 console error is expected. Successful login redirects to #/search; the Account menu (button "Show/hide account menu") then shows the user's email and basket is accessible. Each test starts from the seed (banner and cookie message dismissed). No preset user is assumed: tests register a unique user first (via API POST /api/Users or the register UI, using a unique email such as with randomUUID) because users persist across tests.

## Test Scenarios

### 1. Log in

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Login form shows all fields

**File:** `tests-ai/login/form-fields.spec.ts`

**Steps:**
  1. Go to http://localhost:3001/#/login
    - expect: Heading 'Login' is visible
    - expect: Email and Password fields, Remember me checkbox and 'Log in' button are visible
    - expect: Log in button is disabled
    - expect: Link to registration is present

#### 1.2. Successful login with valid credentials

**File:** `tests-ai/login/login-success.spec.ts`

**Steps:**
  1. Register a unique user, go to #/login, enter email and password, click Log in
    - expect: URL becomes #/search
    - expect: Product list is displayed

#### 1.3. Logged-in account is shown in account menu

**File:** `tests-ai/login/account-shown.spec.ts`

**Steps:**
  1. Log in as a freshly registered user, then click 'Show/hide account menu'
    - expect: The menu shows the user's email
    - expect: 'Logout' option is available and 'Login' option is not

#### 1.4. Logged-in user can access basket

**File:** `tests-ai/login/basket-access.spec.ts`

**Steps:**
  1. Log in, click 'Show the shopping cart'
    - expect: Basket page opens (#/basket) rather than redirecting to login

#### 1.5. Wrong password is rejected with a reason

**File:** `tests-ai/login/wrong-password.spec.ts`

**Steps:**
  1. Register a unique user, log in with the correct email and an incorrect password
    - expect: URL stays #/login
    - expect: Error 'Invalid email or password.' is shown
    - expect: Account menu does not show the email; no session token is stored

#### 1.6. Unknown email is rejected with a reason

**File:** `tests-ai/login/unknown-email.spec.ts`

**Steps:**
  1. Log in with a unique never-registered email and any password
    - expect: URL stays #/login
    - expect: Error 'Invalid email or password.' is shown

#### 1.7. Empty fields cannot be submitted

**File:** `tests-ai/login/empty-fields.spec.ts`

**Steps:**
  1. Focus then blur the Email field leaving it empty
    - expect: Message 'Please provide an email address.' is shown
    - expect: Log in button stays disabled
  2. Fill email only, leave password empty
    - expect: Log in button stays disabled

#### 1.8. Email is case sensitivity and whitespace handling

**File:** `tests-ai/login/email-variants.spec.ts`

**Steps:**
  1. Register a user, then log in with the email in different upper/lower case, and separately with leading/trailing spaces
    - expect: Record the actual behavior; either login succeeds, or 'Invalid email or password.' is shown and user is not logged in (no crash or blank page)

#### 1.9. Password field is masked and can be revealed

**File:** `tests-ai/login/password-visibility.spec.ts`

**Steps:**
  1. Type a password, then click 'Show password'
    - expect: Input type is 'password' initially
    - expect: After toggle, type becomes 'text' and value is visible

#### 1.10. Failed login then correct login succeeds

**File:** `tests-ai/login/retry-after-failure.spec.ts`

**Steps:**
  1. Attempt login with wrong password, then correct the password and click Log in
    - expect: Error appears first, then login succeeds and URL becomes #/search

#### 1.11. Session persists on reload; logout ends it

**File:** `tests-ai/login/session-logout.spec.ts`

**Steps:**
  1. Log in, reload the page
    - expect: User is still logged in and account menu shows the email
  2. Open account menu and click Logout
    - expect: Account menu no longer shows the email and shows 'Login'
    - expect: Basket access requires login again

#### 1.12. SQL-injection style input does not log in

**File:** `tests-ai/login/injection-input.spec.ts`

**Steps:**
  1. Enter email "' OR 1=1--" and any password, click Log in
    - expect: Expected: user is not logged in and an error is shown. Note: Juice Shop is intentionally vulnerable; if login succeeds as admin, report it as a finding
