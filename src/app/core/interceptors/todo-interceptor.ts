import { HttpInterceptorFn } from '@angular/common/http';
import {catchError, throwError} from 'rxjs';

export const todoInterceptor: HttpInterceptorFn = (req, next) => {
  console.log('API Request:', req.url);
  const newReq = req.clone({
    headers: req.headers.append('X-App-Name', 'TodoApp'),
  });
  return next(newReq)
          .pipe(
            catchError(err => {
              console.log(err);
              return throwError(() => err);
            })
          )
};
