import { Routes } from '@angular/router';
import { LoginGuard } from './core/guards/auth.guard';
import { CustomePageNotFoundComponent } from './shared/components/not-found/not-found.component';
export const routes: Routes = [
    {
        path: 'signup',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'login',
        loadComponent: () =>
            import( './features/auth/login/login.component' )
                .then( m => m.LoginPageComponent )
    },
    {
        path: 'signin',
        redirectTo: 'login',
        pathMatch: 'full'
    },
    {
        path: 'forgot-password',
        loadComponent: () =>
            import( './features/auth/forgot-password/forgot-password.component' )
                .then( m => m.ForgotPasswordPageComponent )
    },
    {
        path: 'login/attendance',
        loadComponent: () =>
            import( './features/auth/login-attendance/login-attendance.component' )
                .then( m => m.LoginAttendancePageComponent )
    },
    {
        path: '',
        loadComponent: () =>
            import( './features/admin/layout/layout.component' )
                .then( m => m.ScoringManagementSystemAdminPageComponent ),
        canActivate: [ LoginGuard ],
        canActivateChild: [ LoginGuard ],
        children: [
            { path: '', redirectTo: 'admin', pathMatch: 'full' },

            {
                path: 'admin',
                canActivateChild: [ LoginGuard ],
                data: { roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
                loadComponent: () =>
                    import( './features/admin/dashboard/dashboard.component' )
                        .then( m => m.AdminPageComponent )
            },
            {
                path: 'students',
                loadComponent: () =>
                    import( './features/students/list/list.component' )
                        .then( m => m.StudentsListComponent )
            },
            {
                path: 'class-schedule',
                loadComponent: () =>
                    import( './features/attendance/schedule/schedule.component' )
                        .then( m => m.AttendanceScheduleComponent )
            },

            {
                path: 'student-management',
                loadComponent: () =>
                    import( './features/students/management/management.component' )
                        .then( m => m.StudentManagementComponent )
            },

            {
                path: 'retrieve-attendance-student-view',
                canActivateChild: [ LoginGuard ],
                data: { roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
                loadComponent: () =>
                    import( './features/attendance/student-view/student-view.component' )
                        .then( m => m.RetrieveAttendanceStudentViewComponent )
            },
            {
                path: 'permissions',
                loadComponent: () =>
                    import( './features/admin/permissions/permissions.component' )
                        .then( m => m.PermissionAdminPageComponent )
            },
            {
                path: 'upload-score',
                loadComponent: () =>
                    import( './features/scores/upload/upload.component' )
                        .then( m => m.UploadScorePageComponent )
            },
            {
                path: 'list-score',
                loadComponent: () =>
                    import( './features/scores/list/list.component' )
                        .then( m => m.ListScoreComponent )
            }, {
                path: 'departments',
                loadComponent: () =>
                    import( './features/academic/departments/departments.component' )
                        .then( m => m.DepartmentsComponent )
            }, {
                path: 'classes',
                loadComponent: () =>
                    import( './features/academic/classes/classes.component' )
                        .then( m => m.ClassesComponent )
            }, {
                path: 'semesters',
                loadComponent: () =>
                    import( './features/academic/semesters/semesters.component' )
                        .then( m => m.SemestersComponent )
            }, {
                path: 'subjects',
                loadComponent: () =>
                    import( './features/academic/subjects/subjects.component' )
                        .then( m => m.SubjectsComponent )
            }, {
                path: 'courses',
                loadComponent: () =>
                    import( './features/academic/courses/courses.component' )
                        .then( m => m.CoursesComponent )
            }, {
                path: 'system-log',
                loadComponent: () =>
                    import( './features/admin/system-log/system-log.component' )
                        .then( m => m.SystemLogPageComponent )
            }, {
                path: 'check-attendance',
                loadComponent: () =>
                    import( './features/attendance/view/view.component' )
                        .then( m => m.ViewAttendancePageComponent )
            }, {
                path: 'check-attendance/attendance-request',
                loadComponent: () =>
                    import( './features/attendance/request/request.component' )
                        .then( m => m.AttendanceRequestPageComponent )
            },
            {
                path: 'check-attendance/attendance-request/view-attendance',
                loadComponent: () =>
                    import( './features/attendance/staff-view/staff-view.component' )
                        .then( m => m.ListViewAttendaneStaffComponent )
            }
        ]
    },
    {
        path: 'attendance',
        canActivate: [ LoginGuard ],
        canActivateChild: [ LoginGuard ],
        loadComponent: () =>
            import( './features/attendance/layout/layout.component' )
                .then( m => m.AttendancePageComponent ),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import( './features/attendance/home/home.component' )
                        .then( m => m.AttendanceHomeComponent )
            },
            {
                path: 'list-attendance-staff',
                loadComponent: () =>
                    import( './features/attendance/staff-list/staff-list.component' )
                        .then( m => m.ListAttendanceStaffComponent )
            }
        ]
    },
    {
        path: 'not-found',
        loadComponent: () =>
            import( './shared/components/not-found/not-found.component' )
                .then( m => m.CustomePageNotFoundComponent )
    },
    { path: '**', component: CustomePageNotFoundComponent }
];
