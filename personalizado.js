'use strict';
/* Relatório personalizado: números gerais dos ensaios de um período. Tudo é opcional. */
// titulo unico do cabecalho. O nome que a pessoa escreve serve para os Salvos e para o arquivo
const TITP='Relatório Estatístico de Ensaios',TITO='Relatório das Orquestras',tituloP=c=>c.tit||(ehO(c)?TITO:TITP),ehO=c=>c.fora?.includes('@orq');
let P={};
const OLHO='<svg class="ic" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>',LATA='<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
// cada escolha: chave, nome, texto de "todos" e a posicao em IG [congregacao, setor, regional]
const PF=[['reg','Regional','Todas',2],['set','Setor','Todos',1],['igr','Congregação','Todas',0],['tip','Serviço','Todos'],['ins','Instrumento','Todos']],
 gP=k=>CH.find(c=>c[0]==k)[2],pl=(n,a,b)=>n+' '+(n==1?a:b),unicos=l=>[...new Set(l)].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR')),
 dentro=(i,ks)=>ks.every(k=>!P[k].length||P[k].includes(i[PF.find(f=>f[0]==k)[3]])),
 // o setor oferece os da regional escolhida; a congregacao, as dos setores escolhidos
 opsP=k=>k=='tip'?TIPOS:k=='ins'?self.instO?.(P.s)||[]:unicos(IG.filter(i=>dentro(i,k=='igr'?['reg','set']:k=='set'?['reg']:[])).map(i=>i[PF.find(f=>f[0]==k)[3]])),
 alvoP=()=>IG.filter(i=>dentro(i,['reg','set','igr'])),
 noPer=r=>(!P.de||r.data>=P.de)&&(!P.ate||r.data<=P.ate),noFil=r=>(!P.tip.length||P.tip.includes(r.tipo))&&alvoP().some(i=>r.igs.includes(i[0])),passaP=r=>noPer(r)&&noFil(r);
// de cima para baixo: trocar a regional ou o setor tira o que ficou de fora
function desceP(){for(const k of['set','igr']){const o=opsP(k);P[k]=P[k].filter(v=>o.includes(v))}}
// de baixo para cima: a congregacao define o setor, e o setor define a regional
function sobeP(k){if(k=='igr'&&P.igr.length){const l=IG.filter(i=>P.igr.includes(i[0]));P.set=unicos(l.map(i=>i[1]));P.reg=unicos(l.map(i=>i[2]))}
 if(k=='set'&&P.set.length)P.reg=unicos(IG.filter(i=>dentro(i,['reg','set'])).map(i=>i[2]))}
// partes do relatorio que a pessoa pode desligar. Fica guardado so o que foi desligado (P.fora)
const PARTES=[['num','Totais do período','Soma de todos os Ensaios'],['med','Médias','Uma para cada tipo de Ensaio'],['ext','Maior e menor Ensaio','Com a data e a congregação'],['evo','Gráfico de evolução','Músicos e organistas ao longo do tempo'],['vis','Visitantes','Quantos vieram de fora em cada tipo de Ensaio'],['fam','Gráfico das famílias','Porcentagem de cada família'],['ide','Comparação com o ideal','Quantidade real e ideal de cada família'],['fal','Falta e excesso','Instrumentos mais longe do ideal'],['lis','Lista de instrumentos','Total e presença de cada um nos Ensaios'],['aus','Instrumentos ausentes','Os que não vieram ou vieram pouco'],['comp','Instrumentos da família','Nos Ensaios Gerais de uma família só'],['min','Ministério / Cargos','Quantidade de cada cargo nos Ensaios'],['rank','Ranking de congregações','Da maior para a menor média'],['sem','Congregações sem Ensaio','As que não têm registro no período']],mostrarP=k=>!P.fora.includes(k);
// relatorio das orquestras: as partes dele
const PARTO=[['otot','Totais','Músicos, candidatos, falta e sobra'],['ocmp','Comparação entre congregações','Músicos, candidatos, falta e sobra de cada uma'],['ofam','Gráfico das famílias','Cordas, madeiras e metais, real e ideal'],['ovoz','Massa Sonora','Quantidade e porcentagem de cada voz'],['oins','Tabela de instrumentos','Quantidade, ideal, falta e sobra de cada um'],['oond','Onde falta e onde sobra','Em quais congregações, para cada instrumento'],['ocan','Contar os candidatos','O ideal considera também quem vai entrar'],['osem','Congregações sem cadastro','As que ainda não têm a orquestra cadastrada']],partesP=()=>P.orq?PARTO:PARTES;
const pintaPartes=()=>$('p-partes').innerHTML=partesP().map(([k,t,o])=>`<button type="button" class="chv" role="switch" data-p="${k}" aria-checked="${mostrarP(k)}"><span>${t}<small>${o}</small></span><i></i></button>`).join('');
$('p-partes').onclick=e=>{const b=e.target.closest('.chv');if(!b)return;const k=b.dataset.p;P.fora=mostrarP(k)?[...P.fora,k]:P.fora.filter(x=>x!=k);$('p-erro').hidden=true;pintaPartes()};
function limpaP(){P={tit:'',de:'',ate:'',reg:[],set:[],igr:[],tip:[],fora:[],orq:P.orq||0,k:'real',s:false,ins:[]};pintaPartes();for(const k of['tit','de','ate'])$('p-'+k).value='';$('p-erro').hidden=true}
const SEGO=(k,v,l)=>`<div class="seg dois" role="group" data-s="${k}">${l.map(([x,t])=>`<button type="button" data-v="${x}" aria-pressed="${x==v}">${t}</button>`).join('')}</div>`;
function baseP(){$('p-base').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',!!b.dataset.b==!!P.orq));$('p-datas').hidden=!!P.orq;$('p-orq').hidden=!P.orq;$('p-tit').placeholder=P.orq?TITO:TITP;
 $('p-ex').textContent=P.orq?'Orquestras cadastradas no Diagnóstico Orquestral. Tudo é opcional: sem escolher nada, entram todas.':'Números gerais dos ensaios. Tudo é opcional: sem escolher nada, entram todos.';
 if(P.orq)$('p-orq').innerHTML=`<div><h3>Orquestra</h3>${SEGO('k',P.k,[['real','Culto'],['cadastrada','Santa Ceia']])}</div><div><h3>Modo</h3>${SEGO('s',P.s?'1':'',[['','Completa'],['1','Simplificada']])}</div>`}
$('p-base').onclick=e=>{const b=e.target.closest('[data-b]');if(!b)return;P.orq=b.dataset.b?1:0;$('p-erro').hidden=true;pintaPartes();telaP()};
$('p-orq').onclick=e=>{const b=e.target.closest('[data-v]');if(!b)return;const k=b.parentElement.dataset.s;if(k=='s'){P.s=!!b.dataset.v;const o=opsP('ins');P.ins=o.filter(x=>P.ins.includes(x))}else P.k=b.dataset.v;$('p-erro').hidden=true;telaP()};
const comO=()=>alvoP().filter(i=>self.temOrq?.(i[0],P.k));
function telaP(){listaSalvos();baseP();
 $('p-filtros').innerHTML=PF.filter(f=>f[0]!=(P.orq?'tip':'ins')).map(([k,t,todos])=>{const o=opsP(k),so=!'tip ins'.includes(k)&&unicos(IG.map(i=>i[PF.find(f=>f[0]==k)[3]])).length==1;return`<div class="fi"><div><h3>${t}</h3><p>${esc(so?o[0]:P[k].join(', ')||todos+(k=='igr'&&P.set.length?P.set.length>1?' dos Setores':' do Setor':''))}</p></div>${so?'':`<button type="button" class="o" id="ps-${k}" data-k="${k}" aria-label="Selecionar ${t}">Selecionar</button>`}</div>`}).join('');
 if(P.orq){const q=comO().length;$('p-n').textContent=q?pl(q,'Congregação','Congregações'):'Nenhuma Orquestra';return}
 const n=REG.filter(passaP).length;$('p-n').textContent=!REG.length&&!lidoEm?'Carregando...':n?pl(n,'Ensaio','Ensaios'):'Nenhum Ensaio'}
for(const k of['de','ate'])$('p-'+k).addEventListener('input',e=>{P[k]=e.target.value;$('p-erro').hidden=true;telaP()});
$('p-tit').addEventListener('input',e=>P.tit=e.target.value.trim());
$('p-filtros').onclick=e=>{const b=e.target.closest('[data-k]');if(b)escolheP(b.dataset.k)};
$('p-limpa').onclick=()=>{limpaP();pintaPartes();telaP();scrollTo(0,0)};
function escolheP(k){const ls=opsP(k),[,t,todos]=PF.find(f=>f[0]==k),tem=v=>P[k].includes(v),um=k=='reg',
  desc=v=>{if(k!='igr')return'';const i=IG.find(x=>x[0]==v);return`<small>${esc(rot2('Setor',i[1])||'')}</small>`},marca=()=>$('sc').querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o.dataset.t?!P[k].length:tem(o.dataset.o)));
 $('sc').innerHTML=`<div class="sh"><h2>${t}</h2></div>${ls.length>8?'<input id="cb" placeholder="Buscar" aria-label="Buscar opção">':''}<button class="op" data-t="1"><span><b>${todos}</b></span>${OK}</button>${ls.map(v=>`<button class="op" data-o="${esc(v)}"><span>${esc(v)}${desc(v)}</span>${OK}</button>`).join('')}<button class="p" id="ap">Aplicar</button>`;marca();
 $('ap').onclick=()=>fecha('sh');
 if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('[data-o]').forEach(o=>o.hidden=!norm(o.dataset.o).includes(norm(e.target.value)));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{const v=o.dataset.o;P[k]=o.dataset.t?[]:um?[v]:tem(v)?P[k].filter(x=>x!=v):[...P[k],v];if(k=='reg'||k=='set')desceP();sobeP(k);$('p-erro').hidden=true;marca();telaP();if(um)fecha('sh')});mostraD('sh')}

