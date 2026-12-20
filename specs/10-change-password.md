# Story 10: Change Password Test Plan

## Application Overview

OWASP Juice Shop at http://localhost:3001. Logged-in customers change their password via Account > Privacy & Security > Change Password (#/privacy-security/change-password). The form has fields "Field to enter the current password", "Field for the new password", "Field to repeat the new password" and a "Button to confirm the change" (disabled until valid). Observed: new password 5-40 chars; mismatch shows "Passwords do not match" and keeps the button disabled; wrong current password shows "Current password is not correct." Every scenario starts from a fresh state: dismiss welcome banner and cookie message (as in seed), register a NEW unique user (unique email, password Old12345!, any security question) and log in. Never reuse or modify seeded users such as admin.

## Test Scenarios

### 1. Change Password

**Seed:** `tests-ai/seed.spec.ts`

#### 1.1. Navigate to Change Password from account menu

**File:** `tests-ai/change-password/navigate.spec.ts`

**Steps:**
  1. Register and log in a new user. Click Account, then Privacy & Security, then Change Password.
    - expect: URL is #/privacy-security/change-password
    - expect: Heading 'Change Password' with Current, New and Repeat New Password fields is visible
    - expect: Change button is disabled

#### 1.2. Change password successfully and log in with new password

**File:** `tests-ai/change-password/happy-path.spec.ts`

**Steps:**
  1. Open Change Password. Enter current Old12345!, new New12345!, repeat New12345!.
    - expect: Change button becomes enabled
  2. Click Change.
    - expect: A success confirmation is shown (password changed)
  3. Log out, then log in with the email and New12345!.
    - expect: Login succeeds and the user's email appears in the account menu

#### 1.3. Old password no longer works after change

**File:** `tests-ai/change-password/old-password-rejected.spec.ts`

**Steps:**
  1. Change password from Old12345! to New12345! and log out.
    - expect: Logged out
  2. Attempt login with the email and Old12345!.
    - expect: Login fails with 'Invalid email or password.' and stays on login page
  3. Login with New12345!.
    - expect: Login succeeds

#### 1.4. Wrong current password is rejected

**File:** `tests-ai/change-password/wrong-current.spec.ts`

**Steps:**
  1. Enter current Wrong123!, new New12345!, repeat New12345!, click Change.
    - expect: Error 'Current password is not correct.' is displayed
    - expect: Password is not changed: after logout, Old12345! still logs in and New12345! does not

#### 1.5. New password and repeat mismatch

**File:** `tests-ai/change-password/mismatch.spec.ts`

**Steps:**
  1. Enter correct current password, new New12345!, repeat Mismatch1!, then blur the field.
    - expect: 'Passwords do not match' is shown
    - expect: Change button stays disabled
  2. Correct the repeat field to New12345!.
    - expect: Error disappears and Change button is enabled

#### 1.6. Required fields and length validation

**File:** `tests-ai/change-password/validation.spec.ts`

**Steps:**
  1. Open the page with all fields empty.
    - expect: Change button is disabled
  2. Fill current and leave new/repeat empty; then enter new password 'abc' (3 chars) and blur.
    - expect: 'Password must be 5-40 characters long.' error shown
    - expect: Change button disabled
  3. Enter a 4-char then exactly 5-char new password with matching repeat (boundary), and a 41-char password.
    - expect: 4 chars rejected; 5 chars accepted and enabled; max length of 40 enforced (input limited/rejected)
  4. Leave current password empty with valid new+repeat.
    - expect: Change button disabled

#### 1.7. New password same as current password

**File:** `tests-ai/change-password/same-password.spec.ts`

**Steps:**
  1. Enter Old12345! as current, new and repeat; click Change.
    - expect: Record actual behavior (accepted or rejected); login with Old12345! still works afterward. Flag as a finding if silently accepted.

#### 1.8. Change password twice in a row

**File:** `tests-ai/change-password/repeat-change.spec.ts`

**Steps:**
  1. Change Old12345! to New12345!, then reopen the page and change New12345! to Newer12345!.
    - expect: Both changes succeed; only Newer12345! logs in afterward
    - expect: Form fields are cleared after each successful change

#### 1.9. Change password page requires login

**File:** `tests-ai/change-password/unauthenticated.spec.ts`

**Steps:**
  1. In a fresh session without logging in, navigate directly to #/privacy-security/change-password.
    - expect: User is redirected to login or the form cannot be used; no password change is possible
  2. Check the Account menu when logged out.
    - expect: Privacy & Security / Change Password entries are not available

#### 1.10. Special characters and whitespace in new password

**File:** `tests-ai/change-password/special-chars.spec.ts`

**Steps:**
  1. Change password to 'P@ss w0rd!#%&<>"' (with space and symbols) with matching repeat.
    - expect: Change succeeds
    - expect: Login with that exact password works after logout
