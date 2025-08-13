import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { PdfStateService } from '../../services/pdf-state.service';

@Component({
  selector: 'app-upload',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './upload.component.html',
  styleUrl: './upload.component.scss'
})
export class UploadComponent {
  isDragOver = false;
  selectedFile: File | null = null;

  constructor(private router: Router, private pdfState: PdfStateService) {}

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;

    console.log('File dropped');
    const files = event.dataTransfer?.files;
    console.log('Dropped files:', files);

    if (files && files.length > 0) {
      const file = files[0];
      console.log('First file:', file.name, 'Type:', file.type, 'Size:', file.size);
      if (file.type === 'application/pdf') {
        console.log('Valid PDF file, proceeding with upload');
        this.selectedFile = file;
        this.uploadFile(file);
      } else {
        console.error('Invalid file type:', file.type);
      }
    }
  }

  onFileSelected(event: any) {
    console.log('File selected via input');
    const file = event.target.files[0];
    console.log('Selected file:', file?.name, 'Type:', file?.type, 'Size:', file?.size);

    if (file && file.type === 'application/pdf') {
      console.log('Valid PDF file selected, proceeding with upload');
      this.selectedFile = file;
      this.uploadFile(file);
    } else {
      console.error('Invalid file or file type');
    }
  }

  uploadFile(file: File) {
    console.log('uploadFile called with:', file.name);
    // Keep file in memory for the chat page
    this.pdfState.file = file;
    console.log('File stored in pdfState service');
    console.log('Navigating to chat page...');
    this.router.navigate(['/chat']);
  }

  triggerFileInput() {
    const fileInput = document.getElementById('fileInput') as HTMLInputElement;
    fileInput.click();
  }
}
