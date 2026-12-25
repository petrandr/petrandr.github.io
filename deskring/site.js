'use strict';
const $ = selector => document.querySelector(selector);
const menu = $('.toggle');
function setMenu(open) {
  $('#nav').classList.toggle('open',open);
  menu.setAttribute('aria-expanded',String(open));
  menu.setAttribute('aria-label',open?'Close menu':'Open menu');
  menu.querySelector('use').setAttribute('href',open?'#close':'#menu');
}
menu.onclick=()=>setMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')){setMenu(false);menu.focus()}
});

const slides = [
  ['home-light','Your day at a glance','See who called, catch up on texts and dial your favorite contacts from the home screen.'],
  ['incoming','Answer from your desk','Pick up on your computer, silence the ringing or decline with a quick text.'],
  ['call','Talk hands-free','Use your computer’s microphone and speakers. Mute, put a call on hold or open the keypad while you talk.'],
  ['calls','Calls and reminders','Missed calls stay on your list until you call back. Set a reminder and Deskring clears it once you’ve spoken.'],
  ['keypad','Dial a number','Use the keypad to dial a new number through your phone, or call someone from your contacts.'],
  ['messages','Text messages','Read and send SMS with your keyboard. Messages you open on your desktop are marked as read on your phone.'],
  ['notifications','Android notifications','Pair KDE Connect on Android over your local network to see, dismiss and reply to supported notifications.'],
  ['lock','Privacy and quiet time','Lock Deskring with a passcode to hide your messages and contacts while you’re away. You can still answer incoming calls. Turn on Do not disturb for a while or set a daily schedule.'],
  ['home-dark','Light and dark modes','Choose your preferred appearance during setup.']
];
let position=0, selected=3;
const dialog=$('#tour'), slide=$('#slide'), stage=$('.stage');
const slideStatus=$('#slide-status'), slideMessage=$('#slide-message'), retrySlide=$('#retry-slide');
let slideRequest=0;
async function showSlide(n){
  const request=++slideRequest;
  position=n;
  const [file,title,description]=slides[n];
  stage.classList.remove('zoom');
  slide.hidden=true;
  retrySlide.hidden=true;
  slideStatus.hidden=false;
  slideStatus.classList.add('loading');
  slideMessage.textContent='Loading image…';
  slide.classList.toggle('portrait',file==='call'||file==='incoming');
  slide.src=file+'.png';
  slide.alt=title+' in Deskring';
  $('#slide-title').textContent=title;
  $('#slide-copy').textContent=description;
  $('#count').textContent=(n+1)+' / '+slides.length;
  $('#prev').disabled=n===0;
  $('#next').textContent=n===slides.length-1?'Done':'Next';
  // Only the most recent navigation can change the visible image or its status.
  try{
    await slide.decode();
  }catch{
    if(request!==slideRequest)return;
    slideStatus.classList.remove('loading');
    slideMessage.textContent='Couldn’t load image.';
    retrySlide.hidden=false;
    return;
  }
  if(request!==slideRequest)return;
  slideStatus.hidden=true;
  slide.hidden=false;
  if(window.matchMedia('(prefers-reduced-motion: no-preference)').matches){
    slide.animate([{opacity:0},{opacity:1}],{duration:360,easing:'ease-in-out'});
  }
}
retrySlide.onclick=()=>showSlide(position);
function openTour(index){
  showSlide(index);
  dialog.showModal();
  dialog.scrollTop=0;
}
const demo=$('#demo'), video=$('#demo-video');
$('#start').onclick=()=>{
  demo.showModal();
  video.currentTime=0;
  video.play().catch(()=>{ /* The controls are there to start it by hand. */ });
};
video.onerror=()=>{$('#demo-note').textContent='Couldn’t load the video.'};
demo.onclose=()=>video.pause();
$('#demo-exit').onclick=()=>demo.close();
$('#demo-shots').onclick=()=>{demo.close();openTour(0)};
demo.onclick=e=>{
  if(e.target!==demo)return;
  const r=demo.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)demo.close();
};
$('.showcase').onclick=e=>openTour(e.target.matches('.incoming')?1:0);
$('#enlarge').onclick=()=>openTour(selected);
$('#next').onclick=()=>position===slides.length-1?dialog.close():showSlide(position+1);
$('#prev').onclick=()=>showSlide(Math.max(0,position-1));
$('#exit').onclick=()=>dialog.close();
dialog.onkeydown=e=>{
  if(e.key==='ArrowRight'&&position<slides.length-1)showSlide(position+1);
  if(e.key==='ArrowLeft'&&position>0)showSlide(position-1);
};
dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();
};
slide.onclick=e=>{
  const x=e.offsetX/slide.width,y=e.offsetY/slide.height;
  if(stage.classList.toggle('zoom')){
    stage.scrollLeft=slide.width*x-stage.clientWidth/2;
    stage.scrollTop=slide.height*y-stage.clientHeight/2;
  }
};
const panels=[3,5,6,7,8];
function chooseFeature(index){
  selected=index;
  document.querySelectorAll('.feature').forEach((item,i)=>{
    const active=panels[i]===index;
    item.querySelector('button').setAttribute('aria-expanded',String(active));
    item.querySelector('button').setAttribute('aria-disabled',String(active));
    item.querySelector('p').hidden=!active;
  });
  $('#screen').src=slides[index][0]+'.png';
  $('#screen').alt=slides[index][1]+' in Deskring';
}
for(const index of panels){
  const item=document.createElement('div'),button=document.createElement('button'),copy=document.createElement('p');
  item.className='feature';
  button.textContent=slides[index][1];
  copy.id='about-'+index;
  button.setAttribute('aria-controls',copy.id);
  copy.textContent=index===3?'Take calls through your computer’s mic and speakers. Your music pauses during calls. Set reminders for missed calls and Deskring clears them once you’ve spoken.':slides[index][2];
  button.onclick=()=>chooseFeature(index);
  item.append(button,copy);
  $('#options').append(item);
}
chooseFeature(selected);

