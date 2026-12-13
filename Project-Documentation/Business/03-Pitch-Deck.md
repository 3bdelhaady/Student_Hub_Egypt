# Pitch deck: slide-by-slide content

Twelve slides for an accelerator, incubator or first investor meeting. Each slide lists what appears
on screen and the notes to speak from. Where a number does not exist yet, the slide says so: reading
"not yet measured" is better than being caught with an invented figure.

Last updated 13 December 2026.

## Slide 1: Title

**On the slide**

- Student Hub Egypt, مركز طلاب مصر
- The ERP for student institutions
- Gumball mascot, one line: "One account for academic life, student life and campus services"
- No contact details on the slide deck

**Speaker notes**

We build the operating system for student institutions in Egypt: the student union, the student
activities, the Student Affairs office and the businesses that sell to students, all in one Arabic
platform. It is already built and running as a development deployment. What we do not have yet is a
live university, and I will be clear about that throughout.

## Slide 2: The problem

**On the slide**

- Student unions, activities and Student Affairs run on group chats, spreadsheets, forms and paper
- Membership lists nobody can audit; permissions held by trust; tickets and rosters that do not reconcile
- Students cannot see the services that already exist around them
- 3.9 million higher education students in Egypt in 2024/25 (CAPMAS)

**Speaker notes**

A faculty can have a union, several activities, an affairs office and dozens of private providers.
Every one of them administers students with tools built for something else. The cost is invisible
until it matters: a certificate that cannot be verified, a trip whose ticket sales cannot be
reconciled, a volunteer list that lives in one person's phone. The number on the slide is the size of
the population that lives with this, from the CAPMAS annual bulletin.

## Slide 3: Why now

**On the slide**

- 100 universities and 1,021 colleges in 2023/24, 46 of them established since 2020 (OECD)
- New institutions mean new unions and new affairs teams, starting from a blank spreadsheet
- 98.2 million internet users, 82.7% penetration (DataReportal, late 2025)
- Egypt's 2024/25 digital infrastructure programme for universities: EGP 10 billion (OECD, citing MoHESR)

**Speaker notes**

Two things changed. The system got much bigger, and the state started funding its digital
infrastructure. New universities are opening outside Cairo, and each one needs student-life
operations from day one. At the same time, students are already online. The constraint is no longer
connectivity, it is software that matches how these institutions actually work.

## Slide 4: The solution

**On the slide**

- One Arabic, RTL platform with three workspaces: student, institution agent, platform admin
- Roles that match reality: Student Affairs, private-sector agent, student, and Coordinator as a granted capability
- Modules: academic workspace, teams, volunteering, certificates, polls, opportunities, store, housing, restaurants, tickets, student card
- Sits beside the university's academic system, not instead of it

**Speaker notes**

Student Hub is not a course player. It is the administrative spine around the student. Every action
is scoped: a Student Affairs agent only touches their own faculty, a Coordinator gets only the
sections they were granted, a provider only publishes in their own section. That permission model is
the product.

## Slide 5: What is built today

**On the slide**

- Working application, version 0.3.0, Arabic RTL, responsive
- Scoped registration and activation; Coordinator mode switch; section permissions at read, edit and publish
- Academic teams with A/B/C symbols, capacity and CSV rosters; volunteering; certificates with verification; polls; opportunities
- Store, housing, restaurants, event and trip tickets with request and confirmation flows
- Student card shown honestly: zero balance, top-up disabled

**Speaker notes**

This is not a mockup. Everything on this slide exists in the running application and is covered by
automated tests and a browser test suite in CI. Two things are deliberately switched off: electronic
payments and email delivery, because neither can be honest without a gateway and an owned domain.

## Slide 6: How institutions adopt it

**On the slide**

- Platform admin creates the university, faculties and institutions
- Student Affairs activates students and Coordinators, and sets section permissions
- Providers publish inside their own sections
- Students register once and use one account
- No public signup can grant staff authority

**Speaker notes**

Adoption is institutional, not viral. The value to a university is that student-life operations
become auditable without the university buying or integrating a new academic records system. The
onboarding path is short because the institution's own staff do the activation work inside a scoped
interface.

## Slide 7: Market

**On the slide**

