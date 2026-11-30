# 🛡️ ApplyFlow — QA Manual Testing & Mentorship Guide

**Author & QA Tester:** Arun  
**Mentor:** Senior QA Engineer & Testing Mentor  
**Application Under Test (AUT):** ApplyFlow Full-Stack Job Search Management System  
**Test Environment:** Deployed Staging / Cloud (Vercel React Frontend + Render Spring Boot Backend + Neon PostgreSQL)  

---

## 📑 Table of Contents

1. [Learning Progress Tracker](#1-learning-progress-tracker)
2. [Core QA Concepts Learned](#2-core-qa-concepts-learned)
3. [Corporate Testing Knowledge & Environments](#3-corporate-testing-knowledge--environments)
4. [Official Test Case Register (Executed & Documented)](#4-official-test-case-register)
   - [TC_AUTH_001: User Registration Happy Path](#tc_auth_001-user-registration-happy-path)
   - [TC_AUTH_002: Duplicate Email Prevention](#tc_auth_002-duplicate-email-prevention)
   - [TC_AUTH_003: Password Length Lower Boundary (7 Chars)](#tc_auth_003-password-length-lower-boundary-7-chars)
   - [TC_AUTH_004: Password Length Exact Boundary (8 Chars)](#tc_auth_004-password-length-exact-boundary-8-chars)
   - [TC_AUTH_005: Equivalence Partitioning on Email Format](#tc_auth_005-equivalence-partitioning-on-email-format)
   - [TC_APP_001: Create Application & Cross-Module Metric Sync](#tc_app_001-create-application--cross-module-metric-sync)
   - [TC_APP_002: Dynamic Client-Side Search & Filter Verification](#tc_app_002-dynamic-client-side-search--filter-verification)
   - [TC_APP_003: State Transition & Immutable Audit History Trail](#tc_app_003-state-transition--immutable-audit-history-trail)
   - [TC_APP_004: Data Export & RFC-4180 CSV Integrity Verification](#tc_app_004-data-export--rfc-4180-csv-integrity-verification)
5. [Upcoming Curriculum & Next Steps](#5-upcoming-curriculum--next-steps)

---

## 1. Learning Progress Tracker

| Metric | Current Status |
| :--- | :--- |
| **Current Phase** | **PHASE 1: Manual Testing** |
| **Total Test Cases Executed** | **9 / 9** |
| **Pass Rate** | **100% (9 Passed, 0 Failed, 0 Blocked)** |
| **Bugs Discovered** | 0 Critical Functional Bugs *(1 UX / Accessibility Warning Logged)* |
| **Next Topic** | Destructive Action Testing (Delete & Confirmation Guard) $\rightarrow$ Phase 2: API Testing with Postman |

---

## 2. Core QA Concepts Learned

### 🔹 1. Test Scenario vs. Test Case
* **Test Scenario:** *What* to test at a high level. (e.g., *"Verify that user registration functions as expected."*)
* **Test Case:** *How* to test with exact preconditions, step-by-step actions, test data, expected outcomes, and actual observations.

<br>

### 🔹 2. Positive Testing (Happy Path)
* Testing the software with valid, expected inputs to verify that the system delivers its core business value without friction.

<br>

### 🔹 3. Negative Testing
* Testing the software with invalid, unexpected, or duplicate data to verify that the system gracefully handles bad inputs without crashing, corrupting data, or bypassing security.

<br>

### 🔹 4. Boundary Value Analysis (BVA)
* Software developers rarely make mistakes in the middle of a range—bugs almost always live on the **edges (boundaries)** due to `<` vs. `<=` comparison oversights.
* Testing the boundary requires testing:
  1. **Just below the boundary** (e.g., 7 characters $\rightarrow$ Must Fail).
  2. **Exactly on the boundary** (e.g., 8 characters $\rightarrow$ Must Pass).

<br>

### 🔹 5. Equivalence Partitioning (EP)
* Dividing an infinite number of possible inputs into logical **partitions** that the software treats identically.
* Testing one representative value from the partition gives the same confidence as testing thousands of inputs (e.g., testing `bademailwithoutatsign` tests all missing-`@` email variants).

<br>

### 🔹 6. Client-Side vs. Server-Side Validation
* **Client-Side:** The browser validates inputs (`minlength="8"`, `type="email"`) before sending network requests, providing immediate user feedback and saving cloud compute.
* **Server-Side:** The backend Spring Boot controllers validate records (`@Email`, `@Size(min=8)`) to protect database integrity even if frontend checks are bypassed.

<br>

### 🔹 7. Cross-Module State Synchronization
* In modern Single-Page Applications (SPAs), an action in one component (e.g., adding an application row) must immediately synchronize counters and charts across other modules (e.g., Dashboard Overview metrics).

<br>

### 🔹 8. State Machines & Immutable Audit Trails
* Entities transition through lifecycle stages (`APPLIED` $\rightarrow$ `INTERVIEW` $\rightarrow$ `OFFER`).
* An **Audit Trail** logs every transition with *previous status*, *new status*, *timestamp*, and *notes*, ensuring traceability and regulatory compliance.

---

## 3. Corporate Testing Knowledge & Environments

In software companies, testing is performed in dedicated tiered environments:

```text
[ Localhost ]       ---> Developers write and debug code locally.
     │
     ▼
[ Dev / QA Staging ] ---> QA Engineers test deployed cloud builds (e.g., Vercel + Render).
     │
     ▼
[ UAT / Pre-Prod ]  ---> Product Managers and business stakeholders run acceptance tests.
     │
     ▼
[ Production ]      ---> Live end-users interact with the application.
```

**Why testing on deployed cloud environments is superior:**
* Tests real HTTPS / SSL encryption and certificates.
* Tests real cross-origin (CORS) policies between separate domains.
* Tests actual internet latency and cloud database connection pools.

---

## 4. Official Test Case Register

<br>

### `TC_AUTH_001`: User Registration Happy Path

* **Module:** Authentication
* **Test Type:** Positive Testing (Happy Path / Functional)
* **Objective:** Verify that a new candidate can register a valid account and immediately access the ApplyFlow dashboard.
* **Preconditions:** User is on the registration screen and currently logged out.

#### Test Data:
* **Name:** `Alex Tester`
* **Email:** `alex.tester.qa@example.com`
* **Password:** `Password@123` (12 characters)

#### Test Steps:
1. Navigate to ApplyFlow registration card (*"Create your workspace"*).
2. Enter `Alex Tester` in the **Name** input field.
3. Enter `alex.tester.qa@example.com` in the **Email** input field.
4. Enter `Password@123` in the **Password** input field.
5. Click the blue **"Create account"** button.

#### Expected Result:
User account is created in PostgreSQL database, JWT token is saved, and user is navigated to the dashboard.

#### Actual Result:
User was successfully registered and navigated immediately to the main dashboard.

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_002`: Duplicate Email Prevention

* **Module:** Authentication
* **Test Type:** Negative Testing (Data Uniqueness Enforcement)
* **Objective:** Verify that the system blocks registration when attempting to use an email that already exists in the database.
* **Preconditions:** User `alex.tester.qa@example.com` already exists in the database; current session is logged out.

#### Test Data:
* **Name:** `Alex Duplicate`
* **Email:** `alex.tester.qa@example.com` (Existing email)
* **Password:** `DifferentPass999`

#### Test Steps:
1. Open the registration card (*"Create your workspace"*).
2. Enter `Alex Duplicate` in the **Name** field.
3. Enter existing email `alex.tester.qa@example.com` in the **Email** field.
4. Enter `DifferentPass999` in the **Password** field.
5. Click **"Create account"**.

#### Expected Result:
Registration is blocked. Backend returns HTTP status `409 Conflict`. UI displays clear error banner: *"An account already uses this email"*.

#### Actual Result:
UI displayed *"An account already uses this email"*. Browser DevTools Console reported:  
`POST /api/v1/auth/register Failed to load resource: the server responded with a status of 409 (Conflict)`.

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_003`: Password Length Lower Boundary (7 Chars)

* **Module:** Authentication
* **Test Type:** Boundary Value Analysis (BVA) / Negative Testing
* **Objective:** Verify that the system blocks registration when password length is 7 characters (just below the required minimum of 8).
* **Preconditions:** User is on registration screen; logged out.

#### Test Data:
* **Name:** `Boundary Tester`
* **Email:** `boundary.test@example.com`
* **Password:** `Pass123` (Exactly 7 characters)

#### Test Steps:
1. Enter `Boundary Tester` in the **Name** field.
2. Enter `boundary.test@example.com` in the **Email** field.
3. Enter `Pass123` in the **Password** field.
4. Click **"Create account"**.

#### Expected Result:
Form submission is blocked on the client side. A validation tooltip prompts the user to enter at least 8 characters.

#### Actual Result:
Submission was blocked. UI displayed prompt:  
*"Please lengthen this text to 8 characters or more (you are currently using 7 characters)."*  
Console logged accessibility suggestion for input autocomplete.

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_004`: Password Length Exact Boundary (8 Chars)

* **Module:** Authentication
* **Test Type:** Boundary Value Analysis (BVA) / Positive Testing
* **Objective:** Verify that the system permits registration when password length is exactly 8 characters (on the boundary edge).
* **Preconditions:** User is on registration screen; logged out.

#### Test Data:
* **Name:** `Boundary Eight`
* **Email:** `boundary.eight@example.com`
* **Password:** `Pass1234` (Exactly 8 characters)

#### Test Steps:
1. Enter `Boundary Eight` in the **Name** field.
2. Enter `boundary.eight@example.com` in the **Email** field.
3. Enter `Pass1234` in the **Password** field.
4. Click **"Create account"**.

#### Expected Result:
Password meets the exact boundary constraint (`length >= 8`). Registration succeeds and user navigates to the dashboard.

#### Actual Result:
Form submitted successfully; user navigated to the main dashboard without errors.

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_005`: Equivalence Partitioning on Email Format

* **Module:** Authentication
* **Test Type:** Equivalence Partitioning (EP) / Negative Testing
* **Objective:** Verify that the system blocks registration when the email string belongs to the invalid format partition (missing `@` and domain).
* **Preconditions:** User is on registration screen; logged out.

#### Test Data:
* **Name:** `Format Tester`
* **Email:** `bademailwithoutatsign` (No `@`, no domain)
* **Password:** `Password@123`

#### Test Steps:
1. Enter `Format Tester` in the **Name** field.
2. Enter `bademailwithoutatsign` in the **Email** field.
3. Enter `Password@123` in the **Password** field.
4. Click **"Create account"**.

#### Expected Result:
Browser input validation intercepts submission and warns the user that an `@` symbol is missing.

#### Actual Result:
Submission was prevented. Browser displayed native validation tooltip:  
*"Please include an '@' in the email address. 'bademailwithoutatsign' is missing an '@'."*

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_006`: User Logout & Session Invalidation Guardrail

* **Module:** Authentication & Session Security
* **Test Type:** Security Testing / Session Teardown & History Cache Guardrail
* **Objective:** Verify that clicking "Sign out" terminates the user session, purges the JWT token (`applyflow_token`) from client storage, navigates to the sign-in screen, and prevents unauthorized re-entry via browser history.
* **Preconditions:** User is actively logged in to the ApplyFlow dashboard.

#### Test Data:
* **Action:** Click "Sign out" button
* **Target Storage Key:** `applyflow_token` in `localStorage`

#### Test Steps:
1. Locate and click the **"Sign out"** button in the sidebar.
2. Verify immediate UI redirection to the sign-in / registration screen.
3. Open DevTools (**F12** $\rightarrow$ **Application** / **Storage** $\rightarrow$ **Local Storage**).
4. Verify `applyflow_token` is deleted.
5. Attempt to click browser **Back (⬅️)** button.

#### Expected Result:
Dashboard unmounts immediately. `applyflow_token` is removed from `localStorage`. Browser back button is disabled or redirects back to sign-in, guarding private data.

#### Actual Result:
Sign out immediately redirected to the sign-in view. In DevTools Local Storage, `applyflow_token` was completely deleted (only non-sensitive profile cache remained). Browser Back button was disabled, guarding authenticated state.

#### Status:
**PASS** ✅

---

<br>

### `TC_AUTH_007`: Returning User Sign In & Session Rehydration

* **Module:** Authentication
* **Test Type:** Positive Testing (Happy Path / Functional Verification)
* **Objective:** Verify that an existing registered user can sign in using their registered credentials, receive a signed JWT authentication token, and load their personal workspace data.
* **Preconditions:** User is registered and currently on the sign-in screen.

#### Test Data:
* **Email:** `alex.tester.qa@example.com`
* **Password:** `Password@123`

#### Test Steps:
1. Navigate to the ApplyFlow sign-in card.
2. Enter `alex.tester.qa@example.com` in the **Email** input field.
3. Enter `Password@123` in the **Password** input field.
4. Click the blue **"Sign in"** button.
5. Verify browser storage and dashboard view.

#### Expected Result:
Backend authenticates credentials via `POST /api/v1/auth/login`, returns HTTP 200 with JWT token. Token is saved as `applyflow_token` in `localStorage`, and the user's workspace (including existing `Microsoft` application) renders.

#### Actual Result:
Sign-in succeeded. A fresh JWT token (`eyJhbGciOiJIUzM4NCJ9...`) was stored under `applyflow_token` in `localStorage`. Dashboard transitioned cleanly and displayed the user's workspace opportunities.

#### Status:
**PASS** ✅

---

<br>

### `TC_APP_001`: Create Application & Cross-Module Metric Sync

* **Module:** Job Applications & Overview Dashboard
* **Test Type:** Functional Testing / Data Flow Verification
* **Objective:** Verify that creating a job application stores the record and automatically increments dashboard summary metrics.
* **Preconditions:** User is logged in as `alex.tester.qa@example.com`; initial Total applications count is 0.

#### Test Data:
* **Company:** `Google`
* **Job Title:** `QA Automation Engineer`
* **Source:** `COMPANY_WEBSITE`
* **Job Type:** `FULL_TIME`
* **Work Mode:** `HYBRID`
* **Applied Date:** Today's date
* **Priority:** `HIGH`
* **Status:** `APPLIED`

#### Test Steps:
1. Click the top-right blue button **"+ Add application"**.
2. Complete all form inputs with the test data above.
3. Click **"Save application"**.
4. Observe the Applications table and the Overview dashboard KPI cards.

#### Expected Result:
Form closes cleanly. A new row for `Google` appears in the list. Overview metrics increment: Total Applications = 1, Added this month = 1.

#### Actual Result:
Application row was added to the table. Overview dashboard updated dynamically to show Total Applications: 1 and Added this month: 1.

#### Status:
**PASS** ✅

---

<br>

### `TC_APP_002`: Dynamic Client-Side Search & Filter Verification

* **Module:** Applications
* **Test Type:** UI Testing / Client-Side Search Filtering
* **Objective:** Verify that the search input performs real-time filtering, displays an empty message on zero-matches, and resets original data upon clearing.
* **Preconditions:** User is logged in; at least one application (`Google`) exists.

#### Test Data:
* **Search Query 1 (Match):** `Google`
* **Search Query 2 (No Match):** `Microsoft`
* **Search Query 3 (Reset):** `""` (Empty string)

#### Test Steps:
1. Switch to **Applications** tab.
2. Type `Google` into the search bar $\rightarrow$ verify card remains visible.
3. Change search text to `Microsoft` $\rightarrow$ verify card disappears and empty state message appears.
4. Backspace/clear the search bar completely $\rightarrow$ verify card reappears.

#### Expected Result:
Matching query retains target card. Non-matching query hides rows and shows *"No applications match that search."* Clearing input restores the full list.

#### Actual Result:
All filter states functioned accurately; clearing the search restored the Google opportunity without page reload.

#### Status:
**PASS** ✅

---

<br>

### `TC_APP_003`: State Transition & Immutable Audit History Trail

* **Module:** Applications
* **Test Type:** State Transition Testing / Audit Trail Verification
* **Objective:** Verify that updating an application status triggers an immutable status history audit log with previous status, new status, and timestamp.
* **Preconditions:** Logged in; viewing `Google` application currently in `APPLIED` status.

#### Test Data:
* **New Status:** `INTERVIEW`

#### Test Steps:
1. Click the grey **"Edit"** button on the `Google` row.
2. Change **Status** dropdown from `APPLIED` to **`INTERVIEW`**.
3. Click **"Save application"**.
4. Verify the status badge updates to `Interview`.
5. Click the grey **"History"** button on the `Google` row.
6. Inspect the opened **"Status history"** timeline panel.

#### Expected Result:
Badge updates to `Interview`. The history panel opens and displays an entry: `Applied → Interview` with date and time.

#### Actual Result:
Pill updated to `Interview`. History drawer opened and displayed:  
`Applied → Interview`  
Timestamp: `11/25/2026, 6:21:46 PM`.

#### Status:
**PASS** ✅

---

<br>

### `TC_APP_004`: Data Export & RFC-4180 CSV Integrity Verification

* **Module:** Applications (Reporting & Data Export)
* **Test Type:** Functional Testing / Data Integrity & Export Verification
* **Objective:** Verify that clicking "Export CSV" generates and downloads an RFC-4180 compliant CSV file containing user opportunities with matching column headers and row data.
* **Preconditions:** User is logged in; `Google` application exists in list.

#### Test Data:
* **Trigger:** Click "Export CSV" button
* **Expected Filename:** `applyflow-applications.csv`

#### Test Steps:
1. Navigate to the Applications section.
2. Click the grey **"Export CSV"** button with download icon.
3. Verify browser initiates file download.
4. Locate downloaded file in filesystem and open with Notepad / Excel.
5. Verify column headers and application row values.

#### Expected Result:
File `applyflow-applications.csv` downloads immediately. File opens cleanly in Excel/Notepad. Contents contain correct CSV headers and Google application details.

#### Actual Result:
File downloaded successfully with filename `applyflow-applications.csv`. Opened in both Notepad and Excel; verified matching column headers and opportunity data.

#### Status:
**PASS** ✅

---

<br>

### `TC_APP_005`: Application Deletion & Confirmation Guardrail

* **Module:** Applications (Data Management & Lifecycle)
* **Test Type:** Negative / Destructive Testing & Guardrail Verification
* **Objective:** Verify that deleting an application prompts the user with a confirmation guardrail dialog, that clicking "Cancel" safely aborts deletion, and that clicking "OK" permanently removes the record and syncs dashboard metrics.
* **Preconditions:** User is logged in; an existing application (e.g. `Google`) exists in the list.

#### Test Data:
* **Target Record:** `Google` · QA Automation Engineer
* **Dialog Actions:** 
  1. Test Cancel guardrail
  2. Test Confirm (OK) deletion

#### Test Steps:
1. Navigate to the Applications dashboard table.
2. Locate the row for `Google`.
3. Click the red **"Delete"** button.
4. Verify browser confirmation dialog appears: *"Delete this application and its related history?"*.
5. Click **Cancel**. Verify application remains present and intact.
6. Click the red **"Delete"** button again.
7. Click **OK** to confirm deletion.
8. Observe UI behavior, network response, and dashboard counts.

#### Expected Result:
1. Clicking **Cancel**: Dialog dismisses; record remains unaffected in database and UI.
2. Clicking **OK**: Backend sends `DELETE /api/v1/applications/{id}`, returns HTTP success (204 No Content), the application row disappears from the table, and dashboard metrics update.

#### Actual Result:
* **Initial Test Run (Failed):**
  * Cancel Check: Dialog appeared; clicking "Cancel" properly preserved the application (**PASSED**).
  * Confirm (OK) Check: Clicking "OK" caused the UI to throw an unhandled exception: `Failed to execute 'json' on 'Response': Unexpected end of JSON input`. Application remained visible in the UI table.
* **Verification Retest Run (Passed):**
  * Following fix deployment (`879198d`), re-executed deletion against `Microsoft` record. Clicking "OK" on the confirmation modal cleanly removed the opportunity row from the table with no errors. Dashboard metrics automatically synced to 0.

#### Status:
**PASS** ✅ *(Defect `BUG_APP_001` Verified & Closed)*

---

<br>

### `TC_APP_006`: Application Edit & Mutation Verification

* **Module:** Applications
* **Test Type:** Functional Testing / Data Mutation & In-Place Update
* **Objective:** Verify that clicking the "Edit" button populates the form with existing application details, permits field mutations, and successfully updates the record via `PUT /api/v1/applications/{id}` without duplicating records or corrupting unmodified fields.
* **Preconditions:** User is logged in; `Microsoft` application exists in the list.

#### Test Data:
* **Target Record:** `Microsoft`
* **Original Job Title:** `QA Automation Engineer`
* **Updated Job Title:** `Senior QA Engineer`

#### Test Steps:
1. Navigate to the Applications table.
2. Locate the row for `Microsoft`.
3. Click the grey **"Edit"** button.
4. Verify the panel header updates to **"Edit application"** and fields are pre-populated with existing values.
5. Modify the **Job title** input field to `Senior QA Engineer`.
6. Click the blue **"Save application"** button.
7. Verify form closes, table row refreshes with `Senior QA Engineer`, and total count remains 1.

#### Expected Result:
Edit form initializes with accurate record details. Saving issues a `PUT` request returning HTTP 200, the table row displays updated values immediately, and no duplicate records are created.

#### Actual Result:
Edit form opened with all existing values pre-populated. Successfully updated Job title to `Senior QA Engineer` and clicked "Save application". Form closed, table immediately updated with the new title, and total application count remained 1.

#### Status:
**PASS** ✅

---

<br>

### `TC_PROF_001`: Candidate Profile Customization & Data Persistence

* **Module:** User Profile & Candidate Settings
* **Test Type:** Functional Testing / Form State & Data Persistence
* **Objective:** Verify that a candidate can access the Profile module, enter and update career metadata (Headline, Target Role, Location, Skills), and that saving persists the changes across browser refreshes.
* **Preconditions:** User is logged in to ApplyFlow (`https://applyflow-nine.vercel.app`).

#### Test Data:
* **Headline:** `Senior QA Automation Engineer | Lead SDET`
* **Target Role:** `Lead QA Engineer`
* **Location:** `Bangalore, India`
* **Skills:** `Selenium, Playwright, JUnit 5, Java, SQL, Postman`

#### Test Steps:
1. In the sidebar navigation, click on the **"Profile"** link.
2. Verify profile form loads and displays registered account details (`Alex Tester`).
3. Enter `Senior QA Automation Engineer | Lead SDET` in the **Headline** field.
4. Enter `Lead QA Engineer` in the **Target role** field.
5. Enter `Bangalore, India` in the **Location** field.
6. Enter `Selenium, Playwright, JUnit 5, Java, SQL, Postman` in the **Skills** field.
7. Click the blue **"Save profile"** button.
8. Verify green success confirmation appears.
9. Refresh the browser page (`F5`) and navigate back to Profile.
10. Verify all entered values remain saved and intact.

#### Expected Result:
Profile updates cleanly via `PUT /api/v1/profile` (or persistent cache). UI displays success confirmation banner, and all updated fields persist intact following a browser reload.

#### Actual Result:
Profile opened displaying name and email. Populated headline, target role, location, and skills. Clicked "Save profile"; UI displayed green success confirmation banner. Page refreshed and re-verified: all fields remained populated with updated values.

#### Status:
**PASS** ✅

---

<br>

## 5. Defect Log & Bug Reports (Bug Tracking)

In corporate software testing, whenever a test case yields a **FAIL** status, the QA engineer writes an **Official Bug Report** in the team's issue tracker (e.g., Jira, Azure DevOps, Bugzilla, Linear). 

A high-quality bug report provides developers with the exact technical evidence and steps needed to reproduce and fix the defect without back-and-forth ambiguity.

<br>

### `BUG_APP_001`: Application Deletion Fails with "Unexpected end of JSON input"

* **Bug ID:** `BUG_APP_001`
* **Title:** Deleting an application throws `Unexpected end of JSON input` on frontend and fails to remove card
* **Module:** Applications / API Communication Layer
* **Found in Environment:** Deployed Staging (`https://applyflow-nine.vercel.app` + `https://applyflow-api-yiet.onrender.com`)
* **Severity:** **High (Major)** *(Core functional feature broken: user cannot delete created applications)*
* **Priority:** **High (P1 / P2)** *(Must be resolved before full production release)*
* **Status:** **CLOSED / VERIFIED FIXED** ✅
* **Resolution Commit:** `879198d`
* **Related Test Case:** `TC_APP_005`

#### Defect Summary:
When confirming deletion of a job opportunity via the browser modal, the backend processes the request or returns an empty body. The frontend fetch wrapper (`api()`) attempts to parse `response.json()` on an empty HTTP response (or receives a 401 cascade), throwing a JavaScript runtime error: `Failed to execute 'json' on 'Response': Unexpected end of JSON input`. This uncaught exception halts execution before `loadDashboard()` can refresh the UI.

#### Steps to Reproduce:
1. Log into ApplyFlow (`https://applyflow-nine.vercel.app`).
2. Ensure at least one application exists in the list.
3. Open Browser DevTools (**F12** $\rightarrow$ **Console** & **Network** tabs).
4. Click the red **"Delete"** button on the application row.
5. In the confirmation dialog (*"Delete this application and its related history?"*), click **OK**.
6. Observe UI error message banner and Developer Console.

#### Expected Behavior:
* Deletion succeeds cleanly with HTTP `204 No Content` (or valid JSON acknowledgement).
* The modal closes, the deleted row is removed from the table, and dashboard counters decrement.

#### Actual Behavior (Before Fix):
* Red error banner displays: `Failed to execute 'json' on 'Response': Unexpected end of JSON input`.
* Application remains visible on the page.
* Console displays failed resource loading and 401 status.

#### Technical Root Cause & Code Fix:
1. **Backend Fix (`Controllers.java`):** Added `@ResponseStatus(HttpStatus.NO_CONTENT)` on `delete()` method so Spring Boot returns standard HTTP `204 No Content`.
2. **Frontend Fix (`main.tsx`):** Hardened the `api()` wrapper using `response.text()` with a fallback check (`text ? JSON.parse(text) : null`), preventing parser crashes on empty bodies.
3. **QA Retest Verification:** Re-executed `TC_APP_005` on live staging site; confirmed deletion modal removes record and updates dashboard metrics with zero errors.

---

<br>

## 6. Summary of Testing Progress & Next Steps

### 📊 Sprint 1 Manual Testing Progress:
* **Total Test Cases Executed:** **12**
* **Passed:** **12** ✅ (100% Pass Rate)
* **Failed:** **0** ❌
* **Bugs Discovered & Resolved:** **1 / 1** 🐞 *(100% Defect Resolution Rate)*
* **Modules Covered:**
  * **Authentication:** User Registration (`TC_AUTH_001`), Duplicate Email Prevention (`TC_AUTH_002`), Password Boundary 7 Chars (`TC_AUTH_003`), Password Boundary 8 Chars (`TC_AUTH_004`), Invalid Email Equivalence Partitioning (`TC_AUTH_005`), Sign Out & Session Teardown (`TC_AUTH_006`), Returning User Sign In (`TC_AUTH_007`).
  * **Job Applications:** Create & Dashboard Sync (`TC_APP_001`), Search Filter & Zero Match Reset (`TC_APP_002`), State Transition & Audit Trail (`TC_APP_003`), CSV Data Export (`TC_APP_004`), Deletion Guardrail & Cascade (`TC_APP_005`), Application Edit & Mutation (`TC_APP_006`).
  * **User Profile:** Career Metadata & Settings Persistence (`TC_PROF_001`).

---

<br>

### 🚀 Upcoming Curriculum & Next Steps:

With **Phase 1: Manual Testing** 100% complete and our defect verified and closed, we are actively executing **Phase 2: API Testing (Postman)**!

* **Phase 2: API Testing with Postman & cURL:**
  * System Health Probes (`API_TC_001` - Completed ✅).
  * Direct Authentication Testing (`POST /api/v1/auth/login` - Acquiring JWT Bearer Token).
  * Protected Endpoints & Bearer Token Authentication.
  * Direct CRUD on Applications via REST (`POST`, `GET`, `PUT`, `DELETE`).
  * Boundary & Negative Status Code Verifications (`400`, `401`, `404`, `409`).
* **Phase 3: Database Testing (SQL):**
  * Direct SQL queries against Neon PostgreSQL database.
* **Phase 4: Automation Testing:**
  * Backend Unit & Integration Tests (JUnit 5, Mockito).
  * End-to-End Automation with Playwright.

---

<br>

## 7. Phase 2: API Testing Register (Postman)

In modern cloud applications, API testing directly validates the core engine of the system over HTTP/HTTPS, bypassing the presentation layer (browser UI). This ensures security, data integrity, and response contract compliance for web browsers, mobile apps, and third-party integrations alike.

<br>

### `API_TC_001`: Actuator Health Probe & Server Heartbeat

* **Module:** System Infrastructure & DevOps Health Monitoring
* **Test Type:** Smoke Testing / Infrastructure Availability Check
* **HTTP Method:** `GET`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/actuator/health`
* **Objective:** Verify that the Spring Boot backend server is online, connected to cloud resources, and responds with HTTP status 200 and a status of `UP` without requiring authentication headers.
* **Preconditions:** Backend service is deployed and active on Render.

#### Request Specification:
* **Headers:** Default Postman headers (`Accept: */*`)
* **Body:** None (empty)
* **Auth:** None (Public endpoint / `permitAll()`)

#### Postman Automated Test Script:
```javascript
pm.test("Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});

pm.test("Server health status is UP", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData.status).to.eql("UP");
});
```

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Body:**
  ```json
  {
    "status": "UP"
  }
  ```
* All Postman test assertions evaluate to PASS.

#### Actual Result:
Server responded with HTTP `200 OK`. Response body returned valid JSON `{"status": "UP"}`. Automated test assertions evaluated to PASS.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_002`: Direct Authentication & JWT Token Issuance

* **Module:** Authentication API
* **Test Type:** Functional API Testing / Security Credential & Token Exchange
* **HTTP Method:** `POST`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/auth/login`
* **Objective:** Verify that providing valid user credentials in a raw JSON payload returns HTTP 200 with an HMAC-SHA384 signed JWT bearer token and user metadata.
* **Preconditions:** User `alex.tester.qa@example.com` is registered in the database.

#### Request Specification:
* **Headers:** `Content-Type: application/json`
* **Body (raw JSON):**
  ```json
  {
    "email": "alex.tester.qa@example.com",
    "password": "Password@123"
  }
  ```

#### Postman Automated Test Script:
```javascript
pm.test("Status code is 200 OK", function () {
    pm.response.to.have.status(200);
});

pm.test("Response contains JWT token and user info", function () {
    var jsonData = pm.response.json();
    pm.expect(jsonData).to.have.property("token");
    pm.expect(jsonData.email).to.eql("alex.tester.qa@example.com");
    pm.environment.set("jwt_token", jsonData.token);
});
```

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Body:** JSON object containing `token` string, `userId`, `name`, and `email`.
* Automated test assertions evaluate to PASS.

#### Actual Result:
Server responded with HTTP `200 OK`. Response returned signed JWT token (`eyJhbGciOiJIUzM4NCJ9...`), userId `8bf0f89d-a52b-49b1-a3e1-83044b4e42d1`, and user profile fields. Token successfully extracted into environment variable.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_003`: Security Gatekeeper Guardrail (Unauthenticated Request)

* **Module:** API Security & Authorization Filter
* **Test Type:** Negative Security Testing / Access Control Guardrail
* **HTTP Method:** `GET`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications`
* **Objective:** Verify that calling protected endpoints without an authentication token is strictly blocked by the Spring Security filter, preventing data exposure.
* **Preconditions:** Client is anonymous (no `Authorization` header provided).

#### Request Specification:
* **Headers:** Default Postman headers (`Accept: */*`)
* **Body:** None (empty)
* **Auth:** None

#### Expected Result:
* **HTTP Status Code:** `401 Unauthorized` or `403 Forbidden` (4xx Security Denial)
* **Response Body:** Access blocked / empty or error response; no application records returned.

#### Actual Result:
Server responded with HTTP **`403 Forbidden`**. The Spring Security filter chain intercepted the unauthenticated request and blocked access to the candidate's applications table.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_004`: Protected Endpoint Access with Bearer Token

* **Module:** Applications API / Security Gate
* **Test Type:** Positive Security Testing / Authorized Data Retrieval
* **HTTP Method:** `GET`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications`
* **Objective:** Verify that supplying a valid JWT bearer token in the `Authorization` header unlocks the endpoint and returns the candidate's paginated applications with HTTP 200 OK.
* **Preconditions:** Valid JWT token acquired via `API_TC_002`.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`
* **Body:** None (empty)
* **Auth:** Bearer Token

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Body:** Spring Data `Page` JSON payload containing `content`, `pageable`, `totalElements`, and `totalPages`.

#### Actual Result:
Server returned HTTP `200 OK`. Response returned paginated structure with `totalElements: 0` and `empty: true` (accurately reflecting the PostgreSQL database state following `TC_APP_005` deletion). Access successfully granted.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_005`: Direct Resource Creation via REST POST & Full-Stack Sync

* **Module:** Applications API (CRUD - Create)
* **Test Type:** Functional API Testing / Data Creation & Cross-Layer Validation
* **HTTP Method:** `POST`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications`
* **Objective:** Verify that submitting a valid JSON opportunity payload to the protected POST endpoint creates a new database record, returns HTTP 200 with the populated record entity, and syncs to the frontend UI.
* **Preconditions:** Valid JWT bearer token supplied in Authorization header.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`, `Content-Type: application/json`
* **Body (raw JSON):**
  ```json
  {
    "companyName": "Amazon",
    "jobTitle": "SDET 2 (Automation)",
    "source": "LINKEDIN",
    "jobType": "FULL_TIME",
    "workMode": "REMOTE",
    "appliedDate": "2026-11-29",
    "priority": "HIGH",
    "status": "APPLIED"
  }
  ```

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Body:** JSON object containing generated UUID `id`, `companyName: "Amazon"`, `jobTitle: "SDET 2 (Automation)"`, timestamps, and audit fields.
* **Cross-Layer Sync:** Record immediately appears in the web application UI dashboard.

#### Actual Result:
Server responded with HTTP `200 OK` returning the created application record with populated fields. Cross-layer verification performed on live frontend (`https://applyflow-nine.vercel.app`): the `Amazon` opportunity immediately rendered in the dashboard table.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_006`: Backend Schema Validation & Negative Error Handling

* **Module:** Applications API (Validation & Data Integrity)
* **Test Type:** Negative API Testing / Schema Boundary & Constraint Enforcement
* **HTTP Method:** `POST`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications`
* **Objective:** Verify that submitting invalid payloads with blank required fields (`companyName: ""`, `jobTitle: ""`) is intercepted by Jakarta `@Valid` constraints and handled gracefully with HTTP 400 Bad Request, without server 500 crashes.
* **Preconditions:** Valid JWT bearer token supplied in Authorization header.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`, `Content-Type: application/json`
* **Body (raw JSON):**
  ```json
  {
    "companyName": "",
    "jobTitle": "",
    "source": "LINKEDIN",
    "jobType": "FULL_TIME",
    "workMode": "REMOTE",
    "appliedDate": "2026-11-29",
    "priority": "HIGH",
    "status": "APPLIED"
  }
  ```

#### Expected Result:
* **HTTP Status Code:** `400 Bad Request`
* **Response Body:** `ApiError` payload with `"code": "VALIDATION_ERROR"` and detailed field error mappings.

#### Actual Result:
Server rejected the malformed payload with HTTP **`400 Bad Request`**. Backend validation intercepted blank fields before any database transaction occurred.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_007`: Direct Metric Aggregation & Pipeline Summary Verification

* **Module:** Dashboard & Reporting API
* **Test Type:** Analytical API Testing / Metrics & Aggregate Sync
* **HTTP Method:** `GET`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/dashboard`
* **Objective:** Verify that the dashboard endpoint accurately aggregates opportunity counts across time intervals (`last7Days`, `last30Days`) and categorizes status breakdowns (`byStatus`) reflecting recent POST creations.
* **Preconditions:** Valid JWT bearer token supplied; `Amazon` application created in `API_TC_005`.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`
* **Body:** None (empty)
* **Auth:** Bearer Token

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Body:** `DashboardResponse` object with `totalApplications: 1`, `byStatus.APPLIED: 1`, and calculated activity counters.

#### Actual Result:
Server responded with HTTP `200 OK`. Verified aggregated counters: `totalApplications: 1`, `last7Days: 1`, `last30Days: 1`, and `APPLIED: 1`, confirming real-time calculation accuracy across the REST API.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_008`: Direct RFC-4180 CSV Data Stream & Content Negotiation

* **Module:** Applications Reporting / Export Stream
* **Test Type:** Data Extraction & Content-Type Negotiation
* **HTTP Method:** `GET`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications/export`
* **Objective:** Verify that the export endpoint streams raw RFC-4180 compliant CSV text directly with `Content-Type: text/csv`, containing accurate column headers and row values matching database records.
* **Preconditions:** Valid JWT bearer token supplied; `Amazon` application exists in database.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`
* **Body:** None (empty)
* **Auth:** Bearer Token

#### Expected Result:
* **HTTP Status Code:** `200 OK`
* **Response Header:** `Content-Type: text/csv;charset=UTF-8`
* **Response Body:** Plain text CSV formatted with header row and comma-separated values for the Amazon opportunity.

#### Actual Result:
Server responded with HTTP `200 OK` streaming raw CSV text. Column headers (`company,job_title,status,source,applied_date,priority`) and Amazon opportunity row values matched database records with 100% integrity.

#### Status:
**PASS** ✅

---

<br>

### `API_TC_009`: Direct Resource Deletion & 204 No Content Verification

* **Module:** Applications API (CRUD - Delete)
* **Test Type:** Destructive API Testing / Protocol Contract & Code Fix Verification
* **HTTP Method:** `DELETE`
* **Endpoint URL:** `https://applyflow-api-yiet.onrender.com/api/v1/applications/{id}`
* **Objective:** Verify that issuing a DELETE request to an owned application resource successfully deletes the database record and returns HTTP 204 No Content with an empty response body, confirming the backend fix for `BUG_APP_001`.
* **Preconditions:** Valid JWT bearer token supplied; `Amazon` application created in `API_TC_005`.

#### Request Specification:
* **Headers:** `Authorization: Bearer <jwt_token>`
* **Body:** None (empty)
* **Auth:** Bearer Token

#### Expected Result:
* **HTTP Status Code:** `204 No Content`
* **Response Body:** Empty (0 bytes).
* **Cross-Layer Sync:** Record is removed from the web UI dashboard.

#### Actual Result:
Server responded with HTTP **`204 No Content`** and empty payload (0 bytes). Cross-verified in browser UI: the `Amazon` opportunity was cleanly unmounted from the dashboard table with 100% full-stack synchronization.

#### Status:
**PASS** ✅

---

<br>

## 8. Phase 3: Database Testing Register (SQL on PostgreSQL)

Database testing directly audits data at rest, table structures, relational constraints, and security hashing on PostgreSQL (Neon Cloud), ensuring data persistence and integrity independent of the API or UI layers.

<br>

### `DB_TC_001`: PostgreSQL Schema & Table Architecture Audit

* **Module:** Relational Persistence Engine (PostgreSQL / Neon)
* **Test Type:** Structural Database Testing / Schema Architecture Audit
* **Interface:** Neon SQL Query Console
* **Objective:** Verify that Flyway migrations successfully executed and provisioned all core relational business tables and metadata tracking tables in the `public` schema.
* **Preconditions:** Neon PostgreSQL database is provisioned and reachable.

#### SQL Query:
```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
```

#### Expected Result:
Query returns all 8 provisioned schema tables:
* `app_user`
* `flyway_schema_history`
* `follow_up`
* `interview`
* `job_application`
* `notification`
* `status_history`
* `user_profile`

#### Actual Result:
Query executed successfully on Neon PostgreSQL. Confirmed presence of all 8 relational tables matching the Flyway schema architecture.

#### Status:
**PASS** ✅

---

<br>

### `DB_TC_002`: Security Audit — BCrypt Password Hashing & Encryption at Rest

* **Module:** User Security & Persistence
* **Test Type:** Security Database Testing / Cryptographic Hash Verification
* **Interface:** Neon SQL Query Console
* **Objective:** Verify that registered user credentials are cryptographically protected using salted BCrypt hashing and that plaintext passwords are never written to disk or database tables.
* **Preconditions:** User `alex.tester.qa@example.com` is registered in `app_user`.

#### SQL Query:
```sql
SELECT id, name, email, password_hash, created_at 
FROM app_user 
WHERE email = 'alex.tester.qa@example.com';
```

#### Cryptographic Hash Analysis:
* **Prefix `$2a$`:** Confirms modern BCrypt adaptive hashing implementation.
* **Cost Factor `$10$`:** Confirms $2^{10} = 1024$ key expansion rounds, protecting against brute-force attacks.
* **Length:** Exactly 60 characters (combining 128-bit salt and 184-bit hash).
* **Plaintext Check:** Zero trace of plain password (`Password@123`).

#### Expected Result:
Password column stores an irreversible 60-character BCrypt string starting with `$2a$10$`.

#### Actual Result:
Query returned valid hash: `$2a$10$ABbhGjXMyBKoFcKMlf1ZmeuGM3gO5N2/i2he3IGvQuMtaxE4/82Bi`. Plaintext password was completely absent. Confirms enterprise security compliance.

#### Status:
**PASS** ✅

---

<br>

### `DB_TC_003`: Relational Integrity & Foreign Key Constraint Enforcement

* **Module:** Relational Integrity & Constraint Enforcement
* **Test Type:** Negative Database Testing / Referential Integrity Guardrail
* **Interface:** Neon SQL Query Console
* **Objective:** Verify that the PostgreSQL database engine strictly enforces foreign key constraints (`REFERENCES app_user(id)`), rejecting any attempt to insert an orphaned application record referencing a non-existent `user_id`.
* **Preconditions:** Neon PostgreSQL database is active.

#### SQL Query (Negative Injection Attempt):
```sql
INSERT INTO job_application (
    id, user_id, company_name, job_title, source, 
    job_type, work_mode, applied_date, status, priority, 
    created_at, updated_at
) VALUES (
    gen_random_uuid(), 
    '00000000-0000-0000-0000-000000000000', 
    'Orphan Corp', 
    'Ghost Engineer', 
    'OTHER', 
    'FULL_TIME', 
    'REMOTE', 
    CURRENT_DATE, 
    'APPLIED', 
    'LOW', 
    NOW(), 
    NOW()
);
```

#### Expected Result:
PostgreSQL engine halts transaction and throws a Foreign Key Violation error (`SQLSTATE 23503`), preventing orphaned data insertion.

#### Actual Result:
Execution was blocked. PostgreSQL raised expected foreign key exception:
`ERROR: insert or update on table "job_application" violates foreign key constraint "job_application_user_id_fkey" (SQLSTATE 23503)`
`DETAIL: Key (user_id)=(00000000-0000-0000-0000-000000000000) is not present in table "app_user".`

#### Status:
**PASS** ✅

---

<br>

### `DB_TC_004`: Candidate Career Profile Persistence & Cross-Layer Audit

* **Module:** Candidate Profile & Career Metadata
* **Test Type:** Data at Rest Verification / Cross-Layer End-to-End Persistence
* **Interface:** Neon SQL Query Console
* **Objective:** Verify that career metadata submitted through the frontend application form (`TC_PROF_001`) persists into the `user_profile` table with exact field matching.
* **Preconditions:** Profile updated via web interface.

#### SQL Query:
```sql
SELECT headline, target_role, location, skills, updated_at 
FROM user_profile;
```

#### Expected Result:
Table row reflects exact submitted values for Headline (`Senior QA Automation Engineer | Lead SDET`), Target Role (`Lead QA Engineer`), Location (`Bangalore, India`), and Skills list with an active timestamp.

#### Actual Result:
Query returned populated record:
* **Headline:** `Senior QA Automation Engineer | Lead SDET`
* **Target Role:** `Lead QA Engineer`
* **Location:** `Bangalore, India`
* **Skills:** `Selenium, Playwright, JUnit 5, Java, SQL, Postman`
* **Timestamp:** `2026-11-27 04:33:32.622044+00`
Confirmed 100% data persistence from UI input down to the relational storage layer.

#### Status:
**PASS** ✅

---

<br>

### `DB_TC_005`: Relational INNER JOIN Integrity & Multi-Table Data Modeling

* **Module:** Relational Data Modeling / Multi-Table Aggregation
* **Test Type:** Integration Database Testing / Relational Multi-Table `JOIN` Verification
* **Interface:** Neon SQL Query Console
* **Objective:** Verify that `app_user.id` correctly connects to `user_profile.user_id` using an `INNER JOIN`, combining user authentication credentials with career metadata into a unified query result.
* **Preconditions:** Registered user and populated profile exist in database.

#### SQL Query:
```sql
SELECT 
    u.id AS user_uuid,
    u.name,
    u.email,
    p.headline,
    p.target_role,
    p.location
FROM app_user u
INNER JOIN user_profile p ON u.id = p.user_id
WHERE u.email = 'alex.tester.qa@example.com';
```

#### Expected Result:
PostgreSQL joins `app_user` with `user_profile` on matching UUID foreign key, outputting 1 unified record containing candidate name, email, headline, role, and location.

#### Actual Result:
Query executed successfully. Result row:
`8bf0f89d-a52b-49b1-a3e1-83044b4e42d1` | `Alex Tester` | `alex.tester.qa@example.com` | `Senior QA Automation Engineer | Lead SDET` | `Lead QA Engineer` | `Bangalore, India`. Relational primary-foreign key relationship fully validated.

#### Status:
**PASS** ✅

---

<br>

## 9. Phase 4: Test Automation Register (SDET — JUnit 5 & Mockito)

Automated testing executes test suites programmatically via build tools (Maven) and testing frameworks (JUnit 5, Mockito), providing instant regression protection across CI/CD delivery pipelines.

<br>

### `AUTO_TC_001`: Backend Unit Testing & Mockito Mock Isolation Suite

* **Module:** Backend Application Services & Business Logic
* **Test Type:** Automated Unit Testing / Mockito Stubbing & Isolation Verification
* **Runner:** Maven Surefire / JUnit 5 Platform Provider
* **Test Classes:** `ApplicationServiceTest`, `DashboardServiceTest`
* **Objective:** Verify that automated unit tests validate service logic in complete isolation from the real database using Mockito stubs, verifying authorization rejection and status audit history tracking.
* **Preconditions:** Maven wrapper (`mvnw`) installed; dependencies cached.

#### Execution Command:
```powershell
cd backend
.\mvnw.cmd test
```

#### Test Scenarios Covered:
1. `updateRejectsApplicationOwnedByAnotherUser`: Asserts `NotFoundException` when attempting to mutate an opportunity belonging to a different user, and verifies `history.save()` is never invoked.
2. `updateRecordsStatusTransition`: Verifies transition from `APPLIED` to `INTERVIEW` triggers an automatic status audit record via Mockito argument matching.
3. `zeroApplicationsProduceZeroRates`: Verifies mathematical safety in dashboard rate computations when zero opportunities exist.

#### Expected Result:
* **Surefire Test Engine:** Executes all test methods with 0 failures, 0 errors, and 0 skipped.
* **Build Outcome:** `BUILD SUCCESS`.

#### Actual Result:
Maven Surefire executed 3 automated unit tests across `ApplicationServiceTest` (2 tests) and `DashboardServiceTest` (1 test). All 3 passed in 1.031s total execution time. Outcome: `BUILD SUCCESS`.

#### Status:
**PASS** ✅
