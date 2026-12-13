# Financial model and financial plan

A working structure, not a forecast. Every monetary input is either confirmed and labelled, or marked
`[NEEDS INPUT]`. The arithmetic below shows how the numbers will combine once the inputs exist.

Prepared 13 December 2026. Currency: Egyptian pounds (EGP), because pricing decisions will be made in
EGP. USD conversion rate `[NEEDS INPUT: rate and date to use]`.

## What is actually known

| Fact                                              | Value                                     | Status                                     |
| ------------------------------------------------- | ----------------------------------------- | ------------------------------------------ |
| Commission on balance top-ups                     | 2% (a 100 top-up credits 98)              | Confirmed                                  |
| Price for public and national universities        | Free                                      | Confirmed                                  |
| Private-university revenue model                  | They fund the project, not a subscription | Confirmed                                  |
| Domain budget in the university funding request   | EGP 800                                   | Confirmed                                  |
| Written support request to a university president | Made; amount not recorded here            | Relationship to the requirement not stated |
| Funding requirement to start the MVP pilot phase  | EGP 14,000 in total                       | Confirmed                                  |
| Legal registration line                           | EGP 6,000                                 | Confirmed                                  |
| Operating costs line                              | EGP 8,000                                 | Confirmed                                  |
| Revenue earned to date                            | None                                      | Confirmed                                  |
| Spend to date, and who paid it                    | Not recorded                              | `[NEEDS INPUT: total spend and payer]`     |

A written support request to a university president also exists. Whether it is this same requirement or
a separate one has not been stated, so its amount is not repeated here and the two are not added
together. Neither is an investment round.

## Assumption register

Every row is an input the model needs. None is estimated here.

| ID  | Assumption                                                                    | Value           | Notes                                              |
| --- | ----------------------------------------------------------------------------- | --------------- | -------------------------------------------------- |
| A1  | Students activated per faculty in the first live term                         | `[NEEDS INPUT]` | Drives every revenue line                          |
| A2  | Share of activated students who top up in a month                             | `[NEEDS INPUT]` | Wallet adoption, not activation, is the real limit |
| A3  | Average top-up value per student per month (EGP)                              | `[NEEDS INPUT]` |                                                    |
| A4  | Top-ups per student per month                                                 | `[NEEDS INPUT]` |                                                    |
| A5  | Gateway fee, fixed and percentage, per top-up                                 | `[NEEDS INPUT]` | Deducted before commission is kept                 |
| A6  | Failed and refunded top-up rate                                               | `[NEEDS INPUT]` |                                                    |
| A7  | Private universities funding the project, and the amount of each contribution | `[NEEDS INPUT]` | Funding model agreed; amount and form not set      |
| A8  | Advertising rate per placement per month, and placements sold                 | `[NEEDS INPUT]` |                                                    |
| A9  | Monthly hosting and database cost at pilot scale                              | `[NEEDS INPUT]` |                                                    |
| A10 | Support cost per active faculty per month                                     | `[NEEDS INPUT]` |                                                    |
| A11 | Legal registration cost                                                       | `[NEEDS INPUT]` |                                                    |
| A12 | Marketing and content cost per month                                          | `[NEEDS INPUT]` |                                                    |
| A13 | Salaries or stipends, if any                                                  | `[NEEDS INPUT]` | No salary has been recorded                        |
| A14 | Payment cycle: when the gateway settles and when providers are paid           | `[NEEDS INPUT]` | Working-capital risk                               |

## Revenue model

**R1: balance top-up commission.**

```
gross commission = top-up value × 2%
net commission   = top-up value × (2% − gateway percentage fee) − gateway fixed fee per transaction
```

A student who tops up 100 receives 98 in balance. The 2 points are Student Hub's revenue before the
gateway's own charge. The gateway's charge is not known and could consume most of the margin at small
ticket sizes, which is why A5 sits at the top of the sensitivity list.

**R2: funding from private universities.**

```
funding revenue = sum of contributions from private universities that fund the project
```

Public and national universities are free, so this line covers only private institutions, and it is a
funding contribution rather than a subscription product. It is therefore modelled as a discrete
contribution per year, not as recurring revenue per seat or per student. The amount, the form
(one-off or staged), the timing and any condition attached are not decided. A contribution reduces
the top-up volume needed to cover fixed cost, which is why it sits with the break-even calculation
below rather than in the per-student unit economics.

**R3: advertising on Student Hub channels.**

```
advertising revenue = placements sold × rate per placement per month
```

The inventory is the company's own YouTube, Facebook and LinkedIn channels. Whether advertising is
sold directly or through an ad network, and at what rate, is `[NEEDS INPUT]`.

## Cost model

