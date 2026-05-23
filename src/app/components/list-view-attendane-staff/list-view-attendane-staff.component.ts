import { Component, OnInit } from '@angular/core';
import { AttendanceStaffServiceService } from 'src/app/api/attendance-staff-service/attendance-staff-service.service';
import { IAttendanceApprovedResponse } from 'src/app/models/attendance-staff.model';
import { ApiResponse, ErrorRespone } from 'src/app/models/Department.models';
@Component( {
  selector: 'app-list-view-attendane-staff',
  imports: [],
  templateUrl: './list-view-attendane-staff.component.html',
  styleUrl: './list-view-attendane-staff.component.css',
} )
export class ListViewAttendaneStaffComponent implements OnInit
{

  iAttendanceApprovedResponse: IAttendanceApprovedResponse[]
  errorResponse: ErrorRespone | null = null;
  constructor( private attendanceStaffService: AttendanceStaffServiceService ) { }
  ngOnInit (): void
  {
    this.handleReetrieveAttendanceApproved();
  }



  private handleReetrieveAttendanceApproved ()
  {
    this.attendanceStaffService.retrieveAttendanceApproved().subscribe( {
      next: ( Response: ApiResponse<IAttendanceApprovedResponse[]> ) =>
      {
        this.iAttendanceApprovedResponse = Response.data;
      },
      error: ( error: ErrorRespone ) =>
      {
        this.errorResponse = error;
        console.log( "Error Response", this.errorResponse );
      }
    } )
  }

}
