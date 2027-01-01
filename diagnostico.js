'use strict';
/* SEMEL: Diagnóstico Orquestral. Cadastro da orquestra e comparação com a formação ideal */
{
// quantidade de cada instrumento por etapa, de 4 em 4 musicos: [instrumentos, voz, formacao completa, formacao simples]
const MOO=[
 ['violino',0,'1 2 4 5 7 8 9 10 12 14 15 16 18 19 20 21 22 24 25 26 27 28 28 30 30','1 2 4 5 7 8 9 10 12 14 15 16 18 19 20 21'],
 ['viola',2,'0 1 1 2 2 2 3 4 4 4 5 6 6 7 7 8 8 8 9 9 10 10 11 11 12','0 1 1 2 2 2 3 4 4 4 5 6 6 7 7 8'],
 ['violoncelo',3,'1 1 1 1 1 2 2 2 2 2 2 2 2 2 3 3 4 4 4 5 5 6 7 7 8','1 1 1 1 1 2 2 2 2 2 2 2 2 2 3 3'],
 ['flauta',0,'0 0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 3 3 3 3 3 3 3','0 0 1 1 1 1 2 2 2 2 3 3 3 3 3 3'],
 ['oboe',0,'0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2',0],
 ['oboedamore',0,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1',0],
 ['coneingles',1,'0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2',0],
 ['fagote',3,'0 0 0 0 0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2',0],
 ['clarinete',0,'1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 3 3','1 1 1 1 1 1 1 2 2 2 2 2 2 2 3 3'],
 ['clarinetealto',2,'0 0 0 0 0 0 0 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2',0],
 ['clarinetebaixo',3,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1 1','0 0 0 0 0 0 0 0 1 1 1 1 1 1 1 1'],
 ['saxofonesoprano',0,'0 0 0 0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 3','0 0 0 0 1 1 1 1 1 1 1 1 1 2 2 3'],
 ['saxofonealto',1,'0 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 3 3 3 3 3','0 1 1 1 1 2 2 2 2 2 2 2 3 3 3 3'],
 ['saxofonetenor',2,'0 0 0 1 1 1 1 1 1 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2','0 0 0 1 1 1 1 1 1 2 2 2 2 2 2 2'],
 ['saxofonebaritono',3,'0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1 1','0 0 0 0 0 0 0 0 0 0 0 1 1 1 1 1'],
 ['cornet trompete',0,'0 0 0 1 1 1 1 1 2 2 2 2 3 4 4 4 5 5 5 5 5 5 5 6 6','0 0 0 1 1 1 1 1 2 2 2 2 3 4 4 4'],
 ['flugelhorn trompa',1,'0 0 1 1 1 2 2 3 3 3 3 3 3 3 4 4 4 4 4 5 6 6 6 6 6','0 0 1 1 1 2 2 3 3 3 3 3 3 3 4 4'],
 ['trombone trombonito',2,'1 1 1 1 2 2 2 2 2 2 2 3 3 3 3 3 3 4 4 4 4 4 5 5 5','1 1 1 1 2 2 2 2 2 2 2 3 3 3 3 3'],
 ['baritono eufonio',3,'0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2 2','0 1 1 1 1 1 1 1 1 2 2 2 2 2 2 2'],
 ['tuba',3,'0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 3 3 3 4 4 4 5 5 5 6','0 0 0 0 0 0 1 1 1 1 2 2 2 2 2 3']],
 // primeiros violinos (soprano) de cada etapa: o restante dos violinos e contralto
 V1=['0 1 2 3 4 5 6 6 8 9 10 10 11 11 11 12 13 13 14 15 16 17 17 17 17','0 1 2 3 4 5 6 6 8 9 10 10 11 11 11 12'];
const VOZES=['Soprano 8ª Acima','Soprano','Contralto','Tenor','Baixo','Baixo 8ª Abaixo'],CVOZ=Array(6).fill('#1E6F9F'),FC=['#1F6FC4','#038B59','#E07B00'],
 TABS=[2,3].map((k,x)=>({max:x?64:100,v1:V1[x].split(' ').map(Number),l:MOO.map(m=>m[k]?m[k].split(' ').map(Number):null)})),
 NOMES=Object.fromEntries(IDS.map((i,k)=>[i,INST[k]])),famI=i=>FAM.findIndex(f=>f.g.flat().includes(NOMES[i])),
 // nas duplas, a sugestao usa o nome da formacao simplificada
 PRINC={'cornet trompete':'trompete','flugelhorn trompa':'trompa','trombone trombonito':'trombone','baritono eufonio':'eufonio'},princ=k=>PRINC[MOO[k][0]]||MOO[k][0],
 TIPO={cadastrada:['Santa Ceia','Orquestra Santa Ceia'],real:['Culto','Orquestra Culto']},OR=Object.keys(TIPO),TELAS={sim:'Simulador',exp:'Explicação da Orquestra',cad:'Cadastrar Músicos'},
 tot=o=>soma(IDS.map(i=>+o?.[i]||0)),copia=x=>JSON.parse(JSON.stringify(x||{})),pl=(n,a,b)=>`${n} ${n==1?a:b}`,sinal=n=>n>0?'+'+n:n<0?'−'+-n:'0',junta=(a,b)=>Object.fromEntries(IDS.map(i=>[i,(+a?.[i]||0)+(+b?.[i]||0)]));
// o ideal soma exatamente quem existe: a ultima etapa fechada da tabela (de 4 em 4) e, para quem passar dela, as vagas que
// a etapa seguinte abre: primeiro onde ja tem gente (quem aceita a vaga sugerida nunca passa do ideal) e depois nas vozes abaixo do manual. Depois do fim da tabela, soma a ultima etapa com a do que sobrar
const etapa=n=>Math.floor(n/4)*4,daTab=(l,e,max)=>{const r=e%max;return Math.floor(e/max)*l[max/4-1]+(r?l[r/4-1]:0)};
// pr: escolhe entre os instrumentos possiveis. Primeiro a voz que esta abaixo do que o manual pede, depois a que esta igual e por
// fim a que ja passou, sempre na ordem soprano, contralto, tenor e baixo. Dentro da voz, a familia e o instrumento que mais faltam.
// O violino entra duas vezes nas listas: na posicao 0 o soprano e na ultima (VC) o contralto
const VC=MOO.length,VOZI=[...MOO.map(m=>m[1]),1],FAMK=[...MOO.map(m=>famI(m[0].split(' ')[0])),0],
 // fb: o que falta em cada voz para a ultima formacao fechada do manual. Ela vem antes das vagas da proxima
 pr=(l,f,fb)=>{const ff=[0,1,2].map(x=>soma(f.filter((_,k)=>FAMK[k]==x))),fv=[0,1,2,3].map(v=>soma(f.filter((_,k)=>VOZI[k]==v))),nota=k=>[fb?.[VOZI[k]]>0?1:0,Math.sign(fv[VOZI[k]]),-VOZI[k],ff[FAMK[k]],f[k]],c=l.map(k=>[k,nota(k)]),cmp=(a,b)=>{for(let i=0;i<5;i++)if(a[i]!=b[i])return b[i]-a[i];return 0};c.sort((a,b)=>cmp(a[1],b[1])||a[0]%VC-b[0]%VC);return c.filter(x=>!cmp(x[1],c[0][1])).map(x=>x[0])},
 sopV=(v,s1,id)=>id?Math.round(v*s1/id):0;
function idealDe(T,n,o){const e=etapa(n),em=x=>{const l=T.l.map(l=>l?daTab(l,x,T.max):0),s=daTab(T.v1,x,T.max);return[s,...l.slice(1),l[0]-s]},b=em(e),ab=em(e+4).map((x,k)=>x-b[k]),rl=MOO.map(m=>soma(m[0].split(' ').map(i=>+o[i]||0))),rs=sopV(rl[0],b[0],b[0]+b[VC]),
  f=[rs,...rl.slice(1),rl[0]-rs].map((x,k)=>b[k]-x),id=[...b];
 for(let c=n-e;c>0;c--){const l=ab.map((x,k)=>x>0?k:-1).filter(k=>k>=0);if(!l.length)break;const tem=l.filter(k=>k&&k<VC?f[k]<0:f[0]+f[VC]<0),m=pr(tem.length?tem:l,f)[0];ab[m]--;f[m]++;id[m]++}
 return{id:[id[0]+id[VC],...id.slice(1,VC)],s1:id[0],bv:[0,1,2,3].map(v=>soma(b.filter((_,k)=>VOZI[k]==v)))}}
// tam: quantos musicos contam para o ideal, com os candidatos. quem: a orquestra com eles, para saber onde falta mais. sop: violinos no soprano, quando ja se sabe
function diagnostico(o,simples,tam,quem,sop){const T=TABS[simples?1:0],q=tot(o),n=tam??q,I=idealDe(T,n,quem||o),val=i=>+o[i]||0,
  linhas=MOO.map((m,k)=>{const ids=m[0].split(' '),real=soma(ids.map(val)),ideal=T.l[k]?I.id[k]:null;return{k,ids,n:ids.map(i=>NOMES[i]).join(' / '),voz:ids[0]=='flauta'?0:ids[0]=='tuba'?5:m[1]+1,fam:famI(ids[0]),real,ideal,dif:ideal==null?null:real-ideal}}),
  fams=[0,1,2].map(f=>{const l=linhas.filter(x=>x.fam==f);return{n:FAM[f].n,c:FC[f],real:soma(l.map(x=>x.real)),ideal:soma(l.map(x=>x.ideal||0))}}),
  // no cadastro o violino e um so: ele e dividido entre soprano e contralto na proporcao da tabela, e a cada 4 sopranos 1 toca oitava acima
  vi=linhas[0],s1=I.s1,vs=sop??sopV(vi.real,s1,vi.ideal),viol=(s,t)=>{const o=Math.floor(s/4);return[o,s-o,t-s,0,0,0]},vr=viol(vs,vi.real),vd=viol(s1,vi.ideal||0),
  vozes=VOZES.map((v,k)=>{const l=linhas.slice(1).filter(x=>x.voz==k);return{n:v,c:CVOZ[k],real:soma(l.map(x=>x.real))+vr[k],ideal:soma(l.map(x=>x.ideal||0))+vd[k]}}),
  falta=linhas.filter(x=>x.dif<0).sort((a,b)=>a.dif-b.dif),sobra=linhas.filter(x=>x.dif>0).sort((a,b)=>b.dif-a.dif);
 return{n:q,vs,s1,vr,vd,bv:I.bv,linhas,fams,vozes,outros:val('outros'),falta,sobra,tf:-soma(falta.map(x=>x.dif)),ts:soma(sobra.map(x=>x.dif))}}
const NVOZ='Os violinos são divididos entre soprano e contralto na proporção da tabela. A cada 4 sopranos, 1 toca a 8ª acima.';
// distribui os candidatos que vao escolher, um por um, na voz que esta abaixo do manual.
// No empate, segue todos os caminhos: min e o que vale em todos eles; quando max passa de min, e opcao da pessoa
function distribui(d,q){const df=d.linhas.map(x=>x.dif==null?0:-x.dif),vt=df[0];df[0]=d.s1-d.vs;df.push(vt-df[0]);const rl=[d.vs,...d.linhas.slice(1).map(x=>x.ideal==null?0:x.real),d.linhas[0].real-d.vs],fb=a=>d.bv.map((x,v)=>x-soma(rl.map((y,k)=>VOZI[k]==v?y+a[k]:0)));let l=[df.map(()=>0)];
 for(let c=0;c<q;c++){const nv=new Map;for(const a of l){const f=df.map((x,k)=>x-a[k]),vv=vt-a[0]-a[VC]>0,pode=f.map((x,k)=>x>0&&(vv||k&&k<VC)?k:-1).filter(k=>k>=0);if(!pode.length)continue;
   for(const k of pr(pode,f,fb(a))){const b=[...a];b[k]++;if(nv.size<2000)nv.set(b.join(),b)}}if(!nv.size)break;l=[...nv.values()]}
 const mm=f=>{const v=l.map(f);return{min:Math.min(...v),max:Math.max(...v),um:v[0]}},R=d.linhas.map((_,k)=>mm(a=>k?a[k]:a[0]+a[VC]));R.vs=mm(a=>a[0]);R.vc=mm(a=>a[VC]);return R}
self.diagnostico=diagnostico;self.distribui=distribui;

let dc='',aba='ver',qual='real',edq='cadastrada',simples=store.get('dmodo')=='s',D=null,base='',S=null;
const OC=[...OR,'candidatos'],salva=()=>ORQ.find(x=>x.igreja==dc),temO=(o,k)=>!!o?.[k]&&tot(o[k])>0,chD=()=>'dgr-'+usuario+'-'+dc,limpoD=x=>{const r={definir:+x?.definir||0};for(const k of OC)r[k]=Object.fromEntries(IDS.map(i=>[i,+x?.[k]?.[i]||0]));return r},texto=()=>JSON.stringify(limpoD(D)),mudou=()=>!!D&&texto()!=base;
function abreD(n){dc=n;store.set('dcong-'+usuario,n);D=limpoD(salva());base=texto();S=null;const s=salva();
 try{const r=JSON.parse(store.get(chD())||'null');if(r){const x=limpoD(r);D.cadastrada=x.cadastrada;D.real=x.real}}catch{}
 qual=temO(s,'real')?'real':'cadastrada';edq=temO(s,'cadastrada')&&etapas()?'real':'cadastrada';tinhaO=jaTem();if(etapas())aba='cad';else if(aba=='cad')aba='ver'}
// enquanto falta a Orquestra Culto, o cadastro segue em duas etapas
let tinhaO='';const etapas=()=>!temO(salva(),'cadastrada')||!temO(salva(),'real'),jaTem=()=>OR.map(k=>temO(salva(),k)).join();
const guardaD=()=>store.set(chD(),mudou()?texto():'');
function escolheD(){const l=IG;$('sc').innerHTML=`<div class="sh"><h2>Congregação</h2><button class="t" id="cx">Cancelar</button></div>${l.length>7?'<input id="cb" placeholder="Buscar" aria-label="Buscar congregação">':''}${l.map(i=>{const o=ORQ.find(x=>x.igreja==i[0]);return`<button class="op" data-c="${esc(i[0])}" aria-pressed="${dc==i[0]}"><span>${esc(i[0])}<small>${o&&temO(o,'cadastrada')?pl(tot(o.cadastrada),'músico cadastrado','músicos cadastrados'):'Orquestra não cadastrada'}</small></span>${OK}</button>`}).join('')}`;
 $('cx').onclick=()=>fecha('sh');if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('.op').forEach(o=>o.hidden=!norm(o.dataset.c).includes(norm(e.target.value)));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{abreD(o.dataset.c);fecha('sh');telaD();scrollTo(0,0)});mostraD('sh')}
const seg=(id,l,v,rot)=>`<div class="seg${l.length==2?' dois':''}" id="${id}" role="group" aria-label="${rot}">${l.map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k==v}">${t}</button>`).join('')}</div>`,
 vazio=(h,t,ir,b)=>`<section class="card vaz"><h2>${h}</h2><p class="m2">${t}</p><button type="button" class="p" data-ir="${ir}">${b}</button></section>`,
 semCad=()=>vazio('Orquestra não cadastrada','Cadastre quantos músicos a comum tem em cada instrumento para ver o diagnóstico.','cadastrada','Cadastrar Orquestra'),
 
 tiles=l=>`<dl class="tri">${l.map(([t,v,s])=>`<div><dt>${t}</dt><dd>${v}${s?`<small>${s}</small>`:''}</dd></div>`).join('')}</dl>`;

/* diagnostico */
// anel das familias: por fora a orquestra, por dentro o ideal
const setor=(r,R,a,b)=>{b=Math.min(b,a+.99999);const q=(R_,t)=>[100+R_*Math.sin(t*2*Math.PI),100-R_*Math.cos(t*2*Math.PI)].map(x=>x.toFixed(2)).join(' '),g=b-a>.5?1:0;return`M${q(R,a)}A${R} ${R} 0 ${g} 1 ${q(R,b)}L${q(r,b)}A${r} ${r} 0 ${g} 0 ${q(r,a)}Z`},
 fatias=(l,k)=>{const t=soma(l.map(f=>f[k]))||1;let a=0;return l.filter(f=>f[k]).map(f=>{const b=a+f[k]/t,x=[f,a,b];a=b;return x})},pcD=(v,l,k)=>Math.round(v/(soma(l.map(f=>f[k]))||1)*100);
const anel=l=>`<div class="anel"><svg viewBox="0 0 200 200" role="img" aria-label="${l.map(f=>`${f.n}: ${pcD(f.real,l,'real')}%, ideal ${pcD(f.ideal,l,'ideal')}%`).join('. ')}">${fatias(l,'real').map(([f,a,b])=>`<path d="${setor(67,96,a,b)}" fill="${f.c}"/>`).join('')}${fatias(l,'ideal').map(([f,a,b])=>`<path class="idr" d="${setor(53,62,a,b)}" fill="${f.c}"/>`).join('')}<text x="100" y="104" class="ct">${soma(l.map(f=>f.real))}</text><text x="100" y="121" class="cs">músicos</text></svg><ul>${l.map(f=>`<li><i style="background:${f.c}"></i><span>${f.n}<small>${f.real} de ${f.ideal}</small></span><b>${pcD(f.real,l,'real')}%<small>ideal ${pcD(f.ideal,l,'ideal')}%</small></b></li>`).join('')}</ul></div><p class="nota anl">Anel de fora: a orquestra. Anel de dentro: o ideal.</p>`;
// massa sonora: quantidade e porcentagem de cada voz, real e ideal
const sitN=x=>x<0?'abaixo':x?'acima':'ok',temF=l=>l.some(f=>f.fut!=null),NFUT='Futura: a orquestra com os candidatos. Quem ainda não tem instrumento conta na vaga sugerida.',
 massa=l=>{const t=temF(l),cs=[['real','Hoje'],...(t?[['fut','Futura']]:[]),['ideal','Ideal']];return`<table class="cp mas"><thead><tr><th>Voz</th>${cs.map(c=>`<th class="n">${c[1]}</th>`).join('')}</tr></thead><tbody>${l.map(f=>`<tr><td>${f.n}</td>${cs.map(([k])=>`<td class="n"><b class="id${k==(t?'fut':'real')?' '+sitN(f[k]-f.ideal):''}">${f[k]}</b><small>${pcD(f[k],l,k)}%</small></td>`).join('')}</tr>`).join('')}<tr class="f tz"><td>Total</td>${cs.map(([k])=>`<td class="n">${soma(l.map(f=>f[k]))}</td>`).join('')}</tr></tbody></table><div class="leg">${[['ok','Igual ao ideal'],['abaixo','Falta'],['acima','Sobra']].map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div>${t?`<p class="nota anl">${NFUT}</p>`:''}`};
const ols=(l,c,v=x=>Math.abs(x.dif))=>l.length?`<ol>${l.map(x=>`<li><span>${esc(x.n)}</span><b class="id ${c}">${v(x)}</b></li>`).join('')}</ol>`:'<p class="m2">Nenhum.</p>';
const marca=x=>`<b class="id ${x.dif==null?'':x.dif>0?'acima':x.dif<0?'abaixo':'ok'}">${x.dif==null?'–':x.dif?sinal(x.dif):'Certo'}</b>`;
// a partir de quantos musicos o instrumento entra na tabela
const desde=k=>{const l=TABS[simples?1:0].l[k],i=l?l.findIndex(x=>x>0):-1;return i<0?0:4*(i+1)},zero=x=>!x.real&&!x.ideal,
 // todos os instrumentos do modo escolhido, mesmo os que ainda nao entram pela quantidade de musicos
 daFam=(d,f)=>d.linhas.filter(x=>x.fam==f&&x.ideal!=null);
const txV=v=>v.max>v.min?v.min?`${v.min} a ${v.max}`:'Opção':v.min||'';
// tabela por instrumento: a orquestra de hoje, os candidatos que ja tem instrumento, o ideal com todos eles e as vagas de quem vai escolher
const vgI=(g,x)=>txV(g.vaga(x))?`<b class="id ${g.vaga(x).min?'ok':'abaixo'}">${txV(g.vaga(x))}</b>`:'–';
// o violino aberto em soprano 8a acima, soprano e contralto: real, candidatos, ideal, diferenca e vagas
const subV=(d,g)=>{const x=d.linhas[0];if(!x.real&&!x.ideal&&!g.ent(x))return[];const fs=Math.max(0,d.vd[1]-g.jv[1]),s=q=>Math.min(q,fs),vg=[{min:g.vs.min-s(g.vs.min),max:g.vs.max-s(g.vs.max)},{min:s(g.vs.min),max:s(g.vs.max)},g.vc];
 return['Soprano 8ª Acima','Soprano','Contralto'].map((n,i)=>({n,real:d.vr[i],ca:g.jv[i]-d.vr[i],ideal:d.vd[i],dif:g.jv[i]-d.vd[i],v:vg[i]}))};
const vgT=v=>txV(v)?`<b class="id ${v.min?'ok':'abaixo'}">${txV(v)}</b>`:'–';
function tabela(d,g){const cel=(...v)=>v.filter(x=>x!==null).map(x=>`<td class="n">${x}</td>`).join(''),c=g.ci>0,v=g.q>0,e=g.ent,sm=(l,f)=>soma(l.map(f)),mais=x=>x?'+'+x:'–';
 return`<table class="cp ct${c+v}"><thead><tr><th>Instrumento</th><th class="n">Atual</th>${c?'<th class="n">Cand.</th>':''}<th class="n">Ideal</th><th class="n">${c&&v?'Dif.':'Diferença'}</th>${v?'<th class="n">Vagas</th>':''}</tr></thead><tbody>${[0,1,2].map(f=>{const l=daFam(d,f),lt=d.linhas.filter(x=>x.fam==f),t=d.fams[f];
  return`<tr class="f"><td>${t.n}</td>${cel(t.real,c?mais(sm(lt,e)):null,t.ideal,sinal(t.real+sm(lt,e)-t.ideal),v?sm(l,x=>g.vaga(x).min)||'–':null)}</tr>${l.map(x=>`<tr${zero(x)&&!e(x)?' class="ze"':''}><td>${esc(x.n)}${zero(x)&&desde(x.k)?`<small>a partir de ${desde(x.k)}</small>`:''}</td>${cel(x.real,c?e(x)?`<b class="id ${passou(x,e(x))?'acima':'ok'}">+${e(x)}</b>`:'–':null,x.ideal??'–',zero(x)&&!e(x)?'–':marca({dif:x.dif==null?null:x.dif+e(x)}),v?vgI(g,x):null)}</tr>${x.k?'':subV(d,g).map(y=>`<tr class="sub"><td>${y.n}</td>${cel(y.real,c?y.ca?sinal(y.ca):'–':null,y.ideal,marca(y),v?vgT(y.v):null)}</tr>`).join('')}`).join('')}`}).join('')}${d.outros||g.entra.outros?`<tr><td>Outros</td>${cel(d.outros,c?mais(+g.entra.outros||0):null,'–','–',v?'–':null)}</tr>`:''}</tbody></table>`}
function foraT(d,g){const fora=d.linhas.filter(x=>x.ideal==null&&(x.real||g?.ent(x))),ou=d.outros||g?.entra.outros;return fora.length||ou?`${[fora.length&&juntaE(fora.map(x=>`${x.n} (${x.real+(g?.ent(x)||0)})`))+(fora.length>1?' não fazem':' não faz')+' parte da orquestra simplificada',ou&&'Outros não têm quantidade ideal'].filter(Boolean).join('. ')}. ${fora.length+(ou?1:0)>1?'Contam':'Conta'} no total de músicos.`:''}
const notaFora=(d,g)=>{const t=foraT(d,g);return t?`<p class="nota">${esc(t)}</p>`:''};
// junta a orquestra escolhida com os candidatos. O ideal e um so: o da orquestra com todos eles
function dadosO(s,k,com=1){const entra=com?s.candidatos:{},q=com?s.definir:0,ci=tot(entra),n=tot(s[k])+ci+q,jt=junta(s[k],entra),d=diagnostico(s[k],simples,n,jt),dc_=diagnostico(jt,simples,n),v=distribui(dc_,q),fu=copia(jt);v.forEach((x,k)=>{if(x.um)fu[princ(k)]=(+fu[princ(k)]||0)+x.um});if(ci+q){const z=diagnostico(fu,simples,n,jt,dc_.vs+v.vs.um).vozes;d.vozes.forEach((x,i)=>x.fut=z[i].real)}const ent=x=>soma(x.ids.map(i=>+entra[i]||0));return{d,n,ci,q,entra,ent,jv:dc_.vr,vs:v.vs,vc:v.vc,falta:dc_.falta,sobra:dc_.sobra,vaga:x=>v[x.k],op:v.some(x=>x.max>x.min)}}
// o candidato deixa o instrumento acima do ideal?
const passou=(x,e)=>x.real+e>(x.ideal||0),
 notaG=g=>{return[g.ci?'Candidato em verde entra onde a orquestra precisa; em vermelho, passa do ideal':'',g.op?'Em Opção, a necessidade é igual e a pessoa escolhe':''].filter(Boolean).map(x=>x+'.').join(' ')};
function ver(){const s=salva();if(!temO(s,'cadastrada'))return semCad();const g=dadosO(s,qual),d=g.d,nc=g.ci+g.q;
 return`<section class="card fim dgr">${tiles([[TIPO[qual][1],d.n],['Candidatos',nc],['Total',g.n]])}${nc?`<div><h3 class="lct">Candidatos</h3><ul class="lcd">${IDS.filter(i=>s.candidatos[i]).map(i=>`<li><span>${NOMES[i]}</span><b>${s.candidatos[i]}</b></li>`).join('')}${g.q?`<li><span>Sem instrumento</span><b>${g.q}</b></li>`:''}</ul></div>`:''}</section>
 <section class="card dgt"><h2>Instrumentos</h2>${tabela(d,g)}${d.linhas[0].real?`<p class="nota">${NVOZ}</p>`:''}${notaG(g)?`<p class="nota">${notaG(g)}</p>`:''}${notaFora(d,g)}</section>
 <section class="card fim dgr"><div class="filt"><div><h3>Falta</h3>${ols(g.falta,'abaixo')}</div><div><h3>Sobra</h3>${ols(g.sobra,'acima')}</div></div></section>
 <section class="card fim dgr"><div><h2>Famílias</h2>${anel(d.fams)}</div></section>
 <section class="card fim dgr"><div><h2>Massa Sonora</h2>${massa(d.vozes)}</div></section>`}

/* cadastro: um botao so, que pergunta o que a pessoa quer cadastrar */
function novoCad(){const it=(k,c,t,x)=>`<button type="button" data-nv="${k}" style="--k:${c}"><i class="im"><svg class="ic" viewBox="0 0 24 24">${ICO[k]}</svg></i><span>${t}<small>${x}</small></span></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>O que deseja cadastrar?</h2><button class="t" id="cx">Cancelar</button></div><div class="mop">${it('mus','#1F6FC4','Músico','Quem já faz parte da orquestra')}${it('can','#E07B00','Candidato','Quem ainda vai entrar')}</div>`;
 $('cx').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-nv]').forEach(b=>b.onclick=()=>{if(b.dataset.nv=='can')return cadCan();fecha('sh');abreCad()});mostraD('sh')}
const abreCad=()=>{edq=etapas()&&temO(salva(),'cadastrada')?'real':qual;aba='cad';telaD();scrollTo(0,0)};
// editar dados: troca ou remove um musico ou candidato
function editaD(tipo='mus',de0=''){const s=salva(),mus=tipo=='mus',de=mus?s.cadastrada:{...s.candidatos,sem:s.definir},nm=i=>i=='sem'?'Sem instrumento':i=='outros'?'Outros Instrumentos':NOMES[i],tem=[...IDS,'sem'].filter(i=>+de[i]),op=(l,v)=>l.map(([k,t])=>`<option value="${k}"${k==v?' selected':''}>${esc(t)}</option>`).join('');
 const e={de:tem.includes(de0)?de0:'',pa:'',n:1,cu:1};
 $('sc').innerHTML=`<div class="sh"><h2>Editar Dados</h2><button class="t" id="cx">Cancelar</button></div><div class="seg dois" id="edt" role="group" aria-label="O que editar">${[['mus','Músico'],['can','Candidato']].map(([k,t])=>`<button type="button" data-k="${k}" aria-pressed="${k==tipo}">${t}</button>`).join('')}</div>${tem.length?`<label class="slt"><span>Instrumento atual</span><select id="ede">${op([['','Selecionar'],...tem.map(i=>[i,`${nm(i)} (${de[i]})`])],e.de)}</select></label><label class="slt"><span>Trocar para</span><select id="epa"></select></label><div class="inst stp" id="eqt"><span>Quantidade</span><button type="button" data-x="-1" aria-label="Diminuir">−</button><b id="enq"></b><button type="button" data-x="1" aria-label="Aumentar">+</button></div>${mus?'<button type="button" class="chv" role="switch" id="ecu"><span>Toca no culto<small id="ecs"></small></span><i></i></button>':''}<p class="epv" id="epv" role="status"></p><p id="cer" class="erro" role="alert" hidden></p><button class="p vd" id="cok">Salvar Alteração</button>`:`<p class="m2 evz">${mus?'Nenhum músico cadastrado.':'Nenhum candidato cadastrado.'}</p>`}<button type="button" class="t cheio" id="etd">${mus?'Ver Todos os Músicos':'Ver Todos os Candidatos'}</button>`;
 $('cx').onclick=()=>fecha('sh');$('edt').onclick=x=>{const k=x.target.dataset.k;if(k&&k!=tipo)editaD(k)};$('etd').onclick=()=>{if(!mus)return cadCan();fecha('sh');abreCad()};
 if(tem.length){
  // quantos dos que saem tocam no culto: quem nao toca sai primeiro, a nao ser que a pessoa diga o contrario
  const cul=()=>{const c=+s.real[e.de]||0,fora=(+de[e.de]||0)-c,min=Math.max(0,e.n-fora),max=Math.min(e.n,c);return{min,max,q:e.cu?max:min}};
  const pinta=()=>{const max=+de[e.de]||1;e.n=Math.min(max,Math.max(1,e.n));$('enq').textContent=e.n;const[a,b]=$('eqt').querySelectorAll('button');a.disabled=e.n<2;b.disabled=!e.de||e.n>=max;$('eqt').hidden=max<2;
   const dest=[['','Selecionar'],...(mus?[]:[['sem','Sem instrumento']]),...IDS.map(i=>[i,nm(i)])].filter(([k])=>k!=e.de||!k);$('epa').innerHTML=op([...dest,['x',mus?'Remover da orquestra':'Remover candidato']],e.pa);if(e.pa==e.de)e.pa='';
   if(mus){const c=cul();$('ecu').hidden=!e.de||!c.max;$('ecu').disabled=c.min==c.max;$('ecu').setAttribute('aria-checked',!!c.q);$('ecs').textContent=e.n>1&&c.q?`${c.q} de ${e.n}`:`${+s.real[e.de]||0} de ${de[e.de]} tocam no culto`}
   const ok=e.de&&e.pa;$('cok').disabled=!ok;$('epv').hidden=!ok;if(ok)$('epv').innerHTML=[[e.de,-e.n],[e.pa,e.n]].filter(([i])=>i!='x').map(([i,x])=>`<span>${esc(nm(i))} <b>${+de[i]||0}</b> para <b>${(+de[i]||0)+x}</b></span>`).join('')};
  pinta();$('ede').onchange=x=>{e.de=x.target.value;e.n=1;e.cu=1;if(e.pa==e.de)e.pa='';pinta()};$('epa').onchange=x=>{e.pa=x.target.value;pinta()};$('eqt').onclick=x=>{const d=x.target.closest('[data-x]');if(d){e.n+=+d.dataset.x;pinta()}};if(mus)$('ecu').onclick=()=>{e.cu=e.cu?0:1;pinta()};
  $('cok').onclick=async()=>{const n=limpoD(s),move=(o,q)=>{o[e.de]=(+o[e.de]||0)-q;if(e.pa!='x')o[e.pa]=(+o[e.pa]||0)+q},b=$('cok');
   if(mus){move(n.cadastrada,e.n);move(n.real,cul().q)}else{const o={...n.candidatos,sem:n.definir};move(o,e.n);n.definir=o.sem;delete o.sem;n.candidatos=o}
   if(mus&&!tot(n.cadastrada)){$('cer').textContent='A orquestra não pode ficar sem nenhum músico.';$('cer').hidden=false;return}
   if(mudou()){$('cer').textContent='Há um cadastro não salvo. Salve em Cadastrar Músicos antes de editar.';$('cer').hidden=false;return}
   b.disabled=true;b.textContent='Salvando...';$('cx').disabled=true;const q=qual;await envia(n,()=>{aba='ver';qual=temO(salva(),q)?q:'cadastrada';fecha('sh');avisa(e.pa=='x'?'Removido.':'Alteração salva.')},m=>{$('cx').disabled=false;b.textContent='Salvar Alteração';b.disabled=false;$('cer').textContent=m;$('cer').hidden=false})}}
 mostraD('sh');$('sh').scrollTop=0}
// − quantidade +, usado em todos os cadastros. O numero tambem pode ser digitado
const conta=(id,t,v,sub='',cl='')=>`<div class="inst stp${cl}"><label for="q-${id}">${esc(t)}${sub?`<small>${sub}</small>`:''}</label><button type="button" data-q="${id}" data-x="-1" aria-label="Tirar ${esc(t)}"${v?'':' disabled'}>−</button><input id="q-${id}" data-d="${id}" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="0" value="${v||''}"><button type="button" data-q="${id}" data-x="1" aria-label="Colocar ${esc(t)}">+</button></div>`;
// liga os botoes e o campo. ajusta devolve o valor permitido, e avisa quando precisa. fim = a pessoa terminou de digitar
function ligaConta(raiz,le,poe,depois,ajusta=(i,v)=>v){const muda=(id,v,fim)=>{const q=raiz.querySelector('#q-'+id),n=ajusta(id,Math.max(0,v),fim);if(n===null)return;poe(id,n);q.value=n||'';q.previousElementSibling.disabled=!n;depois(id)},lido=e=>+e.target.value.replace(/\D/g,'').slice(0,3)||0;
 raiz.addEventListener('click',e=>{const b=e.target.closest('[data-q]');if(b)muda(b.dataset.q,le(b.dataset.q)+ +b.dataset.x,1)});
 raiz.addEventListener('input',e=>{const id=e.target.dataset.d;if(id)muda(id,lido(e),0)});
 raiz.addEventListener('change',e=>{const id=e.target.dataset.d;if(id)muda(id,lido(e),1)});
 raiz.addEventListener('keydown',e=>{if(e.key!='Enter'||!e.target.dataset?.d)return;e.preventDefault();const l=[...raiz.querySelectorAll('[data-d]')],n=l[l.indexOf(e.target)+1];n?n.focus():e.target.blur()})}
// candidatos: a pessoa diz quantos sao, e cada instrumento escolhido sai do numero dos sem instrumento
function cadCan(){const s=salva(),v=copia(s.candidatos),com=()=>soma(IDS.map(i=>+v[i]||0));let total=com()+s.definir;const foto=()=>JSON.stringify([total,IDS.map(i=>+v[i]||0)]),ini=foto();
 $('sc').innerHTML=`<div class="sh"><h2>Cadastrar Candidatos</h2><button class="t" id="cx">Cancelar</button></div><div id="dcc">${conta('total','Candidatos',total,'Quantos são ao todo',' dst')}<div class="inst stp smi"><span>Sem instrumento</span><b id="smi"></b></div>${FAM.map((f,k)=>`<h3 class="fnm">${f.n}</h3>${IDS.filter(i=>famI(i)==k).map(i=>conta(i,i=='outros'?'Outros Instrumentos':NOMES[i],v[i])).join('')}`).join('')}</div><p id="cer" class="erro" role="alert" hidden></p><button class="p vd" id="cok">Salvar</button>`;
 const pinta=()=>{$('smi').textContent=Math.max(0,total-com());$('cok').disabled=foto()==ini};pinta();
 ligaConta($('dcc'),i=>i=='total'?total:+v[i]||0,(i,x)=>{if(i=='total')total=x;else v[i]=x},pinta,(i,x,fim)=>{const c=com();
  if(i=='total'){if(x>=c)return x;if(!fim){$('cok').disabled=true;return null}avisa(`${pl(c,'candidato já tem','candidatos já têm')} instrumento. Tire o instrumento primeiro.`);return c}
  const livre=total-c+(+v[i]||0);if(x<=livre)return x;avisa(total?'Todos os candidatos já têm instrumento. Aumente o número de candidatos.':'Informe primeiro quantos são os candidatos.');return livre});$('cx').onclick=()=>fecha('sh');
 $('cok').onclick=async()=>{const b=$('cok');b.disabled=true;b.textContent='Salvando...';$('dcc').inert=$('cx').disabled=true;const a=aba,q=qual,e=edq,rasc=mudou()?copia(D):null;
  await envia({...limpoD(salva()),definir:total-com(),candidatos:v},()=>{aba=a=='cad'?'cad':'ver';qual=q;edq=e;if(rasc){D.cadastrada=rasc.cadastrada;D.real=rasc.real;guardaD()}fecha('sh');avisa('Candidatos salvos.')},m=>{$('dcc').inert=$('cx').disabled=false;b.textContent='Salvar';pinta();$('cer').textContent=m;$('cer').hidden=false})};mostraD('sh');$('sh').scrollTop=0}

/* simulador: nada do que se faz aqui muda o cadastro */
const base_=()=>salva()[qual],novoS=()=>{S={q:qual,o:copia(base_())}};
// no simulador as duplas contam juntas, como na tabela
const GR=[...MOO.map((m,k)=>({ids:m[0].split(' '),p:princ(k),k})),{ids:['outros'],p:'outros',k:-1}].map(g=>({...g,n:g.ids.map(i=>NOMES[i]).join(' / ')})),qG=(o,g)=>soma(g.ids.map(i=>+o[i]||0)),mudS=()=>GR.map(g=>[g.n,qG(S.o,g)-qG(base_(),g)]).filter(x=>x[1]),
 poeS=(p,x)=>{const g=GR.find(y=>y.p==p),i=x>0?p:g.ids.slice().sort((a,b)=>(+S.o[b]||0)-(+S.o[a]||0))[0];S.o[i]=Math.max(0,(+S.o[i]||0)+x)};
function sim(){const s=salva();if(!temO(s,'cadastrada'))return semCad();
 if(!S||S.q!=qual)novoS();const nc=tot(s.candidatos)+s.definir,d=diagnostico(S.o,simples),a=diagnostico(base_(),simples),mu=mudS();
 const era=(x,y)=>x==y?'':'antes '+y;
 return`<section class="card fim dgr"><div><div class="cbt"><h2>Simulador</h2><button type="button" class="pdf" id="spdf">Gerar PDF</button></div><p class="m2"><b>${TIPO[qual][1]}.</b> Teste à vontade: nada aqui muda o cadastro.${nc?' Os candidatos não entram na conta.':''}</p></div>${tiles([['Músicos',d.n,era(d.n,a.n)],['Falta',d.tf,era(d.tf,a.tf)],['Sobra',d.ts,era(d.ts,a.ts)]])}${mu.length?`<div><h3 class="lct">O que mudou</h3><ul class="lcd">${mu.map(([n,x])=>`<li><span>${esc(n)}</span><b>${sinal(x)}</b></li>`).join('')}</ul></div>`:''}</section>
 ${FAM.map((f,k)=>k>2&&!S.o.outros&&!base_().outros?'':`<section class="fam"><h2>${f.n}<b>${soma(f.g.flat().map(n=>S.o[IDS[INST.indexOf(n)]]||0))}</b></h2><div class="lista">${GR.filter(g=>famI(g.p)==k&&(g.k<0||d.linhas[g.k].ideal!=null)).map(g=>{const x=d.linhas[g.k],q=qG(S.o,g);return`<div class="inst stp"><span>${esc(g.n)}<small>${!x||x.ideal==null?'sem ideal':`ideal ${x.ideal}`}</small></span><button type="button" data-p="${g.p}" data-x="-1" aria-label="Tirar ${esc(g.n)}"${q?'':' disabled'}>−</button><b class="id ${!x||x.dif==null?'':x.dif>0?'acima':x.dif<0?'abaixo':'ok'}">${q}</b><button type="button" data-p="${g.p}" data-x="1" aria-label="Colocar ${esc(g.n)}">+</button></div>`}).join('')}</div></section>`).join('')}${notaFora(d)}`}
// redesenha sem a tela pular do lugar em que a pessoa tocou
function fica(sel,f){const y=()=>$('dcorpo').querySelector(sel)?.getBoundingClientRect().top,a=y();f();telaD();const b=y();if(a!=null&&b!=null)scrollBy(0,b-a)}


/* PDF: a pessoa escolhe as orquestras e as partes */
const PDFP={fs:'Falta e Sobra',fam:'Famílias',voz:'Massa Sonora',tab:'Tabela de Instrumentos',can:'Candidatos e Vagas'};
function opcoesPDF(){const si=aba=='sim'&&!!S,s=si?{real:copia(S.o),candidatos:{},definir:0}:salva(),rs=si?['real']:OR.filter(k=>temO(s,k));if(si&&!tot(S.o))return avisa('A simulação está sem nenhum músico.');let on;try{on=JSON.parse(store.get('dpdf')||'null')}catch{}on={cadastrada:1,real:1,...Object.fromEntries(Object.keys(PDFP).map(k=>[k,1])),...on};
 if(!si&&mudou())avisa('Há um cadastro não salvo. O PDF sai com os dados já salvos.');
 const padrao=limpo(`${si?'Simulação Orquestral':`Diagnóstico Orquestral - ${dc}`} - ${br(hoje()).replace(/\//g,'-')}`),ch=(k,t)=>`<button type="button" class="chv" role="switch" data-k="${k}" aria-checked="${!!on[k]}"><span>${t}</span><i></i></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>Gerar PDF</h2><button class="t" id="cx">Cancelar</button></div><p class="dica">Modo Orquestra ${simples?'Simplificada':'Completa'}. ${si?'O PDF é só da simulação, sem o nome da comum. ':''}Escolha o que deve aparecer.</p><div class="dop">${si?'':`<span class="rot">Orquestras</span>${rs.map(k=>ch(k,TIPO[k][1])).join('')}`}<span class="rot">Conteúdo</span>${Object.entries(PDFP).filter(([k])=>!si||k!='can').map(([k,t])=>ch(k,t)).join('')}</div><label for="np"><span>Nome do Arquivo</span></label><textarea id="np" rows="2" maxlength="120" enterkeyhint="done">${esc(padrao)}</textarea><button class="p vm" id="gp">Gerar PDF</button>`;
 const pode=()=>$('gp').disabled=!(si||rs.some(k=>on[k]))||!Object.keys(PDFP).some(k=>on[k]&&k!='can');pode();
 $('sc').querySelectorAll('.chv').forEach(b=>b.onclick=()=>{const k=b.dataset.k;on[k]=on[k]?0:1;b.setAttribute('aria-checked',!!on[k]);store.set('dpdf',JSON.stringify(on));pode()});
 $('cx').onclick=()=>fecha('sh');$('np').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}};
 $('gp').onclick=async()=>{const n=(limpo($('np').value)||padrao)+'.pdf';$('gp').disabled=true;try{await carregaPDF();entrega(fazPDFD(s,si?rs:rs.filter(k=>on[k]),on,si),n)}catch(e){console.error(e);avisa('Não foi possível gerar o PDF. Tente de novo.')}fecha('sh')};mostraD('sh')}
