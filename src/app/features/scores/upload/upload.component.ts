import {
  Component,
  OnInit,
  ViewChildren,
  QueryList,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { Router } from '@angular/router';
import { FormBuilder } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { StudentsServiceService } from 'src/app/core/services/student.service';
import { ScoreUploadServiceService } from 'src/app/core/services/score-upload.service';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { GetAllStudentResponse } from 'src/app/models/student.model';
import {
  ClassResponse,
  ApiResponse,
  Department,
} from 'src/app/models/department.model';
@Component({
  selector: 'app-upload-score-page',
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.scss',
})
export class UploadScorePageComponent implements OnInit {
  classes: ClassResponse[] = [];
  departments: Department[] = [];
  getAllsubject: any[] = [];
  getAllStudent: GetAllStudentResponse[] = [];
  semesters: any[] = [];
  department: any = [];
  formInputClassId: FormGroup;
  errorResponse: any;
  currentUser: any = [];
  isLoadingStudents = false;
  isSubmitting = false;
  constructor(
    private router: Router,
    private departmentClassService: DepartmentClassServiceService,
    private studentService: StudentsServiceService,
    private fb: FormBuilder,
    private scoreUploadService: ScoreUploadServiceService,
  ) {
    this.formInputClassId = this.fb.group({
      classId: ['', Validators.required],
      departmentId: ['', Validators.required],
      semesterId: ['', Validators.required],
      subjectId: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.handleGetClass();
    this.handleGetAllSemester();
    this.handleGetAllSubject();
    this.handleGellDepartment();
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentUser = user.userId;
  }

  get availableClasses(): ClassResponse[] {
    const departmentId = this.formInputClassId.get('departmentId')?.value;
    return this.classes.filter(
      (item) => String(item.departmentId) === String(departmentId),
    );
  }

  get availableSubjects(): any[] {
    const departmentId = this.formInputClassId.get('departmentId')?.value;
    return this.getAllsubject.filter(
      (subject) => String(subject.departmentId) === String(departmentId),
    );
  }

  get completedScoreCount(): number {
    return this.studentScores.filter((score) => Number.isFinite(score.score))
      .length;
  }

  get availableDepartmentId(): string {
    const selected = this.formInputClassId.get('departmentId')?.value;
    return String(selected || '');
  }

  get selectedDepartmentName(): string {
    return (
      this.department.find(
        (item: any) =>
          String(item.id || item.departmentId) === this.availableDepartmentId,
      )?.name || ''
    );
  }

  handleDepartmentChange(departmentId: string): void {
    this.formInputClassId.patchValue({
      departmentId,
      classId: '',
      subjectId: '',
      semesterId: '',
    });
    this.getAllStudent = [];
    this.studentScores = [];
  }

  handleClassChange(classId: string): void {
    this.formInputClassId.patchValue({ classId });
    this.getAllStudent = [];
    this.studentScores = [];
    if (classId) this.handlefilterStudentbyClassId(classId);
  }

  public handlefilterStudentbyClassId(classId: String) {
    if (!classId) return;

    this.isLoadingStudents = true;
    this.errorResponse = null;
    this.studentService.filterStudentByClassId(classId).subscribe({
      next: (res: any) => {
        this.getAllStudent = res?.data ?? res?.content ?? (Array.isArray(res) ? res : []);
        this.isLoadingStudents = false;
      },
      error: (err: any) => {
        this.errorResponse = err?.error?.message || err?.message || 'Failed to load students.';
        this.isLoadingStudents = false;
      },
    });
  }
  // handleGetAllClass
  private handleGetClass() {
    this.departmentClassService.getAllClass().subscribe({
      next: (reponse: ApiResponse<ClassResponse[]>) => {
        this.classes = reponse.data || [];
      },
      error: (error) => {
        this.errorResponse = error.message;
      },
    });
  }
  // hanldegetAllSemester
  private handleGetAllSemester() {
    this.departmentClassService.getAllSemster().subscribe({
      next: (reponse) => {
        this.semesters = reponse.data;
      },
      error: (error) => {
        this.errorResponse = error.message;
      },
    });
  }
  // handleGetAllCourse
  private handleGetAllSubject() {
    this.departmentClassService.getAllSubject().subscribe({
      next: (Response) => {
        this.getAllsubject = Response.data || [];
        // console.log( this.getAllsubject )
      },
      error: (errorResponse) => {
        this.errorResponse = errorResponse.message;
      },
    });
  }
  // handleAllDepartment
  private handleGellDepartment() {
    this.departmentClassService.getAllDepartment().subscribe({
      next: (Response) => {
        this.department = Response.data || [];
      },
      error: (errorResponse) => {
        this.errorResponse = errorResponse?.error?.message || errorResponse?.message;
      },
    });
  }
  @ViewChildren('cellInput') inputs!: QueryList<ElementRef<HTMLInputElement>>;

  handleKey(event: KeyboardEvent, rowIndex: number) {
    const inputsArray = this.inputs.toArray();
    const lastIndex = inputsArray.length - 1;

    switch (event.key) {
      case 'ArrowDown':
      case 'Enter':
        event.preventDefault();
        if (inputsArray[rowIndex + 1]) {
          inputsArray[rowIndex + 1].nativeElement.focus();
        }
        break;

      case 'ArrowUp':
        event.preventDefault();
        if (inputsArray[rowIndex - 1]) {
          inputsArray[rowIndex - 1].nativeElement.focus();
        }
        break;

      case 'PageDown': {
        event.preventDefault();
        const nextIndex = Math.min(rowIndex + 10, lastIndex);
        inputsArray[nextIndex].nativeElement.focus();
        break;
      }
      case 'PageUp': {
        event.preventDefault();
        const prevIndex = Math.max(rowIndex - 10, 0);
        inputsArray[prevIndex].nativeElement.focus();
        break;
      }
    }
  }
  limitValue(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.value.trim()) return;
    let value = parseInt(input.value, 10);

    if (isNaN(value)) {
      value = 0;
    }

    if (value < 0) {
      value = 0;
    }
    if (value > 100) {
      value = 100;
    }
    input.value = value.toString();
  }
  gradeClass(grade: string | null): string {
    const map: Record<string, string> = {
      A: 'badge badge-success',
      'A+': 'badge badge-success',
      B: 'badge badge-info',
      C: 'badge badge-warning',
    };
    return grade ? (map[grade] ?? 'badge') : '';
  }
  studentScores: any[] = [];

  // In component
  onScoreChange(event: Event, studentId: string): void {
    const input = event.target as HTMLInputElement;
    if (!input.value.trim()) {
      this.studentScores = this.studentScores.filter(
        (score) => score.studentId !== studentId,
      );
      return;
    }
    let value = parseInt(input.value, 10);

    if (isNaN(value) || value < 0) value = 0;
    if (value > 100) value = 100;
    input.value = value.toString(); // clamp in place

    const existing = this.studentScores.find((s) => s.studentId === studentId);
    if (existing) {
      existing.score = value;
    } else {
      this.studentScores.push({ studentId, score: value });
    }
  }

  handleSubmit() {
    const form = this.formInputClassId.value;
    if (this.formInputClassId.invalid || !this.studentScores.length) {
      this.formInputClassId.markAllAsTouched();
      Swal.fire({
        icon: 'warning',
        title: 'Complete score upload',
        text: !this.studentScores.length
          ? 'Enter at least one score before uploading.'
          : 'Select a department, class, subject, and semester first.',
      });
      return;
    }
    const payload = this.studentScores.map((s) => ({
      semesterId: form.semesterId,
      subjectId: form.subjectId,
      studentId: s.studentId,
      userId: this.currentUser,
      score: s.score,
      version: 1,
      status: true,
    }));

    this.isSubmitting = true;
    this.scoreUploadService.createScore(payload).subscribe({
      next: (Response) => {
        this.isSubmitting = false;
        this.studentScores = [];
        Swal.fire({
          icon: 'success',
          title: Response?.message || 'Score uploaded successfully',
          showConfirmButton: true,
          confirmButtonText: 'OK',
        }).then((result) => {
          if (result.isConfirmed) {
            this.router.navigate(['/list-score']);
          }
        });
      },
      error: (error) => {
        this.isSubmitting = false;
        Swal.fire({
          icon: 'error',
          title: 'Score upload failed',
          text: error?.error?.message || error?.message || 'Unable to upload scores.',
          showConfirmButton: true,
        });
      },
    });
  }
  onFileDropped(event: DragEvent) {
    /* handle CSV/XLSX parsing */
  }
  saveDraft() {
    /* save to API */
  }
  submitScores() {
    /* validate + submit */
  }

  handleNavigation(url: string) {
    this.router.navigate([url]);
  }
}
