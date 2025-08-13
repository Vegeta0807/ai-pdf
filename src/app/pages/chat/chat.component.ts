import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { PdfStateService } from '../../services/pdf-state.service';
import { CommonModule } from '@angular/common';
import { PdfViewerComponent } from '../../components/pdf-viewer/pdf-viewer.component';
import { ChatbotComponent } from '../../components/chatbot/chatbot.component';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [
    CommonModule,
    PdfViewerComponent,
    ChatbotComponent,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule
  ],
  templateUrl: './chat.component.html',
  styleUrl: './chat.component.scss'
})
export class ChatComponent implements OnInit, OnDestroy {
  isLeftPanelCollapsed = false;
  isRightPanelCollapsed = false;
  pdfSrc: string | Uint8Array | null = null;
  hasUserSentMessage = false;
  private fileSubscription?: any;

  constructor(
    private pdfState: PdfStateService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    console.log('ChatComponent ngOnInit - checking PDF state');

    // Subscribe to file changes for reactive updates
    this.fileSubscription = this.pdfState.file$.subscribe(file => {
      console.log('File state changed:', file);
      this.handleFileChange(file);
    });

    // Initial load
    this.handleFileChange(this.pdfState.file);
  }

  ngOnDestroy() {
    if (this.fileSubscription) {
      this.fileSubscription.unsubscribe();
    }
  }

  private handleFileChange(file: File | null) {
    if (file) {
      console.log('Using uploaded file:', file.name, 'Size:', file.size);
      // Use uploaded file
      const reader = new FileReader();
      reader.onload = () => {
        console.log('FileReader loaded, result length:', (reader.result as ArrayBuffer)?.byteLength);
        this.pdfSrc = new Uint8Array(reader.result as ArrayBuffer);
        console.log('pdfSrc set to Uint8Array, length:', this.pdfSrc.length);
        // Trigger change detection to update the UI
        this.cdr.detectChanges();
      };
      reader.onerror = (error) => {
        console.error('FileReader error:', error);
      };
      reader.readAsArrayBuffer(file);
    } else {
      console.log('No uploaded file, no fallback PDF - viewer will show upload prompt');
      // No fallback - let the viewer show upload prompt
      this.pdfSrc = null;
      console.log('pdfSrc set to null');
      // Trigger change detection to update the UI
      this.cdr.detectChanges();
    }
  }

  toggleLeftPanel() {
    this.isLeftPanelCollapsed = !this.isLeftPanelCollapsed;
  }

  toggleRightPanel() {
    this.isRightPanelCollapsed = !this.isRightPanelCollapsed;
  }

  sendSuggestion(message: string) {
    // This would integrate with the chatbot component to send a message
    console.log('Sending suggestion:', message);
    // You could emit an event or use a service to communicate with the chatbot
  }

  // Dynamic content methods
  getDocumentTitle(): string {
    console.log('getDocumentTitle called - pdfSrc:', !!this.pdfSrc, 'pdfState.file:', !!this.pdfState.file);
    // Check both pdfSrc and pdfState.file for more reliable state detection
    if (!this.pdfSrc && !this.pdfState.file) {
      console.log('Returning: No document loaded');
      return 'No document loaded';
    }

    if (this.pdfState.file) {
      const title = `${this.pdfState.file.name} is ready!`;
      console.log('Returning:', title);
      return title;
    }

    console.log('Returning: Your document is ready!');
    return 'Your document is ready!';
  }

  getDocumentSubtitle(): string {
    // No subtitle in top bar - message will be in chatbox instead
    return '';
  }

  hasPdf(): boolean {
    // Check both pdfSrc and pdfState.file for more reliable state detection
    return !!(this.pdfSrc || this.pdfState.file);
  }

  shouldShowSuggestions(): boolean {
    // Always show suggestions if user hasn't sent a message yet
    return !this.hasUserSentMessage;
  }

  getSuggestions(): string[] {
    // If no PDF, show upload instructions
    if (!this.pdfSrc && !this.pdfState.file) {
      return [
        'Upload a PDF to start asking questions',
        'Drag and drop or click to select your document'
      ];
    }

    // Dynamic suggestions based on document type or content
    const fileName = this.pdfState.file?.name?.toLowerCase() || '';

    if (fileName.includes('report') || fileName.includes('analysis')) {
      return [
        'What are the key findings in this report?',
        'Can you summarize the main conclusions?',
        'What recommendations are provided?'
      ];
    } else if (fileName.includes('contract') || fileName.includes('agreement')) {
      return [
        'What are the main terms and conditions?',
        'What are the key obligations for each party?',
        'Are there any important dates or deadlines?'
      ];
    } else if (fileName.includes('manual') || fileName.includes('guide')) {
      return [
        'How do I get started with this?',
        'What are the main features explained?',
        'Are there any troubleshooting steps?'
      ];
    } else {
      return [
        'What is the main topic of this document?',
        'Can you summarize the key points?',
        'What are the most important details?'
      ];
    }
  }

  onUserMessageSent() {
    this.hasUserSentMessage = true;
  }
}
