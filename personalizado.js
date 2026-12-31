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
const PARTES=[['num','Médias e totais','Músicos, organistas e total geral'],['ext','Maior e menor Ensaio','Com a data e a congregação'],['evo','Gráfico de evolução','Músicos e organistas ao longo do tempo'],['vis','Comum e visitantes','Quem é da comum e quem veio de fora'],['min','Ministério','Quantidade de cada cargo nos Ensaios'],['fam','Gráfico das famílias','Porcentagem de cada família'],['ide','Comparação com o ideal','Quantidade real e ideal de cada família'],['fal','Falta e excesso','Instrumentos mais longe do ideal'],['aus','Instrumentos ausentes','Os que não vieram ou vieram pouco'],['inst','Lista de instrumentos','Total, média, maior, menor e presença'],['rank','Ranking de congregações','Da maior para a menor média'],['sem','Congregações sem Ensaio','As que não têm registro no período'],['tab','Tabelas de totais','Por tipo de Ensaio ou por ano']],mostrarP=k=>!P.fora.includes(k);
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
// comum e visitantes: so com os ensaios em que os visitantes foram informados
function analisaVis(l,uma){const c=l.filter(temVis),n=c.length;if(!n)return 0;const V=c.map(r=>({...r,mus:r.vm||0,org:r.vo||0,geral:(r.vm||0)+(r.vo||0),t0:r})),C=c.map((r,i)=>({...r,mus:r.mus-V[i].mus,org:r.org-V[i].org,geral:r.geral-V[i].geral})),
  // a media de cada grupo usa os mesmos ensaios da media do total
  md=(q,k)=>{const x=q.filter((r,i)=>k=='mus'?temMus(r.tipo)||c[i].mus:k=='org'?temOrg(r.tipo)||c[i].org:1);return x.length?dec(soma(x.map(r=>r[k]))/x.length):null},lin=(t,k)=>[t,md(C,k),total(C,k),md(V,k),total(V,k),pc(total(V,k),total(c,k))],m=c.some(r=>temMus(r.tipo)||r.mus),o=c.some(r=>temOrg(r.tipo)||r.org),
  linhas=[...(m?[lin('Músicos','mus')]:[]),...(o?[lin('Organistas','org')]:[]),...(m&&o?[lin('Total Geral','geral')]:[])],igs=new Set(c.map(r=>r.ig[0])),porMes=n>16||igs.size>1,g={};
 c.forEach((r,i)=>(g[porMes?r.data.slice(0,7):r.data]??=[]).push([C[i].geral,V[i].geral]));const ks=Object.keys(g).sort(),anos=new Set(ks.map(k=>k.slice(0,4))).size>1,mm=(k,j)=>dec(soma(g[k].map(z=>z[j]))/g[k].length);
 const p=ks.length>1?ks.map((k,x)=>{const com=mm(k,0),vis=mm(k,1);return{x,com,vis,mus:com+vis,cur:rotData(k,porMes,anos),lon:porMes?`${MES[k.slice(5)-1]} de ${k.slice(0,4)}`:br(k)}}):0;
 const top=[...V].sort((a,b)=>b.geral-a.geral)[0],com=V.filter(r=>r.geral).length;
 return{linhas,porMes,evo:p&&{mus:1,p},nota:n<l.length?`Conta só os ensaios com os visitantes informados: ${n} de ${l.length}.`:'',caixas:[['Ensaios com Visitantes',com,`de ${n}, ou ${pc(com,n)}`],...(top.geral?[['Mais Visitantes',top.geral,`${uma?'':ccb(top.ig[0])+', '}${br(top.data)}`]]:[])],
  igrejas:igs.size>1?[...igs].map(i=>{const a=C.filter(r=>r.ig[0]==i),b=V.filter(r=>r.ig[0]==i);return[ccb(i),a.length,dec(soma(a.map(r=>r.geral))/a.length),dec(soma(b.map(r=>r.geral))/b.length),pc(total(b,'geral'),total(a,'geral')+total(b,'geral'))]}).sort((a,b)=>b[3]-a[3]):0}}
// ministerio: so com os ensaios em que ele foi contado
function analisaMin(l){const c=l.filter(r=>r.min),n=c.length;if(!n)return 0;const lin=(t,f)=>{const v=c.map(f);return[t,soma(v),dec(soma(v)/n),Math.max(...v),v.filter(Boolean).length]};
 return{n,l:MIN.map(([k,t])=>lin(t,r=>r.min[k]||0)),t:lin('Total',r=>soma(MIN.map(([k])=>r.min[k]||0))),nota:n<l.length?`Conta só os ensaios em que o ministério foi informado: ${n} de ${l.length}.`:''}}
