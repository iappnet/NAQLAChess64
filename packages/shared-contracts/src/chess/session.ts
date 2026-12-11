// SPDX-License-Identifier: AGPL-3.0-or-later
/** UI lifecycle shared by human and computer games, independent of chess rules. */
export type SessionState='ready'|'playing'|'paused';
export class GameSession {
 private phase:SessionState;
 private active:AbortController|null=null;
 constructor(initial:SessionState='ready'){this.phase=initial;}
 get state():SessionState{return this.phase;}
 get playing():boolean{return this.phase==='playing';}
 transition(next:SessionState):void{if(next!=='playing')this.cancelSearch();this.phase=next;}
 cancelSearch():void{this.active?.abort();this.active=null;}
 beginSearch():AbortController{if(!this.playing)throw Error('SESSION_NOT_PLAYING');this.cancelSearch();const controller=new AbortController();this.active=controller;return controller;}
 accepts(controller:AbortController):boolean{return this.playing&&this.active===controller&&!controller.signal.aborted;}
 release(controller:AbortController):void{controller.abort();if(this.active===controller)this.active=null;}
}
