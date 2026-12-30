'use strict';
/* Relatório personalizado: números gerais dos ensaios de um período. Tudo é opcional. */
// titulo unico do cabecalho. O nome que a pessoa escreve serve para os Salvos e para o arquivo
const TITP='Relatório Estatístico de Ensaios';
let P={};
const OLHO='<svg class="ic" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',LATA='<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
// cada escolha: chave, nome, texto de "todos" e a posicao em IG [congregacao, setor, regional]
const PF=[['reg','Regional','Todas',2],['set','Setor','Todos',1],['igr','Congregação','Todas',0],['tip','Serviço','Todos']],
 gP=k=>CH.find(c=>c[0]==k)[2],pl=(n,a,b)=>n+' '+(n==1?a:b),unicos=l=>[...new Set(l)].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR')),
 dentro=(i,ks)=>ks.every(k=>!P[k].length||P[k].includes(i[PF.find(f=>f[0]==k)[3]])),
 // o setor oferece os da regional escolhida; a congregacao, as dos setores escolhidos
 opsP=k=>k=='tip'?TIPOS:unicos(IG.filter(i=>dentro(i,k=='igr'?['reg','set']:k=='set'?['reg']:[])).map(i=>i[PF.find(f=>f[0]==k)[3]])),
 alvoP=()=>IG.filter(i=>dentro(i,['reg','set','igr'])),
 noPer=r=>(!P.de||r.data>=P.de)&&(!P.ate||r.data<=P.ate),noFil=r=>(!P.tip.length||P.tip.includes(r.tipo))&&alvoP().some(i=>i[0]==r.ig[0]),passaP=r=>noPer(r)&&noFil(r);
// de cima para baixo: trocar a regional ou o setor tira o que ficou de fora
function desceP(){for(const k of['set','igr']){const o=opsP(k);P[k]=P[k].filter(v=>o.includes(v))}}
// de baixo para cima: a congregacao define o setor, e o setor define a regional
function sobeP(k){if(k=='igr'&&P.igr.length){const l=IG.filter(i=>P.igr.includes(i[0]));P.set=unicos(l.map(i=>i[1]));P.reg=unicos(l.map(i=>i[2]))}
 if(k=='set'&&P.set.length)P.reg=unicos(IG.filter(i=>dentro(i,['reg','set'])).map(i=>i[2]))}
// partes do relatorio que a pessoa pode desligar. Fica guardado so o que foi desligado (P.fora)
const PARTES=[['num','Médias e totais','Músicos, organistas e total geral'],['ext','Maior e menor Ensaio','Com a data e a congregação'],['evo','Gráfico de evolução','Músicos e organistas ao longo do tempo'],['fam','Gráfico das famílias','Porcentagem de cada família'],['ide','Comparação com o ideal','Quantidade real e ideal de cada família'],['fal','Falta e excesso','Instrumentos mais longe do ideal'],['aus','Instrumentos ausentes','Os que não vieram ou vieram pouco'],['inst','Lista de instrumentos','Total, média, maior, menor e presença'],['rank','Ranking de congregações','Da maior para a menor média'],['sem','Congregações sem Ensaio','As que não têm registro no período'],['tab','Tabelas de totais','Por tipo de Ensaio ou por ano']],mostrarP=k=>!P.fora.includes(k);
$('p-partes').innerHTML=PARTES.map(([k,t,o])=>`<button type="button" class="chv" role="switch" data-p="${k}"><span>${t}<small>${o}</small></span><i></i></button>`).join('');
const pintaPartes=()=>$('p-partes').querySelectorAll('.chv').forEach(b=>b.setAttribute('aria-checked',mostrarP(b.dataset.p)));
$('p-partes').onclick=e=>{const b=e.target.closest('.chv');if(!b)return;const k=b.dataset.p;P.fora=mostrarP(k)?[...P.fora,k]:P.fora.filter(x=>x!=k);$('p-erro').hidden=true;pintaPartes()};
function limpaP(){P={tit:'',de:'',ate:'',reg:[],set:[],igr:[],tip:[],fora:[]};pintaPartes();for(const k of['tit','de','ate'])$('p-'+k).value='';$('p-erro').hidden=true}
function telaP(){listaSalvos();
 $('p-filtros').innerHTML=PF.map(([k,t,todos])=>{const o=opsP(k),so=k!='tip'&&unicos(IG.map(i=>i[PF.find(f=>f[0]==k)[3]])).length==1;return`<div class="fi"><div><h3>${t}</h3><p>${esc(so?o[0]:P[k].join(', ')||todos+(k=='igr'&&P.set.length?P.set.length>1?' dos Setores':' do Setor':''))}</p></div>${so?'':`<button type="button" class="o" id="ps-${k}" data-k="${k}" aria-label="Selecionar ${t}">Selecionar</button>`}</div>`}).join('');
 const n=REG.filter(passaP).length;$('p-n').textContent=!REG.length&&!lidoEm?'Carregando...':n?pl(n,'Ensaio','Ensaios'):'Nenhum Ensaio'}
