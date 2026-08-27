import { Service, inject, signal } from '@angular/core';
import { HttpClient} from '@angular/common/http';
import { Observable } from 'rxjs';
export interface Todo{
    userId: number | string,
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

    addTodos(todoContent:Todo):Observable<Todo>{
        return this.http.post<Todo>('https://jsonplaceholder.typicode.com/todos',todoContent);
    }

    updateTodo(todoContent:Todo):Observable<Todo>{
        return this.http.patch<Todo>(`https://jsonplaceholder.typicode.com/todos/${todoContent.id}`,todoContent);
    }

    deleteTodo(todoId: number):Observable<any>{
        return this.http.delete(`https://jsonplaceholder.typicode.com/todos/${todoId}`);
    }
}
