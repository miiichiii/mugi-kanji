/* Vector field guide and map. Each strip joins the next at its river mouth. */
const Art = (() => {
  const shape = {
    close:'M6 6l12 12M18 6L6 18', next:'M9 5l7 7-7 7', down:'M5 9l7 7 7-7',back:'M15 5l-7 7 7 7',
    check:'M4 12l5 5L20 6', repeat:'M3 10a9 9 0 1 1 2 8M3 4v6h6',
    undo:'M9 4l-6 6 6 6M4 10h10q8 0 6 7-1 3-6 3', clear:'M4 6h16M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4 0v6',
    flag:'M5 21V4c5-4 9 4 15 0v10c-6 4-10-4-15 0',
    pencil:'M4 15L16 3q1-1 2 0l3 3q1 1 0 2L9 20l-6 1zM14 5l5 5M4 15l5 5',
    book:'M12 6Q7 2 2 5v14q5-3 10 1 5-4 10-1V5q-5-3-10 1v14',
    sound:'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6m3-9q6 6 0 12',
    mute:'M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5',
    trace:'M4 18C3 5 11 0 14 4s-5 18-6 13 10-10 12-1q1 3-3 5',
    compass:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0zM16 8l-2 6-6 2 2-6z',
    hint:'M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4',
    lock:'M6 10h12v10H6zM8 10V7a4 4 0 1 1 8 0v3M12 14v2',
    jump:'M12 3v17m-7-7 7 7 7-7'
  };
  const icon = key => '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.45"><path d="'+shape[key]+'"/></svg>';
  const art = {
    map:`<path d="M6 14l13-6 13 5 11-5 4 29-14 6-15-5-15 6z" fill="#fff1ba" stroke="#736140" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M8 16l10-5-1 24-11 5zM32 16l9-5 3 24-11 5z" fill="#85ca73"/><path d="M6 32Q14 25 24 31t19-6" fill="none" stroke="#60cdd7" stroke-width="5"/>
      <path d="M11 23q10-8 11 3t12 7" fill="none" stroke="#875136" stroke-dasharray="2 4" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M30 28Q13 13 24 5c8-6 19 2 14 11z" fill="#ff8057" stroke="#884b30" stroke-width="2.5" stroke-linejoin="round"/><circle cx="30" cy="12" r="4" fill="#fff9da"/>`,
    practice:`<g transform="rotate(-9 22 27)"><rect x="7" y="7" width="31" height="37" rx="5" fill="#67c2c9" stroke="#41677a" stroke-width="2.5"/>
      <rect x="12" y="8" width="25" height="32" rx="3" fill="#fffbea"/><path d="M5 15h6m-6 8h6m-6 8h6" stroke="#41677a" stroke-width="3.2" stroke-linecap="round"/>
      <path d="M16 17h15m-15 6h9m-9 6h7" stroke="#c5d8cb" stroke-width="2.6"/></g>
      <g transform="rotate(34 34 24)" stroke="#85502e" stroke-linejoin="round" stroke-width="2.3"><path d="M29 32V5q5-4 10 0v27l-5 10z" fill="#ffcb42"/><path d="M29 13h10V5q-5-4-10 0z" fill="#ff9277"/><path d="M29 32h10l-5 10z" fill="#ffe7a5"/></g>`,
    album:`<path d="M6 25V15q0-5 6-5h24q6 0 6 5v10" fill="#ffba4c" stroke="#85512d" stroke-width="2.5"/><path d="M9 23v-8h30v8" fill="#995931"/>
      <path d="M15 28l-3-13 6-4 5 5-2 11M29 25l3-12 8-3 2 8-5 8" fill="#59d9ce" stroke="#2d7e80" stroke-width="2"/><path d="M19 25l-3-14 8-8 9 6-4 17z" fill="#be96ff" stroke="#7158a0" stroke-width="2"/><path d="M24 4l-3 8 4 12 3-13z" fill="#f8ddff"/>
      <path d="M4 23h40l-2 15q0 4-5 4H11q-5 0-5-4z" fill="#db8341" stroke="#85512d" stroke-width="2.5"/><path d="M5 27h38M12 25v15m24-15v15" stroke="#ffd865" stroke-width="4"/><rect x="19" y="26" width="10" height="9" rx="2" fill="#ffec8b" stroke="#85512d" stroke-width="2"/>`,
    mountains:`<circle cx="31" cy="13" r="10" fill="#ffbc30"/><path d="M1 40L17 9q2-4 4 0l8 15 5-8q2-3 4 0l10 24z" fill="#208972"/><path d="M20 40l15-26 13 26z" fill="#77c366"/><path d="M12 22l7-14 7 14-5-2-3 4-3-4z" fill="white"/>`,
    paw:`<g fill="currentColor"><ellipse cx="8" cy="20" rx="5" ry="7" transform="rotate(-28 8 20)"/><ellipse cx="18" cy="11" rx="5" ry="7"/><ellipse cx="31" cy="11" rx="5" ry="7"/><ellipse cx="40" cy="20" rx="5" ry="7" transform="rotate(28 40 20)"/><path d="M24 20c-6 0-8 5-13 10s-1 15 7 12q6-3 12 0c8 3 12-7 7-12s-7-10-13-10z"/></g>`
  };
  const pic = key => '<svg class="pic" viewBox="0 0 50 48" aria-hidden="true">'+art[key]+'</svg>';
  // Display name, reading, short field note and gem hue — shared by prize and album.
  const minerals = [
    ['水晶','すいしょう','すきとおった水晶。先のとがった、六角形のはしらみたいな形に育つことがあるよ。',184],
    ['アメシスト','あめしすと','むらさき色の水晶（すいしょう）だよ。岩の中のあなに、ぎっしりならんで育つこともあるよ。',266],
    ['黄鉄鉱','おうてっこう','ぴかぴかの金色！ サイコロみたいな形で見つかることもあるよ。',42],
    ['ざくろ石','ざくろいし','くだもののザクロのつぶに、よくにた赤い石。みどり色のなかまもいるよ。',348],
    ['ほたる石','ほたるいし','むらさき、みどり、青。とくべつな光をあてると、ほたるみたいに光るものもあるよ。',151],
    ['アクアマリン','あくあまりん','名前のいみは「海の水」。海みたいな水色だけど、みどりのエメラルドと同じなかまだよ。',204],
    ['トパーズ','とぱーず','黄色だけじゃないよ。青やピンク、色のないトパーズもあるんだ。',46],
    ['ローズクォーツ','ろーずくぉーつ','バラの花みたいなピンクの水晶（すいしょう）。ローズは英語でバラのことだよ。',326],
    ['エメラルド','えめらるど','あざやかなみどり色。六角形のはしらみたいに、にょきっと育つよ。',163],
    ['サファイア','さふぁいあ','とてもかたい石。青だけじゃなくて、黄色やピンクのサファイアもあるよ。',226],
    ['ルビー','るびー','青いサファイアのなかまだよ。ほんの少しのクロムというものが、きれいな赤色をつくるんだ。',358],
    ['ダイヤモンド','だいやもんど','えんぴつのしんに入っている黒い石と同じ、たんそからできているよ。',192]
  ];
  function jewel(n, locked=false) {
    const h=minerals[n][3], c=(l,d=0)=>locked?'hsl(163,14%,'+(67+l*.3)+'%)':'hsl('+(h+d)+',86%,'+l+'%)';
    let body;
    if ([2,4].includes(n)) {
      body=`<path d="M7 20L32 7l25 13v28L32 60 7 48z" fill="${c(51)}"/><path d="M7 20L32 7l25 13-25 12z" fill="${c(76)}"/><path d="M32 32l25-12v28L32 60z" fill="${c(39,-7)}"/><path d="M14 28l13 7v15l-13-6z" fill="${c(63)}"/><path d="M7 20l25 12 25-12M32 32v28" fill="none" stroke="${c(90)}" stroke-width="2"/>`;
    } else if ([3,7,9,10,11].includes(n)) {
      body=`<path d="M4 24L16 9h32l12 15-28 34z" fill="${c(55)}"/><path d="M4 24L16 9h32l12 15z" fill="${c(75)}"/><path d="M4 24h16l12 34zm56 0H44L32 58z" fill="${c(42,9)}"/><path d="M20 24L32 9l12 15-12 34z" fill="${c(67,-5)}"/><path d="M4 24h56M16 9l4 15 12-15 12 15 4-15" stroke="${c(90)}" fill="none" stroke-width="2"/>`;
    } else if (n===6) {
      // Topaz: a stable square-cut stone, so it stays crisp at every display size.
      body=`<path d="M10 10h44v44H10z" fill="${c(53)}"/>
        <path d="M10 10h44L43 21H21z" fill="${c(78)}"/><path d="M10 10l11 11v22L10 54z" fill="${c(63)}"/>
        <path d="M54 10L43 21v22l11 11z" fill="${c(39,-8)}"/><path d="M10 54h44L43 43H21z" fill="${c(45,5)}"/>
        <path d="M21 21h22v22H21z" fill="${c(61)}"/><path d="M21 21l11 11 11-11M21 43l11-11 11 11M21 21l11 11-11 11m22-22L32 32l11 11" fill="none" stroke="${c(88)}" stroke-width="1.35"/>
        <path d="M17 16h15l-9 9h-6z" fill="white" opacity=".64" stroke="none"/>`;
    } else {
      const xtal=(x,y,r,s)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><path d="M-13 0l-1-37L0-54l14 17-2 37-12 4z" fill="${c(54)}"/><path d="M0 4v-58l14 17-2 37z" fill="${c(39,12)}"/><path d="M-14-37L0-54l14 17-14 6z" fill="${c(85)}"/><path d="M0-54l6 19-4 36-6 1-3-36z" fill="${c(72)}"/><path d="M-11-35l6 3 1 22z" fill="${c(94)}"/></g>`;
      body=xtal(24,55,-26,.72)+xtal(31,55,6,.97)+xtal(42,56,31,.56);
    }
    return `<svg class="jewel" viewBox="0 0 64 64" aria-hidden="true"><g stroke="${c(31,7)}" stroke-width="3" stroke-linejoin="round" style="paint-order:stroke">${body.replace(/<path d=/g,'<path style="paint-order:stroke" d=').replace(/"\/>/g,'" />')}</g><path d="M19 10q0 10-10 10 10 1 10 10 1-9 10-10-9 0-10-10" fill="white"/></svg>`;
  }

  const use=(id,x,y,s=1,r=0)=>`<use href="#${id}" transform="translate(${x} ${y}) rotate(${r}) scale(${s})"/>`;
  const defs=`<defs>
    <linearGradient id="sky" x2="0%" y2="100%"><stop stop-color="#7adbef"/><stop offset="1" stop-color="#fff7c6"/></linearGradient>
    <linearGradient id="meadow" x2="0%" y2="100%"><stop stop-color="#c5eb81"/><stop offset=".46" stop-color="#a1df7c"/><stop offset="1" stop-color="#c5eb81"/></linearGradient>
    <linearGradient id="river" x2="0%" y2="100%"><stop stop-color="#61e5d8"/><stop offset=".4" stop-color="#37c5d3"/><stop offset="1" stop-color="#61e5d8"/></linearGradient>
    <g id="peak"><path d="M-83 88L-24 20-6 2Q0-4 6 2l76 86" fill="#83cbcc"/><path d="M-5 2L8 35 3 48l31 40h48L6 2" fill="#58b1c4"/>
      <path d="M-36 34l13-16L-6 1Q0-5 7 2l28 32-20-9-5 9L0 18l-12 11-4-5z" fill="#fffdf2"/><path d="M0 0l10 34 5-9 20 9L7 2" fill="#cdf0f3"/></g>
    <path id="cloud" fill="#fffef4" d="M0 0q-11-10 12-11c3-18 21-16 27-10 8-25 42-20 43 0 14-4 22 4 23 10 17-2 23 8 15 11z"/>
    <ellipse id="shade" rx="25" ry="8" fill="#398660" opacity=".28"/>
    <g id="pine">
      <use href="#shade"/><rect x="-5" y="-26" width="10" height="27" rx="3" fill="#875c33"/>
      <path d="M0-77q-4 0-15 27-1 4 5 3l-11 16q-3 6 6 5l-11 11q-4 9 26 9t26-9l-11-11q9 1 6-5L10-47q6 1 5-3Q4-77 0-77" fill="#187762"/>
      <path d="M0-77q-4 0-15 27-1 4 5 3l-11 16q-3 6 6 5l-11 11q-2 4 11 3L-5-21l-2 7q20-1 17-7L1-34l8 1-8-19 7 1z" fill="currentColor"/>
      <path d="M0-77q-5 1-15 27l11-8v6l7-9zM-10-46l-10 15 14-9 4 1 1-8z" fill="#dcff9b" opacity=".52"/>
    </g>
    <g id="oak"><use href="#shade"/><path d="M-5 0L-7-27H5L6 0z" fill="#845331"/>
      <path d="M-30-27q-7-12 5-24-2-12 11-14 12-15 26-4 16-2 16 18 14 10 2 26-4 12-17 10-13 10-23 1-16 3-20-13" fill="#379960"/>
      <path d="M-30-27q-7-12 5-24-2-12 11-14 12-15 26-4 16-2 16 18 6 12-8 16-2 10-16 8-11 9-19-1-8 8-15 1" fill="currentColor"/>
      <path d="M-26-47q-1-16 13-18 9-15 24-4l-12 5q5 6-10 7zM-19-46q6-6 9-1t-9 1" fill="#ffffae" opacity=".65"/></g>
    <g id="rock"><use href="#shade" transform="scale(.8)"/><path d="M-19-2l4-13 9-7 17 2 8 10-1 9L4 3z" fill="#7b8e82"/><path d="M-19-2l4-13 9-7 17 2-6 12-3 9z" fill="#aec0a1"/><path d="M-15-15l9-7 17 2-6 8z" fill="#edf0ca"/></g>
    <path id="tuft" d="M0 0q-2-5-8-7 7 0 9 3 0-6 5-8L5-4q3-3 8-2L8 0" fill="#5aba66"/>
    <g id="flower"><path d="M-2 1q-7-6-6-1t8 5q9-2 9-6T1 0" fill="#49a458"/><path d="M-3-7a3 3 0 0 1 6 0 3 3 0 0 1 2 6 3 3 0 0 1-5 2 3 3 0 0 1-5-2 3 3 0 0 1 2-6" fill="currentColor"/><circle cy="-4" r="2.4" fill="#ffab2d"/></g>
    <g id="bloom">${use('flower',0,0)}${use('flower',13,7,.78)}${use('flower',-10,7,.62)}</g>
    <g id="paw" fill="#cd9854" opacity=".73">${art.paw.replace('currentColor','#c98b46')}</g>
    <path id="ripple" d="M-20 0h10m-5 5H2m8-5h8" fill="none" stroke="#d9ffff" stroke-width="2.7" stroke-linecap="round"/>
    <path id="glint" d="M0-10Q1 0 7 0 0 1 0 10-1 0-7 0-1-1 0-10" fill="#fff"/>
    <g id="bridge">
      <path fill="#a66836" d="M-57-20h114v49H-57z"/><path fill="#7c4b34" d="M-57 26h114v6H-57z"/>
      ${Array.from({length:9},(_,i)=>`<g transform="translate(${i*13-52} ${3*Math.cos(i*1.7)})"><rect x="-6" y="-23" width="12" height="48" rx="2" fill="${i%2?'#f3b866':'#faca78'}"/><path d="M-3-15V3m6 3v12" stroke="#d99550" stroke-width="1.6"/></g>`).join('')}
      ${[-24,19].map(y=>`<g transform="translate(0 ${y})"><path d="M-51-10q25 14 51 1 25 13 51-1" fill="none" stroke="#88532e" stroke-width="3"/>${[-51,0,51].map(x=>`<rect x="${x-5}" y="-14" width="10" height="19" rx="3" fill="#a15b30"/><ellipse cx="${x}" cy="-13" rx="5" ry="3" fill="#ffe5a2" stroke="#a15b30" stroke-width="1.3"/>`).join('')}</g>`).join('')}
    </g>
  </defs>`;
  function horizon(){
    return `<rect width="375" height="181" fill="url(#sky)"/><circle cx="260" cy="79" r="26" fill="#fff8b3"/>
      ${use('cloud',-24,97,.7)}${use('cloud',162,99,.5)}${use('cloud',250,109,.84)}
      ${use('peak',192,95,.72)}${use('peak',60,86,.9)}${use('peak',114,65,1.22)}${use('peak',311,79,1.03)}
      <path d="M0 99Q87 100 157 144T375 100V205H0" fill="#58b598"/><path d="M0 134Q65 98 188 157Q334 105 375 130V187H0" fill="#79cb89"/>
      <path d="M173 80q5-3 9 3 3-7 8-6m10 12q4-3 6 1 2-5 6-4" fill="none" stroke="#367e89" stroke-width="2" stroke-linecap="round"/>
      <path d="M0 135Q80 161 176 151T375 143V246H0" fill="#c5eb81"/>
      <path d="M-20 129Q75 124 82 156T30 261H-20" fill="#b48458"/><path d="M-10 141Q66 142 79 166L72 198 53 202 41 229 20 238 4 231z" fill="#d7a972"/>
      <path d="M-10 116Q55 138 71 132T112 158Q62 148 58 175 36 191-10 174" fill="#73bd5b"/>
      <path d="M-10 116Q55 138 71 132T112 158Q52 146 56 165 12 178-10 158" fill="#a4db65"/>
      <path d="M-12 280C120 219 20 185 88 158Q108 150 141 151Q95 155 103 168C103 237 73 259 0 290" fill="#66dedd"/>
      <path d="M91 166q-11 12-14 41m19-32-5 25" fill="none" stroke="#f3ffff" stroke-width="5" stroke-linecap="round"/>
      <g color="#46bf82">${[[0,141,.85],[25,145,.62],[57,146,.4],[346,154,.8],[318,158,.54],[296,160,.35],[282,158,.27]].map(p=>use('pine',...p)).join('')}</g>
      ${use('oak',371,172,.96)}${use('rock',51,178,.61)}${use('bloom',26,163,.6)}${use('ripple',74,218,.9)}
      <g fill="white">${[64,72,81,89].map((x,i)=>`<circle cx="${x}" cy="${214-6*(i%2)}" r="6"/>`).join('')}</g>`;
  }
  function strip(k) {
    const water='M-75 -32 C30 8 -8 88 97 112 S230 226 335 222 S421 312 246 361 S68 388 -75 416';
    const trail='M212 0 C320 12 320 111 268 112 C230 113 192 222 154 224 C94 227 52 286 91 336 C117 370 143 440 212 448';
    const line=(d,w,c)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
    const pairs=(id,list)=>list.map(p=>use(id,...p)).join('');
    const colors=['#88d753','#58cd9b','#ffc856','#ff9e60','#90ce59','#f8a8b3','#56cfba'];
    return `<g transform="translate(0 ${242+k*448})" color="${colors[k%7]}">
      <rect width="375" height="449" fill="url(#meadow)"/>
      <path d="M-20 175Q40 137 83 176t77 19Q72 224 68 263T-20 294M375 247q-97-14-92 38t-91 20q51 35 95 11t88-6" fill="#7ace72" opacity=".55"/>
      ${line(water,88,'#82c66c')}${line(water,80,'#f7e7a7')}${line(water,71,'#b98962')}${line(water,62,'#8cf2e5')}${line(water,49,'url(#river)')}
      ${pairs('ripple',[[42,89,.81],[104,122],[162,146,.7],[276,199],[334,222,.87],[332,315],[234,364,.78],[86,389]])}
      ${pairs('glint',[[49,99,.75],[122,110,.52],[302,209,.9],[340,300,.6],[268,354],[74,389,.6]])}
      <ellipse cx="93" cy="106" rx="31" ry="12" fill="#b4f6dc"/><ellipse cx="93" cy="102" rx="28" ry="12" fill="#b48052"/><ellipse cx="93" cy="98" rx="28" ry="11" fill="#c5ea77"/>
      ${pairs('rock',[[80,101,.48],[106,99,.64],[71,132,.43],[41,122,.78],[173,129,.64],[308,242,.51],[316,245,.37],[247,384,.5],[70,365,.78],[58,365,.39]])}
      ${pairs('tuft',[[97,94,.66],[149,78,.62],[213,92,.8],[325,64,.72],[337,155],[25,160],[72,189,.66],[177,291],[147,307,.52],[191,335,.65],[50,342],[314,397,.85],[238,404],[112,430,.75]])}
      <g color="#fffdeb">${pairs('bloom',[[101,96,.52],[162,51,.95],[202,103,.66],[321,131],[51,223,.93],[156,328,.88],[257,277,.75],[284,409,1.05],[83,426,.71]])}</g>
      <g color="#ff8d6d">${pairs('bloom',[[347,89,.87],[132,164,.92],[41,320,.67],[358,417,.8],[231,317,.6]])}</g>
      ${pairs('oak',[[381,52,1.27],[23,213,1.1],[362,441,.97],[2,354,.71]])}
      <g color="${k%2?'#35b89b':'#36ac75'}">${pairs('pine',[[333,40,.89],[361,102,1.09],[380,125,.66],[0,249,1.03],[40,267,.85],[6,315,1.3],[260,312,.74],[285,304,1],[349,398,.96],[322,419,.74],[32,455,.73]])}</g>
      ${pairs('rock',[[336,102,.57],[371,159,.87],[12,321,.8],[24,324,.45],[297,312,.5],[336,424,.78]])}
      ${line(trail,56,'#99c75d')}${line(trail,51,'#fff1b9')}${line(trail,43,'#f4cd88')}
      <path d="${trail}" stroke="#ffdf9a" fill="none" stroke-width="34" stroke-dasharray="31 3 4 2 68 0" opacity=".65"/>
      ${pairs('paw',[[267,22,.31,126],[291,42,.32,156],[296,70,.31,186],[103,225,.3,232],[90,254,.31,225],[80,277,.32,190],[168,416,.3,135]])}
      ${use('bridge',211,169,1,-50)}${use('bridge',135,389,.93,52)}
    </g>`;
  }
  const point=i=>[[212,268,154,91][i%4],242+i*112];
  function landscape(count) {
    if(!Number.isInteger(count)||count<1)return '';
    const height=point(count-1)[1]+220;
    return `<svg class="land" viewBox="0 0 375 ${height}" aria-hidden="true">${defs}${horizon()}${Array.from({length:Math.ceil(count/4)},(_,k)=>strip(k)).join('')}</svg>`;
  }
  return {pic,icon,minerals,jewel,point,landscape};
})();

