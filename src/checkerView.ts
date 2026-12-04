import { checkAvailability, timeToMinutes } from './checker';
import { filterRooms } from './roomFilter';
import type { CampusData, CheckResult, Room } from './types';

export type CheckerForm = {
  roomId: string;
  attendees: number;
  equipment: string[];
  startTime: string;
  endTime: string;
  currentTime: string;
  hasChecked: boolean;
};

export type CheckerView = {
  matchingRooms: Room[];
  activeRoom: Room | undefined;
  result: CheckResult | null;
};

export function deriveCheckerView(data: CampusData, form: CheckerForm): CheckerView {
  const matchingRooms = filterRooms(data.rooms, {
    attendees: form.attendees,
    equipment: form.equipment,
  });
  const activeRoom = matchingRooms.find((r) => r.id === form.roomId) ?? matchingRooms[0];

  const result =
    activeRoom && form.hasChecked
      ? checkAvailability(
          {
            roomId: activeRoom.id,
            start: timeToMinutes(form.startTime),
            end: timeToMinutes(form.endTime),
            currentTime: timeToMinutes(form.currentTime),
          },
          data,
        )
      : null;

  return { matchingRooms, activeRoom, result };
}
