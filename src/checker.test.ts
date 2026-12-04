// import { test, expect, describe, beforeEach } from 'vitest';
// import { createElement } from 'react';
// import { renderToStaticMarkup } from 'react-dom/server';
// import { checkAvailability, timeToMinutes } from './checker';
// import { deriveCheckerView, type CheckerForm } from './checkerView';
// import { filterRooms, listEquipment } from './roomFilter';
// import { rooms as catalog } from './data';
// import App from './App';
// import NoRoomsMatch from './components/NoRoomsMatch';
// import ResultPanel from './components/ResultPanel';
// import RoomRequirements from './components/RoomRequirements';
// import ExplainAvailability from './components/ExplainAvailability';
// import {
//   reasonCodeFor,
//   validateExplainInput,
//   explainWithFallback,
//   fallbackExplanation,
// } from './explain';
// import type { ExplainInput } from './explainTypes';
// import type { CampusData } from './types';

// const roomId = 'r1';

// function makeData(): CampusData {
//   return {
//     rooms: [
//       {
//         id: 'r1',
//         name: 'Lecture Hall A',
//         building: 'North Wing',
//         capacity: 120,
//         equipment: ['Projector', 'Microphone'],
//         blocked: false,
//         bookings: [{ id: 'b1', start: 600, end: 660, bookedBy: 'Test Student' }], // 10:00-11:00
//       },
//       {
//         id: 'r2',
//         name: 'Study Room B',
//         building: 'Library 2F',
//         capacity: 6,
//         equipment: ['Whiteboard'],
//         blocked: false,
//         bookings: [],
//       },
//       {
//         id: 'r3',
//         name: 'Computer Lab C',
//         building: 'East Block',
//         capacity: 30,
//         equipment: ['Projector', 'Whiteboard'],
//         blocked: true,
//         bookings: [],
//       },
//     ],
//   };
// }

// function form(overrides: Partial<CheckerForm> = {}): CheckerForm {
//   return {
//     roomId: 'r1',
//     attendees: 1,
//     equipment: [],
//     startTime: '10:30',
//     endTime: '11:00',
//     currentTime: '09:00',
//     hasChecked: true,
//     ...overrides,
//   };
// }

// describe('timeToMinutes', () => {
//   test('T19: valid HH:MM strings convert to minutes from midnight', () => {
//     expect(timeToMinutes('00:00')).toBe(0);
//     expect(timeToMinutes('09:30')).toBe(570);
//     expect(timeToMinutes('23:59')).toBe(1439);
//     expect(timeToMinutes('24:00')).toBe(1440);
//   });

//   test('T20: empty, malformed, or out-of-range times return NaN', () => {
//     expect(timeToMinutes('')).toBeNaN();
//     expect(timeToMinutes('9:30')).toBeNaN();
//     expect(timeToMinutes('ab:cd')).toBeNaN();
//     expect(timeToMinutes('12:60')).toBeNaN();
//     expect(timeToMinutes('24:30')).toBeNaN();
//     expect(timeToMinutes('25:00')).toBeNaN();
//   });
// });

// describe('AC1-AC4 availability rules', () => {
//   let data: CampusData;

//   beforeEach(() => {
//     data = makeData();
//   });

//   // AC1: valid interval, start after current time
//   test('T02: start at current time is rejected [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 540, end: 570, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('Start time must be after the current time.');
//   });

//   test('T03: zero-duration interval is rejected [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 720, end: 720, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('End time must be after the start time.');
//   });

//   test('T04: reversed interval is rejected [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 750, end: 720, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('End time must be after the start time.');
//   });

//   test('T05: interval past the end of the day is rejected [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 1380, end: 1441, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('Times must fall within a single day, from 00:00 to 24:00.');
//   });

//   test('T21: interval ending exactly at 24:00 is accepted [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 1380, end: 1440, currentTime: 540 }, data);
//     expect(result.available).toBe(true);
//   });

//   test('T22: negative start returns the day-range reason [AC1]', () => {
//     const result = checkAvailability({ roomId, start: -10, end: 60, currentTime: 0 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('Times must fall within a single day, from 00:00 to 24:00.');
//   });

//   test('T23: invalid end and start at current time report both AC1 reasons [AC1]', () => {
//     const result = checkAvailability({ roomId, start: 540, end: 500, currentTime: 540 }, data);
//     expect(result.reasons).toContain('End time must be after the start time.');
//     expect(result.reasons).toContain('Start time must be after the current time.');
//   });