const deb={file:'deskring_VERSION_all.deb',command:'sudo apt install',match:/^deskring_(?!.*ubuntu24\.04)[0-9][\w.+~-]*_all\.deb$/};
const rpm={file:'deskring-VERSION-1.noarch.rpm',command:'sudo dnf install',match:/^deskring-[0-9][\w.+~-]*\.noarch\.rpm$/};
const baseURL='https://petrandr.github.io/deskring';
const aptSource=(name='deskring.sources')=>[
  'sudo wget -O /etc/apt/sources.list.d/deskring.sources '+baseURL+'/apt/'+name,
  'sudo apt update && sudo apt install deskring'
];
const rpmSource=baseURL+'/rpm/deskring.repo';
const distros={
  ubuntu:{...deb,repository:aptSource()},
  debian:{...deb,repository:aptSource()},
  older:{...deb,repository:aptSource('deskring-ubuntu24.04.sources'),
    file:'deskring_VERSION.ubuntu24.04_all.deb',match:/^deskring_[0-9][\w.+~-]*\.ubuntu24\.04_all\.deb$/,
    note:'On Ubuntu 24.04, Deskring switches system-wide Bluetooth calls to oFono. Bluetooth headset microphones may stop working. Removing Deskring and restarting reverses this change.',
    after:'Restart your computer after installation, then open Deskring.'},
  fedora:{...rpm,repository:['sudo dnf config-manager addrepo --from-repofile='+rpmSource,'sudo dnf install deskring']},
  suse:{...rpm,repository:['sudo zypper addrepo --refresh '+rpmSource,'sudo zypper install deskring'],
    command:'sudo zypper install --allow-unsigned-rpm',
    directNote:'Use only the official package. This command permits an unsigned RPM.',
    after:'Open Deskring. To receive Android notifications, allow KDE Connect through your firewall.'},
  arch:{file:'deskring-VERSION-1-any.pkg.tar.zst',match:/^deskring-[0-9][\w.+~-]*-any\.pkg\.tar\.zst$/,
    command:'sudo pacman -U',after:'Enable Bluetooth if needed with sudo systemctl enable --now bluetooth, then open Deskring.'}
};
let release={assets:[]};
const repo='https://github.com/petrandr/deskring';
const method=()=>$('#methods input:checked').value;
let copiedTimer;
function clearCopy(){
  clearTimeout(copiedTimer);
  $('#copymsg').textContent='';
  document.querySelectorAll('.copycmd').forEach(button=>button.classList.remove('copied'));
}
function refreshInstall(){
  const cfg=distros[$('#distro').value];
  const useRepo=Boolean(cfg.repository)&&method()==='repository';
  $('#methods').hidden=!cfg.repository;
  $('#repository').hidden=!useRepo;
  $('#direct').hidden=useRepo;
  $('#direct-update').hidden=useRepo;
  $('#install-terminal').hidden=false;
  const note=cfg.note||(!useRepo&&cfg.directNote)||'';
  $('#notice').hidden=!note;
  $('#notice').textContent=note;
  $('#post').textContent=cfg.after||'Open Deskring from your applications menu.';
  clearCopy();
  if(useRepo){
    $('#addcmd').textContent=cfg.repository[0];
    $('#instruction').textContent='Install Deskring';
    $('#command').textContent=cfg.repository[1];
    $('#copycmd').hidden=false;
    return;
  }
  const asset=release.assets.find(a=>cfg.match.test(a.name)&&a.browser_download_url?.startsWith(repo+'/releases/download/')&&a.browser_download_url.endsWith('/'+a.name));
  const filename=asset?asset.name:cfg.file;
  $('#filename').textContent=(asset?'Package: ':'Expected package: ')+filename;
  $('#download').href=asset?.browser_download_url||repo+'/releases/latest';
  $('#download').textContent=asset?'Download .'+filename.split(/(?:_all|noarch|any)\./).pop():'Browse release files';
  $('#instruction').textContent=asset?'Run this in your download folder':'Find the package in the release files. Replace VERSION with the version in the downloaded filename and run this from its folder.';
  $('#command').textContent=cfg.command+' ./'+filename;
  $('#copycmd').hidden=!asset;
}
document.querySelectorAll('.copycmd').forEach(button=>{
  button.onclick=async()=>{
    clearCopy();
    const code=document.getElementById(button.dataset.copy);
    const command=code.textContent;
    try{
      await navigator.clipboard.writeText(command);
      if(command!==code.textContent)return;
      button.classList.add('copied');
      $('#copymsg').textContent=button.dataset.copy==='addcmd'?'Repository command copied.':'Install command copied.';
      copiedTimer=setTimeout(clearCopy,2600);
    }catch{
      const range=document.createRange();range.selectNodeContents(code);
      window.getSelection().removeAllRanges();window.getSelection().addRange(range);
      $('#copymsg').textContent='Command selected. Use your device’s copy action.';
    }
  };
});
$('#distro').onchange=()=>{
  $('#methods input[value="repository"]').checked=true;
  refreshInstall();
};
$('#methods').onchange=refreshInstall;
refreshInstall();
// Repository setup works even when release metadata is unavailable.
async function checkRelease(){
  for(const endpoint of ['release.json','https://api.github.com/repos/petrandr/deskring/releases/latest']){
    try{
      const response=await fetch(endpoint,{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)});
      if(!response.ok)continue;
      const data=await response.json();
      if(data.prerelease||data.draft||!Array.isArray(data.assets)||!data.html_url?.startsWith(repo+'/releases/tag/'))continue;
      release=data;
      if(!$('#direct').hidden)refreshInstall();
      return;
    } catch { /* Continue to the public fallback. */ }
  }
}
checkRelease();
