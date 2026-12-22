
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class Pnl {
  private readonly apiUrl = 'https://localhost:7087/api/PnL';

  constructor(private http: HttpClient) {}

  getValidatedRecords(pageNumber:number,pageSize:number ): Observable<any> {
     return this.http.get<any>(
    `${this.apiUrl}/valid-records?pageNumber=${pageNumber}&pageSize=${pageSize}`
  );
  }

  getExcludedRecords(pageNumber: number, pageSize: number): Observable<any> {
  return this.http.get<any>(
    `${this.apiUrl}/excluded-records?pageNumber=${pageNumber}&pageSize=${pageSize}`
  );
}

  getSummary(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/summary`);
  }

  uploadCsv(file: File): Observable<any> {
  const formData = new FormData();
  formData.append('file', file);

  return this.http.post(`${this.apiUrl}/start-of-day-feed`, formData);
}

downloadPnLReport(reportType: string): Observable<Blob> {
  return this.http.get(
    `${this.apiUrl}/download-report?reportType=${reportType}`,
    { responseType: 'blob' }
  );
}
}
