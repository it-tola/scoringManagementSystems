export interface AttendanceRecord
{
	studentId: string;
	status: string;
}

export interface SaveAttendanceStudentResponse
{
	classId: string;
	subjectId: string;
	student: string;
	instructorId: string;
	status: AttendanceRecord[];
}