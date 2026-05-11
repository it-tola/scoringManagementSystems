import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AttendanceRequestPageComponent } from './attendance-request-page.component';

describe('AttendanceRequestPageComponent', () => {
  let component: AttendanceRequestPageComponent;
  let fixture: ComponentFixture<AttendanceRequestPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AttendanceRequestPageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AttendanceRequestPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
