import { Component, OnInit, signal, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { User } from 'src/app/models/Users';
import { AuthServiceService } from 'src/app/api/auth/auth.service.service';
import Swal from 'sweetalert2';
import { FooterAdminPageComponent } from 'src/app/shared/components/footer-admin-page/footer-admin-page.component';
import { TokenStoragesService } from 'src/app/api/tokens/token-storages.service';

interface NavItem
{
  icon: string;
  label: string;
  route?: string;
  active?: boolean;
  roles?: string[];
}

interface NavSection
{
  title: string;
  items: NavItem[];
}

@Component( {
  selector: 'app-scoring-management-admin',
  standalone: true,
  imports: [ CommonModule, FormsModule, RouterModule, FooterAdminPageComponent ],
  templateUrl: './scoring-management-system-admin-page.component.html',
  styleUrls: [ './scoring-management-system-admin-page.component.scss' ],
} )
export class ScoringManagementSystemAdminPageComponent implements OnInit
{
  isLoading = true;
  User: User | null = null;
  sidebarOpen = signal( true );
  selectedClass = signal( 'Class 9' );
  activeTab = signal( 'Results' );
  currentRole: string = '';
  @ViewChild( 'myModal' ) myModal!: ElementRef<HTMLDialogElement>;
  constructor( private router: Router, private authService: AuthServiceService, private tokenStorage: TokenStoragesService )
  { }
  ngOnInit (): void
  {
    const user = JSON.parse( localStorage.getItem( 'currentUser' ) || '{}' );
    this.currentRole = user.role;
    this.authService.currentUser$.subscribe( user =>
    {
      this.User = user;
      setTimeout( () =>
      {
        this.isLoading = false;
      }, 100 );
    } );
  }
  navSections: NavSection[] = [
    {
      title: 'MAIN DASHBOARD',
      items: [ { icon: 'fa-solid fa-chart-bar', label: 'Dashboard', route: '/admin', active: true, roles: [ 'ROLE_ADMIN', 'ROLE_STAFF', 'ROLE_TEACHER' ] } ],
    },
    {
      title: 'ADMINISTRATION',
      items: [
        { icon: 'fa-solid fa-user-shield', label: 'Permissions Roles', route: '/permissions', roles: [ 'ROLE_ADMIN' ] },
        { icon: 'fa-solid fa-user-plus', label: 'Create Accounts', route: '/signup', roles: [ 'ROLE_ADMIN' ] },
        { icon: 'fa-solid fa-people-roof', label: 'Academic Programs', route: '/class-semester', roles: [ 'ROLE_ADMIN' ] },
<<<<<<< HEAD
        { icon: 'fa-solid fa-list-check', label: 'Student Reports', route: '/student-management', roles: [ 'ROLE_ADMIN' ] },
        { icon: 'fa-solid fa-cloud-arrow-up', label: 'Upload Scores', route: '/upload-score', roles: [ 'ROLE_ADMIN' ] },
        { icon: 'fas fa-chart-bar', label: 'Score Overview', route: '/list-score', roles: [ 'ROLE_ADMIN', 'ROLE_TEACHER', 'ROLE_STAFF' ] },
        { icon: 'fa-solid fa-list-check', label: 'Attendance', route: '/students', roles: [ 'ROLE_ADMIN', 'ROLE_TEACHER' ] },
=======
        { icon: 'fa-solid fa-list-check', label: 'Student Reports', route: '/student-management', roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
        { icon: 'fa-solid fa-cloud-arrow-up', label: 'Upload Scores', route: '/upload-score', roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
        { icon: 'fas fa-chart-bar', label: 'Score Overview', route: '/list-score', roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
        { icon: 'fa-solid fa-list-check', label: 'Attendance Students', route: '/students', roles: [ 'ROLE_ADMIN', 'ROLE_TEACHER' ] },
        { icon: 'fa-solid fa-clipboard-user', label: 'View Attendances', route: '/check-attendance', roles: [ 'ROLE_ADMIN' ] },
>>>>>>> origin
        { icon: 'fa-solid fa-clock-rotate-left', label: 'System Logs', route: '/system-log', roles: [ 'ROLE_ADMIN' ] },
      ],
    },
  ];

  get filteredSections (): NavSection[]
  {
    return this.navSections
      .map( section => ( {
        ...section,
        items: section.items.filter( item =>
          !item.roles || item.roles.includes( this.currentRole )
        )
      } ) )
      .filter( section => section.items.length > 0 );
  }
  toggleSidebar (): void
  {
    this.sidebarOpen.update( ( v ) => !v );
  }
  private handlelogoutAdminPage (): void
  {
    this.myModal.nativeElement.close();
    Swal.fire( {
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
    } )
      .then( ( result ) =>
      {
        if ( result.isConfirmed )
        {
          this.tokenStorage.removeToken();
          this.router.navigate( [ '/signin' ] ).then( () =>
          {
            window.location.reload();
          } );
        }
      } );
  }
  onClickRouter ( router: string )
  {
    this.router.navigate( [ router ] );
  }
  openModal ()
  {
    this.myModal.nativeElement.showModal();
  }
  closeModal ()
  {
    this.myModal.nativeElement.close();
  }
}
