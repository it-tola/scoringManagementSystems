import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { ClassResponse, Department } from 'src/app/models/department.model';
import { WeeklyClassScheduleItem } from 'src/app/models/class-schedule.model';

interface SubjectOption {
  id: string;
  name: string;
  departmentId: string;
}

@Component({
  selector: 'app-attendance-schedule',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './schedule.component.html',
  styleUrl: './schedule.component.scss',
})
export class AttendanceScheduleComponent implements OnInit {
  readonly departments = signal<Department[]>([]);
  readonly subjects = signal<SubjectOption[]>([]);
  readonly classes = signal<ClassResponse[]>([]);
  readonly scheduleItems = signal<WeeklyClassScheduleItem[]>([]);
  readonly isLoading = signal(false);
  readonly isLoadingFilters = signal(false);
  readonly errorMessage = signal('');

  selectedDepartmentId = '';
  selectedSubjectId = '';
  selectedClassId = '';
  selectedDate = this.toDateKey(new Date());
  searchQuery = '';

  constructor(private readonly departmentClassService: DepartmentClassServiceService) {}

  ngOnInit(): void {
    this.loadFilterOptions();
    this.loadAvailableClasses();
  }

  get filteredSubjects(): SubjectOption[] {
    return this.subjects().filter((subject) => subject.departmentId === this.selectedDepartmentId);
  }

  get filteredClasses(): ClassResponse[] {
    return this.classes().filter((item) => item.departmentId === this.selectedDepartmentId);
  }

  get visibleScheduleItems(): WeeklyClassScheduleItem[] {
    const query = this.searchQuery.trim().toLowerCase();
    return this.scheduleItems().filter((item) =>
      !query || `${item.subjectName} ${item.courseName} ${item.className} ${item.instructorName} ${item.room}`.toLowerCase().includes(query),
    );
  }

  onDepartmentChange(value: string): void {
    this.selectedDepartmentId = value;
    this.selectedSubjectId = '';
    this.selectedClassId = '';
    this.loadAvailableClasses();
  }

  onSubjectChange(value: string): void {
    this.selectedSubjectId = value;
    this.selectedClassId = '';
    this.loadAvailableClasses();
  }

  onClassChange(value: string): void {
    this.selectedClassId = value;
    this.loadAvailableClasses();
  }

  onDateChange(value: string): void {
    this.selectedDate = value;
    if (value) this.loadAvailableClasses();
  }

  resetFilters(): void {
    this.selectedDepartmentId = '';
    this.selectedSubjectId = '';
    this.selectedClassId = '';
    this.selectedDate = this.toDateKey(new Date());
    this.searchQuery = '';
    this.loadAvailableClasses();
  }

  loadAvailableClasses(): void {
    if (!this.selectedDate) return;
    this.isLoading.set(true);
    this.errorMessage.set('');
    this.departmentClassService.getAvailableClasses(this.selectedDate, {
      departmentId: this.selectedDepartmentId || undefined,
      subjectId: this.selectedSubjectId || undefined,
      classId: this.selectedClassId || undefined,
    }).subscribe({
      next: (response) => {
        this.scheduleItems.set(response?.data || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.scheduleItems.set([]);
        this.errorMessage.set(error?.error?.message || error?.message || 'Scheduled classes could not be loaded.');
        this.isLoading.set(false);
      },
    });
  }

  attendanceParams(item: WeeklyClassScheduleItem): Record<string, string> {
    return {
      scheduleId: item.scheduleId,
      sessionDate: item.sessionDate,
      classId: item.classId || '',
      subjectId: item.subjectId,
    };
  }

  statusClass(status: string): string {
    const value = String(status || '').toLowerCase();
    if (value === 'submitted') return 'status-submitted';
    if (value === 'in progress') return 'status-progress';
    if (value === 'completed') return 'status-completed';
    return 'status-upcoming';
  }

  formatTime(value?: string): string {
    if (!value) return 'Time not set';
    const [hoursText, minutesText] = value.split(':');
    const hours = Number(hoursText);
    if (!Number.isFinite(hours) || !minutesText) return value;
    return `${hours % 12 || 12}:${minutesText.slice(0, 2)} ${hours >= 12 ? 'PM' : 'AM'}`;
  }

  private loadFilterOptions(): void {
    this.isLoadingFilters.set(true);
    let completed = 0;
    const done = () => {
      completed += 1;
      if (completed === 3) this.isLoadingFilters.set(false);
    };

    this.departmentClassService.getAllDepartment().subscribe({
      next: (response) => this.departments.set(response?.data || []),
      error: () => { this.departments.set([]); done(); },
      complete: done,
    });
    this.departmentClassService.getAllSubject().subscribe({
      next: (response: any) => {
        const rows = response?.data ?? response?.content ?? [];
        this.subjects.set(rows.map((subject: any) => ({
          id: String(subject.id || subject.subjectId),
          name: String(subject.name || subject.subjectName || ''),
          departmentId: String(subject.departmentId || ''),
        })));
      },
      error: () => { this.subjects.set([]); done(); },
      complete: done,
    });
    this.departmentClassService.getAllClass().subscribe({
      next: (response) => this.classes.set(response?.data || []),
      error: () => { this.classes.set([]); done(); },
      complete: done,
    });
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