// pecas de desenho do PDF, usadas no diagnostico e no relatorio das orquestras
const pecasD=f=>{const{d,L,W,S,pt}=f,CZ=[212,217,226],
  lt=t=>lim(String(t).replace(/−/g,'-').replace(/–/g,'-')),
  // texto que diminui ate caber na largura
  tx=(t,x,y,z,c=pt,b=0,al='left',w=0)=>{S(z,c,b);t=lt(t);while(w&&z>5.5&&d.getTextWidth(t)>w)d.setFontSize(z-=.25);d.text(t,x,y,{align:al})},
  linha=(x,y,w)=>d.setDrawColor(...CZ).setLineWidth(.2).line(x,y,x+w,y),tit=(t,X,Y)=>tx(t,X,Y+3.4,10.5,AZUL,1),
  faixa=(t,v,y)=>{d.setFillColor(...AZUL);d.roundedRect(L,y,W,8.5,1.4,1.4,'F');tx(t,L+4,y+5.8,11,[255,255,255],1);tx(v,L+W-4,y+5.8,9.5,[255,255,255],0,'right');return y+13};
 const duasL=(t,a,b,o)=>({h:z=>(t?6:0)+5.5+Math.max(1,a.l.length,b.l.length)*4.8*z+(o?4.5:0),d:(X,w,Y,z)=>{const y0=Y;if(t){tit(t,X,Y);Y+=6}const q=w/2-3,lado=(x,g)=>{tx(g.t,x,Y+3.2,9,AZUL,1);if(!g.l.length)tx('Nenhum',x,Y+3.5+4.8*z,8.5,[90,100,112]);g.l.forEach(([n,v],i)=>{const y=Y+3.5+(i+1)*4.8*z;tx(`${i+1}. ${n}`,x,y,8.5,pt,0,'left',q-(v?g.t=='Pode entrar'?10:6:1));if(v)tx(v,x+q,y,8.5,g.c,1,'right')})};lado(X,a);lado(X+w/2+3,b);const e=Y+5.5+Math.max(1,a.l.length,b.l.length)*4.8*z;d.setDrawColor(176,188,204).setLineWidth(.2).line(X+w/2,Y+.5,X+w/2,e-1);if(o)tx(o,X,e+2.8,7.5,[70,84,106],0,'left',w)}}),
  fatP=(X,Y,r,R,a,b,c)=>{const n=Math.max(2,Math.ceil((b-a)*90)),q=(k,t)=>[X+k*Math.sin(t*2*Math.PI),Y-k*Math.cos(t*2*Math.PI)],l=[];for(let i=0;i<=n;i++)l.push(q(R,a+(b-a)*i/n));for(let i=n;i>=0;i--)l.push(q(r,a+(b-a)*i/n));d.setFillColor(...c);d.lines(l.slice(1).map((p,i)=>[p[0]-l[i][0],p[1]-l[i][1]]),l[0][0],l[0][1],[1,1],'F',true)},
  claro=c=>c.map(x=>Math.round(x+(255-x)*.5)),
  anelP=l=>({h:z=>8+36*z+4,d:(X,w,Y,z)=>{tit('Famílias',X,Y);const R=Math.min(18*z,(w-45)/2),cx=X+R+1,cy=Y+8+18*z;fatias(l,'real').forEach(([f,a,b])=>fatP(cx,cy,R*.7,R,a,b,rgbH(f.c)));fatias(l,'ideal').forEach(([f,a,b])=>fatP(cx,cy,R*.55,R*.645,a,b,claro(rgbH(f.c))));d.setDrawColor(255,255,255).setLineWidth(.5);for(const[k,r1,r2]of[['real',.7,1],['ideal',.55,.645]]){const q=fatias(l,k);if(q.length>1)q.forEach(([,a])=>{const s_=Math.sin(a*2*Math.PI),c_=Math.cos(a*2*Math.PI);d.line(cx+R*r1*s_,cy-R*r1*c_,cx+R*r2*s_,cy-R*r2*c_)})}
   tx(soma(l.map(f=>f.real)),cx,cy+1.2,13*z,AZUL,1,'center');tx('músicos',cx,cy+4.6*z,7.5,[70,84,106],0,'center');const x0=cx+R+6,x1=X+w;l.forEach((f,i)=>{const y=cy+(i-1)*10.5*z;d.setFillColor(...rgbH(f.c));d.roundedRect(x0,y-2.4,2.8,2.8,.6,.6,'F');tx(f.n,x0+4.6,y,9,pt,1);tx(`${f.real} de ${f.ideal}`,x0+4.6,y+3.7,7.5,[70,84,106]);tx(pcD(f.real,l,'real')+'%',x1,y,9,pt,1,'right');tx(`ideal ${pcD(f.ideal,l,'ideal')}%`,x1,y+3.7,7.5,[70,84,106],0,'right')});tx('Anel de fora: a orquestra. Anel de dentro: o ideal.',X,Y+8+36*z+3.4,7,[70,84,106],0,'left',w)}}),
  colP=l=>{const t=temF(l),cs=[['real','Hoje'],...(t?[['fut','Futura']]:[]),['ideal','Ideal']];return{h:z=>12+(l.length+1)*6.9*z+(t?8:0),d:(X,w,Y,z)=>{tit('Massa Sonora',X,Y);const a=6.9*z,y0=Y+11.5,c=(t?[.5,.7,.9]:[.62,.88]).map(v=>X+w*v);tx('Voz',X+1.5,Y+9.6,8,AZUL,1);cs.forEach((q,i)=>tx(q[1],c[i],Y+9.6,8,AZUL,1,'center'));linha(X,y0,w);
   l.forEach((v,i)=>{const b=y0+a*i+a/2+1.1;tx(v.n,X+1.5,b,8.5,pt,0,'left',w*.38);cs.forEach(([k],j)=>{tx(v[k],c[j]-1.8,b,9,k==(t?'fut':'real')?COR[sitN(v[k]-v.ideal)]:pt,1,'right');tx(pcD(v[k],l,k)+'%',c[j]+7,b,7.5,[70,84,106],0,'right')});linha(X,y0+a*(i+1),w)});
   const y=y0+a*l.length,b=y+a/2+1.1;d.setFillColor(...FAZ.fillColor);d.rect(X,y,w,a,'F');tx('Total',X+1.5,b,8.5,AZUL,1);cs.forEach(([k],j)=>tx(soma(l.map(v=>v[k])),c[j]-1.8,b,8.5,AZUL,1,'right'));if(t){S(7,[70,84,106]);d.text(d.splitTextToSize(lim(NFUT),w),X,y+a+3.4)}}}},
  // tabela desenhada com a altura de linha que preenche a folha
  grade=(X,w,Y,H,cols,linhas,fixo)=>{const a=fixo||Math.min(9,H/(linhas.length+1)),z=Math.min(9,a*1.75),px=i=>X+w-soma(cols.slice(i+1).map(c=>c[1]))-cols[i][1]/2,nw=w-soma(cols.map(c=>c[1]));tx('Instrumento',X+2,Y+a*.66,z-.5,AZUL,1);cols.forEach((c,i)=>tx(c[0],px(i),Y+a*.66,z-.5,AZUL,1,'center',c[1]-1));linha(X,Y+a,w);
   linhas.forEach((l,i)=>{const y=Y+a*(i+1),b=y+a*.5+z*.125;if(l.f){d.setFillColor(...FAIXA.fillColor);d.rect(X,y,w,a,'F')}tx(l.n,X+(l.sub?5.5:2),l.o?y+a*.5-.35:b,z,l.f?[255,255,255]:l.ze?[120,130,142]:pt,l.f,'left',nw-(l.sub?6.5:3));if(l.o)tx(l.o,X+2,y+a*.5+z*.3,z-2.5,[120,130,142]);l.v.forEach((v,j)=>{const[q,c]=Array.isArray(v)?v:[v];tx(q,px(j),b,z,l.f?[255,255,255]:c||(l.ze?[120,130,142]:pt),l.f||!!c,'center')});if(!l.f)linha(X,y+a,w)});return Y+a*(linhas.length+1)};
 return{lt,tx,linha,tit,faixa,duasL,anelP,colP,grade}};
