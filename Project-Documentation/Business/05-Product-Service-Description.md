# Product and service description

What Student Hub Egypt is, what is built, what is switched off, and what is only planned. Written for
a programme reviewer rather than an engineer; the technical reference is in
[04-Technical-Docs](../04-Technical-Docs/Tech-Stack-and-Standards.md) and the requirements in
[02-Requirements](../02-Requirements/PRD.md).

Last updated 13 December 2026. Release described: 0.3.0 development deployment.

## Product definition

Student Hub Egypt is a multi-tenant, role-based platform for managing student
institutions: faculty student unions, student activities, Student Affairs offices and the
private-sector institutions that sell to students. One deployment serves many universities and
faculties as tenants, and every record, permission and query is scoped to an institution.

It is an ERP for student institutions, not an ordinary LMS. Course content and resources are one
module; the core of the product is membership, authority and operations: who belongs to which
faculty, who may act, on what, and with what record afterwards.

It is designed to sit beside a university's academic records system, not to replace it. Degree
records, exams and grading are outside its scope.

## Service model

| Element    | How it is delivered today                                                                                 |
| ---------- | --------------------------------------------------------------------------------------------------------- |
| Hosting    | Managed application host with a network PostgreSQL database (development deployment)                      |
| Access     | Web browser, Arabic RTL, responsive desktop and mobile layouts                                            |
| Tenancy    | One deployment, institution-scoped data and permissions                                                   |
| Onboarding | Platform administrator creates universities, faculties and institutions; Student Affairs activates people |
| Support    | In-platform inbox routed to technical support or the student's own faculty Student Affairs                |
| Contract   | None. No terms, pricing or service-level agreement exists yet                                             |

## Roles

| Role                   | Scope                         | What it can do                                                                                                                                      |
| ---------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform administrator | Whole platform                | Create and disable institutions, review agent accounts, whole-database text search, restaurant profiles, support inbox                              |
| Student Affairs agent  | One faculty                   | Activate and suspend students, activate Coordinators, set section permissions, approve certificate changes and social posts, read the faculty inbox |
| Private-sector agent   | One institution               | Publish and edit items in assigned sections (store, housing, restaurants, tickets) and review student requests                                      |
| Student                | One university and faculty    | Academic workspace, teams, volunteering, certificates, polls, opportunities, services, requests, notifications                                      |
| Coordinator            | One faculty union or activity | The granted sections only, through a mode switch on the same student account                                                                        |

Coordinator is a capability, not an account type. A student keeps their student view and gains only
the sections they were granted. Section rights are stored with the assignment at read, edit and
publish level and validated on the server for every protected action.

## Module inventory

| Module                               | What it does                                                                                                      | Status                         |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Identity and sessions                | Email/password accounts, hashed passwords, bounded sessions, server-resolved actor                                | Built                          |
| Catalog and membership               | Universities, faculties, institutions and governorates; one membership per user; controlled scope selection       | Built                          |
| Activation                           | Manual, scoped approval; CSV import and an authenticated API for university integrations                          | Built                          |
| Academic workspace                   | Courses and resources, saved courses, personal learning progress                                                  | Built                          |
| Academic teams                       | Coordinator enables a course with capacity and approval rule; teams get A/B/C symbols; join requests; CSV roster  | Built                          |
| Volunteering                         | Faculty union plus university activities, year-round, with accepted-volunteer CSV export                          | Built                          |
| Certificates                         | Records, manual add, CSV import, verification, Student Affairs approval for changes                               | Built                          |
| Polls                                | Faculty or university audience, up to five options                                                                | Built                          |
| Student opportunities (Student Link) | Jobs, training and grants with an application path and applicant export                                           | Built                          |
| Store                                | Academic store items with images, cart and request flow                                                           | Built                          |
| Housing                              | Listings with facilities and location details                                                                     | Built                          |
| Restaurants and cafés                | Institution profile, hours, logo and cover, menu editor; profile managed by the administrator                     | Built                          |
| Event and trip tickets               | Event type plus multiple ticket types with their own price and description                                        | Built                          |
| Requests and status                  | Under review, in progress, accepted or completed, applied consistently per domain                                 | Built                          |
| Student card                         | Balance, transactions and subscriptions shown honestly; balance zero, top-up disabled                             | Built, disabled                |
| Electronic payments                  | Charging the balance at checkout                                                                                  | Planned, no gateway            |
| Support inbox                        | Student chooses technical support or their faculty Student Affairs                                                | Built                          |
| Social-channel management            | Coordinator drafts posts for Facebook, Instagram, LinkedIn, YouTube; Student Affairs approves, edits or schedules | Built, publishing inactive     |
| Administration                       | Institutions, agents, students, organisations, audit records, bounded whole-database search                       | Built                          |
| Email verification and recovery      | Implemented flows, hidden behind a configuration flag                                                             | Built, disabled                |
| Fitness Club account bridge          | Consent-based handoff to a separate app                                                                           | Built, not verified end to end |
| Gumball AI assistant                 | Named future assistant inside the site                                                                            | Planned                        |

## How the main flows work

**A student joins.** They pick a university and faculty from controlled lists, create an account, and
submit a membership request. Their own faculty's Student Affairs office activates them. Email
verification is separate from activation and is currently off, so activation is a staff decision, not
a proof of email ownership.

**A Coordinator runs a term.** Student Affairs grants the sections. The Coordinator switches mode,
enables an academic team for a course, sets capacity and whether new teams need approval, and
downloads rosters as CSV. They publish volunteering and export accepted volunteers, add certificate
records, open a poll, post opportunities and read applicants, and submit social posts for approval.

**A provider sells.** The provider's institution is created by the administrator and assigned
sections. They publish items with up to five images, receive student requests, and update each
request's status. Payment today is cash on confirmation; the electronic path returns an honest
unavailable result.

**The administrator governs.** Institutions and agents are managed centrally, agents see their own
institution read-only, disabling an institution disables its agents, and sensitive writes leave audit
records.

## Technical shape

A modular monolith: Next.js App Router with server components, server actions and route handlers,
Drizzle ORM over PostgreSQL, Better Auth for credentials and sessions. Modules are separated
(identity, catalog, membership, content, learning, institutions, portal commerce, teams,
volunteering, certificates, social content) with tests that guard the boundaries. Hosted CI runs
format, type, unit, build and browser checks in three shards. Media is stored in the database behind
authenticated routes; a move to object storage is not decided.

## Limits a reviewer should know

- No real users. All data in the deployment is demonstration data, and the owner will remove it
  before any public launch.
- No electronic payments, no top-up, and no payment gateway selected.
- No email delivery, because no owned sending domain exists yet.
- No administrator multi-factor authentication.
- No external alerting and no verified database restore. Both are open work, not claimed.
- No service-level agreement, capacity guarantee or independent security, load or accessibility
  certification.
- Restaurant logos and covers are still embedded as data URLs, with a migration held back pending
  backup verification.
- Arabic only. The site has no language switch, by the owner's decision.

## Planned, in the owner's words

Improve the user experience and interface, improve infrastructure, begin real operation at Qena and
Luxor universities in 2027/28, then expand toward more SaaS services, develop Gumball into an AI
assistant inside the site, and expand to private schools by running their system. No dates or budgets
beyond that academic-year target have been set.
