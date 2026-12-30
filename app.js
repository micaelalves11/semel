'use strict';
/* SEMEL: Sistema Estatístico Musical de Ensaios Locais */
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const FAM=[
 {n:'Cordas',c:'#1F6FC4',g:[['Violino'],['Viola'],['Violoncelo']]},
 {n:'Madeiras',c:'#038B59',g:[['Flauta Transversal'],['Oboé'],["Oboé D'amore"],['Corne Inglês'],['Fagote'],['Clarinete'],['Clarinete Alto'],['Clarinete Baixo'],['Sax Soprano'],['Sax Alto'],['Sax Tenor'],['Sax Barítono']]},
 {n:'Metais',c:'#E07B00',g:[['Cornet','Trompete'],['Flugelhorn','Trompa'],['Trombone','Trombonito'],['Barítono','Euphonio'],['Tuba']]},
 {n:'Outros',c:'#7B4FD6',g:[['Outros']],sem:1}];
const INST=FAM.flatMap(f=>f.g.flat()), CAMPOS=[...INST,'Organistas'];
// nome de cada instrumento na planilha, na mesma ordem de INST
const IDS='violino viola violoncelo flauta oboe oboedamore coneingles fagote clarinete clarinetealto clarinetebaixo saxofonesoprano saxofonealto saxofonetenor saxofonebaritono cornet trompete flugelhorn trompa trombone trombonito baritono eufonio tuba outros'.split(' ');
const soma=a=>a.reduce((x,y)=>x+y,0);
let IG=[],REG=[]; // congregacoes [nome, setor, regional] e ensaios que este usuario pode ver
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const br=d=>d.split('-').reverse().join('/');
const hoje=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const PT='<i class="pt"></i>', OK='<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
let ed=null,tp='Ensaio Local',usuario='',nome='',q={},cg='',atual=null,F={};
const store={get(k){try{return localStorage.getItem('semel-'+k)}catch{}},set(k,v){try{localStorage.setItem('semel-'+k,v)}catch{}}};
const root=document.documentElement;root.dataset.tema=store.get('tema')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const rotT=()=>$('tt2').textContent=root.dataset.tema=='dark'?'Tema Claro':'Tema Escuro';rotT();
$('tema').onclick=()=>{store.set('tema',root.dataset.tema=root.dataset.tema=='dark'?'light':'dark');rotT()};
/* abrir e fechar com transicao suave */
const tm={},calmo=matchMedia('(prefers-reduced-motion:reduce)');
function mostraD(x){clearTimeout(tm[x]);$(x).classList.remove('sai');if(!$(x).open){$(x).showModal();$(x).focus()}}
function fecha(x){const d=$(x);if(!d.open)return;d.classList.add('sai');clearTimeout(tm[x]);tm[x]=setTimeout(()=>{d.close();d.classList.remove('sai')},calmo.matches?0:220)}
$('bm').onclick=()=>{$('quem').textContent=nome||usuario;$('mail').textContent=nome?usuario:'';mostraD('mn')};$('fm').onclick=()=>fecha('mn');

/* conexao com a planilha */
class Falha extends Error{constructor(m,codigo){super(m);this.codigo=codigo}}
async function chama(acao,dados={}){
 if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(window.SEMEL_API||''))throw new Falha('Falta colar o endereço do Apps Script no arquivo config.js.');
 let r;const corta=new AbortController,t=setTimeout(()=>corta.abort(),60000);
 // sem cabecalho de JSON de proposito: assim o navegador nao faz a consulta previa que o Apps Script recusa
 try{r=await(await fetch(window.SEMEL_API,{method:'POST',body:JSON.stringify({acao,token:store.get('token')||'',...dados}),signal:corta.signal})).json()}
 catch{throw new Falha('Sem conexão com a planilha. Confira a internet e tente de novo.','rede')}finally{clearTimeout(t)}
 if(!r.ok)throw new Falha(r.mensagem,r.codigo);return r}
