import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export type LeadStatus = 'New' | 'Contacted' | 'Qualified' | 'Won' | 'Lost';

export interface Lead {
  _id?: string;
  name: string;
  company?: string;
  email?: string;
  phone?: string;
  status: LeadStatus;
  value?: number;
  notes?: string;
  createdAt?: string;
}

@Injectable({ providedIn: 'root' })
export class LeadService {
  private readonly base = `${environment.apiUrl}/leads`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<Lead[]> {
    return this.http.get<Lead[]>(this.base);
  }

  getOne(id: string): Observable<Lead> {
    return this.http.get<Lead>(`${this.base}/${id}`);
  }

  create(lead: Lead): Observable<Lead> {
    return this.http.post<Lead>(this.base, lead);
  }

  update(id: string, lead: Lead): Observable<Lead> {
    return this.http.put<Lead>(`${this.base}/${id}`, lead);
  }

  delete(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.base}/${id}`);
  }
}
