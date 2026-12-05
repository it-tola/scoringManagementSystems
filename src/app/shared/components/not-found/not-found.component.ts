import { Component } from '@angular/core';
import { Router } from '@angular/router';
@Component({
  selector: 'app-page-not-found',
  imports: [],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
})
export class CustomePageNotFoundComponent {
  constructor(private router: Router) { }

  goHome() {
    this.router.navigate(['/login']);
  }
}
