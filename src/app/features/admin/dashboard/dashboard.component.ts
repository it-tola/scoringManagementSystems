import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { StudentsServiceService } from 'src/app/core/services/student.service';
import { ListScoreServiceService } from 'src/app/core/services/list-score.service';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import {
  ApiResponse,
  ErrorRespone,
  PerformanceBar,
  ClassResponse,
} from 'src/app/models/department.model';
import { StudentScoreResponse } from 'src/app/models/student-score-report.model';
import { WeeklyClassScheduleItem } from 'src/app/models/class-schedule.model';

interface CourseScheduleEntry {
  id?: string;
  scheduleId?: string;
  dayOfWeek?: string;
  day?: string;
  startTime?: string;
  endTime?: string;
  room?: string;
  classId?: string;
  className?: string;
}

interface ScheduledCourse {
  id?: string;
  courseId?: string;
  name?: string;
  subjectId?: string;
  subjectName?: string;
  instructorId?: string;
  instructorName?: string;
  classId?: string;
  className?: string;
  startAt?: string;
  endAt?: string;
  semesterName?: string;
  schedules?: CourseScheduleEntry[];
}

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
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
})
export class AdminPageComponent implements OnInit {
  getAllStudent: any[] = [];
  countStudent: number = 0;
  errorResponse: any = [];
  meanScore: number = 0;
  meanScoreFail: number = 0;
  meanScorePass: number = 0;
  selectedClassId: string = '';
  scheduleWeekOffset = signal(0);
  scheduleError = '';
  performance: PerformanceBar[] = [];
  studentsList: StudentScoreResponse[] = [];
  class: ClassResponse[] = [];
  weeklyScheduleItems: WeeklyClassScheduleItem[] = [];
  scheduleLoading = false;
  topStudents: any[] = [];
  today = new Date();
  readonly weekDayNames = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ];
  constructor(
    private studentService: StudentsServiceService,
    private listScoreService: ListScoreServiceService,
    private departmentClassService: DepartmentClassServiceService,
  ) {}
  ngOnInit(): void {
    this.handleGetAllStudent();
    this.handleStudentScoreReport();
    this.handleGetAllClass();
    this.loadWeeklySchedule();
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

  get weekStart(): Date {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    const mondayOffset = (date.getDay() + 6) % 7;
    date.setDate(date.getDate() - mondayOffset + this.scheduleWeekOffset() * 7);
    return date;
  }

  get weekDays(): {
    name: string;
    date: Date;
    dateKey: string;
    isToday: boolean;
    isWeekend: boolean;
    sessions: WeeklyClassScheduleItem[];
  }[] {
    return this.weekDayNames.map((name, index) => {
      const date = new Date(this.weekStart);
      date.setDate(date.getDate() + index);
      const dateKey = this.toDateKey(date);
      const isWeekend = index > 4;
      const sessions = isWeekend
        ? []
        : this.weeklyScheduleItems
            .filter((item) => item.sessionDate === dateKey)
            .sort((first, second) =>
              String(first.startTime || '').localeCompare(
                String(second.startTime || ''),
              ),
            );
      return {
        name,
        date,
        dateKey,
        isToday: dateKey === this.toDateKey(new Date()),
        isWeekend,
        sessions,
      };
    });
  }

  get weekRangeLabel(): string {
    const lastDay = new Date(this.weekStart);
    lastDay.setDate(lastDay.getDate() + 6);
    const format = new Intl.DateTimeFormat(undefined, {
      month: 'short',
      day: 'numeric',
    });
    const first = format.format(this.weekStart);
    const last = format.format(lastDay);
    return `${first} – ${last}, ${lastDay.getFullYear()}`;
  }

  changeScheduleWeek(offset: number): void {
    this.scheduleWeekOffset.update((current) => current + offset);
    this.loadWeeklySchedule();
  }

  goToCurrentWeek(): void {
    this.scheduleWeekOffset.set(0);
    this.loadWeeklySchedule();
  }

  canTakeAttendance(item: WeeklyClassScheduleItem): boolean {
    return Boolean(item.scheduleId && item.classId && item.subjectId);
  }

  attendanceParams(item: WeeklyClassScheduleItem): Record<string, string> {
    return {
      scheduleId: item.scheduleId,
      sessionDate: item.sessionDate,
      classId: item.classId || '',
      subjectId: item.subjectId,
    };
  }

  formatTime(time?: string): string {
    if (!time) return 'Time not set';
    const [hourText, minuteText] = time.split(':');
    const hour = Number(hourText);
    if (!Number.isFinite(hour) || !minuteText) return time;
    const period = hour >= 12 ? 'PM' : 'AM';
    return `${hour % 12 || 12}:${minuteText.slice(0, 2)} ${period}`;
  }

  durationLabel(item: WeeklyClassScheduleItem): string {
    const minutes = item.durationMinutes;
    if (!minutes || minutes <= 0) return 'Duration unavailable';
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;
    return [
      hours ? `${hours} Hour${hours === 1 ? '' : 's'}` : '',
      remainder ? `${remainder} Min` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }

  sessionStatus(item: WeeklyClassScheduleItem): string {
    return item.attendanceStatus || 'Not Started';
  }

  private normalizeDay(day?: string): string {
    return String(day || '')
      .trim()
      .toLowerCase();
  }

  private toDateKey(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private courseRunsOnDate(course: ScheduledCourse, dateKey: string): boolean {
    const start = course.startAt?.slice(0, 10);
    const end = course.endAt?.slice(0, 10);
    return (!start || dateKey >= start) && (!end || dateKey <= end);
  }

  private timeMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map(Number);
    return (hours || 0) * 60 + (minutes || 0);
  }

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
  private loadWeeklySchedule() {
    const startDateKey = this.toDateKey(this.weekStart);
    const endDate = new Date(this.weekStart);
    endDate.setDate(endDate.getDate() + 6);
    const endDateKey = this.toDateKey(endDate);

    this.scheduleLoading = true;
    this.scheduleError = '';
    this.departmentClassService.getWeeklySchedule(startDateKey, endDateKey).subscribe({
      next: (res) => {
        this.weeklyScheduleItems = res?.data || [];
        this.scheduleError = '';
        this.scheduleLoading = false;
      },
      error: (error) => {
        this.scheduleError =
          error?.error?.message || error?.message || 'Weekly schedule could not be loaded.';
        this.scheduleLoading = false;
      },
    });
  }
}
