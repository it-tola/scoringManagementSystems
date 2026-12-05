import { Injectable } from '@angular/core';
import { environments } from 'src/environments/environments.dev';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { AuthServiceService } from './auth.service';
import { Auth } from '@angular/fire/auth';
import {
  ApiResponse,
  Department,
  ClassResponse,
} from 'src/app/models/department.model';
import { PageResponse } from 'src/app/models/page-response.model';
import { WeeklyClassScheduleItem } from 'src/app/models/class-schedule.model';
const api_extension = '/classes';
const api_extension1 = '/departments';
const api_extension2 = '/subjects';
@Injectable({
  providedIn: 'root',
})
export class DepartmentClassServiceService {
  constructor(
    private httpClient: HttpClient,
    private authService: AuthServiceService,
  ) {}

  private API = environments.api_url + api_extension;

  private API1 = environments.api_url + api_extension1;

  private API2 = environments.api_url + api_extension2;

  private getHttpOption(withToken: boolean = false) {
    let headers = new HttpHeaders();
    if (withToken) {
      const token = this.authService.getToken();
      if (token) headers = headers.set('Authorization', `Bearer ${token}`);
    }
    return { headers: headers };
  }

  public createDepartment(data: any): Observable<any> {
    return this.httpClient.post<any>(this.API1, data, this.getHttpOption(true));
  }
  public createSubjects(data: any): Observable<any> {
    return this.httpClient.post<any>(this.API2, data, this.getHttpOption(true));
  }
  // create class service
  public createClass(data: any): Observable<any> {
    return this.httpClient.post<any>(this.API, data, this.getHttpOption(true));
  }
  public createSemester(data: any): Observable<any> {
    return this.httpClient.post<any>(
      environments.api_url + '/semesters',
      data,
      this.getHttpOption(true),
    );
  }
  public getAllDepartment(): Observable<ApiResponse<Department[]>> {
    return this.httpClient.get<ApiResponse<Department[]>>(
      this.API1,
      this.getHttpOption(true),
    );
  }
  public getAllClass(): Observable<ApiResponse<ClassResponse[]>> {
    return this.httpClient
      .get<any>(
        `${this.API}?page=0&size=200&sortBy=name&ascending=true`,
        this.getHttpOption(true),
      )
      .pipe(
        map((res: any) => ({
          ...res,
          data: res?.data ?? res?.content ?? [],
        })),
      );
  }

  public getAllClassPagegination(
    page: number,
    size: number,
  ): Observable<PageResponse<ClassResponse[]>> {
    return this.httpClient.get<PageResponse<ClassResponse[]>>(
      `${this.API}?page=${page}&size=${size}&sortBy=name&ascending=true`,
      this.getHttpOption(true),
    );
  }

  public getAllSemster(): Observable<any> {
    return this.httpClient.get<any>(
      environments.api_url + '/semesters',
      this.getHttpOption(true),
    );
  }
  // get all course
  public getAllCourse(): Observable<any> {
    return this.httpClient.get<any>(
      environments.api_url + '/courses',
      this.getHttpOption(true),
    );
  }

  public getWeeklySchedule(
    startDate: string,
    endDate: string,
  ): Observable<ApiResponse<WeeklyClassScheduleItem[]>> {
    return this.httpClient.get<ApiResponse<WeeklyClassScheduleItem[]>>(
      `${environments.api_url}/class-schedules/weekly?startDate=${startDate}&endDate=${endDate}`,
      this.getHttpOption(true),
    );
  }

  public getAvailableClasses(
    date: string,
    filters: { departmentId?: string; subjectId?: string; classId?: string },
  ): Observable<ApiResponse<WeeklyClassScheduleItem[]>> {
    let params = new HttpParams().set('date', date);
    if (filters.departmentId) params = params.set('departmentId', filters.departmentId);
    if (filters.subjectId) params = params.set('subjectId', filters.subjectId);
    if (filters.classId) params = params.set('classId', filters.classId);
    return this.httpClient.get<ApiResponse<WeeklyClassScheduleItem[]>>(
      `${environments.api_url}/class-schedules/available`,
      { ...this.getHttpOption(true), params },
    );
  }
  // get all subject
  public getAllSubject(): Observable<any> {
    return this.httpClient.get<any>(this.API2, this.getHttpOption(true));
  }
  // deleted department
  public deletedDepartment(id: String): Observable<any> {
    return this.httpClient.delete<any>(
      `${this.API1}/${id}`,
      this.getHttpOption(true),
    );
  }
  // deleted class
  public deletedClass(id: String): Observable<any> {
    return this.httpClient.delete<any>(
      `${this.API}/${id}`,
      this.getHttpOption(true),
    );
  }
  // deleted semester
  public deletedSemester(id: String): Observable<any> {
    return this.httpClient.delete<any>(
      `${environments.api_url}/semesters/${id}`,
      this.getHttpOption(true),
    );
  }
  public updateDepartment(
    id: string,
    data: any,
  ): Observable<ApiResponse<Department[]>> {
    return this.httpClient.put<ApiResponse<Department[]>>(
      `${this.API1}/${id}`,
      data,
      this.getHttpOption(true),
    );
  }
}