function deServidor(x){const q={Organistas:x.organistas},ideal={};INST.forEach((n,i)=>q[n]=x.real[IDS[i]]||0);
 for(const f of FAM)for(const g of f.g)ideal[g[0]]=f.sem?0:x.ideal[IDS[INST.indexOf(g[0])]];
 return{id:[x.igreja,x.data,x.tipo].join('|'),ig:IG.find(i=>i[0]==x.igreja)||[x.igreja,'',''],data:x.data,tipo:x.tipo,enc:x.encarregados,obs:x.obs,q,ideal,mus:x.musicos,org:x.organistas,geral:x.geral,aba:x.aba,linha:x.linha}}
const ordena=l=>l.sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:a.ig[0].localeCompare(b.ig[0],'pt-BR'));
let lidoEm=0,versao=0;
// os ensaios lidos ficam guardados no aparelho: os relatorios abrem na hora e funcionam sem internet
const guardaReg=()=>store.set('reg',JSON.stringify(REG.slice(0,400)));
function recebe(r){IG=r.igrejas;usuario=r.usuario;if(r.ensaios){REG=ordena(r.ensaios.map(deServidor));lidoEm=Date.now();guardaReg()}nome=r.nome||'';store.set('nome',nome);store.set('usuario',usuario);store.set('igrejas',JSON.stringify(IG))}
let lendo=-1;
async function atualiza(){const v=versao;if(lendo==v)return;lendo=v;try{const r=await chama('dados');if(v!=versao||$('app').hidden)return;recebe(r);if(cg?!IG.some(i=>i[0]==cg):IG.length==1)poeCg(IG.length==1?IG[0][0]:'');if(!$('hist').hidden)hist()}catch(e){if(v!=versao)return;if(e.codigo=='sessao')sai(e.message);else if(!$('hist').hidden){if(!REG.length)$('resumo').textContent=e.message;else avisa(e.message)}}finally{if(lendo==v)lendo=-1}}
let tav;function avisa(t){let a=$('av');if(!a){a=document.createElement('div');a.id='av';a.setAttribute('role','status');document.body.append(a)}a.textContent=t;a.hidden=false;clearTimeout(tav);tav=setTimeout(()=>a.hidden=true,5000)}

/* login */
$('fl').onsubmit=async e=>{e.preventDefault();const u=$('u').value.trim(),s=$('s').value;$('el').hidden=true;
 if(!u||!s){$('el').textContent='Preencha o usuário e a senha.';$('el').hidden=false;return}
 $('be').disabled=true;$('be').textContent='Entrando...';
 try{const r=await chama('entrar',{usuario:u,senha:s,rapido:true});store.set('token',r.token);recebe(r);$('s').value='';entra();if(!r.ensaios)atualiza()}
 catch(x){$('el').textContent=x.message;$('el').hidden=false}
 $('be').disabled=false;$('be').textContent='Entrar'};
