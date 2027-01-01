'use strict';
/* SEMEL: Sistema Estatístico Musical de Ensaios Locais */
const $=i=>document.getElementById(i), esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
const FAM=[
 {n:'Cordas',c:'#1F6FC4',g:[['Violino'],['Viola'],['Violoncelo']]},
 {n:'Madeiras',c:'#038B59',g:[['Flauta Transversal'],['Oboé'],["Oboé D'amore"],['Corne Inglês'],['Fagote'],['Clarinete'],['Clarinete Alto'],['Clarinete Baixo'],['Sax Soprano'],['Sax Alto'],['Sax Tenor'],['Sax Barítono']]},
 {n:'Metais',c:'#E07B00',g:[['Cornet','Trompete'],['Flugelhorn','Trompa'],['Trombone','Trombonito'],['Barítono','Eufônio'],['Tuba']]},
 {n:'Outros',c:'#7B4FD6',g:[['Outros']],sem:1}];
const INST=FAM.flatMap(f=>f.g.flat()), CAMPOS=[...INST,'Organistas'];
// nome de cada instrumento no sistema, na mesma ordem de INST
const IDS='violino viola violoncelo flauta oboe oboedamore coneingles fagote clarinete clarinetealto clarinetebaixo saxofonesoprano saxofonealto saxofonetenor saxofonebaritono cornet trompete flugelhorn trompa trombone trombonito baritono eufonio tuba outros'.split(' ');
const soma=a=>a.reduce((x,y)=>x+y,0);
let SAL=[],LIX=[],diasLix=30,INT=[]; // INT: setores e regionais que o usuario ve por inteiro
let ORQ=[]; // orquestra cadastrada de cada congregacao: cadastrada, real (frequentes), e candidatos
const poeOrq=l=>{ORQ=l;store.set('orq',JSON.stringify(l))};
let TCG=[]; // todas as congregacoes das regionais do usuario, para os ensaios conjuntos e a abrangencia
let IG=[],REG=[]; // congregacoes [nome, setor, regional] e ensaios que este usuario pode ver
const MES=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const br=d=>d.split('-').reverse().join('/');
const hoje=()=>{const d=new Date();return[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-')};
const PT='<i class="pt"></i>', OK='<svg class="ic" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
let ed=null,tp='Ensaio Local',usuario='',nome='',q={},cg='',atual=null,F={};
const store={get(k){try{return localStorage.getItem('semel-'+k)}catch{}},set(k,v){try{localStorage.setItem('semel-'+k,v)}catch{}}};
const root=document.documentElement;root.dataset.tema=store.get('tema')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');
const rotT=()=>$('tt2').textContent=root.dataset.tema=='dark'?'Tema Claro':'Tema Escuro';rotT();
$('tema').onclick=()=>{store.set('tema',root.dataset.tema=root.dataset.tema=='dark'?'light':'dark');rotT();if(!$('pref').hidden)telaPref()};
/* abrir e fechar com transicao suave */
const tm={},calmo=matchMedia('(prefers-reduced-motion:reduce)');
function mostraD(x){clearTimeout(tm[x]);$(x).classList.remove('sai');if(!$(x).open){$(x).showModal();$(x).focus()}}
function fecha(x){const d=$(x);if(!d.open)return;d.classList.add('sai');clearTimeout(tm[x]);tm[x]=setTimeout(()=>{d.close();d.classList.remove('sai')},calmo.matches?0:220)}
$('bm').onclick=()=>{$('quem').textContent=nome||usuario;$('mail').textContent=nome?usuario:'';mostraD('mn')};
// hora da ultima leitura do sistema: no rodape de todas as telas e em Configuracoes. Continua valendo sem internet
const horaLida=()=>{const t=+store.get('lido');if(!t)return'';const d=new Date(t),h=d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});return d.toDateString()==new Date().toDateString()?'às '+h:`em ${d.toLocaleDateString('pt-BR')} às ${h}`},
 pintaHora=()=>{const h=horaLida();document.querySelectorAll('.rod').forEach(p=>p.textContent=h?'Atualizado '+h:'');if($('hs')&&!$('sinc').disabled)$('hs').textContent=h?'Atualizado '+h:'Ainda não atualizado'},
 leu=()=>{lidoEm=Date.now();store.set('lido',String(lidoEm));pintaHora()};
async function sincroniza(){const b=$('sinc');if(b.disabled)return;b.disabled=true;b.classList.add('gira');$('hs').textContent='Sincronizando...';const v=versao;if(lendo)await lendo;const ok=await atualiza('mostra');if(v!=versao)return;const c=$('sinc');if(c){c.disabled=false;c.classList.remove('gira')}pintaHora();if(ok)avisa('Dados sincronizados.')}
$('fm').onclick=()=>fecha('mn');

/* conexao com o sistema */
class Falha extends Error{constructor(m,codigo){super(m);this.codigo=codigo}}
async function chama(acao,dados={}){
 if(!/^https:\/\/script\.google\.com\/.+\/exec$/.test(window.SEMEL_API||''))throw new Falha('O sistema ainda não foi configurado.');
 let r;const corta=new AbortController,t=setTimeout(()=>corta.abort(),60000);
 // sem cabecalho de JSON de proposito: assim o navegador nao faz a consulta previa que o servidor recusa
 try{r=await(await fetch(window.SEMEL_API,{method:'POST',body:JSON.stringify({acao,token:store.get('token')||'',...dados}),signal:corta.signal})).json()}
 catch{throw new Falha('Sem conexão com o sistema. Confira a internet e tente de novo.','rede')}finally{clearTimeout(t)}
 if(!r.ok)throw new Falha(semInterno(r.mensagem),r.codigo);return r}
// os avisos do servidor nunca mostram como o sistema funciona por dentro
function semInterno(m=''){return/\b(aba|colunas?)\b/i.test(m)?'Não foi possível concluir. Avise o responsável pelo sistema.':m.replace(/A plani\w+ está ocupada/,'O sistema está ocupado').replace(/\bna plani\w+/g,'no sistema').replace(/\bplani\w+/g,'sistema')}
function deServidor(x){const q={Organistas:x.organistas},ideal={};INST.forEach((n,i)=>q[n]=x.real[IDS[i]]||0);
 for(const f of FAM)for(const g of f.g)ideal[g[0]]=f.sem?0:x.ideal[IDS[INST.indexOf(g[0])]];
 return{id:[x.igreja,x.data,x.tipo].join('|'),ig:IG.find(i=>i[0]==x.igreja)||TCG.find(i=>i[0]==x.igreja)||[x.igreja,'',''],igs:[x.igreja,...(x.conjunto||[])],abr:x.abrangencia||'',data:x.data,tipo:x.tipo,enc:x.encarregados,obs:x.obs,q,ideal,mus:x.musicos,org:x.organistas,vm:x.visMusicos??null,vo:x.visOrganistas??null,min:x.ministerio||null,geral:x.geral,aba:x.aba,linha:x.linha,...(x.idLixeira?{lixo:x.idLixeira,em:x.apagadoEm,por:x.apagadoPor}:{})}}
const ordena=l=>l.sort((a,b)=>a.data<b.data?1:a.data>b.data?-1:a.ig[0].localeCompare(b.ig[0],'pt-BR'));
let lidoEm=0,versao=0;
// os ensaios lidos ficam guardados no aparelho: os relatorios abrem na hora e funcionam sem internet
const guardaReg=()=>{store.set('reg',JSON.stringify(REG.slice(0,400)));store.set('lix',JSON.stringify(LIX.slice(0,100)))};
function recebe(r){IG=r.igrejas;TCG=r.todas||IG;store.set('todas',JSON.stringify(TCG));INT=r.inteiros||[];store.set('int',JSON.stringify(INT));usuario=r.usuario;if(r.orquestras){poeOrq(r.orquestras);self.novaOrq?.()}if(r.ensaios){REG=ordena(r.ensaios.map(deServidor));LIX=(r.lixeira||[]).map(deServidor).sort((a,b)=>b.em-a.em);diasLix=r.diasLixeira||30;if(r.salvos){SAL=[...SAL.filter(x=>x.novo&&!r.salvos.some(y=>y.id==x.id&&y.em>=x.em)),...r.salvos.filter(y=>!SAL.some(x=>x.novo&&x.id==y.id&&x.em>y.em))].sort((a,b)=>b.em-a.em);store.set('sal',JSON.stringify(SAL));self.enviaSalvos?.()}leu();guardaReg()}nome=r.nome||'';if(r.pref)guardaPref(r.pref);else lePref();store.set('nome',nome);store.set('usuario',usuario);store.set('igrejas',JSON.stringify(IG))}
// busca os dados do sistema. modo: 'mostra' (a pessoa pediu), 'quieto' (automatico, sem avisos de erro) ou vazio (ao abrir uma tela)
let lendo=null,lendoV=-1,visto='';
function atualiza(modo){if(lendo&&lendoV==versao)return lendo;lendoV=versao;const p=lendo=busca(versao,modo).finally(()=>{if(lendo==p)lendo=null});return p}
async function busca(v,modo){try{const r=await chama('dados');if(v!=versao||$('app').hidden)return false;
  // nada mudou no sistema: nao redesenha a tela
  const agora=v+JSON.stringify([r.usuario,r.nome,r.igrejas,r.inteiros,r.ensaios,r.lixeira,r.salvos,r.orquestras]);if(agora==visto){leu();return true}
  visto=agora;recebe(r);if(cg?!IG.some(i=>i[0]==cg):IG.length==1){const tinha=cg;poeCg(IG.length==1?IG[0][0]:'');if(tinha)avisa('A congregação escolhida mudou. Confira antes de salvar.')}
  if(!$('hist').hidden)hist();if(!$('lix').hidden)lixeira();if(!$('per').hidden)telaP();return true}
 catch(e){if(v!=versao)return false;if(e.codigo=='sessao')sai(e.message);else if(modo=='mostra')avisa(e.message);else if($('novo').hidden){if(!REG.length)$('resumo').textContent=e.message;else if(modo!='quieto')avisa(e.message)}return false}}
// quase em tempo real: a cada minuto com o app aberto e em uso, e sempre que a pessoa volta para ele
let mexeu=Date.now();for(const x of['pointerdown','keydown','scroll'])addEventListener(x,()=>{mexeu=Date.now()},{passive:true,capture:true});
const digitando=()=>/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName||'')&&$('novo').hidden;
const podeBuscar=()=>!document.hidden&&!$('app').hidden&&navigator.onLine&&!$('bs').disabled&&!ocupado&&!digitando();
setInterval(()=>{if(podeBuscar()&&Date.now()-mexeu<600000&&Date.now()-lidoEm>55000)atualiza('quieto')},15000);
document.addEventListener('visibilitychange',()=>{if(podeBuscar()&&Date.now()-lidoEm>15000)atualiza('quieto')});
addEventListener('online',()=>{if(podeBuscar())atualiza('quieto')});
let tav;function avisa(t){let a=$('av');if(!a){a=document.createElement('div');a.id='av';a.setAttribute('role','status');}([...document.querySelectorAll('dialog[open]:not(.sai)')].pop()||document.body).append(a);a.textContent=t;a.hidden=false;clearTimeout(tav);tav=setTimeout(()=>a.hidden=true,5000)}

/* login */
// olho: mostra ou esconde a senha. Ao entrar, ela volta a ficar escondida
function verSenha(x){$('s').type=x?'text':'password';$('vs').classList.toggle('vendo',x);$('vs').setAttribute('aria-label',x?'Esconder senha':'Mostrar senha')}
$('vs').onclick=()=>{verSenha($('s').type=='password');const s=$('s'),n=s.value.length;s.focus();try{s.setSelectionRange(n,n)}catch{}};
$('fl').onsubmit=async e=>{e.preventDefault();const u=$('u').value.trim(),s=$('s').value;$('el').hidden=true;
 if(!u||!s){$('el').textContent='Preencha o usuário e a senha.';$('el').hidden=false;return}
 verSenha(false);$('be').disabled=true;$('be').textContent='Entrando...';
 try{const r=await chama('entrar',{usuario:u,senha:s,rapido:true});store.set('token',r.token);recebe(r);$('s').value='';entra();if(!r.ensaios)atualiza()}
 catch(x){$('el').textContent=x.message;$('el').hidden=false}
 $('be').disabled=false;$('be').textContent='Entrar'};
