var F="umiesie_math_daily_v2",V=[{mode:"math_error",prefix:"math-err",short:"B\u0142\u0105d"},{mode:"math_daily",prefix:"math-daily",short:"Zadanie"},{mode:"math_estimate",prefix:"math-est",short:"Szac."},{mode:"math_solutions",prefix:"math-sol",short:"Rozw."}];function J(){try{let t=localStorage.getItem(F);return t?JSON.parse(t):{}}catch{return{}}}function G(t){try{localStorage.setItem(F,JSON.stringify(t))}catch{}}function Z(t){return J()[t]||null}function T(t,c){let i=J();i[t]=c,G(i)}function D(t,c=2){return Number(t).toFixed(c).replace(".",",")}function R(t){return String(t??"").trim().toLowerCase().replace(/\s+/g,"").replace(/,/g,".").replace(/−/g,"-").replace(/zł|°/g,"")}function U(t){return[...new Set(t.map(c=>c.publish_date))]}function W(t,c,i,p){let z=U(t);return z.length<2?`<div class="mm-meta-text">${c===i?"Dzi\u015B \xB7 ":""}${c}</div>`:`
    <label class="date-pick" for="${p}">
      <span>Dzie\u0144</span>
      <select id="${p}" aria-label="Wybierz dzie\u0144 zadania">
        ${z.map($=>`<option value="${$}" ${$===c?"selected":""}>${$===i?"Dzi\u015B \xB7 ":""}${$}</option>`).join("")}
      </select>
    </label>`}function C(t,c,i,p){let z=t.querySelector(`#${c}`);z&&z.addEventListener("change",()=>{i.date=z.value,p()})}function O({locked:t,practice:c,isLoggedIn:i}){return t?`<p class="lock-note">\u2713 Zaliczone${i?" na tym koncie":" w tej przegl\u0105darce"}. Codziennie nowe zadanie z bazy.</p>`:c?'<p class="lock-note">Archiwum. Mo\u017Cesz rozwi\u0105za\u0107 treningowo \u2014 punkty wpadaj\u0105 tylko w dniu publikacji.</p>':'<p class="mm-subnote">Zadanie dnia z bazy \xB7 +100 pkt za pierwsze poprawne rozwi\u0105zanie dzisiaj.</p>'}function q(t,c,i){t&&(t.innerHTML=`
    <div class="card math-mode-card">
      <div class="mm-kicker">Matematyka \xB7 Codzienne wyzwanie</div>
      <h2>${c}</h2>
      <p class="muted" style="margin-top:8px">${i?"Nie uda\u0142o si\u0119 pobra\u0107 zada\u0144. Sprawd\u017A po\u0142\u0105czenie i spr\xF3buj ponownie.":"Brak zadania na dzi\u015B. Zajrzyj p\xF3\u017Aniej."}</p>
    </div>`)}function X(t,c){let{esc:i,toast:p,onWin:z,isSolved:$,today:j,loadError:g}=c,a=document.getElementById("view-math-error");if(!a)return{refresh:()=>{}};let x=j();if(!t.length)return q(a,"B\u0142\u0105d w rozwi\u0105zaniu",g),{refresh:()=>q(a,"B\u0142\u0105d w rozwi\u0105zaniu",g)};let M={date:t.find(b=>b.publish_date===x)?.publish_date||t[0].publish_date},S=()=>{let b=t.find(m=>m.publish_date===M.date)||t[0],e=b.payload||{},d=`math-err-${b.publish_date}`,f=Z(d),k=$(d),E=b.publish_date!==x,u=Array.isArray(f?.attempts)?[...f.attempts]:[],o=!!(f?.finished||k),s=!!(f?.won||k),n=()=>{let m=o&&s,v=o&&!s;a.innerHTML=`
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Znajd\u017A b\u0142\u0105d \xB7 ${i(e.category||b.title)}</div>
              <h2>B\u0142\u0105d w rozwi\u0105zaniu</h2>
              <p class="muted">Kliknij pierwsz\u0105 linijk\u0119, w kt\xF3rej wkrad\u0142 si\u0119 b\u0142\u0105d matematyczny. Masz 2 pr\xF3by.</p>
            </div>
            ${W(t,b.publish_date,x,"merr-date")}
          </div>
          ${O({locked:m,practice:!m&&E,isLoggedIn:c.isLoggedIn()})}

          <div class="mm-problem-box">
            <span class="mm-problem-label">Polecenie</span>
            <div class="mm-problem-math">${e.prompt||""}</div>
          </div>

          <div class="proof-list" role="group" aria-label="Kroki rozwi\u0105zania">
            ${(e.steps||[]).map((_,r)=>{let w=u.includes(r)&&r!==e.errorIndex,h=r===e.errorIndex,L="proof-step",B="Wska\u017C b\u0142\u0105d";return o&&h?(L+=s?" is-hit":" is-reveal",B=s?"\u2713 Tu by\u0142 b\u0142\u0105d":"! B\u0142\u0105d by\u0142 tutaj"):w&&(L+=" is-clean",B="\u2715 Krok poprawny"),`
                  <button type="button" class="${L}" data-step="${r}" ${o||w?"disabled":""}>
                    <span class="proof-idx">${r+1}</span>
                    <span class="proof-math">${_}</span>
                    <span class="proof-tag">${B}</span>
                  </button>`}).join("")}
          </div>

          <div class="mm-feedback-slot">
            ${o?`<div class="mm-explain ${s?"ok":"warn"}">
                    <strong>${s?"\u2713 \u015Awietnie! B\u0142\u0105d wykryty.":"Koniec pr\xF3b \u2014 zobacz poprawne rozwi\u0105zanie."}</strong>
                    <p>${i(e.explanation||"")}</p>
                    <div class="mm-fix-line"><span>Poprawnie:</span> ${e.fix||""}</div>
                  </div>`:u.length>0?`<div class="mm-explain hint">
                      <strong>Podpowied\u017A (zosta\u0142a 1 pr\xF3ba \xB7 +100 pkt):</strong>
                      <p>${i(e.hint||"")}</p>
                    </div>`:'<div class="mm-meta-line">Pr\xF3by: 0 / 2 \xB7 Do zdobycia: +100 pkt</div>'}
          </div>
          ${v?`<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="merr-retry">Spr\xF3buj jeszcze raz (trening)</button>
                </div>`:""}
        </div>
      `,C(a,"merr-date",M,S),a.querySelectorAll("[data-step]").forEach(_=>{_.addEventListener("click",()=>{if(o)return;let r=Number(_.dataset.step);r===e.errorIndex?(o=!0,s=!0,u=[...u,r],T(d,{finished:!0,won:!0,attempts:u}),E?p("Dobrze! To zadanie z archiwum (bez punkt\xF3w)."):z(d,"Znajd\u017A b\u0142\u0105d",100)):(u=[...u,r],u.length>=2?(o=!0,s=!1,T(d,{finished:!0,won:!1,attempts:u}),p("Koniec pr\xF3b. Sprawd\u017A wyja\u015Bnienie pod krokami.")):(T(d,{finished:!1,won:!1,attempts:u}),p("Ten krok jest poprawny \u2014 zobacz podpowied\u017A!"))),n()})});let l=a.querySelector("#merr-retry");l&&l.addEventListener("click",()=>{u=[],o=!1,s=!1,n()})};n()};return S(),{refresh:S}}function Y(t,c){let{esc:i,toast:p,onWin:z,isSolved:$,today:j,loadError:g}=c,a=document.getElementById("view-math-daily");if(!a)return{refresh:()=>{}};let x=j();if(!t.length)return q(a,"Zadanie dnia",g),{refresh:()=>q(a,"Zadanie dnia",g)};let M={date:t.find(b=>b.publish_date===x)?.publish_date||t[0].publish_date},S=()=>{let b=t.find(w=>w.publish_date===M.date)||t[0],e=b.payload||{},d=e.kind==="abcd",f=`math-daily-${b.publish_date}`,k=Z(f),E=$(f),u=b.publish_date!==x,o=!!k?.showHint,s=typeof k?.picked=="number"?k.picked:null,n=typeof k?.typed=="string"?k.typed:"",m=Number(k?.tries)||0,v=!!(k?.finished||E),l=!!(k?.won||E);E&&d&&s===null&&(s=e.answer);let _=w=>{let h=R(w);if(!h){p("Wpisz odpowied\u017A przed sprawdzeniem.");return}n=w.trim(),m+=1,[e.answer,...e.accept||[]].map(R).includes(h)?(l=!0,v=!0,T(f,{finished:!0,won:!0,typed:n,tries:m,showHint:o}),u?p("Dobrze! To zadanie z archiwum (bez punkt\xF3w)."):z(f,"Zadanie dnia",100)):m>=2?(l=!1,v=!0,T(f,{finished:!0,won:!1,typed:n,tries:m,showHint:o}),p(`Koniec pr\xF3b. Poprawna odpowied\u017A to ${e.answer}.`)):(o=!0,T(f,{finished:!1,won:!1,typed:n,tries:m,showHint:o}),p("Jeszcze nie to \u2014 ods\u0142onili\u015Bmy podpowied\u017A (zosta\u0142a 1 pr\xF3ba).")),r()},r=()=>{let w=v&&l,h=d?"Zamkni\u0119te ABCD":"Odpowied\u017A kr\xF3tka";a.innerHTML=`
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Zadanie dnia \xB7 ${i(e.category||"Matematyka")} \xB7 ${h}</div>
              <h2>${i(b.title||"Zadanie dnia")}</h2>
              <p class="muted">${d?"Wybierz jedn\u0105 poprawn\u0105 odpowied\u017A. Masz jedn\u0105 pr\xF3b\u0119 na punkty.":"Wpisz wynik (liczba lub u\u0142amek np. 1/3). Masz 2 pr\xF3by."}</p>
            </div>
            ${W(t,b.publish_date,x,"mdaily-date")}
          </div>
          ${O({locked:w,practice:!w&&u,isLoggedIn:c.isLoggedIn()})}

          <div class="mm-problem-box">
            <span class="mm-problem-label">Tre\u015B\u0107 zadania</span>
            <div class="mm-problem-math">${e.question||""}</div>
          </div>

          <div class="daily-input-slot">
            ${d?`<div class="daily-abcd-grid" role="group" aria-label="Odpowiedzi ABCD">
                    ${(e.options||[]).map((I,y)=>{let A="ABCD"[y],P="btn daily-opt",N="";return v&&(y===e.answer?(P+=" opt-ok",N="\u2713 "):y===s&&(P+=" opt-bad",N="\u2715 ")),`
                          <button type="button" class="${P}" data-dopt="${y}" ${v?"disabled":""}>
                            <span class="daily-letter">${N}${A}</span>
                            <span class="daily-opt-text">${i(I)}</span>
                          </button>`}).join("")}
                  </div>`:`<form id="mdaily-form" class="daily-open-form" autocomplete="off">
                    <div class="daily-open-row">
                      <label for="mdaily-in" class="sr-only">Twoja odpowied\u017A</label>
                      <input id="mdaily-in" type="text" maxlength="24" placeholder="${i(e.placeholder||"Wpisz wynik")}" value="${i(n)}" ${v?"disabled":""} />
                      ${e.unit?`<span class="daily-unit">${i(e.unit)}</span>`:""}
                      <button type="submit" class="btn pri" ${v?"disabled":""}>Sprawd\u017A</button>
                    </div>
                    <div class="daily-open-meta">Pr\xF3by: ${m} / 2 \xB7 +100 pkt za poprawny wynik</div>
                  </form>`}
          </div>

          <div class="daily-hint-row">
            ${!v&&!o&&e.hint?'<button type="button" class="btn" id="mdaily-hint-btn">Poka\u017C podpowied\u017A</button>':""}
          </div>

          <div class="mm-feedback-slot">
            ${v?`<div class="mm-explain ${l?"ok":"warn"}">
                    <strong>${l?"\u2713 Brawo! Poprawna odpowied\u017A.":`Poprawna odpowied\u017A: ${d?`${"ABCD"[e.answer]}. ${i(e.options?.[e.answer]||"")}`:i(e.answer||"")}`}</strong>
                    <div class="mm-fix-line"><span>Rozwi\u0105zanie:</span> ${i(e.solution||"")}</div>
                  </div>`:o&&e.hint?`<div class="mm-explain hint">
                      <strong>Podpowied\u017A:</strong>
                      <p>${i(e.hint)}</p>
                    </div>`:`<div class="mm-meta-line">${d?"Wybierz A, B, C lub D \xB7 +100 pkt za trafienie":"Mo\u017Cesz u\u017Cywa\u0107 przecinka lub kropki (np. 2,5 albo 5/2)."}</div>`}
          </div>
          ${v&&!l?`<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="mdaily-retry">Spr\xF3buj jeszcze raz (trening)</button>
                </div>`:""}
        </div>
      `,C(a,"mdaily-date",M,S);let L=a.querySelector("#mdaily-hint-btn");if(L&&L.addEventListener("click",()=>{o=!0,T(f,{finished:v,won:l,picked:s,typed:n,tries:m,showHint:!0}),r()}),d)a.querySelectorAll("[data-dopt]").forEach(I=>{I.addEventListener("click",()=>{v||(s=Number(I.dataset.dopt),l=s===e.answer,v=!0,T(f,{finished:!0,won:l,picked:s,tries:1,showHint:o}),l?u?p("Dobrze! (archiwum, bez punkt\xF3w)"):z(f,"Zadanie dnia",100):p("Niepoprawna odpowied\u017A. Zobacz rozwi\u0105zanie poni\u017Cej."),r())})});else{let I=a.querySelector("#mdaily-form"),y=a.querySelector("#mdaily-in");I&&y&&I.addEventListener("submit",A=>{A.preventDefault(),v||_(y.value)})}let B=a.querySelector("#mdaily-retry");B&&B.addEventListener("click",()=>{s=null,n="",m=0,v=!1,l=!1,r()})};r()};return S(),{refresh:S}}function Q(t,c){let{esc:i,toast:p,onWin:z,isSolved:$,today:j,loadError:g}=c,a=document.getElementById("view-math-estimate");if(!a)return{refresh:()=>{}};let x=j();if(!t.length)return q(a,"Oszacuj bez kalkulatora",g),{refresh:()=>q(a,"Oszacuj bez kalkulatora",g)};let M={date:t.find(b=>b.publish_date===x)?.publish_date||t[0].publish_date},S=()=>{let b=t.find(w=>w.publish_date===M.date)||t[0],e=b.payload||{},d=`math-est-${b.publish_date}`,f=Z(d),k=$(d),E=b.publish_date!==x,u=f?.mode||"interval",o=typeof f?.sliderVal=="number"?f.sliderVal:Number(((e.min+e.max)/2).toFixed(2)),s=typeof f?.chosenInterval=="number"?f.chosenInterval:null,n=!!(f?.finished||k),m=!!(f?.won||k),v=w=>Math.max(0,Math.min(100,(w-e.min)/(e.max-e.min)*100)),l=w=>{let h=w.replace(/,/g,".").match(/\[([0-9.]+);\s*([0-9.]+)\)/);return h?[Number(h[1]),Number(h[2])]:[e.min,e.max]},_=()=>{let w=v(e.exact),h="";if(u==="slider")h=`<div class="est-pin user" style="left:${v(o)}%"><span>Ty: ${D(o)}</span></div>`;else if(s!==null&&e.intervals?.[s]){let[y,A]=l(e.intervals[s]),P=v(y),N=Math.max(2,v(A)-P);h=`<div class="est-span ${s===e.correctInterval?"ok":"bad"}" style="left:${P}%;width:${N}%"></div>`}let L=[],B=e.max-e.min,I=B<=10?1:B<=16?2:3;for(let y=Math.ceil(e.min);y<=Math.floor(e.max);y+=I)L.push(`<span class="est-tick" style="left:${v(y)}%">${y}</span>`);return`
        <div class="est-axis-wrap" aria-label="O\u015B liczbowa z wynikiem">
          <div class="est-axis">
            ${h}
            <div class="est-pin exact" style="left:${w}%"><span>\u2248 ${D(e.exact)}</span></div>
          </div>
          <div class="est-ticks">${L.join("")}</div>
        </div>`},r=()=>{let w=n&&m;a.innerHTML=`
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Szacowanie \xB7 ${i(e.topic||b.title)}</div>
              <h2>Oszacuj bez kalkulatora</h2>
              <p class="muted">Wybierz jeden z 4 przedzia\u0142\xF3w albo prze\u0142\u0105cz na suwak (tolerancja b\u0142\u0119du \xB10,60).</p>
            </div>
            ${W(t,b.publish_date,x,"mest-date")}
          </div>
          ${O({locked:w,practice:!w&&E,isLoggedIn:c.isLoggedIn()})}

          <div class="mm-problem-box center">
            <span class="mm-problem-label">Ile to w przybli\u017Ceniu wynosi?</span>
            <div class="mm-problem-math big">${e.expr||""}</div>
          </div>

          <div class="tabs est-tabs" role="tablist" aria-label="Tryb odpowiedzi">
            <button type="button" role="tab" aria-selected="${u==="interval"}" class="tab ${u==="interval"?"on":""}" data-emode="interval" ${n?"disabled":""}>4 przedzia\u0142y</button>
            <button type="button" role="tab" aria-selected="${u==="slider"}" class="tab ${u==="slider"?"on":""}" data-emode="slider" ${n?"disabled":""}>Suwak precyzyjny</button>
          </div>

          <div class="est-input-slot">
            ${u==="interval"?`<div class="est-grid">
                    ${(e.intervals||[]).map((y,A)=>{let P="btn est-opt",N="";return n&&(A===e.correctInterval?(P+=" opt-ok",N="\u2713 "):A===s&&(P+=" opt-bad",N="\u2715 ")),`<button type="button" class="${P}" data-iv="${A}" ${n?"disabled":""}>${N}${i(y)}</button>`}).join("")}
                  </div>`:`<div class="est-slider-box">
                    <div class="est-slider-head">
                      <label for="est-range">Twoje oszacowanie</label>
                      <output id="est-val" class="est-value" for="est-range">${D(o)}</output>
                    </div>
                    <input id="est-range" class="est-range" type="range" min="${e.min}" max="${e.max}" step="0.05" value="${o}" ${n?"disabled":""} />
                    <div class="est-bounds">
                      <span>${D(e.min,1)}</span>
                      <span>${D(e.max,1)}</span>
                    </div>
                    <button type="button" id="est-submit-slider" class="btn pri wide" ${n?"disabled":""}>Sprawd\u017A oszacowanie</button>
                  </div>`}
          </div>

          <div class="mm-feedback-slot">
            ${n?`<div class="mm-explain ${m?"ok":"warn"}">
                    <strong>${m?u==="slider"?`\u2713 Trafione! R\xF3\u017Cnica: ${D(Math.abs(o-e.exact))}`:"\u2713 Trafiony przedzia\u0142!":`Pud\u0142o \u2014 dok\u0142adna warto\u015B\u0107 to \u2248 ${D(e.exact)}.`}</strong>
                    ${_()}
                    <p>${i(e.explanation||"")}</p>
                  </div>`:`<div class="mm-meta-line">${u==="slider"?"Trafienie zaliczane przy b\u0142\u0119dzie \u2264 0,60 \xB7 +100 pkt":"Wskaz\xF3wka: \u221A2 \u2248 1,41 \xB7 \u221A3 \u2248 1,73 \xB7 \u03C0 \u2248 3,14 \xB7 e \u2248 2,72"}</div>`}
          </div>
          ${n&&!m?`<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="mest-retry">Spr\xF3buj jeszcze raz (trening)</button>
                </div>`:""}
        </div>
      `,C(a,"mest-date",M,S),a.querySelectorAll("[data-emode]").forEach(y=>{y.addEventListener("click",()=>{n||(u=y.dataset.emode,r())})}),a.querySelectorAll("[data-iv]").forEach(y=>{y.addEventListener("click",()=>{n||(s=Number(y.dataset.iv),n=!0,m=s===e.correctInterval,T(d,{finished:!0,won:m,mode:"interval",chosenInterval:s}),m?E?p("Dobry przedzia\u0142! (archiwum, bez punkt\xF3w)"):z(d,"Szacowanie",100):p(`Pud\u0142o! Dok\u0142adny wynik to \u2248 ${D(e.exact)}.`),r())})});let h=a.querySelector("#est-range"),L=a.querySelector("#est-val");h&&L&&h.addEventListener("input",()=>{o=Number(h.value),L.textContent=D(o)});let B=a.querySelector("#est-submit-slider");B&&B.addEventListener("click",()=>{if(n)return;let y=Math.abs(o-e.exact);n=!0,m=y<=.6,T(d,{finished:!0,won:m,mode:"slider",sliderVal:o}),m?E?p(`\u015Awietnie! B\u0142\u0105d ${D(y)} (archiwum, bez punkt\xF3w).`):z(d,"Szacowanie (suwak)",100):p(`Za daleko! R\xF3\u017Cnica: ${D(y)}.`),r()});let I=a.querySelector("#mest-retry");I&&I.addEventListener("click",()=>{n=!1,m=!1,s=null,r()})};r()};return S(),{refresh:S}}var H=[{key:"0",big:"0",label:"brak rozwi\u0105za\u0144",shortcut:"1"},{key:"1",big:"1",label:"jedno rozwi\u0105zanie",shortcut:"2"},{key:"2",big:"2",label:"dwa rozwi\u0105zania",shortcut:"3"},{key:"inf",big:"\u221E",label:"niesko\u0144czenie wiele",shortcut:"4"}];function ee(t,c){let{esc:i,toast:p,onWin:z,isSolved:$,today:j,loadError:g}=c,a=document.getElementById("view-math-solutions");if(!a)return{refresh:()=>{}};let x=j();if(!t.length)return q(a,"Ile rozwi\u0105za\u0144 ma r\xF3wnanie?",g),{refresh:()=>q(a,"Ile rozwi\u0105za\u0144 ma r\xF3wnanie?",g)};let M={date:t.find(e=>e.publish_date===x)?.publish_date||t[0].publish_date},S=null,b=()=>{let e=t.find(l=>l.publish_date===M.date)||t[0],d=e.payload||{},f=`math-sol-${e.publish_date}`,k=Z(f),E=$(f),u=e.publish_date!==x,o=k?.picked||null,s=!!(k?.finished||E),n=!!(k?.won||E);E&&!o&&(o=d.answer);let m=l=>{if(!s){if(o=l,n=l===d.answer,s=!0,T(f,{finished:!0,won:n,picked:o}),n)u?p("Dobrze! (archiwum, bez punkt\xF3w)"):z(f,"Ile rozwi\u0105za\u0144?",100);else{let _=H.find(r=>r.key===d.answer)?.big;p(`Niepoprawnie \u2014 prawid\u0142owa odpowied\u017A to ${_}.`)}v()}},v=()=>{let l=s&&n;a.innerHTML=`
        <div class="card math-mode-card">
          <div class="row mm-header">
            <div>
              <div class="mm-kicker">Ile rozwi\u0105za\u0144? \xB7 ${i(d.topic||e.title)}</div>
              <h2>Ile rozwi\u0105za\u0144 ma r\xF3wnanie?</h2>
              <p class="muted">Sprawd\u017A dziedzin\u0119, znak prawej strony lub delt\u0119. Klawisze 1\u20134 dzia\u0142aj\u0105 jako skr\xF3ty.</p>
            </div>
            ${W(t,e.publish_date,x,"msol-date")}
          </div>
          ${O({locked:l,practice:!l&&u,isLoggedIn:c.isLoggedIn()})}

          <div class="mm-problem-box center">
            <span class="mm-problem-label">${i(d.condition||"x \u2208 \u211D")}</span>
            <div class="mm-problem-math big">${d.equation||""}</div>
          </div>

          <div class="sol-grid" role="group" aria-label="Liczba rozwi\u0105za\u0144">
            ${H.map(r=>{let w="btn sol-btn",h="";return s&&(r.key===d.answer?(w+=" opt-ok",h="\u2713 poprawnie"):r.key===o&&(w+=" opt-bad",h="\u2715 tw\xF3j wyb\xF3r")),`
                <button type="button" class="${w}" data-sol="${r.key}" ${s?"disabled":""}>
                  <span class="sol-count">${r.big}</span>
                  <span class="sol-label">${i(r.label)}</span>
                  <span class="sol-mark">${h||`[${r.shortcut}]`}</span>
                </button>`}).join("")}
          </div>

          <div class="mm-feedback-slot">
            ${s?`<div class="mm-explain ${n?"ok":"warn"}">
                    <strong>${n?"\u2713 Brawo! Dok\u0142adnie tyle rozwi\u0105za\u0144.":"Nie tym razem \u2014 zobacz uzasadnienie."}</strong>
                    <div class="mm-fix-line"><span>Zbi\xF3r rozwi\u0105za\u0144:</span> ${i(d.solutionSet||"")}</div>
                    <p>${i(d.explanation||"")}</p>
                  </div>`:'<div class="mm-meta-line">Wybierz odpowied\u017A poni\u017Cej \xB7 +100 pkt za trafienie</div>'}
          </div>
          ${s&&!n?`<div class="actions mm-retry-row">
                  <button type="button" class="btn alt" id="msol-retry">Spr\xF3buj jeszcze raz (trening)</button>
                </div>`:""}
        </div>
      `,C(a,"msol-date",M,b),a.querySelectorAll("[data-sol]").forEach(r=>{r.addEventListener("click",()=>m(r.dataset.sol))});let _=a.querySelector("#msol-retry");_&&_.addEventListener("click",()=>{o=null,s=!1,n=!1,v()})};S&&document.removeEventListener("keydown",S),S=l=>{if(a.classList.contains("hidden")||s||l.target.tagName==="INPUT"||l.target.tagName==="TEXTAREA"||l.target.tagName==="SELECT")return;let _=H.find(r=>r.shortcut===l.key);_&&(l.preventDefault(),m(_.key))},document.addEventListener("keydown",S),v()};return b(),{refresh:b}}var K=[];async function te(t){let c=t.today(),i=[],p=!1;if(t.supabase)try{let{data:j,error:g}=await t.supabase.from("daily_modes").select("mode,publish_date,title,payload").in("mode",V.map(a=>a.mode)).lte("publish_date",c).order("publish_date",{ascending:!1});g?(console.warn("B\u0142\u0105d pobierania tryb\xF3w matematycznych:",g),p=!0):i=j||[]}catch(j){console.warn("B\u0142\u0105d pobierania tryb\xF3w matematycznych:",j),p=!0}else p=!0;let z=j=>i.filter(g=>g.mode===j),$={...t,loadError:p};return K=[X(z("math_error"),$),Y(z("math_daily"),$),Q(z("math_estimate"),$),ee(z("math_solutions"),$)],{refresh:()=>K.forEach(j=>j?.refresh?.())}}export{te as initMathDailyModes};
