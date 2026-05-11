import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentsServiceService } from 'src/app/api/students-service/students-service.service';
import { Router } from '@angular/router';
import { ListScoreServiceService } from 'src/app/api/list-score-service/list-score-service.service';
import { AttendanceStaffServiceService } from 'src/app/api/attendance-staff-service/attendance-staff-service.service';
import { StudentScoreResponse } from 'src/app/models/StudentScoreReport.model';
import { ApiResponse, ErrorRespone } from 'src/app/models/Department.models';
import { IAttendanceResponse, AdminApprovedAttendanceRequest, iAttendanceStaffResponse } from 'src/app/models/attendance-staff.model';

@Component( {
  selector: 'app-attendance-request-page',
  imports: [ CommonModule ],
  templateUrl: './attendance-request-page.component.html',
  styleUrl: './attendance-request-page.component.css',
} )
export class AttendanceRequestPageComponent implements OnInit
{
  studentsList: StudentScoreResponse[] = [];
  errorResponse: ErrorRespone | null = null;
  attendanceStaff: IAttendanceResponse[] = [];
  attendancestaffResponse: iAttendanceStaffResponse[] = [];
  requestAttendance: Boolean = false;
  adminApproveAttendanceRequest: AdminApprovedAttendanceRequest = {
    approveId: '',
    rejectReason: '',
    approveType: ''
  }
  constructor( private studentService: StudentsServiceService, private router: Router, private listScoreService: ListScoreServiceService, private attendanceStaffService: AttendanceStaffServiceService ) { }
  ngOnInit (): void
  {
    this.handleStudentScoreReport();
    this.handleRetrieveAttendanceStaffReqest();
    this.handleRetrieveAttendanceStaff();
  }

  meanScore: number;
  meanScoreFailPercent: number;
  meanScorePassPercent: number;
  meanScoreFail: number;
  meanScorePass: number;
  failPercent: number;
  passPercent: number;

  s
  private handleStudentScoreReport (): void
  {
    this.listScoreService.getAllScoreReport().subscribe( {
      next: ( response: ApiResponse<StudentScoreResponse[]> ) =>
      {
        this.studentsList = response.data || [];
        if ( this.studentsList.length === 0 ) return;

        const totalScore = this.studentsList.reduce( ( sum, s ) => sum + ( s.Score || 0 ), 0 );
        this.meanScore = totalScore / this.studentsList.length;
        this.meanScoreFail = 100 - this.meanScore;

        const failList = this.studentsList.filter( s => s.Score < 50 );
        const passList = this.studentsList.filter( s => s.Score >= 50 );

        const failTotal = failList.reduce( ( sum, s ) => sum + ( s.Score || 0 ), 0 );
        const passTotal = passList.reduce( ( sum, s ) => sum + ( s.Score || 0 ), 0 );

        this.meanScoreFail = failList.length ? failTotal / failList.length : 0;
        this.meanScorePass = passList.length ? passTotal / passList.length : 0;

        this.failPercent = ( failList.length / this.studentsList.length ) * 100;
        this.passPercent = ( passList.length / this.studentsList.length ) * 100;
        this.meanScorePassPercent = ( passTotal / totalScore ) * 100;
        this.meanScoreFailPercent = ( failTotal / totalScore ) * 100;

      },
      error: ( error: ErrorRespone ) =>
      {
        this.errorResponse = error;
      }
    } );
  }
  countTimeWork: Number = 0;
  private handleRetrieveAttendanceStaff ()
  {
    this.attendanceStaffService.retrieveAttendance().subscribe( {
      next: ( Response: ApiResponse<IAttendanceResponse[]> ) =>
      {
        this.attendanceStaff = Response.data;
        const failList = this.attendanceStaff.filter( s => s.userId );
        console.log( failList )
        console.log( "Response List Attendance", this.attendanceStaff )
      },
      error: ( error: ApiResponse<ErrorRespone[]> ) =>
      {
        console.log( error )
      }
    } )
  }

  private handleRetrieveAttendanceStaffReqest ()
  {
    this.attendanceStaffService.retrieveserReqestAttendance().subscribe( {
      next: ( Response: ApiResponse<iAttendanceStaffResponse[]> ) =>
      {
        this.attendancestaffResponse = Response.data;
        console.log( "response data", this.attendancestaffResponse )
      }
    } )
  }

  private handleAdminApproveAttendanceStaff ( id: String )
  {

  }

  handleModalRequestAttendance ( id: String )
  {
    console.log( "id response", id )
    this.requestAttendance = !this.requestAttendance
  }

  navigateRouter ( url: String )
  {
    this.router.navigate( [ url ] );
  }
}
