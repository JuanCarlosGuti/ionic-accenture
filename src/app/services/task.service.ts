import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task, CreateTaskDto } from '../models/task.model';

const STORAGE_KEY = 'todo_tasks';

@Injectable({
  providedIn: 'root'
})
export class TaskService {
  private tasksSubject = new BehaviorSubject<Task[]>([]);
  public tasks$ = this.tasksSubject.asObservable();

  constructor() {
    this.loadTasks();
  }

  private loadTasks(): void {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const tasks = JSON.parse(stored);
      this.tasksSubject.next(tasks);
    }
  }

  private saveTasks(tasks: Task[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    this.tasksSubject.next(tasks);
  }

  getTasks(): Task[] {
    return this.tasksSubject.getValue();
  }

  getTaskById(id: string): Task | undefined {
    return this.getTasks().find(t => t.id === id);
  }

  addTask(dto: CreateTaskDto): Task {
    const task: Task = {
      id: this.generateId(),
      title: dto.title,
      description: dto.description,
      categoryId: dto.categoryId,
      completed: false,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const tasks = [...this.getTasks(), task];
    this.saveTasks(tasks);
    return task;
  }

  updateTask(id: string, updates: Partial<Task>): Task | undefined {
    const tasks = this.getTasks();
    const index = tasks.findIndex(t => t.id === id);
    if (index === -1) return undefined;

    tasks[index] = { ...tasks[index], ...updates, updatedAt: new Date() };
    this.saveTasks(tasks);
    return tasks[index];
  }

  toggleComplete(id: string): Task | undefined {
    const task = this.getTaskById(id);
    if (!task) return undefined;
    return this.updateTask(id, { completed: !task.completed });
  }

  deleteTask(id: string): boolean {
    const tasks = this.getTasks();
    const filtered = tasks.filter(t => t.id !== id);
    if (filtered.length === tasks.length) return false;
    this.saveTasks(filtered);
    return true;
  }

  getTasksByCategory(categoryId: string): Task[] {
    return this.getTasks().filter(t => t.categoryId === categoryId);
  }

  private generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }
}