for(const k of['de','ate'])$('p-'+k).addEventListener('input',e=>{P[k]=e.target.value;$('p-erro').hidden=true;telaP()});
$('p-tit').addEventListener('input',e=>P.tit=e.target.value.trim());
$('p-filtros').onclick=e=>{const b=e.target.closest('[data-k]');if(b)escolheP(b.dataset.k)};
$('p-limpa').onclick=()=>{limpaP();telaP();scrollTo(0,0)};
function escolheP(k){const ls=opsP(k),[,t,todos]=PF.find(f=>f[0]==k),tem=v=>P[k].includes(v),um=k=='reg',
  desc=v=>{if(k!='igr')return'';const i=IG.find(x=>x[0]==v);return`<small>${esc(rot2('Setor',i[1])||'')}</small>`},marca=()=>$('sc').querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o.dataset.t?!P[k].length:tem(o.dataset.o)));
 $('sc').innerHTML=`<div class="sh"><h2>${t}</h2></div>${ls.length>8?'<input id="cb" placeholder="Buscar" aria-label="Buscar opção">':''}<button class="op" data-t="1"><span><b>${todos}</b></span>${OK}</button>${ls.map(v=>`<button class="op" data-o="${esc(v)}"><span>${esc(v)}${desc(v)}</span>${OK}</button>`).join('')}<button class="p" id="ap">Aplicar</button>`;marca();
 $('ap').onclick=()=>fecha('sh');
 if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('[data-o]').forEach(o=>o.hidden=!norm(o.dataset.o).includes(norm(e.target.value)));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{const v=o.dataset.o;P[k]=o.dataset.t?[]:um?[v]:tem(v)?P[k].filter(x=>x!=v):[...P[k],v];if(k=='reg'||k=='set')desceP();sobeP(k);$('p-erro').hidden=true;marca();telaP();if(um)fecha('sh')});mostraD('sh')}

/* salvos: so entra o que a pessoa manda salvar. Ficam guardadas as escolhas, e o relatorio abre com os numeros do momento */
const cfgP=()=>({tit:P.tit,de:P.de,ate:P.ate,reg:[...P.reg],set:[...P.set],igr:[...P.igr],tip:[...P.tip],fora:[...P.fora]}),igual=c=>JSON.stringify([c.tit,c.de,c.ate,...['reg','set','igr','tip','fora'].map(k=>[...c[k]||[]].sort())]),
 guardaSal=()=>{SAL.sort((a,b)=>b.em-a.em);store.set('sal',JSON.stringify(SAL));listaSalvos()};
const jaSalvo=c=>SAL.some(x=>igual(x.c)==igual(c));
function pintaSalvar(){const s=jaSalvo(atual.cfg);$('bsal').textContent=s?'Salvo':'Salvar';$('bsal').disabled=s}
$('bsal').onclick=()=>{guardaP(atual.cfg);pintaSalvar();avisa('Relatório salvo. Ele está na aba Salvos.')};
function guardaP(c){const ja=SAL.find(x=>igual(x.c)==igual(c)),x=ja||{id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),c};x.em=Date.now();x.novo=1;if(!ja)SAL.push(x);guardaSal();enviaSalvos()}
let enviando=false;
async function enviaSalvos(){if(enviando)return;enviando=true;try{for(const x of SAL.filter(x=>x.novo)){const em=x.em;await chama('guardar',{item:{id:x.id,em,c:x.c}});const y=SAL.find(z=>z.id==x.id);if(y&&y.em==em){delete y.novo;store.set('sal',JSON.stringify(SAL))}}}catch{/* sem internet: tenta de novo na proxima leitura */}enviando=false}
function poeP(c){limpaP();Object.assign(P,JSON.parse(JSON.stringify(c)));pintaPartes();for(const k of['tit','de','ate'])$('p-'+k).value=P[k]||''}
function editaP(x){fecha('dlg');poeP(x.cfg);aba('n');telaP();scrollTo(0,0)}
// quem gerou: mostra as escolhas em uma linha curta
const descP=c=>[c.igr.length?c.igr.length>2?pl(c.igr.length,'Congregação','Congregações'):c.igr.map(ccb).join(', '):c.set.length?c.set.map(s=>rot2('Setor',s)).join(', '):c.reg.length?c.reg.map(r=>rot2('Regional',r)).join(', '):'Todas as Congregações',c.tip.join(', ')].filter(Boolean).join(', '),
 perP=c=>c.de&&c.ate?`${br(c.de)} a ${br(c.ate)}`:c.de?`Desde ${br(c.de)}`:c.ate?`Até ${br(c.ate)}`:'Todo o Período';
function aba(a){for(const[k,b,s]of[['n','pa-n','p-novo'],['s','pa-s','p-salvos']]){$(b).setAttribute('aria-selected',a==k);$(s).hidden=a!=k}document.querySelector('.barp').hidden=a!='n'}
$('pa-n').onclick=()=>aba('n');$('pa-s').onclick=()=>aba('s');
function listaSalvos(){$('pa-s').innerHTML='Salvos'+(SAL.length?` <b>${SAL.length}</b>`:'');
 $('ps-lista').innerHTML=SAL.length?SAL.map(x=>`<article class="reg"><button type="button" class="ver" data-v="${esc(x.id)}"><h3>${esc(x.c.tit||TITP)}</h3><span class="loc">${esc(descP(x.c))}</span><span class="loc">${perP(x.c)}</span><span class="loc ger">Salvo em ${new Date(x.em).toLocaleDateString('pt-BR')}</span></button><button type="button" class="o vb" data-v="${esc(x.id)}">${OLHO}Ver</button><button type="button" class="ico tira" data-x="${esc(x.id)}" aria-label="Excluir ${esc(x.c.tit||'relatório salvo')}">${LATA}</button></article>`).join(''):'<p class="m2">Nenhum relatório salvo ainda. Ao gerar um relatório, toque em Salvar para ele ficar guardado aqui.</p>'}
$('ps-lista').onclick=e=>{const b=e.target.closest('[data-v],[data-x]');if(!b)return;const x=SAL.find(y=>y.id==(b.dataset.v||b.dataset.x));if(!x)return;
 if(b.dataset.v){poeP(x.c);const l=REG.filter(passaP);telaP();return l.length?abreP(montaP(l)):avisa('Nenhum ensaio encontrado com as escolhas deste relatório.')}
 $('sc').innerHTML=`<div class="sh"><h2>Excluir dos Salvos?</h2></div><p class="dica" style="font-size:15px"><b>${esc(x.c.tit||TITP)}</b><br>Os ensaios não são apagados. Se precisar, é só gerar o relatório de novo.</p><button class="p vm" id="ax">Excluir</button><button class="t cheio" id="cx">Cancelar</button>`;
 $('cx').onclick=()=>fecha('sh');$('ax').onclick=async()=>{const v=versao;$('ax').disabled=true;$('ax').textContent='Excluindo...';try{await chama('esquecer',{id:x.id});if(v==versao){versao++;SAL=SAL.filter(y=>y.id!=x.id);guardaSal()}fecha('sh')}catch(z){fecha('sh');falhou(z,v)}};mostraD('sh')};

