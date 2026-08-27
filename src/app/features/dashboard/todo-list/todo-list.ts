import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { Todo, Todos } from '../../../services/todos'
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { debounceTime, finalize, retry, Subject, Subscription } from 'rxjs';
import {FormsModule} from '@angular/forms';
import { TodoTable } from '../todo-table/todo-table';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  imports: [TodoTable, FormsModule, RouterLink, RouterOutlet],
  selector: 'app-todo-list',
  styleUrl: './todo-list.scss',
  templateUrl: './todo-list.html',
})
export class TodoList {
  private destroyRef = inject(DestroyRef);
  private todosService = inject(Todos);
  protected readonly title = signal('Practise1');
  todosList= signal<Todo[]>([]);
  statusEdit = signal<string | number | null>(null);
  newStatus:string = '';
  newTitle = signal('');
  deletingTodoId = signal<number | null>(null);
  searchTodoList = signal<string>('');
  searchSubject = new Subject<string>();
  isLoading = signal(true);
  errorMsg = signal('');
  // todos = this.todosService.todos;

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
    this.isLoading.set(true);
    this.errorMsg.set('');
    this.todosService.getTodos()
    .pipe(
      takeUntilDestroyed(this.destroyRef),
      finalize(() => this.isLoading.set(false)) ,
      retry(3)
    )
    .subscribe({
      next: (todoList) => {
        this.todosList.set(todoList);
      },
      error: (err) => {
        console.log(err);
        this.errorMsg.set('Failed to load todos. Please try again.');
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
          // this.isSubmitting.set(false);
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
  }
}
