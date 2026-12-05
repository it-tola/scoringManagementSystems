import {
  Component,
  OnInit,
  signal,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { User } from 'src/app/models/user.model';
import { AuthServiceService } from 'src/app/core/services/auth.service';
import Swal from 'sweetalert2';
import { FooterAdminPageComponent } from 'src/app/shared/components/footer/footer.component';
import { TokenStoragesService } from 'src/app/core/services/token-storage.service';

interface NavItem {
  icon: string;
  label: string;
  route?: string;
  active?: boolean;
  roles?: string[];
}

interface NavSection {
  title: string;
  items: NavItem[];
}

@Component({
  selector: 'app-scoring-management-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, FooterAdminPageComponent],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class ScoringManagementSystemAdminPageComponent implements OnInit {
  isLoading = true;
  User: User | null = null;
  sidebarOpen = signal(true);
  selectedClass = signal('Class 9');
  activeTab = signal('Results');
  currentRole: string = '';
  @ViewChild('myModal') myModal!: ElementRef<HTMLDialogElement>;
  constructor(
    private router: Router,
    private authService: AuthServiceService,
    private tokenStorage: TokenStoragesService,
  ) {}
  ngOnInit(): void {
    const user = JSON.parse(localStorage.getItem('currentUser') || '{}');
    this.currentRole = user.role;
    this.authService.currentUser$.subscribe((user) => {
      this.User = user;
      setTimeout(() => {
        this.isLoading = false;
      }, 100);
    });
  }
  navSections: NavSection[] = [
    {
      title: 'OVERVIEW',
      items: [
        {
          icon: 'fa-solid fa-chart-pie',
          label: 'Dashboard',
          route: '/admin',
          roles: ['ROLE_ADMIN', 'ROLE_STAFF'],
        },
      ],
    },
    {
      title: 'STUDENTS',
      items: [
        {
          icon: 'fa-solid fa-calendar-week',
          label: 'Class schedule',
          route: '/class-schedule',
          roles: ['ROLE_ADMIN', 'ROLE_TEACHER'],
        },
        {
          icon: 'fa-solid fa-user-graduate',
          label: 'Student directory',
          route: '/student-management',
          roles: ['ROLE_ADMIN', 'ROLE_STAFF'],
        },
        {
          icon: 'fa-solid fa-clipboard-check',
          label: 'Take attendance',
          route: '/students',
          roles: ['ROLE_ADMIN', 'ROLE_TEACHER'],
        },
        {
          icon: 'fa-solid fa-calendar-check',
          label: 'Student attendance',
          route: '/retrieve-attendance-student-view',
          roles: ['ROLE_ADMIN', 'ROLE_STAFF'],
        },
      ],
    },
    {
      title: 'ACADEMIC SETUP',
      items: [
        {
          icon: 'fa-solid fa-building-columns',
          label: 'Departments',
          route: '/departments',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-people-roof',
          label: 'Classes',
          route: '/classes',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-calendar-days',
          label: 'Semesters',
          route: '/semesters',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-book-open',
          label: 'Subjects',
          route: '/subjects',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-chalkboard',
          label: 'Courses',
          route: '/courses',
          roles: ['ROLE_ADMIN'],
        },
      ],
    },
    {
      title: 'ASSESSMENT',
      items: [
        {
          icon: 'fa-solid fa-file-arrow-up',
          label: 'Upload scores',
          route: '/upload-score',
          roles: ['ROLE_ADMIN', 'ROLE_STAFF'],
        },
        {
          icon: 'fa-solid fa-square-poll-vertical',
          label: 'Score overview',
          route: '/list-score',
          roles: ['ROLE_ADMIN', 'ROLE_TEACHER', 'ROLE_STAFF'],
        },
      ],
    },
    {
      title: 'OPERATIONS',
      items: [
        {
          icon: 'fa-solid fa-id-badge',
          label: 'Staff attendance',
          route: '/check-attendance',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-shield-halved',
          label: 'Roles & permissions',
          route: '/permissions',
          roles: ['ROLE_ADMIN'],
        },
        {
          icon: 'fa-solid fa-clipboard-list',
          label: 'System logs',
          route: '/system-log',
          roles: ['ROLE_ADMIN'],
        },
      ],
    },
  ];

  get filteredSections(): NavSection[] {
    return this.navSections
      .map((section) => ({
        ...section,
        items: section.items.filter(
          (item) => !item.roles || item.roles.includes(this.currentRole),
        ),
      }))
      .filter((section) => section.items.length > 0);
  }
  toggleSidebar(): void {
    this.sidebarOpen.update((v) => !v);
  }
  trackByTitle(_index: number, section: NavSection): string {
    return section.title;
  }
  trackByLabel(_index: number, item: NavItem): string {
    return item.route || item.label;
  }
  private handlelogoutAdminPage(): void {
    this.myModal.nativeElement.close();
    Swal.fire({
      icon: 'question',
      iconColor: '#b91c1c',
      showCancelButton: true,
      showConfirmButton: true,
      cancelButtonText: 'ទេ',
      confirmButtonText: 'យល់ព្រម',
      html: `
          <div class="text-lg">
            <p class="text-lg">តើអ្នកពិតជាចង់ចាកចេញពីកម្មវិធីនេះ?</p>
          </div>`,
      color: '#b91c1c',
      confirmButtonColor: '#3085d6',
      cancelButtonColor: '#d33',
    }).then((result) => {
      if (result.isConfirmed) {
        this.tokenStorage.removeToken();
        this.router.navigate(['/login']).then(() => {
          window.location.reload();
        });
      }
    });
  }
  onClickRouter(router: string) {
    this.router.navigate([router]);
  }
  isNavActive(route?: string): boolean {
    if (!route) return false;
    const currentPath = this.router.url.split('?')[0];
    return route === '/admin'
      ? currentPath === '/admin' || currentPath === '/'
      : currentPath.startsWith(route);
  }
  openModal() {
    this.myModal.nativeElement.showModal();
  }
  closeModal() {
    this.myModal.nativeElement.close();
  }
}
