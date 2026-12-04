export type Booking = {
  id: string;
  start: number; // minutes from midnight (0–1440)
  end: number;
  bookedBy: string;
};

export type Room = {
  id: string;
  name: string;
  building: string;
  capacity: number;
  equipment: string[];
  blocked: boolean;
  bookings: Booking[];
};

export interface CampusData {
  rooms: Room[];
}

export type CheckInput = {
  roomId: string;
  start: number;
  end: number;
  currentTime: number;
};

export type CheckResult = {
  available: boolean;
  reasons: string[];
};

export type RoomRequirements = {
  attendees: number;
  equipment: string[];
};
