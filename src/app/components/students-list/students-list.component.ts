import { Component, signal, computed, effect, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { GetAllStudentResponse } from 'src/app/models/Students.models';
import { StudentsServiceService } from 'src/app/api/students-service/students-service.service';
import { DepartmentClassServiceService } from 'src/app/api/department-class-service/department-class-service.service';
import { ClassResponse } from 'src/app/models/Department.models';
import { SaveAttendanceStudentRequest } from 'src/app/models/Attendance-students.model';
import { FormGroup, FormBuilder, FormControl } from '@angular/forms';
interface Student
{
  status: 'Present' | 'Absent' | 'Late' | 'Excused';
}
@Component( {
  selector: 'app-students-list',
  standalone: true,
  imports: [ CommonModule, ReactiveFormsModule ],
  templateUrl: './students-list.component.html',
  styleUrl: './students-list.component.scss'
} )
export class StudentsListComponent implements OnInit
{
  listStudent = signal<GetAllStudentResponse[]>( [] );
  classResponseId = signal<ClassResponse[]>( [] );
  dataSaveAttendance: SaveAttendanceStudentRequest[] = [];
  countTotalStudent: number = 0;
  countByClassname: number = 0;
  currentUserId: String;
  currentClassId: string = '';
  currentSubjectId: string = '';
  studentId: string = '';
  getAllCourse: any[] = [];
  constructor( private router: Router, private studentsService: StudentsServiceService, private departmentClassService: DepartmentClassServiceService, private fb: FormBuilder )
  {
  }
  ngOnInit (): void
  {
    this.handleGetAllClass();
    const user = JSON.parse( localStorage.getItem( 'currentUser' ) || '{}' );
    this.currentUserId = user.userId;
    this.handleGetAllCourse();
  }
  attendanceList: any[] = [];
  countPresent = 0;
  countStatus = 0;

  updateStatus ( student: any, newStatus: any )
  {
    const id = student.studentId || student.id;
    // We will use this.currentSubjectId instead of student.subjectId
    student.status = newStatus;
    this.attendanceList = this.attendanceList.filter(
      item => item.studentId !== id
    );
    this.attendanceList.push( {
      studentId: id,
      subjectId: this.currentSubjectId,
      status: newStatus
    } );
    this.countPresent = this.attendanceList.filter(
      item => item.status === 'Present'
    ).length;
    this.countStatus = this.countTotalStudent - this.countPresent;
  }

  private handleGetAllClass ()
  {
    this.departmentClassService.getAllClass().subscribe( {
      next: ( res ) =>
      {
        this.classResponseId.set( res.data );
      },
      error: ( err ) =>
      {
        console.error( err );
      }
    } )
  }

  private handleGetAllCourse ()
  {
    const user = JSON.parse( localStorage.getItem( 'currentUser' ) || '{}' );
    this.currentUserId = user.userId;
    this.departmentClassService.getAllCourse().subscribe( {
      next: ( res: any ) =>
      {
        this.getAllCourse = res.content.filter(
          ( course: any ) => course.instructorId === this.currentUserId
        );
      },
      error: ( err: any ) =>
      {
        console.error( err );
      }
    } );
  }
  handleFilterStudentsByClassId ( classId: string )
  {
    if ( !classId ) return;

    this.currentClassId = classId;

    this.studentsService.filterStudentByClassId( classId ).subscribe( {
      next: ( res: any ) =>
      {

        const students = res.data.map( ( student: any ) => ( {
          ...student,
          status: student.status ?? 'Present'
        } ) );

        this.listStudent.set( students );
        this.countTotalStudent = students.length;

        this.attendanceList = students.map( ( s: any ) => ( {
          studentId: s.studentId || s.id,
          subjectId: s.subjectId,
          status: s.status
        } ) );

        this.countPresent = this.attendanceList.filter(
          s => s.status === 'Present'
        ).length;

        this.countStatus = this.countTotalStudent - this.countPresent;

      },
      error: ( err ) => console.error( err )
    } );
  }
  handleCourseChange ( subjectId: string )
  {
    this.currentSubjectId = subjectId;
    // Update existing attendance list subjects
    this.attendanceList = this.attendanceList.map( item => ( {
      ...item,
      subjectId: subjectId
    } ) );
  }

  handleSaveStudentAttendance ()
  {
    if ( !this.currentClassId || !this.currentSubjectId )
    {
      Swal.fire( {
        icon: 'warning',
        title: 'Missing Selection',
        text: 'Please select both a class and a course before saving.'
      } );
      return;
    }

    const payload = this.attendanceList.map( item => ( {
      classId: this.currentClassId,
      subjectId: this.currentSubjectId,
      student: item.studentId,
      instructorId: this.currentUserId as string,
      status: item.status.toUpperCase()
    } ) );

    this.studentsService.saveStudentAttendance( payload ).subscribe( {
      next: ( res ) =>
      {
        Swal.fire( {
          icon: 'success',
          title: 'Attendance saved successfully',
          showConfirmButton: false,
          timer: 1500
        } );
      },
      error: ( err ) =>
      {
        Swal.fire( {
          icon: 'error',
          title: 'Failed to save attendance'
        } );
      }
    } );
  }
}