//   test('T25: NaN start returns only the validation reason [AC1]', () => {
//     const result = checkAvailability({ roomId, start: NaN, end: 720, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toEqual(['Please enter a valid start time, end time, and current time.']);
//   });

//   test('T26: infinite end or NaN current time is rejected [AC1]', () => {
//     const endInfinite = checkAvailability({ roomId, start: 660, end: Infinity, currentTime: 540 }, data);
//     expect(endInfinite.reasons).toEqual(['Please enter a valid start time, end time, and current time.']);
//     const currentNaN = checkAvailability({ roomId, start: 660, end: 720, currentTime: NaN }, data);
//     expect(currentNaN.reasons).toEqual(['Please enter a valid start time, end time, and current time.']);
//   });

//   // AC2: maximum length
//   test('T06: exactly 120 minutes is accepted [AC2]', () => {
//     const result = checkAvailability({ roomId, start: 720, end: 840, currentTime: 540 }, data);
//     expect(result.available).toBe(true);
//   });

//   test('T07: 121 minutes is rejected [AC2]', () => {
//     const result = checkAvailability({ roomId, start: 720, end: 841, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('Bookings cannot exceed 120 minutes.');
//   });

//   test('T24: over-length booking that also overlaps reports both AC2 and AC4 reasons [AC2]', () => {
//     const result = checkAvailability({ roomId, start: 600, end: 800, currentTime: 540 }, data);
//     expect(result.reasons).toContain('Bookings cannot exceed 120 minutes.');
//     expect(result.reasons.some((r) => r.startsWith('Conflicts with an existing booking'))).toBe(true);
//   });

//   // AC3: room exists and is not blocked
//   test('T13: blocked room is rejected with a maintenance reason [AC3]', () => {
//     data.rooms[0].blocked = true;
//     const result = checkAvailability({ roomId, start: 660, end: 720, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('Lecture Hall A is blocked for maintenance and cannot be booked.');
//   });

//   test('T15: unknown room id returns a room-missing reason [AC3]', () => {
//     const result = checkAvailability({ roomId: 'missing', start: 660, end: 720, currentTime: 540 }, data);
//     expect(result.available).toBe(false);
//     expect(result.reasons).toContain('The selected room could not be found.');
//   });

//   // AC4: no overlap, touching endpoints allowed
//   test('T01: touching after the existing booking is accepted [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 660, end: 720, currentTime: 540 }, data).available).toBe(true);
//   });

//   test('T08: touching before the existing booking is accepted [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 570, end: 600, currentTime: 540 }, data).available).toBe(true);
//   });

//   test('T09: partial overlap is rejected [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data).available).toBe(false);
//   });

//   test('T10: interval containing a booking is rejected [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 570, end: 690, currentTime: 540 }, data).available).toBe(false);
//   });

//   test('T11: interval inside a booking is rejected [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 615, end: 645, currentTime: 540 }, data).available).toBe(false);
//   });

//   test('T12: identical interval is rejected [AC4]', () => {
//     expect(checkAvailability({ roomId, start: 600, end: 660, currentTime: 540 }, data).available).toBe(false);
//   });

//   test('T14: no bookings in the room means no overlap [AC4]', () => {
//     data.rooms[0].bookings = [];
//     expect(checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data).available).toBe(true);
//   });

//   test('T16: only the chosen room bookings are checked [AC4]', () => {
//     data.rooms[1].bookings.push({ id: 'b2', start: 660, end: 720, bookedBy: 'Other Group' });
//     expect(checkAvailability({ roomId, start: 660, end: 720, currentTime: 540 }, data).available).toBe(true);
//     const otherRoom = checkAvailability({ roomId: 'r2', start: 660, end: 720, currentTime: 540 }, data);
//     expect(otherRoom.available).toBe(false);
//     expect(otherRoom.reasons).toContain('Conflicts with an existing booking from 11:00 to 12:00 (Other Group).');
//   });

//   test('T17: overlap reason names the existing booker and its time range [AC4]', () => {
//     const result = checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data);
//     expect(result.reasons).toContain('Conflicts with an existing booking from 10:00 to 11:00 (Test Student).');
//   });
// });

// describe('AC5 regression: decision without changing booking data', () => {
//   test('T18: checkAvailability does not mutate the supplied data [AC5]', () => {
//     const data = makeData();
//     const before = structuredClone(data);
//     checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data);
//     checkAvailability({ roomId, start: 660, end: 720, currentTime: 540 }, data);
//     expect(data).toEqual(before);
//   });