const rotData=(k,porMes,anos)=>porMes?MES[k.slice(5)-1].slice(0,3)+(anos?'/'+k.slice(2,4):''):br(k).slice(0,anos?10:5).replace(/\/20(..)$/,'/$1');
function analisa(l,alvo,uma){const cheios=l.filter(r=>!famDe(r.tipo)),b=cheios.length?cheios:l,n=b.length,tm=total(b,'mus'),nome=g=>g.length>1?g.join(' e '):g[0],
  nota=b.length<l.length?`Conta só os ensaios com a orquestra completa: ${n} de ${l.length}.`:'',a={n,nota},onde=r=>`${uma?'':ccb(r.ig[0])+', '}${br(r.data)}`;
 if(n>1){const o=[...b].sort((x,y)=>y.geral-x.geral);if(o[0].geral!=o[n-1].geral)a.extremos=[['Maior Ensaio',o[0].geral,onde(o[0])],['Menor Ensaio',o[n-1].geral,onde(o[n-1])]]}
 // evolucao: ensaio a ensaio para uma congregacao com poucos; senao, a media de cada mes
 const porMes=n>16||new Set(b.map(r=>r.ig[0])).size>1,g={};for(const r of b)(g[porMes?r.data.slice(0,7):r.data]??=[]).push(r);
 const ks=Object.keys(g).sort();if(ks.length>1){const anos=new Set(ks.map(k=>k.slice(0,4))).size>1;
  a.evo={porMes,mus:b.some(r=>r.mus),org:b.some(r=>r.org),p:ks.map((k,i)=>({x:i,mus:media(g[k],'mus'),org:media(g[k],'org'),cur:rotData(k,porMes,anos),lon:porMes?`${MES[k.slice(5)-1]} de ${k.slice(0,4)}`:br(k)}))}}
 a.vis=analisaVis(l,uma);a.min=analisaMin(l);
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
 an.rosca=v('fam')&&an.fam;an.ideal=v('ide')&&an.fam;if(!v('ext'))an.extremos=0;if(!v('evo'))an.evo=0;if(!v('vis'))an.vis=0;if(!v('min'))an.min=0;if(!v('fal'))an.falta=an.sobra=[];if(!v('aus'))an.nunca=an.pouco=[];if(!v('inst'))an.inst=0;if(!v('rank'))an.rank=0;
 const em=[['fam',an.rosca],['ide',an.ideal],['fal',an.falta?.length||an.sobra?.length],['inst',an.inst],['rank',an.rank]].find(z=>z[1])?.[0];an.nt=(k,o='')=>[k==em?an.nota:'',o].filter(Boolean).join(' ');
 return{per:true,an,tab:v('tab'),varios:new Set(l.map(r=>r.tipo)).size>1,cfg:cfgP(),tit,sub:[lg.curto,...(lg.uma||/Congrega/.test(lg.curto)?[]:[pl(lg.alvo.length,'Congregação','Congregações')]),periodo].join(', '),uma:lg.uma||com.size==1&&!sem.length,sem:v('sem')?sem:[],anos,arquivo:`${tit} - ${lg.curto} - ${periodo.replace(/\//g,'-')}`,
  congs:lg.alvo.map(i=>ccb(i[0])).sort((a,b)=>a.localeCompare(b,'pt-BR')),servs:porTipo(l,()=>[]).map(z=>z[0]),
  numeros:v('num')?[pl(n,'Ensaio','Ensaios'),[['Média',num(mu),num(or),num(ge)],['Total',tm,to,tg]]]:0,tipoM:porTipo(l,medias),tipoT:porTipo(l,totais),geral:[n,tm,to,tg],mg:[mu,or,ge]}}
$('p-form').onsubmit=e=>{e.preventDefault();const l=REG.filter(passaP),m=P.de&&P.ate&&P.de>P.ate?'A data inicial está depois da data final.':!l.length?'Nenhum ensaio encontrado. Mude as datas ou as escolhas.':P.fora.length>=PARTES.length?'Ligue pelo menos uma informação do relatório.':'';
 $('p-erro').textContent=m;$('p-erro').hidden=!m;if(m){$('p-erro').scrollIntoView({block:'center'});return}abreP(montaP(l))};

/* graficos: as mesmas contas servem para a tela e para o PDF */
const escala=m=>{const p=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(p=>m/p<=4)||Math.ceil(m/4);return{p,m:Math.max(p,Math.ceil(m/p)*p)}};
function eixos(e,W,H,esq,dir,topo,base){const mx=escala(Math.max(...e.p.flatMap(p=>[e.mus?p.mus||0:0,e.org?p.org||0:0]))),a=e.p[0].x,z=e.p[e.p.length-1].x,X=v=>esq+(v-a)/(z-a)*(W-esq-dir),Y=v=>H-base-v/mx.m*(H-topo-base);
 return{X,Y,marcas:Array.from({length:mx.m/mx.p+1},(_,i)=>i*mx.p),series:[['mus','Músicos'],['org','Organistas']].filter(s=>e[s[0]])}}
// todas as datas aparecem; inclina quando ficam apertadas e so pula quando nem inclinadas cabem
function datas(e,W,larg,min){const passo=W/(e.p.length-1),n=Math.ceil(min/passo),u=e.p.length-1;return{gira:passo<larg,l:e.p.filter((p,i)=>(u-i)%n==0)}}
function geoEvo(e){const W=Math.min(600,innerWidth-40),R=datas(e,W-46,e.p[0].cur.length>6?58:e.p[0].cur.length>3?48:34,15),base=R.gira?e.p[0].cur.length>6?62:46:26,H=184+base;return{W,H,R,base,g:eixos(e,W,H,30,16,12,base)}}
function svgEvo(e){const{W,H,R,base,g}=geoEvo(e);
 return`<div class="lgd">${g.series.map(([k,t])=>`<span><i style="background:var(--${k})"></i>${t}</span>`).join('')}</div><svg class="evo" id="evo" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução de músicos e organistas">${g.marcas.map(v=>`<path class="gr" d="M30 ${g.Y(v)}H${W-16}"/><text x="24" y="${g.Y(v)+4}" text-anchor="end">${v}</text>`).join('')}${R.l.map(p=>{const X=g.X(p.x),Y=H-base+18;return R.gira?`<text x="${X+4}" y="${Y-2}" text-anchor="end" transform="rotate(-50 ${X+4} ${Y-2})">${p.cur}</text>`:`<text x="${X}" y="${Y}" text-anchor="middle">${p.cur}</text>`}).join('')}<path class="cur" id="evl" d=""/>${g.series.map(([k])=>{const l=e.p.filter(p=>p[k]!=null);return`<path class="li" style="stroke:var(--${k})" d="${l.map((p,i)=>(i?'L':'M')+g.X(p.x).toFixed(1)+' '+g.Y(p[k]).toFixed(1)).join('')}"/>${l.map(p=>`<circle cx="${g.X(p.x).toFixed(1)}" cy="${g.Y(p[k]).toFixed(1)}" r="4" style="fill:var(--${k})"/>`).join('')}`}).join('')}</svg><p class="evt" id="evt" role="status"></p>`}
