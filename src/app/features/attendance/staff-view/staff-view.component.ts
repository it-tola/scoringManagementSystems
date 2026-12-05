import { Component, OnInit } from '@angular/core';
import { AttendanceStaffServiceService } from 'src/app/core/services/attendance-staff.service';
import { IAttendanceApprovedResponse } from 'src/app/models/attendance-staff.model';
import { ApiResponse, ErrorRespone } from 'src/app/models/department.model';
@Component( {
  selector: 'app-staff-attendance-view',
  imports: [],
  templateUrl: './staff-view.component.html',
  styleUrl: './staff-view.component.css',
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