/* contas */
const dec=x=>Math.round(x*10)/10,
 // a media de musicos nao conta os ensaios so de organistas, e a de organistas nao conta os de uma familia so
 media=(l,k)=>{l=l.filter(r=>k=='mus'?temMus(r.tipo)||r.mus:k=='org'?temOrg(r.tipo)||r.org:1);return l.length?dec(soma(l.map(r=>r[k]))/l.length):null},total=(l,k)=>soma(l.map(r=>r[k])),
 medias=l=>[l.length,media(l,'mus'),media(l,'org'),media(l,'geral')],totais=l=>[l.length,total(l,'mus'),total(l,'org'),total(l,'geral')],
 porTipo=(l,f)=>[...TIPOS,...unicos(l.map(r=>r.tipo)).filter(t=>!TIPOS.includes(t))].map(t=>[t,l.filter(r=>r.tipo==t)]).filter(x=>x[1].length).map(([t,x])=>[t,...f(x)]),
 porIgreja=(l,f)=>[...new Set(l.map(gP('igr')))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(n=>[ccb(n),...f(l.filter(r=>r.ig[0]==n))]);
// nome do lugar: uma igreja, "todas" de um setor ou regional, ou a lista das que entraram
function lugarP(){const alvo=alvoP();
 if(alvo.length==1)return{curto:ccb(alvo[0][0]),longo:ccb(alvo[0][0]),uma:true,alvo};
 const regs=new Set(alvo.map(i=>i[2])),sets=[...new Set(alvo.map(i=>i[1]+'|'+i[2]))],cheio=k=>INT.includes(k),n=(c,f)=>alvo.filter(f).length==IG.filter(f).length;
 if(regs.size==1){const r=[...regs][0];if(r&&cheio('r|'+r)&&n(r,i=>i[2]==r)&&IG.filter(i=>i[2]==r).length==alvo.length&&sets.length>1)return{curto:rot2('Regional',r),longo:rot2('Regional',r)+' (Todas)',alvo}}
 if(sets.every(s=>s[0]!='|'&&cheio('s|'+s)&&n(s,i=>i[1]+'|'+i[2]==s))){const ns=sets.map(s=>rot2('Setor',s.split('|')[0]));return{curto:ns.length<3?ns.join(' e '):pl(ns.length,'Setor','Setores'),longo:ns.map(x=>x+' (Todas)').join(', '),alvo}}
 return{curto:pl(alvo.length,'Congregação','Congregações'),longo:alvo.map(i=>ccb(i[0])).join(', '),alvo}}
// numeros da orquestra. Ensaio de uma familia so ficaria torto na conta do equilibrio: entra apenas quando nao ha outro
const mediaDe=(l,f)=>soma(l.map(f))/l.length;
function analisa(l,alvo,uma){const cheios=l.filter(r=>!famDe(r.tipo)),b=cheios.length?cheios:l,n=b.length,tm=total(b,'mus'),nome=g=>g.length>1?g.join(' e '):g[0],
  nota=b.length<l.length?`Conta só os ensaios com a orquestra completa: ${n} de ${l.length}.`:'',a={n,nota},onde=r=>`${uma?'':ccb(r.ig[0])+', '}${br(r.data)}`;
 if(n>1){const o=[...b].sort((x,y)=>y.geral-x.geral);if(o[0].geral!=o[n-1].geral)a.extremos=[['Maior Ensaio',o[0].geral,onde(o[0])],['Menor Ensaio',o[n-1].geral,onde(o[n-1])]]}
 // evolucao: ensaio a ensaio para uma congregacao com poucos; senao, a media de cada mes
 const porMes=n>16||new Set(b.map(r=>r.ig[0])).size>1,g={};for(const r of b)(g[porMes?r.data.slice(0,7):r.data]??=[]).push(r);
 const ks=Object.keys(g).sort();if(ks.length>1){const anos=new Set(ks.map(k=>k.slice(0,4))).size>1;
  a.evo={porMes,mus:b.some(r=>r.mus),org:b.some(r=>r.org),p:ks.map(k=>({x:porMes?+k.slice(0,4)*12+ +k.slice(5):Date.parse(k)/864e5,mus:media(g[k],'mus'),org:media(g[k],'org'),cur:porMes?MES[k.slice(5)-1].slice(0,3)+(anos?'/'+k.slice(2,4):''):br(k).slice(0,anos?10:5).replace(/\/20(..)$/,'/$1'),lon:porMes?`${MES[k.slice(5)-1]} de ${k.slice(0,4)}`:br(k)}))}}
 if(tm){const linha=(nm,f)=>{const v=b.map(f);return[nm,dec(soma(v)),dec(soma(v)/n),dec(Math.max(...v)),dec(Math.min(...v)),v.filter(Boolean).length]},fs=FAM.filter(f=>b.some(r=>naipe(f,r)));
  if(cheios.length)a.fam=FAM.map(f=>{const t=soma(b.map(r=>naipe(f,r)));return{n:f.n,c:f.c,t,m:dec(t/n),pc:t/tm,ideal:dec(mediaDe(b,r=>metaF(f,r)))}}).filter(f=>f.t||f.ideal);
  // porcentagens inteiras que somam 100
  if(a.fam){a.fam.forEach(f=>f.p100=Math.floor(f.pc*100));[...a.fam].sort((x,y)=>y.pc*100%1-x.pc*100%1).slice(0,100-soma(a.fam.map(f=>f.p100))).forEach(f=>f.p100++)}
  a.inst=(cheios.length?FAM.filter(f=>!f.sem||fs.includes(f)):fs).map(f=>({f:linha(f.n,r=>naipe(f,r)),l:f.g.flat().map(i=>linha(i,r=>r.q[i]||0))}));
  if(b.some(r=>r.org))a.inst.push({f:linha('Organistas',r=>r.org),l:[]});
  const gs=FAM.filter(f=>!f.sem&&(cheios.length||fs.includes(f))).flatMap(f=>f.g.map(g=>{const c=b.filter(r=>idealDe(r,f,g)!=null),q=r=>soma(g.map(i=>r.q[i]||0));return{n:nome(g),d:c.length?dec(mediaDe(c,q)-mediaDe(c,r=>idealDe(r,f,g))):0,v:b.filter(q).length}}));
  a.falta=gs.filter(x=>x.d<=-.5).sort((x,y)=>x.d-y.d).slice(0,5).map(x=>[x.n,-x.d]);a.sobra=gs.filter(x=>x.d>=.5).sort((x,y)=>y.d-x.d).slice(0,5).map(x=>[x.n,x.d]);
  a.nunca=gs.filter(x=>!x.v).map(x=>x.n);a.pouco=gs.filter(x=>x.v&&x.v<n/2).sort((x,y)=>x.v-y.v).map(x=>[x.n,x.v])}
 const k=porIgreja(b,medias);if(k.length>1)a.rank=k.sort((x,y)=>(y[2]??-1)-(x[2]??-1)||y[4]-x[4]);
 return a}
function montaP(l){const ds=l.map(r=>r.data).sort(),d0=P.de||ds[0],d9=P.ate||ds[ds.length-1],periodo=d0==d9?br(d0):`${br(d0)} a ${br(d9)}`,lg=lugarP(),com=new Set(l.map(gP('igr'))),[n,mu,or,ge]=medias(l),[,tm,to,tg]=totais(l),
  // o ano inteiro, mesmo que o periodo escolhido pegue so uma parte dele
  anos=[...new Set(l.map(r=>r.data.slice(0,4)))].sort().map(a=>{const x=REG.filter(r=>r.data.slice(0,4)==a&&noFil(r)&&r.tipo==l[0].tipo);return{a,linhas:porIgreja(x,totais),soma:totais(x)}}),
  sem=lg.alvo.filter(i=>!com.has(i[0])).map(i=>ccb(i[0])),tit=P.tit||TITP,an=analisa(l,lg.alvo,lg.uma||com.size==1&&!sem.length),v=mostrarP;
 // tira o que foi desligado. O aviso de quantos ensaios entraram na conta fica na primeira parte que aparecer
 an.rosca=v('fam')&&an.fam;an.ideal=v('ide')&&an.fam;if(!v('ext'))an.extremos=0;if(!v('evo'))an.evo=0;if(!v('fal'))an.falta=an.sobra=[];if(!v('aus'))an.nunca=an.pouco=[];if(!v('inst'))an.inst=0;if(!v('rank'))an.rank=0;
 const em=[['fam',an.rosca],['ide',an.ideal],['fal',an.falta?.length||an.sobra?.length],['inst',an.inst],['rank',an.rank]].find(z=>z[1])?.[0];an.nt=(k,o='')=>[k==em?an.nota:'',o].filter(Boolean).join(' ');
 return{per:true,an,tab:v('tab'),varios:new Set(l.map(r=>r.tipo)).size>1,cfg:cfgP(),tit,sub:[lg.curto,...(lg.uma||/Congrega/.test(lg.curto)?[]:[pl(lg.alvo.length,'Congregação','Congregações')]),periodo].join(', '),uma:lg.uma||com.size==1&&!sem.length,sem:v('sem')?sem:[],anos,arquivo:`${tit} - ${lg.curto} - ${periodo.replace(/\//g,'-')}`,
  congs:lg.alvo.map(i=>ccb(i[0])).sort((a,b)=>a.localeCompare(b,'pt-BR')),servs:porTipo(l,()=>[]).map(z=>z[0]),
  numeros:v('num')?[pl(n,'Ensaio','Ensaios'),[['Média',num(mu),num(or),num(ge)],['Total',tm,to,tg]]]:0,tipoM:porTipo(l,medias),tipoT:porTipo(l,totais),geral:[n,tm,to,tg],mg:[mu,or,ge]}}
$('p-form').onsubmit=e=>{e.preventDefault();const l=REG.filter(passaP),m=P.de&&P.ate&&P.de>P.ate?'A data inicial está depois da data final.':!l.length?'Nenhum ensaio encontrado. Mude as datas ou as escolhas.':P.fora.length>=PARTES.length?'Ligue pelo menos uma informação do relatório.':'';
 $('p-erro').textContent=m;$('p-erro').hidden=!m;if(m){$('p-erro').scrollIntoView({block:'center'});return}abreP(montaP(l))};

/* graficos: as mesmas contas servem para a tela e para o PDF */
const escala=m=>{const p=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(p=>m/p<=4)||Math.ceil(m/4);return{p,m:Math.max(p,Math.ceil(m/p)*p)}};
function eixos(e,W,H,esq,dir,topo,base){const mx=escala(Math.max(...e.p.flatMap(p=>[e.mus?p.mus||0:0,e.org?p.org||0:0]))),a=e.p[0].x,z=e.p[e.p.length-1].x,X=v=>esq+(v-a)/(z-a)*(W-esq-dir),Y=v=>H-base-v/mx.m*(H-topo-base);
 return{X,Y,marcas:Array.from({length:mx.m/mx.p+1},(_,i)=>i*mx.p),series:[['mus','Músicos'],['org','Organistas']].filter(s=>e[s[0]]),
  // so escreve as datas que cabem, sempre com a ultima
  rotulos:falta=>{const l=[],u=e.p[e.p.length-1];let x=-1e9;for(const p of e.p)if(p==u||X(p.x)-x>=falta&&X(u.x)-X(p.x)>=falta){l.push(p);x=X(p.x)}return l}}}
function svgEvo(e){const W=Math.min(600,innerWidth-40),H=210,g=eixos(e,W,H,30,16,12,26);
 return`<div class="lgd">${g.series.map(([k,t])=>`<span><i style="background:var(--${k})"></i>${t}</span>`).join('')}</div><svg class="evo" id="evo" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução de músicos e organistas">${g.marcas.map(v=>`<path class="gr" d="M30 ${g.Y(v)}H${W-16}"/><text x="24" y="${g.Y(v)+4}" text-anchor="end">${v}</text>`).join('')}${g.rotulos(e.porMes?48:68).map(p=>`<text x="${g.X(p.x)}" y="${H-7}" text-anchor="${p==e.p[e.p.length-1]?'end':p==e.p[0]?'start':'middle'}" ${p==e.p[e.p.length-1]?'dx="12"':p==e.p[0]?'dx="-6"':''}>${p.cur}</text>`).join('')}<path class="cur" id="evl" d=""/>${g.series.map(([k])=>{const l=e.p.filter(p=>p[k]!=null);return`<path class="li" style="stroke:var(--${k})" d="${l.map((p,i)=>(i?'L':'M')+g.X(p.x).toFixed(1)+' '+g.Y(p[k]).toFixed(1)).join('')}"/>${l.map(p=>`<circle cx="${g.X(p.x).toFixed(1)}" cy="${g.Y(p[k]).toFixed(1)}" r="4" style="fill:var(--${k})"/>`).join('')}`}).join('')}</svg><p class="evt" id="evt" role="status"></p>`}
function ligaEvo(e){const s=$('evo');if(!s)return;const W=s.viewBox.baseVal.width,g=eixos(e,W,210,30,16,12,26),ve=p=>{$('evl').setAttribute('d',`M${g.X(p.x)} 12V184`);$('evt').innerHTML=`<b>${p.lon}</b>${g.series.filter(([k])=>p[k]!=null).map(([k,t])=>`<span>${num(p[k])} ${p[k]==1?t.slice(0,-1):t}</span>`).join('')}`};
 const mexe=v=>{const q=s.getBoundingClientRect(),x=(v.clientX-q.left)/q.width*W;ve(e.p.reduce((a,b)=>Math.abs(g.X(b.x)-x)<Math.abs(g.X(a.x)-x)?b:a))};s.onpointermove=s.onpointerdown=mexe;ve(e.p[e.p.length-1])}
function svgRosca(fam,centro){const l=fam.filter(f=>f.t),R=68,C=2*Math.PI*R,v=l.length>1?3:0;let p=0;
 return`<div class="rosca"><svg viewBox="0 0 180 180" role="img" aria-label="${l.map(f=>f.n+' '+f.p100+'%').join(', ')}"><g transform="rotate(-90 90 90)">${l.map(f=>{const c=f.pc*C,o=`<circle cx="90" cy="90" r="${R}" fill="none" stroke="${f.c}" stroke-width="30" stroke-dasharray="${Math.max(.5,c-v)} ${C}" stroke-dashoffset="${-p}"/>`;p+=c;return o}).join('')}</g><text class="ct" x="90" y="93">${num(centro)}</text><text x="90" y="111" text-anchor="middle">Músicos</text></svg><ul>${l.map(f=>`<li><i style="background:${f.c}"></i><span>${f.n}<small>Média ${num(f.m)}</small></span><b>${f.p100}%</b></li>`).join('')}</ul></div>`}
const ausentes=a=>[['Nenhuma presença',a.nunca.map(n=>[n,0])],['Em menos da metade dos ensaios',a.pouco]].filter(z=>z[1].length);
const barras=(l,cor)=>{const m=Math.max(...l.map(x=>x[1]));return`<div class="bars">${l.map(([n,v])=>`<div><span>${esc(n)}</span><i><u style="width:${v/m*100}%;background:${cor}"></u></i><b>${num(v)}</b></div>`).join('')}</div>`},
 ideais=l=>{const m=Math.max(...l.flatMap(f=>[f.m,f.ideal]));return`<div class="bars idb">${l.map(f=>`<div><span>${f.n}</span><i>${f.m?`<u style="width:${f.m/m*100}%;background:${f.c}"></u>`:''}<s style="left:${f.ideal/m*100}%"></s></i><b>${num(f.m)}<small>de ${num(f.ideal)}</small></b></div>`).join('')}</div><div class="lgd"><span><i class="tr"></i>Ideal</span></div>`};

/* na tela. Com mais de um servico, so as tabelas por tipo de ensaio; com um servico so, as por congregacao e o total do ano */
const tCong=x=>x.congs.length>1?'Congregações Filtradas':'Congregação Filtrada',tServ=x=>x.servs.length>1?'Serviços Filtrados':'Serviço Filtrado',
 lst=(t,l)=>l.length?`<section class="blo lst"><h3>${t}</h3><ul>${l.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:'';
function abreP(x){atual=x;const a=x.an;$('bsal').hidden=false;$('dlg').classList.add('dper');pintaSalvar();$('bed').hidden=false;const cel=v=>`<td class="n">${num(v)}</td>`,
  tab=(h,ls,s)=>`<table class="cp"><thead><tr><th>${h}</th><th class="n">Ensaios</th><th class="n">Músicos</th><th class="n">Organ.</th><th class="n">Total</th></tr></thead><tbody>${ls.map(([n,...v])=>`<tr><td>${esc(n)}</td>${v.map(cel).join('')}</tr>`).join('')}${s?`<tr class="f"><td>Total</td>${s.map(cel).join('')}</tr>`:''}</tbody></table>`,blo=(t,b,o='')=>`<section class="blo"><h3>${t}</h3>${o?`<p class="nota">${o}</p>`:''}${b}</section>`;
 $('rel').innerHTML=`<div class="cab2"><i></i><div><h3>${TITP}</h3><p class="loc">${esc(x.sub)}</p></div></div><div class="filt">${lst(tCong(x),x.congs)}${lst(tServ(x),x.servs)}</div>${x.numeros?`<table class="cp nums"><thead><tr><th>${x.numeros[0]}</th><th class="n">Músicos</th><th class="n">Organ.</th><th class="n">Total</th></tr></thead><tbody>${x.numeros[1].map(([t,...v])=>`<tr><td>${t}</td>${v.map(cel).join('')}</tr>`).join('')}</tbody></table>`:''}`
 +(a.extremos?`<dl class="ext">${a.extremos.map(([t,v,o])=>`<div><dt>${t}</dt><dd>${v}</dd><dd class="on">${esc(o)}</dd></div>`).join('')}</dl>`:'')
 +(a.evo?blo(a.evo.porMes?'Evolução por Mês':'Evolução por Ensaio',svgEvo(a.evo),a.evo.porMes?'Média por ensaio em cada mês.':''):'')
 +(a.rosca?blo('Famílias',svgRosca(a.fam,dec(soma(a.fam.map(f=>f.t))/a.n)),a.nt('fam')):'')+(a.ideal?blo('Real e Ideal por Família',ideais(a.fam),a.nt('ide')):'')
 +(a.falta?.length||a.sobra?.length?`<section class="blo duo">${a.nt('fal')?`<p class="nota tudo">${a.nt('fal')}</p>`:''}${[['Mais Faltam',a.falta,'#E07B00'],['Mais Sobram',a.sobra,'#CA3438']].filter(t=>t[1].length).map(([t,l,c])=>`<div><h3>${t}</h3><p class="nota">Média por ensaio, em relação ao ideal.</p>${barras(l,c)}</div>`).join('')}</section>`:'')
 +(a.nunca?.length||a.pouco?.length?blo('Instrumentos Ausentes',`<table class="cp aus"><thead><tr><th>Instrumento</th><th class="n">Ensaios</th><th class="n">Presença</th></tr></thead><tbody>${ausentes(a).map(([t,l])=>`<tr class="f"><td colspan="3">${t}</td></tr>`+l.map(([n,v])=>`<tr><td>${esc(n)}</td><td class="n">${v} de ${a.n}</td><td class="n">${pc(v,a.n)}</td></tr>`).join('')).join('')}</tbody></table>`):'')
 +(a.inst?blo('Instrumentos',`<table class="cp ins"><thead><tr><th>Instrumento</th>${['Total','Média','Maior','Menor','Pres.'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${a.inst.map(g=>[g.f,...g.l].map(([n,...v],i)=>`<tr${i?v[0]?'':' class="ze"':' class="f"'}><td>${n}</td>${v.slice(0,4).map(cel).join('')}<td class="n">${pc(v[4],a.n)}</td></tr>`).join('')).join('')}</tbody></table>`,a.nt('inst','Pres.: em quantos dos ensaios o instrumento esteve presente.')):'')
 +(a.rank?blo('Ranking de Congregações',`<table class="cp rk"><thead><tr><th>Congregação</th><th class="n">Ensaios</th><th class="n">Músicos</th><th class="n">Organ.</th></tr></thead><tbody>${a.rank.map(([n,e,m,o],i)=>`<tr><td><span>${i+1}. ${esc(n)}</span><i><u style="width:${(m||0)/(a.rank[0][2]||1)*100}%"></u></i></td>${[e,m,o].map(cel).join('')}</tr>`).join('')}</tbody></table>`,a.nt('rank','Da maior para a menor média de músicos.')):'')
 +(x.sem.length?lst('Sem Ensaios no Período',x.sem):'')
 +(x.tab&&x.varios?blo('Médias por tipo de Ensaio',tab('Serviço',x.tipoM))+blo('Totais por tipo de Ensaio',tab('Serviço',x.tipoT,x.geral)):'')
 +(x.varios||!x.tab?'':x.uma?blo('Total do Ano',tab('Ano',x.anos.map(a=>[a.a,...a.soma]))):x.anos.map(a=>blo('Total do Ano de '+a.a,tab('Congregação',a.linhas,a.soma))).join(''));
 if(a.evo)ligaEvo(a.evo);mostraD('dlg');$('dlg').scrollTop=0}

/* em PDF */
function fazPDFP(x){const f=folha(TITP,x.sub),{d,L,S}=f,c={cellWidth:25,halign:'center'},cols={1:c,2:c,3:c,4:c},a=x.an,CZ=[212,217,226],hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));let y=36;
 const bloco=(t,o,h,ls,s)=>{if(y+26>284){d.addPage();y=20}S(11,AZUL,1).text(t,L,y);if(o){S(8.5,f.pt).text(o,L,y+=4.6)}y=f.tab(y+2.5,[h,'Ensaios','Músicos','Organistas','Total'],[...ls.map(([n,...v])=>[lim(n),...v.map(num)]),...(s?[['Total',...s].map(v=>({content:num(v),styles:FAIXA}))]:[])],cols,[1,2,3,4])+9};
 // titulo de um trecho; muda de pagina se o trecho nao couber inteiro
 const titulo=(t,alto,o)=>{if(y+alto>284){d.addPage();y=20}S(11,AZUL,1).text(t,L,y);if(o){S(8.5,f.pt).text(o,L,y+=4.6)}y+=4},caixa=(X,Y,w,h,c)=>{d.setFillColor(...c);d.roundedRect(X,Y,Math.max(w,.6),h,.6,.6,'F')},
  legenda=(l,X,Y)=>l.forEach(([t,c],i)=>{caixa(X+i*30,Y-2.4,2.8,2.8,c);S(8.5,f.pt).text(t,X+i*30+4.4,Y)}),
  barrasP=(l,X,w,Y,c)=>{const m=Math.max(...l.map(z=>z[1]));l.forEach(([n,v],i)=>{const h=Y+i*6;S(8.5,f.pt).text(lim(n),X,h+3);caixa(X+36,h,(w-48)*v/m,3.8,c);S(8.5,f.pt,1).text(num(v),X+w,h+3,{align:'right'})})};
  // lista em colunas; o nome comprido diminui para caber na coluna
 const lista=(t,l,X,cols,larg,g=9)=>{const n=Math.ceil(l.length/cols);let Y=y;S(g,AZUL,1).text(t,X,Y);Y+=g>9?5.6:4.6;for(let i=0;i<n;i++){if(Y>284){d.addPage();Y=20}for(let c=0;c<cols;c++){const z=l[c*n+i];if(z==null)continue;let q=9;const w=lim(z);S(q,f.pt);while(q>6&&d.getTextWidth(w)>larg-3)d.setFontSize(q-=.25);d.text(w,X+c*larg,Y)}Y+=4.3}return Y};
 // uma embaixo da outra, com os servicos ao lado. So divide em colunas quando sao muitas
 {const n=x.congs.length;if(n>40){y=lista(tCong(x),x.congs,L,3,59.3)+2.5;if(y>262){d.addPage();y=20}y=lista(tServ(x),x.servs,L,1,87)+3}
 else y=Math.max(lista(tCong(x),x.congs,L,n>20?2:1,n>20?59.3:87),lista(tServ(x),x.servs,L+(n>20?118.6:91),1,n>20?59.3:87))+3}
 // numeros e, ao lado, o maior e o menor ensaio
 if(x.numeros||a.extremos){let Y=y;const q={cellWidth:20,halign:'center'};if(x.numeros)Y=f.tab(y-1,[x.numeros[0],'Músicos','Organ.','Total'],x.numeros[1].map(v=>v.map((z,i)=>i?num(z):z)),{1:q,2:q,3:q},[1,2,3],a.extremos?{L,W:92}:0);
  if(a.extremos)a.extremos.forEach(([t,v,o],i)=>{const lado=!!x.numeros,X=lado?L+98:L+i*91,w=lado?80:87,z=lado?y+i*8.6:y,k=lim(o).split(/, (?=[^,]*$)/);d.setFillColor(234,243,248);d.roundedRect(X,z-1,w,7.8,1.4,1.4,'F');S(8,AZUL).text(t,X+3,z+3.9);S(9,AZUL,1).text(String(v),X+25,z+3.9);k.forEach((t,j)=>{let q=8;S(q,f.pt);while(q>5.5&&d.getTextWidth(t)>w-37)d.setFontSize(q-=.25);d.text(t,X+35,z+(k.length>1?2.3+j*3.3:3.9))});Y=Math.max(Y,z+7)});y=Y+8}
 if(a.evo){const e=a.evo,W=f.W,H=42;titulo(e.porMes?'Evolução por Mês':'Evolução por Ensaio',58,e.porMes?'Média por ensaio em cada mês.':'');const g=eixos(e,W,H,12,7,3,6),cor={mus:[10,145,204],org:[194,24,91]};legenda(g.series.map(([k,t])=>[t,cor[k]]),L,y+2);y+=4;
  g.marcas.forEach(v=>{d.setDrawColor(...CZ).setLineWidth(.2).line(L+8,y+g.Y(v),L+W-7,y+g.Y(v));S(7.5,f.pt).text(String(v),L+6,y+g.Y(v)+1,{align:'right'})});g.rotulos(15).forEach(p=>S(7.5,f.pt).text(p.cur,L+g.X(p.x),y+H-1,{align:'center'}));
  for(const[k]of g.series){const l=e.p.filter(p=>p[k]!=null);d.setDrawColor(...cor[k]).setLineWidth(.6);l.forEach((p,i)=>{if(i)d.line(L+g.X(l[i-1].x),y+g.Y(l[i-1][k]),L+g.X(p.x),y+g.Y(p[k]))});l.forEach(p=>{d.setFillColor(...cor[k]);d.circle(L+g.X(p.x),y+g.Y(p[k]),.9,'F');if(l.length<=16)S(7.5,f.pt).text(num(p[k]),L+g.X(p.x),y+g.Y(p[k])-1.8,{align:'center'})})}
  y+=H+7}
 if(a.rosca||a.ideal){titulo(a.rosca?'Famílias':'Real e Ideal por Família',a.rosca?58:12+a.fam.length*8,a.nt(a.rosca?'fam':'ide'));if(a.rosca){const l=a.fam.filter(z=>z.t),cx=L+22,cy=y+22;let p=-Math.PI/2;for(const z of l){const fim=p+z.pc*2*Math.PI,k=Math.max(2,Math.ceil(z.pc*90)),pts=[];for(let i=0;i<=k;i++){const q=p+(fim-p)*i/k;pts.push([cx+21*Math.cos(q),cy+21*Math.sin(q)])}for(let i=k;i>=0;i--){const q=p+(fim-p)*i/k;pts.push([cx+12.5*Math.cos(q),cy+12.5*Math.sin(q)])}
   d.setFillColor(...hex(z.c)).setDrawColor(255,255,255).setLineWidth(l.length>1?.6:0);d.lines(pts.slice(1).map((q,i)=>[q[0]-pts[i][0],q[1]-pts[i][1]]),pts[0][0],pts[0][1],[1,1],l.length>1?'FD':'F',true);p=fim}
  S(13,AZUL,1).text(num(dec(soma(l.map(z=>z.t))/a.n)),cx,cy+.8,{align:'center'});S(7.5,f.pt).text('Músicos',cx,cy+4.6,{align:'center'});
  l.forEach((z,i)=>{const Y=y+8+i*9;caixa(L+50,Y-2.6,3,3,hex(z.c));S(9.5,f.pt,1).text(z.n,L+55,Y);S(8.5,f.pt).text('Média '+num(z.m),L+55,Y+3.8);S(9.5,f.pt,1).text(z.p100+'%',L+88,Y,{align:'right'})});}
  // real e ideal: ao lado da rosca, ou sozinho na largura toda
  if(a.ideal){const X=a.rosca?L+100:L,m=Math.max(...a.fam.flatMap(z=>[z.m,z.ideal])),w=a.rosca?36:130;if(a.rosca)S(9.5,AZUL,1).text('Real e Ideal',X,y+2);else y-=5;a.fam.forEach((z,i)=>{const Y=y+7+i*8;S(8.5,f.pt).text(z.n,X,Y+3);if(z.m)caixa(X+17,Y,w*z.m/m,4,hex(z.c));d.setFillColor(0,0,0);d.rect(X+17+w*z.ideal/m-.35,Y-1,.7,6,'F');S(8.5,f.pt,1).text(`${num(z.m)} de ${num(z.ideal)}`,L+f.W,Y+3,{align:'right'})});const Y=y+7+a.fam.length*8+2;d.setFillColor(0,0,0);d.rect(X,Y-2.6,.7,3.2,'F');S(8.5,f.pt).text('Ideal',X+2.4,Y);if(!a.rosca)y=Y+11}if(a.rosca)y+=53}
 {const l=[['Mais Faltam',a.falta,[224,123,0]],['Mais Sobram',a.sobra,[202,52,56]]].filter(t=>t[1]?.length);if(l.length){const alto=Math.max(...l.map(t=>t[1].length))*6+10;if(y+alto+(a.nt('fal')?7:0)>285){d.addPage();y=20}if(a.nt('fal')){S(8.5,f.pt).text(a.nt('fal'),L,y);y+=7}l.forEach(([t,q,c],i)=>{const X=L+i*93;S(11,AZUL,1).text(t,X,y);S(8.5,f.pt).text('Média por ensaio, em relação ao ideal.',X,y+4.6);barrasP(q,X,85,y+8,c)});y+=alto+7}}
 // dois quadros lado a lado, para ocupar metade da altura
 const AO={cellPadding:{top:1.02,bottom:1.02,left:4.5,right:.5}},nl=g=>soma(g.map(z=>1+z.l.length)),
  par=(t,o,lados,head,linhas,q,h)=>{lados=lados.filter(z=>z.length);const so=lados.length==1,cs=Object.fromEntries(head.slice(1).map((_,i)=>[i+1,{cellWidth:so?h:q,halign:'center',...(so?{}:{cellPadding:{vertical:1.02,horizontal:.3}})}]));titulo(t,Math.min(16+Math.max(...lados.map(nl))*5.3,240),o);
   const y0=y-1.5,p0=d.getNumberOfPages();let fim=0;lados.forEach((g,i)=>{d.setPage(p0);fim=Math.max(fim,f.tab(y0,head,linhas(g),cs,head.map((_,j)=>j).slice(1),so?0:{L:L+i*91,W:87,s:8.5}))});d.setPage(d.getNumberOfPages());y=fim+9};
 if(a.nunca?.length||a.pouco?.length){const g=ausentes(a).map(([t,l])=>({t,l}));if(g.length==1&&g[0].l.length>4){const k=Math.ceil(g[0].l.length/2);g.push({t:g[0].t,l:g[0].l.slice(k)});g[0]={t:g[0].t,l:g[0].l.slice(0,k)}}
  par('Instrumentos Ausentes','',g.map(z=>[z]),['Instrumento','Ensaios','Presença'],g=>g.flatMap(({t,l})=>[[{content:t,colSpan:3,styles:FAIXA}],...l.map(([n,v])=>[{content:n,styles:AO},`${v} de ${a.n}`,pc(v,a.n)])]),17,25)}
 if(a.inst){const g=a.inst,e=[],b=[],t=nl(g);for(const z of g)(t>9&&nl(e)>=t/2?b:e).push(z);
  par('Instrumentos',a.nt('inst','Pres.: em quantos dos ensaios o instrumento esteve presente.'),[e,b],['Instrumento','Total','Média','Maior','Menor','Pres.'],g=>g.flatMap(z=>[z.f,...z.l].map(([n,...v],i)=>[n,...v.slice(0,4).map(num),pc(v[4],a.n)].map((t,j)=>i?j?t:{content:t,styles:AO}:{content:t,styles:FAIXA}))),10.8,22)}
 if(a.rank){titulo('Ranking de Congregações',34,a.nt('rank','Da maior para a menor média de músicos.'));y=f.tab(y-1.5,['Congregação','Ensaios','Músicos','Organistas','Total'],a.rank.map(([n,...v],i)=>[`${i+1}. ${lim(n)}`,...v.map(num)]),cols,[1,2,3,4])+11}
 if(x.sem.length){if(y+14>284){d.addPage();y=20}y=lista('Sem Ensaios no Período',x.sem,L,3,59.3,11)+5}
 if(!x.tab)return f.fim();
 if(x.varios){titulo('Médias e Totais por tipo de Ensaio',16+x.tipoM.length*5.7);const q={cellWidth:18,halign:'center'},g=t=>({content:t,colSpan:3,styles:{halign:'center'}});y=f.tab(y-1.5,0,[...x.tipoM.map(([n,...v],i)=>[lim(n),...v.map(num),...x.tipoT[i].slice(2).map(num)]),['Total',x.geral[0],...x.mg,...x.geral.slice(1)].map(t=>({content:num(t),styles:FAIXA}))],{1:q,2:q,3:q,4:q,5:q,6:q,7:q},[1,2,3,4,5,6,7],{cab:[['','',g('Médias'),g('Totais')],['Serviço','Ensaios','Músicos','Organ.','Total','Músicos','Organ.','Total']]})+9}
 if(x.varios)return f.fim();
 if(x.uma)bloco('Total do Ano','','Ano',x.anos.map(a=>[a.a,...a.soma]));else x.anos.forEach(a=>bloco('Total do Ano de '+a.a,'','Congregação',a.linhas,a.soma));
 return f.fim()}
limpaP();aba('n');
