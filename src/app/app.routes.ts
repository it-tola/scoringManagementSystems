import { Routes } from '@angular/router';
import { LoginGuard } from './api/guard/login.guard';
import { CustomePageNotFoundComponent } from './shared/components/custome-page-not-found/custome-page-not-found.component';
export const routes: Routes = [
    {
        path: 'signin',
        loadComponent: () =>
            import( './components/signin-page/signin-page.component' )
                .then( m => m.SigninPageComponent )
    },
    {
        path: 'forgot-password',
        loadComponent: () =>
            import( './components/forgot-password-page/forgot-password-page.component' )
                .then( m => m.ForgotPasswordPageComponent )
    },
    {
        path: 'login/attendance',
        loadComponent: () =>
            import( './components/login-attendance-page/login-attendance-page.component' )
                .then( m => m.LoginAttendancePageComponent )
    },
    {
        path: '',
        loadComponent: () =>
            import( './components/scoring-management-system-admin-page/scoring-management-system-admin-page.component' )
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
                    import( './components/admin-page/admin-page.component' )
                        .then( m => m.AdminPageComponent )
            },
            {
                path: 'signup',
                loadComponent: () =>
                    import( './components/sign-up-page/sign-up-page.component' )
                        .then( m => m.SignUpPageComponent )
            },
            {
                path: 'students',
                loadComponent: () =>
                    import( './components/students-list/students-list.component' )
                        .then( m => m.StudentsListComponent )
            },

            {
                path: 'student-management',
                loadComponent: () =>
                    import( './components/student-management/student-management.component' )
                        .then( m => m.StudentManagementComponent )
            },

            {
                path: 'retrieve-attendance-student-view',
                canActivateChild: [ LoginGuard ],
                data: { roles: [ 'ROLE_ADMIN', 'ROLE_STAFF' ] },
                loadComponent: () =>
                    import( './components/retrieve-attendance-student-view/retrieve-attendance-student-view.component' )
                        .then( m => m.RetrieveAttendanceStudentViewComponent )
            },
            {
                path: 'permissions',
                loadComponent: () =>
                    import( './components/permission-admin-page/permission-admin-page.component' )
                        .then( m => m.PermissionAdminPageComponent )
            },
            {
                path: 'upload-score',
                loadComponent: () =>
                    import( './components/upload-score-page/upload-score-page.component' )
                        .then( m => m.UploadScorePageComponent )
            },
            {
                path: 'list-score',
                loadComponent: () =>
                    import( './components/list-score-page/list-score.component' )
                        .then( m => m.ListScoreComponent )
            }, {
                path: 'class-semester',
                loadComponent: () =>
                    import( './components/class-semester-page/class-semester-page.component' )
                        .then( m => m.ClassSemesterPageComponent )
            }, {
                path: 'system-log',
                loadComponent: () =>
                    import( './components/system-log-page/system-log-page.component' )
                        .then( m => m.SystemLogPageComponent )
            }, {
                path: 'check-attendance',
                loadComponent: () =>
                    import( './components/view-attendance-page/view-attendance-page.component' )
                        .then( m => m.ViewAttendancePageComponent )
            }, {
                path: 'check-attendance/attendance-request',
                loadComponent: () =>
                    import( './components/attendance-request-page/attendance-request-page.component' )
                        .then( m => m.AttendanceRequestPageComponent )
            },
            {
                path: 'check-attendance/attendance-request/view-attendance',
                loadComponent: () =>
                    import( './components/list-view-attendane-staff/list-view-attendane-staff.component' )
                        .then( m => m.ListViewAttendaneStaffComponent )
            }
        ]
    },
    {
        path: 'attendance',
        canActivate: [ LoginGuard ],
        canActivateChild: [ LoginGuard ],
        loadComponent: () =>
            import( './components/attendance-page/attendance-page.component' )
                .then( m => m.AttendancePageComponent ),
        children: [
            {
                path: '',
                loadComponent: () =>
                    import( './components/attendance-home/attendance-home.component' )
                        .then( m => m.AttendanceHomeComponent )
            },
            {
                path: 'list-attendance-staff',
                loadComponent: () =>
                    import( './components/list-attendance-staff/list-attendance-staff.component' )
                        .then( m => m.ListAttendanceStaffComponent )
            }
        ]
    },
    {
        path: 'not-found',
        loadComponent: () =>
            import( './shared/components/custome-page-not-found/custome-page-not-found.component' )
                .then( m => m.CustomePageNotFoundComponent )
    },
    { path: '**', component: CustomePageNotFoundComponent }
];