function entra(v){lePref();pintaHora();v=v||PREF.tela;$('bu').value='';termos=[];$('login').hidden=true;$('app').hidden=false;F={};self.limpaP?.();self.limpaD?.();novo();ve(v)}
function sai(m){versao++;for(const k of['lido','token','igrejas','todas','nome','reg','lix','int','sal','orq'])store.set(k,'');for(const x of['mn','sh','dlg'])fecha(x);IG=[];TCG=[];REG=[];LIX=[];SAL=[];ORQ=[];sel=null;lidoEm=0;visto='';$('app').hidden=true;$('login').hidden=false;$('u').value=usuario;$('el').textContent=m||'';$('el').hidden=!m;scrollTo(0,0)}
$('sair').onclick=()=>sai();
function vai(v){if($('bs').disabled)return;fecha('mn');if(ed||!$('feito').hidden)novo();ve(v)}
document.querySelector('nav').onclick=e=>{const b=e.target.closest('[data-v]');if(b)vai(b.dataset.v)};$('eu').onclick=()=>vai('pref');$('casa').onclick=()=>vai('novo');
function ve(v){if(v=='novo'&&!ed&&$('feito').hidden){if(store.get(chave()))somas();else limpa()}$('novo').hidden=v!='novo';$('hist').hidden=v!='hist';$('lix').hidden=v!='lix';$('per').hidden=v!='per';$('pref').hidden=v!='pref';$('diag').hidden=v!='diag';$('barra').hidden=v!='novo'||!$('feito').hidden;document.querySelectorAll('nav button').forEach(b=>b.dataset.v==v?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));if(v!='novo'){({hist,lix:lixeira,per:()=>self.telaP?.(),pref:telaPref,diag:()=>self.telaD?.()})[v]();if(Date.now()-lidoEm>30000)atualiza()}scrollTo(0,0)}

/* congregacao */
function poeCg(n){cg=n;$('cn').textContent=n||'Selecionar';pintaAbr()}
$('cong').onclick=()=>{const l=IG;
 $('sc').innerHTML=`<div class="sh"><h2>Congregação</h2><button class="t" id="cx">Cancelar</button></div>${l.length>7?'<input id="cb" placeholder="Buscar" aria-label="Buscar congregação">':''}${l.map(i=>`<button class="op" data-c="${esc(i[0])}" aria-pressed="${cg==i[0]}"><span>${esc(i[0])}<small>${esc(i[1])}, ${esc(i[2])}</small></span>${OK}</button>`).join('')}`;
 $('cx').onclick=()=>fecha('sh');if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('.op').forEach(o=>o.hidden=!o.dataset.c.toLowerCase().includes(e.target.value.toLowerCase()));
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{poeCg(o.dataset.c);guarda();$('erro').hidden=true;fecha('sh')});mostraD('sh')};

/* formulario */
$('campos').innerHTML=[...FAM,{n:'Organistas',c:'#C2185B',g:[['Organistas']]}].map((f,k)=>`<section class="fam" style="--c:${f.c}"><h2>${f.n}<b id="f${k}">0</b></h2><div class="lista">${f.g.flat().map(n=>{const i=CAMPOS.indexOf(n);return`<div class="inst"><label for="n${i}">${n=='Organistas'?'Total de Organistas':n=='Outros'?'Outros Instrumentos':n}</label><input id="n${i}" data-i="${i}" inputmode="numeric" maxlength="3" autocomplete="off"></div>`}).join('')}</div></section>`).join('');
// Ensaio Geral de uma familia so: valem apenas os instrumentos dela, sem organistas. No de organistas, valem so elas. O que foi digitado nas outras fica guardado, caso a pessoa troque de servico.
const famDe=t=>t==='Ensaio Geral · Organistas'?'Organistas':FAM.find(f=>!f.sem&&t==='Ensaio Geral · '+f.n)?.n||'',temMus=t=>famDe(t)!='Organistas',temOrg=t=>!famDe(t)||!temMus(t),vale=n=>{const f=famDe(tp);return!f||f==n||n=='Outros'&&f!='Organistas'||!!FAM.find(x=>x.n==f)?.g.flat().includes(n)},qt=n=>vale(n)&&q[n]||0;
function mostraFam(){const f=famDe(tp);$('denc').textContent=f=='Organistas'?'Examinadora ou encarregado que ministrou':tp.startsWith('Ensaio Geral')?'Encarregado ou músico que ministrou':'Encarregado ou encarregados que regeram';$('obs').placeholder=f=='Organistas'?'Opcional':'Se você registrou instrumentos em Outros, discrimine aqui quais são.';document.querySelectorAll('#campos .fam').forEach((s,k)=>s.hidden=!!f&&(FAM[k]?.n||'Organistas')!=f&&!(FAM[k]?.sem&&f!='Organistas'));somas()}
function por(i,v){v=String(v).replace(/\D/g,'').slice(0,3);v===''?delete q[CAMPOS[i]]:q[CAMPOS[i]]=+v;$('n'+i).value=v;somas()}
// de onde sao os musicos que nao vieram de fora: depende do servico e da abrangencia. t = titulo, c = coluna, f = nome completo
function origemDe(tipo,n,abr){if(tipo=='Ensaio Local')return n>1?{t:'Comuns e Visitantes',c:'Das Comuns',f:`Das ${n} Comuns`}:{t:'Comum e Visitantes',c:'Da Comum',f:'Da Comum'};
 if(!abr)return{t:'Visitantes',c:'Demais',f:'Demais'};
 if(/^regional /i.test(abr))return{t:'Regional e Visitantes',c:'Da Regional',f:'Da '+abr};
 if(/^setor /i.test(abr)&&!/(, | e )setor /i.test(abr))return{t:'Setor e Visitantes',c:'Do Setor',f:'Do '+abr};
 return{t:'Setores e Visitantes',c:'Dos Setores',f:'Dos Setores '+abr.replace(/^setores /i,'').replace(/(^|, | e )setor /gi,'$1')}}
const origem=r=>origemDe(r.tipo,r.igs.length,r.abr),notaO=o=>o.f==o.c?'':o.f+'.';
// varios ensaios juntos: so usa o nome quando ele vale para todos
function origemL(l){const o=l.map(origem),um=k=>o.every(x=>x[k]==o[0][k]);if(um('f'))return o[0];if(um('c'))return{...o[0],f:o[0].c};
 if(o.some(x=>x.c=='Demais'))return{t:'Visitantes',c:'Demais',f:'Demais'};if(l[0].tipo=='Ensaio Local')return{t:'Comuns e Visitantes',c:'Das Comuns',f:'Das Comuns'};
 return{t:'Abrangência e Visitantes',c:'Da Abrangência',f:'Do setor ou da regional de cada ensaio'}}
let resto='';const pintaCom=()=>{$('cmm').textContent=resto?origemDe(tp,cj?1+conj.length:1,abrT()).f+': '+resto:'Os visitantes passam do total registrado.'};
function somas(){const m=soma(INST.map(qt)),o=qt('Organistas');$('tt').innerHTML=[temMus(tp)&&`<span>${m} Músicos</span>`,temOrg(tp)&&`<span>${o} Organistas</span>`].filter(Boolean).join(PT);[...FAM.map(f=>f.g.flat()),['Organistas']].forEach((g,k)=>$('f'+k).textContent=soma(g.map(n=>q[n]||0)));
 // visitantes: a pessoa informa so eles, e os da comum saem da subtracao
 $('lvm').hidden=!temMus(tp);$('lvo').hidden=!temOrg(tp);const a=visDe('vm'),b=visDe('vo'),pl=(n,t)=>`${n} ${n==1?t:t+'s'}`;$('fmin').hidden=!minOn();$('tmin').textContent=soma(Object.values(leMin()));$('tvis').textContent=a+b;resto=a>m||b>o?'':[temMus(tp)&&pl(m-a,'Músico'),temOrg(tp)&&pl(o-b,'Organista')].filter(Boolean).join(' e ');pintaCom()}
// ministerio: o quadro aparece nos servicos que a pessoa ligou em Preferencias, e nos ensaios que ja tem essa contagem
const CAR={cooperador_anciao_local:'Cooperador / Ancião Local',anciaes:'Anciães (Parte Musical)',encarregados_regionais:'Encarregados Regionais',encarregados_locais:'Encarregados Locais',examinadoras:'Examinadoras',instrutores:'Instrutores',instrutoras:'Instrutoras',diaconos:'Diáconos',cooperadores_oficio:'Cooperadores do Ofício',cooperadores_jovens:'Cooperadores de Jovens'},GRU=['Ensaio Local','Ensaio Extra','Ensaio Geral'];
// cada servico tem os seus cargos
const cargosDe=t=>{const f=famDe(t);return t=='Ensaio Local'?['cooperador_anciao_local','encarregados_regionais','encarregados_locais','examinadoras','instrutores','instrutoras']:f=='Organistas'?['anciaes','encarregados_locais','encarregados_regionais','examinadoras','instrutoras']:f?['anciaes','encarregados_regionais','encarregados_locais','instrutores']:['anciaes','encarregados_regionais','encarregados_locais','examinadoras','instrutores','instrutoras']},
 // cargo que saiu da lista continua aparecendo nos ensaios em que ja tinha sido contado
 cargosDos=(t,l)=>[...cargosDe(t),...Object.keys(CAR).filter(k=>!cargosDe(t).includes(k)&&l.some(m=>m?.[k]))].map(k=>[k,CAR[k]]),minL=r=>cargosDos(r.tipo,[r.min]);
let mv={};const cargosF=()=>cargosDos(tp,ed?.min?[ed.min]:[]);
const minOn=()=>PREF.min.includes(GRU.find(g=>tp.startsWith(g)))||!!ed?.min,leMin=()=>Object.fromEntries(cargosF().map(([k])=>[k,mv[k]||0])),poeMin=(m={})=>{mv={...m};pintaMin()},
 pintaMin=()=>$('lmin').innerHTML=cargosF().map(([k,t])=>`<div class="inst"><label for="m-${k}">${t}</label><input id="m-${k}" data-m="${k}" inputmode="numeric" autocomplete="off" placeholder="0" value="${mv[k]||''}"></div>`).join('');
