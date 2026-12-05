import { Component, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import Swal from 'sweetalert2';
import { GetAllStudentResponse } from 'src/app/models/student.model';
import { StudentsServiceService } from 'src/app/core/services/student.service';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { ClassResponse } from 'src/app/models/department.model';
type AttendanceStatus = 'Present' | 'Absent' | 'Late' | 'Excused';

const attendanceStatuses: AttendanceStatus[] = [
  'Present',
  'Absent',
  'Late',
  'Excused',
];
@Component({
  selector: 'app-students-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './list.component.html',
  styleUrl: './list.component.scss',
})
export class StudentsListComponent implements OnInit {
  readonly today = new Date();
  readonly attendanceStatusOptions = attendanceStatuses;
  listStudent = signal<GetAllStudentResponse[]>([]);
  classResponseId = signal<ClassResponse[]>([]);
  countTotalStudent: number = 0;
  currentUserId: string = '';
  currentClassId: string = '';
  currentSubjectId: string = '';
  currentScheduleId = '';
  sessionDate = '';
  searchQuery = '';
  genderFilter = '';
  statusFilter = '';
  sortOrder = 'name-asc';
  isSaving = false;
  hasLoadedRoster = false;
  isLoadingRoster = false;
  hasSavedAttendance = false;
  rosterError = '';
  getAllCourse: any[] = [];
  private initialStatuses = new Map<string, AttendanceStatus>();
  private initialRemarks = new Map<string, string>();
  constructor(
    private studentsService: StudentsServiceService,
    private departmentClassService: DepartmentClassServiceService,
    private route: ActivatedRoute,
  ) {}
  ngOnInit(): void {
    this.handleGetAllClass();
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentUserId = user.userId;
    this.handleGetAllCourse();
    this.sessionDate = this.toLocalDateKey(new Date());
    this.route.queryParamMap.subscribe((params) => {
      const classId = params.get('classId');
      const subjectId = params.get('subjectId');
      const sessionDate = params.get('sessionDate');
      const scheduleId = params.get('scheduleId') || '';
      this.currentScheduleId = scheduleId;
      if (sessionDate) this.sessionDate = sessionDate;

      if (scheduleId && this.sessionDate) {
        this.loadClassScheduleAttendance(scheduleId, this.sessionDate);
        return;
      }

      if (classId && classId !== this.currentClassId) {
        this.handleFilterStudentsByClassId(classId);
      }
      if (subjectId && subjectId !== this.currentSubjectId) {
        this.handleCourseChange(subjectId);
      }
    });
  }

  private loadClassScheduleAttendance(scheduleId: string, sessionDate: string): void {
    this.isLoadingRoster = true;
    this.hasLoadedRoster = false;
    this.rosterError = '';
    this.studentsService.getClassScheduleAttendance(scheduleId, sessionDate).subscribe({
      next: (res) => {
        const details = res?.data;
        if (!details) {
          this.isLoadingRoster = false;
          this.rosterError = 'No attendance session details returned.';
          return;
        }
        this.currentClassId = details.classId;
        this.currentSubjectId = details.subjectId;
        this.hasSavedAttendance = details.alreadySubmitted;

        const students = (details.students || []).map((student) => {
          const status = this.normalizeAttendanceStatus(student.status);
          return {
            ...student,
            id: student.studentId,
            status,
          } as unknown as GetAllStudentResponse;
        });

        this.listStudent.set(students);
        this.countTotalStudent = students.length;
        this.hasLoadedRoster = true;
        this.isLoadingRoster = false;

        this.attendanceList = students.map((s: any) => ({
          studentId: String(s.studentId || s.id),
          subjectId: details.subjectId,
          status: s.status,
          remarks: String(s.remarks || ''),
        }));
        this.initialStatuses = new Map(
          this.attendanceList.map((item) => [item.studentId, item.status]),
        );
        this.initialRemarks = new Map(this.attendanceList.map((item) => [item.studentId, item.remarks]));
      },
      error: (err) => {
        this.isLoadingRoster = false;
        this.hasLoadedRoster = false;
        this.rosterError =
          err?.error?.message || err?.message || 'Failed to load class schedule attendance.';
      },
    });
  }

  get sessionDateValue(): Date {
    return new Date(`${this.sessionDate}T12:00:00`);
  }

  private toLocalDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  attendanceList: any[] = [];
  get filteredStudents(): GetAllStudentResponse[] {
    const query = this.searchQuery.trim().toLowerCase();
    const students = this.listStudent().filter((student) => {
      const name =
        `${student.enFirstName || ''} ${student.enLastName || ''} ${student.khFirstName || ''} ${student.khLastName || ''}`.toLowerCase();
      const matchesQuery =
        !query ||
        name.includes(query) ||
        String(student.studentCode || '')
          .toLowerCase()
          .includes(query);
      const status = this.attendanceList.find(
        (item) => item.studentId === String(student.studentId),
      )?.status;
      return (
        matchesQuery &&
        (!this.genderFilter || student.gender === this.genderFilter) &&
        (!this.statusFilter || status === this.statusFilter)
      );
    });

    return students.sort((first, second) => {
      const firstName =
        `${first.enFirstName || ''} ${first.enLastName || ''}`.trim();
      const secondName =
        `${second.enFirstName || ''} ${second.enLastName || ''}`.trim();
      if (this.sortOrder === 'name-desc')
        return secondName.localeCompare(firstName);
      if (this.sortOrder === 'code-asc')
        return String(first.studentCode || '').localeCompare(
          String(second.studentCode || ''),
        );
      return firstName.localeCompare(secondName);
    });
  }

  get countPresent(): number {
    return this.attendanceList.filter((item) => item.status === 'Present')
      .length;
  }
  get countNotPresent(): number {
    return this.countAbsent + this.countLate + this.countExcused;
  }
  get countAbsent(): number {
    return this.attendanceList.filter((item) => item.status === 'Absent')
      .length;
  }
  get countLate(): number {
    return this.attendanceList.filter((item) => item.status === 'Late').length;
  }
  get countExcused(): number {
    return this.attendanceList.filter((item) => item.status === 'Excused')
      .length;
  }
  get attendanceRate(): number {
    return this.countTotalStudent
      ? Math.round((this.countPresent / this.countTotalStudent) * 100)
      : 0;
  }
  get hasUnsavedChanges(): boolean {
    return (
      this.attendanceList.length > 0 &&
      (!this.hasSavedAttendance ||
        this.attendanceList.some(
          (item) => this.initialStatuses.get(item.studentId) !== item.status
            || (this.initialRemarks.get(item.studentId) || '') !== (item.remarks || ''),
        ))
    );
  }
  get selectedClassName(): string {
    return (
      this.classResponseId().find(
        (item) => String(item.id) === this.currentClassId,
      )?.name || ''
    );
  }
  get selectedCourseName(): string {
    return (
      this.getAllCourse.find(
        (course) => String(course.subjectId) === this.currentSubjectId,
      )?.subjectName || ''
    );
  }

  updateStatus(student: any, newStatus: AttendanceStatus) {
    const id = String(student.studentId);
    student.status = newStatus;
    this.attendanceList = this.attendanceList.map((item) =>
      item.studentId === id ? { ...item, status: newStatus } : item,
    );
  }

  attendanceRemarks(student: any): string {
    return String(this.attendanceList.find((item) => item.studentId === String(student.studentId || student.id))?.remarks || '');
  }

  updateAttendanceRemarks(student: any, remarks: string): void {
    const id = String(student.studentId || student.id);
    this.attendanceList = this.attendanceList.map((item) =>
      item.studentId === id ? { ...item, remarks } : item,
    );
  }

  isStatusSelected(student: any, status: AttendanceStatus): boolean {
    return (
      this.attendanceList.find(
        (item) => item.studentId === String(student.studentId),
      )?.status === status
    );
  }

  setFilteredStudentsStatus(status: AttendanceStatus): void {
    this.listStudent().forEach((student) =>
      this.updateStatus(student, status),
    );
  }

  clearRosterFilters(): void {
    this.searchQuery = '';
    this.genderFilter = '';
    this.statusFilter = '';
    this.sortOrder = 'name-asc';
  }

  revertAttendanceChanges(): void {
    this.attendanceList = this.attendanceList.map((item) => ({
      ...item,
      status: this.initialStatuses.get(item.studentId) || 'Present',
      remarks: this.initialRemarks.get(item.studentId) || '',
    }));
    this.syncRosterStatuses();
  }

  private syncRosterStatuses(): void {
    this.listStudent.update((students) =>
      students.map((student) => ({
        ...student,
        status:
          this.attendanceList.find(
            (item) => item.studentId === String(student.studentId),
          )?.status || 'Present',
      })),
    );
  }

  private handleGetAllClass() {
    this.departmentClassService.getAllClass().subscribe({
      next: (res) => {
        this.classResponseId.set(res.data);
      },
      error: (err) => {
        console.error(err);
      },
    });
  }

  private handleGetAllCourse() {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentUserId = user.userId;
    this.departmentClassService.getAllCourse().subscribe({
      next: (res: any) => {
        this.getAllCourse = res.content.filter(
          (course: any) => course.instructorId === this.currentUserId,
        );
      },
      error: (err: any) => {
        console.error(err);
      },
    });
  }
  handleFilterStudentsByClassId(classId: string) {
    if (this.currentClassId !== classId) {
      this.currentSubjectId = '';
      this.hasSavedAttendance = false;
    }
    this.currentClassId = classId;
    this.hasLoadedRoster = false;
    this.isLoadingRoster = Boolean(classId);
    this.rosterError = '';
    this.attendanceList = [];
    this.initialStatuses.clear();
    this.listStudent.set([]);
    if (!classId) {
      this.countTotalStudent = 0;
      return;
    }

    this.studentsService.filterStudentByClassId(classId).subscribe({
      next: (res: any) => {
        const rawStudents = res?.data ?? res?.content ?? (Array.isArray(res) ? res : []);
        const students = rawStudents.map((student: any) => {
          const status = this.normalizeAttendanceStatus(student.status);
          return { ...student, status };
        });

        this.listStudent.set(students);
        this.countTotalStudent = students.length;
        this.hasLoadedRoster = true;
        this.isLoadingRoster = false;

        this.attendanceList = students.map((s: any) => ({
          studentId: s.studentId || s.id,
          subjectId: s.subjectId,
          status: s.status,
          remarks: String(s.remarks || ''),
        }));
        this.initialStatuses = new Map(
          this.attendanceList.map((item) => [item.studentId, item.status]),
        );
        this.initialRemarks = new Map(this.attendanceList.map((item) => [item.studentId, item.remarks]));
      },
      error: (err) => {
        this.hasLoadedRoster = false;
        this.isLoadingRoster = false;
        this.rosterError =
          err.message || 'Please try selecting the class again.';
      },
    });
  }

  private normalizeAttendanceStatus(value: unknown): AttendanceStatus {
    const normalized = String(value || '')
      .trim()
      .toLowerCase();
    return (
      attendanceStatuses.find(
        (status) => status.toLowerCase() === normalized,
      ) || 'Present'
    );
  }

  handleCourseChange(subjectId: string) {
    if (this.currentSubjectId !== subjectId) this.hasSavedAttendance = false;
    this.currentSubjectId = subjectId;
    // Update existing attendance list subjects
    this.attendanceList = this.attendanceList.map((item) => ({
      ...item,
      subjectId: subjectId,
    }));
  }

  handleSaveStudentAttendance() {
    if (!this.currentClassId || !this.currentSubjectId) {
      Swal.fire({
        icon: 'warning',
        title: 'Missing Selection',
        text: 'Please select both a class and a course before saving.',
      });
      return;
    }

    if (!this.attendanceList.length) {
      Swal.fire({
        icon: 'info',
        title: 'No students to save',
        text: 'Select a class with enrolled students first.',
      });
      return;
    }

    const sessionPayload = {
      scheduleId: this.currentScheduleId || undefined,
      classId: this.currentClassId,
      subjectId: this.currentSubjectId,
      sessionDate: this.sessionDate,
      instructorId: this.currentUserId || undefined,
      records: this.attendanceList.map((item) => ({
        studentId: String(item.studentId),
        status: String(item.status).toUpperCase() as 'PRESENT' | 'ABSENT' | 'LATE' | 'EXCUSED',
        remarks: String(item.remarks || '').trim() || undefined,
      })),
    };

    this.isSaving = true;
    this.studentsService.saveSessionAttendance(sessionPayload).subscribe({
      next: (res) => {
        this.initialStatuses = new Map(
          this.attendanceList.map((item) => [item.studentId, item.status]),
        );
        this.initialRemarks = new Map(this.attendanceList.map((item) => [item.studentId, item.remarks]));
        this.hasSavedAttendance = true;
        Swal.fire({
          icon: 'success',
          title: 'Attendance saved',
          text:
            res?.message ||
            `${this.attendanceList.length} student records saved.`,
          showConfirmButton: false,
          timer: 1500,
        });
        this.isSaving = false;
      },
      error: (err) => {
        this.isSaving = false;
        Swal.fire({
          icon: 'error',
          title: 'Failed to save attendance',
          text:
            err?.error?.message ||
            err?.message ||
            'Your changes are still on this screen. Try saving again.',
        });
      },
    });
  }
}
