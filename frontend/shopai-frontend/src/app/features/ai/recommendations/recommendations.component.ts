import { HttpErrorResponse } from '@angular/common/http';
import { Component, signal } from '@angular/core';
import { ChatResponse } from '../../../core/models/chat.model';
import { ChatService } from '../../../core/services/chat.service';

@Component({
  selector: 'app-recommendations',
  standalone: true,
  templateUrl: './recommendations.component.html',
  styleUrl: './recommendations.component.css',
})
export class RecommendationsComponent {
  readonly needs = signal('');
  readonly recommendation = signal<ChatResponse | null>(null);
  readonly loading = signal(false);
  readonly errorMessage = signal('');

  constructor(private readonly chatService: ChatService) {}

  setNeeds(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement) {
      this.needs.set(event.target.value);
    }
  }

  getRecommendations(event: Event): void {
    event.preventDefault();
    const message = this.needs().trim();
    if (!message || this.loading()) {
      return;
    }

    this.loading.set(true);
    this.errorMessage.set('');
    this.recommendation.set(null);
    this.chatService.sendMessage(message, 'recommend').subscribe({
      next: (response) => {
        this.recommendation.set(response);
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        this.errorMessage.set(
          error instanceof HttpErrorResponse &&
          typeof error.error?.detail === 'string'
            ? error.error.detail
            : 'Could not get recommendations. Please try again.',
        );
      },
    });
  }
}
