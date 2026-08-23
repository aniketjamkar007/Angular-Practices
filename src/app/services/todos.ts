import { Service, inject } from '@angular/core';
import { HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';
export interface todo{
    userId: number,
    id: number,
    title: string,
    completed: boolean
}

@Service()
export class Todos {
    private http = inject(HttpClient);

    getTodos():Observable<todo[]>{
        return this.http.get<todo[]>('https://jsonplaceholder.typicode.com/todos');
    }
}