//   test('AC5: view reports Unavailable with reasons after a check and leaves bookings unchanged [AC5]', () => {
//     const data = makeData();
//     const before = structuredClone(data);
//     const view = deriveCheckerView({ rooms: data.rooms }, form({ startTime: '10:30', endTime: '11:00' }));
//     expect(view.result?.available).toBe(false);
//     expect(view.result?.reasons.length).toBeGreaterThan(0);
//     expect(data).toEqual(before);
//   });

//   test('AC5: markup shows Available or Unavailable with reasons [AC5]', () => {
//     const unavailable = renderToStaticMarkup(
//       createElement(ResultPanel, { result: { available: false, reasons: ['Bookings cannot exceed 120 minutes.'] } }),
//     );
//     expect(unavailable).toContain('Unavailable');
//     expect(unavailable).toContain('Bookings cannot exceed 120 minutes.');
//     const available = renderToStaticMarkup(createElement(ResultPanel, { result: { available: true, reasons: [] } }));
//     expect(available).toContain('Available');
//     expect(available).not.toContain('Unavailable');
//   });
// });

// describe('F1-F5 filtering and refresh rules', () => {
//   let data: CampusData;

//   beforeEach(() => {
//     data = makeData();
//   });

//   test('F0: no requirements keeps every room, including blocked ones', () => {
//     const ids = filterRooms(data.rooms, { attendees: 1, equipment: [] }).map((r) => r.id);
//     expect(ids).toEqual(['r1', 'r2', 'r3']);
//   });

//   test('F1a: capacity exactly equal to attendees is included', () => {
//     const ids = filterRooms(data.rooms, { attendees: 6, equipment: [] }).map((r) => r.id);
//     expect(ids).toContain('r2');
//   });

//   test('F1b: capacity below attendees is excluded', () => {
//     const ids = filterRooms(data.rooms, { attendees: 7, equipment: [] }).map((r) => r.id);
//     expect(ids).toEqual(['r1', 'r3']);
//   });

//   test('F2a: room must contain every selected equipment item', () => {
//     const ids = filterRooms(data.rooms, { attendees: 1, equipment: ['Projector', 'Whiteboard'] }).map((r) => r.id);
//     expect(ids).toEqual(['r3']);
//   });

//   test('F2b: room with only some selected equipment is excluded', () => {
//     const ids = filterRooms(data.rooms, { attendees: 1, equipment: ['Projector', 'Microphone'] }).map((r) => r.id);
//     expect(ids).toEqual(['r1']);
//   });

//   test('F3a: blocked room remains selectable but its check is Unavailable', () => {
//     const view = deriveCheckerView(data, form({ roomId: 'r3', equipment: ['Projector'] }));
//     expect(view.matchingRooms.map((r) => r.id)).toEqual(['r1', 'r3']);
//     expect(view.activeRoom?.id).toBe('r3');
//     expect(view.result?.available).toBe(false);
//     expect(view.result?.reasons.some((r) => r.includes('maintenance'))).toBe(true);
//   });

//   test('F3b: blocked room is never reported Available, even for a free slot', () => {
//     const view = deriveCheckerView(data, form({ roomId: 'r3', startTime: '11:00', endTime: '12:00' }));
//     expect(view.result?.available).toBe(false);
//   });

//   test('F4a: no matching rooms gives an empty view with no result', () => {
//     const view = deriveCheckerView(data, form({ attendees: 500 }));
//     expect(view.matchingRooms).toEqual([]);
//     expect(view.activeRoom).toBeUndefined();
//     expect(view.result).toBeNull();
//   });

//   test('F4b: empty state renders its message and the clear-filters action only when filters are set', () => {
//     const withFilters = renderToStaticMarkup(
//       createElement(NoRoomsMatch, { canClearEquipment: true, onClearEquipment: () => {} }),
//     );
//     expect(withFilters).toContain('No rooms match these requirements.');
//     expect(withFilters).toContain('Clear equipment filters');
//     const withoutFilters = renderToStaticMarkup(
//       createElement(NoRoomsMatch, { canClearEquipment: false, onClearEquipment: () => {} }),
//     );
//     expect(withoutFilters).not.toContain('Clear equipment filters');
//   });

