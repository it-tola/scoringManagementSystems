import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthServiceService } from '../auth/auth.service.service';
import { Observable } from 'rxjs';
import { environments } from 'src/environments/environments.dev';
import { ApiResponse } from 'src/app/models/Department.models';
import { IAttendanceStaff } from 'src/app/models/attendance-staff.model';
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

  public insertAttendanceStaff ( data: IAttendanceStaff ): Observable<ApiResponse<IAttendanceStaff>>
  {
    return this.http.post<ApiResponse<IAttendanceStaff>>(
      this.API,
      data,
      { headers: this.getHeadersWithToken() }
    );
  }
}
