import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IAttendanceStaff } from 'src/app/models/attendance-staff.model';
import { AttendanceStaffServiceService } from 'src/app/api/attendance-staff-service/attendance-staff-service.service';
import Swal from 'sweetalert2';

export interface AttendanceSession
{
  startTime: Date;
  endTime: Date;
  durationSeconds: number;
}

@Component( {
  selector: 'app-attendance-home',
  standalone: true,
  imports: [ CommonModule ],
  templateUrl: './attendance-home.component.html',
  styleUrl: './attendance-home.component.css'
} )
export class AttendanceHomeComponent implements OnDestroy, OnInit
{
  currentUserId: string = '';
  constructor( private readonly attendanceStaffService: AttendanceStaffServiceService ) { }
  ngOnInit (): void
  {
    const user = JSON.parse( localStorage.getItem( 'currentUser' ) || '{}' );
    this.currentUserId = user.userId;
  }

  startTime: Date | null = null;
  endTime: Date | null = null;
  isRunning = false;
  sessions: AttendanceSession[] = [];
  duration = { hours: 0, minutes: 0, seconds: 0 };
  blinkColon = false;

  private intervalId: ReturnType<typeof setInterval> | null = null;
  private elapsedSeconds = 0;
  start (): void
  {
    if ( this.isRunning ) return;

    this.isRunning = true;

    // Only set startTime first time
    if ( !this.startTime )
    {
      this.startTime = new Date();
    } else
    {
      // adjust startTime to continue
      this.startTime = new Date( new Date().getTime() - this.elapsedSeconds * 1000 );
    }

    this.intervalId = setInterval( () =>
    {
      this.updateDuration();
      this.blinkColon = !this.blinkColon;
    }, 1000 );
  }

  // start (): void
  // {
  //   if ( this.isRunning ) return;
  //   this.startTime = new Date();
  //   this.endTime = null;
  //   this.isRunning = true;
  //   this.duration = { hours: 0, minutes: 0, seconds: 0 };

  //   this.intervalId = setInterval( () =>
  //   {
  //     this.updateDuration();
  //     this.blinkColon = !this.blinkColon;
  //   }, 1000 );
  // }

  // stop (): void
  // {
  //   if ( !this.isRunning ) return;
  //   this.endTime = new Date();
  //   this.isRunning = false;
  //   this.blinkColon = false;

  //   if ( this.intervalId )
  //   {
  //     clearInterval( this.intervalId );
  //     this.intervalId = null;
  //   }

  //   this.updateDuration();

  //   const diff = Math.floor(
  //     ( this.endTime.getTime() - this.startTime!.getTime() ) / 1000
  //   );
  //   this.sessions.unshift( {
  //     startTime: this.startTime!,
  //     endTime: this.endTime,
  //     durationSeconds: diff
  //   } );
  // }
  stop (): void
  {
    if ( !this.isRunning ) return;

    this.endTime = new Date();
    this.isRunning = false;
    this.blinkColon = false;

    if ( this.intervalId )
    {
      clearInterval( this.intervalId );
      this.intervalId = null;
    }

    this.updateDuration();

    // ✅ store elapsed seconds
    this.elapsedSeconds =
      Math.floor( ( this.endTime.getTime() - this.startTime!.getTime() ) / 1000 );

    // ❗ OPTIONAL: only push session when fully done (not resume case)
  }
  // private updateDuration (): void
  // {
  //   if ( !this.startTime ) return;
  //   const now = this.isRunning ? new Date() : this.endTime!;
  //   const diff = Math.floor( ( now.getTime() - this.startTime.getTime() ) / 1000 );
  //   this.duration = {
  //     hours: Math.floor( diff / 3600 ),
  //     minutes: Math.floor( ( diff % 3600 ) / 60 ),
  //     seconds: diff % 60
  //   };
  // }
  private updateDuration (): void
  {
    if ( !this.startTime ) return;

    const now = this.isRunning ? new Date() : this.endTime!;
    const diff = Math.floor( ( now.getTime() - this.startTime.getTime() ) / 1000 );

    this.elapsedSeconds = diff; // keep synced

    this.duration = {
      hours: Math.floor( diff / 3600 ),
      minutes: Math.floor( ( diff % 3600 ) / 60 ),
      seconds: diff % 60
    };
  }
  format ( date: Date | null ): string
  {
    return date ? date.toISOString().slice( 0, 19 ).replace( 'T', ' ' ) : '--';
  }

  formatShort ( date: Date | null ): string
  {
    return date
      ? date.toLocaleTimeString( [], { hour: '2-digit', minute: '2-digit', second: '2-digit' } )
      : '--';
  }

  formatDuration ( secs: number ): string
  {
    const h = Math.floor( secs / 3600 );
    const m = Math.floor( ( secs % 3600 ) / 60 );
    const s = secs % 60;
    const pad = ( n: number ) => String( n ).padStart( 2, '0' );
    return h > 0 ? `${ h }h ${ pad( m ) }m` : `${ pad( m ) }m ${ pad( s ) }s`;
  }

  pad ( n: number ): string
  {
    return String( n ).padStart( 2, '0' );
  }

  public handleCreateAttendanceStaff ( { startTime, endTime } )
  {
    const toLocalISOString = ( date: Date ) =>
    {
      const tzOffset = date.getTimezoneOffset() * 60000;
      return ( new Date( date.getTime() - tzOffset ) ).toISOString().slice( 0, -1 );
    };

    const data: IAttendanceStaff = {
      userId: this.currentUserId,
      startDate: toLocalISOString( startTime ),
      endDate: toLocalISOString( endTime ),
    };

    this.attendanceStaffService.insertAttendanceStaff( data ).subscribe( {
      next: ( res ) =>
      {
        Swal.fire( {
          title: 'Success',
          text: res.message,
          icon: 'success'
        } );
      },
      error: ( err ) =>
      {
        Swal.fire( {
          title: 'Failed',
          text: err.message,
          icon: 'error'
        } );
      }
    } );
  }

  ngOnDestroy (): void
  {
    if ( this.intervalId ) clearInterval( this.intervalId );
  }
}
