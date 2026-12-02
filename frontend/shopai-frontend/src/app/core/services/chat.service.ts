import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  ChatHistoryMessage,
  ChatMode,
  ChatResponse,
} from '../models/chat.model';

@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private readonly chatUrl = `${environment.apiUrl}/chat`;
  private readonly historySubject = new BehaviorSubject<ChatHistoryMessage[]>([]);

  readonly history$ = this.historySubject.asObservable();

  constructor(private readonly http: HttpClient) {}

  sendMessage(
    message: string,
    mode: ChatMode = 'general',
    productIds?: number[],
  ): Observable<ChatResponse> {
    const content = message.trim();
    if (!content) {
      throw new Error('A chat message is required.');
    }

    const history = this.historySubject.value.slice(-6);
    this.historySubject.next([
      ...this.historySubject.value,
      { role: 'user', content },
    ]);

    return this.http
      .post<ChatResponse>(this.chatUrl, {
        message: content,
        mode,
        ...(productIds ? { product_ids: productIds } : {}),
        history,
      })
      .pipe(
        tap((response) => {
          this.historySubject.next([
            ...this.historySubject.value,
            { role: 'assistant', content: response.reply },
          ]);
        }),
      );
  }
}
