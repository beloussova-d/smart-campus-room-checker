import type { Room, RoomRequirements } from './types';

export function filterRooms(rooms: Room[], requirements: RoomRequirements): Room[] {
  return rooms.filter(
    (room) =>
      room.capacity >= requirements.attendees &&
      requirements.equipment.every((item) => room.equipment.includes(item)),
  );
}

export function listEquipment(rooms: Room[]): string[] {
  return [...new Set(rooms.flatMap((room) => room.equipment))].sort();
}
