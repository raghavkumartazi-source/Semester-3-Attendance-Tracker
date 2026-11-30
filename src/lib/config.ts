import { Subject, TimetableSlot } from './types';

export const MINIMUM_ATTENDANCE = 0.75;

export type SemesterNumber = 3 | 4;

export interface SemesterProfile {
  number: SemesterNumber;
  academicYear: string;
  term: 'Odd' | 'Even';
  subjects: Subject[];
  timetable: TimetableSlot[];
  startDate: string;
  endDate: string;
}

const semester3Subjects: Subject[] = [
  { code: 'EC-201', name: 'Solid State Electronic Devices', shortName: 'SSED', lectures: 3, tutorials: 0, practicals: 0 },
  { code: 'EC-202', name: 'Signal & Systems', shortName: 'S&S', lectures: 3, tutorials: 0, practicals: 0 },
  { code: 'EC-203', name: 'Digital Circuits & Systems', shortName: 'DCS', lectures: 3, tutorials: 0, practicals: 0 },
  { code: 'EO-201', name: 'Network Analysis & Synthesis', shortName: 'NAS', lectures: 3, tutorials: 1, practicals: 0 },
  { code: 'MA-201', name: 'Mathematical Methods', shortName: 'Maths', lectures: 3, tutorials: 1, practicals: 0 },
  { code: 'MO-201', name: 'Material Science', shortName: 'MatSci', lectures: 3, tutorials: 0, practicals: 2 },
  { code: 'EO-103', name: 'Basic Electrical Engineering Lab', shortName: 'BEE Lab', lectures: 0, tutorials: 0, practicals: 2 },
  { code: 'HLM', name: 'HLM', shortName: 'HLM', lectures: 0, tutorials: 0, practicals: 0 }, // 0-0-0 implies undefined/unknown
];

// Day: 1=Monday, 2=Tuesday, 3=Wednesday, 4=Thursday, 5=Friday
const semester3Timetable: TimetableSlot[] = [
  // MONDAY
  { day: 1, subjectCode: 'EO-201', startTime: '09:00', endTime: '09:55', classType: 'Lecture' },
  { day: 1, subjectCode: 'HLM', startTime: '10:00', endTime: '10:55', classType: 'Lecture' },
  { day: 1, subjectCode: 'HLM', startTime: '11:00', endTime: '11:55', classType: 'Lecture' },

  // TUESDAY
  { day: 2, subjectCode: 'MA-201', startTime: '08:00', endTime: '08:55', classType: 'Lecture' },
  { day: 2, subjectCode: 'MO-201', startTime: '09:00', endTime: '09:55', classType: 'Lecture' },
  { day: 2, subjectCode: 'EC-201', startTime: '10:00', endTime: '10:55', classType: 'Lecture' },
  { day: 2, subjectCode: 'EC-203', startTime: '11:00', endTime: '11:55', classType: 'Lecture' },
  { day: 2, subjectCode: 'EC-202', startTime: '14:30', endTime: '15:25', classType: 'Lecture' },
  { day: 2, subjectCode: 'EO-103', startTime: '15:30', endTime: '17:25', classType: 'Lab' },

  // WEDNESDAY
  { day: 3, subjectCode: 'MA-201', startTime: '08:00', endTime: '08:55', classType: 'Lecture' },
  { day: 3, subjectCode: 'MO-201', startTime: '09:00', endTime: '09:55', classType: 'Lecture' },
  { day: 3, subjectCode: 'EC-201', startTime: '10:00', endTime: '10:55', classType: 'Lecture' },
  { day: 3, subjectCode: 'EC-203', startTime: '11:00', endTime: '11:55', classType: 'Lecture' },
  { day: 3, subjectCode: 'EC-202', startTime: '14:30', endTime: '15:25', classType: 'Lecture' },
  { day: 3, subjectCode: 'MA-201', startTime: '15:30', endTime: '16:25', classType: 'Tutorial' },
  { day: 3, subjectCode: 'EO-201', startTime: '16:30', endTime: '17:25', classType: 'Tutorial' },

  // THURSDAY
  { day: 4, subjectCode: 'EO-201', startTime: '08:00', endTime: '08:55', classType: 'Lecture' },
  { day: 4, subjectCode: 'EO-201', startTime: '09:00', endTime: '09:55', classType: 'Lecture' },
  { day: 4, subjectCode: 'HLM', startTime: '10:00', endTime: '10:55', classType: 'Lecture' },
  { day: 4, subjectCode: 'HLM', startTime: '11:00', endTime: '11:55', classType: 'Lecture' },

  // FRIDAY
  { day: 5, subjectCode: 'MA-201', startTime: '08:00', endTime: '08:55', classType: 'Lecture' },
  { day: 5, subjectCode: 'MO-201', startTime: '09:00', endTime: '09:55', classType: 'Lecture' },
  { day: 5, subjectCode: 'EC-201', startTime: '10:00', endTime: '10:55', classType: 'Lecture' },
  { day: 5, subjectCode: 'EC-203', startTime: '11:00', endTime: '11:55', classType: 'Lecture' },
  { day: 5, subjectCode: 'EC-202', startTime: '14:30', endTime: '15:25', classType: 'Lecture' },
  { day: 5, subjectCode: 'MO-201', startTime: '15:30', endTime: '16:25', classType: 'Tutorial' },
];

