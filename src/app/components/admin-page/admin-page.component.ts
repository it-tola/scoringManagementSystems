import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StudentsServiceService } from 'src/app/api/students-service/students-service.service';
import { ListScoreServiceService } from 'src/app/api/list-score-service/list-score-service.service';
import { DepartmentClassServiceService } from 'src/app/api/department-class-service/department-class-service.service';
import Swal from 'sweetalert2';
import {
  ApiResponse,
  ErrorRespone,
  PerformanceBar,
  ClassResponse,
} from 'src/app/models/Department.models';
import { StudentScoreResponse } from 'src/app/models/StudentScoreReport.model';

interface StatCard {
  icon: string;
  label: string;
  value: number;
  suffix?: string;
}

@Component({
  selector: 'app-admin-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-page.component.html',
  styleUrl: './admin-page.component.scss',
})
export class AdminPageComponent implements OnInit {
  getAllStudent: any[] = [];
  countStudent: number = 0;
  errorResponse: any = [];
  meanScore: number = 0;
  meanScoreFail: number = 0;
  meanScorePass: number = 0;
  selectedClassId: string = '';
  performance: PerformanceBar[] = [];
  studentsList: StudentScoreResponse[] = [];
  class: ClassResponse[] = [];
  getAllCourse: any[] = [];
  topStudents: any[] = [];
  today = new Date();
  constructor(
    private studentService: StudentsServiceService,
    private listScoreService: ListScoreServiceService,
    private departmentClassService: DepartmentClassServiceService,
  ) {}
  ngOnInit(): void {
    this.handleGetAllStudent();
    this.handleStudentScoreReport();
    this.handleGetAllClass();
    this.handleGetAllCourse();
  }
  private handleGetAllStudent() {
    this.studentService.getAllStudents().subscribe({
      next: (Response) => {
        this.getAllStudent = Response.content;
        this.countStudent = Response.content.length;
        this.stats = [
          {
            ...this.stats[0],
            value: Response.totalElement ?? this.countStudent,
          },
          this.stats[1],
          this.stats[2],
          this.stats[3],
        ];
      },
      error: (error) => {
        this.errorResponse = error.message;
      },
    });
  }

  stats: StatCard[] = [
    { icon: 'fa-solid fa-user-graduate', label: 'Students', value: 0 },
    { icon: 'fa-solid fa-school', label: 'Classes', value: 0 },
    { icon: 'fa-solid fa-file-lines', label: 'Score records', value: 0 },
    {
      icon: 'fa-solid fa-chart-line',
      label: 'Pass rate',
      value: 0,
      suffix: '%',
    },
  ];

  private handleStudentScoreReport() {
    this.listScoreService.getAllScoreReport().subscribe({
      next: (Response: ApiResponse<StudentScoreResponse[]>) => {
        this.studentsList = Response.data;
        const passedCount = this.studentsList.filter(
          (student) => student.Score >= 50,
        ).length;
        this.stats = [
          this.stats[0],
          this.stats[1],
          { ...this.stats[2], value: this.studentsList.length },
          {
            ...this.stats[3],
            value: this.studentsList.length
              ? Math.round((passedCount / this.studentsList.length) * 100)
              : 0,
          },
        ];
        this.uniqueSemesters = [
          ...new Set(
            this.studentsList
              .map((student) => student.semesterName?.trim())
              .filter((name): name is string => !!name),
          ),
        ];
        const grouped: { [className: string]: StudentScoreResponse[] } = {};
        this.studentsList.forEach((student) => {
          const className = student.className || 'Unknown';
          if (!grouped[className]) {
            grouped[className] = [];
          }
          grouped[className].push(student);
        });

        this.performance = Object.keys(grouped).map((className) => {
          const students = grouped[className];
          const total = students.length;

          const passed = students.filter((s) => s.Score >= 50).length;
          const failed = students.filter((s) => s.Score < 50).length;

          return {
            label: className,
            passed: total ? Math.round((passed / total) * 100) : 0,
            failed: total ? Math.round((failed / total) * 100) : 0,
          };
        });
        this.handleFilterBySemesterName('');
      },
      error: (error: ErrorRespone) => {
        this.errorResponse = error;
      },
    });
  }

  // public handleCalculateScoreForChart () {}

  //   filter
  public handleFilterBySemesterName(name: String) {
    const scoreMap: any = {};
    this.studentsList.forEach((student) => {
      const key = `${student.studentId}-${student.semesterName}`;

      if (!scoreMap[key]) {
        scoreMap[key] = {
          ...student,
          Score: 0,
        };
      }
      scoreMap[key].Score += Number(student.Score || 0);
    });
    const summedStudents = Object.values(scoreMap) as StudentScoreResponse[];
    this.topStudents = summedStudents
      .filter((s) => !name || s.semesterName?.trim() === name.trim())
      .sort((a, b) => Number(b.Score) - Number(a.Score))
      .slice(0, 3);
  }
  countClass: number = 0;
  private handleGetAllClass() {
    this.departmentClassService.getAllClass().subscribe({
      next: (Response: ApiResponse<ClassResponse[]>) => {
        this.class = Response.data;
        this.countClass = Response.data.length;
        this.stats = [
          this.stats[0],
          { ...this.stats[1], value: this.countClass },
          this.stats[2],
          this.stats[3],
        ];
      },
      error: (error) => {
        this.errorResponse = error.message;
      },
    });
  }
  public uniqueSemesters: string[] = [];
  private handleGetAllCourse() {
    this.departmentClassService.getAllCourse().subscribe({
      next: (Response: any) => {
        this.getAllCourse = Response.content;
      },
      error(error) {
        console.log(error);
      },
    });
  }
}