function entra(v='novo'){$('login').hidden=true;$('app').hidden=false;F={};novo();ve(v)}
function sai(m){versao++;for(const k of['token','igrejas','nome','reg'])store.set(k,'');for(const x of['mn','sh','dlg'])fecha(x);IG=[];REG=[];lidoEm=0;$('app').hidden=true;$('login').hidden=false;$('u').value=usuario;$('el').textContent=m||'';$('el').hidden=!m;scrollTo(0,0)}
$('sair').onclick=()=>sai();
document.querySelector('nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b){fecha('mn');if(ed||!$('feito').hidden)novo();ve(b.dataset.v)}};
function ve(v){$('novo').hidden=v!='novo';$('hist').hidden=v!='hist';$('barra').hidden=v!='novo'||!$('feito').hidden;document.querySelectorAll('nav button').forEach(b=>b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v=='hist'){hist();if(Date.now()-lidoEm>30000)atualiza()}scrollTo(0,0)}

/* congregacao */
function poeCg(n){cg=n;$('cn').textContent=n||'Selecionar'}
$('cong').onclick=()=>{const l=IG;
 $('sc').innerHTML=`<div class="sh"><h2>Congregação</h2><button class="t" id="cx">Cancelar</button></div>${l.length>7?'<input id="cb" placeholder="Buscar" aria-label="Buscar congregação">':''}${l.map(i=>`<button class="op" data-c="${esc(i[0])}" aria-pressed="${cg==i[0]}"><span>${esc(i[0])}<small>${esc(i[1])}, ${esc(i[2])}</small></span>${OK}</button>`).join('')}`;
 $('cx').onclick=()=>fecha('sh');if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('.op').forEach(o=>o.hidden=!o.dataset.c.toLowerCase().includes(e.target.value.toLowerCase()));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{poeCg(o.dataset.c);guarda();$('erro').hidden=true;fecha('sh')});mostraD('sh')};

/* formulario */
$('campos').innerHTML=[...FAM,{n:'Organistas',c:'#C2185B',g:[['Organistas']]}].map((f,k)=>`<section class="fam" style="--c:${f.c}"><h2>${f.n}<b id="f${k}">0</b></h2><div class="lista">${f.g.flat().map(n=>{const i=CAMPOS.indexOf(n);return`<div class="inst"><label for="n${i}">${n=='Organistas'?'Total de Organistas':n=='Outros'?'Outros Instrumentos':n}</label><input id="n${i}" data-i="${i}" inputmode="numeric" maxlength="3" autocomplete="off"></div>`}).join('')}</div></section>`).join('');
function por(i,v){v=String(v).replace(/\D/g,'').slice(0,3);v===''?delete q[CAMPOS[i]]:q[CAMPOS[i]]=+v;$('n'+i).value=v;const m=soma(INST.map(n=>q[n]||0)),o=q.Organistas||0;$('tt').innerHTML=`<span>${m} Músicos</span>${PT}<span>${o} Organistas</span>`;[...FAM.map(f=>f.g.flat()),['Organistas']].forEach((g,k)=>$('f'+k).textContent=soma(g.map(n=>q[n]||0)))}
$('campos').oninput=e=>por(e.target.dataset.i,e.target.value);
$('fe').onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.i){e.preventDefault();($('n'+(+e.target.dataset.i+1))||$('enc')).focus()}};
function poeTp(t){tp=t;$('tipo').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==t))}
$('tipo').onclick=e=>{if(e.target.dataset.t){poeTp(e.target.dataset.t);guarda()}};
function edita(r){fecha('dlg');limpa();ed=r;poeTudo({cg:r.ig[0],q:r.q,en:r.enc,o:r.obs,d:r.data,tp:r.tipo});volta();$('tf').textContent='Editar Ensaio';$('bc').hidden=false;ve('novo')}
/* rascunho: guardado neste aparelho a cada alteracao, um por usuario (e um por ensaio em edicao) */
const chave=()=>'rasc-'+usuario+'-'+(ed?ed.id:'novo'),solta=()=>{store.set(chave(),'');$('ra').hidden=true};
function guarda(){const x={cg,q,tp,en:$('enc').value,o:$('obs').value,d:$('data').value};store.set(chave(),ed||cg||Object.keys(q).length||x.en||x.o||x.d&&x.d!=hoje()?JSON.stringify(x):'')}
function poeTudo(x){poeCg(IG.some(i=>i[0]==x.cg)?x.cg:'');CAMPOS.forEach((n,i)=>por(i,x.q[n]??''));$('enc').value=x.en||'';$('obs').value=x.o||'';$('data').value=x.d||hoje();poeTp(x.tp||'Ensaio Local')}
function volta(){try{const x=JSON.parse(store.get(chave())||'null');if(x){poeTudo(x);$('ra').hidden=false}}catch{}}
// app deixado aberto de um dia para o outro: formulario ainda vazio passa para a data de hoje
document.addEventListener('visibilitychange',()=>{if(!document.hidden){$('data').max=hoje();if(usuario&&!ed&&!store.get(chave()))$('data').value=hoje()}});
const novo=()=>{limpa();volta()};
$('fe').addEventListener('input',guarda);
$('rd').onclick=()=>{solta();const r=ed;limpa();if(r)edita(r)};
$('bc').onclick=()=>{solta();novo();ve('hist')};
function limpa(){ed=null;$('ra').hidden=true;poeTp('Ensaio Local');$('tf').textContent='Registrar Ensaio';$('bc').hidden=true;q={};CAMPOS.forEach((_,i)=>por(i,''));$('obs').value='';$('enc').value='';$('data').value=$('data').max=hoje();const l=IG;poeCg(l.length==1?l[0][0]:'');$('erro').hidden=true;$('feito').hidden=true;$('fe').hidden=false;$('barra').hidden=false}
const erra=t=>{$('erro').textContent=t;$('erro').hidden=false;$('erro').scrollIntoView({block:'center'})};
function trava(x){$('fe').inert=x;$('bs').disabled=$('bc').disabled=$('bm').disabled=x;$('bs').textContent=x?'Salvando...':'Salvar'}
$('fe').onsubmit=e=>{e.preventDefault();if($('bs').disabled)return;const i=IG.find(x=>x[0]==cg),d=$('data').value;
 const m=!i?['Selecione a congregação.','cong']:!soma(CAMPOS.map(n=>q[n]||0))?['Preencha a quantidade de pelo menos um instrumento.','n0']:!$('enc').value.trim()?['Informe quem regeu o ensaio.','enc']:q.Outros&&!$('obs').value.trim()?['Você registrou instrumentos em Outros. Escreva nas observações quais são.','obs']:!d?['Informe a data do ensaio.','data']:d>hoje()?['A data do ensaio não pode ser futura.','data']:REG.some(r=>r.id!=ed?.id&&r.ig[0]==i[0]&&r.data==d&&r.tipo==tp)?[`Já existe um ${tp} desta congregação nesta data.`,'data']:0;
 if(m){erra(m[0]);$(m[1]).focus({preventScroll:m[1]!='n0'&&m[1]!='cong'});return}$('erro').hidden=true;resumo(i,d)};
