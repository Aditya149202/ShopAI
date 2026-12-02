import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-prompt-demo',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './prompt-demo.component.html',
  styleUrl: './prompt-demo.component.css',
})
export class PromptDemoComponent {}
