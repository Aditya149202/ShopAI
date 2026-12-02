import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { ChatService } from '../../../core/services/chat.service';

@Component({
  selector: 'app-ai-chat',
  standalone: true,
  imports: [AsyncPipe],
  templateUrl: './ai-chat.component.html',
  styleUrl: './ai-chat.component.css',
})
export class AiChatComponent {
  readonly messages$ = this.chatService.history$;
  readonly draft = signal('');
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly chatService: ChatService) {}

  setDraft(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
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
