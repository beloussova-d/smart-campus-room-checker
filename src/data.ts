import type { Room } from './types';

export const rooms: Room[] = [
  {
    id: 'r1',
    name: 'Lecture Hall A',
    building: 'North Wing',
    capacity: 120,
    equipment: ['Projector', 'Microphone', 'Video conferencing'],
    blocked: false,
    bookings: [
      { id: 'b1', start: 540, end: 600, bookedBy: 'Prof. Chen' },
      { id: 'b2', start: 720, end: 780, bookedBy: 'Study Group 3' },
    ],
  },
  {
    id: 'r2',
    name: 'Study Room B',
    building: 'Library 2F',
    capacity: 6,
    equipment: ['Whiteboard'],
    blocked: false,
    bookings: [
      { id: 'b3', start: 480, end: 540, bookedBy: 'Alex Patel' },
      { id: 'b4', start: 900, end: 960, bookedBy: 'Debate Club' },
    ],
  },
  {
    id: 'r3',
    name: 'Computer Lab C',
    building: 'East Block',
    capacity: 30,
    equipment: ['Computers', 'Projector'],
    blocked: true,
    bookings: [],
  },
  {
    id: 'r4',
    name: 'Seminar Room D',
    building: 'South Wing',
    capacity: 16,
    equipment: ['Projector', 'Whiteboard', 'Video conferencing'],
    blocked: false,
    bookings: [
      { id: 'b5', start: 600, end: 660, bookedBy: 'Prof. Lopez' },
      { id: 'b6', start: 840, end: 900, bookedBy: 'Research Team' },
    ],
  },
  {
    id: 'r5',
    name: 'Board Room E',
    building: 'Admin Block',
    capacity: 10,
    equipment: ['Video conferencing', 'Microphone'],
    blocked: false,
    bookings: [{ id: 'b7', start: 780, end: 840, bookedBy: 'Dean Office' }],
  },
];
