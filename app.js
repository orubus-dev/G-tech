(() => {
  const nav = document.getElementById('site-nav');
  const footer = document.getElementById('site-footer');
  const modal = document.getElementById('connect-modal');
  const page = document.body.dataset.page || 'home';

  const navItems = [
    ['home','Home','index.html'],['about','About','about.html'],['projects','Projects','projects.html'],
    ['certifications','Certifications','certifications.html'],['terminal','Terminal','terminal.html']
  ];

  nav.innerHTML = `
    <div class="nav-shell">
      <a class="nav-brand" href="index.html">
        <span class="logo-mark"><span>G</span><i></i><b>T</b></span><span>G-TECH</span>
      </a>
      <div class="nav-links">${navItems.map(([key,label,url]) => `<a class="${page===key?'active':''} ${key==='terminal'?'terminal-link':''}" href="${url}">${label}</a>`).join('')}</div>
      <div style="display:flex;gap:7px;align-items:center">
        <button class="menu-toggle" id="menu-toggle" aria-label="Open navigation">☰</button>
        <button class="nav-connect" data-connect>Connect</button>
      </div>
      <div class="mobile-menu" id="mobile-menu">${navItems.map(([key,label,url]) => `<a class="${page===key?'active':''}" href="${url}">${label}</a>`).join('')}</div>
    </div>`;

  footer.innerHTML = `
    <footer class="footer">
      <div><strong>G-TECH</strong><p>GoodluckTimothy · Digital portfolio</p></div>
      <div class="footer-links"><a href="about.html">About</a><a href="projects.html">Projects</a><a href="certifications.html">Certifications</a><a href="terminal.html">Terminal</a><a href="#" data-connect>Connect</a></div>
    </footer>`;

  modal.innerHTML = `
    <div class="modal-backdrop" id="modal-backdrop" role="dialog" aria-modal="true" aria-label="Contact GoodluckTimothy">
      <div class="connect-modal">
        <div class="modal-head">
          <div><span class="eyebrow">DIRECT CHANNEL</span><h2>Connect.</h2></div>
          <button class="close-modal" id="close-modal" aria-label="Close">×</button>
        </div>
        <p style="color:#8da99a;line-height:1.65;font-size:13px;margin:15px 0 20px">Choose the channel you want. Both links use the device's native app where available.</p>
        <a class="contact-option" href="mailto:timothygoodluck05@gmail.com"><span class="contact-icon">✉</span><span><small>EMAIL</small><strong>timothygoodluck05@gmail.com</strong></span></a>
        <a class="contact-option" href="https://wa.me/2349041212045" target="_blank" rel="noopener"><span class="contact-icon">◌</span><span><small>WHATSAPP</small><strong>+234 904 121 2045</strong></span></a>
      </div>
    </div>`;

  const backdrop = document.getElementById('modal-backdrop');
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const closeButton = document.getElementById('close-modal');
  let previousFocus;
  function setMenu(open) {
    mobileMenu.classList.toggle('open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  }
  menuToggle.setAttribute('aria-controls', 'mobile-menu');
  setMenu(false);
  menuToggle.addEventListener('click', () => setMenu(!mobileMenu.classList.contains('open')));
  backdrop.inert = true;
  const openConnect = () => {
    previousFocus = document.activeElement;
    setMenu(false);
    backdrop.inert = false;
    backdrop.classList.add('open');
    closeButton.focus();
  };
  const closeConnect = () => {
    backdrop.classList.remove('open');
    backdrop.inert = true;
    previousFocus?.focus();
  };
  document.querySelectorAll('[data-connect]').forEach(el => el.addEventListener('click', e => { e.preventDefault(); openConnect(); }));
  closeButton.addEventListener('click', closeConnect);
  backdrop.addEventListener('click', e => { if(e.target === backdrop) closeConnect(); });
  document.addEventListener('keydown', e => {
    if (backdrop.classList.contains('open')) {
      if (e.key === 'Escape') closeConnect();
      if (e.key === 'Tab') {
        const controls = backdrop.querySelectorAll('button, a[href]');
        const first = controls[0], last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    } else if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
      setMenu(false);
      menuToggle.focus();
    }
  });

  // Matrix background: intentionally restrained so the content remains readable.
  const canvas = document.getElementById('matrix');
  const ctx = canvas?.getContext('2d');
  const chars = '010101010101010101';
  let w=0,h=0,columns=[],fontSize=14,raf=0;
  function resizeMatrix(){
    if(!ctx) return;
    const dpr=Math.min(window.devicePixelRatio||1,2);
    w=window.innerWidth; h=window.innerHeight;
    canvas.width=w*dpr; canvas.height=h*dpr; canvas.style.width=w+'px'; canvas.style.height=h+'px';
    ctx.setTransform(dpr,0,0,dpr,0,0); fontSize=window.innerWidth<600?13:16;
    const count=Math.ceil(w/fontSize); columns=Array.from({length:count},()=>Math.random()*-80);
  }
  function matrixFrame(){
    if(!ctx) return;
    ctx.fillStyle='rgba(2,6,3,.12)';ctx.fillRect(0,0,w,h);ctx.font=fontSize+'px JetBrains Mono, monospace';
    columns.forEach((y,i)=>{const x=i*fontSize;const ch=chars[(Math.random()*chars.length)|0];const bright=Math.random()>.93;
      ctx.fillStyle=bright?'rgba(180,255,214,.42)':'rgba(32,255,138,.19)';ctx.fillText(ch,x,y*fontSize);
      columns[i]=y+1;if(y*fontSize>h&&Math.random()>.978)columns[i]=Math.random()*-35;
    });
    raf=requestAnimationFrame(matrixFrame);
  }
  resizeMatrix(); window.addEventListener('resize',resizeMatrix,{passive:true}); matrixFrame();

  // Reveal + scroll depth. Cards respond to their distance from the viewport center.
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)entry.target.classList.add('in')}),{threshold:.12});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el=>el.classList.add('in'));
  }

  let ticking=false;
  function depthFrame(){
    const vh=window.innerHeight;
    document.querySelectorAll('.depth').forEach(el=>{
      const r=el.getBoundingClientRect(), center=r.top+r.height/2, delta=(center-vh/2)/(vh/2);
      if(r.bottom>0&&r.top<vh){el.style.transform=`perspective(1200px) translate3d(0,${delta*3}px,0) rotateX(${-delta*1.1}deg)`;}
    });
    ticking=false;
  }
  window.addEventListener('scroll',()=>{if(!ticking){requestAnimationFrame(depthFrame);ticking=true}},{passive:true});depthFrame();

  // Terminal interaction.
  const output=document.getElementById('terminal-output');
  const input=document.getElementById('terminal-input');
  const commands=document.querySelectorAll('[data-command]');
  if(output&&input){
    const print=(text,cls='')=>{const line=document.createElement('div');line.className='terminal-line '+cls;line.textContent=text;output.appendChild(line);output.scrollTop=output.scrollHeight};
    const run=(raw)=>{
      const cmd=raw.trim().toLowerCase(); if(!cmd)return;
      print('guest@g-tech:~$ '+raw,'green');
      if(cmd==='help') print('commands: help · about · projects · certifications · connect · clear');
      else if(cmd==='about'){print('G-TECH / GoodluckTimothy');print('Opening profile…','dim');setTimeout(()=>location.href='about.html',250)}
      else if(cmd==='projects'){print('Opening project archive…','dim');setTimeout(()=>location.href='projects.html',250)}
      else if(cmd==='certifications'){print('Opening credentials…','dim');setTimeout(()=>location.href='certifications.html',250)}
      else if(cmd==='connect'){openConnect()}
      else if(cmd==='clear'){output.innerHTML=''}
      else print('command not found — try: help','dim');
    };
    print('G-TECH terminal v1.0','green');print('Type “help” to see available commands.','dim');
    document.getElementById('terminal-form').addEventListener('submit',e=>{e.preventDefault();run(input.value);input.value=''});
    commands.forEach(btn=>btn.addEventListener('click',()=>run(btn.dataset.command)));
  }
})();