function resumo(i,d){const m=soma(INST.map(n=>q[n]||0)),o=q.Organistas||0;
 $('sc').innerHTML=`<div class="sh"><h2>${ed?'Confirmar Alterações':'Confirmar Envio'}</h2></div><dl class="res">${[['Congregação',i[0]],['Data do Ensaio',ext(d)],['Serviço',tp],['Encarregados',$('enc').value.trim()],['Músicos',m],['Organistas',o],['Total Geral',m+o]].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><button class="p vd" id="ok">Confirmar e Enviar</button><button class="t cheio" id="rev">Voltar e Revisar</button>`;
 $('rev').onclick=()=>fecha('sh');$('ok').onclick=()=>{fecha('sh');envia(i,d)};mostraD('sh')}
async function envia(i,d){if($('bs').disabled)return;
 const era=ed,v=versao,real={};INST.forEach((n,k)=>real[IDS[k]]=q[n]||0);
 trava(true);let r;
 try{r=deServidor((await chama('salvar',{ensaio:{igreja:i[0],data:d,tipo:tp,real,organistas:q.Organistas||0,encarregados:$('enc').value.trim(),obs:$('obs').value.trim()},original:era?{igreja:era.ig[0],data:era.data,tipo:era.tipo,aba:era.aba,linha:era.linha}:null})).ensaio)}
 catch(x){trava(false);if(v!=versao)return;if(x.codigo=='sessao')return sai(x.message+' O que você preencheu está guardado no rascunho.');erra(x.codigo=='rede'?x.message+' O que você preencheu está guardado neste aparelho.':x.message);return}
 trava(false);if(v!=versao)return;versao++;solta();ed=null;REG=ordena([r,...REG.filter(x=>x.id!=era?.id&&x.id!=r.id)]);guardaReg();
 $('feito').innerHTML=`${OK}<h1>${era?'Ensaio Atualizado':'Ensaio Registrado'}</h1><p class="meta"><span>${esc(i[0])}</span>${PT}<span>${br(d)}</span></p><button class="p" id="fv">Ver Relatório</button><button class="t" id="fn">Registrar Outro</button>`;
 $('feito').hidden=false;$('fe').hidden=true;$('barra').hidden=true;$('fv').onclick=()=>abre(r);$('fn').onclick=()=>{novo();scrollTo(0,0)};scrollTo(0,0)}