| Type     | Line                         | Driver                           | Value            |
| -------- | ---------------------------- | -------------------------------- | ---------------- |
| Fixed    | Application hosting          | Monthly plan, grows with traffic | `[NEEDS INPUT]`  |
| Fixed    | Database                     | Monthly plan, grows with data    | `[NEEDS INPUT]`  |
| Fixed    | Domain                       | Annual                           | EGP 800 budgeted |
| One-off  | Legal registration           | Registration form chosen         | `[NEEDS INPUT]`  |
| Variable | Payment gateway fees         | Per top-up                       | `[NEEDS INPUT]`  |
| Variable | Support and onboarding       | Per active faculty or university | `[NEEDS INPUT]`  |
| Variable | Marketing and social content | Monthly                          | `[NEEDS INPUT]`  |
| Variable | Team                         | Headcount and pay                | `[NEEDS INPUT]`  |

The structure is light on fixed cost because the platform runs as one deployment and development has
been founder-led with volunteer student contributors.

## Break-even

With commission as the only volume-based line:

```
monthly fixed cost = top-up value per month × (2% − gateway percentage fee) − gateway fixed fees
break-even top-up value per month = monthly fixed cost ÷ (2% − gateway percentage fee)
```

For example, if monthly fixed cost is X and the gateway charges nothing, break-even top-up value is
50 × X. At a 1% gateway fee, it is 100 × X. That doubling is the single most important unknown in the
model.

Private-university funding enters here rather than in the per-student economics. A contribution of C
per year reduces the monthly fixed cost the commission has to cover:

```
required top-up value per month = (monthly fixed cost − C ÷ 12) ÷ (2% − gateway percentage fee)
```

Because the amount of C is unknown, the model treats it as a separate line that lowers the volume
needed, not as a revenue forecast.

## Worked arithmetic (illustration, not a forecast)

The arithmetic below shows the shape of the revenue line using round numbers. None of the inputs is
validated, and this is not a projection.

- 1,000 activated students, each topping up EGP 100 once a month: EGP 100,000 of top-up value.
- Gross commission at 2%: EGP 2,000 per month.
- At a 1% gateway fee: EGP 1,000 net before other costs.
- The same population topping up twice a month doubles both numbers.

The point of the example is the ratio, not the amount: at this ticket size, the commission is small
per student, so the model depends on volume and on the gateway fee.

## Three-year structure

Fill each cell once the assumptions are decided. The rows are fixed so the model stays comparable.

| Line                              | Year 1          | Year 2          | Year 3          |
| --------------------------------- | --------------- | --------------- | --------------- |
| Universities live                 | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Active faculties                  | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Activated students                | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Monthly active top-up users       | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Top-up value per year             | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Commission, gross                 | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Gateway fees                      | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Funding from private universities | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Advertising                       | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Total revenue                     | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Hosting, database, tools          | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Support and onboarding            | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Marketing                         | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Team                              | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Total cost                        | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Net result                        | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |
| Cash balance at year end          | `[NEEDS INPUT]` | `[NEEDS INPUT]` | `[NEEDS INPUT]` |

## Scenarios

Define three cases once the inputs exist, and keep the definitions fixed:

- **Conservative.** One university, one faculty, no gateway yet, revenue from advertising only.
- **Base.** Two universities, gateway live, commission plus advertising, no private-university
  funding.
- **Upside.** Two universities plus one private university funding the project, and commission at the
  higher end of observed top-up behaviour.

The conservative case is the one to fund against, because it is the only one that does not depend on a
payment gateway or on a private-university funding commitment.

## Sensitivity, in order of impact

1. **Gateway fee (A5).** At small ticket sizes it can erase the 2% margin.
2. **Top-up frequency and value (A3, A4).** The model is linear in both.
3. **Activation rate (A1).** A free institution that activates nobody produces no revenue.
4. **Private-university funding (A7).** One contribution could outweigh a year of commission at pilot
   scale.
5. **Support cost per faculty (A10).** The cost that grows with success.

## Funding

| Item                                          | Status                 |
| --------------------------------------------- | ---------------------- |
| Amount required to start the MVP pilot phase  | EGP 14,000 (confirmed) |
| Legal registration                            | EGP 6,000 (confirmed)  |
| Operating costs                               | EGP 8,000 (confirmed)  |
| Instrument (grant, equity, convertible, debt) | `[NEEDS INPUT]`        |
| Runway the funding buys                       | `[NEEDS INPUT]`        |
| Existing commitments or debts                 | `[NEEDS INPUT]`        |

The founder gave the split as EGP 6,000 for legal company registration and EGP 8,000 for operating
costs, which adds to the stated total of EGP 14,000. Which operating costs come first is visible from
the open work: a domain and working email delivery, a payment gateway integration, and the cost of
running one university pilot.

## Financial controls

- The company is not registered yet, so there is no corporate bank account and no formal bookkeeping.
  `[NEEDS INPUT: registration date, then bank account and bookkeeping method]`.
- Until registration, spend is personal and should be tracked in a simple dated ledger with receipts.
- Once money moves through the platform, the commission is customer money held briefly, not revenue.
  Settlement timing with the gateway and payout timing to providers (A14) must be defined before the
  first real top-up.

## What this document refuses to do

It contains no invented prices, no invented student numbers, no growth curve and no total addressable
revenue figure. The structure is complete so that a reviewer can see exactly which decisions are
missing rather than argue with numbers that were never real.