function ligaEvo(e){const s=$('evo');if(!s)return;const{W,H,base,g}=geoEvo(e),ve=p=>{$('evl').setAttribute('d',`M${g.X(p.x)} 12V${H-base}`);$('evt').innerHTML=`<b>${p.lon}</b>${g.series.filter(([k])=>p[k]!=null).map(([k,t])=>`<span>${num(p[k])} ${p[k]==1?t.slice(0,-1):t}</span>`).join('')}`};
 const mexe=v=>{const q=s.getBoundingClientRect(),x=(v.clientX-q.left)/q.width*W;ve(e.p.reduce((a,b)=>Math.abs(g.X(b.x)-x)<Math.abs(g.X(a.x)-x)?b:a))};s.onpointermove=s.onpointerdown=mexe;ve(e.p[e.p.length-1])}
// colunas empilhadas: da comum embaixo, visitantes em cima
function geoVis(e){const W=Math.min(600,innerWidth-40),ps=(W-40)/e.p.length,R=datas(e,ps*(e.p.length-1),e.p[0].cur.length>6?58:e.p[0].cur.length>3?48:34,15),base=R.gira?e.p[0].cur.length>6?62:46:26,H=164+base;return{W,H,R,base,bw:Math.min(30,ps*.62),g:eixos(e,W,H,30+ps/2,10+ps/2,12,base)}}
function svgVis(v){const e=v.evo,{W,H,R,base,bw,g}=geoVis(e),y0=g.Y(0);return`<div class="lgd"><span><i style="background:var(--com)"></i>Da Comum</span><span><i style="background:var(--vis)"></i>Visitantes</span></div><svg class="evo" id="evv" viewBox="0 0 ${W} ${H}" role="img" aria-label="Da comum e visitantes">${g.marcas.map(m=>`<path class="gr" d="M30 ${g.Y(m)}H${W-10}"/><text x="24" y="${g.Y(m)+4}" text-anchor="end">${m}</text>`).join('')}${e.p.map(p=>{const X=g.X(p.x)-bw/2,a=g.Y(p.com),b=g.Y(p.mus),q=p.vis&&a-b>3?1.5:0;return`<rect x="${X}" y="${a}" width="${bw}" height="${Math.max(0,y0-a)}" style="fill:var(--com)"/>${p.vis?`<rect x="${X}" y="${b}" width="${bw}" height="${a-b-q}" style="fill:var(--vis)"/>`:''}`}).join('')}${R.l.map(p=>{const X=g.X(p.x),Y=H-base+18;return R.gira?`<text x="${X+4}" y="${Y-2}" text-anchor="end" transform="rotate(-50 ${X+4} ${Y-2})">${p.cur}</text>`:`<text x="${X}" y="${Y}" text-anchor="middle">${p.cur}</text>`}).join('')}</svg><p class="evt" id="evw" role="status"></p>`}
function ligaVis(v){const s=$('evv');if(!s)return;const e=v.evo,{W,g}=geoVis(e),ve=p=>$('evw').innerHTML=`<b>${p.lon}</b><span>${num(p.com)} da comum</span><span>${num(p.vis)} ${p.vis==1?'visitante':'visitantes'}</span>`;
 s.onpointermove=s.onpointerdown=v=>{const q=s.getBoundingClientRect(),x=(v.clientX-q.left)/q.width*W;ve(e.p.reduce((a,b)=>Math.abs(g.X(b.x)-x)<Math.abs(g.X(a.x)-x)?b:a))};ve(e.p[e.p.length-1])}
function svgRosca(fam,centro){const l=fam.filter(f=>f.t),R=68,C=2*Math.PI*R,v=l.length>1?3:0;let p=0;
 return`<div class="rosca"><svg viewBox="0 0 180 180" role="img" aria-label="${l.map(f=>f.n+' '+f.p100+'%').join(', ')}"><g transform="rotate(-90 90 90)">${l.map(f=>{const c=f.pc*C,o=`<circle cx="90" cy="90" r="${R}" fill="none" stroke="${f.c}" stroke-width="30" stroke-dasharray="${Math.max(.5,c-v)} ${C}" stroke-dashoffset="${-p}"/>`;p+=c;return o}).join('')}</g><text class="ct" x="90" y="93">${num(centro)}</text><text x="90" y="111" text-anchor="middle">Músicos</text></svg><ul>${l.map(f=>`<li><i style="background:${f.c}"></i><span>${f.n}<small>Média ${num(f.m)}</small></span><b>${f.p100}%</b></li>`).join('')}</ul></div>`}
const ausentes=a=>[['Nenhuma presença',a.nunca.map(n=>[n,0])],['Em menos da metade dos ensaios',a.pouco]].filter(z=>z[1].length);
const barras=(l,cor)=>{const m=Math.max(...l.map(x=>x[1]));return`<div class="bars">${l.map(([n,v])=>`<div><span>${esc(n)}</span><i><u style="width:${v/m*100}%;background:${cor}"></u></i><b>${num(v)}</b></div>`).join('')}</div>`},
 ideais=l=>{const m=Math.max(...l.flatMap(f=>[f.m,f.ideal]));return`<div class="bars idb">${l.map(f=>`<div><span>${f.n}</span><i>${f.m?`<u style="width:${f.m/m*100}%;background:${f.c}"></u>`:''}<s style="left:${f.ideal/m*100}%"></s></i><b>${num(f.m)}<small>de ${num(f.ideal)}</small></b></div>`).join('')}</div><div class="lgd"><span><i class="tr"></i>Ideal</span></div>`};