/* historico e filtros */
const CH=[['ano','Ano',r=>r.data.slice(0,4)],['mes','Mês',r=>r.data.slice(5,7)],['data','Data'],['dia','Dia da Semana',r=>new Date(r.data+'T12:00').getDay()+''],['tip','Serviço',r=>r.tipo],['reg','Regional',r=>r.ig[2]],['set','Setor',r=>r.ig[1]],['igr','Congregação',r=>r.ig[0]]];
const DS=['Domingo','Segunda-Feira','Terça-Feira','Quarta-Feira','Quinta-Feira','Sexta-Feira','Sábado'],rot=(k,v)=>k=='mes'?MES[v-1]:k=='dia'?DS[v]:v,TOD={data:'Todas as Datas',reg:'Todas',igr:'Todas'};
const meus=()=>REG,passa=(r,fora)=>CH.every(([k,,g])=>k==fora||(k=='data'?(!F.de||r.data>=F.de)&&(!F.ate||r.data<=F.ate):!F[k]?.length||F[k].includes(g(r))));
// cada filtro so oferece o que existe nos ensaios do usuario, dado o que ja foi filtrado nos outros
const ops=k=>{const g=CH.find(c=>c[0]==k)[2]||(r=>r.data);return[...new Set(meus().filter(r=>passa(r,k)).map(g).concat(F[k]||[]))].sort()},visiveis=()=>CH.filter(([k])=>val(k)||ops(k).length>1);
const val=k=>k=='data'?(F.de||F.ate?[F.de&&'de '+br(F.de),F.ate&&'até '+br(F.ate)].filter(Boolean).join(' '):''):(F[k]||[]).map(v=>rot(k,v)).join(', ');
function hist(){const l=meus().filter(r=>passa(r)),n=CH.filter(([k])=>val(k)).length;
 $('bf').innerHTML='<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4"/></svg>Filtros'+(n?`<b>${n}</b>`:'');
 $('resumo').textContent=l.length?l.length+(l.length>1?' Ensaios':' Ensaio'):!lidoEm?'Carregando...':n?'Nenhum ensaio encontrado com esses filtros.':'Nenhum ensaio registrado ainda.';
 $('regs').innerHTML=l.map(r=>{const k=REG.indexOf(r);return`<article class="reg"><button class="ver" data-r="${k}"><h3>${esc(r.ig[0])}</h3><span class="meta"><span>${br(r.data)}</span>${PT}<span>${r.geral} Músicos e Organistas</span></span><span class="tags"><span class="tag">${esc(r.ig[1])}</span><span class="tag az">${esc(r.ig[2])}</span></span></button><button class="o vb" data-r="${k}" aria-label="Ver ensaio de ${br(r.data)}"><svg class="ic" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>Ver</button></article>`}).join('')}
