import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { ChatService } from '../../../core/services/chat.service';

@Component({
  selector: 'app-chatbot',
  standalone: true,
  imports: [AsyncPipe, RouterLink],
  templateUrl: './chatbot.component.html',
  styleUrl: './chatbot.component.css',
})
export class ChatbotComponent {
  readonly user$ = this.authService.user$;
  readonly messages$ = this.chatService.history$;
  readonly isOpen = signal(false);
  readonly draft = signal('');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(
    private readonly authService: AuthService,
    private readonly chatService: ChatService,
  ) {}

  setDraft(event: Event): void {
    if (event.target instanceof HTMLInputElement) {
      this.draft.set(event.target.value);
    }
  }

  send(event: Event): void {
    event.preventDefault();
    const message = this.draft().trim();
    if (!message || this.loading()) {
      return;
    }

    this.draft.set('');
    this.loading.set(true);
    this.errorMessage.set('');
    this.chatService.sendMessage(message).subscribe({
      next: () => this.loading.set(false),
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse &&
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Could not send your message. Please try again.',
        );
      },
    });
  }
}
