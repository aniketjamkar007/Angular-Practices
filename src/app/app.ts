import { Component, signal, inject, ChangeDetectorRef } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { todo, Todos } from '../app/services/todos'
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
  private cdr = inject(ChangeDetectorRef);
  protected readonly title = signal('Practise1');
  todosList:Array<todo> = [];
  private todosSub$!: Subscription;

  ngOnInit() {
    this.loadTodos();
  }

  loadTodos() {
    this.todosSub$ = this.todosService.getTodos()
    .subscribe((todoList) => {
      this.todosList = todoList;
      this.cdr.markForCheck();
    });
  }

  ngOnDestroy(){
    this.todosSub$.unsubscribe();
  }
}
