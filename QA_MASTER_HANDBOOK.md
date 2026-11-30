# 📘 The Complete Corporate Software Testing & QA Master Handbook
### *From Beginner to SDET: Theory, Real-World Execution, Corporate Workflows & Interview Mastery*

---

## 📑 Table of Contents

1. [Core Foundations & STLC Lifecycle](#1-core-foundations--the-software-testing-life-cycle-stlc)
2. [What We Mastered on ApplyFlow: Summary of Procedures](#2-what-we-mastered-on-applyflow-summary-of-procedures)
3. [The "Secret Formula": How to Find Test Scenarios on ANY Application](#3-how-to-find-test-scenarios-on-any-application)
4. [Corporate QA Documentation Standards](#4-corporate-qa-documentation-standards-how-companies-actually-work)
5. [Critical QA Domains Beyond ApplyFlow (What Else You Must Know)](#5-critical-qa-domains-beyond-applyflow)
6. [Top QA Interview Questions & Model Answers](#6-top-qa-interview-questions--answers-theoretical--practical)
7. [Corporate Scenario-Based QA Interview Questions](#7-corporate-scenario-based-qa-interview-questions)

---

<br>

# 1. Core Foundations & the Software Testing Life Cycle (STLC)

Testing is not simply "clicking around to see if an app crashes." In professional software engineering, **Software Quality Assurance (SQA)** is a structured engineering discipline that guarantees an application meets functional, security, performance, and business requirements.

```mermaid
flowchart LR
    A["1. Requirement Analysis"] --> B["2. Test Planning"]
    B --> C["3. Test Case Design"]
    C --> D["4. Environment Setup"]
    D --> E["5. Test Execution & Defect Logging"]
    E --> F["6. Test Closure & Sign-Off"]
```

### The 6 Stages of STLC:
1. **Requirement Analysis:** QA reads PRDs (Product Requirement Documents) and User Stories to identify what needs testing and detect ambiguities before developers write code.
2. **Test Planning:** The QA Lead determines scope, resource allocation, tools (Postman, Selenium, Playwright), timeline, and risk analysis.
3. **Test Case Design:** Writing detailed Test Scenarios, Test Cases, and preparing Test Data using black-box techniques.
4. **Environment Setup:** Preparing Staging/UAT environments, database instances, and network configurations.
5. **Test Execution & Bug Reporting:** Executing tests, comparing Actual vs. Expected results, and logging defects in Jira.
6. **Test Closure / Sign-Off:** Generating the Test Summary Report, calculating metrics (Pass %, Defect Density), and approving production release.

---

<br>

# 2. What We Mastered on ApplyFlow: Summary of Procedures

Over our hands-on sessions, we executed **27 comprehensive tests across 4 layers** of a deployed production architecture:

```
[ Presentation Layer ]  -->  Phase 1: Manual UI Testing (12 Tests, 100% Pass)
                                      Defect Lifecycle (BUG_APP_001 Fixed & Closed)
[ Network & API Layer ] -->  Phase 2: REST API Testing (Postman - 9 Tests, 100% Pass)
[ Persistence Layer ]   -->  Phase 3: Database Testing (Neon PostgreSQL - 5 Tests, 100% Pass)
[ Automation Layer ]    -->  Phase 4: SDET Automation (JUnit 5 & Mockito Suite - BUILD SUCCESS)
```

### Layer-by-Layer Summary:

#### Layer 1: Manual Testing & Test Design Techniques
* **Equivalence Partitioning (EP):** Dividing inputs into valid and invalid classes (e.g. valid email vs. email missing `@`).
* **Boundary Value Analysis (BVA):** Testing exact edges (password with 7 characters blocked; password with 8 characters accepted).
* **State Transition Testing:** Validating lifecycle state mutation (`APPLIED` ➔ `INTERVIEW`) and ensuring audit trail logging.
* **Destructive & Guardrail Testing:** Verifying confirmation modals prevent accidental data loss on cancel.

#### Layer 2: The Corporate Defect Life Cycle
* Discovered a real full-stack defect (`BUG_APP_001`): Spring Boot returned `200 OK` with 0 bytes on deletion, crashing JavaScript's `response.json()`.
* Logged a formal Jira-standard defect report (Severity, Priority, Steps, Expected vs Actual).
* Implemented the industry-standard fix: `@ResponseStatus(HttpStatus.NO_CONTENT)` on backend (`204 No Content`) and defensive parsing on frontend.
* Performed **Official Retest** and **Regression Testing** on live staging, successfully closing the bug.

#### Layer 3: REST API Testing (Postman)
* **DevOps Health Probes:** `GET /actuator/health` ➔ `200 OK`, `{"status":"UP"}`.
* **Authentication & JWT Issuance:** `POST /api/v1/auth/login` ➔ extracted bearer token into Postman environment variables.
* **Security Gatekeepers:** Verified that unauthorized requests without a token are strictly blocked (`403 Forbidden`).
* **Raw CRUD:** Created records via `POST` with JSON bodies, fetched paginated lists, and executed `DELETE` receiving `204 No Content`.
* **Content Negotiation:** Verified raw file streaming via `GET /export` with `Content-Type: text/csv`.
* **Automated API Assertions:** Embedded JavaScript tests (`pm.test()`, `pm.response.to.have.status()`).

#### Layer 4: Relational Database Testing (PostgreSQL / Neon)
* **Schema Audit:** Queried `information_schema.tables` verifying all 8 tables.
* **Cryptographic Security Audit:** Audited `app_user.password_hash` to prove credentials use 60-character salted **BCrypt** (`$2a$10$...`) with zero plaintext exposure.
* **Foreign Key Guardrail:** Attempted raw SQL injection with a fake `user_id`, proving PostgreSQL rejects orphan records with `SQLSTATE 23503`.
* **Multi-Table Relational Queries:** Executed `INNER JOIN` queries linking `app_user` with `user_profile`.

#### Layer 5: SDET Test Automation (JUnit 5 & Mockito)
* Ran automated test suites via Maven CLI (`.\mvnw.cmd test`).
* Tested authorization isolation and status history generation using Mockito stubs and argument matchers in `ApplicationServiceTest`.

---

<br>

# 3. How to Find Test Scenarios on ANY Application

You asked: *"How can I find test scenarios on my own without someone guiding me?"*

This is the single most important skill distinguishing a junior tester from a Senior QA Engineer. When handed an unfamiliar application with no instructions, use the **5-Step QA Discovery Framework**:

```mermaid
flowchart TD
    A["1. The Happy Path (Golden Journey)"] --> B["2. The CRUD Matrix"]
    B --> C["3. Boundary & Input Partitioning"]
    C --> D["4. Negative & Destructive Testing"]
    D --> E["5. Cross-Layer & System State Testing"]
```

---

### Step 1: Map the "Golden Path" (The Core Business Purpose)
Ask: *"Why does this application exist? What is the user trying to achieve?"*
* For an e-commerce app: Search ➔ Add to Cart ➔ Checkout ➔ Pay ➔ Receive Confirmation.
* For ApplyFlow: Register ➔ Add Application ➔ Update Status ➔ Track Dashboard.
* **Test:** Verify that this primary workflow functions smoothly from start to finish without interruption.

---

### Step 2: Apply the "CRUD Matrix" to Every Entity
Identify every object in the system (e.g., Users, Applications, Follow-ups, Interviews, Profiles). For **each** object, test 4 fundamental operations:
1. **Create:** Can I create it with all fields? With only required fields?
2. **Read:** Does it appear in the table? In the search results? In exports?
3. **Update:** Can I change fields? Does it update in-place or accidentally create duplicates?
4. **Delete:** Can I delete it? Is there a confirmation prompt? Does it update dashboard metrics?

---

### Step 3: Apply the 4 Black-Box Testing Techniques

| Technique | How to Apply It | Real Example |
| :--- | :--- | :--- |
| **Boundary Value Analysis (BVA)** | Test Min, Min-1, Max, Max+1 boundaries on inputs. | If password requires 8-32 chars, test: 7 (reject), 8 (accept), 32 (accept), 33 (reject). |
| **Equivalence Partitioning (EP)** | Divide infinite possibilities into valid and invalid groups. Test ONE from each group. | Email input: Valid group (`user@domain.com`), Invalid without `@` (`userdomain.com`), Invalid without domain (`user@`). |
| **State Transition Testing** | Map all valid states and verify forbidden transitions. | Order: `PLACED` ➔ `SHIPPED` ➔ `DELIVERED`. Test: Can a user jump from `PLACED` directly to `DELIVERED`? (Must be blocked). |
| **Error Guessing** | Use past experience to guess common developer oversights. | Leaving fields blank, pasting emojis, pasting 10,000 characters, refreshing mid-save. |

---

### Step 4: The "Chaos & Destructive" Checklist (Negative Testing)
Always ask: *"What if I do what the developer didn't expect?"*
* **Network disruptions:** What happens if the internet cuts out while clicking "Save"?
* **Rapid Multi-Clicking:** Double-clicking "Submit" or "Pay" quickly (does it charge twice or create duplicate records?).
* **Browser Navigation:** Clicking Back, Forward, and Refresh during a multi-step form.
* **Special Characters & Security:** Pasting `<script>alert('xss')</script>` or `' OR 1=1 --` into search and text inputs.
* **Session Expiration:** Staying idle on a page until the token expires, then clicking "Save" (does it crash, or gracefully redirect to login?).

---

<br>

# 4. Corporate QA Documentation Standards: How Companies Actually Work

In enterprise tech companies (Google, Amazon, Microsoft, high-growth startups), testing documentation is strictly standardized. Here are the 4 core documents you will produce in your career:

---

### 1. The Test Plan Document
Written by the QA Lead/Senior QA before any testing begins.
* **Scope:** Features to be tested vs. Out of Scope.
* **Test Strategy:** Manual vs Automation split (e.g. 70% automated, 30% exploratory).
* **Environment Requirements:** Staging server URLs, database credentials, test devices.
* **Entry & Exit Criteria:** 
  * *Entry Criteria:* Development is complete, deployed to Staging, Smoke Tests pass.
  * *Exit Criteria:* 100% Critical/High tests pass; 0 Blocker/P0 defects open.
* **Risks & Mitigation:** (e.g. third-party payment gateway downtime).

---

### 2. Standard Test Case Specification (IEEE 829 Standard)
Every test case in tools like **Jira (with Xray/Zephyr)** or **TestRail** follows this exact schema:

```text
Test Case ID:       TC_APP_005
Title:              Verify job opportunity deletion with confirmation guardrail
Module:             Applications Management
Priority:           High (P1)
Preconditions:      User is logged in; at least 1 job application exists in table.
Test Data:          Application Name: "Microsoft"
Test Steps:
  1. Navigate to Applications table.
  2. Click the red "Delete" button on "Microsoft".
  3. Verify confirmation prompt appears.
  4. Click "Cancel" -> Verify record remains intact.
  5. Click "Delete" again -> Click "OK".
Expected Result:    Application is removed from table; count decrements to 0.
Actual Result:      Passed / Failed details with evidence.
Status:             PASS / FAIL / BLOCKED
```

---

### 3. The Corporate Bug / Defect Report
When a test fails, you log a ticket in **Jira**. A high-quality bug report must allow any engineer to reproduce the problem in under 60 seconds without asking questions:

```text
Issue Type:     Bug
Bug ID:         BUG_APP_001
Summary:        Deleting an application throws "Unexpected end of JSON input" on frontend
Component:      Applications / API Layer
Environment:    Staging (Vercel Frontend + Render Backend, Chrome v122, Windows 11)
Severity:       High (Core functionality broken)
Priority:       P1 (Must fix before sprint release)

Steps to Reproduce:
  1. Log into https://applyflow-nine.vercel.app as alex.tester.qa@example.com.
  2. Open DevTools (F12 -> Console).
  3. Click "Delete" on any application record.
  4. In the browser confirm dialog, click "OK".

Expected Result:
  Record is removed cleanly, HTTP 204 returned, table refreshes.

Actual Result:
  Red error banner displays: "Failed to execute 'json' on 'Response': Unexpected end of JSON input". 
  Record remains visible on screen.

Root Cause Analysis:
  DELETE /api/v1/applications/{id} returns void in Spring Boot (HTTP 200 with 0 bytes). 
  Frontend api() wrapper calls response.json() on empty body, causing SyntaxError.

Attachments:
  screenshot_error.png, network_har_log.har
```

---

### 4. Test Summary Report (Sign-Off Document)
Sent to Product Managers and Engineering Directors at the end of a sprint:
* Total test cases planned vs executed.
* Total Pass, Fail, Blocked counts.
* Open defects categorized by Severity.
* **Final QA Recommendation:** **GO / NO-GO** for Production deployment.

---

<br>

# 5. Critical QA Domains Beyond ApplyFlow
*(Topics Not Implemented in ApplyFlow but Mandatory for Corporate QA Careers)*

---

### 1. Performance, Load & Stress Testing
* **Load Testing:** Verifying how the system behaves under expected normal traffic (e.g. 500 concurrent users).
* **Stress Testing:** Pushing the system beyond its limits until it crashes to determine the breaking point.
* **Spike Testing:** Simulating sudden massive bursts in traffic (e.g. Black Friday sale flash).
* **Endurance / Soak Testing:** Running normal load for 24-72 hours to detect memory leaks.
* **Tools Used:** **Apache JMeter**, **k6** (modern JS-based), **Gatling**, **Locust**.

---

### 2. Security & Penetration Testing (OWASP Top 10)
Corporate QA engineers must understand common vulnerability vectors:
* **SQL Injection (SQLi):** Attacker injects raw SQL (`' OR '1'='1`) into input fields to bypass auth or dump data. (Prevented via ORM/Prepared Statements).
* **Cross-Site Scripting (XSS):** Attacker injects malicious JavaScript (`<script>stealCookie()</script>`) that executes in other users' browsers.
* **Cross-Site Request Forgery (CSRF):** Tricking a logged-in user's browser into sending unauthorized commands.
* **BOLA (Broken Object Level Authorization):** Changing `GET /api/v1/applications/10` to `GET /api/v1/applications/11` to view someone else's private data!

---

### 3. Cross-Browser, Cross-Device & Mobile Testing
* Applications must render consistently on Chrome, Safari, Firefox, and Edge.
* Mobile responsiveness on iOS and Android.
* **Cloud Testing Grid Tools:** **BrowserStack**, **SauceLabs**, **LambdaTest** (testing across 3,000+ real physical devices in the cloud).
* **Mobile Automation:** **Appium** (the mobile industry standard for Android/iOS).

---

### 4. Accessibility Testing (a11y)
* Ensuring digital products are usable by people with disabilities (visual, auditory, motor, cognitive impairments).
* **Standard:** **WCAG 2.1 (Web Content Accessibility Guidelines)** - Levels A, AA, AAA.
* Key checks: Color contrast ratios, keyboard navigation (Tab order), screen reader compatibility (`aria-label`, `alt` tags on images).
* **Tools:** **Axe DevTools**, **Lighthouse**, **NVDA / VoiceOver** screen readers.

---

### 5. CI/CD & Test Pipeline Integration
In modern DevOps, automated tests run automatically upon every git commit:
* **CI/CD Engines:** GitHub Actions, GitLab CI, Jenkins, CircleCI.
* Tests run in **Headless Mode** (browser runs in the cloud memory without opening a physical graphical window).
* If any automated test fails, the CI/CD pipeline stops and **blocks the deployment**.

---

### 6. Behavior-Driven Development (BDD)
A collaborative framework bridging the gap between non-technical business stakeholders and technical testers using plain-English **Gherkin syntax**:

```gherkin
Feature: Candidate Login
  Scenario: Successful login with valid credentials
    Given the user is on the ApplyFlow login page
    When the user enters "alex.tester.qa@example.com" and "Password@123"
    And clicks the "Sign in" button
    Then the user should be redirected to the dashboard
    And the dashboard total applications count should be visible
```
* **Tools:** **Cucumber** (Java/JS), **SpecFlow** (C#), **Behave** (Python).

---

<br>

# 6. Top QA Interview Questions & Answers (Theoretical & Practical)

---

### Q1: What is the difference between Verification and Validation?
* **Answer:**
  * **Verification:** *"Are we building the product right?"* Static review of code, designs, and requirements without executing code (Code reviews, walkthroughs, inspections).
  * **Validation:** *"Are we building the right product?"* Dynamic testing by executing the actual software to ensure it satisfies user needs and functional specs.
* **Real-world Example:** Reviewing ApplyFlow's `V1__initial_schema.sql` on GitHub before deployment is **Verification**. Clicking "Add Application" on the live Vercel URL is **Validation**.

---

### Q2: What is the difference between Severity and Priority? Provide examples for all 4 quadrants.
* **Answer:**
  * **Severity:** The technical impact of the defect on the system (Blocker, Critical, Major, Minor). Defined by **QA**.
  * **Priority:** The business urgency to fix the defect (P0, P1, P2, P3). Defined by **Product Manager / Business**.

| Quadrant | Description | Real Example |
| :--- | :--- | :--- |
| **High Severity, High Priority** | Critical functionality broken; entire application unusable. | Login fails for all users with a 500 server crash on production. |
| **High Severity, Low Priority** | Critical system failure, but on an obscure feature nobody uses. | Database export crashes when exporting records from the year 1970 on an old browser. |
| **Low Severity, High Priority** | Minor technical impact, but severe business or branding damage. | The company logo on the homepage is misspelled or shows a broken image icon. |
| **Low Severity, Low Priority** | Cosmetic flaw on an infrequently visited screen. | A slight font misalignment or spelling typo in the footer Terms of Service page. |

---

### Q3: What is the difference between Smoke Testing and Sanity Testing?
* **Answer:**
  * **Smoke Testing (Build Verification Test):** Shallow, wide testing performed on an initial new build to check if core features work before accepting it for full QA. If Smoke fails, the build is rejected.
  * **Sanity Testing:** Narrow, deep testing performed on a stable build after a bug fix to verify that the specific fix works and related modules didn't break.
* **Real Example:** Calling `GET /actuator/health` to see if the server is alive is **Smoke Testing**. Retesting `TC_APP_005` after our delete fix is **Sanity Testing**.

---

### Q4: Explain the Testing Pyramid.
```
        / \
       /E2E\     --> 10% (Slowest, Most expensive, High maintenance - Playwright/Selenium)
      /=====\
     /  API  \   --> 20-30% (Fast, Reliable, Tests Business Logic - Postman/RestAssured)
    /=========\
   /   UNIT    \ --> 60-70% (Fastest, Cheapest, Granular - JUnit 5/Mockito)
  /-------------\
```
* **Answer:** The Testing Pyramid dictates that a healthy test strategy should have a broad base of fast, cheap **Unit tests**, a solid middle layer of **API/Integration tests**, and a thin top layer of browser-driven **End-to-End (E2E) tests**. 

---

### Q5: What is the difference between 401 Unauthorized and 403 Forbidden?
* **Answer:**
  * **`401 Unauthorized`:** The caller has **not authenticated** (missing, invalid, or expired token). *"Who are you? Please log in."*
  * **`403 Forbidden`:** The server knows who you are, but you **do not have permission** to access the resource. *"I know who you are, but you are not allowed in here."*
* **Real Example:** In ApplyFlow, accessing `/api/v1/applications` with no token was blocked by Spring Security (`403 Forbidden`).

---

### Q6: What are Idempotent HTTP Methods?
* **Answer:** An HTTP method is idempotent if executing it multiple times produces the exact same result on the server as executing it once.
  * **`GET`:** Idempotent (fetching data 10 times doesn't change data).
  * **`PUT`:** Idempotent (replacing a record with `{ name: "Google" }` 10 times leaves the record named "Google").
  * **`DELETE`:** Idempotent (deleting ID 5 once deletes it; deleting it again leaves it deleted).
  * **`POST`:** **NOT Idempotent** (sending `POST /applications` 5 times creates 5 separate database records!).

---

<br>

# 7. Corporate Scenario-Based QA Interview Questions

Interviewers love scenario-based questions because they test your communication, technical problem-solving, and professional maturity.

---

### Scenario 1: *"A developer rejects your bug, saying 'It works on my machine.' How do you handle this?"*
* **Model Answer:**
  > "I never take it personally or get into an argument. First, I compare our testing environments: Did the developer test on local `localhost` while I tested on deployed Staging? Are we using the same browser versions, operating systems, and test data?
  > 
  > Next, I provide unambiguous evidence: I attach the DevTools Console log, Network HAR file, and a 10-second screen recording showing the exact steps from a clean cache.
  > 
  > Finally, I invite the developer to a 3-minute screen-sharing session: 'Hey, let's look at this together on Staging so we can see why it behaves differently from your local machine.' 99% of the time, it's caused by caching, environment variables, or database migration discrepancies."

---

### Scenario 2: *"You discover a Critical (P0) bug 1 hour before a scheduled production release. What do you do?"*
* **Model Answer:**
  > "My priority is protecting the end-user and the business. 
  > 1. **Immediate Flag:** I immediately inform the QA Lead, Engineering Manager, and Product Manager in the release channel with clear steps and impact: *'Critical defect found on User Registration: users cannot create accounts.'*
  > 2. **Recommend Action:** I formally recommend a **NO-GO** on deploying that feature until the defect is resolved.
  > 3. **Explore Options with Team:** If the release cannot be delayed, I discuss whether the broken feature can be hidden behind a **Feature Flag** so the rest of the release proceeds safely while the bug is fixed.
  > 4. **Retest & Verify:** Once a hotfix is provided, I perform a targeted sanity test and regression check before giving QA sign-off."

---

### Scenario 3: *"How would you test an e-commerce Payment / Checkout gateway?"*
* **Model Answer:**
  > "I divide payment testing into 4 distinct categories:
  > 1. **Functional / Happy Path:** Completing purchase using test cards (Visa, MasterCard, Amex) verifying exact amount deducted, receipt generated, order status set to `PAID`, and inventory decremented.
  > 2. **Negative Boundary Scenarios:** Testing expired cards, invalid CVV, insufficient funds, incorrect billing ZIP codes, and currency mismatches.
  > 3. **Concurrency & Double-Clicking:** Clicking the 'Pay Now' button rapidly 5 times in half a second to verify the backend idempotency key prevents charging the customer multiple times.
  > 4. **Network Drops & Timeouts:** Simulating a network drop right after clicking 'Pay' (verifying webhook handling and transaction rollback if the bank doesn't acknowledge)."

---

### Scenario 4: *"The Product Manager tells you requirements have changed mid-sprint. How do you adapt?"*
* **Model Answer:**
  > "In Agile, change is natural. My first step is understanding the delta: What changed, and which existing test cases are now obsolete or invalid?
  > 
  > I perform a quick **Impact Analysis**: How does this affect our current sprint timeline and test coverage? If the change increases testing scope significantly, I immediately communicate with the team during standup: *'To accommodate this new requirement thoroughly, we either need to descope a lower-priority user story or adjust the release date.'*
  > 
  > I then update the test cases in Jira to reflect the new acceptance criteria so our documentation stays aligned with code."

---

### Scenario 5: *"How do you test an API when the frontend user interface hasn't been built yet?"*
* **Model Answer:**
  > "This is standard in modern API-first development. I don't wait for the frontend!
  > 1. I review the Swagger / OpenAPI specification or API contract with backend engineers.
  > 2. I build a dedicated **Postman Collection** covering all CRUD endpoints.
  > 3. I test the Happy Paths, Boundary values, and Negative inputs (`400 Bad Request`, `401 Unauthorized`, `404 Not Found`).
  > 4. I write automated JavaScript test assertions in Postman (`pm.test`) checking status codes, response times (<500ms), and JSON schema structure.
  > 5. By the time the frontend team connects to the API, I have already certified that the backend engine is rock-solid!"

---

## 🏁 Summary Checklist: Your Readiness as a QA Professional

You now possess:
- [x] **Manual Testing Expertise:** Black-box design, EP, BVA, state transitions, exploratory testing.
- [x] **Defect Lifecycle Management:** Jira-grade bug logging, root cause analysis, retesting, regression.
- [x] **REST API Testing:** Postman collections, HTTP status codes, headers, bearer tokens, automated scripts.
- [x] **Database & SQL Proficiency:** Schema audits, cryptographic hashing checks, foreign key integrity, `INNER JOIN` queries.
- [x] **SDET Automation:** JUnit 5 unit suites, Mockito mocking, Maven CLI test runners.
- [x] **Corporate Communication:** Scenario-based interview problem solving and stakeholder collaboration.

*Keep this handbook as your permanent reference guide for job interviews, portfolio presentations, and daily engineering excellence!*
