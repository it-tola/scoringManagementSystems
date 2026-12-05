import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';

@Component({
  selector: 'app-semesters',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './semesters.component.html',
  styleUrl: './semesters.component.scss',
})
export class SemestersComponent implements OnInit {
  semesters = signal<any[]>([]);
  isLoading = signal(false);
  currentUserRole = '';
  showCreateForm = signal(false);
  searchQuery = signal('');
  periodFilter = signal('all');
  formCreate: FormGroup;

  filteredSemesters = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const filter = this.periodFilter();
    const today = new Date().toISOString().slice(0, 10);
    return this.semesters().filter((semester) => {
      const matchesQuery =
        !query ||
        semester.name?.toLowerCase().includes(query) ||
        semester.description?.toLowerCase().includes(query);
      const isCurrent =
        semester.startDate <= today && semester.endDate >= today;
      const isUpcoming = semester.startDate > today;
      const matchesPeriod =
        filter === 'all' ||
        (filter === 'current' && isCurrent) ||
        (filter === 'upcoming' && isUpcoming) ||
        (filter === 'past' && semester.endDate < today);
      return matchesQuery && matchesPeriod;
    });
  });

  currentSemesterCount = computed(
    () =>
      this.semesters().filter(
        (semester) => this.semesterState(semester) === 'Current',
      ).length,
  );
  upcomingSemesterCount = computed(
    () =>
      this.semesters().filter(
        (semester) => this.semesterState(semester) === 'Upcoming',
      ).length,
  );

  constructor(
    private fb: FormBuilder,
    private departmentClassService: DepartmentClassServiceService,
  ) {
    this.formCreate = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentUserRole = user.role || '';
    this.loadSemesters();
  }

  loadSemesters(): void {
    this.isLoading.set(true);
    this.departmentClassService.getAllSemster().subscribe({
      next: (res) => {
        this.semesters.set(res.data || []);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  createSemester(): void {
    if (this.formCreate.invalid) return;
    this.departmentClassService
      .createSemester(this.formCreate.value)
      .subscribe({
        next: (res) => {
          Swal.fire({
            icon: 'success',
            timer: 2200,
            iconColor: '#10b981',
            html: `<p style="font-size:15px;"><span style="font-weight:700;color:#10b981;">${res.message}</span></p>`,
            showConfirmButton: false,
          });
          this.formCreate.reset();
          this.showCreateForm.set(false);
          this.loadSemesters();
        },
        error: () => {
          Swal.fire({
            icon: 'warning',
            timer: 2200,
            iconColor: '#b91c1c',
            html: `<p style="font-size:15px;">មិនអាច<span style="font-weight:700;color:#b91c1c;">បង្កើតឆមាស</span>បានទេ!</p>`,
            showConfirmButton: false,
          });
        },
      });
  }

  resetForm(): void {
    this.formCreate.reset();
  }

  toggleCreateForm(): void {
    this.showCreateForm.update((open) => !open);
    if (!this.showCreateForm()) this.resetForm();
  }

  semesterState(semester: any): 'Current' | 'Upcoming' | 'Completed' {
    const today = new Date().toISOString().slice(0, 10);
    if (semester.startDate > today) return 'Upcoming';
    if (semester.endDate < today) return 'Completed';
    return 'Current';
  }

  deleteSemester(id: string): void {
    Swal.fire({
      icon: 'question',
      iconColor: '#ef4444',
      html: `<p style="font-size:15px;"><span style="font-weight:700;color:#ef4444;">តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ</span>?</p>`,
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#10b981',
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.departmentClassService.deletedSemester(id).subscribe({
        next: (res: any) => {
          this.loadSemesters();
          Swal.fire({
            icon: 'success',
            timer: 2200,
            iconColor: '#10b981',
            html: `<p style="font-size:15px;"><span style="font-weight:700;color:#10b981;">${res.message}</span></p>`,
            showConfirmButton: false,
          });
        },
        error: (err) => {
          Swal.fire({
            icon: 'error',
            timer: 2200,
            iconColor: '#ef4444',
            html: `<p style="font-size:15px;"><span style="font-weight:700;color:#ef4444;">${err.message}</span></p>`,
            showConfirmButton: false,
          });
        },
      });
    });
  }
}
