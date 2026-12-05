import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { StudentsServiceService } from 'src/app/core/services/student.service';
import { ApiResponse, ErrorRespone } from 'src/app/models/department.model';
import { IAttendanceStudentResponse } from 'src/app/models/attendance-student.model';

@Component({
  selector: 'app-retrieve-attendance-student-view',
  imports: [CommonModule, FormsModule],
  templateUrl: './student-view.component.html',
  styleUrl: './student-view.component.css',
})
export class RetrieveAttendanceStudentViewComponent implements OnInit {
  attendanceStudent: IAttendanceStudentResponse[] = [];
  isLoading = false;
  loadError = '';
  searchQuery = '';
  classFilter = '';
  subjectFilter = '';
  statusFilter = '';
  fromDate = '';
  toDate = '';
  sortOrder = 'date-newest';
  readonly statuses = ['PRESENT', 'ABSENT', 'LATE', 'EXCUSED'];

  constructor(private studentService: StudentsServiceService) {}

  get classNames(): string[] {
    return [
      ...new Set(
        this.attendanceStudent
          .map((record) => String(record.className || ''))
          .filter(Boolean),
      ),
    ].sort();
  }

  get subjectNames(): string[] {
    return [
      ...new Set(
        this.attendanceStudent
          .map((record) => String(record.subjectName || ''))
          .filter(Boolean),
      ),
    ].sort();
  }

  get filteredRecords(): IAttendanceStudentResponse[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.attendanceStudent
      .filter((record) => {
        const studentName =
          `${record.enFirstName || ''} ${record.enLastName || ''} ${record.khFirstName || ''} ${record.khLastName || ''}`.toLowerCase();
        const haystack =
          `${studentName} ${record.fullName || ''} ${record.className || ''} ${record.subjectName || ''} ${record.student || ''}`.toLowerCase();
        const date = this.dateKey(record.createAt);
        const status = this.normalizeStatus(record.status);
        return (
          (!query || haystack.includes(query)) &&
          (!this.classFilter || record.className === this.classFilter) &&
          (!this.subjectFilter || record.subjectName === this.subjectFilter) &&
          (!this.statusFilter || status === this.statusFilter) &&
          (!this.fromDate || date >= this.fromDate) &&
          (!this.toDate || date <= this.toDate)
        );
      })
      .sort((first, second) => {
        if (this.sortOrder === 'name-asc' || this.sortOrder === 'name-desc') {
          const firstName =
            `${first.enFirstName || ''} ${first.enLastName || ''}`.trim();
          const secondName =
            `${second.enFirstName || ''} ${second.enLastName || ''}`.trim();
          return (
            (this.sortOrder === 'name-desc' ? -1 : 1) *
            firstName.localeCompare(secondName)
          );
        }
        const direction = this.sortOrder === 'date-oldest' ? 1 : -1;
        return (
          direction *
          ((Date.parse(String(first.createAt || '')) || 0) -
            (Date.parse(String(second.createAt || '')) || 0))
        );
      });
  }

  get presentCount(): number {
    return this.attendanceStudent.filter(
      (record) => this.normalizeStatus(record.status) === 'PRESENT',
    ).length;
  }
  get absentCount(): number {
    return this.attendanceStudent.filter(
      (record) => this.normalizeStatus(record.status) === 'ABSENT',
    ).length;
  }
  get attendanceRate(): number {
    return this.attendanceStudent.length
      ? Math.round((this.presentCount / this.attendanceStudent.length) * 100)
      : 0;
  }

  ngOnInit(): void {
    this.handleGetAllAttendanceStudent();
  }

  handleGetAllAttendanceStudent(): void {
    this.isLoading = true;
    this.loadError = '';
    this.studentService.retrieveAttendanceStudentView().subscribe({
      next: (res: ApiResponse<IAttendanceStudentResponse[]>) => {
        this.attendanceStudent = res.data || [];
        this.isLoading = false;
      },
      error: (err: any) => {
        this.loadError =
          err?.error?.message || err?.message || 'Attendance records could not be loaded.';
        this.attendanceStudent = [];
        this.isLoading = false;
      },
    });
  }

  clearFilters(): void {
    this.searchQuery = '';
    this.classFilter = '';
    this.subjectFilter = '';
    this.statusFilter = '';
    this.fromDate = '';
    this.toDate = '';
    this.sortOrder = 'date-newest';
  }

  normalizeStatus(value: unknown): string {
    return String(value || '')
      .trim()
      .toUpperCase();
  }

  private dateKey(value: Date | string | null | undefined): string {
    if (!value) return '';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
  }
}
