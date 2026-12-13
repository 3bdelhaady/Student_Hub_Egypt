# Legal and registration documents

A placeholder page: it describes what a programme will ask for and where each item stands. It is not
legal advice, and nothing here asserts that any registration exists.

Prepared 13 December 2026.

## Current status

| Item                                        | Status                                                                                                                   |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Registered legal entity                     | None. Confirmed by the founder: the company is not legally registered.                                                   |
| Planned registration                        | In the founder's name alone, with no partners.                                                                           |
| Legal form and timing                       | Not decided: whether to register now or after a university approves a pilot.                                             |
| Registration cost                           | EGP 6,000, the legal registration line of the EGP 14,000 pilot requirement.                                              |
| Commercial register and tax card            | Not obtained.                                                                                                            |
| Corporate bank account                      | None.                                                                                                                    |
| Signed university agreement or memorandum   | None. One written support request to a university president has been made.                                               |
| Privacy policy, terms of use, refund policy | Not written.                                                                                                             |
| Trademark or brand registration             | Not filed. `[NEEDS INPUT: whether any filing is planned]`                                                                |
| Domain                                      | Not purchased. EGP 800 was budgeted for it in a university funding request.                                              |
| Contributor IP assignments                  | Not documented. `[NEEDS INPUT]`                                                                                          |
| Third-party licence review                  | Not done. The stack uses open-source frameworks and libraries that need a licence review before commercial distribution. |

An earlier recommendation from the build team was a one-person limited liability company through
GAFI's portal. It was research, not legal advice, and the owner has not chosen a form.

## What programmes ask for, and where we stand

| Document                                                   | Why it is asked for                           | Status                                 |
| ---------------------------------------------------------- | --------------------------------------------- | -------------------------------------- |
| Certificate of incorporation / commercial register extract | Proves the entity exists and who owns it      | Not available                          |
| Tax registration card                                      | Invoicing and grants                          | Not available                          |
| Articles of association / company statute                  | Ownership, share structure, decision rights   | Not available                          |
| Founder identification and proof of address                | Know-your-customer checks                     | Held privately, not in this repository |
| Cap table                                                  | Ownership, dilution, convertible terms        | Single owner; no formal document       |
| IP assignment from contributors                            | Confirms the company owns the code and brand  | `[NEEDS INPUT]`                        |
| Privacy policy and terms of use                            | Handling student data and service obligations | Not written                            |
| Data processing terms for universities                     | Defines who controls student data             | Not written                            |
| Insurance                                                  | Liability and cyber cover                     | None                                   |
| University pilot agreement or letter of intent             | Evidence of the first customer                | None                                   |

## Registration path in Egypt, as a checklist

Typical steps for an Egyptian software company, to be confirmed with an Egyptian corporate lawyer and
accountant before acting. None has been started:

1. Choose the legal form. A single-shareholder limited liability company is the form an earlier
   recommendation suggested; a sole proprietorship is the lighter alternative with less protection.
2. Reserve the trade name and complete commercial registration.
3. Obtain a tax registration card and register for value-added tax if turnover requires it.
4. Open a corporate bank account in the company's name.
5. Register for social insurance if anyone is employed.
6. Register the software and any data-processing activity with the relevant authority if required.

Two ecosystem facts are relevant to timing, both from the ITIDA and Startup Genome Egypt report: Law
6/2025 introduced a simplified startup tax regime, and GAFI free zones were opened to AI and software
exporters. Whether either applies to a company serving Egyptian universities is a question for a local
advisor.

## Data protection and student data

Student records are personal data. Egypt's Personal Data Protection Law No. 151 of 2020 governs
processing, and its implementing regulations determine the practical obligations; the law's English
translation is linked in the sources of [06-Market-Research.md](06-Market-Research.md).

What the product does today, in its favour:

- Registration collects a name, university and faculty, with a generated account code instead of a
  national ID. National-ID fields were removed.
- Access to protected records is validated on the server for every operation, and roster exports are
  scoped to the person's own faculty or institution.
- Failure diagnostics are redacted: no payloads, identities or raw exceptions in logs.
- Sensitive administrative writes leave audit records.

What is missing before real students are onboarded:

- A written privacy notice, a lawful basis for processing, and a retention schedule.
- A data-processing agreement with each university that defines controller and processor roles.
- A breach-notification procedure and a named contact for data requests.
- A decision on where data is hosted and whether that satisfies any localisation expectation.
- Administrator multi-factor authentication, which is designed but not implemented.

## Payments and commerce

The commission model turns Student Hub into a payment intermediary. Before the first real top-up:

- A gateway must be selected and its settlement, refund, chargeback and fee terms understood.
- The balance must have written terms: what it is, what it is not, whether it expires, and how
  unspent balances are treated.
- Provider payouts and reconciliation must be defined, including what happens when a student disputes a
  charge.

Until then, the product shows the balance honestly with zero balance and top-up disabled, and the cash
path is a request confirmed by the provider.

## Documents to prepare, in order

1. Privacy notice and terms of use, written for students and for universities.
2. Contributor IP assignment covering everyone who has written code or design.
3. Company registration, once the form and timing are decided.
4. A pilot letter of intent with the first university, stating scope and data responsibilities.
5. Balance and refund terms, before any gateway goes live.