function fazPDFD(s,rs,on,si){const ig=IG.find(i=>i[0]==dc)||[dc,'',''],f=si?folha('Simulação Orquestral','Estudo de formação com base no MOO (Manual de Orientação Orquestral)'):folha('Diagnóstico Orquestral',[ccb(dc),rot2('Setor',ig[1]),rot2('Regional',ig[2])].filter(Boolean).join(', ')),{d,L,W,S,pt}=f,FIM=284,{lt,tx,linha,faixa,duasL,anelP,colP,grade}=pecasD(f);
 let nova=0;const pag=()=>{if(nova++){d.addPage();return 16}const l=si?[['Músicos',String(tot(s.real))],['Modo','Orquestra '+(simples?'Simplificada':'Completa')]]:[...OR.filter(k=>temO(s,k)).map(k=>[TIPO[k][1],pl(tot(s[k]),'músico','músicos')]),['Modo','Orquestra '+(simples?'Simplificada':'Completa')],['Candidatos',String(tot(s.candidatos)+s.definir)],['Base','Tabelas do MOO']];return f.dados(l,37)+2};
 const corD=x=>COR[x>0?'acima':x<0?'abaixo':'ok'],linhasT=(d_,cel,tf,sub_)=>[0,1,2].flatMap(k=>[{f:1,n:FAM[k].n,v:tf(d_.fams[k],k)},...daFam(d_,k).map(x=>({n:x.n,ze:zero(x),o:zero(x)&&desde(x.k)?`a partir de ${desde(x.k)}`:'',v:cel(x)})).flatMap((y,i)=>k||i||!sub_?[y]:[y,...sub_(d_)])]);
 const com=on.can?1:0;
 for(const k of rs){const gg=dadosO(s,k,com),g=gg.d;let y=faixa(si?'Simulação':TIPO[k][1],`${pl(g.n,'músico','músicos')}${gg.ci+gg.q?`  |  ${pl(gg.ci+gg.q,'candidato','candidatos')}`:''}`,pag());
  const lst=(l,t,c,val)=>({t,c,l:l.map(x=>[x.n,val?String(val(x)):''])}),cards=[];
  if(on.fs)cards.push(duasL('',lst(gg.falta,'Falta',COR.abaixo,x=>-x.dif),lst(gg.sobra,'Sobra',COR.acima,x=>x.dif)));
  if(on.fam)cards.push(anelP(g.fams));if(on.voz)cards.push(colP(g.vozes));
  const e=gg.ent,ca=gg.ci>0,va=gg.q>0,mais=x=>x?'+'+x:'-',sl=l=>l.filter(x=>x!==null),lin=linhasT(g,x=>{const v=gg.vaga(x),t=txV(v),df=x.dif==null?null:x.dif+e(x);return sl([x.real,ca?e(x)?['+'+e(x),COR[passou(x,e(x))?'acima':'ok']]:'-':null,x.ideal??'-',zero(x)&&!e(x)||df==null?'-':df?[sinal(df),corD(df)]:['Certo',COR.ok],va?t?[t,v.min?COR.ok:COR.abaixo]:'-':null])},(t,f)=>{const l=g.linhas.filter(x=>x.fam==f),te=soma(l.map(e));return sl([t.real,ca?mais(te):null,t.ideal,sinal(t.real+te-t.ideal),va?soma(l.map(x=>gg.vaga(x).min))||'-':null])},d_=>subV(d_,gg).map(y=>{const t=txV(y.v);return{n:y.n,sub:1,v:sl([y.real,ca?y.ca?sinal(y.ca):'-':null,y.ideal,y.dif?[sinal(y.dif),corD(y.dif)]:['Certo',COR.ok],va?t?[t,y.v.min?COR.ok:COR.abaixo]:'-':null])}}));if(g.outros||gg.entra.outros)lin.push({n:'Outros',v:sl([g.outros,ca?mais(+gg.entra.outros||0):null,'-','-',va?'-':null])});
  const obs=on.tab&&[com?notaG(gg):'',foraT(g,gg)].filter(Boolean).join(' '),ob=obs?(S(7.5,pt),d.splitTextToSize(lt(obs),W)):[],H=FIM-y-(obs?2+ob.length*3.1:0),tw=ca&&va?96:va?90:85,cb=sl([['Atual',11],ca?['Cand.',11]:null,['Ideal',11],['Diferença',va?15:17],va?['Vagas',13]:null]),rod=()=>{if(obs){S(7.5,[70,84,106]);d.text(ob,L,FIM+.6-(ob.length-1)*3.1)}};
  if(on.tab&&!cards.length){grade(L,W,y,H,cb.map(c=>[c[0],c[1]*(ca&&va?1.6:1.8)]),lin);rod();continue}
  const col=on.tab?[[],cards]:[[],[]];if(!on.tab){if(cards.length==1)col[0]=cards;else for(const c of cards){const a=col.map(l=>soma(l.map(x=>x.h(1)+6)));col[a[1]<a[0]?1:0].push(c)}}
  let z=1.3;const alt=l=>soma(l.map(c=>c.h(z)))+6*Math.max(0,l.length-1);while(z>.6&&Math.max(...col.map(alt))>H)z-=.02;
  if(on.tab)grade(L,tw,y,H,cb,lin);const um=!on.tab&&cards.length==1,mx=Math.max(...col.map(alt)),folga=l=>on.tab&&l.length>1?Math.min(9,Math.max(0,(Math.min(H,9*(lin.length+1))-alt(l))/(l.length-1))):0;
  col.forEach((l,i)=>{let Y=y;const e=folga(l);l.forEach((c,j)=>{const X=L+i*(on.tab?tw+8:93),w=um?W:on.tab?W-tw-8:85;c.d(X,w,Y,z);Y+=c.h(z)+(6+e);if(j<l.length-1)linha(X,Y-(6+e)/2-.5,w)})});
  if(!um)d.setDrawColor(176,188,204).setLineWidth(.2).line(L+(on.tab?tw+4:89),y,L+(on.tab?tw+4:89),y+Math.max(mx,on.tab?Math.min(H,9*(lin.length+1)):0));rod()}
 return f.fim()}