/* salvos: so entra o que a pessoa manda salvar. Ficam guardadas as escolhas, e o relatorio abre com os numeros do momento */
// as escolhas das orquestras vao junto da lista do que foi desligado, com @ na frente
const cfgP=()=>({tit:P.tit,de:P.orq?'':P.de,ate:P.orq?'':P.ate,reg:[...P.reg],set:[...P.set],igr:[...P.igr],tip:P.orq?[]:[...P.tip],fora:[...P.fora.filter(k=>partesP().some(p=>p[0]==k)),...(P.orq?['@orq','@'+P.k,...(P.s?['@simples']:[]),...P.ins.map(i=>'@i:'+i)]:[])]}),igual=c=>JSON.stringify([c.tit,c.de,c.ate,...['reg','set','igr','tip','fora'].map(k=>[...c[k]||[]].sort())]),
 guardaSal=()=>{SAL.sort((a,b)=>b.em-a.em);store.set('sal',JSON.stringify(SAL));listaSalvos()};
const jaSalvo=c=>SAL.some(x=>igual(x.c)==igual(c));
function pintaSalvar(){const s=jaSalvo(atual.cfg);$('bsal').textContent=s?'Salvo':'Salvar';$('bsal').disabled=s}
$('bsal').onclick=()=>{guardaP(atual.cfg);pintaSalvar();avisa('Relatório salvo. Ele está na aba Salvos.')};
function guardaP(c){const ja=SAL.find(x=>igual(x.c)==igual(c)),x=ja||{id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),c};x.em=Date.now();x.novo=1;if(!ja)SAL.push(x);guardaSal();enviaSalvos()}
let enviando=false;
async function enviaSalvos(){if(enviando)return;enviando=true;try{for(const x of SAL.filter(x=>x.novo)){const em=x.em;await chama('guardar',{item:{id:x.id,em,c:x.c}});const y=SAL.find(z=>z.id==x.id);if(y&&y.em==em){delete y.novo;store.set('sal',JSON.stringify(SAL))}}}catch{/* sem internet: tenta de novo na proxima leitura */}enviando=false}
function poeP(c){limpaP();Object.assign(P,JSON.parse(JSON.stringify(c)));{const f=P.fora||[],t=f.filter(x=>x[0]=='@');P.fora=f.filter(x=>x[0]!='@');P.orq=t.includes('@orq')?1:0;P.k=t.includes('@cadastrada')?'cadastrada':'real';P.s=t.includes('@simples');P.ins=t.filter(x=>x.startsWith('@i:')).map(x=>x.slice(3))}pintaPartes();for(const k of['tit','de','ate'])$('p-'+k).value=P[k]||''}
function editaP(x){fecha('dlg');poeP(x.cfg);aba('n');telaP();scrollTo(0,0)}
// quem gerou: mostra as escolhas em uma linha curta
const descP=c=>[c.igr.length?c.igr.length>2?pl(c.igr.length,'Congregação','Congregações'):c.igr.map(ccb).join(', '):c.set.length?c.set.map(s=>rot2('Setor',s)).join(', '):c.reg.length?c.reg.map(r=>rot2('Regional',r)).join(', '):'Todas as Congregações',ehO(c)?c.fora.filter(x=>x.startsWith('@i:')).map(x=>x.slice(3)).join(', '):c.tip.join(', ')].filter(Boolean).join(', '),
 perP=c=>ehO(c)?`Orquestra ${c.fora.includes('@cadastrada')?'Santa Ceia':'Culto'}, ${c.fora.includes('@simples')?'Simplificada':'Completa'}`:c.de&&c.ate?`${br(c.de)} a ${br(c.ate)}`:c.de?`Desde ${br(c.de)}`:c.ate?`Até ${br(c.ate)}`:'Todo o Período';
function aba(a){for(const[k,b,s]of[['n','pa-n','p-novo'],['s','pa-s','p-salvos']]){$(b).setAttribute('aria-selected',a==k);$(s).hidden=a!=k}document.querySelector('#per .barp').hidden=a!='n'}
$('pa-n').onclick=()=>aba('n');$('pa-s').onclick=()=>aba('s');
function listaSalvos(){$('pa-s').innerHTML='Salvos'+(SAL.length?` <b>${SAL.length}</b>`:'');
 $('ps-lista').innerHTML=SAL.length?SAL.map(x=>`<article class="reg"><button type="button" class="ver" data-v="${esc(x.id)}"><h3>${esc(tituloP(x.c))}</h3><span class="loc">${esc(descP(x.c))}</span><span class="loc">${perP(x.c)}</span><span class="loc ger">Salvo em ${new Date(x.em).toLocaleDateString('pt-BR')}</span></button><button type="button" class="o vb" data-v="${esc(x.id)}">${OLHO}Ver</button><button type="button" class="ico tira" data-x="${esc(x.id)}" aria-label="Excluir ${esc(x.c.tit||'relatório salvo')}">${LATA}</button></article>`).join(''):'<p class="m2">Nenhum relatório salvo ainda. Ao gerar um relatório, toque em Salvar para ele ficar guardado aqui.</p>'}
$('ps-lista').onclick=e=>{const b=e.target.closest('[data-v],[data-x]');if(!b)return;const x=SAL.find(y=>y.id==(b.dataset.v||b.dataset.x));if(!x)return;
 if(b.dataset.v){poeP(x.c);if(P.orq){telaP();return comO().length?abreO():avisa('Nenhuma orquestra cadastrada com as escolhas deste relatório.')}const l=REG.filter(passaP);telaP();return l.length?abreP(montaP(l)):avisa('Nenhum ensaio encontrado com as escolhas deste relatório.')}
 $('sc').innerHTML=`<div class="sh"><h2>Excluir dos Salvos?</h2></div><p class="dica" style="font-size:15px"><b>${esc(tituloP(x.c))}</b><br>Os ensaios não são apagados. Se precisar, é só gerar o relatório de novo.</p><button class="p vm" id="ax">Excluir</button><button class="t cheio" id="cx">Cancelar</button>`;
 $('cx').onclick=()=>fecha('sh');$('ax').onclick=async()=>{const v=versao;$('ax').disabled=true;$('ax').textContent='Excluindo...';try{await chama('esquecer',{id:x.id});if(v==versao){versao++;SAL=SAL.filter(y=>y.id!=x.id);guardaSal()}fecha('sh')}catch(z){fecha('sh');falhou(z,v)}};mostraD('sh')};

/* contas */
const dec=x=>Math.round(x*10)/10,
 // a media de musicos nao conta os ensaios so de organistas, e a de organistas nao conta os de uma familia so
 media=(l,k)=>{l=l.filter(r=>k=='mus'?temMus(r.tipo)||r.mus:k=='org'?temOrg(r.tipo)||r.org:1);return l.length?dec(soma(l.map(r=>r[k]))/l.length):null},total=(l,k)=>soma(l.map(r=>r[k])),
 medias=l=>[l.length,media(l,'mus'),media(l,'org'),media(l,'geral')],totais=l=>[l.length,total(l,'mus'),total(l,'org'),total(l,'geral')],
 porTipo=(l,f)=>[...TIPOS,...unicos(l.map(r=>r.tipo)).filter(t=>!TIPOS.includes(t))].map(t=>[t,l.filter(r=>r.tipo==t)]).filter(x=>x[1].length).map(([t,x])=>[t,...f(x)]),
 // ensaio conjunto fica em uma linha so dele, para nao contar as mesmas pessoas em duas igrejas
 gk=r=>r.igs.join('|'),porIgreja=(l,f)=>[...new Set(l.map(gk))].sort((a,b)=>a.localeCompare(b,'pt-BR')).map(n=>{const x=l.filter(r=>gk(r)==n);return[nomeR(x[0]),...f(x)]});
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
  linhas=[...(m?[lin('Músicos','mus')]:[]),...(o?[lin('Organistas','org')]:[]),...(m&&o?[lin('Total Geral','geral')]:[])],igs=new Set(c.map(gk)),porMes=n>16||igs.size>1,g={};
 c.forEach((r,i)=>(g[porMes?r.data.slice(0,7):r.data]??=[]).push([C[i].geral,V[i].geral]));const ks=Object.keys(g).sort(),anos=new Set(ks.map(k=>k.slice(0,4))).size>1,mm=(k,j)=>dec(soma(g[k].map(z=>z[j]))/g[k].length);
 const p=ks.length>1?ks.map((k,x)=>{const com=mm(k,0),vis=mm(k,1);return{x,com,vis,mus:com+vis,cur:rotData(k,porMes,anos),lon:porMes?`${MES[k.slice(5)-1]} de ${k.slice(0,4)}`:br(k)}}):0;
 const top=[...V].sort((a,b)=>b.geral-a.geral)[0],com=V.filter(r=>r.geral).length;
 return{org:origemL(c),linhas,porMes,evo:p&&{mus:1,p},nota:[notaO(origemL(c)),n<l.length?`Conta só os ensaios com os visitantes informados: ${n} de ${l.length}.`:''].filter(Boolean).join(' '),caixas:[['Ensaios com Visitantes',com,`de ${n}, ou ${pc(com,n)}`],...(top.geral?[['Mais Visitantes',top.geral,`${uma?'':nomeR(top)+', '}${br(top.data)}`]]:[])],
  igrejas:igs.size>1?[...igs].map(i=>{const a=C.filter(r=>gk(r)==i),b=V.filter(r=>gk(r)==i);return[nomeR(a[0]),a.length,dec(soma(a.map(r=>r.geral))/a.length),dec(soma(b.map(r=>r.geral))/b.length),pc(total(b,'geral'),total(a,'geral')+total(b,'geral'))]}).sort((a,b)=>b[3]-a[3]):0}}
