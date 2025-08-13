import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSliderModule } from '@angular/material/slider';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
// import { NgxExtendedPdfViewerModule } from 'ngx-extended-pdf-viewer';

@Component({
  selector: 'app-pdf-viewer',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatToolbarModule,
    MatSliderModule,
    MatInputModule,
    MatFormFieldModule,
    MatTooltipModule,
    FormsModule
  ],
  templateUrl: './pdf-viewer.component.html',
  styleUrl: './pdf-viewer.component.scss'
})
export class PdfViewerComponent implements OnInit, OnDestroy {

  constructor(private sanitizer: DomSanitizer) {}
  @Input() set pdfSrc(value: string | Uint8Array | null) {
    console.log('PdfViewerComponent - pdfSrc input changed:', value);
    if (value instanceof Uint8Array) {
      console.log('pdfSrc is Uint8Array, length:', value.length);
      // Create blob URL for iframe
      const blob = new Blob([value as any], { type: 'application/pdf' });
      this.rawBlobUrl = URL.createObjectURL(blob);
      this.pdfBlobUrl = this.sanitizer.bypassSecurityTrustResourceUrl(this.rawBlobUrl);
      console.log('Created blob URL:', this.rawBlobUrl);
    } else if (typeof value === 'string') {
      console.log('pdfSrc is string:', value);
      this.rawBlobUrl = value;
      this.pdfBlobUrl = this.sanitizer.bypassSecurityTrustResourceUrl(value);
    } else {
      console.log('pdfSrc is null/undefined');
      if (this.rawBlobUrl) {
        URL.revokeObjectURL(this.rawBlobUrl);
        this.rawBlobUrl = null;
        this.pdfBlobUrl = null;
      }
    }
    this._pdfSrc = value;
  }
  get pdfSrc(): string | Uint8Array | null {
    return this._pdfSrc;
  }
  private _pdfSrc: string | Uint8Array | null = null;

  @ViewChild('fileInput', { static: false }) fileInput?: ElementRef<HTMLInputElement>;

  // PDF viewer properties
  zoom = 1.0;
  page = 1;
  totalPages = 0;
  isLoaded = false;
  error: string | null = null;

  // Search functionality
  searchText = '';

  // File upload
  selectedFile: File | null = null;

  // Blob URL for iframe display
  pdfBlobUrl: SafeResourceUrl | null = null;
  private rawBlobUrl: string | null = null;

  ngOnInit() {
    console.log('PdfViewerComponent ngOnInit - current pdfSrc:', this.pdfSrc);
    // Don't set a default - let the component show upload state if no PDF provided
    if (!this.pdfSrc) {
      console.log('No pdfSrc provided, will show upload state');
    }
  }

  ngOnDestroy() {
    // Cleanup blob URL
    if (this.rawBlobUrl) {
      URL.revokeObjectURL(this.rawBlobUrl);
    }
  }

  onFileSelected(event: any) {
    console.log('onFileSelected called');
    const file = event.target.files[0];
    console.log('Selected file:', file);

    if (file && file.type === 'application/pdf') {
      console.log('Valid PDF file selected:', file.name, 'Size:', file.size);
      this.selectedFile = file;
      const fileReader = new FileReader();
      fileReader.onload = () => {
        console.log('File loaded, converting to Uint8Array');
        this.pdfSrc = new Uint8Array(fileReader.result as ArrayBuffer);
        console.log('pdfSrc updated, length:', this.pdfSrc.length);
        this.error = null;
      };
      fileReader.onerror = (error) => {
        console.error('FileReader error:', error);
        this.error = 'Error reading file';
      };
      fileReader.readAsArrayBuffer(file);
    } else {
      console.error('Invalid file type or no file selected');
      this.error = 'Please select a valid PDF file';
    }
  }

  onPdfLoadComplete(pdf: any) {
    console.log('PDF Load Complete event:', pdf);
    this.totalPages = pdf?.pagesCount ?? pdf?.numPages ?? 0;
    console.log('Total pages:', this.totalPages);
    this.isLoaded = true;
    this.error = null;
    console.log('PDF successfully loaded, isLoaded:', this.isLoaded);
    console.log('Current pdfSrc:', this.pdfSrc);
    console.log('Current error:', this.error);
  }

  onPdfLoadError(error: any) {
    console.error('PDF Load Error:', error);
    this.error = 'Error loading PDF: ' + (error?.message || error);
    this.isLoaded = false;
    console.log('PDF loading failed, error set to:', this.error);
  }

  // Navigation methods
  previousPage() {
    if (this.page > 1) {
      this.page--;
    }
  }

  nextPage() {
    if (this.page < this.totalPages) {
      this.page++;
    }
  }

  goToPage(pageNumber: number) {
    if (pageNumber >= 1 && pageNumber <= this.totalPages) {
      this.page = pageNumber;
    }
  }

  // Zoom methods
  zoomIn() {
    this.zoom = Math.min(this.zoom + 0.25, 3.0);
  }

  zoomOut() {
    this.zoom = Math.max(this.zoom - 0.25, 0.5);
  }

  resetZoom() {
    this.zoom = 1.0;
  }

  // Search functionality
  searchInPdf() {
    // This would be implemented with more advanced PDF.js features
    console.log('Searching for:', this.searchText);
  }

  // Download functionality
  downloadPdf() {
    if (this.selectedFile) {
      const url = URL.createObjectURL(this.selectedFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = this.selectedFile.name;
      a.click();
      URL.revokeObjectURL(url);
    }
  }

  // Trigger file input
  triggerFileInput() {
    console.log('triggerFileInput called, fileInput:', this.fileInput);
    if (this.fileInput?.nativeElement) {
      this.fileInput.nativeElement.click();
    } else {
      // Fallback: find the file input by query selector
      console.log('Using fallback method to find file input');
      const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
      if (fileInput) {
        fileInput.click();
      } else {
        console.error('No file input element found');
      }
    }
  }
}
