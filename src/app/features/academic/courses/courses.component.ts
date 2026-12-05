import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { CourseFormComponent } from '../course-form/course-form.component';

@Component({
  selector: 'app-courses',
  standalone: true,
  imports: [CommonModule, FormsModule, CourseFormComponent],
  templateUrl: './courses.component.html',
  styleUrl: './courses.component.scss',
})
export class CoursesComponent implements OnInit {
  courses = signal<any[]>([]);
  searchQuery = signal('');
  semesterFilter = signal('all');
  instructorFilter = signal('all');
  isLoading = signal(false);
  showCreateForm = signal(false);
  selectedCourse = signal<any | null>(null);
  selectedSubjectId = signal('');

  filteredCourses = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.courses().filter(
      (c) =>
        (!q ||
          c.name?.toLowerCase().includes(q) ||
          c.subjectName?.toLowerCase().includes(q) ||
          c.instructorName?.toLowerCase().includes(q) ||
          c.semesterName?.toLowerCase().includes(q)) &&
        (this.semesterFilter() === 'all' ||
          c.semesterName === this.semesterFilter()) &&
        (this.instructorFilter() === 'all' ||
          c.instructorName === this.instructorFilter()),
    );
  });

  semesters = computed(() =>
    [
      ...new Set(
        this.courses()
          .map((course) => course.semesterName)
          .filter(Boolean),
      ),
    ].sort(),
  );
  instructors = computed(() =>
    [
      ...new Set(
        this.courses()
          .map((course) => course.instructorName)
          .filter(Boolean),
      ),
    ].sort(),
  );

  constructor(
    private departmentClassService: DepartmentClassServiceService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    const subjectId = this.route.snapshot.queryParamMap.get('subjectId') || '';
    this.selectedSubjectId.set(subjectId);
    if (subjectId) this.showCreateForm.set(true);
    this.loadCourses();
  }

  loadCourses(): void {
    this.isLoading.set(true);
    this.departmentClassService.getAllCourse().subscribe({
      next: (res) => {
        this.courses.set(res.content || []);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  toggleCreateForm(): void {
    const next = !this.showCreateForm();
    this.showCreateForm.set(next);
    if (!next) {
      this.loadCourses();
    }
  }

  viewCourse(course: any): void {
    this.selectedCourse.set(course);
  }

  closeCourseDetails(): void {
    this.selectedCourse.set(null);
  }
}