$('regs').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;abre(REG[b.dataset.r])};
const mostra=()=>{const n=meus().filter(r=>passa(r)).length;return n==1?'Mostrar 1 Resultado':`Mostrar ${n} Resultados`};
function filtros(){$('sc').innerHTML=`<div class="sh"><h2>Filtros</h2><button class="t" id="lt">Limpar Tudo</button></div>${visiveis().map(([k,t])=>`<div class="fi"><div><h3>${t}</h3><p>${esc(val(k)||TOD[k]||'Todos')}</p></div><button class="o" id="fs-${k}" data-k="${k}" aria-label="Selecionar ${t}">Selecionar</button></div>`).join('')}<button class="p" id="ms">${mostra()}</button>`;
 $('lt').onclick=()=>{F={};hist();filtros()};$('ms').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>opcoes(b.dataset.k))}
function opcoes(k){const[,t,g]=CH.find(c=>c[0]==k),o=g?ops(k):[];if(k=='ano')o.reverse();
 $('sc').innerHTML=`<div class="sh"><button class="ico" id="vt" aria-label="Voltar" style="margin-left:-12px"><svg class="ic" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg></button><h2>${t}</h2><button class="t" id="lt">Limpar</button></div>${g?o.map(v=>`<button class="op" data-o="${esc(v)}" aria-pressed="${!!F[k]?.includes(v)}">${esc(rot(k,v))}${OK}</button>`).join(''):`<div class="duas"><label><span>De</span><input type="date" id="de" value="${F.de||''}"></label><label><span>Até</span><input type="date" id="ate" value="${F.ate||''}"></label></div>`}<button class="p" id="ap">Aplicar</button>`;
 $('vt').onclick=$('ap').onclick=filtros;$('lt').onclick=()=>{g?delete F[k]:(delete F.de,delete F.ate);hist();opcoes(k)};
 if(!g)for(const x of['de','ate'])$(x).onchange=e=>{F[x]=e.target.value;hist()};
 $('sc').querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const v=b.dataset.o,a=F[k]||[];F[k]=a.includes(v)?a.filter(x=>x!=v):[...a,v];b.setAttribute('aria-pressed',F[k].includes(v));hist()})}
$('bf').onclick=()=>{filtros();mostraD('sh')};

root.style.setProperty('--ccb',`url(${CCB})`);
/* relatorio: cor fica no real. vermelho = real mais de 5% acima do ideal; laranja = mais de 5% abaixo; verde = entre os dois */
const sit=(real,id)=>id==null?'':real>id*1.05+1e-9?'acima':real<id*.95-1e-9?'abaixo':'ok';
const pc=(a,b)=>b?Math.round(a/b*100)+'%':'0%', LEG=[['acima','Acima do Ideal'],['abaixo','Abaixo do Ideal'],['ok','Dentro do Ideal (Até 5%)']];
const num=x=>x==null?'-':String(x).replace('.',',');
const ext=d=>`${+d.slice(8)} de ${MES[d.slice(5,7)-1]} de ${d.slice(0,4)}`;
const info=r=>[['Setor',r.ig[1]],['Regional',r.ig[2]],['Data',ext(r.data)],['Serviço',r.tipo],['Total de Músicos',r.mus],['Total de Organistas',r.org],['Total Geral',r.geral],['Regência',r.enc]];
root.style.setProperty('--ccb',`url(${CCB})`);
const naipe=(f,r)=>soma(f.g.flat().map(n=>r.q[n]||0));
function abre(r){atual=r;
 $('rel').innerHTML=`<div class="cab2"><i></i><div><h3>${esc(r.ig[0])}</h3><p class="m2">Relatório de ${r.tipo}</p></div></div><dl>${info(r).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><table><thead><tr><th>Instrumento</th><th class="n">Real</th><th class="n">Ideal</th></tr></thead><tbody>${FAM.map(f=>`<tr class="f" style="--c:${f.c}"><td>${f.n} <span>${pc(naipe(f,r),r.mus)}</span></td><td class="n">${naipe(f,r)}</td><td></td></tr>`+f.g.map(g=>{const s=soma(g.map(n=>r.q[n]||0)),id=r.ideal[g[0]];return g.map((n,j)=>`<tr><td>${n}</td><td class="n"><span class="id ${sit(s,id)}">${r.q[n]||0}</span></td>${j?'':`<td class="n" rowspan="${g.length}"><span class="idl">${num(id)}</span></td>`}</tr>`).join('')}).join('')).join('')}</tbody></table><div class="leg">${LEG.map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div><section class="obs"><h3><svg class="ic" viewBox="0 0 24 24"><path d="M5 4h14v12l-4 4H5zM15 20v-4h4M8.5 9h7M8.5 12.5h4"/></svg>Observações</h3><p>${esc(r.obs||'Nenhuma observação registrada.')}</p></section>`;
 mostraD('dlg');$('dlg').scrollTop=0}
