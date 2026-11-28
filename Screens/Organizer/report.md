# Organizer screens: analysis report

Folder: `Screens/Organizer` (14 PNGs).

## Decision

Admin and Organizer are **one role, called Organizer** (confirmed by the product owner). There is no separate Administrator role.

This folder is visually identical to `Screens/Admin`: a pixel comparison found only export noise. The full analysis is in [../Admin/report.md](../Admin/report.md) and applies here unchanged.

## What this means for building

- **Roles:** Organizer and Judge, plus participants.
- **Labels:** the role dropdown, the sidebar footer and the invite modal's Role select all say "Organizer". The mockups' "Administrator" is a leftover.
- **Organizer navigation:** Dashboard, Events, Company settings, Organizer access.
- **Organizer permissions:** everything in these screens, including inviting and removing people, managing company settings, and creating, publishing and running events.
- **Invite options:** an Organizer can invite Organizers and Judges.

## Screens

| File                            | What it shows                                                                     |
| ------------------------------- | --------------------------------------------------------------------------------- |
| `DASHBOARD ORGANIZER.png`       | Dashboard: stats, events needing attention, people, quick actions, recent events. |
| `EVENTS.png`                    | Events table with search and a status filter.                                     |
| `COMPANY SETTINGS.png`          | **Wrong frame:** a copy of Events. No real settings design exists.                |
| `CREATE EVENT.png`              | Wizard step 1, Event details.                                                     |
| `CREATE EVENT-1.png`            | Wizard step 2, Participation.                                                     |
| `CREATE EVENT-3.png`            | Wizard step 3, Optional modules.                                                  |
| `CREATE EVENT-2.png`            | Wizard step 4, Submissions & judging.                                             |
| `CREATE EVENT-4.png`            | Wizard step 5, Review & publish, blocked.                                         |
| `CREATE EVENT-5.png` / `-6.png` | Wizard step 5, Publish enabled (identical files).                                 |
| `CREATE EVENT-7.png`            | Success screen.                                                                   |
| `ORGANIZER ACCESS.png`          | People table.                                                                     |
| `INVITE A PERSON.png`           | Invite modal.                                                                     |
| `REMOVE ACCESS.png`             | Remove confirmation.                                                              |

## Open question

- Can an Organizer remove themselves, or the last Organizer in a workspace?
