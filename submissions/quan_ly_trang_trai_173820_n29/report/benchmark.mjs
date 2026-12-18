import {performance} from 'node:perf_hooks';
import {createFarm,mutateFarm,today} from '../src/farm/model.mjs';
import {reportSheets,workbook} from '../src/farm/export.mjs';
const d=createFarm({sample:true}),owner={role:'FARM_OWNER',name:'Demo owner'};
const samples=100;
const measure=(name,fn)=>{
 for(let i=0;i<10;i++)fn();
 const ms=[];for(let i=0;i<samples;i++){const t=performance.now();fn();ms.push(performance.now()-t)}
 ms.sort((a,b)=>a-b);const q=p=>ms[Math.ceil(samples*p)-1].toFixed(3);
 console.log(name+'; n='+samples+'; median_ms='+q(.5)+'; p95_ms='+q(.95)+'; max_ms='+q(1));
};
console.log('Node '+process.version+'; '+process.platform+' '+process.arch+'; in-process synthetic sample (not HTTP/UI)');
console.log('flocks='+d.flocks.length+'; inventory='+d.inventory.length);
measure('Mutate task.save',()=>mutateFarm(d,{type:'task.save',payload:{title:'Kiểm thử',date:today(),note:'',type:'OTHER'}},owner));
measure('Build workbook',()=>workbook(reportSheets(d,{months:[today().slice(0,7)]})));
