import { Component, signal } from '@angular/core';
import { OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RolePermissionServiceService } from 'src/app/api/role-permission-service/role-permission-service.service';
import { IRoleReqest } from 'src/app/models/role-request.model';
import { ApiResponse, ErrorRespone } from 'src/app/models/Department.models';
interface Permission
{
  label: string;
  enabled: boolean;
}

interface Module
{
  icon: string;
  title: string;
  perms: Permission[];
}

interface Role
{
  name: string;
  badge: string;
  badgeClass: string;
  desc: string;
  avatars: string[];
  modules: Module[];
}

@Component( {
  selector: 'app-permission-admin-page',
  imports: [ FormsModule, CommonModule, ReactiveFormsModule ],
  templateUrl: './permission-admin-page.component.html',
  styleUrl: './permission-admin-page.component.scss',
} )
export class PermissionAdminPageComponent implements OnInit
{
  activeTab = signal( 'ROLE' );
  tabs = [ 'ROLE', 'PERMISSION' ];
  createRoles: String[] = [ 'ROLE_TEACHER', 'ROLE_SUPERVOISOR', 'ROLE_ACCONT', 'ROLE_HR', 'ROLE_PBLICADMINISTRATOR', 'ROLE_PRICIPAL', 'ROLE_ASSISTEN',
    'ROLE_CLEANER', 'ROLE_ADMIN', 'ROLE_MANAGER', 'ROLE_DEPARTMENT_ADMIN', 'ROLE_LIBRARY_ADMIN' ];
  permissionForm!: FormGroup;
  rolesList: any[] = [];
  permissionList: any[] = [];
  ModalPermission: Boolean = false;
  currentUserRole: string = '';
  roleModal: Boolean = false
  permission: any[] = [ "READ", "WRITE", "UPDATE", "DETELE" ]
  currentUserId: String;
  constructor( private fb: FormBuilder, private router: Router, private rolePermissionService: RolePermissionServiceService )
  {
    this.permissionForm = this.fb.group( {
      name: [ '', Validators.required ],
      description: [ '', Validators.required ],
      module: [ '', Validators.required ],
    } )
  }
  ngOnInit (): void
  {
    const user = JSON.parse( localStorage.getItem( 'currentUser' ) || '{}' );
    this.currentUserId = user.userId;
    this.currentUserRole = user.role;
    this.getAllPermission();
    this.handleGetAllRoles();

  }
  roleRequest: IRoleReqest = {
    name: '',
    description: '',
    status: 'Active',
  }
  handelCreateRole ()
  {
    console.log( "Role createdAt", this.roleRequest )
    if ( !this.roleRequest )
      return;
    this.rolePermissionService.createRole( this.roleRequest ).subscribe( {
      next: ( Response: ApiResponse<IRoleReqest[]> ) =>
      {
        Swal.fire( {
          title: 'Success',
          text: Response.message,
          icon: 'success'
        } );
        this.roleModal = false;
        this.handleGetAllRoles();
      },
      error: ( error: ApiResponse<ErrorRespone[]> ) =>
      {
        Swal.fire( {
          title: 'Success',
          text: error.message,
          icon: 'success'
        } );
      }
    } )
  }
  public createPermission ()
  {
    this.rolePermissionService.createPermission( this.permissionForm.value ).subscribe( {
      next: ( res ) =>
      {
        this.permissionList = res.data;
        // this.hideModalPermission();
        this.getAllPermission();
        Swal.fire( {
          title: 'Success',
          text: 'Permission created successfully',
          icon: 'success',
          confirmButtonText: 'OK'
        } )
      },
      error: ( err ) =>
      {
        Swal.fire( {
          title: 'Error',
          text: 'Permission creation failed',
          icon: 'error',
          confirmButtonText: 'OK'
        } )
      }
    } )
  }

  public getAllPermission ()
  {
    this.rolePermissionService.getAllPermission().subscribe( {
      next: ( res ) =>
      {
        this.permissionList = res.data;
      },
      error: ( err ) =>
      {
        console.log( "err", err )
      }
    } )
  }
  getAllRoles: any[] = [];
  errorResponse: string = '';
  private handleGetAllRoles ()
  {
    this.rolePermissionService.getAllRoles().subscribe( {
      next: ( Response ) =>
      {
        this.getAllRoles = Response.data;
        // console.log( "Response data", this.getAllRoles )
      },
      error: ( error ) =>
      {
        this.errorResponse = error.message;
      }
    } )
  }

