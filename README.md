# Smart Campus Room Booking — Availability Checker

A small React + TypeScript single-page app that checks whether a requested time
slot in a campus room can be booked. It uses fictional, in-memory data. There is
no backend, no login and no booking creation.

## What it does

- Filters rooms by attendee count and required equipment.
- Lets you pick a room, enter the current time, a start time and an end time.
- Shows **Available** or **Unavailable** with the reasons, and lists the room's
  existing bookings. Booking data is never modified.

### Rules (AC1–AC6)

| ID  | Rule |
|-----|------|
| AC1 | Interval must satisfy 0 ≤ start < end ≤ 1440 minutes, and start must be after the supplied current time. |
| AC2 | Bookings longer than 120 minutes are rejected. |
| AC3 | Blocked (or unknown) rooms are rejected. |
| AC4 | Overlap with an existing booking is rejected; touching endpoints are allowed. |
| AC5 | A clear Available / Unavailable decision is shown without changing booking data. |
| AC6 | The page stays usable at desktop and narrow/mobile widths with understandable validation feedback. |

## Tech stack

Vite 5, React 18, TypeScript (strict), Tailwind CSS 3, lucide-react,
Vitest 2, ESLint 9.

## Requirements

- Node.js 18, or 20 and later (the engine range of the locked Vite 5 / Vitest 2)
- npm

## Getting started

```bash
npm install
npm run dev
```

## Scripts

| Command             | Purpose                                   |
|---------------------|-------------------------------------------|
| `npm run dev`       | Start the Vite dev server                 |
| `npm run build`     | Production build to `dist/`               |
| `npm run preview`   | Serve the production build locally        |
| `npm test`          | Run the Vitest suite once                 |
| `npm run lint`      | ESLint over the project                   |
| `npm run typecheck` | `tsc --noEmit -p tsconfig.app.json`       |

## Project layout

```
.
├── index.html
├── package.json / package-lock.json
├── vite.config.ts          # React plugin, "@" -> src alias
├── tsconfig*.json          # app + node configs
├── eslint.config.js
├── tailwind.config.js / postcss.config.js
├── .bolt/                  # Bolt template config and prompt
└── src/
    ├── AGENTS.md           # constraints and rules for contributors/agents
    ├── main.tsx, App.tsx   # entry and page state
    ├── checker.ts          # pure availability rules (AC1–AC4)
    ├── roomFilter.ts       # capacity/equipment filtering
    ├── checkerView.ts      # derives matching rooms, active room, result
    ├── data.ts, types.ts   # fictional room catalog and types
    ├── checker.test.ts     # all tests
    └── components/         # RoomRequirements, TimeField, ResultPanel,
                            # RoomBookings, NoRoomsMatch, formStyles
```

## Behaviour notes and limitations

- Times are minutes from midnight; the model is a single day with no dates.
- "Current time" is entered by the user, not read from the system clock.
- Blocked rooms stay selectable and are reported Unavailable.
- If the selected room stops matching the filters, the first matching room is shown.
- No backend: all data is the fictional in-memory catalog.

## Contributing

Read `src/AGENTS.md` first. Keep AC1–AC6 intact, prefer pure functions, do not
mutate booking fixtures, and run the tests before submitting changes.