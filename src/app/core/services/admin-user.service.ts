import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environments } from 'src/environments/environments.dev';

@Injectable({ providedIn: 'root' })
export class AdminUserService {
  private readonly usersUrl = `${environments.api_url}/users`;

  constructor(private readonly http: HttpClient) {}

  getAllUsers(): Observable<any> {
    return this.http.get<any>(this.usersUrl);
  }
}
