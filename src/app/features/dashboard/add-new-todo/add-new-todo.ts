import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, Validators, ReactiveFormsModule} from '@angular/forms';
import { Todo, Todos } from '../../../services/todos';
import { Router } from '@angular/router';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-add-new-todo',
  styleUrl: './add-new-todo.scss',
  templateUrl: './add-new-todo.html',
})
export class AddNewTodo {
  private router = inject(Router);
  private todosService = inject(Todos);
  formSubmitted = signal(false);
  isSubmitting = signal(false);

  todosForm = new FormGroup({
    todoTitle: new FormControl<string>('', [Validators.required])
  });

  submitTodo() {
      if (this.todosForm.invalid) {
        return;
      }
  
      this.isSubmitting.set(true);
  
      const newTodo:Todo = {
        id: 1,
        userId: Math.random() * 10,
        title: this.todosForm.value?.todoTitle ?? '',
        completed: false
      }
      this.todosService.addTodos(newTodo)
      .subscribe({
        next: (newTodoItem:Todo) => {
          this.formSubmitted.set(true);
          // this.todosService.addTodo(newTodoItem);
          this.todosForm.reset();
          this.isSubmitting.set(false);
          this.router.navigate(['/todo-list']);
        },
        error: (err) => {
          console.log(err);
          this.isSubmitting.set(false);
        }
      });
    }
}