// Registered courses supplied by the student from Academic Services, 2026–27 Even.
// Use the portal's credits directly. They cannot always be inferred from L-T-P.
const semester4Subjects: Subject[] = [
  { code: 'EC-204', name: 'Analog Circuits & Systems', shortName: 'Analog Circuits', credits: 3, lectures: 3, tutorials: 0, practicals: 0 },
  { code: 'EC-211', name: 'Communication Systems', shortName: 'Comm Systems', credits: 4, lectures: 3, tutorials: 1, practicals: 0 },
  { code: 'EC-241', name: 'Electromagnetic Waves & Transmission Lines', shortName: 'EM Waves', credits: 3, lectures: 3, tutorials: 0, practicals: 0 },
  { code: 'EC-271', name: 'Electronic Devices & Circuits Lab', shortName: 'Devices Lab', credits: 1, lectures: 3, tutorials: 0, practicals: 2 },
  { code: 'EC-272', name: 'Digital Circuits & Systems Lab', shortName: 'Digital Lab', credits: 1, lectures: 0, tutorials: 0, practicals: 2 },
  { code: 'EC-273', name: 'Communication Systems Lab', shortName: 'Comm Lab', credits: 1, lectures: 0, tutorials: 0, practicals: 2 },
  { code: 'EC-291', name: 'Exploratory Project', shortName: 'Project', credits: 3, lectures: 0, tutorials: 0, practicals: 5 },
  { code: 'ME-101', name: 'Fundamentals of Mechanical Engineering', shortName: 'Mech Eng', credits: 4, lectures: 3, tutorials: 1, practicals: 0 },
  { code: 'ME-105', name: 'Manufacturing Practices-I', shortName: 'Mfg Practices', credits: 1.5, lectures: 0, tutorials: 0, practicals: 3 },
];

export const SEMESTERS: Record<SemesterNumber, SemesterProfile> = {
  3: {
    number: 3,
    academicYear: '2026–27',
    term: 'Odd',
    subjects: semester3Subjects,
    timetable: semester3Timetable,
    startDate: '2026-07-23',
    endDate: '2026-11-10',
  },
  4: {
    number: 4,
    academicYear: '2026–27',
    term: 'Even',
    subjects: semester4Subjects,
    timetable: [],
    // https://www.iitbhu.ac.in/contents/institute/dean/doaa/doc/calendar_26-27_even.pdf
    startDate: '2027-01-05',
    endDate: '2027-04-30',
  },
};

export const CURRENT_SEMESTER: SemesterNumber = 4;
export const ALL_SUBJECTS = [...semester3Subjects, ...semester4Subjects];
export const SUBJECTS = SEMESTERS[CURRENT_SEMESTER].subjects;
export const TIMETABLE = SEMESTERS[CURRENT_SEMESTER].timetable;
export const SEMESTER_START = SEMESTERS[CURRENT_SEMESTER].startDate;
export const SEMESTER_END = SEMESTERS[CURRENT_SEMESTER].endDate;

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
