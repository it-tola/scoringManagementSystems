import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  FormArray,
  Validators,
} from '@angular/forms';
import { AdminUserService } from 'src/app/core/services/admin-user.service';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { CourseServiceService } from 'src/app/core/services/course.service';

interface SemesterOption {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
}

@Component({
  selector: 'app-course-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './course-form.component.html',
  styleUrl: './course-form.component.scss',
})
export class CourseFormComponent implements OnInit {
  @Input() initialSubjectId = '';
  days = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  formCreateCourse: FormGroup;
  getAllUser: any[] = [];
  getAllSubject: any[] = [];
  getAllSemesters: SemesterOption[] = [];
  isSubmitting = false;
  constructor(
    private fb: FormBuilder,
    private adminUserService: AdminUserService,
    private departmentClassService: DepartmentClassServiceService,
    private courseService: CourseServiceService,
  ) {
    this.formCreateCourse = this.fb.group({
      subjectId: ['', Validators.required],
      semesterId: ['', Validators.required],
      instructorId: ['', Validators.required],
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      description: ['', Validators.maxLength(100)],
      schedule: [''],
      startAt: ['', Validators.required],
      endAt: ['', Validators.required],
      schedules: this.fb.array([], Validators.minLength(1)),
    });
  }

  ngOnInit(): void {
    this.addSchedule();
    this.getAllUsers();
    this.handleGetAllSemester();
    this.handleGetAllSubjectId();
  }
  // get all users
  private getAllUsers() {
    this.adminUserService.getAllUsers().subscribe({
      next: (Response) => {
        this.getAllUser = Response.content;
      },
      error: (err) => {
        console.error(err.message);
      },
    });
  }
  // get all semester
  private handleGetAllSemester() {
    this.departmentClassService.getAllSemster().subscribe({
      next: (Response) => {
        this.getAllSemesters = Response.data || [];
        this.selectDefaultSemester();
      },
      error: (err) => {
        console.log(err);
      },
    });
  }

  onSemesterChange(): void {
    const semesterId = this.formCreateCourse.get('semesterId')?.value;
    const semester = this.getAllSemesters.find((item) => item.id === semesterId);
    if (!semester) return;

    const startControl = this.formCreateCourse.get('startAt');
    const endControl = this.formCreateCourse.get('endAt');
    if (!startControl?.dirty && semester.startDate) startControl?.setValue(semester.startDate);
    if (!endControl?.dirty && semester.endDate) endControl?.setValue(semester.endDate);
  }

  private selectDefaultSemester(): void {
    if (!this.getAllSemesters.length || this.formCreateCourse.get('semesterId')?.value) return;

    const today = this.toLocalDateInputValue(new Date());
    const currentSemester = this.getAllSemesters.find(
      (semester) => semester.startDate <= today && semester.endDate >= today,
    );
    const nextSemester = [...this.getAllSemesters]
      .filter((semester) => semester.startDate >= today)
      .sort((first, second) => first.startDate.localeCompare(second.startDate))[0];
    const semester = currentSemester || nextSemester;

    if (semester) {
      this.formCreateCourse.patchValue({ semesterId: semester.id });
      this.onSemesterChange();
    }
  }

  private toLocalDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  // get all subject id
  private handleGetAllSubjectId() {
    this.departmentClassService.getAllSubject().subscribe({
      next: (Response) => {
        this.getAllSubject = Response.data;
        if (this.initialSubjectId)
          this.formCreateCourse.patchValue({
            subjectId: this.initialSubjectId,
          });
      },
      error: (errorResponse) => {
        console.log(errorResponse);
      },
    });
  }
  // handle create course
  responseMessage: any = [];
  errorResponse: any = [];
  handleCreateCourse() {
    const invalidMeetingTime = this.schedules.controls.some((schedule) =>
      schedule.get('startTime')?.value >= schedule.get('endTime')?.value,
    );
    const invalidDateRange =
      this.formCreateCourse.get('startAt')?.value > this.formCreateCourse.get('endAt')?.value;
    if (
      invalidDateRange ||
      invalidMeetingTime ||
      this.formCreateCourse.invalid
    ) {
      this.formCreateCourse.markAllAsTouched();
      return Swal.fire({
        icon: 'warning',
        title: 'Check course details',
        text: invalidDateRange
          ? 'The end date must be on or after the start date.'
          : invalidMeetingTime
            ? 'Each meeting must end after it starts.'
            : 'Complete all required fields and add at least one meeting with a room number.',
        confirmButtonColor: '#23776b',
      });
    }
    if (this.isSubmitting) return;
    this.isSubmitting = true;
    this.courseService.createCourse(this.formCreateCourse.value).subscribe({
      next: (Response) => {
        this.isSubmitting = false;
        this.responseMessage = Response.message;
        Swal.fire({
          icon: 'success',
          title: 'Course created',
          text: this.responseMessage,
          confirmButtonText: 'Done',
          confirmButtonColor: '#23776b',
        });
        this.formCreateCourse.reset();
        this.schedules.clear();
        this.addSchedule();
        this.selectDefaultSemester();
      },
      error: (err) => {
        this.isSubmitting = false;
        const body = err?.error;
        const validationDetails = body?.error && typeof body.error === 'object'
          ? Object.values(body.error).join('\n')
          : typeof body?.error === 'string' ? body.error : null;
        this.errorResponse = validationDetails || body?.message || 'The course could not be created. Check the details and try again.';
        Swal.fire({
          icon: 'error',
          title: 'Could not create course',
          text: this.errorResponse,
          confirmButtonText: 'Review course',
          confirmButtonColor: '#23776b',
        });
      },
    });
  }
  get schedules(): FormArray {
    return this.formCreateCourse.get('schedules') as FormArray;
  }
  //  addSchedule as array
  addSchedule() {
    this.schedules.push(
      this.fb.group({
        dayOfWeek: ['Monday', Validators.required],
        startTime: ['08:00', Validators.required],
        endTime: ['09:30', Validators.required],
        room: [null, [Validators.required, Validators.min(1)]],
      }),
    );
  }
  // removeSchedule
  removeSchedule(index: number) {
    if (this.schedules.length <= 1) return;
    this.schedules.removeAt(index);
  }

  get count(): number {
    return this.schedules.length;
  }
}
