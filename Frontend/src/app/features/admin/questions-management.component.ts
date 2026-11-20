import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/admin.service';
import { AdminQuestion } from '../../core/admin-models';
import { QuestionsService } from '../../core/questions.service';

@Component({ standalone:true, imports:[CommonModule,FormsModule], templateUrl:'./questions-management.component.html', styleUrl:'./questions-management.component.scss' })
export class QuestionsManagementComponent {
  readonly admin=inject(AdminService);
  private readonly questionsService=inject(QuestionsService);
  search=''; themeId='All'; modal=false; editing:AdminQuestion|null=null; error='';
  draft:AdminQuestion=this.emptyQuestion();
  get filtered(){return this.admin.questions.filter(q=>(this.themeId==='All'||q.themeId===this.themeId)&&(!this.search||`${q.frenchWord} ${q.arabicWord} ${q.englishWord}`.toLowerCase().includes(this.search.toLowerCase())))}
  emptyQuestion():AdminQuestion{return{id:0,themeId:'animals',image:'',frenchWord:'',arabicWord:'',englishWord:'',questionLanguage:'fr',targetLanguage:'fr',options:['','',''],correctAnswer:''}}
  themeName(id:string){return this.admin.themes.find(t=>t.id===id)?.name ?? id}
  openAdd(){this.editing=null;this.draft=this.emptyQuestion();this.error='';this.modal=true}
  openEdit(q:AdminQuestion){this.editing=q;this.draft={...q,options:[...q.options]};this.error='';this.modal=true}
  save(){const d=this.draft;if(!d.themeId||!d.frenchWord.trim()||!d.arabicWord.trim()||!d.englishWord.trim()||d.options.some(o=>!o.trim())){this.error='Complete the translations and all three answers.';return}const unique=new Set(d.options.map(o=>o.trim()));if(unique.size!==3){this.error='The three answer choices must be different.';return}if(!d.options.includes(d.correctAnswer)){this.error='The correct answer must match one of the three choices.';return}d.options=d.options.map(o=>o.trim());if(this.editing)this.questionsService.update(d);else this.questionsService.add(d);this.admin.recalculateThemeQuestionCounts();this.modal=false}
  deleteQuestion(q:AdminQuestion){if(window.confirm('Delete this question?')){this.questionsService.delete(q.id);this.admin.recalculateThemeQuestionCounts()}}

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => { this.draft.image = typeof reader.result === 'string' ? reader.result : ''; };
    reader.readAsDataURL(file);
  }

  isQuestionImageUrl(question: AdminQuestion): boolean {
    return /^https?:\/\//i.test(question.image) || /^data:image\//i.test(question.image);
  }

  isImageUrl(): boolean {
    return /^https?:\/\//i.test(this.draft.image) || /^data:image\//i.test(this.draft.image);
  }
}
