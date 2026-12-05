import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environments } from 'src/environments/environments.dev';

@Injectable({
  providedIn: 'root',
})
export class ScoreUploadServiceService {
  private readonly API = `${environments.api_url}/scores`;

  constructor(private httpClient: HttpClient) {}

  public getScoreById(id: string): Observable<any> {
    return this.httpClient.get(`${this.API}/${id}`);
  }

  public createScore(scoreDto: any): Observable<any> {
    return this.httpClient.post(this.API, scoreDto);
  }

  public updateScore(id: string, scoreDto: any): Observable<any> {
    return this.httpClient.put(`${this.API}/${id}`, scoreDto);
  }
}
