import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { AdminService } from '../../core/admin.service';

@Component({ standalone:true, imports:[CommonModule], templateUrl:'./admin-dashboard.component.html', styleUrl:'./admin-dashboard.component.scss' })
export class AdminDashboardComponent {
  readonly admin = inject(AdminService);
  get completedQuizzes(): number { return this.admin.users.reduce((sum, user) => sum + (user.quizHistory?.length ?? 0), 0); }
  get averageScore(): number { const entries = this.admin.users.flatMap(user => user.quizHistory ?? []); return entries.length ? Math.round(entries.reduce((sum, entry) => sum + entry.percentage, 0) / entries.length) : 0; }
  readonly months = [{m:'Jun',v:42},{m:'Jul',v:58},{m:'Aug',v:53},{m:'Sep',v:75},{m:'Oct',v:68},{m:'Nov',v:92}];
  readonly popular = [{name:'Animals',value:86},{name:'Numbers',value:72},{name:'Colors',value:65},{name:'Fruits',value:58},{name:'Family',value:44}];
}
