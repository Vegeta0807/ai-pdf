import { Component, OnInit, ViewChild, ElementRef, AfterViewInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCardModule } from '@angular/material/card';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { trigger, state, style, transition, animate } from '@angular/animations';

export interface ChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  isTyping?: boolean;
}

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatCardModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.scss',
  animations: [
    trigger('messageSlide', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(20px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ]),
    trigger('typingIndicator', [
      state('typing', style({ opacity: 1 })),
      state('idle', style({ opacity: 0 })),
      transition('idle => typing', animate('200ms ease-in')),
      transition('typing => idle', animate('200ms ease-out'))
    ])
  ]
})
export class ChatbotComponent implements OnInit, AfterViewInit {
  @ViewChild('messageInput') messageInput!: ElementRef<HTMLTextAreaElement>;
  @Output() userMessageSent = new EventEmitter<void>();

  messages: ChatMessage[] = [];
  currentMessage = '';
  isLoading = false;
  isTyping = false;

  ngOnInit() {
    // Add welcome message
    this.addMessage({
      id: this.generateId(),
      content: "Hello! I'm your AI assistant. I can help you analyze and discuss your PDF documents. Upload a PDF and ask me questions about it!",
      isUser: false,
      timestamp: new Date()
    });
  }

  ngAfterViewInit() {
    // Auto-resize functionality
    if (this.messageInput) {
      this.setupAutoResize();
    }
  }

  private setupAutoResize() {
    const textarea = this.messageInput.nativeElement;

    const autoResize = () => {
      textarea.style.height = 'auto';
      textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
    };

    textarea.addEventListener('input', autoResize);
    textarea.addEventListener('paste', () => {
      setTimeout(autoResize, 0);
    });
  }

  sendMessage() {
    if (!this.currentMessage.trim() || this.isLoading) {
      return;
    }

    // Add user message
    const userMessage: ChatMessage = {
      id: this.generateId(),
      content: this.currentMessage.trim(),
      isUser: true,
      timestamp: new Date()
    };

    this.addMessage(userMessage);
    const messageToSend = this.currentMessage;
    this.currentMessage = '';

    // Emit event to parent component
    this.userMessageSent.emit();

    // Simulate AI response
    this.simulateAIResponse(messageToSend);
  }

  private simulateAIResponse(userMessage: string) {
    this.isLoading = true;
    this.isTyping = true;

    // Simulate typing delay
    setTimeout(() => {
      this.isTyping = false;

      // Generate a response based on the user message
      const response = this.generateResponse(userMessage);

      const aiMessage: ChatMessage = {
        id: this.generateId(),
        content: response,
        isUser: false,
        timestamp: new Date()
      };

      this.addMessage(aiMessage);
      this.isLoading = false;
    }, 1500 + Math.random() * 1000); // Random delay between 1.5-2.5 seconds
  }

  private generateResponse(userMessage: string): string {
    const message = userMessage.toLowerCase();

    // Simple response logic - in a real app, this would call an AI API
    if (message.includes('pdf') || message.includes('document')) {
      return "I can help you analyze PDF documents! Please upload a PDF file using the PDF viewer, and I'll be able to answer questions about its content, summarize sections, or help you find specific information.";
    } else if (message.includes('hello') || message.includes('hi')) {
      return "Hello! I'm here to help you with your PDF documents. What would you like to know?";
    } else if (message.includes('help')) {
      return "I can assist you with:\n• Analyzing PDF content\n• Answering questions about your documents\n• Summarizing sections\n• Finding specific information\n• Explaining complex topics\n\nJust upload a PDF and start asking questions!";
    } else if (message.includes('search') || message.includes('find')) {
      return "To search within your PDF, you can use the search function in the PDF viewer toolbar. I can also help you find specific information by answering questions about the document content.";
    } else {
      return "That's an interesting question! Once you upload a PDF document, I'll be able to provide more specific and detailed answers based on the content. Is there anything specific you'd like to know about working with PDF documents?";
    }
  }

  private addMessage(message: ChatMessage) {
    this.messages.push(message);
    // Scroll to bottom after message is added
    setTimeout(() => this.scrollToBottom(), 100);
  }

  private scrollToBottom() {
    const chatContainer = document.querySelector('.chat-messages');
    if (chatContainer) {
      chatContainer.scrollTop = chatContainer.scrollHeight;
    }
  }

  private generateId(): string {
    return Date.now().toString() + Math.random().toString(36).substr(2, 9);
  }

  onKeyPress(event: KeyboardEvent) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  clearChat() {
    this.messages = [];
    this.ngOnInit(); // Add welcome message back
  }

  trackByMessageId(index: number, message: ChatMessage): string {
    return message.id;
  }
}
