import{$ as e,C as t,E as n,S as r,W as i,Y as a,_ as o,bt as s,g as c,kt as l,lt as u,m as d,n as f,p,yt as m}from"./seite-BtsH-IpP.js";var h=52.3963,g=9.7224,_=`https://api.open-meteo.com/v1/forecast?latitude=${h}&longitude=${g}&wind_speed_unit=ms&current=weather_code,cloud_cover,precipitation,rain,snowfall,wind_speed_10m,wind_direction_10m,temperature_2m,is_day,visibility`,v=6e5,y={tempo:3,von:240},b={klar:{bedeckung:.08,regen:0,schnee:0,sicht:4e4},bewoelkt:{bedeckung:.92,regen:0,schnee:0,sicht:2e4},regen:{bedeckung:1,regen:.6,schnee:0,sicht:5e3},schnee:{bedeckung:1,regen:0,schnee:.7,sicht:3e3,daemmerung:.45},nebel:{bedeckung:1,regen:0,schnee:0,sicht:140}};function x(e){return e>=95?[`Gewitter`,`regen`]:e>=85?[`Schneeschauer`,`schnee`]:e>=80?[`Schauer`,`regen`]:e>=71?[`Schnee`,`schnee`]:e>=61?[`Regen`,`regen`]:e>=51?[`Niesel`,`regen`]:e>=45?[`Nebel`,`nebel`]:e===3?[`Bewölkt`,`bewoelkt`]:e>=1?[`Heiter`,`klar`]:[`Klar`,`klar`]}function ee(e){let t=x(e.weather_code)[1],n=e=>a.clamp(e,.2,1);return{bedeckung:e.cloud_cover/100,regen:t===`regen`?n(.2+Math.max(e.rain,e.precipitation)/2):0,schnee:t===`schnee`?n(.2+e.snowfall/1.5):0,sicht:t===`nebel`?Math.min(e.visibility,400):e.visibility}}function S(e){let t=Math.PI/180,n=(e-Date.UTC(e.getUTCFullYear(),0,0))/864e5,r=2*Math.PI*(n-81)/364,i=9.87*Math.sin(2*r)-7.53*Math.cos(r)-1.5*Math.sin(r),a=23.44*t*Math.sin(2*Math.PI*(284+n)/365),o=((e.getUTCHours()*60+e.getUTCMinutes()+4*g+i)/4-180)*t,s=h*t,c=Math.asin(Math.sin(s)*Math.sin(a)+Math.cos(s)*Math.cos(a)*Math.cos(o)),u=Math.atan2(Math.sin(o),Math.cos(o)*Math.sin(s)-Math.tan(a)*Math.cos(s))+Math.PI;return new l(Math.sin(u)*Math.cos(c),Math.sin(c),-Math.cos(u)*Math.cos(c))}var C=S(new Date(`2026-06-21T11:22:00Z`));console.assert(Math.abs(Math.asin(C.y)/(Math.PI/180)-61)<1&&C.z>.45,`Sonnenstand`);var w=new URLSearchParams(location.search).get(`uhr`)?.match(/^(\d{1,2}):(\d{2})$/),T=()=>w?new Date(new Date().setHours(+w[1],+w[2],0,0)):new Date,E=(e,t,r,i,a,o,s,c,l)=>({zenit:new n(e),horizont:new n(t),wolkeHell:new n(r),wolkeDunkel:new n(i),licht:new n(a),boden:new n(o),lichtStaerke:s,sonneFaktor:c,splat:new n().setRGB(...l)}),te=E(6263720,0xa6c0bf,0xffffff,0xd2cfcb,0xc8dce6,5661278,1.65,1,[1,1,.98]),ne=E(8230299,0xa3b8ba,0xc3cfd0,7308425,0xcfdee0,6252387,1,.4,[.9,.9,.91]),re=E(5203568,8229786,9084066,4544094,0xaac2cc,4213324,.75,.075,[.86,.87,.89]),ie=E(6258608,0x9ab2d4,0xc4d0e2,8885936,0xc4d6ee,0x9aa6b8,1.1,.125,[.93,.94,.96]),ae=E(0x9db5b5,0xa9c0bf,0xa9c0bf,0x9db5b5,0xd3e2e0,6976626,.8,.075,[.88,.89,.9]),D=E(730675,2376527,3822944,1451566,8038324,2503738,1.9,.25,[.6,.66,.8]),oe=E(1582379,3818820,4015942,1844263,8427680,3028022,2.3,.1,[.58,.6,.66]),se=new l(-.35,.8,.45).normalize(),ce=new l(0,1,0),O=(e,t,n)=>{let r={};for(let i in e)r[i]=e[i].lerp?e[i].clone().lerp(t[i],n):e[i]+(t[i]-e[i])*n;return r},le={vertexShader:`
    varying vec3 vRichtung;
    void main() {
      vRichtung = position;
      vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.0);
      gl_Position = vec4(p.xy, p.w * 0.9999, p.w); // unendlich weit, hinter allem
    }`,fragmentShader:`
    uniform vec3 uZenit, uHorizont, uSonne, uSonneFarbe;
    uniform float uBedeckung, uScheibe, uSterne;
    varying vec3 vRichtung;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec3 d = normalize(vRichtung);
      float h = d.y;
      vec3 farbe = h > 0.0 ? mix(uHorizont, uZenit, pow(smoothstep(0.0, 1.0, h), 0.55)) : uHorizont; // unten: Dunst = Nebelfarbe, das Gelände läuft hinein
      float wolke = 0.6 * uBedeckung; // die Wolken selbst zeichnet welt.js (Würfelkarte) darüber; bedeckt: keine Sonnenscheibe
      float s = max(dot(d, uSonne), 0.0);
      farbe += uSonneFarbe * uScheibe * (smoothstep(0.99955, 0.9998, s) * (1.0 - wolke) + pow(s, 24.0) * 0.2 * (1.0 - 0.6 * wolke));
      if (uSterne > 0.0 && h > 0.0) { // wenige ruhige Sterne, weiche Punkte je Richtungszelle
        vec3 z = d * 700.0, zelle = floor(z);
        float r = hash(zelle.xy + zelle.z * vec2(17.31, 7.13));
        float punkt = 1.0 - smoothstep(0.08, 0.42, length(fract(z) - 0.5));
        farbe += vec3(0.85, 0.9, 1.0) * step(0.9975, r) * punkt * (0.35 + 0.65 * fract(r * 913.0)) * uSterne * (1.0 - wolke) * smoothstep(0.05, 0.35, h);
      }
      gl_FragColor = vec4(farbe, 1.0);
      #include <colorspace_fragment>
    }`},k=`
  uniform vec3 uMitte, uKasten, uWeg;
  uniform float uDichte, uMass;
  attribute float zufall;
  varying float vDeck;
  vec3 kasten(vec3 p) { return mod(p - uMitte + 0.5 * uKasten, uKasten) - 0.5 * uKasten + uMitte; }
  float sichtbar(float abstand) { return smoothstep(1.5 * uMass, 6.0 * uMass, abstand) * (1.0 - smoothstep(28.0 * uMass, 45.0 * uMass, abstand)) * step(zufall, uDichte); }`,ue={vertexShader:k+`
    uniform vec3 uStrich;
    uniform vec4 uLampen[12];
    uniform vec3 uLampenLicht;
    attribute float ende;
    varying float vGlut;
    void main() {
      vec3 p = kasten(position * uKasten + uWeg) - uStrich * ende * (0.7 + 0.6 * zufall);
      vec4 mv = modelViewMatrix * vec4(p, 1.0);
      vDeck = sichtbar(-mv.z) * (1.0 - 0.7 * ende);
      // nahe einer Lampe leuchtet der Tropfen auf
      vGlut = 0.0;
      if (uLampenLicht.r > 0.0) for (int i = 0; i < 12; i++) { vec3 d = p - uLampen[i].xyz; vGlut += uLampen[i].w * exp(-dot(d, d) * 0.12); }
      gl_Position = projectionMatrix * mv;
    }`,fragmentShader:`
    uniform vec3 uFarbe, uLampenLicht;
    uniform float uDeck;
    varying float vDeck, vGlut;
    void main() {
      float glut = min(vGlut, 1.5) * step(0.001, dot(uLampenLicht, vec3(1.0)));
      gl_FragColor = vec4(uFarbe + uLampenLicht * glut * 2.5, min(1.0, vDeck * uDeck * (1.0 + 2.5 * glut)));
      #include <colorspace_fragment>
    }`},de={vertexShader:k+`
    uniform float uZeit, uPixel;
    void main() {
      vec3 p = position * uKasten + uWeg;
      p.xz += 0.35 * vec2(sin(uZeit * 0.9 + zufall * 40.0), cos(uZeit * 0.7 + zufall * 31.0)); // taumeln
      vec4 mv = modelViewMatrix * vec4(kasten(p), 1.0);
      vDeck = sichtbar(-mv.z);
      gl_PointSize = clamp(0.05 * (0.6 + 0.8 * zufall) * uPixel / -mv.z * pow(uMass, 0.7), 1.0, 14.0);
      gl_Position = projectionMatrix * mv;
    }`,fragmentShader:`
    uniform vec3 uFarbe;
    uniform float uDeck;
    varying float vDeck;
    void main() {
      float r = length(gl_PointCoord - 0.5);
      gl_FragColor = vec4(uFarbe, vDeck * uDeck * smoothstep(0.5, 0.15, r));
      #include <colorspace_fragment>
    }`},A=new l(60,36,60),fe=12e3,j={handy:8e3,laptop:24e3,voll:48e3};function M(e,a,s,c,d){let f=a?2:1,p=new Float32Array(e*f*3),h=new Float32Array(e*f),g=new Float32Array(e*f);for(let t=0;t<e;t++){let e=[Math.random(),Math.random(),Math.random()],n=Math.random();for(let r=0;r<f;r++)p.set(e,(t*f+r)*3),h[t*f+r]=n,g[t*f+r]=r}let _=new t;_.setAttribute(`position`,new r(p,3)),_.setAttribute(`zufall`,new r(h,1)),a&&_.setAttribute(`ende`,new r(g,1));let v=new m({...s,uniforms:{uMitte:{value:new l},uKasten:{value:A.clone()},uMass:{value:1},uWeg:{value:new l},uDichte:{value:0},uStrich:{value:new l},uZeit:{value:0},uPixel:{value:1},uFarbe:{value:new n(c)},uDeck:{value:d},uLampen:o.uLampen,uLampenLicht:o.uLampenLicht},transparent:!0,depthWrite:!1}),y=a?new i(_,v):new u(_,v);return y.frustumCulled=!1,y.renderOrder=5,y.raycast=()=>{},y.visible=!1,y}function N({renderer:t,scene:r,camera:i,controls:u,scan:h,himmel:g,sonne:C,nebel:E,umgebung:k,stufe:N}){let P=document.getElementById(`wetter`),F=document.getElementById(`wetter-leiste`),I=document.getElementById(`wetter-wert`),L=[...F.querySelectorAll(`[data-wetter]`)],R=new e(new s(1,48,24),new m({...le,uniforms:Object.fromEntries([`uZenit`,`uHorizont`,`uSonneFarbe`].map(e=>[e,{value:new n}]).concat([[`uSonne`,{value:new l}],[`uBedeckung`,{value:0}],[`uScheibe`,{value:0}],[`uSterne`,{value:0}]])),side:1,depthWrite:!1}));R.frustumCulled=!1,R.renderOrder=-1e3,R.raycast=()=>{},R.visible=!1;let z=M(fe*(N===`handy`?1/3:1),!0,ue,0xc9d1da,.32),B=M(j[N]??j.laptop,!1,de,0xffffff,.85);r.add(R,z,B);let V=!1,H=`live`,U=null,W=0,G=0,K=!1,q=null,J=performance.now(),Y=new Map,X=new n(1,1,1),Z=e=>String(Math.round(e)).replace(`-`,`−`);async function Q(){try{let e=await fetch(_,{referrerPolicy:`no-referrer`});if(!e.ok)throw Error(`Open-Meteo ${e.status}`);U=(await e.json()).current}catch(e){U=null,console.warn(e)}$()}function $(){for(let e of L)e.setAttribute(`aria-pressed`,String(e.dataset.wetter===H));I.hidden=H!==`live`||!U;let e=T().toLocaleTimeString(`de-DE`,{hour:`2-digit`,minute:`2-digit`,timeZone:`Europe/Berlin`});U&&(I.textContent=`${e} · ${x(U.weather_code)[0]} · ${Z(U.temperature_2m)} °C · Wind ${Z(U.wind_speed_10m)} m/s`)}function pe(e){V=e,F.hidden=!V,P.setAttribute(`aria-pressed`,String(V)),clearInterval(W),clearInterval(G),V&&(k.setzen(!0),Q(),W=setInterval(Q,v),G=setInterval($,3e4))}P.addEventListener(`click`,()=>pe(!V));for(let e of L)e.addEventListener(`click`,()=>{H=e.dataset.wetter,$()});function me(){let e=H===`live`?U?ee(U):b.klar:b[H],t=H===`live`,n=t?S(T()):d.sonne.richtung,r=t?a.smoothstep(n.y,-.1,.08):1-(e.daemmerung??0);t&&!w&&U?.is_day===0&&(r=Math.min(r,.1));let i=a.smoothstep(e.bedeckung,.45,.95),o=1-a.smoothstep(e.sicht,150,3e3),s=O(te,ne,i);s=O(s,re,Math.min(1,e.regen*1.6)),s=O(s,ie,Math.min(1,e.schnee*1.6)),s=O(s,ae,o),t&&(s.sonneFaktor*=Math.max(i,a.smoothstep(n.y,0,.12))),s=O(O(D,oe,i),s,r);let c=a.degToRad((U?.wind_direction_10m??y.von)+180),u=U?.wind_speed_10m??y.tempo;return Object.assign(s,{bedeckung:e.bedeckung,regen:e.regen,schnee:e.schnee,tag:r,scheibe:(1-i)*r,dichte:Math.min(.01,d.nebel+(.01-d.nebel)*o+.003*e.regen+.0015*e.schnee),richtung:(n.y>0?n:se).clone().lerp(ce,.5*i).normalize(),sonne:n,wind:new l(Math.sin(c)*u,0,-Math.cos(c)*u),nass:Math.max(+(e.regen>0),U?.precipitation>0&&t?1:0)})}function he(e){let t=1-e.tag;c.nacht=t;let n=.35+.65*t;g.color.copy(d.himmel.farbe).lerp(e.licht,n),g.groundColor.copy(d.himmel.boden).lerp(e.boden,n),g.intensity=e.lichtStaerke,C.color.copy(D.licht).lerp(d.sonne.farbe,e.tag),C.intensity=d.sonne.staerke*e.sonneFaktor,C.position.copy(e.richtung).multiplyScalar(160),E.color.copy(d.hintergrund).lerp(d.nachtFond,t).lerp(e.horizont,.5),E.userData.basis=e.dichte;let i=R.material.uniforms;i.uZenit.value.copy(e.zenit),i.uHorizont.value.copy(E.color),i.uSonneFarbe.value.copy(d.sonne.farbe),i.uSonne.value.copy(e.sonne),i.uBedeckung.value=e.bedeckung,i.uScheibe.value=e.scheibe,i.uSterne.value=t*(1-a.smoothstep(e.bedeckung,.3,.8))*Math.max(0,1-e.dichte*60);let o=t=>Math.round(Math.max(t,.85*e.tag)*128)/128;X.setRGB(o(e.splat.r),o(e.splat.g),o(e.splat.b));for(let e of h.children)e.userData.splat&&!e.recolor.equals(X)&&e.recolor.copy(X);p.traverse(e=>{e.material&&(Y.has(e.material)||Y.set(e.material,e.material.color.clone()),e.material.color.copy(Y.get(e.material)).multiply(X))});let s=r.getObjectByName(`Umgebung`);s&&(s.userData.plastik.value=t)}function ge(){g.color.copy(d.himmel.farbe),g.groundColor.copy(d.himmel.boden),g.intensity=d.himmel.staerke,C.color.copy(d.sonne.farbe),C.intensity=d.sonne.staerke,C.position.copy(d.sonne.richtung).multiplyScalar(160),E.color.copy(d.hintergrund),E.userData.basis=d.nebel,c.nacht=c.bedeckung=0,o.uSchnee.value=o.uNass.value=0,o.uWind.value.set(0,0),o.uGlimmen.value=0;let e=r.getObjectByName(`Umgebung`);e&&(e.userData.plastik.value=0),R.visible=z.visible=B.visible=!1;for(let e of h.children)e.userData.splat&&e.recolor.set(1,1,1);for(let[e,t]of Y)e.color.copy(t)}let _e=new l;return function(){let e=performance.now(),r=Math.min(.1,(e-J)/1e3);if(J=e,!(V&&document.body.dataset.section===`3d`&&k.an()))return K&&ge(),K=!1,!1;let s=me();K?q=O(q,s,1-Math.exp(-r/.8)):(K=!0,q=s,R.visible=!0),Object.assign(q,{richtung:s.richtung,sonne:s.sonne,wind:s.wind,tag:s.tag});for(let e of[`regen`,`schnee`,`nass`,`bedeckung`,`dichte`])Math.abs(q[e]-s[e])<.002&&(q[e]=s[e]);he(q);let l=(e,t,n,i)=>e.value=t>e.value?Math.min(t,e.value+r/n):Math.max(t,e.value-r/i);l(o.uSchnee,+(s.schnee>0),25,8),l(o.uNass,s.nass,4,15),o.uWind.value.set(q.wind.x,q.wind.z),o.uZeit.value=e/1e3%1e3,c.bedeckung=q.bedeckung,o.uGlimmen.value=(1-q.tag)*Math.max(0,1-3*(q.regen+q.schnee));let d=f.schnitt||f.kapsel;_e.lerpVectors(i.position,u.target,.5);for(let[o,s,c,l]of[[z,q.regen,8,1],[B,q.schnee,1,.4]]){if(o.visible=s>.01&&!d,!o.visible)continue;let f=o.material.uniforms,p=q.wind.clone().multiplyScalar(l).setY(-c);f.uWeg.value.addScaledVector(p,r),f.uWeg.value.set(f.uWeg.value.x%f.uKasten.value.x,f.uWeg.value.y%f.uKasten.value.y,f.uWeg.value.z%f.uKasten.value.z),f.uMass.value=a.clamp(i.position.distanceTo(u.target)/60,1,5),f.uKasten.value.copy(A).multiplyScalar(f.uMass.value),f.uMitte.value.copy(_e),f.uDichte.value=s,f.uStrich.value.copy(p).multiplyScalar(.06),f.uZeit.value=e/1e3%6283,f.uPixel.value=t.domElement.height/(2*Math.tan(a.degToRad(i.fov)/2)),f.uFarbe.value.copy(o===z?q.horizont:new n(0xffffff)).lerp(new n(0xffffff),.5).multiplyScalar(.25+.75*q.tag)}return!0}}export{N as initWetter};