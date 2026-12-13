# Business Model Canvas

Status of this document: structure and confirmed facts, with open inputs marked. Last updated
13 December 2026. Label legend: see [README](README.md).

## Canvas at a glance

| Block                  | Summary                                                                                                                  |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Customer segments      | Students; faculty student unions and activities; Student Affairs offices; private-sector providers; private universities |
| Value propositions     | One role-based system for student life instead of scattered groups, spreadsheets and paper                               |
| Channels               | Web application, university relationships, official social channels                                                      |
| Customer relationships | University-led onboarding, scoped activation, in-platform support                                                        |
| Revenue streams        | 2% commission on balance top-ups; advertising on Student Hub channels; funding from private universities                 |
| Key resources          | The platform and its permission model, Arabic UX, brand and mascot, founding team                                        |
| Key activities         | Product development, university onboarding, pilot operation, support                                                     |
| Key partners           | Universities and Student Affairs, a payment gateway, hosting and database providers, private-sector institutions         |
| Cost structure         | EGP 14,000 to start the MVP pilot phase: EGP 6,000 legal registration and EGP 8,000 operating costs                      |

## 1. Customer segments

**Students at public and national universities (primary users).** Free to use. They register with
a university and faculty, wait for activation, then use academic resources, teams, volunteering,
opportunities, services and their student card. Confirmed: the platform is free for public (حكومي)
and national (أهلي) universities.

**Faculty student unions and student activities (Coordinator users).** A Coordinator is not a
separate account type: it is an existing student account that Student Affairs grants extra
capabilities to, with a mode switch in the profile. They run teams, volunteering, certificates,
polls, student opportunities and social posts inside their faculty or activity. Confirmed in the
role model.

**Student Affairs offices (administrative users).** Faculty-scoped staff who activate students,
activate Coordinators, set section permissions, review certificate changes and approve social
posts. They are the operational buyer inside a university.

**Private-sector providers (institution agents).** Shops, restaurants and cafés, housing providers,
event and trip organisers. They publish listings in their assigned sections and receive student
requests. Confirmed as the private-sector agent role.

**Private universities (funding partners).** They fund the project rather than buy a subscription. The amount, form and terms of that funding are not decided.

**Future segment, stated by the owner:** private schools, by running their system. Direction only.

## 2. Value propositions

Detailed per-segment statements, with the evidence behind each, are in
[04-Value-Proposition.md](04-Value-Proposition.md). In one line each:

- Students: one Arabic account for academic material, student life and campus services.
- Coordinators: a working tool for union and activity operations, with rosters and exports.
- Student Affairs: a scoped, auditable way to activate people and delegate only the rights they need.
- Providers: direct access to verified students inside a university-scoped marketplace.
- Private universities: an ERP for student life that does not require replacing their academic system.

## 3. Channels

- The web application itself, Arabic and RTL, responsive on desktop and mobile. Built.
- Official Facebook, LinkedIn and YouTube pages, which the company manages and intends to sell
  advertising on. Confirmed as the channel set; audience figures `[NEEDS INPUT: follower and reach
numbers for each channel]`.
- Direct relationships with university leadership and Student Affairs, the route the owner has been
  pursuing with a written request to a university president. Confirmed as intent, not as a signed
  relationship.
- In-person demonstrations using the live development deployment. Built.

## 4. Customer relationships

- University-led onboarding: Student Affairs activates students and Coordinators, so the institution
  carries identity and eligibility, not the platform.
- Self-service registration with manual or scoped activation. Built.
- In-platform support inbox with routing to technical support or the student's own faculty Student
  Affairs. Built.
- Assisted onboarding for providers by the platform administrator, who creates institutions.
- No public support promise, response-time commitment or service-level agreement exists.

## 5. Revenue streams

| Stream                            | Rule                                                                            | Status                                                        |
| --------------------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Balance top-up commission         | 2% of each top-up: a student who tops up 100 receives 98 in balance             | Planned; top-ups are disabled today                           |
| Social-channel advertising        | Ordinary advertising on the Student Hub YouTube, Facebook and LinkedIn channels | Revenue model; no rate card yet                               |
| Funding from private universities | Private universities fund the project; it is not a subscription product         | Model stated by the owner; amount, form and terms not decided |

Public and national universities are free. This means the institution is a distribution channel and
the transaction commission is the volume engine, while private universities fund the project
directly. Whether advertising is sold directly or through an ad network is
`[NEEDS INPUT: sales route and rate card]`.

## 6. Key resources

- The platform: a modular monolith with separate identity, catalog, membership, content, learning,
  institution, portal, team, volunteering, certificate and social-content modules. Built.
- The role and permission model: Admin, Student Affairs agent, private-sector agent, student, and
  Coordinator as a granted capability rather than a separate login. This is the part that is hard to
  copy quickly and the reason the product is an ERP rather than a portal.
- Arabic-first RTL interface and a design system taken from the owner's Figma file.
- Brand assets: the Gumball mascot (PNG, layered PSD, approximate vector) and the visual identity.
- The founding team and a historical contributor network of 30+ students across four versions.
- University relationships. `[NEEDS INPUT: which offices have been contacted, and what each said]`.

## 7. Key activities

- Product development and release management, currently the dominant activity.
- University onboarding: institution setup, Student Affairs activation, Coordinator permissions.
- Pilot operation and support once a university goes live.
- Content and social-channel management, which is also the advertising inventory.
- Payment integration and reconciliation, once a gateway is chosen. Not decided.

## 8. Key partners

| Partner                          | Role                                                      | Status                                             |
| -------------------------------- | --------------------------------------------------------- | -------------------------------------------------- |
| Universities and Student Affairs | Identity, activation, legitimacy, distribution            | Conversations only, nothing signed                 |
| External payment gateway         | Funds the student balance                                 | Not selected; Fawry was cited as an example        |
| Hosting and database providers   | Application hosting and PostgreSQL                        | In use for the development deployment              |
| Private-sector institutions      | Supply of store, housing, restaurant and ticket inventory | Seeded and demonstration data only                 |
| Incubators or accelerators       | Support, capital, credibility                             | None to date; no programme application is recorded |

## 9. Cost structure

The founder states the funding needed to start the MVP pilot phase as EGP 14,000: EGP 6,000 for legal
company registration and EGP 8,000 for operating costs, which is the whole of it. The only separate
figure set is EGP 800 for a domain, in the written request to a university president. Everything else
is open.

| Cost line                        | Basis                                  | Amount                                                        |
| -------------------------------- | -------------------------------------- | ------------------------------------------------------------- |
| Domain                           | Annual                                 | EGP 800 budgeted in the university request; not purchased yet |
| Application hosting and database | Monthly, usage-based                   | `[NEEDS INPUT: current monthly spend]`                        |
| Legal registration               | One-off                                | EGP 6,000 (confirmed)                                         |
| Pilot operating costs            | One-off, for the pilot phase           | EGP 8,000 (confirmed)                                         |
| Support and operations           | Monthly, once a university is live     | `[NEEDS INPUT]`                                               |
| Marketing and social content     | Monthly                                | `[NEEDS INPUT]`                                               |
| Salaries                         | No salary has been recorded for anyone | `[NEEDS INPUT: whether the team is paid]`                     |

The structure is fixed-cost light while the product is pre-revenue, because development has been
carried out by the founder with volunteer student contributors.

## What this canvas does not claim

No revenue has been earned, no user has registered for real, no university has signed, and the
company is not registered. The canvas describes an intended machine, with the parts that exist
labelled as built.