$('fechar').onclick=()=>fecha('dlg');for(const x of['dlg','sh','mn'])$(x).onclick=e=>{if(e.target==$(x))fecha(x)};
$('bed').onclick=()=>edita(atual);
$('bpdf').onclick=()=>pdf(atual);
function fazPDF(r){const d=new jspdf.jsPDF({unit:'mm',format:'a4'}),L=16,W=178,azul=[3,61,96],lim=t=>String(t).replace(/[^\n\x20-\xff]/g,'');
 const S=(t,c,b)=>d.setFont('helvetica',b?'bold':'normal').setFontSize(t).setTextColor(...c),pt=[0,0,0];
 d.setProperties({title:'Relatório de ensaio SEMEL'});d.addImage(CCB,'PNG',L,11,15,15*CCBR,'ccb','SLOW');S(15,azul,1).text(d.splitTextToSize(lim(r.ig[0]),118)[0],36,17);S(11,pt).text('Relatório de '+r.tipo,36,22.5);S(11,azul,1).text('SEMEL',194,17,{align:'right'});d.setDrawColor(212,217,226).setLineWidth(.3).line(L,29.5,194,29.5);
 let ex=0;info(r).forEach(([a,b],i)=>{const x=L+[0,42,84,136][i%4],y=37+(i/4|0)*11.5;S(8,azul).text(a,x,y);const t=S(10,pt,1).splitTextToSize(lim(b),[40,40,50,42][i%4]);d.text(t,x,y+4.6);ex=Math.max(ex,(t.length-1)*(i>3?1:0))});
 const cor={acima:[202,52,56],abaixo:[224,123,0],ok:[3,139,89]},body=[];
 for(const f of FAM){const st={fontStyle:'bold',textColor:azul,fillColor:[242,244,247]};body.push([{content:`${f.n} (${pc(naipe(f,r),r.mus)})`,styles:st},{content:naipe(f,r),styles:st},{content:'',styles:st}]);
  for(const g of f.g){const s=soma(g.map(n=>r.q[n]||0)),id=r.ideal[g[0]];g.forEach((n,j)=>{const c=sit(s,id),row=[n,{content:r.q[n]||0,styles:{textColor:cor[c]||0,fontStyle:'bold'}}];if(!j)row.push({content:num(id),rowSpan:g.length,styles:{textColor:cor.ok,fontStyle:'bold'}});body.push(row)})}}
 d.autoTable({startY:58+ex*4.2,margin:{left:L,right:L,bottom:16},theme:'plain',head:[['Instrumento','Real','Ideal']],body,styles:{fontSize:9,cellPadding:{vertical:1.02,horizontal:2.5},lineColor:[212,217,226],lineWidth:{bottom:.2},textColor:0,valign:'middle'},headStyles:{textColor:azul},columnStyles:{1:{cellWidth:28,halign:'center'},2:{cellWidth:28,halign:'center'}},rowPageBreak:'avoid',
  didParseCell:c=>{if(c.section=='head'&&c.column.index)c.cell.styles.halign='center'}});
 let y=d.lastAutoTable.finalY+6;S(8.5,pt);LEG.forEach(([c,t],i)=>{d.setFillColor(...cor[c]);d.roundedRect(L+i*42,y-2.4,2.8,2.8,.6,.6,'F');d.text(t,L+4.4+i*42,y)});
 y+=6;let o=S(9,pt).splitTextToSize(lim(r.obs||'Nenhuma observação registrada.'),W-10);if(y+20>283){d.addPage();y=16}
 for(let p=0;o.length;p++){const k=Math.max(1,Math.floor((283-y-13)/4.4)),l=o.slice(0,k);o=o.slice(k);d.setFillColor(233,245,251);d.roundedRect(L,y,W,11.5+l.length*4.4,1.8,1.8,'F');S(9,azul,1).text(p?'Observações (Continuação)':'Observações',L+5,y+6.3);S(9,pt);l.forEach((t,i)=>d.text(t,L+5,y+11.6+i*4.4));if(o.length){d.addPage();y=16}}
 const n=d.getNumberOfPages(),ag=new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});for(let i=1;i<=n;i++){d.setPage(i);S(8,azul).text('SEMEL. Gerado em '+ag,L,291);d.text(`Página ${i} de ${n}`,194,291,{align:'right'})}
 return d}
