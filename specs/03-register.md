# Story 03: Create an account

## Application Overview

OWASP Juice Shop at http://localhost:3001. Covers registration at #/register (heading "User Registration"). Fields: Email ("Email address field"), Password ("Field for the password", hint "Password must be 5-40 characters long.", counter x/20), Repeat Password ("Field to confirm the password", counter x/40), "Show password advice" switch, Security Question (combobox "Selection list for the security question", 14 options, hint "This cannot be changed later!"), Answer ("Field for the answer to the security question"), and button "Button to complete the registration" (disabled until the form is valid). Link "Already a customer?" goes to #/login. Observed validation messages: "Email address is not valid.", "Password must be 5-40 characters long.", "Passwords do not match", "Please select a security question.", "Please provide an answer to your security question.". On success: redirect to #/login and snackbar "Registration completed successfully. You can now log in.". On duplicate email: stays on #/register and an error "Email must be unique" is shown. Login after registering redirects to #/search. Each test starts from the seed (fresh context, banner and cookie message dismissed). Use a unique email per test (e.g. with a timestamp) because users persist in the server between tests.

## Test Scenarios

### 1. Register

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Registration form shows all required fields

**File:** `tests-ai/register/form-fields.spec.ts`

**Steps:**
  1. Go to http://localhost:3001/#/register
    - expect: Heading 'User Registration' is visible
    - expect: Email, Password, Repeat Password, Security Question and Answer fields are visible and marked required
    - expect: Register button is disabled
    - expect: 'Already a customer?' link points to #/login
  2. Open the Security Question list
    - expect: 14 questions are offered, first is 'Your eldest siblings middle name?'

#### 1.2. Successful registration with valid data

**File:** `tests-ai/register/register-success.spec.ts`

**Steps:**
  1. Fill a unique email, password 'Passw0rd!', same repeat password, choose the first security question, answer 'Anna'
    - expect: Register button becomes enabled
  2. Click Register
    - expect: URL becomes #/login
    - expect: Snackbar 'Registration completed successfully. You can now log in.' is shown

#### 1.3. Newly registered user can log in

**File:** `tests-ai/register/register-then-login.spec.ts`

**Steps:**
  1. Register a unique user, then on the login page enter the same email and password and click Log in
    - expect: Login succeeds and URL becomes #/search
    - expect: Account menu shows the user's email

#### 1.4. Passwords must match

**File:** `tests-ai/register/password-mismatch.spec.ts`

**Steps:**
  1. Fill all fields validly but enter 'Passw0rd!' as password and 'Passw0rd?' as repeat; blur the repeat field
    - expect: Error 'Passwords do not match' is shown
    - expect: Register button stays disabled
  2. Correct the repeat password to match
    - expect: Error disappears and Register is enabled

#### 1.5. Duplicate email is rejected

**File:** `tests-ai/register/duplicate-email.spec.ts`

**Steps:**
  1. Register a unique email successfully
    - expect: Redirected to #/login
  2. Go to #/register again and submit the same email with valid data
    - expect: User stays on #/register
    - expect: Error 'Email must be unique' is displayed
    - expect: No success snackbar for the second attempt

#### 1.6. Invalid email format is rejected

**File:** `tests-ai/register/invalid-email.spec.ts`

**Steps:**
  1. Enter 'notanemail' in Email (also try 'a@', '@b.com'), fill other fields validly, blur Email
    - expect: Error 'Email address is not valid.' is shown
    - expect: Register button disabled

#### 1.7. Password length boundaries

**File:** `tests-ai/register/password-length.spec.ts`

**Steps:**
  1. Enter a 4 character password and matching repeat
    - expect: Error 'Password must be 5-40 characters long.' and Register disabled
  2. Enter a 5 character password and matching repeat
    - expect: Error clears and, with other fields valid, Register is enabled
  3. Try 20 characters then 21+ characters in Password
    - expect: Record actual behavior: counter shows x/20 while the hint says 5-40; document whether input is capped at 20 (potential inconsistency finding)

#### 1.8. Required fields: security question and answer

**File:** `tests-ai/register/required-security-fields.spec.ts`

**Steps:**
  1. Fill email and matching passwords only; touch the Security Question and Answer fields and leave
    - expect: 'Please select a security question.' and 'Please provide an answer to your security question.' are shown
    - expect: Register disabled
  2. Select a question but leave the answer empty
    - expect: Register stays disabled
  3. Enter only whitespace as the answer
    - expect: Record actual behavior (accepted or rejected)

#### 1.9. Empty form and required field validation

**File:** `tests-ai/register/empty-form.spec.ts`

**Steps:**
  1. Open #/register and touch then leave each field without typing
    - expect: Each required field shows its error
    - expect: Register remains disabled and no request is sent

#### 1.10. Navigate to login via Already a customer link

**File:** `tests-ai/register/already-customer-link.spec.ts`

**Steps:**
  1. Click 'Already a customer?'
    - expect: URL becomes #/login and login form is displayed

#### 1.11. Show password advice toggle

**File:** `tests-ai/register/password-advice.spec.ts`

**Steps:**
  1. Turn on the 'Show password advice' switch
    - expect: Password advice content appears; toggling off hides it; form values are preserved
