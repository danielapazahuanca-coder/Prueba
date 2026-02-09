import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor,
  HttpResponse,
  HttpErrorResponse
} from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements HttpInterceptor {
  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const startTime = Date.now();
    console.log(` [HTTP] ${request.method} ${request.url}`);

    return next.handle(request).pipe(
      tap({
        next: (event) => {
          if (event instanceof HttpResponse) {
            const elapsedTime = Date.now() - startTime;
            console.log(`[HTTP] ${request.method} ${request.url} - ${event.status} (${elapsedTime}ms)`);
          }
        },
        error: (error: HttpErrorResponse) => {
          const elapsedTime = Date.now() - startTime;
          console.error(`[HTTP] ${request.method} ${request.url} - ${error.status} (${elapsedTime}ms)`);
        }
      })
    );
  }
}