'use strict';
/* Relatório personalizado: números gerais dos ensaios de um período. Tudo é opcional. */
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
function limpaP(){P={tit:'',de:'',ate:'',reg:[],set:[],igr:[],tip:[]};for(const k of['tit','de','ate'])$('p-'+k).value='';$('p-erro').hidden=true}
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
const cfgP=()=>({tit:P.tit,de:P.de,ate:P.ate,reg:[...P.reg],set:[...P.set],igr:[...P.igr],tip:[...P.tip]}),igual=c=>JSON.stringify([c.tit,c.de,c.ate,...['reg','set','igr','tip'].map(k=>[...c[k]].sort())]),
 guardaSal=()=>{SAL.sort((a,b)=>b.em-a.em);store.set('sal',JSON.stringify(SAL));listaSalvos()};
const jaSalvo=c=>SAL.some(x=>igual(x.c)==igual(c));
function pintaSalvar(){const s=jaSalvo(atual.cfg);$('bsal').textContent=s?'Salvo':'Salvar';$('bsal').disabled=s}
$('bsal').onclick=()=>{guardaP(atual.cfg);pintaSalvar();avisa('Relatório salvo. Ele está na aba Salvos.')};
function guardaP(c){const ja=SAL.find(x=>igual(x.c)==igual(c)),x=ja||{id:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10),c};x.em=Date.now();x.novo=1;if(!ja)SAL.push(x);guardaSal();enviaSalvos()}
let enviando=false;
async function enviaSalvos(){if(enviando)return;enviando=true;try{for(const x of SAL.filter(x=>x.novo)){const em=x.em;await chama('guardar',{item:{id:x.id,em,c:x.c}});const y=SAL.find(z=>z.id==x.id);if(y&&y.em==em){delete y.novo;store.set('sal',JSON.stringify(SAL))}}}catch{/* sem internet: tenta de novo na proxima leitura */}enviando=false}
function poeP(c){limpaP();Object.assign(P,JSON.parse(JSON.stringify(c)));for(const k of['tit','de','ate'])$('p-'+k).value=P[k]||''}
function editaP(x){fecha('dlg');poeP(x.cfg);aba('n');telaP();scrollTo(0,0)}
// quem gerou: mostra as escolhas em uma linha curta
const descP=c=>[c.igr.length?c.igr.length>2?pl(c.igr.length,'Congregação','Congregações'):c.igr.map(ccb).join(', '):c.set.length?c.set.map(s=>rot2('Setor',s)).join(', '):c.reg.length?c.reg.map(r=>rot2('Regional',r)).join(', '):'Todas as Congregações',c.tip.join(', ')].filter(Boolean).join(', '),
 perP=c=>c.de&&c.ate?`${br(c.de)} a ${br(c.ate)}`:c.de?`Desde ${br(c.de)}`:c.ate?`Até ${br(c.ate)}`:'Todo o Período';
function aba(a){for(const[k,b,s]of[['n','pa-n','p-novo'],['s','pa-s','p-salvos']]){$(b).setAttribute('aria-selected',a==k);$(s).hidden=a!=k}document.querySelector('.barp').hidden=a!='n'}
$('pa-n').onclick=()=>aba('n');$('pa-s').onclick=()=>aba('s');
function listaSalvos(){$('pa-s').innerHTML='Salvos'+(SAL.length?` <b>${SAL.length}</b>`:'');
 $('ps-lista').innerHTML=SAL.length?SAL.map(x=>`<article class="reg"><button type="button" class="ver" data-v="${esc(x.id)}"><h3>${esc(x.c.tit||'Relatório Geral de Ensaios')}</h3><span class="loc">${esc(descP(x.c))}</span><span class="loc">${perP(x.c)}</span><span class="loc ger">Salvo em ${new Date(x.em).toLocaleDateString('pt-BR')}</span></button><button type="button" class="o vb" data-v="${esc(x.id)}">${OLHO}Ver</button><button type="button" class="ico tira" data-x="${esc(x.id)}" aria-label="Excluir ${esc(x.c.tit||'relatório salvo')}">${LATA}</button></article>`).join(''):'<p class="m2">Nenhum relatório salvo ainda. Ao gerar um relatório, toque em Salvar para ele ficar guardado aqui.</p>'}
