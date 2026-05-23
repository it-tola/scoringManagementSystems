import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StudentsServiceService } from 'src/app/api/students-service/students-service.service';
import { AttendanceStaffServiceService } from 'src/app/api/attendance-staff-service/attendance-staff-service.service';
import { ApiResponse, ErrorRespone } from 'src/app/models/Department.models';
import { IAttendanceStudentResponse } from 'src/app/models/Attendance-students.model';

@Component( {
  selector: 'app-retrieve-attendance-student-view',
  imports: [ CommonModule ],
  templateUrl: './retrieve-attendance-student-view.component.html',
  styleUrl: './retrieve-attendance-student-view.component.css',
} )
export class RetrieveAttendanceStudentViewComponent implements OnInit
{
  attendanceStudent: IAttendanceStudentResponse[] = [];
  constructor(
    private studentService: StudentsServiceService,
    private attendanceStaffService: AttendanceStaffServiceService
  ) { }
  ngOnInit (): void
  {
    this.handleGetAllAttendanceStudent()
  }

  private handleGetAllAttendanceStudent (): void
  {
    this.studentService.retrieveAttendanceStudentView().subscribe( {
      next: ( res: ApiResponse<IAttendanceStudentResponse[]> ) =>
      {
        this.attendanceStudent = res.data;
        // console.log( this.attendanceStudent );
      },
      error: ( err: ApiResponse<ErrorRespone> ) =>
      {
        console.log( err.message );
        this.attendanceStudent = [];
      }
    } );
  }
}
