/* 06〈重量〉 5:27–6:28 · 沒了框
 * All cues, including the slowing rain, are functions of absolute song time.
 * Coordinates on glass use window heights; waves use metres and a projected grid.
 */
(function(){
  'use strict';
  const sat=x=>Math.min(1,Math.max(0,x));
  const ease=x=>{x=sat(x);return x*x*(3-2*x);};
  const ramp=(x,a,b)=>ease((x-a)/(b-a));
  const gate=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
  const mix=(a,b,t)=>a+(b-a)*t;
  const fract=x=>x-Math.floor(x);
  const abc='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  // 06.mp3, envelope and melodic cues sampled on the song clock.
  const score={"bass":"6Znuyz-_________________________________________________________________________________________________--zzyxwutsrqpomlkihfedbaZYXWVUTTSRRQQPOONNOONNNNNNMNNNMMMLLLKKIHGEDDDDCCCGIIIHGGFEEDDCCBCBBA9988877BCEFFEEEEEGHHHHHLNPPQPPPPPOOONNMMLKJIIIIIIKLKKJIIIIHHHHGGGFFDBAACDFHJJKKKMNNLJHFDCCCCCB987665448A998879CGJKKKJHFFEGIKKKJJIHGHIKLPRRQQPONMLLLKJHFEDDGMOOONNNMMLMMLLJJIGFDDDFFEDCB9CEEEGHIIGEDCBEEEDCABEGHHFECCCGHGGNaYYWTQNKIHGGFEDFEDCKgrwz--________________----------zzyyyxxwvvuuttsssrrrqqqpppooonpvxyyxwvuttsuxxyyxwusqqrttttttttsssrqqppooooppoooonnmmlllkklkklkkkjjjiiihhgffgggggginsssssrrqqpptwxxxxxxwvvvvuutttttssrrrqqppoonnmllkkkjjjlswxxxwwwwwvxz-______-----zyyxxvtsqomkjihgfedcbaZYYWWhmoqruwxyzyyyxxwwwxxxxwvuttssttssssrqponnnooonuyz--xvwyyyzyyxxwwwwyz-__--zyvuspmjifdbdoutsrpmifcYVSPMKHFECB9999988766544333222211111111100CQdltxxwtmilsvvvvwxwwvuttsronqpnkhfcaYWUSQOMKHFECB987766665544332222211111FYjotwxyyyxwwwwvusnhcbjrwz--____zyywvrolifdioqqqpqtvutsqomlkihgfebZYZcdcccbbcbaZYWUSQONLJIGFDBA98BMVcinppoqtuvy--zzzyxxwvtqomkgdcaYWUTSRSSRUUTTRPOMLJKKINMMQOONLKJIHGIHHKIMZnuyz-yyywvtrolifcZXckswuqnjjpqponkhebZWVdlrqppomljhfedbaZYXWVUUUUUTTTSSSRRQQPOONMLLKKJIIHHGGNYiotxz-_--zzxvsqomkihlponljfcZVTWYZZZYYYYYYYYYYYYXWWYYYYXXWVVTSRPOMJIGEDCQgprssrrqomieaXTQNKIGELWZejlmmmmmllkjhfccaXVUTSQOLJHGFEFHJLMMMLKLRUVVVVVUTSQQPOLJHFDCTktxz-__-yurmidaXUQNLIKWdimoqppponmlliggfdbbaaZYXWTROMLKMMPQPPPOSRTTQPPOOTUUXXWWWTSRONPONRRQTSQQPMMONPQPPPNNSWVVWVUWWVVaZZbaZabbdcZVROLJHFDCA9876654433322221111111110000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","voice":"7Remsvxzz--_______________________________________________________________________________________-ywtrqonmkjihgffeeddccbbaaaZZYYYYYYXXXXXXWVVWYZZZZZZZYYXWWVVUUTTSSSSTVYaaZacdccbaZYWVUSRQPOMLKKJJIIHGGFEEFFFFEEDCBAABBBBBBBBBBDFGGGGHHHHHHHHHHKLMMLMNNNNMMLKKJJIIHHGGFEEEEDDCCBA99887766665554555444444333333355447CGIIIIIIIIIIIHHHIIJIIIIIIIIIIIIIIHHHHHHHHGGGFFEEDDDCCBBBAAA998888887777666667777888AEHJKKKKKKKKJJJJJJJJJPdmrvxyz---_----zzyywwvvvxyz--_________----------zzzzzzzzyyyxxxwwwvvvuuutttsssrrrqqqrqponmljihgfeedcbaZYXXbhknopqqqqqqqqqpppppppoooonnmmlkkjjiiiiiiiiiiiiiihhhhgggggffgijjihgfedccabcbbaZYXVUTSSSSSSSRQPOONMMLLLLLKKJHGFEEEEEFJNPQQRRRRRQWhnsuwwwwwvvvvvvvuutqqsstuuuuuuuuuuttttsqponmlkjigedcaZXWUTRQPONMLKJJIHGFEDDCBBABEEEIOVemrvurqponmjhfdcaYYXYiptwvtssrpmkifdcbaemrrrqpnkhebYWUSQOMKJIHGFEDCCBA99887766554444333322229JQXgnqqoligfedcbbaZYXZadfedfkjihfdbZXVTRPNMKJHGFEDCBAAAAAAA99877666554444DSelruxyzzxvtromkhebZYejoswxz--zyxwutromkjhhjllkjmqsrqqoligdbZWVVXYZZYYYXWVVYaZYXVTRPOMLJIHGEDCCBAGOVZaabbcddddccbbaaabeedcbaZXWVUTSRQPONMMLJJIHGFEDGIKLKKKKKKKJJIIHIMPOOPXelruxwusrqpnljhfdaYWWXelkigfeedcbaZYWVVUUclrsrrqpomkigecaYXVUSRSSSSSRRRQQPPONNMLLKJIHGGFEDCBAEMSTakquwwwuusqomkjjjjmqqppnljhfdccbaZXWVTSRQPNMLKIHHMORTTUUTTSRRQPONNMLKJMYipstttsqoljgdaYVTRQTbhhgggfeeddcfjlkkjjigfdcaZYXWVUTSQPNMLKKJIIMOQQQQQPPPPTYZZXWUTSVfnsvxzzzxvtqnlifcaXVTVbfffffeeddccdeeddcbaZZYXWWVUTSRQPONMLKJIILNPQQQQQQQPPPOOONNMMLLKJJIIHGGFEEDDCCBBAA9EMQTUVWWWWWWVVVVWbeffffdaYVTRPNLKIHGFEDCBA998876665544443333222222211111111111111100000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","air":"Yqxz-_____________________________________________________________________________________________________________________--zyyxwvuutsrrqppppppoonmllkkkjihhghikjihgfeeeedddddfggghgecZWURPNLJHJSRQOMKIGECCBA877CCBA99876554332JVYYYYXXWWVUTSRQQSSSSRQPOMLKJIHHQTSRPPPONLKIHFDCBA87CLLKIGFDB98765446FGECA9876544433CUbccbbaaZZYXWVTSRTSRQPPOONNNMLLKQRQOOOLJHGFDCA988765CGFECBA8765544336EGFDCBA87666546PYZZYXXWVUTSRRQPPRSSRRQPONMLJHFFEECBA9876FJKJJIHGECA9HKJHFDB987665443EHGEDBA876544334MWYXXWWUTSRRQPPOQQPPONMLJIHGFEEHGECCBA87DMMLKHGHHFDCKOMKIGECA98BBB99MQPNLJHEDB997656OXZYYYXXWWVVUTSRSSSSRRQPOMLKJIIIJJIGNRQPOMKJHGEDCA97CLLJHFECA98665435FFECA9876544332GSVVVUTSRPPONNMLLPSSSRQPOMLJIGFEEIHGECBA877A876554332AHHGDCB987667AHNQTTSRRQOLIGFJMKXlvzzyvty--zyxvtrqonmlqwz-___--zyxuqmjgdbaZemrqpmkhfcZXUSQONLKJHHMNMLKIHGFEDCCELSYceghggfdaWSOLRlvz-___-xvz-_--zxwusrtx---ywtrolihfcaYWUSQPONMKJIHGGOZhjjjihgfecaYWURPMKIHapvwwvutrpmllnmmmoowz-zzyxwutrpnlkllljhefsy-____-yyyxvuromjhecbhnqrqqqomkhfeffedcaXTRQRSUXYYYXWTQPVchiiihhjkkjjjiikotwyyxwtsqpmkifcaYWUSQOMKJHHGFIVhoqrrqqppomljheaWUVVTZmvz--xuy-_-zyxvtqomkjlsxyxvvuusqnmjheccbaZZdinoonmlkigebZWUSQOMMZffffeddcbaZYXWWWbhnrssrqomjebZfty-____-ywwwvtqnkjihkorsrpnljhedcaYWVTSRQPONMLKJIIRbhkkkjihfdbZWUSPNLJIGYijmnnmmlkigfdkuz-____----zxvtrqppvz-_zywvtqoljgecaYVUSRPONMLKMTdmruuuusqnlpuvvusqmjgmtsssttuutrpnkhfhsy-___--zzywusqooqvxxwutrqnljhgebZYWVTSQONMLKJISacddcbaZXWVVUTTTSRQPONMMLLKJIIHKJJJJMQTVXZflmnnnnnooopqqqqrttrqomidZVRNLIGECB9876544332221111111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000","pick":"v-_--z___-z________-yx__-yx__zyz___yz___-_y__zzz___z-______________z____________y__z_-__x__-______ulhfecbaZYXVWVUUSRQQVTRQPRQPQPPOMLKMMLKJXUSRPMMLLKOOUQOMNNNMSPSPOLKLROMJNKIHHHHNOLKKJHEDDBA98JJFDCBCBA98JHECAAA987DKGDBAHFCA9haTNJGGECA9JGDBAXSMIFFECA9ABA88QPLHEXcWRNKJGDCADBA87KIFCAAB9877HECA8FFCA88JGDB9HHFCAUlcUOKHGECA9ECA98ROJGDDECA98FDB9EJGDCOMIFDIIFDBAECB98MJGDBCB9877KHECAEDB98BIFCBAFDB9IneWQLJHECAAHFCA9RNJFDjgYYVQLIFDEDCA9CB98DZZUObWRNJGECOLHECBB987HGECA9HEPLHGECA98BA87GeWQLHGGDB9EECA9LNJGZWUPKHGFDBDJIFDBOLHEDJcYTPLJIGEDVSNJGEDCBA8FECA9BMIFCBEDB98BDBA8IlcVOKJGECACFCA9JKHXWSPKHEDFDBDELIECQbXRNKIKJGDCCA987HHECA9A9877FDA98EECA9RQLHFCECA98cdXQMIGECB99GECBHTOLIGdWQLIGFCA9DCA98DDBBGNLHECBB9877KHECAAA9877HFEFHIHFEDDCB98AGSQLx___xofcytqoidYTQPNLJSywurlgjixtmgZUPNLJQWTmspjbWSOLIGFEDCBAAA99CXSNJHEDBA9988BIKKLKKKIHFDB9877kz_zuoidZTSxxwqlfaWTRTx_zwngaYVRNLPMJHFEDCBBAA999988APbgbWSPMKIGFECBA99877Bw-xsmhdYTSSYkhfaXYTlv-_yslfbXTSRQffcXTPMYy__yrmjdaZYUQNLJHGFEDMlvrlfbXUQNLKZaWSPNJGEEHHGGGFFEDBA9QkkieZVTWjeZVSQPOUZezxsleYWUQNROKIGFDCBAA9988887JcjkgcXURPNLKIGECBAPeaTy___xqgay_ytmicXTQONLKXyvqjebXUZWSROMKKNLKJStsrmfbYWSNLJHFECCBAAMxneWRNJHFDCBA9ADJSWVVSQOMJHECBJx__xrmgcZYawtldWRPZmhfokgaVTRNKJUQNJGFDCBBA9999887BStrjdYTPMJHFECBA988877vuqlgbXUSQOMJJozsnkecn-_xpjcYVTRQlz_yrkedaWRQNKIHFEDCCBBBAA9A9ENZwslgcXTOKKjzyskeXRMJx_uokhedaZVROKJJYpnlhfiz_unhcXURPaouqmgbZWTPPNKIGFECCCBAA999988ArmdWRMJGEDCBA988877666666655565FLIFEDGGGGGLxtkeaWUSRQQZXUSQuphaURPLHECA98766655544444444433333333333333222222222222222222222222221111111111111111111111111111111111111111111111111111110000000000000000000000000000000000","note":"5BBBBBBBCCCCCDEFGKOSVYbdfhiklmnopqrrsstttuuuuvvvvvvvsokgcZWTQOMKIHFEDDCCBBAAA9999988888888777665544333322222111111111111333356BGLPSVYbdfhikllmjgdbYXVTSPNLKIHGFEDHLORUWYZbYWTRPONMLKJJIIIHHHHHGGGGIJKLMMNMLKJIHGGFEEDDCCCCBBBBBBBBBBBAAAAAAAAAAAAAAACFEEDDDCCCBBBBAAAAAAAAAAAAAA99999999998888888889AABAA9999988888889999999999999999999999AAAAAAAAAAAAAA999999999998888888888887777777777666666777777789ACGJLOQTVXZWURPOMLKJJKLLMNOOPPQQRRRSSSSSTSRQQPPOONNNNMMMMMLLLLLLLLLLLLLLLKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJIIIIHHHGGGFFFFFGGGGGHHHIIIIJJJJJJJJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJJJIIIIHHHGGGFFFFFFFFFEDCBA99887766555544444443333333467889ABBCCCDEEFFGGHHHIIIIJJJJJJKLLLMMNNNNOOOOOOOPPPNMKJIHGGFEEDDCCCBBBBBAAAAAAAAA9999999999999999ABBCDDDDEEEEEEEEEEEEEFFFFFFFFFEEDDCBBAABCDEEFGGGGFEEDDCCCBAA99AAAAAAABBCCCDDDCCCCCCBBBBAAA99ABCDDEFFGFEEEFFFFFFFFFFFGGGGGGHHHHGGFFEEDDCCBBAA99AABBCEFGHHIIIJJJJJIIIHFEEEEEFFGGGGGGGGGGGGFFEEEFFFGGHHHIHHHHGGGFFEEEEEEFFFGGGHHGGGFFFFEEEEECBA9887665555556667777777777777777777888999999AAAAAAAAAA99999999999999AAAAAAA99999999999AAAAAA999999999AABCCDDDEEEEEFFFFEEEEEEEDDEEEEEDDDDDDDDDDDEFFGHHIGGFEDDCBBBAA999CEGIKMNPQONMLKJJIHGGFFEEDDCCCBCCCDDEFFGGGGGGFEEDCCCCDEEFFGGGGGFFFFEEEEEEEDDDDDDDDDDDDDDDDDDDEEEEFFFFEEEEFFGGHHHHHHHGGFEDDCBBAAABBBBBBBCBA988776666777888ABCDEEEEDDDDDCCCCCCCCBBCCCCCCDDFGHIJKKKKKKKKKJJJJIHGGFEDDCCCCCCBBA98877666666677788899999999999998888999999AAAAAAAAAAAAAAAAAAAAAA9999999999999999AAAAAABBBBBBBBBBBBBBCCBA9877655444333222221111111111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000"};
  function level(id,t){
    const seq=score[id],p=Math.max(0,(t-324)*25),i=Math.floor(p);
    return mix(abc.indexOf(seq[i]||'0'),abc.indexOf(seq[i+1]||'0'),p-i)/63;
  }
  const fullVS=`
    varying vec2 st;
    void main(){st=uv;gl_Position=vec4(position.xy,.999,1.);}
  `;
  const common=`
    varying vec2 st;
    uniform float clock,ratio,shape,movement,pulse,spark,voice,pitch,air,sun,opening,storm,push;
    uniform float firstLight,gold,lastLight,shade,horizon,sunX,breath,seaTime,wind;
    uniform vec2 stepUV,span,center;
    float sat(float x){return clamp(x,0.,1.);}
    float sq(float x){return x*x;}
    float gauss(float x){return exp(-x*x);}
    float hash(vec2 p){
      vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 f=fract(p);vec2 a=f*f*(3.-2.*f);vec2 i=floor(p);
      return mix(mix(hash(i),hash(i+vec2(1.,0.)),a.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),a.x),a.y);
    }
    vec2 toPlate(vec2 p){return (p-.5)*span+center;}
    vec3 sunlight=vec3(1.,.848,.603);
    vec3 grade(vec3 rgb){
      float l=dot(rgb,vec3(.23,.66,.11));
      vec3 cold=vec3(.676,.801,.921);
      vec3 pearl=vec3(1.01,1.,.988);
      vec3 c=mix(vec3(l),rgb,.88+.09*opening);
      c*=mix(cold,pearl,opening);
      c=mix(c,vec3(.494,.581,.671),.24*storm+.045*(1.-opening));
      return c;
    }
  `;
  const skyFS=common+`
    uniform sampler2D bay;
    void main(){
      float tall=1.-step(1.,shape);
      vec2 p=toPlate(st);
      float t=movement;
      float h=mix(.432,.453,tall);
      float a=mix(.61,.643,tall);
      float b=mix(.684,.597,tall);
      float crest=h+mix(.17,.057,tall)*max(0.,1.-p.x*mix(2.52,2.17,tall));
      float sky=smoothstep(crest+.011,crest+.132,p.y);
      vec2 gap=vec2((p.x-a)*shape,p.y-b);
      float halo=exp(-sq(gap.x*3.3)-sq(gap.y*5.5));
      // The high cloud shelf and valley mist travel at very different distances.
      float g=noise(vec2(p.x*shape*4.6+.036*t,8.9*p.y+.03*t));
      float cloudDepth=noise(vec2(p.x*shape*12.+.084*t,21.*p.y-.044*t));
      float shelf=sky*(1.-.87*halo)*smoothstep(crest,.9,p.y);
      p.x+=shelf*(.00135*(t-30.)+.017*(g-.5))/shape;
      // The headland moves against the far clouds as the coastline curves.
      float bluff=(1.-sky)*smoothstep(h-.003,h+.017,p.y)*(1.-smoothstep(.34,.60,p.x));
      p.x+=bluff*.00106*(t-23.)*(1.-tall*.56);
      p.x=clamp(p.x,.002,.998);
      vec3 col=texture2D(bay,p).rgb;
      float mist=noise(vec2(p.x*15.+.15*t,(p.y+.2*p.x)*65.-.014*t));
      float mountain=(1.-sky)*smoothstep(h-.013,h+.064,p.y)*(1.-smoothstep(.24,.56,p.x));
      float shore=gauss((p.y-h)*24.)*(1.-smoothstep(.06,.49,p.x));
      col=mix(col,vec3(.824,.863,.907),(.18+.48*storm)*mountain*(.2+mist*.65+g*.4)+shore*.17*mist);
      col*=1.+(.11*(g-.5)+.048*(cloudDepth-.5))*sky;
      col=grade(col);
      // Cloud openings project soft divergent shafts onto suspended sea mist.
      float s=gap.x/(.17+max(0.,-gap.y))+.085*sin(t*.291)+pitch*.087;
      float streak=.65*noise(vec2(4.1*s+t*.124,.02*t))+.35*noise(vec2(12.7*s+t*.18,.014*t));
      float curtain=exp(-sq(gap.x*2.25))*smoothstep(h-.025,h+.066,p.y)*(1.-smoothstep(b-.06,b+.04,p.y));
      float plume=smoothstep(.32,.85,streak)-.25;
      col+=sunlight*curtain*plume*(.022+.093*sun+.065*firstLight+.027*voice);
      col+=sunlight*(.029+.073*sun+.022*gold+.026*firstLight)*halo*(1.06-.36*cloudDepth);
      float rainBank=(1.-smoothstep(.08,.78,p.x+t*.055))*(.10+.17*g)*storm;
      col=mix(col,vec3(.483,.573,.633),rainBank);
      gl_FragColor=vec4(col,1.);
    }
  `;

  // The sea is a perspective grid with three travelling wave components.
  // The anchored tidal limit separates the wave face, swash and wet mirror.
  const seaVS=common+`
    varying vec3 seaPoint;
    varying vec2 slopes;
    varying float rising;
    void main(){
      float t=seaTime;
      float tall=1.-step(1.,shape);
      float h=mix(.432,.453,tall);
      float y=horizon-uv.y*(horizon+.035);
      float z=9./max(.001,horizon-y);
      float x=(uv.x-.5)*ratio*z+wind*1.34;
      float waterY=h-(horizon-y)*span.y;
      float bank=mix(.222,.363,tall);
      float limit=mix(.18,.343,tall);
      float open=smoothstep(limit,bank,waterY);
      float dist=1.-smoothstep(72.,235.,z);
      float amp=dist*open*(.68+storm*.56+pulse*.10);
      vec3 phase=vec3(.046*x+.413*z+1.02*t,.132*x+.69*z+1.24*t,-.187*x+1.07*z+1.64*t);
      vec3 k=amp*vec3(.245,.109,.054);
      vec3 waves=sin(phase);
      float height=dot(k,waves);
      vec3 dx=k*cos(phase);
      slopes=vec2(dot(dx,vec3(.046,.132,-.187)),dot(dx,vec3(.413,.69,1.07)));
      rising=amp*dot(waves,vec3(.62,.25,.13));
      seaPoint=vec3(x,height,z);
      st=vec2(uv.x,y);
      gl_Position=vec4(uv.x*2.-1.,(y+height/z)*2.-1.,.997,1.);
    }
  `;
  const seaFS=common+`
    uniform sampler2D bay;
    varying vec3 seaPoint;
    varying vec2 slopes;
    varying float rising;
    void main(){
      float tall=1.-step(1.,shape);
      float t=seaTime;
      vec2 p=toPlate(st);
      float h=mix(.432,.453,tall);
      float tide=mix(.204,.352,tall);
      float shallows=(h-p.y)/(h-tide);
      float band=smoothstep(.0,.23,shallows);
      float wet=smoothstep(.95,1.13,shallows);
      float edgeX=(st.x-sunX)*ratio;
      vec2 plane=seaPoint.xz;
      float near=1.-smoothstep(68.,200.,plane.y);
      vec2 swell=vec2(noise(vec2(plane.x*.32+.31*t,plane.y*1.08+.7*t)),
                      noise(vec2(plane.x*.86+.62*t,plane.y*2.19+1.06*t)));
      float local=near*(.61*swell.x+.39*swell.y-.5);
      float wash=.054*sin(.912*t+p.x*4.)+.021*sin(1.69*t+p.x*16.)+local*.064;
      vec2 field=vec2(p.x*shape,p.y);
      float rip=noise(vec2(field.x*49.+wind*.23+t*.41,field.y*317.+t*1.51+2.*local));
      float spec=noise(vec2(field.x*162.+wind*.57-.56*t,field.y*1169.+t*2.48+rip*1.26));
      float water=1.-smoothstep(1.+wash,1.045+wash,shallows);
      float foamStrip=1.-smoothstep(.004,.074,abs(shallows-1.003-wash));
      // The backwash pulls a thin lace edge across the sand. Reflected sky
      // stays stable while ripples and the active foam break the reflection.
      vec2 q=p;
      q.x+=band*mix(.0048,.001,wet)*(local+.58*slopes.y)/shape;
      q.y+=band*(.0047*local+.0022*slopes.y+.0034*(rip-.5))*(1.-.78*wet)
          +.89*(h-tide)*wash*gauss((shallows-1.)*4.5);
      q.y=min(h,q.y);
      vec3 col=texture2D(bay,q).rgb;
      float foam=smoothstep(.38,.87,.44*spec+.31*rip+.25*swell.y);
      vec3 face=normalize(vec3(-slopes.x,1.,-slopes.y));
      vec3 sight=normalize(vec3(-ratio*(st.x-.5),max(.001,horizon-st.y),1.));
      float fresnel=pow(1.-sat(dot(face,sight)),3.);
      col+=water*band*(vec3(.037,.066,.077)*(fresnel-.51)+vec3(.062,.077,.081)*local);
      float white=water*smoothstep(.31,.85,rising+.58*local+.24*(rip-.5))*(.32+.57*foam);
      float breaker=sin(plane.y*.526+.081*plane.x+1.14*t+.52*local+.09*rip);
      float crest=smoothstep(.78,.995,breaker)*smoothstep(.34,.86,foam+.34*local+.31*rip);
      float lace=gauss((shallows-1.013-wash+.014*(foam-.5))*128.);
      float fringe=smoothstep(.12,.67,shallows)*water*(.035+.39*crest)*crest;
      col=mix(col,vec3(.92,.959,.975),white*.43+foamStrip*(.081+.45*foam)+fringe+.29*lace*foam);
      col=grade(col);
      // A path of light propagates in depth. Microfacet normals interrupt it
      // before the eye can read it as a painted stripe.
      float lane=edgeX+(.076*slopes.y+.128*slopes.x+.071*local)*water+(.018*rip-.009);
      float pathDepth=(horizon-st.y)/horizon;
      float width=mix(.088,.036,tall)*(1.+.96*pathDepth)+mix(.061,.022,tall)*gold;
      float ribbon=gauss(lane/width);
      float longGlints=smoothstep(.48,.96,.61*rip+.44*spec+.46*local)*(.65+.35*water);
      float glitter=smoothstep(.66,.976,spec+.12*(rip-.5)+.14*local);
      float move=smoothstep(pathDepth-.19,pathDepth+.17,lastLight);
      float distanceFlash=gauss((pathDepth-.124)*4.6)*firstLight;
      float sheen=.073*sun+.154*distanceFlash+.254*gold*move;
      float roll=.5+.5*cos(16.*pathDepth-2.4*t+local*4.);
      float amber=.08+.65*sun+.31*voice+.19*pulse;
      vec3 silver=mix(vec3(.69,.843,1.),vec3(1.,.906,.738),sat(amber));
      float halo=gauss(lane/(width*2.2));
      float gain=(.154*sun+.073+.145*spark+.123*air+.44*distanceFlash+.60*gold*move);
      // Leave reflective, quiet sand beneath the surf. The second vocal lifts a
      // band of travelling highlights; let only a few reach the viewer's feet.
      float sand=mix(1.,.163+.20*gold*move+.14*breath,wet);
      vec3 glints=silver*(ribbon*sheen*(.41+.42*longGlints+.11*roll)+
        (.062*band+halo*.182+ribbon*.76)*gain*(.65*glitter+.46*longGlints))*sand;
      glints+=sunlight*halo*(.018*gold*move+.014*sun+.066*gold*move*wet);
      float shoulder=max(.05,1.-dot(col,vec3(.213,.715,.072)));
      col+=glints*shoulder/(.76*shoulder+.73*glints);
      col=mix(grade(texture2D(bay,p).rgb),col,smoothstep(0.,.014,h-p.y));
      gl_FragColor=vec4(col,1.);
    }
  `;

  const treeVS=`
    varying vec2 st;
    uniform float movement;
    void main(){
      st=uv;vec3 p=position;
      p.x+=uv.y*uv.y*.008*sin(uv.x*17.+movement*1.21);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }
  `;
  const treeFS=`
    varying vec2 st;
    uniform sampler2D wood;
    uniform float mist,rate,crop;
    void main(){
      vec2 uv=vec2(.5+(st.x-.5)*crop,st.y);
      vec4 a=texture2D(wood,uv,1.35)*.36;
      vec2 d=vec2(rate,0.);
      a+=.24*(texture2D(wood,uv+d,1.35)+texture2D(wood,uv-d,1.35));
      a+=.08*(texture2D(wood,uv+2.*d,1.35)+texture2D(wood,uv-2.*d,1.35));
      float cloak=smoothstep(.0,.046,st.x)*smoothstep(0.,.05,1.-st.x)*smoothstep(0.,.05,1.-st.y);
      gl_FragColor=vec4(mix(a.rgb,vec3(.67,.747,.78)*a.a,mist)*cloak,a.a*cloak);
    }
  `;
  // The rain is a height field on the window. Add neighbouring caps before taking
  // gradients, so two beads can coalesce into one refractive surface.
  const waterVS=`
    attribute vec2 axis;
    attribute vec2 layer;
    varying vec2 local;
    varying vec2 fill;
    void main(){
      local=axis;fill=layer;
      gl_Position=vec4(position.xy*2.-1.,0.,1.);
    }
  `;
  const waterFS=`
    varying vec2 local;
    varying vec2 fill;
    void main(){
      vec2 p=local;
      p.x*=1.+.18*p.y+.037*sin(4.2*p.y+fill.x*7.);
      float r2=dot(p,p);
      float h=max(0.,1.-r2);
      gl_FragColor=vec4(fill.x*h*(1.63-.63*h),fill.y*h,.85*h,1.);
    }
  `;
  function rainField(T,phone) {
    const limit=3000;
    const points=new Float32Array(limit*12),layer=new Float32Array(limit*8);
    const axes=new Float32Array(limit*8),index=new Uint16Array(limit*6);
    for(let i=0;i<limit;i++){
      const k=i*4;
      axes.set([-1,-1,1,-1,1,1,-1,1],i*8);
      index.set([k,k+1,k+2,k,k+2,k+3],i*6);
    }
    const g=new T.BufferGeometry();
    const dynamic=a=>a.setUsage(T.DynamicDrawUsage);
    g.setIndex(new T.BufferAttribute(index,1));
    g.setAttribute('axis',new T.BufferAttribute(axes,2));
    g.setAttribute('position',dynamic(new T.BufferAttribute(points,3)));
    g.setAttribute('layer',dynamic(new T.BufferAttribute(layer,2)));
    const m=new T.Mesh(g,new T.ShaderMaterial({vertexShader:waterVS,fragmentShader:waterFS,
      transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false}));
    m.frustumCulled=false;
    const scene=new T.Scene();scene.add(m);
    let seed=642946,ratio=1,count=0;
    function rand(){seed=(seed*16807)%2147483647;return seed/2147483647;}
    const dew=[],streams=[];
    for(let i=0;i<(phone?445:1150);i++){
      const rad=.00088+.0051*rand()**4;
      dew.push({x:rand(),y:rand(),r:rad,h:1+rand()*.42,k:rand(),cycle:3+rand()*12,tilt:(rand()-.5)*.85});
    }
    for(let i=0;i<24;i++){
      streams.push({x:rand(),y:rand()*.8+.23,seed:rand(),r:.0032+rand()*.005,cycle:3.8+rand()*6,drift:rand()*.31+.035});
    }
    function bead(x,y,rx,ry,slope,strength=1,trail=0){
      if(count>=limit||x<-.04||x>1.04||y<-.1||y>1.14||rx<.00019)return;
      const k=count*12,l=count*8;
      const a=rx/ratio,b=ry*slope/ratio;
      points[k]=x-a+b;points[k+1]=y-ry;
      points[k+3]=x+a+b;points[k+4]=y-ry;
      points[k+6]=x+a-b;points[k+7]=y+ry;
      points[k+9]=x-a-b;points[k+10]=y+ry;
      const height=Math.min(.78,rx*46)*strength;
      for(let i=l;i<l+8;i+=2){layer[i]=height;layer[i+1]=trail;}
      count++;
    }
    // No spawning after the cymbal. At a seek we reconstruct the inertial
    // runnels, the swept region behind them, and the very last bead in the light.
    function tick(t,aspect,mobile,reduced) {
      ratio=aspect;count=0;
      const num=Math.min(dew.length,Math.floor(664*Math.pow(aspect,.69)));
      const size=mobile? .91:1;
      const swept=[];
      // A heavy bead carries a wet film and leaves progressively smaller pearls.
      function runner(x,y,r,age,length,distance,lean,offset,hero,stretch=0){
        const progress=sat(age/length);
        const fall=z=>distance*(.10*z+.90*z*z);
        const snaking=dy=>lean*dy+.0037*Math.sin(17*dy+offset)+.0013*Math.sin(dy*61+offset)+.0007*Math.sin(dy*122+offset);
        const head=fall(progress);
        const px=dy=>x+snaking(dy)/ratio;
        if(hero)swept.push({px,y,head});
        const trailN=hero?41:23;
        for(let j=1;j<=trailN;j++){
          const f=j/trailN,lag=Math.min(head,hero? .26:.21)*f;
          const dy=head-lag,rr=r*(.43-.22*f)*(.86+.14*Math.cos(110*dy));
          if(lag<r*.53)continue;
          bead(px(dy),y-dy,rr,.70*Math.min(head,hero? .26:.21)/trailN+.00085,lean,.16*(1-f),.48*(1-f));
        }
        for(let j=0;j<11;j++){
          const dy=(.015+.034*j)*(.98+.20*Math.sin(j*27+offset));
          if(head>dy+r){
            const remnant=r*(.13+.065*Math.cos(j*1.3+offset))*(1-ramp(head-dy,.11,.33));
            bead(px(dy),y-dy,remnant,remnant*1.3,lean,.7);
          }
        }
        bead(px(head),y-head,r*(1.-stretch*.14),r*(1.08+progress*.39+stretch*.59),lean,1);
      }
      if(!reduced){
        for(let i=0;i<(mobile?12:21);i++){
          const p=streams[i];
          const begin=322.8+p.seed*5.06;
          const z=sat((t-begin)/(1.76+p.cycle*.56));
          if(z>=1)continue;
          const age=.27*ramp(z,0,.37)+.73*ramp(z,.37+p.seed*.12,1);
          const r=p.r*size*ramp(t,begin-1.27,begin-.12);
          if(r>.0006)runner(p.x,p.y,r,age,1,p.y+.18,-p.drift,10*p.seed,false);
        }
        // Each cap can pin, merge with the smaller one beneath, then release.
        // Stop the trail at the lower gasket instead of dissolving a falling drop.
        function tear(x,y,at,radius,drift,duration,pre){
          if(t-at>duration+4)return;
          const a=(t-at)/duration, r=radius*size;
          const accel=.28*ramp(a,-.18,.12)+.17*ramp(a,.155,.35)+.55*ramp(a,.395,1);
          const d=.10*accel+.90*accel*accel;
          const stretch=.59*gate(a,-.16,-.035,.055,.14)+.76*gate(a,.14,.21,.26,.38)+
            gate(a,.37,.6,.74,.99);
          let volume=pre+(.77-pre)*ramp(a,-2.5,-.14);
          for(const y2 of [.114,.288]){
            const gather=ramp(d,y2-.024,y2+.004);
            const shift=drift*y2+.0037*Math.sin(17*y2)+.0013*Math.sin(y2*61)+.0007*Math.sin(y2*122);
            const rr=r*(y2<.15? .58:.46)*(1-gather);
            bead(x+shift/ratio,y-y2,rr,rr*(1.17+.85*gather),drift,.95);
            volume+=gather*(y2<.15? .16:.075);
          }
          runner(x,y,r*volume,accel,1,1.,drift,0,true,stretch);
        }
        tear(mobile? .57:.62,.773,326.84,.0154,-.176,5.16,.69);
        tear(.318,.716,328.14,.0093,-.098,6.87,.64);
        tear(.831,.91,329.2,.0086,-.176,8.1,.68);
        tear(mobile? .69:.637,.69,352.6,.0104,-.054,7.9,.36);
      }
      for(let i=0;i<num;i++){
        const p=dew[i];
        // Small pinned beads survive longer in the coolest pockets of glass.
        const release=328.14+p.k*p.k*29.7;
        const until=release+3.2+p.cycle*.5;
        if(t>=until)continue;
        const wet=1-ramp(t,release,until);
        const creep=(1-wet)*(.0028+p.r*4.1);
        const x=p.x+(reduced?0:p.tilt*creep*.25/ratio),y=p.y-(reduced?0:creep);
        const settle=reduced||p.k>.24?1:ramp(t,326.19+p.k*5.68,326.49+p.k*5.68);
        let r=p.r*size*(.27+.73*Math.sqrt(wet))*settle;
        for(const path of swept){
          const dy=path.y-y;
          if(dy<0||dy>path.head+.02)continue;
          const transverse=Math.abs(path.px(dy)-x)*ratio;
          r*=1-(1-ramp(transverse,.002,.014))*ramp(path.head-dy,-.017,.006);
        }
        if(r>.00035)bead(x,y,r,r*p.h,p.tilt,.91*wet);
      }
      g.setDrawRange(0,count*6);
      for(const attr of [g.attributes.position,g.attributes.layer]){
        attr.updateRange.count=count*4*attr.itemSize;attr.needsUpdate=true;
      }
    }
    return {scene,tick};
  }


  const windowFS=common+`
    uniform sampler2D world,water,cabin;
    uniform float focus,pure,alpha,web2,shut,glance,relief,frameInset,dry;
    uniform vec2 glassStep;
    vec3 outside(vec2 uv,float blur) {
      // The camera pulls focus onto the plane of the glass. The mip chain costs
      // much less than a full-frame multi-pass depth of field filter.
      vec2 delta=stepUV*blur;
      vec3 c;
      if(web2>.5){
        c=texture2D(world,uv,blur).rgb;
      }else{
        c=.25*(texture2D(world,uv+delta*1.8).rgb+texture2D(world,uv-delta*1.8).rgb+
          texture2D(world,uv+delta*vec2(-1.,1.)*1.8).rgb+texture2D(world,uv+delta*vec2(1.,-1.)*1.8).rgb);
      }
      return c;
    }
    vec3 pane(vec2 uv,vec2 bg,vec3 scene,float photo,float night){
      vec3 bead=texture2D(water,uv).rgb;
      if(bead.b<.001)return scene;
      vec2 dx=vec2(glassStep.x,0.),dy=vec2(0.,glassStep.y);
      vec2 slope=vec2(texture2D(water,uv-dx).r-texture2D(water,uv+dx).r,
        texture2D(water,uv-dy).r-texture2D(water,uv+dy).r);
      vec2 n=slope*min(13.,.0048/glassStep.y);
      float edge=length(n);
      vec2 d=n*vec2(.39/ratio,.34);
      vec2 q=clamp(bg-d,.001,.999);
      // Sample the live seascape in reverse across each convex cap.
      vec3 lens=texture2D(world,q,-12.).rgb;
      float split=(.008+.025*smoothstep(.60,.99,lens.r)*opening)*photo;
      lens.r=texture2D(world,clamp(q-split*d,0.,1.),-12.).r;
      lens.b=texture2D(world,clamp(q+split*d,0.,1.),-12.).b;
      lens=mix(lens,scene*.78+vec3(.027,.044,.062),night*.96);
      float rim=smoothstep(.21,.69,edge);
      lens*=.90+.30*sat(-n.y*2.)-.48*rim;
      lens+=vec3(.70,.87,1.)*.16*pow(sat(-n.y*2.),3.);
      float lastBead=gauss((clock-354.65)*1.1)*gauss((uv.y-.52)*7.)*
          gauss((uv.x-sunX)*ratio*8.);
      vec2 light=n-vec2(.139-.24*lastBead,.245+.022*lastBead);
      float spot=exp(-dot(light,light)*114.);
      float film=bead.g;
      lens+=mix(vec3(1.,.98,.89),vec3(.48,.318,.189),night)*spot*(.68+.38*spark+.23*opening)*(.7+.3*photo);
      lens+=.32*exp(-sq((edge-.39)*14.))*sat(-n.y*3.+n.x*.5)*(1.-.84*night);
      // A second, reflected image of the sun crosses the lower meniscus
      // only while the last bead rolls through the '光' focal plane.
      float highlight=gauss((edge-.439)*10.)*sat(-n.y*3.1+.2*n.x);
      lens+=lastBead*vec3(1.,.835,.59)*(.66*highlight+.31*spot);
      float presence=.38+.59*photo;
      float opacity=sat(bead.b*4.)*smoothstep(.008,.062,bead.r+edge*.11);
      opacity*=1.-.71*smoothstep(.2,.73,film);
      vec3 col=mix(scene,lens,presence*opacity);
      return col+vec3(.013,.017,.021)*film*(1.-.68*night);
    }
    // A ray through a rounded opening. A recess behind the gasket separates
    // the bright metal and the dark contact line as the eye approaches it.
    float profile(vec2 p,float upright,out float side,out float ledge){
      vec2 px=(p-.5)*vec2(ratio,1.);
      float left=(p.x-mix(.065,.050,upright))*ratio+.012*px.y;
      float right=(.991-p.x)*ratio-.004*px.y;
      float bottom=p.y-mix(.103,.084,upright)+px.x*.028;
      float top=.992-p.y+.025*px.x;
      float roundness=mix(.107,.052,upright);
      float rail=min(left,right);
      float edge=min(top,bottom);
      vec2 c=vec2(rail,edge)-roundness;
      side=1.-smoothstep(-roundness*1.25,roundness*1.25,rail-edge);
      ledge=(1.-side)*step(bottom,top);
      return roundness-length(min(c,vec2(0.)))+max(0.,min(c.x,c.y));
    }
    void main(){
      vec2 uv=st;
      float upright=1.-smoothstep(.67,1.08,ratio);
      vec2 border=(uv-.5)*(1.-frameInset)+.5;
      vec2 px=(border-.5)*vec2(ratio,1.);
      float grain=hash(gl_FragCoord.xy);
      float side,ledge,es,el;
      float glass=profile(border,upright,side,ledge);
      float metal=profile((uv-.5)*(1.-frameInset*1.061)+.5,upright,es,el);
      float shadow=1.-smoothstep(-.01,.069,glass);
      vec3 col=outside(uv,relief+focus*3.46);
      vec3 warm=vec3(1.,.818,.599);
      float luma=dot(col,vec3(.24,.65,.11));
      float dark=1.-smoothstep(.21,.92,luma);
      if(glance>.0001){
        // In shade the window becomes a mirror, with a much fainter,
        // displaced second reflection from the outer face of the glass.
        float height=mix(.87,.737,upright);
        vec2 seat=vec2(mix(.408,.319,upright),.505)+
          (border-.5)*vec2(min(.89,ratio*.5625*height),min(height,1.582/ratio));
        seat.x-=.0023*sin(movement*.58)+.004*push;
        seat.y+=.014*px.x+.0022*sin(movement*.73);
        vec3 inside=texture2D(cabin,seat,.31+focus*.61).rgb;
        vec3 ghost=texture2D(cabin,seat+vec2(.0055,-.0032),1.47).rgb;
        inside=mix(inside,ghost,.12);
        float cloth=(1.-smoothstep(.19,.42,abs(seat.x-.28)+.35*abs(seat.y-.40)))*
             (1.-smoothstep(.46,.71,seat.y));
        float outsideDark=.19+.81*dark;
        float sideLight=gauss((seat.x-.197-.049*(clock-346.5)+.08*(seat.y-.425))*14.);
        // Let the cream seat fabric catch the last light; the carriage's far
        // windows should read as glass within glass, never a second landscape.
        float cabinLow=1.-smoothstep(.54,.76,seat.y);
        float luminousCloth=1.-smoothstep(.081,.21,abs(seat.x-.273)+max(0.,abs(seat.y-.49)-.07));
        float silver=glance*(.48+.52*outsideDark)*(.068+.66*cloth*mix(.43,1.,cabinLow)+.088*luminousCloth);
        inside*=vec3(1.,1.048,1.12)*(.92+.34*outsideDark)+warm*sideLight*.63;
        col=mix(col,inside,silver*(.255+.158*shade));
        col+=inside*silver*(.139+.156*sideLight);
      }
      float wet=smoothstep(.02,.72,focus);
      if(dry<.9999)col=mix(col,pane(border,uv,col,wet,shade*.45),1.-dry);
      float mist=shadow*sat(.9+.35*px.x);
      float breathFilm=gauss((px.y+.35)*5.)*gauss((px.x+.089)*3.);
      float steam=(.024+.106*mist+.06*breathFilm*storm)*(1.-smoothstep(.39,.93,push));
      col=mix(col,vec3(.716,.827,.903),steam);
      col*=1.-shadow*.301*(1.-smoothstep(.58,1.23,push));
      if(glass<.009) {
        float scale=mix(1.,1.88,upright);
        float z=-glass*scale;
        float outZ=-metal*scale;
        float z2=mix(z,outZ,smoothstep(.011,.023,z));
        vec3 frame=vec3(.055,.096,.122);
        frame+=vec3(.20,.24,.26)*exp(-sq((z-.004)*530.));
        frame+=vec3(.10,.115,.13)*exp(-sq((z-.012)*290.));
        frame+=vec3(.53,.58,.59)*smoothstep(.014,.030,z2)*(.8-.62*es);
        frame+=vec3(.36,.39,.38)*exp(-sq((z2-.021)*610.));
        frame*=1.-.72*exp(-sq((z2-.034)*515.));
        frame+=vec3(.04,.046,.042)*smoothstep(.036,.071,z2);
        frame+=vec3(.145,.164,.174)*es*exp(-sq((z2-.061)*48.));
        frame+=.13*vec3(.64,.75,.81)*exp(-sq((z2-.068)*30.))*el;
        // The sunlight travels down the left return, then along the sill.
        float touch=gauss((border.y+.27*px.x+.174*(clock-363.7)-.378)*4.3)*side;
        float lower=gauss((border.x-.248*(clock-364.5))*4.16)*ledge;
        float shine=(touch+.78*lower)*(.23+.7*smoothstep(.01,.02,z2)+.54*gauss((z-.005)*489.));
        frame*=1.-.36*shade-.18*storm;
        frame+=warm*(.235*shine+.037*sun+.081*push)*(.88+.12*voice);
        frame+=.011*(grain-.5);
        float aa=max(.00086,stepUV.y*scale*.96);
        col=mix(col,frame,smoothstep(-aa,aa,z));
      }
      col+=.007*(grain-.5);
      vec3 paper=vec3(.983,.987,.99);
      col=mix(col,paper,shut);
      col=mix(col,paper,.64*(1.-pure));
      gl_FragColor=vec4(col,alpha);
    }
  `;


  const skin=document.createElement('style');
  skin.textContent=`
    body.train-shot.hue-prism-only #musicModeBottomBar::before{
      top:-60px;
      left:calc(50% - 50vw);right:calc(50% - 50vw);
      -webkit-mask-image:none;mask-image:none;
      background:linear-gradient(transparent,rgba(248,251,253,.59) 39%,rgba(246,249,251,.81) 100%);
    }
    body.train-shot.hue-prism-only #albumTrackHeader::before{
      content:"";position:absolute;pointer-events:none;z-index:-1;
      left:-16vw;top:calc(-54px - env(safe-area-inset-top,0px));
      width:122vw;height:calc(136px + env(safe-area-inset-top,0px));
      background:linear-gradient(rgba(13,32,49,.43),transparent);
    }
    body.train-shot.hue-prism-only #albumTrackHeader #btnPlayerToggleTracks span,
    body.train-shot.hue-prism-only #albumTrackHeader #btnPlayerToggleTracks svg,
    body.train-shot.hue-prism-only #btnHueFullscreen{
      color:#f8fcff;text-shadow:0 1px 5px rgba(7,24,33,.68);
    }
    body.train-shot.hue-prism-only #btnHueFullscreen svg{
      filter:drop-shadow(0 1px 2px rgba(7,24,33,.64));
    }
    /* Leave the sill visible beneath the subtitles in the phone crop. */
    @media(max-width:767px){
      body.train-shot.hue-prism-only #hueCaptionWash{
        background:radial-gradient(ellipse 75% 16% at 50% 69%,rgba(255,255,255,.83),
          rgba(255,255,255,.57) 43%,rgba(255,255,255,0) 100%);
      }
      body.train-shot.hue-prism-only #playerLyricsScroll .ig-lyric-line.active{
        text-shadow:0 1px 4px rgba(255,255,255,.78);
      }
    }
    body.train-shot.hue-prism-only.train-rest #hueCaptionWash,
    body.train-shot.hue-prism-only.train-rest #playerLyricsScroll {
      opacity:0!important;
    }
    @media(min-width:768px){
      body.train-shot.hue-prism-only #hueCaptionWash{
        background:linear-gradient(90deg,rgba(248,252,255,.43),rgba(248,252,255,.21) 24%,rgba(248,252,255,0) 48%);
        -webkit-mask-image:linear-gradient(transparent 10%,#000 41%,#000 51%,transparent 84%);
        mask-image:linear-gradient(transparent 10%,#000 41%,#000 51%,transparent 84%);
      }
      body.train-shot.hue-prism-only #playerLyricsScroll .ig-lyric-line.active{
        text-shadow:0 1px 6px rgba(255,255,255,.86);
      }
    }
  `;
  document.head.appendChild(skin);
  function captionMode(enabled,t){
    const classes=document.body.classList;
    // The preceding lyric finishes long before the instrumental release.
    const rest=enabled&&(t<352.97||t>381.88);
    if(classes.contains('train-rest')!==rest)classes.toggle('train-rest',rest);
    if(classes.contains('train-shot')!==enabled)classes.toggle('train-shot',enabled);
  }

  window.__createHueWeightCoast=function(T,renderer,base,mobile,invalidate){
    const names=['clock','ratio','pulse','spark','voice','pitch','movement','shape','seaTime','wind',
      'firstLight','gold','lastLight','shade','horizon','sunX','breath','sun','storm','frameInset','dry','air',
      'focus','pure','alpha','web2','shut','glance','relief','opening','push'];
    const u={};
    for(const k of names)u[k]={value:0};
    for(const k of ['stepUV','span','center','glassStep'])u[k]={value:new T.Vector2()};
    const web2=renderer.capabilities.isWebGL2;
    const world=new T.WebGLRenderTarget(1,1,{depthBuffer:true,stencilBuffer:false,
      minFilter:web2?T.LinearMipmapLinearFilter:T.LinearFilter,generateMipmaps:web2});
    const water=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
    u.web2.value=+web2;
    u.world={value:world.texture};u.water={value:water.texture};
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.3,230);
    const rain=rainField(T,mobile);
    const loader=new T.TextureLoader();
    const art=new Map();
    let closed=false,alive=false;
    function load(name){
      if(!art.has(name))art.set(name,new Promise((resolve,reject)=>{
        const url=typeof base==='string'?base+name+'.webp':base[name];
        loader.load(url,tex=>{
          tex.premultiplyAlpha=name==='tree'||name==='grass';
          tex.generateMipmaps=web2;tex.minFilter=web2?T.LinearMipmapLinearFilter:T.LinearFilter;
          if(closed)tex.dispose();
          resolve(tex);
        },undefined,reject);
      }));
      return art.get(name);
    }
    for(const k of ['wood','bay','cabin','grass'])u[k]={value:null};
    let portrait=null;
    function view(tall){
      portrait=tall;
      return load(tall?'bay-tall':'bay').then(map=>{
        if(closed||portrait!==tall)return;
        u.shape.value=map.image.width/map.image.height;
        u.bay.value=map;
        if(alive){ lastTime=-1; if(invalidate)invalidate(); }
      });
    }
    const ready=Promise.all([view(innerWidth/innerHeight<.88),load('tree'),load('cabin'),load('grass')])
      .then(([,trees,seats,grass])=>{u.wood.value=trees;u.grass.value=grass;u.cabin.value=seats;alive=!closed;});
    function screen(fragmentShader,front){
      const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
        uniforms:u,vertexShader:fullVS,fragmentShader,transparent:front,
        depthTest:front,depthWrite:false,toneMapped:false
      }));
      m.frustumCulled=false;
      return m;
    }
    const wall=screen(windowFS,true);
    wall.name='hue-train-window';wall.renderOrder=-2;
    const sky=screen(skyFS,false);sky.renderOrder=-20;scene.add(sky);
    const waterline=new T.Mesh(new T.PlaneGeometry(2,2,mobile?100:169,109),new T.ShaderMaterial({
      uniforms:u,vertexShader:seaVS,fragmentShader:seaFS,side:T.DoubleSide,
      depthTest:false,depthWrite:false,toneMapped:false
    }));
    waterline.frustumCulled=false;
    waterline.renderOrder=-19;scene.add(waterline);

    // The very last length of galvanized barrier is behind us in two seconds.
    // It and the clumps of grass are placed in metres in the moving camera space.
    function strip(x,y,z,w,h,clr){
      const m=new T.Mesh(new T.BoxGeometry(w,h,.086),new T.MeshBasicMaterial({color:clr,toneMapped:false}));
      m.position.set(x,y,-z);
      scene.add(m);
    }
    const endRail=11.91;
    strip(endRail-41,-2.11,9.61,82,.153,0x556269);
    strip(endRail-41,-2.038,9.61,82,.028,0xb3c0bc);
    strip(endRail-41,-2.77,9.61,82,.066,0x647073);
    for(let i=0;i<7;i++)strip(endRail-.063-5.35*i,-3.84,9.57,.133,3.47,0x384b56);
    function grove(x,z,w,h,top,layer,grass=false){
      const flip=Math.cos(x*1.39)>0?-1:1;
      const crop=flip*(.85+.145*Math.cos(x*.29));
      const m=new T.Mesh(new T.PlaneGeometry(w,h,10,3),new T.ShaderMaterial({
        uniforms:{movement:u.movement,wood:grass?u.grass:u.wood,mist:{value:layer},crop:{value:crop},rate:{value:.104/w}},
        vertexShader:treeVS,fragmentShader:treeFS,transparent:true,
        premultipliedAlpha:true,depthWrite:false,toneMapped:false
      }));
      m.position.set(x,top-h/2,-z);m.renderOrder=200-z;
      scene.add(m);
    }
    for(const args of [
      [-46,78,118,48,11,.33],[-27,33,72,31,4,.19],[-3,19,28,12,-2.3,.07,true],
      [7,12,19,8,-2.65,.04,true],[73,28,78,27,-10.37,.19,true],
      [134,44,69,29,-16.79,.24],[176,28,48,18,-9.04,.18,true],
      // The train rounds a headland. The sky remains open above this bank.
      [252,104,138,57,-28.7,.29],[326,92,170,65,-16.4,.24],[406,86,93,35,-24.5,.24],
      [256,39,76,26,-9.25,.16],[298,43,84,33,-4.2,.15],[352,45,96,34,-4.8,.114],
      [407,34,70,30,-6.9,.18],[240,23,58,20,-6.82,.11,true],[302,28,78,25,-3.78,.12,true],
      [384,26,67,26,-4.7,.10,true],[429,21,50,21,-6.32,.14,true],
      [503,47,82,29,-17.7,.24,true],[582,36,70,27,-14.41,.24,true],
    ])grove(...args);

    const buffer=new T.Vector2(),clear=new T.Color();
    const clipCamera=new T.Camera();

    let wasWet=true,frameLimit=0;
    let lastTime=-1,lastAspect=0,lastReduce=false;
    function update(t,ratio,alpha,pure,reduced=false){
      if(!alive||closed)return false;
      if((ratio<.88)!==portrait)view(ratio<.88).catch(e=>console.warn('Train plate',e));
      if(!u.bay.value)return false;
      renderer.getDrawingBufferSize(buffer);
      const scale=Math.min(1,(mobile?1320:1984)/Math.max(buffer.x,buffer.y));
      const w=Math.round(buffer.x*scale),h=Math.round(buffer.y*scale);
      if(!w||!h)return false;
      u.alpha.value=alpha;u.pure.value=pure;
      u.relief.value=(1-pure)*1.96;
      if(lastTime===t && ratio===lastAspect && reduced===lastReduce &&
         world.width===w && world.height===h)return true;
      if(lastAspect!==ratio)frameLimit=clearance(ratio);
      lastTime=t;lastAspect=ratio;lastReduce=reduced;
      world.setSize(w,h);

      const rainScale=Math.min(1,(mobile?1110:1440)/Math.max(w,h));
      water.setSize(Math.max(1,Math.round(w*rainScale)),Math.max(1,Math.round(h*rainScale)));
      u.stepUV.value.set(1/w,1/h);
      u.glassStep.value.set(1/water.width,1/water.height);
      const smooth=(id,spread)=>.47*level(id,t)+.25*level(id,t-spread)+.16*level(id,t-2*spread)+.12*level(id,t+spread);
      const still=reduced?0:1;
      const clearSky=ramp(t,328,340.36);
      const shade=gate(t,339.42,343.28,347.8,352.93);
      const voice=smooth('voice',.19);
      const pitch=smooth('note',.42);
      const beat=smooth('bass',.16);
      const air=smooth('air',.106);
      const pick=smooth('pick',.051);
      const line=ramp(t,352.79,358.36);
      const storm=1-ramp(t,327.91,335.7);
      const flash=(at,sustain,end)=>gate(t,at-.38,at+.18,at+sustain,at+end);
      const firstLight=flash(374.53,.65,2.78);
      const gold=gate(t,376.72,378.14,379.25,382.16);
      const lastLight=1.29*ramp(t,377.15,379.61);
      const breath=flash(381.54,.18,.79);
      const opening=sat(.172+clearSky*.53-shade*.476+.202*line+.074*voice+.092*gold);
      const sun=sat(.083+.152*clearSky-.202*shade+.076*pitch+.307*line+
        .18*flash(354.6,.42,1.8)+.27*gate(t,356.7,358.16,358.5,361.1)+
        .206*firstLight+.287*gold-.195*ramp(t,381.3,383.8));
      const focus=.50*gate(t,325.4,327.81,328.8,331.92)+.28*gate(t,333.5,334.45,335.01,337)+
        .17*gate(t,341.6,344.8,347.5,351.6)+.77*gate(t,352.74,354.59,355.42,358.89);
      // Zoom the foreground only. Calibrate for the farthest rounded corner
      // on this display so the last pixel of sill leaves on "框" at 371.62.
      const push=.036*ramp(t,359.85,365.8)+.964*ramp(t,369.22,373.02)/ramp(371.62,369.22,373.02);
      const inset=frameLimit*push;
      const dry=ramp(t,356.19,363.34);
      const m=t-327;
      const progress=sat(m/61);
      const drift=(reduced? .20:1)*m;
      // Slow only the apparent motion of water in the silence. The phase
      // and its first derivative always remain continuous, even on a seek.
      const tail=sat((t-381.8)/6.21);
      const seaTime=6.+drift-(reduced? .20:1)*2.24*tail*tail;
      const span=u.span.value,center=u.center.value,shape=u.shape.value;
      const tall=shape<1;
      const zoom=1.-.019*push;
      span.set(zoom*Math.min(.941,.957*ratio/shape),zoom*Math.min(.957,.941*shape/ratio));
      const xRoom=.5*(1-span.x)-.003,yRoom=.5*(1-span.y)-.003;
      const coastDrift=still*(-.033+.061*progress+.003*Math.sin(drift*.098))+.004*push;
      const lift=still*.0018*Math.cos(drift*.416);
      center.set(.5+Math.max(-xRoom,Math.min(xRoom,coastDrift)),
        .5+Math.max(-yRoom,Math.min(yRoom,.003-.017*line+lift)));
      const values={clock:t,ratio,pulse:beat*still,spark:(.78*pick+.26*breath)*still,
        voice,pitch:pitch*still,movement:drift,opening,sun,storm,air:air*still,frameInset:inset,dry,
        firstLight,gold,lastLight,shade,breath,seaTime,wind:drift*.56,
        horizon:.5+((tall? .453:.432)-center.y)/span.y,sunX:.5+((tall? .643:.61)-center.x)/span.x,
        focus:reduced? .18:focus,push,glance:.102*(1-ramp(t,328,332))+
          gate(t,339.96,343.8,348.13,352.77),shut:.515*ramp(t,382.06,388.01)};
      for(const key in values)u[key].value=values[key];
      camera.aspect=ratio;camera.updateProjectionMatrix();
      camera.position.set(reduced?760:m*17.5,.007*Math.sin(drift*1.21),0);
      camera.rotation.set(.002*Math.sin(drift*.58),-.04-.005*Math.sin(drift*.33),.001*Math.cos(drift*.51));
      const wet=dry<1;
      if(wet)rain.tick(t,ratio,mobile,reduced);
      const prev=renderer.getRenderTarget(),auto=renderer.autoClear;
      renderer.getClearColor(clear);
      const ca=renderer.getClearAlpha();
      try{
        renderer.autoClear=true;renderer.setClearColor(0,0);
        renderer.setRenderTarget(world);renderer.render(scene,camera);
        if(wet){renderer.setRenderTarget(water);renderer.render(rain.scene,clipCamera);}
        else if(wasWet){renderer.setRenderTarget(water);renderer.clear();}
        wasWet=wet;
      }finally{
        renderer.setRenderTarget(prev);renderer.setClearColor(clear,ca);renderer.autoClear=auto;
      }
      return true;
    }
    function clearance(aspect){
      const vert=1-ramp(aspect,.67,1.08);
      const r=mix(.107,.052,vert);
      let lo=0,hi=.77;
      for(let i=0;i<16;i++){
        const a=(lo+hi)*.5;
        const x=.5*a,y=x;
        const dx=aspect*(x-mix(.065,.050,vert))+.012*(y-.5);
        const dy=y-mix(.103,.084,vert)+(x-.5)*aspect*.028;
        if(Math.hypot(Math.min(0,dx-r),Math.min(0,dy-r))<r-.0016)hi=a;
        else lo=a;
      }
      return hi;
    }
    function dispose(){
      closed=true;
      captionMode(false,0);
      for(const tex of art.values())tex.then(t=>t.dispose(),()=>{});
      for(const obj of [wall,scene,rain.scene])obj.traverse(m=>{
        if(m.geometry)m.geometry.dispose();if(m.material)m.material.dispose();
      });
      world.dispose();water.dispose();
    }
    return {wall,update,ready,dispose,captionMode,invalidate:()=>{lastTime=-1;}};
  };
})();
