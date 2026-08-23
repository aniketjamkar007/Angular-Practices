import { Component, signal, inject, ChangeDetectorRef } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { Todo, Todos } from '../app/services/todos'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private todosService = inject(Todos);
  protected readonly title = signal('Practise1');
  todosList= signal<Todo[]>([]);
  private todosSub$!: Subscription;

  ngOnInit() {
    this.loadTodos();
  }

  loadTodos() {
    this.todosSub$ = this.todosService.getTodos()
    .subscribe({
      next: (todoList) => {
        this.todosList.set(todoList);
      },
      error: (err) => {
        console.log(err);
      }
    });
  }

  ngOnDestroy(){
    this.todosSub$.unsubscribe();
  }
}
