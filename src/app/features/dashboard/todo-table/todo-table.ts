import { Component , input , output, signal, computed} from '@angular/core';
import { Todo } from '../../../services/todos';

@Component({
  imports: [],
  selector: 'app-todo-table',
  styleUrl: './todo-table.scss',
  templateUrl: './todo-table.html',
})
export class TodoTable {
  todoTableData = input<Todo[]>([]);
  updateTodo= output<any>();
  deleteTodo=output<any>();
  newTitle = signal('');
  newStatus = signal<boolean>(false);
  statusEdit = signal<string | number | null>(null);
  pageNumber = signal(1);

  groupedItem = computed(() => this.paginate(this.todoTableData(), this.pageNumber() ));
  totalPages = computed(() => Math.ceil(this.todoTableData().length / 10));
  isLastPage = computed(() => this.pageNumber() >= this.totalPages());

  paginate(array:Todo[], pageNumber:number, pageSize = 10) {
    const startIndex = (pageNumber - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    
    return array.slice(startIndex, endIndex);
  }

  changePage(pageAction: string) {
    console.log(this.pageNumber());
    pageAction=='prev' ? 
      this.pageNumber.set(Math.max(0, this.pageNumber() - 1)) :
      this.pageNumber.set(this.pageNumber() + 1)
  }

  onChangeStatus(id:number){
    let todoItem = this.todoTableData().find((item)=> item.id === id);
    this.newTitle.set(todoItem?.title ?? '');
    this.newStatus.set(todoItem?.completed ?? false); 
    this.statusEdit.update(currId => currId === id ? null : id);
  }
  onResetChangeStatus(id:number){
    this.statusEdit.set(null);
  }
  updateTodoTitle(event: Event){
    const title= event.target as HTMLInputElement;
    this.newTitle.set(title.value);
  }
  updateTodoStatus(event: Event){
    const status = event.target as HTMLSelectElement;
    const isCompleted = status.value === 'true';
    this.newStatus.set(isCompleted);
  }
  onUpdateTodos(id:number, status:boolean, title:string) {
    console.log(title);
    this.statusEdit.set(null);
    this.updateTodo.emit({
      todoId: id,
      todoStatus: status,
      todoTitle: title
    });
  }
  onDeleteTodo(id:number) {
    this.deleteTodo.emit({
      todoId:id
    });
  }
}