//   test('F5a: changing the room after a check refreshes the result for that room', () => {
//     const r1 = deriveCheckerView(data, form({ roomId: 'r1', startTime: '10:30', endTime: '11:00' }));
//     expect(r1.result?.available).toBe(false);
//     const r2 = deriveCheckerView(data, form({ roomId: 'r2', startTime: '10:30', endTime: '11:00' }));
//     expect(r2.result?.available).toBe(true);
//   });

//   test('F5b: no result is shown before the first check, even with valid times', () => {
//     const view = deriveCheckerView(data, form({ hasChecked: false }));
//     expect(view.result).toBeNull();
//     expect(view.activeRoom?.id).toBe('r1');
//   });

//   test('F5c: changing a time after a check refreshes the result', () => {
//     expect(deriveCheckerView(data, form({ startTime: '10:00', endTime: '11:00' })).result?.available).toBe(false);
//     expect(deriveCheckerView(data, form({ startTime: '11:00', endTime: '12:00' })).result?.available).toBe(true);
//   });

//   test('F5d: an active room that stops matching falls back to the first matching room', () => {
//     const view = deriveCheckerView(data, form({ roomId: 'r2', attendees: 7 }));
//     expect(view.activeRoom?.id).toBe('r1');
//   });
// });

// describe('Boundary cases', () => {
//   let data: CampusData;

//   beforeEach(() => {
//     data = makeData();
//   });

//   test('B1: exactly 120 minutes passes while 121 minutes fails', () => {
//     expect(deriveCheckerView(data, form({ roomId: 'r2', startTime: '11:00', endTime: '13:00' })).result?.available).toBe(true);
//     expect(deriveCheckerView(data, form({ roomId: 'r2', startTime: '11:00', endTime: '13:01' })).result?.available).toBe(false);
//   });

//   test('B2: touching intervals pass while overlapping intervals fail', () => {
//     expect(deriveCheckerView(data, form({ startTime: '11:00', endTime: '12:00' })).result?.available).toBe(true);
//     expect(deriveCheckerView(data, form({ startTime: '10:59', endTime: '12:00' })).result?.available).toBe(false);
//   });

//   test('B3: exact capacity is included while one attendee too many is excluded', () => {
//     expect(filterRooms(data.rooms, { attendees: 6, equipment: [] }).some((r) => r.id === 'r2')).toBe(true);
//     expect(filterRooms(data.rooms, { attendees: 7, equipment: [] }).some((r) => r.id === 'r2')).toBe(false);
//   });
// });

// describe('Constraints regression', () => {
//   test('R2: no backend or database packages are declared as dependencies [no-backend]', async () => {
//     const fs = await import('node:fs');
//     const path = await import('node:path');
//     const pkg = JSON.parse(
//       fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf-8'),
//     ) as { dependencies?: Record<string, string> };
//     const backendPackages = Object.keys(pkg.dependencies ?? {}).filter((name) =>
//       /supabase|firebase|pg|mysql|mongo|redis|prisma|drizzle/i.test(name),
//     );
//     expect(backendPackages).toEqual([]);
//   });
// });

// describe('Explain Availability (AI adapter, mock)', () => {
//   const okInput: ExplainInput = {
//     roomName: 'A101',
//     startTime: '10:00',
//     endTime: '12:00',
//     isAvailable: false,
//     reasonCode: 'OVERLAP',
//   };

//   test('E1: reason codes map from the deterministic result [AC-source-of-truth]', () => {
//     const data = makeData();
//     expect(reasonCodeFor(checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data))).toBe('OVERLAP');
//     expect(reasonCodeFor(checkAvailability({ roomId: 'r3', start: 660, end: 720, currentTime: 540 }, data))).toBe('ROOM_BLOCKED');
//     expect(reasonCodeFor(checkAvailability({ roomId: 'r2', start: 660, end: 720, currentTime: 540 }, data))).toBe('AVAILABLE');
//     expect(reasonCodeFor(checkAvailability({ roomId, start: NaN, end: 720, currentTime: 540 }, data))).toBe('INVALID_TIME');
//     expect(reasonCodeFor(checkAvailability({ roomId, start: 540, end: 570, currentTime: 540 }, data))).toBe('PAST_TIME');
//     expect(reasonCodeFor(checkAvailability({ roomId, start: 720, end: 941, currentTime: 540 }, data))).toBe('OVER_MAX_DURATION');
//   });

