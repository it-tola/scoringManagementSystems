export interface AttendanceRecord
{
	studentId: string;
	status: string;
}

export interface SaveAttendanceStudentRequest
{
	classId: string;
	subjectId: string;
	student: string;
	instructorId: string;
	status: AttendanceRecord[];
}


export interface IAttendanceStudentResponse
{
	classId: string;
	subjectId: string;
	className: String;
	subjectName: String;
	student: string;
	khFirstName: String;
	khLastName: String;
	enFirstName: String;
	enLastName: String;
	instructorId: string;
	fullName: string;
	status: String;
	idDeleted: boolean;
	createAt: Date;
}
