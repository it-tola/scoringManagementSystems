<<<<<<< HEAD
export interface IAttendanceStaff
=======
export interface IAttendanceStaffTimeWrok
>>>>>>> origin
{
	userId: string;
	startDate: Date | string;
	endDate: Date | string;

<<<<<<< HEAD
}	
=======
}

export interface IAttendanceResponse
{

	id: String;
	fullName: String;
	startDate: Date;
	endDate: Date;
	userId: String
	workDate: Date;
	status: String;

}

export interface IAttendanceStaffRequest
{
	userId: String;
	reason: String;
	requestType: String;
}


export interface AdminApprovedAttendanceRequest
{
	approveId: String;
	rejectReason: string;
	approveType: String;
}

export interface iAttendanceStaffResponse
{
	id: String;
	reason: String;
	requestType: String;
	approveType: String;
	fullName: string;
	reqestDate: Date
}
>>>>>>> origin
