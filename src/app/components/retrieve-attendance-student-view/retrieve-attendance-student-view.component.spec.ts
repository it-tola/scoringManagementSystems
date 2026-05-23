import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RetrieveAttendanceStudentViewComponent } from './retrieve-attendance-student-view.component';

describe('RetrieveAttendanceStudentViewComponent', () => {
  let component: RetrieveAttendanceStudentViewComponent;
  let fixture: ComponentFixture<RetrieveAttendanceStudentViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RetrieveAttendanceStudentViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RetrieveAttendanceStudentViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