- 3.9 million higher education students in 2024/25; 2.363 million in public and Al-Azhar universities; 496,300 in private and national universities (CAPMAS)
- Largest higher education system in MENA and Africa (OECD, citing UNESCO)
- Global student information system market: USD 14.0 billion in 2025, 13.7% CAGR to 2033 (Grand View Research)
- Beachhead: Qena and Luxor universities, 2027/28
- `[NEEDS INPUT: student counts at the pilot universities]`

**Speaker notes**

The market is large and growing, and the useful way to read it is in layers. The country figure is
the ceiling. The beachhead is two universities in Upper Egypt, where we can run a real pilot with a
real Student Affairs office. I have not put a serviceable-market number on the slide because I do not
have the student counts for those universities yet, and I would rather get them from the
institutions than estimate them.

## Slide 8: Business model

**On the slide**

- Free for public and national universities
- 2% commission on student balance top-ups: 100 paid, 98 credited
- Advertising on Student Hub's YouTube, Facebook and LinkedIn channels
- Private universities fund the project; it is not a subscription
- Payments via an external gateway, not yet selected

**Speaker notes**

The free public base is the distribution engine, and the commission is charged on money that
students already spend on campus. Private universities fund the project. The amount and the form of that funding are still
open, so I am not presenting it as recurring revenue. All three lines are modelled with open assumptions in the financial plan,
including what the gateway takes, which I do not know yet.

## Slide 9: Go to market

**On the slide**

- University-led: start with one faculty, prove the operations, then the university
- Student Affairs as the internal champion: activation is their job, the platform makes it easier
- Coordinators as the daily users; CSV exports give them a reason to keep using it
- Private providers seeded per governorate, so listings are relevant from day one
- Official social channels for reach and for the advertising line

**Speaker notes**

We are not trying to win students one by one. We win the office that has to activate them. The first
university is a reference case: one faculty, one union, real tickets and real rosters, then the next
faculty. Providers come in by governorate, because a restaurant should only be visible to students
who can reach it.

## Slide 10: Competition and differentiation

**On the slide**

- University academic systems: record degrees, not student life
- Global SIS and ERP vendors: heavy, expensive, sold to the university's IT function
- Generic tools: chats, forms, spreadsheets, paper
- Student Hub: student-life ERP, Arabic RTL, scoped roles, priced for institutions that have no IT budget
- `[NEEDS INPUT: named local vendors and a documented comparison]`

**Speaker notes**

We do not compete for the degree record. We compete for the work that happens around it, which
nobody is selling to Egyptian faculties today. Our defensibility is the depth of that workflow and
the permission model behind it, not a feature list.

## Slide 11: Roadmap and milestones

**On the slide**

- Now: development release 0.3.0, demonstration data, no real users
- Next: owned domain and email delivery; payment gateway selection; pilot agreement with one university
- 2027/28: real operation at Qena and Luxor universities
- Later: broader SaaS services, Gumball as an in-product AI assistant, private schools
- `[NEEDS INPUT: dated milestones and what each one depends on]`

**Speaker notes**

The honest version of the roadmap has three gates: a domain and working email, a payment gateway,
and one university that agrees to a pilot. Everything else follows from those. I have not attached
dates to the later phases because they depend on decisions that have not been made.

## Slide 12: Team and ask

**On the slide**

- Founder: product direction, role model, business rules, development leadership
- Contributor network: 30+ students across four versions since development began about 1.5 years ago
- Team gaps: named roles, commitment levels, advisors
- Ask: EGP 14,000 to start the MVP pilot phase: EGP 6,000 legal registration and EGP 8,000 operating costs

**Speaker notes**

This has been founder-led, with a volunteer student network behind it. The gap I am here to close is
the one an accelerator can see immediately: no formal team structure and no committed funding. The
ask is EGP 14,000: 6,000 for registering the company legally and 8,000 for the operating costs of the
pilot. I can walk through the financial model and its open assumptions.

## Deck production notes

- One idea per slide, no more than five bullets. The evidence for each figure is in
  [06-Market-Research.md](06-Market-Research.md).
- Keep the product screenshots current with the deployed build; screenshots are of a demonstration
  environment and should be labelled as such when shown to anyone outside the team.
- The deck deliberately carries no personal contact details. Whoever presents adds their own.