//   test('E2: empty input fields are rejected with a validation message', async () => {
//     expect(validateExplainInput({ ...okInput, roomName: '' })).toMatch(/room name is required/i);
//     expect(validateExplainInput({ ...okInput, startTime: '  ' })).toMatch(/start time is required/i);
//     const outcome = await explainWithFallback({ ...okInput, roomName: '' });
//     expect(outcome.status).toBe('error');
//   });

//   test('E3: empty and malformed input show a validation error through the adapter', async () => {
//     const outcome = await explainWithFallback(null as unknown as ExplainInput);
//     expect(outcome.status).toBe('error');
//     if (outcome.status === 'error') expect(outcome.message).toMatch(/malformed/i);
//   });

//   test('E4: excessively long input is rejected, not explained', async () => {
//     const longRoom = 'x'.repeat(201);
//     const outcome = await explainWithFallback({ ...okInput, roomName: longRoom });
//     expect(outcome.status).toBe('error');
//     if (outcome.status === 'error') expect(outcome.message).toMatch(/too long/i);
//   });

//   test('E5: adapter text stays within two sentences and names the room [AC-ai-output]', async () => {
//     const outcome = await explainWithFallback(okInput);
//     if (outcome.status === 'ok') {
//       expect(outcome.text).toContain('A101');
//       expect(outcome.text.split(/[.!?]+\s/).length).toBeLessThanOrEqual(2);
//     } else {
//       expect(outcome.message).toBeTruthy();
//     }
//   });

//   test('E6: timeout and API failure fall back to a safe explanation, never an error', async () => {
//     const input: ExplainInput = { ...okInput, reasonCode: 'UNKNOWN' };
//     for (let attempt = 0; attempt < 10; attempt++) {
//       const outcome = await explainWithFallback(input);
//       expect(outcome.status).toBe('ok');
//       if (outcome.status === 'ok') expect(outcome.text).toContain('unavailable');
//     }
//   });

//   test('E7: fallback explains blocked and available cases without changing data', async () => {
//     const data = makeData();
//     const before = structuredClone(data);
//     const blocked = fallbackExplanation({ ...okInput, reasonCode: 'ROOM_BLOCKED' });
//     expect(blocked).toContain('A101');
//     expect(data).toEqual(before);
//   });

//   test('E8: the panel shows the explain button for a checked result [AC-distinguish]', () => {
//     const data = makeData();
//     const result = checkAvailability({ roomId, start: 630, end: 690, currentTime: 540 }, data);
//     const html = renderToStaticMarkup(
//       createElement(ExplainAvailability, {
//         roomName: 'Lecture Hall A',
//         startTime: '10:30',
//         endTime: '11:00',
//         result,
//       }),
//     );
//     expect(html).toContain('Explain Availability');
//   });
// });

// describe('Integration and UI checks', () => {
//   test('I1: the view over the real catalog matches capacity and equipment rules', () => {
//     const requirements = { attendees: 16, equipment: ['Projector'] };
//     const expectedIds = catalog
//       .filter((r) => r.capacity >= 16 && r.equipment.includes('Projector'))
//       .map((r) => r.id);
//     const view = deriveCheckerView(
//       { rooms: catalog },
//       form({ roomId: expectedIds[0], attendees: requirements.attendees, equipment: requirements.equipment, startTime: '11:00', endTime: '12:00' }),
//     );
//     expect(view.matchingRooms.map((r) => r.id)).toEqual(expectedIds);
//     expect(view.matchingRooms.length).toBeGreaterThan(0);
//     expect(view.result?.available).toBe(true);
//   });

//   test('I2: the catalog contains at least four rooms, each with capacity, equipment and bookings', () => {
//     expect(catalog.length).toBeGreaterThanOrEqual(4);
//     expect(listEquipment(catalog).length).toBeGreaterThan(0);
//     for (const room of catalog) {
//       expect(room.capacity).toBeGreaterThan(0);
//       expect(Array.isArray(room.equipment)).toBe(true);
//       expect(Array.isArray(room.bookings)).toBe(true);
//     }
//   });

//   test('I3: the full page renders the default room, the checker, and no result before a check', () => {
//     const html = renderToStaticMarkup(createElement(App));
//     expect(html).toContain('Smart Campus Room Booking');
//     expect(html).toContain('Lecture Hall A');
//     expect(html).toContain('Check Availability');
//     expect(html).not.toContain('No rooms match these requirements.');
//     expect(html).not.toContain('>Available<');
//     expect(html).not.toContain('>Unavailable<');
//   });

