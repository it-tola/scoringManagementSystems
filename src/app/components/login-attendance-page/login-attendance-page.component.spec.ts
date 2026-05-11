import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LoginAttendancePageComponent } from './login-attendance-page.component';

describe( 'LoginAttendancePageComponent', () =>
{
  let component: LoginAttendancePageComponent;
  let fixture: ComponentFixture<LoginAttendancePageComponent>;

  beforeEach( async () =>
  {
    await TestBed.configureTestingModule( {
      imports: [ LoginAttendancePageComponent ]
    } )
      .compileComponents();

    fixture = TestBed.createComponent( LoginAttendancePageComponent );
    component = fixture.componentInstance;
    fixture.detectChanges();
  } );

  it( 'should create', () =>
  {
    expect( component ).toBeTruthy();
  } );
} );
