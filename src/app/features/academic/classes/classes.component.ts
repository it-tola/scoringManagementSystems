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
import {
  ApiResponse,
  ClassResponse,
  Department,
} from 'src/app/models/department.model';
import { PageResponse } from 'src/app/models/page-response.model';

@Component({
  selector: 'app-classes',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './classes.component.html',
  styleUrl: './classes.component.scss',
})
export class ClassesComponent implements OnInit {
  classes = signal<ClassResponse[]>([]);
  departments = signal<Department[]>([]);
  pageResponse = signal<PageResponse<ClassResponse[]> | null>(null);
  searchQuery = signal('');
  departmentFilter = signal('all');
  yearFilter = signal('all');
  isLoading = signal(false);
  showCreateModal = signal(false);
  currentUserRole = '';

  currentPage = 0;
  pageSize = 10;
  formCreate: FormGroup;

  filteredClasses = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.classes().filter(
      (c) =>
        (!q ||
          c.name?.toLowerCase().includes(q) ||
          c.departmentName?.toLowerCase().includes(q) ||
          c.academicYear?.toLowerCase().includes(q)) &&
        (this.departmentFilter() === 'all' ||
          c.departmentId === this.departmentFilter()) &&
        (this.yearFilter() === 'all' || c.academicYear === this.yearFilter()),
    );
  });

  academicYears = computed(() =>
    [
      ...new Set(
        this.classes()
          .map((item) => item.academicYear)
          .filter(Boolean),
      ),
    ].sort(),
  );

  visiblePages = computed<(number | '...')[]>(() => {
    const total = this.pageResponse()?.totalPage ?? 0;
    const current = this.pageResponse()?.number ?? 0;
    if (total <= 5) {
      return Array.from({ length: total }, (_, i) => i + 1);
    }
    const pages: (number | '...')[] = [1];
    if (current > 2) pages.push('...');
    for (let i = current - 1; i <= current + 1; i++) {
      if (i > 1 && i < total) pages.push(i + 1);
    }
    if (current < total - 3) pages.push('...');
    pages.push(total);
    return pages;
  });

  constructor(
    private fb: FormBuilder,
    private departmentClassService: DepartmentClassServiceService,
  ) {
    this.formCreate = this.fb.group({
      name: ['', Validators.required],
      departmentId: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
          ),
        ],
      ],
      academicYear: ['', Validators.required],
      generation: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.currentUserRole =
      JSON.parse(localStorage.getItem('currentUser') || '{}').role || '';
    this.loadClasses();
    this.loadDepartments();
  }

  loadClasses(): void {
    this.isLoading.set(true);
    this.departmentClassService
      .getAllClassPagegination(this.currentPage, this.pageSize)
      .subscribe({
        next: (res: PageResponse<ClassResponse[]>) => {
          this.pageResponse.set(res);
          this.classes.set(res.content || []);
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
        },
      });
  }

  loadDepartments(): void {
    this.departmentClassService.getAllDepartment().subscribe({
      next: (res: ApiResponse<Department[]>) => {
        this.departments.set(res.data || []);
      },
    });
  }

  openCreateModal(): void {
    this.formCreate.reset({ departmentId: '' });
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
  }

  createClass(): void {
    if (this.formCreate.invalid) return;
    const payload = {
      ...this.formCreate.value,
      departmentId: String(
        this.formCreate.get('departmentId')?.value || '',
      ).trim(),
    };
    this.departmentClassService.createClass(payload).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          timer: 2200,
          iconColor: '#10b981',
          html: `<p style="font-size:15px;">បាន<span style="font-weight:700;color:#10b981;">បង្កើតថ្នាក់</span>ជោគជ័យ!</p>`,
          showConfirmButton: false,
        });
        this.loadClasses();
        this.closeCreateModal();
      },
      error: () => {
        Swal.fire({
          icon: 'warning',
          timer: 2200,
          iconColor: '#b91c1c',
          html: `<p style="font-size:15px;">មិនអាច<span style="font-weight:700;color:#b91c1c;">បង្កើតថ្នាក់</span>បានទេ!</p>`,
          showConfirmButton: false,
        });
      },
    });
  }

  deleteClass(id: string): void {
    Swal.fire({
      icon: 'warning',
      title: 'Delete this class?',
      text: 'This action cannot be undone.',
      showCancelButton: true,
      confirmButtonText: 'Delete class',
      confirmButtonColor: '#b94f48',
      cancelButtonText: 'Cancel',
    }).then((result) => {
      if (!result.isConfirmed) return;
      this.departmentClassService.deletedClass(id).subscribe({
        next: () => {
          if (this.classes().length === 1 && this.currentPage > 0)
            this.currentPage--;
          this.loadClasses();
          Swal.fire({
            icon: 'success',
            title: 'Class deleted',
            timer: 1400,
            showConfirmButton: false,
          });
        },
        error: (error) =>
          Swal.fire({
            icon: 'error',
            title: 'Unable to delete class',
            text: error.message || 'Please try again.',
          }),
      });
    });
  }

  changePage(page: number): void {
    const total = this.pageResponse()?.totalPage ?? 0;
    if (page < 0 || page >= total) return;
    this.currentPage = page;
    this.loadClasses();
  }
}
