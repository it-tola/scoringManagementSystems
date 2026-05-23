import { Injectable } from '@angular/core';
import { Client, IMessage } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import { BehaviorSubject, Observable } from 'rxjs';

import { environments } from '../../environments/environments.dev';

@Injectable( {
  providedIn: 'root',
} )
export class WebsocketService
{
  private baseUrl = `${ environments.api_url }/ws`;

  private stompClient!: Client;
  private messageSubject = new BehaviorSubject<any>( null );

  public messages$: Observable<any> =
    this.messageSubject.asObservable();

  constructor() { }

  connect (): void
  {

    this.stompClient = new Client( {
      webSocketFactory: () =>
        new SockJS( this.baseUrl ),
      reconnectDelay: 5000,

      debug: ( str ) =>
      {
        console.log( str );
      },

      onConnect: () =>
      {

        console.log( 'Connected to WebSocket' );

        this.subscribeToNotifications();
      },

      onDisconnect: () =>
      {

        console.log( 'Disconnected from WebSocket' );
      },

      onStompError: ( frame ) =>
      {

        console.error( 'Broker error:', frame );
      }
    } );

    this.stompClient.activate();
  }

  private subscribeToNotifications (): void
  {

    this.stompClient.subscribe(
      '/topic/messages',
      ( message: IMessage ) =>
      {

        const body = JSON.parse( message.body );

        this.messageSubject.next( body );
      }
    );
  }

  sendMessage ( data: any ): void
  {

    if ( !this.stompClient.connected )
    {
      console.error( 'WebSocket not connected' );
      return;
    }

    this.stompClient.publish( {
      destination: '/app/chat',
      body: JSON.stringify( data ),
    } );
  }

  disconnect (): void
  {

    if ( this.stompClient )
    {
      this.stompClient.deactivate();
    }
  }

  getMessages (): Observable<any>
  {

    return this.messages$;
  }
}