$('ps-lista').onclick=e=>{const b=e.target.closest('[data-v],[data-x]');if(!b)return;const x=SAL.find(y=>y.id==(b.dataset.v||b.dataset.x));if(!x)return;
 if(b.dataset.v){poeP(x.c);const l=REG.filter(passaP);telaP();return l.length?abreP(montaP(l)):avisa('Nenhum ensaio encontrado com as escolhas deste relatório.')}
 $('sc').innerHTML=`<div class="sh"><h2>Excluir dos Salvos?</h2></div><p class="dica" style="font-size:15px"><b>${esc(x.c.tit||'Relatório Geral de Ensaios')}</b><br>Os ensaios não são apagados. Se precisar, é só gerar o relatório de novo.</p><button class="p vm" id="ax">Excluir</button><button class="t cheio" id="cx">Cancelar</button>`;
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
function montaP(l){const ds=l.map(r=>r.data).sort(),d0=P.de||ds[0],d9=P.ate||ds[ds.length-1],periodo=d0==d9?br(d0):`${br(d0)} a ${br(d9)}`,lg=lugarP(),com=new Set(l.map(gP('igr'))),[n,mu,or,ge]=medias(l),[,tm,to,tg]=totais(l),
  // o ano inteiro, mesmo que o periodo escolhido pegue so uma parte dele
  anos=[...new Set(l.map(r=>r.data.slice(0,4)))].sort().map(a=>{const x=REG.filter(r=>r.data.slice(0,4)==a&&noFil(r)&&r.tipo==l[0].tipo);return{a,linhas:porIgreja(x,totais),soma:totais(x)}}),
  sem=lg.alvo.filter(i=>!com.has(i[0])).map(i=>ccb(i[0])),tit=P.tit||'Relatório Geral de Ensaios';
 return{per:true,varios:new Set(l.map(r=>r.tipo)).size>1,cfg:cfgP(),tit,sub:`${lg.curto}, ${periodo}`,uma:lg.uma||com.size==1&&!sem.length,sem,anos,arquivo:`${tit} - ${lg.curto} - ${periodo.replace(/\//g,'-')}`,
  dados:[[lg.uma?'Congregação':'Congregações',lg.longo],['Período',periodo],['Serviço',TIPOS.filter(t=>l.some(r=>r.tipo==t)).join(', ')||l[0].tipo],['Quantidade de Ensaios',n]],
  numeros:[['Média de Músicos',num(mu)],['Média de Organistas',num(or)],['Média Geral',num(ge)],['Total de Músicos',tm],['Total de Organistas',to],['Total Geral',tg]],igrejas:porIgreja(l,medias),tipoM:porTipo(l,medias),tipoT:porTipo(l,totais),geral:[n,tm,to,tg]}}
$('p-form').onsubmit=e=>{e.preventDefault();const l=REG.filter(passaP),m=P.de&&P.ate&&P.de>P.ate?'A data inicial está depois da data final.':!l.length?'Nenhum ensaio encontrado. Mude as datas ou as escolhas.':'';
 $('p-erro').textContent=m;$('p-erro').hidden=!m;if(m){$('p-erro').scrollIntoView({block:'center'});return}abreP(montaP(l))};

/* na tela. Com mais de um servico, so as tabelas por tipo de ensaio; com um servico so, as por congregacao e o total do ano */
function abreP(x){atual=x;$('bsal').hidden=false;$('dlg').classList.add('dper');pintaSalvar();$('bed').hidden=false;const cel=v=>`<td class="n">${num(v)}</td>`,
  tab=(h,ls,s)=>`<table class="cp"><thead><tr><th>${h}</th><th class="n">Ensaios</th><th class="n">Músicos</th><th class="n">Organ.</th><th class="n">Total</th></tr></thead><tbody>${ls.map(([n,...v])=>`<tr><td>${esc(n)}</td>${v.map(cel).join('')}</tr>`).join('')}${s?`<tr class="f"><td>Total</td>${s.map(cel).join('')}</tr>`:''}</tbody></table>`,blo=(t,b,o='')=>`<section class="blo"><h3>${t}</h3>${o?`<p class="nota">${o}</p>`:''}${b}</section>`;
 $('rel').innerHTML=`<div class="cab2"><i></i><div><h3>${esc(x.tit)}</h3><p class="loc">${esc(x.sub)}</p></div></div><dl class="lg">${x.dados.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><dl class="tri">${x.numeros.map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`
 +(x.varios?blo('Médias por tipo de Ensaio',tab('Serviço',x.tipoM))+blo('Totais por tipo de Ensaio',tab('Serviço',x.tipoT,x.geral)):'')
 +(x.uma||x.varios?'':blo('Médias por Congregação',tab('Congregação',x.igrejas)))
 +(x.sem.length?`<p class="nota">Sem ensaios registrados no período: ${esc(x.sem.join(', '))}.</p>`:'')
 +(x.varios?'':x.uma?blo('Total do Ano',tab('Ano',x.anos.map(a=>[a.a,...a.soma]))):x.anos.map(a=>blo('Total do Ano de '+a.a,tab('Congregação',a.linhas,a.soma))).join(''));
 mostraD('dlg');$('dlg').scrollTop=0}

/* em PDF */
function fazPDFP(x){const f=folha(x.tit,x.sub),{d,L,S}=f,c={cellWidth:25,halign:'center'},cols={1:c,2:c,3:c,4:c};let y=f.dados([...x.dados.slice(1),...x.numeros],f.dados(x.dados.slice(0,1),37)+2)+5;
 const bloco=(t,o,h,ls,s)=>{if(y+34>281){d.addPage();y=20}S(11,AZUL,1).text(t,L,y);if(o){S(8.5,f.pt).text(o,L,y+=4.6)}y=f.tab(y+2.5,[h,'Ensaios','Músicos','Organistas','Total'],[...ls.map(([n,...v])=>[lim(n),...v.map(num)]),...(s?[['Total',...s].map(v=>({content:num(v),styles:FAIXA}))]:[])],cols,[1,2,3,4])+11};
 if(x.varios){bloco('Médias por tipo de Ensaio','','Serviço',x.tipoM);bloco('Totais por tipo de Ensaio','','Serviço',x.tipoT,x.geral)}
 if(!x.uma&&!x.varios)bloco('Médias por Congregação','','Congregação',x.igrejas);
 if(x.sem.length){S(8.5,f.pt);const t=d.splitTextToSize(lim('Sem ensaios registrados no período: '+x.sem.join(', ')+'.'),f.W);y-=5;d.text(t,L,y);y+=t.length*4+7}
 if(x.varios)return f.fim();
 if(x.uma)bloco('Total do Ano','','Ano',x.anos.map(a=>[a.a,...a.soma]));else x.anos.forEach(a=>bloco('Total do Ano de '+a.a,'','Congregação',a.linhas,a.soma));
 return f.fim()}
limpaP();aba('n');
