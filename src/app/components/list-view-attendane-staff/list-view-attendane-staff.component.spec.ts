import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListViewAttendaneStaffComponent } from './list-view-attendane-staff.component';

describe('ListViewAttendaneStaffComponent', () => {
  let component: ListViewAttendaneStaffComponent;
  let fixture: ComponentFixture<ListViewAttendaneStaffComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListViewAttendaneStaffComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListViewAttendaneStaffComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