// ministerio: so com os ensaios em que ele foi contado
function analisaMin(l){const c=l.filter(r=>r.min),n=c.length;if(!n)return 0;const MIN=cargosDos(l[0].tipo,c.map(r=>r.min));const lin=(t,f)=>{const v=c.map(f);return[t,soma(v),dec(soma(v)/n),Math.max(...v),v.filter(Boolean).length]};
 return{n,l:MIN.map(([k,t])=>lin(t,r=>r.min[k]||0)),t:lin('Total',r=>soma(MIN.map(([k])=>r.min[k]||0))),nota:n<l.length?`Conta só os ensaios em que os cargos foram informados: ${n} de ${l.length}.`:''}}
const rotData=(k,porMes,anos)=>porMes?MES[k.slice(5)-1].slice(0,3)+(anos?'/'+k.slice(2,4):''):br(k).slice(0,anos?10:5).replace(/\/20(..)$/,'/$1');
// numeros de um tipo de ensaio. Cada tipo tem as suas medias: um nunca entra na conta do outro
function analisa(l,uma,v=mostrarP){const t=l[0].tipo,so=famDe(t),n=l.length,tm=total(l,'mus'),nome=g=>g.length>1?g.join(' e '):g[0],a={t,n},onde=r=>`${uma?'':nomeR(r)+', '}${br(r.data)}`;
 if(v('med')&&(n>1||!v('num')))a.med=medias(l); // com um ensaio so, seria repetir a linha dele nos totais
 if(v('ext')&&n>1){const o=[...l].sort((x,y)=>y.geral-x.geral);if(o[0].geral!=o[n-1].geral)a.extremos=[['Maior Ensaio',o[0].geral,onde(o[0])],['Menor Ensaio',o[n-1].geral,onde(o[n-1])]]}
 // evolucao: ensaio a ensaio para uma congregacao com poucos; senao, a media de cada mes
 const porMes=n>16||new Set(l.map(gk)).size>1,g={};for(const r of l)(g[porMes?r.data.slice(0,7):r.data]??=[]).push(r);
 const ks=Object.keys(g).sort();if(v('evo')&&ks.length>1){const anos=new Set(ks.map(k=>k.slice(0,4))).size>1;
  a.evo={porMes,mus:l.some(r=>r.mus),org:l.some(r=>r.org),p:ks.map((k,i)=>({x:i,mus:media(g[k],'mus'),org:media(g[k],'org'),cur:rotData(k,porMes,anos),lon:porMes?`${MES[k.slice(5)-1]} de ${k.slice(0,4)}`:br(k)}))}}
 if(v('vis'))a.vis=analisaVis(l,uma);if(v('min'))a.min=analisaMin(l);
 if(tm){const gs=FAM.filter(f=>!f.sem&&(!so||f.n==so)).flatMap(f=>f.g.map(g=>{const c=l.filter(r=>idealDe(r,f,g)!=null),q=r=>soma(g.map(i=>r.q[i]||0));return{n:nome(g),d:c.length&&!so?dec(mediaDe(c,q)-mediaDe(c,r=>idealDe(r,f,g))):0,v:l.filter(q).length}}));
  if(!so){const fam=FAM.map(f=>{const t=soma(l.map(r=>naipe(f,r)));return{n:f.n,c:f.c,t,m:dec(t/n),pc:t/tm,ideal:dec(mediaDe(l,r=>metaF(f,r)))}}).filter(f=>f.t||f.ideal);
   // porcentagens inteiras que somam 100
   fam.forEach(f=>f.p100=Math.floor(f.pc*100));[...fam].sort((x,y)=>y.pc*100%1-x.pc*100%1).slice(0,100-soma(fam.map(f=>f.p100))).forEach(f=>f.p100++);
   a.fam=fam;a.rosca=v('fam');a.ideal=v('ide');
   if(v('fal')){a.falta=gs.filter(x=>x.d<=-.5).sort((x,y)=>x.d-y.d).slice(0,5).map(x=>[x.n,-x.d]);a.sobra=gs.filter(x=>x.d>=.5).sort((x,y)=>y.d-x.d).slice(0,5).map(x=>[x.n,x.d])}}
  // uma familia so nao tem ideal nem rosca: mostra os instrumentos dela
  else if(v('comp')){const f=FAM.find(f=>f.n==so);if(f){a.corF=f.c;a.comp=[...f.g.flat(),'Outros'].map(i=>[i,dec(soma(l.map(r=>r.q[i]||0))/n)]).filter(z=>z[1]).sort((x,y)=>y[1]-x[1]);if(!a.comp.length)a.comp=0}}
  if(v('aus')){a.nunca=gs.filter(x=>!x.v).map(x=>x.n);a.pouco=gs.filter(x=>x.v&&x.v<n/2).sort((x,y)=>x.v-y.v).map(x=>[x.n,x.v])}}
 // lista de instrumentos: soma do periodo. Os que dividem o mesmo ideal ficam juntos
 if(tm&&v('lis')){const gs=FAM.filter(f=>!so||f.n==so||f.sem).flatMap(f=>f.g.map(g=>{return{i:g.map(i=>{const e=l.filter(r=>r.q[i]).length;return[i,soma(l.map(r=>r.q[i]||0)),e+'/'+n,pc(e,n)]})}})),m=(soma(gs.map(g=>g.i.length))+1)/2;
  let k=0;a.lis={so:!!so,p:[[],[]],nota:n>1?`Soma dos ${n} ensaios e em quantos cada instrumento veio.`:''};for(const g of gs){a.lis.p[so||k<m?0:1].push(g);k+=g.i.length}a.lis.p=a.lis.p.filter(p=>p.length);const o=total(l,'org'),q=(v,t)=>`${v} ${v==1?t:t+'s'}`;a.lis.tot='Total: '+q(tm,'Músico')+(so?'':' e '+q(o,'Organista'))}
 if(v('rank')){const k=porIgreja(l,q=>{const c=q.filter(temVis);return[...medias(q),c.length&&v('vis')?dec(soma(c.map(r=>(r.vm||0)+(r.vo||0)))/c.length):null]});if(k.length>1)a.rank=k.sort((x,y)=>(y[2]??-1)-(x[2]??-1)||y[4]-x[4])}
 return a}
function montaP(l){const ds=l.map(r=>r.data).sort(),d0=P.de||ds[0],d9=P.ate||ds[ds.length-1],periodo=d0==d9?br(d0):`${br(d0)} a ${br(d9)}`,lg=lugarP(),com=new Set(l.flatMap(r=>r.igs)),
  sem=lg.alvo.filter(i=>!com.has(i[0])).map(i=>ccb(i[0])),tit=P.tit||TITP,uma=lg.uma||com.size==1&&!sem.length,v=mostrarP,tipos=porTipo(l,x=>[x]),anos=unicos(l.map(r=>r.data.slice(0,4)));
 return{per:true,cfg:cfgP(),tit,sub:[lg.curto,...(lg.uma||/Congrega/.test(lg.curto)?[]:[pl(lg.alvo.length,'Congregação','Congregações')]),periodo].join(', '),sem:v('sem')?sem:[],arquivo:`${tit} - ${lg.curto} - ${periodo.replace(/\//g,'-')}`,
  congs:lg.alvo.map(i=>ccb(i[0])).sort((a,b)=>a.localeCompare(b,'pt-BR')),servs:tipos.map(z=>z[0]),
  // somas podem juntar tudo; medias, nunca
  totais:v('num')?[['Totais do Período','Serviço',tipos.map(([t,x])=>[t,...totais(x)]),tipos.length>1?totais(l):0],...(anos.length>1?[['Totais por Ano','Ano',anos.map(a=>[a,...totais(l.filter(r=>r.data.startsWith(a)))]),0]]:[])]:[],
  tipos:tipos.map(([,x])=>analisa(x,uma)).filter(a=>a.med||a.extremos||a.evo||a.vis||a.min||a.rosca||a.ideal||a.falta?.length||a.sobra?.length||a.comp||a.lis||a.nunca?.length||a.pouco?.length||a.rank)}}