$('lmin').addEventListener('input',e=>{const v=e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);mv[e.target.dataset.m]=+v||0;somas()});
const visDe=k=>(k=='vm'?temMus(tp):temOrg(tp))?+$(k).value||0:0;
for(const k of['vm','vo'])$(k).addEventListener('input',e=>{e.target.value=e.target.value.replace(/\D/g,'').slice(0,3);somas()});
$('campos').oninput=e=>por(e.target.dataset.i,e.target.value);
$('fe').onkeydown=e=>{if(e.key=='Enter'&&e.target.dataset.m){e.preventDefault();const l=cargosF(),i=l.findIndex(m=>m[0]==e.target.dataset.m)+1;$(l[i]?'m-'+l[i][0]:'enc').focus()}else if(e.key=='Enter'&&/^v[mo]$/.test(e.target.id)){e.preventDefault();$(e.target.id=='vm'&&temOrg(tp)?'vo':minOn()?'m-'+cargosF()[0][0]:'enc').focus()}else if(e.key=='Enter'&&e.target.dataset.i){e.preventDefault();let k=+e.target.dataset.i+1;while(CAMPOS[k]&&!vale(CAMPOS[k]))k++;($('n'+k)||$(temMus(tp)?'vm':'vo')).focus()}};
// "Ensaio Geral" abre a escolha das familias e comeca em todas
const TIPOS=['Ensaio Local','Ensaio Extra','Ensaio Geral · Todas as Famílias','Ensaio Geral · Cordas','Ensaio Geral · Madeiras','Ensaio Geral · Metais','Ensaio Geral · Organistas'];
/* ensaio local: pode ser conjunto, com outras congregacoes do mesmo setor. Nos outros: os setores que ele abrange, ou a regional inteira */
let abr=[],cj=false,conj=[];
const igF=()=>TCG.find(i=>i[0]==cg),regF=()=>igF()?.[2]||(new Set(IG.map(i=>i[2])).size==1?IG[0]?.[2]:''),setsF=()=>[...new Set(TCG.filter(i=>i[2]==regF()).map(i=>i[1]))].filter(Boolean).sort((a,b)=>a.localeCompare(b,'pt-BR')),vizF=()=>{const i=igF();return i?TCG.filter(x=>x[1]==i[1]&&x[2]==i[2]&&x[0]!=cg).map(x=>x[0]):[]},
 ehLocal=()=>tp=='Ensaio Local',abrT=()=>{const s=setsF();return!abr.length?'':abr.length==s.length?rot2('Regional',regF()):abr.length==1?rot2('Setor',abr[0]):(abr.some(x=>/^setor/i.test(x))?'':'Setores ')+juntaE(abr)},
 // texto guardado -> setores marcados
 leAbr=t=>{const s=setsF();return!t?[]:t==rot2('Regional',regF())?s:s.filter(x=>new RegExp('(^|, | e )'+x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|, | e )').test(t.replace(/^Setores /,''))||t==rot2('Setor',x))},juntaE=l=>l.length>1?l.slice(0,-1).join(', ')+' e '+l[l.length-1]:l[0]||'',nomeR=r=>juntaE(r.igs.map(ccb)),temJunto=(a,b)=>a.some(x=>b.includes(x));
function pintaAbr(){abr=abr.filter(x=>setsF().includes(x));conj=conj.filter(x=>vizF().includes(x));pintaCom();const li=(t,v,id)=>`<div class="fi"><div><h3>${t}</h3><p>${esc(v)}</p></div><button type="button" class="o" id="${id}">Selecionar</button></div>`;
 $('abc').innerHTML=ehLocal()?`<button type="button" class="chv" role="switch" id="cjb" aria-checked="${cj}"><span>Ensaio Conjunto<small>Com outras congregações do setor</small></span><i></i></button>${cj?li('Congregações',cg?conj.length?juntaE([cg,...conj].map(ccb)):'Nenhuma selecionada':'Selecione primeiro a sua congregação','absel'):''}`:li('Abrangência',abrT()||(regF()?'Nenhum setor selecionado':'Selecione primeiro a congregação'),'absel');
 if($('cjb'))$('cjb').onclick=()=>{cj=!cj;pintaAbr();guarda()};if($('absel'))$('absel').onclick=()=>{if(ehLocal()?!cg:!regF())return $('cong').click();escolheAbr()}}
function escolheAbr(){const loc=ehLocal(),l=loc?vizF():setsF(),tem=()=>loc?conj:abr,poe=v=>{if(loc)conj=v;else abr=v},marca=()=>{$('sc').querySelectorAll('.op').forEach(o=>o.setAttribute('aria-pressed',o.dataset.t?tem().length==l.length:tem().includes(o.dataset.o)));$('ap').textContent=tem().length?`Aplicar (${tem().length})`:'Aplicar'};
 $('sc').innerHTML=`<div class="sh"><h2>${loc?'Ensaio Conjunto':'Abrangência'}</h2></div><p class="dica">${loc?esc(ccb(cg))+' junto com:':'Setores que este ensaio abrange.'}</p>${l.length>9?`<input id="cb" placeholder="Buscar" aria-label="Buscar">`:''}${!loc&&l.length>1?`<button class="op" data-t="1"><span><b>Todos os Setores</b><small>${esc(rot2('Regional',regF()))}</small></span>${OK}</button>`:''}${l.map(v=>`<button class="op" data-o="${esc(v)}"><span>${esc(loc?ccb(v):rot2('Setor',v))}</span>${OK}</button>`).join('')||'<p class="m2">Não há outras congregações neste setor.</p>'}<button class="p" id="ap">Aplicar</button>`;marca();
 if($('cb'))$('cb').oninput=e=>$('sc').querySelectorAll('[data-o]').forEach(o=>o.hidden=!norm(o.dataset.o).includes(norm(e.target.value)));$('ap').onclick=()=>fecha('sh');
 $('sc').querySelectorAll('.op').forEach(o=>o.onclick=()=>{const v=o.dataset.o,t=tem();poe(o.dataset.t?t.length==l.length?[]:[...l]:l.filter(x=>x==v?!t.includes(x):t.includes(x)));marca();pintaAbr();guarda();$('erro').hidden=true});mostraD('sh')}
function poeTp(t){if(t=='Ensaio Geral')t=TIPOS[2];tp=t;$('fams').hidden=!t.startsWith('Ensaio Geral');$('tipo').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.t==t||b.dataset.t=='Ensaio Geral'&&t.startsWith('Ensaio Geral')));pintaMin();pintaAbr();mostraFam()}
$('tipo').onclick=e=>{if(e.target.dataset.t){poeTp(e.target.dataset.t);guarda()}};
function edita(r){fecha('dlg');limpa();ed=r;poeTudo({cg:r.ig[0],q:r.q,vm:r.vm??'',vo:r.vo??'',min:r.min,abt:r.abr,cj:r.igs.length>1,conj:r.igs.slice(1),en:r.enc,o:r.obs,d:r.data,tp:r.tipo});baseEd=JSON.stringify(telaR());volta();$('tf').textContent='Editar Ensaio';$('bc').hidden=false;ve('novo')}
/* rascunho: guardado neste aparelho a cada alteracao, um por usuario (e um por ensaio em edicao) */
const chave=()=>'rasc-'+usuario+'-'+(ed?ed.id:'novo'),solta=()=>{store.set(chave(),'');$('ra').hidden=true};
// so vira rascunho quando ha algum dado: igreja, servico e data sozinhos nao contam. Na edicao, so quando algo mudou
let baseEd='';const telaR=()=>({cg,q,tp,vm:$('vm').value,vo:$('vo').value,min:leMin(),abr,cj,conj,en:$('enc').value,o:$('obs').value,d:$('data').value}),temDado=x=>!!(Object.values(x.q||{}).some(v=>+v)||+x.vm||+x.vo||soma(Object.values(x.min||{}))||(x.en||'').trim()||(x.o||'').trim());
function guarda(){const x=telaR(),t=JSON.stringify(x);store.set(chave(),(ed?t!=baseEd:temDado(x))?t:'')}
function poeTudo(x){if(x.q.Euphonio)x.q["Eufônio"]=x.q.Euphonio;$('vm').value=x.vm??'';$('vo').value=x.vo??'';poeMin(x.min);poeCg(IG.some(i=>i[0]==x.cg)?x.cg:'');CAMPOS.forEach((n,i)=>por(i,x.q[n]??''));$('enc').value=x.en||'';$('obs').value=x.o||'';$('data').value=x.d||hoje();poeTp(x.tp||'Ensaio Local');cj=!!x.cj;conj=x.conj||[];abr=x.abt!==undefined?leAbr(x.abt):x.abr||[];pintaAbr()}
function volta(){try{const x=JSON.parse(store.get(chave())||'null');if(x&&(ed||temDado(x))){poeTudo(x);$('ra').hidden=false}else if(x)store.set(chave(),'')}catch{}}
// app deixado aberto de um dia para o outro: formulario ainda vazio passa para a data de hoje
document.addEventListener('visibilitychange',()=>{if(!document.hidden){$('data').max=hoje();if(usuario&&!ed&&!store.get(chave()))$('data').value=hoje()}});
const novo=()=>{limpa();volta()};
$('fe').addEventListener('input',guarda);
$('rd').onclick=()=>{solta();const r=ed;limpa();if(r)edita(r)};
$('bc').onclick=()=>{solta();novo();ve('hist')};
function limpa(){ed=null;abr=[];conj=[];cj=false;poeMin();$('vm').value=$('vo').value='';$('ra').hidden=true;poeTp('Ensaio Local');$('tf').textContent='Registrar Ensaio';$('bc').hidden=true;q={};CAMPOS.forEach((_,i)=>por(i,''));$('obs').value='';$('enc').value='';$('data').value=$('data').max=hoje();const l=IG;poeCg(l.length==1?l[0][0]:l.some(i=>i[0]==PREF.cg)?PREF.cg:'');$('erro').hidden=true;$('feito').hidden=true;$('fe').hidden=false;$('barra').hidden=false}
const erra=t=>{$('erro').textContent=t;$('erro').hidden=false;$('erro').scrollIntoView({block:'center'})};
function trava(x){$('fe').inert=x;$('bs').disabled=$('bc').disabled=$('bm').disabled=x;$('bs').textContent=x?'Salvando...':'Salvar'}
$('fe').onsubmit=e=>{e.preventDefault();if($('bs').disabled)return;const i=IG.find(x=>x[0]==cg),d=$('data').value;
 const m=!i?['Selecione a congregação.','cong']:ehLocal()&&cj&&!conj.length?['Selecione as congregações do Ensaio Conjunto.','absel']:!ehLocal()&&!abr.length&&!(ed&&!ed.abr)?['Selecione os setores que este ensaio abrange.','absel']:!soma(CAMPOS.map(qt))?[temMus(tp)?'Preencha a quantidade de pelo menos um instrumento.':'Preencha a quantidade de organistas.','n'+CAMPOS.findIndex(vale)]:visDe('vm')>soma(INST.map(qt))?['Os músicos visitantes não podem passar do total de músicos.','vm']:visDe('vo')>qt('Organistas')?['Os organistas visitantes não podem passar do total de organistas.','vo']:!$('enc').value.trim()?['Informe quem fez o atendimento do ensaio.','enc']:qt('Outros')&&!$('obs').value.trim()?['Você registrou instrumentos em Outros. Escreva nas observações quais são.','obs']:!d?['Informe a data do ensaio.','data']:d>hoje()?['A data do ensaio não pode ser futura.','data']:REG.some(r=>r.id!=ed?.id&&temJunto(r.igs,[i[0],...(ehLocal()&&cj?conj:[])])&&r.data==d&&r.tipo==tp)?[`Já existe um ${tp} ${ehLocal()&&cj?'de uma destas congregações':'desta congregação'} nesta data.`,'data']:0;
 if(m){erra(m[0]);$(m[1]).focus({preventScroll:!/^n\d/.test(m[1])&&m[1]!='cong'&&m[1]!='absel'});return}$('erro').hidden=true;resumo(i,d)};
function resumo(i,d){const m=soma(INST.map(qt)),o=qt('Organistas');
 $('sc').innerHTML=`<div class="sh"><h2>${ed?'Confirmar Alterações':'Confirmar Envio'}</h2></div><dl class="res">${[ehLocal()&&cj?['Ensaio Conjunto',juntaE([i[0],...conj].map(ccb))]:['Congregação',i[0]],['Data do Ensaio',ext(d)],['Serviço',tp],...(!ehLocal()&&abr.length?[['Abrangência',abrT()]]:[]),['Atendimento',$('enc').value.trim()],...(temMus(tp)?[['Músicos',m]]:[]),...(temOrg(tp)?[['Organistas',o]]:[]),...(famDe(tp)?[]:[['Total Geral',m+o]]),...(temMus(tp)?[['Músicos Visitantes',visDe('vm')]]:[]),...(temOrg(tp)?[['Organistas Visitantes',visDe('vo')]]:[]),...(minOn()?[['Ministério / Cargos',soma(Object.values(leMin()))]]:[])].map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><button class="p vd" id="ok">Confirmar e Enviar</button><button class="t cheio" id="rev">Voltar e Revisar</button>`;
 $('rev').onclick=()=>fecha('sh');$('ok').onclick=()=>{fecha('sh');envia(i,d)};mostraD('sh')}
