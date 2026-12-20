# Story 07: Leave customer feedback

## Application Overview

OWASP Juice Shop (http://localhost:3001). Customer Feedback page at /#/contact, reached via the sidenav (hamburger "Open Sidenav") link "Go to contact us page" under the "Contact" heading. Observed: read-only Author field ("anonymous" when logged out), Comment textarea (required, max 160 chars, live counter "0/160"), Rating slider (1-5 stars, default 1), CAPTCHA arithmetic expression (e.g. "7-2*1") with required Result textbox, and a Submit button ("Button to send the review") that is disabled initially. Exploration found Submit stays disabled with a correct CAPTCHA and comment until the rating slider has been interacted with (default 1 untouched). After a successful submit a snackbar shows "Thank you for your feedback.", the form is reset and a NEW CAPTCHA is generated. The CAPTCHA expression is random, so tests must compute the answer from the displayed text. Seed: tests-ai/seed.spec.ts (closes welcome banner and cookie banner). All scenarios assume a fresh browser state and the seed steps applied.

## Test Scenarios

### 1. Open feedback form

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Open the feedback form from the menu

**File:** `tests-ai/07-customer-feedback/open-from-menu.spec.ts`

**Steps:**
  1. From the home page click 'Open Sidenav'
    - expect: Sidenav opens with a 'Contact' section
  2. Click the 'Customer Feedback' link (Go to contact us page)
    - expect: URL is /#/contact
    - expect: Heading 'Customer Feedback' visible
    - expect: Fields visible: Author, Comment, Rating slider, CAPTCHA, Result; Submit button visible

#### 1.2. Initial form state

**File:** `tests-ai/07-customer-feedback/initial-state.spec.ts`

**Steps:**
  1. Navigate to /#/contact and inspect the form
    - expect: Author field is disabled and shows 'anonymous'
    - expect: Comment is empty with placeholder 'What did you like or dislike?' and counter '0/160'
    - expect: Rating slider value is 1 ('1★')
    - expect: CAPTCHA text 'CAPTCHA: What is <expression> ?' is displayed, Result field is empty
    - expect: Submit button is disabled

### 2. Comment and rating

**Seed:** `tests-ai/seed.spec.ts`

#### 2.1. Write a comment and see the character counter update

**File:** `tests-ai/07-customer-feedback/comment-counter.spec.ts`

**Steps:**
  1. Type 'Great shop' into Comment
    - expect: Counter shows '10/160'

#### 2.2. Comment limited to 160 characters

**File:** `tests-ai/07-customer-feedback/comment-max-length.spec.ts`

**Steps:**
  1. Fill Comment with 161 characters
    - expect: Counter does not exceed 160/160 (input truncated) or a validation error is shown and Submit stays disabled
  2. Fill Comment with exactly 160 characters, set rating and solve CAPTCHA
    - expect: Submit is enabled and submission succeeds

#### 2.3. Change the rating with the slider

**File:** `tests-ai/07-customer-feedback/rating-slider.spec.ts`

**Steps:**
  1. Focus the slider and press ArrowRight once, then up to the end, then ArrowLeft
    - expect: Value goes 2,3,4,5; does not exceed 5; decreases on ArrowLeft; does not go below 1 at the minimum; label shows N★

#### 2.4. Comment is required

**File:** `tests-ai/07-customer-feedback/comment-required.spec.ts`

**Steps:**
  1. Leave Comment empty, move the rating, solve CAPTCHA correctly
    - expect: Submit remains disabled
  2. Click into Comment and blur without typing
    - expect: A required-field validation indication is shown

#### 2.5. Whitespace-only comment (edge)

**File:** `tests-ai/07-customer-feedback/comment-whitespace.spec.ts`

**Steps:**
  1. Enter only spaces in Comment, set rating, solve CAPTCHA
    - expect: Document actual behaviour; ideally Submit stays disabled or submission is rejected

### 3. CAPTCHA

**Seed:** `tests-ai/seed.spec.ts`

#### 3.1. Correct CAPTCHA enables submission

**File:** `tests-ai/07-customer-feedback/captcha-correct.spec.ts`

**Steps:**
  1. Fill Comment, move rating slider once, read the CAPTCHA expression and enter its computed result
    - expect: Submit becomes enabled

#### 3.2. Wrong CAPTCHA prevents sending

**File:** `tests-ai/07-customer-feedback/captcha-wrong.spec.ts`

**Steps:**
  1. Fill Comment, set rating, enter an incorrect Result (e.g. computed answer + 1) and click Submit if enabled
    - expect: No 'Thank you for your feedback.' message appears
    - expect: Either Submit is disabled or an error is shown; feedback is not accepted (verify via GET /api/Feedbacks that no new entry exists)

#### 3.3. Empty or non-numeric CAPTCHA answer

**File:** `tests-ai/07-customer-feedback/captcha-invalid-input.spec.ts`

**Steps:**
  1. With valid comment and rating, leave Result empty, then type 'abc', then a negative number or decimal
    - expect: Submit disabled or submission rejected in each case; no success message

#### 3.4. CAPTCHA is regenerated on each form load

**File:** `tests-ai/07-customer-feedback/captcha-regenerates.spec.ts`

**Steps:**
  1. Open /#/contact, note expression; navigate away and back several times
    - expect: Expression changes across loads (not always identical); answer always computed from displayed text

### 4. Submission

**Seed:** `tests-ai/seed.spec.ts`

#### 4.1. Submit feedback successfully (happy path)

**File:** `tests-ai/07-customer-feedback/submit-success.spec.ts`

**Steps:**
  1. Open feedback form via menu, type 'Great shop', set rating to 4 via ArrowRight x3, compute and enter CAPTCHA result, click Submit
    - expect: Snackbar 'Thank you for your feedback.' is shown
    - expect: Form resets: Comment empty, counter 0/160, Result empty
    - expect: A new CAPTCHA expression is shown
    - expect: Submit disabled again

#### 4.2. Submit requires interacting with rating (observed behaviour)

**File:** `tests-ai/07-customer-feedback/rating-untouched.spec.ts`

**Steps:**
  1. Fill Comment and correct CAPTCHA but do not touch the slider (value 1)
    - expect: Observed: Submit stays disabled. Record as finding: user is not told rating is required; the acceptance criterion says rating is given by the user, so this may be intended but is not communicated
  2. Press ArrowRight then ArrowLeft to return to 1
    - expect: Submit becomes enabled with rating 1 (verify)

#### 4.3. Submitted feedback is stored with comment and rating

**File:** `tests-ai/07-customer-feedback/submit-payload.spec.ts`

**Steps:**
  1. Intercept POST /api/Feedbacks while submitting comment 'Unique comment', rating 3
    - expect: Request body contains comment (with author text 'anonymous' appended by app, verify) and rating 3, and a captchaId/captcha
    - expect: Response is 201

#### 4.4. Submit while logged in shows user as author

**File:** `tests-ai/07-customer-feedback/submit-logged-in.spec.ts`

**Steps:**
  1. Register and log in a new user, open the feedback form
    - expect: Author shows a masked version of the user's email, still disabled
  2. Submit valid feedback
    - expect: Thank-you snackbar shown

#### 4.5. Double-click on Submit sends a single feedback

**File:** `tests-ai/07-customer-feedback/double-submit.spec.ts`

**Steps:**
  1. Fill the form validly and double-click Submit; count POST /api/Feedbacks requests
    - expect: Only one entry is created / only one success message is shown (document behaviour)

#### 4.6. Special characters and markup in comment

**File:** `tests-ai/07-customer-feedback/comment-special-chars.spec.ts`

**Steps:**
  1. Submit a comment containing '<b>bold</b> & "quotes" 😀'
    - expect: Submission succeeds; no script execution or page breakage; document how it is stored

#### 4.7. Server error handling

**File:** `tests-ai/07-customer-feedback/server-error.spec.ts`

**Steps:**
  1. Mock POST /api/Feedbacks to return 500 and submit a valid form
    - expect: No success message shown; an error is communicated or at minimum form is not falsely confirmed; data is not cleared silently (document behaviour)
