import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ViewAttendancePageComponent } from './view-attendance-page.component';

describe('ViewAttendancePageComponent', () => {
  let component: ViewAttendancePageComponent;
  let fixture: ComponentFixture<ViewAttendancePageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ViewAttendancePageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewAttendancePageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