async function envia(i,d){if($('bs').disabled)return;
 const era=ed,v=versao,real={};INST.forEach((n,k)=>real[IDS[k]]=qt(n));
 const semVis=era&&!temVis(era)&&$('vm').value===''&&$('vo').value==='';
 trava(true);let r;
 try{r=deServidor((await chama('salvar',{ensaio:{igreja:i[0],data:d,tipo:tp,conjunto:ehLocal()&&cj?conj:[],abrangencia:ehLocal()?'':abrT(),real,organistas:qt('Organistas'),visMusicos:semVis||!temMus(tp)?null:visDe('vm'),visOrganistas:semVis||!temOrg(tp)?null:visDe('vo'),ministerio:minOn()?leMin():null,encarregados:$('enc').value.trim(),obs:$('obs').value.trim()},original:era?{igreja:era.ig[0],data:era.data,tipo:era.tipo,aba:era.aba,linha:era.linha}:null})).ensaio)}
 catch(x){trava(false);if(v!=versao)return;if(x.codigo=='sessao')return sai(x.message+' O que você preencheu está guardado no rascunho.');erra(x.codigo=='rede'?x.message+' O que você preencheu está guardado neste aparelho.':x.message);return}
 trava(false);if(v!=versao)return;versao++;solta();ed=null;REG=ordena([r,...REG.filter(x=>x.id!=era?.id&&x.id!=r.id)]);guardaReg();
 $('feito').innerHTML=`${OK}<h1>${era?'Ensaio Atualizado':'Ensaio Registrado'}</h1><p class="meta"><span>${esc(nomeR(r))}</span>${PT}<span>${br(d)}</span></p><button class="p" id="fv">Ver Relatório</button><button class="t" id="fn">Registrar Outro</button>`;
 $('feito').hidden=false;$('fe').hidden=true;$('barra').hidden=true;$('fv').onclick=()=>abre(r);$('fn').onclick=()=>{novo();scrollTo(0,0)};scrollTo(0,0)}

/* busca livre: sem diferenca de maiusculas, acentos ou caracteres especiais */
const norm=t=>String(t).normalize('NFD').replace(/[\u0300-\u036f'’`´]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
let termos=[];const indice=new WeakMap;
function textoDe(r){let t=indice.get(r);if(!t){t=' '+norm(['CCB',...r.igs,onde(r),r.abr,r.igs.length>1?'Ensaio Conjunto':'',br(r.data),ext(r.data),r.tipo,r.enc,r.obs,...INST.filter(n=>r.q[n]).map(n=>n+' '+r.q[n]),r.mus+' Músicos',r.org+' Organistas',r.geral+' Total Geral'].join(' | '))+' ';indice.set(r,t)}return t}
// letras valem em qualquer parte da palavra; numeros, so no comeco (12 nao acha 112)
const acha=r=>termos.every(t=>textoDe(r).includes(/^\d/.test(t)?' '+t:t));
let tbu;$('bu').oninput=()=>{clearTimeout(tbu);tbu=setTimeout(()=>{termos=$('bu').value.split(/\s+/).map(norm).filter(Boolean);hist()},120)};
$('bu').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}};

/* historico e filtros */
const CH=[['ano','Ano',r=>r.data.slice(0,4)],['mes','Mês',r=>r.data.slice(5,7)],['data','Data'],['dia','Dia da Semana',r=>new Date(r.data+'T12:00').getDay()+''],['tip','Serviço',r=>r.tipo],['reg','Regional',r=>r.ig[2]],['set','Setor',r=>r.ig[1]],['igr','Congregação',r=>r.igs]];
const DS=['Domingo','Segunda-Feira','Terça-Feira','Quarta-Feira','Quinta-Feira','Sexta-Feira','Sábado'],rot=(k,v)=>k=='mes'?MES[v-1]:k=='dia'?DS[v]:v,TOD={data:'Todas as Datas',reg:'Todas',igr:'Todas'};
const meus=()=>REG,passa=(r,fora)=>acha(r)&&CH.every(([k,,g])=>k==fora||(k=='data'?(!F.de||r.data>=F.de)&&(!F.ate||r.data<=F.ate):!F[k]?.length||[].concat(g(r)).some(v=>F[k].includes(v))));
// cada filtro so oferece o que existe nos ensaios do usuario, dado o que ja foi filtrado nos outros
const ops=k=>{const g=CH.find(c=>c[0]==k)[2]||(r=>r.data);return[...new Set(meus().filter(r=>passa(r,k)).flatMap(g).concat(F[k]||[]))].sort()},visiveis=()=>CH.filter(([k])=>val(k)||ops(k).length>1);
const val=k=>k=='data'?(F.de||F.ate?[F.de&&'de '+br(F.de),F.ate&&'até '+br(F.ate)].filter(Boolean).join(' '):''):(F[k]||[]).map(v=>rot(k,v)).join(', ');
// selecao para apagar varios: vale so para os relatorios que estao na tela
let sel=null;const podeSel=r=>IG.some(i=>i[0]==r.ig[0]),listaH=()=>meus().filter(r=>passa(r)),
 nRel=n=>n+(n==1?' Relatório':' Relatórios');
function pintaSel(l=listaH()){const p=l.filter(podeSel);if(!l.length)sel=null;if(sel)sel=new Set(p.filter(r=>sel.has(r.id)).map(r=>r.id));
 $('hist').classList.toggle('sel',!!sel);$('ssel').hidden=!p.length;$('ssel').textContent=sel?'Cancelar':'Selecionar';$('stod').hidden=!sel||!p.length;$('stod').textContent=sel&&sel.size==p.length?'Limpar Seleção':'Selecionar Todos';
 $('sbar').hidden=!sel;if(sel){$('sn').textContent=sel.size?nRel(sel.size):'Nenhum selecionado';$('sap').disabled=!sel.size}
 $('regs').querySelectorAll('.reg').forEach(a=>{const r=REG[a.firstChild.dataset.r],b=a.firstChild,o=podeSel(r);a.classList.toggle('on',!!sel?.has(r.id));a.classList.toggle('nao',!!sel&&!o);if(sel){b.setAttribute('aria-pressed',sel.has(r.id));b.disabled=!o}else{b.removeAttribute('aria-pressed');b.disabled=false}})}
$('ssel').onclick=()=>{sel=sel?null:new Set();pintaSel()};
$('stod').onclick=()=>{const p=listaH().filter(podeSel);sel=new Set(sel.size==p.length?[]:p.map(r=>r.id));pintaSel()};
$('sap').onclick=()=>{const l=listaH().filter(r=>sel.has(r.id));if(!l.length)return;if(l.length==1)return apaga(l[0]);
 $('sc').innerHTML=`<div class="sh"><h2>Apagar ${nRel(l.length)}?</h2></div><ul class="lap">${l.map(r=>`<li><b>${esc(nomeR(r))}</b><span>${esc(nomeT(r))}, ${br(r.data)}</span></li>`).join('')}</ul><p class="dica" style="font-size:15px">Eles ficarão na Lixeira por ${diasLix} dias. Nesse prazo, você pode recuperá-los. Depois disso, serão excluídos de vez.</p><button class="p vm" id="ax">Apagar ${nRel(l.length)}</button><button class="t cheio" id="cx">Cancelar</button>`;
 $('cx').onclick=()=>fecha('sh');
 $('ax').onclick=async()=>{if(ocupado)return;ocupado=true;let v=versao,feitos=0;$('ax').disabled=$('cx').disabled=true;$('ax').textContent='Apagando...';
  try{for(let i=0;i<l.length;i+=50){const p=l.slice(i,i+50),x=await chama('apagar',{originais:p.map(r=>({igreja:r.ig[0],data:r.data,tipo:r.tipo,aba:r.aba,linha:r.linha}))});if(v!=versao)break;
    v=++versao;const n=x.apagados.map(deServidor),ids=new Set(p.map(r=>r.id));feitos+=p.length;REG=REG.filter(r=>!ids.has(r.id));LIX=[...n,...LIX.filter(y=>!n.some(z=>z.lixo==y.lixo))];guardaReg();for(const r of p)store.set('rasc-'+usuario+'-'+r.id,'');if(ed&&ids.has(ed.id))novoSem()}
   if(feitos==l.length){sel=null;avisa(nRel(feitos)+' na Lixeira.')}}catch(x){falhou(x,v)}
  ocupado=false;fecha('sh');if(feitos)atualiza();hist()};mostraD('sh')};
function hist(){const l=meus().filter(r=>passa(r)),n=CH.filter(([k])=>val(k)).length;
 $('bf').innerHTML='<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M7 12h10M10 17h4"/></svg>Filtros'+(n?`<b>${n}</b>`:'');
 $('resumo').textContent=l.length?l.length+(l.length>1?' Ensaios':' Ensaio'):!lidoEm?'Carregando...':n||termos.length?termos.length?'Nenhum ensaio encontrado com essa busca.':'Nenhum ensaio encontrado com esses filtros.':'Nenhum ensaio registrado ainda.';
 $('regs').innerHTML=l.map(r=>{const k=REG.indexOf(r);return`<article class="reg"><button class="ver" data-r="${k}"><h3>${esc(nomeR(r))}</h3><span class="srv">${esc(nomeT(r))}</span><span class="loc">${esc(r.abr||onde(r))}</span><span class="par"><span><span>${br(r.data)}</span><span>${r.geral} ${famDe(r.tipo)&&!(r.mus&&r.org)?temMus(r.tipo)?'Músicos':'Organistas':'Músicos e Organistas'}</span></span></span></button><button class="o vb" data-r="${k}" aria-label="Ver ensaio de ${br(r.data)}"><svg class="ic" viewBox="0 0 24 24"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>Ver</button><i class="mk">${OK}</i></article>`}).join('');pintaSel(l)}
/* lixeira */
const resta=r=>Math.max(1,Math.ceil((r.em+diasLix*864e5-Date.now())/864e5)),noLixo=()=>LIX.filter(r=>r.em+diasLix*864e5>Date.now()),VOLTA='<svg class="ic" viewBox="0 0 24 24"><path d="M3 4v6h6M3.5 10a9 9 0 1 1-.4 4"/></svg>';
function lixeira(){const l=noLixo();$('rlix').textContent=l.length?`Os relatórios apagados ficam aqui por ${diasLix} dias. Depois, são excluídos de vez.`:!lidoEm&&!LIX.length?'Carregando...':'A lixeira está vazia.';
 $('llix').innerHTML=l.map(r=>{const n=resta(r);return`<article class="reg lx"><button class="ver" data-l="${esc(r.lixo)}"><h3>${esc(nomeR(r))}</h3><span class="srv">${esc(nomeT(r))}</span><span class="loc">${esc(r.abr||onde(r))}</span><span class="par"><span><span>${br(r.data)}</span><span>${r.geral} ${famDe(r.tipo)&&!(r.mus&&r.org)?temMus(r.tipo)?'Músicos':'Organistas':'Músicos e Organistas'}</span></span></span><span class="prazo">${n==1?'Último dia para recuperar':`Restam ${n} dias para recuperar`}</span></button><button class="o vb" data-l="${esc(r.lixo)}" data-vo="1" aria-label="Recuperar ensaio de ${br(r.data)}">${VOLTA}Recuperar</button></article>`}).join('')}
$('llix').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;const r=LIX.find(x=>x.lixo==b.dataset.l);if(r)b.dataset.vo?recupera(r,b):abre(r)};
const falhou=(x,v)=>{if(v!=versao)return;if(x.codigo=='sessao')sai(x.message);else avisa(x.message)};
let ocupado=false;
async function recupera(r,b){if(ocupado)return;ocupado=true;const v=versao,t=b.innerHTML;b.disabled=true;b.textContent='Recuperando...';
 try{const n=deServidor((await chama('recuperar',{idLixeira:r.lixo})).ensaio);if(v==versao){versao++;LIX=LIX.filter(x=>x.lixo!=r.lixo);REG=ordena([n,...REG.filter(x=>x.id!=n.id)]);guardaReg();fecha('dlg');lixeira();hist();avisa('Relatório recuperado. Ele já está em Relatórios.')}}catch(x){falhou(x,v)}
 ocupado=false;b.disabled=false;b.innerHTML=t}
