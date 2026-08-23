import { Service, inject } from '@angular/core';
import { HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';
export interface Todo{
    userId: number,
    id: number,
    title: string,
    completed: boolean
}

@Service()
export class Todos {
    private http = inject(HttpClient);

    getTodos():Observable<Todo[]>{
        return this.http.get<Todo[]>('https://jsonplaceholder.typicode.com/todos');
    }
}