const rgbH=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
self.fazPDFD=fazPDFD;self.salvaD=salva;

/*RELO*//* relatorio personalizado das orquestras: as escolhas ficam no mesmo P dos ensaios */
const comModo=(s,f)=>{const a=simples;simples=s;try{return f()}finally{simples=a}},SIG=x=>x>0?'acima':x<0?'abaixo':'ok';
self.instO=s=>{const T=TABS[s?1:0];return MOO.map((m,k)=>T.l[k]?m[0].split(' ').map(i=>NOMES[i]).join(' / '):0).filter(Boolean)};
self.temOrq=(n,k)=>temO(ORQ.find(x=>x.igreja==n),k);
self.montaO=()=>comModo(P.s,()=>{const lg=lugarP(),v=mostrarP,com=v('ocan')?1:0,fi=P.ins.length?x=>P.ins.includes(x.n):()=>true,tudo=!P.ins.length,cs=[],sem=[];
 for(const i of lg.alvo){const o=ORQ.find(x=>x.igreja==i[0]);if(!temO(o,P.k)){sem.push(ccb(i[0]));continue}
  const s=limpoD(o),g=dadosO(s,P.k,com),d=g.d,l=[0,1,2].flatMap(f=>daFam(d,f)).filter(fi).map(x=>{const c=g.ent(x);return{n:x.n,f:x.fam,at:x.real,ca:c,id:x.ideal,dif:x.real+c-x.ideal}}),sm=k=>soma(l.map(x=>x[k]));
  cs.push({n:ccb(i[0]),l,d,at:tudo?d.n:sm('at'),ca:tudo?g.ci+g.q:sm('ca'),id:sm('id'),fa:-soma(l.map(x=>Math.min(0,x.dif))),so:soma(l.map(x=>Math.max(0,x.dif))),fora:tudo?d.n-sm('at'):0})}
 cs.sort((a,b)=>b.at-a.at||a.n.localeCompare(b.n,'pt-BR'));
 const T=k=>soma(cs.map(c=>c[k])),varias=cs.length>1,ins=cs[0]?cs[0].l.map((x,j)=>{const c=cs.map(z=>({...z.l[j],n:z.n.replace(/^CCB /,'')})),q=k=>soma(c.map(z=>z[k])),l=s=>c.filter(z=>z.dif*s>0).sort((a,b)=>Math.abs(b.dif)-Math.abs(a.dif)).map(z=>[z.n,Math.abs(z.dif)]);return{n:x.n,f:x.f,at:q('at'),ca:q('ca'),id:q('id'),fa:l(-1),so:l(1)}}):[],
  junto=k=>cs[0].d[k].map((z,j)=>({...z,...(k=='vozes'&&cs.some(c=>c.d.vozes[j].fut!=null)?{fut:soma(cs.map(c=>c.d.vozes[j].fut??c.d.vozes[j].real))}:{}),real:soma(cs.map(c=>c.d[k][j].real)),ideal:soma(cs.map(c=>c.d[k][j].ideal))})),hojeB=br(hoje()),tit=P.tit||TITO;
 return{per:true,orq:true,cfg:cfgP(),sub:[lg.curto,TIPO[P.k][1],'Orquestra '+(P.s?'Simplificada':'Completa')].join(', '),arquivo:`${tit} - ${lg.curto} - ${hojeB.replace(/\//g,'-')}`,modo:P.s?'Simplificada':'Completa',q:TIPO[P.k][1],ins:P.ins,cs,
  tot:v('otot')?[['Congregações',cs.length],['Músicos',T('at')],['Candidatos',com?T('ca'):null],['Falta',T('fa')],['Sobra',T('so')]].filter(z=>z[1]!=null):0,temC:T('ca')>0,
  cmp:v('ocmp')&&varias,som:v('oins')?ins:0,fora:T('fora'),ond:v('oond')&&varias?ins.filter(x=>x.fa.length||x.so.length):0,fams:v('ofam')&&tudo?junto('fams'):0,voz:v('ovoz')&&tudo?junto('vozes'):0,sem:v('osem')?sem:[]}});