$('p-form').onsubmit=e=>{e.preventDefault();if(P.orq){const m=!comO().length?'Nenhuma orquestra cadastrada com estas escolhas.':PARTO.every(p=>'ocan osem'.includes(p[0])||P.fora.includes(p[0]))?'Ligue pelo menos uma informação do relatório.':'';$('p-erro').textContent=m;$('p-erro').hidden=!m;if(m)return $('p-erro').scrollIntoView({block:'center'});return abreO()}const l=REG.filter(passaP),m=P.de&&P.ate&&P.de>P.ate?'A data inicial está depois da data final.':!l.length?'Nenhum ensaio encontrado. Mude as datas ou as escolhas.':PARTES.every(p=>P.fora.includes(p[0]))?'Ligue pelo menos uma informação do relatório.':'';
 $('p-erro').textContent=m;$('p-erro').hidden=!m;if(m){$('p-erro').scrollIntoView({block:'center'});return}abreP(montaP(l))};

/* graficos: as mesmas contas servem para a tela e para o PDF */
const escala=m=>{const p=[1,2,5,10,20,25,50,100,200,250,500,1000,2000,5000].find(p=>m/p<=4)||Math.ceil(m/4);return{p,m:Math.max(p,Math.ceil(m/p)*p)}};
function eixos(e,W,H,esq,dir,topo,base){const mx=escala(Math.max(...e.p.flatMap(p=>[e.mus?p.mus||0:0,e.org?p.org||0:0]))),a=e.p[0].x,z=e.p[e.p.length-1].x,X=v=>esq+(v-a)/(z-a)*(W-esq-dir),Y=v=>H-base-v/mx.m*(H-topo-base);
 return{X,Y,marcas:Array.from({length:mx.m/mx.p+1},(_,i)=>i*mx.p),series:[['mus','Músicos'],['org','Organistas']].filter(s=>e[s[0]])}}
// todas as datas aparecem; inclina quando ficam apertadas e so pula quando nem inclinadas cabem
function datas(e,W,larg,min){const passo=W/(e.p.length-1),n=Math.ceil(min/passo),u=e.p.length-1;return{gira:passo<larg,l:e.p.filter((p,i)=>(u-i)%n==0)}}
function geoEvo(e){const W=Math.min(600,innerWidth-40),R=datas(e,W-46,e.p[0].cur.length>6?58:e.p[0].cur.length>3?48:34,15),base=R.gira?e.p[0].cur.length>6?62:46:26,H=184+base;return{W,H,R,base,g:eixos(e,W,H,30,16,12,base)}}
function svgEvo(e,i){const{W,H,R,base,g}=geoEvo(e);
 return`<div class="lgd">${g.series.map(([k,t])=>`<span><i style="background:var(--${k})"></i>${t}</span>`).join('')}</div><svg class="evo" id="evo${i}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução de músicos e organistas">${g.marcas.map(v=>`<path class="gr" d="M30 ${g.Y(v)}H${W-16}"/><text x="24" y="${g.Y(v)+4}" text-anchor="end">${v}</text>`).join('')}${R.l.map(p=>{const X=g.X(p.x),Y=H-base+18;return R.gira?`<text x="${X+4}" y="${Y-2}" text-anchor="end" transform="rotate(-50 ${X+4} ${Y-2})">${p.cur}</text>`:`<text x="${X}" y="${Y}" text-anchor="middle">${p.cur}</text>`}).join('')}<path class="cur" id="evl${i}" d=""/>${g.series.map(([k])=>{const l=e.p.filter(p=>p[k]!=null);return`<path class="li" style="stroke:var(--${k})" d="${l.map((p,i)=>(i?'L':'M')+g.X(p.x).toFixed(1)+' '+g.Y(p[k]).toFixed(1)).join('')}"/>${l.map(p=>`<circle cx="${g.X(p.x).toFixed(1)}" cy="${g.Y(p[k]).toFixed(1)}" r="4" style="fill:var(--${k})"/>`).join('')}`}).join('')}</svg><p class="evt" id="evt${i}" role="status"></p>`}
function ligaEvo(e,i){const s=$('evo'+i);if(!s)return;const{W,H,base,g}=geoEvo(e),ve=p=>{$('evl'+i).setAttribute('d',`M${g.X(p.x)} 12V${H-base}`);$('evt'+i).innerHTML=`<b>${p.lon}</b>${g.series.filter(([k])=>p[k]!=null).map(([k,t])=>`<span>${num(p[k])} ${p[k]==1?t.slice(0,-1):t}</span>`).join('')}`};
 const mexe=v=>{const q=s.getBoundingClientRect(),x=(v.clientX-q.left)/q.width*W;ve(e.p.reduce((a,b)=>Math.abs(g.X(b.x)-x)<Math.abs(g.X(a.x)-x)?b:a))};s.onpointermove=s.onpointerdown=mexe;ve(e.p[e.p.length-1])}
// colunas empilhadas: da comum embaixo, visitantes em cima
function geoVis(e){const W=Math.min(600,innerWidth-40),ps=(W-40)/e.p.length,R=datas(e,ps*(e.p.length-1),e.p[0].cur.length>6?58:e.p[0].cur.length>3?48:34,15),base=R.gira?e.p[0].cur.length>6?62:46:26,H=164+base;return{W,H,R,base,bw:Math.min(30,ps*.62),g:eixos(e,W,H,30+ps/2,10+ps/2,12,base)}}
function svgVis(v,i){const e=v.evo,{W,H,R,base,bw,g}=geoVis(e),y0=g.Y(0);return`<div class="lgd"><span><i style="background:var(--com)"></i>${v.org.c}</span><span><i style="background:var(--vis)"></i>Visitantes</span></div><svg class="evo" id="evv${i}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${v.org.t}">${g.marcas.map(m=>`<path class="gr" d="M30 ${g.Y(m)}H${W-10}"/><text x="24" y="${g.Y(m)+4}" text-anchor="end">${m}</text>`).join('')}${e.p.map(p=>{const X=g.X(p.x)-bw/2,a=g.Y(p.com),b=g.Y(p.mus),q=p.vis&&a-b>3?1.5:0;return`<rect x="${X}" y="${a}" width="${bw}" height="${Math.max(0,y0-a)}" style="fill:var(--com)"/>${p.vis?`<rect x="${X}" y="${b}" width="${bw}" height="${a-b-q}" style="fill:var(--vis)"/>`:''}`}).join('')}${R.l.map(p=>{const X=g.X(p.x),Y=H-base+18;return R.gira?`<text x="${X+4}" y="${Y-2}" text-anchor="end" transform="rotate(-50 ${X+4} ${Y-2})">${p.cur}</text>`:`<text x="${X}" y="${Y}" text-anchor="middle">${p.cur}</text>`}).join('')}</svg><p class="evt" id="evw${i}" role="status"></p>`}
function ligaVis(v,i){const s=$('evv'+i);if(!s)return;const e=v.evo,{W,g}=geoVis(e),ve=p=>$('evw'+i).innerHTML=`<b>${p.lon}</b><span>${v.org.c}: ${num(p.com)}</span><span>Visitantes: ${num(p.vis)}</span>`;
 s.onpointermove=s.onpointerdown=v=>{const q=s.getBoundingClientRect(),x=(v.clientX-q.left)/q.width*W;ve(e.p.reduce((a,b)=>Math.abs(g.X(b.x)-x)<Math.abs(g.X(a.x)-x)?b:a))};ve(e.p[e.p.length-1])}
function svgRosca(fam,centro,um,rot='Músicos'){const l=fam.filter(f=>f.t),R=68,C=2*Math.PI*R,v=l.length>1?3:0;let p=0;
 return`<div class="rosca"><svg viewBox="0 0 180 180" role="img" aria-label="${l.map(f=>f.n+' '+f.p100+'%').join(', ')}"><g transform="rotate(-90 90 90)">${l.map(f=>{const c=f.pc*C,o=`<circle cx="90" cy="90" r="${R}" fill="none" stroke="${f.c}" stroke-width="30" stroke-dasharray="${Math.max(.5,c-v)} ${C}" stroke-dashoffset="${-p}"/>`;p+=c;return o}).join('')}</g><text class="ct" x="90" y="93">${num(centro)}</text><text x="90" y="111" text-anchor="middle">${rot}</text></svg><ul>${l.map(f=>`<li><i style="background:${f.c}"></i><span>${f.n}<small>${f.s||um?f.s||num(f.m)+(f.m==1?' Músico':' Músicos'):'Média '+num(f.m)}</small></span><b>${f.p100}%</b></li>`).join('')}</ul></div>`}
