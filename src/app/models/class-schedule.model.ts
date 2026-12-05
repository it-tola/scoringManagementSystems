export interface WeeklyClassScheduleItem {
  scheduleId: string;
  courseName: string;
  subjectId: string;
  subjectName: string;
  semesterId: string;
  semesterName: string;
  classId: string | null;
  className: string;
  instructorId: string | null;
  instructorName: string;
  dayOfWeek: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  durationMinutes: number;
  room: string;
  attendanceStatus: 'Not Started' | 'In Progress' | 'Completed' | 'Submitted' | string;
  departmentId?: string | null;
  studentCount?: number;
}

export interface StudentAttendanceItem {
  studentId: string;
  studentCode: string;
  khFirstName: string;
  khLastName: string;
  enFirstName: string;
  enLastName: string;
  gender: string;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED' | string;
  remarks?: string | null;
}

export interface ClassScheduleAttendanceDetails {
  scheduleId: string;
  sessionDate: string;
  classId: string;
  className: string;
  subjectId: string;
  subjectName: string;
  courseName: string;
  instructorId: string | null;
  instructorName: string;
  startTime: string;
  endTime: string;
  room: string;
  alreadySubmitted: boolean;
  students: StudentAttendanceItem[];
}

export interface SaveSessionAttendanceRequest {
  scheduleId?: string;
  classId: string;
  subjectId: string;
  sessionDate: string;
  instructorId?: string;
  records: {
    studentId: string;
    status: 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED';
    remarks?: string;
  }[];
}