const totF=(l,f)=>{const x=l.filter(z=>z.f==f);return{at:soma(x.map(z=>z.at)),ca:soma(x.map(z=>z.ca)),id:soma(x.map(z=>z.id)),fa:soma(x.flatMap(z=>z.fa.map(y=>y[1]))),so:soma(x.flatMap(z=>z.so.map(y=>y[1])))}},
 cor_=(v,c)=>v?`<b class="id ${c}">${v}</b>`:'–',NFORA=x=>x.fora?`${pl(x.fora,'músico toca','músicos tocam')} instrumento que não está nesta tabela, mas ${x.fora==1?'conta':'contam'} no total.`:'',NSOM='Falta e sobra somadas congregação por congregação.';
self.telaO=x=>{const c=x.temC,td=(...v)=>v.filter(z=>z!==0).map(z=>`<td class="n">${z}</td>`).join(''),th=(a,...v)=>`<thead><tr><th>${a}</th>${v.filter(Boolean).map(z=>`<th class="n">${z}</th>`).join('')}</tr></thead>`,mais=z=>z?'+'+z:'–',fx=f=>x.ins.length?'':f;
 return`<div class="cab2"><i></i><div><h3>${TITO}</h3><p class="loc">${esc(x.sub)}</p></div></div>${x.ins.length?lst(x.ins.length>1?'Instrumentos Filtrados':'Instrumento Filtrado',x.ins):''}`
 +(x.tot?`<dl class="tri">${x.tot.map(([t,v])=>`<div><dt>${t}</dt><dd>${v}</dd></div>`).join('')}</dl>`:'')
 +(x.cmp?blo('Comparação entre Congregações',`<table class="cp ins orq cmo">${th('Congregação','Mús.',c&&'Cand.',x.ins.length&&'Ideal','Falta','Sobra')}<tbody>${x.cs.map((z,i)=>`<tr><td>${i+1}. ${esc(z.n)}</td>${td(String(z.at),c?z.ca?String(z.ca):'–':0,x.ins.length?String(z.id):0,cor_(z.fa,'abaixo'),cor_(z.so,'acima'))}</tr>`).join('')}</tbody></table>`):'')
 +(x.fams?blo('Famílias',anel(x.fams)):'')+(x.voz?blo('Massa Sonora',massa(x.voz)):'')
 +(x.som?blo('Instrumentos',`<table class="cp ins orq cmo">${th('Instrumento','Atual',c&&'Cand.','Ideal','Falta','Sobra')}<tbody>${[0,1,2].map(f=>{const l=x.som.filter(y=>y.f==f),t=totF(x.som,f);return fx(`<tr class="f"><td>${FAM[f].n}</td>${td(String(t.at),c?mais(t.ca):0,String(t.id),String(t.fa||'–'),String(t.so||'–'))}</tr>`)+l.map(y=>{const s=k=>soma(y[k].map(w=>w[1]));return`<tr><td>${esc(y.n)}</td>${td(String(y.at),c?mais(y.ca):0,String(y.id),cor_(s('fa'),'abaixo'),cor_(s('so'),'acima'))}</tr>`}).join('')}).join('')}</tbody></table>${NFORA(x)?`<p class="nota nfo">${NFORA(x)}</p>`:''}`,x.cs.length>1?NSOM:''):'')
 +(x.ond?blo('Onde Falta e Onde Sobra',x.ond.length?`<div class="ond">${x.ond.map(y=>`<section><h4>${esc(y.n)}</h4><div>${[['fa','abaixo','Falta'],['so','acima','Sobra']].map(([k,cl,t])=>`<div><h5>${t}</h5>${y[k].length?`<ul>${y[k].map(([n,q])=>`<li><span>${esc(n)}</span><b class="id ${cl}">${q}</b></li>`).join('')}</ul>`:'<p>Nenhuma</p>'}</div>`).join('')}</div></section>`).join('')}</div>`:'<p class="m2">Nenhum.</p>'):'')
 +(x.sem.length?lst(`Sem ${x.q} Cadastrada`,x.sem):'')};
