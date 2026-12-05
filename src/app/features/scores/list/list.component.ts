import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { ListScoreServiceService } from 'src/app/core/services/list-score.service';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { StudentScoreResponse } from 'src/app/models/student-score-report.model';
import {
  ApiResponse,
  ClassResponse,
  Department,
  ErrorRespone,
} from 'src/app/models/department.model';
@Component({
  selector: 'app-list-score',
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
})
export class ListScoreComponent implements OnInit {
  studentsList: StudentScoreResponse[] = [];
  errorResponse: ErrorRespone | null = null;
  departments: Department[] = [];
  classes: ClassResponse[] = [];
  semesters: any[] = [];
  subjects: any[] = [];
  isLoading = false;
  searchQuery = '';
  departmentFilter = '';
  classFilter = '';
  semesterFilter = '';
  subjectFilter = '';
  statusFilter = '';

  constructor(
    private router: Router,
    private listScoreService: ListScoreServiceService,
    private academicService: DepartmentClassServiceService,
  ) {}
  ngOnInit(): void {
    this.handleStudentScoreReport();
    this.loadAcademicFilters();
  }

  meanScore: number;
  meanScoreFailPercent: number;
  meanScorePassPercent: number;
  meanScoreFail: number;
  meanScorePass: number;
  failPercent: number;
  passPercent: number;

  get availableClasses(): ClassResponse[] {
    return this.classes.filter(
      (item) =>
        !this.departmentFilter ||
        String(item.departmentId) === this.departmentFilter,
    );
  }

  get availableSubjects(): any[] {
    return this.subjects.filter(
      (item) =>
        !this.departmentFilter ||
        String(item.departmentId) === this.departmentFilter,
    );
  }

  get filteredScores(): StudentScoreResponse[] {
    const query = this.searchQuery.trim().toLowerCase();
    const selectedClass = this.classes.find(
      (item) => String(item.id) === this.classFilter,
    );
    const selectedDepartment = this.departments.find(
      (item) => String(item.id || item.departmentId) === this.departmentFilter,
    );
    const selectedSubject = this.subjects.find(
      (item) => String(item.id || item.subjectId) === this.subjectFilter,
    );
    const selectedSemester = this.semesters.find(
      (item) => String(item.id) === this.semesterFilter,
    );
    return this.studentsList.filter((score) => {
      const studentText =
        `${score.enFirstName || ''} ${score.enLastName || ''} ${score.khFirstName || ''} ${score.khLastName || ''} ${score.studentCode || ''}`.toLowerCase();
      const classMatches = !this.classFilter
        ? !this.departmentFilter ||
          this.classes.some(
            (cls) =>
              String(cls.departmentId) === this.departmentFilter &&
              cls.name === score.className,
          )
        : score.className === selectedClass?.name;
      const subjectMatches =
        !this.subjectFilter || score.subjectName === selectedSubject?.name;
      const semesterMatches =
        !this.semesterFilter || score.semesterName === selectedSemester?.name;
      const departmentMatches =
        !this.departmentFilter ||
        (score.className &&
          this.classes.some(
            (cls) =>
              String(cls.departmentId) ===
                String(
                  selectedDepartment?.id || selectedDepartment?.departmentId,
                ) && cls.name === score.className,
          ));
      const statusMatches =
        !this.statusFilter ||
        (this.statusFilter === 'passed'
          ? Number(score.Score) >= 50
          : Number(score.Score) < 50);
      return (
        classMatches &&
        subjectMatches &&
        semesterMatches &&
        departmentMatches &&
        statusMatches &&
        (!query ||
          studentText.includes(query) ||
          String(score.subjectName || '')
            .toLowerCase()
            .includes(query) ||
          String(score.className || '')
            .toLowerCase()
            .includes(query))
      );
    });
  }

  get passedCount(): number {
    return this.filteredScores.filter((score) => Number(score.Score) >= 50)
      .length;
  }
  get failedCount(): number {
    return this.filteredScores.filter((score) => Number(score.Score) < 50)
      .length;
  }
  get averageScore(): number {
    return this.filteredScores.length
      ? this.filteredScores.reduce(
          (sum, score) => sum + Number(score.Score || 0),
          0,
        ) / this.filteredScores.length
      : 0;
  }
  get passRate(): number {
    return this.filteredScores.length
      ? Math.round((this.passedCount / this.filteredScores.length) * 100)
      : 0;
  }

  gradeFor(score: number): string {
    if (score < 50) return 'F';
    if (score <= 55) return 'E';
    if (score <= 60) return 'E+';
    if (score <= 65) return 'D';
    if (score <= 70) return 'D+';
    if (score <= 75) return 'C';
    if (score <= 80) return 'C+';
    if (score <= 85) return 'B';
    if (score <= 90) return 'B+';
    if (score <= 95) return 'A';
    return 'A+';
  }

  gradeTone(score: number): string {
    if (score < 50) return 'grade-f';
    if (score >= 85) return 'grade-a';
    if (score >= 70) return 'grade-b';
    return 'grade-c';
  }

  onDepartmentChange(departmentId: string): void {
    this.departmentFilter = departmentId;
    this.classFilter = '';
    this.subjectFilter = '';
    this.semesterFilter = '';
  }

  onClassChange(classId: string): void {
    this.classFilter = classId;
    this.semesterFilter = '';
    this.subjectFilter = '';
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.departmentFilter = '';
    this.classFilter = '';
    this.semesterFilter = '';
    this.subjectFilter = '';
    this.statusFilter = '';
  }

  private loadAcademicFilters(): void {
    this.academicService
      .getAllDepartment()
      .subscribe({
        next: (response) => (this.departments = response.data || []),
      });
    this.academicService
      .getAllClass()
      .subscribe({ next: (response) => (this.classes = response.data || []) });
    this.academicService
      .getAllSemster()
      .subscribe({
        next: (response) => (this.semesters = response.data || []),
      });
    this.academicService
      .getAllSubject()
      .subscribe({ next: (response) => (this.subjects = response.data || []) });
  }

  private handleStudentScoreReport(): void {
    this.isLoading = true;
    this.listScoreService.getAllScoreReport().subscribe({
      next: (response: ApiResponse<StudentScoreResponse[]>) => {
        this.studentsList = response.data || [];
        this.isLoading = false;
      },
      error: (error: ErrorRespone) => {
        this.errorResponse = error;
        this.isLoading = false;
      },
    });
  }

  navigateRouter(url: String) {
    this.router.navigate([url]);
  }
}
