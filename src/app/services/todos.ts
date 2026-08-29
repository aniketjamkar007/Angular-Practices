import { Service, inject, signal } from '@angular/core';
import { HttpClient} from '@angular/common/http';
import { Observable, tap } from 'rxjs';
export interface Todo{
    userId: number | string,
    id: number,
    title: string,
    completed: boolean
}

@Service()
export class Todos {
    private http = inject(HttpClient);
    private todosCache = signal<Todo[]>([]);

    getTodos():Observable<Todo[]>{
        return this.http.get<Todo[]>('https://jsonplaceholder.typicode.com/todos')
            .pipe(
                tap(todos => this.todosCache.set(todos))
            );
    }

    getCachedTodos() {
        return this.todosCache;
    }

    addTodos(todoContent:Todo):Observable<Todo>{
        return this.http.post<Todo>('https://jsonplaceholder.typicode.com/todos',todoContent)
            .pipe(
                tap(newTodo => {
                    this.todosCache.update(todos => [newTodo, ...todos]);
                })
            );
    }

    updateTodo(todoContent:Todo):Observable<Todo>{
        return this.http.patch<Todo>(`https://jsonplaceholder.typicode.com/todos/${todoContent.id}`,todoContent)
            .pipe(
                tap(updatedTodo => {
                    this.todosCache.update(todos => 
                        todos.map(todo => todo.id === updatedTodo.id ? updatedTodo : todo)
                    );
                })
            );
    }

    deleteTodo(todoId: number):Observable<any>{
        return this.http.delete(`https://jsonplaceholder.typicode.com/todos/${todoId}`)
            .pipe(
                tap(() => {
                    this.todosCache.update(todos => 
                        todos.filter(todo => todo.id !== todoId)
                    );
                })
            );
    }
}