// o gerador de PDF e pesado: carrega depois que a tela ja abriu
let libs;const carregaPDF=()=>libs??=['vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js'].reduce((p,u)=>p.then(()=>new Promise((ok,nao)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=nao;document.head.append(s)})),Promise.resolve()).catch(e=>{libs=null;throw e});
setTimeout(()=>carregaPDF().catch(()=>{}),1500);
// antes de gerar: o nome ja vem pronto, e da para trocar
const limpo=t=>t.replace(/[\\/:*?"<>|\n]/g,' ').replace(/\s+/g,' ').replace(/\.pdf\s*$/i,'').trim();
function pdf(r){const padrao=limpo(`${r.tipo} - ${r.ig[0]} - ${br(r.data).replace(/\//g,'-')}`);
 $('sc').innerHTML=`<div class="sh"><h2>Gerar PDF</h2><button class="t" id="cx">Cancelar</button></div><p class="dica">Gere direto ou edite o nome antes.</p><label for="np"><span>Nome do Arquivo</span></label><textarea id="np" rows="2" maxlength="120" enterkeyhint="done">${esc(padrao)}</textarea><button class="p vm" id="gp">Gerar PDF</button>`;
 const gera=async()=>{const n=(limpo($('np').value)||padrao)+'.pdf';$('gp').disabled=true;try{await carregaPDF();entrega(fazPDF(r),n)}catch(e){console.error(e);avisa('Não foi possível gerar o PDF. Tente de novo.')}fecha('sh')};
 $('cx').onclick=()=>fecha('sh');$('gp').onclick=gera;$('np').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}};mostraD('sh')}
// no celular abre o painel de compartilhar (salvar, WhatsApp, imprimir); no computador baixa o arquivo
async function entrega(doc,n){const arq=new File([doc.output('blob')],n,{type:'application/pdf'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[arq]})){try{await navigator.share({files:[arq]})}catch(e){if(e.name!='AbortError')doc.save(n)}}else doc.save(n)}

/* instalar como app */
let convite;addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e;$('inst').hidden=false});
$('inst').onclick=async()=>{fecha('mn');convite?.prompt();convite=null;$('inst').hidden=true};
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

/* abertura: quem ja entrou volta direto, mesmo sem internet, e os dados sao atualizados em seguida */
if(store.get('token')){try{IG=JSON.parse(store.get('igrejas')||'[]');REG=JSON.parse(store.get('reg')||'[]')}catch{}usuario=store.get('usuario')||'';nome=store.get('nome')||'';entra();atualiza()}
else $('u').value=store.get('usuario')||'';