const ausentes=a=>[['Nenhuma presença',a.nunca.map(n=>[n,0])],['Em menos da metade dos ensaios',a.pouco]].filter(z=>z[1].length);
const enu=l=>l.map(([n,...v],i)=>[`${i+1}. ${n}`,...v]);
const barras=(l,cor)=>{const m=Math.max(...l.map(x=>x[1]));return`<div class="bars">${l.map(([n,v])=>`<div><span>${esc(n)}</span><i><u style="width:${v/m*100}%;background:${cor}"></u></i><b>${num(v)}</b></div>`).join('')}</div>`},
 ideais=l=>{const m=Math.max(...l.flatMap(f=>[f.m,f.ideal]));return`<div class="bars idb">${l.map(f=>`<div><span>${f.n}</span><i>${f.m?`<u style="width:${f.m/m*100}%;background:${f.c}"></u>`:''}<s style="left:${f.ideal/m*100}%"></s></i><b>${num(f.m)}<small>de ${num(f.ideal)}</small></b></div>`).join('')}</div><div class="lgd"><span><i class="tr"></i>Ideal</span></div>`};

/* na tela: os totais em cima e, embaixo, um bloco para cada tipo de ensaio */
const tCong=x=>x.congs.length>1?'Congregações Filtradas':'Congregação Filtrada',tServ=x=>x.servs.length>1?'Serviços Filtrados':'Serviço Filtrado',
 lst=(t,l)=>l.length?`<section class="blo lst"><h3>${t}</h3><ul>${l.map(n=>`<li>${esc(n)}</li>`).join('')}</ul></section>`:'';
const cel=v=>`<td class="n">${num(v)}</td>`,blo=(t,b,o='')=>`<section class="blo"><h3>${t}</h3>${o?`<p class="nota">${o}</p>`:''}${b}</section>`,
 tabP=(h,cab,ls,s,c='')=>`<table class="cp ${c}"><thead><tr><th>${h}</th>${cab.map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${ls.map(([n,...v])=>`<tr><td>${esc(n)}</td>${v.map(cel).join('')}</tr>`).join('')}${s?`<tr class="f tz"><td>Total</td>${s.map(cel).join('')}</tr>`:''}</tbody></table>`;
