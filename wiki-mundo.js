var ZAP='5545998149999';
document.querySelectorAll('.zap-link').forEach(function(a){a.href='https://wa.me/'+ZAP+'?text='+encodeURIComponent(a.dataset.msg);a.target='_blank';a.rel='noopener'});
var $=function(id){return document.getElementById(id)};
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function fmt(n){return Number(n||0).toLocaleString('pt-BR')}
function pct(c){c=+c;return (c>=1?c.toLocaleString('pt-BR',{maximumFractionDigits:2}):c.toLocaleString('pt-BR',{maximumFractionDigits:4}))+'%'}
function ic(name,cls,title){if(!name)return '<span class="ic '+(cls||'')+'"></span>';return '<img class="ic '+(cls||'')+'" src="icons/'+String(name).toLowerCase()+'.png" alt="" loading="lazy"'+(title?' title="'+esc(title)+'"':'')+' onerror="this.style.visibility=\'hidden\'">'}
function kv(k,v){return '<div><span>'+k+'</span><b>'+v+'</b></div>'}
var TIPOS={Monster:'Monstro',RaidBoss:'Raid Boss',GrandBoss:'Grand Boss (épico)',Folk:'NPC',Merchant:'Mercador',Teleporter:'Gatekeeper',Warehouse:'Armazém',Trainer:'Treinador',Guard:'Guarda',Defender:'Defensor de castelo',Adventurer:'Guild de aventureiros',Fisherman:'Pescador',PetManager:'Pet Manager',Auctioneer:'Leiloeiro',OlympiadManager:'Olympiad',ClanHallManager:'Clan Hall',ClanHallDoorman:'Porteiro de Clan Hall',CastleDoorman:'Porteiro de castelo',VillageMasterFighter:'Mestre (Lutador)',VillageMasterMystic:'Mestre (Místico)',VillageMasterPriest:'Mestre (Sacerdote)',VillageMasterOrc:'Mestre Orc',VillageMasterDElf:'Mestre Elfo Negro',VillageMasterDwarf:'Mestre Anão',DungeonGatekeeper:'Gatekeeper de dungeon',SepulcherNpc:'Four Sepulchers',SepulcherMonster:'Monstro (Sepulchers)',RiftInvader:'Monstro (Rift)',FestivalMonster:'Monstro (Festival)',FestivalGuide:'Festival of Darkness',FeedableBeast:'Fera domável',Chest:'Baú',DawnPriest:'Sacerdote do Dawn',DuskPriest:'Sacerdote do Dusk',SignsPriest:'Seven Signs',FriendlyMob:'Monstro amigável',ClassMaster:'Class Master',RaceManager:'Corrida de monstros',Doorman:'Porteiro'};
function tipoNome(t){return TIPOS[t]||t||''}
var ATK={SWORD:'Espada',BLUNT:'Contundente',DAGGER:'Adaga',BOW:'Arco',POLE:'Lança',FIST:'Soco',DUAL:'Duas espadas',DUALFIST:'Punhos',ETC:'Outro',BIGSWORD:'Espada 2 mãos',BIGBLUNT:'Contundente 2 mãos'};
var RACA_TXT={UNDEAD:'Criaturas trazidas da morte por magia negra ou maldição. Fracas contra ataques sagrados.',ANIMAL:'Animais comuns da natureza.',BEAST:'Feras selvagens e mais perigosas que os animais comuns.',DRAGON:'Dragões e criaturas dracônicas, muito resistentes.',FAIRY:'Fadas e seres mágicos da floresta.',DIVINE:'Seres divinos ligados aos deuses.',CONSTRUCT:'Criaturas artificiais, golens e máquinas.',ELEMENTAL:'Espíritos ligados aos elementos.',DEMONIC:'Demônios do submundo.',HUMANOID:'Criaturas de forma humana, como orcs selvagens e lizardmen.',BUG:'Insetos e aracnídeos.',GIANT:'Gigantes da era antiga.',PLANT:'Plantas e criaturas vegetais.',HUMAN:'Humanos.',ELF:'Elfos.',DARK_ELF:'Elfos Negros.',ORC:'Orcs.',DWARF:'Anões.',ETC:'Outras criaturas.',SIEGE_WEAPON:'Armas de cerco.',CASTLE_GUARD:'Guardas de castelo.',MERCENARY:'Mercenários.'};
var NPCS=[],LOC={},QL=[],QN={},IT={},_npcBk={},_skd=null;
function getJ(u){return fetch(u).then(function(r){if(!r.ok)throw r.status;return r.json()})}
function inicia(cb){
  Promise.all([getJ('dados/npcs.json'),getJ('dados/locais.json'),getJ('dados/quests.json'),getJ('dados/itens.json')]).then(function(r){
    NPCS=r[0];LOC=r[1];QL=r[2];IT=r[3];QL.forEach(function(q){QN[q[0]]=q[1]});cb();
  }).catch(function(){$('view').innerHTML='<div class="vazio">Não consegui carregar os dados. Atualize a página.</div>'});
}
function npcDet(id,cb){var k=Math.floor(id/100);if(_npcBk[k])return cb(_npcBk[k][id]);getJ('dados/npc/'+k+'.json').then(function(d){_npcBk[k]=d;cb(d[id])}).catch(function(){cb(null)})}
function carregaSkills(cb){if(_skd)return cb(_skd);getJ('skills.json').then(function(a){_skd={};a.forEach(function(s){_skd[s.id]=s});cb(_skd)}).catch(function(){_skd={};cb(_skd)})}
/* mapa */
function mapaHTML(pts,area){
  if(!pts||!pts.length) return '<div class="mapa"><img class="m" src="mundo.jpg" alt="Mapa do mundo de Lineage 2" data-cx="900" data-cy="1300" data-z="0.25"><div class="sem">Sem local fixo no mapa<br>(instância, evento, quest ou spawn especial).</div></div>';
  var sx=0,sy=0;pts.forEach(function(p){sx+=p[0];sy+=p[1]});
  var cx=sx/pts.length,cy=sy/pts.length, mx=0;pts.forEach(function(p){mx=Math.max(mx,Math.abs(p[0]-cx),Math.abs(p[1]-cy))});
  var z=mx>250?0.6:1;
  return '<div class="mapa" data-cx="'+cx+'" data-cy="'+cy+'" data-z="'+z+'"><div class="zb"><a data-zm="1.25">+</a><a data-zm="0.8">−</a><a data-zm="0" title="Mundo todo">◎</a></div><div class="lay" style="position:absolute;left:0;top:0;transform-origin:0 0"><img class="m" src="mundo.jpg" alt="Mapa do mundo de Lineage 2" draggable="false">'+pts.map(function(p){return '<span class="pt" style="left:'+p[0]+'px;top:'+p[1]+'px'+(area?';width:26px;height:26px;margin:-13px 0 0 -13px;background:rgba(255,40,40,.55)':'')+'"></span>'}).join('')+'</div></div>';
}
function ligaMapa(){
  document.querySelectorAll('.mapa').forEach(function(m){
    var lay=m.querySelector('.lay'); if(!lay){var im=m.querySelector('img.m');var W=m.clientWidth;im.style.transform='scale('+(W/1812)+')';return}
    var cx=+m.dataset.cx,cy=+m.dataset.cy,z=+m.dataset.z,W=m.clientWidth,H=m.clientHeight,tx,ty;
    function lim(){var mw=1812*z,mh=2620*z;tx=Math.min(0,Math.max(W-mw,tx));ty=Math.min(0,Math.max(H-mh,ty));if(mw<W)tx=(W-mw)/2;if(mh<H)ty=(H-mh)/2}
    function centra(){tx=W/2-cx*z;ty=H/2-cy*z;lim();ap()}
    function ap(){lay.style.transform='translate('+tx+'px,'+ty+'px) scale('+z+')';lay.querySelectorAll('.pt').forEach(function(p){p.style.transform='scale('+(1/Math.max(z,.35))+')'})}
    centra();
    m.querySelectorAll('[data-zm]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var f=+b.dataset.zm;var px=(W/2-tx)/z,py=(H/2-ty)/z;if(f===0){z=Math.min(W/1812,H/2620);cx=906;cy=1310;centra();return}z=Math.max(0.15,Math.min(2.5,z*f));tx=W/2-px*z;ty=H/2-py*z;lim();ap()}});
    var d=null;
    m.onpointerdown=function(e){if(e.target.closest('.zb'))return;d=[e.clientX,e.clientY,tx,ty];m.setPointerCapture(e.pointerId);m.style.cursor='grabbing'};
    m.onpointermove=function(e){if(!d)return;tx=d[2]+e.clientX-d[0];ty=d[3]+e.clientY-d[1];lim();ap()};
    m.onpointerup=m.onpointercancel=function(){d=null;m.style.cursor=''};
  });
}
