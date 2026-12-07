import template from './template';
import {mount} from './run';
const tag='vp-atelier-20261207';
let request;
if(!customElements.get(tag))customElements.define(tag,class extends HTMLElement{
 connectedCallback(){
  const controller=new AbortController();this.startup=controller;
  request??=fetch('/atelier-20261207/media.json').then(r=>{
   if(!r.ok)throw new Error('Atelier media unavailable');
   return r.json();
  }).catch(e=>{request=null;throw e;});
  request.then(media=>{
   if(controller.signal.aborted||!this.isConnected)return;
   const root=this.shadowRoot||this.attachShadow({mode:'open'});
   root.innerHTML=template;
   this.stop=mount(root,media);
  }).catch(()=>{
   // Leave the original still visible if this optional interactive layer cannot load.
  });
 }
 disconnectedCallback(){this.startup?.abort();this.stop?.();this.stop=null;}
});
