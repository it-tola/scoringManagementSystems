export interface IAttendanceStaffTimeWrok
{
	userId: string;
	startDate: Date | string;
	endDate: Date | string;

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
	approvedType: String;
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

export interface IAttendanceApprovedResponse
{
	id: String;
	reason: String;
	rejectReason: String;
	requestDate: Date;
	approvedDate: Date;
	requestType: String;
	approvedType: String;
	user: String;
	approvedName: String;
	requestName: String;
	approvedBy: String;
	createdAr: Date;
	updatedAt: Date;
}