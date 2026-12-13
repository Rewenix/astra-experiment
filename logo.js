(()=>{
  const letters={
    N:["1100011","1110011","1111011","1111011","1101111","1101111","1100111","1100011","1100011"],
    E:["111111","111111","110000","111110","111110","110000","110000","111111","111111"],
    X:["1100011","1100011","0110110","0111110","0011100","0111110","0110110","1100011","1100011"],
    T:["111111","111111","001100","001100","001100","001100","001100","001100","001100"],
    O:["0111110","1111111","1100011","1100011","1100011","1100011","1100011","1111111","0111110"],
    K:["1100011","1100111","1101110","1111100","1111000","1111100","1101110","1100111","1100011"]
  };
  let x=2,d='';
  for(const ch of 'NEXT TOKEN'){
    if(ch===' '){x+=3;continue;}
    letters[ch].forEach((line,y)=>[...line].forEach((val,i)=>{if(val==='1')d+='M'+(x+i)+' '+(y+1)+'h1v1h-1z';}));
    x+=letters[ch][0].length+1.25;
  }
  const logo=document.querySelector('#logo');
  logo.setAttribute('viewBox','0 0 '+x+' 13');
  const pass=(y,color,w=0)=>'<path transform="translate(0 '+y+')" d="'+d+'" stroke="'+color+'" stroke-width="'+w+'" fill="'+color+'"/>';
  logo.innerHTML='<defs><linearGradient id="face" x2="0" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0.52" stop-color="#fffce8"/><stop offset="0.53" stop-color="#fff6dc"/><stop offset="0.81" stop-color="#fff6dc"/><stop offset="0.82" stop-color="#ffe4cf"/></linearGradient></defs>'+pass(1.7,'#140d36',1.15)+pass(0,'#140d36',1.15)+pass(1.18,'#924192')+pass(.65,'#ed87ac')+pass(0,'url(#face)');
})();