  handleDeletedRole ( id: String )
  {

    Swal.fire( {
      icon: 'question',
      iconColor: '#ef4444',
      html: `<p style="font-size:16px;"><span style="font-weight: bold;color: #ef4444;">តើអ្នកពិតជាចង់លុបទិន្នន័យនេះមែនទេ</span>?</p>`,
      showCancelButton: true,
      showConfirmButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#10b981',
    } ).then( ( result ) =>
    {

      if ( result.isConfirmed )
      {
        this.rolePermissionService.deletedRole( id ).subscribe( {
          next: ( res: any ) =>
          {
            this.handleGetAllRoles();
            Swal.fire( {
              icon: 'success',
              timer: 2500,
              iconColor: '#10b981',
              html: `<p style="font-size:16px;"><span style="font-weight: bold;color: #10b981;">${ res.message }</span>!</p>`,
              showCancelButton: false,
              showConfirmButton: false,
            } );
          },
          error: ( err ) =>
          {
            this.errorResponse = err.message;
            console.log( "Error Response", this.errorResponse )
            Swal.fire( {
              icon: 'error',
              timer: 2500,
              iconColor: '#ef4444',
              html: `<p style="font-size:16px;"><span style="font-weight: bold;color: #ef4444;">${ this.errorResponse }</span></p>`,
              showCancelButton: false,
              showConfirmButton: false,
            } );
          }
        } );
      }
    } )
  }
  viewMode: 'grid' | 'json' = 'grid';

  roles: Role[] = [
    {
      name: 'Admin',
      badge: 'Universal',
      badgeClass: 'bg-[#1a2a4a] text-[#4f9ef7]',
      desc: 'Complete system override.',
      avatars: [ 'JK', 'ML', '+4' ],
      modules: this.makeModules( {
        auth: [ true, true, true ],
        user: [ true, false, true ],
        score: [ true, true, true ],
        student: [ true, false, true ]
      } )
    },
    {
      name: 'Teacher',
      badge: 'Module-Based',
      badgeClass: 'bg-[#1a2e1a] text-[#4db06a]',
      desc: 'Classroom management.',
      avatars: [ 'SR', 'TC' ],
      modules: this.makeModules( {
        auth: [ false, false, false ],
        user: [ false, false, true ],
        score: [ true, true, false ],
        student: [ true, false, false ]
      } )
    }
  ];


  selectedRole: Role = this.roles[ 0 ];

  selectRole ( role: Role )
  {
    this.selectedRole = role;
  }

  makeModules ( opts: any ): Module[]
  {
    return [
      {
        icon: '🔒',
        title: 'Auth Module',
        perms: [
          { label: 'Grant SSH Access', enabled: opts.auth[ 0 ] },
          { label: 'Token Revocation', enabled: opts.auth[ 1 ] },
          { label: 'API Key Generation', enabled: opts.auth[ 2 ] }
        ]
      },
      {
        icon: '👤',
        title: 'User Module',
        perms: [
          { label: 'Delete Profiles', enabled: opts.user[ 0 ] },
          { label: 'Impersonate Session', enabled: opts.user[ 1 ] },
          { label: 'Modify Tier Status', enabled: opts.user[ 2 ] }
        ]
      }
    ];
  }
  handleModalRequestAttendance ()
  {
    this.roleModal = !this.roleModal;
  }
  setActiveTab ( tab: string ): void
  {
    this.activeTab.set( tab );
  }
  showModalPermission ()
  {
    this.ModalPermission = !this.ModalPermission;
  }
  // hideModalPermission ()
  // {
  //   this.ModalPermission.set( false );
  // }
  getJson (): string
  {
    const out: any = {
      role: this.selectedRole.name,
      permissions: {}
    };

    this.selectedRole.modules.forEach( mod =>
    {
      const key = mod.title.replace( ' Module', '' ).toLowerCase();
      out.permissions[ key ] = {};

      mod.perms.forEach( p =>
      {
        out.permissions[ key ][ p.label.replace( / /g, '_' ).toLowerCase() ] = p.enabled;
      } );
    } );

    return JSON.stringify( out, null, 2 );
  }
}
