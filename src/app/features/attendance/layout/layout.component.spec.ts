import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendancePageComponent } from './layout.component';

describe('AttendancePageComponent', () => {
  let component: AttendancePageComponent;
  let fixture: ComponentFixture<AttendancePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendancePageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendancePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