self.fazPDFO=x=>{const f=folha(TITO,x.sub),{d,L,W,S,pt}=f,z=pecasD(f),c=x.temC,T=284,sg=v=>String(v).replace('−','-'),mais=v=>v?'+'+v:'-',sl=l=>l.filter(v=>v!==0),cr=(v,k)=>v?{content:String(v),styles:{textColor:COR[k],fontStyle:'bold'}}:'-',
  cen=(n,w)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{cellWidth:w,halign:'center'}])),nm=n=>Array.from({length:n},(_,i)=>i+1);
 let y=37;const abre=(t,h,o)=>{if(y+h>T){d.addPage();y=20}S(11,AZUL,1).text(t,L,y);if(o)S(8.5,pt).text(o,L,y+=4.6);y+=2.5},fecha_=v=>{y=v+10};
 const info=[...(x.tot||[]).map(([a,b])=>[a,String(b)]),['Orquestra',x.q.replace('Orquestra ','')],['Modo',x.modo],['Base','Tabelas do MOO'],...(x.ins.length?[['Instrumentos Filtrados',x.ins.join(', ')]]:[])];y=f.dados(info,y)+4;
 const cab=a=>sl([a,'Músicos',c?'Cand.':0,'Ideal','Falta','Sobra']),nc=c?5:4,wc=c?21:24;
 if(x.cmp){const ci=x.ins.length,m=(c?4:3)+(ci?1:0);abre('Comparação entre Congregações',12+6*Math.min(x.cs.length,5));fecha_(f.tab(y,cab('Congregação').filter(v=>ci||v!='Ideal'),x.cs.map((v,i)=>sl([`${i+1}. ${lim(v.n)}`,String(v.at),c?String(v.ca||'-'):0,ci?String(v.id):0,cr(v.fa,'abaixo'),cr(v.so,'acima')])),cen(m,wc),nm(m)))}
 // familias e massa sonora ficam inteiras: quando nao cabem, a tabela de instrumentos ocupa o lugar e elas vem depois
 const ca=[x.fams&&z.anelP(x.fams),x.voz&&z.colP(x.voz)].filter(Boolean);let falta_=ca.length;const quadros=fim=>{if(!falta_)return;const h=Math.max(...ca.map(q=>q.h(1)));if(y+h>T){if(!fim)return;d.addPage();y=16}falta_=0;y-=3;ca.forEach((q,i)=>q.d(L+i*93,85,y,1));if(ca.length>1)d.setDrawColor(176,188,204).setLineWidth(.2).line(L+89,y,L+89,y+h);y+=h+11};quadros();
 if(x.som){abre('Instrumentos',33,x.cs.length>1?NSOM:'');const body=[0,1,2].flatMap(k=>{const t=totF(x.som,k);return[...(x.ins.length?[]:[sl([FAM[k].n,String(t.at),c?mais(t.ca):0,String(t.id),String(t.fa||'-'),String(t.so||'-')]).map(content=>({content,styles:FAIXA}))]),...x.som.filter(v=>v.f==k).map(v=>{const s=q=>soma(v[q].map(w=>w[1]));return sl([v.n,String(v.at),c?mais(v.ca):0,String(v.id),cr(s('fa'),'abaixo'),cr(s('so'),'acima')])})]});const cb=cab('Instrumento').map(v=>v=='Músicos'?'Atual':v),tb=(l,pv)=>f.tab(y,cb,l,cen(nc,wc),nm(nc),{pv}),al=pv=>3.66+2*pv,n=body.length;
  // ocupa a folha ate o fim: se nao cabe inteira, divide entre uma familia e outra
  const livre=T-.5-y-(x.fora?5:0),ap=c_=>(livre/(c_+1)-3.66)/2;let k=ap(n)>=.55?n:Math.max(0,...body.map((l,i)=>i&&l[0].styles&&ap(i)>=.55?i:0)),pv=k==n?Math.min(1.02,ap(n)):Math.min(1.35,ap(k));
  if(k<n&&(k+1)*al(pv)<livre*.8){pv=1.02;k=Math.min(n-1,Math.floor(livre/al(pv))-1);if(body[k-1][0].styles)k--}
  let yf=tb(body.slice(0,k),pv);if(k<n){d.addPage();y=16;yf=tb(body.slice(k),1.02)}fecha_(yf);if(NFORA(x)){S(8,[70,84,106]).text(NFORA(x),L,y-5.5);y+=2}}quadros();
 // dois instrumentos por linha; em cada um, Falta de um lado e Sobra do outro
 if(x.ond?.length){let lh=4.7,cb_=12.5,gp=3.5;const alto=v=>12.5+Math.max(1,v.fa.length,v.so.length)*lh;abre('Onde Falta e Onde Sobra',10+Math.min(12.5+3*lh,Math.max(...x.ond.slice(0,2).map(alto))));y+=1;
  // aperta um pouco quando isso evita uma folha quase vazia
  const pares=x.ond.map((v,i)=>i%2?0:Math.max(1,...x.ond.slice(i,i+2).flatMap(w=>[w.fa.length,w.so.length]))).filter(Boolean),resto=x.sem.length?18+Math.ceil(x.sem.length/3)*4.6-4.6:0,cheio=()=>y+pares.length*(cb_+gp)+soma(pares)*lh-gp+resto>T;
  if(!falta_&&cheio()){const a=[lh,cb_,gp];for(let i=0;i<8&&cheio();i++){lh-=.08;cb_-=.17;gp-=.2}if(cheio())[lh,cb_,gp]=a}
  for(let i=0;i<x.ond.length;i+=2){const par=x.ond.slice(i,i+2),n=Math.max(1,...par.flatMap(v=>[v.fa.length,v.so.length]));let k=0;
   {const q=Math.floor((T-y-cb_)/lh);if(q<n&&q<3){d.addPage();y=16}}
   while(k<n){let q=Math.min(n-k,Math.floor((T-y-cb_)/lh));if(n-k-q==1)q--;par.forEach((v,j)=>{if(k&&k>=Math.max(v.fa.length,v.so.length))return;const X=L+j*93;d.setFillColor(...FAZ.fillColor);d.roundedRect(X,y,85,6.4,1.2,1.2,'F');z.tx(v.n+(k?' (Continuação)':''),X+3,y+4.4,9.5,AZUL,1,'left',79);
     [['fa','abaixo','Falta'],['so','acima','Sobra']].forEach(([c_,cl,t],m)=>{const a=X+3+m*42;if(k&&k>=v[c_].length)return;z.tx(t,a,y+cb_-2.1,8,AZUL,1);const l=v[c_];if(!l.length&&!k)z.tx('Nenhuma',a,y+cb_-2.1+lh,8.5,[90,100,112]);l.slice(k,k+q).forEach(([n_,w],e)=>{const b=y+cb_-2.1+(e+1)*lh;z.tx(n_,a,b,8.5,pt,0,'left',30);z.tx(w,a+37,b,8.5,COR[cl],1,'right')})});d.setDrawColor(212,217,226).setLineWidth(.2).line(X+42.5,y+7.8,X+42.5,y+cb_-1.1+Math.max(1,Math.min(q,Math.max(v.fa.length,v.so.length)-k))*lh)});
    k+=q;y+=cb_+q*lh+gp;if(k<n){d.addPage();y=16}}}
  y+=3.8}
 quadros(1);
 if(x.sem.length){abre(`Sem ${x.q} Cadastrada`,10);const l=x.sem,n=Math.ceil(l.length/3);y+=1.5;for(let i=0;i<n;i++){if(y>T){d.addPage();y=20}for(let k=0;k<3;k++)if(l[k*n+i])z.tx(l[k*n+i],L+k*59.3,y,9,pt,0,'left',56);y+=4.6}y+=5}
 return f.fim()};

