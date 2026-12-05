import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListAttendanceStaffComponent } from './staff-list.component';

describe('ListAttendanceStaffComponent', () => {
  let component: ListAttendanceStaffComponent;
  let fixture: ComponentFixture<ListAttendanceStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListAttendanceStaffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListAttendanceStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
