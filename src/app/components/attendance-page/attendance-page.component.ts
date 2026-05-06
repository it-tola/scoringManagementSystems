import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-attendance-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './attendance-page.component.html',
  styleUrl: './attendance-page.component.css'
})
export class AttendancePageComponent {
  notifyCount = 3;

  constructor(private router: Router) {}

  isActive(url: string): boolean {
    return this.router.url === url || (this.router.url.startsWith(url) && url !== '/attendance');
  }
}