function apaga(r){$('sc').innerHTML=`<div class="sh"><h2>Apagar Relatório?</h2></div><p class="dica" style="font-size:15px"><b>${esc(nomeR(r))}, ${br(r.data)}</b><br>O relatório ficará na Lixeira por ${diasLix} dias. Nesse prazo, se você quiser recuperá-lo, ele estará à disposição. Depois disso, será excluído de vez.</p><button class="p vm" id="ax">Apagar</button><button class="t cheio" id="cx">Cancelar</button>`;
 $('cx').onclick=()=>fecha('sh');
 $('ax').onclick=async()=>{if(ocupado)return;ocupado=true;const v=versao;$('ax').disabled=$('cx').disabled=true;$('ax').textContent='Apagando...';
  try{const n=deServidor((await chama('apagar',{original:{igreja:r.ig[0],data:r.data,tipo:r.tipo,aba:r.aba,linha:r.linha}})).apagado);if(v==versao){versao++;REG=REG.filter(x=>x.id!=r.id);LIX=[n,...LIX.filter(x=>x.lixo!=n.lixo)];guardaReg();store.set('rasc-'+usuario+'-'+r.id,'');if(ed?.id==r.id)novoSem();fecha('sh');fecha('dlg');hist();avisa('Relatório movido para a Lixeira.')}}catch(x){fecha('sh');falhou(x,v)}
  ocupado=false};mostraD('sh')}
const novoSem=()=>{ed=null;novo()};
$('regs').onclick=e=>{const b=e.target.closest('[data-r]');if(!b)return;const r=REG[b.dataset.r];if(!sel)return abre(r);if(!podeSel(r))return;sel.has(r.id)?sel.delete(r.id):sel.add(r.id);pintaSel()};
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
const info=r=>[['Data',ext(r.data)],['Serviço',nomeT(r)],['Atendimento',r.enc],...(r.abr?[['Abrangência',r.abr]]:[])],
 nomeT=r=>r.igs.length>1?'Ensaio Local Conjunto':r.tipo,
 totR=r=>[...(temMus(r.tipo)||r.mus?[['Músicos',r.mus]]:[]),...(temOrg(r.tipo)||r.org?[['Organistas',r.org]]:[]),...(famDe(r.tipo)&&!(r.mus&&r.org)?[]:[['Total Geral',r.geral]])];
