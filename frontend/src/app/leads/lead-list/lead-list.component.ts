import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Lead, LeadService, LeadStatus } from '../lead.service';
import { AuthService } from '../../auth/auth.service';

@Component({
  selector: 'app-lead-list',
  templateUrl: './lead-list.component.html',
  styleUrls: ['./lead-list.component.css']
})
export class LeadListComponent implements OnInit {
  leads: Lead[] = [];
  loading = true;
  errorMessage = '';

  panelOpen = false;
  editingId: string | null = null;
  form: FormGroup;
  saving = false;

  statuses: LeadStatus[] = ['New', 'Contacted', 'Qualified', 'Won', 'Lost'];
  statusFilter: LeadStatus | 'All' = 'All';
  searchTerm = '';

  userName = '';

  constructor(
    private leadService: LeadService,
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      company: [''],
      email: ['', Validators.email],
      phone: [''],
      status: ['New', Validators.required],
      value: [0, [Validators.min(0)]],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.auth.currentUser$.subscribe((u) => (this.userName = u?.name || ''));
    this.fetchLeads();
  }

  fetchLeads(): void {
    this.loading = true;
    this.leadService.getAll().subscribe({
      next: (leads) => {
        this.leads = leads;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'Could not load leads. Please try again.';
        this.loading = false;
      }
    });
  }

  get filteredLeads(): Lead[] {
    return this.leads.filter((lead) => {
      const matchesStatus = this.statusFilter === 'All' || lead.status === this.statusFilter;
      const term = this.searchTerm.trim().toLowerCase();
      const matchesSearch =
        !term ||
        lead.name.toLowerCase().includes(term) ||
        (lead.company || '').toLowerCase().includes(term);
      return matchesStatus && matchesSearch;
    });
  }

  get pipelineValue(): number {
    return this.leads.reduce((sum, l) => sum + (l.value || 0), 0);
  }

  get wonCount(): number {
    return this.leads.filter((l) => l.status === 'Won').length;
  }

  openCreatePanel(): void {
    this.editingId = null;
    this.form.reset({ name: '', company: '', email: '', phone: '', status: 'New', value: 0, notes: '' });
    this.panelOpen = true;
  }

  openEditPanel(lead: Lead): void {
    this.editingId = lead._id || null;
    this.form.reset({
      name: lead.name,
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      status: lead.status,
      value: lead.value,
      notes: lead.notes
    });
    this.panelOpen = true;
  }

  closePanel(): void {
    this.panelOpen = false;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    const payload: Lead = this.form.value;

    const request$ = this.editingId
      ? this.leadService.update(this.editingId, payload)
      : this.leadService.create(payload);

    request$.subscribe({
      next: () => {
        this.saving = false;
        this.panelOpen = false;
        this.fetchLeads();
      },
      error: () => {
        this.saving = false;
        this.errorMessage = 'Could not save this lead. Please check the fields and try again.';
      }
    });
  }

  remove(lead: Lead): void {
    if (!lead._id) return;
    const confirmed = confirm(`Delete "${lead.name}"? This cannot be undone.`);
    if (!confirmed) return;

    this.leadService.delete(lead._id).subscribe({
      next: () => this.fetchLeads(),
      error: () => (this.errorMessage = 'Could not delete this lead. Please try again.')
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/login']);
  }

  statusClass(status: LeadStatus): string {
    return 'status-badge status-' + status.toLowerCase();
  }
}
