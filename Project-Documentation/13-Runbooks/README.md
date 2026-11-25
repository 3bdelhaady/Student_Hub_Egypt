# Runbooks

Operational procedures, moved here from the old top-level `docs/` folder so the whole reference lives in one place. Product, design, technical and security reference material lives in the numbered sections; these files are the procedures an operator follows.

| Runbook                                       | Use it for                                                           |
| --------------------------------------------- | -------------------------------------------------------------------- |
| [Demo accounts](DEMO-ACCOUNTS.md)             | Demo account provisioning status, rotation and sign-in verification  |
| [Review demos](REVIEW-DEMOS.md)               | Removable owner-review demo content and its separate test agent      |
| [Activation API](ACTIVATION-API.md)           | University roster activation endpoint, credentials and its limits    |
| [Security activation](SECURITY-ACTIVATION.md) | Turning email verification and recovery on, and what stays off       |
| [Fitness link](FITNESS-LINK.md)               | Fitness Club account bridge, disabled until deployment configuration |
| [Operations alerts](OPERATIONS-ALERTS.md)     | Diagnostics output and what it never contains                        |
| [Acceptance](ACCEPTANCE.md)                   | Dated acceptance evidence log                                        |
| [Guest messages](GUEST-MESSAGES.md)           | Guest contact form: storage, admin review and abuse limits           |

Runbooks describe procedure, not current state on their own. Source code, migrations and the live environment decide what is implemented; where a runbook and the code differ, the code wins and the runbook is corrected.
