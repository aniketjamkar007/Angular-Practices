import { Component, signal, inject, ChangeDetectorRef, WritableSignal, computed } from '@angular/core';
// import { RouterOutlet } from '@angular/router';
import { Todo, Todos } from '../app/services/todos'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, finalize, Subject, Subscription } from 'rxjs';
import {FormsModule, FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import { TodoTable } from './todo-table/todo-table';

@Component({
  selector: 'app-root',
  imports: [ReactiveFormsModule, FormsModule, TodoTable],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  private todosService = inject(Todos);
  protected readonly title = signal('Practise1');
  todosList= signal<Todo[]>([]);
  private todosSub$!: Subscription;
  formSubmitted = signal(false);
  isSubmitting = signal(false);
  todosForm = new FormGroup({
    todoTitle: new FormControl<string>('', [Validators.required])
  });
  statusEdit = signal<string | number | null>(null);
  newStatus:string = '';
  newTitle = signal('');
  deletingTodoId = signal<number | null>(null);
  searchTodoList = signal<string>('');
  searchSubject = new Subject<string>();

  constructor() {
    this.searchSubject.pipe(
      debounceTime(300),
      takeUntilDestroyed()
    ).subscribe((val) => this.searchTodoList.set(val));
  }

  onSearchChange(event: Event) {
    let inputElement = event.target as HTMLInputElement;
    this.searchSubject.next(inputElement.value);
  }
    
  filteredTodoList = computed(() => {
      const query = this.searchTodoList().toLowerCase().trim();
      const allTodos = this.todosList();

      if (!query) return allTodos; 
      const filteredList =  allTodos.filter(todo => 
        todo.title.toLowerCase().includes(query)
      );
      console.log(filteredList);
      return filteredList;
    });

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

  submitTodo() {
    if (this.todosForm.invalid) {
      return;
    }

    this.isSubmitting.set(true);

    const newTodo:Todo = {
      id: this.todosList.length+1,
      userId: Math.random() * 10,
      title: this.todosForm.value?.todoTitle ?? '',
      completed: false
    }
    this.todosService.addTodos(newTodo)
    .subscribe({
      next: (newTodoItem:Todo) => {
        this.formSubmitted.set(true);
        this.todosList.update(currentTodos => [newTodoItem, ...currentTodos]);
        this.todosForm.reset();
        this.isSubmitting.set(false);
      },
      error: (err) => {
        console.log(err);
        this.isSubmitting.set(false);
      }
    });
  }

  onChangeStatus(id:number){
    let todoItem = this.todosList().find((item)=> item.id === id);
    this.newTitle.set(todoItem?.title ?? '');
    this.statusEdit.update(currId => currId === id ? null : id);
  }
  onResetChangeStatus(id:number){
    this.statusEdit.set(null);
  }
  onUpdateStatus(id:number, newStatus:boolean, title:string) {
    let todoItem = this.todosList().find((item)=> item.id === id);

    if(todoItem?.completed !== newStatus || title !== todoItem?.title) 
      {
      const newTodo:Todo = {
        id: todoItem?.id ?? 0,
        userId: todoItem?.userId ?? '',
        title: title,
        completed: newStatus
      }
      this.todosService.updateTodo(newTodo)
      .subscribe({
        next: (updatedTodoItem:Todo) => {
          this.todosList.update(currentTodos => 
            currentTodos.map(todo => 
              todo.id === updatedTodoItem.id ? updatedTodoItem : todo
            )
          );
          this.statusEdit.set(null);
        },
        error: (err) => {
          console.log(err);
          this.isSubmitting.set(false);
        }
      });
    }
  }

  onDeleteTodoItem(id:number) {
    this.deletingTodoId.set(id);
    this.todosService.deleteTodo(id)
    .pipe(
      finalize(() => this.deletingTodoId.set(null))
    )
    .subscribe({
      next: () => {
        this.todosList.update(currentTodos =>
          currentTodos.filter(item => item.id !== id)
        );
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
