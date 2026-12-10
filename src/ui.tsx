import type {ReactNode,ButtonHTMLAttributes} from 'react';
export function Panel({children,className=''}:{children:ReactNode;className?:string}){return <section className={('panel '+className).trim()}>{children}</section>}
export function PageHeading({title,description,eyebrow}:{title:string;description?:ReactNode;eyebrow?:string}){return <div className="page-heading">{eyebrow&&<span className="eyebrow">{eyebrow}</span>}<h1>{title}</h1>{description&&<p>{description}</p>}</div>}
export function ActionButton({variant='primary',className='',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'secondary'}){return <button type="button" {...props} className={(variant+' '+className).trim()}/>}
export function Stat({label,value}:{label:string;value:ReactNode}){return <article><span>{label}</span><strong>{value}</strong></article>}
