import { ChangeDetectorRef, Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Pnl } from '../services/pnl-api.service';
import { PnlSignalRService } from '../services/pnl-signalr.service';
import { LoginService } from '../services/login/login.service';

@Component({
  imports: [FormsModule],
  selector: 'app-root',
  styleUrl: './dashboard.css',
  templateUrl: './dashboard.html',
})
export class DashboardComponent implements OnInit {
  private pnlService = inject(Pnl);
  private pnlSignalR = inject(PnlSignalRService);
  private router = inject(Router);
  private loginService = inject(LoginService);
  private cdr = inject(ChangeDetectorRef);

  validatedRecords = signal<any[]>([]);
  excludedRecords = signal<any[]>([]);
  totalRecords = signal(0);

  sourceFilter = signal('');
  sources = computed(() =>
    [...new Set(this.validatedRecords().map(r => r.sourceSystem))]);

  excludedFilter = signal('');
  excludedSources = computed(() =>
    [...new Set(this.excludedRecords().map(r => r.sourceSystem))]);

  filterOpen = false;
  menuTop = 0;
  menuLeft = 0;

  selectedFile: File | null = null;
  uploadMessage = '';
  uploadSuccess = false;
  selectedReportType = '';

  private readonly maxRows = 1000;
  pageNumber = 1;
  pageNumber_E = 1;
  pageSize = 5;
  totalCount = 0;
  totalCount_E = 0;

  activeTab: 'Valid' | 'Excluded' = 'Valid';
  userEmail = sessionStorage.getItem('email') ?? '';
  userRole = sessionStorage.getItem('role') ?? 'Viewer';

  ngOnInit(): void {
    this.refreshDashboard();
    this.pnlSignalR
      .startConnection(() => this.refreshDashboard())
      .catch(error => console.error('SignalR connection error:', error));
  }

  // All loaded valid records that match the selected source system
  private matching(): any[] {
    const source = this.sourceFilter();
    return this.validatedRecords().filter(r => !source || r.sourceSystem === source);
  }

  filteredRecords(): any[] {
    const start = (this.pageNumber - 1) * this.pageSize;
    return this.matching().slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.ceil(this.matching().length / this.pageSize);
  }

  private matchingExcluded(): any[] {
    const source = this.excludedFilter();
    return this.excludedRecords().filter(r => !source || r.sourceSystem === source);
  }

  filteredExcluded(): any[] {
    const start = (this.pageNumber_E - 1) * this.pageSize;
    return this.matchingExcluded().slice(start, start + this.pageSize);
  }

  get totalPages_E(): number {
    return Math.ceil(this.matchingExcluded().length / this.pageSize);
  }

  private refreshDashboard(): void {
    this.loadValidatedRecords();
    this.loadExcludedRecords();
    this.loadSummary();
  }

  loadValidatedRecords(): void {
    this.pnlService.getValidatedRecords(1, this.maxRows).subscribe({
      next: (data) => {
        this.totalCount = data.totalCount;
        this.validatedRecords.set(data.pnLRecords ?? []);
        this.pageNumber = Math.min(this.pageNumber, Math.max(this.totalPages, 1));
      },
      error: (error) => console.error(error)
    });
  }

  loadExcludedRecords(): void {
    this.pnlService.getExcludedRecords(1, this.maxRows).subscribe({
      next: (data) => {
        this.totalCount_E = data.totalCount;
        this.excludedRecords.set(data.pnLRecords ?? []);
        this.pageNumber_E = Math.min(this.pageNumber_E, Math.max(this.totalPages_E, 1));
      },
      error: (error) => console.error(error)
    });
  }

  loadSummary(): void {
    this.pnlService.getSummary().subscribe({
      next: (data) => this.totalRecords.set(data.totalRecords),
      error: (error) => console.error('Summary API Error:', error)
    });
  }

  toggleFilter(event: Event): void {
    const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
    this.menuTop = box.bottom + 8;
    this.menuLeft = box.left;
    this.filterOpen = !this.filterOpen;
  }

  selectSource(source: string): void {
    this.sourceFilter.set(source);
    this.pageNumber = 1;
    this.filterOpen = false;
  }

  selectExcludedSource(source: string): void {
    this.excludedFilter.set(source);
    this.pageNumber_E = 1;
    this.filterOpen = false;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.uploadMessage = '';
    }
  }

  uploadCsv(): void {
    if (!this.selectedFile) {
      return;
    }

    this.pnlService.uploadCsv(this.selectedFile).subscribe({
      next: (response) => {
        this.uploadSuccess = true;
        this.uploadMessage = response.message;
        this.selectedFile = null;
        // this.refreshDashboard();
        this.cdr.detectChanges();

        setTimeout(() => {
          (document.getElementById('csvFile') as HTMLInputElement).value = '';
        }, 2000);
        setTimeout(() => {
          this.uploadMessage = '';
          this.cdr.detectChanges();
        }, 3000);
      },
     error: (error) => {
        this.uploadSuccess = false;
        this.uploadMessage =
        typeof error.error === 'string'
        ? error.error
         : error.error?.message || 'CSV upload failed';
        this.cdr.detectChanges();
}
    });
  }

  downloadReport(reportType: string): void {
    this.pnlService.downloadPnLReport(reportType).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${reportType}PnLReport.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => console.error('Report download failed:', error)
    });
  }

  nextPage(): void {
    if (this.pageNumber < this.totalPages) {
      this.pageNumber++;
    }
  }

  previousPage(): void {
    if (this.pageNumber > 1) {
      this.pageNumber--;
    }
  }

  nextPage_E(): void {
    if (this.pageNumber_E < this.totalPages_E) {
      this.pageNumber_E++;
    }
  }

  previousPage_E(): void {
    if (this.pageNumber_E > 1) {
      this.pageNumber_E--;
    }
  }

  logout(): void {
    this.loginService.logout().subscribe({
      next: () => this.clearAndRedirect(),
      error: () => this.clearAndRedirect()
    });
  }

  private clearAndRedirect(): void {
    sessionStorage.clear();
    this.router.navigate(['/login']);
  }
}