/*FIMRELO*/

/* cadastro */
const passa=i=>(+D.real[i]||0)>(+D.cadastrada[i]||0);
function cad(){const re=edq=='real',ids=IDS.filter(i=>!re||+D.cadastrada[i]||+D.real[i]);
 const et=etapas(),topo=`<section class="card fim">${et?`<div class="etp"><p>${re?'<button type="button" id="det" aria-label="Voltar para a Etapa 1, Orquestra Santa Ceia"><svg class="ic" viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>':''}Etapa ${re?2:1} de 2</p><i><u style="width:${re?100:50}%"></u></i><h2>${TIPO[edq][1]}</h2></div>`:seg('de',OR.map(k=>[k,TIPO[k][1]]),edq,'Orquestra a cadastrar')}<p class="m2">${re?'Coloque somente os músicos que tocam no culto.':'Coloque todos os músicos que a comum tem.'}</p>${re&&ids.length?'<button type="button" class="o" id="dtd">Começar com Todos</button>':''}</section>`;
 if(!ids.length)return topo+vazio('Comece pela Santa Ceia','Aqui aparecem só os instrumentos que a comum tem.','cadastrada','Cadastrar Orquestra');
 return topo+FAM.map((f,k)=>{const l=ids.filter(i=>famI(i)==k);return l.length?`<section class="fam"><h2>${f.n}<b data-f="${k}"></b></h2><div class="lista">${l.map(i=>conta(i,i=='outros'?'Outros Instrumentos':NOMES[i],D[edq][i],re?`de ${+D.cadastrada[i]||0}`:'',re&&passa(i)?' pas':'')).join('')}</div></section>`:''}).join('')+'<p id="d-erro" class="erro" role="alert" hidden></p>'}
function somaD(){$('dcorpo').querySelectorAll('[data-f]').forEach(b=>b.textContent=soma(FAM[b.dataset.f].g.flat().map(n=>+D[edq][IDS[INST.indexOf(n)]]||0)));
 $('dtt').innerHTML=`${pl(tot(D[edq]),'Músico','Músicos')}<small>${edq=='real'?`de ${tot(D.cadastrada)} da Santa Ceia`:TIPO[edq][1]}</small>`;const um=etapas()&&edq=='cadastrada';$('dsv').textContent=um?'Continuar':'Salvar';$('dsv').disabled=um?!tot(D.cadastrada):!mudou()||etapas()&&!tot(D.real)}
const erraD=t=>{const e=$('d-erro');if(!e)return avisa(t);e.textContent=t;e.hidden=false;e.scrollIntoView({block:'center'})};
function confere(){if(etapas()&&edq=='cadastrada'){edq='real';telaD();return scrollTo(0,0)}
 // ninguem entra na orquestra real sem estar na cadastrada
 if(!tot(D.cadastrada))return erraD('Preencha primeiro a Orquestra Santa Ceia.');
 const l=IDS.filter(passa);if(!l.length)return grava();
 $('sc').innerHTML=`<div class="sh"><h2>Quantidade maior que a da Santa Ceia</h2></div><p class="dica">Na Orquestra Culto, estes números passam do que está na Santa Ceia.</p><dl class="res">${l.map(i=>`<div><dt>${esc(NOMES[i])}</dt><dd>${D.real[i]} para ${D.cadastrada[i]}</dd></div>`).join('')}</dl><button class="p vd" id="ok">Ajustar e Salvar</button><button class="t cheio" id="rev">Voltar e Corrigir</button>`;
 $('rev').onclick=()=>fecha('sh');$('ok').onclick=()=>{for(const i of l)D.real[i]=D.cadastrada[i];fecha('sh');grava()};mostraD('sh')}
async function envia(n,bem,mal){const v=versao,ig=dc,d={igreja:ig,...n};
 try{await chama('orquestra',{orquestra:d})}catch(e){if(v!=versao)return;if(e.codigo=='sessao')return sai(e.message);return mal(e.message)}
 if(v!=versao)return;versao++;poeOrq([...ORQ.filter(x=>x.igreja!=ig),d]);store.set(chD(),'');abreD(ig);bem();telaD();scrollTo(0,0)}
async function grava(){const b=$('dsv'),q=edq,solta=()=>{b.textContent='Salvar';$('dcorpo').inert=$('dcg').disabled=false};
 b.disabled=true;b.textContent='Salvando...';$('dcorpo').inert=$('dcg').disabled=true;
 await envia(limpoD(D),()=>{aba='ver';qual=q;avisa('Orquestra salva.')},m=>{b.disabled=false;erraD(m+' O que você preencheu está guardado neste aparelho.')});solta()}

$('diag').innerHTML=`<div class="topoh" id="dtop"><button type="button" class="o" id="dvo"><svg class="ic" viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>Voltar</button><h1 id="dh1"></h1><button type="button" class="o dbt" id="dnv" aria-label="Cadastrar"><svg class="ic" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button type="button" class="o dbt" id="dop" aria-label="Opções do Diagnóstico Orquestral"><svg class="ic" viewBox="0 0 24 24"><path d="M12.220 2h-.440a2 2 0 0 0-2 2v.180a2 2 0 0 1-1 1.730l-.430.250a2 2 0 0 1-2 0l-.150-.080a2 2 0 0 0-2.730.730l-.220.380a2 2 0 0 0 .730 2.730l.150.100a2 2 0 0 1 1 1.720v.510a2 2 0 0 1-1 1.740l-.150.090a2 2 0 0 0-.730 2.730l.220.380a2 2 0 0 0 2.730.730l.150-.080a2 2 0 0 1 2 0l.430.250a2 2 0 0 1 1 1.730V20a2 2 0 0 0 2 2h.440a2 2 0 0 0 2-2v-.180a2 2 0 0 1 1-1.730l.430-.250a2 2 0 0 1 2 0l.150.080a2 2 0 0 0 2.730-.730l.220-.390a2 2 0 0 0-.730-2.730l-.150-.080a2 2 0 0 1-1-1.740v-.500a2 2 0 0 1 1-1.740l.150-.090a2 2 0 0 0 .730-2.730l-.220-.380a2 2 0 0 0-2.730-.730l-.150.080a2 2 0 0 1-2 0l-.430-.250a2 2 0 0 1-1-1.730V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg></button></div><button type="button" id="dcg" class="card"><i><svg class="ic" viewBox="0 0 24 24"><path d="M4 20V10l8-6 8 6v10M2.5 20h19M9.5 20v-6h5v6"/></svg></i><span><small>CONGREGAÇÃO</small><em id="dcn"></em></span><svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></button><div id="dcorpo"></div><p class="moo" id="dmoo"></p><p class="rod"></p><div class="barp" id="dbar"><b id="dtt" role="status"></b><button class="p vd" id="dsv">Salvar</button></div><div class="barp" id="sbr"><b id="stt" role="status"></b><button class="o" id="sdz">Desfazer Tudo</button></div>`;
// volta uma tela. No cadastro em etapas, do Culto volta para a Santa Ceia
function voltaD(){if(aba=='cad'&&edq=='real'&&etapas())edq='cadastrada';else aba='ver';telaD();scrollTo(0,0)}
self.telaD=()=>{if(!IG.some(i=>i[0]==dc)){const u=store.get('dcong-'+usuario),p=IG.length==1?IG[0][0]:IG.some(i=>i[0]==u)?u:IG.some(i=>i[0]==PREF.cg)?PREF.cg:IG.find(i=>ORQ.some(x=>x.igreja==i[0]))?.[0]||'';if(p)abreD(p);else{dc='';D=null}}
 $('dcn').textContent=dc||'Selecionar';$('dbar').hidden=!dc||aba!='cad';
 $('dmoo').innerHTML=`Dados com base no <b>MOO</b> (Manual de Orientação Orquestral). Você está no modo <b>Orquestra ${simples?'Simplificada':'Completa'}</b>.`;$('dmoo').hidden=!dc||aba=='cad';
 const tl=TELAS[aba];const tem=temO(salva(),'cadastrada');const sub=!!(tl&&dc),e2=aba=='cad'&&edq=='real',vo=sub&&(tem||e2);$('dh1').textContent=sub?tl:'Diagnóstico Orquestral';$('dh1').className=vo?'so':'';$('dvo').hidden=!vo;$('dtop').classList.toggle('fx',sub);$('dnv').hidden=!dc||!!tl||!tem;
 $('dcorpo').innerHTML=!dc?'<section class="card vaz"><p class="m2">Selecione a congregação para começar.</p></section>':({ver,sim,cad,exp})[aba]();if(dc&&aba=='cad')somaD();
 const m=dc&&aba=='sim'&&S?mudS():[];$('sbr').hidden=!m.length;if(m.length){const d=diagnostico(S.o,simples);$('stt').innerHTML=`${pl(d.n,'Músico','Músicos')}<small>Falta ${d.tf}, sobra ${d.ts}</small>`}};
