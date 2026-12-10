import {modules} from './curriculum';
import {ranks} from './learning';
export type CourseModule={id:number;title:string;lessons:string[]};
export type CourseDefinition={id:string;title:string;description:string;modules:readonly CourseModule[];ranks:readonly (readonly [string,number])[];status:'available'|'preparing'};
export const courses:readonly CourseDefinition[]=[
{id:'marketing-girl',title:'Marketing Girl',description:'Маркетинг, брендинг и психология потребителей',modules,ranks,status:'available'},
{id:'web-design-queen',title:'Web Design Queen',description:'Стратегический веб-дизайн, UX и конверсия',modules:[],ranks:[],status:'preparing'}
];
export const courseById=(id:string)=>courses.find(c=>c.id===id);
export const lessonCount=(course:CourseDefinition)=>course.modules.reduce((n,m)=>n+m.lessons.length,0);
