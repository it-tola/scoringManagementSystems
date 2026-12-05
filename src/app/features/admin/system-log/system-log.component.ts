import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuditLogServiceService } from 'src/app/core/services/audit-log.service';
import { Router } from '@angular/router';

@Component( {
  selector: 'app-system-log-page',
  standalone: true,
  imports: [ CommonModule ],
  templateUrl: './system-log.component.html',
  styleUrls: [ './system-log.component.scss' ],
} )
export class SystemLogPageComponent implements OnInit
{

  getAllAuditLog: any[] = [];


  constructor( private auditLogService: AuditLogServiceService, private router: Router ) { }

  ngOnInit (): void
  {
    this.handleGetAllAuditLog();
  }
  errorResponse: any;
  private handleGetAllAuditLog ()
  {
    this.auditLogService.getAllAuditLogs().subscribe( {
      next: ( Response ) =>
      {
        this.getAllAuditLog = Response;
      },
      error: ( error ) =>
      {
        this.errorResponse = error;
      }
    } )
  }

  formatValue ( value: any ): string
  {
    if ( value === null || value === undefined ) return 'NA';

    let str = value.toString();

    // Clean Hibernate proxy garbage
    if ( str.includes( 'HibernateProxy' ) || str.includes( ':REF' ) )
    {
      str = str.replace( 'HibernateProxy', '' ).replace( ':REF', '' );
    }

    // Hide long tokens (JWT, etc.)
    if ( str.length > 50 )
    {
      return str.substring( 0, 30 ) + '...';
    }

    return str;
  }

  handleRefreshAuditLogPage ()
  {
    window.location.reload();
    this.handleGetAllAuditLog();
  }
}