// chegou novidade do sistema: so redesenha se a pessoa nao estiver no meio de alguma coisa
self.novaOrq=()=>{if(!dc||mudou()||S&&mudS().length||$('dcorpo').contains(document.activeElement))return;const a=aba,q=qual,e=edq,t=tinhaO;abreD(dc);if(t==tinhaO){aba=a;edq=e;if(temO(salva(),q))qual=q}if(!$('diag').hidden)telaD()};
self.limpaD=()=>{dc='';D=null;S=null;aba='ver';qual='real';edq='cadastrada'};
// menu proprio do diagnostico
const ICO={exp:'<path d="M4 5.500C6.500 4.500 9.500 4.500 12 6.500c2.500-2 5.500-2 8-1V18.500c-2.500-1-5.500-1-8 1-2.500-2-5.500-2-8-1z"/><path d="M12 6.500v13"/>',edi:'<path d="M4 20h4L19 9a2.800 2.800 0 0 0-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',mus:'<path d="M9 18V5.500l11-2V16"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="17.500" cy="16" r="2.500"/>',orq:'<circle cx="9" cy="8" r="3.200"/><path d="M2.500 19.500c.5-3.400 3-5 6.500-5s6 1.600 6.500 5M15.500 5.200a3.200 3.200 0 0 1 0 5.600M18 14.900c2 .7 3.200 2.200 3.500 4.600"/>',can:'<circle cx="10" cy="8" r="3.600"/><path d="M3 20c.6-3.800 3.400-5.500 7-5.500 1.300 0 2.500.2 3.500.7M18 14v6M15 17h6"/>',cad:'<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>',sim:'<path d="M4 6h10M18 6h2M4 12h2M10 12h10M4 18h8M16 18h4"/><circle cx="16" cy="6" r="2"/><circle cx="8" cy="12" r="2"/><circle cx="14" cy="18" r="2"/>',modo:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',pdf:'<path d="M6 3h8l4 4v14H6zM14 3v4h4M12 11v6M9.500 14.500L12 17l2.500-2.500"/>'};
/*EXP*/// explicacao por escrito: a logica do manual contada com os numeros da propria orquestra
const VZ=[['soprano','sopranos'],['contralto','contraltos'],['tenor','tenores'],['baixo','baixos']],nOu=n=>n.replace(' / ',' ou ');
// proximo instrumento para quem ainda vai entrar, e o motivo
function proximo(o,n){const d=diagnostico(o,simples,n),v=distribui(d,1),op=d.linhas.filter(x=>v[x.k].max);if(!op.length)return null;
 const x=op[0],vz=x.k?MOO[x.k][1]:v.vs.max?0:1,T=TABS[simples?1:0],e=etapa(n),rv=vozReal(d),b=daTab(T.l[x.k],e,T.max),nome=y=>nOu(y.n)+(y.k?'':` (${VZ[v.vs.max?0:1][0]})`);
 const mot=d.bv[vz]>rv[vz]?`Na formação de ${e}, o manual pede ${pl(d.bv[vz],...VZ[vz])}, e a orquestra ${rv[vz]?'tem '+rv[vz]:'não tem nenhum'}.`:x.real<b?`A voz do ${VZ[vz][0]} já tem gente suficiente, mas falta este instrumento: o manual pede ${b}, e a orquestra ${x.real?'tem '+x.real:'não tem nenhum'}.`:`É uma das 4 vagas que a formação de ${e+4} abre.`;
 return{id:princ(x.k),n:op.map(nome).join(', ').replace(/, ([^,]*)$/,' ou $1'),mot:op.length>1?mot.replace('este instrumento','um destes instrumentos')+' A necessidade é igual, e a pessoa escolhe.':mot}}
const vozReal=d=>{const r=[d.vs,d.linhas[0].real-d.vs,0,0];d.linhas.forEach((x,k)=>{if(k&&x.ideal!=null)r[MOO[k][1]]+=x.real});return r};
function exp(){const s=salva();if(!temO(s,'cadastrada'))return semCad();const g=dadosO(s,qual),d=g.d,n=g.n,c=g.ci+g.q,T=TABS[simples?1:0],e=etapa(n),r=n-e,jt=junta(s[qual],g.entra),j=diagnostico(jt,simples,n),rv=vozReal(j),
  par=(...l)=>l.filter(Boolean).map(t=>`<p>${t}</p>`).join(''),card=(t,x)=>`<section class="card fim exp"><h2>${t}</h2>${x}</section>`,li=(l,o)=>`<${o?'ol':'ul'}>${l.map(([a,b])=>`<li><b>${esc(a)}</b><span>${b}</span></li>`).join('')}</${o?'ol':'ul'}>`;
 const resumo=par(`A ${TIPO[qual][1]} tem <b>${pl(d.n,'músico','músicos')}</b>.${c?` Com ${c==1?'o candidato':`os ${c} candidatos`}, são <b>${n} pessoas</b>.`:' Não há candidatos cadastrados.'}`,
  n<4?'O manual começa com 4 músicos. Até lá, o sistema usa os instrumentos da primeira formação.':`O manual monta a orquestra de 4 em 4. ${r?`Para ${n} pessoas, a última formação fechada é a de <b>${e}</b>. ${r==1?'A outra pessoa já conta':`As outras ${r} já contam`} para a próxima, a de ${e+4}, que abre 4 vagas. ${r==1?'Só 1 é usada':`Só ${r} são usadas`} agora, porque o sistema não conta com quem ainda não veio.`:`A orquestra está exatamente na formação de <b>${e}</b>, que é uma formação fechada.`}`,
  n>T.max&&`A tabela do manual vai até ${T.max} músicos. Acima disso, o sistema continua na mesma proporção.`);
 // vozes: a formacao fechada contra o que a orquestra tem
 const vz=e?par(`Na formação de ${e}, o manual pede uma quantidade para cada voz. Veja como está a sua${c?', já com os candidatos que têm instrumento':''}:`)+li(VZ.map((v,i)=>{const f=j.bv[i]-rv[i];return[v[0][0].toUpperCase()+v[0].slice(1),`O manual pede ${j.bv[i]}, e a orquestra tem ${rv[i]}. ${f>0?`<i class="id abaixo">${f==1?'Falta 1':'Faltam '+f}.</i>`:f<0?`<i class="id acima">${-f==1?'Passou 1':'Passaram '+-f}.</i>`:'<i class="id ok">Está certo.</i>'}`]})):'';
 // quem entra: primeiro os candidatos sem instrumento, depois quem vier
 const o=copia(jt),passo=q=>{const p=proximo(o,q);if(p)o[p.id]=(+o[p.id]||0)+1;return p},da=[],fut=[];for(let i=0;i<g.q;i++){const p=passo(n);if(p)da.push([p.n,p.mot])}for(let i=1;i<4;i++){const p=passo(n+i);if(p)fut.push([p.n,p.mot])}
 const ent=(da.length?par(`${g.q==1?'Há 1 candidato':`Há ${g.q} candidatos`} sem instrumento. Pela necessidade de hoje, a ${g.q==1?'sugestão':'ordem'} é esta:`)+li(da.slice(0,6),1):'')+(fut.length?par(da.length?`Depois ${g.q==1?'dele':'deles'}, se entrar mais gente:`:'Se entrarem novos candidatos, a ordem é esta:')+li(fut,1):'');
 // falta e sobra, com o motivo que a tabela da
 const quando=(k,q)=>{const i=T.l[k].findIndex(x=>x>=q);return i<0?0:4*(i+1)},tem=x=>x.real?`Tem ${x.real}`:'Não tem nenhum',cd=x=>g.ent(x)?` (${pl(g.ent(x),'candidato','candidatos')})`:'',
  fa=g.falta.map(x=>[nOu(x.n),`${tem(x)}${cd(x)}, e o ideal é ${x.ideal}. ${-x.dif==1?'Falta 1':'Faltam '+-x.dif}.`]),
  so=g.sobra.map(x=>{const w=quando(x.k,x.ideal+1);return[nOu(x.n),`Tem ${x.real}${cd(x)}, e o ideal é ${x.ideal}. ${w>n?x.ideal?`O manual só pede ${x.ideal+1} com ${w} músicos.`:`O manual só pede este instrumento a partir de ${w} músicos.`:w?'O lugar dele na próxima formação ainda não abriu.':'O manual não pede mais do que isso.'}`]}),
  tf=-soma(g.falta.map(x=>x.dif)),ts=soma(g.sobra.map(x=>x.dif));
 // exemplo de troca: so aparece quando a conta mostra que a falta diminui mesmo
 let tr='';if(ts&&tf){const p=proximo(jt,n),y=p&&g.falta.find(x=>x.ids.includes(p.id)),z=y&&(g.sobra.find(x=>x.fam==y.fam)||g.sobra[0]);if(z){const t=copia(jt),i=z.ids.find(i=>t[i]>0);t[i]--;t[p.id]=(+t[p.id]||0)+1;const u=diagnostico(t,simples,n);if(u.tf<tf)tr=`Por exemplo: se 1 pessoa de ${esc(nOu(z.n))} passasse para ${esc(nOu(y.n))}, a falta cairia de ${tf} para ${u.tf}.`}}
 const fs=(fa.length?`<h3 class="id abaixo">Falta</h3>${li(fa)}`:'')+(so.length?`<h3 class="id acima">Sobra</h3>${li(so)}`:'')+(fa.length||so.length?par(ts&&tf?`A falta não quer dizer que precisa de mais gente. Como o ideal soma as mesmas ${n} pessoas, ela aparece porque há gente a mais em outros instrumentos${g.q?' ou candidatos sem instrumento':''}. ${tr}`:''):par('Nada falta e nada sobra. A orquestra está igual ao manual.'));
 // instrumentos que ainda nao entram
 const na=d.linhas.filter(x=>x.ideal===0&&!x.real&&!g.ent(x)).map(x=>[desde(x.k),x]).filter(x=>x[0]>n).sort((a,b)=>a[0]-b[0]),ne=na.slice(0,5).map(([w,x])=>[nOu(x.n),`Entra com ${w} músicos. ${w-n==1?'Falta 1 pessoa':`Faltam ${w-n} pessoas`} para chegar lá.`]);
 return card('Sua Orquestra',resumo)+(vz?card('As Vozes',vz):'')+(ent?card('Quem Entra Primeiro',ent):'')+card('O que Falta e o que Sobra',fs)+(ne.length?card('Ainda Não Entram',par('Estes instrumentos fazem parte do manual, mas a orquestra ainda não tem tamanho para eles:')+li(ne)):'')
  +card('Como a Conta é Feita',li([['Quais instrumentos','Quem define é a tabela do manual, no modo que você escolheu.'],['Qual vem primeiro','A voz que está abaixo do manual. Se houver mais de uma, a ordem é soprano, contralto, tenor e baixo.'],['Dentro da voz','Primeiro a família e depois o instrumento que mais faltam.'],['É uma sugestão','Você pode colocar a pessoa em qualquer instrumento. O que passar do ideal aparece como sobra.']]))}
/*FIMEXP*/
function opcoes(){const tem=temO(salva(),'cadastrada'),outra=qual=='real'?'cadastrada':'real',it=(k,c,t,x)=>`<button type="button" data-op="${k}" style="--k:${c}"><i class="im"><svg class="ic" viewBox="0 0 24 24">${ICO[k]}</svg></i><span>${t}<small>${x}</small></span></button>`;
 $('sc').innerHTML=`<div class="sh"><h2>Opções</h2><button class="t" id="cx">Fechar</button></div><div class="mop">${tem&&aba!='cad'&&temO(salva(),outra)?it('orq','#0B5C8C',`Exibir ${TIPO[outra][1]}`,`Agora: ${TIPO[qual][1]}`):''}${tem?it('edi','#1F6FC4','Editar Dados','Trocar ou remover músico e candidato'):''}${tem&&aba!='sim'?it('sim','#5B34B5','Simular','Testar sem mudar o cadastro'):''}${it('modo','#E07B00',`Mudar para Orquestra ${simples?'Completa':'Simplificada'}`,`Você está na ${simples?'Simplificada':'Completa'}`)}${tem?it('pdf','#CA3438','Gerar PDF','Escolher o que deve aparecer'):''}${tem&&aba!='exp'?it('exp','#1E6F9F','Explicação da Orquestra','O diagnóstico por escrito'):''}</div>`;
 $('cx').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-op]').forEach(b=>b.onclick=()=>{const k=b.dataset.op;if(k=='pdf')return opcoesPDF();if(k=='edi')return editaD();fecha('sh');if(k=='orq'){qual=outra;telaD();scrollTo(0,0);return avisa(TIPO[qual][1]+'.')}
  if(k=='modo'){simples=!simples;store.set('dmodo',simples?'s':'c');telaD();avisa(`Modo Orquestra ${simples?'Simplificada':'Completa'}.`)}else{aba=k;telaD();scrollTo(0,0)}});mostraD('sh')}
$('dop').onclick=opcoes;$('dnv').onclick=novoCad;
$('dvo').onclick=voltaD;$('dcg').onclick=escolheD;$('dsv').onclick=confere;$('sdz').onclick=()=>{novoS();telaD();avisa('Simulação desfeita.')};
$('dcorpo').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k,g=b.parentElement.id,t=b.dataset;
 if(b.id=='spdf')opcoesPDF();else if(t.ir){aba='cad';edq=t.ir;telaD();scrollTo(0,0)}else if(g=='de'){edq=k;telaD()}
 else if(t.p)fica(`[data-p="${t.p}"]`,()=>poeS(t.p,+t.x));
 else if(b.id=='det'){edq='cadastrada';telaD();scrollTo(0,0)}
 else if(b.id=='dtd'){D.real=copia(D.cadastrada);guardaD();telaD()}});
// nas telas de cadastro: quem esta na real nunca passa do que a comum tem
ligaConta($('dcorpo'),i=>+D[edq][i]||0,(i,v)=>D[edq][i]=v,i=>{const q=$('q-'+i).parentElement;q.classList.toggle('pas',edq=='real'&&passa(i));$('d-erro').hidden=true;guardaD();somaD()},(i,v)=>{const t=edq=='real'?+D.cadastrada[i]||0:999;if(v>t)avisa(`A Orquestra Santa Ceia tem ${t}. Aumente lá primeiro.`);return Math.min(v,t)});
}
