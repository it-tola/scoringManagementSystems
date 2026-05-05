import { TestBed } from '@angular/core/testing';

import { AttendanceStaffServiceService } from './attendance-staff-service.service';

describe('AttendanceStaffServiceService', () => {
  let service: AttendanceStaffServiceService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AttendanceStaffServiceService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
