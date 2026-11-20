import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { AdminUser } from '../../core/admin-models';
import { UserService } from '../../core/user.service';

@Component({ standalone:true, imports:[CommonModule,FormsModule], templateUrl:'./users-management.component.html', styleUrl:'./users-management.component.scss' })
export class UsersManagementComponent {
  readonly admin = inject(AdminService);
  private readonly userService = inject(UserService);
  search=''; role='All'; status='All'; modal=false; editing: AdminUser|null=null;
  draft: AdminUser = this.emptyUser();

  get filtered() { return this.admin.users.filter(u => (!this.search || `${u.name} ${u.email}`.toLowerCase().includes(this.search.toLowerCase())) && (this.role==='All'||u.role===this.role) && (this.status==='All'||u.status===this.status)); }
  emptyUser(): AdminUser { return {id:0,name:'',firstName:'',lastName:'',username:'',email:'',password:'123456',role:'Child',registeredAt:new Date().toISOString().slice(0,10),status:'Active',quizHistory:[]}; }
  openAdd(){this.editing=null;this.draft=this.emptyUser();this.modal=true}
  openEdit(user:AdminUser){this.editing=user;this.draft={...user};this.modal=true}
  save(){if(!this.draft.name.trim()||!this.draft.email.includes('@'))return;const normalized=this.draft.email.trim().toLowerCase();const duplicate=this.admin.users.find(user=>user.email.toLowerCase()===normalized&&user.id!==this.editing?.id);if(duplicate)return;if(this.editing){Object.assign(this.editing,{...this.draft,email:normalized})}else{this.draft.id=Math.max(0,...this.admin.users.map(u=>u.id))+1;this.draft.email=normalized;this.admin.users.push({...this.draft})}this.userService.persist();this.modal=false}
  deleteUser(user:AdminUser){if(window.confirm(`Delete ${user.name}?`)){const index=this.admin.users.findIndex(item=>item.id===user.id);if(index>=0)this.admin.users.splice(index,1);this.userService.persist()}}
  toggleStatus(user:AdminUser){user.status=user.status==='Active'?'Inactive':'Active';this.userService.persist()}
}