/* na tela. Com mais de um servico, so as tabelas por tipo de ensaio; com um servico so, as por congregacao e o total do ano */
const tCong=x=>x.congs.length>1?'Congregações Filtradas':'Congregação Filtrada',tServ=x=>x.servs.length>1?'Serviços Filtrados':'Serviço Filtrado',
 lst=(t,l)=>l.length?`<section class="blo lst"><h3>${t}</h3><ul>${l.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:'';
function abreP(x){atual=x;const a=x.an;$('bsal').hidden=false;$('dlg').classList.add('dper');pintaSalvar();$('bed').hidden=false;const cel=v=>`<td class="n">${num(v)}</td>`,
  tab=(h,ls,s)=>`<table class="cp"><thead><tr><th>${h}</th><th class="n">Ensaios</th><th class="n">Músicos</th><th class="n">Organ.</th><th class="n">Total</th></tr></thead><tbody>${ls.map(([n,...v])=>`<tr><td>${esc(n)}</td>${v.map(cel).join('')}</tr>`).join('')}${s?`<tr class="f tz"><td>Total</td>${s.map(cel).join('')}</tr>`:''}</tbody></table>`,blo=(t,b,o='')=>`<section class="blo"><h3>${t}</h3>${o?`<p class="nota">${o}</p>`:''}${b}</section>`;
 $('rel').innerHTML=`<div class="cab2"><i></i><div><h3>${TITP}</h3><p class="loc">${esc(x.sub)}</p></div></div><div class="filt">${lst(tCong(x),x.congs)}${lst(tServ(x),x.servs)}</div>${x.numeros?`<table class="cp nums"><thead><tr><th>${x.numeros[0]}</th><th class="n">Músicos</th><th class="n">Organ.</th><th class="n">Total</th></tr></thead><tbody>${x.numeros[1].map(([t,...v])=>`<tr><td>${t}</td>${v.map(cel).join('')}</tr>`).join('')}</tbody></table>`:''}`
 +(a.extremos?`<dl class="ext">${a.extremos.map(([t,v,o])=>`<div><dt>${t}</dt><dd>${v}</dd><dd class="on">${esc(o)}</dd></div>`).join('')}</dl>`:'')
 +(a.evo?blo(a.evo.porMes?'Evolução por Mês':'Evolução por Ensaio',svgEvo(a.evo),a.evo.porMes?'Média por ensaio em cada mês.':''):'')
 +(a.vis?blo('Comum e Visitantes',`<table class="cp vis"><thead><tr><th></th><th class="n g" colspan="2">Da Comum</th><th class="n g" colspan="3">Visitantes</th></tr><tr><th></th>${['Média','Total','Média','Total','%'].map((t,i)=>`<th class="n${i%2||i>2?'':' g'}">${t}</th>`).join('')}</tr></thead><tbody>${a.vis.linhas.map(([n,...v],i)=>`<tr${i==2?' class="f tz"':''}><td>${n}</td>${v.map((z,i)=>`<td class="n${i%2||i>2?'':' g'}">${num(z)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,a.vis.nota)
  +`<dl class="ext">${a.vis.caixas.map(([t,v,o])=>`<div><dt>${t}</dt><dd>${v}</dd><dd class="on">${esc(o)}</dd></div>`).join('')}</dl>`+(a.vis.evo?blo(a.vis.porMes?'Visitantes por Mês':'Visitantes por Ensaio',svgVis(a.vis),a.vis.porMes?'Média por ensaio em cada mês.':''):'')
  +(a.vis.igrejas?blo('Visitantes por Congregação',`<table class="cp vis"><thead><tr><th>Congregação</th>${['Ensaios','Comum','Visit.','%'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${a.vis.igrejas.map(([n,...v])=>`<tr><td>${esc(n)}</td>${v.map(cel).join('')}</tr>`).join('')}</tbody></table>`,'Média por ensaio, com músicos e organistas.'):''):'')
 +(a.min?blo('Ministério',`<table class="cp ins"><thead><tr><th>Cargo</th>${['Total','Média','Maior','Pres.'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${[...a.min.l,a.min.t].map(([n,...v],i)=>`<tr${i==MIN.length?' class="f tm"':v[0]?'':' class="ze"'}><td>${n}</td>${v.slice(0,3).map(cel).join('')}<td class="n">${pc(v[3],a.min.n)}</td></tr>`).join('')}</tbody></table>`,a.min.nota):'')
 +(a.rosca?blo('Famílias',svgRosca(a.fam,dec(soma(a.fam.map(f=>f.t))/a.n)),a.nt('fam')):'')+(a.ideal?blo('Real e Ideal por Família',ideais(a.fam),a.nt('ide')):'')
 +(a.falta?.length||a.sobra?.length?`<section class="blo duo">${a.nt('fal')?`<p class="nota tudo">${a.nt('fal')}</p>`:''}${[['Mais Faltam',a.falta,'#E07B00'],['Mais Sobram',a.sobra,'#CA3438']].filter(t=>t[1].length).map(([t,l,c])=>`<div><h3>${t}</h3><p class="nota">Média por ensaio, em relação ao ideal.</p>${barras(l,c)}</div>`).join('')}</section>`:'')
 +(a.nunca?.length||a.pouco?.length?blo('Instrumentos Ausentes',`<table class="cp aus"><thead><tr><th>Instrumento</th><th class="n">Ensaios</th><th class="n">Presença</th></tr></thead><tbody>${ausentes(a).map(([t,l])=>`<tr class="f ${t[0]=='N'?'fv':'fl'}"><td colspan="3">${t}</td></tr>`+l.map(([n,v])=>`<tr><td>${esc(n)}</td><td class="n">${v} de ${a.n}</td><td class="n">${pc(v,a.n)}</td></tr>`).join('')).join('')}</tbody></table>`):'')
 +(a.inst?blo('Instrumentos',`<table class="cp ins"><thead><tr><th>Instrumento</th>${['Total','Média','Maior','Menor','Pres.'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${a.inst.map(g=>[g.f,...g.l].map(([n,...v],i)=>`<tr${i?v[0]?'':' class="ze"':' class="f"'}><td>${n}</td>${v.slice(0,4).map(cel).join('')}<td class="n">${pc(v[4],a.n)}</td></tr>`).join('')).join('')}</tbody></table>`,a.nt('inst','Pres.: em quantos dos ensaios o instrumento esteve presente.')):'')
 +(a.rank?blo('Ranking de Congregações',`<table class="cp rk"><thead><tr><th>Congregação</th><th class="n">Ensaios</th><th class="n">Músicos</th><th class="n">Organ.</th></tr></thead><tbody>${a.rank.map(([n,e,m,o],i)=>`<tr><td><span>${i+1}. ${esc(n)}</span><i><u style="width:${(m||0)/(a.rank[0][2]||1)*100}%"></u></i></td>${[e,m,o].map(cel).join('')}</tr>`).join('')}</tbody></table>`,a.nt('rank','Da maior para a menor média de músicos.')):'')
 +(x.sem.length?lst('Sem Ensaios no Período',x.sem):'')
 +(x.tab&&x.varios?blo('Médias por tipo de Ensaio',tab('Serviço',x.tipoM))+blo('Totais por tipo de Ensaio',tab('Serviço',x.tipoT,x.geral)):'')
 +(x.varios||!x.tab?'':x.uma?blo('Total do Ano',tab('Ano',x.anos.map(a=>[a.a,...a.soma]))):x.anos.map(a=>blo('Total do Ano de '+a.a,tab('Congregação',a.linhas,a.soma))).join(''));
 if(a.evo)ligaEvo(a.evo);if(a.vis?.evo)ligaVis(a.vis);mostraD('dlg');$('dlg').scrollTop=0}

