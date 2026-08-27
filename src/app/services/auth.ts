import { Service, signal } from '@angular/core';
import { Observable , of} from 'rxjs';
// import { BehaviorSubject } from 'rxjs';
@Service()
export class Auth {
    public isAuthenticated = signal(false);
    loginUser():Observable<boolean>{
        // this.isAuthenticated.next(true);
        this.isAuthenticated.set(true);
        // return this.isAuthenticated.asObservable(); using signal instead to manange the state
        return of(true);
    }

}