root.style.setProperty('--ccb',`url(${CCB})`);
// ideal de cada familia, sobre o total de musicos
const META={Cordas:.5,Madeiras:.25,Metais:.25,Outros:0},d1=x=>Math.round(x*10)/10,metaF=(f,r)=>famDe(r.tipo)==f.n?r.mus:famDe(r.tipo)?0:Math.round(META[f.n]*r.mus);
const ccb=n=>/^ccb\b/i.test(n)?n:'CCB '+n,rot2=(p,n)=>n&&(norm(n).startsWith(norm(p))?n:p+' '+n),onde=r=>[rot2('Setor',r.ig[1]),rot2('Regional',r.ig[2])].filter(Boolean).join(', '),local=r=>`<p class="loc">${esc(onde(r))}</p>`;
const naipe=(f,r)=>d1(soma(f.g.flat().map(n=>r.q[n]||0)));
// familias do relatorio: em um Ensaio Geral de uma familia so, apenas ela (e outra que tenha alguem registrado no sistema)
const famsDe=r=>{const u=famDe(r.tipo);return FAM.filter(f=>!u||f.n==u||naipe(f,r))};
// o sistema calcula o ideal para a orquestra completa. Em um ensaio de uma familia so, ele e ajustado na mesma proporcao para somar o total dela
const idealDe=(r,f,g)=>{const id=r.ideal[g[0]],u=famDe(r.tipo);if(id==null||!u)return id;if(f.n!=u)return 0;const t=soma(f.g.map(x=>r.ideal[x[0]]||0));return t?Math.round(id*r.mus/t):id};
const semId=r=>!!famDe(r.tipo);
const tabela=r=>!famsDe(r).length?'':`<table><thead><tr><th>Instrumento</th><th class="n">${semId(r)?'Quant.':'Real</th><th class="n">Ideal'}</th></tr></thead><tbody>${famsDe(r).map(f=>`<tr class="f" style="--c:${f.c}"><td>${f.n} <span>${pc(naipe(f,r),r.mus)}</span></td><td class="n">${num(naipe(f,r))}</td>${semId(r)?'':`<td class="n">${num(metaF(f,r))}</td>`}</tr>`+f.g.map(g=>{const s=soma(g.map(n=>r.q[n]||0)),id=idealDe(r,f,g);return g.map((n,j)=>`<tr class="in${r.q[n]?' pre':''}"><td>${n}${r.q[n]?'<span class="so">, presente</span>':''}</td><td class="n"><span class="id ${semId(r)?'':sit(s,id)}">${num(r.q[n]||0)}</span></td>${j||semId(r)?'':`<td class="n" rowspan="${g.length}"><span class="idl">${num(id)}</span></td>`}</tr>`).join('')}).join('')).join('')}</tbody></table><div class="leg"><span><i class="bol"></i>Presente no Ensaio</span>${semId(r)?'':LEG.map(([c,t])=>`<span><i class="${c}"></i>${t}</span>`).join('')}</div>`;
// da comum = total menos visitantes. Os ensaios sem essa informacao nao mostram a tabela
const temVis=r=>r.vm!=null||r.vo!=null,divVis=r=>{const m=temMus(r.tipo)||r.mus,o=temOrg(r.tipo)||r.org,a=r.vm||0,b=r.vo||0;return[...(m?[['Músicos',r.mus,r.mus-a,a]]:[]),...(o?[['Organistas',r.org,r.org-b,b]]:[]),...(m&&o?[['Total Geral',r.geral,r.geral-a-b,a+b]]:[])].map(l=>[...l,pc(l[3],l[1])])},CABV=r=>['Total',origem(r).c.replace(/^D(a|o|as|os) (?!Comum$)/,''),'Visitantes','% Visit.'];
const tabVis=r=>!temVis(r)?'':`<table class="cp vis"><thead><tr><th>${origem(r).t}${notaO(origem(r))?`<small>${esc(notaO(origem(r)))}</small>`:''}</th>${CABV(r).map(t=>`<th class="n">${t}</th>`).join('')}</tr></thead><tbody>${divVis(r).map(([n,...v],i)=>`<tr${i==2?' class="f tz"':''}><td>${n}</td>${v.map(x=>`<td class="n">${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const tabMin=r=>!r.min?'':`<table class="cp"><thead><tr><th>Ministério / Cargos</th><th class="n">Quant.</th></tr></thead><tbody>${minL(r).map(([k,t])=>`<tr${r.min[k]?'':' class="ze"'}><td>${t}</td><td class="n">${r.min[k]||0}</td></tr>`).join('')}<tr class="f tm"><td>Total</td><td class="n">${soma(minL(r).map(([k])=>r.min[k]||0))}</td></tr></tbody></table>`;
// de um lado, os instrumentos; do outro, o resumo e os graficos
const corpo=r=>{const a=analisa([r],true,()=>true),t=totR(r),bar=(n,l,c)=>l?.length?`<section class="blo o3"><h3>${n}</h3><p class="nota">Em relação ao ideal.</p>${barras(enu(l),c)}</section>`:'',tb=tabela(r);
 return`<div class="cab2"><i></i><div><h3>${esc(nomeR(r))}</h3>${local(r)}</div></div><dl>${info(r).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl><div class="dois${tb?'':' um'}">${tb?`<div class="o2">${tb}</div>`:''}<div class="lado"><dl class="tri n${t.length}">${t.map(([n,v])=>`<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl>${a.rosca?`<section class="blo o1"><h3>Famílias</h3>${svgRosca(a.fam,r.mus,1)}</section>`:''}${bar('Mais Faltam',a.falta,'#E07B00')}${bar('Mais Sobram',a.sobra,'#CA3438')}${temVis(r)?`<div class="o4">${tabVis(r)}</div>`:''}${r.min?`<div class="o4">${tabMin(r)}</div>`:''}</div></div>${graficosH(graficosDe(r))}<section class="obs"><h3><svg class="ic" viewBox="0 0 24 24"><path d="M5 4h14v12l-4 4H5zM15 20v-4h4M8.5 9h7M8.5 12.5h4"/></svg>Observações</h3><p>${esc(r.obs||'Nenhuma observação registrada.')}</p></section>`};
function abre(r){atual=r;$('bsal').hidden=true;$('dlg').classList.remove('dper');$('rel').classList.remove('lar');const meu=IG.some(i=>i[0]==r.ig[0]);$('bed').hidden=!!r.lixo||!meu;
 const g=graficosDe(r);
 $('rel').innerHTML=corpo(r)+(meu||r.lixo?'':`<p class="m2">Registrado por ${esc(ccb(r.ig[0]))}. Só ela pode editar ou apagar.</p>`)+`<button class="fimr${r.lixo?'':' ap'}" id="bap"${meu||r.lixo?'':' hidden'}>${r.lixo?VOLTA+'Recuperar Relatório':'<svg class="ic" viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>Apagar Relatório'}</button>`;$('bap').onclick=()=>r.lixo?recupera(r,$('bap')):apaga(r);
 if(g?.evo)ligaEvo(g.evo,'r');mostraD('dlg');$('dlg').scrollTop=0}
$('fechar').onclick=()=>fecha('dlg');for(const x of['dlg','sh','mn'])$(x).onclick=e=>{if(e.target==$(x))fecha(x)};
$('bed').onclick=()=>atual.per?editaP(atual):edita(atual);
$('bpdf').onclick=()=>pdf(atual);
const AZUL=[4,61,96],FAZ={fontStyle:'bold',textColor:[4,61,96],fillColor:[220,233,243]},COR={acima:[196,0,26],abaixo:[240,145,0],ok:[3,139,89]},FAIXA={fontStyle:'bold',textColor:[255,255,255],fillColor:[30,111,159]},lim=t=>String(t).replace(/[^\n\x20-\xff]/g,'');
// folha com cabecalho, tabelas, quadro de texto e rodape, usada pelos dois relatorios
let espia=0;
function folha(titulo,sub,medir){const d=new jspdf.jsPDF({unit:'mm',format:'a4'}),L=16,W=178,pt=[0,0,0],f={d,L,W,pt};if(espia)espia(d);
 const S=f.S=(t,c,b)=>d.setFont('helvetica',b?'bold':'normal').setFontSize(t).setTextColor(...c);
 d.setProperties({title:lim(titulo)});if(!medir)d.addImage(CCB,'PNG',L,11,15,15*CCBR,'ccb','SLOW');{let q=15;const t=lim(titulo);S(q,AZUL,1);while(q>10&&d.getTextWidth(t)>132)d.setFontSize(q-=.5);d.text(d.splitTextToSize(t,134)[0],36,17)}
 let z=10.5;const t=lim(sub);S(z,pt);while(z>7&&d.getTextWidth(t)>156)d.setFontSize(z-=.5);d.text(d.splitTextToSize(t,158)[0],36,22.5);
 S(11,AZUL,1).text('SEMEL',194,17,{align:'right'});d.setDrawColor(212,217,226).setLineWidth(.3).line(L,29.5,194,29.5);
 f.dados=(l,y)=>{let alto=0;l.forEach(([a,b],i)=>{if(i%3==0&&i){y+=11.5+alto;alto=0}const x=L+[0,62,124][i%3];S(8,AZUL).text(a,x,y);const t=S(10,pt,1).splitTextToSize(lim(b),i==l.length-1&&i%3==0?W:58);d.text(t,x,y+4.6);alto=Math.max(alto,(t.length-1)*4.2)});return y+9.5+alto};
 f.tab=(y,head,body,larg,centro,o)=>{d.autoTable({startY:y,...(o?.W?{tableWidth:o.W}:{}),margin:{left:o?.L??L,right:o?.W?210-o.L-o.W:L,top:16,bottom:o?.pv?13.5:16},theme:'plain',head:o?.cab||[head],body,styles:{fontSize:o?.s||9,cellPadding:{vertical:o?.pv||1.02,horizontal:2.5},lineColor:[212,217,226],lineWidth:{bottom:.2},textColor:0,valign:'middle'},headStyles:{textColor:AZUL},columnStyles:larg,rowPageBreak:'avoid',didParseCell:c=>{if(c.section=='head'&&centro.includes(c.column.index)){c.cell.styles.halign='center';if(o?.ap)c.cell.styles.cellPadding={vertical:o.pv,horizontal:.3}}},didDrawCell:c=>{if(c.cell.raw?.tem){d.setFillColor(...AZUL);d.circle(c.cell.x+3.4,c.cell.y+c.cell.height/2,.5,'F')}}});return d.lastAutoTable.finalY};
 // instrumentos em meia folha: Y e o topo, alto e a altura que a tabela deve ocupar
 f.instr=(r,y,alto)=>{const si=semId(r),fs=famsDe(r),n=1+soma(fs.map(f=>1+f.g.flat().length)),Z=Math.max(.5,Math.min(1.45,((alto-9)/n-3.45)/2)),q=v=>({cellWidth:v,halign:'center',cellPadding:{vertical:Z,horizontal:.3}}),body=[];
  for(const f of fs){body.push([{content:`${f.n} (${pc(naipe(f,r),r.mus)})`,styles:FAIXA},{content:num(naipe(f,r)),styles:FAIXA},...(si?[]:[{content:num(metaF(f,r)),styles:FAIXA}])]);
   for(const g of f.g){const s=soma(g.map(n=>r.q[n]||0)),id=idealDe(r,f,g);g.forEach((n,j)=>{const tem=!!r.q[n],row=[{content:n,tem,styles:{cellPadding:{top:Z,bottom:Z,left:5.5,right:.5}}},{content:num(r.q[n]||0),styles:{textColor:!si&&COR[sit(s,id)]||0,fontStyle:'bold'}}];if(!j&&!si)row.push({content:num(id),rowSpan:g.length,styles:{textColor:COR.ok,fontStyle:'bold'}});body.push(row)})}}
  y=f.tab(y,si?['Instrumento','Quant.']:['Instrumento','Real','Ideal'],body,{1:q(15),2:q(15)},[1,2],{pv:Z,L,W:85,s:8.5,ap:1})+4.6;
  S(8,pt);d.setFillColor(...AZUL);d.circle(L+1.4,y-1,.5,'F');d.text('Presente no Ensaio',L+4.4,y);if(!si)LEG.forEach(([c,t],i)=>{const x=L+(i%2?0:42),z=y+(i?4.4:0);d.setFillColor(...COR[c]);d.roundedRect(x,z-2.4,2.8,2.8,.6,.6,'F');d.text(t,x+4.4,z)});return y+(si?0:4.4)};
 f.quadro=(tit,texto,y)=>{let o=S(9,pt).splitTextToSize(lim(texto),W-10);if(y+16>283.5){d.addPage();y=16}
  for(let p=0;o.length;p++){const k=Math.max(1,Math.floor((283.2-y-11.5)/4.4)),l=o.slice(0,k);o=o.slice(k);d.setFillColor(234,243,248);d.roundedRect(L,y,W,11.5+l.length*4.4,1.8,1.8,'F');S(9,AZUL,1).text(p?tit+' (Continuação)':tit,L+5,y+6.3);S(9,pt);l.forEach((t,i)=>d.text(t,L+5,y+11.6+i*4.4));y+=11.5+l.length*4.4;if(o.length){d.addPage();y=16}}return y};
 f.fim=()=>{const n=d.getNumberOfPages(),ag=new Date().toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'});for(let i=1;i<=n;i++){d.setPage(i);S(8,AZUL).text('SEMEL. Gerado em '+ag,L,291);d.text(`Página ${i} de ${n}`,194,291,{align:'right'})}return d};
 return f}
function fazPDF(r){const f=folha(nomeR(r),onde(r)),{d,L,S,pt,W}=f,E={},K=n=>{E.k=n;E.pv=1.02*n;E.lin8=3.25+2*E.pv},p=pecas(f,E),a=analisa([r],true,()=>true),y0=f.dados(info(r),37)+3,obs=r.obs||'Nenhuma observação registrada.',tem=famsDe(r).length>0,cheio=tem&&!famDe(r.tipo);
 // sobra para o meio da folha, ja contando as observacoes embaixo (as muito longas seguem na outra pagina)
 S(9,pt);const ho=11.5+Math.min(8,d.splitTextToSize(lim(obs),W-10).length)*4.4,H=283-ho-7-y0,t=totR(r),nb=r.min?3:5,bar=(n,l,c)=>l?.length&&(()=>p.qBarras(n,'Em relação ao ideal.',enu(l.slice(0,nb)),c));
 const cards=[()=>({t:'',o:'',h:13.5,d:(X,w,Y)=>{d.setFillColor(234,243,248);d.roundedRect(X,Y,w,13,1.4,1.4,'F');t.forEach(([n,v],i)=>{const c=X+w*(i+.5)/t.length;S(12,AZUL,1).text(String(v),c,Y+6,{align:'center'});S(8,pt).text(n,c,Y+10.3,{align:'center'})})}}),
  a.rosca&&(()=>p.qRosca(a)),bar('Mais Faltam',a.falta,[224,123,0]),bar('Mais Sobram',a.sobra,[202,52,56]),
  temVis(r)&&(()=>{const l=divVis(r);return{t:origem(r).t,o:notaO(origem(r)),h:E.lin8*(l.length+1)-1,d:(X,w,Y)=>p.tab(Y-1,['',...CABV(r)],l.map((z,i)=>i==2?p.faixa(z.map(String)):z.map(String)),4,15.5,{L:X,W:w,s:8,ap:1})}}),
  r.min&&(()=>{const MIN=minL(r),h=4.3*Math.min(1.3,E.k);return{t:'Ministério / Cargos',o:'',h:MIN.length*h+4.5,d:(X,w,Y)=>{MIN.forEach(([k,n],i)=>{const c=Y+2.6+i*h;S(8.5,pt).text(n,X,c);S(8.5,pt,1).text(String(r.min[k]||0),X+w-3,c,{align:'right'});d.setDrawColor(212,217,226).setLineWidth(.2).line(X,c+h-3,X+w,c+h-3)});const c=Y+MIN.length*h+3;S(8.5,[75,43,148],1).text('Total',X,c);d.text(String(soma(MIN.map(([k])=>r.min[k]||0))),X+w-3,c,{align:'right'})}}})].filter(Boolean);
 const alt=c=>c.h+(c.t?3.4:0)+(c.o?3.6:0),vao=()=>7.5*E.k,pilha=l=>soma(l.map(c=>alt(c())))+vao()*(l.length-1);
 // orquestra completa: instrumentos de um lado e quadros do outro. Nos demais, os quadros vao para a coluna mais curta
 const col=[[],[]],ht=tem&&!cheio?(2+soma(famsDe(r).map(f=>f.g.flat().length)))*(famDe(r.tipo)=='Cordas'?6:5)+15:0;K(1);if(cheio)col[1]=cards;else for(const c of cards){const m=[ht+pilha(col[0]),pilha(col[1])];col[tem&&!col[1].length||m[1]+3<m[0]?1:0].push(c)}
 let k=cheio?1.45:1;K(k);while(k>.72&&Math.max(cheio?0:ht+pilha(col[0]),pilha(col[1]))>H)K(k-=.03);
 const base=[y0,y0];if(tem)base[0]=f.instr(r,y0-3,cheio?H+3:ht)+(cheio?0:10);
 col.forEach((l,i)=>{let Y=base[i];
  // o que sobra na coluna vira espaco entre os quadros
  const livre=cheio&&i?Math.max(0,Math.min(9,(H-pilha(l))/Math.max(1,l.length-1))):0;
  l.forEach((q,j)=>{const c=q(),X=L+i*93;if(c.t){S(10.5,AZUL,1).text(c.t,X,Y+2.4);if(c.o)p.cabe(c.o,X,Y+6.4,85,8);Y+=c.o?7:3.4;Y+=c.o?0:1}c.d(X,85,Y);const g=vao()+livre;Y+=c.h-(c.t&&!c.o?1:0);if(j<l.length-1)d.setDrawColor(222,227,234).setLineWidth(.2).line(X,Y+g/2,X+85,Y+g/2);Y+=g});if(l.length)base[i]=Y-vao()-livre});
 let fim=Math.max(...base);if(col[1].length)p.divide(y0-1,fim);
 // ensaio de uma familia so: o resto da pagina vira a secao de graficos
 const g=graficosDe(r);if(g){const u=g.rot,todos=[['inst',g.inst&&(w=>p.qRosca({fam:g.inst,n:1,tit:'Instrumentos'}))],['qtd',g.qtd?.length&&(w=>p.qQtd('Quantidade por Instrumento',g.qtd,rgb(g.cor)))],['vis',g.vis&&(w=>p.qRosca({fam:g.vis,n:1,tit:origem(r).t,o:notaO(origem(r)),rot:u}))],['min',g.min&&(w=>p.qBarras('Ministério / Cargos','',g.min,[123,79,214]))],['evo',g.evo&&(w=>({...p.qEvo(g.evo,w),t:TEVO,o:NEVO}))]].filter(z=>z[1]);
  const fila=l=>{const e=l.filter(z=>z[0]=='evo'),o=l.filter(z=>z[0]!='evo'),n=[];if(o.length%2&&e.length)o.push(...e.splice(0));for(let i=0;i<o.length;i+=2)n.push(o.slice(i,i+2).map(z=>z[1]));if(e.length)n.push([e[0][1]]);return n},
   larg=x=>x.length>1?85:W,altF=x=>Math.max(...x.map(q=>{const c=q(larg(x));return c.h+(c.o?7:4.4)})),gap=()=>9*E.k,tot=l=>soma(l.map(altF))+gap()*(l.length-1),Y0=fim+18,livre=283-ho-8-Y0;
  let l=todos;E.solto=1;K(.74);for(const x of['min','qtd','vis','inst'])if(tot(fila(l))>livre)l=l.filter(z=>z[0]!=x);
  if(l.length&&tot(fila(l))<=livre){const n=fila(l);let k=2.1;K(k);while(k>.74&&tot(n)>livre)K(k-=.03);const sobra=Math.min(20,Math.max(0,livre-tot(n))/n.length);
   d.setFillColor(...AZUL);d.roundedRect(L,fim+6,W,7.5,1.4,1.4,'F');S(10.5,[255,255,255],1).text('Gráficos',L+4,fim+11.1);let Y=Y0+sobra/2;
   n.forEach((x,i)=>{const h=altF(x),w=larg(x);x.forEach((q,j)=>{const c=q(w),X=L+j*93;S(10.5,AZUL,1).text(c.t,X,Y+2.4);if(c.o)p.cabe(c.o,X,Y+6.4,85,8);c.d(X,w,Y+(c.o?7:4.4))});if(x.length>1)p.divide(Y,Y+h);Y+=h+gap()+sobra;if(i<n.length-1)d.setDrawColor(222,227,234).setLineWidth(.2).line(L,Y-(gap()+sobra)/2,L+W,Y-(gap()+sobra)/2)});fim=283-ho-6}}
 f.quadro('Observações',obs,Math.max(fim+6,cheio?283-ho:0));return f.fim()}
/* preferencias: nome, e-mail, senha e o jeito de usar o app. Quem grava no sistema e o servidor, so na linha da propria pessoa */
const PADRAO={min:[],cg:'',tela:'novo'};let PREF={...PADRAO};
function lePref(){try{PREF={...PADRAO,...JSON.parse(store.get('pref-'+usuario)||'{}')}}catch{PREF={...PADRAO}}}
function guardaPref(p){PREF={...PADRAO,...p};store.set('pref-'+usuario,JSON.stringify(PREF))}
async function mudaPref(x){const antes=PREF,v=versao;guardaPref({...PREF,...x});telaPref();try{await chama('preferencias',{pref:PREF})}catch(e){if(v!=versao)return;guardaPref(antes);telaPref();falhou(e,v)}}
function acessoDe(){const r=[...new Set(IG.map(i=>i[2]))],s=[...new Set(IG.map(i=>i[1]))];return IG.length==1?ccb(IG[0][0]):r.length==1&&INT.includes('r|'+r[0])?`${rot2('Regional',r[0])}, ${IG.length} congregações`:s.length==1?`${rot2('Setor',s[0])}, ${IG.length} congregações`:IG.length+' congregações'}
function telaPref(){const li=(t,v,k)=>`<div class="fi"><div><h3>${t}</h3><p>${esc(v)}</p></div>${k?`<button type="button" class="o" data-e="${k}" aria-label="Alterar ${t}">Alterar</button>`:''}</div>`,tm=store.get('tema')||'',seg=(k,v,l)=>`<div class="seg s${l.length}" role="group">${l.map(([x,t])=>`<button type="button" data-${k}="${x}" aria-pressed="${v==x}">${t}</button>`).join('')}</div>`;
 $('pfc').innerHTML=`<section class="card fim pf"><h2>Seus dados</h2><div>${li('Nome',nome||'Não informado','nome')}${li('E-mail',usuario,'email')}${li('Senha','••••••••','senha')}${li('Acesso',acessoDe())}</div></section>
 <section class="card fim pf"><h2>Contagem de Ministério / Cargos</h2><p class="m2">Mostra o quadro Ministério / Cargos ao registrar estes tipos de Ensaio.</p><div>${GRU.map(g=>`<button type="button" class="chv" role="switch" data-g="${g}" aria-checked="${PREF.min.includes(g)}"><span>${g}</span><i></i></button>`).join('')}</div></section>
 <section class="card fim pf"><h2>Ao abrir o app</h2><div class="rotp"><span class="rot">Tela inicial</span>${seg('tl',PREF.tela,[['novo','Registrar'],['hist','Relatórios']])}</div>${IG.length>1?`<div>${li('Congregação já selecionada',IG.some(i=>i[0]==PREF.cg)?PREF.cg:'Nenhuma','cg')}</div>`:''}</section>
 <section class="card fim pf"><h2>Sincronização</h2><div class="fi"><div><h3>Dados do sistema</h3><p id="hs"></p></div><button type="button" class="o" id="sinc"><svg class="ic" viewBox="0 0 24 24"><path d="M3 12a9 9 0 0 1 15.4-6.3L21 8M21 3v5h-5M21 12a9 9 0 0 1-15.4 6.3L3 16M3 21v-5h5"/></svg>Sincronizar</button></div></section>
 <section class="card fim pf"><h2>Tema</h2>${seg('tm',tm,[['light','Claro'],['dark','Escuro'],['','Automático']])}</section>`;pintaHora()}
$('pfc').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id=='sinc')return sincroniza();
 if(d.g)mudaPref({min:PREF.min.includes(d.g)?PREF.min.filter(x=>x!=d.g):[...PREF.min,d.g]});
 else if(d.tl)mudaPref({tela:d.tl});
 else if('tm'in d){store.set('tema',d.tm);root.dataset.tema=d.tm||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');rotT();telaPref()}
 else if(d.e=='cg')escolheCg();else if(d.e)alteraDado(d.e)};
function escolheCg(){const l=['',...IG.map(i=>i[0])];$('sc').innerHTML=`<div class="sh"><h2>Congregação já selecionada</h2></div>${l.length>9?'<input id="cb" placeholder="Buscar" aria-label="Buscar congregação">':''}${l.map(v=>`<button class="op" data-o="${esc(v)}" aria-pressed="${v==PREF.cg}"><span>${esc(v||'Nenhuma')}</span>${OK}</button>`).join('')}`;
 const os=$('sc').querySelectorAll('.op');if($('cb'))$('cb').oninput=e=>os.forEach(o=>o.hidden=!norm(o.dataset.o).includes(norm(e.target.value)));os.forEach(o=>o.onclick=()=>{fecha('sh');mudaPref({cg:o.dataset.o})});mostraD('sh')}
// o que esta errado no formulario: [mensagem, campo]
function erroDado(k,a,s){if(k=='nome')return!a&&['Escreva o seu nome.','pa'];
 if(k=='email'&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a))return['Escreva um e-mail válido.','pa'];if(k=='email'&&a.toLowerCase()==usuario.toLowerCase())return['Este já é o seu e-mail.','pa'];
 if(!s)return['Digite a senha atual.','ps'];if(k=='email')return;
 return a.length<6?['A senha nova precisa ter pelo menos 6 caracteres.','pa']:a!=$('pb').value?['As duas senhas novas estão diferentes.','pb']:a==s&&['A senha nova é igual à atual.','pa']}
function alteraDado(k){const cp=(id,t,x)=>`<label><span>${t}</span><input id="${id}" ${x}></label>`,sen=(id,t,a)=>`<div class="sen"><label for="${id}"><span>${t}</span></label><div><input id="${id}" type="password" autocomplete="${a}" maxlength="60" autocapitalize="none" autocorrect="off" spellcheck="false"><button type="button" class="vs" aria-label="Mostrar senha">${$('vs').innerHTML}</button></div></div>`;
 $('sc').innerHTML=`<form id="pff" class="pff" novalidate><div class="sh"><h2>${{nome:'Alterar Nome',email:'Alterar E-mail',senha:'Alterar Senha'}[k]}</h2></div>${k=='nome'?cp('pa','Nome','maxlength="80" autocomplete="name"'):k=='email'?cp('pa','E-mail novo','type="email" autocomplete="off" autocapitalize="none" maxlength="120"')+sen('ps','Senha atual','current-password')+'<p class="dica">Depois de alterar, você sairá do app e entrará de novo com o e-mail novo.</p>':sen('ps','Senha atual','current-password')+sen('pa','Senha nova','new-password')+sen('pb','Repita a senha nova','new-password')}<p id="pe" class="erro" role="alert" hidden></p><button class="p" id="pok">Salvar</button><button type="button" class="t cheio" id="pcx">Cancelar</button></form>`;
 if(k=='nome')$('pa').value=nome;$('pcx').onclick=()=>fecha('sh');$('pff').oninput=()=>$('pe').hidden=true;$('sc').querySelectorAll('.vs').forEach(b=>b.onclick=()=>{const i=b.previousElementSibling,v=i.type=='password';i.type=v?'text':'password';b.classList.toggle('vendo',v);b.setAttribute('aria-label',v?'Ocultar senha':'Mostrar senha');i.focus()});
 $('pff').onsubmit=async e=>{e.preventDefault();if($('pok').disabled)return;const a=k=='senha'?$('pa').value:$('pa').value.trim(),s=$('ps')?.value||'',x=erroDado(k,a,s),mal=(t,c)=>{$('pe').textContent=t;$('pe').hidden=false;if(c)$(c).focus()};
  if(x)return mal(...x);const v=versao;$('pok').disabled=true;$('pok').textContent='Salvando...';
  try{const r=await chama('perfil',{[k]:a,...(k=='nome'?{}:{senhaAtual:s})});if(v!=versao)return;fecha('sh');if(k=='email')return trocouEmail(a);
   if(r.token)store.set('token',r.token);if(k=='nome'){nome=a;store.set('nome',a)}telaPref();avisa(k=='nome'?'Nome alterado.':'Senha alterada.')}
  catch(z){if(v!=versao)return;if(z.codigo=='sessao'){fecha('sh');return sai(z.message)}mal(z.message);$('pok').disabled=false;$('pok').textContent='Salvar'}};
 mostraD('sh')}
// os rascunhos deste aparelho passam para o e-mail novo, e a pessoa entra de novo
function trocouEmail(a){const de='semel-rasc-'+usuario+'-';try{for(const c of Object.keys(localStorage).filter(c=>c.startsWith(de))){localStorage.setItem('semel-rasc-'+a+'-'+c.slice(de.length),localStorage.getItem(c));localStorage.removeItem(c)}}catch{}
 usuario=a;store.set('usuario',a);guardaPref(PREF);sai();avisa('E-mail alterado. Entre com o e-mail novo.')}
// aviso de versao nova: ao tocar, reabre na mesma tela. O que estava preenchido volta pelo rascunho
function novidade(){$('nov').hidden=false}
const telaAgora=()=>$('app').hidden?'':['hist','per','lix','pref'].find(k=>!$(k).hidden)||'novo';
$('novb').onclick=()=>{if($('bs').disabled||ocupado)return;try{sessionStorage.setItem('semel-volta',telaAgora()||'login')}catch{}$('novb').disabled=true;$('novb').textContent='Atualizando...';location.reload()};
// o gerador de PDF e pesado: carrega depois que a tela ja abriu
let libs;const carregaPDF=()=>libs??=['vendor/jspdf.umd.min.js','vendor/jspdf.plugin.autotable.min.js'].reduce((p,u)=>p.then(()=>new Promise((ok,nao)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=nao;document.head.append(s)})),Promise.resolve()).catch(e=>{libs=null;throw e});
setTimeout(()=>carregaPDF().catch(()=>{}),1500);
// antes de gerar: o nome ja vem pronto, e da para trocar
const limpo=t=>t.replace(/[\\/:*?"<>|\n]/g,' ').replace(/\s+/g,' ').replace(/\.pdf\s*$/i,'').trim();
function pdf(r){const padrao=limpo(r.per?r.arquivo:`${nomeT(r)} - ${juntaE(r.igs)} - ${br(r.data).replace(/\//g,'-')}`);
 $('sc').innerHTML=`<div class="sh"><h2>Gerar PDF</h2><button class="t" id="cx">Cancelar</button></div><p class="dica">Gere direto ou edite o nome antes.</p><label for="np"><span>Nome do Arquivo</span></label><textarea id="np" rows="2" maxlength="120" enterkeyhint="done">${esc(padrao)}</textarea><button class="p vm" id="gp">Gerar PDF</button>`;
 const gera=async()=>{const n=(limpo($('np').value)||padrao)+'.pdf';$('gp').disabled=true;try{await carregaPDF();entrega(r.per?fazPDFP(r):fazPDF(r),n)}catch(e){console.error(e);avisa('Não foi possível gerar o PDF. Tente de novo.')}fecha('sh')};
 $('cx').onclick=()=>fecha('sh');$('gp').onclick=gera;$('np').onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();e.target.blur()}};mostraD('sh')}
/* modelos para imprimir e preencher a mao: so o que o registro pede, um para cada servico */
const BXI='<svg class="ic" viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',nomeM=t=>limpo('Modelo - '+t)+'.pdf',erroM=e=>{console.error(e);avisa('Não foi possível gerar o modelo. Tente de novo.')};
$('modelo').onclick=()=>{fecha('mn');$('sc').innerHTML=`<div class="sh"><h2>Baixar Modelo</h2><button class="t" id="cx">Fechar</button></div><p class="dica">O modelo vem em branco, para imprimir e preencher à mão.</p>${TIPOS.map(t=>`<div class="fi mo"><div><h3>${t}</h3></div><span><button type="button" class="o" data-ve="${t}" aria-label="Ver o modelo de ${t}">Ver</button><button type="button" class="o" data-bx="${t}" aria-label="Baixar o modelo de ${t}">${BXI}Baixar</button></span></div>`).join('')}`;
 $('cx').onclick=()=>fecha('sh');$('sc').querySelectorAll('[data-ve],[data-bx]').forEach(b=>b.onclick=()=>b.dataset.ve?verModelo(b.dataset.ve,b):baixaModelo(b.dataset.bx,b));mostraD('sh')};
async function baixaModelo(t,b){if(b.disabled)return;b.disabled=true;try{await carregaPDF();await entrega(fazModelo(t),nomeM(t))}catch(e){erroM(e)}b.disabled=false}
// mostra o modelo na tela: o mesmo desenho do PDF, copiado para uma imagem que aceita zoom
document.body.insertAdjacentHTML('beforeend','<dialog id="vmd" tabindex="-1" aria-label="Modelo"><div class="topo"><h2 id="vmt"></h2><button type="button" class="pdf" id="vmb">Baixar</button><button type="button" class="ico" id="vmx" aria-label="Fechar"><svg class="ic" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div id="vmc"></div></dialog>');
$('vmx').onclick=()=>fecha('vmd');$('vmd').addEventListener('cancel',e=>{e.preventDefault();fecha('vmd')});$('vmd').addEventListener('click',e=>{if(e.target.id=='vmd')fecha('vmd')});
$('vmc').onclick=e=>{const c=$('vmc'),q=c.firstElementChild?.getBoundingClientRect();if(!q||matchMedia('(min-width:700px)').matches)return;const px=(e.clientX-q.left)/q.width,py=(e.clientY-q.top)/q.height,g=c.classList.toggle('gr');if(g){const n=c.firstElementChild.getBoundingClientRect();c.scrollLeft=px*n.width-c.clientWidth/2;c.scrollTop=py*n.height-c.clientHeight/2}};
async function verModelo(t,b){if(b.disabled)return;b.disabled=true;try{await carregaPDF();$('vmt').textContent=t;$('vmc').className='';$('vmc').innerHTML=desenhoModelo(t)+'<p class="m2">Toque na folha para ampliar.</p>';$('vmb').onclick=()=>baixaModelo(t,$('vmb'));mostraD('vmd');$('vmc').scrollTop=0}catch(e){erroM(e)}b.disabled=false}
function desenhoModelo(t){const o=[],e={dc:'#000',lw:.2,fc:'#000',tc:'#000',fs:10,b:0},cor=c=>`rgb(${(c.length<3?[c[0],c[0],c[0]]:c).join()})`,n=x=>+x.toFixed(3),pinta=m=>`fill="${/F/.test(m)?e.fc:'none'}"${m=='F'?'':` stroke="${e.dc}" stroke-width="${e.lw}"`}`;
 espia=d=>{const liga=(k,f)=>{const v=d[k];d[k]=(...a)=>{f(...a);v.apply(d,a);return d}};
  liga('setDrawColor',(...c)=>e.dc=cor(c));liga('setFillColor',(...c)=>e.fc=cor(c));liga('setTextColor',(...c)=>e.tc=cor(c));liga('setLineWidth',w=>e.lw=w);liga('setFontSize',q=>e.fs=q);liga('setFont',(f,b)=>e.b=b=='bold');
  liga('line',(a,b,c,f)=>o.push(`<path d="M${n(a)} ${n(b)}L${n(c)} ${n(f)}" stroke="${e.dc}" stroke-width="${e.lw}"/>`));liga('circle',(x,y,r,m='S')=>o.push(`<circle cx="${n(x)}" cy="${n(y)}" r="${r}" ${pinta(m)}/>`));
  liga('roundedRect',(x,y,w,h,r,_,m='S')=>o.push(`<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${r}" ${pinta(m)}/>`));liga('addImage',(i,_,x,y,w,h)=>o.push(`<image href="${i}" x="${x}" y="${y}" width="${w}" height="${n(h)}"/>`));
  liga('text',(v,x,y,p)=>o.push(`<text x="${n(p?.align=='right'?x-d.getTextWidth(v):x)}" y="${n(y)}" font-size="${n(e.fs*.35278)}" font-weight="${e.b?700:400}" fill="${e.tc}" textLength="${n(d.getTextWidth(v))}" lengthAdjust="spacingAndGlyphs">${esc(v)}</text>`))};
 try{fazModelo(t)}finally{espia=0}return`<svg viewBox="0 0 210 297" role="img" aria-label="Modelo de ${esc(t)}" font-family="Helvetica,Arial,sans-serif">${o.join('')}</svg>`}
function fazModelo(t){const f=folha(t,'Congregação Cristã no Brasil'),{d,L,S}=f,D=194,W=87.5,PR=[20,26,36],BO=[196,207,219],CP=[150,163,180],SU=[238,244,249],local=t=='Ensaio Local',min=PREF.min.includes(GRU.find(g=>t.startsWith(g)));let y=37;
 const quadro=(x,yy,w,h,cheio)=>{d.setDrawColor(...BO).setLineWidth(.25);if(cheio)d.setFillColor(...SU);d.roundedRect(x,yy,w,h,2,2,cheio?'FD':'S')},
  // campo com o nome dentro, em cima, e o espaco livre para escrever
  campo=(rot,x,yy,w)=>{quadro(x,yy,w,14);S(8.5,AZUL,1).text(rot,x+3,yy+4.6)},
  caixa=(x,yy,w,h,forte)=>{d.setFillColor(255,255,255).setDrawColor(...(forte?AZUL:CP)).setLineWidth(forte?.3:.25).roundedRect(x,yy,w,h,1.3,1.3,'FD')},
  marca=(x,rot,yy)=>{caixa(x,yy-3.4,4.2,4.2);S(9.5,PR).text(rot,x+6,yy)},
  pontos=(a,b,yy)=>{d.setFillColor(...CP);for(let x=b;x>a;x-=1.7)d.circle(x,yy,.16,'F')};
 campo('Congregação',L,y,130);campo('Data',L+133,y,45);S(11,CP).text('/',L+148,y+11).text('/',L+162,y+11);y+=17;
 if(local){campo('Ensaio Conjunto',L,y,178);marca(L+3,'Não',y+11);marca(L+20,'Sim, com:',y+11)}else{campo('Setores',L,y,130);quadro(L+133,y,45,14);marca(L+137,'Toda a Regional',y+8.4)}
 y+=17;campo('Atendimento',L,y,178);y+=17;
 const so=famDe(t),q=FAM.filter(x=>so?x.n==so:!x.sem).map(x=>({n:x.n,c:rgb(x.c),l:x.g.flat()}));
 if(so!='Organistas')q.push({n:'Outros',c:[123,79,214],l:['Outros Instrumentos'],dica:'Escreva quais são nas Observações'});if(temOrg(t))q.push({n:'Organistas',c:[194,24,91],l:['Total de Organistas'],junto:so!='Organistas'});if(so!='Organistas')q.push({tot:1,l:[]});
 q.push({n:'Visitantes',c:[90,180,224],l:[...(temMus(t)?['Músicos Visitantes']:[]),...(temOrg(t)?['Organistas Visitantes']:[])]});if(min)q.push({n:'Ministério / Cargos',c:[96,110,130],l:cargosDe(t).map(k=>CAR[k])});
 // cada quadro: titulo, linhas e folga embaixo. A coluna mais curta estica um pouco para as duas terminarem juntas
 const TT=9,FO=1.8,GA=3,AT=11,lin=z=>z.l.length+(z.dica?.35:0),fixo=c=>soma(c.map(z=>z.tot?AT:TT+FO))+(c.length-1)*GA,linhas=c=>soma(c.map(lin)),est=c=>fixo(c)+linhas(c)*6;
 let col=[[],[]];const un=[];for(const z of q)z.tot||z.junto?un[un.length-1].push(z):un.push([z]);for(const u of un)col[est(col[1])<est(col[0])?1:0].push(...u);
 // se sobrar vazio em um lado, procura a divisao mais equilibrada
 const falta=c=>{const a=est(c[0]),b=est(c[1]);return c[1].length?Math.abs(a-b)/(linhas(a<b?c[0]:c[1])*6):9};
 if(falta(col)>.3)for(let m=0;m<2**(un.length-1);m++){const c=[[],[]];un.forEach((u,i)=>c[i&&m>>i-1&1].push(...u));if(falta(c)<falta(col)-.01)col=c}
 // com todas as familias, a ordem e fixa: Cordas e Metais de um lado; Madeiras, Outros, Organistas e o total do outro
 if(!so){const g=n=>q.filter(z=>n.includes(z.n)),M='Ministério / Cargos';col=[[...g(['Cordas','Metais']),...g([min?M:'Visitantes'])],[...g(['Madeiras','Outros','Organistas']),q.find(z=>z.tot),...(min?g(['Visitantes']):[])]]}
 const livre=284-(local?25:27)-y,h=Math.min(8.8,...col.filter(c=>c.length).map(c=>(livre-fixo(c))/linhas(c))),alt=c=>fixo(c)+linhas(c)*h,H=Math.max(...col.map(alt));
 col.forEach((c,i)=>{const X=L+i*(W+3),hc=Math.min(h*1.6,(H-fixo(c))/linhas(c));let Y=y;
  c.forEach((z,k)=>{if(z.tot){d.setFillColor(...SU).setDrawColor(...BO).setLineWidth(.25).roundedRect(X,Y,W,AT,2,2,'FD');const m=Y+AT/2;S(11,AZUL,1).text(temOrg(t)?'Total de Músicos e Organistas':'Total de Músicos',X+4,m+1.4);caixa(X+W-20,m-3.4,16.5,6.8,1);Y+=AT+GA;return}
   const a=k==c.length-1&&hc<h*1.6?y+H-Y:TT+FO+lin(z)*hc;quadro(X,Y,W,a);d.setFillColor(...z.c).circle(X+4.4,Y+5.3,1.1,'F');S(11,AZUL,1).text(z.n,X+7.4,Y+6.6);let P=Y+TT;const bh=Math.min(hc-1.2,7.2);
   for(const m of z.l){const c0=P+hc/2;S(10,PR).text(m,X+4,c0+1.2);pontos(X+6+d.getTextWidth(m),X+W-23,c0+1);caixa(X+W-20,c0-bh/2,16.5,bh);P+=hc}
   if(z.dica)S(8,PR).text(z.dica,X+4,P+1.6);
   Y+=a+GA})});
 y+=H+GA;quadro(L,y,178,286-y);S(8.5,AZUL,1).text('Observações',L+3,y+4.8);if(temMus(t))S(8,PR).text('Se preencheu Outros Instrumentos, escreva aqui quais são.',L+25,y+4.8);d.setDrawColor(222,229,236).setLineWidth(.2);for(let Y=y+13;Y<283;Y+=8)d.line(L+3,Y,D-3,Y);
 return d}
// no celular abre o painel de compartilhar (salvar, WhatsApp, imprimir); no computador baixa o arquivo
async function entrega(doc,n){const arq=new File([doc.output('blob')],n,{type:'application/pdf'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[arq]})){try{await navigator.share({files:[arq]})}catch(e){if(e.name!='AbortError')doc.save(n)}}else doc.save(n)}

/* instalar como app */
let convite;addEventListener('beforeinstallprompt',e=>{e.preventDefault();convite=e;$('inst').hidden=false});
$('inst').onclick=async()=>{fecha('mn');convite?.prompt();convite=null;$('inst').hidden=true};
if('serviceWorker'in navigator){const sw=navigator.serviceWorker,tinha=!!sw.controller;let ultima=0;
 sw.register('sw.js').catch(()=>{});
 // trocou o proprio sw.js: a pagina aberta ainda e a antiga
 sw.addEventListener('controllerchange',()=>{if(tinha)novidade()});
 const confere=async()=>{if(document.hidden||!navigator.onLine||Date.now()-ultima<60000)return;ultima=Date.now();const r=await sw.ready.catch(()=>null);if(!r?.active)return;r.update().catch(()=>{});const c=new MessageChannel;c.port1.onmessage=e=>{if(e.data)novidade()};r.active.postMessage('confere',[c.port2])};
 // ao abrir, ao voltar para o app e a cada 10 minutos com ele aberto
 setTimeout(confere,2500);document.addEventListener('visibilitychange',confere);setInterval(confere,600000)}

/* abertura: quem ja entrou volta direto, mesmo sem internet, e os dados sao atualizados em seguida */
if(store.get('token')){try{IG=JSON.parse(store.get('igrejas')||'[]');TCG=JSON.parse(store.get('todas')||'[]');if(!TCG.length)TCG=IG;[REG,LIX]=['reg','lix'].map(k=>JSON.parse(store.get(k)||'[]').map(r=>({...r,igs:r.igs||[r.ig[0]],abr:r.abr||''})));INT=JSON.parse(store.get('int')||'[]');SAL=JSON.parse(store.get('sal')||'[]');ORQ=JSON.parse(store.get('orq')||'[]')}catch{}usuario=store.get('usuario')||'';nome=store.get('nome')||'';let v='';try{v=sessionStorage.getItem('semel-volta')||'';sessionStorage.removeItem('semel-volta')}catch{}entra(v=='novo'?v:'');if(['hist','lix','per','pref','diag'].includes(v))document.addEventListener('DOMContentLoaded',()=>ve(v));if(v)avisa('Pronto! O SEMEL está na versão mais nova.');atualiza()}
else $('u').value=store.get('usuario')||'';