/* em PDF. O k estica ou aperta linhas, graficos e espacos: e assim que as paginas ficam cheias */
const FIMP=283,DIV=[176,188,204],CZ=[212,217,226],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
function desenhaP(x,k,plano,medir){const f=folha(TITP,x.sub,medir),{d,L,S}=f,pt=f.pt,a=x.an,M=L+93,mk=m=>Math.min(k,m),reg={bl:[],fim:{},n:{},cr:{}},pag=()=>d.getNumberOfPages();let y=37,b=0,p0=1,pv,lin,lin2,sub;
 const poeK=n=>{k=n;pv=1.02*k;lin=3.65+2*pv;lin2=3.45+2*pv;sub={cellPadding:{top:pv,bottom:pv,left:5.5,right:.5}}};poeK(k);
 // comeca um trecho: muda de pagina se o minimo dele nao couber (no desenho final, segue a divisao ja calculada)
 const ini=alto=>{const p=pag();if(plano?plano.bl[b]!=p:reg.n[p]&&y+alto>FIMP){d.addPage();y=20}else if(reg.n[p])y+=plano?.extra[p]||0;p0=pag();if(plano)poeK(plano.k[p0]||k);reg.bl[b++]=p0;reg.n[p0]=(reg.n[p0]||0)+1},
  // termina: guarda onde o conteudo de cada pagina acabou
  acaba=(yf,g)=>{for(let p=p0;p<pag();p++){reg.fim[p]=FIMP;reg.cr[p]=1;reg.n[p+1]=1}reg.fim[pag()]=yf;y=yf+g*k},
  titulo=(t,o)=>{S(11,AZUL,1).text(t,L,y);if(o)S(8.5,pt).text(o,L,y+=4.6);y+=2.5},
  // linha no meio da folha, entre duas informacoes lado a lado
  divide=(y0,y1,X=105)=>{d.setDrawColor(...DIV).setLineWidth(.3).line(X,y0,X,y1)},
  caixa=(X,Y,w,h,c)=>{d.setFillColor(...c);d.roundedRect(X,Y,Math.max(w,.6),h,.6,.6,'F')},
  legenda=(l,X,Y)=>l.forEach(([t,c],i)=>{caixa(X+i*30,Y-2.4,2.8,2.8,c);S(8.5,pt).text(t,X+i*30+4.4,Y)}),
  cen=(n,w)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{cellWidth:w,halign:'center'}])),tab=(Y,head,body,n,w,o={})=>f.tab(Y,head,body,cen(n,w),Array.from({length:n},(_,i)=>i+1),{pv,...o}),
  faixa=(l,e=FAZ)=>l.map(v=>({content:v,styles:e})),
  lista=(t,l,X,cols,larg,g=9)=>{const n=Math.ceil(l.length/cols),h=4.3*mk(1.3);let Y=y;S(g,AZUL,1).text(t,X,Y);Y+=g>9?5.6:4.8;for(let i=0;i<n;i++){if(Y>FIMP){d.addPage();Y=20}for(let c=0;c<cols;c++){const z=l[c*n+i];if(z==null)continue;let q=9;const w=lim(z);S(q,pt);while(q>6&&d.getTextWidth(w)>larg-3)d.setFontSize(q-=.25);d.text(w,X+c*larg,Y)}Y+=h}return Y-h+1};
 // congregacoes e servicos, lado a lado. So divide em colunas quando sao muitas
 ini(20);if(x.congs.length>20){acaba(lista(tCong(x),x.congs,L,3,59.3),6);ini(6+x.servs.length*5.6);acaba(lista(tServ(x),x.servs,L,1,85),7)}
 else{const y0=y-3,Y=Math.max(lista(tCong(x),x.congs,L,1,85),lista(tServ(x),x.servs,M,1,85));divide(y0,Y);acaba(Y,7)}
 // numeros e, ao lado, o maior e o menor ensaio
 if(x.numeros||a.extremos){const lado=!!x.numeros,y0=y-3;ini(lin*3);const T=y-3;let Y=T;if(x.numeros)Y=tab(T,[x.numeros[0],'Músicos','Organ.','Total'],x.numeros[1].map(v=>v.map((z,i)=>i?num(z):z)),3,18,a.extremos?{L,W:85}:{});
  if(a.extremos){const h=lado?(Y-T-1.6)/2:9;a.extremos.forEach(([t,v,o],i)=>{const X=lado?M:L+i*93,z=lado?T+i*(h+1.6):T,q=lim(o).split(/, (?=[^,]*$)/),c=z+h/2+1.1;d.setFillColor(234,243,248);d.roundedRect(X,z,85,h,1.4,1.4,'F');S(8,AZUL).text(t,X+3,c);S(9,AZUL,1).text(String(v),X+26,c);q.forEach((t,j)=>{let s=8;S(s,pt);while(s>5.5&&d.getTextWidth(t)>48)d.setFontSize(s-=.25);d.text(t,X+36,q.length>1?c-1.6+j*3.3:c)});Y=Math.max(Y,z+h)});divide(T,Y)}acaba(Y,9)}
 if(a.evo){const e=a.evo,W=f.W,o=e.porMes?'Média por ensaio em cada mês.':'',R=datas(e,W-19,e.p[0].cur.length>6?12.5:e.porMes&&e.p[0].cur.length>3?10:8,4),base=R.gira?12:6,H=38*k+base;ini(H+16+(o?4.6:0));titulo(e.porMes?'Evolução por Mês':'Evolução por Ensaio',o);const g=eixos(e,W,H,12,7,3,base),cor={mus:[10,145,204],org:[194,24,91]};y+=2.5;legenda(g.series.map(([q,t])=>[t,cor[q]]),L,y);y+=2.5;
  g.marcas.forEach(v=>{d.setDrawColor(...CZ).setLineWidth(.2).line(L+8,y+g.Y(v),L+W-3,y+g.Y(v));S(7.5,pt).text(String(v),L+6,y+g.Y(v)+1,{align:'right'})});
  R.l.forEach(p=>{const X=L+g.X(p.x),Y=y+H-base+4.6;S(7.5,pt);if(R.gira){const w=d.getTextWidth(p.cur)*.7071;d.text(p.cur,X+1.4-w,Y-1+w,{angle:45})}else d.text(p.cur,X,Y,{align:'center'})});
  for(const[q]of g.series){const l=e.p.filter(p=>p[q]!=null);d.setDrawColor(...cor[q]).setLineWidth(.6);l.forEach((p,i)=>{if(i)d.line(L+g.X(l[i-1].x),y+g.Y(l[i-1][q]),L+g.X(p.x),y+g.Y(p[q]))});l.forEach(p=>{d.setFillColor(...cor[q]);d.circle(L+g.X(p.x),y+g.Y(p[q]),.9,'F');if(l.length<=20)S(7.5,pt).text(num(p[q]),L+g.X(p.x),y+g.Y(p[q])-1.8,{align:'center'})})}
  acaba(y+H-(R.gira?1:0),8)}
 if(a.vis){const v=a.vis,B=[11,111,168],A=[18,165,148],g=(t,n)=>({content:t,colSpan:n,styles:{halign:'center'}});ini(10+lin*(v.linhas.length+2));titulo('Comum e Visitantes',v.nota);const t0=y;let yf=tab(y,0,v.linhas.map((l,i)=>i==2?faixa(l.map(num)):l.map(num)),5,24,{ap:1,cab:[['',g('Da Comum',2),g('Visitantes',3)],['','Média','Total','Média','Total','%']]});divide(t0,yf,L+f.W-120);divide(t0,yf,L+f.W-72);acaba(yf,6);
  ini(9);const h=8*mk(1.3);v.caixas.forEach(([t,n,o],i)=>{const X=L+i*93,c=y+h/2-1.9;d.setFillColor(234,243,248);d.roundedRect(X,y-3,85,h,1.4,1.4,'F');S(8,AZUL).text(t,X+3,c);const w=X+5+d.getTextWidth(t);S(9,AZUL,1).text(String(n),w,c);let s=8;S(s,pt);const e=w+7;while(s>5.5&&d.getTextWidth(lim(o))>X+83-e)d.setFontSize(s-=.25);d.text(lim(o),e,c)});if(v.caixas.length>1)divide(y-3,y-3+h);acaba(y-3+h,9);
  if(v.evo){const e=v.evo,W=f.W,ps=(W-15)/e.p.length,R=datas(e,ps*(e.p.length-1),e.p[0].cur.length>6?12.5:e.p[0].cur.length>3?10:8,4),base=R.gira?12:6,H=30*k+base,bw=Math.min(8,ps*.6),o=v.porMes?'Média por ensaio em cada mês.':'';ini(H+16+(o?4.6:0));titulo(v.porMes?'Visitantes por Mês':'Visitantes por Ensaio',o);const G=eixos(e,W,H,12+ps/2,3+ps/2,4,base);y+=2.5;legenda([['Da Comum',B],['Visitantes',A]],L,y);y+=2.5;
   G.marcas.forEach(m=>{d.setDrawColor(...CZ).setLineWidth(.2).line(L+8,y+G.Y(m),L+W-3,y+G.Y(m));S(7.5,pt).text(String(m),L+6,y+G.Y(m)+1,{align:'right'})});
   e.p.forEach(p=>{const X=L+G.X(p.x),a=y+G.Y(p.com),b=y+G.Y(p.mus),z=y+G.Y(0);d.setFillColor(...B).rect(X-bw/2,a,bw,z-a,'F');if(p.vis){d.setFillColor(...A).rect(X-bw/2,b,bw,a-b-(a-b>1?.4:0),'F');if(e.p.length<=24)S(7.5,pt,1).text(num(p.vis),X,b-1,{align:'center'})}if(e.p.length<=24&&z-a>4)S(7.5,[255,255,255]).text(num(p.com),X,(a+z)/2+1,{align:'center'})});
   R.l.forEach(p=>{const X=L+G.X(p.x),Y=y+H-base+4.6;S(7.5,pt);if(R.gira){const w=d.getTextWidth(p.cur)*.7071;d.text(p.cur,X+1.4-w,Y-1+w,{angle:45})}else d.text(p.cur,X,Y,{align:'center'})});acaba(y+H-(R.gira?1:0),8)}
  if(v.igrejas){ini(12+lin*Math.min(v.igrejas.length+1,5));titulo('Visitantes por Congregação','Média por ensaio, com músicos e organistas.');acaba(tab(y,['Congregação','Ensaios','Da Comum','Visitantes','% Visitantes'],v.igrejas.map(([n,...z])=>[lim(n),...z.map(num)]),4,25),9)}}
 if(a.min){ini(10+lin*(MIN.length+2));titulo('Ministério',a.min.nota);acaba(tab(y,['Cargo','Total','Média','Maior','Presença'],[...a.min.l,a.min.t].map(([n,...v],i)=>{const c=[n,...v.slice(0,3).map(num),pc(v[3],a.min.n)];return i==MIN.length?faixa(c,{fontStyle:'bold',textColor:[75,43,148],fillColor:[230,223,246]}):c}),4,25),9)}
 if(a.rosca||a.ideal){const l=a.fam.filter(z=>z.t),R=21*mk(1.1),pL=9*mk(1.25),pI=8*mk(1.4),hL=l.length*pL,hI=a.ideal?a.fam.length*pI+(a.rosca?11:6):0,hb=Math.max(a.rosca?Math.max(2*R,hL):0,hI),nota=a.nt(a.rosca?'fam':'ide');ini(hb+10);titulo(a.rosca?'Famílias':'Real e Ideal por Família',nota);y+=2;
  if(a.rosca){const cx=L+2+R,cy=y+hb/2,ri=R*.6;let p=-Math.PI/2;for(const z of l){const fim=p+z.pc*2*Math.PI,n=Math.max(2,Math.ceil(z.pc*90)),pts=[];for(let i=0;i<=n;i++){const q=p+(fim-p)*i/n;pts.push([cx+R*Math.cos(q),cy+R*Math.sin(q)])}for(let i=n;i>=0;i--){const q=p+(fim-p)*i/n;pts.push([cx+ri*Math.cos(q),cy+ri*Math.sin(q)])}
    d.setFillColor(...rgb(z.c)).setDrawColor(255,255,255).setLineWidth(l.length>1?.6:0);d.lines(pts.slice(1).map((q,i)=>[q[0]-pts[i][0],q[1]-pts[i][1]]),pts[0][0],pts[0][1],[1,1],l.length>1?'FD':'F',true);p=fim}
   S(13,AZUL,1).text(num(dec(soma(l.map(z=>z.t))/a.n)),cx,cy+.8,{align:'center'});S(7.5,pt).text('Músicos',cx,cy+4.6,{align:'center'});
   const X=cx+R+6;l.forEach((z,i)=>{const Y=cy-hL/2+pL/2+i*pL-.4;caixa(X,Y-2.6,3,3,rgb(z.c));S(9.5,pt,1).text(z.n,X+5,Y);S(8.5,pt).text('Média '+num(z.m),X+5,Y+3.8);S(9.5,pt,1).text(z.p100+'%',L+84,Y,{align:'right'})})}
  // real e ideal: ao lado da rosca, ou sozinho na largura toda
  if(a.ideal){const X=a.rosca?M:L,m=Math.max(...a.fam.flatMap(z=>[z.m,z.ideal])),w=a.rosca?40:130,bh=4*mk(1.2);let Y=y+(hb-hI)/2;if(a.rosca){S(9.5,AZUL,1).text('Real e Ideal',X,Y+3);Y+=6}a.fam.forEach(z=>{const c=Y+bh/2+1.2;S(8.5,pt).text(z.n,X,c);if(z.m)caixa(X+17,Y,w*z.m/m,bh,rgb(z.c));d.setFillColor(0,0,0);d.rect(X+17+w*z.ideal/m-.35,Y-1,.7,bh+2,'F');S(8.5,pt,1).text(`${num(z.m)} de ${num(z.ideal)}`,L+f.W,c,{align:'right'});Y+=pI});Y+=1.5;d.setFillColor(0,0,0);d.rect(X,Y-2.6,.7,3.2,'F');S(8.5,pt).text('Ideal',X+2.4,Y);if(a.rosca)divide(y,y+hb)}
  acaba(y+hb,9)}
 {const l=[['Mais Faltam',a.falta,[224,123,0]],['Mais Sobram',a.sobra,[202,52,56]]].filter(t=>t[1]?.length);if(l.length){const n=Math.max(...l.map(t=>t[1].length)),ps=6*mk(1.4),bh=3.8*mk(1.25),nota=a.nt('fal');ini(n*ps+8+(nota?7:0));if(nota){S(8.5,pt).text(nota,L,y);y+=7}l.forEach(([t,q,c],i)=>{const X=L+i*93,m=Math.max(...q.map(z=>z[1]));S(11,AZUL,1).text(t,X,y);S(8.5,pt).text('Média por ensaio, em relação ao ideal.',X,y+4.6);q.forEach(([n,v],j)=>{const Y=y+8+j*ps,c2=Y+bh/2+1.2;S(8.5,pt).text(lim(n),X,c2);caixa(X+36,Y,37*v/m,bh,c);S(8.5,pt,1).text(num(v),X+84,c2,{align:'right'})})});const yf=y+8+(n-1)*ps+bh;if(l.length>1)divide(y-3,yf);acaba(yf,10)}}
 if(a.nunca?.length||a.pouco?.length){let g=ausentes(a);if(g.length==1&&g[0][1].length>4){const[t,l]=g[0],n=Math.ceil(l.length/2);g=[[t,l.slice(0,n)],[t,l.slice(n)]]}const so=g.length==1;ini(8+(Math.max(...g.map(z=>z[1].length))+2)*lin2);titulo('Instrumentos Ausentes');const y0=y;let yf=0;
  g.forEach(([t,l],i)=>{yf=Math.max(yf,tab(y0,['Instrumento','Ensaios','Presença'],[[{content:t,colSpan:3,styles:{fontStyle:'bold',...(t[0]=='N'?{textColor:[158,31,36],fillColor:[250,220,221]}:{textColor:[75,43,148],fillColor:[230,223,246]})}}],...l.map(([n,v])=>[{content:n,styles:sub},`${v} de ${a.n}`,pc(v,a.n)])],2,so?25:17,so?{}:{L:L+i*93,W:85,s:8.5,ap:1}))});if(!so)divide(y0,yf);acaba(yf,9)}
 if(a.inst){ini(10+lin*6);titulo('Instrumentos',a.nt('inst','Presença: em quantos dos ensaios o instrumento esteve presente.'));let l=a.inst.flatMap(z=>[z.f,...z.l].map((v,i)=>({v,cab:!i})));
  // divide na conta certa: a pagina enche e a faixa de uma familia nunca fica sozinha no pe
  while(l.length){let n=Math.max(1,Math.floor((FIMP+.3-y)/lin)-1);if(n<l.length&&n>1&&l[n-1].cab)n--;y=tab(y,['Instrumento','Total','Média','Maior','Menor','Presença'],l.slice(0,n).map(({v:[n,...v],cab})=>{const c=[n,...v.slice(0,4).map(num),pc(v[4],a.n)];return cab?faixa(c,FAIXA):[{content:n,styles:sub},...c.slice(1)]}),5,22);l=l.slice(n);if(l.length){d.addPage();y=16}}acaba(y,9)}
 const quadro=(t,o,h,ls,s)=>{ini(12+lin*Math.min(ls.length+2,5));titulo(t,o);acaba(tab(y,[h,'Ensaios','Músicos','Organistas','Total'],[...ls.map(([n,...v])=>[lim(n),...v.map(num)]),...(s?[faixa(['Total',...s.map(num)])]:[])],4,25),9)};
 if(a.rank)quadro('Ranking de Congregações',a.nt('rank','Da maior para a menor média de músicos.'),'Congregação',a.rank.map(([n,...v],i)=>[`${i+1}. ${n}`,...v]));
 if(x.sem.length){ini(14);acaba(lista('Sem Ensaios no Período',x.sem,L,3,59.3,11),9)}
 if(x.tab&&x.varios){ini(10+lin*(x.tipoM.length+3));titulo('Médias e Totais por tipo de Ensaio');const g=t=>({content:t,colSpan:3,styles:{halign:'center'}}),yf=tab(y,0,[...x.tipoM.map(([n,...v],i)=>[lim(n),...v.map(num),...x.tipoT[i].slice(2).map(num)]),faixa(['Total',x.geral[0],...x.mg,...x.geral.slice(1)].map(num))],7,18,{ap:1,cab:[['','',g('Médias'),g('Totais')],['Serviço','Ensaios','Músicos','Organ.','Total','Músicos','Organ.','Total']]});if(pag()==p0){divide(y,yf,L+f.W-54);divide(y,yf,L+f.W-108)}acaba(yf,9)}
 if(x.tab&&!x.varios){if(x.uma)quadro('Total do Ano','','Ano',x.anos.map(a=>[a.a,...a.soma]));else x.anos.forEach(a=>quadro('Total do Ano de '+a.a,'','Congregação',a.linhas,a.soma))}
 reg.pags=pag();return{f,reg}}
