# Business plan

Student Hub Egypt (مركز طلاب مصر). Short form: this document plus the
[Business Model Canvas](01-Business-Model-Canvas.md). Last updated 13 December 2026.

## Summary

Student Hub Egypt builds an ERP for student institutions. It gives a faculty's student union, its
student activities, the Student Affairs office and the private businesses that sell to students one
role-based system to run their operations, and it gives every student one Arabic account for
academic material, student life and campus services. The platform is built and running as a
development deployment. It has no real users, no revenue and no signed university agreement yet.
The owner's stated plan is to start real operation at Qena and Luxor universities in the 2027/28
academic year.

## The problem

Student life at an Egyptian university is administered with tools that were never designed for it.
A faculty can have a student union, several student activities, a Student Affairs office, and dozens
of private providers selling books, food, housing and event tickets. In practice that work runs on
group chats, spreadsheets, forms, paper lists and personal accounts. The consequences are the same
everywhere: membership lists that nobody can audit, permissions that exist only by trust, event and
trip ticketing that cannot be reconciled, no reliable record of who volunteered or who was
certified, and students who cannot find the services that already exist around them.

Egypt's higher education system is also expanding quickly, which makes the administrative problem
worse rather than better. The OECD counts 100 universities and 1,021 colleges in 2023/24, with 46
new university-level institutions established since 2020, and 3.9 million students enrolled in
higher education in 2024/25 according to CAPMAS. New institutions mean new student unions and new
Student Affairs teams, most of them starting from the same blank spreadsheet.

## The product

Student Hub Egypt is a single Arabic, right-to-left application with separate workspaces for
students, institution agents and platform administrators:

- **Identity and membership.** Students register against a controlled list of universities and
  faculties and are activated by their own faculty's Student Affairs office. Platform
  administrators never appear as a public signup option, and signup cannot grant staff authority.
- **Academic workspace.** Courses and resources, saved courses, personal learning progress, and
  academic teams with automatic team symbols (A, B, C per course), capacity limits, an optional
  approval step, and CSV rosters for the Coordinator.
- **Student-life operations.** Volunteering opportunities, certificate records with CSV import and
  a verification flow, polls with a faculty or university audience, and a student-opportunities
  section (jobs, training, grants) with an application path.
- **Commerce and services.** A store, housing listings, restaurants and cafés with menus, and event
  and trip tickets with multiple ticket types. Students request or reserve; providers confirm.
- **Student card.** A planned balance that pays inside the platform, shown honestly today with a
  zero balance and top-up disabled.
- **Administration.** Institution and agent management, scoped section permissions with
  read/edit/publish levels, a support inbox, social-channel post approval, audit records and scoped
  roster exports.

The detail, module by module and with status labels, is in
[05-Product-Service-Description.md](05-Product-Service-Description.md).

## Why it is not an LMS

An LMS organises courses and content. Student Hub Egypt organises the institution around the
student: who belongs, who may act, what they may act on, and what happened afterwards. Courses and
resources are one module among many. The product is designed to sit beside the university's own
academic records system, not to replace it, because the buyer for a student union's operations is
not the same buyer as the one for degree records.

## Market

Egypt is the largest higher education system in MENA and Africa: 3.9 million students in 2024/25,
of whom 2.363 million are in public and Al-Azhar universities and 496,300 in private and national
universities. Digital reach is no longer the constraint: 98.2 million internet users and 82.7%
penetration in late 2025, with a median age of 24.5. The global student information system market
was valued at USD 14.0 billion in 2025, with higher education taking the largest share.

The entry point is deliberately narrow. Qena and Luxor are the intended first universities, both
outside the Cairo metropolitan area, where the OECD notes that many of the universities established
since 2020 are located. Figures, method and sources are in
[06-Market-Research.md](06-Market-Research.md).

## Business model

Three revenue lines, in the order the owner set them out:

1. **2% commission on balance top-ups.** A student who tops up 100 receives 98 in balance. The
   balance pays for services inside the platform. Top-up goes through an external gateway; the
   gateway is not chosen.
2. **Advertising on Student Hub's own channels** on YouTube, Facebook and LinkedIn, which the
   company manages.
3. **Funding from private universities.** Public and national universities are free, and private
   universities fund the project. The amount, form and terms are not decided.

The model is transaction-led: the free public-university base creates the top-up volume that the
commission is charged on, while private universities fund the project directly. Unit economics, break-even
volume and every open assumption are in [07-Financial-Model.md](07-Financial-Model.md).

## Where the company is now

Development began about 1.5 years ago and has gone through four versions. More than 30 students have
contributed to it at some point, and last year the team applied to become a university student
activity (نشاط طلابي) in order to recruit volunteers. The current release is version 0.3.0, a
development deployment with demonstration data, no real payments, no enabled email delivery and no
real users. What is built and what is disabled is listed per module in the product description.

## Roadmap

Owner-stated and deliberately simple: improve the user experience and interface, improve
infrastructure, then begin real operation, with Qena and Luxor universities as the intended starting
scope in 2027/28. After that: expand toward more SaaS services, develop Gumball from mascot into an
AI assistant inside the site, and expand to private schools by running their system. No dates or
budgets beyond the academic-year target have been set.

## Team

A founder-led team. The founder set the product direction, the role model and the business rules, and
has led development; the contributor network has been volunteer students. Named roles, commitment
levels and advisors are not yet documented, and the team document says so rather than filling the
gap: [08-Team.md](08-Team.md).

## Funding request

EGP 14,000 in total, to start the MVP pilot phase: EGP 6,000 for legal company registration and
EGP 8,000 for operating costs. `[NEEDS INPUT: the instrument (grant, equity, convertible or debt) and
the runway the amount buys]`.

A written request for support was also made to a university president, with EGP 800 budgeted for the
domain. Whether that request is this same requirement or a separate one has not been stated, so its
amount is not repeated here and the two are not added together. That request is a university support
request, not an investment round.

## Risks

| Risk                                                | Why it matters                                           | Current mitigation                                           |
| --------------------------------------------------- | -------------------------------------------------------- | ------------------------------------------------------------ |
| Adoption depends on Student Affairs at each faculty | Without institutional activation there are no real users | Product makes activation the institution's own action        |
| Payments are not integrated                         | The main revenue line cannot run                         | Commission modelled, gateway undecided                       |
| Single-founder concentration                        | Bus factor, and an accelerator will ask                  | Contributor network exists, no roles formalised yet          |
| Competitive pressure from university-owned systems  | Universities may prefer their own vendor                 | Positioning as complementary, not a replacement              |
| Regulatory exposure around student data             | Personal data and future payment records                 | Data minimisation in the current build; policies not written |
| Pilot timing tied to one academic year              | A missed 2027/28 start costs a full year                 | No contractual dependency yet                                |

## What is deliberately absent

No user counts, revenue, growth rates, partnership claims, market-share estimates or delivery
commitments have been invented for this plan. Where a reviewer needs one of those, the document
marks it as missing instead.
