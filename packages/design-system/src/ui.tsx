import type {ButtonHTMLAttributes,HTMLAttributes} from 'react';
import {cva} from 'class-variance-authority';
import {clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
export function cn(...values:Parameters<typeof clsx>){return twMerge(clsx(...values));}
const buttonVariants=cva('button',{variants:{variant:{primary:'button-primary',outline:'button-outline',ghost:'button-ghost'}},defaultVariants:{variant:'primary'}});
export function Button({className,variant='primary',type='button',...props}:ButtonHTMLAttributes<HTMLButtonElement>&{variant?:'primary'|'outline'|'ghost'}){return <button type={type} className={cn(buttonVariants({variant}),className)} {...props}/>;}
export function Card({className,...props}:HTMLAttributes<HTMLElement>){return <section className={cn('panel',className)} {...props}/>;}
export function BoardPreview({board,label}:{board:'royal'|'classic'|'walnut';label:string}){const pieces=['♜','♞','♝','♛','♚','♝','♞','♜'];return <div className={`board-preview board-${board}`} dir="ltr" role="img" aria-label={label}>{Array.from({length:64},(_,i)=>{const r=Math.floor(i/8),c=i%8;const piece=r===0?pieces[c]:r===1?'♟︎':r===6?'♙':r===7?['♖','♘','♗','♕','♔','♗','♘','♖'][c]:'';return <div key={i} className={`square ${(r+c)%2?'square-dark':'square-light'} ${r<2?'black-piece':'white-piece'}`} aria-hidden="true">{piece}{c===0&&<small className="rank">{8-r}</small>}{r===7&&<small className="file">{'abcdefgh'[c]}</small>}</div>;})}</div>;}
