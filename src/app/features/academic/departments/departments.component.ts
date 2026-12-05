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
import { ApiResponse, Department } from 'src/app/models/department.model';

@Component({
  selector: 'app-departments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule],
  templateUrl: './departments.component.html',
  styleUrl: './departments.component.scss',
})
export class DepartmentsComponent implements OnInit {
  departments = signal<Department[]>([]);
  searchQuery = signal('');
  codeFilter = signal('all');
  isLoading = signal(false);
  showCreateModal = signal(false);
  showEditModal = signal(false);
  codedDepartmentCount = computed(
    () => this.departments().filter((department) => !!department.code).length,
  );

  imagePreview: string | ArrayBuffer | null = null;
  selectedFile: File | null = null;
  currentUserRole = '';

  formCreate: FormGroup;
  editDepartment: Department = {
    name: '',
    description: '',
    thumbnail: new File([], ''),
    code: '',
    departmentId: '',
  };

  filteredDepartments = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    return this.departments().filter(
      (d) =>
        (!q ||
          d.name?.toLowerCase().includes(q) ||
          d.description?.toLowerCase().includes(q) ||
          d.code?.toLowerCase().includes(q)) &&
        (this.codeFilter() === 'all' ||
          (this.codeFilter() === 'coded' ? !!d.code : !d.code)),
    );
  });

  constructor(
    private fb: FormBuilder,
    private departmentClassService: DepartmentClassServiceService,
  ) {
    this.formCreate = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      image: [null, Validators.required],
    });
  }

  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentUserRole = user.role || '';
    this.loadDepartments();
  }

  loadDepartments(): void {
    this.isLoading.set(true);
    this.departmentClassService.getAllDepartment().subscribe({
      next: (res: ApiResponse<Department[]>) => {
        this.departments.set(res.data || []);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
      },
    });
  }

  openCreateModal(): void {
    this.formCreate.reset();
    this.imagePreview = null;
    this.selectedFile = null;
    this.showCreateModal.set(true);
  }

  closeCreateModal(): void {
    this.showCreateModal.set(false);
    this.imagePreview = null;
    this.selectedFile = null;
  }

  onCreateFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedFile = file;
    this.formCreate.get('image')?.setValue(file);
    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result);
    reader.readAsDataURL(file);
  }

  createDepartment(): void {
    if (this.formCreate.invalid) return;

    const formData = new FormData();
    formData.append('name', this.formCreate.get('name')?.value);
    formData.append('description', this.formCreate.get('description')?.value);
    const imageFile = this.formCreate.get('image')?.value;
    if (imageFile) {
      formData.append('image', imageFile);
    }

    this.departmentClassService.createDepartment(formData).subscribe({
      next: (res) => {
        Swal.fire({
          icon: 'success',
          timer: 2200,
          iconColor: '#10b981',
          html: `<p style="font-size:15px;"><span style="font-weight:700;color:#10b981;">${res.message}</span></p>`,
          showConfirmButton: false,
        });
        this.loadDepartments();
        this.closeCreateModal();
      },
      error: () => {
        Swal.fire({
          icon: 'warning',
          timer: 2200,
          iconColor: '#b91c1c',
          html: `<p style="font-size:15px;">មិនអាច<span style="font-weight:700;color:#b91c1c;">បង្កើតដេប៉ាតឺម៉ង់</span>បានទេ!</p>`,
          showConfirmButton: false,
        });
      },
    });
  }

  openEditModal(dept: any): void {
    this.editDepartment = {
      departmentId: dept.id,
      name: dept.name,
      code: dept.code,
      description: dept.description,
      thumbnail: dept.thumbnail,
    };
    this.imagePreview = dept.thumbnail;
    this.selectedFile = null;
    this.showEditModal.set(true);
  }

  closeEditModal(): void {
    this.showEditModal.set(false);
    this.imagePreview = null;
    this.selectedFile = null;
  }

  onEditFileChange(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => (this.imagePreview = reader.result);
    reader.readAsDataURL(file);
  }

  updateDepartment(): void {
    const formData = new FormData();
    formData.append('name', this.editDepartment.name);
    formData.append('code', this.editDepartment.code || '');
    formData.append('description', this.editDepartment.description);
    if (this.selectedFile) {
      formData.append('image', this.selectedFile);
    } else {
      formData.append('image', new Blob([]), '');
    }

    this.departmentClassService
      .updateDepartment(this.editDepartment.departmentId, formData)
      .subscribe({
        next: (res: any) => {
          this.loadDepartments();
          this.closeEditModal();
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
  }

  deleteDepartment(id: string): void {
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
      this.departmentClassService.deletedDepartment(id).subscribe({
        next: (res: any) => {
          this.loadDepartments();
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
