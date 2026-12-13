# Value proposition

What each customer segment gets, why it is credible, and what is still unproven. Last updated
13 December 2026.

## Positioning statement

For Egyptian faculties that run student life without software, Student Hub Egypt is a role-based
platform that gives the student union, student activities, the Student Affairs office and campus
providers one place to manage membership, permissions and services. Unlike a university academic
system or a course LMS, it manages the institution around the student, and unlike chats and
spreadsheets it can prove who was allowed to do what.

## Segment 1: Students

**Job to be done.** Get through the term with the material, the opportunities and the services that
already exist, without hunting through group chats.

**What they get.** One Arabic account: courses and resources, saved courses and personal progress,
academic teams, volunteering, certificates, polls, student opportunities with an application path,
and the store, housing, restaurants and tickets for their own university. The student card shows a
balance and subscriptions in one place.

**Evidence it works.** Every item above exists in the running application, with server-side scope
checks: a student sees their own faculty's resources and their own university's activities, not
another faculty's.

**What is unproven.** That students prefer one institutional account to the tools they use today.
No student has used the platform for real. `[NEEDS INPUT: student interviews or pilot feedback]`.

## Segment 2: Student union and activity Coordinators

**Job to be done.** Run the union's operations without becoming a small IT department.

**What they get.** A management workspace with only the sections they were granted, and the tools
those sections need: enable an academic team for a course with capacity and an approval rule, download
the team's roster as CSV, publish volunteering and download accepted volunteers, add certificate
records by CSV, run a poll for the faculty or the university, post student opportunities and read the
applicants, and request social posts that Student Affairs approves before publishing.

**Evidence it works.** The Coordinator role is not a separate account: it is a capability granted to
an existing student, switched on from the profile, so a student keeps their student view and gains no
authority they were not given. Section permissions are stored with the assignment and enforced on the
server.

**What is unproven.** Whether the exports and approval steps match how unions actually work in a live
term. `[NEEDS INPUT: feedback from a real union]`.

## Segment 3: Student Affairs offices

**Job to be done.** Activate the right students, delegate the right rights, and be able to show what
was done.

**What they get.** Faculty-scoped activation of students and Coordinators, per-section permission
control at read, edit and publish level, certificate change approval, a queue for Coordinator social
posts, a support inbox, and audit records for sensitive writes. They cannot see store content or
drafts they are not meant to manage, which is a rule the server enforces rather than a convention.

**Evidence it works.** The scope model is part of the data model: a membership ties a user to one
university and faculty, an agent assignment ties a person to an institution or organisation, and each
protected operation resolves the actor from the session and validates scope.

**What is unproven.** That the workflow reduces an affairs office's workload in practice. No office
has used it in a live term. `[NEEDS INPUT: a pilot office's before-and-after view]`.

## Segment 4: Private-sector providers

**Job to be done.** Reach verified students at a specific university without building a channel.

**What they get.** An institution account with assigned sections: academic store items, housing
listings, restaurant profile and menu, or event and trip tickets with multiple ticket types. Requests
arrive with the student's details, and the provider confirms. Listings are scoped by governorate and
university, so the audience is relevant.

**Evidence it works.** The provider workspace, item forms, image uploads and request review flows are
built and tested; institution data such as restaurant hours and logo are managed by the platform
administrator, read-only for the provider.

**What is unproven.** Demand from providers, and whether they will pay for placement or only for
transactions. `[NEEDS INPUT: provider conversations, commission or listing fee intent]`.

## Segment 5: Private universities

**Job to be done.** Give students a modern student-life experience without replacing the academic
system that owns degree records.

**What they get.** The same platform, configured for their faculties, with their own Student Affairs
offices and their own providers, funded by their contribution to the project rather than a per-seat
licence.

**Evidence it works.** The platform already supports multiple universities and faculties with scoped
data, and the institution layer is generic rather than hard-coded to one university.

**What is unproven.** The amount and form of their funding, the procurement path, and willingness to
support an early-stage project.
`[NEEDS INPUT: any conversation with a private university]`.

## Why the product is defensible

- The permission model is the asset: it encodes the real hierarchy (admin, Student Affairs,
  private-sector agent, student, Coordinator) and enforces it server-side. Copying screens is easy;
  copying a working scope model with its edge cases is not.
- Arabic-first RTL design and the owner's design system, built for the way these institutions
  actually work.
- Institutional onboarding creates switching cost: once a faculty's rosters, certificates and
  providers live in the platform, replacing it means migrating records.

## Objections and honest answers

| Objection                                 | Answer                                                                                                                                    |
| ----------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| "Universities already have a system"      | Not for student-life operations. This sits beside the academic system.                                                                    |
| "Students will not adopt another app"     | They do not have to: activation comes from their own Student Affairs office, and the account covers services they already use.            |
| "There is no revenue until payments work" | True for the commission line. Advertising and private-university funding do not depend on the gateway.                                    |
| "This is a student project"               | It began as one. It is now a built platform with a defined role model, a release process and CI. What it lacks is a real pilot, not code. |
| "How big is the pilot?"                   | Unknown until the universities share student counts. `[NEEDS INPUT]`                                                                      |

## What we do not claim

No efficiency figures, adoption rates, revenue projections or customer quotes are presented as
evidence. The product is built; the market proof is not.