// primeiro mede: acha o menor numero de paginas e o maior k que ainda cabe nele. Depois estica cada pagina que sobrou, e o resto vira espaco entre os trechos
function fazPDFP(x){const mede=(k,plano)=>desenhaP(x,k,plano,1).reg,busca=(lo,hi,cabe)=>{if(cabe(hi))return hi;for(let i=0;i<5;i++){const m=(lo+hi)/2;if(cabe(m))lo=m;else hi=m}return lo};
 const n=mede(.86).pags,k=busca(.86,1.9,k=>mede(k).pags==n);let r=mede(k);const bl=r.bl,ks={},extra={};for(let p=1;p<=n;p++)ks[p]=k;
 for(let p=1;p<=n;p++)if(bl.includes(p)&&FIMP-r.fim[p]>8)ks[p]=busca(k,1.9,v=>{const q=mede(k,{bl,extra:{},k:{...ks,[p]:v}});return q.pags==n&&!q.cr[p]&&q.fim[p]<=FIMP&&q.bl.every((z,i)=>z==bl[i])});
 r=mede(k,{bl,extra:{},k:ks});for(let p=1;p<=n;p++)extra[p]=r.n[p]>1?Math.max(0,Math.min(14,(FIMP-.5-r.fim[p])/(r.n[p]-1))):0;
 return desenhaP(x,k,{bl,extra,k:ks}).f.fim()}
limpaP();aba('n');
