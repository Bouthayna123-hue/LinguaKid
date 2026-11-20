import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { AdminTheme } from '../../core/admin-models';

@Component({ standalone:true, imports:[CommonModule,FormsModule], templateUrl:'./themes-management.component.html', styleUrl:'./themes-management.component.scss' })
export class ThemesManagementComponent {
  readonly admin=inject(AdminService); search=''; status='All'; modal=false; editing:AdminTheme|null=null;
  draft:AdminTheme=this.emptyTheme();
  getQuestionCount(themeId:string):number{return this.admin.getQuestionCount(themeId)}
  get filtered(){return this.admin.themes.filter(t=>(!this.search||`${t.name} ${t.description}`.toLowerCase().includes(this.search.toLowerCase()))&&(this.status==='All'||t.status===this.status))}
  emptyTheme():AdminTheme{return{id:'',name:'',icon:'✨',description:'',questionCount:0,status:'Active'}}
  openAdd(){this.editing=null;this.draft=this.emptyTheme();this.modal=true}
  openEdit(theme:AdminTheme){this.editing=theme;this.draft={...theme};this.modal=true}
  save(){if(!this.draft.name.trim())return;if(this.editing)Object.assign(this.editing,this.draft);else{this.draft.id=this.draft.name.toLowerCase().replace(/[^a-z0-9]+/g,'-');this.admin.themes.push({...this.draft})}this.modal=false}
  deleteTheme(theme:AdminTheme){if(this.admin.themes.length<=10)return;if(window.confirm(`Delete ${theme.name}?`))this.admin.themes=this.admin.themes.filter(t=>t.id!==theme.id)}
  toggle(theme:AdminTheme){theme.status=theme.status==='Active'?'Inactive':'Active'}
}