//   test('I4: requirement controls show selected equipment and an attendee validation hint', () => {
//     const html = renderToStaticMarkup(
//       createElement(RoomRequirements, {
//         attendees: NaN,
//         onAttendeesChange: () => {},
//         equipmentOptions: ['Projector', 'Whiteboard'],
//         selectedEquipment: ['Projector'],
//         onToggleEquipment: () => {},
//       }),
//     );
//     expect(html).toContain('Enter at least 1 attendee.');
//     expect(html).toContain('aria-pressed="true"');
//     expect(html).toContain('aria-pressed="false"');
//   });
// });




import { test, expect, describe } from 'vitest';
import { checkAvailability } from './checker';
import type { CampusData } from './types';

const roomId = 'r1';

function makeData(): CampusData {
  return {
    rooms: [
      {
        id: 'r1',
        name: 'Lecture Hall A',
        building: 'North Wing',
        capacity: 120,
        equipment: ['Projector', 'Microphone'],
        blocked: false,
        bookings: [
          {
            id: 'b1',
            start: 600,
            end: 660,
            bookedBy: 'Test Student',
          },
        ],
      },
      {
        id: 'r2',
        name: 'Study Room B',
        building: 'Library 2F',
        capacity: 6,
        equipment: ['Whiteboard'],
        blocked: false,
        bookings: [],
      },
      {
        id: 'r3',
        name: 'Computer Lab C',
        building: 'East Block',
        capacity: 30,
        equipment: ['Projector', 'Whiteboard'],
        blocked: true,
        bookings: [],
      },
    ],
  };
}

describe('Smart Campus – 8 Acceptance Tests', () => {

  // T1: Valid free interval
  test('T1: valid free interval returns Available', () => {
    const result = checkAvailability(
      { roomId, start: 660, end: 720, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(true);
  });

  // T2: Overlapping booking
  test('T2: overlapping existing booking returns Unavailable', () => {
    const result = checkAvailability(
      { roomId, start: 630, end: 690, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(false);
    expect(
      result.reasons.some(reason =>
        reason.startsWith('Conflicts with an existing booking')
      )
    ).toBe(true);
  });

  // T3: Blocked room
  test('T3: blocked room returns Unavailable', () => {
    const result = checkAvailability(
      { roomId: 'r3', start: 660, end: 720, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(false);
    expect(result.reasons.some(reason =>
      reason.includes('blocked for maintenance')
    )).toBe(true);
  });

  // T4: Zero duration
  test('T4: zero-minute duration returns a validation error', () => {
    const result = checkAvailability(
      { roomId, start: 720, end: 720, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(false);
    expect(result.reasons).toContain(
      'End time must be after the start time.'
    );
  });

  // T5: Duration exceeds 120 minutes
  test('T5: 121-minute duration is rejected with a specific too-long message', () => {
    const data = makeData();
    const originalData = structuredClone(data);
    const result = checkAvailability(
      { roomId: 'r2', start: 720, end: 841, currentTime: 540 },
      data,
    );

    expect(result.available).toBe(false);
    expect(result.reasons.some((reason) => reason.includes('too long'))).toBe(true);
    expect(result.reasons.some((reason) => reason.includes('121 minutes is too long'))).toBe(true);
    expect(
      result.reasons.some((reason) => reason.includes('maximum is 120 minutes')),
    ).toBe(true);
    expect(data).toEqual(originalData);
  });

  // T5b: 120 minutes is still valid
  test('T5b: 120-minute duration is still valid', () => {
    const result = checkAvailability(
      { roomId: 'r2', start: 720, end: 840, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(true);
  });

  // T6: Past start time
  test('T6: past start time returns a validation error', () => {
    const result = checkAvailability(
      { roomId, start: 480, end: 540, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(false);
    expect(result.reasons).toContain(
      'Start time must be after the current time.'
    );
  });

  // T7: Adjacent booking
  test('T7: adjacent non-overlapping interval returns Available', () => {
    const result = checkAvailability(
      { roomId, start: 570, end: 600, currentTime: 540 },
      makeData(),
    );

    expect(result.available).toBe(true);
  });

  // T8: Booking data unchanged
  test('T8: availability checks do not modify existing booking data', () => {
    const data = makeData();
    const originalData = structuredClone(data);

    checkAvailability(
      { roomId, start: 630, end: 690, currentTime: 540 },
      data,
    );

    checkAvailability(
      { roomId, start: 660, end: 720, currentTime: 540 },
      data,
    );

    expect(data).toEqual(originalData);
  });

});
