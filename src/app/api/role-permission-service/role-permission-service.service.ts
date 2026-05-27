import { Injectable } from '@angular/core';
import { environments } from 'src/environments/environments.dev';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthServiceService } from '../auth/auth.service.service';
import { ApiResponse } from 'src/app/models/Department.models';
import { IRoleReqest } from 'src/app/models/role-request.model';
const api_extension = '/permissions';
const api_extension1 = '/roles';
@Injectable( {
  providedIn: 'root',
} )
export class RolePermissionServiceService
{
  private API = environments.api_url + api_extension;

  private API1 = environments.api_url + api_extension1;

  constructor( private httpClient: HttpClient, private authService: AuthServiceService ) { }

  private getHttpOption ()
  {
    const token = this.authService.getToken();

    return {
      headers: new HttpHeaders( {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ token }`
      } )
    };
  }
  // path set permissions 
  public createPermission ( data: any ): Observable<any>
  {
    return this.httpClient.post<any>( this.API, data, this.getHttpOption() );
  }

  public getAllPermission (): Observable<any>
  {
    return this.httpClient.get<any>( this.API, this.getHttpOption() );
  }
  public getAllRoles (): Observable<any>
  {
    return this.httpClient.get<any>( this.API1, this.getHttpOption() );
  }

  public createRole ( data: IRoleReqest ): Observable<ApiResponse<IRoleReqest[]>>
  {
    return this.httpClient.post<ApiResponse<IRoleReqest[]>>(
      this.API1,
      data, this.getHttpOption()
    )
  }

  public deletedRole ( id: String ): Observable<any>
  {
    return this.httpClient.delete<any>( `${ this.API1 }/${ id }`, this.getHttpOption() );
  }

  // public deletedRole ( id: String ): Observable<any>
  // {
  //   return this.httpClient.delete<any>( `${ this.API1 }/${ id }`, this.getHttpOption() );
  // }

}
