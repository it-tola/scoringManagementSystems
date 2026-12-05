import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import Swal from 'sweetalert2';
import { DepartmentClassServiceService } from 'src/app/core/services/department-class.service';
import { ApiResponse, Department } from 'src/app/models/department.model';

@Component({
  selector: 'app-subjects',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './subjects.component.html',
  styleUrl: './subjects.component.scss',
})
export class SubjectsComponent implements OnInit {
  subjects = signal<any[]>([]);
  departments = signal<Department[]>([]);
  searchQuery = signal('');
  departmentFilter = signal('all');
  isLoading = signal(false);
  showCreateModal = signal(false);

  imagePreview: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;
  formCreate: FormGroup;

  filteredSubjects = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.subjects().filter(
      (s) =>
        (!q ||
          s.name?.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q) ||
          s.departmentName?.toLowerCase().includes(q)) &&
        (this.departmentFilter() === 'all' ||
          s.departmentId === this.departmentFilter()),
    );
  });

  get departmentCount(): number {
    return new Set(
      this.subjects()
        .map((subject) => subject.departmentId)
        .filter(Boolean),
    ).size;
  }

  constructor(
    private fb: FormBuilder,
    private departmentClassService: DepartmentClassServiceService,
  ) {
    this.formCreate = this.fb.group({
      departmentId: [
        '',
        [
          Validators.required,
          Validators.pattern(
            /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
          ),
        ],
      ],
      image: [null],
      name: ['', Validators.required],
      description: ['', Validators.required],
    });
  }

  ngOnInit(): void {
    this.loadSubjects();
    this.loadDepartments();
  }

  loadSubjects(): void {
    this.isLoading.set(true);
    this.departmentClassService.getAllSubject().subscribe({
      next: (res) => {
        this.subjects.set(res.data || []);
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
    this.imagePreview = null;
    this.selectedFile = null;
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    this.imagePreview = null;
    this.selectedFile = null;
  }

  onFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedFile = file;
    this.formCreate.get('image')?.setValue(file);
    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result);
    reader.readAsDataURL(file);
  }

  createSubject(): void {
    if (this.formCreate.invalid) return;

    const formData = new FormData();
    const departmentId = String(
      this.formCreate.get('departmentId')?.value || '',
    ).trim();
    formData.append('name', this.formCreate.get('name')?.value);
    formData.append('description', this.formCreate.get('description')?.value);
    formData.append('departmentId', departmentId);
    const imageFile = this.formCreate.get('image')?.value;
    if (imageFile) {
      formData.append('image', imageFile);
    }

    this.departmentClassService.createSubjects(formData).subscribe({
      next: (res) => {
        Swal.fire({
          icon: 'success',
          timer: 2200,
          iconColor: '#10b981',
          html: `<p style="font-size:15px;"><span style="font-weight:700;color:#10b981;">${res.message}</span></p>`,
          showConfirmButton: false,
        });
        this.loadSubjects();
        this.closeCreateModal();
      },
      error: (err) => {
        Swal.fire({
          icon: 'warning',
          timer: 2200,
          iconColor: '#b91c1c',
          html: `<p style="font-size:15px;">មិនអាច<span style="font-weight:700;color:#b91c1c;">${err.message}</span></p>`,
          showConfirmButton: false,
        });
      },
    });
  }
}