function blocoTipo(a,i){const rk=a.rank&&a.rank.some(z=>z[5]!=null);
 return(a.med?`<dl class="tri n${[1,2].filter(k=>a.med[k]!=null).length}">${[['Músicos',a.med[1]],['Organistas',a.med[2]],['Total',a.med[3]]].filter((z,i)=>z[1]!=null&&(i<2||a.med[1]!=null&&a.med[2]!=null)).map(([t,v])=>`<div><dt>${t}</dt><dd>${num(v)}</dd></div>`).join('')}<p>Média por ensaio</p></dl>`:'')
 +(a.extremos?`<dl class="ext">${a.extremos.map(([t,v,o])=>`<div><dt>${t}</dt><dd>${v}</dd><dd class="on">${esc(o)}</dd></div>`).join('')}</dl>`:'')
 +(a.evo?blo(a.evo.porMes?'Evolução por Mês':'Evolução por Ensaio',svgEvo(a.evo,i),a.evo.porMes?'Média por ensaio em cada mês.':''):'')
 +(a.rosca?blo('Famílias',svgRosca(a.fam,dec(soma(a.fam.map(f=>f.t))/a.n),a.n==1)):'')+(a.ideal?blo('Real e Ideal por Família',ideais(a.fam)):'')
 +(a.falta?.length||a.sobra?.length?`<section class="blo duo">${[['Mais Faltam',a.falta,'#E07B00'],['Mais Sobram',a.sobra,'#CA3438']].filter(t=>t[1].length).map(([t,l,c])=>`<div><h3>${t}</h3><p class="nota">Média por ensaio, em relação ao ideal.</p>${barras(enu(l),c)}</div>`).join('')}</section>`:'')
 +(a.comp?blo('Instrumentos',barras(a.comp,a.corF),'Média por ensaio.'):'')
 +(a.lis?blo('Lista de Instrumentos',`<div class="duo">${a.lis.p.map((p,i)=>`<div><table class="cp ins lis"><thead><tr><th>Instrumento</th>${['Total','Presença','% Presença'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${p.map(g=>g.i.map(([n,t,e,x])=>`<tr${t?'':' class="ze"'}><td>${esc(n)}</td>${cel(t)}<td class="n">${e}</td><td class="n">${x}</td></tr>`).join('')).join('')}${i==a.lis.p.length-1?`<tr class="f tz"><td colspan="4">${a.lis.tot}</td></tr>`:''}</tbody></table></div>`).join('')}</div>`,a.lis.nota):'')
 +(a.nunca?.length||a.pouco?.length?blo('Instrumentos Ausentes',`<table class="cp aus"><thead><tr><th>Instrumento</th><th class="n">Presença</th><th class="n">% Presença</th></tr></thead><tbody>${ausentes(a).map(([t,l])=>`<tr class="f ${t[0]=='N'?'fv':'fl'}"><td colspan="3">${t}</td></tr>`+enu(l).map(([n,v])=>`<tr><td>${esc(n)}</td><td class="n">${v}/${a.n}</td><td class="n">${pc(v,a.n)}</td></tr>`).join('')).join('')}</tbody></table>`):'')
 +(a.vis?blo(a.vis.org.t,`<table class="cp vis"><thead><tr><th></th><th class="n g" colspan="2">${a.vis.org.c}</th><th class="n g" colspan="3">Visitantes</th></tr><tr><th></th>${['Média','Total','Média','Total','%'].map((t,i)=>`<th class="n${i%2||i>2?'':' g'}">${t}</th>`).join('')}</tr></thead><tbody>${a.vis.linhas.map(([n,...v],i)=>`<tr${i==2?' class="f tz"':''}><td>${n}</td>${v.map((z,i)=>`<td class="n${i%2||i>2?'':' g'}">${num(z)}</td>`).join('')}</tr>`).join('')}</tbody></table>`,esc(a.vis.nota))
  +`<dl class="ext">${a.vis.caixas.map(([t,v,o])=>`<div><dt>${t}</dt><dd>${v}</dd><dd class="on">${esc(o)}</dd></div>`).join('')}</dl>`+(a.vis.evo?blo(a.vis.porMes?'Visitantes por Mês':'Visitantes por Ensaio',svgVis(a.vis,i),a.vis.porMes?'Média por ensaio em cada mês.':''):''):'')
 +(a.min?blo('Ministério / Cargos',`<table class="cp ins"><thead><tr><th>Cargo</th>${['Total','Média','Maior','Pres.'].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${[...a.min.l,a.min.t].map(([n,...v],i)=>`<tr${i==a.min.l.length?' class="f tm"':v[0]?'':' class="ze"'}><td>${n}</td>${v.slice(0,3).map(cel).join('')}<td class="n">${pc(v[3],a.min.n)}</td></tr>`).join('')}</tbody></table>`,a.min.nota):'')
 +(a.rank?blo('Ranking de Congregações',`<table class="cp rk ins"><thead><tr><th>Congregação</th>${['Ens.','Mús.','Org.',...(rk?['Visit.']:[])].map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${a.rank.map(([n,e,m,o,,z],i)=>`<tr><td><span>${i+1}. ${esc(n)}</span><i><u style="width:${(m||0)/(a.rank[0][2]||1)*100}%"></u></i></td>${[e,m,o,...(rk?[z]:[])].map(cel).join('')}</tr>`).join('')}</tbody></table>`,'Média por ensaio, da maior para a menor em músicos.'):'')}
function abreO(){const x=self.montaO();atual=x;$('bsal').hidden=false;$('dlg').classList.add('dper');pintaSalvar();$('bed').hidden=false;$('rel').innerHTML=self.telaO(x);$('rel').classList.add('lar');mostraD('dlg');$('dlg').scrollTop=0}
function abreP(x){atual=x;$('bsal').hidden=false;$('dlg').classList.add('dper');pintaSalvar();$('bed').hidden=false;
 $('rel').innerHTML=`<div class="cab2"><i></i><div><h3>${TITP}</h3><p class="loc">${esc(x.sub)}</p></div></div><div class="filt">${lst(tCong(x),x.congs)}${lst(tServ(x),x.servs)}</div>`
 +x.totais.map(([t,h,l,s])=>blo(t,tabP(h,['Ensaios','Músicos','Organ.','Total'],l,s))).join('')
 +x.tipos.map((a,i)=>`<details class="tipo"${i?'':' open'}><summary><b>${esc(a.t)}</b><span>${pl(a.n,'Ensaio','Ensaios')}</span><svg class="ic" viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></summary><div>${blocoTipo(a,i)}</div></details>`).join('')
 +(x.sem.length?lst('Sem Ensaios no Período',x.sem):'');$('rel').classList.add('lar');
 x.tipos.forEach((a,i)=>{if(a.evo)ligaEvo(a.evo,i);if(a.vis?.evo)ligaVis(a.vis,i)});mostraD('dlg');$('dlg').scrollTop=0}

/* em PDF. O k estica ou aperta linhas, graficos e espacos: e assim que as paginas ficam cheias */
const FIMP=283,DIV=[176,188,204],CZ=[212,217,226],rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
// pecas de desenho usadas pelos dois relatorios. E.k estica ou aperta
/* graficos do ensaio de uma familia so (ou so de organistas), para a tela e o PDF */
const fatias=l=>{l=l.filter(z=>z.t);const s=soma(l.map(z=>z.t));l.forEach(z=>{z.pc=z.t/s;z.m=z.t;z.p100=Math.floor(z.pc*100)});[...l].sort((x,y)=>y.pc*100%1-x.pc*100%1).slice(0,100-soma(l.map(z=>z.p100))).forEach(z=>z.p100++);return l},
 PAL=['#1F6FC4','#038B59','#E07B00','#7B4FD6','#C2185B','#6B7785'];
function graficosDe(r){const so=famDe(r.tipo);if(!so)return 0;const org=so=='Organistas',f=FAM.find(f=>f.n==so),un=n=>n+' '+(org?n==1?'Organista':'Organistas':n==1?'Músico':'Músicos'),g={org,rot:org?'Organistas':'Músicos',tot:org?r.org:r.mus,ori:origem(r)},
  // os ultimos ensaios do mesmo servico, na mesma congregacao, ate este
  ant=REG.filter(x=>x.tipo==r.tipo&&gk(x)==gk(r)&&x.data<r.data).sort((a,b)=>a.data<b.data?-1:1),ser=[...ant.slice(-11),r];
 if(f){const q=[...f.g.flat(),...(org?[]:['Outros'])].map(n=>[n,r.q[n]||0,ant.length?dec(soma(ant.map(x=>x.q[n]||0))/ant.length):null]),v=q.filter(z=>z[1]).sort((a,b)=>b[1]-a[1]),top=v.length>6?[...v.slice(0,5),['Demais',soma(v.slice(5).map(z=>z[1]))]]:v;
  if(v.length>1)g.inst=fatias(top.map(([n,t],i)=>({n,t,c:PAL[i],s:un(t)})));g.qtd=q.filter(z=>z[1]||z[2]).sort((a,b)=>b[1]-a[1]);g.cor=f.c}
 if(temVis(r)){const k=org?r.vo||0:r.vm||0;if(k&&g.tot>k)g.vis=fatias([{n:origem(r).c,t:g.tot-k,c:'#0B6FA8',s:un(g.tot-k)},{n:'Visitantes',t:k,c:'#5AB4E0',s:un(k)}])}
 if(r.min){const l=minL(r).map(([k,t])=>[t,r.min[k]||0]).filter(z=>z[1]).sort((a,b)=>b[1]-a[1]);if(l.length)g.min=l}
 if(ser.length>1){const anos=new Set(ser.map(x=>x.data.slice(0,4))).size>1;g.evo={mus:!org,org,p:ser.map((x,i)=>({x:i,mus:x.mus,org:x.org,cur:rotData(x.data,false,anos),lon:br(x.data)}))}}
 return g.inst||g.qtd?.length||g.vis||g.min||g.evo?g:0}
const TEVO='Evolução nos Últimos Ensaios',NEVO='Mesmo serviço, nesta congregação.',
 comparaH=(l,cor)=>{const m=Math.max(...l.flatMap(z=>[z[1],z[2]||0]));return`<div class="bars cmp">${l.map(([n,v,x])=>`<div><span>${esc(n)}</span><i>${v?`<u style="width:${v/m*100}%;background:${cor}"></u>`:''}${x!=null?`<s style="left:${x/m*100}%"></s>`:''}</i><b>${num(v)}</b></div>`).join('')}</div>${l.some(z=>z[2]!=null)?'<div class="lgd"><span><i class="tr"></i>Média dos ensaios anteriores</span></div>':''}`},
 graficosH=g=>!g?'':`<section class="graf"><h2>Gráficos</h2><div>${g.inst?blo('Instrumentos',svgRosca(g.inst,g.tot,1)):''}${g.qtd?.length?blo('Quantidade por Instrumento',comparaH(g.qtd,g.cor)):''}${g.vis?blo(g.ori.t,svgRosca(g.vis,g.tot,1,g.rot),esc(notaO(g.ori))):''}${g.min?blo('Ministério / Cargos',barras(g.min,'#7B4FD6')):''}${g.evo?`<div class="tudo">${blo(TEVO,svgEvo(g.evo,'r'),NEVO)}</div>`:''}</div></section>`;
function pecas(f,E){const{d,L,S,pt}=f,mk=m=>Math.min(E.k,E.solto?m*1.6:m);
 const divide=(y0,y1,X=105)=>{d.setDrawColor(...DIV).setLineWidth(.3).line(X,y0,X,y1)},
  caixa=(X,Y,w,h,c)=>{d.setFillColor(...c);d.roundedRect(X,Y,Math.max(w,.6),h,.6,.6,'F')},
  legenda=(l,X,Y)=>l.forEach(([t,c],i)=>{caixa(X+i*26,Y-2.4,2.8,2.8,c);S(8,pt).text(t,X+i*26+4.2,Y)}),
  cen=(n,w)=>Object.fromEntries(Array.from({length:n},(_,i)=>[i+1,{cellWidth:w,halign:'center',cellPadding:{vertical:E.pv,horizontal:.3}}])),tab=(Y,head,body,n,w,o={})=>f.tab(Y,head,body,cen(n,w),Array.from({length:n},(_,i)=>i+1),{pv:E.pv,...o}),
  faixa=(l,e=FAZ)=>l.map(v=>({content:v,styles:e})),cabe=(t,X,Y,w,q,o)=>{S(q,pt);t=lim(t);while(q>5.5&&d.getTextWidth(t)>w)d.setFontSize(q-=.25);d.text(t,X,Y,o)};
 /* quadros de meia folha: titulo, aviso, altura e desenho (X, largura, Y) */
 const eixo=(g,X,w,Y,H,base,R,fim)=>{g.marcas.forEach(v=>{d.setDrawColor(...CZ).setLineWidth(.2).line(X+7,Y+g.Y(v),X+w-fim,Y+g.Y(v));S(7,pt).text(String(v),X+5.5,Y+g.Y(v)+1,{align:'right'})});
   R.l.forEach(p=>{const a=X+g.X(p.x),c=Y+H-base+4.4;S(7,pt);if(R.gira){const t=d.getTextWidth(p.cur)*.7071;d.text(p.cur,a+1.4-t,c-1+t,{angle:45})}else d.text(p.cur,a,c,{align:'center'})})},
  larg=e=>e.p[0].cur.length>6?12:e.p[0].cur.length>3?9.5:7,mes='Média por ensaio em cada mês.',
  qEvo=(e,w)=>{const R=datas(e,w-17,larg(e),3.6),base=R.gira?11:6,H=28*E.k+base;return{t:e.porMes?'Evolução por Mês':'Evolução por Ensaio',o:e.porMes?mes:'',h:H+4,d:(X,w,Y)=>{const g=eixos(e,w,H,11,6,4,base),cor={mus:[10,145,204],org:[194,24,91]};legenda(g.series.map(([q,t])=>[t,cor[q]]),X,Y+2.5);Y+=4;eixo(g,X,w,Y,H,base,R,2);
    for(const[q]of g.series){const l=e.p.filter(p=>p[q]!=null);d.setDrawColor(...cor[q]).setLineWidth(.6);l.forEach((p,i)=>{if(i)d.line(X+g.X(l[i-1].x),Y+g.Y(l[i-1][q]),X+g.X(p.x),Y+g.Y(p[q]))});l.forEach(p=>{d.setFillColor(...cor[q]);d.circle(X+g.X(p.x),Y+g.Y(p[q]),.8,'F');if((w-17)/e.p.length>5)S(7,pt).text(num(p[q]),X+g.X(p.x),Y+g.Y(p[q])-1.6,{align:'center'})})}}}},
  qVis=(v,w)=>{const e=v.evo,ps=(w-13)/e.p.length,R=datas(e,ps*(e.p.length-1),larg(e),3.6),base=R.gira?11:6,H=28*E.k+base,bw=Math.min(8,ps*.62);return{t:v.porMes?'Visitantes por Mês':'Visitantes por Ensaio',o:v.porMes?mes:'',h:H+4,d:(X,w,Y)=>{const g=eixos(e,w,H,10+ps/2,3+ps/2,4,base);legenda([[v.org.c,[11,111,168]],['Visitantes',[90,180,224]]],X,Y+2.5);Y+=4;eixo(g,X,w,Y,H,base,R,2);
    e.p.forEach(p=>{const c=X+g.X(p.x),a=Y+g.Y(p.com),t=Y+g.Y(p.mus),z=Y+g.Y(0);d.setFillColor(11,111,168).rect(c-bw/2,a,bw,z-a,'F');if(p.vis){d.setFillColor(90,180,224).rect(c-bw/2,t,bw,a-t-(a-t>1?.4:0),'F');if(ps>4.5)S(7,pt,1).text(num(p.vis),c,t-1,{align:'center'})}if(ps>5.5&&z-a>4)S(6.5,[255,255,255]).text(num(p.com),c,(a+z)/2+1,{align:'center'})})}}},
  qBarras=(t,o,q,c)=>{const ps=5.6*mk(1.5),bh=3.6*Math.min(E.k,1.35);return{t,o,h:(q.length-1)*ps+bh+1,d:(X,w,Y)=>{const m=Math.max(...q.map(z=>z[1]));q.forEach(([n,v],j)=>{const Z=Y+1+j*ps,a=Z+bh/2+1.1;cabe(n,X,a,33.8,8.5);caixa(X+36,Z,(w-48)*v/m,bh,c);S(8.5,pt,1).text(num(v),X+w-1,a,{align:'right'})})}}},
  qRosca=a=>{const l=a.fam.filter(z=>z.t),R=17*Math.min(E.k,1.25);return{t:a.tit||'Famílias',o:a.o||'',h:Math.max(2*R,l.length*(l.length>4?6:7.8))+1,d:(X,w,Y)=>{const cx=X+R,cy=Y+Math.max(R,l.length*(l.length>4?3:3.9))+1,ri=R*.6,pL=(l.length>4?6*Math.max(.95,Math.min(E.k,1.3)):Math.max(7.8,8.5*Math.min(E.k,1.3))),hL=l.length*pL;let p=-Math.PI/2;for(const z of l){const fim=p+z.pc*2*Math.PI,n=Math.max(2,Math.ceil(z.pc*90)),pts=[];for(let i=0;i<=n;i++){const q=p+(fim-p)*i/n;pts.push([cx+R*Math.cos(q),cy+R*Math.sin(q)])}for(let i=n;i>=0;i--){const q=p+(fim-p)*i/n;pts.push([cx+ri*Math.cos(q),cy+ri*Math.sin(q)])}
     d.setFillColor(...rgb(z.c)).setDrawColor(255,255,255).setLineWidth(l.length>1?.6:0);d.lines(pts.slice(1).map((q,i)=>[q[0]-pts[i][0],q[1]-pts[i][1]]),pts[0][0],pts[0][1],[1,1],l.length>1?'FD':'F',true);p=fim}
    S(12,AZUL,1).text(num(dec(soma(l.map(z=>z.t))/a.n)),cx,cy+.8,{align:'center'});S(7,pt).text(a.rot||'Músicos',cx,cy+4.2,{align:'center'});
    l.forEach((z,i)=>{const A=X+2*R+7,B=cy-hL/2+pL/2+i*pL-.4;caixa(A,B-2.6,3,3,rgb(z.c));if(l.length>4){S(8.5,pt,1);const t=z.t+' ('+z.p100+'%)';d.text(t,X+84,B,{align:'right'});cabe(z.n,A+5,B,X+84-d.getTextWidth(t)-A-7,8.5)}else{S(9,pt,1).text(z.n,A+5,B);S(8,pt).text(z.s||(a.n==1?num(z.m)+(z.m==1?' Músico':' Músicos'):'Média '+num(z.m)),A+5,B+3.6);S(9,pt,1).text(z.p100+'%',X+84,B,{align:'right'})}})}}},
  qIdeal=a=>{const pI=8*mk(1.5),bh=4*mk(1.2);return{t:'Real e Ideal',o:'',h:a.fam.length*pI+4,d:(X,w,Y)=>{const m=Math.max(...a.fam.flatMap(z=>[z.m,z.ideal])),W=w-45;Y+=2;a.fam.forEach(z=>{const c=Y+bh/2+1.2;S(8.5,pt).text(z.n,X,c);if(z.m)caixa(X+17,Y,W*z.m/m,bh,rgb(z.c));d.setFillColor(0,0,0);d.rect(X+17+W*z.ideal/m-.35,Y-1,.7,bh+2,'F');S(8.5,pt,1).text(`${num(z.m)} de ${num(z.ideal)}`,X+w-1,c,{align:'right'});Y+=pI});Y+=1.5;d.setFillColor(0,0,0);d.rect(X,Y-2.6,.7,3.2,'F');S(8,pt).text('Ideal',X+2.4,Y)}}},
  // quantidade de cada instrumento; o traco e a media dos ensaios anteriores, quando ha
  qQtd=(t,q,c)=>{const tr=q.some(z=>z[2]!=null),ps=5.6*mk(1.6),bh=3.6*Math.min(E.k,1.35);return{t,o:'',h:(q.length-1)*ps+bh+(tr?6.5:1),d:(X,w,Y)=>{const m=Math.max(...q.flatMap(z=>[z[1],z[2]||0])),W=w-48;q.forEach(([n,v,x],j)=>{const Z=Y+1.4+j*ps,a=Z+bh/2+1.1;cabe(n,X,a,35,8.5);if(v)caixa(X+36,Z,W*v/m,bh,c);if(x!=null){d.setFillColor(0,0,0);d.rect(X+36+W*x/m-.3,Z-.7,.6,bh+1.4,'F')}S(8.5,pt,1).text(num(v),X+w-1,a,{align:'right'})});if(tr){const Z=Y+(q.length-1)*ps+bh+5.6;d.setFillColor(0,0,0);d.rect(X,Z-2.6,.6,3.2,'F');S(8,pt).text('Média dos ensaios anteriores',X+2.4,Z)}}}},
  meia=(X,w)=>w>100?{ap:1}:{L:X,W:w,s:8,ap:1},
  qTabVis=v=>{const frase=v.caixas.map(([t,n,o])=>`${t}: ${n} ${/^de /.test(o)?o:'em '+o}.`).join('\n');return{t:v.org.t,o:v.nota,h:E.lin8*(v.linhas.length+2)+8,d:(X,w,Y)=>{const q=w>100?24:12.4,g=(t,n)=>({content:t,colSpan:n,styles:{halign:'center'}}),yf=tab(Y-1,0,v.linhas.map((l,i)=>i==2?faixa(l.map(num)):l.map(num)),5,q,{...meia(X,w),cab:[['',g(v.org.c,2),g('Visitantes',3)],['','Média','Total','Média','Total','%']]});divide(Y,yf,X+w-5*q);divide(Y,yf,X+w-3*q);frase.split('\n').forEach((t,i)=>cabe(t,X,yf+4.2+i*3.8,w,8))}}},
  qMin=m=>({t:'Ministério / Cargos',o:m.nota,h:E.lin8*(m.l.length+2)-1,d:(X,w,Y)=>tab(Y-1,['Cargo','Total','Média','Maior','Pres.'],[...m.l,m.t].map(([n,...v],i)=>{const c=[n,...v.slice(0,3).map(num),pc(v[3],m.n)];return i==m.l.length?faixa(c,{fontStyle:'bold',textColor:[75,43,148],fillColor:[230,223,246]}):c}),4,w>100?24:11.5,meia(X,w))}),
  // lista numerada na vertical: so passa para a segunda coluna quando a altura do quadro acaba (enche recebe a altura do vizinho)
  qNunca=l=>{const h=4.6*mk(1.4),N=enu(l.map(n=>[n]));let n;const z={t:'Nenhuma Presença',o:'Instrumentos que não vieram a nenhum ensaio.',enche:H=>{n=Math.max(Math.min(l.length,6),Math.ceil(l.length/2),Math.min(l.length,Math.floor(H/h)));z.h=n*h},d:(X,w,Y)=>N.forEach(([t],i)=>cabe(t,X+(i/n|0)*w/2,Y+2.8+i%n*h,(n<l.length?w/2:w)-3,8.5))};z.enche(0);return z},
  // tabela baixa, em duas metades, para nao aumentar o relatorio
  qLis=(p,so,t,o,fim)=>{const pv=.5*Math.min(E.k,1.5),nl=soma(p.map(g=>g.i.length))+(fim?1:0);return{t,o,h:(3.25+2*pv)*(nl+1)-1,d:(X,w,Y)=>{const antes=E.pv;E.pv=pv;tab(Y-1,['Instrumento','Total','Presença','% Presença'],p.flatMap(g=>g.i.map(([n,v,e,x])=>[n,num(v),e,x])).concat(fim?[[{content:fim,colSpan:4,styles:FAZ}]]:[]),3,w>100?25:16.5,meia(X,w));E.pv=antes}}},
  qPouco=(l,n)=>({t:'Pouca Presença',o:'Instrumentos em menos da metade dos ensaios.',h:E.lin8*(l.length+1)-1,d:(X,w,Y)=>tab(Y-1,['Instrumento','Presença','% Presença'],l.map(([t,v])=>[t,`${v}/${n}`,pc(v,n)]),2,w>100?25:17,meia(X,w))}),
  // medias em destaque e, ao lado, o maior e o menor ensaio
  qMed=a=>({t:'Média por Ensaio',o:'',h:13,d:(X,w,Y)=>{const l=[['Músicos',a.med[1]],['Organistas',a.med[2]],['Total',a.med[3]]].filter((z,i)=>z[1]!=null&&(i<2||a.med[1]!=null&&a.med[2]!=null));d.setFillColor(234,243,248);d.roundedRect(X,Y,w,12.6,1.4,1.4,'F');l.forEach(([t,v],i)=>{const c=X+w*(i+.5)/l.length;S(11,AZUL,1).text(num(v),c,Y+5.8,{align:'center'});S(8,pt).text(t,c,Y+10,{align:'center'})})}}),
  qExt=a=>({t:'Maior e Menor Ensaio',o:'',h:13,d:(X,w,Y)=>a.extremos.forEach(([t,v,o],i)=>{const Z=Y+i*6.5;d.setFillColor(234,243,248);d.roundedRect(X,Z,w,6.1,1.4,1.4,'F');S(8,AZUL).text(t.split(' ')[0],X+3,Z+4);S(9,AZUL,1).text(String(v),X+15,Z+4.1);cabe(o,X+25,Z+4,w-27,8)})});
 return{divide,caixa,cen,tab,faixa,cabe,qEvo,qVis,qBarras,qRosca,qIdeal,qQtd,qTabVis,qMin,qNunca,qPouco,qLis,qMed,qExt}}
function desenhaP(x,k,plano,medir){const f=folha(TITP,x.sub,medir),{d,L,S}=f,pt=f.pt,M=L+93,mk=m=>Math.min(k,m),reg={bl:[],fim:{},n:{},cr:{}},pag=()=>d.getNumberOfPages();let y=37,b=0,p0=1,lin;const E={};
 const poeK=n=>{k=E.k=n;E.pv=1.02*k;lin=3.65+2*E.pv;E.lin8=3.25+2*E.pv};poeK(k);const{divide,tab,faixa,cabe,qEvo,qVis,qBarras,qRosca,qIdeal,qTabVis,qMin,qNunca,qPouco,qLis,qMed,qExt}=pecas(f,E);
 // comeca um trecho: muda de pagina se o minimo dele nao couber (no desenho final, segue a divisao ja calculada)
 const ini=alto=>{const p=pag();if(plano?plano.bl[b]!=p:reg.n[p]&&y+alto>FIMP){d.addPage();y=20}else if(reg.n[p])y+=plano?.extra[p]||0;p0=pag();if(plano)poeK(plano.k[p0]||k);reg.bl[b++]=p0;reg.n[p0]=(reg.n[p0]||0)+1;return p0!=p},
  // termina: guarda onde o conteudo de cada pagina acabou
  acaba=(yf,g)=>{for(let p=p0;p<pag();p++){reg.fim[p]=FIMP;reg.cr[p]=1;reg.n[p+1]=1}reg.fim[pag()]=yf;y=yf+g*k},
  titulo=(t,o)=>{S(11,AZUL,1).text(t,L,y);if(o)S(8.5,pt).text(o,L,y+=4.6);y+=2.5},
  lista=(t,l,X,cols,larg,g=9)=>{const n=Math.ceil(l.length/cols),h=4.3*mk(1.3);let Y=y;S(g,AZUL,1).text(t,X,Y);Y+=g>9?5.6:4.8;for(let i=0;i<n;i++){if(Y>FIMP){d.addPage();Y=20}for(let c=0;c<cols;c++){const z=l[c*n+i];if(z!=null)cabe(z,X+c*larg,Y,larg-3,9)}Y+=h}return Y-h+1};
 // congregacoes e servicos, lado a lado. So divide em colunas quando sao muitas
 ini(20);if(x.congs.length>20){acaba(lista(tCong(x),x.congs,L,3,59.3),6);ini(6+x.servs.length*5.6);acaba(lista(tServ(x),x.servs,L,1,85),8)}
 else{const y0=y-3,Y=Math.max(lista(tCong(x),x.congs,L,1,85),lista(tServ(x),x.servs,M,1,85));divide(y0,Y);acaba(Y,8)}
 for(const[t,h,l,s]of x.totais){ini(10+lin*Math.min(l.length+2,5));titulo(t);acaba(tab(y,[h,'Ensaios','Músicos','Organistas','Total'],[...l.map(z=>z.map((v,i)=>i?num(v):lim(v))),...(s?[faixa(['Total',...s.map(num)])]:[])],4,25),9)}
 for(const a of x.tipos){const pares=[],solo=[],par=(p,q)=>p&&q?pares.push([p,q]):(p||q)&&solo.push(p||q),e=a.evo,v=a.vis?.evo&&a.vis,junto=e&&v&&Math.max(e.p.length,v.evo.p.length)<=14;
  if(a.med||a.extremos)pares.push([a.med&&(w=>qMed(a)),a.extremos&&(w=>qExt(a))].filter(Boolean));
  if(junto)pares.push([w=>qEvo(e,w),w=>qVis(v,w)]);else{if(e)pares.push([w=>qEvo(e,w)]);if(v)pares.push([w=>qVis(v,w)])}
  const L1=a.lis?.p.map((p,i)=>w=>qLis(p,a.lis.so,i?'':'Lista de Instrumentos',i?'':a.lis.nota,i==a.lis.p.length-1&&a.lis.tot));
  if(a.comp||a.lis?.so)pares.push([a.comp&&(w=>qBarras('Instrumentos','Média por ensaio.',a.comp,rgb(a.corF))),...(a.lis?.so?L1:[])].filter(Boolean));
  par(a.rosca&&(w=>qRosca(a)),a.ideal&&(w=>qIdeal(a)));
  const bar=(t,l,c)=>l?.length&&(w=>qBarras(t,'Média por ensaio, em relação ao ideal.',enu(l),c));par(bar('Mais Faltam',a.falta,[224,123,0]),bar('Mais Sobram',a.sobra,[202,52,56]));if(a.lis&&!a.lis.so)pares.push(L1);
  par(a.vis&&(w=>qTabVis(a.vis)),a.min&&(w=>qMin(a.min)));par(a.nunca?.length&&(w=>qNunca(a.nunca)),a.pouco?.length&&(w=>qPouco(a.pouco,a.n)));
  for(let i=0;i<solo.length;i+=2)pares.push(solo.slice(i,i+2));
  const nome=(alt,cor,txt,s,o)=>{d.setFillColor(...cor);d.roundedRect(L,y-3.5,f.W,alt,1.4,1.4,'F');const c=y-3.5+alt/2+s*.125;S(s,txt,1).text(lim(a.t),L+4,c);if(o)S(9,txt).text(o,L+f.W-4,c,{align:'right'});y+=alt+4.5};
  let faixaDe=1;const abre=alto=>{const virou=ini(alto+(faixaDe?13.5:0));if(faixaDe)nome(9,AZUL,[255,255,255],11.5,pl(a.n,'Ensaio','Ensaios'));else if(virou)nome(6,[220,233,243],AZUL,9,'Continuação');faixaDe=0};
  for(const p of pares){const w=p.length>1?85:f.W;const mede=()=>{const c=p.map(q=>q(w));c.forEach((q,i)=>q.enche?.(Math.max(0,...c.filter((z,j)=>j!=i).map(z=>z.h))));return[c,c.map(q=>[S(8,pt).splitTextToSize(q.o||' ',w),q.o]).map(([l,o])=>o?l:[])]};let[c,o]=mede();const alto=()=>Math.max(...o.map(l=>l.length))*3.6+3+Math.max(...c.map(q=>q.h));abre(alto());[c,o]=mede();
   const n=Math.max(...o.map(l=>l.length)),Y=y+3+n*3.6,yf=Y+Math.max(...c.map(q=>q.h));c.forEach((q,i)=>{const X=L+i*93;S(10.5,AZUL,1).text(q.t,X,y);S(8,pt);o[i].forEach((t,j)=>d.text(t,X,y+4.2+j*3.6));q.d(X,w,Y)});if(p.length>1)divide(y-3,yf);acaba(yf,8.5)}
  if(a.rank){abre(12+lin*Math.min(a.rank.length+1,5));S(10.5,AZUL,1).text('Ranking de Congregações',L,y);S(8,pt).text('Média por ensaio, da maior para a menor em músicos.',L,y+4.2);const v=a.rank.some(z=>z[5]!=null);acaba(tab(y+6,['Congregação','Ensaios','Músicos','Organistas','Total',...(v?['Visitantes']:[])],a.rank.map(([n,...z],i)=>[`${i+1}. ${lim(n)}`,...z.slice(0,v?5:4).map(num)]),v?5:4,22),9)}}
 if(x.sem.length){ini(14);acaba(lista('Sem Ensaios no Período',x.sem,L,3,59.3,11),9)}
 reg.pags=pag();return{f,reg}}
// primeiro mede: acha o menor numero de paginas e o maior k que ainda cabe nele. Depois estica cada pagina que sobrou, e o resto vira espaco entre os trechos
function fazPDFP(x){if(x.orq)return self.fazPDFO(x);const mede=(k,plano)=>desenhaP(x,k,plano,1).reg,busca=(lo,hi,cabe)=>{if(cabe(hi))return hi;for(let i=0;i<5;i++){const m=(lo+hi)/2;if(cabe(m))lo=m;else hi=m}return lo};
 const n=mede(.86).pags,k=busca(.86,1.9,k=>mede(k).pags==n);let r=mede(k);const bl=r.bl,ks={},extra={};for(let p=1;p<=n;p++)ks[p]=k;
 for(let p=1;p<=n;p++)if(bl.includes(p)&&FIMP-r.fim[p]>8)ks[p]=busca(k,1.9,v=>{const q=mede(k,{bl,extra:{},k:{...ks,[p]:v}});return q.pags==n&&!q.cr[p]&&q.fim[p]<=FIMP&&q.bl.every((z,i)=>z==bl[i])});
 r=mede(k,{bl,extra:{},k:ks});for(let p=1;p<=n;p++)extra[p]=r.n[p]>1?Math.max(0,Math.min(14,(FIMP-.5-r.fim[p])/(r.n[p]-1))):0;
 return desenhaP(x,k,{bl,extra,k:ks}).f.fim()}
limpaP();aba('n');
