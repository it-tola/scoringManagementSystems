import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthServiceService } from '../auth/auth.service.service';
import { Observable } from 'rxjs';
import { environments } from 'src/environments/environments.dev';
import { ApiResponse } from 'src/app/models/Department.models';
import { IAttendanceStaffTimeWrok, IAttendanceResponse, IAttendanceStaffRequest, AdminApprovedAttendanceRequest, iAttendanceStaffResponse, IAttendanceApprovedResponse } from 'src/app/models/attendance-staff.model';
const api_exstension = '/attendance'
@Injectable( {
  providedIn: 'root',
} )
export class AttendanceStaffServiceService
{
  private API = environments.api_url + api_exstension;
  constructor( private authService: AuthServiceService, private http: HttpClient ) { }
  headers: HttpHeaders = new HttpHeaders( { 'Content-Type': 'application/json' } )
  getHeadersWithToken (): HttpHeaders
  {
    const token = this.authService.getToken();
    if ( token )
    {
      return this.headers.set( 'Authorization', `Bearer ${ token }` );
    }
    return this.headers;
  }

  public insertAttendanceStaff ( data: IAttendanceStaffTimeWrok ): Observable<ApiResponse<IAttendanceStaffTimeWrok>>
  {
    return this.http.post<ApiResponse<IAttendanceStaffTimeWrok>>(
      this.API,
      data,
      { headers: this.getHeadersWithToken() }
    );
  }

  public retrieveAttendance (): Observable<ApiResponse<IAttendanceResponse[]>>
  {
    return this.http.get<ApiResponse<IAttendanceResponse[]>>(
      `${ this.API }/admin/view/attendance`,
      { headers: this.getHeadersWithToken() }
    );
  }

  public requestAttendance ( data: IAttendanceStaffRequest ): Observable<ApiResponse<IAttendanceStaffRequest[]>>
  {
    return this.http.post<ApiResponse<IAttendanceStaffRequest[]>>(
      `${ this.API }/staff/attendance/request`,
      data,
      { headers: this.getHeadersWithToken() }
    );
  }

  public AdminApproveAttendanceRequest ( id: String | null, data: AdminApprovedAttendanceRequest ): Observable<ApiResponse<AdminApprovedAttendanceRequest[]>>
  {
    return this.http.put<ApiResponse<AdminApprovedAttendanceRequest[]>>(
      `${ this.API }/admin/approve/attendance/${ id }`,
      data,
      { headers: this.getHeadersWithToken() }
    );
  }

  public retrieveserReqestAttendance (): Observable<ApiResponse<iAttendanceStaffResponse[]>>
  {
    return this.http.get<ApiResponse<iAttendanceStaffResponse[]>>(
      `${ this.API }/admin/view/attendance/reqest`,
      { headers: this.getHeadersWithToken() }
    )
  }

  public retrieveAttendanceApproved (): Observable<ApiResponse<IAttendanceApprovedResponse[]>>
  {
    return this.http.get<ApiResponse<IAttendanceApprovedResponse[]>>(
      `${ this.API }/getAll/attendance/request`,
      { headers: this.getHeadersWithToken() }
    )
  }
}
