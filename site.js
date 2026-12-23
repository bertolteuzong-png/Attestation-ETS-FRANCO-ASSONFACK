function etape(n){[1,2,3].forEach(function(i){document.getElementById('e'+i).hidden=i!==n;});document.querySelectorAll('nav button').forEach(function(b,i){b.className=i===n-1?'on':'';});var s=document.getElementById('e'+n);if(n>1&&!s.querySelector('.badge')){var c=document.getElementById('badge').cloneNode(true);c.removeAttribute('id');s.prepend(c);}window.scrollTo(0,0);}
(function(){
  var code=new URLSearchParams(location.search).get('c');
  if(!code)return; // accueil : attestation 005
  var badge=document.getElementById('badge'),suite={set hidden(v){document.querySelectorAll('nav button').forEach(function(b,i){if(i)b.disabled=v;});}};
  var liens=document.querySelectorAll('#e3 .actions a'),cadre=document.querySelector('.pdf-frame');
  badge.textContent='Vérification en cours…';suite.hidden=true;
  liens.forEach(function(a){a.removeAttribute('href');a.removeAttribute('download');});cadre.removeAttribute('src');
  function echec(t){badge.textContent=t;badge.style.cssText='background:#fdecec;color:#b00020;border-color:#f5a5a5';}
  firebase.initializeApp(FIREBASE_CONFIG);
  firebase.firestore().collection('verifications').doc(code).get({source:'server'}).then(function(s){
    if(!s.exists)return echec('Attestation introuvable');
    var a=s.data(),num=String(a.numero).padStart(3,'0'),annee=a.delivrance.slice(0,4);
    var v=['N° '+num+'/ETS-FA/'+annee,a.nom.toUpperCase(),dateFr(a.naissance)+' à '+a.lieu,
      a.chaudronnerie?'Ferronnerie d’art, chaudronnerie et menuiserie métallique':'Ferronnerie d’art et menuiserie métallique',
      dateFr(a.debut)+' – '+dateFr(a.fin)+' ('+a.duree+')','Douala, le '+dateFr(a.delivrance)];
    document.querySelectorAll('.meta-value').forEach(function(e,i){e.textContent=v[i];});
    badge.textContent='Attestation vérifiée / Authentique';suite.hidden=false;
    var lire=function(u){return fetch(u).then(function(r){if(!r.ok)throw new Error(u);return r.arrayBuffer();});};
    var d=Object.assign({},a,{numero:num,annee:annee,lienQr:location.origin+location.pathname+'?c='+code});
    return Promise.all([lire('modele.pdf'),lire('LiberationSerif-Regular.ttf'),lire('LiberationSerif-Bold.ttf')])
      .then(function(f){return fabriquerPdf(d,{modele:f[0],regular:f[1],bold:f[2]});})
      .then(function(b){
        var u=URL.createObjectURL(new Blob([b],{type:'application/pdf'}));
        liens.forEach(function(l){l.href=u;});liens[1].download='Attestation-'+num+'-'+annee+'.pdf';cadre.src=u;
      }).catch(function(){document.querySelector('.privacy').insertAdjacentText('beforebegin','Le PDF n’a pas pu être préparé. Rechargez la page.');});
  }).catch(function(){echec('Vérification impossible : contrôlez internet et rechargez');});
})();
