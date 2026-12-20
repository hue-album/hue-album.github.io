(()=>{
  'use strict';
  // Factories only construct hidden objects. Never tick or hide the playing scene.
  const factories=window.__hueFXFactories=Object.create(null);
  // Keep the expensive aquarium resident. For other tracks recycle only
  // private shader programs. Meshes, animation state and textures stay intact.
  const slots=new Map();
  let previous='',current='',sweep;
  document.addEventListener('hue:trackchange',e=>{
    const n=e.detail&&e.detail.num;
    if(!n||n===current)return;
    previous=current;current=n;
    clearTimeout(sweep);
    sweep=setTimeout(()=>{
      const next=window.__hueAudioPreloadState&&window.__hueAudioPreloadState.nextFX;
      for(const [id,slot] of slots){
        if(id===current||id===previous||id===next||id==='04')continue;
        let released=false;
        for(const m of slot.materials){
          const props=slot.renderer.properties.get(m);
          if(!props.programs||!props.programs.size)continue;
          if(Array.from(props.programs.values()).some(p=>p.usedTimes>1))continue;
          m.dispose();
          m.needsUpdate=true;
          released=true;
        }
        if(released){
          slot.cold=true;
          document.dispatchEvent(new CustomEvent('hue:fxcold',{detail:id}));
        }
      }
    },12000);
  });
  window.__prepareHueFX=function(track,T,scene,camera,renderer,mobile){
    if(!factories[track])return false;
    const start=scene.children.length;
    let slot=slots.get(track);
    if(!slot||slot.renderer!==renderer){
      slot={renderer,materials:new Set(),roots:[],cold:false};
      slots.set(track,slot);
    }
    slot.cold=false;
    function warn(e){console.warn('Backdrop preparation',track,e);}
    function prelink(world,view,roots,target){
      // Stock CDN r128 has no selective asynchronous compile path.
      if(slot.cold||renderer.compile.length!==3||renderer.getContext().isContextLost())return;
      const meshes=[],seen=new Set();
      for(const root of roots)root.traverse(obj=>{
        const m=obj.material;
        if(!m||!m.isShaderMaterial||seen.has(m)||!obj.geometry)return;
        seen.add(m);slot.materials.add(m);meshes.push(obj);
      });
      if(!meshes.length)return;
      const prior=renderer.getRenderTarget();
      try{
        if(target)renderer.setRenderTarget(target);
        renderer.compile(world,view,meshes);
      }finally{if(target)renderer.setRenderTarget(prior);}
    }
    try{
      const ready=factories[track](T,scene,mobile,renderer,prelink,camera);
      const roots=slot.roots;
      roots.push(...scene.children.slice(start));
      if(ready)ready.then(()=>{
        if(track==='07')prelink(scene,camera,roots);
      }).catch(warn);
      prelink(scene,camera,roots);
      return true;
    }catch(e){warn(e);return false;}
  };
})();

// Measured from audio/01.mp3. Each pair is [centiseconds, onset strength from 0 to 100].
// 35–155 Hz band, 40 ms RMS, 10 ms hops, rising above the previous 160 ms bass level.
const HUE_MORE_BASS_EVENTS = [
    [1211,100], [1275,100], [1339,100], [1404,100], [1451,100], [1531,100], [1593,100], [1657,100], [1707,100], [1786,100],
    [1850,100], [1914,100], [1976,100], [2010,100], [2042,76], [2075,58], [2105,53], [2137,68], [2185,50], [2234,70],
    [2264,55], [2345,80], [2376,70], [2408,66], [2440,66], [2469,56], [2518,87], [2551,46], [2599,56], [2663,52],
    [2711,46], [2743,69], [2775,65], [2808,56], [2839,72], [2919,63], [2951,52], [2998,42], [3029,60], [3061,41],
    [3107,86], [3139,64], [3171,55], [3204,60], [3283,60], [3367,56], [3429,49], [3462,59], [3508,45], [3541,82],
    [3620,61], [3684,73], [3733,61], [3764,61], [3797,53], [3831,54], [3862,71], [3924,74], [3974,65], [4020,52],
    [4051,70], [4084,47], [4117,48], [4149,52], [4196,71], [4228,69], [4273,62], [4340,90], [4403,100], [4469,100],
    [4514,100], [4546,68], [4595,100], [4658,100], [4718,100], [4783,100], [4850,100], [4929,87], [4978,100], [5040,100],
    [5106,100], [5169,83], [5234,86], [5297,100], [5361,95], [5425,100], [5488,100], [5541,84], [5615,81], [5679,100],
    [5743,100], [5808,100], [5872,100], [5918,89], [5949,75], [5999,100], [6032,45], [6061,100], [6126,100], [6157,92],
    [6189,100], [6268,91], [6316,100], [7260,73], [7339,62], [7371,51], [7435,54], [7499,53], [7548,64], [7597,40],
    [7626,96], [7690,56], [7752,59], [7800,63], [7846,58], [7879,77], [7913,60], [7944,77], [8026,67], [8057,53],
    [8089,62], [8150,61], [8215,65], [8249,61], [8279,56], [8328,55], [8391,53], [8470,50], [8518,71], [8568,63],
    [8598,54], [8648,85], [8727,52], [8760,45], [8791,54], [8823,57], [8871,70], [8904,62], [8937,45], [8967,67],
    [9015,48], [9047,60], [9078,50], [9110,41], [9175,52], [9223,46], [9255,58], [9301,51], [9333,65], [9381,53],
    [9445,57], [9493,54], [9524,71], [9557,63], [9590,58], [9637,58], [9669,78], [9732,54], [9777,46], [9812,80],
    [9845,59], [9890,59], [9922,82], [9955,51], [9987,82], [10034,72], [10065,70], [10100,63], [10146,62], [10179,69],
    [10211,47], [10259,78], [10290,73], [10323,81], [10370,63], [10402,90], [10502,43], [10546,66], [10614,41], [10674,49],
    [10755,51], [10800,60], [10849,47], [10913,60], [10978,46], [11011,43], [11057,74], [11168,66], [11234,43], [11297,66],
    [11361,41], [11393,47], [11425,56], [11458,46], [11521,59], [11551,72], [11634,46], [11693,54], [11775,42], [11803,82],
    [11853,53], [11933,45], [11967,45], [11998,44], [12032,43], [12077,57], [12187,46], [12252,45], [12286,63], [12316,55],
    [12381,53], [12429,62], [12831,46], [12861,100], [12909,95], [12956,100], [13288,100], [13339,46], [13386,49], [13418,42],
    [13465,47], [13497,72], [13562,62], [13609,73], [13642,46], [13675,59], [13724,52], [13770,54], [13801,80], [13872,46],
    [13956,52], [14010,55], [14074,61], [14121,61], [14153,52], [14188,59], [14232,57], [14263,62], [14297,50], [14329,73],
    [14394,72], [14440,59], [14488,72], [14534,59], [14566,55], [14629,48], [14660,41], [14694,49], [14741,41], [14790,47],
    [14821,44], [14918,75], [14949,42], [14996,59], [15030,53], [15063,56], [15094,50], [15141,74], [15173,70], [15208,62],
    [15236,52], [15283,71], [15316,41], [15365,75], [15411,80], [15475,54], [15507,43], [15571,48], [15618,55], [15652,69],
    [15683,62], [15716,69], [15744,58], [15794,79], [15858,62], [15894,43], [15938,50], [15970,57], [16020,63], [16068,73],
    [16114,64], [16158,73], [16193,61], [16225,59], [16274,54], [16320,66], [16368,67], [16435,59], [16498,60], [16562,42],
    [16595,44], [16628,62], [16675,68], [16707,57], [16740,47], [16787,45], [16818,74], [16881,54], [16926,46], [16961,57],
    [16993,68], [17040,82], [17072,71], [17117,59], [17169,81], [17200,54], [17249,53], [17332,59], [17373,69], [17422,87],
    [17469,42], [18380,100], [18414,53], [18472,44], [18519,42], [18570,56], [18602,70], [18634,49], [18665,52], [18732,56],
    [18781,69], [18827,64], [18873,65], [18937,59], [18988,69], [19035,63], [19080,46], [19115,62], [19146,45], [19179,59],
    [19244,59], [19294,51], [19339,58], [19386,70], [19450,63], [19484,63], [19578,45], [19657,100], [19690,55], [19740,56],
    [19772,45], [19806,74], [19851,45], [19881,57], [19945,57], [20009,66], [20041,46], [20084,47], [20152,59], [20199,61],
    [20264,48], [20327,48], [20361,52], [20390,58], [20433,56], [20553,100], [20587,48], [20615,48], [20680,40], [20760,50],
    [20807,75], [20856,100], [20934,45], [20996,55], [21081,67], [21109,100], [21190,58], [21268,64], [21318,75], [21363,78],
    [21445,65], [21523,68], [21554,48], [21585,44], [21618,48]
];

// Continuous RMS envelope from audio/01.mp3: 8 samples/s, centered 250 ms windows,
// 95–3400 Hz band, -47 to -15 dBFS quantized into 64 ordered levels.
const HUE_MORE_ENVELOPE =
  '000000000000004adaYVXYWWYZXWYYWYYZYWYaaZXXXYYZZYXXXYZZYXYYYXWXXXYYYXWXYYXXXXYZYZYXXYZZYXXYYYYZZY'
 +
  'ddabZhkeaZbeecYYlmabdecYYXklZZadfcZZkleacfdZYXjkbZZbcdcYckjZYdljddaegihgklnoqsrprqoqpqrutqqpootu'
 +
  'pttqqrtrrrrruvssrqvvrruvuupqqppovvppqqssqruvsrtusqrruvrqponuwtsvwtyzvrqpqvurqrsuurrutqquvtrrrvvs'
 +
  'srrrttrrutturrqrrqvvqppqtusstvtsttsrrruvsutrruuruuqqpqroligmnfaZgkhZTklYUbhifefmnhcYgibRSkmcUVhm'
 +
  'mjhmngYZffedVRlmZabilieanpkjknomigooecchlmlknngacghhfWhlgbZfnnghkpqhbchjfVQkmdXZfhdfgmpkfjmkdegl'
 +
  'mfghhkkgXfooonfimnjfnpjedhgbbaZZYZabaYYZYabZYYZaaZajmmjfmqonkknmkgjpqomidaYYYZYaakqqqprrooopqsts'
 +
  'tuuuvwvsponvywvvyxstwyzywuxytsvxxwvuxwqtvxyyvvyxsxzxtrqpuyzzzzz--xsxzwvvvwwsqy---z---yvxyvwvvyyw'
 +
  'vxxutuxyyxwvwwtuuwxxwtxzwuuvwxxwyzwxyxutsrw-ywxyz-zwtyyvvvvutsty_-yz---yvxzyyyyusqqvwrrsrqqpruur'
 +
  'qrtsssssuussrqvvrquvuurrrqrquvqqststsswxsqrsssssuurrrpowwqttvxxututtstpfeilmlmorroonprsrsuupghkl'
 +
  'ihjqtssroprtrorronpqppqqsrnqoptrqqstssrrvwtqttqsroqrtuutojggklnnpsronoqsssuvtmihmmkinuvsssrpnsuu'
 +
  'tpmnssnrvxxvuuuvvvupruwxvvxyxtuxyxtspgdbZbaZaaaYYaZZZZZZbcbZZhllnllqqonqttrnprpomkigecaXXaabqvup'
 +
  'glnnopqrtuvvvvwwxwrpowywvvyxuuwy-zxwwyvttvyxvvxywtwzzzxvuwvuxwuusqry-zzzz--yvxzxvwxwvsqwz---z-_-'
 +
  'xwzyyzyyyxwxyvuxz--yxvwxuuuwywvsvxwuxyzxvwxzyxzwtutrvzzxxy--zytxzwxxvvussy-zzz-__yvy-yyzzzzywyxu'
 +
  'rrsppqrvvustwusssttssrqpvvrrtuqprrqqpquvtsqpqqqqtvsrvurrttuurrsrrvvtruvstuuttsrvvrstrrstruwursut'
 +
  'rrruvrssrqtussvvvvrrrqruusuurruusruurrrrvxvsvvrqstrrtuty-ywusobQ4YZQXdebXYTOUWaXXcaQFIZZTadebYUO'
 +
  'QOYaTWSCFEYdZRXaTF0002JQPQPF00quruutuwyzyz-yy-zxxwzzttxzz_-xvxzwuux-ywwyxttwyzyvuxywyxvtrqquyzzz'
 +
  'zz_-vvyzxvwvwvrqx--z-__--z-_-zwwwttswxstwxy-zwvwvrtwwxxurwwuvxzzywvz-zyxwxxtrx_zwy--_zwwzyzzxywt'
 +
  'rx_-z_-zzz-z____--zyyyxvqprrrrolrrjiloooppuupopssqnlrrmmnqwyxywwvrqrrrqomrsnnopnmoouvpoonsttuwwt'
 +
  'z_--wmaB000000000000000000000000000000000000';
const HUE_MORE_ENVELOPE_LEVELS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';

// Dominant melodic pitch estimated from the harmonic spectrogram of audio/01.mp3.
// Smoothed and normalized from the 12th to 88th percentile at the same 8 Hz as the RMS curve.
const HUE_MORE_MELODY =
  '_______________________________-xpcNB3000000000000000001110000000000000000000000000000000127GSem'
 +
  'qtuwxvqgTH86AKWgkjcSH942211110000149EGE941000000000028JWhmjcRG720015BJRXbddedbWOG831001111000001'
 +
  '11111111001111111001112358ACDEFFGGHHHHHHHHHHGFEDDCCCCCB9645CLUZbbaZVOG84221111111111111111111111'
 +
  '11112235788779BEGHHGEA6446BGNTYbcbbaaaaZWTQPPNJE9646DPcox_______-z-_____________________________'
 +
  '____xriXLFEKTbfhhhiknqtvvwwwvurniecdegjpv___________________________________-xpdRKLTdntvqfRGDHQY'
 +
  'dfgilosuvwwwwwvurniecbabbdfjnswz-___________________-___________________________________________'
 +
  '______vZKB6311111111111111111111111111111111111000259DFHHHHHHHHIIIJKJGB63222236CHLLHC63211000000'
 +
  '00000011111110000000000000000000000147BEGHHILTix__paQKIIIIJMOQRSSSSSQMG8200000000011111111111111'
 +
  '111111111110011123579BCEFGHHIIJMRWabbYUQNMOSWYXSLD7203BMUacdcaWPG8421000000000000000001111222222'
 +
  '46BFKNQSWadgkosrkXLCABCDC9669HPVaejpttofTLILQVWTMD6113BNbllcOB300000000003BNbllbNC78DIMPQSWZdfhk'
 +
  'ptvtoifddddccbbaaabbcddbVMB2019JTcjrw-_____________-yqfTNTfry___________________________________'
 +
  '________________qRB42111111111111110000001110000000001122358BDFGHHIJNUgu___ugUMIGEA6311136BHNQSS'
 +
  'SSQMF8200111111111111111111111111224677520001248BEGHIJMRWbeghiiiheZTPOPRSSSRPLF8200005BED9531100'
 +
  '0011110011111100000000001111111236AEGGGGGGHHHHHHHHGEB743211100148CDBADIMOMG941000000001111111000'
 +
  '000000000000000136AGKLKJIILPUWUQLIGFFFGIKPVbhkkgZQH810000029HMOKE72002467510000018EJJE710037ABB9'
 +
  '51000028GOUXXVSOLIE9500000259EILNPQRSTUVXacdZSI942211111111110000000111111111111122357ADFHHHHHHI'
 +
  'IIKOUZefebXTRRRRRSSSSSTVYbdcYSORgy__tbLB532111111111111001111111112368BDFGHHHHHHHHHHHHHHIJMOPQRS'
 +
  'SRRTZp_______xfSI94236CGGC7421000123322126DKNKE730000123458BFIKNQQNLIHFDA9BEILMOPRSUURLC62112222'
 +
  '2211249FJLMNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNNN';

// 8 Hz band envelopes from audio/01.mp3 (3149a8c3f7ed). Mono 16 kHz, 4096-sample Hann FFT, normalized per band.
const HUE_MORE_BANDS = [
  '000000000000000000013102930262016421210113103521000272001610175104821582014242431016100151014105PkTB' +
  '58G402ImpgMCE41AlpeI65EB22FgnnSFEPjYhooTHC8DA53FmrcLGI9519hcbomroosoorrsposwupsyvyqnmlwvsdfuutkukVat' +
  'mtvteemvxgXiwxlrqejuspwlfYgxxodiwwsnvkajumuvseguvteZquvlurouxosscbaXuxnbfwypjuiZkskuwsigtutedruvjumb' +
  'ivoqvjdZiyyjXhyzmgtgbotjwwofeZZjwrvuukvoferXJ98B314AkqkPFFA25JipnRHEB337bqqWHIamSHclQC98F302IosgRIG6' +
  '38MnqkSJF934HhopTHDD347XqsXB8GC22GoteNHHB76MptfPGID8BMmpkKBLflRLfqqUFCFFAGcqsZJDGF8BRqsaE7E477BmsgOI' +
  'QkiMIkfOHG92377314410292017A302940284133214114954449204710161028710287115721427IcsstlbctopthZYfxxhXZ' +
  'wynnwlajtlxyoffwyrcbvxqjtgalulvqedgqtwjdjwyoqshmwomtxogiwxjgsuxvuyvxywsxplhiuwuhfruxqvpaetlixykdfwyk' +
  'XawyomviamujuoddhuvtehqvwkupmuzvwwysqpmnsniwymotkjsqeXXYXYrxqhtlqslvlYftlsvvfdpwxiYWfukpsdivomvkeciy' +
  'ylmukukcsiZlunwwteYqvuYSUdthWQSZsfYmonnmqottuqomkkonpuxpnlkkoopvysqqqpmnnwvrrpomlqputttrqqoqqtttprqq' +
  'oonovxqppqqqsrvnkoqnkkrsywohfdehptwvrkmlkkppvsusptrrrquxyuutpnnqpxwlgebYfotzxomkhcYatvjZWPNJIPoroQD9' +
  '8412610000248202B71026100245TpbQcoXLklTJD75632002A202920286412GpwnjuqruyxxtqpupntfWTZvylZcwyniujacsh' +
  'gprkwxqeYhtxzuwwruzxwyqmhmyyldixzqftljstnyyocftusfbovwovlaZslhiskuvsbTapwzvwwsuzvttyuy_-vrmlwwqaYben' +
  'vnuobghruwpvrovmptkivoqxxjZYdtkahwyoecdboqbUTQRUrwpdtoptkundhuosvwignxwfZTYsnrulwvulxxsfewytqujtqiuk' +
  'dhxynruiervwgajxyotvxz-wvyqlklwvuqwnstmvnfhuovuugfruwgVWdtksnZZtnnvmiwylfqtmyyqlvnhecfrxtqzzonwojv-u' +
  'jkoytcL96EA49B201AI9ORD6841002BC201002BLI9CC320000000000000002DWXO4007cutywspnkgZWbfgpqetiXVbvvqbbou' +
  'wmroZcunouwhequwhbZvzoktjrzxwyrpmmttukkruwlrrfnwpoxymhqvwkmsfZaWZjxsaOXdksnxvqbcqvwltqbcsmruvdYnvweZ' +
  'jwxjqqmv-wszymbfuotwv-zurvpqvyszzuqwshYZaO44JNRetxusoieccbbpvufecXUYpvueXRRXYYNfvwfacbTTiwwdTbbWYbZg' +
  'wxpbWROMawyoceifbccXqsuxyuuzulgbZgaPJE7100000000000000000000000000000000',
  '0000000000000018FF46DE49EC48EB49EB79BE94BGA38F94AD47ED48CGE5AC84CFB36474BA229CC7884545259CEB8CEFMUHC' +
  '5KjVKFLYUKHIjcOLXUIHADfhPJKUQPFJekZPRTSIG7MjWKFJXWI9BhYOAIjXRSRWWakllhlvvtrqvsnqrrswyvsnpszwqsywsuxv' +
  'vrtuywwuutzxuuywuytprqpqvyrqrtuxuswzvuwzuuuuvzvtmnnxwwxzww--wuqosyytuwwx-wvwxtu--wvuuwzwwtswzuruytsy' +
  'vssutvzytsmotvutvwwvxxtvuuvzxwuvwyrrwzurrsiJ519gZPTMYWKAEghOMdebSIDdkVVENVSDAejXH6KNCDEPncVSbdZNPQlZ' +
  'LOfhiibOhmkmomnkhfkoYQIOWTC5LmfSNUbWD29jdPLdeYC4AkmeSabTJ99ghUGAOSUSTamcSbgfbVRUnfZfahiYJKmklkVgoomk' +
  'qiXOOYRLEBFF59FG9DFF46GF476DE5ERUFCJD5DKIF9E6BFG939B73996388628B94BB8736775839FPbhrpppoosqnuzvuturrw' +
  'vuzyvuyxrqrsvvuwtoryvvxzw-' +
  'zvomolqvmlmmlrspsxtmsytvyrrwtpmjljlmqttqtrsstqptxwvvtswstwzwuuzxtstwzvwvuswystxzx--' +
  'vtuusvysspmrurquysrvwurqtuwtvzusuwtvzsoy-xvurrw-' +
  'xtvvqtuvwzwsvxvwrtvzvwvsuzytuzwwzwuustuzwsssvvuuvxztrtvtvuurxtsompxtrrz-yxysstrtvmgeihXZlprsrtrsqqts' +
  'uvbWYegghhqzxxwsqoonmqhelrqlotvvmmpllstroptrohmrtrrsvrrtoqsuwtucebMbilruvlrtrokrtuxlWUQeeilrvyyxwtqq' +
  'ttnsfbbosqowyyvspononnpsuuyuqmtxyvxyztncTI8EKD6AE77BF59CC49BDF5BOZFFLG6KVG7KRGTbPHA6EF99GG58A923653B' +
  'DEC59CZgnqhXYjqytrssrrpnqyyvwuppyvwz-yvtvuqpttyuvxzvuvuvzwv-' +
  'yrsssuvrpqroswtuxxtuzxvwuuuyssrqsysstyuyyursqoryvwwzvvwvuyxttwvuqsstsqvypqxroqz_-ywttuttyttrqrprsrxt' +
  'rtzxtrstytvxutuvrqvvtz_xqrrsuyusrsqpquuyvuvzxwrsuzwtrrrxywtwvrsuqrsrotyxtroqrstuxvuyzuvyttyttsruxxwu' +
  'ytrxyvvwuuxzwxuusvxutyvuwyvvsstyuwtnrywutywvxvsrrsyvuvytrtyvuvxstsu-_ztwupotqruxxw-__-' +
  'urjYI6HH8ORQPOL83AEMHDTVG32CB5IRUUSI3003E5AA712EYWFEQK300017NNPPC28gojmrknsz-y--' +
  '__zuroqvzvuvssxwtuzvssvtyuoszxusttuvuuvxw-' +
  'ztroqqrvssrrvyussxwtuyuvtorxspmnusqz____zwpVTXdpurrtrsywvvyrprvsvsosyuvutsxusrzyw--' +
  'wtxvuwvyvxwtussswtz-yvysrqsoxxrgZN49o--upoqqruxurprvuusmprkjjfpqrsvyrorvvurnovnllmpnoqsytpnqtrpoosoo' +
  'rqppoqrvyspnonxxvxwvzwwutmW9100000000000000000000000000000000000',
  '000000000000019QYYWTTTSUVWUUVTSVWWUTWYYWUVUUWXWVUUVWXXWVVVVVUUUUVVUTTUVUUUVTUWWVVVVWWWWWVVVWXXWWXXYY' +
  'XWZYXXYYWVWXZYXXWXXWWVXXWWXYXWWXYYYWVWYXVVXYWVWWWUUVYaYWWXaYWVUVWWWVUVYcefgggfefffefhfdeeeeefegfeefg' +
  'higgjjhffggfghhffhgggffghhhgfeffffefeeddefgefhgfggijhgikgglljhhhhhggfffffffggffffgijggihfhihhgffhghg' +
  'feffefhhggggffijkkjhhhhhhghijigffhgfffeeegkkgbYZVRRVaedYUVTRQOPSSTVVWTQSZZSOOTVSQQZggaUSWTPPTVUQNQXY' +
  'TQRYaURTZdbXWafgcadebabdebXVXaWUXbeeYRRYYUSUficcccYSSXcdYRRWXUTWYYWZaZddZXYWVZbabZYXYaZWSVdfecaWWWVY' +
  'gjgeddcbZXWWVWYZYVVWXZYWVWYYXXailkhgmqojeehhcagpsqnjcYWVVWWXZgqtttutrqrsuvwxxxyyzyvojhltwwvvvsllqx-' +
  'ytonpnmmpwwtrtrljnvywtqrqnqronlihmw-_____-' +
  'wsvxxsnoqollsy______yutwxvtsxywuutpknvzyxurqommmqvwrmputpprqptvuutqonnmiglvzyy-__ztptvsnnrrmknw--' +
  'y-__-xsuyyxwupligggfffefffffhgffggijggjjgeghhggghffhgffedehhgghiiijkllkjhghihikmliffikkkilnlkklllhfd' +
  'ZUUXdhifZYcYTQTbbZWYggZYcebYVWccZXZccaZZcaYbhjkjhfecaehhkgbZenpnmmrsnfgnokgedZXXZcYSTZfgaVVbaWTYfcXW' +
  'XbbZcfgebbbdecaacccgfcedaZdccirutssuuvwxtlmpqrsvyyuomqtspmlfbYXYXXYYXUVXXXXXYXZaaZZedZYbipmfdiptrlns' +
  'rqoljhdZWVVVXdqxwqiloqqrssuvwxyyyxwslhksxxvuusoorx-yvqnqqnopvwtsuvrkmv-ytqppnmqpmljhlv-' +
  '______ysrvwtoorpkhmw-_____zuqvyxtrwyxwwvqmqx--ywtsrnmmqvwsoqttqrxyvvwvvtpnmnnlkow-yy-__-' +
  'xsvxwuppsrmmvzyz-___ytuyywtuz-zxwupmlkhgghjlkklkigiijkjghjkhgggiheeefhigegjkjiihhhggjiihgggghjkihhjk' +
  'jhfgjjjjkihghijiihhgfedfijhhhhiiihikkijlmkiikmlklllighjihgjkkjihhhiiiiijkkkmkjklkhhhhgijihhjfQBANPHR' +
  'YaYUTMJPSVSQVQB5ERRLUbbXRMJKKRQGIF768JTMFNTL7100016A9622Caorpsttvvvvwusrvzzwwxuonsy_-' +
  'ywsuwtppvxvtttplotyzxsqssqtsonkiinw-_____ysrxyuporspkltz______yttvxwtuxwuuvtnmpx-' +
  'zwuppnjlpvwuomqqmouzzxwvwwtplmpokkrxxxy-__zvsxyvqptsnmsz-z-_____________-' +
  'zyvqlihfcabdfeecbceeecdfecdecZZcegedchu---ytonmljihghjjfdcccceeeeddeeilmlklov-' +
  '_ypaH4000000000000000000000000000000000000',
  '00000000000001Ddpnljjihhhjkjihhjjjjjkkkkkllkjjkjiijjiijjjjjjjiihhhjjkkjhhijiijkljijijjihhijjjjkllmmm' +
  'mnpommlmnmmlmommmlllmmnonmlmnnmlnpnllkkkjjkoonmllllmlnommmpqqommmlllnommlnsutstxxvtsuvusrsttstutsstt' +
  'utssttrrrstsssttsuvvvuttttttsrrttsrtsrrstutssttrrstutstuutvwwwvutttttsrstsrrttttttttssutrqqsutrqtvvv' +
  'utuutstutsrqsttsstsrqrsssrrttttsrsststsutqqpnjikkgfijgcaYdjjimssvsighcZZdaXXWdkjhefkmjcemnikrpjdafmq' +
  'olnspjlrrpjhiljhecinnnnligdcimjghiifdchoqojfjlifekomnllidZcikjimqsvvuwvqppnigfipuuurtsmighlmmoqqkijk' +
  'mnmmlllklkiiklkjmkihjkkiiijjiijkjjjjkllkmrpmljklmnnnnljjjklmornjjjlnnopqttqoonmnoqturqrx___-' +
  'yxwvvuuutstvvvvxz___-yxwvuuwxxwwwwvuvwustxxxxxxwwvuvvutttuutstwwwwvvwvvwyywuwz____-zxvvvvvttvvvxwwy-' +
  'zvuwwwwvuvvuuwwxxwxwuttx--xyyxvutvvtssuwvttvxz-zwvwwvwwvvuuwwutuutrqqssrqqtsrsttsrpqttrqpqssssssruvu' +
  'utssuvutsrrrrqqttrrtutsrsutsrstuuusttuvvsonnmmmiggheedYblolfinmkjlqqppnhbYXcmqmgilmmllopmjlponooruss' +
  'rpokfbdkkjjkkifbdkkkovwtpoopmihjkjeaclqpnmnopoikomkijgeehmokjlppoonorpnpokkkjlqssuvurpsxxroppnlnrxyu' +
  'srommlmnlkkkkkmmkjijjjkllljklmmmlklnnmklnnnmnqponmmkjijjkmlklmnrwvqoppsutrpnnoopstsqsy___-' +
  'yyxwvuuwvtsuuvwx-____zyxwxwvvvuvxwvuvxwutvxxxyzyxwuuvutstuttsswwwwxxxwutvvvvx-____-' +
  'ywvwwvutuxywvuwz_-xvtstwzzyxwvwxxxwyyvtuy--yzzzxvvvvuuuuttttvy--zzyxwwwxxxy-______-zzyyyzzz-----____' +
  '---zyxy---__-zyzz-zzzyzyxxxxxxz--zyyzyyyxwyzzxvvvvttvxxxwwxwvwxyxwvutsrqquuvwyyzyyz--' +
  'zywxzzwvxyzzyyyzz-zyxzzyxwwyz-zyxy-_-xy--' +
  'zxxxvtsuvvvutskaNBFSaZXPFDIC58EOVdcUQSRNWedYOJRaZRMUdmkWLTZfZNLYcTC316E879A832Egwzz-________-z-' +
  '_____-zxwvvvvutuvvwy-___-zyxwwwwy-zyxvvuvyyvtuxyxxxwwvtuwvttuwwvttvxxwwwxxxxxyxwwy-__-zzywvwwxvuwz_-' +
  'yy-_zwvyzzyxxyxxwwwwxvvxywuux--yxwwwvvwutsrtvxxyzz---ywsoosusoouz__-' +
  'zyxwuuvuuttuvvvuuuuuuwvuttvuttuwwvvuvwutuxxvuuvvuvvvwwvuvwvutvyxvuvwxxvvxy-_-' +
  'zviP7100000000000000000000000000000000000'
];

(() => {
  'use strict';

  // Playback time, cue, opening of the rays, reach, haze density, transition seconds.
  const cues = [
    [0, 'mist', .66, .87, .19, 1],
    [43.16, 'light', .71, .91, .30, 1.4],
    [47.44, 'wake', .94, 1, .48, 5],
    [73.34, 'reach', 1, 1.05, .55, 5],
    [89.26, 'hunger', .90, 1.02, .62, 5],
    [104.27, 'void', .56, .82, .65, 5],
    [114.25, 'absorb', .24, .63, .76, 5],
    [119.09, 'ember', .23, .60, .88, 2],
    [132.85, 'return', .95, 1, .72, 5],
    [150.73, 'hunger', .88, .98, .78, 5],
    [175.67, 'reach', 1, 1.04, .83, 5],
    [201.67, 'embrace', .75, .88, .87, 5],
    [207, 'afterglow', .18, .57, .80, 11],
  ];
  const clamp = value => Math.max(0, Math.min(1, value));
  const soften = value => {
    const t = clamp(value);
    return t * t * (3 - 2 * t);
  };
  const mix = (from, to, amount) => from + (to - from) * amount;

  function lastHitAt(hits, time) {
    let start = 0, end = hits.length;
    while (start < end) {
      const middle = (start + end) >>> 1;
      if (hits[middle][0] <= time * 100) start = middle + 1;
      else end = middle;
    }
    return start - 1;
  }

  function beatAt(time, reduced) {
    const attack = reduced ? .21 : .065;
    const decay = reduced ? .61 : .37;
    let response = 0;
    for (let i = lastHitAt(HUE_MORE_BASS_EVENTS, time); i >= 0; i--) {
      const [at, strength] = HUE_MORE_BASS_EVENTS[i];
      const elapsed = time - at / 100;
      if (elapsed >= attack + decay) break;
      const envelope = soften(elapsed / attack) * (1 - soften((elapsed - attack) / decay));
      response = Math.max(response, strength / 100 * envelope);
    }
    return response * (reduced ? .24 : 1);
  }

  function audioCurveAt(samples, time) {
    const sample = Math.max(0, Math.min(samples.length - 1, time * 8));
    const index = Math.floor(sample);
    const next = Math.min(index + 1, samples.length - 1);
    const level = mix(HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[index]),
      HUE_MORE_ENVELOPE_LEVELS.indexOf(samples[next]), sample - index);
    return level / 63;
  }

  function envelopeAt(time) {
    return clamp((audioCurveAt(HUE_MORE_ENVELOPE, time) * 63 - 16) / 47);
  }

  function melodyAt(time) {
    return audioCurveAt(HUE_MORE_MELODY, time) * 2 - 1;
  }

  const returnHits = [132.88];
  const echoHits = [47.83, 76.26, ...returnHits, 183.80, 196.57];
  const whiteHits = [...returnHits, 183.80];
  const eclipseHits = [128.61, 129.09, 129.56];

  function accentAt(hits, time, delay, attack, release) {
    return hits.reduce((peak, hit) => {
      const elapsed = time - hit - delay;
      return Math.max(peak, soften(elapsed / attack) * (1 - soften((elapsed - attack) / release)));
    }, 0);
  }

  const prismHeight = 1.19;
  const prismHalfWidth = .69;
  const prismHalfDepth = .29;
  const faceSlope = prismHalfWidth / prismHeight;
  const leftNormal = normalize([-prismHeight, prismHalfWidth, 0]);
  const rightNormal = normalize([-prismHeight, -prismHalfWidth, 0]);
  const spectrum = [
    [1.483, '231,54,76'], [1.488, '250,80,52'], [1.493, '252,128,44'],
    [1.499, '242,170,38'], [1.504, '231,201,49'], [1.510, '155,194,65'],
    [1.516, '50,180,112'], [1.522, '27,159,163'], [1.528, '52,133,222'],
    [1.534, '74,95,222'], [1.540, '115,78,210'], [1.546, '147,78,193']
  ];

  function normalize(vector) {
    const length = Math.hypot(...vector);
    return vector.map(value => value / length);
  }

  function refract(ray, normal, ratio) {
    const cosine = ray[0] * normal[0] + ray[1] * normal[1] + ray[2] * normal[2];
    const transmitted = 1 - ratio * ratio * (1 - cosine * cosine);
    if (transmitted < 0) return null;
    const bend = ratio * cosine + Math.sqrt(transmitted);
    return ray.map((value, axis) => ratio * value - bend * normal[axis]);
  }

  function move(point, direction, distance) {
    return point.map((value, axis) => value + direction[axis] * distance);
  }

  function tracePrism(entry, incoming, index) {
    const inside = refract(incoming, leftNormal, 1 / index);
    const distance = (prismHalfWidth - entry[0] - faceSlope * entry[1]) /
      (inside[0] + faceSlope * inside[1]);
    const exit = move(entry, inside, distance);
    const outgoing = refract(inside, rightNormal, index);
    return {exit, inside, outgoing, landing: outgoing && outgoing[1] < 0
      ? move(exit, outgoing, -exit[1] / outgoing[1]) : null};
  }

  function prismBounce(exit, inside) {
    const contact = inside.reduce((sum, value, axis) => sum + value * rightNormal[axis], 0);
    const reflected = inside.map((value, axis) => value - 2 * contact * rightNormal[axis]);
    const [x, y, z] = exit;
    const [dx, dy, dz] = reflected;
    const leftSpeed = dx - faceSlope * dy;
    const left = leftSpeed < 0 ? (-prismHalfWidth - x + faceSlope * y) / leftSpeed : Infinity;
    const bottom = dy < 0 ? -y / dy : Infinity;
    const endCap = dz === 0 ? Infinity : (Math.sign(dz) * prismHalfDepth - z) / dz;
    const distance = Math.min(left, bottom, endCap);
    return Number.isFinite(distance) && distance > 0 ? move(exit, reflected, distance) : exit;
  }

  // Trace short, partially reflected paths against the two sloping faces, base and end caps.
  function prismReflectionPath(entry, incoming) {
    const rightOut = rightNormal.map(value => -value);
    const planes = [
      [leftNormal, -leftNormal[0] * prismHalfWidth],
      [rightOut, rightOut[0] * prismHalfWidth],
      [[0,-1,0], 0], [[0,0,1], prismHalfDepth], [[0,0,-1], prismHalfDepth]
    ];
    const points = [entry];
    let direction = refract(incoming, leftNormal, 1 / 1.512);
    for (let bounce = 0; bounce < prismReflectionCount; bounce++) {
      const from = points[points.length - 1];
      let distance = Infinity;
      let hitNormal;
      for (const [normal, limit] of planes) {
        const toward = direction[0] * normal[0] + direction[1] * normal[1] + direction[2] * normal[2];
        if (toward <= .0001) continue;
        const crossing = (limit - (from[0] * normal[0] + from[1] * normal[1] + from[2] * normal[2])) / toward;
        if (crossing > .0001 && crossing < distance) {
          distance = crossing;
          hitNormal = normal;
        }
      }
      if (!hitNormal) break;
      points.push(move(from, direction, distance));
      const projection = direction[0] * hitNormal[0] + direction[1] * hitNormal[1] + direction[2] * hitNormal[2];
      direction = direction.map((value, axis) => value - 2 * projection * hitNormal[axis]);
    }
    return points;
  }

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function line(ctx, start, end, color, width) {
    ctx.beginPath();
    ctx.moveTo(start[0], start[1]);
    ctx.lineTo(end[0], end[1]);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function blendPoint(a, b, t) {
    return [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  }

  function shade(ctx, point, radiusX, radiusY, color, strength) {
    ctx.save();
    ctx.translate(point[0], point[1]);
    ctx.scale(radiusX, radiusY);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, `rgba(${color},${strength})`);
    light.addColorStop(.42, `rgba(${color},${strength * .48})`);
    light.addColorStop(1, `rgba(${color},0)`);
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const cloudLandscapeRays = [
    [.88, .62, 1.72, .56, .96, 0, -.3, 0],
    [.68, .44, 1.47, .37, .84, .27, .8, .14],
    [1.09, .83, 1.72, .51, .86, .35, -.8, .29],
    [.49, .35, 1.29, .30, .64, .42, 1, .09],
    [1.23, .91, 1.75, .40, .74, .43, -1, .33],
  ];
  const cloudPortraitRays = [
    [.86, .37, 1.72, .59, .97, 0, -.3, 0],
    [.55, .23, 1.60, .43, .88, .28, .9, .18],
    [1.11, .55, 1.78, .54, .88, .36, -.9, .37],
  ];

  const cloudBanks = [[.25, .087, .35, .84], [.98, .119, .29, .92], [1.54, .064, .40, .83]];
  const bell = value => Math.exp(-value * value);
  let cloudTextures;

  function cloudCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function makeCloudShaft() {
    const canvas = cloudCanvas(192, 64);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const along = x / (canvas.width - 1);
      const taper = soften(along / .073) * (1 - soften((along - .32) / .68));
      const spread = .091 + .28 * along;
      for (let y = 0; y < canvas.height; y++) {
        const across = 2 * y / (canvas.height - 1) - 1;
        const lit = .94 * bell(across / (spread * .82));
        const scatter = .22 * bell(across / (spread * 1.82));
        const streak = .5 + .5 * Math.sin(along * 26 + across * 2.8 + .35 * Math.sin(along * 59));
        const texture = .83 + .17 * streak;
        const i = (y * canvas.width + x) * 4;
        const daylight = 255 - 13 * scatter / Math.max(.00001, lit + scatter);
        image.data[i] = daylight;
        image.data[i + 1] = daylight - 4;
        image.data[i + 2] = daylight - 11;
        image.data[i + 3] = 255 * clamp((lit + scatter) * taper * texture)
          * (1 - soften((Math.abs(across) - .78) / .22));
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function makePrismInlet() {
    const canvas = cloudCanvas(192, 80);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let x = 0; x < canvas.width; x++) {
      const distance = x / (canvas.width - 1);
      const opening = 1 - soften(distance);
      const haloWidth = .032 + .43 * opening;
      const coreWidth = .019 + .082 * opening;
      const visible = soften(distance / .12) * (1 - soften((distance - .964) / .036));
      for (let y = 0; y < canvas.height; y++) {
        const offset = 2 * y / (canvas.height - 1) - 1;
        const halo = .42 * bell(offset / haloWidth);
        const core = .74 * bell(offset / coreWidth);
        const feather = halo / Math.max(.00001, halo + core);
        const i = (y * canvas.width + x) * 4;
        image.data[i] = 255 - 7 * feather;
        image.data[i + 1] = 255 - 7 * feather;
        image.data[i + 2] = 255 - 7 * feather;
        image.data[i + 3] = 255 * clamp(halo + core) * visible;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function makeCloudBank() {
    const canvas = cloudCanvas(160, 64);
    const ctx = canvas.getContext('2d');
    const image = ctx.createImageData(canvas.width, canvas.height);
    for (let y = 0; y < canvas.height; y++) {
      const v = y * 2 / (canvas.height - 1) - 1;
      for (let x = 0; x < canvas.width; x++) {
        const u = x * 2 / (canvas.width - 1) - 1;
        const ridge = .088 * Math.sin(u * 2.3 + .8);
        const radius = Math.hypot(u, (v - ridge) * 1.48);
        const outline = 1 - soften((radius - .21) / .79);
        const detail = .77 + .12 * Math.cos((v - ridge) * 6);
        const index = (y * canvas.width + x) * 4;
        image.data[index] = 160;
        image.data[index + 1] = 171;
        image.data[index + 2] = 185;
        image.data[index + 3] = 255 * outline * detail;
      }
    }
    ctx.putImageData(image, 0, 0);
    return canvas;
  }

  function cloudsAt(time) {
    return cloudBanks.map(([phase, speed, radius, density], index) => {
      const travel = (phase + time * speed) % 2.05;
      const x = 1.52 - travel;
      const y = .034 + .043 * Math.sin(time * .19 + index * 1.7);
      const fade = soften(travel / .20) * (1 - soften((travel - 1.85) / .20));
      return {x, y, radius, density: density * fade};
    });
  }

  function cloudClarity(clouds, source) {
    const transmission = clouds.reduce((clarity, cloud) =>
      clarity * (1 - cloud.density * bell((source - cloud.x) / (cloud.radius * .62))), 1);
    return .18 + .82 * soften((transmission - .11) / .73);
  }

  function drawCloudLight(ctx, width, height, state) {
    if (!cloudTextures) {
      const layer = cloudCanvas(1, 1);
      cloudTextures = {layer, ctx: layer.getContext('2d'), bank: makeCloudBank(),
        shaft: makeCloudShaft(), inlet: makePrismInlet()};
    }
    const {layer, ctx: sky, bank, shaft} = cloudTextures;
    const time = state.reduced ? 0 : state.seconds;
    const scale = Math.min(1, 520 / width, 420 / height);
    const layerWidth = Math.max(1, Math.round(width * scale));
    const layerHeight = Math.max(1, Math.ceil(height * .67 * scale));
    if (layer.width !== layerWidth || layer.height !== layerHeight) {
      layer.width = layerWidth;
      layer.height = layerHeight;
    }
    const span = Math.min(width, height * .84);
    const {riff, voice} = state;
    const guitarDrift = riff ? (riff.height - .43) * riff.blend * .16 : 0;
    const opening = state.solo ? state.solo.lift : 0;
    const build = state.openingCurtain * .18;
    const gap = riff ? riff.level * (.22 + riff.height * .38) : state.body * .20;
    const nearDrift = state.reduced ? 0 : Math.sin(time * .72 + .40) * .23 + guitarDrift * 1.3;
    const motion = state.reduced ? 0 : Math.sin(time * .36) * .085 + Math.sin(time * .17 + .75) * .065 +
      guitarDrift + (voice ? voice.pan * .49 : 0);
    const presence = .57 + .31 * state.body + .14 * state.pulse + gap + state.bridge * .15;
    const glow = (.63 + .47 * state.body + .32 * state.pulse + state.bridge * .24 + opening * .38 + build + state.reentryAir * .64) *
      (1 - state.eclipse * .32) + (voice ? voice.glow * .34 : 0);
    const clouds = state.clouds;

    sky.setTransform(scale, 0, 0, scale, 0, 0);
    sky.clearRect(0, 0, layerWidth / scale, layerHeight / scale);
    // Mirror the shallow legacy shafts so the surrounding cloud light also originates left of the glass.
    sky.save();
    sky.translate(width, 0);
    sky.scale(-1, 1);
    for (const cloud of clouds) {
      sky.save();
      sky.translate(width * (cloud.x + motion * .24), height * cloud.y);
      sky.rotate(-.23);
      sky.globalAlpha = cloud.density * (.16 + state.mist * .096);
      sky.drawImage(bank, -width * cloud.radius * 1.14, -height * .069, width * cloud.radius * 2.28, height * .18);
      sky.restore();
    }

    const rays = width < height ? cloudPortraitRays : cloudLandscapeRays;
    for (const [index, [entry, slope, reach, breadth, strength, threshold, fan, depth]] of rays.entries()) {
      const phase = time * .31 - index * .78;
      const source = entry + motion + Math.sin(phase) * .096 + state.notes * .063;
      const clarity = cloudClarity(clouds, source);
      const angle = Math.max(Math.PI - .38, Math.min(Math.PI - .13,
        Math.atan2(height * slope * .68, -width) + motion * .68 + fan * .025));
      const origin = Math.max(span * .32, depth > 0 ? width * (1.035 - source) / -Math.cos(angle) : 0);
      const length = Math.hypot(width, height * slope * .68) * reach *
        (.53 + .24 * state.body + .10 * state.pulse) + origin;
      const thickness = span * breadth * (.78 + .31 * state.body + .18 * state.pulse + gap * .73 + opening * .23);
      sky.save();
      sky.translate(width * source - Math.cos(angle) * origin, height * depth - Math.sin(angle) * origin);
      sky.rotate(angle);
      sky.globalAlpha = clamp(strength * soften((presence - threshold) / .38) * clarity * glow * 1.13);
      sky.drawImage(shaft, 0, -thickness / 2, length, thickness);
      sky.restore();
    }

    // Brief shafts from the old cloud-edge pattern appear and recede as gaps pass across the frame.
    if (!state.reduced) {
      for (const [index, cloud] of clouds.entries()) {
        const source = cloud.x + cloud.radius * (index === 1 ? -.69 : .69) + nearDrift;
        const inside = soften((source - .30) / .28) * (1 - soften((source - 1.02) / .26));
        const brightness = cloud.density * inside * cloudClarity(clouds, source) * glow * (.74 + gap * .31);
        if (brightness < .015) continue;
        const angle = Math.PI - .19 - index * .055 + nearDrift * .37;
        const offset = span * .19;
        const thickness = span * (.17 + state.pulse * .065 + .04 * gap);
        sky.save();
        sky.translate(width * source - Math.cos(angle) * offset, height * (.205 + nearDrift * .31 + gap * .12) - Math.sin(angle) * offset);
        sky.rotate(angle);
        sky.globalAlpha = clamp(brightness * 1.14);
        sky.drawImage(shaft, 0, -thickness / 2, width * .79 + offset, thickness);
        sky.restore();
      }
    }

    if (!state.reduced) {
      const sweep = Math.max(state.solo ? state.solo.lift : state.pulse, state.reentryAir, rowReprise(time));
      const brightness = clamp(.31 + .60 * sweep + gap * .53 + state.bridge * .14) *
        (1 - (voice ? voice.blend * .63 : 0));
      const angle = Math.PI - .24 + nearDrift * .31;
      sky.save();
      sky.translate(width * (1.10 + nearDrift), height * (.10 + .10 * Math.sin(time * .42)));
      sky.rotate(angle);
      sky.globalAlpha = brightness;
      const thickness = height * (.105 + .055 * sweep + state.reentryAir * .032);
      sky.drawImage(shaft, 0, -thickness * .5, width * 1.14, thickness);
      sky.restore();
    }

    sky.restore();
    sky.globalCompositeOperation = 'destination-in';
    const fade = sky.createLinearGradient(0, height * .33, 0, height * .66);
    fade.addColorStop(0, '#fff');
    fade.addColorStop(1, 'rgba(255,255,255,0)');
    sky.fillStyle = fade;
    sky.fillRect(0, 0, layerWidth / scale, layerHeight / scale);
    sky.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, 0, 0, layerWidth / scale, layerHeight / scale);
  }

  function curtainOpeningAt(time) {
    return soften((time - 99.12) / 4.55);
  }

  function drawCurtainBackdrop(ctx, width, height, state) {
    const {openingCurtain, bridgeCurtain, seconds, reduced} = state;
    if (openingCurtain + bridgeCurtain < .01) return;
    const portrait = width < height;
    const opening = openingCurtain > .01;
    const expansion = curtainOpeningAt(seconds);
    const closing = soften((seconds - 94) / 1.04);
    const slit = mix(.15, .033, closing) + expansion * .21;
    const accent = reduced ? 0 : state.curtainAccent * .17 + state.pulse * .12;
    const strength = (opening ? openingCurtain : bridgeCurtain) * (reduced ? .62 : 1);
    const centerX = width * (portrait ? .42 : .49);
    const centerY = height * (portrait ? .31 : .27);
    for (let lane = 0; lane < 2; lane++) {
      const drift = reduced ? 0 : Math.sin(seconds * (lane === 0 ? .45 : .33) + lane * 1.4);
      const sign = lane === 0 ? -1 : 1;
      const offset = opening ? sign * height * (.083 + .049 * drift) : sign * height * slit;
      const angle = opening ? -.27 + lane * .11 + drift * .041 : -.25 + sign * (.046 + expansion * .14);
      const bloom = opening ? soften((seconds - 27.4 - lane * 1.2) / 2.7) : expansion;
      const level = strength * (lane === 0 ? .66 : .47 + bloom * .28);
      ctx.save();
      ctx.translate(centerX, centerY + offset);
      ctx.rotate(angle);
      const thickness = height * (opening ? .105 + bloom * .084 + accent : .103 + expansion * .079);
      const wash = ctx.createLinearGradient(0, -thickness, 0, thickness);
      wash.addColorStop(0, 'rgba(255,255,255,0)');
      wash.addColorStop(.34, `rgba(255,255,255,${level * .62})`);
      wash.addColorStop(.49, `rgba(255,255,255,${level * .93})`);
      wash.addColorStop(.64, `rgba(225,233,241,${level * .64})`);
      wash.addColorStop(1, 'rgba(225,233,241,0)');
      ctx.fillStyle = wash;
      ctx.fillRect(-width, -thickness, width * 2, thickness * 2);
      ctx.restore();
    }
  }

  function drawStudioHaze(ctx, width, height, state) {
    const {voice} = state;
    const mist = Math.max(studioMistAt(state.seconds), voice ? voice.glow : 0);
    if (mist < .012) return;
    const portrait = width < height;
    const t = state.reduced ? 0 : state.seconds;
    const drift = Math.sin(t * .18) * .055;
    const lift = state.reduced ? 0 : state.notes * .058;
    const warmth = voice ? mix(.44, voice.warmth, voice.glow) : soften((state.seconds - 175.67) / 11);
    const color = [mix(166, 225, warmth), mix(183, 215, warmth), mix(206, 204, warmth)].map(Math.round).join(',');
    ctx.save();
    ctx.translate(width * ((portrait ? .62 : .71) + drift + (voice ? voice.pan : 0)), height * (.34 - lift));
    ctx.rotate(-.28);
    shade(ctx, [0,0], width * .55, height * .128, color, .18 * mist);
    shade(ctx, [width * .13, -height * .044], width * .39, height * .070, '255,255,255', .36 * mist);
    if (voice) shade(ctx, [0,0], width * .42, height * .082, color, voice.glow * .31);
    ctx.restore();
  }

  function drawCloudEntry(ctx, width, height, source, entrance, illumination) {
    // Use the same projected line as the narrow WebGL beam to connect the upper cloud light to the cut face.
    const dx = entrance[0] - source[0];
    if (dx <= .01) return;
    const dy = entrance[1] - source[1];
    const angle = Math.atan2(dy, dx);
    const left = -.055 * width;
    const startY = entrance[1] + (left - entrance[0]) * dy / dx;
    const travel = Math.hypot(entrance[0] - left, entrance[1] - startY);
    const widthAtEdge = Math.min(width, height) * (width < height ? .18 : .24);
    ctx.save();
    ctx.translate(left, startY);
    ctx.rotate(angle);
    ctx.globalAlpha = .16 + illumination * .70;
    ctx.drawImage(cloudTextures.inlet, 0, -widthAtEdge / 2, travel, widthAtEdge);
    ctx.restore();
  }

  function drawWhiteBeam(ctx, source, entry, unit, power) {
    const glow = ctx.createLinearGradient(source[0], source[1], entry[0], entry[1]);
    glow.addColorStop(0, 'rgba(255,255,255,0.02)');
    glow.addColorStop(.55, `rgba(255,255,255,${.40 * power})`);
    glow.addColorStop(1, `rgba(255,255,255,${.96 * power})`);
    line(ctx, source, entry, `rgba(120,120,120,${power * .08})`, unit * .030);
    line(ctx, source, entry, glow, Math.max(1, unit * .016));
  }

  function spectrumDirection(pitch, azimuth, spread, pulse) {
    const aperture = .17 + spread * .054 + pulse * .13;
    return normalize([1, pitch - .044, azimuth - aperture * .40]);
  }

  function spectrumRays(entry, pitch, azimuth, spread, pulse, body) {
    const direction = spectrumDirection(pitch, azimuth, spread, pulse);
    const reach = Math.min(.97, .79 + body * .12 + pulse * .12);
    return spectrum.map(([index]) => {
      const {exit, landing} = tracePrism(entry, direction, index);
      return {exit, end: landing && exit.map((value, axis) => mix(value, landing[axis], reach))};
    });
  }

  function drawAirSpectrum(ctx, project, rays, power) {
    for (let i = 1; i < rays.length; i++) {
      const a = rays[i - 1];
      const b = rays[i];
      if (!a.end || !b.end) continue;
      const start = project(...a.exit);
      const end = project(...a.end);
      const color = spectrum[i][1];
      const glow = ctx.createLinearGradient(...start, ...end);
      glow.addColorStop(0, `rgba(${color},0)`);
      glow.addColorStop(.17, `rgba(${color},${power * .63})`);
      glow.addColorStop(.58, `rgba(${color},${power * .79})`);
      glow.addColorStop(1, `rgba(${color},0)`);
      polygon(ctx, [start, end, project(...b.end), project(...b.exit)], glow);
    }
  }

  const transmission = document.createElement('canvas');
  const transmissionCtx = transmission.getContext('2d', {alpha: false});

  function drawGlass(ctx, project, unit, energy, entry, exit) {
    const left = project(-prismHalfWidth, 0, prismHalfDepth);
    const peak = project(0, prismHeight, prismHalfDepth);
    const right = project(prismHalfWidth, 0, prismHalfDepth);
    const backLeft = project(-prismHalfWidth, 0, -prismHalfDepth);
    const backPeak = project(0, prismHeight, -prismHalfDepth);
    const backRight = project(prismHalfWidth, 0, -prismHalfDepth);
    const front = [left, peak, right];
    const flank = [peak, backPeak, backRight, right];
    const middle = blendPoint(peak, blendPoint(left, right, .5), .68);

    // Resample a compact patch of the actual illuminated background through the glass faces.
    const sx = Math.max(0, Math.floor(left[0] - unit * .27));
    const sy = Math.max(0, Math.floor(backPeak[1] - unit * .22));
    const sw = Math.min(ctx.canvas.width - sx, Math.ceil(backRight[0] - sx + unit * .31));
    const sh = Math.min(ctx.canvas.height - sy, Math.ceil(right[1] - sy + unit * .24));
    const sampleWidth = Math.ceil(sw * .62);
    const sampleHeight = Math.ceil(sh * .62);
    if (transmission.width !== sampleWidth || transmission.height !== sampleHeight) {
      transmission.width = sampleWidth;
      transmission.height = sampleHeight;
    }
    transmissionCtx.drawImage(ctx.canvas, sx, sy, sw, sh, 0, 0, sampleWidth, sampleHeight);

    ctx.save();
    polygon(ctx, flank, 'rgba(245,249,251,0)');
    ctx.clip();
    ctx.drawImage(transmission, sx + unit * .12, sy + unit * .17, sw, sh);
    const side = ctx.createLinearGradient(...peak, ...backRight);
    side.addColorStop(0, 'rgba(96,112,126,.50)');
    side.addColorStop(.26, 'rgba(255,255,255,.73)');
    side.addColorStop(.47, 'rgba(245,250,252,.06)');
    side.addColorStop(.76, 'rgba(227,233,239,.15)');
    side.addColorStop(1, 'rgba(67,85,104,.50)');
    polygon(ctx, flank, side);
    ctx.restore();

    ctx.save();
    polygon(ctx, front, 'rgba(245,249,251,0)');
    ctx.clip();
    ctx.transform(1, -.09, -.13, 1, middle[1] * .13, middle[0] * .09);
    ctx.drawImage(transmission, sx - unit * .12, sy + unit * .11, sw, sh);
    ctx.restore();

    const panel = ctx.createLinearGradient(...peak, ...blendPoint(left, right, .5));
    panel.addColorStop(0, 'rgba(120,135,148,.27)');
    panel.addColorStop(.31, 'rgba(221,235,240,.10)');
    panel.addColorStop(.63, 'rgba(255,255,255,.05)');
    panel.addColorStop(.87, 'rgba(248,251,253,.31)');
    panel.addColorStop(1, 'rgba(103,122,140,.24)');
    polygon(ctx, front, panel);

    ctx.save();
    polygon(ctx, front, 'rgba(245,249,251,0)');
    ctx.clip();
    line(ctx, backLeft, backPeak, 'rgba(93,111,130,.25)', unit * .009);
    line(ctx, backLeft, backRight, 'rgba(89,110,131,.16)', unit * .010);
    const glint = ctx.createLinearGradient(...left, ...right);
    glint.addColorStop(0, 'rgba(255,255,250,0)');
    glint.addColorStop(.46, 'rgba(255,255,251,.83)');
    glint.addColorStop(.78, 'rgba(255,255,252,.32)');
    glint.addColorStop(1, 'rgba(255,255,255,0)');
    polygon(ctx, [blendPoint(left, peak, .33), blendPoint(right, peak, .34),
      blendPoint(right, peak, .26), blendPoint(left, peak, .25)], glint);
    ctx.restore();

    line(ctx, entry, exit, `rgba(255,255,255,${energy * .49})`, unit * .013);
    polygon(ctx, [left, peak, blendPoint(peak, middle, .052), blendPoint(left, middle, .041)],
      'rgba(255,255,253,.82)');
    polygon(ctx, [peak, right, blendPoint(right, middle, .062), blendPoint(peak, middle, .045)],
      'rgba(250,253,255,.80)');
    polygon(ctx, [left, right, blendPoint(right, middle, .062), blendPoint(left, middle, .047)],
      'rgba(66,84,103,.28)');
    line(ctx, peak, backPeak, 'rgba(255,255,255,.96)', Math.max(.65, unit * .009));
    line(ctx, backPeak, backRight, 'rgba(84,101,117,.51)', Math.max(.65, unit * .008));
    line(ctx, left, blendPoint(left, right, .64), 'rgba(255,255,251,.84)', Math.max(.65, unit * .010));
    shade(ctx, exit, unit * .17, unit * .13, '255,255,248', energy * .56);
  }

  function readCue(time, reduced) {
    const seconds = Number.isFinite(time) ? Math.max(0, time) : 0;
    let index = cues.length - 1;
    while (index > 0 && seconds < cues[index][0]) index--;
    const [start, cue, toEnergy, toSpread, toMist, duration] = cues[index];
    const [, , fromEnergy, fromSpread, fromMist] = cues[Math.max(0, index - 1)];
    const transition = soften((seconds - start) / duration);
    const opening = mix(fromEnergy, toEnergy, transition);
    const spread = mix(fromSpread, toSpread, transition);
    const mist = mix(fromMist, toMist, transition);
    const level = envelopeAt(seconds);
    const [bass, body, mid, treble] = HUE_MORE_BANDS.map(curve => audioCurveAt(curve, seconds));
    const beat = beatAt(seconds, reduced);
    const motion = mid - audioCurveAt(HUE_MORE_BANDS[2], Math.max(0, seconds - .53));
    const notes = reduced ? 0 : melodyAt(seconds) * .46 + motion * .92;
    const eclipse = soften((seconds - 104.27) / 4.5) * (1 - soften((seconds - 131.05) / 3.1));
    const returnLight = soften((seconds - 132.85) / .16) * (1 - soften((seconds - 135.3) / 4.6));
    const returnAccent = accentAt(returnHits, seconds, .04, .14, .72);
    const coda = soften((seconds - 207) / 11);
    const intro = .38 + .62 * soften((seconds - 12.65) / 2.9);
    const pulse = Math.pow(beat, .84) * (.66 + bass * .34);
    const darkGlints = accentAt(eclipseHits, seconds, 0, .065, .29);
    const edge = clamp(.16 * treble + .54 * pulse + .63 * darkGlints +
      .27 * coda * beat);
    const motionGain = reduced ? .38 : 1;
    const echo = accentAt(echoHits, seconds, .17, .14, .68) * motionGain;
    const white = accentAt(whiteHits, seconds, .35, .12, .66) * motionGain;
    const finale = soften((seconds - 175.67) / 3.5) * (1 - soften((seconds - 190) / 6));
    const clouds = cloudsAt(reduced ? 0 : seconds);
    const cloudGap = cloudClarity(clouds, .88);
    const wakeGap = soften((seconds - 42.90) / 1.1) * (1 - soften((seconds - 49.2) / 3.0));
    const refrainGap = soften((seconds - 132.36) / .52) * (1 - soften((seconds - 135.4) / 3.8));
    const illumination = clamp(rowReprise(seconds) * (reduced ? 0 : .21) + mix(.36 + .52 * cloudGap, .98, Math.max(wakeGap * .64, refrainGap)) *
      (1 - eclipse * .64 * (1 - refrainGap)) + darkGlints * .19);
    const riff = riffLightAt(seconds, reduced);
    const reentry = accentAt(vocalReturnHits, seconds, .11, .10, .83);
    const reentryAir = accentAt(vocalReturnHits, seconds, vocalReturnAirDelay, .28, .84);
    const quiet = soften((seconds - 182.94) / .54) * (1 - soften((seconds - 183.88) / .17));
    const bridge = soften((seconds - 92.23) / 1.9) * (1 - soften((seconds - 104.27) / 1.15));
    const openingCurtain = soften((seconds - 22) / .64) * (1 - soften((seconds - 42.06) / .76));
    const bridgeCurtain = soften((seconds - 94) / .37) * (1 - soften((seconds - 103.74) / .60));
    const curtainAccent = accentAt(openingCurtainHits, seconds, 0, .14, .62);
    const flash = prismFlashAt(seconds, reduced);
    const solo = seconds >= soloStart && seconds < soloEnd ? readSoloLight(seconds, reduced) : null;
    const voice = voiceLightAt(seconds, reduced);
    if(window.__hueResponse)window.__hueResponse.cue(1,seconds,solo ? solo.attack : riff ? riff.level : pulse,solo ? solo.travel : .5,solo ? 1 : 0);
    const power = clamp((.06 + opening * .18 + level * .085 + bass * .115 + body * .14 +
      pulse * .65 + returnLight * .29 + returnAccent * .25 + finale * .125 + reentry * .28) *
      intro * (1 - eclipse * .56) * (1 - coda * .98) + (riff ? eclipse * riff.level * .17 : 0));
    const openingSpectrum = .48 * (1 - soften((seconds - 10.5) / 5.3));
    return {seconds, cue, spread, mist, notes, eclipse, pulse, body, mid, edge, clouds, illumination,
      echo, white, finale, riff, bridge, solo, voice, reentryAir, quiet,
      openingCurtain, bridgeCurtain, curtainAccent, flash,
      power: Math.max(power * (1 - quiet * .44), openingSpectrum), returnLight, reduced};
  }

  function opticsAt(state, portrait) {
    const {notes, pulse, returnLight, finale} = state;
    const motion = 1 - (state.riff ? state.riff.blend : 0);
    const entryHeight = .67 + notes * .04 * motion;
    const entry = [-prismHalfWidth + faceSlope * entryHeight, entryHeight, -.14];
    const pitch = (portrait ? .163 : .206) + motion * (notes * .033 + state.body * .025 +
      pulse * .102 + returnLight * .034 + finale * (.018 + state.mid * .025));
    const azimuth = .16 + notes * .053 * motion;
    return {entry, pitch, azimuth, incoming: normalize([1, pitch, azimuth])};
  }

  function prismStageMotion(state, portrait) {
    const pitch = portrait ? .44 : .36;
    if (state.reduced) return {x: 0, y: 0, pitch, yaw: 0, roll: 0};
    // Follow media time so seeking and pausing keep the motion aligned with the music.
    const time = state.seconds;
    const space = 1 - Math.max(state.voice ? state.voice.blend * .82 : 0, state.quiet * .78);
    const hit = soften((state.pulse - .21) / .65) * space * .5;
    const scale = portrait ? .70 : 1;
    return {
      x: Math.sin(time * .45 + .2) * .019 + Math.sin(time * 23 + .75) * hit * .033 * scale,
      y: Math.sin(time * .37 + 1.2) * .013 + Math.sin(time * 19) * hit * .024 * scale,
      pitch: pitch + Math.sin(time * .33) * .014,
      yaw: Math.sin(time * .27 + .38) * .037 * scale,
      roll: (Math.sin(time * .41 - .42) * .031 + Math.sin(time * 18) * hit * .015) * scale
    };
  }

  window.__drawHueCaustic = function (ctx, width, height, time, _bass, reduced) {
    const state = readCue(time, reduced);
    const {seconds, cue, spread, mist, notes, eclipse, pulse, power} = state;
    const webGL = prismRig && prismRig.root.visible && ctx.canvas === prismRig.texture.image;
    const pure = document.body.classList.contains('hue-prism-only');
    const portrait = width < height;
    const unit = Math.min(width * (portrait ? .302 : .235), height * (pure ? .315 : .222));
    const center = width * (portrait ? (pure ? .41 : .48) : (pure ? .49 : .66));
    const ground = height * (portrait ? (pure ? .50 : .39) : (pure ? .61 : .48));
    const yaw = (portrait ? .35 : .21) + (reduced ? 0 : .057 * Math.sin(seconds * .38) + notes * .036);
    const stage = webGL ? null : prismStageMotion(state, portrait);
    const cosine = Math.cos(yaw + (stage ? stage.yaw : 0));
    const sine = Math.sin(yaw + (stage ? stage.yaw : 0));
    const rollCos = Math.cos(stage ? stage.roll : 0);
    const rollSin = Math.sin(stage ? stage.roll : 0);
    const anchorX = center + (stage ? stage.x * unit : 0);
    const anchorY = ground - (stage ? stage.y * unit : 0);
    const project = (x, y, z) => {
      const horizontal = x * cosine - z * sine;
      const vertical = (x * sine + z * cosine) * (portrait ? .54 : .45) - y * .91;
      return [anchorX + (horizontal * rollCos + vertical * rollSin) * unit,
        anchorY + (-horizontal * rollSin + vertical * rollCos) * unit];
    };
    const horizon = ground - unit * .44;
    const {entry, pitch, azimuth, incoming} = opticsAt(state, portrait);
    const ray = tracePrism(entry, incoming, 1.512);
    const entrance = project(...entry);
    const source = project(...move(entry, incoming, -width / unit * .80));
    const exit = project(...ray.exit);

    ctx.save();
    const background = ctx.createLinearGradient(0, 0, 0, height);
    background.addColorStop(0, '#f8f9fb');
    background.addColorStop(clamp((horizon - unit * .13) / height), webGL ? '#f1f4f7' : '#e8edf1');
    background.addColorStop(clamp((horizon + unit * .12) / height), webGL ? '#e9edf1' : '#e1e7ec');
    background.addColorStop(clamp((ground + unit * .56) / height), webGL ? '#f2f4f6' : '#eef1f4');
    background.addColorStop(1, '#ffffff');
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);

    shade(ctx, [center, ground - unit * .49], unit * 2.23, unit * 1.51, '86,108,130',
      (webGL ? .11 : .16) + eclipse * .15);
    shade(ctx, [center - unit * .74, horizon - unit * .26], unit * 1.95, unit * .49, '255,255,255',
      .53 + mist * .21);
    drawCloudLight(ctx, width, height, state);
    drawCurtainBackdrop(ctx, width, height, state);
    drawStudioHaze(ctx, width, height, state);
    if (webGL && prismRig.hasLightPath) {
      const a = prismRig.sourceUv;
      const b = prismRig.entryUv;
      drawCloudEntry(ctx, width, height, [(a.x + 1) * width * .5, (1 - a.y) * height * .5],
        [(b.x + 1) * width * .5, (1 - b.y) * height * .5], state.illumination);
    } else {
      drawCloudEntry(ctx, width, height, source, entrance, state.illumination);
    }
    if (webGL) {
      // A soft boundary in the studio light continues on both sides of the refracting glass.
      const drift = reduced ? 0 : Math.sin(seconds * .23 + .8) * unit * .045 + notes * unit * .04;
      ctx.save();
      ctx.translate(center, horizon - unit * .04 + drift);
      ctx.rotate(.10);
      shade(ctx, [0, -.12 * unit], unit * 2.47, unit * .23, '255,255,254', .70);
      shade(ctx, [.21 * unit, .13 * unit], unit * 2.07, unit * .115, '102,134,161', .136 + mist * .015);
      ctx.restore();
      prismRig.texture.needsUpdate = true;
    } else {
      shade(ctx, project(.03, 0, .27), unit * .96, unit * .19, '53,66,83', .36 + eclipse * .05);
      shade(ctx, project(0, 0, .13), unit * .73, unit * .066, '47,61,76', .21);
      drawWhiteBeam(ctx, source, entrance, unit, (.39 + power * .61) * (.28 + .72 * state.illumination));
      drawAirSpectrum(ctx, project, spectrumRays(entry, pitch, azimuth, spread, pulse, state.body),
        power * (.47 + .53 * state.illumination));
      drawGlass(ctx, project, unit, .30 + power * .70, entrance, exit);
      if (state.flash) {
        const {flash} = state;
        drawWhiteBeam(ctx, project(...flash.source), project(...flash.path[0]), unit, flash.gain);
        for (let i = 1; i < flash.path.length; i++) {
          const gain = reflectionStrength(flash, i - 1);
          const start = project(...flash.path[i - 1]), end = project(...flash.path[i]);
          line(ctx, start, end, `rgba(255,255,255,${gain * .43})`, unit * .045);
          line(ctx, start, end, `rgba(255,255,255,${gain})`, unit * .016);
        }
      }
    }

    const white = ctx.createLinearGradient(0, height * .78, 0, height * .90);
    white.addColorStop(0, 'rgba(255,255,255,0)');
    white.addColorStop(1, '#fff');
    ctx.fillStyle = white;
    ctx.fillRect(0, height * .78, width, height * .22);
    ctx.restore();
    return cue;
  };

  let prismRig;
  window.__hueFXFactories['01']=function(T,scene){
    const canvas=document.getElementById('huePrismVisual');
    if(canvas&&!prismRig)prismRig=makePrismRig(T,scene,canvas);
  };
  const prefersReduced = matchMedia('(prefers-reduced-motion: reduce)');
  const glassVertex = `
    varying vec3 samplePoint;
    varying vec3 faceNormal;
    void main() {
      samplePoint = position;
      faceNormal = normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `;
  const glassFragment = `
    uniform mat4 modelViewMatrix;
    uniform mat4 projectionMatrix;
    uniform sampler2D studio;
    uniform vec3 eye;
    uniform vec3 entry;
    uniform vec3 exitPoint;
    uniform float opacity;
    uniform float energy;
    uniform float strike;
    uniform float cloudLight;
    uniform float glintSweep;
    uniform float facetFlash;
    uniform vec2 facetPath;
    uniform vec2 pixel;
    varying vec3 samplePoint;
    varying vec3 faceNormal;
    void exitPlane(vec3 p, vec3 ray, vec3 n, float plane, inout float depth, inout vec3 normal) {
      float slope = dot(n, ray);
      if (slope <= .0001) return;
      float hit = (plane - dot(n, p)) / slope;
      if (hit > .001 && hit < depth) {
        depth = hit;
        normal = normalize(n);
      }
    }
    void traceExit(vec3 p, vec3 ray, out float depth, out vec3 normal) {
      depth = 1.6;
      normal = vec3(0., 0., -1.);
      exitPlane(p, ray, vec3(1., .5798, 0.), .69, depth, normal);
      exitPlane(p, ray, vec3(-1., .5798, 0.), .69, depth, normal);
      exitPlane(p, ray, vec3(0., -1., 0.), 0., depth, normal);
      exitPlane(p, ray, vec3(0., 0., 1.), .29, depth, normal);
      exitPlane(p, ray, vec3(0., 0., -1.), .29, depth, normal);
    }
    vec2 screenPoint(vec3 p) {
      vec4 pos = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      return pos.xy / pos.w * .5 + .5;
    }
    float rayDistance(vec2 o, vec2 d, vec2 p) {
      float lengthSquared = dot(d, d);
      return length((p - o) - d * clamp(dot(p - o, d) / max(lengthSquared, .00001), 0., 1.));
    }
    float softLight(float distance) {
      return exp(-distance * distance);
    }
    void main() {
      vec3 n = normalize(faceNormal);
      vec3 view = normalize(samplePoint - eye);
      vec3 glassRay = refract(view, n, 1. / 1.515);
      float thickness;
      vec3 exitNormal;
      traceExit(samplePoint, glassRay, thickness, exitNormal);
      vec3 through = samplePoint + glassRay * thickness;
      vec3 outgoing = refract(glassRay, -exitNormal, 1.515);
      if (dot(outgoing, outgoing) < .01) {
        vec3 bounced = reflect(glassRay, exitNormal);
        through += bounced * .005;
        traceExit(through, bounced, thickness, exitNormal);
        through += bounced * thickness;
        outgoing = refract(bounced, -exitNormal, 1.515);
        if (dot(outgoing, outgoing) < .01) outgoing = bounced;
      }
      vec2 projected = screenPoint(samplePoint);
      float portrait = step(pixel.y, pixel.x);
      float lower = 1. - smoothstep(.025, .24, samplePoint.y);
      float frontBase = portrait * lower * smoothstep(.35, .90, abs(n.z));
      vec2 offset = screenPoint(through + outgoing * .63) - projected;
      // Preserve the horizontal distortion while softening the upward return from the bottom facet.
      offset *= 1.23;
      offset.y *= 1. - frontBase * .83;
      vec2 uv = clamp(projected + clamp(offset, vec2(-.15, -.10), vec2(.15, .10)), pixel, 1. - pixel);
      vec3 sceneColor = texture2D(studio, uv).rgb;
      vec3 reflection = reflect(view, n);
      float rim = pow(1. - clamp(dot(-view, n), 0., 1.), 4.2);
      float side = 1. - smoothstep(.12, .92, abs(n.z));
      float softbox = softLight((reflection.y - .48 + .26 * samplePoint.x) / .32)
        * softLight((samplePoint.y - .89 - .32 * samplePoint.x) / .40);
      float bevel = smoothstep(.04, .24, abs(n.z)) * (1. - smoothstep(.75, .99, abs(n.z)));
      float foot = exp(-max(0., samplePoint.y) * 24.);
      float edgeReflection = softLight((samplePoint.y - .71 + .86 * samplePoint.z
        + .62 * (reflection.y - .70)) * 8.6);
      float edgeWindow = softLight((samplePoint.z + .13 - .16 * reflection.x) * 4.1);
      float edgeSide = smoothstep(-.08, .08, samplePoint.x);
      float glintHeight = mix(.32 + .58 * glintSweep, .90 - .57 * glintSweep, edgeSide);
      float sweepLight = softLight((samplePoint.y - glintHeight) * 6.7) *
        mix(.36 + .41 * (1. - glintSweep), .35 + .43 * glintSweep, edgeSide);
      float footCorner = softLight((abs(samplePoint.x) - .645) * 25.) *
        softLight((samplePoint.y - .023) * 42.) * smoothstep(.10,.29,samplePoint.z);
      float polish = 1. - portrait * lower * (.66 - .22 * footCorner);
      float glint = bevel * (.17 + .30 * softbox + .18 * edgeReflection + sweepLight * .51) * polish;
      float flashHeight = mix(.27, .95, facetPath.x);
      float facetSide = mix(1. - edgeSide, edgeSide, facetPath.y);
      float flashEdge = softLight((samplePoint.y - flashHeight) * 13.) *
        softLight((samplePoint.z + .19 * reflection.x - mix(-.14,.13,facetPath.x)) * 8.3);
      float facetCatch = facetFlash * polish * (bevel * .88 + rim * .34) * flashEdge * mix(.20,1.,facetSide);
      vec3 color = mix(sceneColor, vec3(.41,.47,.54), rim * .105 + foot * (.16 - .078 * frontBase) + side * .069);
      color = mix(color, vec3(1.,.997,.986),
        clamp((softbox * (.11 + .18 * side) + edgeReflection * edgeWindow * side * .28) * polish +
          glint + footCorner * portrait * .16, 0., .89));
      vec3 facetTint = mix(vec3(.69,.87,1.), vec3(1.,.93,.77), edgeSide);
      color = mix(color, mix(facetTint, vec3(1.), flashEdge * .83), clamp(facetCatch, 0., .86));

      vec2 lead = screenPoint(entry);
      vec2 tail = screenPoint(exitPoint);
      vec2 pixelCenter = projected / pixel;
      float ink = rayDistance(lead / pixel, (tail - lead) / pixel, pixelCenter);
      float beam = softLight(ink * .68) * (.27 + energy * .29) * (.31 + .69 * cloudLight);
      vec2 farLeft = screenPoint(vec3(-.69, .015, -.29));
      vec2 nearBase = screenPoint(vec3(.31, .015, -.29));
      float rear = rayDistance(farLeft / pixel, (nearBase - farLeft) / pixel, pixelCenter);
      color = mix(color, vec3(.63,.69,.74), softLight(rear * .72) * .12 * (1. - side));
      vec2 edgeStart = screenPoint(vec3(-.66, .035, .29));
      vec2 edgeTip = screenPoint(vec3(-.014, 1.16, .29));
      float cut = rayDistance(edgeStart / pixel, (edgeTip - edgeStart) / pixel, pixelCenter);
      float ridge = smoothstep(.17, .75, samplePoint.y);
      float tip = softLight((1.19 - samplePoint.y) * 13.) * softLight(samplePoint.x * 13.);
      float coolEdge = softLight(cut * .48) * ridge * .33 + tip * .22;
      color = mix(color, vec3(.54,.64,.74), coolEdge * mix(.76,1.,portrait));
      float edgeLight = softLight(cut * .85) * softLight((samplePoint.y - .78) * 2.6);
      vec2 rightStart = screenPoint(vec3(.66, .035, .29));
      float rightCut = rayDistance(rightStart / pixel, (edgeTip - rightStart) / pixel, pixelCenter);
      float movingHighlight = softLight(min(cut, rightCut) * .71) * sweepLight;
      color = mix(color, vec3(.977,.986,1.), clamp(edgeLight * (.34 - .18 * portrait) +
        movingHighlight * .54, 0., .78));
      // A second, displaced image from the rear face, strongest at grazing angles.
      vec2 ghostUV = clamp(uv - offset * .36 + n.xy * .016, pixel, 1. - pixel);
      vec3 ghost = texture2D(studio, ghostUV).rgb;
      float seam = min(cut, rightCut);
      float boundary = softLight(seam * .24) * ridge;
      color += (ghost - sceneColor) * (.12 + .21 * side + .09 * boundary);
      vec2 shift = (n.xy + reflection.xy * .32) * (.005 + .011 * boundary);
      vec2 split = vec2(texture2D(studio,clamp(uv+shift,pixel,1.-pixel)).r,
                        texture2D(studio,clamp(uv-shift,pixel,1.-pixel)).b);
      color.rb += (split - sceneColor.rb) * (.28 * side + .65 * boundary);
      float polishLine = softLight((seam - 1.1) * 1.28) * ridge;
      color = mix(color, vec3(1.), polishLine * (.15 + .71 * sweepLight));
      float crown = smoothstep(.50,1.08,samplePoint.y);
      float inner = softLight((seam - 2.3) * .72) * (.18 + .32 * sweepLight) * ridge;
      color = mix(color, vec3(.50,.62,.74), inner + .20 * crown * softLight(seam * .58));
      color += (.08 + .16 * strike) * softLight(seam * 1.1) * ridge *
        mix(vec3(.12,.55,1.),vec3(1.,.61,.19),edgeSide);
      color = mix(color,vec3(1.),.24 * movingHighlight + .13 * inner);
      vec2 hotspot = (projected - tail) / pixel.y;
      hotspot.x *= pixel.y / pixel.x;
      float bloom = softLight(length(hotspot) * .34) * (.14 + energy * .21);
      float spark = softLight(length(hotspot) * .91) * (.18 + strike * .39);
      vec2 incoming = (projected - lead) / pixel;
      float entryGlow = softLight(length(incoming) * .44) * cloudLight * (.23 + .28 * strike);
      color = mix(color, vec3(1.,.995,.968), clamp(beam + entryGlow + (bloom + spark) * (.57 + .43 * cloudLight), 0., .95));
      gl_FragColor = vec4(color, opacity);
    }
  `;
  const shadowFragment = `
    uniform float opacity;
    varying vec3 samplePoint;
    void main() {
      vec2 p = vec2(samplePoint.x * 1.7, (samplePoint.z - .055) * 4.6);
      float contact = exp(-dot(p, p)) * .26;
      gl_FragColor = vec4(.34, .39, .45, contact * opacity);
    }
  `;
  const beamVertex = `
    attribute vec3 lightColor;
    varying vec3 color;
    varying vec2 beamUv;
    void main() {
      color = lightColor;
      beamUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `;
  const beamFragment = `
    uniform float resolve;
    uniform float opacity;
    uniform float power;
    uniform float strike;
    uniform float cloudLight;
    varying vec3 color;
    varying vec2 beamUv;
    void main() {
      float across = beamUv.y * 2. - 1.;
      float edge = abs(across);
      float white = step(.98, color.g) * step(.98, color.b);
      float core = mix(1. - smoothstep(.68, 1., edge),
        exp(-edge * edge * 12.) * (1. - smoothstep(.71, 1., edge)), white);
      float ends = mix(smoothstep(0., .035, beamUv.x) * (1. - smoothstep(.57, 1., beamUv.x)),
        smoothstep(0., .62, beamUv.x), white);
      float bright = power * (.52 + .16 * strike);
      float through = mix(.48 + .52 * cloudLight, .28 + .72 * cloudLight, white);
      vec3 light = mix(color,vec3(1.),resolve);
      float fade = mix(bright, .29 + power * .44, white);
      gl_FragColor = vec4(light, core * ends * opacity * through * fade * (1. - resolve));
    }
  `;

  const concertCues = [
    [47.83, .72], [76.26, .87], [132.88, 1], [185.70, .94]
  ];
  // Each look sets the center angles, half spreads, and relative strength of the
  // low fan, the counter-sweeping fan, and the narrow spotlight accents.
  const concertLooks = {
    pilot:     [[.06, .72, 1.04], [.16, .13, .07], [.32, 0, 0]],
    flare:     [[.10, .83, 1.11], [.36, .24, .16], [.72, .42, .15]],
    fan:       [[.19, .81, 1.16], [.46, .38, .23], [.94, .63, .39]],
    cross:     [[.38, .74, 1.12], [.50, .43, .26], [.96, .91, .61]],
    ceiling:   [[.63, 1.02, 1.22], [.36, .33, .19], [.77, .98, .66]],
    chase:     [[.10, .61, 1.04], [.34, .37, .24], [.82, .62, .48]],
    wide:      [[.12, .72, 1.16], [.46, .45, .27], [1, .98, .83]],
    pinch:     [[.07, .26, .58], [.15, .14, .10], [.38, .17, .10]],
    dark:      [[.03, .36, .65], [.13, .14, .08], [.11, 0, 0]],
    coda:      [[.13, .61, .91], [.26, .22, .14], [.51, .25, .12]],
    solo:      [[.31, .78, 1.03], [.23, .21, .14], [.35, .19, .26]],
    lift:      [[.52, .91, 1.17], [.27, .23, .18], [.51, .31, .67]],
    extinguish:[[.05, .56, .96], [.12, .15, .12], [0, 0, 0]]
  };
  const concertColors = {
    pearl: [[.22,.46,.78], [.58,.78,.89], [.79,.89,.98]],
    cool:  [[.01,.56,.88], [.18,.24,.83], [.70,.87,.99]],
    hot:   [[.10,.18,.95], [.90,.07,.49], [.52,.83,1]],
    gold:  [[.92,.38,.03], [.83,.09,.47], [1,.83,.62]],
    reentry: [[.85,.55,.17], [.96,.74,.40], [1,.87,.60]],
    full:  [[.07,.62,.83], [.86,.12,.54], [1,.76,.33]]
  };
  // Audio-time cues are seekable. Strength, motion, and color can each change on
  // a different part of the beat, without relying on the preceding frames.
  const vocalReturnBeamAt = 183.91;
  const concertScore = [
    [0, 'pilot', 'pearl', .12, 1, 1],
    [12.11, 'pilot', 'cool', .23, 1, .42],
    [43.40, 'flare', 'pearl', .40, 1, .34],
    [47.83, 'fan', 'cool', .53, 1, .34],
    [52.64, 'chase', 'cool', .44, -1, .48],
    [57.90, 'flare', 'pearl', .40, 1, .48],
    [63.16, 'pilot', 'pearl', .20, -1, .72],
    [71.88, 'pinch', 'cool', .18, 1, .56],
    [73.39, 'chase', 'cool', .71, 1, .33],
    [76.26, 'fan', 'cool', .94, 1, .32],
    [79.13, 'cross', 'cool', .90, -1, .29],
    [79.44, 'ceiling', 'cool', .92, 1, .31],
    [83.40, 'chase', 'cool', .76, -1, .44],
    [86.48, 'fan', 'cool', .83, 1, .39],
    [89.26, 'cross', 'pearl', .76, -1, .45],
    [92.23, 'coda', 'pearl', .35, 1, 1.9],
    [101.60, 'pinch', 'pearl', .40, -1, 1.15],
    [104.27, 'pinch', 'pearl', .38, -1, .95],
    [114.25, 'pinch', 'cool', .43, 1, .55],
    [119.09, 'pinch', 'pearl', .39, 1, .85],
    [127.61, 'chase', 'hot', .46, -1, .60],
    [131.60, 'fan', 'hot', .71, 1, .60],
    [132.88, 'cross', 'hot', 1, 1, .34],
    [134.97, 'chase', 'hot', .91, 1, .32],
    [137.24, 'cross', 'hot', 1, -1, .31],
    [140.74, 'ceiling', 'hot', .98, 1, .29],
    [144.88, 'wide', 'hot', .97, -1, .39],
    [147.45, 'chase', 'hot', .87, 1, .37],
    [150.63, 'cross', 'hot', .78, -1, .35],
    [152.80, 'solo', 'pearl', .55, 1, .93],
    [159.53, 'solo', 'cool', .68, -1, .76],
    [166.29, 'lift', 'pearl', .78, 1, .62],
    [170.40, 'lift', 'cool', .94, 1, .34],
    [174.22, 'lift', 'pearl', 1, -1, .27],
    [175.67, 'pinch', 'gold', .44, 1, .72],
    [178.19, 'flare', 'gold', .48, -1, .55],
    [181.25, 'pinch', 'gold', .55, 1, .42],
    [vocalReturnBeamAt, 'wide', 'reentry', .96, -1, .16],
    [184.30, 'flare', 'gold', .65, 1, .68],
    [185.70, 'wide', 'gold', 1, 1, .35],
    [188.19, 'ceiling', 'gold', .95, -1, .39],
    [191.46, 'cross', 'gold', .98, 1, .29],
    [191.79, 'ceiling', 'full', .98, -1, .33],
    [195.81, 'pinch', 'gold', .54, 1, .31],
    [196.57, 'wide', 'gold', .99, -1, .36],
    [198.65, 'fan', 'gold', .90, 1, .42],
    [201.67, 'wide', 'full', 1, -1, .40],
    [204.10, 'coda', 'gold', .52, 1, 1.6],
    [206, 'pilot', 'pearl', .23, 1, 2],
    [215.05, 'extinguish', 'pearl', 0, 1, 2.8]
  ];
  // Available rays on desktop and in portrait/mobile mode.
  const concertGroups = [[10, 7, 0], [9, 6, .076], [5, 3, .147]];

  // Entry height, depth, tilt and beat delay for the secondary projectors.
  const prismProjectors = [
    [.82, -.11, -.22, .028], [.50, .11, .25, .086],
    [.97, .10, -.38, .144], [.34, -.05, .41, .202],
    [.68, .20, .19, .255], [.56, -.19, .12, .309]
  ];
  // One path per projector: air, glass, optional internal reflection, face glints,
  // then a traveling glint sharing the selected beam's trajectory.
  const projectorForms = [1, 3, 3, 2, 2, 2];
  // Lighting transcription from the isolated guitar and the tonal ridges in the mix.
  // Track time and note length in centiseconds, accent (0–100), and MIDI pitch × 100.
  const soloNotes = [
    [15362, 10, 56, 6215, 6230, 6225], [15449, 10, 68, 5617, 5617],
    [15460, 8, 70, 5617, 5617], [15468, 9, 63, 5617, 5617],
    [15515, 49, 87, 7218, 7227, 7218, 7231, 7225, 7232],
    [15591, 10, 63, 7217, 7206, 7227],
    [15619, 46, 92, 5997, 6017, 6018, 6014, 6017, 6062, 6080, 6075],
    [15668, 13, 72, 6019, 6017, 6022], [15703, 8, 78, 6717, 6717],
    [15733, 8, 62, 5817, 5817], [15762, 22, 73, 6490, 6513, 6510, 6515],
    [15819, 15, 72, 6717, 6717, 6727], [15837, 9, 63, 6617, 6617],
    [15872, 16, 73, 7933, 7933, 7927, 7909], [15940, 9, 64, 6400, 6410, 6427],
    [15954, 10, 68, 7316, 7317, 7300], [16035, 34, 67, 6019, 6060, 6110, 6105, 6100],
    [16086, 8, 76, 7517, 7517], [16135, 16, 71, 7218, 7216],
    [16169, 10, 68, 7033, 7025, 7017], [16185, 13, 69, 7217, 7217, 7217],
    [16223, 8, 66, 6717, 6727], [16230, 13, 73, 5817, 5825, 5833],
    [16316, 10, 59, 6317, 6327], [16418, 14, 58, 6033, 6025, 6017],
    [16488, 9, 61, 5346, 5342, 5336], [16513, 20, 77, 5341, 5313, 5315],
    [16533, 12, 86, 5317, 5313, 5307], [16545, 13, 78, 5310, 5313, 5327],
    [16560, 13, 71, 5509, 5548, 5544, 5537], [16578, 14, 67, 5140, 5129, 5127],
    [16622, 16, 69, 5070, 5171, 5206, 5213], [16638, 15, 72, 5205, 5192, 5196, 5161],
    [16702, 13, 69, 6317, 6317], [16719, 18, 78, 5356, 5417, 5511, 5518, 5507],
    [16737, 10, 78, 5833, 5824, 5817], [16767, 8, 65, 6517, 6527],
    [16788, 9, 60, 6033, 6033], [16870, 20, 68, 5517, 5523, 5517],
    [16889, 9, 67, 7517, 7517], [16949, 12, 78, 6710, 6717, 6713],
    [16961, 37, 91, 6713, 6720, 6710, 6738, 6732, 6727],
    [17014, 9, 77, 6600, 6600], [17032, 10, 92, 6510, 6513, 6513],
    [17042, 27, 100, 6513, 6510, 6510, 6506, 6506],
    [17070, 10, 88, 6800, 6812, 6817], [17117, 12, 73, 6033, 6033],
    [17233, 10, 65, 5106, 5131], [17245, 19, 81, 6717, 6717, 6717],
    [17264, 20, 75, 5089, 5086, 5127, 5089], [17394, 15, 63, 6333, 6327, 6318],
    [17431, 9, 91, 5988, 5994, 6011], [17442, 20, 81, 5828, 5826, 5845, 5836],
    [17464, 17, 73, 5816, 5805, 5831], [17481, 9, 66, 5833, 5826, 5819],
  ];
  const soloPassages = [[152.8, 1], [159.53, 0], [162.71, 2], [166.29, 3],
    [169.57, 0], [170.40, 3], [174.22, 1]];
  const soloStart = soloPassages[0][0];
  const soloRowsStart = 155;
  const soloEnd = 175.55;
  const transmittingProjectors = [[1, 3], [1, 3, 4, 5]];
  const faceGlints = [119.20, 120.11, 121.01];
  const whiteBeam = [1, 1, 1];
  const mistSlots = 6;
  const soloRowLanes = 7;
  const soloPathForms = [1, 3, 6, 2];
  const vocalReturnHits = [183.80];
  const vocalReturnAirDelay = .24;
  const soloRowColors = [[.08,.52,.98], [.53,.25,.94]];
  const openingCurtainHits = [39.25, 40.52, 40.85, 42.10];
  const bridgeOpeningHits = [102.05];
  const prismReflectionCount = 4;
  // Times are media time except the three caption cues, which use the player's lyric lead.
  const lyricLead = .15;
  const reflectionCues = [
    [26.12, .49, -.15, .36, .68, .033, .83, 0],
    [40.52, .84, .23, .36, .77, .034, .86, 1],
    [43.16 - lyricLead, .52, .13, .59, .84, .055, .82, 1],
    [102.05, .61, .14, .43, .91, .041, .88, 0],
    [133.39, .79, -.12, .39, .87, .038, .89, 1],
    [170.42, .46, .12, .38, .78, .039, .87, 0],
    [175.67 - lyricLead, .43, -.20, .24, .86, .028, .80, 0],
    [178.19 - lyricLead, .76, .06, .34, 1, .039, .88, 1],
    [181.25 - lyricLead, .94, .29, .53, .94, .046, .93, 0],
    [183.80, .66, -.08, .42, 1, .034, .85, 1],
    [185.49, .54, .13, .49, .89, .035, .87, 0],
    [201.67, .70, -.11, .56, .84, .043, .85, 1]
  ].map(([at, height, tilt, length, strength, delay, falloff, side]) => {
    const entry = [-prismHalfWidth + faceSlope * height, height, .13];
    const incoming = normalize([1, tilt, .05]);
    return {at, source: move(entry, incoming, -8), path: prismReflectionPath(entry, incoming),
      length, strength, delay, falloff, side};
  });
  const sceneLightForms = [7, 7, 1, ...Array(prismReflectionCount).fill(3)];
  const facetGlintTimes = [4.14, 17.37, 43.40, 76.26, 119.20, 133.39, 156.58, 170.42, 174.31, 183.80, 196.57];
  const bundleTint = [.23,.51,.79];
  const bundleLanes = 4;
  // Guitar onset (centiseconds), accent (0–100), and pitch from the local stem.
  // Track position (centiseconds), accent (0–100), and MIDI pitch.
  const riffPicks = [
    [189,64,60],[205,56,70],[218,69,60],[250,53,70],[266,77,60],[297,62,70],
    [330,64,60],[347,63,70],[364,74,60],[396,58,70],[414,67,60],[444,69,60],
    [460,60,58],[480,59,60],[515,64,58],[541,62,60],[559,68,58],[589,64,60],
    [608,59,58],[636,65,60],[653,60,58],[683,70,60],[699,60,76],[716,65,68],
    [746,62,60],[761,68,68],[793,67,60],[807,66,68],[831,64,60],[859,70,68],
    [891,66,60],[906,64,68],[937,67,60],[970,66,68],[1000,65,60],[1018,62,68],
    [1050,62,60],[1066,63,71],[1099,60,67],[1129,55,60],[1144,64,67],[1163,63,70],
    [1194,60,70],[1225,74,70],[1241,62,72],[1274,63,70],[1305,71,60],[1322,63,70],
    [1369,58,58],[1402,69,60],[1416,60,70],[1482,64,58],[1497,68,72],[1530,68,70],
    [1546,75,72],[1578,67,70],[1610,69,60],[1626,63,70],[1642,72,72],[1673,63,70],
    [1704,68,60],[1737,74,68],[1753,67,72],[1784,76,68],[1817,68,60],[1832,63,56],
    [1863,65,60],[1880,70,68],[1911,70,60],[1927,68,68],[1960,69,60],[1994,61,56],
    [2024,66,60],[2040,71,68],[2073,67,60],[2104,76,60],[2120,74,67],[2169,59,60],
    // intro-latter, 24.10 to 42.82
    [2612,55,55], [3228,62,53], [3925,52,51], [4052,70,55], [4074,58,55], [4085,69,55],
    [4281,62,55],
    // variation-1, 42.82 to 62.00
    [4282,67,55], [4340,55,72], [4356,68,60], [4387,55,72], [4454,67,60], [4466,79,60],
    [4530,84,60], [4582,52,60], [4610,54,72], [4625,58,60], [4642,67,60], [4671,68,60],
    [4706,75,60], [4734,81,60], [4767,77,60], [4783,70,72], [4814,72,56], [4849,84,68],
    [4864,69,68], [4881,69,56], [4897,75,68], [4928,56,68], [4945,75,56], [4975,66,68],
    [4991,82,68], [5008,81,56], [5041,77,68], [5062,72,71], [5075,74,71], [5091,79,71],
    [5106,69,71], [5120,66,71], [5136,84,71], [5153,83,71], [5175,61,67], [5185,78,67],
    [5200,76,67], [5215,86,67], [5233,85,67], [5249,90,67], [5265,88,67], [5280,84,67],
    [5295,66,67], [5319,70,72], [5328,66,72], [5342,58,72], [5359,70,72], [5374,87,60],
    [5407,78,72], [5424,54,72], [5438,85,60], [5471,87,60], [5487,81,72], [5503,84,60],
    [5535,82,60], [5550,73,72], [5566,82,60], [5597,85,60], [5614,75,72], [5630,77,60],
    [5662,66,72], [5692,86,60], [5723,83,60], [5745,87,60], [5772,85,60], [5804,74,72],
    [5825,58,68], [5837,77,68], [5853,74,68], [5870,75,68], [5885,81,68], [5900,85,68],
    [5917,65,68], [5947,59,68], [5980,79,68], [5996,83,68], [6011,80,68], [6028,84,68],
    [6044,80,68], [6059,75,68], [6078,77,71], [6092,74,71], [6107,68,71], [6139,58,71],
    [6156,66,71], [6173,64,59],
    // riff-2, 62.00 to 72.70
    [6203,80,67], [6218,71,67], [6235,87,67], [6251,89,67], [6267,80,67], [6283,77,67],
    [6314,62,60], [6331,75,58], [6361,72,60], [6394,62,60], [6409,79,60], [6450,70,60],
    [6480,74,58], [6508,70,60], [6539,65,60], [6570,77,60], [6587,60,70], [6604,59,60],
    [6653,66,72], [6669,60,60], [6698,61,72], [6716,69,60], [6751,66,72], [6763,57,60],
    [6811,71,60], [6857,53,72], [6874,73,60], [6889,69,68], [6905,65,60], [6936,68,68],
    [6954,62,60], [6984,67,68], [7003,69,60], [7033,61,68], [7055,61,72], [7065,70,60],
    [7096,53,56], [7117,57,71], [7128,69,60], [7164,57,59], [7178,71,60], [7195,73,71],
    [7211,62,60], [7227,67,67],
    // variation-2, 104.27 to 124.00
    [10450,71,72], [10467,68,72], [10481,84,60], [10513,62,60], [10544,64,60], [10578,83,60],
    [10594,88,72], [10610,74,72], [10653,62,60], [10665,88,60], [10721,64,72], [10753,71,60],
    [10768,65,72], [10805,86,60], [10832,75,60], [10847,72,72], [10863,85,60], [10895,77,60],
    [10910,69,72], [10934,60,68], [10944,87,68], [10960,70,68], [10977,86,68], [10992,62,68],
    [11026,87,68], [11041,71,68], [11056,75,68], [11072,71,68], [11089,67,68], [11103,80,68],
    [11121,80,56], [11136,83,68], [11152,84,68], [11169,75,68], [11189,66,71], [11199,71,71],
    [11215,71,71], [11232,64,71], [11248,72,71], [11264,70,71], [11280,71,71], [11303,70,67],
    [11313,70,67], [11344,62,67], [11359,70,67], [11376,75,67], [11392,87,67], [11407,75,67],
    [11423,78,67], [11443,71,72], [11456,60,72], [11471,74,72], [11487,74,72], [11502,75,60],
    [11533,65,60], [11564,90,60], [11598,88,60], [11613,88,72], [11629,75,60], [11659,57,72],
    [11677,87,72], [11691,72,72], [11712,81,60], [11742,81,72], [11758,67,72], [11773,69,72],
    [11789,72,72], [11818,74,60], [11851,78,72], [11867,83,72], [11884,85,60], [11915,58,60],
    [11931,81,72], [11954,58,68], [11964,77,68], [11980,79,68], [11997,82,68], [12012,86,68],
    [12029,79,68], [12046,69,68], [12076,90,68], [12091,73,68], [12108,81,68], [12124,78,68],
    [12140,82,68], [12155,88,68], [12169,86,68], [12187,76,68], [12206,78,71], [12220,70,59],
    [12252,75,71], [12264,65,71], [12283,72,71], [12297,69,71], [12318,58,59], [12346,91,67],
    [12363,80,67], [12379,86,67], [12395,93,67],
    // riff-3, 124.00 to 134.10
    [12411,73,67], [12430,78,67], [12446,56,60], [12465,77,58], [12475,57,72], [12490,66,60],
    [12513,67,58], [12522,82,60], [12554,61,58], [12575,63,72], [12586,75,60], [12619,71,60],
    [12652,56,58], [12683,61,60], [12719,67,58], [12747,62,60], [12782,64,72], [12811,56,70],
    [12827,56,72], [12844,75,60], [12860,58,70], [12892,55,60], [12924,66,72], [12940,71,60],
    [12971,69,56], [12987,69,72], [13002,62,60], [13036,69,60], [13052,80,60], [13088,78,60],
    [13112,65,68], [13131,69,60], [13162,61,56], [13194,79,60], [13226,74,56], [13257,72,60],
    [13272,66,68], [13322,55,59], [13351,69,67], [13385,53,60],
    // riff-4, 206.00 to 215.05
    [20614,57,60], [20660,75,60], [20710,69,60], [20757,78,60], [20792,54,60], [20805,78,60],
    [20854,80,60], [20886,54,70], [20916,66,60], [20939,64,58], [20965,66,60], [20998,54,72],
    [21013,75,60], [21046,68,60], [21062,78,60], [21109,82,60], [21159,59,60], [21174,70,60],
    [21189,65,68], [21205,72,60], [21235,69,68], [21253,58,72], [21269,76,60], [21284,72,68],
    [21300,61,60], [21320,73,60], [21333,70,68], [21354,74,60], [21381,66,60], [21396,66,68],
    [21412,56,71], [21427,73,60], [21461,53,59], [21476,69,60],
  ];
  const riffSections = [
    [1.89, 22.00, 'motif'], [22.00, 42.82, 'opening'],
    [42.82, 62.00, 'echo'], [62.00, 72.70, 'motif'],
    [104.27, 124.00, 'answer'], [124.00, 134.10, 'motif'], [206.00, 215.05, 'motif']
  ];
  const riffProjectors = [1, 3];
  const bridgeAngle = .19;
  const pluckAngles = [.16, .43, .27, .58, .21, .50, .32];
  // Each phrase has its own spacing and color while the projector exits stay fixed.
  const riffLooks = {
    motif: {spread: 1, low: [.29,.55,.87], high: [.49,.71,.93], base: .14},
    opening: {spread: .90, low: [.35,.62,.91], high: [.58,.72,.93], base: .12},
    echo: {spread: 1.65, low: [.09,.62,.82], high: [.55,.37,.87], base: .20},
    answer: {spread: .76, low: [.35,.53,.90], high: [.86,.43,.58], base: .18}
  };
  const vocalPhrases = [
    [175.55, 178.40, 1, .80], [178.40, 181.25, -1, .10], [181.25, 183.80, 1, .46]
  ];
  const voiceEnvelope = '__tURhklx___-tgVdouspx-oTKaopr____vldbfosmhcO8AXu-tnrra000000LUTM401w___';
  const studioMistCues = [
    [2.10, 1.36, 3.55, 3.20, .66], [6.94, 1.15, 9.40, 4.30, .82],
    [22.90, 2.10, 11.4, 5.15, .69], [42.90, 1.22, 9.50, 5.45, .86],
    [71.80, 1.52, 14.3, 7.40, .96], [99.02, 1.22, 3.65, 3.30, .56],
    [104.27, 1.65, 8.80, 3.2, .68], [119.20, 1.34, 8.90, 5.10, .77],
    [131.95, 1.20, 15.4, 8.20, 1], [153.98, 2.25, 7.10, 4.25, .66],
    [168.95, 1.55, 3.40, 2.90, .89], [173.45, .80, 1.65, 3.30, 1],
    [184.35, 1.65, 14.2, 7.15, 1]
  ];

  function riffLightAt(time, reduced) {
    const section = riffSections.find(([start, end]) => time >= start && time < end);
    if (!section) return null;
    const [start, end, phrase] = section;
    const look = riffLooks[phrase];
    const nextSection = riffSections.some(([nextStart]) => nextStart === end);
    const linkedStart = riffSections.some(([, previousEnd]) => previousEnd === start);
    const blend = (linkedStart ? 1 : soften((time - start) / .24)) *
      (nextSection ? 1 : 1 - soften((time - end + (end === 134.10 ? 1.56 : .43)) / (end === 134.10 ? 1.56 : .43)));
    const noteIndex = lastHitAt(riffPicks, time);
    const [at, strength, pitch] = riffPicks[Math.max(0, noteIndex)];
    const age = time - at / 100;
    const localNote = at / 100 >= start - .12 && age >= 0 && age < .58;
    const attack = localNote ? strength / 100 * soften(age / .046) * (1 - soften((age - .073) / .25)) : 0;
    const previousPitch = noteIndex > 0 && (at - riffPicks[noteIndex - 1][0]) < 55
      ? riffPicks[noteIndex - 1][2] : pitch;
    const high = audioCurveAt(HUE_MORE_BANDS[3], time);
    const height = localNote ? clamp((mix(previousPitch, pitch, soften(age / .15)) - 52) / 26) : high;
    const pulse = reduced ? 0 : concertBeat(time, 0).accent;
    const note = reduced ? .12 : attack;
    // Keep the current and previous notes in separate lanes so the older ray can fade on its own angle.
    const lanes = riffProjectors.map((_, lane) => {
      const index = noteIndex - ((noteIndex + 2 - lane) % 2);
      const picked = riffPicks[Math.max(0, index)];
      const elapsed = time - picked[0] / 100;
      const position = index < 0 ? lane : index % pluckAngles.length;
      const pitchLift = clamp((picked[2] - 54) / 25) * .029;
      const spread = (pluckAngles[position] - .31) * look.spread;
      let angle = .31 + spread + pitchLift;
      if (phrase === 'opening') angle = (lane === 0 ? .15 : .55) + spread * .51;
      if (phrase === 'echo') angle = (lane === 0 ? .17 : .57) + spread * .80;
      if (phrase === 'answer') angle = (lane === 0 ? .13 : .67) + spread * .56;
      const delay = phrase === 'echo' && lane === 1 ? .16 : 0;
      const onset = elapsed - delay;
      const hit = index >= 0 && picked[0] / 100 >= start - .32 && onset >= 0 && !reduced ?
        picked[1] / 100 * soften(onset / .044) * (1 - soften((onset - .068) / .27)) : 0;
      const highAccent = phrase === 'answer' && lane === 1 ? soften((picked[2] - 62) / 8) : 1;
      const backlight = lane === 1 ?
        (phrase === 'opening' ? pulse * .23 : phrase === 'answer' ? pulse * highAccent * .17 : 0) : 0;
      return {angle: reduced ? (lane === 0 ? .22 : .39) : angle, hit: hit * highAccent + backlight,
        base: lane === 1 && phrase === 'answer' ? look.base * .45 : look.base,
        tint: lane === 0 ? look.low : look.high};
    });
    return {blend, phrase, level: blend * (.23 + .65 * note + .25 * pulse + .13 * high),
      height, lanes};
  }

  function prismFlashAt(time, reduced) {
    const cue = reflectionCues.find(({at, length}) => time >= at && time < at + length);
    if (!cue) return null;
    const age = time - cue.at;
    const gain = soften(age / .034) * (1 - soften((age - .034) / (cue.length - .034)));
    return {source: cue.source, path: cue.path, age, side: cue.side, progress: clamp(age / cue.length),
      delay: reduced ? 0 : cue.delay, falloff: cue.falloff, gain: gain * cue.strength * (reduced ? .25 : 1)};
  }

  function reflectionStrength(flash, bounce) {
    const age = flash.age - bounce * flash.delay;
    return flash.gain * Math.pow(flash.falloff, bounce) * soften(age / .026);
  }

  function voiceLightAt(time, reduced) {
    const phrase = vocalPhrases.find(([start, end]) => time >= start && time < end);
    if (!phrase) return null;
    const [start, end, direction, warmth] = phrase;
    const blend = soften((time - 175.55) / .37) * (1 - soften((time - 183.24) / .56));
    const phase = soften((time - start) / (end - start));
    const sample = clamp((time - 175.55) / (.12 * (voiceEnvelope.length - 1))) * (voiceEnvelope.length - 1);
    const index = Math.floor(sample);
    const voice = mix(HUE_MORE_ENVELOPE_LEVELS.indexOf(voiceEnvelope[index]),
      HUE_MORE_ENVELOPE_LEVELS.indexOf(voiceEnvelope[Math.min(index + 1, voiceEnvelope.length - 1)]), sample - index) / 63;
    const phraseWeight = Math.sin(phase * Math.PI);
    return {blend, warmth, pan: reduced ? 0 : direction * phraseWeight * (.03 + .12 * voice),
      glow: blend * (.23 + (reduced ? .22 : voice * .56)) * phraseWeight};
  }

  function studioMistAt(time) {
    let density = 0;
    for (const [at, rise, hold, tail, gain] of studioMistCues) {
      const age = time - at;
      if (age >= 0 && age < rise + hold + tail) {
        density = Math.max(density, gain * soften(age / rise) * (1 - soften((age - rise - hold) / tail)));
      }
    }
    return density;
  }

  const bundleCues = [
    [4.14, 1, [.16, .26, .36]], [7.16, 3, [.32, .55, .43]],
    [12.25, 3, [.18, .35, .52]], [17.37, 3, [.40, .60, .48]],
    [21.20, 3, [.48, .62, .40]], [48.50, 1, [.30, .66, .92, .72]],
    [76.26, 3, [.21, .49, .74, .58]],
    [79.44, 1, [.25, .56, .91, .65]],
    [86.48, 3, [.72, .41, .23, .55]],
    [133.39, 3, [.27, .74, 1.18, .83, .47]],
    [136.09, 1, [.19, .43, .82, .64]],
    [140.74, 1, [1.07, .67, .32, .74]],
    [144.88, 3, [.41, .77, 1.05, .69]], [149.18, 1, [.23, .51, .82]],
    [167.19, 3, [.32, .62, .92, .74]],
    [170.42, 3, [.32, .63, .99, 1.30, 1.04]],
    [174.31, 1, [1.20, .85, .52, .24]],
    [vocalReturnBeamAt, 1, [.29, .52, .79, .95, .67, .35]],
    [185.70, 3, [.15, .55, 1.07, .69, .35]],
    [191.79, 1, [.99, .68, .38, .63]],
    [196.57, 3, [.27, .71, 1.10, .83]], [198.06, 1, [.43, .73, .99, .64]],
    [201.67, 3, [.25, .56, .88, .68]]
  ];

  function readSoloLight(time, reduced) {
    const t = time * 100;
    let index = soloNotes.length - 1;
    while (index >= 0 && soloNotes[index][0] > t) index--;
    const opening = soften((time - 169.61) / .69) * (1 - .56 * soften((time - 171.30) / .80));
    const finale = soften((time - 173.94) / .40) * (1 - soften((time - 174.58) / 1.09));
    const lift = Math.max(opening * (1 - soften((time - 174.58) / 1.09)), finale);
    if (index < 0) return {attack: 0, body: 0, travel: .24, aim: 0, lift};
    const [at, length, strength, ...curve] = soloNotes[index];
    const age = t - at;
    const duration = Math.max(1, length);
    const progress = clamp(age / duration);
    const gain = strength / 100;
    const attack = gain * soften(age / 2.6) * (1 - soften((age - 3.4) / 10));
    const body = gain * soften(age / 5) * (1 - soften((age - duration + 4) / 13));
    const sample = progress * (curve.length - 1);
    const lower = Math.floor(sample);
    const pitch = mix(curve[lower], curve[Math.min(lower + 1, curve.length - 1)], sample - lower) / 100;
    const relative = pitch - curve[0] / 100;
    // Pitch controls position. A held pitch stays put after the pick attack.
    const travel = clamp(.15 + (pitch - 54) * .021 + relative * .085 +
      .12 * soften(age / 14));
    return {attack: attack * (reduced ? .2 : 1), body: body * (reduced ? .45 : 1),
      travel: reduced ? .51 : travel, aim: reduced ? 0 : clamp(.5 + relative * .16) - .5, lift};
  }

  function concertBeat(time, delay) {
    const localTime = Math.max(0, time - delay);
    const index = lastHitAt(HUE_MORE_BASS_EVENTS, localTime);
    if (index < 0) return {index: 0, phase: 0, accent: 0};
    const [at, strength] = HUE_MORE_BASS_EVENTS[index];
    const next = HUE_MORE_BASS_EVENTS[index + 1];
    const duration = next ? Math.max(.24, Math.min(.70, (next[0] - at) / 100)) : .50;
    const age = localTime - at / 100;
    const phase = clamp(age / duration);
    const accent = strength / 100 * soften(age / .055) * (1 - soften((age - .055) / .24));
    return {index, phase, accent};
  }

  function rainbowChorusAngle(time, reduced) {
    if (reduced) return 0;
    const cue = concertCues.find(([at]) => time >= at && time < at + 1.30);
    if (!cue) return 0;
    const age = time - cue[0];
    const turn = soften(age / .23) * (1 - soften((age - .28) / .74));
    return (cue[0] === 185.70 ? -.17 : .35) * cue[1] * turn;
  }

  const concertVertex = `
    attribute vec3 tint;
    attribute float light;
    attribute vec2 profile;
    attribute float form;
    varying vec2 beamUv;
    varying vec3 beamTint;
    varying float beamLight;
    varying vec2 beamProfile;
    varying float beamForm;
    varying vec2 beamScreen;
    void main() {
      beamUv = uv;
      beamTint = tint;
      beamLight = light;
      beamProfile = profile;
      beamForm = form;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
      beamScreen = gl_Position.xy / gl_Position.w;
    }
  `;

  const concertFragment = `
    // Pulse age and velocity are read from the score, so seeks stay deterministic.
    uniform vec2 impulse;
    float packet(float delay) {
      float age = impulse.x - delay;
      return impulse.y * smoothstep(-.012,.023,age) * (1. - smoothstep(.03,.18,age));
    }
    float fleck(vec2 q) {
      vec2 cell = floor(q);
      float key = fract(dot(cell,vec2(.75487767,.56984029)));
      vec2 p = fract(q) - .5 - .29 * sin(cell.yx * 4.3 + key * 32.);
      float r = dot(p,p);
      return smoothstep(.84,.97,key) * (1. - smoothstep(.0001,.0024,r));
    }
    uniform float opacity;
    uniform float clock;
    uniform float chorus;
    varying vec2 beamUv;
    varying vec3 beamTint;
    varying float beamLight;
    varying vec2 beamProfile;
    varying float beamForm;
    varying vec2 beamScreen;
    void main() {
      float x = beamUv.x;
      float y = beamUv.y * 2. - 1.;
      float focus = beamProfile.x;
      if (beamForm > 6.5) {
        float spread = mix(.10, 1., smoothstep(0., .75, x));
        float crossSection = y / spread;
        float edge = exp(-crossSection * crossSection * 4.4) * (1. - smoothstep(.64, 1., abs(crossSection)));
        float ripple = .91 + .09 * sin(x * 21. + clock * .9 + crossSection * 3.8 + focus * 7.);
        float reach = smoothstep(0., .12, x) * (1. - smoothstep(.62, 1., x));
        float spine = exp(-crossSection * crossSection * 19.);
        gl_FragColor = vec4(mix(beamTint, vec3(1.), .73 * spine),
          opacity * beamLight * edge * reach * ripple);
        return;
      }
      // Both the fan and solo rows exit through the same optical profile.
      bool row = beamForm > 5.5;
      if (!row && beamForm > 4.5) {
        float layer = focus;
        vec2 air = beamScreen + vec2(clock * .036, -clock * .023);
        float sweep = dot(air, vec2(9.3, 3.2));
        float streak = sin(sweep + .74 * sin(dot(air, vec2(11., -6.))));
        float drift = .50 + .22 * sin(clock * .61 + layer * 8.);
        float pocket = (x - drift) * 4.1;
        float breath = smoothstep(.37, .88, .59 + .38 * streak) * exp(-pocket * pocket);
        float width = mix(16., 5.8, breath);
        float feather = exp(-y*y * width) * (1. - smoothstep(.43, 1., abs(y)));
        float length = smoothstep(.04, .29, x) * (1. - smoothstep(.69, 1., x));
        float front = smoothstep(-.48, -.12, beamScreen.y);
        float mote = fleck(gl_FragCoord.xy / 38. + clock * vec2(.19,-.32)) *
          smoothstep(.22,.73,beamLight) * smoothstep(.07,.46,breath) * step(.01,clock);
        float alpha = opacity * beamLight * (.09 + .64 * breath + .81 * mote) * feather * length * front;
        vec3 scatter = mix(vec3(.91,.93,.95), beamTint, .40 + .16 * layer);
        gl_FragColor = vec4(mix(scatter,vec3(1.),mote), alpha);
        return;
      }
      if (!row && beamForm > 2.5) {
        float core = exp(-y*y*17.);
        float haze = exp(-y*y*4.9);
        float edge = 1. - smoothstep(.59,1.,abs(y));
        float endFade = .67 + .33 * sin(x * 3.14159);
        float travel = (x - focus) * 6.;
        float pass = packet(.025 + x * .025);
        float crest = exp(-travel * travel);
        vec3 hue = mix(vec3(.68,.76,.86), beamTint, smoothstep(.07,.76,core));
        gl_FragColor = vec4(hue, min(.97, opacity * beamLight * edge * endFade * (1. + .78 * pass) *
          ((.25 + .17 * crest) * haze + (.74 + .28 * crest) * core)));
        return;
      }
      if (!row && beamForm > 1.5) {
        vec2 p = beamUv * 2. - 1.;
        float d = dot(p, p);
        float edge = 1. - smoothstep(.40, 1., d);
        float mist = .40 * exp(-3.7 * d);
        float core = exp(-24. * d);
        float glint = exp(-5. * p.x * p.x - 78. * p.y * p.y) *
          (1. - smoothstep(.4, 1., abs(p.x)));
        vec3 hue = mix(beamTint, vec3(1.,.99,.96), .85 * core);
        gl_FragColor = vec4(hue, opacity * beamLight * edge * (1. + .66 * packet(.05)) * (mist + .64 * core + .23 * glint));
        return;
      }
      if (!row && beamForm > .5) {
        float ray = exp(-y*y*18.);
        float mist = exp(-y*y*4.5);
        float edge = 1. - smoothstep(.55,1.,abs(y));
        float reach = smoothstep(0.,.37,x) * (1. + packet(x * .025) * .75);
        vec3 hue = mix(vec3(.63,.72,.82), beamTint, smoothstep(.02,.84,ray));
        gl_FragColor = vec4(hue, min(.98, opacity * beamLight * edge * reach * (.38 * mist + .88 * ray)));
        return;
      }
      float phase = beamProfile.y;
      float softWidth = 1. + min(2., fwidth(y) * 1.2);
      float cloudCenter = .46 + .23 * sin(clock*.74 + phase);
      float pocket = (x - cloudCenter) * 4.6;
      vec2 air = beamScreen * vec2(6.7,5.2) + clock * vec2(.24,-.17);
      float density = smoothstep(-.83,.92,sin(air.x + .7 * sin(air.y)) * .65 +
        .53 * sin(air.y * 1.7 + air.x * .57));
      float cloud = .51 * exp(-pocket * pocket) + .49 * density;
      float wave = packet(.070 + .098 * x);
      float afterglow = packet(.165 + .085 * x);
      float edge = 1. - smoothstep(.47, 1., abs(y));
      float core = exp(-y*y * 23. / softWidth) / sqrt(softWidth);
      float haze = exp(-y*y * (5.7 - 1.6 * cloud));
      float endStart = row ? .66 + .13 * focus : .45 + .28 * chorus;
      float taper = (.42 + .58 * smoothstep(0., .016, x)) * (1. - smoothstep(endStart, 1., x));
      float body = .64 + .31 * cloud + .13 * (1. - x);
      float coreGain = row ? 1.42 + .40 * focus : 1.08 + chorus * (.43 + .38 * focus);
      coreGain *= 1. + .55 * wave - .19 * packet(.01) * smoothstep(.08,.6,x);
      float root = 1. - smoothstep(.018,.105,x);
      float alpha = beamLight * opacity * edge * taper * (body + .54 * root) *
        ((.16 + (.30 + .14 * afterglow + .04 * chorus) * cloud) * haze + (.55 + .40 * focus) * core * coreGain);
      float dispersion = smoothstep(.014, max(.13, min(.23, 17. * fwidth(x))), x);
      float tint = mix(.68, .96, focus) + .12 * chorus * (1. - focus);
      float luma = dot(beamTint, vec3(.2126, .7152, .0722));
      vec3 spectrum = clamp(mix(vec3(luma), beamTint, 1. + (.22 + .13 * focus) * chorus), 0., 1.);
      vec3 light = mix(vec3(.72,.78,.87), spectrum, row ? .96 : tint) + (.075 - .035 * chorus) * core;
      light = mix(light,vec3(1.),(.16 * wave + .09 * density) * core);
      if (beamForm >= 0.) light = mix(light, vec3(.995,.997,1.), smoothstep(215.,217.2,clock));
      gl_FragColor = vec4(mix(vec3(1.,.996,.978), light, dispersion), min(alpha, row ? .87 : .92));
    }
  `;

  function makeConcertRig(THREE, parent, opacity) {
    const fanVertices = concertGroups.reduce((total, group) => total + group[0], 0) * 6;
    const bundleVertex = fanVertices + 6 + prismProjectors.length * projectorForms.length * 6;
    const mistVertex = bundleVertex + bundleLanes * 6;
    const noteVertex = mistVertex + mistSlots * 6;
    const sceneVertex = noteVertex + 2 * soloRowLanes * soloPathForms.length * 6;
    const count = sceneVertex + sceneLightForms.length * 6;
    const geometry = new THREE.BufferGeometry();
    const pos = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const light = new THREE.BufferAttribute(new Float32Array(count), 1).setUsage(THREE.DynamicDrawUsage);
    const profile = new THREE.BufferAttribute(new Float32Array(count * 2), 2).setUsage(THREE.DynamicDrawUsage);
    const tint = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    const corners = [[0,0], [1,0], [1,1], [0,0], [1,1], [0,1]];
    const form = new THREE.BufferAttribute(new Float32Array(count), 1);
    for (let i = 0; i < count; i++) {
      uv.setXY(i, ...corners[i % 6]);
      form.setX(i, i < fanVertices ? 0 : i < fanVertices + 6 ? 3 : i >= sceneVertex ? sceneLightForms[(i - sceneVertex) / 6 | 0] : i >= noteVertex ? soloPathForms[Math.floor((i - noteVertex) / 6) % soloPathForms.length] : i >= mistVertex ? 5 : i >= bundleVertex ? -1 :
        projectorForms[Math.floor((i - fanVertices - 6) / 6) % projectorForms.length]);
    }
    geometry.setAttribute('form', form);
    geometry.setAttribute('position', pos);
    geometry.setAttribute('light', light);
    geometry.setAttribute('profile', profile);
    geometry.setAttribute('tint', tint);
    geometry.setAttribute('uv', uv);
    const clock = {value: 0};
    const chorus = {value: 0};
    const impulse = {value: new THREE.Vector2()};
    const material = new THREE.ShaderMaterial({
      vertexShader: concertVertex, fragmentShader: concertFragment,
      uniforms: {opacity, clock, chorus, impulse}, extensions: {derivatives: true}, transparent: true,
      side: THREE.DoubleSide, depthWrite: false
    });
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = 'hue-more-concert-lights';
    mesh.renderOrder = -1;
    mesh.frustumCulled = false;
    mesh.visible = false;
    parent.add(mesh);
    return {mesh, pos, light, profile, tint, clock, chorus, impulse, corners,
      source: new THREE.Vector3(), temp: new THREE.Vector3(), inverse: new THREE.Matrix4(),
      origin: new THREE.Vector3(), entry: new THREE.Vector3(), exit: new THREE.Vector3(),
      bounce: new THREE.Vector3(), fanVertices, bundleVertex, mistVertex, noteVertex, sceneVertex,
      soloPaths: [0, 1].map(row => Array.from({length: soloRowLanes}, (_, lane) => {
        const height = .30 + lane * .078 + row * .14;
        const z = .21 - row * .10;
        const entryY = height + .14 - row * .042;
        const entry = [-prismHalfWidth + faceSlope * (entryY - .015), entryY, z - .051];
        const exit = [prismHalfWidth - faceSlope * (height - .015), height, z];
        // The camera projects fixed points on the two glass faces for each path.
        const incidence = normalize([1, -.14 - row * .20, .065]);
        return {outside: move(entry, incidence, -7), entry, exit};
      })),
      emitters: prismProjectors.map(() => ({
        point: new THREE.Vector3(),
        end: new THREE.Vector2(), rgb: [0, 0, 0],
        strength: 0, transmitted: false, visibleBeam: 0, phase: 0
      }))
    };
  }

  function writeProjectorQuad(rig, offset, ax, ay, bx, by, z, widthX, widthY, strength, rgb, crest = 0, phase = 0, neck = 1) {
    for (const [along, across] of rig.corners) {
      const edge = (across * 2 - 1) * (along ? 1 : neck);
      rig.temp.set(mix(ax, bx, along) + edge * widthX, mix(ay, by, along) + edge * widthY, z)
        .applyMatrix4(rig.inverse);
      rig.pos.setXYZ(offset, rig.temp.x, rig.temp.y, rig.temp.z);
      rig.tint.setXYZ(offset, rgb[0], rgb[1], rgb[2]);
      rig.profile.setXY(offset, crest, phase);
      rig.light.setX(offset++, strength);
    }
  }

  function projectPrismPoint(rig, camera, xyz, vector) {
    vector.fromArray(xyz);
    rig.prism.localToWorld(vector).project(camera);
    return vector;
  }

  function writePath(concert, offset, from, to, depth, aspect, width, power, rgb, crest) {
    const dx = (to.x - from.x) * aspect;
    const dy = to.y - from.y;
    const length = Math.max(.001, Math.hypot(dx, dy));
    writeProjectorQuad(concert, offset, from.x, from.y, to.x, to.y, depth,
      -dy / length * width / aspect, dx / length * width, power, rgb, crest);
  }

  function writeGlint(concert, offset, x, y, aspect, size, power, rgb) {
    writeProjectorQuad(concert, offset, x - size / aspect, y, x + size / aspect, y,
      concert.source.z, 0, size * .78, power, rgb);
  }

  function updateProjectors(rig, camera, state, compact, level, presence, colors, solo, note, intro) {
    const concert = rig.concert;
    const aspect = camera.aspect || 1;
    const front = concert.source.z;
    const time = state.seconds;
    const soloPulse = note ? note.attack : 0;
    const glide = note ? note.travel : 0;
    const lyricFlash = state.reduced ? 0 : accentAt(faceGlints, time, 0, .10, .32);
    const primary = projectPrismPoint(rig, camera, rig.primaryEntry, concert.entry);
    writePath(concert, concert.fanVertices, primary, concert.source, front, aspect, .012,
      presence * (.18 + state.power * .66 + soloPulse * .15), whiteBeam, solo ? glide : state.pulse);

    const limit = compact ? 4 : prismProjectors.length;
    const energy = soften((level - .25) / .64);
    let offset = concert.fanVertices + 6;
    for (const [index, [height, depth, tilt, delay]] of prismProjectors.entries()) {
      const emitter = concert.emitters[index];
      emitter.visibleBeam = 0;
      emitter.transmitted = false;
      emitter.strength = 0;
      const entryCue = index === 1 && time < 44.7 ? accentAt([43.40], time, 0, .30, 1.15) * .30 : 0;
      const lead = solo && index === solo[0];
      const select = solo ? (lead ? 1 : index === solo[1] ? Math.max(.10, solo[2]) : .12 + note.lift * .11) : 1;
      const riffLane = riffProjectors.indexOf(index);
      const guitar = riffLane < 0 ? 0 : (intro ? intro.level *
        mix(.55, 1.02, riffLane === 1 ? intro.height : 1 - intro.height) : 0) +
        (riffLane === 0 ? state.bridge * .57 : state.bridge * soften((time - 101.60) / 2.20) * .43);
      const levelHere = energy * select + entryCue + guitar + (index === 0 ? lyricFlash * .23 : 0);
      if (index >= limit || levelHere < .012) {
        for (let i = 0; i < projectorForms.length * 6; i++) concert.light.setX(offset++, 0);
        continue;
      }
      const beat = concertBeat(time, delay);
      const movement = riffLane < 0 ? 1 : 1 - Math.max(intro ? intro.blend : 0, state.bridge);
      const wave = state.reduced ? 0 : movement * (beat.index % 2 ? 1 : -1) * Math.sin(Math.PI * beat.phase);
      const entryY = height + .043 * wave + state.notes * .018 * movement;
      const entry = [-prismHalfWidth + faceSlope * entryY, entryY, depth];
      const direction = normalize([1, tilt + .044 * wave, .08 - depth * .30]);
      const ray = tracePrism(entry, direction, 1.512);
      const from = projectPrismPoint(rig, camera, move(entry, direction, -8), concert.origin);
      const hit = projectPrismPoint(rig, camera, entry, concert.entry);
      const out = projectPrismPoint(rig, camera, ray.exit, emitter.point);
      const bounce = projectPrismPoint(rig, camera,
        ray.outgoing ? ray.exit : prismBounce(ray.exit, ray.inside), concert.bounce);

      const group = index % concertGroups.length;
      const rgb = colors[group];
      const pulse = state.reduced ? 0 : solo ? soloPulse : intro ? intro.level : beat.accent;
      const amount = levelHere * (lyricFlash > 0 ? Math.max(presence, .54 * lyricFlash) : presence) *
        (.49 + .43 * pulse + (lead ? .30 * note.body : .08 * (note ? note.lift : 0)));
      const dot = .008 + .0015 * pulse;
      const internal = amount * (solo ? 1.35 : .85);
      emitter.transmitted = Boolean(ray.outgoing);
      emitter.phase = beat.phase;
      emitter.strength = amount;
      emitter.rgb = rgb;
      writePath(concert, offset, from, hit, front, aspect, .009, amount, whiteBeam);
      writePath(concert, offset + 6, hit, out, front, aspect, .014, internal, whiteBeam, solo ? glide : beat.phase);
      writePath(concert, offset + 12, out, bounce, front, aspect, .011,
        ray.outgoing ? 0 : internal * (solo ? .88 : .60), whiteBeam, solo ? glide : beat.phase);
      writeGlint(concert, offset + 18, hit.x, hit.y, aspect, dot, amount * .86, whiteBeam);
      writeGlint(concert, offset + 24, out.x, out.y, aspect, dot * 1.15, amount * 1.16, rgb);
      offset += 36;
    }
  }

  function writeMist(concert, slot, x, y, dx, dy, aspect, width, strength, rgb, layer) {
    const length = Math.max(.001, Math.hypot(dx * aspect, dy));
    writeProjectorQuad(concert, concert.mistVertex + slot * 6, x, y, x + dx, y + dy,
      concert.source.z, -dy / length * width / aspect, dx * aspect / length * width, strength, rgb, layer);
  }

  function writeInletMist(rig, camera, state, aspect, presence, wash) {
    const concert = rig.concert;
    const from = concert.origin.fromBufferAttribute(rig.positions, 0)
      .lerp(concert.temp.fromBufferAttribute(rig.positions, 5), .5);
    const hit = concert.entry.fromBufferAttribute(rig.positions, 1)
      .lerp(concert.temp.fromBufferAttribute(rig.positions, 2), .5);
    rig.prism.localToWorld(from).project(camera);
    rig.prism.localToWorld(hit).project(camera);
    const dx = hit.x - from.x;
    const dy = hit.y - from.y;
    const reach = Math.min(1, .62 / Math.max(.08, Math.hypot(dx * aspect, dy)));
    const air = presence * state.power * (.19 + .25 * wash);
    writeMist(concert, 0, hit.x - dx * reach, hit.y - dy * reach, dx * reach, dy * reach, aspect,
      .090, air, whiteBeam, 0);
  }

  function writeConcertBundle(concert, state, aspect, compact, presence) {
    for (let i = concert.bundleVertex; i < concert.mistVertex; i++) concert.light.setX(i, 0);
    if (state.reduced) return;
    // Reuse two dormant bundle slots. A cool penumbra keeps the last white ray
    // legible on the bright backdrop, even when the spectral fan has closed.
    if (state.seconds > 214.4) {
      const {x,y,z} = concert.source;
      const close = soften((state.seconds - 216.35) / 2.32);
      const light = soften((state.seconds - 214.4) / 1.23) * (1 - close);
      const length = (.94 - x) * (1 - close);
      const slope = -.30 * aspect;
      const nx = .30 / aspect;
      writeProjectorQuad(concert, concert.bundleVertex, x, y, x + length, y + slope * length,
        z, nx * .026, .026, light * .54, [.47,.66,.84], .51, 0, .56);
      writeProjectorQuad(concert, concert.bundleVertex + 6, x, y, x + length, y + slope * length,
        z, nx * .008, .008, light * 1.52, whiteBeam, 1, 0, .75);
      return;
    }
    const cue = bundleCues.find(([at, , steps]) => state.seconds >= at && state.seconds < at + steps.length * .1);
    if (!cue) return;
    const [at, sourceIndex, steps] = cue;
    const emitter = concert.emitters[sourceIndex];
    if (!emitter.transmitted) return;
    const age = state.seconds - at;
    const step = Math.min(steps.length - 1, Math.floor(age * 10));
    const change = soften((age * 10 - step) / .26);
    const aim = mix(steps[Math.max(0, step - 1)], steps[step], change);
    const duration = steps.length * .1;
    // One brightness envelope for the group. The tenth-second changes are in aim.
    const power = presence * soften(age / .035) * (1 - soften((age - duration + .10) / .10)) *
      (state.seconds < riffSections[0][1] ? .35 : .69) * (.66 + .34 * soften(emitter.strength / .50));
    const count = compact ? bundleLanes - 1 : bundleLanes;
    const {x, y} = emitter.point;
    for (let i = 0; i < count; i++) {
      const angle = aim + (compact ? .13 : 0) + (i - (count - 1) * .5) * .022;
      const dx = Math.cos(angle);
      const dy = Math.sin(angle);
      const distance = Math.min((1.08 - x) / dx, (1.12 - y) / dy) * 1.08;
      writeProjectorQuad(concert, concert.bundleVertex + i * 6, x, y, x + dx * distance,
        y + dy * distance, concert.source.z, -dy * .010 / aspect, dx * .010, power, at === vocalReturnBeamAt ? concertColors.reentry[1] : bundleTint, .65);
    }
  }

  function rowReprise(t) {
    // Three brief answers to the vocal, with a clear gap between each phrase.
    return Math.max(soften((t - 185.43) / .27) * (1 - soften((t - 186.78) / .42)),
      soften((t - 191.46) / .24) * (1 - soften((t - 192.38) / .47)),
      soften((t - 201.46) / .27) * (1 - soften((t - 202.70) / .59)));
  }

  function writeSoloRows(rig, camera, state, aspect, compact, presence, fade, reprise) {
    const concert = rig.concert;
    for (let i = concert.noteVertex; i < concert.sceneVertex; i++) concert.light.setX(i, 0);
    if (reprise < .01 && (!state.solo || fade < .01)) return;
    const {seconds, reduced} = state;
    const encore = reprise > .009;
    const solo = state.solo || {aim:0, body:state.body, travel:.5};
    const weave = reduced || encore ? 0 : soften((seconds - 159.5) / .43) * (1 - soften((seconds - 165.76) / .72));
    const align = reduced || encore ? 0 : Math.max(accentAt([170.42], seconds, 0, .17, .48),
      soften((seconds - 173.97) / .34));
    // Collapse both rows onto the same point on the exit plane, then release.
    const fold = reduced || encore ? 0 : soften((seconds - 170.19) / .23) *
      (1 - soften((seconds - 170.55) / .39));
    const glide = reduced ? 0 : (solo.travel - .5) * .24;
    if (encore) fade = reprise * .84;
    const rise = soften((seconds - 159.53) / 2.1);
    const secondRow = soften((seconds - 166.75) / 1.4) *
      (1 - soften((seconds - 172.2) / 1.45));
    const crest = accentAt([170.42], seconds, 0, .14, .82);
    const farewell = accentAt([174.31], seconds, 0, .12, .67);
    const peak = Math.max(crest, farewell);
    const notes = lastHitAt(soloNotes, seconds);
    const count = compact ? 5 : soloRowLanes;
    for (let row = 0; row < 2; row++) {
      const gain = row === 0 ? 1 : encore ? 0 :
        Math.max(secondRow * .88, crest * .94, farewell * .74) * (1 - .86 * align);
      if (gain < .012) continue;
      const beat = concertBeat(seconds, row === 0 ? 0 : .13);
      const swing = reduced ? 0 : Math.sin(Math.PI * beat.phase) * (beat.index % 2 ? -1 : 1);
      const sweepAngle = (compact ? .21 : .14) + row * (.30 + peak * .14) +
        swing * (.14 + rise * .15 + peak * .10) * (row === 0 ? 1 : -1) +
        peak * .13 + (reduced ? 0 : solo.aim * .14) + glide;
      const angle = encore ? .10 + .17 * swing + .10 * Math.sin(seconds * 2.4) :
        mix(sweepAngle, compact ? .19 : .11, Math.max(fold, align));
      // Measure the beam normal in display space. Each ray keeps its own glass anchor.
      const dx = Math.cos(angle), dy = Math.sin(angle) * (compact ? 1.24 : 1);
      const norm = Math.hypot(dx * aspect, dy);
      const normalX = -dy / (aspect * norm), normalY = dx * aspect / norm;
      const tint = encore ? (seconds < 190 ? concertColors.gold[0] : soloRowColors[0]) : soloRowColors[row];
      const firstLane = compact ? 1 : 0;
      for (let lane = 0; lane < count; lane++) {
        const order = (beat.index % 2 === row ? lane : count - 1 - lane);
        const lanePhase = lane * 1.17 + row * 2.2;
        const depth = Math.cos(lanePhase);
        const delay = order * (.026 - rise * .011) + row * .074;
        const noteIndex = delay === 0 ? notes : lastHitAt(soloNotes, seconds - delay);
        const picked = soloNotes[Math.max(0, noteIndex)];
        const age = seconds - delay - picked[0] / 100;
        const pick = noteIndex < 0 || reduced ? 0 : picked[2] / 100 * soften(age / .033) *
          (1 - soften((age - .059) / .16));
        const laneStep = reduced ? 1 : soften((seconds - 155 - (count - 1 - lane) * .072) / .13);
        const alternating = 1 + weave * .55 * Math.cos(beat.phase * Math.PI + (lane + beat.index) * Math.PI);
        const release = encore || reduced ? 1 : 1 - soften((seconds - 174.69 - lane * .032) / .5);
        const overlap = Math.abs(lane - (count >> 1)) + row;
        const strength = (1 - fold * (overlap ? .88 : .06)) * gain * presence * fade * laneStep * alternating * release * (.36 + .69 * pick + .29 * solo.body +
          (reduced ? .06 : .29 * beat.accent) + peak * .54);
        const pathIndex = row * soloRowLanes + lane + firstLane;
        const path = concert.soloPaths[row][lane + firstLane];
        const outside = projectPrismPoint(rig, camera, path.outside, concert.origin);
        const hit = projectPrismPoint(rig, camera, path.entry, concert.entry);
        const exit = projectPrismPoint(rig, camera, path.exit, concert.exit);
        if (fold > 0) {
          const center = concert.soloPaths[0][soloRowLanes >> 1];
          exit.lerp(projectPrismPoint(rig, camera, center.exit, concert.bounce), fold);
          hit.lerp(projectPrismPoint(rig, camera, center.entry, concert.bounce), fold);
          outside.lerp(projectPrismPoint(rig, camera, center.outside, concert.bounce), fold);
        }
        const offset = concert.noteVertex + pathIndex * soloPathForms.length * 6;
        // Use the same projected endpoints for the three quads, including behind the glass.
        writePath(concert, offset, outside, hit, concert.source.z, aspect, .0080, strength * .99, whiteBeam);
        writePath(concert, offset + 6, hit, exit, concert.source.z, aspect, .0085, strength * 1.08, whiteBeam, .55);
        const startX = exit.x;
        const startY = exit.y;
        const reachX = (1.13 - startX) / Math.max(.05, dx);
        const reachY = dy > 0 ? (1.10 - startY) / Math.max(.03, dy) :
          (-.48 - startY) / Math.min(-.03, dy);
        const length = Math.min(reachX, reachY) * (.36 + .64 * release) * ((compact ? .94 : .80) +
          .14 * rise + .08 * solo.body + .16 * peak + .074 * depth + .07 * pick);
        const width = (compact ? .0094 : .012) * (1 + .062 * depth + .074 * pick);
        // During the solo the fan is gated off. Reuse its two mist quads.
        if (!encore && lane === (count >> 1) && fade > .6) {
          const air = soften((fade - .6) / .4) * gain * presence;
          writeMist(concert, 1 + row, startX + dx * length * .06, startY + dy * length * .06,
            dx * length * .88, dy * length * .88, aspect, compact ? .11 : .20,
            air * (.27 + .17 * solo.body + .21 * peak), tint, .45 + row * .5);
        }
        const focus = clamp(.57 + .31 * pick + .14 * peak + .08 * depth);
        writeProjectorQuad(concert, offset + 12,
          startX, startY, startX + dx * length, startY + dy * length,
          concert.source.z, normalX * width, normalY * width, strength, tint, focus, lanePhase, .48);
        const dot = .009 + .002 * pick + .001 * peak;
        writeGlint(concert, offset + 18, startX, startY, aspect, dot, strength * 1.42, tint);
      }
    }
  }

  function writeSceneLights(rig, camera, state, aspect, portrait, presence) {
    const concert = rig.concert;
    const {openingCurtain, bridgeCurtain, seconds, flash, reduced} = state;
    for (let i = concert.sceneVertex; i < concert.light.count; i++) concert.light.setX(i, 0);
    const curtain = Math.max(openingCurtain, bridgeCurtain);
    if (curtain > .01) {
      const expansion = curtainOpeningAt(seconds);
      const second = soften((seconds - 27.4) / 2.7);
      const accent = reduced ? 0 : state.curtainAccent;
      const start = concert.source;
      for (let lane = 0; lane < 2; lane++) {
        const phase = reduced ? 0 : Math.sin(seconds * (lane === 0 ? .52 : .36) + lane * 1.6);
        const angle = openingCurtain > .01 ? .25 + lane * .33 + phase * .12 :
          .24 + lane * (.105 + expansion * .43) + phase * .05;
        const dx = Math.cos(angle), dy = Math.sin(angle);
        const reach = Math.min((1.16 - start.x) / dx, (1.15 - start.y) / dy);
        const spread = (portrait ? .13 : .16) * (1 + lane * .24 + accent * .48);
        const strength = curtain * (reduced ? .56 : 1) * (lane === 0 ? .80 : mix(.26, .76, openingCurtain > .01 ? second : expansion)) *
          (.85 + .28 * state.pulse + accent * .35);
        const tint = openingCurtain > .01 ? (lane === 0 ? [.59,.77,.96] : [.81,.68,.90]) :
          (lane === 0 ? [.61,.77,.92] : [.71,.84,.98]);
        writeProjectorQuad(concert, concert.sceneVertex + lane * 6,
          start.x, start.y, start.x + dx * reach * 1.18, start.y + dy * reach * 1.18, start.z,
          -dy * spread / aspect, dx * spread, strength * presence, tint, lane);
      }
    }
    const bridgeStrike = accentAt(bridgeOpeningHits, seconds, 0, .10, .64) * bridgeCurtain;
    if (!(flash && flash.gain > .005) && curtain < .01 && bridgeStrike < .01) return;
    const top = bridgeCurtain > .01 ? .59 : .71;
    const tilt = bridgeCurtain > .01 ? .14 : -.15;
    const entry = flash ? flash.path[0] : [-prismHalfWidth + faceSlope * top, top, .13];
    const source = flash ? flash.source : move(entry, normalize([1, tilt, .05]), -8);
    const out = projectPrismPoint(rig, camera, entry, concert.entry);
    const from = projectPrismPoint(rig, camera, source, concert.origin);
    const strength = flash ? flash.gain * 1.60 :
      openingCurtain * (.48 + state.curtainAccent * .73) + bridgeStrike * 1.18;
    writePath(concert, concert.sceneVertex + 12, from, out, concert.source.z, aspect,
      flash ? .020 : .024, strength, whiteBeam);
    if (flash) {
      for (let i = 1; i < flash.path.length; i++) {
        const start = projectPrismPoint(rig, camera, flash.path[i - 1], concert.entry);
        const end = projectPrismPoint(rig, camera, flash.path[i], concert.exit);
        const gain = reflectionStrength(flash, i - 1);
        const travel = reduced ? .5 : soften((flash.age - (i - 1) * flash.delay) / .10);
        writePath(concert, concert.sceneVertex + (i + 2) * 6, start, end, concert.source.z,
          aspect, .017 - (i - 1) * .002, gain * 1.76, whiteBeam, travel);
      }
    }
  }

  function updateConcert(r, camera, state, portrait, lowPower) {
    const concert = r.concert;
    const time = state.seconds;
    let cueIndex = concertScore.length - 1;
    while (concertScore[cueIndex][0] > time && cueIndex > 0) cueIndex--;
    const [at, look, color, energy, turn, duration] = concertScore[cueIndex];
    const [, priorLook, priorColor, priorEnergy, priorTurn] = concertScore[Math.max(0, cueIndex - 1)];
    const shape = soften((time - at) / duration);
    const colorChange = soften((time - at - .07) / (duration * 1.24));
    const level = mix(priorEnergy, energy, shape);
    const motion = state.reduced ? 0 : 1;
    const {riff, voice} = state;
    const presence = (1 - soften((time - 216.2) / 2.7)) * mix(.68, 1, r.blend) * (state.reduced ? .40 : 1) * (1 - state.eclipse * .54);
    const soloFade = state.solo ? soften((time - soloRowsStart) / .52) *
      (1 - soften((time - 174.65) / .90)) : 0;
    const soloRelease = soften((time - 174.58) / .70) * (1 - soften((time - 175.90) / .48));
    const soloMask = Math.max(soloFade, soloRelease);
    const steady = Math.max(riff ? riff.blend : 0, state.bridge);
    const inhale = motion * soften((time - 113.68) / .64) * (1 - soften((time - 117.1) / 1.98));
    const backing = (1 - steady) * (1 - (voice ? voice.blend * .97 : 0)) * (1 - soloMask) *
      (1 - state.quiet * .92);
    concert.clock.value = state.reduced ? 0 : time;
    const downbeat = HUE_MORE_BASS_EVENTS[lastHitAt(HUE_MORE_BASS_EVENTS, time)];
    const age = downbeat ? time - downbeat[0] / 100 : 1;
    concert.impulse.value.set(age, downbeat && age < .46 && !state.reduced ?
      soften((downbeat[1] - 43) / 44) * (1 - state.quiet) : 0);
    concert.chorus.value = motion * soften((level - .30) / .64);
    const aspect = camera.aspect || 1;
    concert.inverse.copy(r.prism.matrixWorld).invert()
      .multiply(camera.matrixWorld).multiply(camera.projectionMatrixInverse);
    // The white core owns the main aperture. Side fans use their own traced exits.
    concert.source.copy(r.launch);
    r.prism.localToWorld(concert.source).project(camera);
    const {z} = concert.source;
    const compact = lowPower || portrait;
    const colors = concertColors[color].map((rgb, group) =>
      rgb.map((value, i) => mix(concertColors[priorColor][group][i], value, colorChange)));
    let soloIndex = time < soloEnd ? soloPassages.length - 1 : -1;
    while (soloIndex >= 0 && time < soloPassages[soloIndex][0]) soloIndex--;
    const solo = soloIndex >= 0 ? soloPassages[soloIndex] : null;
    const priorSolo = soloIndex > 0 ? soloPassages[soloIndex - 1] : null;
    const soloBlend = solo ? [solo[1], priorSolo ? priorSolo[1] : -1, 1 - soften((time - solo[0]) / .35)] : null;
    const note = state.solo;
    const firstMist = soften((time - 169.92) / .62) * (1 - soften((time - 171.08) / 1.24));
    const finalMist = soften((time - 173.94) / .45) * (1 - soften((time - 174.66) / .98));
    const studioMist = studioMistAt(time);
    const relief = Math.max(studioMist * .68, note ? Math.max(firstMist, finalMist * .93) : 0);
    const intro = riff;
    for (let offset = concert.mistVertex; offset < concert.noteVertex; offset++) concert.light.setX(offset, 0);
    writeInletMist(r, camera, state, aspect, presence, relief);
    const projectorLevel = level * (1 - steady) * (voice ? 1 - voice.blend * .97 : 1) *
      (1 - soloFade * .96) * (1 - state.quiet * .86);
    updateProjectors(r, camera, state, compact, projectorLevel, presence, colors, soloBlend, note, intro);
    writeConcertBundle(concert, state, aspect, compact, presence * backing);
    const reprise = state.reduced ? 0 : rowReprise(time);
    writeSoloRows(r, camera, state, aspect, compact, presence, soloFade, reprise);
    writeSceneLights(r, camera, state, aspect, portrait, presence);
    const transmitted = transmittingProjectors[compact ? 0 : 1];
    let offset = 0;
    let visible = 0;

    for (const [group, [lanes, phoneLanes, beatDelay]] of concertGroups.entries()) {
      const limit = lowPower || portrait ? phoneLanes : lanes;
      const [centers, spreads, outputs] = concertLooks[look];
      const [oldCenters, oldSpreads, oldOutputs] = concertLooks[priorLook];
      const center = mix(oldCenters[group], centers[group], shape);
      const spread = mix(oldSpreads[group], spreads[group], shape);
      const output = mix(oldOutputs[group], outputs[group], shape);
      const beat = concertBeat(time, beatDelay);
      const side = group === 1 ? -1 : 1;
      const direction = side * mix(priorTurn, turn, shape);
      const sweeping = beat.index % 2 ? -1 : 1;
      const swing = (soften(beat.phase / .66) * 2 - 1) * sweeping;
      const drift = Math.sin(time * 1.47 + group * 1.8) * .09 + state.notes * .12;
      const lastChorus = soften((time - 183.7) / .62) * (1 - soften((time - 203) / 3));
      const stageCoverage = (1 + .12 * lastChorus) * mix(.56, 1.26, soften((level - .18) / .53)) * (note ? mix(.76, 1.28, note.lift) : 1);
      const pulse = beat.accent * mix(.18, 1, motion);
      const shine = motion * (.09 * state.echo + .06 * state.white) * output;
      const accent = (1 - .46 * reprise) * (output * (.35 + .65 * level) + .16 * level * pulse + shine) * presence * backing *
        (note ? (.81 + .27 * note.lift + .34 * note.attack) : 1);
      const rgb = colors[group];
      for (let ray = 0; ray < lanes; ray++) {
        const part = ray / (limit - 1) * 2 - 1;
        const activeSolo = soloBlend && concert.emitters[soloBlend[0]].transmitted ? soloBlend[0] : 1;
        const riffRay = intro && group === 0 && ray < 2;
        const bridgeReply = state.bridge * soften((time - 101.60) / 2.20);
        const bridgeRay = state.bridge > .01 && group === 0 && (ray === 0 || (ray === 1 && bridgeReply > .12));
        const inward = group === 0 && ray < 2 ? inhale : 0;
        const fixedRay = riffRay || bridgeRay;
        const coverage = inward > 0 ? mix(stageCoverage * .59, .28, inward) : riffRay ? .44 + intro.lanes[ray].hit * (intro.phrase === "echo" ? .58 : .40) + intro.level * .12 :
          bridgeRay ? .66 : stageCoverage * (1 - .41 * state.eclipse);
        const sourceIndex = fixedRay ? riffProjectors[ray] :
          soloBlend ? activeSolo : transmitted[(group + ray % 2) % transmitted.length];
        const emitter = concert.emitters[sourceIndex];
        const srcX = emitter.point.x;
        const srcY = emitter.point.y;
        const travel = .5 + .5 * swing * side;
        const chase = 1 - soften(Math.abs(ray / (limit - 1) - travel) / .33);
        const focus = clamp(mix(.44, chase, motion) * (.35 + .65 * level) + pulse * .28);
        const feed = emitter.transmitted ? soften(emitter.strength / .29) : 0;
        const noteGain = riffRay ? intro.blend * (intro.lanes[ray].base + intro.lanes[ray].hit * 1.26 + intro.level * .22) : 0;
        const bridgeGain = bridgeRay ? (ray === 0 ? state.bridge * (.40 + .13 * pulse) : bridgeReply * .34) : 0;
        const strength = (fixedRay ? Math.max(noteGain, bridgeGain) * presence :
          accent * (.43 + .59 * focus) * (ray % 3 === 1 ? .81 : 1) *
          (1 - .20 * Math.abs(part)) * (1 + .40 * pulse) + inward * .44 * presence) * feed;
        const withinLook = fixedRay || inward > .01 ||
          !(level < .48 && ray % 2 === 1) && !(level < .30 && ray % 3 !== 0) &&
          !(soloBlend && ray > (look === 'lift' ? 4 : 2));
        if (ray >= limit || strength < .022 || !withinLook) {
          for (let j = 0; j < 6; j++) concert.light.setX(offset++, 0);
          continue;
        }
        // Some beams stay in place while their neighbors sweep through the cue.
        const held = ray % 4 === 2;
        const stagger = held ? .23 : ray % 4 === 1 ? .83 : 1;
        const sweep = motion * (1 + .18 * lastChorus) * direction * stagger * (.09 + .30 * level) * swing;
        const spreadPulse = 1 + .18 * lastChorus + motion * pulse * (group === 0 ? .30 : -.23);
        const angle = fixedRay ? (riffRay ? intro.lanes[ray].angle : bridgeAngle + ray * .22) + (portrait ? .13 : 0) :
          center + (portrait ? .16 : 0) + part * spread * spreadPulse +
          sweep + motion * (drift + .075 * Math.sin(time * 4.3 + ray * 1.7) * level +
            (note ? note.aim * (.11 + .30 * note.lift) : 0));
        // Soft limiting keeps the uppermost rays from stacking at one angle.
        const reachAngle = angle < 0 ? angle / (1 - angle * .57) : angle / (1 + angle * .13);
        const dx = Math.cos(reachAngle);
        const dy = Math.sin(reachAngle);
        const sideWall = (1.07 - srcX) / Math.max(.035, dx);
        const verticalWall = dy > 0 ? (1.10 - srcY) / Math.max(.04, dy) :
          ((portrait ? -.26 : -.56) - srcY) / Math.min(-.04, dy);
        const wall = Math.min(sideWall, verticalWall);
        const distance = Math.max(.01, wall * coverage * (.90 + .15 * focus + .045 * pulse));
        const endX = srcX + dx * distance;
        const endY = srcY + dy * distance;
        if ((group === 0 && ray === 0) || (!compact && ray === 0 && group > 0)) {
          const tail = group > 0;
          const mistLength = distance * (tail ? .57 : .52);
          const begin = distance * (tail ? .37 : .14);
          const depthCue = tail ? Math.max(studioMist * .71, finalMist * .83 + firstMist * .46) : relief;
          const fogStrength = Math.min(.91, Math.sqrt(strength) * (.43 + depthCue * .93));
          writeMist(concert, 1 + group, srcX + dx * begin, srcY + dy * begin, dx * mistLength,
            dy * mistLength, aspect, tail ? .105 : .12, fogStrength, rgb, tail ? 1 : .45);
        }
        const farMist = Math.max(finalMist, studioMist * .65);
        if (!compact && ray === 1 && group < 2 && farMist > .02) {
          const begin = distance * .31;
          writeMist(concert, 4 + group, srcX + dx * begin, srcY + dy * begin, dx * distance * .61,
            dy * distance * .61, aspect, .14, Math.min(.65, Math.sqrt(strength) * farMist * .73), rgb, 1);
        }
        const thickness = (group === 2 ? .012 : ray % 3 === 0 ? .023 : .017) *
          (1 + focus * .21) * (portrait ? 1.10 : 1);
        const nx = -dy / aspect;
        const ny = dx;
        const wash = ray % 4 === 3 ? .22 : .03 * (ray % 3);
        const tint = riffRay ? intro.lanes[ray].tint : rgb;
        const tintR = mix(tint[0], .77, wash);
        const tintG = mix(tint[1], .87, wash);
        const tintB = mix(tint[2], .99, wash);
        if (strength > emitter.visibleBeam) {
          emitter.end.set(endX, endY);
          emitter.visibleBeam = strength;
        }
        for (const [along, edgeSide] of concert.corners) {
          const edge = (edgeSide * 2 - 1) * thickness * (along ? .77 : .30);
          concert.temp.set(mix(srcX, endX, along) + nx * edge, mix(srcY, endY, along) + ny * edge, z)
            .applyMatrix4(concert.inverse);
          concert.pos.setXYZ(offset, concert.temp.x, concert.temp.y, concert.temp.z);
          concert.profile.setXY(offset, focus, 1.4 * group + ray * 2.27);
          concert.tint.setXYZ(offset, tintR, tintG, tintB);
          concert.light.setX(offset++, strength);
        }
        visible++;
      }
    }
    for (const [i, emitter] of concert.emitters.entries()) {
      const sparkOffset = concert.fanVertices + 6 + (i * projectorForms.length + 5) * 6;
      const phase = emitter.phase;
      const travel = mix(.58 * soften(phase), .78 * (1 - soften(phase)), inhale);
      const spark = state.reduced || note || emitter.visibleBeam === 0 ? 0 : emitter.visibleBeam *
        soften(phase / .20) * (1 - soften((phase - .53) / .40));
      writeGlint(concert, sparkOffset, mix(emitter.point.x, emitter.end.x, travel),
        mix(emitter.point.y, emitter.end.y, travel), aspect, .010, spark, emitter.rgb);
    }
    concert.mesh.visible = (time > 214.4 && time < 218.7) || visible > 0 || state.power > .003 ||
      concert.emitters.some(emitter => emitter.strength > .01);
    concert.pos.needsUpdate = true;
    concert.light.needsUpdate = true;
    concert.profile.needsUpdate = true;
    concert.tint.needsUpdate = true;
  }

  function makePrismRig(THREE, scene, canvas) {
    const root = new THREE.Group();
    root.name = 'hue-more-prism-stage';
    root.visible = false;
    const stage = new THREE.Group();
    const prism = new THREE.Group();
    root.add(stage);
    stage.add(prism);
    stage.rotation.x = .40;
    scene.add(root);

    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    const shape = new THREE.Shape();
    shape.moveTo(-prismHalfWidth, 0);
    shape.lineTo(prismHalfWidth, 0);
    shape.lineTo(0, prismHeight);
    shape.closePath();
    const bevel = .015;
    const shapeGeometry = new THREE.ExtrudeGeometry(shape, {
      depth: prismHalfDepth * 2 - bevel * 2, bevelEnabled: true,
      bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 1
    });
    shapeGeometry.translate(0, bevel, -prismHalfDepth + bevel);
    const opacity = {value: 0};
    const power = {value: 0};
    const strike = {value: 0};
    const edgeLight = {value: 0};
    const cloudLight = {value: .5};
    const glintSweep = {value: .45};
    const facetFlash = {value: 0};
    const facetPath = {value: new THREE.Vector2(.44, .5)};
    const solid = new THREE.Mesh(shapeGeometry, new THREE.ShaderMaterial({
      vertexShader: glassVertex, fragmentShader: glassFragment, transparent: true,
      uniforms: {studio: {value: texture}, eye: {value: new THREE.Vector3()}, pixel: {value: new THREE.Vector2()},
        entry: {value: new THREE.Vector3()}, exitPoint: {value: new THREE.Vector3()}, opacity, energy: power,
        strike: edgeLight, cloudLight, glintSweep, facetFlash, facetPath}
    }));
    solid.name = 'hue-more-prism-glass';
    solid.renderOrder = -3;
    prism.add(solid);

    const shadowGeometry = new THREE.PlaneGeometry(3.8, 1.8);
    shadowGeometry.rotateX(-Math.PI / 2);
    const shadow = new THREE.Mesh(shadowGeometry, new THREE.ShaderMaterial({
      vertexShader: glassVertex, fragmentShader: shadowFragment, transparent: true, depthWrite: false,
      uniforms: {opacity}
    }));
    shadow.name = 'hue-more-prism-shadow';
    shadow.renderOrder = -5;
    prism.add(shadow);

    const colors = spectrum.map(([, rgb]) => new THREE.Vector3(...rgb.split(',').map(value => Number(value) / 255)));
    const count = spectrum.length * 6;
    const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3).setUsage(THREE.DynamicDrawUsage);
    const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    const beamColors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('uv', uv);
    geometry.setAttribute('lightColor', beamColors);
    for (let i = 0; i < count; i++) {
      const strip = Math.floor(i / 6);
      const corner = i % 6;
      const opposite = corner === 2 || corner >= 4 ? 1 : 0;
      const color = strip > 0 ? colors[strip - 1 + opposite] : null;
      const across = color ? (strip - 1 + opposite) / (colors.length - 1) : opposite;
      uv.setXY(i, corner === 1 || corner === 2 || corner === 4 ? 1 : 0, across);
      beamColors.setXYZ(i, color ? color.x : 1, color ? color.y : 1, color ? color.z : 1);
    }
    const beam = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      vertexShader: beamVertex, fragmentShader: beamFragment, transparent: true,
      extensions: {derivatives: true},
      side: THREE.DoubleSide, depthWrite: false, uniforms: {opacity, power, strike, cloudLight, resolve: {value: 0}}
    }));
    beam.name = 'hue-more-prism-beams';
    beam.frustumCulled = false;
    beam.renderOrder = -4;
    geometry.setDrawRange(0, 6);
    prism.add(beam);
    // Keep the incident beam behind the glass and composite the emitted rays over its exit face.
    const outgoingGeometry = new THREE.BufferGeometry();
    for (const name of Object.keys(geometry.attributes)) outgoingGeometry.setAttribute(name, geometry.attributes[name]);
    outgoingGeometry.setDrawRange(6, count - 6);
    const outgoing = new THREE.Mesh(outgoingGeometry, beam.material);
    outgoing.name = 'hue-more-prism-emission';
    outgoing.frustumCulled = false;
    outgoing.renderOrder = -2;
    prism.add(outgoing);
    const concert = makeConcertRig(THREE, prism, opacity);
    return {concert, root, stage, prism, solid, texture, resolve: beam.material.uniforms.resolve, positions, opacity, power, strike, edgeLight, cloudLight, glintSweep, facetFlash, facetPath,
      localEye: new THREE.Vector3(), sourceUv: new THREE.Vector3(), entryUv: new THREE.Vector3(),
      primaryEntry: [0, 0, 0], launch: new THREE.Vector3(), viewerDirection: new THREE.Vector3(),
      hasLightPath: false, blend: 0, lastFrame: -Infinity};
  }

  function placeBeam(positions, index, start, end, startWidth, endWidth) {
    const offset = index * 6;
    positions.setXYZ(offset, start[0], start[1] - startWidth, start[2]);
    positions.setXYZ(offset + 1, end[0], end[1] - endWidth, end[2]);
    positions.setXYZ(offset + 2, end[0], end[1] + endWidth, end[2]);
    positions.setXYZ(offset + 3, start[0], start[1] - startWidth, start[2]);
    positions.setXYZ(offset + 4, end[0], end[1] + endWidth, end[2]);
    positions.setXYZ(offset + 5, start[0], start[1] + startWidth, start[2]);
  }

  function placeSpectralBand(positions, index, redward, violetward) {
    const offset = index * 6;
    positions.setXYZ(offset, ...redward.exit);
    positions.setXYZ(offset + 1, ...redward.end);
    positions.setXYZ(offset + 2, ...violetward.end);
    positions.setXYZ(offset + 3, ...redward.exit);
    positions.setXYZ(offset + 4, ...violetward.end);
    positions.setXYZ(offset + 5, ...violetward.exit);
  }

  window.__syncHueMorePrismScene = function (THREE, scene, camera, active, opacity, mobile, renderer, time) {
    if (!active || opacity < .001 || !renderer) {
      if (prismRig) {
        prismRig.root.visible = false;
        prismRig.lastFrame = -Infinity;
      }
      return;
    }
    const canvas = document.getElementById('huePrismVisual');
    if (!canvas) return;
    const r = prismRig || (prismRig = makePrismRig(THREE, scene, canvas));
    const now = performance.now();
    const portrait = camera.aspect < 1;
    const pure = document.body.classList.contains('hue-prism-only') ? 1 : 0;
    const elapsed = Math.min(.055, (now - r.lastFrame) / 1000);
    r.blend = !r.root.visible ? pure : mix(r.blend, pure, 1 - Math.exp(-elapsed * 5.5));
    r.root.visible = true;

    const depth = Math.max(16, camera.position.length()) * 1.74;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * depth / (camera.zoom || 1);
    const halfW = halfH * camera.aspect;
    const phone=window.__hueCinemaFX.portraitFrame();
    const centerX = portrait ? mix(.18, -.26+.09*phone.solo, r.blend) : mix(.31, -.025, r.blend);
    const centerY = portrait ? mix(.22, -.02+.11*phone.solo+.145*phone.caption, r.blend) : mix(.07, -.24, r.blend);
    const scale = Math.min(halfW * (portrait ? .56+.138*phone.solo : .48), halfH * mix(.41, .58, r.blend));
    r.root.position.set(centerX * halfW, centerY * halfH, -depth).applyQuaternion(camera.quaternion).add(camera.position);
    r.root.quaternion.copy(camera.quaternion);
    r.root.scale.setScalar(scale);

    // The stage placement follows the camera. All light positions share the prism's local frame.
    let frameState;
    if (now - r.lastFrame >= (mobile ? 40 : 24)) {
      const state = readCue(time, prefersReduced.matches);
      frameState = state;
      const stageMotion = prismStageMotion(state, portrait);
      r.stage.position.set(stageMotion.x, stageMotion.y, 0);
      r.stage.rotation.set(stageMotion.pitch, stageMotion.yaw, stageMotion.roll);
      const {entry, pitch, azimuth} = opticsAt(state, portrait);
      r.primaryEntry = entry;
      r.prism.rotation.y = (portrait ? -.32 : -.24)
        + (state.reduced ? 0 : (Math.sin(state.seconds * .43) * .068 + state.notes * .043) *
          (1 - Math.max(state.riff ? state.riff.blend : 0, state.bridge)));
      r.solid.material.uniforms.entry.value.fromArray(entry);
      const spreadPulse = Math.pow(beatAt(Math.max(0, state.seconds - .062), state.reduced), .84);
      const incoming = spectrumDirection(pitch, azimuth, state.spread, spreadPulse);
      const rays = spectrumRays(entry, pitch, azimuth, state.spread, spreadPulse, state.body * (.58 + .42 * state.illumination));
      const exit = r.solid.material.uniforms.exitPoint.value.fromArray(rays[spectrum.length >> 1].exit);
      r.root.updateMatrixWorld(true);
      r.viewerDirection.copy(camera.position);
      r.prism.worldToLocal(r.viewerDirection);
      r.viewerDirection.sub(exit).normalize();
      const launch = r.launch.copy(exit).addScaledVector(r.viewerDirection, .78).toArray();
      placeBeam(r.positions, 0, move(entry, incoming, -9), entry, .013, .014);
      const headTurn = rainbowChorusAngle(state.seconds, state.reduced);
      const gather = soften((state.seconds - 214.87) / 2.12);
      const axis = rays[rays.length >> 1].end;
      const turnCos = Math.cos(headTurn);
      const turnSin = Math.sin(headTurn);
      const aim = point => {
        if (!point) return null;
        const dx = (mix(point[0], axis ? axis[0] : point[0], gather) - exit.x) * (1 - .84 * gather);
        const dy = (mix(point[1], axis ? axis[1] : point[1], gather) - exit.y) * (1 - .84 * gather);
        return {exit: launch, end: [exit.x + dx * turnCos - dy * turnSin,
          Math.max(.032, exit.y + dx * turnSin + dy * turnCos), point[2]]};
      };
      const aimed = rays.map(ray => aim(ray.end));
      const empty = {exit: entry, end: entry};
      for (let i = 1; i < aimed.length; i++) {
        const a = aimed[i - 1];
        const b = aimed[i];
        if (a && b) placeSpectralBand(r.positions, i, a, b);
        else placeSpectralBand(r.positions, i, empty, empty);
      }
      r.positions.needsUpdate = true;
      const settle = soften((state.seconds - 215.35) / 2.44);
      r.resolve.value = settle;
      r.power.value = Math.max(state.power, .61 * soften((state.seconds - 213.58) / 1.18) * (1 - settle));
      r.strike.value = state.pulse;
      r.edgeLight.value = state.edge;
      r.cloudLight.value = state.illumination;
      r.glintSweep.value = state.reduced ? .45 : .5 + .43 * Math.sin(state.seconds * .43 + .62);
      const edgeCue = facetGlintTimes.find(at => state.seconds >= at && state.seconds < at + .38);
      const edgeAge = edgeCue === undefined ? 0 : state.seconds - edgeCue;
      const pulse = soften(edgeAge / .075) * (1 - soften((edgeAge - .075) / .305));
      const flash = state.flash;
      r.facetFlash.value = state.reduced ? 0 : flash ? flash.gain : pulse;
      const travel = flash ? flash.progress : edgeAge / .38;
      if (!state.reduced && state.seconds > 216.18) {
        const finalTrace = clamp((state.seconds - 216.18) / 3.12);
        r.glintSweep.value = mix(r.glintSweep.value, 1 - finalTrace, soften(finalTrace * 6) * (1 - soften((state.seconds - 219.3) / 1.8)));
        r.facetFlash.value = 1.12 * Math.sin(finalTrace * Math.PI);
        r.facetPath.value.set(1 - finalTrace, 1);
      } else {
        const side = flash ? flash.side : .5;
        r.facetPath.value.set(soften(side === 0 ? 1 - travel : travel), side);
      }
      r.lastFrame = now;
    }
    r.opacity.value = opacity;
    r.solid.material.uniforms.pixel.value.set(1 / Math.max(1, canvas.width), 1 / Math.max(1, canvas.height));
    r.root.updateMatrixWorld(true);
    if (frameState) updateConcert(r, camera, frameState, portrait, mobile);
    r.sourceUv.fromBufferAttribute(r.positions, 0).lerp(r.localEye.fromBufferAttribute(r.positions, 5), .5);
    r.entryUv.fromBufferAttribute(r.positions, 1).lerp(r.localEye.fromBufferAttribute(r.positions, 2), .5);
    r.prism.localToWorld(r.sourceUv).project(camera);
    r.prism.localToWorld(r.entryUv).project(camera);
    r.hasLightPath = r.entryUv.x > r.sourceUv.x;
    r.localEye.copy(camera.position);
    r.solid.worldToLocal(r.localEye);
    r.solid.material.uniforms.eye.value.copy(r.localEye);
  };
})();

// Measured from audio/02.mp3 using 10ms FFT hops and separate low/high onset detection.
// Each pair is [centiseconds from playback start, strength from 0 to 100].
const HUE_IRIS_AUDIO_EVENTS = {
  low: [
    [346,36], [490,43], [632,33], [724,39], [883,37], [965,49], [1103,50], [1136,37],
    [1260,32], [1390,32], [1483,35], [1514,42], [1627,36], [1701,34], [1861,44], [1893,37],
    [1924,32], [2114,47], [2177,32], [2210,100], [2272,100], [2320,100], [2367,100], [2414,87],
    [2446,100], [2478,100], [2526,100], [2557,100], [2587,66], [2619,100], [2667,100], [2697,100],
    [2747,100], [2778,100], [2823,75], [2858,100], [2887,90], [2921,100], [2950,100], [3030,100],
    [3074,78], [3124,95], [3171,100], [3202,81], [3233,100], [3265,71], [3330,100], [3363,89],
    [3394,100], [3455,100], [3535,100], [3566,87], [3612,70], [3644,100], [3676,100], [3706,100],
    [3757,100], [3788,62], [3834,94], [3866,100], [3898,100], [3930,66], [3960,100], [4041,100],
    [4086,87], [4133,90], [4213,100], [4262,69], [4293,82], [4357,100], [4388,100], [4483,100],
    [4561,100], [4640,100], [4708,61], [4748,75], [4799,98], [4861,100], [4909,100], [4988,100],
    [5019,69], [5067,100], [5131,80], [5162,92], [5210,88], [5304,100], [5365,100], [5414,100],
    [5494,100], [5526,69], [5571,100], [5635,68], [5666,79], [5826,100], [5873,100], [5919,100],
    [5961,82], [6001,90], [6032,93], [6078,100], [6125,81], [6171,100], [6236,100], [6266,100],
    [6314,91], [6376,64], [6425,100], [6503,82], [6535,86], [6581,100], [6647,69], [6679,100],
    [6757,67], [6789,66], [6820,100], [6882,59], [6930,100], [7011,91], [7043,86], [7088,100],
    [7151,68], [7184,100], [7215,68], [7249,100], [7279,100], [7310,76], [7341,100], [7387,66],
    [7435,100], [7514,100], [7546,97], [7594,98], [7673,100], [7766,75], [7798,59], [7828,100],
    [7940,98], [8018,100], [8051,88], [8098,100], [8146,85], [8192,100], [8239,100], [8286,88],
    [8317,91], [9315,69], [10136,100], [10168,100], [10200,100], [10231,100], [10262,100], [10307,100],
    [10357,100], [10389,100], [10418,54], [10451,100], [10499,97], [10528,100], [10578,43], [10611,100],
    [10657,100], [10690,75], [10719,91], [10752,100], [10783,100], [10831,100], [10863,100], [10895,100],
    [10927,89], [10959,100], [11004,57], [11053,100], [11100,100], [11148,98], [11179,85], [11209,100],
    [11256,62], [11304,100], [11336,100], [11367,96], [11399,93], [11430,72], [11462,100], [11509,76],
    [11539,100], [11621,80], [11667,100], [11729,100], [11761,79], [11792,100], [11842,100], [11872,100],
    [11903,100], [11935,71], [11982,100], [12015,100], [12062,86], [12127,86], [12171,98], [12217,100],
    [12267,69], [12298,100], [12346,72], [12392,100], [12456,100], [12502,98], [12566,100], [12643,100],
    [12707,100], [12754,100], [12820,76], [12851,100], [12899,100], [12946,100], [13024,100], [13073,100],
    [13135,98], [13172,68], [13199,74], [13277,95], [13325,74], [13357,69], [13405,100], [13467,100],
    [13530,100], [13563,71], [13591,100], [13640,100], [13705,100], [13766,100], [13830,100], [13861,100],
    [13892,87], [13956,100], [14034,88], [14084,100], [14146,100], [14194,97], [14226,94], [14259,76],
    [14289,100], [14319,100], [14367,78], [14400,100], [14430,100], [14463,73], [14495,100], [14558,100],
    [14589,79], [14642,90], [14682,100], [14715,67], [14745,100], [14793,79], [14822,100], [14873,100],
    [14905,100], [14952,100], [14984,66], [15016,100], [15047,98], [15077,100], [15112,71], [15157,100],
    [15203,87], [15252,100], [15299,98], [15329,67], [15361,100], [15409,100], [15440,100], [15472,83],
    [15504,100], [15552,90], [15581,100], [15616,77], [15646,100], [15676,68], [15708,100], [15758,100],
    [15804,86], [15835,100], [15883,100], [15915,100], [15963,81], [16026,100], [16057,84], [16087,100],
    [16121,85], [16167,100], [16198,100], [16230,70], [16262,100], [16341,100], [16370,99], [16418,100],
    [16483,91], [16674,100], [16861,79], [16894,100], [16941,100], [17116,73], [17193,100], [17240,87],
    [17274,66], [17365,75], [17398,67], [17430,100], [17478,57], [17699,95], [17746,94], [17778,72],
    [17842,83], [17869,83], [17903,100], [17934,100], [17998,99], [18125,79], [18159,68], [18202,100],
    [18251,100], [18348,61], [18410,69], [18441,100], [18504,93], [18537,100], [18630,100], [18693,100],
    [18757,100], [18789,100], [18851,77], [18882,100], [18914,91], [18946,100], [19009,100], [19041,100],
    [19104,68], [19135,100], [19166,63], [19212,76], [19259,100], [19293,100], [19357,67], [19387,100],
    [19433,73], [19465,86], [19518,73], [19548,100], [19610,68], [19641,100], [19719,98], [19767,100],
    [19799,100], [19861,99], [19893,84], [19923,86], [19957,83], [20066,100], [20115,56], [20145,100],
    [20179,60], [20222,100], [20257,87], [20302,100], [20351,63], [20398,100], [20477,71], [20524,100],
    [20556,70], [20603,100], [20653,100], [20715,100], [20778,100], [20856,100], [20888,100], [20967,93],
    [21031,100], [21093,100], [21141,94], [21189,66], [21220,100], [21284,100], [21345,100], [21409,100],
    [21487,100], [21535,100], [21614,100], [21663,100], [21694,99], [21740,89], [21789,100], [21820,67],
    [21866,100], [21900,95], [21946,100], [21993,84], [22042,100], [22103,100], [22152,80], [22197,67],
    [22231,77], [22261,92], [22308,95], [22357,98], [22404,100], [22435,81], [22485,94], [22515,100],
    [22546,85], [22592,96], [22624,94], [22655,100], [22738,100], [22770,95], [22832,99], [22879,70],
    [22927,100], [22958,100], [22989,100], [23020,100], [23051,83], [23083,100], [23162,88], [23241,100],
    [23274,100], [23335,100], [23384,73], [23415,100], [23462,100], [23493,80], [23525,100], [23556,72],
    [23604,100], [23635,68], [23667,100], [23748,100], [23794,100], [23858,100], [23889,88], [23920,100],
    [23967,100], [23999,90], [24032,100], [24064,100], [24095,100], [24142,73], [24190,91], [24235,100],
    [24282,100], [24314,96], [24360,100], [24427,97], [24503,100], [24567,100], [24644,87], [24693,100],
    [24769,96], [24817,100], [24896,94], [24945,100], [24978,99], [25027,95], [25073,93], [25136,100],
    [25199,93], [25263,92], [25294,83], [25341,83], [25404,100], [25445,98], [25531,100], [25578,95],
    [25656,100], [25717,100], [25765,96], [25828,100], [25908,100], [25957,100], [25987,100], [26019,90],
    [26083,95], [26134,68], [26161,100], [26209,91], [26271,100], [26319,100], [26368,100], [26415,100],
    [26447,100], [26495,91], [26527,100], [26845,86], [27426,87], [27473,69], [27537,100], [27647,100],
    [27755,100], [27804,100], [27852,100], [27898,100], [28009,100], [28039,100], [28152,100], [28262,100],
    [28290,100], [28325,91], [28356,100], [28388,85], [28420,100], [28462,100], [28496,83], [28544,100],
    [28609,100], [28656,100], [28688,93], [28715,100], [28752,64], [28798,77], [28828,100], [28860,56],
    [28892,100], [28939,89], [28970,100], [29019,100], [29050,100], [29082,100], [29115,94], [29162,100],
    [29193,100], [29224,100], [29303,100], [29335,100], [29367,83], [29399,100], [29475,89], [29523,77],
    [29554,100], [29588,100], [29668,100], [29698,92], [29729,94], [29808,83], [29841,100], [29873,86],
    [29904,100], [29951,92], [29980,100], [30028,99], [30060,89], [30093,100], [30126,82], [30158,100],
    [30203,100], [30235,100], [30267,100], [30313,94], [30344,100], [30442,90], [30487,100], [30515,87],
    [30582,100], [30613,100], [30645,100], [30677,100], [30710,92], [30742,96], [30773,100], [30804,100],
    [30837,100], [30866,100], [30900,84], [30945,100], [30992,100], [31024,100], [31056,71], [31089,80],
    [31118,83], [31153,93], [31184,89], [31216,100], [31246,91], [31279,100], [31309,90], [31342,97],
    [31374,100], [31405,100], [31451,100], [31484,100], [31530,100], [31593,94], [31622,95], [31655,97],
    [31701,96], [31749,95], [31781,89], [31812,100], [31844,100], [31876,82], [31909,77], [31956,100],
    [31988,100], [32036,93], [32082,98], [32128,100], [32162,86], [32193,90], [32257,95], [32288,100],
    [32351,100], [32383,100], [32444,92], [32494,100], [32538,96], [32586,100], [32619,100], [32651,73],
    [32683,100], [32731,83], [32763,100], [32843,86], [32873,100], [32905,72], [32935,100], [32981,94],
    [33012,100], [33062,100], [33093,100], [33124,95], [33156,66], [33204,100], [33236,70], [33284,100],
    [33347,90], [33377,82], [33456,100], [33489,100], [33519,93], [33567,86], [33597,94], [33630,99],
    [33662,72], [33709,100], [33742,96], [33771,100], [33852,100], [33882,100], [33962,100], [33993,92],
    [34025,100], [34072,100], [34104,100], [34136,100], [34168,82], [34215,86], [34245,69], [34277,85],
    [34308,95], [34357,65], [34514,100], [34546,100], [34609,100], [34641,100], [34675,75], [34706,100],
    [34751,100], [34782,98], [34830,100], [34861,100], [34892,100], [34926,73], [34971,100], [35003,94],
    [35034,100], [35081,100], [35114,100], [35144,94], [35225,100], [35256,100], [35304,93], [35336,75],
    [35368,100], [35414,100], [35448,100], [35490,78], [35527,81], [35571,94], [35618,76], [35653,100],
    [35731,100], [35762,100], [35791,100], [35841,79], [35872,96], [35904,100], [35965,90], [36014,77],
    [36061,95], [36093,96], [36123,80], [36155,85], [36187,83], [36234,100], [36261,91], [36329,96],
    [36424,89], [36473,100], [36540,89], [36582,99], [36645,96], [36690,100], [36752,100], [36786,99],
    [36836,100], [36870,100], [36901,100], [36948,100], [36996,100], [37055,97], [37088,79], [37120,100],
    [37167,100], [37200,100], [37248,100], [37308,85], [37342,100], [37390,100], [37422,87], [37470,100],
    [37516,97], [37562,100], [37639,92], [37670,97], [37715,94], [37748,100], [37811,100], [37881,92],
    [37927,100], [37958,100], [37988,100], [38018,90], [38049,100], [38096,74], [38131,86], [38162,100],
    [38209,100], [38240,74], [38272,100], [38318,98], [38351,100], [38399,96], [38431,100], [38465,76],
    [38494,89], [38525,100], [38557,100], [38588,72], [38636,99]
  ],
  high: [
    [220,100], [268,83], [315,100], [363,73], [395,100], [442,100], [474,69], [521,100],
    [567,100], [646,100], [694,100], [759,100], [790,87], [821,100], [899,100], [931,100],
    [979,94], [1026,93], [1073,100], [1119,100], [1152,100], [1199,100], [1231,100], [1292,86],
    [1326,80], [1452,100], [1484,68], [1578,100], [1626,67], [1672,76], [1703,100], [1768,80],
    [1798,100], [1831,100], [1906,81], [1924,100], [1957,79], [2020,100], [2051,90], [2084,100],
    [2130,100], [2161,100], [2210,100], [2271,100], [2413,69], [2839,67], [2967,68], [3092,76],
    [3122,73], [3218,70], [3249,80], [3424,100], [3673,100], [3850,79], [4165,77], [4356,66],
    [4419,63], [4482,100], [4513,100], [4576,100], [4609,100], [4655,100], [4704,84], [4735,100],
    [4782,97], [4830,100], [4860,100], [4941,100], [4987,100], [5019,100], [5080,100], [5111,100],
    [5144,75], [5171,61], [5192,100], [5222,81], [5240,100], [5289,100], [5318,75], [5365,87],
    [5397,79], [5420,74], [5439,88], [5459,78], [5492,100], [5525,100], [5585,94], [5618,100],
    [5646,82], [5712,82], [5745,100], [5778,75], [5843,69], [5872,100], [5904,69], [5952,74],
    [6000,100], [6032,100], [6092,100], [6125,100], [6171,100], [6203,100], [6234,100], [6281,94],
    [6345,66], [6473,67], [6502,100], [6596,100], [6630,100], [6657,88], [6692,100], [6724,100],
    [6756,100], [6786,93], [6881,100], [6938,100], [6978,85], [7009,100], [7042,76], [7135,100],
    [7167,90], [7214,87], [7262,100], [7293,91], [7355,93], [7386,82], [7464,72], [7513,100],
    [7545,100], [7608,100], [7640,100], [7733,85], [7765,100], [7813,77], [7863,68], [7891,100],
    [8001,75], [8114,92], [8145,100], [8192,94], [8223,100], [8268,86], [8286,69], [8317,95],
    [8454,83], [8483,63], [8524,100], [8588,100], [8675,76], [8720,100], [8845,100], [9032,95],
    [9095,100], [9318,100], [9349,83], [9408,87], [9477,95], [9532,100], [9663,98], [9682,73],
    [9734,100], [9791,97], [9857,100], [9986,83], [10100,100], [10165,96], [10199,100], [10221,100],
    [10257,68], [10275,72], [10351,100], [10455,72], [10491,75], [10525,100], [10596,89], [10637,74],
    [10673,72], [10717,74], [10769,100], [10800,75], [10862,89], [10924,69], [11051,66], [11097,92],
    [11147,81], [11176,100], [11272,100], [11304,100], [11409,100], [11495,100], [11530,100], [11599,100],
    [11621,93], [11682,62], [11749,100], [11808,100], [12061,72], [12080,76], [12107,83], [12139,100],
    [12186,100], [12204,100], [12236,83], [12281,100], [12314,100], [12343,84], [12373,100], [12439,100],
    [12471,71], [12502,76], [12534,82], [12574,91], [12593,71], [12662,100], [12687,100], [12722,100],
    [12780,94], [12882,100], [12946,100], [12967,72], [13006,100], [13033,63], [13197,69], [13323,96],
    [13346,66], [13368,91], [13387,100], [13447,100], [13510,100], [13609,65], [13670,100], [13694,61],
    [13732,85], [13775,62], [13820,92], [13891,100], [13955,100], [13985,64], [14020,100], [14240,72],
    [14287,75], [14335,61], [14366,70], [14462,74], [14589,75], [14633,61], [14714,100], [14767,66],
    [14839,69], [14934,58], [14967,100], [15044,79], [15065,67], [15095,58], [15265,68], [15297,72],
    [15344,83], [15393,78], [15550,97], [15598,69], [15642,59], [15724,100], [15831,85], [15850,80],
    [15929,66], [15977,75], [16102,67], [16230,100], [16323,83], [16355,75], [16481,100], [16511,100],
    [16554,93], [16575,88], [16608,100], [16705,100], [16735,100], [16763,100], [16795,68], [16860,100],
    [16883,92], [16926,100], [16955,100], [16988,100], [17017,69], [17035,100], [17058,58], [17082,100],
    [17114,100], [17148,95], [17178,99], [17208,100], [17239,100], [17272,100], [17364,100], [17397,100],
    [17493,100], [17525,66], [17619,100], [17713,100], [17743,100], [17869,100], [18092,65], [18124,100],
    [18228,88], [18347,94], [18377,100], [18424,74], [18503,100], [18581,87], [18629,100], [18725,82],
    [18756,100], [18787,91], [18850,94], [18882,100], [18977,96], [19008,100], [19072,63], [19103,100],
    [19134,100], [19258,100], [19292,76], [19357,100], [19386,100], [19562,67], [19593,68], [19611,100],
    [19641,100], [19767,100], [19845,97], [19893,100], [19944,76], [19972,100], [20019,100], [20049,63],
    [20113,86], [20145,100], [20269,81], [20302,100], [20332,100], [20350,100], [20384,100], [20413,100],
    [20443,90], [20523,100], [20570,75], [20651,100], [20709,65], [20746,65], [20782,69], [20903,100],
    [20965,90], [20997,79], [21030,100], [21123,83], [21157,100], [21189,93], [21235,69], [21281,87],
    [21375,90], [21404,96], [21452,100], [21535,100], [21601,100], [21661,100], [21727,100], [21763,75],
    [21788,100], [21849,91], [21915,100], [21975,79], [22041,100], [22133,100], [22165,100], [22229,79],
    [22293,83], [22356,100], [22415,100], [22478,100], [22616,100], [22651,77], [22670,86], [22692,65],
    [22725,100], [23274,62], [23303,100], [23398,100], [23428,92], [23475,76], [23555,70], [23621,100],
    [23639,78], [23657,100], [23732,69], [23751,100], [23810,89], [23842,100], [23880,100], [23910,92],
    [23936,99], [24218,87], [24265,100], [24311,100], [24343,100], [24407,100], [24441,100], [24469,73],
    [24498,100], [24565,100], [24586,64], [24630,93], [24691,64], [24721,86], [24765,78], [24789,74],
    [24853,100], [25006,100], [25072,100], [25103,100], [25137,100], [25232,72], [25326,70], [25452,100],
    [25483,100], [25514,96], [25577,100], [25643,100], [25700,100], [25750,93], [25798,100], [25825,73],
    [25862,74], [25917,100], [26018,100], [26047,65], [26081,84], [26109,64], [26145,100], [26196,94],
    [26219,77], [26247,70], [26301,100], [26335,81], [26384,100], [26408,77], [26429,81], [26463,100],
    [26505,89], [26523,95], [26619,100], [26651,85], [26808,100], [26855,100], [26933,96], [27006,81],
    [27028,81], [27053,91], [27121,100], [27215,79], [27281,87], [27480,95], [27517,83], [27535,100],
    [27606,97], [27632,100], [27665,72], [27825,95], [27869,100], [27913,100], [27949,100], [27981,95],
    [28019,97], [28043,100], [28093,90], [28132,97], [28167,100], [28231,84], [28272,79], [28321,100],
    [28352,100], [28386,100], [28477,100], [28542,79], [28571,99], [28631,81], [28654,71], [28680,82],
    [28871,97], [28896,75], [28925,100], [28988,80], [29014,100], [29104,100], [29153,98], [29192,100],
    [29239,100], [29261,78], [29309,81], [29352,100], [29388,88], [29422,100], [29444,76], [29468,91],
    [29546,73], [29680,76], [29712,100], [29746,91], [29793,91], [29868,99], [29915,100], [29933,100],
    [29962,100], [30011,100], [30105,100], [30152,100], [30184,100], [30209,82], [30232,100], [30255,100],
    [30337,94], [30381,100], [30400,71], [30438,89], [30484,100], [30525,100], [30543,100], [30629,83],
    [30671,93], [30736,100], [30757,100], [30856,100], [30875,75], [30944,100], [30971,74], [31078,99],
    [31112,99], [31157,77], [31252,100], [31347,87], [31388,81], [31428,72], [31465,76], [31569,100],
    [31673,71], [31743,100], [31823,91], [31850,79], [31868,100], [31921,84], [31953,100], [31993,100],
    [32066,100], [32105,100], [32136,99], [32168,100], [32195,100], [32223,100], [32246,99], [32270,100],
    [32395,72], [32441,73], [32576,100], [32720,99], [32739,100], [32774,92], [32829,100], [32899,73],
    [32931,98], [33029,74], [33091,85], [33150,81], [33297,66], [33330,100], [33350,83], [33388,61],
    [33409,100], [33474,78], [33500,62], [33532,100], [33593,100], [33692,100], [33725,99], [33852,100],
    [33890,100], [33974,82], [34010,97], [34037,100], [34069,75], [34104,63], [34262,70], [34291,69],
    [34331,67], [34361,100], [34393,100], [34424,100], [34443,100], [34472,100], [34514,100], [34546,100],
    [34673,94], [34696,95], [34736,100], [34811,72], [34898,100], [34919,73], [35111,100], [35178,100],
    [35241,100], [35294,82], [35331,94], [35381,88], [35431,100], [35497,100], [35523,78], [35555,100],
    [35586,97], [35619,100], [35665,69], [35683,100], [35706,71], [35727,72], [35748,100], [35822,100],
    [35901,100], [35930,78], [35963,100], [36021,100], [36123,100], [36186,100], [36246,83], [36276,84],
    [36333,100], [36360,92], [36441,68], [36473,76], [36566,99], [36604,100], [36655,100], [36674,100],
    [36704,100], [36727,68], [36747,100], [36801,100], [36833,81], [36885,100], [36914,77], [36937,88],
    [37060,69], [37103,93], [37150,100], [37191,83], [37228,100], [37264,100], [37420,100], [37438,96],
    [37500,74], [37561,71], [37623,68], [37645,100], [37685,100], [37710,89], [37843,68], [37894,100],
    [37939,100], [37979,100], [37999,82], [38023,92], [38047,84], [38072,82], [38095,92], [38144,70],
    [38167,97], [38189,72], [38230,82], [38272,100], [38301,81], [38331,100], [38364,83], [38397,84],
    [38429,100], [38509,97], [38535,100], [38561,97], [38579,84], [38638,100], [38659,100]
  ]
};

// 02 — an iris in cast glass. The album renderer owns the only GL context.
// All pose changes use the media clock, so a seek reproduces the same bloom.
(() => {
  'use strict';
  // 02.mp3, 10 ms hops. Seconds, strength, estimated harmonic hold. Words from LRC + four repeated phrases.
const irisNotes = {
  pulse:[[22.23,.24],[22.7,1.0],[23.18,.93],[23.65,.88],[24.11,.28],[24.44,1.0],[24.76,.23],[25.24,.99],[25.7,.85],[26.02,.27],[26.33,.99],[26.95,.97],[27.45,1.0],[27.76,.94],[28.07,.89],[28.85,.94],[29.18,.26],[29.47,.98],[29.81,.23],[30.28,.99],[30.58,.86],[31.22,.92],[32.0,1.0],[32.31,.99],[32.81,.96],[33.28,.94],[33.61,.27],[33.92,.99],[34.53,.97],[35.33,.92],[35.79,.92],[36.09,.3],[36.42,.97],[36.71,.23],[37.04,1.0],[37.55,.99],[37.86,.93],[38.32,.96],[38.64,.45],[38.96,.95],[39.58,1.0],[39.91,.29],[40.38,1.0],[40.84,.92],[41.47,1.0],[42.11,.98],[42.59,.29],[43.08,.87],[44.02,.94],[45.58,.94],[45.92,.34],[46.22,.24],[46.54,.91],[47.06,.27],[47.36,.25],[47.67,.28],[47.96,.99],[49.07,.94],[49.34,.2],[50.17,.23],[50.48,.99],[50.79,.7],[51.15,.27],[51.6,.87],[52.08,.32],[52.37,.32],[52.71,.61],[53.02,.93],[54.12,.94],[55.24,.25],[55.69,.95],[56.03,.37],[56.33,.36],[56.63,.92],[57.15,.32],[57.43,.3],[57.77,.71],[58.24,.96],[59.17,.86],[59.98,.25],[60.3,.26],[60.75,.94],[61.07,.3],[61.4,.34],[61.69,.89],[62.17,.96],[62.63,.98],[63.11,.93],[63.9,.24],[64.22,.89],[65.33,.69],[65.79,.91],[66.15,.34],[66.61,.89],[67.86,.59],[68.18,.88],[68.69,.26],[69.27,.89],[70.08,.23],[70.41,.61],[70.86,.91],[71.24,.3],[71.83,.89],[72.3,.92],[72.77,.97],[73.23,.92],[73.7,.23],[74.32,.92],[75.44,.69],[75.92,.84],[76.23,.31],[76.86,.87],[77.48,.28],[77.96,.66],[78.26,.93],[78.57,.28],[78.92,.29],[79.38,.88],[80.49,.58],[80.96,.84],[81.34,.23],[81.9,.93],[82.21,.29],[82.54,.9],[82.84,.96],[83.15,.44],[101.34,.73],[101.65,.85],[101.98,.81],[102.29,.74],[102.6,.84],[103.05,.84],[103.55,.96],[103.87,.94],[104.19,.25],[104.64,.93],[105.27,.93],[105.76,.24],[106.08,.9],[106.54,.85],[107.17,.94],[107.81,.95],[108.29,.92],[108.61,.98],[108.93,.93],[109.57,.9],[110.33,.97],[110.69,.31],[111.14,.86],[111.6,.81],[112.23,.94],[112.86,.88],[113.34,.88],[113.65,.91],[113.97,.87],[114.28,.25],[114.74,.93],[115.37,.93],[116.18,.95],[116.65,.87],[117.27,.9],[117.9,.93],[118.4,.96],[118.7,.97],[119.01,.92],[119.8,.96],[120.13,.3],[120.42,.98],[120.94,.26],[121.24,.9],[121.69,.9],[122.3,.97],[122.67,.3],[122.96,.95],[123.26,.32],[123.56,.28],[123.9,.86],[124.54,.92],[125.15,.95],[125.64,.87],[126.41,.98],[127.05,.99],[127.68,.91],[128.18,.81],[128.49,.81],[128.97,.89],[129.29,.26],[129.6,.87],[130.22,.94],[130.86,.83],[131.15,.23],[131.49,.89],[132.13,.87],[132.75,.86],[133.24,.88],[133.54,.23],[133.86,.91],[134.65,.88],[135.28,.85],[135.89,.89],[136.38,.93],[137.18,.89],[137.64,.88],[137.94,.23],[138.28,.89],[138.58,.9],[138.9,.91],[139.7,.86],[140.32,.9],[140.97,.89],[141.44,.95],[141.92,.89],[142.24,.86],[142.56,.83],[143.17,.87],[143.63,.23],[143.98,1.0],[144.28,.92],[144.92,.96],[145.56,.92],[146.03,.24],[146.5,.97],[146.96,.91],[147.28,.32],[147.6,.95],[148.2,1.0],[148.71,1.0],[149.03,1.0],[149.34,.92],[149.73,.28],[150.15,.96],[150.75,1.0],[151.1,.28],[151.55,1.0],[151.85,.92],[152.16,.24],[152.66,1.0],[153.0,.25],[153.27,1.0],[153.58,.97],[154.07,.99],[154.54,.97],[154.88,.31],[155.19,.95],[155.78,.99],[156.13,.27],[156.6,1.0],[157.06,.93],[157.38,.27],[157.72,.98],[158.02,.23],[158.33,.98],[158.81,1.0],[159.13,.99],[159.44,.89],[159.92,.31],[160.25,.99],[160.85,.99],[161.19,.27],[161.65,.96],[162.12,.97],[162.43,.38],[162.76,.99],[163.39,.99],[163.68,.24],[164.15,.96],[165.1,.22],[166.87,.94],[167.32,.22],[167.59,.23],[168.58,.23],[168.91,.73],[169.39,.96],[169.7,.35],[170.16,.28],[170.81,.23],[171.14,.22],[171.55,.37],[171.91,.93],[172.33,.26],[172.72,.37],[173.12,.25],[173.66,.22],[173.97,.68],[174.43,.91],[174.76,.24],[176.97,.95],[178.69,.27],[179.01,.75],[179.48,.96],[180.57,.34],[181.57,.34],[182.0,.95],[183.46,.6],[183.91,.57],[184.54,.91],[185.49,1.0],[186.28,.32],[187.05,.92],[188.02,.91],[188.34,.27],[189.11,.72],[189.44,.87],[190.55,.89],[191.32,.33],[191.64,.27],[192.1,.94],[192.39,.23],[193.06,.93],[193.85,.39],[194.14,.71],[194.63,.83],[195.05,.29],[195.61,.91],[195.91,.27],[196.38,.25],[196.74,.27],[197.16,.96],[197.66,.33],[198.12,.91],[198.59,.3],[199.21,.72],[199.7,.91],[200.06,.26],[200.63,.91],[201.29,.24],[201.8,.27],[202.2,.95],[202.55,.32],[202.85,.24],[203.16,.96],[203.49,.26],[203.81,.28],[204.3,.63],[204.75,.78],[205.22,.87],[205.53,.23],[205.83,.94],[206.51,.93],[207.12,.91],[207.76,.92],[208.05,.28],[208.36,.95],[209.01,.89],[209.5,.3],[209.81,.87],[210.28,.91],[210.58,.38],[211.07,.93],[211.55,.92],[211.88,.63],[212.34,.88],[212.82,.88],[213.11,.35],[213.6,.93],[214.07,.83],[214.39,.33],[214.85,.88],[215.33,.91],[215.63,.24],[215.94,.96],[216.61,.89],[216.92,.61],[217.38,.87],[217.87,.95],[218.17,.3],[218.46,.93],[219.13,.86],[219.44,.63],[219.73,.97],[220.05,.22],[220.4,.9],[220.68,.38],[221.18,.93],[221.66,.9],[221.94,.67],[222.29,.78],[222.59,.87],[223.06,.84],[223.55,.83],[224.02,.88],[224.34,.82],[224.83,.97],[225.13,.9],[225.45,.29],[225.9,.98],[226.53,.92],[227.36,.94],[227.82,.87],[228.46,.94],[228.76,.3],[229.08,.93],[229.55,.95],[229.87,.9],[230.18,.95],[230.97,.94],[231.32,.24],[231.6,.95],[232.09,.28],[232.39,.95],[232.71,.95],[233.49,.95],[233.83,.3],[234.13,.97],[234.6,.91],[234.9,.9],[235.23,.98],[236.01,.94],[236.32,.22],[236.65,.96],[237.46,.93],[237.92,.89],[238.56,1.0],[239.18,.94],[239.65,.98],[239.97,.91],[240.3,.89],[240.93,.92],[241.43,.27],[241.7,.99],[242.13,.21],[242.49,.93],[242.95,.91],[243.58,.96],[243.86,.25],[244.25,.94],[244.68,.32],[245.18,.92],[245.8,.86],[246.26,.92],[246.59,.22],[246.9,.85],[247.67,.96],[248.31,.98],[248.78,.9],[249.45,.87],[249.76,.83],[250.07,.91],[250.71,.89],[251.34,.94],[251.71,.27],[252.13,.8],[252.61,.93],[252.92,.56],[253.21,.23],[253.56,.6],[253.87,.88],[254.34,.84],[254.82,.36],[255.12,.85],[255.45,.24],[255.75,.87],[256.38,.9],[256.7,.27],[257.15,.89],[257.79,.94],[258.43,.9],[258.89,.87],[259.55,.91],[259.85,.93],[260.33,.87],[260.96,.89],[261.43,.92],[261.9,.28],[262.24,.9],[262.69,.9],[263.17,.9],[263.66,.41],[264.13,.83],[264.45,.88],[264.93,.93],[265.25,.98],[268.04,.2],[268.42,.23],[274.24,.52],[274.71,.74],[275.03,.34],[275.35,.97],[275.64,.21],[276.44,.95],[277.53,1.0],[278.02,1.0],[278.49,1.0],[278.96,.93],[279.77,.23],[280.07,.95],[280.37,.99],[280.78,.22],[281.49,.95],[281.78,.22],[282.29,.22],[282.59,.97],[282.88,.98],[283.24,.86],[283.54,.84],[283.87,.69],[284.19,.78],[284.6,.92],[284.94,.81],[285.41,1.0],[286.06,.23],[286.53,.97],[287.13,.98],[287.95,.96],[288.26,.97],[288.63,.22],[289.05,.95],[289.4,.3],[289.68,1.0],[290.16,.99],[290.48,1.0],[290.8,1.0],[291.6,.96],[291.9,.23],[292.21,.99],[293.0,.98],[293.33,.97],[293.66,.23],[294.12,.96],[294.42,.28],[294.72,.97],[295.21,.98],[295.52,.94],[295.86,1.0],[296.17,.23],[296.51,1.0],[297.26,1.0],[298.06,.98],[298.54,.94],[299.17,.95],[299.78,1.0],[300.26,.99],[300.57,.94],[300.91,.98],[301.55,.98],[302.0,.34],[302.33,.99],[302.65,.99],[303.11,1.0],[303.57,.94],[304.39,1.0],[304.85,.92],[305.13,1.0],[305.5,.51],[305.8,.9],[306.11,.93],[306.43,.95],[306.75,.93],[307.08,.89],[307.4,.95],[307.71,.96],[308.02,.87],[308.34,.88],[308.64,.95],[308.98,.93],[309.43,.92],[309.91,.9],[310.22,.9],[310.71,.88],[311.16,.96],[311.51,.96],[311.82,.88],[312.14,.98],[312.44,.93],[312.77,.9],[313.24,.87],[313.72,.94],[314.03,.92],[314.5,.92],[314.82,.88],[315.28,.93],[315.58,.23],[315.92,.93],[316.2,.97],[316.53,.98],[316.82,.91],[317.17,.83],[317.47,.93],[317.79,.92],[318.1,.92],[318.42,.97],[318.74,.91],[319.07,.91],[319.54,.95],[319.86,.92],[320.33,.92],[320.8,.92],[321.26,.96],[321.61,.91],[322.06,.92],[322.39,.91],[322.86,.94],[323.49,.94],[323.81,.96],[324.28,.94],[324.92,.93],[325.36,.95],[325.84,1.0],[326.17,.96],[326.97,.95],[327.6,.98],[328.05,.22],[328.41,.96],[328.71,.85],[329.49,.89],[329.78,.29],[330.1,1.0],[330.6,.96],[330.91,.99],[331.22,.95],[331.86,.97],[332.33,.25],[332.65,1.0],[333.15,.26],[333.45,1.0],[333.91,.95],[334.54,.98],[334.86,.29],[335.17,.91],[335.65,.94],[335.95,.92],[336.28,.99],[336.64,.25],[337.07,.98],[337.7,.94],[338.5,.95],[338.96,.93],[339.61,.94],[340.23,.99],[340.69,.94],[341.02,1.0],[341.34,1.0],[341.98,.92],[342.48,.26],[342.75,.97],[343.05,.85],[343.55,.81],[345.12,1.0],[345.44,.82],[346.07,1.0],[346.39,.97],[347.04,.94],[347.49,.91],[347.8,.92],[348.28,.96],[348.59,.95],[348.9,.99],[349.7,.93],[350.01,.93],[350.32,.93],[350.8,.93],[351.12,.93],[351.42,.97],[352.23,.99],[352.54,.94],[352.84,.96],[353.33,1.0],[353.66,.96],[354.12,.89],[354.46,.91],[354.9,.78],[355.39,.9],[355.68,.86],[356.17,.95],[356.51,.95],[356.82,.3],[357.29,.95],[357.6,.92],[357.89,.92],[358.39,.97],[358.7,.84],[359.02,.93],[359.47,.24],[359.8,.91],[360.07,.25],[360.44,.97],[360.91,.91],[361.21,.88],[361.53,.93],[362.33,.97],[362.68,.78],[362.95,.84],[363.26,.92],[363.73,.77],[364.22,.87],[364.71,.94],[365.05,.26],[365.37,.76],[365.8,.86],[366.12,.79],[366.58,.92],[366.88,.91],[367.5,.94],[368.0,.93],[368.34,.95],[368.68,1.0],[368.99,.92],[369.46,.92],[369.74,.28],[370.07,.88],[370.53,.98],[370.84,.27],[371.18,.97],[371.64,.97],[371.97,.96],[372.46,.93],[373.06,.99],[373.39,1.0],[373.88,.99],[374.19,.93],[374.68,.97],[375.14,.99],[375.6,.93],[375.99,.8],[376.37,.8],[376.68,.9],[377.13,.95],[377.61,.93],[377.93,.98],[378.43,.99],[378.79,1.0],[379.08,.92],[379.56,.9],[379.86,.23],[380.16,.9],[380.47,.97],[380.94,.28],[381.29,.99],[381.75,.98],[382.07,.96],[382.7,1.0],[383.01,.96],[383.49,1.0],[383.97,.95],[384.29,.93],[384.75,.97],[385.23,.98],[385.71,1.0],[386.34,.33],[386.73,.24]],
  shine:[[2.34,.8,.34],[4.39,.33,.64],[8.19,.33,1.8],[8.97,.43,.52],[11.17,.52,.23],[12.28,.44,.35],[19.06,.33,.41],[21.27,.42,.25],[22.08,1.0,.26],[22.7,1.0,1.8],[23.33,.73,1.8],[24.11,.51,.67],[24.6,.58,1.8],[25.38,.48,.57],[25.85,.54,.75],[26.64,.48,.65],[27.13,.54,1.8],[27.75,.44,1.8],[28.37,.52,1.8],[29.16,.53,1.8],[29.66,.67,.59],[30.47,.42,.52],[30.91,.56,.79],[31.54,.51,.78],[32.16,.69,1.67],[32.63,.44,1.25],[33.44,.5,1.8],[34.22,.59,1.8],[34.7,.51,1.8],[35.47,.42,.7],[35.94,.54,1.8],[36.72,.5,1.8],[37.2,.53,1.8],[37.84,.44,.82],[38.48,.52,1.8],[39.26,.59,1.8],[39.75,.57,1.32],[41.31,.48,.4],[42.67,.71,.25],[43.54,.52,.99],[44.32,.61,.59],[44.8,.65,.73],[45.3,.41,.21],[46.06,.66,1.8],[46.86,.61,.21],[47.32,.7,1.8],[47.89,.45,.23],[48.58,.69,1.8],[49.37,.52,.55],[49.85,.69,.73],[50.47,.49,.21],[51.12,.94,.75],[51.59,.57,.24],[52.7,.92,.26],[53.16,.9,.21],[53.62,.56,1.8],[54.41,.54,.51],[54.91,.57,.59],[55.68,.43,.62],[56.16,.8,.83],[56.63,.55,.34],[57.43,1.0,.37],[58.06,.66,.21],[58.7,.89,.79],[59.16,.58,.54],[59.98,.84,.62],[60.59,.7,.21],[61.22,.78,.73],[61.68,.81,.32],[62.48,.83,1.1],[62.94,.8,.23],[63.46,.6,.27],[64.21,.5,.28],[65.0,.89,1.8],[66.12,1.0,.21],[66.76,.66,.21],[67.36,.82,.21],[67.84,1.0,.21],[68.34,.57,.21],[69.13,.81,.21],[69.63,.71,.21],[70.4,.9,.3],[70.85,.56,.71],[71.33,.97,.93],[72.11,.72,1.8],[72.6,.58,.48],[73.07,.45,.87],[73.54,.91,.27],[74.16,.6,.56],[74.66,.74,.33],[75.1,.95,.3],[76.38,1.0,.21],[77.63,.98,.22],[78.1,.75,1.8],[78.88,.97,.62],[79.37,.69,.21],[80.17,.82,.44],[80.95,.61,1.8],[81.43,.9,.8],[82.21,.99,1.8],[82.71,.47,1.25],[83.14,.9,.5],[84.03,.91,.63],[84.81,1.0,.38],[85.46,1.0,1.8],[86.02,1.0,1.26],[86.72,.51,.44],[87.3,1.0,.34],[87.91,.76,.25],[88.43,1.0,1.18],[89.16,.8,.51],[90.4,.73,.44],[91.01,.62,1.24],[91.56,.67,.93],[92.14,.57,1.11],[93.48,1.0,.93],[94.13,.7,1.8],[94.74,1.0,.46],[95.34,1.0,.74],[96.07,.94,.24],[96.8,.69,.4],[97.3,1.0,.3],[97.9,.88,1.8],[98.53,.83,1.4],[99.33,.71,.57],[100.8,1.0,.23],[101.63,.89,1.21],[102.28,.81,.75],[102.74,.69,.25],[103.6,.83,.32],[104.21,.66,1.8],[105.22,.81,.34],[105.98,.65,.47],[106.4,.68,.27],[107.33,.85,.22],[108.12,.85,.39],[108.65,.8,.34],[109.22,.76,.44],[109.92,.74,.56],[110.5,.44,1.8],[111.48,.8,.55],[112.09,.68,.38],[112.71,.94,.21],[113.36,.8,.21],[113.76,.8,.24],[114.28,.74,.33],[114.93,.79,.63],[115.54,.85,.21],[115.97,.62,.63],[116.5,.71,.31],[116.97,.58,.21],[117.47,.83,.21],[118.23,.73,.47],[119.12,.85,.29],[119.64,.77,.21],[120.1,.67,.38],[120.94,.8,.21],[121.84,.98,.24],[122.4,.61,.21],[122.8,.96,.21],[123.27,.55,.21],[123.74,.97,.28],[124.39,.88,.37],[125.12,.82,.39],[125.64,.93,.21],[126.15,.88,.21],[126.63,.85,.32],[127.23,.86,.58],[127.86,.69,.21],[128.48,.82,.51],[128.95,.84,.23],[129.45,.86,.39],[130.06,.59,.8],[130.65,.84,.63],[131.64,.69,1.46],[132.24,.8,.84],[132.79,.79,.33],[133.32,.54,.47],[133.86,.91,.29],[134.47,.92,.28],[135.1,.81,.51],[135.54,.77,.21],[136.24,.97,.25],[136.71,.93,.24],[137.34,.81,.81],[138.17,.85,.26],[138.67,.71,.21],[139.61,.8,.24],[140.2,.83,.82],[140.68,.8,.21],[141.2,.72,.68],[142.27,.77,1.45],[142.84,.73,.89],[143.48,.79,.34],[144.6,.54,.75],[145.38,.48,1.8],[145.86,.64,1.17],[146.32,.44,1.78],[147.13,.71,1.8],[147.88,.56,1.8],[148.36,.48,1.8],[148.82,.48,1.8],[149.66,.5,.76],[150.43,.58,1.27],[150.93,.52,1.38],[152.63,.48,.29],[153.78,.62,.33],[154.69,.49,1.8],[155.47,.56,1.8],[155.96,.56,.76],[156.41,.46,1.8],[157.22,.72,1.8],[157.99,.49,.62],[158.49,.58,.75],[158.94,.49,1.8],[159.88,.44,1.8],[160.52,.52,1.8],[161.0,.46,.75],[161.54,.45,.82],[162.28,.66,.78],[163.07,.54,.65],[163.9,.7,.25],[164.37,.74,.25],[164.8,.53,.67],[165.57,.48,.54],[166.06,.84,.7],[166.71,.33,1.8],[167.32,.94,1.45],[167.95,.82,.82],[168.58,.93,.21],[169.23,.75,.93],[169.86,1.0,.38],[170.33,.71,.28],[171.13,.75,.79],[171.75,.68,.7],[172.37,1.0,.79],[173.19,.37,.39],[173.96,.76,.37],[174.43,.89,.21],[174.91,.96,1.03],[175.36,.8,.67],[176.17,.83,.44],[176.78,.36,1.8],[177.42,1.0,1.8],[178.07,.91,.47],[178.66,1.0,.23],[179.37,.74,.54],[179.96,.89,.88],[180.43,.53,.45],[181.22,1.0,1.8],[181.85,.73,1.8],[182.49,.8,.73],[182.97,.64,.23],[183.74,.87,1.41],[184.38,.73,.74],[185.01,.92,.21],[185.48,.52,.34],[186.27,1.0,.38],[186.9,.36,.75],[187.54,1.0,.36],[188.01,.64,.21],[188.79,1.0,.41],[189.59,.96,.21],[190.05,.92,1.61],[190.71,.79,.21],[191.32,.8,.91],[191.93,.79,.26],[192.57,1.0,.76],[193.05,.58,.24],[193.85,.91,.59],[194.4,.83,.51],[195.14,.64,.59],[195.93,.89,.3],[196.38,.81,.34],[197.01,.35,1.8],[197.64,.93,.25],[198.11,.95,.21],[198.9,.98,.48],[199.69,.58,.52],[200.18,1.0,.48],[200.62,.74,1.8],[201.43,1.0,.23],[201.9,.85,.26],[202.67,.93,.56],[203.15,.74,.28],[204.12,.82,1.47],[204.6,.47,.8],[205.22,1.0,.59],[205.68,.7,.38],[206.49,1.0,.89],[207.28,.93,.24],[207.97,.77,.54],[208.53,.75,.34],[209.01,1.0,.21],[209.88,.78,1.26],[210.52,.86,.36],[211.06,.61,1.8],[211.87,1.0,.24],[212.32,.76,1.31],[212.78,.82,.87],[213.58,.76,1.8],[214.06,.64,1.8],[214.51,.76,1.8],[215.33,.87,.57],[216.17,.6,.38],[216.9,.84,.55],[217.56,.76,.87],[218.13,.77,.26],[218.73,.71,.21],[219.43,.78,.58],[220.08,1.0,.75],[220.64,.74,.21],[221.33,.88,.9],[221.94,.88,.26],[222.44,.49,1.06],[222.9,.85,1.01],[223.4,.98,.47],[224.15,.77,.35],[224.81,1.0,.28],[225.53,.78,.31],[226.14,.85,.51],[226.68,.73,.21],[227.23,.59,.35],[227.63,.71,.21],[228.29,.79,.43],[228.98,.68,.21],[229.4,.73,.39],[229.92,.81,.29],[230.47,.69,.84],[231.03,.76,.62],[231.47,.7,1.8],[232.45,.75,.23],[233.11,.7,.21],[233.56,.71,.3],[233.96,.88,.21],[234.63,.74,.21],[235.17,.86,.47],[236.04,.7,.84],[236.54,.88,.3],[237.64,.79,.22],[238.77,.84,.21],[239.47,.82,.99],[240.01,.73,.41],[240.43,.92,.25],[241.28,.71,.36],[242.17,.96,.21],[243.09,.96,.21],[244.05,.97,.21],[244.53,.58,.21],[244.99,.94,.24],[245.64,.8,.3],[246.29,.83,.51],[246.77,.75,.21],[247.44,.87,.21],[247.9,.86,.33],[248.53,.87,.21],[249.27,.84,.29],[250.05,.81,.37],[250.71,.77,.33],[251.37,.75,.51],[251.82,.7,.21],[252.31,.66,.51],[252.8,.73,1.54],[253.35,.82,1.01],[254.16,.73,.23],[255.15,.9,.31],[255.79,.75,.33],[256.43,.71,.45],[256.85,.75,.21],[257.52,.89,.21],[257.99,.94,1.45],[258.6,.87,.21],[259.36,.8,.28],[259.78,.66,.6],[260.49,.75,.28],[260.91,.71,.21],[261.52,.74,.34],[261.94,.81,1.19],[262.41,.63,.64],[263.0,.78,1.8],[263.6,.78,1.43],[264.26,.77,.79],[264.92,.8,.21],[266.2,.49,.37],[268.09,.39,1.8],[268.56,.4,.68],[269.63,.54,.78],[270.25,.53,.26],[271.24,.55,.96],[272.14,.58,1.8],[272.8,.65,1.56],[274.52,.47,1.8],[275.34,.92,1.04],[276.62,.7,1.51],[278.23,.65,.34],[278.69,.7,.56],[279.11,.54,.28],[279.75,.53,.36],[280.41,.48,.96],[281.35,.51,1.13],[282.32,.81,.22],[282.87,.68,.58],[283.83,.5,.75],[284.77,.93,.3],[285.17,.76,.21],[285.61,.7,.52],[286.06,.56,1.1],[286.78,.52,.38],[287.32,.75,.51],[288.75,.63,1.22],[289.24,.65,.73],[289.85,.78,.49],[290.33,.77,.79],[291.36,.69,.22],[291.91,.62,.21],[292.37,.58,1.8],[293.21,.53,.4],[293.64,.66,.47],[294.66,.58,.44],[295.57,.62,1.7],[296.17,.54,.92],[296.95,.48,.36],[297.43,.78,1.8],[297.87,.55,.76],[298.62,.58,.72],[299.46,.67,.67],[300.11,.45,1.13],[300.65,.61,.21],[301.22,.67,.21],[301.98,.62,.24],[302.53,.64,.26],[302.98,.53,.21],[304.02,.64,.23],[304.46,.59,.25],[304.98,.74,.33],[305.6,.86,.64],[306.26,.55,.37],[306.94,.64,.62],[307.54,.46,1.09],[308.42,.78,.28],[309.58,.61,.27],[310.05,.7,.71],[311.11,.77,.58],[311.52,.5,.41],[312.32,.73,.31],[313.58,.72,1.77],[314.25,.55,.31],[315.17,.53,.32],[316.34,.55,.85],[316.98,.65,.59],[317.42,.41,.93],[318.24,.63,.9],[318.66,.62,.93],[319.3,.7,.34],[319.83,.53,.23],[321.03,.75,.21],[321.9,.51,.21],[322.68,.49,1.8],[323.14,.41,1.2],[323.63,.57,.32],[324.09,.63,.48],[324.57,.58,.57],[325.06,.68,.21],[325.84,1.0,.36],[326.5,.74,.45],[327.28,.82,.66],[327.85,.67,.21],[328.67,.79,.21],[329.65,.77,.21],[330.35,.73,.21],[330.9,.76,.31],[331.37,.58,.21],[331.81,.71,.21],[332.38,.69,.38],[333.54,.77,.21],[334.47,.76,.37],[335.32,.78,.21],[335.75,.79,.55],[336.6,.8,.21],[337.25,.82,.58],[337.84,.66,.21],[338.35,.74,.6],[338.91,.79,.21],[339.47,.82,.21],[340.37,.77,.21],[340.77,.72,1.8],[341.33,.78,.33],[342.2,.72,.55],[342.61,.6,.24],[343.92,.91,.21],[344.4,.85,.21],[345.15,.92,.28],[345.76,1.0,.24],[346.72,.73,.49],[347.64,.75,.22],[348.47,.9,.21],[348.97,.72,1.8],[349.66,.66,.54],[350.17,.73,.68],[351.28,.7,.26],[352.41,.76,.89],[352.93,.73,.3],[353.49,.65,.51],[353.96,.57,1.33],[354.44,.82,.85],[355.11,.84,.25],[355.53,.55,1.22],[356.01,.87,.21],[356.41,.77,.21],[356.83,.76,.31],[357.48,.9,.58],[358.02,.66,1.8],[358.58,.89,.24],[359.1,.83,.24],[359.64,.78,.79],[360.4,.82,.48],[360.88,.68,.53],[361.33,.79,1.8],[361.85,.92,.39],[362.47,.69,.86],[362.95,.82,.21],[363.57,.59,1.54],[364.41,.85,1.64],[365.15,.69,.9],[365.65,.87,.45],[366.71,.61,1.05],[367.19,.71,.61],[367.65,.69,.51],[368.49,.67,.25],[369.35,.66,.87],[370.53,.57,.23],[371.36,.61,.49],[371.77,.63,.98],[372.62,.67,.28],[373.55,.71,.21],[374.36,.67,.87],[375.6,.62,.34],[376.4,.59,.21],[377.08,.63,.64],[378.26,.66,.57],[378.95,.6,.21],[379.38,.68,.21],[379.84,.7,.71],[380.33,.65,.92],[381.08,.8,.21],[382.01,.61,.42],[382.42,.68,.21],[382.83,.64,1.8],[383.37,.67,.25],[384.44,.76,.94],[385.38,.76,.43]],
  words:[42.68,52.28,62.78,65.98,66.65,67.32,73.12,76.08,76.7,77.34,83.0,92.8,101.42,111.02,113.72,120.72,163.94,173.96,183.9,187.18,187.86,188.49,194.16,197.38,198.0,198.63,204.22,212.64,223.3,232.32,234.94,241.86,326.04,333.26,336.04,342.92]
};

  const pi=Math.PI, tau=pi*2, sin=Math.sin, cos=Math.cos;
  const clamp=x=>Math.max(0,Math.min(1,x));
  const mix=(a,b,t)=>a+(b-a)*t;
  function rise(t,a,b){const u=clamp((t-a)/(b-a));return u*u*(3-2*u);}
  function span(t,a,b,c,d){return rise(t,a,b)*(1-rise(t,c,d));}
  // The lyric clock runs in all three views, even when the renderer sleeps.
  // Fade the existing scroll container only; don't change LRC or seek indices.
  let lyricFade=1, mutedLine=null;
  window.__hueIrisLyrics=function(node,num,t,idx){
    if(num!=='02' && lyricFade===1 && !mutedLine)return;
    let gain=1, previous=null;
    if(num==='02'){
      const resume=t<200?163.94:326.04;
      const out=t<200?129.1:249.75;
      gain=1-span(t,out,out+3.12,resume-1.82,resume+.32)-rise(t,354.1,359.1);
      // Reintroduce the upcoming line first. The old refrain must not
      // light up again just before the next phrase becomes active.
      if(t>resume-1.82 && t<resume-.15)previous=node.children[idx];
    }
    if(previous!==mutedLine){
      if(mutedLine)mutedLine.style.removeProperty('visibility');
      mutedLine=previous;
      if(previous)previous.style.visibility='hidden';
    }
    if(gain===lyricFade)return;
    if(gain===1)node.style.removeProperty('--hue-lyric-gain');
    else node.style.setProperty('--hue-lyric-gain',gain.toFixed(4));
    if(gain<.015)node.style.setProperty('visibility','hidden','important');
    else if(lyricFade<.015)node.style.removeProperty('visibility');
    lyricFade=gain;
  };
  function eventAt(a,t) {
    let lo=0, hi=a.length;
    while(lo<hi) {
      const m=(lo+hi)>>1;
      if((typeof a[m]==='number'?a[m]:a[m][0])<=t) lo=m+1;
      else hi=m;
    }
    return lo-1;
  }
  // Integrate overlapping highlights in three radial directions. A fresh
  // attack never resets another petal, including when seeking into a chord.
  const tailLength=irisNotes.shine.reduce((m,n)=>Math.max(m,n[2]+.36),0);
  function harmonics(t,hi) {
    const power=[0,0,0], travel=[0,0,0];
    let sustain=0;
    for(let j=hi;j>=0;j--){
      const [on,level,hold]=irisNotes.shine[j], age=t-on;
      if(age>tailLength)break;
      const a=level*span(age,0,.075,hold*.65,hold+.36);
      const slot=j%3;
      power[slot]+=a;
      travel[slot]+=a*rise(age,0,hold+.13);
      sustain=Math.max(sustain,a);
    }
    for(let i=0;i<3;i++)travel[i]/=Math.max(.001,power[i]);
    return {sustain,power,travel};
  }
  function cueAt(t,reduced) {
    const idx=eventAt(irisNotes.pulse,t), hi=eventAt(irisNotes.shine,t);
    const lyric=eventAt(irisNotes.words,t);
    const beat=irisNotes.pulse[idx];
    const dt=beat?t-beat[0]:12;
    const sung=lyric>=0?t-irisNotes.words[lyric]:12;
    const hit=beat?beat[1]*rise(dt,0,.055)*Math.exp(-dt*5.2):0;
    const {sustain,travel,power}=harmonics(t,hi);
    const word=rise(sung,0,.12)*Math.exp(-sung*1.32);
    // Two ripples can coexist in the three-syllable phrases.
    const voice=[];
    for(let i=0;i<2;i++){
      const a=lyric>=i?t-irisNotes.words[lyric-i]:10;
      voice.push(rise(a,0,1.36),span(a,0,.12,.58,1.62));
    }
    const call=span(t,100.5,102.8,123,132)+span(t,222.5,224.8,248,261);
    const vanish=span(t,203.15,211.6,217.6,224.85);
    const thorn=span(t,163.94,171.2,202.9,209.5);
    const river=span(t,234.94,255,309,327);
    const sink=span(t,325.8,334.4,335.2,342.92);
    const dawn=span(t,331.25,337.2,341.8,351);
    const memory=span(t,205.2,211.3,218.7,224.9);
    const garden=rise(t,342.92,349.1);
    const calm=span(t,263.45,268,273.9,279.8);
    const glassWind=span(t,130,135,151,158);
    const autumn=span(t,154.8,162.7,165,173);
    const lift=span(t,276,285,302,312);
    const gather=span(t,304.4,318.3,325.8,334);
    const radiance=span(t,371,377.8,385.75,387.6);
    const silent=rise(t,386.32,390.95);
    const space=span(t,129.1,138.8,153.5,163.8)+span(t,249.75,261,313,325.85)+rise(t,354.1,367);
    const motion=reduced? .18:1;
    const triplet = [65.98,76.08,187.18,197.38].findIndex(start=>t>=start && t<start+2.13);
    const accent=triplet<0 ? -1 : lyric-[3,7,17,21][triplet];
    const clock=reduced?0:Math.min(386,t)+1.58*(1-Math.exp(-Math.max(0,t-386)/1.58));
    const unfurl=.09+.44*rise(t,22.1,29)-.14*rise(t,52.28,61)+.23*rise(t,82.8,90)+
      .38*rise(t,101.42,104.8)-.28*rise(t,142,161)-.23*rise(t,164,183)+
      .48*rise(t,221.6,227.25)-.36*rise(t,254,281)-.43*rise(t,326.04,334)+.82*rise(t,336.04,345);
    return {t,clock,hit:hit*motion,word:word*motion,sustain:sustain*motion,
      voice,travel,power,dawn,memory,
      glassWind,autumn,lift,gather,radiance,space,
      call,vanish,thorn,river,sink,garden,calm,silent,motion,unfurl,accent,
      flutter:beat?sin(dt*18)*Math.exp(-dt*5.4)*beat[1]*motion:0,
      rose:span(t,209.1,214.5,219.8,226.4),warm:rise(t,333.9,344),
      veil:rise(t,0,4)};
  }

  // Petal surfaces share a throat and sweep along separate radial arcs.
  // Coordinates: u across the petal, v from the stem to the ruffled lip.
  function petalPoint(kind,seed,u,v,opened) {
    const fall=kind===0, upright=kind===1, style=kind===2;
    const t=v, angle=pi*t, wing=Math.pow(Math.max(.00001,sin(angle)),fall? .46:.62);
    const edge=Math.pow(Math.abs(u),2.6), f=seed*2.41;
    const pleat=sin(u*10+t*3+f)+.43*sin(u*19-t*7+f*.4)+.18*sin(u*39+v*8);
    const curl=(.32+.68*edge)*rise(t,.22,.94);
    const frill=sin(t*21+f*.72+u*2.8)+.31*cos(t*43-f+u*6.7)+.14*sin(61*t+7*u+f);
    let radius, height, half, cup;
    if(fall) {
      // A rising bridge falls away into the pendulous outer lobe.
      radius=.034+(1.03+.08*sin(f))*sin(t*1.65)+.13*sin(angle*2.1)*t;
      height=.07+.31*sin(t*3.3)-.42*t*t-.11*rise(t,.54,1);
      half=wing*(.083+.69*rise(t,.08,.67));
      cup=.124*(1-edge)*sin(t*pi*1.8)+.076*pleat*curl+.043*frill*edge*wing;
    } else if(upright) {
      radius=.03+.46*sin(angle*.88)+.075*sin(t*7+f)+.09*rise(t,.70,1);
      height=.04+t*(.99+.072*cos(f))+.045*wing;
      half=wing*(.11+.43*rise(t,0,.77));
      cup=-.25*edge*wing+.086*pleat*curl+.042*frill*edge*wing;
    } else if(style) {
      radius=.016+.66*t;
      height=.07+.4*sin(t*2.34)+.12*rise(t,.8,1);
      half=wing*(.04+.17*t);
      cup=-.08*edge*wing+.014*pleat*curl;
    } else if(kind===3) {
      return [.008*sin(8*v)+u*.037*(1-.55*v),-2.4+2.45*v,.028*Math.sqrt(1-u*u)];
    } else {
      const w=.10*Math.pow(Math.max(.0001,sin(angle)),.72);
      return [u*w+.035*sin(4*t),-1.9+2.28*t,.05+.55*t*t-.047*Math.abs(u)*wing];
    }
    const radialTilt=fall?rise(t,.26,.86)*1.72:upright?-pi*.48:0;
    radius+=cup*sin(radialTilt);
    height+=cup*cos(radialTilt);
    const shut=(fall? .17:upright? .14:.09)*wing+.024;
    const budY=t*(style? .7:fall?1.09:1.19);
    radius=mix(shut,radius,opened);
    height=mix(budY,height,opened);
    half*=mix(.33,1,opened);
    const ridge=.013*sin(14*u+t*2.8+f)*t+.013*sin(u*23-t*9)*edge;
    const x=u*half*(1+curl*.061*sin(t*18+f+u)+edge*.055*frill*t)+.088*sin(v*4+f)*wing*opened;
    const twist=(.19*sin(t*4+f)+.15*cos(f))*opened;
    height+=(fall?-.076:.062)*pleat*t*t*wing+.019*frill*edge*wing;
    return [x,height+x*twist+ridge,radius+.015*cos(u*10+t+f)*wing+.026*sin(t*9+u*7+f)*curl];
  }

  function surface(T,kind,seed,low) {
    const nx=kind>=3?6:low?34:52,ny=kind>=3?19:low?42:57;
    const uv=[],triangles=[];
    const pointSets=[[],[]];
    for(let j=0;j<=ny;j++) for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,k=j*(nx+1)+i;
      uv.push(u,v);
      for(let p=0;p<2;p++) pointSets[p].push(...petalPoint(kind,seed,2*u-1,v,p));
      if(j<ny&&i<nx) triangles.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1);
    }
    const g=new T.BufferGeometry();
    g.setIndex(triangles);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setAttribute('position',new T.Float32BufferAttribute(pointSets[0],3));
    g.computeVertexNormals();
    g.setAttribute('bud',g.attributes.position);
    g.setAttribute('budNormal',g.attributes.normal);
    g.deleteAttribute('normal');
    g.setAttribute('position',new T.Float32BufferAttribute(pointSets[1],3));
    g.computeVertexNormals();
    return g;
  }
  const vertex=`
    attribute vec3 bud, budNormal;
    varying vec2 st;
    varying vec3 n;
    uniform float open, wind, impulse, phase;
    void main() {
      st=uv;
      float f=uv.y;
      vec3 p=mix(bud,position,open);
      p.y+=f*f*(impulse*.083+wind*.041*sin(f*2.4+phase));
      p.z+=f*f*.029*sin(phase+st.x*4.0)*wind;
      vec4 mv=modelViewMatrix*vec4(p,1.);
      n=normalMatrix*normalize(mix(budNormal,normal,open));
      gl_Position=projectionMatrix*mv;
    }`;
  const glass=`
    varying vec2 st;
    varying vec3 n;
    uniform sampler2D sky;
    uniform vec2 size;
    uniform float opacity, kind, warmth, rose, luminance, word, beam, phase, blaze, reading;
    uniform vec4 voice;
    uniform vec3 drift;
    uniform vec4 airLight;
    float gauss(float d){return exp(-d*d);}
    void main() {
      float u=st.x*2.-1., v=st.y;
      vec2 uv=gl_FragCoord.xy/size;
      vec3 N=normalize(n);
      if(N.z<0.) N=-N;
      float rim=pow(1.-N.z,2.6);
      float side=(1.-abs(u))/max(.001,fwidth(u));
      float tip=(1.-v)/max(.001,fwidth(v));
      float edge=min(side,tip);
      float bevel=1.-smoothstep(0.,2.4,edge);
      // A thick fold at the throat tapers to translucent, nearly clear lips.
      float depth=sqrt(max(0.,1.-u*u))*(1.-smoothstep(.24,1.,v));
      float folded=.5+.5*cos(u*11.+v*4.);
      float thickness=clamp(.15+.68*depth+.16*folded+.12*rim,0.,1.);
      vec2 bend=N.xy*(.045+.049*rim)*thickness;
      bend.x*=size.y/size.x;
      vec2 center=uv-bend;
      float dispersion=.07+.25*rim+.18*bevel;
      vec3 through=vec3(texture2D(sky,center-bend*dispersion).r,texture2D(sky,center).g,texture2D(sky,center+bend*dispersion).b);
      vec3 reflected=reflect(vec3(0.,0.,-1.),N);
      float silk=dot(reflected,normalize(vec3(-.67,.73,.20)));
      float key=gauss((silk-.62)*6.)+.84*gauss((silk-.82)*23.);
      float strip=dot(reflected,normalize(vec3(.9,.26,-.34)));
      float streak=gauss((strip-.77)*33.)+.45*gauss((strip+.64)*18.);
      float valley=gauss((silk-.27)*7.)+.50*gauss((strip+.49)*7.);
      float wave=v+.045*sin(6.*u+v*3.)+.075*abs(u);
      float crest=gauss((wave-voice.x)*7.)*voice.y+gauss((wave-voice.z)*7.)*voice.w;
      float point=gauss((v-beam)*9.)*gauss((u-.34*sin(phase)) * 4.);
      float veinPhase=u*(21.+15.*v)+.9*sin(7.*v+u*3.)+.7*sin(8.*u+v*3.);
      float vein=pow(abs(cos(veinPhase)),18.)*.66+.34*pow(abs(cos(veinPhase*2.43+sin(v*16.))),12.);
      float filament=vein*(1.-smoothstep(.64,.98,v))*(.4+.6*smoothstep(.08,.36,v));
      vec3 pigment=mix(vec3(.13,.04,.48),vec3(.32,.28,.81),smoothstep(.06,.82,v));
      pigment=mix(pigment,vec3(.38,.62,.92),.28+.22*sin(u*3.+phase));
      if(kind>.5) pigment=mix(pigment,vec3(.78,.67,.93),.39);
      pigment=mix(pigment,vec3(.79,.25,.42),rose*.52);
      pigment=mix(pigment,vec3(.89,.73,.92),warmth*.31);
      if(kind>1.5) pigment=vec3(.90,.78,.96);
      if(kind>2.5) pigment=mix(vec3(.16,.49,.44),vec3(.50,.75,.59),v);
      float heart=gauss((u+.036*sin(v*14.))*3.4)*gauss((v-.48)*4.);
      float mark=kind<.5 ? smoothstep(.17,.88,heart-.14*vein):0.;
      vec3 tint=mix(pigment,vec3(1.,.67,.025),mark);
      float density=clamp(.27+.39*thickness+.18*rim+.085*valley+.24*filament+.32*mark,0.,.97);
      vec3 c=mix(through,tint,density);
      c*=1.-.28*rim-.13*valley-.23*filament;
      c+=.17*key+.26*streak+.044*filament;
      float lumen=crest*(.09+.88*filament+.25*mark)+word*(mark*.56+gauss(v*3.)*.24);
      if(kind<2.5){
        c=mix(c,vec3(1.,.79,.31),clamp(lumen*.51,0.,.8));
        c+=vec3(1.,.83,.48)*(.30*lumen+.4*point*blaze+.22*mark*(.3+luminance));
      }
      float split=sin(3.2*silk+v*4.+u)*.5+.5;
      vec3 prism=mix(vec3(.20,.76,1.),vec3(1.,.55,.28),split);
      c+=.24*prism*rim*(.3+key+streak);
      c=mix(c,mix(pigment*.74,vec3(1.),smoothstep(-.27,.68,silk+.43*streak)),bevel*.67);
      c+=bevel*prism*.16+rim*.14*luminance;
      float alpha=opacity*min(1.,.61+.16*thickness+.18*rim+.23*bevel+.18*mark+.08*streak);
      if(kind<2.5){
        float sweep=gauss((wave-beam)*6.1)*blaze;
        float gold=airLight.y*sweep*(.54*filament+.13*folded+.21*mark);
        c+=vec3(1.,.70,.22)*gold;
        float fire=airLight.x*sweep*(.18+.65*rim+.38*key+.29*bevel);
        c+=prism*fire*.57;
        c=mix(c,through,.49*airLight.z);
      }
      // Recede from the silk edges into the vein network. The throat
      // holds the last trace of light as the outer glass fades.
      if(drift.x>0.){
        float f=smoothstep(0.,1.,drift.x*(.56+.62*v+.23*abs(u)+.12*folded));
        float lace=clamp(filament*1.2+.86*bevel+.55*streak+.42*rim+.51*mark,0.,1.);
        vec3 blush=mix(vec3(.84,.41,.57),vec3(.98,.71,.29),drift.y);
        c=mix(c,mix(blush,vec3(1.),.3*key+.17*streak+.20*drift.z),.71*f);
        alpha*=mix(1.,.025+lace*(.38+.19*drift.z),f);
      }
      if(reading>0.){
        float lane=(1.-smoothstep(.27,.42,uv.x))*(1.-smoothstep(.06,.25,abs(uv.y-.56)));
        alpha*=1.-.82*reading*lane;
      }
      if(airLight.w>0.){
        float lace=.6*bevel+.32*rim+.23*filament+.07*streak;
        c=mix(c,vec3(.58,.59,.77)+.18*prism,airLight.w);
        alpha*=mix(1.,kind<2.5? .028+.34*lace:.035,airLight.w);
      }
      gl_FragColor=vec4(c,alpha);
    }`;


  // Render to a bounded transparent texture, then refract the flower through
  // the same beads as the canvas. The real album keeps its own depth buffer.
  const lensShader=`
    uniform sampler2D flower;
    uniform vec4 drops[9];
    uniform float weights[9], fade, base, book;
    uniform vec4 fit;
    varying vec2 screen;
    void main(){
      vec2 uv=screen*fit.xy+fit.zw;
      vec2 source=uv;
      float glint=0.;
      for(int i=0;i<9;i++){
        if(weights[i]>0.){
          vec2 q=(uv-drops[i].xy)/drops[i].zw;
          float d=dot(q,q);
          if(d<1.){
            source += q*drops[i].zw*(1.18-1.85*d)*weights[i];
            glint+=weights[i]*(.48*smoothstep(.73,.96,d)+.8*exp(-dot(q-vec2(-.39,.52),q-vec2(-.39,.52))*44.));
          }
        }
      }
      vec4 col=texture2D(flower,source);
      if(col.a<.002)discard;
      float floorFade=1.-smoothstep(base*.66,base,1.-uv.y);
      // The printed part of the portrait PET sheet is translucent. Feather
      // the background there without cutting a rectangle around the book.
      float quiet=smoothstep(.15,.31,screen.x)*(1.-smoothstep(.65,.88,screen.x))
                  *smoothstep(.075,.16,1.-screen.y);
      gl_FragColor=vec4(min(vec3(1.),col.rgb/col.a+glint),col.a*floorFade*fade*(1.-.91*book*quiet));
    }`;

  let rig=null, frame=null;
  function build(T,scene,canvas,low) {
    const sky=new T.CanvasTexture(canvas);
    sky.minFilter=T.LinearFilter;
    sky.generateMipmaps=false;
    const stage=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.1,50);
    camera.position.z=12;
    const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,stencilBuffer:false});
    const geometry=[], petals=[], drifting=[], foliage=[], branches=[];
    const flower=new T.Group(), head=new T.Group();
    stage.add(flower);
    flower.add(head);
    const unit=new T.Vector2();
    function panel(kind,seed,parent) {
      const k=kind*3+seed;
      if(!geometry[k]) geometry[k]=surface(T,kind,seed,low);
      const u={sky:{value:sky},size:{value:unit},kind:{value:kind},
        voice:{value:new T.Vector4()},drift:{value:new T.Vector3()},airLight:{value:new T.Vector4()}};
      for(const name of ['opacity','open','phase','wind','impulse','warmth','rose','luminance','word','beam','blaze','reading'])u[name]={value:0};
      const m=new T.ShaderMaterial({uniforms:u,vertexShader:vertex,fragmentShader:glass,side:T.DoubleSide,
        transparent:true,depthWrite:false,depthTest:false,extensions:{derivatives:true}});
      const mesh=new T.Mesh(geometry[k],m);
      mesh.frustumCulled=false;
      parent.add(mesh);
      return mesh;
    }
    for(let k=0;k<3;k++)for(let i=0;i<3;i++){
      const p=panel(k,i,head);
      p.rotation.y=tau*i/3+(k===1?pi/3:0);
      petals.push(p);
    }
    for(let i=2;i<(low?9:15);i++){
      const p=panel(0,i%3,stage);
      // Free petals balance around the blade, not the hinge at the stem.
      p.geometry.computeBoundingBox();
      p.userData.center=p.geometry.boundingBox.getCenter(new T.Vector3());
      drifting.push(p);
    }
    for(let i=0;i<4;i++) foliage.push(panel(i?4:3,0,flower));
    // One rising vine with tapered thorns. It grows by exposing successive
    // cross sections, so a seek never leaves floating tips behind.
    function path(q) {
      const r=.077+.108*Math.pow(sin(pi*q),2);
      return new T.Vector3(r*sin(q*16-.8),-1.8+q*1.80,r*cos(q*16-.8));
    }
    const ruby=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{glow:{value:0}},
      vertexShader:`varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 n;uniform float glow;void main(){vec3 N=normalize(n);float r=abs(N.z);
      gl_FragColor=vec4(mix(vec3(.64,.08,.31),vec3(1.,.91,.90),r*r)+.44*pow(max(0.,N.y),7.),.83*glow);}`});
    const vine=new T.CatmullRomCurve3(Array.from({length:60},(_,i)=>path(i/59)));
    const twig=new T.Mesh(new T.TubeGeometry(vine,98,.018,8,false),ruby);
    flower.add(twig);
    // Grow each tapered tip from the vine's arc length, anchored at its root.
    const barb=new T.ConeGeometry(.037,.21,9);
    barb.translate(0,.097,0);
    for(let i=0;i<11;i++){
      const q=(i+.4)/11, thorn=new T.Mesh(barb,ruby);
      const origin=vine.getPointAt(q);
      const dir=new T.Vector3(origin.x,0,origin.z).normalize();
      dir.y=.62;
      dir.normalize();
      thorn.position.copy(origin);
      thorn.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
      flower.add(thorn);
      branches.push(thorn);
    }
    const output=new T.ShaderMaterial({
      uniforms:{flower:{value:target.texture},fade:{value:0},base:{value:.95},book:{value:0},
        drops:{value:Array.from({length:9},()=>new T.Vector4())},weights:{value:new Float32Array(9)},fit:{value:new T.Vector4(1,1,0,0)}},
      transparent:true,depthWrite:false,depthTest:true,
      vertexShader:`varying vec2 screen;
      void main(){screen=uv;gl_Position=vec4(position.xy,.999998,1.);}`,fragmentShader:lensShader
    });
    const layer=new T.Mesh(new T.PlaneGeometry(2,2),output);
    layer.name='hue-iris-crystal';
    layer.frustumCulled=false;
    layer.renderOrder=-10000;
    scene.add(layer);
    return {flower,head,petals,foliage,drifting,sky,stage,camera,target,unit,layer,output,twig,branches,
      current:null,center:0,last:0,inverseHead:new T.Quaternion(),offset:new T.Vector3()};
  }

  function arrange(r,q,w,h,portrait,solo) {
    const {t,clock,hit,word,call,thorn,garden,sink,motion,unfurl,flutter,river,vanish,dawn,memory}=q;
    const air=1-q.silent, breeze=clock*.21;
    const near=span(t,90,102,118,132)+span(t,213,224,246,265);
    // Free the space previously reserved for floating lyrics. A long ease
    // finishes before the next sung line. CD and PET keep their framing.
    const space=q.space*motion;
    const x=portrait ? mix(.26,.5,solo) : mix(.77,.595-.095*space,solo);
    const phone=window.__hueCinemaFX.portraitFrame();
    const y=portrait ? mix(.211,.322+.081*space+.057*phone.solo-.045*phone.caption,solo) : mix(.312,.426+.023*space,solo);
    const size=portrait ? mix(.229,.345+.067*phone.solo,solo)*w : Math.min(w*.193,h*mix(.17,.27,solo));
    const bow=span(t,201.8,209.2,215,224.7);
    const fallAway=span(t,323.8,333.5,335.2,343);
    r.flower.position.set(w*(x+.029*sin(breeze*.43)-.024*motion*bow),
      h*(.5-y+.012*cos(breeze*.55)-motion*(.058*fallAway+.026*bow)),0);
    const scale=size*(.91+.094*near+.055*garden-.075*river-.076*span(t,42.68,52.28,61,67)
      +motion*(.015*q.calm*sin((clock-265)*1.1)+.013*q.radiance)
      -motion*(.12*vanish+.17*fallAway));
    r.flower.scale.setScalar(scale);
    r.flower.rotation.z=.075+.081*sin(breeze*.67)-.115*span(t,52,60,72,82)+motion*(.14*bow-.15*fallAway);
    const turn=-.12+.24*sin(breeze*.42)+motion*(.39*span(t,113.72,123,151,164)-.52*span(t,234.94,246,267,281));
    r.head.rotation.set(.265+.048*sin(breeze)+.12*span(t,52,60,72,83)+motion*(.27*bow+.42*fallAway),
      turn-.20*motion*vanish,.032*sin(breeze*.48),'ZXY');
    r.inverseHead.copy(r.flower.quaternion).multiply(r.head.quaternion).conjugate();
    const wind=motion*air*(.28+.56*call+.41*river+.26*garden)*(1-.76*q.calm);
    const reading=!portrait && !window.__isHueSmartTV && document.body.classList.contains('music-mode');
    function shade(p,alpha,open,group,i,free=0,depth=1) {
      const u=p.material.uniforms;
      p.visible=alpha>.003;
      if(!p.visible)return;
      u.opacity.value=clamp(alpha);
      u.open.value=open;
      u.phase.value=clock*.69+group*.65+i*2.09;
      // The beat still travels along the veins. Once a petal comes loose,
      // only the air moves it, including when scrubbing backwards.
      u.wind.value=wind*(1-.8*free);
      u.reading.value=reading?free*(1-q.space):0;
      const answer=q.accent===i ? word : 0;
      u.impulse.value=(1-free)*(1-.78*q.calm)*(flutter*(.7+.32*cos(i*2.1+breeze))-.44*hit+answer*1.18);
      u.warmth.value=q.warm+.33*q.gather;
      u.rose.value=thorn+.8*q.rose;
      u.luminance.value=.6*hit+.52*word;
      u.word.value=word*(1.4+.6*call)+1.82*answer;
      const vocal=motion*(1.04+.45*call+.24*word)+.8*answer;
      u.voice.value.set(q.voice[0],q.voice[1]*vocal,q.voice[2],q.voice[3]*vocal);
      u.beam.value=q.travel[i];
      u.blaze.value=motion*Math.min(1.6,1.39*q.power[i]);
      // Different harmonic events light different folds. Distance softens
      // the detached petals without moving their centers with the beat.
      const sun=q.glassWind*.82+river*(1-.86*q.calm)*.66+.34*q.gather;
      u.airLight.value.set(free*sun, (1-free)*(q.lift+.66*q.gather+.41*garden+.68*q.radiance),
        free*(1-depth)*.5,q.silent);
      const shift=.07*(i-1)+.035*group;
      const fade=Math.max(vanish,sink);
      u.drift.value.set(fade*(1.36+shift),sink,dawn+.4*memory);
    }
    const base=(.76+.23*solo)*q.veil;
    for(let n=0;n<9;n++){
      const p=r.petals[n],i=n%3,kind=Math.floor(n/3);
      const axis=tau*i/3+(kind===1?pi/3:0);
      p.rotation.set(0,axis,0);
      p.position.set(0,0,0);
      p.scale.setScalar(1);
      p.renderOrder=12+cos(axis-.12)*(kind===0?7:4)+(kind===2?2:0);
      const fold=span(t,202.8+i*.62,211.5+i*.4,215.4+i*.56,223.3+i*.3);
      let open=clamp(unfurl-.21*fold+.038*wind*sin(breeze+i)+(.033*flutter-.034*hit)*(1-.82*q.calm)+
        .044*word+.071*sin(i*2+kind)*span(t,22.1,23,31,44));
      let alpha=base*(1-.45*vanish-.39*sink), detached=0;
      // Follow the actual fall from hinge to release. World gravity is
      // transformed back into the bud's space, preserving its starting tilt.
      if(kind===0 && i<2){
        const at=i===0?113.72:234.94, age=t-at;
        const regrow=i===0?148:310;
        if(age>=0 && t<regrow+11){
          const bud=rise(t,regrow,regrow+11);
          if(t>=regrow){
            p.scale.setScalar(.18+.82*bud);
            alpha*=bud;
            open*=.37+.63*bud;
          }else{
            const u=clamp(age/(i===0?14:15)), swing=rise(age,0,1.7);
            const free=rise(age,.65,4.8), release=rise(u,.04,.98);
            detached=rise(age,0,1.1);
            open=mix(open,.96+.018*motion*sin(6*u+i),detached);
            const side=i===0?1:-1;
            const dx=side*(portrait? .245:.218)*sin(pi*u)*(.42+.58*free)
              +.038*free*sin(10*u+i)*sin(pi*u);
            const dy=.035*free+.43*(u*u*(2-u))+.014*sin(13*u)*free;
            p.position.set(dx*w/scale,-dy*h/scale,.24*free).applyQuaternion(r.inverseHead).multiplyScalar(motion);
            p.rotateX(motion*(.24*swing+.59*release+.10*sin(9*u)*free));
            p.rotateZ(motion*side*(.13*swing+1.48*release+.16*sin(8*u)*free));
            p.rotateY(motion*(2.69*release+.085*free*sin(7*u)));
            p.scale.setScalar(1-.49*rise(u,.045,.77)*motion);
            alpha*=1-rise(u,.59,1);
          }
        }
      }
      shade(p,alpha,open,kind,i,detached);
    }
    for(let i=0;i<4;i++){
      const p=r.foliage[i];
      p.renderOrder=-1;
      p.rotation.z=i===0?0:i===1? .39:i===2?-.32:-.14;
      p.rotation.y=i===0?0:i===1? .72:i===2?-1.2:2.4;
      p.position.set(1.75*Math.sin(-p.rotation.z),-.12*i,-.04);
      shade(p,base*(i? .86:.84)*(1-.65*vanish-.75*sink),1,4,i);
      p.material.uniforms.wind.value*=.16;
      p.material.uniforms.impulse.value=0;
    }
    const growth=rise(t,163.94,173.96);
    r.twig.visible=thorn>.001;
    r.twig.material.uniforms.glow.value=thorn;
    const tube=r.twig.geometry, rings=tube.parameters.tubularSegments;
    tube.setDrawRange(0,(tube.index.count/rings)*Math.ceil(growth*rings));
    r.branches.forEach((p,i)=>{const k=rise(growth,(i+.4)/11,(i+1)/11);p.visible=thorn>.001&&k>0;p.scale.setScalar(k);});
    // A single fall departs at the first turn, then the second turn releases
    // a stream. The path slows during the break before the bass returns.
    const flow=clock-7.9*rise(clock,262,279);
    // Ease the stream clock to a stop before drawing petals in. Their
    // wrapped flight coordinate must never restart during the gathering.
    const coast=clamp((flow-302.1)/4);
    const stream=Math.min(flow,306.1)-2*coast*coast;
    const pull=rise(t,312,326.04),burial=rise(t,326.04,333.8);
    for(let index=0;index<r.drifting.length;index++){
      const p=r.drifting[index],i=index+2, seed=i*13.733;
      const interval=span(t,132+i*.52,139+i*.53,150,163)*.58;
      const alpha=(Math.max(interval,span(t,239+i*1.05,248+i,326,333)))*motion;
      const cycle=(stream*(.049+.013*sin(seed))+i*.618)%1;
      const z=cos(seed+flow*.17);
      const sail=seed+flow*(.16+.046*sin(seed));
      const u=mix(1.2-1.4*cycle,r.flower.position.x/w+.082*cos(seed+flow*.13),pull);
      const v=mix(.26+.126*sin(5*cycle+seed+flow*.09)+.09*cycle+.035*q.glassWind*sin(flow*.44+cycle*3),
        .5-r.flower.position.y/h+.052*sin(seed+flow*.13),pull)+.19*burial;
      p.rotation.set(.98+.47*sin(sail)+.14*cos(seed+flow*.31),
        seed+.38*cos(sail*.93)+.19*sin(flow*.29+seed),
        seed+.31*sin(sail*1.28)+.16*cos(flow*.33+seed));
      const width=Math.min(w,h)*(.104+.058*z)*(1-.31*pull);
      p.scale.setScalar(width);
      r.offset.copy(p.userData.center).applyQuaternion(p.quaternion);
      p.position.set(w*u,h*(.5-v),z).addScaledVector(r.offset,-width);
      p.renderOrder=i%2?21:1;
      shade(p,alpha*(.56+.25*z)*mix(span(cycle,0,.11,.88,1),1,pull),1,0,i%3,1,z);
    }
  }
  window.__irisGlassFrame=function(canvas,state,lenses) {
    if(canvas.id!=='huePrismVisual'||canvas.width<100)return;
    frame={canvas,state,lenses};
  };
  window.__hueFXFactories['02']=function(T,scene,mobile,renderer,prelink){
    if(!rig){
      rig=build(T,scene,document.getElementById('huePrismVisual'),mobile);
      rig.layer.visible=false;
    }
    prelink(rig.stage,rig.camera,[rig.stage],rig.target);
  };
  window.__irisCue=cueAt;
  window.__syncHueIrisScene=function(T,scene,renderer,selected,opacity,mobile) {
    if(!selected||opacity<=.001||!frame) {
      if(rig) {
        rig.layer.visible=false;
        if(!selected && rig.current) {
          rig.target.dispose();
          rig.sky.dispose();
          rig.current=null;
        }
      }
      return;
    }
    const {canvas,state:q,lenses}=frame;
    if(!rig)rig=build(T,scene,canvas,mobile);
    const r=rig, out=r.output.uniforms;
    r.layer.visible=true;
    out.fade.value=opacity;
    const aspect=canvas.width/canvas.height;
    const portrait=aspect<1;
    const pure=document.body.classList.contains('hue-prism-only')?1:0;
    const book=portrait && !pure && document.body.classList.contains('music-mode') && window.__mobileMusicView==='pet'?1:0;
    if(frame===r.current)return;
    const time=performance.now();
    const k=1-Math.exp(-Math.max(0,time-r.last)/235);
    r.last=time;
    out.book.value=mix(out.book.value,book,k);
    r.current=frame;
    r.center=mix(r.center,pure,k);
    const cap=window.__isHueSmartTV?860:mobile?1120:1580;
    const factor=Math.min(cap/Math.max(canvas.width,canvas.height),2.34);
    const w=Math.round(canvas.width*factor),h=Math.round(canvas.height*factor);
    r.target.setSize(w,h);
    r.unit.set(w,h);
    r.camera.right=w;r.camera.top=h/2;r.camera.bottom=-h/2;r.camera.left=0;
    r.camera.position.z=2*h;r.camera.far=h*5;
    r.camera.updateProjectionMatrix();
    r.sky.needsUpdate=true;
    arrange(r,q,w,h,portrait,r.center);
    const rect=canvas.getBoundingClientRect();
    out.fit.value.set(innerWidth/rect.width,innerHeight/rect.height,-rect.left/rect.width,1-(innerHeight-rect.top)/rect.height);
    out.base.value=mix(portrait? .64:.72,portrait? .59+.111*q.space*q.motion:.88,r.center);
    out.weights.value.fill(0);
    for(let i=0;i<Math.min(9,lenses.length);i++) {
      const [x,y,radius,stretch,gain]=lenses[i];
      out.drops.value[i].set(x/canvas.width,1-y/canvas.height,radius/canvas.width,radius*stretch/canvas.height);
      out.weights.value[i]=gain;
    }
    const previous=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
    const color=renderer.getClearColor(new T.Color()),auto=renderer.autoClear;
    try {
      renderer.setRenderTarget(r.target);
      renderer.setClearColor(0,0);
      renderer.autoClear=true;
      renderer.render(r.stage,r.camera);
    } finally {
      renderer.autoClear=auto;
      renderer.setClearColor(color,alpha);
      renderer.setRenderTarget(previous);
    }
  };
})();


(() => {
  'use strict';
  // Keep each cue tied to the corresponding line in lyrics/02.lrc.
  // Time, cue, bloom density, distance, rose, warm light.
  const cues = [
    [0,      'mist',     .43, .85, .12, .08],
    [42.68,  'distance', .48, .96, .13, .14],
    [83.00,  'field',    .91, .42, .12, .24],
    [101.42, 'iris',    1.00, .30, .27, .32],
    [163.94, 'thorn',    .73, .44, .82, .11],
    [204.22, 'absence',  .19, .91, .23, .07],
    [223.30, 'iris',     .78, .46, .32, .26],
    [326.04, 'burial',   .31, .76, .41, .12],
    [336.04, 'garden',  1.00, .22, .31, .86],
  ];
  // Asymmetric drifts leave the center open for the physical album.
  const clusters = [
    {x:.12, y:.32, size:.53, angle:-.28, phase:.2, fade:.67},
    {x:.88, y:.23, size:.43, angle:.18, phase:2.7, fade:.61},
    {x:.76, y:.43, size:.31, angle:-.54, phase:1.5, fade:.38},
    {x:.22, y:.51, size:.27, angle:.64, phase:4.1, fade:.40},
    {x:.04, y:.61, size:.38, angle:-.31, phase:5.0, fade:.49},
  ];
  const bell = n => Math.exp(-n * n);
  const clamp = n => Math.min(1, Math.max(0, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const soften = n => { const t = clamp(n); return t * t * (3 - 2 * t); };
  let textures;

  function surface(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  // Iris ensata: three broad, marked falls, and three much shorter standards.
  // Reference: https://plants.ces.ncsu.edu/plants/iris-ensata/common-name/japanese-water-iris/
  function makePetal(base, tip, kind) {
    const tile = surface(118, 164);
    const ctx = tile.getContext('2d');
    const data = ctx.createImageData(tile.width, tile.height);
    const leaf = kind === 'leaf';
    const fall = kind === 'fall';
    for (let y = 1; y < tile.height - 1; y++) {
      const t = 1 - y / (tile.height - 1);
      const envelope = Math.sin(Math.PI * t) ** (fall ? .38 : .62);
      const halfWidth = envelope * (fall ? .22 + t * 1.08 : leaf ? .18 + t * .14 : .35 + t * .41);
      const center = (fall ? .20 : .11) * Math.sin(t * 5) - .08 * t;
      for (let x = 0; x < tile.width; x++) {
        const u = (2 * x / (tile.width - 1) - 1 - center) / halfWidth;
        const ripple = (fall ? .125 : .06) * Math.sin(t * 30 + u * 4) + .04 * Math.sin(t * 53);
        const edge = soften((1 + ripple - Math.abs(u)) / .29) * soften(t * 13) * soften((1 - t) * 15);
        if (edge < .008) continue;
        const bend = u + .18 * Math.sin(t * 6 + u * 1.7);
        const foldedLight = .31 * bell((bend + .23) / .34) + .29 * bell((bend - .70) / .23);
        const throat = bell((t - .28) / .30) * bell((u + .16) / .62);
        const spread = bend * (0.52 + t);
        const veinMask = fall ? .28 + .72 * bell((t - .49) / .33) : .58;
        const vein = (Math.sin(spread * 25 + t * 9) * .038 +
          Math.sin(spread * 53 - t * 13) * .013) * veinMask;
        const signal = fall ? .64 * bell((t - .34) / .142) * bell((bend + .1) / .22) : 0;
        const grain = (((Math.imul(x + 7, 19349663) ^ Math.imul(y + 3, 73856093)) >>> 9) & 31) / 31 - .5;
        const light = clamp(t * .26 + foldedLight + vein + grain * .065);
        const offset = (y * tile.width + x) * 4;
        for (let channel = 0; channel < 3; channel++) {
          const dye = lerp(base[channel], tip[channel], .18 + t * .72) - throat * (channel === 0 ? 8 : 2);
          data.data[offset + channel] = lerp(lerp(dye, [253, 247, 239][channel], light), [245, 212, 128][channel], signal);
        }
        data.data[offset + 3] = edge * (leaf ? 156 : 208);
      }
    }
    ctx.putImageData(data, 0, 0);
    return tile;
  }

  function petal(ctx, image, angle, width, length, opacity) {
    ctx.save();
    ctx.rotate(angle);
    ctx.globalAlpha = opacity;
    ctx.drawImage(image, -width / 2, -length, width, length);
    ctx.restore();
  }

  function makeIris(fall, standard, flex = 0) {
    const canvas = surface(288, 258);
    const ctx = canvas.getContext('2d');
    ctx.translate(143, 138);
    // A three-quarter view separates the low falls from the upright standards.
    petal(ctx, fall,  1.00 + flex * .26, 101, 124, .78);
    petal(ctx, standard, -.69, 42, 64, .88);
    petal(ctx, standard, -.08 + flex * .05, 48, 81, .91);
    petal(ctx, standard,  .52, 36, 64, .84);
    petal(ctx, fall, -1.38 - flex * .43, 110, 133, .90);
    petal(ctx, fall,  2.75 - flex * .39, 116, 106, .97);
    const throat = ctx.createRadialGradient(-3, -4, 0, -3, -4, 20);
    throat.addColorStop(0, 'rgba(250,231,184,.38)');
    throat.addColorStop(1, 'rgba(250,231,184,0)');
    ctx.fillStyle = throat;
    ctx.fillRect(-34, -34, 68, 68);
    return canvas;
  }

  function makeVeil(color) {
    const canvas = surface(192, 192);
    const ctx = canvas.getContext('2d');
    const light = ctx.createRadialGradient(96, 96, 0, 96, 96, 96);
    light.addColorStop(0, color + 'e0');
    light.addColorStop(.46, color + '79');
    light.addColorStop(1, color + '00');
    ctx.fillStyle = light;
    ctx.fillRect(0, 0, 192, 192);
    return canvas;
  }

  // 擬真高空「七彩祥雲／珍珠母貝彩雲」多層 Domain-Warped FBM 雜訊工具（僅於啟動時生成一次，60fps 零負擔）
  function hash2(ix, iy, seed) {
    let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  }

  function vnoise2(x, y, seed) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy, seed), b = hash2(ix + 1, iy, seed);
    const c = hash2(ix, iy + 1, seed), d = hash2(ix + 1, iy + 1, seed);
    return lerp(lerp(a, b, ux), lerp(c, d, ux), uy);
  }

  function cloudFbm(x, y, seed, octaves = 5) {
    let v = 0, a = .52, f = 1;
    for (let i = 0; i < octaves; i++) {
      v += a * vnoise2(x * f, y * f, seed + i * 17);
      const nx = x * .80 - y * .60 + 2.3;
      const ny = x * .60 + y * .80 + 1.7;
      x = nx; y = ny;
      f *= 2.02; a *= .50;
    }
    return v;
  }

  // 生成「同體雙層」擬真高空雲霧（base = 常駐普通銀白／霧灰立體雲霧；irid = 光照到時才亮起的淡雅珍珠母貝彩虹火雲）
  function makeCloudPair(type = 'cirrus', seed = 11) {
    const w = 380, h = 190;
    const baseCanvas = surface(w, h), iridCanvas = surface(w, h);
    const baseCtx = baseCanvas.getContext('2d'), iridCtx = iridCanvas.getContext('2d');
    const baseImg = baseCtx.createImageData(w, h), iridImg = iridCtx.createImageData(w, h);
    const isPlume = type === 'plume', isWisp = type === 'wisp';
    const puffs = isPlume
      ? [[-.32, .12, .44, .42], [-.06, -.10, .48, .48], [.24, .06, .46, .44], [.44, .18, .34, .32], [-.18, .22, .38, .30]]
      : isWisp
      ? [[-.46, .04, .46, .22], [-.08, -.06, .52, .26], [.34, .06, .48, .22]]
      : [[-.44, .10, .42, .26], [-.14, -.04, .50, .32], [.18, -.08, .52, .30], [.46, .06, .40, .24], [.02, .16, .46, .22]];

    for (let y = 0; y < h; y++) {
      const ny = (y - h * .5) / (h * .5);
      for (let x = 0; x < w; x++) {
        const nx = (x - w * .5) / (w * .5);
        let mask = 0;
        for (let p = 0; p < puffs.length; p++) {
          const [px, py, rx, ry] = puffs[p];
          const d = Math.hypot((nx - px) / rx, (ny - py) / ry);
          if (d < 1.35) mask = Math.max(mask, 1 - soften((d - .18) / 1.12));
        }
        if (mask <= .01) continue;

        const sx = nx * (isPlume ? 2.7 : isWisp ? 2.0 : 2.3);
        const sy = ny * (isPlume ? 2.6 : isWisp ? 5.0 : 4.2);

        const qx = cloudFbm(sx, sy, seed, 4);
        const qy = cloudFbm(sx + 3.7, sy + 1.9, seed + 53, 4);
        const wx = sx + (qx - .5) * (isPlume ? 1.45 : 1.95);
        const wy = sy + (qy - .5) * (isPlume ? 1.25 : .92);

        const n = cloudFbm(wx * 1.25, wy * 1.25, seed + 101, 5);
        const nUp = cloudFbm(wx * 1.25, (wy - .16) * 1.25, seed + 101, 4);
        const fine = cloudFbm(wx * 3.8, wy * 3.4, seed + 211, 3);

        const raw = (n * .68 + fine * .32) * (.35 + .65 * mask) * mask;
        const density = soften((raw - .23) / .24);
        if (density <= .004) continue;

        // 1) 常駐普通雲霧本體：受光銀白雲頂 ＋ 柔和霧藍灰雲腹，具真實雲朵體積感
        const sunLit = clamp(.50 + (n - nUp) * 2.7 - ny * .18 + (fine - .5) * .28);
        const cloudR = lerp(.67, .97, sunLit);
        const cloudG = lerp(.71, .98, sunLit);
        const cloudB = lerp(.79, .99, sunLit);

        const i = (y * w + x) * 4;
        const alphaBase = clamp(density * (.62 + .22 * fine));
        baseImg.data[i]     = 255 * cloudR;
        baseImg.data[i + 1] = 255 * cloudG;
        baseImg.data[i + 2] = 255 * cloudB;
        baseImg.data[i + 3] = 255 * alphaBase;

        // 2) 光照彩虹火雲層：沿同一套雲體厚薄等高線與薄邊絲縷透出淡雅珍珠母貝七彩（平時不顯示，光照到才浮現）
        const contour = raw * 8.4 + qx * 3.8 + (isPlume ? ny * 1.8 : nx * 1.6 - ny * 2.0);
        const iridR = .76 + .24 * Math.cos(contour);
        const iridG = .76 + .24 * Math.cos(contour - 2.094);
        const iridB = .76 + .24 * Math.cos(contour - 4.188);
        const iridRidge = clamp(soften(density / .42) * (1 - soften((density - .58) / .42) * .42) * (.50 + .50 * sunLit));

        iridImg.data[i]     = 255 * clamp(lerp(cloudR, iridR, .78));
        iridImg.data[i + 1] = 255 * clamp(lerp(cloudG, iridG, .78));
        iridImg.data[i + 2] = 255 * clamp(lerp(cloudB, iridB, .78));
        iridImg.data[i + 3] = 255 * clamp(density * iridRidge * .92);
      }
    }
    baseCtx.putImageData(baseImg, 0, 0);
    iridCtx.putImageData(iridImg, 0, 0);
    return { base: baseCanvas, irid: iridCanvas };
  }

  // 常駐 5 朵錯落高空流雲參數：貼圖鍵名、初始相位、風速、基準高度、寬度比例、高度比例、微傾角
  const skyClouds = [
    { key: 'cloudCirrus', off: .08, speed: .018, y: .16, w: .68, h: .34, ang: -.08, depth: .92 },
    { key: 'cloudPlume',  off: .34, speed: .013, y: .26, w: .62, h: .38, ang:  .06, depth: .86 },
    { key: 'cloudWisp',   off: .58, speed: .024, y: .12, w: .74, h: .26, ang: -.05, depth: .78 },
    { key: 'cloudCirrus', off: .77, speed: .016, y: .32, w: .66, h: .32, ang:  .09, depth: .84 },
    { key: 'cloudPlume',  off: .91, speed: .020, y: .21, w: .56, h: .34, ang: -.06, depth: .88 },
  ];

  // Screen-space composition. Large drops stay apart, with smaller clusters nearby.
  const screenBeads = [
    [.067,.131,.43,0], [.079,.146,.20,1], [.050,.158,.12,2], [.116,.105,.23,2],
    [.183,.237,.57,1], [.207,.250,.16,0], [.217,.216,.25,2], [.044,.482,.36,0],
    [.064,.513,.18,1], [.141,.728,.43,2], [.163,.739,.14,1], [.087,.834,.19,0],
    [.897,.126,.60,1], [.923,.151,.17,0], [.851,.125,.26,2], [.944,.202,.22,2],
    [.800,.303,.35,2], [.835,.321,.14,0], [.914,.505,.53,1], [.929,.529,.15,2],
    [.855,.609,.28,0], [.943,.714,.40,1], [.925,.736,.18,2], [.825,.829,.17,0],
    [.358,.106,.14,0], [.660,.082,.23,2]
  ];
  const wetWordCue = 190.09; // Recorded beat near the sung “淋濕”.
  const waterSlides = [
    // Onset, screen x/y, volume scale, travel, duration, initial drift.
    [73.55,.825,.206,.61,.24,4.9,-1],
    [76.40,.157,.188,.53,.23,3.6,1],
    [77.33,.906,.234,.41,.27,3.4,-1],
    [78.63,.084,.306,.64,.31,4.0,1],
    [92.80,.224,.220,1.14,.45,6.6,-1],
    [116.72,.86,.283,.76,.29,4.8,1],
    [171.8,.902,.233,.57,.29,4.4,-1],
    [183.48,.134,.218,.69,.31,4.3,1],
    [185.37,.862,.169,.68,.32,4.1,-1],
    [187.57,.212,.273,.78,.29,3.2,1],
    [wetWordCue,.280,.173,1.24,.46,4.9,-1],
    [190.41,.809,.184,1.02,.51,5.2,1],
    [191.35,.094,.242,.83,.40,4.0,1],
    [192.59,.691,.118,.91,.39,4.3,-1],
    [194.33,.935,.265,.76,.48,4.1,1],
    [196.41,.175,.164,1.05,.53,4.8,-1],
    [198.61,.891,.191,.66,.24,3.8,-1],
    [225.15,.912,.255,.72,.28,4.6,-1],
    [239.67,.142,.216,.76,.42,5.7,1],
    [266.20,.825,.241,1.04,.27,9.1,1],
    [269.47,.137,.152,.83,.23,8.2,-1,1.12],
    [273.40,.691,.099,.56,.205,6.3,1],
    [346.22,.130,.201,.66,.33,5.6,1]
  ];

  function beadOutline(ctx, shape) {
    ctx.beginPath();
    ctx.moveTo(-.74, -.08);
    ctx.bezierCurveTo(-.77, -.48, -.47 + shape*.06, -.78, -.07, -.76);
    ctx.bezierCurveTo(.40, -.79 - shape*.06, .72, -.49, .80, -.06);
    ctx.bezierCurveTo(.84, .31, .51, .66 + shape*.13, .06, .72);
    ctx.bezierCurveTo(-.35, .79, -.78, .54, -.74, -.08);
    ctx.closePath();
  }

  function makeScreenBead(shape) {
    const canvas = surface(96, 96);
    const ctx = canvas.getContext('2d');
    ctx.translate(48, 48);
    ctx.scale(48, 48);
    const contact = ctx.createRadialGradient(.03,.14,.55,.08,.12,1.01);
    contact.addColorStop(0, 'rgba(42,67,95,0)');
    contact.addColorStop(.48, 'rgba(57,79,107,.32)');
    contact.addColorStop(.78, 'rgba(62,88,111,.10)');
    contact.addColorStop(1, 'rgba(62,88,111,0)');
    ctx.fillStyle = contact;
    ctx.fillRect(-1,-1,2,2);
    beadOutline(ctx, shape);
    ctx.clip();
    const depth = ctx.createRadialGradient(.14,.33,.025,.07,.22,.98);
    depth.addColorStop(0, 'rgba(251,255,255,.32)');
    depth.addColorStop(.40, 'rgba(254,255,255,.04)');
    depth.addColorStop(.58, 'rgba(106,143,168,.12)');
    depth.addColorStop(.78, 'rgba(39,67,111,.41)');
    depth.addColorStop(.94, 'rgba(37,55,86,.63)');
    depth.addColorStop(1, 'rgba(132,161,199,.47)');
    ctx.fillStyle = depth;
    ctx.fillRect(-1,-1,2,2);
    // The inverted distant horizon and a small caustic along the lower meniscus.
    const rim = ctx.createLinearGradient(-.70,.41,.66,.40);
    rim.addColorStop(0, 'rgba(110,136,188,0)');
    rim.addColorStop(.18, 'rgba(135,199,255,.61)');
    rim.addColorStop(.47, 'rgba(251,254,255,.96)');
    rim.addColorStop(.68, 'rgba(255,253,225,.91)');
    rim.addColorStop(.83, 'rgba(250,184,161,.50)');
    rim.addColorStop(1, 'rgba(94,143,169,0)');
    ctx.fillStyle = rim;
    ctx.beginPath();
    ctx.moveTo(-.68, .22);
    ctx.bezierCurveTo(-.42,.88,.49,.75,.67,.19);
    ctx.bezierCurveTo(.34,.50,-.31,.68,-.68,.22);
    ctx.fill();
    ctx.strokeStyle = 'rgba(43,65,103,.56)';
    ctx.lineWidth = .056;
    beadOutline(ctx, shape);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.87)';
    ctx.beginPath();
    ctx.ellipse(-.32,-.445,.213,.08,-.50,0,2*Math.PI);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-.56,-.21,.044,0,2*Math.PI);
    ctx.fill();
    return canvas;
  }

  function makeWetGlint() {
    const canvas = surface(54, 54);
    const ctx = canvas.getContext('2d');
    ctx.translate(27, 27);
    ctx.rotate(-.46);
    ctx.scale(1.40, 1);
    const highlight = ctx.createRadialGradient(0, 0, 0, 0, 0, 23);
    highlight.addColorStop(0, 'rgba(255,255,255,1)');
    highlight.addColorStop(.26, 'rgba(255,255,255,.77)');
    highlight.addColorStop(.56, 'rgba(245,251,255,.28)');
    highlight.addColorStop(1, 'rgba(245,251,255,0)');
    ctx.fillStyle = highlight;
    ctx.fillRect(-27,-27,54,54);
    return canvas;
  }

  function makeRainDrop() {
    const canvas = surface(28, 80);
    const ctx = canvas.getContext('2d');
    const streak = ctx.createLinearGradient(0, 0, 0, 78);
    streak.addColorStop(0, 'rgba(232,238,247,0)');
    streak.addColorStop(.50, 'rgba(232,243,251,.18)');
    streak.addColorStop(.84, 'rgba(255,255,255,.88)');
    streak.addColorStop(1, 'rgba(221,234,248,0)');
    ctx.fillStyle = streak;
    ctx.beginPath();
    ctx.ellipse(14, 39, 3.2, 37, 0, 0, Math.PI * 2);
    ctx.fill();
    const drop = ctx.createRadialGradient(12, 65, 0, 14, 66, 10);
    drop.addColorStop(0, 'rgba(255,255,255,.96)');
    drop.addColorStop(.39, 'rgba(237,248,255,.40)');
    drop.addColorStop(.70, 'rgba(98,130,159,.22)');
    drop.addColorStop(1, 'rgba(98,130,159,0)');
    ctx.fillStyle = drop;
    ctx.fillRect(0, 51, 28, 29);
    return canvas;
  }

  function wetWindow(time, start, rise, end, fall) {
    return soften((time - start) / rise) * (1 - soften((time - end) / fall));
  }

  function drawBead(ctx, x, y, radius, shape, stretch, amount, light, sx, sy, focus, emitLens) {
    if (amount < .015 || radius < .75) return;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(radius,radius * stretch);
    ctx.globalAlpha = clamp(amount);
    const sample = textures.waterSample;
    if (focus) {
      if (emitLens) emitLens(x, y, .765 * radius, stretch, clamp(amount));
      // Invert the field across the focus. A second, wider sample compresses
      // the outer edge of the lens. No per-frame CPU readback of the scene.
      ctx.save();
      beadOutline(ctx, shape * .5);
      ctx.clip();
      ctx.scale(-1,-1);
      const reach = radius * 3.4;
      ctx.drawImage(sample,(x - reach)*sx,(y - reach)*sy,2*reach*sx,2*reach*sy,-1,-1,2,2);
      ctx.beginPath();
      ctx.ellipse(-.015,-.08,.63,.57,.12,0,Math.PI*2);
      ctx.clip();
      ctx.drawImage(sample,(x - radius * 1.23)*sx,(y - radius * 1.5)*sy,
        radius*2.64*sx,radius*2.64*sy,-.73,-.73,1.46,1.46);
      ctx.restore();
    }
    ctx.drawImage(textures.beads[shape], -1,-1,2,2);
    ctx.globalAlpha = clamp(amount * light);
    ctx.drawImage(textures.wetGlint, -.73,-.74,.81,.59);
    ctx.restore();
  }

  // Distance along the glass is a function of audio time. Capillary adhesion
  // briefly pins a bead at two points, then the added mass pulls it free.
  function slideDistance(t) {
    return t * t * (.79 + .21 * t)
      + .026 * Math.sin(11 * t) * Math.sin(Math.PI * t) * t;
  }

  function slideX(d, side, seed) {
    return side * (.67 * d + .22 * Math.sin(9.5 * d) + .056 * Math.sin(22 * d + seed) - .056 * Math.sin(seed));
  }

  // A narrow meniscus forms before the two lenses overlap. Work in a
  // coordinate system along their line of centres so it follows the glass.
  function waterNeck(ctx, x, y, ax, ay, r, pressure, opacity) {
    if (pressure < .025 || r < 3.5) return;
    const dx = ax-x, dy = ay-y, d = Math.sqrt(dx*dx + dy*dy);
    if (d < .43*r || d > 1.9*r) return;
    const half = r*(.075 + .32*pressure);
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(Math.atan2(dy,dx));
    ctx.globalAlpha = clamp(opacity * pressure * soften((d/r-.43)/.32));
    const g = ctx.createLinearGradient(0,-half,0,half);
    g.addColorStop(0,'rgba(92,123,164,.38)');
    g.addColorStop(.32,'rgba(255,255,255,.89)');
    g.addColorStop(.74,'rgba(182,203,234,.51)');
    g.addColorStop(1,'rgba(71,98,138,.38)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0,-half*1.6);
    ctx.bezierCurveTo(d*.44,-half*.32,d*.62,-half*.48,d,-half);
    ctx.lineTo(d,half);
    ctx.bezierCurveTo(d*.62,half*.48,d*.44,half*.32,0,half*1.6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Taper the ribbon towards its older end. A horizontally inverted sample
  // of the neighbouring sky bends through it like a narrow cylinder.
  function waterTrail(ctx, startX, startY, run, travel, fall, head, side, seed, alpha, sx, sy) {
    const origin = slideDistance(Math.max(0,fall-.31));
    const top = startY + run*origin, len = (travel-origin)*run;
    if (len < 1) return;
    const n = head > 12 ? 13 : 8;
    const low = startX - head*1.35, high = startX + head*1.35;
    ctx.save();
    ctx.beginPath();
    for (let j=0;j<=2*n+1;j++) {
      const p = j<=n ? j/n : (2*n+1-j)/n;
      const d = lerp(origin,travel,p);
      const width = head*(.044+.118*p+.16*p*p*p*p+.029*Math.sin(31*d+seed));
      const x = startX + head*slideX(d,side,seed) + (j<=n ? -width : width);
      if (!j) ctx.moveTo(x,top);
      else ctx.lineTo(x,top+p*len);
    }
    ctx.closePath();
    const film = ctx.createLinearGradient(0,top,0,top+len);
    film.addColorStop(0,'rgba(103,133,169,0)');
    film.addColorStop(.48,'rgba(103,133,169,.24)');
    film.addColorStop(1,'rgba(85,113,157,.45)');
    ctx.globalAlpha = clamp(alpha);
    ctx.lineWidth = Math.max(.42,head*.068);
    ctx.strokeStyle = film;
    ctx.stroke();
    ctx.clip();
    if (head > 6 && len > head) {
      ctx.save();
      ctx.translate(high+low,0);
      ctx.scale(-1,1);
      ctx.globalAlpha = clamp(alpha*.51*soften((len-head)/head));
      ctx.drawImage(textures.waterSample,(startX-head*3)*sx,top*sy,head*6*sx,len*sy,low,top,high-low,len);
      ctx.restore();
    }
    const frost = ctx.createLinearGradient(0,top,0,top+len);
    frost.addColorStop(0,'rgba(248,250,255,0)');
    frost.addColorStop(.35,'rgba(232,241,255,.33)');
    frost.addColorStop(.82,'rgba(253,255,255,.58)');
    frost.addColorStop(1,'rgba(193,217,246,.57)');
    ctx.fillStyle = frost;
    ctx.fillRect(low,top,high-low,len);
    ctx.restore();
  }

  function drawWaterSlide(ctx, width, height, time, slide, gain, sx, sy, glint, emitLens) {
    const [at,u,v,size,length,duration,side,hold=.71] = slide;
    const age = time - at;
    if (age < 0 || age > duration + 3.6) return;
    const seed = u*18+v*7;
    const startX = width*u, startY = height*v;
    const head = Math.min(26,Math.min(width,height) * (.011 + size*.023));
    const join = soften((age-.18)/.61);
    const fall = clamp((age-hold)/(duration-hold));
    const travel = slideDistance(fall);
    const run = height*length;
    const x = startX + head * slideX(travel,side,seed);
    const y = startY + run * travel;
    const appear = soften(age/.23);
    const fade = 1 - soften((age - duration + .47)/.63);
    const volume = gain * appear * (1-.63*soften((y/height-.44)/.15));
    const trailLife = 1 - soften((age-duration+.07)/1.24);
    if (travel > .002 && trailLife > .01) {
      waterTrail(ctx,startX,startY,run,travel,fall,head,side,seed,volume*trailLife,sx,sy);
    }
    for (let i=0;i<8;i++) {
      const key = Math.round(u*1000);
      const position = .15 + i*.104 + .04*hash2(key,i,35);
      const residualAge = age - (hold + position*(duration-hold));
      if (residualAge <= 0) continue;
      const release = wetWindow(residualAge,0,.32,1.12+hash2(key,i,14)*.61,1.83);
      const d = slideDistance(position);
      const beadX = startX + head * (slideX(d,side,seed) + (hash2(key,i,88)-.5)*.29);
      const r = head * (.132+.118*hash2(key,i,10)) * (.73+.27*release);
      drawBead(ctx,beadX,startY+run*d,r,i%3,1.15,release*.56,.6,sx,sy,false);
    }
    if (fade < .005) return;
    // Pair of buds briefly touch, recoil and then start falling as a single lens.
    if (join < 1) {
      const split = 1-join;
      const ax=x-side*head*1.08*split, ay=y-head*1.69*split;
      waterNeck(ctx,x,y,ax,ay,head,soften((join-.09)/.51),volume);
      drawBead(ctx,ax,ay,head*.62*(1-.29*join),2,1+.36*join,
        volume*(1-soften((join-.41)/.42)),.71,sx,sy,true,emitLens);
    }
    const stop = slideDistance(.57);
    const collect = soften(1-(stop-travel)*run/(head*1.95));
    if (collect < 1) {
      const ax = lerp(startX+head*slideX(stop,side,seed),x,collect*.44);
      const ay = lerp(startY+run*stop,y,collect*.44);
      waterNeck(ctx,x,y,ax,ay,head,soften(collect/.58),volume);
      drawBead(ctx,ax,ay,head*.5,1,1.11+.21*collect,
        volume * (1-collect)*.83,.82,sx,sy,false);
    }
    const tug = bell((fall-.57)/.049);
    const neck = bell((age-hold)/.19);
    const recoil = .063*Math.sin(19*(age-.62))*bell((age-.72)/.31);
    const stretch = .97 + .47*fall + .32*neck - .18*tug + recoil;
    // Conserve the projected body while stretching, including absorbed pearls.
    const radius = head*(.76+.17*join+.07*collect)/stretch;
    drawBead(ctx,x,y,radius,0,stretch*stretch,volume*fade,
      .66+.48*glint+.25*tug,sx,sy,true,emitLens);
  }

  function drawScreenWater(ctx, width, height, time, bloom, low, glintStrength, reduced, emitLens) {
    if (time < 3 || width < 72 || height < 72) return;
    const first = wetWindow(time, 73, 5, 119, 8);
    const strain = wetWindow(time, 163.94, 5, wetWordCue, 9);
    const downpour = wetWindow(time, wetWordCue - .30, .72, wetWordCue + 6, 11);
    const returning = wetWindow(time, 221.8, 7, 245, 8);
    const suspended = wetWindow(time, 260, 5, 280, 14);
    const rain = Math.max(first * .32, strain * .46, downpour, returning * .38, suspended*.23);
    const smallView = width < height;
    const span = Math.min(width, height);
    const sample = textures.waterSample;
    const sampleScale = Math.min(1, 560 / Math.max(width, height));
    const sampleWidth = Math.max(1, Math.round(width * sampleScale));
    const sampleHeight = Math.max(1, Math.round(height * sampleScale));
    if (sample.width !== sampleWidth || sample.height !== sampleHeight) {
      sample.width = sampleWidth;
      sample.height = sampleHeight;
    }
    textures.waterContext.drawImage(ctx.canvas, 0, 0, sampleWidth, sampleHeight);
    const sx = sampleWidth / width, sy = sampleHeight / height;
    if (!reduced) {
      for (const slide of textures.waterSlides) {
        drawWaterSlide(ctx,width,height,time,slide,.77 + low*.19,sx,sy,glintStrength,emitLens);
      }
    }
    const focalRangeA = wetWindow(time, 101.42, .35, 103.95, 1.45);
    const focalRangeB = wetWindow(time, 223.30, .42, 225.85, 1.30);
    const lastLight = wetWindow(time, 336.04, 3.6, 386.32, 3.86);
    const focalRadius = Math.min(28, span * .039);
    const light = reduced ? .55 + .41*glintStrength : .68 + .52*glintStrength;
    if (!reduced && time >= 101.42 && time < 234) {
      const firstChorus = time < 223.30;
      const spot = firstChorus
        ? [101.42,smallView ? .378 : .538,smallView ? .244 : .288,1.27,.205,6.72,-1,1.63]
        : [223.30,smallView ? .633 : .662,smallView ? .273 : .326,1.16,.186,6.40,1,1.42];
      if (time < spot[0]+spot[5]+3.6) drawWaterSlide(ctx,width,height,time,spot,.88,sx,sy,glintStrength,emitLens);
    }
    if (reduced && focalRangeA > .015) drawBead(ctx, width * (smallView ? .378 : .538), height * (smallView ? .244 : .288), focalRadius, 1, .94,
      focalRangeA * .87, light, sx, sy, true, emitLens);
    if (reduced && focalRangeB > .015) drawBead(ctx, width * (smallView ? .633 : .662), height * (smallView ? .273 : .326), focalRadius * .91, 2, 1.08,
      focalRangeB * .83, light, sx, sy, true, emitLens);
    if (lastLight > .015) drawBead(ctx, width * .778, height * .272,
      focalRadius * (.89-.26*soften((time-354)/28)), 0, .93,
      lastLight * .74, .64 + .37*glintStrength, sx, sy, true, emitLens);

    for (const [index, [u,v,size,shape]] of screenBeads.entries()) {
      if (smallView && index % 5 === 2 && size < .30) continue;
      const form = soften((time-3.46-hash2(index,9,4)*15)/4.3);
      const dew = index===5 || index===14 || index===18;
      const drying = soften((time-(dew ? 338 : 305)-11*hash2(index,1,5))/(dew ? 7 : 11));
      const life = form*(1-drying);
      if (life <= .005) continue;
      const hue = light + (index%3 === 0 ? .17 : -.1);
      const material = (.42+.15*bloom+.25*rain)*life;
      const radius = Math.min(17,span*(.0026+.024*size)) * (.46+.54*life);
      drawBead(ctx,width*u,height*v,radius,shape,.84 + (index%5)*.086,
        material,hue,sx,sy,size > .35,size >= .53 ? emitLens : null);
    }
    if (rain < .015) return;
    // A spray striking the glass on “淋濕”. Handled as deterministic cohorts
    // so a seek directly to a collision works without persistent particle state.
    if (downpour > .002) {
      const count = smallView ? 36 : 58;
      for (let i=0;i<count;i++) {
        const u = .04 + .92*hash2(i,81,3);
        const v = .097 + .53*hash2(i,28,4);
        const at = wetWordCue + (i%3)*.32 + hash2(i,4,8)*.23;
        const life = wetWindow(time,at,reduced ? .75 : .14,at+3+hash2(i,27,6)*6,4.3);
        const size = hash2(i,3,58);
        const radius = Math.min(9,span*(.003+.014*size)) * (.72+.28*life);
        const displacement = reduced ? 0 : soften((time-at-.42)/6.8)*radius*1.55;
        drawBead(ctx,u*width,v*height+displacement,radius,i%3,1+size*.1,
          life*downpour*(.38+.3*size),light,sx,sy,false);
      }
    }
    if (reduced) return;
    const count = smallView ? 8 : 12;
    for (let i = 0; i < count; i++) {
      const speed = .105 + hash2(i, 3, 13) * .18;
      const elapsed = time * speed + hash2(i, 4, 19);
      const cycle = Math.floor(elapsed);
      const age = elapsed - cycle;
      const spread = hash2(i, cycle, 26);
      const x = width * ((i % 2 ? .74 : .028) + spread * .19 + age * .022 + Math.sin(age * 6) * .006);
      const y = height * (.085 + age * (.48 + hash2(i, cycle, 29) * .33));
      const size = span * (.62 + hash2(i, cycle, 39) * .69);
      const life = soften(age / .18) * (1 - soften((age - .76) / .24));
      const light = rain * life * (.42 + .15 * bloom + glintStrength * .18);
      drift(ctx, textures.rain, x, y, size * .021, size * .086, -.068, light);
    }
  }



  function softTile(source,w,h){
    const tile=surface(w,h), scaled=surface(w*4,h*4);
    const bokeh=w<=10, inset=bokeh?1:0;
    tile.getContext('2d').drawImage(source,inset,inset,w-inset*2,h-inset*2);
    const ctx=scaled.getContext('2d');
    ctx.drawImage(tile,0,0,w*4,h*4);
    if(bokeh){
      ctx.scale(w*2,h*2);
      const mask=ctx.createRadialGradient(1,1,.47,1,1,.99);
      mask.addColorStop(0,'#fff');mask.addColorStop(1,'rgba(255,255,255,0)');
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=mask;
      ctx.fillRect(0,0,2,2);
    }
    return scaled;
  }
  function prepare() {
    const standards = makePetal([104, 105, 161], [200, 190, 232], 'standard');
    const blue = makePetal([58, 75, 145], [143, 163, 220], 'fall');
    const pink = makePetal([127, 73, 117], [225, 168, 193], 'fall');
    const ivory = makePetal([140, 150, 148], [234, 223, 190], 'fall');
    const waterSample = surface(1, 1);
    return {
      bend: [0, .25, .50, .75, 1].map(flex => makeIris(blue, standards, flex)),
      rose: makeIris(pink, standards),
      ivory: makeIris(ivory, standards),
      leaf: makePetal([72, 111, 101], [166, 200, 166], 'leaf'),
      sage: makeVeil('#b2d9cc'),
      violet: makeVeil('#c2b5e5'),
      amber: makeVeil('#f6dfb0'),
      glint: makeVeil('#f6bf65'),
      rain: makeRainDrop(),
      beads: [0, .5, 1].map(makeScreenBead),
      wetGlint: makeWetGlint(),
      waterSlides: waterSlides.map(([at,...shape]) => [at === wetWordCue ? at : waterSlideOnBeat(at),...shape]),
      roseLight: makeVeil('#e799ae'),
      distant: [blue,ivory].map(petal=>softTile(makeIris(petal,standards),17,17)),
      bokeh: [blue,ivory].map(petal=>softTile(petal,10,14)),
      nearGlass: [blue,ivory].map(petal => {
        const image=surface(32,32);
        image.getContext('2d').drawImage(makeIris(petal,standards),0,0,32,32);
        return image;
      }),
      waterSample,
      waterContext: waterSample.getContext('2d'),
      cloudCirrus: makeCloudPair('cirrus', 19),
      cloudPlume: makeCloudPair('plume', 47),
      cloudWisp: makeCloudPair('wisp', 83),
    };
  }

  function drift(ctx, image, x, y, width, height, rotation, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.globalAlpha = clamp(opacity);
    ctx.drawImage(image, -width / 2, -height / 2, width, height);
    ctx.restore();
  }

  // Search by audio time, so seeking has no state to reset and can land inside a response.
  function lastOnset(events, centiseconds) {
    let low = 0, high = events.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (events[middle][0] <= centiseconds) low = middle + 1;
      else high = middle;
    }
    return low - 1;
  }

  function waterSlideOnBeat(time) {
    const events = HUE_IRIS_AUDIO_EVENTS.low;
    const target = time * 100;
    let pick = time;
    let best = 0;
    for (let i = lastOnset(events, target - 24) + 1; i < events.length; i++) {
      const [onset, strength] = events[i];
      if (onset > target + 24) break;
      const score = strength - Math.abs(onset - target) * .85;
      if (strength >= 65 && score > best) {
        best = score;
        pick = onset / 100;
      }
    }
    return pick;
  }

  function response(events, time, attack, decay, tail) {
    const centiseconds = time * 100;
    let strength = 0;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const elapsed = (centiseconds - events[i][0]) / 100;
      if (elapsed >= tail) break;
      const fade = 1 - soften((elapsed / tail - .85) / .15);
      const envelope = (1 - Math.exp(-elapsed / attack)) * Math.exp(-elapsed / decay);
      strength = Math.max(strength, events[i][1] / 100 * envelope * fade);
    }
    return clamp(strength * 1.55);
  }

  function petalFlutter(time, reduced) {
    const events = HUE_IRIS_AUDIO_EVENTS.low;
    const centiseconds = time * 100;
    for (let i = lastOnset(events, centiseconds); i >= 0; i--) {
      const [at, strength] = events[i];
      const elapsed = (centiseconds - at) / 100;
      if (elapsed > .70) break;
      if (strength < 60) continue;
      const wave = .5 - .5 * Math.cos(elapsed * (reduced ? 15 : 22));
      return wave * (strength / 100) * (1 - soften(elapsed / .70));
    }
    return 0;
  }

  // The same wind bends the far bank, the bloom and the shafts between clouds.
  function lightGarden(ctx, w, h, floor, q) {
    const { clock, t, garden, call, word, hit, warm, sink, thorn, river, sustain, vanish, dawn, memory } = q;
    const field = soften((t - 83) / 5) * (1 - soften((t - 122) / 10));
    const {glassWind,autumn,lift,gather,radiance,silent,calm}=q;
    const light = (.19 + .19 * call + .14 * word + .08 * hit + .52 * warm + .48*dawn
                   +.18*glassWind+.24*lift+.12*gather+.16*radiance)*(1-.78*calm)*(1-silent);
    const wind = Math.sin(.19 * clock);
    ctx.save();
    const dusk = ctx.createLinearGradient(0,0,0,floor*.9);
    dusk.addColorStop(0, '#58568e');
    dusk.addColorStop(1, '#c8daeb00');
    ctx.globalAlpha = (.18 + .32 * Math.max(thorn,.74*autumn) + .18 * river + .15 * vanish+.21*sink+.22*calm) * (1 - .8*warm);
    ctx.fillStyle = dusk;
    ctx.fillRect(0,0,w,floor*.9);
    if(autumn+calm>.001)drift(ctx,textures.violet,w*.39,h*.13,1.45*w,.92*h,-.34,.63*calm+.52*autumn);
    if(gather+lift+radiance>.001)drift(ctx,textures.amber,w*(.52+.22*wind),h*.24,1.06*w,.82*h,-.59,
      .57*gather+.24*lift+.34*radiance);
    if(memory>.001 || sink>.001 || dawn>.001) {
      drift(ctx,textures.roseLight,w*(.59+.06*wind),h*.29,w*.89,h*.69,-.36,memory*.51);
      drift(ctx,textures.violet,w*.74,h*.17,w*1.02,h*.62,.31,sink*.51);
      drift(ctx,textures.amber,w*(.24+.20*dawn),h*(.09+.19*dawn),w*1.16,h*.68,-.58,.54*sink+.32*dawn);
    }
    for (let j=0; j<5; j++) {
      ctx.save();
      const x = w * (.19 + .064*j + .169*wind + .043*Math.sin(clock*.36+j) - .12*dawn
        + (.085*lift+.043*glassWind)*Math.sin(clock*.55-.4*j));
      const tilt=.48+.055*j+.074*wind;
      ctx.transform(1,0,tilt,1,x,0);
      const spread = w*(j===2? .18:.038+.024*Math.cos(j*5.2));
      const ray=ctx.createLinearGradient(-spread,0,spread,0);
      ray.addColorStop(0,'#fffef000');
      ray.addColorStop(.5,'rgb(255,'+Math.round(255-6*warm)+','+Math.round(255-39*warm)+')');
      ray.addColorStop(1,'#fffffb00');
      ctx.fillStyle=ray;
      ctx.globalAlpha=clamp(light*(.41+.22*Math.sin(clock*.52+j*2.1)+.35*sustain+
        .42*lift*q.power[j%3]));
      ctx.fillRect(-spread,0,2*spread,floor);
      ctx.restore();
    }
    if(field+garden>.001){
      const count=w<h?15:27;
      for(let j=0;j<count;j++) {
        const seed=j*2.399;
        const side=(j*.61803399)%1, depth=.5+.5*Math.cos(seed);
        const wave=soften((t-342.92-Math.abs(side-.49)*5.4-depth*1.7)/3.7);
        const strength=clamp(.56*field+wave);
        const size=Math.min(h,w)*(.059+.108*depth)*(.38+.62*strength);
        const breeze=garden*Math.sin(clock*.79-side*7.2);
        const x=w*side+size*(.13*Math.sin(clock*.43+seed)+.12*breeze);
        const y=floor*(.64-.18*Math.sin(seed*1.63)-.12*strength+.072*depth);
        const angle=.18*Math.cos(seed)+.07*Math.sin(clock*.47+seed)+.091*breeze;
        const a=strength*(.18+.35*depth)*(1-.19*garden);
        ctx.globalAlpha=a*(1-.6*garden);
        ctx.lineWidth=size*.022;
        ctx.strokeStyle='#57877c';
        ctx.beginPath();
        ctx.moveTo(x,y+size*.022);
        ctx.quadraticCurveTo(x-angle*size+size*.23*wave,y+size*.86,w*side,floor*.98);
        ctx.stroke();
        if(garden>.01){
          ctx.save();
          ctx.translate(x+size*(.07*wave-.31*angle),y+.83*size);
          petal(ctx,textures.leaf,-.26+angle,size*.31,size*.68,a*.56*garden);
          petal(ctx,textures.leaf,.38+angle,size*.28,size*.51,a*.44*garden);
          ctx.restore();
        }
        ctx.globalAlpha=1;
        drift(ctx, garden>0?textures.distant[j%2]:j%5===3?textures.ivory:textures.bend[1],
          x,y,size,size*.89,angle+.033*hit*(1-garden),a);
      }
    }
    if(garden>.001){
      // Stagger the banks on opposite sides. Near blooms keep a clear
      // center for the iris; their leaves move more than the distant field.
      for(let j=0;j<10;j++){
        const pair=Math.floor(j/2),side=(j%2)*2-1;
        const near=pair>=3, seed=1.95*j;
        const progress=soften((t-345.46-pair*1.86-(j%2)*.91)/5.25);
        if(progress<.002)continue;
        const scope=Math.min(w,h);
        const wave=Math.sin(clock*.79-3.6-side*(2+.45*pair));
        const angle=side*(.27+.16*Math.sin(seed))+.088*Math.sin(clock*.43+seed)+.082*wave;
        const x=w*(.50+side*(.276+.064*pair+.042*Math.sin(seed)))+
                scope*((near? .036:.019)*Math.sin(clock*.23+seed)+.012*wave);
        const y=floor*(.51+.13*Math.sin(seed+.87)+.34*(1-progress)+(near? .16:0));
        const s=scope*(near? .48:.26)*(.53+.47*progress)*(.94+.12*Math.cos(seed));
        const a=(near? .59:.48)*progress*(.95+.09*wave+.08*radiance);
        ctx.save();
        ctx.translate(x,y+s*.53);
        petal(ctx,textures.leaf,-.24+angle,s*.34,s*.78,a*.82);
        petal(ctx,textures.leaf,.36+angle,s*.38,s*.73,a*.68);
        ctx.restore();
        drift(ctx,near?textures.nearGlass[j%2]:j%3?textures.bend[1]:textures.ivory,
          x,y,s,s*.92,angle,a);
        drift(ctx,textures.glint,x,y,s*.32,s*.26,angle,a*(.32+hit+.32*sustain));
      }
    }
    ctx.fillStyle='#fff';
    for(let j=0;j<24;j++){
      const progress=(j*.638+clock*.032)%1;
      ctx.globalAlpha=clamp((.10+.48*sustain+.26*hit+.26*warm+.55*sink+.25*memory)*Math.sin(progress*Math.PI));
      ctx.beginPath();
      ctx.arc(w*((j*.414+.12*Math.cos(clock*.29+j)+1)%1),floor*(.72-.65*progress),
        (.0009+.0015*(.5+.5*Math.sin(j*21))+.0016*sink)*Math.min(w,h),0,Math.PI*2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Deliberately outside the focus plane, under the water on the screen.
  // Tiny prefiltered petal textures avoid a full-frame blur on mobile.
  function gardenEdges(ctx,w,h,floor,q) {
    if(q.t<353)return;
    const narrow=w<h;
    for(let i=0;i<3;i++){
      const entry=soften((q.t-353-i*3.7)/6.8);
      if(entry<.002)continue;
      const right=i!==1;
      const phase=.28*q.clock+2.18*i;
      const width=Math.min(w,h)*(i===2? .33:.49);
      const x=(right?w:0)+width*((right?1:-1)*.14+.103*Math.sin(phase));
      const y=floor*((i===2? .30:i? .64:.74)+.052*Math.cos(phase*.69));
      const angle=(right? .93:-.87)+.154*Math.sin(phase*.83);
      const opacity=entry*(narrow? .27:.35)*(.87+.11*Math.sin(phase)+.12*q.sustain);
      drift(ctx,textures.bokeh[i%2],x,y,width,1.39*width,angle,opacity);
    }
  }


  window.__drawHueIris = function (ctx, width, height, time, _bass, reduced) {
    if (!textures) textures = prepare();
    let index = cues.length - 1;
    while (index > 0 && time < cues[index][0]) index--;
    const [start, cue, ...to] = cues[index];
    const from = cues[Math.max(0, index - 1)];
    const blend = soften((time - start) / 5);
    const [bloom, distance, rose, warm] = to.map((value, i) => lerp(from[i + 2], value, blend));
    const story = window.__irisCue(time,reduced);
    const phase = story.clock * .12;
    const bendStrength = response(HUE_IRIS_AUDIO_EVENTS.low, time, .22, .75, 2.1);
    const flutter = petalFlutter(time, reduced);
    if(window.__hueResponse)window.__hueResponse.cue(2,time,bendStrength,bloom,story.vanish);
    const glintStrength = response(HUE_IRIS_AUDIO_EVENTS.high, time, reduced ? .36 : .16, reduced ? .88 : .49, reduced ? 2.4 : 1.6);
    const rawFloor = typeof window.__huePrismFloor === 'function' ? window.__huePrismFloor() : null;
    const floor = height * (rawFloor == null ? .72 : rawFloor);
    // 秒數劇情：2:44「帶刺的枝葉」微冷紫暮色；5:36「成了一座花園」尾奏彩虹火雲滿開＋金色夕陽餘暉
    const thornTwilight = soften((time - 163.5) / 3.5) * (1 - soften((time - 203.0) / 4.0));
    const gardenFinale = soften((time - 335.5) / 4.5);

    ctx.fillStyle = '#fafbf9';
    ctx.fillRect(0, 0, width, height);

    drift(ctx, textures.sage, width * (.38 + .15 * Math.sin(phase * .43)), floor * .38, width * 1.18, floor * .76, -.37, .64 * (1 - thornTwilight * .25));
    drift(ctx, textures.violet, width * (.72 - .17 * Math.sin(phase * .57)), floor * .23, width * 1.09, floor * .87, .30, clamp(.44 + bloom * .23 + thornTwilight * .28));
    drift(ctx, textures.amber, width * (.16 + .18 * Math.sin(phase * .25)), floor * .49, width * .96, floor * .53, -.56, clamp(warm * .72 + gardenFinale * .38));

    // 常駐多層次飄逸雲霧（嚴格在鳶尾花圖層下方！平時銀白飄散，陽光掃過與 5:36 尾奏花園滿開時點亮彩虹火雲）
    const windMul = reduced ? 0 : 1;
    const sunBeamCycle = Math.max(soften((Math.sin(time * (reduced ? .26 : .48) + .4) - .28) / .42), gardenFinale * .95);
    const sunX = .16 + .68 * (.5 + .5 * Math.sin(time * (reduced ? .11 : .21) + .9));
    for (let ci = 0; ci < skyClouds.length; ci++) {
      const c = skyClouds[ci];
      const u = (time * c.speed * windMul + c.off) % 1;
      // 左側凝聚進場 -> 中段飄逸舒展 -> 右側順風拉長羽化飄散
      const lifeAlpha = soften(u / .22) * (1 - soften((u - .64) / .36)) * (1-.66*story.calm);
      if (lifeAlpha <= .01) continue;
      const cx = lerp(-.14, 1.16, u);
      const cy = c.y + .026 * Math.sin(u * Math.PI * 2 + ci * 1.7) - (reduced ? 0 : .014 * bendStrength);
      const stretchX = lerp(.86, 1.38, u);
      const stretchY = lerp(1.06, .82, u);
      const cw = width * c.w * stretchX;
      const ch = floor * c.h * stretchY;
      const cAng = c.ang + .04 * Math.sin(u * Math.PI * 2 + ci);
      const pair = textures[c.key];

      // 1) 常駐普通銀白／淡藍灰立體雲霧
      const baseAlpha = lifeAlpha * c.depth * (.48 + .13 * bloom + thornTwilight * .14);
      drift(ctx, pair.base, width * cx, floor * cy, cw, ch, cAng, baseAlpha);

      // 2) 陽光斜射掃過雲層（或 5:36 花園終段全面展開）時點亮成淡雅彩虹火雲
      const distToSun = Math.abs(cx - sunX);
      const sunHit = Math.max(sunBeamCycle * Math.exp(-distToSun * distToSun * 10.5), gardenFinale * .82);
      const fireAlpha = lifeAlpha * c.depth * sunHit * (.62 + .19 * bloom + .22 * glintStrength) * (1 - thornTwilight * .45);
      if (fireAlpha > .012) {
        drift(ctx, pair.irid, width * cx, floor * cy, cw, ch, cAng, fireAlpha);
      }
    }

    lightGarden(ctx,width,height,floor,story);
    const span = Math.min(width * 1.35, floor * 1.35);
    for (const [index, cluster] of clusters.entries()) {
      const wave = Math.sin(phase + cluster.phase);
      const rise = Math.cos(phase * .64 + cluster.phase);
      const outward = (cluster.x - .5) * distance * .32;
      const x = width * (index < 2
        ? .14 + cluster.x * .72 + outward * .32 + .032 * wave
        : cluster.x + outward + .042 * wave);
      const y = floor * (cluster.y + .028 * rise);
      const size = span * cluster.size * (.84 + bloom * .20 + rise * .024);
      const angle = cluster.angle + wave * .055;
      const opacity = cluster.fade * (.27 + bloom * .72) * (.76 - .39*story.vanish - .45*story.sink - .29*story.garden);
      ctx.save();
      ctx.translate(x + size * .035, y + size * .61);
      petal(ctx, textures.leaf, -.30 - rise * .045, size * .35, size * .73, opacity * .67);
      petal(ctx, textures.leaf,  .37 + rise * .055, size * .29, size * .56, opacity * .51);
      ctx.restore();
      const base = opacity * (1 - rose * .29);
      const amount = reduced ? bendStrength * .19 + flutter * .21 : bendStrength * .68 + flutter * .38;
      const bend = index < 2 ? 4 * clamp(amount * (index ? .79 : 1)) : 0;
      const lower = Math.floor(bend), blendPose = bend - lower;
      const backOpacity = base * (1 - blendPose);
      drift(ctx, textures.bend[lower], x, y, size, size * .89, angle, backOpacity);
      if (blendPose > 0) {
        const frontOpacity = base * blendPose / Math.max(0.001, 1 - backOpacity);
        drift(ctx, textures.bend[lower + 1], x, y, size, size * .89, angle, frontOpacity);
      }
      drift(ctx, textures.rose, x + size * .15, y + size * .04, size * .91, size * .82,
        angle + .24, opacity * rose * .69);
      drift(ctx, textures.ivory, x + size * .12, y - size * .07, size * .88, size * .79,
        angle - .19, opacity * warm * .63);
      if (index < 2 && glintStrength > .02) {
        drift(ctx, textures.glint, x - size * .027, y + size * .03, size * .41, size * .25,
          angle, opacity * glintStrength * (reduced ? .80 : 1.04));
      }
    }

    // Turn the image back into a clean white floor before it meets the album.
    const washTop = Math.min(floor * .61, height * .58);
    const wash = ctx.createLinearGradient(0, washTop, 0, Math.min(floor * .98, height * .89));
    wash.addColorStop(0, '#ffffff00');
    wash.addColorStop(.60, '#ffffffb3');
    wash.addColorStop(1, '#fff');
    ctx.fillStyle = wash;
    ctx.fillRect(0, washTop, width, height - washTop);
    gardenEdges(ctx,width,height,floor,story);
    const lenses=[];
    drawScreenWater(ctx, width, height, time, bloom, bendStrength, glintStrength, reduced,
      (x,y,r,stretch,gain)=>{ if(lenses.length<9) lenses.push([x,y,r,stretch,gain]); });
    if(story.silent>0){
      ctx.save();
      ctx.fillStyle='#ffffff';
      ctx.globalAlpha=story.silent;
      ctx.fillRect(0,0,width,height);
      ctx.restore();
    }
    window.__irisGlassFrame(ctx.canvas,story,lenses);
    return cue;
  };
})();

// Measured from audio/03.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–155 Hz and positive high-band transients at 1.5–4.16 kHz.
const HUE_MAJESTY_AUDIO = {
  low:
    '0000000000000221000000000010012110000000000000000000110000001101221000000000111122100000000000122101' +
    '1211001231001112221110000011012221000000000000000000121122211111111000000000111012210001111110000000' +
    '000000000000111111001100000111122210011000279642100000110001001112320023632112224464459A977555320011' +
    '110000000133123332100110000011112221001100002987541000011001110000022101233323223664343128A996520001' +
    '0000000000000000012200120000011112333102100001676532000000000000001221001557834645644227987777789778' +
    '764332111135EgKHCKkWRSUdSMONPkUTOKPiOJJRlSLJIJKSlRJIHGHTiMFKTVPJSlRNXTPQWlPKMLECOlRJLPfTTnYSLJJHHSdV' +
    'NPZOLQiPGGSlROeRRQTmXPMRlPEGE9HbQDCPkPMcSiSMJHHJUmSRkQJKPYHACMiSQgOHLVRMKRkOIIIHGLiNIPVnVRlVQLJGFHNZ' +
    'YOKLJFIQODRmSPkbZhXaoWOPUbONOLHIQkOFMYQNXXnWPNLMLVmPQkPIIPlSLPXgROTlVSXbXUVkNNQPOINjNDGPkOQkVeUVlPHK' +
    'UZNRiOSmTRmaYPRqkSMNXlWONWaOLMNMLUYMIPeRNWVkSLKJEHVmSTlRKKRkUWqgVRTcOIOdXPPWlQMOOIFRmUMKTmUUmTWmSIGP' +
    'lXZRTlQOmbUPRelZogiqdmR95432211100121123310000000000001100000111121111111221000000001110012110000000' +
    '0001221000000011221124HkTH74ADDA99CC747NNIC4ChRIGDAAGKHCA942499C856ELIEDEQaL64CIHEEEGHF78FQQMEAHjVOL' +
    'KKHFED622342238NLGB37NNRlTJB6CCA979DC637OLHD8GjRIGECA98866EC7455A4EaC22457GcPJD5476C9463211436IKRlTO' +
    'MMMMLKJIIHDBAUnVNLXnSLKKPcVOVZRLB8BPPSlSRlSMKKPPWnYbQYoXPJHLQRYnRNdSLJGGGXoblQRnZRH7FKPQYaLQkTLIEIWn' +
    'clPZoWPOGDEONTlPQlRKKGJQZslTQcYSNB8COORkONkRKJHKMWoZWSaoWPJHNQRWmROeSLKKLIXodnXYoYTRRXoYVcYSWfVQKKTk' +
    'LJjRRiOIIEFQYKGLYKCYfOGB88GkaSQVlQMNMOgVbORkOHIGJWTNKJIJSeQNRUMIQlSKKTlQGJSaNQlSMNUkTIHHGKTXONUlQOaW' +
    'gPJGGKKSkMPhOHISlQHLVRKRdVRUdUONTkNKNNFDRkNGIOhOOmaPKLKJHLWVPQaPJQkNKUUhLNdOJJPlUMLRcOJIHGJYSHHThSKQ' +
    'gpQLMFFIQrrbUbZiZfMQmYdmYstglVF854332211112100000100137200001420001310100231000010000000000001000001' +
    '0002631000134100134100015229BCMRLJHGHNKDABA89AAAADFA788GbOIGFHNKGDCCCBAAAACIECEELhUNLIJLKFCBDCBAABAC' +
    'KFA76FYNGFFEFKHEDDCCDGCABGIEDEGObSOMKQlQGHFLdSLIIOSRKJCAHcQKJJRlPFEEJRNDDHGOjQOQPUhTPVONSI8EZNLZNPfN' +
    'LULPYOLVTOPQWPUbWgYTiO9202743459PcQUnZUUTTSWsqYXeZWVPQZnTXmTYnUPRPRSTbfVINhUPVttWTrnNPlVSSNQRQWuvacp' +
    'YXVSZnYUcWRRTalrXTQWuteqeIA769MTDFXLIPRSROPOUqhTQRSNOOPWmSWnUXnVSUQQRTaZYPQjRLRstWXpoVWoaVOKOPLPcaIM' +
    'jOKOTUTQUdYOE632222118avrZWUQMRXIJgG6322221111100000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000',
  glint:
    '000000000001PC00002aC1G10900431IU11R10000003y_u2090000044u60103w30001E9F26C1701N13w31X1000006VRyMHC0' +
    '3xJ1001Db201Rd200007J11I66000A01EA01C1000017m--e21G10002faN10003w300009D80221D11G12l21W100009Aep--ZG' +
    '13y-VX10001P1000003yy5w30000005K32i-y3000001S-_z9000000007IJ10003w40A3yy5w3043xH1003xV103000002Z8172' +
    'eN2JL61702nQ1002n21SQ15yd20001FmRzy35s20000006Nz_z700000001QS20001O11K3U4yy3JQns2001Pe2000000007CHzy' +
    '3003y-R9000002j409005tQ4w30006L11Mzy30000000007z_y4gZ2Qx4b3Nx3H1002Z2001Yx31L103xJ2T10007z-YA0000000' +
    '0000000003y__y3MZju60003y-l2002pW4ye4yx4jK13000007ogE1002r5yj3IL2L60000001Yze4jd201I1001X10000003RH3' +
    'yh4wC002Z2002iVA401M10001Hol5yp3GCqzX12i3K11E3w3000073vg212gze21D100006X1002gv3FE6SH10005XMG100002gr' +
    '5wy30005D101F15dHz_-lE100002370010000002H2LQ2000010A500346Wzt2001F2O100000001PO2MIC0070401N2K1031J68' +
    '00900491GMA80000005008100009tqJ105D8804BA1501O7901I1001LEG10008REJG3C51B000002fnD3000001D100000601G1' +
    '1J4UG100000Bn4kO4u4Y2Mx3000027801G1B11R13w31Q10000012x_y300700003yy30002mE10001XD2Q11E10401GZ21U1000' +
    '007b-zG1001WE1901I1001Px3003y_y30001Dc2003w32c2000001JIyS105Y2G1007yg2002hM103yw_y301Et20003y_xy3000' +
    '009xLzzAw301Rs2002fB0202q2041Pzky3083w31G13yq4f20000002n-y4S2Be21C12t20009O1002enw52tzP2N11X12q23yzC' +
    'D10003yy301H3jm3I2Mx601008156yj4c21C13xJ2gy3CL1A03w302cx4PP3X13w9173w4QH2M11LC2Zx32L1102kN12iy3C10AD' +
    '3w32vy3CR1503yh20Aw4dY2F11R103yl4d21C14h22fy4V91L12n201Vx4bO3f23wC13OG3pF1701LxHO13wG2X7GD8G6AQGa3Wx' +
    '33y-an203w30902x__z9000001EEA1001Lzz50003w5yy4Pm28J2HJ10002gn20003wFcx31O11F60400007ygQx3003w3002rs2' +
    '000001KK6fiGN1001V1001TN1001TC00002nyHzy302g-y32h200009vy300092ig2001Fi21VX100004w301Lx30003OH11D1Ah' +
    '3X100002om3V11G11RS10204e2817K100003xY1003xb2003yy31Yw3000903w31P11R106002h21L13xP1002tl20003xQ1003x' +
    'H1Ix6000101Hd21F13w31J13w31MCdvM10002tU1003yk2003tZ4w31R100002vK1A009a20002b22b77c20002ps20003wR1003' +
    'ye201UV100002lK1E13wP101GVB01QL2K10002pc200Ayb2001Y81DJx3000002wW25009R12aB1J10084z_y303y__y303y_y30' +
    '3yzPGL1003yz50003w33w33yj3ar5w300AA0003y-XJg21D13w53yg4j21L18001WNN2FY1063th3V12q21H7D1005da3kZ4yo5y' +
    'f2000900000BkJ1032cE3yzD731KB11000000501Qyf-y3002xnT107001DBgt20002ezP101RWmx31I1001FGo201Xu22n23yzL' +
    'S13yg4xR10000000223y__v200005385006001O1000000000000000000000000000000000000000000000000000000000000' +
    '000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落：時間、段落名、焦散光束延展度、色溫
  const cues = [
    [0, 'dawn', .78, .14], [27.46, 'longing', .90, .24], [58.87, 'bow', .80, .20],
    [65.45, 'majesty', 1.16, .58], [128.40, 'cloud', .94, .28], [147.37, 'meal', .82, .24],
    [179.17, 'majesty', 1.16, .54], [201, 'constraint', .72, .18],
    [242.54, 'finale', 1.28, .72], [264, 'afterglow', .90, .34],
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };
  const crownFlights = [
    { enter: 62.8, near: 65.48, release: 87, exit: 90.8, accents: [65.45, 71.42, 77.96, 84.17] },
    { enter: 176.5, near: 179.17, release: 201, exit: 204.6, accents: [179.14, 185.06, 191.65, 197.83] },
    { enter: 239.5, near: 242.54, release: 267, exit: 271.5, accents: [242.16, 248.33, 254.78, 261.00] },
  ];

  // 積分進出景的平滑曲線，離開副歌時保留已轉過的角度。
  function easedArea(time, start, end) {
    const duration = end - start;
    const p = clamp((time - start) / duration);
    return duration * p * p * p * (1 - .5 * p) + Math.max(0, time - end);
  }

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);
    const lowRaw = sampleTrack(HUE_MAJESTY_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .48);
    const glintRaw = sampleTrack(HUE_MAJESTY_AUDIO.glint, time, .04);
    const glint = Math.pow(glintRaw, 1.35);

    // 參考前兩首歌（Track 01 caustic_backdrop）的動態能量差與節奏光浪傳遞
    const recentLow = (
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .32), .08) +
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .64), .08) +
      sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, time - .98), .08)
    ) / 3;
    const pulseRaw = clamp(low + 1.15 * Math.max(0, low - recentLow));

    // 偵測近期音量上升沿，從水晶往整個背景推出柔和折射光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.15) continue;
      const rise = sampleTrack(HUE_MAJESTY_AUDIO.low, at, .08) - sampleTrack(HUE_MAJESTY_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .15) * (1 - smooth((age - .35) / .78));
      const w = clamp((rise - .028) * 6.5) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.12);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .24 : 1;

    return {
      cue: cur[1],
      spread: lerp(prev[2], cur[2], blend),
      warmth: lerp(prev[3], cur[3], blend),
      low: low * damp,
      glint: glint * damp,
      pulse: pulseRaw * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .32 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 懸吊水晶皇冠（Faceted Royal Crystal Crown）
  //    五尖頂皇冠輪廓＋底圈折面＋五顆尖端鑽石珠＋頂部纖細拱架，
  //    最高掛點對準 (0, 0, 0)，共用同款純淨水晶白鑽折射與彩虹火光材質。
  // ---------------------------------------------------------------------------
  const MAX_PLANES = 48;

  window.__hueCrownGeometry = THREE => buildCrystalCrownGem(THREE).geometry;
  function buildCrystalCrownGem(THREE) {
    const positions = [], cuts = [];
    const normals = [];
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const fn = new THREE.Vector3();

    function pushTri(a, b, c) {
      ab.subVectors(b, a);
      ac.subVectors(c, a);
      fn.crossVectors(ab, ac);
      if (fn.lengthSq() < 1e-10) return;
      fn.normalize();
      positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
      normals.push(fn.x, fn.y, fn.z, fn.x, fn.y, fn.z, fn.x, fn.y, fn.z);
    }

    function pushQuad(a, b, c, d) {
      pushTri(a, b, c);
      pushTri(a, c, d);
    }

    // Eight-sided table, offset crown and pavilion. Retain one rigid shard
    // per stone so the fracture and reassembly share exactly the same cut.
    function brilliant(x,y,z) {
      const start=positions.length;
      const ring=(r,h,turn)=>Array.from({length:8},(_,i)=>{
        const a=i*Math.PI/4+turn;
        return new THREE.Vector3(x+r*Math.cos(a),y+h,z+r*Math.sin(a));
      });
      const table=ring(.053,.090,.393), edge=ring(.105,.019,0);
      const lip=ring(.103,.004,0), pavilion=ring(.069,-.046,.393);
      const culet=new THREE.Vector3(x,y-.109,z), top=new THREE.Vector3(x,y+.090,z);
      for(let i=0;i<8;i++) {
        const j=(i+1)%8;
        pushTri(top,table[j],table[i]);
        pushTri(table[i],edge[j],edge[i]);
        pushTri(table[i],table[j],edge[j]);
        pushQuad(edge[i],edge[j],lip[j],lip[i]);
        pushTri(lip[i],lip[j],pavilion[i]);
        pushTri(pavilion[i],lip[j],pavilion[j]);
        pushTri(culet,pavilion[i],pavilion[j]);
      }
      cuts.push([start,positions.length,'jewel']);
    }

    // 迷你八面體切面鑽石（用於五尖頂寶珠、底圈鑲鑽與頂端掛珠）
    function addFacetedOcta(cx, cy, cz, rx, ry, rz) {
      const start=positions.length;
      const top = new THREE.Vector3(cx, cy + ry, cz);
      const bot = new THREE.Vector3(cx, cy - ry, cz);
      const ring = [
        new THREE.Vector3(cx + rx, cy, cz),
        new THREE.Vector3(cx, cy, cz + rz),
        new THREE.Vector3(cx - rx, cy, cz),
        new THREE.Vector3(cx, cy, cz - rz),
      ];
      for (let i = 0; i < 4; i++) {
        const a = ring[i];
        const b = ring[(i + 1) % 4];
        pushTri(top, b, a);
        pushTri(bot, a, b);
      }
      cuts.push([start,positions.length,'jewel']);
    }

    // 五尖頂皇冠主體（30 切面環繞，外擴冠緣＋立體壁厚＋銳利折面）
    const SPIKES = 5;
    const SEG = 30;
    const yBot = -0.64;
    const yBand = -0.34;
    const rOutBot = 0.70;
    const rOutBand = 0.77;
    const rInBot = 0.56;
    const rInBand = 0.62;

    const outBot = [];
    const outBand = [];
    const outTop = [];
    const inBot = [];
    const inBand = [];
    const inTop = [];
    const peakTips = [];
    const sockets = [];

    for (let i = 0; i < SEG; i++) {
      const a = (i / SEG) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const wave = 0.5 + 0.5 * Math.cos(SPIKES * a);
      const spike = Math.pow(wave, 1.7);
      const yTop = -0.06 + 0.58 * spike;
      const rOutTop = 0.80 + 0.14 * spike;
      const rInTop = rOutTop - 0.13;

      outBot.push(new THREE.Vector3(ca * rOutBot, yBot, sa * rOutBot));
      outBand.push(new THREE.Vector3(ca * rOutBand, yBand, sa * rOutBand));
      outTop.push(new THREE.Vector3(ca * rOutTop, yTop, sa * rOutTop));
      inBot.push(new THREE.Vector3(ca * rInBot, yBot, sa * rInBot));
      inBand.push(new THREE.Vector3(ca * rInBand, yBand, sa * rInBand));
      inTop.push(new THREE.Vector3(ca * rInTop, yTop, sa * rInTop));

      if (i % (SEG / SPIKES) === 0) {
        const midR = (rOutTop + rInTop) * 0.5;
        peakTips.push(new THREE.Vector3(ca * midR, yTop, sa * midR));
        // 每個尖頂鑲上一顆切面水晶珠
        brilliant(ca * midR,yTop+.11,sa * midR);
        sockets.push(cuts[cuts.length-1]);
        // 底圈正下方對應鑲上一顆菱形水晶寶石
        addFacetedOcta(ca * (rOutBand + 0.04), (yBot + yBand) * 0.5, sa * (rOutBand + 0.04), 0.065, 0.085, 0.065);
      }
    }

    for (let i = 0; i < SEG; i++) {
      const j = (i + 1) % SEG;
      // 外側下腰折面與上冠折面
      pushQuad(outBot[i], outBot[j], outBand[j], outBand[i]);
      pushQuad(outBand[i], outBand[j], outTop[j], outTop[i]);
      // 內側壁面（法線朝內）
      pushQuad(inBot[j], inBot[i], inBand[i], inBand[j]);
      pushQuad(inBand[j], inBand[i], inTop[i], inTop[j]);
      // 冠頂稜面與底部切面
      pushQuad(outTop[i], outTop[j], inTop[j], inTop[i]);
      pushQuad(inBot[i], inBot[j], outBot[j], outBot[i]);
    }

    // 五道纖細水晶拱肋從五尖頂匯聚至中央懸吊水晶珠（方便絲線正中懸吊）
    const apexY = 0.86;
    const archSteps = 5;
    for (let k = 0; k < peakTips.length; k++) {
      const start=positions.length;
      const tip = peakTips[k];
      const baseA = (k / SPIKES) * Math.PI * 2;
      const tx = -Math.sin(baseA) * 0.026;
      const tz = Math.cos(baseA) * 0.026;
      const prevRing = [];
      for (let s = 0; s <= archSteps; s++) {
        const u = s / archSteps;
        const r = Math.hypot(tip.x, tip.z) * Math.cos(u * Math.PI * 0.5);
        const y = tip.y + 0.05 + (apexY - (tip.y + 0.05)) * Math.sin(u * Math.PI * 0.5);
        const cx = Math.cos(baseA) * r;
        const cz = Math.sin(baseA) * r;
        const th = 0.024 * (1 - u * 0.25);
        const ring = [
          new THREE.Vector3(cx + tx, y + th, cz + tz),
          new THREE.Vector3(cx - tx, y + th, cz - tz),
          new THREE.Vector3(cx - tx, y - th, cz - tz),
          new THREE.Vector3(cx + tx, y - th, cz + tz),
        ];
        if (s > 0) {
          for (let q = 0; q < 4; q++) {
            const q2 = (q + 1) % 4;
            pushQuad(prevRing[q], prevRing[q2], ring[q2], ring[q]);
          }
        }
        prevRing.length = 0;
        for (let q = 0; q < 4; q++) prevRing.push(ring[q]);
      }
      cuts.push([start,positions.length,'arch']);
    }
    // 頂端懸吊中央鑽石寶珠
    addFacetedOcta(0, apexY + 0.08, 0, 0.095, 0.12, 0.095);

    // 將最高點平移至 y = 0 作為絲線懸吊掛點
    let maxY = -Infinity;
    let minY = Infinity;
    for (let i = 1; i < positions.length; i += 3) {
      if (positions[i] > maxY) maxY = positions[i];
      if (positions[i] < minY) minY = positions[i];
    }
    for (let i = 1; i < positions.length; i += 3) {
      positions[i] -= maxY;
    }
    const centerY = (minY - maxY) * 0.5;

    // 建構平滑凸多面體平面包絡供內部水晶折射光線追蹤（26 個對稱切面）
    const planes = [];
    const hullSides = 10;
    for (let i = 0; i < hullSides; i++) {
      const a = (i / hullSides) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // 垂直腰面
      const nSide = new THREE.Vector3(ca, 0, sa).normalize();
      planes.push({ n: nSide, d: 0.94 });
      // 上冠斜切面
      const nUp = new THREE.Vector3(ca * 0.78, 0.62, sa * 0.78).normalize();
      planes.push({ n: nUp, d: 0.92 + nUp.y * centerY });
      // 下底斜切面
      const nDn = new THREE.Vector3(ca * 0.78, -0.62, sa * 0.78).normalize();
      planes.push({ n: nDn, d: 0.88 + nDn.y * centerY });
    }
    planes.push({ n: new THREE.Vector3(0, 1, 0), d: 0.02 });
    planes.push({ n: new THREE.Vector3(0, -1, 0), d: -(minY - maxY) + 0.02 });

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
    geometry.computeBoundingSphere();

    // 讓五顆原本的冠尖寶石離座再歸位。保留原始頂點供後段的破碎取樣。
    const socket = new Float32Array(positions.length/3*4);
    const tips = peakTips.map((p,i)=>{
      const center = new THREE.Vector3(p.x,p.y+.11-maxY,p.z);
      for(let j=sockets[i][0]/3; j<sockets[i][1]/3; j++) {
        center.toArray(socket,4*j);
        socket[4*j+3]=i+1;
      }
      return center;
    });
    geometry.setAttribute('aSocket',new THREE.BufferAttribute(socket,4));
    return {
      geometry, cuts, tips, top:maxY,
      rims:[outBot,outBand,outTop,inBot,inBand,inTop],
      planes: planes.slice(0, MAX_PLANES),
      centerY,
    };
  }

  // ---------------------------------------------------------------------------
  // 2. 高透明純淨水晶白鑽 Shader（移除灰黑暗面 + Fresnel 玻璃透光融入背景 + 清澈彩虹火光）
  // ---------------------------------------------------------------------------
  // The wall and the glass sample the same optical profile.
  const cutLightGLSL=`
        // A narrow caustic with unequal sides, a folded penumbra and an
        // achromatic centre. Spectral separation grows only after exit.
        vec3 cutLight(vec2 p,vec2 axis,float reach,float width,float split,float bend){
          float a=dot(p,axis);
          float across=p.y*axis.x-p.x*axis.y;
          float x=a/max(.05,reach);
          float d=across+.012*bend*a*a;
          float w=.0035+width*abs(a);
          float y=d/w, u=abs(y);
          float edge=smoothstep(-.007,.021,a)*(1.-smoothstep(.22,1.,x));
          float shell=1.-smoothstep(.02,1.16,u);
          float gleam=1.-smoothstep(.005,.105,u);
          float fan=.73+.27*cos(14.*x+bend);
          float prism=split*smoothstep(.0,.38,x);
          vec3 spectral=1.-smoothstep(vec3(.015),vec3(.27),abs(y-.46+prism*vec3(-.28,.0,.32)));
          vec3 shade=vec3(.081,.066,.039)*(1.-smoothstep(.01,.57,abs(y+.79)));
          vec3 silk=mix(vec3(.107,.123,.147),vec3(.177,.133,.070),uCrowning.z);
          return edge*(silk*shell+.108*gleam+.142*spectral*fan-shade);
        }
`;
  const socketLightGLSL=`
    varying vec4 vSocketClip;
    uniform vec4 uSocket[5],uEmit[5],uGains[5],uRayMix;
    uniform float uAspect;
    ${cutLightGLSL}
    vec3 incidentLight(){
      if(uRayMix.x<.025)return vec3(0.);
      vec2 ndc=vSocketClip.xy/vSocketClip.w;
      vec3 lit=vec3(0.);
      for(int j=0;j<5;j++){
        // Perspective clip w is positive camera depth. Blend through the
        // gem's thickness instead of switching all faces on at one angle.
        vec4 socket=uSocket[j];
        float front=smoothstep(-.04,.145,(vSocketClip.w-socket.z)*socket.w);
        if(front<.001)continue;
        vec2 d=(ndc-socket.xy)*vec2(uAspect,1.)/2.04;
        vec2 axis=uEmit[j].zw;
        vec4 g=uGains[j];
        float id=float(j);
        vec3 ray=cutLight(d,axis,g.x,.094+.052*abs(id-2.)+.05*uRayMix.y,g.w,id-1.8);
        if(uRayMix.z>.001){
          vec2 twin=vec2(.966*axis.x-.259*axis.y,.259*axis.x+.966*axis.y);
          ray+=uRayMix.z*cutLight(d,twin,.75*g.x,.061,1.4,1.);
        }
        lit+=front*(g.y*ray+vec3(.28,.225,.148)*g.z*exp(-85.*length(d)));
      }
      return uRayMix.x*lit/(1.+1.48*max(lit,vec3(0.)));
    }
  `;

  function buildCrystalDiamondMaterial(THREE, planes, mobile) {
    const packed = [];
    for (let i = 0; i < MAX_PLANES; i++) {
      const p = planes[i];
      packed.push(p ? new THREE.Vector4(p.n.x, p.n.y, p.n.z, p.d) : new THREE.Vector4(0, 1, 0, 99));
    }

    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.FrontSide,
      uniforms: {
        uPlanes: { value: packed },
        uSeats: { value: Array.from({length:5},()=>new THREE.Vector4(0,0,0,1)) },
        uLights: { value: new Float32Array(5) },
        uDrama: { value:new THREE.Vector4() },
        uRun: { value:new THREE.Vector4() },
        uMusic: { value:new THREE.Vector4() },
        uCrowning: { value: new THREE.Vector4() },
        uPlaneCount: { value: planes.length },
        uGemRot: { value: new THREE.Matrix3() },
        uGemInvRot: { value: new THREE.Matrix3() },
        uLightDir: { value: new THREE.Vector3(0.45, 0.78, 0.42).normalize() },
        uOpacity: { value: 0 },
        uCloseUp: { value: 0 },
        uWarmth: { value: 0.25 },
        uLow: { value: 0 },
        glint: { value: 0 }, // 保留名稱供 verify_screensaver.py 音訊連動檢測
        uTime: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec4 vSocketClip;
        attribute vec4 aSocket;
        uniform vec4 uSeats[5];
        uniform float uLights[5];
        varying vec2 vJewel;
        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;
        void main() {
          vLocalPos = position;
          vLocalNormal = normalize(normal);
          vec3 pos=position;
          vJewel=vec2(0.);
          if(aSocket.w>.5) {
            for(int j=0;j<5;j++) {
              if(abs(aSocket.w-1.-float(j))<.1){
                vec4 shift=uSeats[j];
                pos+=shift.xyz+(position-aSocket.xyz)*(shift.w-1.);
                vJewel.x=1.;
              }
            }
          }
          // Five reservoirs share their light with the adjacent facets and arches.
          for(int j=0;j<5;j++){
            float a=float(j)*1.25663706;
            vec2 dp=position.xz-.8*vec2(cos(a),sin(a));
            vJewel.y+=uLights[j]*max(0.,1.-dot(dp,dp)*1.12);
          }
          vec4 wp = modelMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
          vWorldNormal = normalize(mat3(modelMatrix) * normal);
          gl_Position = projectionMatrix * viewMatrix * wp;
          vSocketClip=gl_Position;
        }
      `,
      fragmentShader: /* glsl */ `
        #define MAX_PLANES ${MAX_PLANES}
        #define BOUNCES ${mobile ? 4 : 6}
        uniform vec4 uPlanes[MAX_PLANES];
        uniform int uPlaneCount;
        uniform mat3 uGemRot;
        uniform mat3 uGemInvRot;
        uniform vec3 uLightDir;
        uniform float uOpacity;
        uniform float uCloseUp;
        uniform float uWarmth;
        uniform float uLow;
        uniform float glint;
        uniform vec4 uCrowning;
        uniform vec4 uMusic, uRun, uDrama;
        ${socketLightGLSL}
        varying vec2 vJewel;
        uniform float uTime;

        varying vec3 vLocalPos;
        varying vec3 vLocalNormal;
        varying vec3 vWorldPos;
        varying vec3 vWorldNormal;

        // 明亮通透的純白／淡冰藍水晶攝影棚環境（徹底去除灰黑暗面，自然融入背景）
        vec3 brightCrystalEnv(vec3 d, vec3 keyDir) {
          d = normalize(d);
          // 柔和淺冰銀到珍珠白基底（絕無髒灰或純黑）
          vec3 col = mix(vec3(0.68, 0.75, 0.85), vec3(0.95, 0.97, 1.0), smoothstep(-0.75, 0.65, d.y));

          // 輕柔冰藍陰影條紋（僅提供清澈立體切面層次，不發黑）
          float coolFacet1 = smoothstep(0.28, 0.78, dot(d, normalize(vec3(-0.75, 0.12, 0.62))));
          float coolFacet2 = smoothstep(0.35, 0.82, dot(d, normalize(vec3(0.72, -0.32, -0.60))));
          col = mix(col, vec3(0.58, 0.69, 0.85), coolFacet1 * 0.42);
          col = mix(col, vec3(0.68, 0.75, 0.87), coolFacet2 * 0.31);

          // 純白柔光高光帶
          float strip1 = smoothstep(0.76, 0.96, dot(d, normalize(vec3(0.45, 0.82, 0.36))));
          float strip2 = smoothstep(0.72, 0.95, dot(d, normalize(vec3(-0.58, 0.74, -0.32))));
          float strip3 = smoothstep(0.76, 0.96, abs(dot(d, normalize(vec3(0.84, 0.25, -0.45)))));
          col += vec3(0.98, 0.99, 1.0) * (strip1 * 0.65 + strip2 * 0.52 + strip3 * 0.38);

          // 柔和清澈彩虹光譜點綴（呼應 CD 彩虹光影）
          float prismPhase = dot(d, normalize(vec3(0.6, 0.4, -0.7))) * 5.2 + uTime * 0.12;
          vec3 rainbow = 0.5 + 0.5 * cos(prismPhase + vec3(0.0, 2.094, 4.188));
          float prismMask = smoothstep(0.58, 0.92, abs(dot(d, normalize(vec3(0.32, -0.64, 0.70)))));
          col += rainbow * prismMask * (0.28 + 0.18 * uLow + 0.16 * glint);

          // 主聚光燈純白高光
          float keySpec = pow(max(0.0, dot(d, keyDir)), 36.0);
          col += vec3(1.0, 0.99, 0.97) * keySpec * (1.2 + glint * 0.9);

          // A dark flag next to a luminous strip reflected inside the stone.
          float fence=dot(d,vec3(.759,-.18,.625))-.26;
          col=mix(col,vec3(.096,.156,.248),.87*(1.-smoothstep(.045,.22,abs(fence))));
          col+=vec3(1.36,1.29,1.19)*(1.-smoothstep(.01,.049,abs(fence-.175)));
          return col;
        }

        // 凸多面體內部水晶折射追蹤
        vec3 traceCrystal(vec3 origin, vec3 dir, float ior, vec3 keyDir) {
          vec3 ro = origin;
          vec3 rd = normalize(dir);
          vec3 throughput = vec3(1.0);
          vec3 accum = vec3(0.0);

          for (int b = 0; b < BOUNCES; b++) {
            float hitT = 1e5;
            vec3 hitN = vec3(0.0, 1.0, 0.0);

            for (int i = 0; i < MAX_PLANES; i++) {
              if (i >= uPlaneCount) break;
              vec4 pl = uPlanes[i];
              float denom = dot(rd, pl.xyz);
              if (denom > 1e-4) {
                float t = (pl.w - dot(ro, pl.xyz)) / denom;
                if (t > 1e-4 && t < hitT) {
                  hitT = t;
                  hitN = pl.xyz;
                }
              }
            }

            if (hitT > 1e4) break;
            ro = ro + rd * hitT;
            vec3 outDir = refract(rd, -hitN, ior);
            vec3 reflDir = reflect(rd, -hitN);

            if (length(outDir) < 1e-3) {
              rd = normalize(reflDir);
              ro -= hitN * 1e-3;
              throughput *= 0.96;
            } else {
              float cosI = clamp(dot(rd, hitN), 0.0, 1.0);
              float fres = 0.12 + 0.88 * pow(1.0 - cosI, 4.0);
              vec3 worldOut = normalize(uGemRot * outDir);
              accum += throughput * (1.0 - fres) * brightCrystalEnv(worldOut, keyDir);
              rd = normalize(reflDir);
              ro -= hitN * 1e-3;
              throughput *= fres * 0.85;
            }
          }

          vec3 worldTail = normalize(uGemRot * rd);
          accum += throughput * brightCrystalEnv(worldTail, keyDir) * 0.72;
          return accum;
        }

        void main() {
          vec3 N = normalize(vWorldNormal);
          vec3 V = normalize(cameraPosition - vWorldPos);
          vec3 keyDir = normalize(uLightDir);

          float ndotv = clamp(dot(N, V), 0.0, 1.0);
          float fresnel = 0.12 + 0.88 * pow(1.0 - ndotv, 3.2);

          vec3 localView = normalize(uGemInvRot * (-V));
          vec3 localN = normalize(vLocalNormal);

          // 精緻三波段水晶色散（清澈通透帶淡雅虹彩）
          vec3 rdR = refract(localView, localN, 1.0 / 2.385);
          vec3 rdG = refract(localView, localN, 1.0 / 2.417);
          vec3 rdB = refract(localView, localN, 1.0 / 2.458);

          vec3 cR = traceCrystal(vLocalPos - localN * 1e-3, rdR, 2.385, keyDir);
          vec3 cG = traceCrystal(vLocalPos - localN * 1e-3, rdG, 2.417, keyDir);
          vec3 cB = traceCrystal(vLocalPos - localN * 1e-3, rdB, 2.458, keyDir);

          vec3 interior = vec3(cR.r, cG.g, cB.b);

          // 表面鏡面清澈反射與銳利高光
          vec3 R = reflect(-V, N);
          vec3 surfaceRefl = brightCrystalEnv(R, keyDir);
          vec3 H = normalize(V + keyDir);
          float specSharp = pow(max(0.0, dot(N, H)), 120.0) * (1.35 + glint * 1.4);
          float specBroad = pow(max(0.0, dot(N, H)), 20.0) * 0.35;

          // 切面邊緣亮白勾邊（讓透明水晶在淺銀背景上依然清脆立體）
          float rim = pow(1.0 - ndotv, 2.2);
          vec3 rimGlow = vec3(0.95, 0.98, 1.0) * rim * 0.65;

          // 切面高頻閃耀
          float facetSpark = pow(max(0.0, dot(N, normalize(vec3(sin(uTime * 0.35), 0.74, cos(uTime * 0.32))))), 18.0);
          vec3 sparkCol = mix(vec3(0.92, 0.97, 1.0), vec3(1.0, 0.96, 0.88), uWarmth * 0.4) * facetSpark * glint * 0.95;

          vec3 color = mix(interior, surfaceRefl, fresnel) + vec3(specSharp + specBroad) + rimGlow + sparkCol;

          // 柔和提亮色調映射，確保完全沒有灰黑沉重感
          color = color / (color + vec3(0.62));
          color = mix(vec3(0.84, 0.89, 0.96), color, 0.82);
          color = clamp(color * 1.18, 0.0, 1.0);
          // 近景保留亮面透光，讓較暗切面與輪廓從白底浮現。
          vec3 closeContrast = pow(color, vec3(1.7, 1.55, 1.32));
          color = mix(color, closeContrast, uCloseUp * (1.0 - smoothstep(0.2, 0.8, specSharp)));

          // 高透明玻璃 Alpha：正面清透融入背景（~0.34），邊緣與高光面晶瑩浮現（~0.88）
          float specAlpha = clamp(specSharp * 0.55 + facetSpark * glint * 0.45, 0.0, 0.55);
          float glassAlpha = clamp(0.32 + fresnel * 0.54 + specAlpha + uCloseUp * (0.12 + 0.14 * rim), 0.28, 0.94) * uOpacity;

          // Narrow warm/cool strips with a shaded return. Angular masks keep the
          // fire in individual facets even as the geometry crosses a softbox.
          float level=uCrowning.x, flash=uCrowning.y, gold=uCrowning.z;
          float lift=uDrama.y, tension=uDrama.x;
          float a=atan(vLocalPos.z,vLocalPos.x);
          float m=dot(R,normalize(vec3(.82,.25,.49)))+.21*sin(.51*uTime)+.22*vLocalPos.y+.094*uMusic.w;
          float returnLight=dot(R,normalize(vec3(-.27,.86,.41)))-.36+.16*vLocalPos.x;
          float strip=1.-smoothstep(.012,.086,abs(m));
          float silk=1.-smoothstep(.06,.43,abs(m+.18));
          float flag=smoothstep(.05,.17,abs(m))*(1.-smoothstep(.26,.52,abs(m)));
          float key=1.-smoothstep(.016,.12,abs(returnLight));
          float fire=1.-smoothstep(.06,.24,abs(m-.15));
          vec3 fringe=vec3(1.)-smoothstep(vec3(.015),vec3(.095),abs(returnLight-.13+vec3(.09,.0,-.09)));
          float hot=min(1.45,vJewel.y);
          vec3 light=mix(vec3(.78,.91,1.),vec3(1.,.79,.42),gold);
          vec3 gem=color*vec3(.91,.955,.994)-vec3(.266,.22,.148)*flag;
          gem+=light*(strip*(.37+.51*flash)+.064*silk+.052*hot);
          gem+=fringe*(.19+.17*hot+.34*uMusic.z)*(.43+.57*fire);
          gem+=vec3(1.,.61,.17)*hot*(.16+.35*gold)*(.06+.94*silk);
          gem+=key*(.14+.49*uMusic.y+.07*uDrama.z)+.14*fire*uMusic.x;
          gem+=vJewel.x*(hot*vec3(.49,.245,.08)+.54*strip+.08*flash+.06);
          float band=1.-smoothstep(.0,.17,abs(vLocalPos.y+1.424));
          gem+=level*vec3(.29,.16,.04)*band;
          // Reflected light runs down the rib and splits round the hoop on seating.
          float theta=acos(clamp(cos(a-uRun.x),-.99999,.99999));
          float height=clamp((-.37-vLocalPos.y)/1.06,0.,1.);
          float route=height*.32+theta*.215;
          float run=(1.-smoothstep(.012,.117,abs(route-uRun.y)))*uRun.z*
                    max(1.-smoothstep(.07,.33,theta),band);
          float tensionCut=tension*pow(max(0.,cos(5.*a+.87*uTime+vLocalPos.y*2.)),8.);
          gem*=1.-.23*tensionCut;
          gem+=vec3(1.,.87,.56)*(.66*run+lift*(.33*band+.41*silk+.15*vJewel.x)+
                tensionCut*(.12+uMusic.y*.68));
          gem=mix(gem*vec3(.71,.79,.89),gem,uDrama.w);
          color=clamp(gem,0.,1.);
          glassAlpha=max(glassAlpha,uOpacity*min(.97,.46+.32*strip+.39*vJewel.x+.21*hot+.36*run));

          // A slim white studio light reflected by the turning facets. The
          // offset across the crown lets the highlight travel within each face.
          float line=dot(R,vec3(.48,.16,-.862))+.29*vLocalPos.x-.17*vLocalPos.y-.26;
          float aperture=smoothstep(-.08,.47,R.y+.28*R.x);
          float polish=aperture*(1.-smoothstep(.006,.043,abs(line)))*uDrama.w;
          polish*=.64+.20*min(1.,flash)+.12*uMusic.z;
          color=mix(color,vec3(1.),polish);
          glassAlpha=max(glassAlpha,uOpacity*polish);

          // 斷面先在玻璃深處捕光，再於兩次起音間延伸到冠緣。
          if (uTime>197.0 && uTime<202.2) {
            float a=atan(vLocalPos.z,vLocalPos.x);
            float y=vLocalPos.y+1.40;
            float bend=.022*sin(a*17.)+.013*sin(a*37.+.3);
            float d=abs(y-bend);
            float span=abs(fract((a+.09*y+.03*sin(17.*y))*4.774648+.5)-.5);
            float charge=smoothstep(197.,201.16,uTime);
            float branch=smoothstep(201.53,201.91,uTime);
            float ring=(1.-smoothstep(.002,.031,d))*smoothstep(.0,.24,charge-.24-.19*cos(a*2.));
            float fork=(1.-smoothstep(.01,.09,span))*(1.-smoothstep(.12,.3+.6*branch,abs(y)));
            float arc=ring+fork*(.13*charge+.87*branch);
            float surge=smoothstep(201.10,201.18,uTime)*(1.-smoothstep(201.18,201.43,uTime));
            color=mix(color,vec3(1.,.98,.88),min(1.,arc+.32*surge));
            glassAlpha=max(glassAlpha,uOpacity*min(1.,arc));
          }
          if (uTime>260.3 && uTime<267.4) {
            float sweep=pow(max(0.,cos(atan(vLocalPos.z,vLocalPos.x)-(uTime-260.3)*2.53)),15.);
            color+=sweep*vec3(.39,.33,.23)*smoothstep(260.3,260.65,uTime);
          }
          gl_FragColor = vec4(color+incidentLight(), glassAlpha);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. 極細銀白懸吊絲線 Shader（選項 B：從畫面上緣垂吊至水滴尖端，若隱若現）
  // ---------------------------------------------------------------------------
  function buildStringMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uOpacity: { value: 0 },
        uGlint: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uOpacity;
        uniform float uGlint;
        varying vec2 vUv;
        void main() {
          // 橫向中心最細亮、兩側完全羽化；縱向越靠近畫面上緣越柔淡
          float across = exp(-pow((vUv.x - 0.5) * 4.5, 2.0));
          float along = smoothstep(1.0, 0.25, vUv.y) * smoothstep(0.0, 0.04, vUv.y);
          vec3 col = mix(vec3(0.76, 0.84, 0.94), vec3(1.0, 1.0, 1.0), across * (0.7 + 0.3 * uGlint));
          float alpha = across * along * (0.48 + 0.22 * uGlint) * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  function buildWallCausticMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      blending: THREE.NormalBlending,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uGemUv: { value: new THREE.Vector2(0.84, 0.80) },
        uEmit: { value: Array.from({length:5},()=>new THREE.Vector4()) },
        uGains: { value: Array.from({length:5},()=>new THREE.Vector4()) },
        uAct: { value:new THREE.Vector4() },
        uCalls: { value:new THREE.Vector4() },
        uBreath: { value:new THREE.Vector4() },
        uMusic: { value:new THREE.Vector4() },
        uTension: { value:new THREE.Vector4() },
        uClock: { value:0 },
        uRainbow: { value:0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uSwing: { value: 0 },
        uSpin: { value: 0 },
        uSpread: { value: 0.9 },
        uWarmth: { value: 0.25 },
        uLow: { value: 0 },
        uPulse: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uPluck: { value: 0 },
        uCrowning: { value: new THREE.Vector4() },
        uVerse: { value: new THREE.Vector4() },
        uGlint: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec2 uGemUv;
        uniform float uAspect;
        uniform float uTime;
        uniform float uSwing;
        uniform float uSpin;
        uniform float uSpread;
        uniform float uWarmth;
        uniform float uLow;
        uniform float uPulse;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uPluck;
        uniform vec4 uCrowning;
        uniform vec4 uVerse;
        uniform float uGlint;
        uniform float uOpacity;
        varying vec2 vUv;

        uniform vec4 uEmit[5]; // xy output facet, zw outward beam axis
        uniform vec4 uGains[5]; // reach, facet exposure, seat, dispersion
        uniform vec4 uMusic, uAct, uTension, uBreath, uCalls;
        uniform float uClock;
        uniform float uRainbow;

        // Crown wall from 1c6e0ff. Evaluate the three original wavelengths
        // together, with the same two rotations, radial pulse and soft caustics.
        vec3 rainbowWall(vec3 base,vec2 delta,float r) {
          float bottomFade=smoothstep(.11,.28,vUv.y);
          if (uRainbow*bottomFade<.0001 || r<.025) return base;
          float ang=atan(delta.y,delta.x);
          float dist=(r-(.14+uWavePos*1.25))*4.8;
          float waveRing=exp(-dist*dist)*uWaveEnergy;
          float radialWave=uPulse*.18+waveRing*.24+sin(uTime*.45)*.04;
          float rotA=uSpin*1.85+uSwing*3.+uPulse*.38;
          float rotB=uSpin*1.45-uSwing*2.6-uPulse*.26;
          float logR=log(max(r,.035))-radialWave;
          vec3 shift=vec3(-1.,0.,1.)*(.23+.06*uSpread+.09*uPulse+.08*waveRing);
          vec3 a=sin(7.*ang+4.2*logR-rotA+shift);
          vec3 b=sin(7.*ang-4.2*logR+rotB-.85*shift);
          vec3 c=sin(4.*ang+2.6*logR+.6*rotA+1.2*shift);
          vec3 ridgeA=pow(max(vec3(0.),1.-abs(a)),vec3(2.2));
          vec3 ridgeB=pow(max(vec3(0.),1.-abs(b)),vec3(2.2));
          vec3 ridgeC=pow(max(vec3(0.),1.-abs(c)),vec3(2.8));
          vec3 latRgb=.42*(ridgeA+ridgeB)+1.15*ridgeA*ridgeB+.35*ridgeC;
          float latG=latRgb.g;
          float nearMask=smoothstep(.025,.14,r)*(1.-smoothstep(.20,1.38+.20*uSpread+.16*uPulse,r));
          float diagFlow=.72+.42*(1.-smoothstep(-.85,.25,dot(delta,vec2(.65,.55))));
          float latticeEnv=nearMask*diagFlow;
          float latMax = max(latRgb.r, max(latRgb.g, latRgb.b));
          float latMin = min(latRgb.r, min(latRgb.g, latRgb.b));
          vec3 latHue = (latRgb - vec3(latMin * 0.55)) / max(latMax - latMin * 0.55, 1e-4);
          // 柔和淡雅的微彩光譜，極致通透不搶戲
          vec3 latticeColor = mix(vec3(0.97, 0.985, 1.0), latHue, 0.46);
          float nodeGlow = smoothstep(0.92, 1.62, latG) + waveRing * 0.45;
          latticeColor = mix(latticeColor, vec3(1.0, 0.995, 0.99), clamp(nodeGlow * 0.72, 0.0, 0.88));

          float shadowTrough = (1.0 - smoothstep(0.08, 0.55, latG)) * latticeEnv * 0.036;

          // -------------------------------------------------------------------
          // 2) 中景 → 全畫面：緩慢漂浮且跟隨音波滑動明滅的柔焦微彩光斑
          // -------------------------------------------------------------------
          vec3 blobAccum = vec3(0.0);
          float tFlow = uSpin * 1.25 + uSwing * 2.0;

          for (int i = 0; i < 9; i++) {
            float fi = float(i);
            float baseAng = 1.92 + fi * 0.175
              + sin(tFlow * 0.55 + fi * 1.7) * 0.18
              + uSwing * (1.3 + mod(fi, 3.0) * 0.35)
              + uPulse * 0.12 * sin(fi * 2.1);
            float baseRad = 0.30 + mod(fi * 0.27 + uSpin * 0.22 + uWavePos * 0.08, 0.96) + uPulse * 0.06;
            vec2 bCenter = vec2(cos(baseAng), sin(baseAng)) * baseRad;
            vec2 bSize = vec2(0.11 + mod(fi, 3.0) * 0.045, 0.036 + mod(fi + 1.0, 2.0) * 0.018) * (1.0 + 0.18 * uPulse);
            float breathe = 0.50 + 0.50 * sin(uTime * (0.32 + mod(fi, 3.0) * 0.09) + fi * 2.3);
            float bEnv = smoothstep(0.16, 0.38, baseRad) * (1.0-smoothstep(0.76, 1.34, baseRad));
            float bInt = (0.28 + 0.30 * uPulse + 0.24 * waveRing + 0.22 * uGlint) * breathe * bEnv;
            float angle=baseAng+.38*sin(tFlow+fi);
            float cs=cos(angle), sn=sin(angle);
            vec2 q=mat2(cs,-sn,sn,cs)*(delta-bCenter)/bSize;
            if (dot(q,q)<5.) {
              vec3 x=q.x+vec3(-.14,0.,.14);
              blobAccum+=bInt*(exp(-2.8*(x*x+q.y*q.y))+.45*exp(-9.*dot(q,q)));
            }
          }

          // -------------------------------------------------------------------
          // 3) 融合交織光網、音浪波紋與飄移光斑（淡雅輕透＋底部純白保護）
          // -------------------------------------------------------------------
          float latticeAlpha = clamp(smoothstep(0.18, 0.92, latMax) * latticeEnv * (0.20 + 0.22 * uPulse + 0.18 * waveRing + 0.10 * uGlint), 0.0, 0.40);
          float blobPeak = max(blobAccum.r, max(blobAccum.g, blobAccum.b));
          float blobAlpha = clamp(smoothstep(0.04, 0.46, blobPeak) * 0.38, 0.0, 0.38);

          vec3 blobCol = blobAccum / max(blobPeak, 1e-4);
          blobCol = mix(vec3(0.96, 0.98, 1.0), blobCol, 0.58);

          vec3 lightCol = (latticeColor * latticeAlpha + blobCol * blobAlpha) / max(latticeAlpha + blobAlpha, 1e-4);
          float facetGlint = smoothstep(0.68, 0.97, latMax) * latticeEnv * (0.16 + 0.36 * uGlint);
          lightCol = mix(lightCol, vec3(0.995, 0.992, 0.98), facetGlint);
          float lightAlpha = clamp(latticeAlpha + blobAlpha * 0.82, 0.0, 0.46);

          vec3 finalCol = mix(vec3(0.82, 0.86, 0.92), lightCol, lightAlpha / max(lightAlpha + shadowTrough, 1e-4));
          float totalAlpha = clamp(lightAlpha + shadowTrough, 0.0, 0.48);

          return mix(base,finalCol,totalAlpha*bottomFade*uRainbow);
        }
        ${cutLightGLSL}
        void main(){
          vec2 p=(vUv-uGemUv)*vec2(uAspect,1.);
          float t=uClock,r=length(p);
          float power=uCrowning.x, flash=uCrowning.y, gold=uCrowning.z;
          float lift=uVerse.x, chorus=uVerse.z;
          float solo=uAct.x, cloud=uAct.y, sea=uAct.z, desire=uAct.w;
          float tension=uTension.x, second=uTension.y, fracture=uTension.z;
          float hush=uBreath.x, sustain=uBreath.y, accent=uBreath.z;
          float chime=uMusic.z, slide=uMusic.w;
          // Broad silk flags: sky, water and the shadow of the crown.
          float slant=.65+.11*sin(.36*t)+.19*desire+.12*slide*solo;
          vec2 q=vec2(slant*p.x-.76*p.y,.76*p.x+slant*p.y);
          float water=sea*.031*sin(28.*p.y+3.*sin(6.*p.x-t)+1.8*t);
          float veil=q.x+.060*sin(4.2*p.x+.31*t)+.077*cos(.38*t)+water;
          float shade=exp(-6.2*abs(veil+.15))+.75*exp(-14.*abs(veil-.22));
          float pool=exp(-5.3*r*r);
          vec3 col=vec3(.986,.989,.997)-vec3(.164,.116,.067)*shade-
                   vec3(.176,.136,.085)*pool*(.63+.52*power+.21*tension);
          col+=vec3(.15,.066,-.061)*gold*exp(-4.*abs(veil-.02));
          col+=vec3(.053,.034,.003)*cloud*sin(9.*veil+1.71*sin(4.*q.y+.67*t));
          col+=vec3(-.055,.024,.069)*sea*pool;
          float rib=q.x+.07*sin(4.7*q.y+t*.46)+.19*sin(.32*t);
          float seam=abs(rib+.22+.042*cos(8.*q.y-.43*t));
          float shard=smoothstep(.13,.35,r)*(1.-smoothstep(.37,.91,r));
          col+=shard*(vec3(.067,.057,.047)*exp(-28.*seam)-vec3(.057,.044,.029)*exp(-11.*abs(rib-.21)));
          col=rainbowWall(col,p,r);
          vec3 fans=vec3(0.);
          for(int j=0;j<5;j++){
            vec2 delta=p-uEmit[j].xy;
            vec2 axis=uEmit[j].zw;
            vec4 gains=uGains[j];
            float id=float(j);
            float width=.094+.052*abs(id-2.)+.05*slide;
            vec3 ray=cutLight(delta,axis,gains.x,width,gains.w,id-1.8);
            float fire=exp(-length(delta)*85.)*gains.z;
            fans+=gains.y*ray+vec3(.28,.225,.148)*fire;
            if(chorus>.001 || solo>.001){
              vec2 twin=vec2(.966*axis.x-.259*axis.y,.259*axis.x+.966*axis.y);
              fans+=(.52*chorus+.23*solo)*gains.y*cutLight(delta,twin,.75*gains.x,.061,1.4,1.);
            }
          }
          // A distant wash for the first guitar phrase and the long note at 1:18.
          vec2 upper=normalize(vec2(-.84+.25*desire,.34+lift*.34+.19*slide));
          fans+=cutLight(p,upper,.43+.48*power+.34*solo,.23,1.2,.35)*
            (.28+.57*uPluck+.41*chorus+.18*sustain);
          // During the answering lines, exchange light between left and right.
          float calls=uCalls.x+uCalls.y+uCalls.z;
          if(calls>.001 || chorus>.001){
            float dir=desire*.77;
            vec2 lo=p-uEmit[2].xy;
            vec2 hi=p-uEmit[0].xy;
            float span=.56+.2*power+.14*sustain+.12*uMusic.x;
            float a=clamp(.5+.5*dir,0.,1.);
            vec3 left=cutLight(lo,normalize(vec2(-1.,-.44+.25*dir+.12*slide)),span,.172,1.52,-.3);
            vec3 right=cutLight(hi,normalize(vec2(.87,.43+.34*dir+.11*slide)),span*.89,.081,1.31,.5);
            fans+=left*(chorus*.88+calls*(.14+1.21*a)+.29*uCalls.z);
            fans+=right*calls*(1.34-1.23*a+.42*uCalls.z);
            col+=calls*vec3(.05,.025,-.016)*uCalls.w*exp(-6.*abs(veil));
          }
          // Soft shoulder preserves spectral colour in overlapping beams.
          fans=fans/(1.+max(fans,vec3(0.))*1.48);
          col+=fans*hush*(1.-.97*fracture)*uBreath.w;
          float slash=abs(q.y-.29*q.x-uVerse.y);
          col+=vec3(.27,.26,.30)*exp(-54.*slash-3.6*r);
          col+=vec3(.18,.135,.076)*exp(-14.*r)*flash*(1.-fracture);
          col-=tension*vec3(.079,.084,.058)*pool;
          col+=vec3(.072,.052,.022)*accent*exp(-10.*abs(r-.20));
          float wave=abs(r-.09-.51*uWavePos);
          col+=vec3(.064,.048,.026)*exp(-17.*wave)*uWaveEnergy*chorus;
          // Below the crown, highlights lose focus as their depth increases.
          if(uVerse.w>.001 && p.y<-.065) {
            vec2 st=vec2(p.x+.017*sin(t*.7),p.y+.014*t)*vec2(21.,32.);
            vec2 id=floor(st);
            vec3 k=fract(vec3(id.xyx)*vec3(.1031,.1030,.0973));
            k+=dot(k,k.yzx+33.33);
            vec3 rnd=fract((k.xxy+k.yzz)*k.zyx);
            vec2 uv=fract(st)-(.19+.62*rnd.xy);
            float sparkle=.5+.5*cos(3.3*t+24.*rnd.y);
            float dotMask=1.-smoothstep(.012,.045+.135*rnd.z,length(uv));
            float fleck=dotMask*smoothstep(.32,.93,rnd.x)*sparkle;
            col+=vec3(.44,.32,.17)*fleck*uVerse.w*(.76+.55*chime)*smoothstep(.08,.21,-p.y)*(1.-smoothstep(.26,.64,r));
          }
          float fade=1.-smoothstep(.26,1.02,r);
          float opacity=(.55+.34*fade)*(.84+.16*smoothstep(.12,.36,vUv.y));
          gl_FragColor=vec4(clamp(col,0.,1.),opacity*uOpacity);
        }

      `,
    });
  }

  // 03.mp3 5 ms analysis: [seconds, low impact, high transient].
  const crownAccents = [[197.11,0,0.38],[197.34,0.88,0],[197.923,0.9,0.42],[198.135,0,0.68],[198.26,0,0.35],[198.925,1,0.32],[199.525,0.97,0],[199.69,0,0.59],[199.925,0.86,0],[200.107,0.79,0.39],[200.48,0,0.39],[201.115,0.88,0],[201.29,0,0.5],[201.605,0.3,0],[201.895,0.78,0],[202.065,0.81,0.56],[202.475,0.73,0],[202.68,0.72,0],[202.87,0.64,0],[203.08,0.78,0],[203.265,0.88,0.37],[203.455,0.52,0],[204.445,0,0.42],[205.23,0,0.43],[206.01,0,0.97],[206.515,0,0.4],[206.81,0,0.23],[207.605,0,0.28],[208.39,0,0.19],[209.185,0,0.28],[209.95,0,0.49],[210.75,0,0.5],[211.56,0,0.45],[212.325,0,0.86],[212.865,0,0.47],[213.125,0,0.26],[213.925,0,0.35],[214.72,0,0.26],[215.48,0,0.34],[216.278,0.68,0.5],[217.067,0.21,0.82],[217.875,0,0.47],[218.648,0.24,0.95],[219.0,0,1],[219.445,0.63,0.49],[220.245,0.26,0.27],[221.025,0,0.19],[221.795,0,0.75],[222.16,0,0.39],[222.602,0.64,0.49],[223.392,0.22,0.97],[224.195,0,0.38],[224.977,0.27,0.85],[225.757,0.76,0.49],[226.545,0,0.5],[227.53,0.19,0.56],[228.14,0.31,0.44],[228.923,0.75,0.57],[229.725,0.77,0.68],[230.498,0.71,0.59],[231.278,0.54,0.83],[231.795,0,0.78],[232.08,0.63,0.4],[232.863,0.82,0.79],[233.653,0.78,0.59],[234.458,0.71,0.52],[235.225,0.59,1],[235.51,0,0.49],[235.645,0.5,0],[236.015,0.57,0.91],[236.38,0,0.35],[236.445,0.8,0],[236.825,0.58,0.91],[237.01,0,0.3],[237.175,0,0.4],[237.23,0.65,0],[237.62,0.5,0.86],[237.765,0,0.38],[238.012,0.67,0.54],[238.19,0,0.43],[238.398,0.79,0.82],[238.782,0.36,0.76],[238.99,0.39,0],[239.173,0.45,0.33],[239.38,0.5,0],[239.577,0.54,0.54],[239.767,0.42,0.35],[239.958,0.71,0.84],[240.335,0,0.61],[240.73,0,0.97],[241.115,0,0.39],[241.54,1,0.71],[241.95,0.81,0],[242.335,0,0.9],[242.77,0,0.44],[242.985,0.91,0],[243.13,0.62,0],[243.37,0,0.37],[243.537,0.85,0.67],[243.92,0,0.44],[244.333,0.99,0.49],[244.725,0.71,0],[244.915,0,0.38],[245.135,0.82,0],[245.525,0,0.48],[246.17,1,0],[246.69,0.84,0.36],[247.072,0.19,0.47],[247.23,0.78,0],[247.48,0,0.44],[247.73,0.84,0],[248.255,0.9,0],[248.635,0,0.51],[249.055,0,0.51],[249.325,1,0],[249.465,0,0.72],[249.852,0.72,0.93],[249.985,0,0.41],[250.22,0,0.65],[250.645,0.85,0],[251.035,0.86,0],[251.675,0.86,0],[251.84,0.78,0],[252.48,0.79,0],[252.625,0,0.43],[252.85,0.66,0],[252.995,0,0.41],[253.14,0,0.4],[253.4,0,0.44],[253.715,0,0.4],[253.795,1,0],[254.183,0.8,0.46],[254.96,0,0.48],[255.14,0,0.35],[255.36,0,0.67],[255.63,0.88,0],[255.76,0,0.37],[256.18,0.61,0],[256.225,0,0.46],[256.555,0.18,0.49],[256.952,0.88,0.53],[257.35,0.84,0],[257.505,0,0.48],[257.745,0.83,0],[258.135,0,0.42],[258.51,0,0.5],[258.79,0.94,0],[259.335,0.79,0],[259.69,0,0.39],[259.855,0.76,0],[260.065,0,0.4],[260.195,0,0.43],[260.48,0.6,0],[260.87,0.82,0],[261.25,0,0.88],[261.67,0,0.69],[261.93,0.96,0],[262.04,0,0.76],[262.165,0,0.4],[262.452,0.83,0.82],[262.56,0,0.37],[262.84,0,0.86],[263.245,0,0.72],[263.658,0.95,0.52],[265.23,0.29,0.73],[265.385,0.85,0],[265.605,0,0.39],[265.877,0.18,0.5],[266.3,0.89,0],[266.6,0,0.53],[266.725,0.92,0],[267.18,0,0.67]];

  // 對齊 03.mp3 低音起音與高頻瞬態。用播放位置求值，跳播不必推演前一幀。
  const plucks=[1.54,2.35,3.16,3.96,4.36,5.53,6.12,6.49,7.06,7.87,8.68,9.47,10.22,11.79,12.56,13.40,13.98,15.0,15.78,16.56,18.15,18.74,20.48,22.85,23.26,24.45,25.23,25.63,26.01,
    90.55,92.16,93.73,95.29,95.88,96.89,98.47,99.44,100.84,101.84,103.18,104.18,105.35,106.35,107.71,108.89,109.49,110.49,111.47,112.48,113.66,114.46,115.06,117.59,119.17,121.52,123.92,124.31,125.51];
  const fractureAt = 202.065;
  const rise = (t,a,b) => smooth((t-a)/(b-a));
  const transients='4j2W2b2m0a1m0a1W0k200i201B201M2G1D2W3m2b1o1m1C1W1o200q1W1k352V2m0e1m0d2G0d1W0f201E2G1B2G1J2m2u1m0m2G0v2W1V2G0-1m1g1m0x200u2W3D201D201E1W16201K2m1F2W361W0i361r1m1j1W0f1m382s2Z2W0d1W0d201H201D2G1C2m1I303j1m1F1W1E200N050J200b2L1C1m0i200e1m1B1W1d1k0-2G090F151W2R1r1D2W0c0B0g2G30200e201t1W2U1W0c1m2X3M1r1j0GK00W1m0N0F0s1c1D0F0D1W1A06143b1J1m3f200d1W0d2G391W0i2G1A2G1D301n0B0j2G0E0F0O070f200g1m0h20162T0b0C0U060B2W0h2E0e202jG00J200n2b4G1W38301f0B0n200A0F181m0Q0F0a0F0I1W1B281J2W1GIG3k302H2W0l1W0w05141W1D1W1H1m1a0C0l2W0I0F3U1d0a0F0i300Y0D0P080I1m351W0i1m0s2W1Z2L0t3G0M050U3c0o1m0p1W1e2G1u060O0F0CPW0b1f0i091E1x1F070o0E0ZG51A3G8F1m17zj0hV_1Bzl1uy00fN_1qy00bw80u0C0Q3x0ey00XNz0u060R_81m1m1Ly50c3x1_K00Vzb1I2G0cq60d3x0g1W0awN1HuA0T1W1Sy50a3t1G2G0Z200FG00Qs80o1W0X0D0au50dNj0iq00cq70B1m0G071y1W0ku60e3u0eu50c200mK00Vu60k1W19q70eNy0Z1W08q00ZIr1IqD0W051Ny00g3P1G3T15vm1IHW0Yy00c2_0hq00D0B0QwL1y1m0jG00Sy50fNh0ii00j1m13zW0g2O0dG00ku50ZJR0gq00d3v1Em00H061Zy80c3x0p060W2G0m1b0QyB081m0b050UK00lq00P0D0D3m0gu00afm0J062C1m0iy00b3-1D260g3N0fzb1D2O0Cu00G050S2m0Pq00W1m0a2j0BS01DiB0q1W0-q50kN-1yG00Xq70b1b0eG50fy80Z3V0fu00cuA39y80cJU0hu01qy70j050aG50aze0e3z1Dzv0gG00euB0O061Uy50cVV1z1W0Xvt0f1c0cIG0fy70cJ_0fq00ey81Cq90f3t1Gy50eJ-0gq01Cu70d3C0dq00fq00dJg0iq00aq00e3x0f050G3W0Qq00B051Vy60iN_0p1m19G50F1W0Hy60c1b1Iy60c3-0em00bnh0z1W101W0fK00Zm60e3_0gq01E050Zm60d3S0bq50em60fJ-0gq00b3w1Ezg1ty50g3z0y1W0o1m0IG50Tzd0i1t0c050ay70dJ-0eu51Iy80d3-0O050wy00ci50iJy0hu01Dq50Ytz0iG50ca00S2m08q50ds80hqA0N2W0Hu90coP382W0b1m0e1m0c2G0g2W1B2G1C3m1K2W3e351x1m1r1W0f1m2-3s2a2W0b200g2G1G201H201C3m1E3G3l2W0e1m0h1m1B200i1W0g1m1D2G0j2013O70d__1wQT0dN-0hG00ZHW0Y1W090F0Z051CXm1F3_1E-x351m0j3_0hG0091W0r2W0DG00XLm0hS00e060Y1W0id_0gG01nz_1H060ZYF0j3x0XKF0kI00r0F0P1W1Eh71D3_0o0A0V_b2i2G16J_0t1m0OK00bHW0bI00d070ffm0b070iJ-1Ebm0i050X_U1l1z0AO00d3x0R060GG00aHW0aHW0b0F1KfW1F3_1E-A3m3_0kS00WK00e1W0ZG00C1m0VG50M1W0qyE0f3l2WuC1r0C0z0619060U090Y0F0G1m132V0lG00SMW0D0813-V3h3_1tJ_0hYm0byA0g3V0dS00dzw0e3j0gJw0v3O0Ou00fK00Ywm0A0F0P0A081W0b3z0eO00aTW1C-x1G-V0c070i3_0hK00ZQG0S080Ey00W2l0Am00eO00W--0O0F0y3_0gG00ZUL0W060k-l1Fzl0T0F0o3D1FU60ey70fzw0W0909G00dxF0X07081m0c3_0gS00XM51B2w09y01Dzm0H0F0w3_0mK00TUN0cy90cw_0pS00W-W0K0F0-3_1GPW0P060Z0F0H_W1D-V0T0C0qJT0gG00aTs0dy50fwd0U070IO00V-W0C0F123_0kO00YO6162j09y00b050g-W0H0F0w3_0qK00VIG0M070Gy00ZwV0jLm0e_F0Z070i3_0rG00PY50U080f2V0Dy01A-l0S0C0p3z0hG00bHb0ay60gyA1G-91DJ-1E-71F-Q1G-O1C3f0m2G0B080L_00Y090hxl1C2M09u0133y0T050u_M1H3_0iy019y50gNP0d201tz_1ty00ZJ_13050E1W0fy00Zjs0t0B0Q_f140C0CJW0n0A0T-c1f1m0a1W0L050cy50aJR0kq00Y1W1Fvd0lG00V2G0ju00aJy1D-71JyA1tw50b2y1I2m0aHm0f-90fIG0a1e0hy00b3V0gq00ck00G09281m0my50fJw0fq00a1W0e1W0dq60d1W1Cy60c3w0im00aLu1IqD0b051Ey50bG0093Q1D3Q19y50J200-G00gy00Y3U0ku00D090Oxc1x2W1Dy50bRR0iq00c200gG00Wy00I1W0yi70du60lJ-0fu00XIW0b060H300Qy50h1W19uA0f3t0k060X1W1Fy9081m1BK00dy00T3T0qu00Yo00G060zJu0z3s11q00aJ60wG70O1m0am50atU1Im00fa00aa60ha50bne0dK80c1W2V3t2V3v2S3_1c090w3W2V301z050TJb2Y3G2Q3C2V3v2X3u2R3_1i0B0p3W2V302W3G2O3W19QW1Jwz2UU_2b2D2PQV190F1MwT2WLt2V1m2QL-19051Mrk2URV2Y2Q2ST_1J0518zl2WMu2W200YL_0l051BLh1V050-sU2TxF1z1m0Wwk1sK00dT_18060Y0F0svz2TsF2Us-1GHm0jG00av-0cPW1pl_0Y060Q2G0Ne71Dlh192009y71EhD0O070G1W0X2008q51Fp_0V1W0N0A0Osr0c1v0cwF1ERP0hS00aYN0dSB0X0508ZG0cWB0as-1F2d170F08Zm0-1m0F0A1Kz_1Hvb1FNw19050C1m0iy00Sbm0o380Woe1609083W0r090Qx81Ii00D070M200jm51G3921u00O1W0F050Z1s0UnW1CJg0Sm50r3e1Fm00B0612u00T0A0m3v1G260vq00Q2v0oIm0Npw1HJv1FrW0J0510q015250xm00O2Q08u0132N0zm00I050CIG0Q050Ve50I3G1H060V050Y070Cy01DyA2TJv1G2u0sm00Q250p2d0Va00B200x3Q0t080Vsv1Ei70Y200Y1W0Dm01E3v0c1W0b2G0tu00Te00B1W0e2N0Tq0183P0Wq00i070P3d0ta90b1m0gq00j1m0V3y1H360d050Fy00P2d0q080S_M0o080TJm1EIP0d200jiD0R054Vdx0Xi00j3009070iIs1Lu00N3O0b090M-t1L200V3m';
  const melody='0000000000000000000000004051240B0H0I2J5F4H3M4J4E3C3A271D3K3E192J3Y1f2b4O2K0R0V0W0U0S0V2cBjJmInFgEZFaFZDSCO9L5L4K9MFMGCG5E1B090A96G2O0S0S1Q4J6B6A7BBDAC7964362E4B24274K2R2Q6J8733170C0D0C1B4DAMFbDmDnDdAQASEkErDlDcCTAJDPFcCf9W8YAgDaCQBK9I8L8O8H8B6D5JAJFGDD994A2M5L48234D4S2Z3R5A2104090B0E0T1p5xBuGrFoEjEeFdEeDdDXCTDTGQIMJKJJJGGBE6CAAM5Y1d0b0Y1W4O6F4F5GAEAE9E6A2E2N3K2B2A5H4J3L6J6832111113294L9aEnG_G_G_G-D_A_9_9_9_A_9_9lAkDvE_F_E-CoAg7a3d1k0l1l3a7L8K6R8PCLCMDRCZ9e8a8T6R6M7M4h4u9Y8I5J3M2K1A259JGZJjKpImGcEYDbDcCaBUAR8TARENGKHDH7E6A4989I5T1e0n0m2Z6M9S8V9LFLIKFEGGJKGLDOBV9U9T8R7LAJDOAQ7N4H29182D4F7BA68487ECFFDHFJGKFGEIGQHSGRISFMAF9A74858E4S1j1q1b4L6M5V6XDQHIFEDDBC7A6F6I3H5L6Q3Y5g9V7L4M3O2J1F1I3O6eBrGsGvEsDhCcCbBXCVCbBnCjFTGNGJGGFFBE9E9G7J3X1m1g3J6A9B8C9DEECE9M9W6O5E8L7f7uErFiAbCTDL8E3B292A1J2S3d6nEvGyDuCnCaCUFoH_FxEqFqFpFoFnDhCfFdIVGQBP6Z2n1s2e5K9B8C7I9KDNEZFhBY5R5R6L5C7F9V6f5e9ZAe7i5e3b3d4g8jErI_G_D_H_I_ExA_7_7_9_8_9_B_C-EsDiCXBSCVBW6Y2h1m1v2y5cAHGDIEJGJBG2H0G0A09G7Z3m4Y85C0MGTTRUPRNPMNLMKKJJJIJHIGIEIBIBIAH8H6H4F4E6GCKILGL8O6OIJVJWMQONPQOSPQTPgPoThXqb_h_h-kttikhcppijaRZMWUYckbqctcxZyVsUmZhbeYjUnWkamctgxhuhppmpkmlufvbgcXXUXTcWgakclbkXhSbVaXdSjSpYkYiTnclhgfmnosgheWhSeQeShdigibjXiTgNeNcRcXecdcdZhZecbcfdhdeafihpfjdceXdUcUebbmbkccaZXYVZTYSYUbWdbbsY_btcqfznzkzn_wxvmsnxkxfjhdefbhnlxl-i_g_l_pwgqbngrgvhqhnjrpssrruutsmqkriqdidgagYdggojpiohnjnniifagbleojihjaphlliboespmkfdeZZXWUTQSNZOfVeacaabYZaZfeggggkjikhfldnanQsOvUvQpOlRlShRbQbPmQwYyhwjqklmhnbjYfXfYjWtT-T-TxTtSpRlTgUbUXTUUUVWSfPkNlMjMfNaOYOYOZOZPYTUTRQQORQRQROYLjLgMaNXONRBTIPSNVNWOVNUMVNTNSPSRSRUTSVQTRSTQaPfQdPeQhUbURSLSIUMSUPbPbOXNXNcOgSeTaUWUTUUXUVTTQTORPQRTTRWNcNeQaVUUSQPPNTLaGcDaEVJRMQPPSQPRLTPPcLgLaOXRXNiLlObPTPQROSSSXPbOaOSOUOhQlTdTTSRRSRQYKZITNSRTPULSJRKTKTJTGTHTMVPTTSWUVTWSbRaRQQKQIQHQISNRaMoMmPgPfPfNdOZQXQUPPPNULUOQPROUJUEUFUJSLTORUPYQZVVTRQSQTSPTLUJRNLWKZKWMXNbNdMdNaQUOVPYMZBg5m2m2j2e5S8F5F4J4I4I5G7540436340517I3X2Z3P2F0J0O0P0O0O0Q1UBeKkIoEjEVFSGZGYEUCKCCEFHMKLLHJFFD98769C7K2P0S0T0S2P6F5A5F9F9B59443014393420586R3d3Y5H2A0F0O0U0T0N2J8IGRKdJiHgHYFSETEZCWBNEGD995A4B18040385J9L7M2T1a2a6YFTJGDDEKKQKVGWFXHfHdEOBFCAG9EBADDEFLBS8T5T3U2N56A7GLJZEfCeChGmIiIYJTJRFPFPIRNTMUIRFODODQERAR4R2P2L5MCKJAG4D4I9KDDCD8E0B0A29280C6CD7K9RHPHJBD76545B9UFjHlNnOqMvLtJvGyGyJvJmJhKjMfMaMZKYIWFUBT9OAN6Q3Y2f3W9AH1IDFTGTHMENCOAM8P8TCVDWFZMaKZFWGTHTEWBYAa8c8d7bBWKUPfNpKhLQMGNJMUNXOSQTTYYbeckcsY-U_T_UxQTI7H1M0V2T7IHKSPSYSiPYFGCFJNHS8b5i5eBPL8M2MFUWWbSXPSOOMNLOKNMORVTaRVQQPOOOOURbRaRTRROYNjOiRWSORLPIOGKGFGEDI8H9CIGQOaNeIYDU9RATGdIrGtHbIJJEJGEKAMBQBV8VCNGFEEDHGFD9EAHKFQEKHJGPCYFcJZJXIZJYJSKPKUIZIbIbHcGaFXCaCWEJCDD6JBKSIYDV9U8UEXJfJiHcIRJLLIHIBK9PBZAbBQFHEGCNGJH6H2I9GGDHGIIMEQFSLaLeJbKYNOOFOKMQKOKPJXHcHcEbCVFIH9F6L9SLQUKUDVAUCMJHLIIMINIJKELGFJBLBUDgFaJMJHIRHaHLF4G3JEGNEPJOJOFSJYNaMYLYMSOFPEQVMeIaIYHUJIQEWLWQURTTVTZSYTXXYZcZcaaZcadcdbhdnfqgshtdriorciXVbRYVbZphtnlknpp-ixjnnihilnw_w_u_u_r_k_erbaXQNOKLKLLPNPOPNRNSQOcMoSjalewhzhweulnkjbqjomcZYVWZXbgbpetftgvduXqVnXlVlSoVlZjcreudqdmhklihkmircjdacXZTaSeZhehfhciWhTeTdTgRoVocjUnUodhZkbrqmqeehbfdcdikksknkjhhfefdeddeeigkghjhjkejfgjggeehirjrekfdgZfXiaihidiYeYbZXbTeTeVfWfaesa_e_ksnxuyuvmzpzqqjnkosijjVkWhZof-l_j_i_r__yyqponpkwivkplspsrnpospsknhnisgqfigiclgmqjsfqenkntlwhmfghfoilnekkhpnmjjdpjqnifgbeZbWZYVaWYbZccdYcUZVZWdafegbgcfhbfdfijhhfdjfnjlbhVgTeSaWVaSYXXYbWaRPG96A0Z0x0_4h9E50190T0d2a7M63110K0e1c8UBS6T3U2i2i6IA88360675I7N8V4e0p0y1d58B0G0F0C0A08A8L7Z2j0s0_0u3W9B60120C0I1J8F9230080I0L5J97501A0T0Y4QDDG0C0734O5IA3D0C0B0A094AF8Z2p0_0r2I70F0I0G0E0C0B6BO6e2j5nAoEjLVNGJEFHDHCFD8J0J0F0D3C6D6I1L0G3EBFFIEN9S3O3I8GDHIKGQ8U3S2O1L1J4IBGCDDBKBOEHK8R0S0P0N0N2N5M8ICHJKTMfMdPKO9K9H8E7E6I4L0I0F3E5E6H5N2N1I7H9I9K8L8L9KBKEKKKQMMOBO5N2N0N0M4K9I7G5H6HBHFM9P0N0M0N4M8KBJGHMKSNVNTOMPFMCJCGEFDI8M2N0K1J3J8LFODQANILQMRNNNGPCNJMQNQKPLKQERBT9T8OCMINLOLKQGXHVKKPBU5R9PHQJPHOIOLMSKVKRLRTTjVrWkTSLIGIHTNgSjTeQSKOIPNYSkXnYZVQRWNkPjSWQWPaPbOZQZVcUkWya_cvamSZHXEdJbNdRkVnTpOuVieKcGQEJIJWIcFYITPUUXWXWUSVQgWqmnuhnoqz_v_wqwqqlrnvxlsgdfTcQiR-S_T_U_X_Z_btfpjqhvhvirhtixqtsqmtmuktlsunukjjXdTdVrW_V-UwWuZqakbhdnb_b_eteteycpYjWmTlQnWunpthhjXiXdZldxjzmvntlvjtmrqsqyo_nymzlzfrYrT_h________________________z_u_u_w_x____x__________________________z____x_t_s_t_z_y-swtys_p_tzz_-_y_x_x_v_oxlzsxxuouhmhkftduismuoxuvwpoqjyh_g_huiwixjohkfjcpT_L_T_YsXmZfchavh_y___ywyxz_-__-___-_____________________________vqrRzK_S_a_f_nyxe_I_6_1-0l0d0W0P0I0C040000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000';

  function accent(t, band, events=crownAccents) {
    if (t < events[0][0]) return 0;
    let lo=0, hi=events.length;
    while (lo < hi) {
      const m=(lo+hi)>>1;
      if (events[m][0]<=t) lo=m+1;
      else hi=m;
    }
    let strength=0;
    for (let i=lo-1;i>=0;i--) {
      const age=t-events[i][0];
      if (age>.55) break;
      strength=Math.max(strength,events[i][band]*rise(age,0,.034)*(1-rise(age,.04,band===1 ? .30 : band===3 ? .41 : band===2 && events===attacks ? .21 : .50)));
    }
    return strength;
  }

  // Decode once on first use. 5 ms delta-time + 3 four-bit attacks per event.
  // The second stream contains 8 Hz midrange envelope / spectral centroid pairs.
  let attacks;
  function scoreAt(t, response) {
    if (!attacks) {
      attacks=[];
      let ticks=0;
      for(let j=0;j<transients.length;j+=4) {
        ticks+=digits.indexOf(transients[j])*64+digits.indexOf(transients[j+1]);
        const v=digits.indexOf(transients[j+2])*64+digits.indexOf(transients[j+3]);
        attacks.push([ticks*.005,(v>>8)/15,((v>>4)&15)/15,(v&15)/15]);
      }
    }
    const l=clamp(t/277.875)*2223, k=Math.floor(l)*2;
    const band=i=>lerp(digits.indexOf(melody[k+i]),digits.indexOf(melody[Math.min(k+2,melody.length-2)+i]),l%1)/63;
    const sustain=band(0);
    return {
      bass:accent(t,1,attacks)*response,
      snap:accent(t,2,attacks)*response,
      air:accent(t,3,attacks)*response,
      sustain:sustain*response,
      slide:(band(1)-.5)*sustain*response
    };
  }

  const wishes=[27.46,33.72,40,46.28,52.63];
  const windowAt=(t,a,b,c,d)=>rise(t,a,b)*(1-rise(t,c,d));
  // Intensity envelopes in song seconds, independent of playback/seek history.
  // The global wall opacity already fades the entire coda to white.
  const rainbowCues=[
    [0,.25],[27.46,.25],[30,.32],[36.2,.39],[42.5,.46],[48.75,.53],[55.1,.60],
    [58.87,.60],[60.32,.10],[65.30,.10],[65.60,.75],[84.17,.75],[90.55,.55],
    [124.31,.55],[130,.37],[136,.26],[144,.46],[150,.22],[159.75,.38],[166.06,.51],
    [171.5,.63],[174.33,.63],[175.55,.14],[178.9,.14],[179.28,.90],[197.83,.90],
    [201.6,.68],[202.065,1],[202.24,1],[203.45,.05],[228.92,.05],[230,.15],
    [235.22,.15],[242.16,.57],[254.78,.80],[264,.80],[267.18,.54],[272,0]
  ];
  function rainbowAt(t) {
    for(let i=1;i<rainbowCues.length;i++){
      const end=rainbowCues[i];
      if(t<=end[0]){
        const start=rainbowCues[i-1];
        return lerp(start[1],end[1],rise(t,start[0],end[0]));
      }
    }
    return 0;
  }
  function syncWishes(r,t,s,pick,mobile) {
    const glass=r.diamondMat.uniforms, wall=r.scatterMat.uniforms;
    const motion=s.reduced?0:1;
    const music=scoreAt(t,motion);
    const bow=windowAt(t,58.87,60.32,65.30,65.55);
    const first=windowAt(t,65.31,65.56,84.17,89.32);
    const solo=windowAt(t,87,92,124.5,128.4);
    const cloud=windowAt(t,126,129.5,133.6,136);
    const sleep=windowAt(t,134.71,136.5,140.4,141.5);
    const sea=windowAt(t,141.05,142.65,146.6,148);
    const lunch=windowAt(t,147.37,148.38,152.6,153.43);
    const second=windowAt(t,178.9,179.29,197.83,201.88);
    const fracture=windowAt(t,202.065,203.5,235.22,242.16);
    const recall=windowAt(t,235.22,242.16,260.5,261);
    const finale=windowAt(t,241.96,242.34,265,269.8);
    const crown=first+second+finale;
    const riseUp=windowAt(t,40,42.75,58.87,60.6);
    const heat=windowAt(t,33.72,36.8,51.93,54.25);
    const spill=windowAt(t,46.28,47.55,52.63,54.22);
    const pressure=windowAt(t,191.65,201.83,202.06,202.27);
    const hesitation=windowAt(t,174.33,175.4,178.34,179.14);
    // Three calls and replies. Hand the light across the hoop on the reply.
    const one=windowAt(t,153.43,153.93,158.8,159.75);
    const two=windowAt(t,159.75,160.20,165.1,166.06);
    const three=windowAt(t,166.06,166.45,173.1,174.33);
    const answer=windowAt(t,156.11,156.64,158.8,159.75)
      -windowAt(t,162.43,162.91,165.1,166.06)+windowAt(t,168.75,169.27,173.1,174.33);
    const response=one-two+three-1.75*answer;
    const hush=1-.85*bow-.67*hesitation;
    const drawIn=windowAt(t,64.11,64.16,64.2,64.53)*.62+
      windowAt(t,64.70,64.76,64.82,65.18);
    const burst=windowAt(t,65.31,65.49,65.54,67.68)+windowAt(t,179.06,179.25,179.55,181.2)
      +.77*windowAt(t,242.06,242.31,242.63,244.05);
    let light=0,cut=0;
    const warm=mixTone(t,heat,first,second,finale,recall)+.62*two+.31*three;
    const later=rise(t,86,92);
    glass.uRun.value.set(0,0,0,0);
    for(let i=0;i<5;i++){
      const age=t-wishes[i], dock=rise(age,-.19,1.54);
      const shine=windowAt(age,1.40,1.635,1.72,2.62);
      const tip=r.tips[i], offset=glass.uSeats.value[i];
      const free=motion*rise(t,6.8+i*.74,10.45+i*.74)*(1-dock);
      if(free>0) {
        // Swing round the outside before seating. Approach above the socket
        // rather than interpolating a straight chord through the crown.
        const theta=i*1.25663706;
        const swing=.47*t+.81*rise(t,16,23)-1.14*rise(t,23,27)+1.6*spill;
        const angle=theta+swing-Math.round((.47*wishes[i]-.33+(i===4?1.6:0))/6.2831853)*6.2831853;
        const launch=rise(t,6.8+i*.74,10.45+i*.74);
        // Unwrap independently at launch and landing; in free flight the two
        // angles differ by whole turns only.
        const a=launch<1 ? theta+(swing-2*Math.PI)*launch : lerp(angle,theta,dock);
        const radius=(mobile?1.67:2.18)+.19*Math.sin(.73*t+i)-.21*rise(t,23,27);
        const height=-.73+.65*Math.sin(angle*2+.7*i);
        const orbitRadius=lerp(.875,radius,free);
        offset.set(orbitRadius*Math.cos(a)-tip.x,
          (height-tip.y)*free+.30*(Math.sin(dock*Math.PI)+Math.sin(launch*Math.PI)),
          orbitRadius*Math.sin(a)-tip.z,1+free*(.78+.19*Math.sin(a)));
      } else offset.set(0,0,0,1);
      if(age>1.43 && age<2.55 && motion) {
        glass.uRun.value.set(i*1.25663706,(age-1.43)/1.12,windowAt(age,1.43,1.57,2.18,2.55),0);
      }
      light+=dock*.151;
      cut=Math.max(cut,shine);
      const front=windowAt(t,197.83+i*.70,198.16+i*.70,201.63,202.065);
      const reservoir=lerp(.68+.16*first,.19+.41*crown+.18*sea,later);
      const exchange=.42*(one+two+three)*(.5+.5*Math.cos(1.256637*i+response*2.4));
      glass.uLights.value[i]=dock*(reservoir+.12*s.low+exchange)*hush+
        motion*(.9*shine+.13*music.bass*dock+.51*front+.42*drawIn);
    }
    const step=.13*rise(t,153.43,154.63)+.14*rise(t,159.75,160.9)+.19*rise(t,166.06,167.25);
    const mid=.37+.16*solo+.09*cloud-.21*sleep+.21*sea-.23*lunch+step;
    const energy=lerp(lerp(.09+light,mid,later),1,crown)*hush*(1-.60*pressure)*(1-.83*fracture);
    const flash=motion*(.62*pick+.53*cut+.29*music.air+.22*music.bass+.76*burst+
      .23*spill*s.glint+.33*drawIn+.23*pressure*music.snap);
    glass.uCrowning.value.set(energy,Math.min(1.35,flash),warm,1);
    glass.uMusic.value.set(music.bass,music.snap,music.air,music.slide);
    glass.uDrama.value.set(pressure,drawIn*motion,music.sustain,hush);
    wall.uCrowning.value.copy(glass.uCrowning.value);
    wall.uMusic.value.copy(glass.uMusic.value);
    wall.uVerse.value.set(riseUp+crown, motion?1.75-3.5*rise(t,53.39,55.03):1.75,crown,
      motion*(windowAt(t,76.85,78.61,84.17,87.3)+.7*windowAt(t,191.65,192.85,196.56,198.14)+.6*finale));
    wall.uAct.value.set(solo,cloud,sea,response*motion);
    wall.uCalls.value.set(one,two,three,answer);
    wall.uTension.value.set(pressure,second,fracture,recall);
    wall.uBreath.value.set(hush,music.sustain,burst*motion,1-rise(t,266.5,271.4));
    wall.uClock.value=t*(s.reduced ? .10:1);
    wall.uRainbow.value=rainbowAt(t)*(s.reduced ? .48:1);
  }
  function mixTone(t,heat,first,second,finale,recall) {
    return .085+.50*heat+.72*first+.85*second+.54*finale+.12*recall+
      .54*windowAt(t,216.28,217.25,222,223)+.30*windowAt(t,134.71,136,140.3,141.05);
  }


  function buildCrownFracture(THREE, crown, mobile) {
    const group = new THREE.Group();
    group.name = 'hue-crown-fracture';
    group.visible = false;
    const pieces=[], coords=[], ids=[];
    let jewelOrder=0;
    const V=THREE.Vector3;
    const data=crown.geometry.attributes.position.array;
    const seed=i => (i*0.61803398875+.217)%1;
    function piece(arr,kind) {
      const i=pieces.length, start=coords.length/3;
      const center=new V();
      for(let k=0;k<arr.length;k+=3) {
        center.x+=arr[k]; center.y+=arr[k+1]; center.z+=arr[k+2];
      }
      center.multiplyScalar(3/arr.length);
      // Pick a real triangular face near the middle of each shard.
      const seat=new V(), probe=new V();
      let best=Infinity;
      for(let j=0;j<arr.length;j+=9){
        probe.set(arr[j]+arr[j+3]+arr[j+6],arr[j+1]+arr[j+4]+arr[j+7],
          arr[j+2]+arr[j+5]+arr[j+8]).multiplyScalar(1/3).sub(center);
        if(probe.lengthSq()<best){best=probe.lengthSq();seat.copy(probe);}
      }
      for (let k=0;k<arr.length;k+=3) {
        coords.push(arr[k]-center.x,arr[k+1]-center.y,arr[k+2]-center.z);
        ids.push(i);
      }
      center.y-=crown.centerY;
      pieces.push({center,seat,anchor:new V(),start,end:ids.length,kind, lane:kind==='jewel'?jewelOrder++:-1,
        axis:new V(Math.sin(i*8.42),Math.cos(i*2.73),Math.cos(i*6.02)).normalize(),
        seed:seed(i),depth:seed(i*13+5),angle:i*2.3999632+.24});
    }

    // 尖頂和底圈共享原模型的兩圈稜線。沿半徑與腰帶補上切面，翻面時仍有厚度。
    const rims=crown.rims;
    function cut(first,count,level) {
      const arr=[];
      function quad(a,b,c,d) {
        for (const p of [a,b,c,a,c,d]) arr.push(p.x,p.y-crown.top,p.z);
      }
      for(let j=0;j<count;j++) {
        const i=(first+j)%rims[0].length, next=(i+1)%rims[0].length;
        const a=rims[level][i], b=rims[level][next], c=rims[level+1][next], d=rims[level+1][i];
        const e=rims[level+3][i], f=rims[level+3][next], g=rims[level+4][next], h=rims[level+4][i];
        quad(a,b,c,d); quad(f,e,h,g); quad(d,c,g,h); quad(e,f,b,a);
        if (!j) quad(e,a,d,h);
        if (j===count-1) quad(b,f,g,c);
      }
      piece(arr,level?'point':'band');
    }
    for (let i=0;i<rims[0].length;i++) {
      cut(i,1,1);
      if (i%2===0) cut(i,2,0);
    }
    for (const [start,end,kind] of crown.cuts) piece(data.subarray(start,end),kind);

    // 全部 61 塊共用一次 draw call。旋轉與定位分離，避免重算法線或重建幾何。
    const geom=new THREE.BufferGeometry();
    geom.setAttribute('position',new THREE.Float32BufferAttribute(coords,3));
    geom.setAttribute('aId',new THREE.Float32BufferAttribute(ids,1));
    geom.computeVertexNormals();
    function streamed(g,key,count,size) {
      const a=new THREE.BufferAttribute(new Float32Array(count*size),size);
      a.setUsage(THREE.DynamicDrawUsage);
      g.setAttribute(key,a);
      return a;
    }
    const spin=streamed(geom,'aSpin',ids.length,4), pivot=streamed(geom,'aPivot',ids.length,4);
    const caught=streamed(geom,'aCatch',ids.length,1);
    const uniforms={uAlpha:{value:0},uGlint:{value:0},uGold:{value:0},uHeart:{value:0},
      uHeat:{value:0},uTime:{value:0},uBurst:{value:0},uDensity:{value:1},
      uPlanePass:{value:0},uFocusAxis:{value:new THREE.Vector3()}};
    const crystal=new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms,
      vertexShader:`
        varying vec4 vSocketClip;
        attribute vec4 aSpin,aPivot;
        attribute float aId;
        uniform vec3 uFocusAxis;
        attribute float aCatch;
        varying vec3 vN,vV,vP;
        varying float vId,vDepth,vCatch;
        vec3 rotateFacet(vec3 p) {
          return p+2.*cross(aSpin.xyz,cross(aSpin.xyz,p)+aSpin.w*p);
        }
        void main(){
          vP=rotateFacet(position);
          vec4 mv=modelViewMatrix*vec4(vP*aPivot.w+aPivot.xyz,1.);
          vN=normalMatrix*rotateFacet(normal);
          vV=-mv.xyz;
          vId=aId;
          vDepth=dot(aPivot.xyz,uFocusAxis);
          vCatch=aCatch;
          gl_Position=projectionMatrix*mv;
          vSocketClip=gl_Position;
        }`,
      fragmentShader:`
        varying vec3 vN,vV,vP;
        varying float vId,vDepth,vCatch;
        uniform float uAlpha,uGlint,uGold,uTime,uBurst,uPlanePass;
        uniform vec4 uCrowning;
        ${socketLightGLSL}
        float windowBand(float x,float w) { return 1.-smoothstep(.0,w,abs(x)); }
        void main(){
          vec3 n=normalize(vN),v=normalize(vV);
          if(dot(n,v)<0.)n=-n;
          vec3 r=reflect(-v,n);
          // Keep the far facets behind the record. Split by the animated 3D pivot.
          float separation=smoothstep(.003,.066,vDepth);
          float layer=uPlanePass>0.5?separation:(uPlanePass<-.5?1.-separation:1.);
          if(layer<.002)discard;
          float farSide=smoothstep(.005,.131,-vDepth);
          float nearSide=smoothstep(.018,.132,vDepth);
          float rim=pow(max(0.,1.-dot(n,v)),2.);
          float glass=dot(r,vec3(.41,.8,-.42))+.43*vP.y-.27*vP.x;
          float lamp=windowBand(glass-.31,.21)+.77*windowBand(glass+.59,.105);
          float dark=windowBand(glass+.18,.26)+.42*windowBand(glass-.79,.17);
          float band=dot(r,vec3(.85,-.33,.18))+.97*vP.x+.42*vP.z+.17*sin(uTime*.73);
          float k=fract((vId+.5)*.618);
          vec3 fire=vec3(windowBand(band+.083,.087),windowBand(band,.09),windowBand(band-.083,.10));
          float sun=windowBand(band+.28,.026+.03*uGlint+.055*farSide)*(.56+uGlint)*(1.-.58*farSide);
          float gold=uGold*(1.-step(.31,k));
          vec3 base=mix(vec3(.47,.59,.74),vec3(.94,.99,1.),.5+.5*r.y);
          base-=dark*vec3(.42,.40,.33)*(1.+.22*nearSide);
          base=mix(base,base*vec3(1.17,.91,.60)+vec3(.12,.065,.012),gold);
          float catchLight=pow(max(0.,cos(6.28*k+uTime*1.94+4.*band)),14.);
          float flare=lamp*.35+sun+.22*rim+.045*uGlint+catchLight*(.16+.76*uGlint);
          base+=flare+fire*(.38+.46*uGlint)-vec3(.17*max(fire.r,fire.b));
          // Keep the inner cuts visible while the backlight peaks.
          float edge=windowBand(glass-.32,.087)+.68*rim;
          base+=vec3(1.,.985,.949)*edge*(.32*uBurst+.18*nearSide);
          base=mix(base,vec3(.87,.913,.967),.34*farSide);
          float lit=vCatch*(.32+.68*smoothstep(-.42,.69,r.y-.3*r.x));
          base=mix(base,vec3(1.,.994,.927),lit)+lit*fire*.36;
          float a=clamp(.39+.23*dark+.37*rim+.45*flare+.18*max(fire.r,fire.b),.2,.97);
          gl_FragColor=vec4(base+incidentLight(),layer*max(a,lit)*uAlpha*(1.-.31*farSide));
        }`
    });
    function show(obj,order,name) {
      obj.renderOrder=order; obj.frustumCulled=false; obj.name=name; group.add(obj);
      return obj;
    }
    const shards=show(new THREE.Mesh(geom,crystal),2,'hue-crown-facets');

    // 心石為雙層刻面，內層反光隨音壓集中到腰稜。
    const rubyGeo=new THREE.OctahedronGeometry(1,1);
    const vertices=rubyGeo.attributes.position;
    for(let i=0;i<vertices.count;i++){
      const y=vertices.getY(i), radius=1-.38*Math.max(-y,0);
      vertices.setXYZ(i,vertices.getX(i)*radius,Math.min(y,.71),vertices.getZ(i)*radius);
    }
    rubyGeo.computeVertexNormals();
    const ruby=show(new THREE.Mesh(rubyGeo,new THREE.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec3 vN,vP;
        void main(){
          vP=position;
          vN=normalMatrix*normal;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 vN,vP;
        uniform float uHeat,uHeart;
        void main(){
          vec3 n=normalize(vN);
          float facet=dot(n,vec3(-.53,.70,.47));
          float sparkle=smoothstep(.73,.99,facet)+.7*smoothstep(.75,.98,dot(n,vec3(.62,-.71,.32)));
          float edge=1.-abs(n.z);
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float k=dot(r,vec3(.72,-.32,.56))+.48*dot(vP,vec3(.75,.15,-.6));
          float caustic=1.-smoothstep(.0,.16,abs(k+.12));
          float inner=1.-smoothstep(.0,.7,abs(vP.y+.14));
          vec3 c=mix(vec3(.32,.007,.066),vec3(.94,.066,.18),.38+.55*facet+.18*inner);
          c+=vec3(.38,.072,.034)*uHeat+vec3(.45,.25,.23)*edge+vec3(.55,.65,.64)*sparkle;
          c+=vec3(.61,.49,.36)*caustic+vec3(.28,.11,.12)*max(0.,k);
          gl_FragColor=vec4(c,uHeart*(.80+.17*edge+.16*caustic));
        }`
    })),1.5,'hue-crown-heart');

    const haze=show(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      uniforms,transparent:true,depthWrite:false,
      vertexShader:`
        varying vec2 vP;
        void main(){
          vP=position.xy;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec2 vP;
        uniform float uBurst,uHeat,uHeart;
        void main(){
          float d=dot(vP,vP);
          float bloom=exp(-d*6.);
          float ray=exp(-abs(vP.y)*73.)*exp(-abs(vP.x)*3.);
          float heart=uHeart*(bloom*(.21+.37*uHeat)+ray*.32);
          float flash=uBurst*(bloom*.43+ray*.54);
          vec3 glow=mix(vec3(1.,.17,.16),vec3(1.,.98,.91),flash/max(.0001,heart+flash));
          gl_FragColor=vec4(glow,min(1.,heart+flash)*(1.-smoothstep(.55,1.,d)));
        }`
    })),1,'hue-crown-bloom');

    const sparks=new THREE.BufferGeometry(), count=pieces.length+(mobile?68:126);
    const lights=streamed(sparks,'position',count,3), shine=streamed(sparks,'aGlow',count,2);
    const dust=show(new THREE.Points(sparks,new THREE.ShaderMaterial({
      uniforms,depthWrite:false,transparent:true,
      vertexShader:`
        attribute vec2 aGlow;
        uniform float uDensity;
        varying float vGlow;
        void main(){
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          gl_PointSize=aGlow.x*uDensity;
          vGlow=aGlow.y;
        }`,
      fragmentShader:`
        varying float vGlow;
        void main(){
          vec2 p=gl_PointCoord*2.-1.;
          float d=dot(p,p);
          float light=exp(-d*5.)*.41+exp(-d*43.)+.53*exp(-abs(p.y+.27*p.x)*29.-abs(p.x)*3.);
          gl_FragColor=vec4(1.,.995,.945,vGlow*light*(1.-smoothstep(.63,1.,d)));
        }`
    })),4,'hue-crown-scintillation');
    // Short optical relays: a single dynamic batch, no post-processing.
    const paths=new THREE.BufferGeometry();
    const xyz=streamed(paths,'position',48,3), ray=streamed(paths,'aRay',48,4);
    const relay=show(new THREE.Mesh(paths,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,side:THREE.DoubleSide,
      vertexShader:`
        attribute vec4 aRay;
        varying vec4 vRay;
        void main(){
          vRay=aRay;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec4 vRay;
        void main(){
          float x=vRay.x,y=vRay.y;
          float head=vRay.z-x;
          float trail=smoothstep(-.12,.025,head)*(1.-smoothstep(.22,1.53,head));
          float pulse=exp(-52.*head*head);
          float edge=abs(y);
          float core=exp(-58.*y*y);
          float halo=exp(-4.6*y*y);
          vec3 hue=mix(vec3(.22,.50,.95),vec3(1.,.64,.20),smoothstep(-.23,.28,y));
          vec3 color=mix(hue,vec3(1.),min(1.,1.55*core+.17*pulse));
          float alpha=core+halo*(.48+.29*pulse);
          gl_FragColor=vec4(color,min(1.,alpha)*vRay.w*trail*(1.-smoothstep(.62,1.,edge)));
        }`
    })),3,'hue-crown-relay');
    relay.visible=false;
    const along=new V(),across=new V(),eye=new V(),corners=[0,1,2,2,1,3];
    const intensity=new Float32Array(pieces.length);
    function reflectBeats(t,amount,h,view,portrait){
      intensity.fill(0);
      let n=0;
      eye.set(0,0,1).applyQuaternion(view);
      const thickness=h*(portrait ? .028 : .027);
      for(let i=0;i<crownAccents.length && n<48;i++){
        const beat=crownAccents[i],age=t-beat[0];
        if(age<0)break;
        if(age>.66||beat[0]<202.065||beat[0]>=241.2)continue;
        const gain=amount*(.53+.47*Math.max(beat[1],beat[2]));
        const step=i%2?3:-3;
        // Travel around the opening, leaving the centre clear for the ruby.
        let from=(i*17)%pieces.length;
        for(let hop=0;hop<2;hop++){
          const to=(from+step+pieces.length)%pieces.length;
          const dt=age-.145*hop;
          if(dt<=0)break;
          const level=gain*(1-.17*hop);
          intensity[from]=Math.max(intensity[from],level*rise(dt,0,.035)*(1-rise(dt,.06,.29)));
          intensity[to]=Math.max(intensity[to],level*rise(dt,.11,.17)*(1-rise(dt,.2,.43)));
          const a=pieces[from].anchor,b=pieces[to].anchor;
          across.crossVectors(eye,along.subVectors(b,a));
          const fade=rise(across.length()/h,.018,.078)*(1-rise(dt,.24,.505));
          if(fade>.001 && n<48){
            across.normalize().multiplyScalar(thickness);
            for(const c of corners){
              const end=c>>1,side=c%2?1:-1,p=end?b:a;
              xyz.setXYZ(n,p.x+side*across.x,p.y+side*across.y,p.z+side*across.z);
              ray.setXYZW(n++,end,side,dt/.145,Math.min(1.,level*1.22)*fade);
            }
          }
          from=to;
        }
      }
      relay.visible=n>0;
      paths.setDrawRange(0,n);
      if(n)xyz.needsUpdate=ray.needsUpdate=true;
      for(let i=0;i<intensity.length;i++){
        const g=intensity[i];
        caught.array.fill(g,pieces[i].start,pieces[i].end);
        if(g<=0)continue;
        const p=pieces[i].anchor;
        lights.setXYZ(i,p.x,p.y,p.z);
        shine.setXY(i,Math.max(shine.getX(i),17+42*g),Math.max(shine.getY(i),1.37*g));
      }
      caught.needsUpdate=true;
    }
    return {group,pieces,shards,spin,pivot,uniforms,ruby,haze,dust,lights,shine,relay,reflectBeats,caught,
      q:new THREE.Quaternion(),view:new THREE.Quaternion(),home:new V(),pos:new V(),aux:new V(),turn:new THREE.Quaternion()};
  }


  function syncCrownFracture(r,camera,t,opacity,s,units,mobile) {
    const f=r.fracture, u=f.uniforms;
    const split=rise(t,fractureAt-.022,fractureAt+.066)*(1-rise(t,260.52,261.00))+rise(t,267.18,267.41);
    const body=split*(1-rise(t,269.05,271.96));
    const core=rise(t,228.92,229.73)*(1-rise(t,273.75,277.7));
    const motion=s.reduced? .12:1;
    const hit=accent(t,1)*motion, chime=accent(t,2)*motion;
    const flash=motion*rise(t,202.04,202.105)*(1-rise(t,202.115,202.54));
    const phase=t<197?'flight':t<fractureAt?'fissure':t<203.55?'burst':t<216.28?'suspend':
      t<222.60?'gold':t<228.92?'drift':t<235.2?'heart':t<242.54?'recall':t<261.00?'openwork':
      t<267.18?'whole':t<271.96?'release':t<277.7?'jewel':'white';
    const state=window.__hueCrownState||(window.__hueCrownState={});
    state.phase=phase;
    state.time=t;
    state.pieces=body>.002?f.pieces.length:0;
    state.core=core;
    f.group.visible=body>.002||core>.002||flash>.002;
    if (!f.group.visible) return split;

    const lift=rise(t,228.92,233.6), recall=rise(t,235.2,242.54);
    const still=1-rise(t,234,242), release=rise(t,267.18,271.7);
    const shell=rise(t,238.8,242.4)*(1-rise(t,257.7,260.9));
    const gold=rise(t,216.28,217.14)*(1-rise(t,222.60,225.24));
    const avenue=rise(t,247.98,248.9)*(1-rise(t,253.23,254.78));
    const pulse=Math.max(hit,.58*accent(t-.19,1)*motion,.75*chime);
    const heat=pulse+motion*.18*s.glint;
    const onset=Math.max(0,t-fractureAt);
    const eject=1-Math.pow(1-clamp(onset/1.47),3.5);
    const wake=rise(t,203.24,203.48)*(1-rise(t,203.48,204.29));
    const tumble=eject*.29+rise(t,222.6,228.35)*.10+lift*.20;
    const orbit=(easedArea(t,222.60,228.92)*.14+easedArea(t,228.92,235.2)*.45)*motion;
    const v=f.view.copy(r.gem.quaternion).conjugate().multiply(camera.quaternion);
    const rotation=r.gemMesh.quaternion;
    f.group.position.set(0,r.pearCenterY,0).applyQuaternion(rotation);
    const h=units, w=h*camera.aspect;
    const width=Math.min((mobile? .72:.56)*w,.90*h), height=Math.min(h*.55,w*.70);
    const jitter=flash*.008;
    f.group.position.addScaledVector(f.aux.set(Math.sin(onset*60),Math.sin(onset*44),0).applyQuaternion(v),h*jitter);
    u.uAlpha.value=opacity*body;
    u.uTime.value=t;
    u.uGlint.value=Math.min(1,chime*.94+hit*.3+motion*s.glint*.47);
    u.uGold.value=gold;
    u.uHeat.value=heat;
    // 先畫心石並寫入深度，與它相交的前排晶片再覆上去，後排不會蓋住它。
    const nested=rise(t,235.2,242.4)*(1-rise(t,267.15,270.7));
    f.ruby.position.set(0,.012*nested,-.18*nested).applyQuaternion(v);
    f.ruby.material.depthWrite=opacity*core>.92;
    u.uHeart.value=opacity*core*(1-.20*nested);
    u.uBurst.value=opacity*flash;
    u.uDensity.value=(mobile?1.28:1)*Math.min(2,window.devicePixelRatio||1);
    f.ruby.visible=core>.002;
    f.ruby.rotation.set(-.16,t*.49*motion,.095*Math.sin(t*.62)*motion);
    const rubySize=lerp(.231,.112,recall)*(1+.27*heat-.10*accent(t-.098,1)*motion)+.12*release;
    f.ruby.scale.set(rubySize,rubySize*1.17,rubySize);
    f.haze.visible=core>.002||flash>.002;
    f.haze.quaternion.copy(v);
    f.haze.scale.setScalar(flash*1.83+rubySize*(3.95+heat)*(1-.29*nested));
    f.shards.visible=f.dust.visible=body>.002;
    f.relay.visible=false;
    if (!f.shards.visible) return split;

    const {pos,home,aux,q,turn}=f;
    const open=shell*(.14+.075*hit+.045*chime);
    const spread=motion*(eject*(1-recall)+release);
    const spinRate=motion*(.065+.18*lift);
    const throwZ=rise(t,202.08,202.43)*(1-rise(t,202.43,203.53));
    // Camera-facing depth in screen half-heights. Re-focus as the crown
    // reforms, without a second render target or a blur over the ruby.
    const focus=rise(t,202.23,203.52)*(1-recall);
    const focusAxis=u.uFocusAxis.value.set(0,0,1).applyQuaternion(v).multiplyScalar(focus/Math.max(.001,h));
    const separate=.21+.79*rise(eject,.05,.57);
    const relayGain=s.reduced?0:opacity*body*rise(t,202.105,202.32)*(1-rise(t,238.8,241.3));
    for(let i=0;i<f.pieces.length;i++){
      const p=f.pieces[i], d=p.depth, a=p.angle, k=p.seed;
      const jewel=p.kind==='jewel';
      const wing=jewel && p.lane<10?avenue:0;
      const pull=rise(t,235.20+k*2.28,241.44+k*1.1);
      const unbound=motion*(eject*(1-pull)+release);
      const radius=(.44+.56*d)*(1+.065*wake+.09*hit*lift+.18*throwZ*(k>.84?1:0))*(1-.20*rise(t,228.92,235.2));
      const theta=a+motion*(.046*Math.sin(t*.57+a)+.18*rise(t,222.6,226.5)*(i%2?1:-1))
        +orbit*(.74+.42*d);
      const sway=spinRate*Math.sin(t*.58+i*5.73);
      const sink=k<.31?gold*.46:0;
      // 被拘束的空檔刻意留下缺口，心石出現才開始環繞。保留相同的空間方向和質量。
      const x=Math.cos(theta)*radius+.21*sway;
      const y=Math.sin(theta)*radius-sink+.29*sway;
      const z=(d-.5)*.27+throwZ*(k>.84? .56:.12)*(.45+d);
      home.copy(p.center).multiplyScalar(1+open).applyQuaternion(rotation);
      home.y+=open*(p.kind==='band'?-.36:jewel? .28:.08);
      pos.set(x*width,(y-(mobile? .17:0))*height,z*h).applyQuaternion(v);
      pos.lerp(home,1-motion*eject*(1-pull));
      if (wing>0) {
        // 五對頂珠和底鑽分列兩旁，拱肋留在冠上。直向畫面依寬度留白。
        const column=p.lane%2?1:-1;
        const row=Math.floor(p.lane/2)*.25;
        const side=mobile?w*(.57+.11*row):Math.min(.64*h,.41*w)*(.87+.13*row);
        aux.set(column*side,(row-.50)*1.46*height,(row-.5)*.63*height).applyQuaternion(v);
        pos.lerp(aux,wing*motion);
      }
      if (release>0) {
        aux.set(Math.cos(a)*(.25+.55*k)*width,
          (Math.sin(a)*.31+.15*(1-d)-release*(.95+d*.65))*height,h*.27*(d-.5)).applyQuaternion(v);
        pos.addScaledVector(aux,release*(s.reduced? .24:1));
      }
      // 不以逐幀累加角度，快轉與倒帶都會回到同一片玻璃。
      // 每片精準轉完一至三整圈後歸位，不在四元數最短路徑的分界突然反向。
      const turns=s.reduced?0:2*Math.PI*(1+Math.floor(2.87*k))*(tumble+.41*pull);
      turn.setFromAxisAngle(p.axis,turns+sway*unbound+open*(d-.5)*.94+release*motion*(2+4*d));
      q.copy(rotation).multiply(turn);
      const scale=(1-.10*shell)*(1+.23*unbound*(d-.34)+.42*throwZ*unbound*(k>.84?1:0))
        *(1-.41*release)*(1+wing*(.71+.21*chime));
      if(relayGain>.001)p.anchor.copy(p.seat).applyQuaternion(q).multiplyScalar(scale).add(pos);
      for(let j=p.start;j<p.end;j++) {
        f.spin.setXYZW(j,q.x,q.y,q.z,q.w);
        f.pivot.setXYZW(j,pos.x,pos.y,pos.z,scale);
      }
      const blink=Math.pow(.5+.5*Math.cos(t*(1.43+k)+a),17);
      const distanceFade=1-.54*rise(-pos.dot(focusAxis),.005,.131);
      const glint=motion*blink*(.46+chime+.28*hit+.52*wing)*distanceFade;
      f.lights.setXYZ(i,pos.x,pos.y,pos.z);
      f.shine.setXY(i,14+40*glint+10*wing,body*opacity*glint);
    }
    for(let i=f.pieces.length;i<f.lights.count;i++){
      const seed=(i*.75487766)%1, a=i*2.4+orbit*.77;
      const far=seed*.88+.39;
      const dist=(spread+.22*shell)*far;
      pos.set(width*Math.cos(a)*dist,height*(Math.sin(a)*dist-release*release*1.32),height*.65*dist*Math.cos(i));
      pos.applyQuaternion(v);
      f.lights.setXYZ(i,pos.x,pos.y,pos.z);
      const sparkle=Math.pow(.5+.5*Math.sin(i*3.7+t*(1+seed)),4);
      f.shine.setXY(i,2+seed*7+flash*5,opacity*body*motion*(.32+.52*flash+.56*sparkle)*separate*(still+release+.60*shell));
    }
    if(relayGain>.001)f.reflectBeats(t,relayGain,h,v,mobile);
    else if(f.wasLit){f.caught.array.fill(0);f.caught.needsUpdate=true;}
    f.wasLit=relayGain>.001;
    f.spin.needsUpdate=f.pivot.needsUpdate=f.lights.needsUpdate=f.shine.needsUpdate=true;
    return split;
  }


  let rig = null;
  // 飛近時水晶的光學距離可能比封面更近。先完整畫出背景，再清空深度繪製專輯。
  // 使用現有輸出目標，視角交叉淡化時也不需要增加貼圖。
  window.__renderHueCrownBehind=function(renderer,scene,camera,target,drawAlbum) {
    if (!rig || rig.scene!==scene || !rig.gem.visible || !rig.gem.userData.closeUp) return false;
    const {gem,scatterMesh}=rig;
    const clear=renderer.autoClear, wall=scatterMesh.visible;
    const hidden=rig.hidden;
    try {
      for(const obj of scene.children) {
        if(obj.visible && obj!==gem && obj!==scatterMesh) {
          obj.visible=false;
          hidden.push(obj);
        }
      }
      renderer.setRenderTarget(target || null);
      renderer.render(scene,camera);
      for(const obj of hidden) obj.visible=true;
      hidden.length=0;
      gem.visible=scatterMesh.visible=false;
      renderer.autoClear=false;
      renderer.clearDepth();
      drawAlbum(target);
      return true;
    } finally {
      renderer.autoClear=clear;
      for(const obj of hidden) obj.visible=true;
      hidden.length=0;
      gem.visible=true;
      scatterMesh.visible=wall;
    }
  };



  window.__hueFXFactories['03']=function(T,scene,mobile,renderer){
    ensureRig(T,scene,mobile);
  };

  function ensureRig(THREE, scene, mobile) {
    if (rig && rig.scene === scene) return rig;

    const pear = buildCrystalCrownGem(THREE);
    const diamondMat = buildCrystalDiamondMaterial(THREE, pear.planes, mobile);
    const gemMesh = new THREE.Mesh(pear.geometry, diamondMat);
    gemMesh.name = 'hue-cut-gem-body';
    gemMesh.renderOrder = 2;

    // 極細銀白懸吊絲線（更纖細若隱若現，從小水晶尖端延伸至畫面上緣之外）
    const stringMat = buildStringMaterial(THREE);
    const stringGeo = new THREE.PlaneGeometry(0.022, 12.0);
    stringGeo.translate(0, 6.0, 0);
    const stringMesh = new THREE.Mesh(stringGeo, stringMat);
    stringMesh.name = 'hue-gem-string';
    stringMesh.renderOrder = 1;

    // 群組結構：gem (掛點位置) -> [gemMesh (隨風輕擺的梨形水晶), stringMesh (銀白細絲線)]
    const gem = new THREE.Group();
    gem.name = 'hue-cut-gem';
    gem.visible = false;
    gem.add(gemMesh);
    gem.add(stringMesh);
    scene.add(gem);
    const fracture = buildCrownFracture(THREE, pear, mobile);
    gem.add(fracture.group);

    // 光影層 A：全畫面 GPU 動態交織鑽石光網＋飄移捕光光斑牆面
    const scatterMat = buildWallCausticMaterial(THREE);
    const scatterMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), scatterMat);
    scatterMesh.name = 'hue-gem-scatter';
    scatterMesh.frustumCulled = false;
    scatterMesh.renderOrder = -2;
    scatterMesh.visible = false;
    const gemLightOrigin = new THREE.Vector3();
    const scatterLightOrigin = new THREE.Vector3();
    const socketLight = new THREE.Vector3();
    const sockets=Array.from({length:5},()=>new THREE.Vector4());
    const rayMix=new THREE.Vector4();
    const wallLight=scatterMat.uniforms;
    for(const material of [diamondMat,fracture.shards.material]){
      Object.assign(material.uniforms,{uSocket:{value:sockets},uRayMix:{value:rayMix},
        uGains:wallLight.uGains,uEmit:wallLight.uEmit,uAspect:wallLight.uAspect});
    }
    fracture.uniforms.uCrowning=wallLight.uCrowning;
    const stoneIds=pear.tips.map((_,i)=>fracture.pieces.findIndex(piece=>piece.lane===i*2));
    scatterMesh.onBeforeRender = function (_renderer, _scene, camera) {
      // Both matrices already include the latest prism centering and parallax.
      gemLightOrigin.set(0, pear.centerY, 0).applyMatrix4(gemMesh.matrixWorld).project(camera);
      scatterLightOrigin.setFromMatrixPosition(scatterMesh.matrixWorld).project(camera);
      scatterLightOrigin.set(gemLightOrigin.x, gemLightOrigin.y, scatterLightOrigin.z).unproject(camera);
      scatterMesh.worldToLocal(scatterLightOrigin);
      const uniforms = scatterMat.uniforms;
      uniforms.uGemUv.value.set(0.5 + scatterLightOrigin.x,
        0.5 + scatterLightOrigin.y + uniforms.uPrismOffsetY.value);
      // Use projected socket centres *after* parallax and mobile framing. The
      // channel ordering follows the five stones, including their free flight.
      const du=diamondMat.uniforms, t=uniforms.uClock.value;
      const power=uniforms.uCrowning.value.x, flash=uniforms.uCrowning.value.y;
      const act=uniforms.uAct.value, tension=uniforms.uTension.value;
      const attack=uniforms.uMusic.value, breath=uniforms.uBreath.value;
      const chorus=uniforms.uVerse.value.z;
      rayMix.set(breath.x*(1-.97*tension.z)*breath.w,attack.w,.52*chorus+.23*act.x,0);
      const invSize=1/Math.max(.00001,gem.matrixWorld.getMaxScaleOnAxis());
      const yaw=gemMesh.rotation.y;
      for(let i=0;i<5;i++){
        const drift=du.uSeats.value[i];
        if(fracture.group.visible && fracture.shards.visible) {
          const piece=fracture.pieces[stoneIds[i]];
          socketLight.fromBufferAttribute(fracture.pivot,piece.start).applyMatrix4(fracture.group.matrixWorld);
        } else {
          socketLight.copy(pear.tips[i]).add(drift).applyMatrix4(gemMesh.matrixWorld);
        }
        socketLight.applyMatrix4(camera.matrixWorldInverse);
        const depth=-socketLight.z;
        socketLight.applyMatrix4(camera.projectionMatrix);
        sockets[i].set(socketLight.x,socketLight.y,depth,invSize);
        const dx=(socketLight.x-gemLightOrigin.x)*.5*uniforms.uAspect.value/1.02;
        const dy=(socketLight.y-gemLightOrigin.y)*.5/1.02;
        const phi=i*1.25663706-yaw;
        const rim=.5+.5*Math.sin(phi);
        const loose=clamp((drift.w-1)*1.36);
        const roll=Math.sin(.67*t+i*2.4);
        const bearing=1.25663706*i+.48+.36*Math.cos(phi)+.18*roll+.17*act.w+
          (.092+.32*act.x)*attack.w+.15*act.z*Math.sin(.92*t+i)+
          tension.x*(.38*Math.sin(i*2.2+3.3*t)+.23*attack.y);
        const reach=(.26+.52*power+.23*flash+.17*attack.x+.14*breath.y+.19*act.x)
          *(.60+.48*rim+.14*roll)*(1-.7*loose)*(1-.6*tension.x);
        const seated=du.uLights.value[i];
        const hot=clamp(.16+seated*.97+chorus*.45+act.x*.3+flash*.19);
        const flashAngle=Math.pow(.5+.5*Math.cos(2*phi+.57*t+i),6);
        const exposure=(.36+.66*rim+.35*flashAngle)*hot*(.49+.53*power+.18*flash+
          .16*breath.z+.12*tension.y)*(1-.83*loose);
        const glint=hot*(.19+.43*flash+.62*flashAngle+.52*attack.z*flashAngle);
        uniforms.uEmit.value[i].set(dx,dy,Math.cos(bearing),Math.sin(bearing));
        uniforms.uGains.value[i].set(reach,exposure,glint,1.04+.43*attack.z+.22*rim);
      }

    };
    scene.add(scatterMesh);

    rig = {
      hidden: [],
      scene,
      gem,
      gemMesh,
      fracture,
      diamondMat,
      tips: pear.tips,
      stringMesh,
      stringMat,
      scatterMesh,
      scatterMat,
      pearCenterY: pear.centerY,
      lightDir: new THREE.Vector3(0.45, 0.78, 0.42).normalize(),
      forward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      up: new THREE.Vector3(),
      crownSpin: 0,
    };
    return rig;
  }

  // 7. 2D 畫布清透淺冷銀白背景（上方柔和光幕，底部 y >= 0.89 柔順歸白）
  // ---------------------------------------------------------------------------
  window.__drawHueMajesty = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    // 基底純白（確保底部控制列與 y=0.92 純白基準）
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 乾淨通透的淺冷銀白柔和工作室背景（已移除 2D 廉價直線，改由 GPU 動態鑽石焦散牆面呈現光影）
    const cx = width * (width > height ? 0.80 : 0.72);
    const cy = height * (width > height ? 0.20 : 0.18);
    const rad = Math.max(width, height) * 0.98;
    const bgGrad = ctx.createRadialGradient(cx, cy, rad * 0.03, cx, cy, rad);
    bgGrad.addColorStop(0, '#f8fbff');
    bgGrad.addColorStop(0.35, '#ecf2f8');
    bgGrad.addColorStop(0.72, '#dde6f0');
    bgGrad.addColorStop(1, '#cfd9e6');

    ctx.globalAlpha = 1-rise(time,268.2,276.6);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height * 0.88);

    ctx.globalAlpha=1;
    // 下段平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.74, 0, height * 0.89);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.65, 'rgba(255,255,255,0.82)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 8. 3D 場景同步入口（右上懸吊隨風慢擺 + 全畫面彩虹散射）
  // ---------------------------------------------------------------------------
  window.__syncHueMajestyScene = function (THREE, scene, camera, floor, envMap, active, opacity, mobile, renderer, playbackTime) {
    if (!active || opacity <= 0.002) {
      window.__hueCrownState=null;
      if (rig) {
        rig.gem.visible = false;
        rig.fracture.group.visible = false;
        rig.scatterMesh.visible = false;
      }
      return;
    }

    const r = ensureRig(THREE, scene, mobile);
    const flightTime = Number.isFinite(playbackTime) ? playbackTime : latest.time;
    const s = Math.abs(latest.time-flightTime)>.15 ? cueState(flightTime,0,latest.reduced) : latest;
    // 3:22 碎開後維持同一個展示空間，碎片沿著心石的軌道回到各自的切面。
    const constraintAmt = smooth((s.time - 200.5) / 2.5) * (1 - smooth((s.time - 240.5) / 2.2));
    const finaleAmt = smooth((s.time - 242.0) / 2.2) * (1 - smooth((s.time - 266.0) / 5.0));
    const flight = crownFlights.find(f => flightTime >= f.enter && flightTime < f.exit);
    const finalShot = flight === crownFlights[2];
    const fly = !flight || s.reduced ? 0 : smooth((flightTime - flight.enter) / (flight.near - flight.enter))
      * (1 - smooth((flightTime - flight.release) / (flight.exit - flight.release)));
    const bridge = s.reduced ? 0 : rise(flightTime,200.15,201.85)*(1-rise(flightTime,239.75,242.52))
      + rise(flightTime,264.55,266.90);
    const t=flightTime;
    const intro=rise(t,.52,7.85)*(1-rise(t,24.4,30.6));
    const act=s.reduced?0:1-rise(t,65.31,65.6);
    const verse2=s.reduced?0:windowAt(t,116,125,176.5,179.17);
    const want=windowAt(t,153.43,154.5,158.4,159.75)-windowAt(t,159.75,160.98,164.8,166.06)+windowAt(t,166.06,167.2,173.1,174.33);
    const fall=windowAt(t,147.37,149.13,151.9,153.43)+windowAt(t,174.33,175.55,176.8,179.14);
    const bow=act*rise(t,58.87,59.96)*(1-rise(t,62.9,65.4));
    const elevate=act*rise(t,40,43.2)*(1-rise(t,58.87,60.2));
    const high=s.reduced?0:rise(t,71.42,78)*(1-rise(t,84.17,88.8));
    const solo=rise(t,86.95,92.4)*(1-rise(t,115.1,122.2));
    const interlude=rise(t,116.7,119.16)*(1-rise(t,125.5,129.6));
    const passage=s.reduced ? 0 : Math.max(intro,solo,interlude);
    const lens=passage*(.59+.30*solo+.09*Math.sin(t*.67));
    const closeUp = lerp(fly,1,bridge);
    // 吉他撥弦輪流點亮冠尖，間奏的推弦由牆面的色散接住。
    let pick=0;
    if(passage>0) {
      for(let i=plucks.length-1;i>=0;i--){
        const age=t-plucks[i];
        if(age<0) continue;
        if(age>.72) break;
        const energy=rise(age,0,.052)*(1-rise(age,.058,.69));
        pick=Math.max(energy,pick);
      }
      pick*=passage;
    }
    syncWishes(r,t,s,pick,mobile);
    const arc = flight ? Math.PI * (.18 + 1.6 * (flightTime - flight.enter) / (flight.exit - flight.enter)) : 0;
    let cueGlint = 0;
    if (flight && !s.reduced) {
      for (let i = 0; i < flight.accents.length; i++) {
        const age = flightTime - flight.accents[i];
        if (age < -.06 || age > .34) continue;
        cueGlint = smooth((age + .06) / .14) * (1 - smooth((age - .08) / .26));
        break;
      }
    }
    const closeGlint = closeUp * (cueGlint * (finalShot ? .44 : .31) + .12 * s.glint);
    const flightSpin = s.reduced ? 0 : .19 * crownFlights.reduce((total, f) => total
      + easedArea(flightTime, f.enter, f.near) - easedArea(flightTime, f.release, f.exit), 0);

    // 角速度以樂曲時間積分，暫停、倒播和從中段進入時姿態一致。
    r.crownSpin = (s.reduced ? .045 : .16) * (flightTime
      - .92*(easedArea(flightTime,200.5,203)-easedArea(flightTime,240.5,242.7))
      + .65*(easedArea(flightTime,242,244.2)-easedArea(flightTime,266,271)));
    const slowT = flightTime * (s.reduced ? 0.14 : 0.36);
    const swingZ = (Math.sin(slowT * 0.72) * (s.reduced ? 0.022 : 0.068) + Math.sin(slowT * 1.25) * 0.016) * (1 - constraintAmt * 0.65) + 0.24 * constraintAmt;
    const swingX = Math.cos(slowT * 0.56) * (s.reduced ? 0.015 : 0.042) + 0.14 * constraintAmt;
    const spinY = r.crownSpin + flightSpin + Math.sin(slowT * 0.48) * 0.18 * (1 - constraintAmt * 0.85);
    // 立體緩慢漂浮（受限段微沉、終段昂起）
    const driftX = (Math.sin(slowT * 0.58) * 0.042 + Math.cos(slowT * 0.29) * 0.018) * (s.reduced ? 0.3 : 1) * (1 - constraintAmt * 0.6);
    const bobY = (Math.sin(slowT * 0.82) * 0.038 + Math.cos(slowT * 0.41) * 0.014) * (s.reduced ? 0.3 : 1) + s.pulse * 0.016 - 0.055 * constraintAmt + 0.045 * finaleAmt;

    // 緩慢漂移的主光源方向
    const lightAz = 0.65 + Math.sin(slowT * 0.35) * 0.28;
    const lightEl = 0.90 + Math.cos(slowT * 0.28) * 0.08;
    r.lightDir.set(
      Math.cos(lightAz) * Math.cos(lightEl),
      Math.sin(lightEl),
      Math.sin(lightAz) * Math.cos(lightEl)
    ).normalize();

    // 以攝影機相對空間穩定定位在「右上方空中」，完全位於專輯後方！
    camera.getWorldDirection(r.forward);
    r.right.crossVectors(r.forward, camera.up).normalize();
    r.up.crossVectors(r.right, r.forward).normalize();

    const camDist = Math.max(12, camera.position.length());
    const homeDepth = camDist * (mobile ? 1.56 : 1.46);
    const viewSlope = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) / (camera.zoom || 1);
    const peak=rise(flightTime,251.9,254.78)*(1-rise(flightTime,255.13,258.13));
    const breathe = 1 + .024*s.pulse + (s.reduced ? 0 : .14*finaleAmt+.08*peak-.06*constraintAmt);
    const phone=window.__hueCinemaFX.portraitFrame();
    const heroScale = (mobile ? 0.054 : 0.066)*(1+.35*phone.solo) * homeDepth * viewSlope * breathe;
    const maxWidth = mobile ? (finalShot ? 0.49 : 0.414+.163*phone.solo) : (finalShot ? 0.60 : 0.49);
    const bodyRadius = r.gemMesh.geometry.boundingSphere.radius * heroScale;
    const safeDepth = Math.max(camera.near + bodyRadius * 1.4,
      bodyRadius / (viewSlope * camera.aspect * maxWidth));
    const nearDepth = Math.min(homeDepth, Math.max(safeDepth, homeDepth * (finalShot ? 0.19 : 0.245)));
    const approach=nearDepth*(1+.08*(1+Math.cos(arc*1.5+.2)));
    const glideDepth = lerp(Math.max(safeDepth,approach*(1-.065*peak)), Math.max(safeDepth,homeDepth*.235),bridge);
    const targetDepth=lerp(homeDepth,glideDepth,closeUp);
    // Hold a wider shot for the bow, including on very tall portrait displays.
    const bowRetreat=mobile ? (.47-.245*phone.solo)*Math.max(1,.462/camera.aspect) : .18;
    const approachVerse=.57-.141*rise(t,0,7.85)-.075*rise(t,27.46,54.5)+bowRetreat*bow+.023*Math.sin(t*.49);
    const verseDepth=Math.max(safeDepth,homeDepth*approachVerse);
    const blendToSolo=s.reduced?0:rise(t,87,89.65)*(1-rise(t,92,96.6));
    // Keep the story in frame between the solo and the second ascent.
    const reading=homeDepth*(.475+.13*fall-.060*Math.abs(want)-.06*rise(t,153,174));
    const restDepth=lerp(targetDepth,Math.max(safeDepth,reading),verse2*(1-closeUp));
    const midDepth=lerp(restDepth,Math.max(safeDepth,homeDepth*(.32-.125*solo)),lens);
    const depth=lerp(lerp(midDepth,Math.max(safeDepth,homeDepth*.314),blendToSolo),
      verseDepth,act*(1-closeUp));
    const halfH = viewSlope * depth;
    const halfW = halfH * camera.aspect;

    // 掛點定位於畫面右上方空中並隨風漂浮（寶石再縮小一半，極致精緻典雅！）
    const verseX=(mobile ? .012:.38)+.064*Math.sin(.34*t)+.038*Math.cos(.57*t);
    const homeX = lerp(lerp(lerp((mobile ? .56 : .74)+driftX,verseX+.073*want,verse2), (mobile ? .045 : .15)+.115*Math.sin(.55*t),passage),verseX,act);
    const homeY = lerp(lerp(lerp((mobile ? .88 : .86)+bobY,.79+.04*Math.sin(t*.61)-.052*fall,verse2),.76+.054*Math.cos(.59*t),passage),
      .80+.042*Math.cos(.46*t)+.061*elevate+(mobile ? .053:-.018)*bow,act);
    const aimX=(mobile ? .16 : .47)+(mobile ? .17 : .11)*Math.cos(arc);
    const aimY=(mobile ? .55 : .59)+.072*Math.sin(arc)+.083*high;
    const coda=rise(flightTime,266.85,272.7);
    const returnArc=rise(flightTime,253.4,259.82)*(1-rise(flightTime,260.3,264.7));
    const nx=lerp(homeX,lerp(aimX+returnArc*(mobile ? .09 : .135),mobile ? -.04 : .30-.12*coda,bridge),closeUp);
    const ny=lerp(homeY,lerp(aimY,(mobile ? .555 : .414)-.08*coda,bridge),closeUp);
    const gemPos = r.gem.position;
    gemPos.copy(camera.position)
      .addScaledVector(r.forward, depth)
      .addScaledVector(r.right, nx * halfW)
      .addScaledVector(r.up, (ny+phone.caption*(.17*bow+.08*rise(flightTime,198,202)*(1-rise(flightTime,219,222)))-(.255*phone.solo-.102*phone.caption)*closeUp) * halfH);

    // 真實 1:1:1 等比縮放（右上精巧水晶皇冠吊墜，4:02 終段微幅放大更顯皇家氣勢）
    r.gem.scale.set(heroScale, heroScale, heroScale);
    r.gem.userData.closeUp = Math.max(closeUp,lens*(1-act),act*.245*(1-bow),.27*verse2);
    // 讓懸吊掛組正向面向攝影機（絲線垂直向上延伸出畫面上緣）
    const heading = Math.atan2(camera.position.x - gemPos.x, camera.position.z - gemPos.z);
    r.gem.rotation.set(0, heading, 0);

    // 梨形水晶繞頂端掛點 (0,0,0) 隨風緩慢輕擺與自轉
    r.gemMesh.position.set(0, 0, 0);
    const bank = closeUp * (1-bridge) * Math.sin(arc) * .16;
    r.gemMesh.rotation.set(.18 + swingX + .29*verse2*fall + .40*bow-.14*elevate-.45*high + closeUp * (.07 + .06 * (1-bridge) * Math.cos(arc)),
      spinY, swingZ - bank + verse2*want*.13 + passage*.14*Math.sin(.56*t));

    // 銀白細絲線跟著極輕微擺動
    r.stringMesh.rotation.set(0, 0, swingZ * 0.25);
    r.stringMat.uniforms.uOpacity.value = opacity * (1 - smooth(Math.max(closeUp,passage,act,verse2) / 0.72));
    r.stringMat.uniforms.uGlint.value = s.glint;

    r.gem.updateMatrixWorld(true);

    // 更新水晶鑽石 Shader uniforms
    const fractured = syncCrownFracture(r, camera, flightTime, opacity, s, halfH/heroScale, mobile);
    const du = r.diamondMat.uniforms;
    const m4 = r.gemMesh.matrixWorld;
    const sx = Math.hypot(m4.elements[0], m4.elements[1], m4.elements[2]) || 1;
    const sy = Math.hypot(m4.elements[4], m4.elements[5], m4.elements[6]) || 1;
    const sz = Math.hypot(m4.elements[8], m4.elements[9], m4.elements[10]) || 1;
    du.uGemRot.value.set(
      m4.elements[0] / sx, m4.elements[4] / sy, m4.elements[8] / sz,
      m4.elements[1] / sx, m4.elements[5] / sy, m4.elements[9] / sz,
      m4.elements[2] / sx, m4.elements[6] / sy, m4.elements[10] / sz
    );
    du.uGemInvRot.value.copy(du.uGemRot.value).transpose();
    du.uLightDir.value.copy(r.lightDir);
    du.uOpacity.value = opacity * (1 - fractured);
    du.uCloseUp.value = Math.max(closeUp,lens,.6*act,.58*verse2);
    du.uWarmth.value = s.warmth;
    du.uLow.value = s.low;
    du.glint.value = 0.08 + pick*.66 + s.glint * 1.45 + closeGlint;
    du.uTime.value = flightTime;

    const wallDepth = homeDepth + heroScale * 2.2;
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.scatterMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.scatterMesh.quaternion.copy(camera.quaternion);
    r.scatterMesh.scale.set(wallHalfW * 2.04, wallHalfH * 2.04, 1);

    const wu = r.scatterMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = flightTime;
    wu.uSwing.value = swingZ;
    wu.uSpin.value = spinY;
    wu.uSpread.value = s.spread * (1 - 0.35 * constraintAmt + 0.28 * finaleAmt);
    wu.uWarmth.value = clamp(s.warmth * (1 - 0.85 * constraintAmt) + 0.38 * finaleAmt);
    wu.uLow.value = s.low;
    wu.uPulse.value = s.pulse;
    if(window.__hueResponse)window.__hueResponse.cue(3,flightTime,Math.max(s.pulse,pick),fractured,peak);
    wu.uWaveEnergy.value = s.waveEnergy;
    wu.uWavePos.value = s.wavePos;
    wu.uPluck.value = clamp(.78*pick+.22*passage+.26*solo*s.pulse*(s.reduced ? 0 : 1));
    wu.uGlint.value = clamp(s.glint * (1 - 0.55 * constraintAmt) + 0.45 * finaleAmt + closeGlint);
    const quiet=rise(flightTime,202.14,204.25)*(1-rise(flightTime,220,242));
    const fade=1-rise(flightTime,267.3,274.4);
    wu.uOpacity.value=opacity*fade*(1-.49*quiet);
    wu.uGlint.value=clamp(wu.uGlint.value+accent(flightTime,2)*.23*(s.reduced? .12:1));

    r.gem.visible = true;
    r.gemMesh.visible = fractured < .999;
    r.scatterMesh.visible = true;
  };
})();

// Measured from audio/04.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.5–4.2 kHz.
const HUE_FISHTANK_AUDIO = {
  low:
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000KX000XL00JKMdWTY' +
    '00WE00XULMVcOVePXKWkdCEec84RfMHGGSG0XZOObaPSPTEB97420mvVSdiYQRPWoYcdnzuecbmZImhprTnwrkOgtVSPgXQSNZmi' +
    'iefqyUXRprWnrroRdxotRflZQTfgWTQWfjOYVjwldbppRhpfqXMkiqhispRQdiaYZQRjRRPczoRTfrVNmPneVrwolqjeOLDL3000' +
    '0PnkOILdN800J00066AWiOMcLgSLEO70000OhkNE9XH300LL5028ADBQGEEbWG7PYLC701VhTJBZYF30HM0GIFBVhUFdbejRHJN0' +
    '0000QjcNDUaE200TEGICFRcippkYD42100006CA79204045406F807GajagKLNnmjUccS86PSZEOF8HMGaPOXC7FIJbNUEecinNF' +
    'ML049KRbRRGFGQNZhOPG79UprlenmUgjXU7OGGDGTiaSODCVTHfFgfGDPhoiWfhcZghZZRNlthqjfdU99C7CbjcXPTTLZgdpirs-' +
    'tjgaVgjRQLCASA5432EOfgWdTfPiZoaNJfiQPWWPONNVeZVXetmWUPcYNgSgeQgjhdKWZMMMXSOLRUhdYWXlkVVMedQfgbcUgmhh' +
    'oS96YKTSLQekTdMTMeoaWNekTbfagUWcRZXRbZLLYaOXUOXefTSkmiXXfmekdUVZlqwhURktiz_lapiRYi-zjgmWfhjwfankVarz' +
    'wlgkUUPmXcbjkMQfzvleiTOLsYfcpuSXhptfqmZx-t_zhhpYdentfVtkRWf-yeTnZTViolYqlUTgkXfcoVXenyqiurQJRkXiTtbP' +
    'Zm_thcUftZpxgremykl_zslcqlQitnmbnxpk_ztrptjdm_wsnhyoZoqehVjlNfxqrjlyvdgmelmnlkppkgUexsXsgiWhkWPRmeaO' +
    'UltaphZblrXSdsvkkTbkZVekgnhOOfpugh_rueYXZadlxuUMQfRSWNKgkWZRipRWPltUlqlpVgxdoacscLDYdPaWIQijdUnxadbh' +
    'ucjmXlLXplddfRC7j_iSpMHLiedfi_oebitWXmMmbOmzypbusaUJbVIIKTmywgfrqOaJlfYoijyuiigll_sKFB86322A8997BFGB' +
    'AIIGB200IUhaqZVSjnWATgQH7104ISKXnjJA8PXMF7ADDHP6WncROHMM025DICCRQVfdD323RVVOZfddigYIddOICMH579IF7QPI' +
    'YeKGB2QaI8OaWbfRVdcqUhmZdcTkWMMMMMMLUSOgdUZThXMLNTebakgcnfQdJdZKHEBBEEWeWadbXcedfu-ujXOimSMIYRPOORji' +
    'adjrpVZagOEdThnUfmZZEOdQQNdeVcWRWqwXIZgQTMZgSegTgWZlabgTHEZXZaKPYkQfORMZpfONekVZfNibQlhigQgcHIPdUNNM' +
    'UfeYWdtpZYVcUHINUdjrxojqV_Zt_qalpWZm_-lbkYPQcwjhlpYaltsjOmYMMrtaemrOWUkseUshPMknedgrVWUjqirri-ws_zja' +
    'pgYahtmgluRUk_yhUjcTXh_xilsTSPlZhSumQSkywhUuSIIkghkooRXhspdaSSoTl__yohunfnwjoZhohezwqkjvsbtncncq__l_' +
    '_wiVhlTitqpfl_rizxljaprhlw-x___sfpcmYUpymnofigjQPOhVfWRn_snhadPnWSYohwvigfktrtxhuWZKesqpsomkhqvqeom_' +
    'ltxpqp_ugdatpbXbsnmrjce_wZjcwkdtqstRUfiYstUgTqqlUWtrgvuiQfygfcsyzxouwaavr__tutv___ucknggxqlnqvro__sv' +
    'cfmaQQifKihkhtoSnkTlrmpgooff__fujbikqiVWllXeysUrYhXVgxolohhUQjpYqcjkUasohjYgQPiuYodZbcjmmcilRnjPh_vo' +
    'ugckgpfnTYGb-qWWYnTkUTkXfuvKe-lPcbleiaetfgdaXc-qSSGcWgfPgmmfjwob__jhwhcltXLKDB2000000000000000000000' +
    '000000000000000000000000000000000000000002ED8A80385A60B50IPJFB920165910CC4EGA751354FAD60BB08FA741114' +
    '64HQdXVUPOlrgzziapemtjquabkUQUmoeNeZh_soucRpZQNk_xbnlgwnnwcFfRLGfecetrYbhOkbToPsgh-uaZjTijZleSuvYaiy' +
    'zkikUklUoiWqrVQknefZkUQPhXhctrdjprktjmdiysjnqqZq_hVKlfXeXPm_ujpupOYIigUfhjpVlyXnbarhULWgZjXHVrtfWpsR' +
    'ZYjubkqWrUWpggfbbwx_-lgwxWQ6gqcqmprPbydahoMYJickwx___HDYYkpgQVkxjfmgtUTtgGkRojr-seijePKC100000000000' +
    '00000000000000000000000000000000000000000000',
  ripple:
    '0000000000000000fC009O001805G2F609026460ABC00J09808C003Q00182508HE0604618069G00H50B02R002M600MC5705E' +
    '0950D0H0PD0806E0805F700HD00LI121BF00907635099V32A37E9fZ0AOP08EP87KR8BE7KJA7V7A7J7HGR8LF9EB55XCB0PR2B' +
    'PBBH4INABN2EHJ79LOEAMGD80Eb808PR56JD8D9AWD6NO4DEPA0R97OFJE47QQ0DFT69ZR0K0OIQ19h50CEJ7FKKGA90008_6000' +
    '3DIOND2S080nE039WW35H40A2G003qI01129MX5K0W0005zN00OW00GRAKJ0055iU005E80T5R0L804fW002AM9J7B06DB005hm0' +
    '000C5ZREJ0R0424hD00QF10VP3cD0000N000QL0240b00L500bB00CO4TQF080O100_M004CD0WA00Q5050kH0C4N00HC008A476' +
    'bf000H0HgA6E2H030Tm00DZ60DK00B4A88bt0001AGba0U0O002aj470dR0IY56J0D40465JJ0031CA00Ge050RB6CHC0JAWMG0C' +
    '30310VL00478K0017F_YQfF00gI70bEGDBC08LQ045SE2NM99ABTeoZ00SLVn2NZ0_S8900AS519L9AIFAEDEIZ_IBJJL7h0UD5H' +
    'D_YGF9TRG6005AOK48GKwxC3a4W0rT5GFDWUK100RM079RE5IO84FELapCa0kMPhP00HI1GLF1Lo0G0vw-B50PfIBE50__50ZB0i' +
    'VI0Q05B_r8C0E3OFjVH0IGAFKDSKFK0BNRFM8M97FE6_Q0IAq03_CExfMXT00_oQ08JD9dd0233qBHo0I0GJ6eLGKI0MRCId0Kb5' +
    '0oqbLCA02H0D_w48a0OQTw0OBnjA0d6PNQF02OcG84LQB0_xK0MX0Q8q0H5g_P0NbA49fQ5FlGDWJ0GBfV5A2_I0_W0__SNEPVR6' +
    '01q6EObU0A1AcWRr04B7CQdfZ0804Ta3u0RK03gVONCGD50EJM66ELYD6VZA0CGAHARe00LGCEHJ9DBHI76XI0AHQMACSDBCJ8GH' +
    'JK07IYK0IQP3E11GJRW03APPBCRHEA5KJA7bC0HPP6CSH0BIH459aC0AaoH9GF80CWBDHOB63MIJHOA99J0000YQ00QT0003020J' +
    '202LB0T07B0LX000vH00fZ020825ZM4F0G04BXJ076X70P8KA0TF01b_003POIZj0a0XL8O0_F00zm0If0bLAkQG3RO010JAIJ8D' +
    '0M22cAZY01bm40FZ0GUHAHPFC9EG30638100W1bZ3S7G9Z5BMM54pLAUIBHGULFEP2082077cv1C6v0MfPL0B0AWC0AFQ578QC2C' +
    'OF5A9KW_U00dbIl0Ea4mb6J005Y809JM48INFABKItrPT4KPC07aMJAaXPNKBDH9B045QO1DODEtgBvAHLCc0GU3qZHI00GP027O' +
    'C7DOA7BCIYjGSGTYWiCJ4ID03JDE7_0K0cnaWG05tNCFK0p_T00X0pNG8LA07ysJI0H0OIsg90H96FQQRN0V07RPKM67EENE7dc0' +
    's0dQ0jaFznOJZ20-sO02O7JO_8095Ja0_0F4EM5gK8CR5IBPOUIJu70fodH6A3DMBAo_UCPF0XC_0DCPVg0CZ9HHS70GfPG0EOF0' +
    'v_e90lPN0Lf3NFmSRWRA20eX80ohBGL03ETg2F0ob0_m0v_JWSaMSL00JbZOB4o_RGSJGV9aRMYLHEPHrRGUTYTDcURVVJ4700Ob' +
    '9H8RC5FFUJEAI7LGLFC0UR69DFEP2L2KJQIKNKEF9MUUD0TK7G9KHDPUENE9S58MKBHCLBHPKEAHFE5FcLAHKUCFTZ0HHFUJ7TQ0' +
    'HDEAIEIWACOH7FPLLQFOIJRBBkU56NR6JHeP5HdCNL0QQDAOHB2OZMCIWdG0QIQM8FTKMBFJOZPMC9ZFKEZQMJ8bGVNHQHNKHAQR' +
    'IJVQ09HQSFLE6UVBDcIDIFOQCFZED9ZP7QQJPRDM2IgNI8JRJEGXPBRUT3QRK3VMBEJPIPYCFR0KJ00060UO00H00920363R002S' +
    '10D00O0000H3FF40AP00A00B107809F00UF0F000DE0030UN009a60100B004809E003a9600O5004FB8R000GK00L00800GAGRP' +
    '19D4KSg263TR0FtY0NA_H0qS0w_LKG00sTC0SF3cA6NgHX40Ms1GQT_jL0ESaEOJI0_eV0ONK_F00_qF09MjG9OdjGOR90__PQD0' +
    'fvKA0jY50nO0L20OtOFI94MCHYNXUK0ALpGN3N6BAQhVG9OP59BBR7ADHQJ9QGA87ULQFK3DBNb90QY3B0YJLBVF1BINE9LQH4CT' +
    'KGOFM0BKIMKCBMG11Hb0uW3DZL76BPO96KIGX7M06HhM3OX0GKANF4Ei9CFMgE9MBN8CHHG6R89MUJIZHHEkV6NL100000000000' +
    '00000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 04.lrc 歌詞敘事）：時間、段落名、魚群顯示數、水波振幅、陽光暖度、上浮趨勢
  const cues = [
    [0,      'still',   2.0, 0.78, 0.08, 0.0],  // 前奏：靜水微光、雙魚悠游
    [54.0,   'bubble',  2.5, 0.88, 0.14, 0.05], // 主歌一：吐著泡泡、滴滴答答
    [96.0,   'tank',    3.5, 1.10, 0.18, 0.02], // 副歌一：丟進魚缸、透明得可以
    [122.0,  'deep',    3.0, 1.18, 0.06, -0.04],// 水深不見底
    [146.0,  'crowd',   5.0, 1.00, 0.16, 0.0],  // 主歌二：各個繽紛爭豔、你我他密密麻麻
    [190.5,  'tank',    4.0, 1.20, 0.14, 0.0],  // 副歌二：透明得可以、水深不見底
    [275.48,  'breathe', 3.0, 1.26, 0.44, 0.28], // 尾奏高潮：掀起風浪、水面上的你才能呼吸
    [309.0,  'after',   2.0, 0.82, 0.34, 0.18], // 尾聲餘韻
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.6);

    const lowRaw = sampleTrack(HUE_FISHTANK_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .45);
    const rippleRaw = sampleTrack(HUE_FISHTANK_AUDIO.ripple, time, .04);
    const ripple = Math.pow(rippleRaw, 1.25);

    // 動態能量對比：放大主歌與副歌的鼓點起伏，讓肉眼清楚看見每一拍的波動
    const recentLow = (
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .32), .08) +
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .64), .08) +
      sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, time - .96), .08)
    ) / 3;
    const pulse = clamp(low * 0.9 + 1.45 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，每次重拍從上方水面往下推送柔和的水波震盪光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.15) continue;
      const rise = sampleTrack(HUE_FISHTANK_AUDIO.low, at, .08) - sampleTrack(HUE_FISHTANK_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .14) * (1 - smooth((age - .32) / .78));
      const w = clamp((rise - .025) * 7.2) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.10);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .26 : 1;

    return {
      cue: cur[1],
      fishCount: lerp(prev[2], cur[2], blend),
      waveAmp: lerp(prev[3], cur[3], blend),
      warmth: lerp(prev[4], cur[4], blend),
      ascend: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      ripple: ripple * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  // [audio time, lateral offset, height, body scale, bank, heading]
  // End each stroke with a glide. Signed headings cross zero only during a turn.
  const path04=[
    [26,-.61,.23,.23,-.14,1],[36,-.18,.15,.54,.13,1],[46,.03,.20,.74,.09,1],
    [52,-.025,.15,.81,.14,1],[54.111,0,.16,.86,.24,1],[57.2,.048,.157,.78,-.04,1],
    [62.47,.422,.167,.95,.02,1],[62.84,.317,.155,.91,-.24,1],[63.94,.25,.136,.76,.17,-1],
    [68.6,-.12,.105,.51,-.31,-1],[77,-.237,.20,.44,-.15,-1],[81.5,-.152,.236,.48,.4,1],
    [88,.18,.227,.56,-.13,1],[91,.3,.106,.61,-.45,1],[94,.22,.062,.48,.11,-1],
    [98,-.11,.18,.52,-.43,-1],[101,-.218,.212,.55,-.06,1],[105,.17,.128,.61,-.2,1],
    [110,.249,.22,.55,.3,1],[113.6,.302,.211,.49,-.03,1],[118,.27,.12,.42,-.36,-1],
    [122,-.19,.063,.48,.06,-1],[128,-.177,.105,.46,0,-1],[139,.08,.19,.51,.08,1],
    [146,.231,.13,.52,-.39,1],[150,.08,.052,.46,.21,-1],[154,-.15,.165,.53,-.51,-1],
    [157,.012,.213,.59,.11,1],[162.7,.116,.115,.62,.1,1],[163.9,.267,.028,.59,-.38,1],
    [169,.225,.12,.57,.16,1],[175.88,-.152,.138,.44,.05,-1],[178,-.078,.161,.52,.15,1],
    [184,.302,.19,.51,.07,1],[187,.204,.095,.47,.19,-1],[191,-.043,.08,.53,-.04,-1],
    [197,-.147,.145,.54,-.48,-1],[199.76,.055,.184,.49,.35,1],[203,.255,.225,.44,.2,1],
    [205.647,.274,.216,.47,.03,1],[207.764,.226,.167,.48,-.16,1],[210.13,.14,.11,.55,-.02,1],
    [210.945,.264,.042,.51,-.53,1],[213.656,-.02,.106,.56,-.11,-1],[216.996,-.17,.047,.48,.13,-1],
    [218.204,-.179,.024,.49,.08,1],[219.07,-.192,.025,.48,.29,1],
    [220.17,.156,.184,.54,.41,1],[223.25,.182,.218,.47,.17,1],
    [224.45,.144,.219,.36,.17,1],[227.27,.04,.165,.54,-.22,1],[232.731,.27,.112,.59,.04,1],
    [239.232,.092,.172,.48,-.42,-1],[245.59,-.23,.073,.51,.16,-1],[248.93,-.079,.095,.56,.03,1],
    [252.45,.144,.184,.74,.25,1],[255.77,.04,.167,.93,-.04,1],[258.85,0,.167,1,0,1],
    [272.67,0,.167,1,0,1],[275.85,.02,.156,.9,.04,1],[276.77,.06,.101,.78,.28,1],
    [278.2,.255,.291,.59,.52,1],[281.07,.196,.187,.62,.01,-1],[283.19,.072,.133,.55,.42,-1],
    [284.97,.123,.148,.59,.35,1],[287.51,.30,.274,.48,.34,1],[294,.048,.233,.35,-.02,1],
    [301,.205,.18,.29,-.07,1],[304.27,.214,.192,.31,.09,1],[306.53,.074,.175,.35,-.19,-1],
    [308.95,.01,.16,.31,.04,-1],[310.01,.03,.204,.28,.22,1],[312.9,.28,.318,.16,.48,1],[315,.425,.413,.08,.33,1]
  ];
  // First glass hit, stress fracture, then the syllable 命.
  const impacts04=[210.39,216.16,220.16];
  // Nose targets in tank radii. Heading turns before the tail follows.
  const pursuit04=[
    [112,-1,.62,1],[119.7,-.55,.46,1],[124,.52,.18,1],[139,1,.47,1],
    [154,1,.54,-1],[161,.54,.45,-1],[162.98,.17,.17,-.92],[164.15,-.42,-.08,-.93],[165.8,-.51,.17,-.62],
    [172,-.38,.59,-1],[185,-1,.42,-1],
    [188,-1,.33,1],[197,-.39,.28,1],[202,.16,.15,1],[204.588,.86,.53,1],[206.706,.74,.54,-.92],
    [208.294,-.2,.43,-.92],[209.299,-.48,.35,.83],[209.78,-.34,.32,.92],
    [210.39,.62,.275,.94],[210.992,.21,.34,.9],[211.934,.52,.40,.64],
    [213.204,-.29,.14,-.9],[214.23,-.74,-.12,.48],[215.473,-.35,-.17,.89],[216.16,.62,.275,.94],
    [216.89,.06,.01,.87],[217.614,-.43,-.09,.54],[218.425,-.72,.12,.75],
    [219.35,-.54,.16,.97],[220.16,.62,.275,.97],[220.55,.55,.26,.97],[221.16,.05,.16,.86],
    [221.9,.12,.26,.85],[224.44,.45,.28,.97],[225.44,.87,.25,.98],[227.27,.04,.23,.62],
    [232.353,.55,.18,.97],[239.032,.34,.24,-.88],[244.93,.2,.28,-.96],
    [245.59,-.49,-.06,-.94],[246.46,-1.03,-.24,-.99],[247.8,-1.16,-.12,-.53],[249,-.93,.25,-.86],[256,-1,.39,-1]
  ];
  function hunt04(t,aspect,frame,pass){
    const path=pursuit04;
    let i=1;
    while(i<path.length-1 && path[i][0]<t)i++;
    const a=path[i-1],b=path[i],k=ramp(t,a[0],b[0]),R=frame.y;
    const x=row=>row[0]===pass.start || row[0]===pass.end ?
      row[1]*(.54*aspect+1.83*R) : frame.x+row[1]*R;
    const yaw=lerp(a[3],b[3],k);
    return [lerp(x(a),x(b),k),.143+lerp(a[2],b[2],k)*R,yaw];
  }
  function leadScale04(t){
    const lens=(a,b,c,d)=>phrase(t,a,b,c,d);
    return .55+.25*lens(35,49,61,69)-.10*lens(116,122,129,138)
      -.08*lens(156,162,165,173)-.10*lens(203.529,209.352,223.9,232.353)
      -.15*lens(223.9,232.353,249,258)+.25*lens(249,258,274,281)
      -.15*ramp(t,284,297);
  }
  function stage04(u,t,aspect,cx,span,soft){
    let k=1;
    while(k<path04.length-1 && path04[k][0]<t)k++;
    const a=path04[k-1],b=path04[k],h=ramp(t,a[0],b[0]);
    const val=i=>lerp(a[i],b[i],h);
    const space=Math.min(aspect,.94);
    const hold=phrase(t,251,255,273,276);
    const bank=val(4)*soft;
    const face=val(5);
    // Share the same lens curve with the mesh, silhouette and reassembly.
    const size=span*val(3)*leadScale04(t);
    const x=cx+val(1)*space;
    const margin=lerp(.397,.735,ramp(face,-1,1));
    const px=clamp((x+aspect*.5-margin*size)/Math.max(.001,aspect-1.16*size));
    const safe=-aspect*.5+margin*size+px*(aspect-1.16*size);
    const shock=phrase(t,162.67,162.91,163.02,163.86)+phrase(t,210.35,210.55,210.729,211.388)+phrase(t,276.4,276.65,276.75,277.3);
    const shift=phrase(t,46,62.47,62.52,65)+phrase(t,217.537,218.204,219.079,220.17);
    u.uLead.value.set(lerp(x,safe,phrase(t,32,36,310,314)),
      val(2)+.009*Math.sin(1.25*t)*soft*(1-hold)*(1-shift),size,face);
    // Follow the opening. Tracking accelerates only after the nose reaches the glass.
    const thrust=t-.188*soft*phrase(t,219.57,219.94,219.99,220.17);
    const follow=phrase(thrust,219.07,220.17,227.27,232.731);
    const push=ramp(t,220.17,226.8);
    const frame=u.uFrame04.value;
    const target=frame.x+.62*(frame.y);
    const hole=lerp(target,.055*space,push);
    const offset=span*(-.087+.087*ramp(t,220.17,223.25)+.17*ramp(t,223.25,226.15));
    const lead=u.uLead.value;
    lead.x=lerp(lead.x,hole+offset,follow);
    lead.y=lerp(lead.y,.231+.39*offset-.105*ramp(t,224.45,229.748),follow);
    // Avoid the second offering, look back at the final one.
    lead.x-=space*.40*phrase(t,193,199.76,204.059,207.764);
    lead.y-=.122*phrase(t,191,197,204.059,207.235);
    lead.w=lerp(lead.w,1,phrase(t,197,199.76,201,203));
    // A held breath, a lunge, then the lens passes through the opening.
    lead.x-=.035*space*phrase(t,217.537,218.516,219.07,220.17)*soft;
    lead.z*=1+.115*phrase(t,219.192,220.17,220.27,220.97)*soft;
    lead.y+=.026*soft*phrase(t,244.53,245.59,246,248.93);
    lead.y-=.026*phrase(t,281.07,282.5,283.19,284.97);
    const visible=phrase(t,13,15,311,315);
    u.uLife.value.set(visible,phrase(t,157.,158.,162.98,165.)+phrase(t,269,272,284,286),bank+soft*(.045*phrase(t,53,54.111,56,57.5)+.29*phrase(t,281,282.6,283.18,284.7)),shock*soft);
    let fractures=0,flash=0;
    for(const hit of impacts04){
      fractures+=ramp(t,hit,hit+.17);
      flash=Math.max(flash,phrase(t,hit,hit+.075,hit+.11,hit+.56));
    }
    u.uBowl.value.set(frame.y,fractures/impacts04.length,flash*soft,ramp(t,220.17,227.27));
  }

  const ramp=(t,a,b)=>smooth((t-a)/(b-a));
  const phrase=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
  // Integral of the recorded pulse, indexed by audio time. Seeking to a note
  // must reproduce the same shoal, including after pausing and changing views.
  let travel;
  function current(t,reduced){
    if(reduced)return t*.28;
    if(!travel){
      travel=new Float32Array(320*8+1);
      for(let i=1;i<travel.length;i++){
        const at=(i-.5)/8, s=cueState(at,0,false);
        const rate=(.62+.91*s.pulse+.29*s.waveEnergy+.50*phrase(at,172,176,184,191)
          +.74*phrase(at,207.235,210.23,253,259)+.45*phrase(at,275,277,306,311))
          *(1-.88*phrase(at,259,260,274,276))*(1-ramp(at,310,314));
        const pause=phrase(at,161.75,162.2,162.93,163.15)+phrase(at,209.246,209.55,210.23,210.428)+phrase(at,275.6,276.15,276.72,277);
        const dart=phrase(at,162.92,163.1,163.5,164)+phrase(at,210.23,210.446,210.898,211.369)+phrase(at,276.72,276.95,277.45,278);
        const stroke=1-.72*phrase(at,217.794,218.335,218.989,219.35)+1.32*phrase(at,219.115,219.35,220.04,220.9)
          +.51*phrase(at,222.9,223.25,224.9,225.9)-.39*phrase(at,286,290,303,311);
        travel[i]=travel[i-1]+rate*stroke*(1-.84*pause+1.06*dart)/8;
      }
    }
    const p=Math.min(2559,t*8),i=Math.floor(p);
    return lerp(travel[i],travel[i+1],p-i);
  }
  const melody='00000000000000004CC77DC757757C9CBA9787A89BBA7799BBBEEA9EGB7853116FDDB787A899AB7699CEBFEB9BEC97448FDFCCB776546AABB9CECAA89978CA7APRMJKFHD9A8AAEACEC97766BHVoiTQWZacpqdaloqidfmpdhvvkghgjpkstqqqiWXcebcnghpljfefnvztfflmnhimhoxyzvdWjmdZevxjZabhfantmhrqnlrvrxsadmqtiZepgbetxnkoiqsutyvltxqpuytnpupmcWURYryoQ724JabgXkmiRWoopnu-___ypjdZdYRYqmYNE8Lq_xqxtWH7GnnKQmhairnpoqfYWVkklksvjknacWdUFMowzxqxwnppbYjlYONUmjaKE96HdZfYlmnlklhWGIXSEMkmvxdB2101115ILD948HDOXL5BWN5BYYOTmhZefeREMpwfRZldhiUaTbH42GkqlXnmTQaI97978ISmoeNWlZQdXhhtwhSVspMDRldcgLKYeomeas_wbD688IbkXbcdULXiNDQq___-y-___vljbbqobWTOJC99DFGELlspilfs-_____-woeSWpoeaYbjaURLLbv__-z-___uku_xnhWOThYPQdlWWjgeZZaiw-yzy-zpbbrwz___ymgphXXheZenfdhigmx__-yvow___-uku________ypgbbdcgknnwzwz______uehw___taZjaPQYdXZquifmjkw___xoszvimx____xnjv_xqtyrkv______vlpqnhgqpw_-zyuohrz_zsgerunswyupsumrzvkoprukaekwxstmfetzxty_-xxsnhbVXget_-yy-____xkaaisqx_wjkrmv_-sjjrvsrsxz-ucXkvtnpx--sju________zwxvyzsptsv-__xkeqz__-_wpwyty_______yuwuuqht_zwz_______-zxojstsmv_zxwmjpfaaYVq_yty____zsgXVgwyuxyuyysy_-ukistwy--wqrjloifejuyriaZhjlmolhkwyuvtsnrpwwljlwvgclqkjvughutkfnqpifuzwzukrqqmVbohfrsx-vlWUXcltmdfmkiouz_ysttgispsrx_xssihqtmYSandRXt____yqqy___-zynbinqwvyyraB108NE3AdjIAHC949F96ETMF8AMGJcWMFPqtYSq_ugdVNMXTcUePBEZojheqqknlWcKOhdafu__pWjilx______wfZrrVSq_______yrkYcu_ytqirtrofdinxsfrvtw-_zxzxrx____________--sZLMLOp____-z-___________________yqiWPLUs_____-_yojvytxuhYXbYSWilbYiieVTXbqty____wnsz_____wibgiTLNXXUVdswxxqmw_______yty_xsx_______zrgYbjbgiifkx_______xsvvz___xkXVVSPUaRUjdbWahguytvuvty_wpw__-yutqx_-skvwrvuuz_-xyphpukftz-ytyyniox-__zrjosmtvujflrmv_ypihpukcddlwvstlesyulqz-yxzwjceWRXs__-z-____xnhouz--vjiqvrtzxtssxwqx_---xkadighhkv__-xzz-_____-ww-__taevz-___xmnx_-z-yoiu______-y-_ytyxljw______zwz___xqqhozzqmwytyqZliUNTWZsytqptstkfu____xlipmkropkkw________________zuttjjourqjjrsvsorvxxvshdtzungaafdgfedlxyronw__yoccprsssvzxqx___-wrqolghv-yslu_zupiekuxy-__zxytlnx__-vsvngryvsmtuuwrtqv-____umv_-y-__--yz__xsx__-_-y-___vgdhu-zxz_xuy_________-zvyzxz________zxz__-__zwxwvyyuwvtpuwz___yuyzvvxwz________zvz____-y-__sds_______________________ysy__xrunlw-mH62EeQDKH66410135333DTD3420111023FZI9DZaFAF61211215IJ6EaH2100144114NlfOKntaTH42101215GE53IUD762232124CciMLQgRKZJ6951134JYPSZRIRjpriitrry_________wprieisz--yuwqnvvonx___________yuy_-__-zzxwz_zxtlv-wx-_yvwrqy________xqwunmmqyyty___-zxphcYgwzvzwowwpw__uehtuy___zskjdaXaelx_zrikwzxyujcfsvrkoy___ypjkwxnmszyux--vsx--__xokkwxrw-z-_-uotx-_wmnwwsqxwntwx--wqtw-zvyyzxpnlffnuppwunsootiXitxwsx________zxvnkluywqx________uaH74211000000000000000000000000000000000000000000000000';
  const silverAttack='000000000000000073209420533131624325272253211213217320742032200184532639342422142442WMHABNHC9PHL95I96E672521cHDA5JHE5D6OEB6QHD8ZOMIECA4235557467ZKE787A98fPMIjQLGIOKGGcNMFHhPPRRQHKGIHIgTMKWPKFMVNLEPMLKZPPMGcOLGYOKIJKLPfULSRSKJIgOLJOPMGhPNLDLYMFeQQHPJHNKSKJKSNJFgQMILKLHHWLLDLePKcQRIHHILEXSUSJB76IJA533426bJAdJE48KG743677IaGM7VE936UE84779IYJ9WHB432XHA4DODERFB49H952dIC5FCHGDF88D752ChLD4F8QCBG753LB73dJA342E78XH9TFE57NGB355634dJKaI8100012685594K84743137431B6MVeJVBIEB66bIB349GBZG9242842cHJ5D8G7HG8301197fIF497DhKOH977AF7fIB9564BJL9A5D6F6eKD42136AdKDBCBJ9gKmIdHEQEdIH77CBA765753422cH91LHP94ZHH57359FChIGDDB866B75533SG8234bLIJChMhIYQWLDDDhPLCbKHBFKHHGZNHFJkRLcNiOHLKFHVPIJTNIFRNKFEHHHGYMMNHjbOQMIIgPJMNUWLkNMLEEgRNGJIMHVPMGHIaJIYKRIbMJiUmMKJNMGEYLIHFYLGFULIEMYNHZMmSOEHOJPGFJkYPJbLSHKHSaNYIQPMILHjQSGjLJHHeKlMKEUSLVJWNKLJOlNbNOSPMIZTUKKIOLeTPRLRKJKVIgLbHTbSOLXURPQIjVqSKGOKJQKYMKFTMlMmMLLGGDalbPIWbMkTpOKGFIGfNWUUQMGdRRMLVPMIjgTldQOeiSIMJTTVUaMKOQUQILeQMJSOQKeVjkwSRekUHIHUdSNkVNJRUQNlkRiLVLKjNZJdQOOWSlSKEHHIFGiPXJLjOKdUqPPOKKKRWSMPKKKZMlVIfsSKLNNLeOLHjRKGHUVLLgRVPGLUKHbMMMKJILaSMJQQOHFYONKKSSRSMMIKLXOIiQLIOOKNIQJQOFAGPnVfMJQQMLgRMHQaOHhTRJLNLMLeRLGdQPGPTNMLSQLJbSOQIeOMDePLNKVTYUNEOmM910C741G9N95111OB61163LE78MAgKB43dLRJbHB56453AND78547BdHC87485AIB55F795eKF96B97IYOGNDCEAWKB53CEMDZSFERKIGAaMJ798ABdJKJ9498gSE68dTH9NECCDKHGEFA7FaH8365469FBFEFKEIfMB6FHVDCQKLHEDDFJF9DCHB88CWKG8BfKlIDFJZJEGiQMHWOLHJOMHHeSNIIVXMSNMGGMORIXONIQTMIFYNKGNNTJiSOMGOlTNcPOGPLdOcYQlUMFHHhRMLJMLIVTNKJLZQbZPMIJLIMIaPMIUXMHfRKFGPJIFcPLGJaZMZRPKOQQJEaLIFcaVKSOMLIJKSOkLlRRKOJSVLZJiKgPVGXZQMHTNiNmVQQOOcLFbQSHMKgMlSSMTNMhQXSaQLKiMmMODJNNVNlVTPTJjSnRLEDMFgOlSRHbPTQnVSRLQHjMmWQSMNMZoWNIJNMYPQQSXQMIjRQPZPSOjUghoVQTefPQJcPXYnYOIFWSOJjUTMRUONPcXVnZSOKkTPNQXRMHaLMbbVYptTmLIUPdKkPiRVPWPaRJFDUNNIjQmZVLLJMJJjSXMXKWJkUYURQNTNLVbYOKfMJBdfWJJcOJFYdQNROLJKKJIEhOUJQWLKJSLNKWSRLkQTLVRQJHdQLGSMQLjSLMLLcJJhWZVcTMVdPJJGGHFNlTNKeXTNQhXOHLMKNlYeROQHJDcSPLgRSSPRVjTRLVQLIjTROgXeXTUSVTRKjTVOUSUNHaMQORPSJjTTRNMNIMkXUMfcXRmTONSSUROlShgcYgUVQQlfYQfajdabWVQOMeSMNSjRXhWRPQaRQLbSRRRWNTWaTTQaPXQnVPSUjVZRYSYYSPcWQIIQMMZQUXhQmUQNJAA7765444314421326321LA5SC7cIA222638OB56856422431742432064dHA11321318764I98553122114317321LAhH9cYH511A5G9L8A553521532395FNFDICMjMWCFChSQMaQQMWOLKIdScVTUVoaVNLkPKJJgScUROLQLfSNYXMOJgSYVNNMlnXLIjYRQSkUWUVkUUmYQNlWRJNSSMiUYNKHiWTXQUPNLSeeUNJQLkNWRPVjPMWMlWbLXUKGSPLXpTPNGIEiTUMSSKLJPNLJgRUOHZROHaOQKPLPOhXOKUaTPKfSPNNRVLkRSKITWRIeQOPTMPRTTNPH8LKIiWUSOcQRLfURLMLNHfROWMXPOMaOMJbpaQkUTOIScRJeWPKLLMRWaTNObZTfecbqTSUSE5211000000000000000000000000000000000000000000000000000';
  const silverBody='00000000000000018BDDFFEDDB97D9DDFDEEDFFFEDDDDDDEEFFHGGFFFEEA7434CCFEEDDEFEDCDEEDCDFDFEGFFFEFEB99EDGEEEEDECCBHFEECDGDCDDCDDDEEEDJMPNNFHGFFEFEHEGFFFGHEDDDFQSTTcYXVRTVUWSUQRSVURaTRRQSTRWUVWXUUTQZUTRRSRRRVUQSQWTVTRSSQQQQScVVXYXUSRQTTUSUTSXVWSTSTUSTRQSQRPQRLNOPSRQSXVUSRWVTTRURUQXUSaWTTRQOTUVWVZQNKLNFIE9649JIQFDHKGCJJMPMMHHFMONLJOPOMGHJEC89MSRNGFDF97EFA9GIJHRNLFIIKLLJGIIJIIGOHOEBCBCFTMMJMNKJONJHFILLKWMNFD787MEPHDGGIGQJJ98AEBACFBLJD7323222FJIHI8I8GMNB8GKB5HJLIVQOMLNOLGLNNIIJHIUHQCH9636JNQHILKFKCD7986DIUMOFGMLCMFRLKQQMHVVKCBGLLOHILLTTROWSTPF8879GGBFDGGBCPFHDWURObPOWedYUQNKONMKJHVLICCBBFFQRTSWUSRRSPVWXXTPNKONMMKILJKKIFHYcZSlggrkZQVbiXTPNNRRRKKPPNQPQMPMTfnwwgfVTTRlZmtquhXQTQQNNNPORVRPOOSZgaqenXpoerarYqvysnifeZWSRRPYRQMPNdkXjZrbnuhYeVkirofWRVSOKMRPOQPQNQOVghkdaffhaQMYglaWTPUjjaTRnijswqmrprndYYYTOSTgspmedXfZVRZcnweXjadXhjbWVnlpflggZjqvrobUSRPPhfaUnwjfrypgWUXWTbihZWfgkZcZmmkZgXncagedWotlYlocZcpribisnpqotssrcWSRfhrxqwhlabWhYoveVbryjZeWSLfgfZdZZSbbjuuzupcqgcSYncWQkvkXXmpdrvxswfYQQXUZUesfYnhhaYSWbcqmgXZldhaXVhpmZijpgbjcZXplpkrwgVhmtpgsxjbkspuxuiZXVfXWTRPOMMWSPTRSQSPRKLNOPPQaURPSUVTVWTQRPPPNYPRRRUQTRZVKNOQSSSTWUTOOQOkcWQOPONOSSQPSWZUfXSONTUSVURQNQRRQXYTRSSNMHRUTSPWSMKNPOONQRVebWTeNF639964EOGFIGGABECA9HHD87EDBPSPLGRWTNUSUMJCE9FBJ9EDBAESRRLMNNNNGKAELOQPiqvhMdQJOQWWOlvmUVnwYOcZWagiVnedZZVjnhUIHBCUJJCCFOaNXRfYbYdgmkXddhliclkjedcWUTRNHDD9VfnmgckpjormhnkkhdkcelomjhbfSMGFGFQaZWXWSlkXPYcXSQRQOaUOLMPPLQSRMMLVbYckcgeYYSakkghnaUONQNKJKMMLVSRQOMNgcnniinoffmlovzy-mqffmgWQONWTTOPMOeVhbfcdgdUgXkrzyhWQcVQKLOOPQPPLOOdetxyuuiaWTOZcfYZWTScbWSQmlhlvikmtypgYaadUVRXisvfjebVXTddnobYocgcgmodXjjndpwiYmsrvrfXSRQOiphYfsjbpxwldWccXfhkaTfhoakmwthXldgkfmlgZpw_ikjbXYqehXdkihqv-xvyjcTZWooxz_nspkaRNQlmjXnv_kglaRgjofZVOTQgjvzpwuvcdVVRhookoopdZgkobnuuqeXUUlcYSVofYohqifhhdWfcnlYRPmwwhlkmhgkiljnrpqqpowz__vz-_wzyxyxzxzxiYUPNLNKPORUgZZbWYUURSRTaVWaZeeaeRMPSRSTQXZZVTUQWZVQUTWZZWjdcXXYVYYZXZhZYVTjaaXVSXWSTUUUVVWTPMLRSNNSQdXZfeWPSMQaVXYWYYXWaUXUZXXbZaPUPYSURUURSSPPVUTPPOSUaYbZXOJIFTTXbYYeaccTNSQZNTabXQOLVMUUTXYZSXUWRKRNQPVRRWaigeYUUUVVUUZXXidZZXZYVTXYRSVbVWccVSWYbVVSUTUVYabaZXUPPVXbYaZbXbhkZdcVSQWUSXHB33RVYXURTOG6317GNOBPHA7432AC7331NBH6KUZQTRSNH7421HRK8UMB532244221CPQN9RXaXRPSLF6432IPPJHMA9843ELI863ERFKBaaffVSTOH743NWXRVbTOMLKLMSXYXpmqfovrovrtplfcZXprzdYXTluvhsx_ymacppxirtsuy-_y--uomlligpw-y-qcXXaXWXjgjZpw_z-uvfcdikmrxqjjZdqjvjvv-kuoktrrgcftwnfrrgYhtrggsvnfrxzrtx-utsvhbXVUOMKTQRQTYUWUVPRTTUSQfYVRWfstsidZZWVRQiaWQTXRVQaTTRVTWUddZXTPPRSbiqrgbSSSVTRSVURNhdQRSWXYURSURWUYYkommhZUQQWWWXUXWWeZRQOWONOTVehnouoUIB86543221111000000000000000000000000000000000000000000';
  const hits04=new Uint16Array([1067,99,1122,99,1173,49,1212,99,1240,99,1283,99,1335,99,1362,48,1388,99,1429,94,1456,71,1484,86,1552,77,1604,99,1645,48,1671,98,1711,99,1764,70,1792,34,1818,79,1926,99,1979,40,2020,31,2059,93,2087,32,2114,94,2152,35,2180,95,2221,97,2247,99,2286,99,2314,99,2355,99,2408,48,2463,41,2490,86,2515,31,2530,42,2555,99,2582,38,2609,92,2633,24,2648,99,2676,99,2717,99,2743,99,2783,97,2836,38,2895,28,2917,77,2945,33,2961,55,2984,99,3010,44,3036,99,3077,99,3104,99,3144,99,3172,99,3212,98,3265,44,3321,30,3346,97,3372,43,3399,98,3439,53,3465,99,3506,99,3534,99,3574,87,3600,40,3641,69,3696,55,3774,93,3815,44,3842,99,3908,48,3961,47,4003,97,4043,85,4069,98,4123,51,4216,99,4243,40,4269,99,4335,72,4389,39,4443,54,4497,84,4551,67,4604,30,4645,99,4672,49,4697,99,4749,24,4765,50,4793,31,4819,23,4857,98,4899,86,4925,85,4980,52,5072,99,5101,45,5127,99,5194,70,5273,50,5315,83,5341,34,5462,24,5675,37,5703,89,5729,46,5783,88,5835,53,5891,40,5917,97,5958,44,5985,43,6022,94,6052,78,6103,39,6131,81,6159,40,6185,85,6211,99,6266,55,6317,42,6346,88,6387,39,6413,40,6454,80,6478,49,6533,61,6561,76,6586,34,6640,73,6693,51,6747,49,6775,70,6816,54,6841,32,6882,99,6909,65,6961,37,6990,65,7029,40,7072,64,7150,89,7175,27,7229,47,7312,64,7336,36,7364,25,7386,24,7417,36,7444,39,7469,30,7495,58,7578,84,7658,48,7731,41,7765,87,7793,54,7819,68,7845,98,7872,83,7925,85,7977,40,8033,34,8061,81,8101,42,8127,99,8154,41,8181,71,8221,79,8248,99,8286,99,8314,95,8354,72,8406,34,8459,28,8489,83,8529,32,8556,92,8583,38,8610,80,8649,94,8677,93,8715,84,8753,73,8808,97,8835,54,8867,24,8890,87,8919,94,8957,36,8984,99,9011,45,9037,74,9077,79,9104,90,9144,99,9172,76,9212,85,9265,45,9332,31,9350,93,9387,45,9412,88,9438,42,9465,88,9492,73,9530,59,9561,98,9587,99,9640,99,9667,95,9689,26,9721,98,9761,27,9788,99,9827,97,9884,83,9908,39,9935,82,10001,89,10041,99,10094,99,10122,49,10149,79,10201,99,10229,27,10256,92,10308,99,10337,51,10364,98,10391,36,10417,90,10458,78,10483,35,10499,99,10537,99,10579,99,10603,24,10643,99,10685,99,10723,24,10752,87,10795,88,10822,38,10860,76,10899,91,10953,99,10979,65,11004,68,11073,97,11114,99,11168,99,11193,40,11221,99,11287,99,11315,61,11354,99,11395,99,11421,97,11447,97,11502,99,11530,97,11568,79,11597,92,11635,73,11675,99,11714,95,11741,91,11768,93,11823,89,11849,89,11876,99,11917,92,11939,24,11958,78,11994,99,12023,99,12062,91,12104,99,12131,99,12171,89,12192,30,12211,72,12239,52,12265,32,12318,99,12346,99,12372,38,12400,88,12457,90,12480,31,12533,99,12560,99,12587,59,12612,77,12679,95,12715,26,12746,99,12773,32,12800,26,12825,80,12893,99,12930,80,12958,80,12986,26,13020,39,13064,99,13117,44,13184,43,13202,92,13227,54,13256,99,13298,27,13324,99,13363,99,13390,99,13430,79,13457,99,13481,30,13496,93,13550,67,13590,38,13614,29,13644,99,13671,40,13698,84,13725,44,13751,99,13790,99,13818,99,13859,99,13899,47,13962,99,13979,75,14006,95,14059,99,14086,41,14125,99,14152,32,14176,95,14218,99,14247,99,14287,99,14315,99,14353,99,14408,57,14461,33,14501,99,14555,99,14582,33,14607,99,14649,94,14676,99,14697,26,14715,37,14743,62,14770,83,15108,50,15131,81,15151,29,15212,83,15266,78,15358,63,15386,49,15412,99,15478,77,15531,42,15585,35,15625,88,15693,56,15748,64,15787,67,15814,35,15840,99,15908,79,15960,57,16001,60,16028,99,16069,99,16123,68,16177,40,16229,32,16244,27,16268,99,16304,24,16337,49,16390,85,16431,85,16458,52,16496,77,16523,78,16563,70,16593,96,16712,78,16752,83,16779,76,16805,90,16883,34,16924,77,16966,69,16994,70,17021,94,17140,84,17190,41,17219,54,17247,72,17274,78,17302,79,17322,26,17352,97,17407,38,17464,41,17488,86,17528,73,17553,99,17580,36,17604,75,17646,91,17673,97,17714,95,17742,89,17781,85,17836,34,17892,26,17930,93,17957,25,17983,86,18010,31,18036,80,18077,75,18104,88,18143,88,18180,79,18236,92,18261,45,18317,79,18345,82,18370,58,18397,90,18438,32,18463,76,18504,95,18534,99,18573,99,18600,99,18640,76,18694,35,18747,39,18775,67,18800,31,18828,95,18867,30,18891,67,18959,42,18988,80,19015,92,19042,82,19069,99,19110,99,19149,99,19214,99,19258,88,19309,92,19334,42,19365,98,19387,26,19428,98,19471,99,19524,99,19550,51,19579,99,19616,23,19644,97,19685,99,19737,87,19764,42,19792,87,19831,27,19858,99,19886,94,19926,99,19965,96,20007,99,20031,29,20072,99,20115,99,20153,32,20178,79,20220,82,20274,99,20301,38,20328,99,20382,88,20407,48,20434,94,20502,99,20545,99,20596,87,20624,39,20649,99,20715,86,20730,26,20782,99,20824,99,20851,91,20891,99,20932,99,20959,87,20985,99,21039,90,21064,99,21090,97,21131,94,21170,89,21212,67,21237,90,21279,80,21321,99,21360,86,21386,94,21402,34,21426,99,21467,89,21491,84,21532,99,21574,99,21616,96,21639,64,21668,99,21692,31,21749,86,21776,80,21802,35,21825,68,21883,97,21907,37,21962,99,21988,79,22016,45,22045,94,22097,84,22124,90,22149,35,22178,82,22204,32,22230,99,22258,93,22283,35,22323,84,22349,44,22390,46,22418,98,22443,76,22471,54,22496,99,22523,96,22550,32,22578,93,22617,29,22644,85,22713,72,22741,99,22765,43,22803,92,22829,29,22857,99,22899,94,22926,99,22958,36,22979,36,23018,95,23046,33,23072,85,23140,93,23168,86,23195,36,23224,99,23260,31,23286,93,23315,81,23355,99,23394,84,23420,81,23462,57,23499,66,23528,62,23569,33,23609,85,23637,62,23662,26,23690,49,23714,90,23743,83,23783,99,23835,35,23892,93,23917,96,23958,99,23984,41,24000,80,24024,40,24049,57,24077,48,24116,99,24145,90,24170,38,24209,87,24262,29,24304,95,24344,80,24372,31,24425,82,24453,99,24480,28,24520,97,24558,82,24586,35,24616,24,24638,68,24666,88,24693,45,24734,89,24772,89,24801,46,24828,37,24855,80,24893,83,24923,93,24963,99,25003,98,25041,42,25069,99,25095,83,25121,41,25149,88,25190,27,25216,99,25244,99,25283,95,25323,99,25364,99,25405,43,25430,78,25458,97,25497,74,25524,69,25551,46,25590,99,25618,37,25644,93,25671,99,25711,99,25733,27,25751,39,25777,99,25818,53,25859,85,25897,78,26779,24,26931,24,26971,31,27144,30,27185,35,27292,36,27359,35,27402,48,27539,28,27560,91,27586,47,27640,99,27680,83,27720,83,27744,78,27784,87,27826,91,27893,96,27936,64,27963,95,28002,90,28045,96,28099,99,28123,36,28150,84,28189,96,28215,87,28257,94,28310,75,28334,43,28364,82,28404,83,28431,87,28469,99,28497,99,28523,94,28548,35,28579,83,28618,98,28643,86,28686,99,28721,23,28751,99,28765,30,28792,83,28819,99,28858,81,28899,99,28951,84,28967,32,29006,83,29035,26,29058,92,29085,35,29112,99,29139,29,29163,52,29194,90,29234,33,29262,75,29288,40,29315,33,29354,99,29407,71,29449,23,29475,63,29502,99,29541,95,29571,29,29608,89,29651,88,29678,99,29716,93,29745,99,29784,99,29836,61,29916,99,29942,48,29969,98,29998,40,30037,81,30078,99,30105,99,30145,98,30171,40,30196,36,30223,43,30262,62,30305,98,30331,40,30356,99,30397,85,30427,99,30466,99,30520,99,30546,35,30571,85,30602,99,30626,81,30653,96,30694,61,30735,99,30762,46,30786,96,30828,99,30855,99,30895,99,30933,99,30958,99,31001,99,31028,28,31051,45]);
  const voice04="00000000000000000000000000000000000000000000000000000BC9BAAA9998989CBBAA99999887B818933A31ECBB428BBC8898BA8A8AA98BAAA889BAAA8A8B88A87ABAA899999ADB978BBB99AB9B99AAABCBBBAA99AAACCBBBAA99A98A24A40D415920D527ECBB88BA98ABA8989A99878C9BA99A988A88B9A9AA9BA7AC99989AA8ABA9888JC99AABBBAAAAAGCDBBABBBA9AFW98YB6TK6BEDCB76HEBB98AABBAJAAA98ACAA889KCA8A79jOBCC9BDCBLHECA9BDB9NA9BD8BCA9SB9BEA7HDCFBABDBAKCA9AAAAA9999fR9AY86hB5OH59b85MEFE9BAAB7FBBBFDHMEEJHBEHFEEADHCBCIC8LEDACDDDCDBCBBDB9BEBHFCCEGAiURUTORPRQQRRybUVUWUTQRWURPYUUbQSYNMMUabwPOTbVRNMMSPWWVOYeUQTSSVMNSyaTQSUNMTXeSOROUcSVPYJLUVbhdSLSTYaYYVXSSUVVRTQQRPPORSwYQVUTRPPNYMPSTTThPTRQNNTVWzQQQYVUNOOYRTSTPOrRNVUVTMNQuSQUURRPRRcRNTRQPPPSYPPRVUanVWXRSZYZWrYTcRUSVSMOOPNRPZhVVTVVSQRPXQROUUdWSPOLMKcZlVPOYZVQLQVRXSTRPrTWSWWaOMRxXXYQORRTUWWUSWUTgUNXIDRUTUqPBgUMOXQTYQTQQUTSQQQRRPQMWmTTVVSTSSSfRPXUVcRSSLMKPdalVMLjRTQLLVTXYULMnXOQXWWQORwjYaYXUNQWQRMLVRTSRPTbZWUTTtWUdaTQqTUxUNTKKLMMMLJKJIIGmVPNNJKKGBBA3DA3662AHCBTPSQa9ANbUJ88RYRUONLILG8635JNMbXMIMQLKIIJMMLcYYYYQPXJJSOLwRHLQKKQOQSONGKPPQQOPJJKLLHwVLMLIIJGCED3E9B772CM63TUTSfF9WZWN97NaUUQKFJK4I633L62moUKMRNJ55GG5ARKPOJLNJEETD4raINUQOWTOScRMMMNPNQMNLLIEFxYNLLPQRKCHD7R723ODCM65LSTOuF6aWRNHAHVQTOPIFJ9BN4BOPQPwTLNPKLZTSTVQRfXQUTGSaRPURtVHJTOJMMSRRRNPNNNOPLKJIHJMYcGIHKIJB97G4AE32O52TA3MTSXsJ9IWYSG85hSPRPHFP99N669I63_VSMNMNMFIRKDRRNPONIRJGQLDQmVUOJJOTPPcQSPB975542111000a2223122102204PONLIJK637LMJG2112CNL8211DRRNNOLE920007GTQIIJC233210FNMMMGBLIKIKORqYNPQMKOOLLLHWOSUUUUQLJKIHdfcObVUVOC9I54SFBRQIBE54SQQbVC5WWRG66BcaUO99OA6H533E44tdQOQB9RHGO5EPdUPZSOODC8TTRqE8NIFGDBFUGDLFFIGBBPHGGHHHvWJIJIJJE8J86RPTYWDKN44ReUcgD7PTcWOAHaZTUTSXMIQKECKC9cnVRSTDB67KIKAVbXeSQPPLINUZuMGISNNNOLWOKTRWTPKRUOMIIEH_eXYYXVYQNOG5RIEDcGDT857IJEfGAKSPM8AHPWVNGDZB8BTEDFA6KmhfWEBOND3XB7hjmicUOUPQRXZanUHfRPVYcghWbYadZdcWVXYYVTVTRPOOMWWYUURVWTSbPUPOMSLIHlJECEECDBBHBBDBBBA7FRSMLHKkdUUOQQKUVhSMLaTSVXTVYXYUYRenhkYSWTTXbTUcbYUUWYUQUPTQPNPOLNQWZRQRTVQRPVRLLMLLLJKKmLILKIHHHHGEEEECDCIYqbWdcTOdURQWSlmbeWQR_qltmnXeRWQQLfidedajafWLKJOSNONNQOMLMONMgMPORRQPNMJLJLTORfQORKIIWSVyQMLRPMKKKNOQLLKJlLLjinhZZi_wqgXSQYXibTOWVQTVQPXONasoriHTkoo-_ksqpqmeYTSSNMMJNNKpTRPQQOPNLMOMTPPRWONLKJMVUTzTLKMTRJLNVORPPOOhNOyifjQSPswfjVSerqdXNOXaonldUeVWjqcoNNbxdVLKP_jhhymuovmnfkeVeX_jgmjcffZagYZQTNQeQOTKKIMUXhVJIQOOLIJZPQSQPHwarjho_VOV_ppvYQgziTcTNmpwq_cYhRPSSSYiMOQfkoli_jqpsjjgYTPONMQNMNjRPSOPOPPPQMMQSSdNOOPJHPUUfcOOdSRLKKQNPSONIwTYdkrtjVVr_jxbRfdbpiXPdaUdURRhRLPORQlicchokimZUVQUPRRTSVRUecRY___sgVUYZTQWOSr__-rWXcYbapqo_fbqoeshnszxwuqv-wrosabXQShhVZiXYWVUWURRXZYkbXYknrlwa_drmfRVWijZibRYbgTQVaVTVVTQzswvdYkohecrcNRPmRLMbghQOUehhggZZbjaeefQPOQRPOXirlldkT_poVVYlblobSThZVhWRrfjlZlc_wilbcfsWPlbSXZQUcTUVOPSKOT_os_gXVgSUZXZg_-__iXVTVYlsx__zznbSWTXXQSQMSmVTRPVPTLNRmyZhhilcWNWSUVbjwqpkZhgbVUstZWgVZumielXSbXRQPQekWWSRWtngbXVUVZnbabXVWcaUThhqznwT_hiQaVXahUbgXQNONVORcjksasewxoTSRYfct_zzfXZghhjmhfXejnqnhZhgyghwkSPWSWWWTRQPRTWR_sgaYdo_wxrgaprujXT_lsr_fTWqdYYPMWieUVMPwcffsLIXONOLIpyptytsmlYgYiiifpjWQTOQRJLi_knrYedbUXePPeUTVWXVVRQSSTg_dWdXbdu__vlVttwkqptjnqbZQh_pfcPPRibQQNMlkrbfWSRVVVQSXyssnvwXedcVaWYgrxwpkoldYSUt_ptopiqunpwmkVQUZWYTTORRPPTlaUUTSQrjWSTRtovyraUPURch__bUddbPiXUVVWWRLPTSQWiQVScZuofrijXYSVWUUjqkmgXddehficV-aXVTXeihltnYccSQPNQlnqnrkVoYUmTWVqff_XTQOSXVOm_ru_pp__tokVcefidpeRWPOOQNolwsTRe_ogeUXipk_wsklbPYTaRvnfoej_cbxmllrniukbbWTXXWSQSSQONNtWTQUTRSORdRQVOKUTJVJKIUKHHyhTbVTRTOSOUROcZaVmSOcXbROQTpbZXVSQLNNXOKQINYRMWYXTNNRzSPNVVUVTWXdRWLUTTVQSMRQNQUrUURQOOQOQfQRTIMbLHSQIHWJILrZVeVTUPQUTSUVWaVbRPVTQNNPcjZVXVPLFLNSRNQRNORQTXSWTMTwXRipXU_UXvbKNOKMNMMLLMMMKJ_fUURURSLNNOPOVKKkIHPJNORPQ_kTSUYVPVYOTUZTTmdSPbSXPTUpYWXYVOMPRVQNLWRTTQWUXSSQMTekUXUNRPSXaWQVTRYWVUORORQMNveXURSPKJLRTLPWTTledcRUXMUVsZSeZaaPPTYLOQcWXsXTZVSRLVT_WWUXXRONPLLKUMTTiaXqMQtfXclTSqUWYbWVRS_nKD88765433224BE97864322227KOQTOMDAKIFEJJJHFFEIHDCCC8KKJIFDEDBCCDCEJNLAH719AB5410DQNOMJKHEBJMrrYSRVMMOOHGGHSWYYXaRMIHNEDGqZSTXORVVFPCBV9CH93ES73YXNjcA7ZSRS64JTVSTB9O98S74EL65_ZSROJIPHDJJ7YZTOTLQOHKXZXbPBDUVPJBCFRCBPWQPPNPPLKPLIkvgkehfghYalJ9UnijiLJcN6XaSVlOBPmieO8FUVsqggleSScJHQHIjqssximiOCKVKAnxa_VTXbVdjrk_TBZjaZhkjsXbaTUSVSVUTRQQQK_jgdfZgZQRNSABcWLKJKVMLNSTQrJERRMW88HPLQXOJSNOVbaYZPCTympmTGfYYUZGLveduadbbddmRWxcedoTSWZefhgedgfhighghnhmkmlfgegifildYiihVYjXaRdYTQVZYWSWSOOJKFEHILEEBAFKcgggZdOlfhfeVQcjkXPL_rjprcWnokllhlocleWXYpjyrkpljjloqpnlmemneieieheloppiqqvldomkimoicbZRPMPPMKMLKKIHGILNLJKncjhfMhkggcLJhecUJKOrhmcjgbTOQOPPQqYWUddVOTTNJVJSQOSQNNJLLKL_WPQQPLKLNMVMKSQQaNNNIHKZYUyMIOTQLIKNMPQPNJfaRWcTZSTW_u_ZueRV_ujnbTZNXkYQSNRQqnpwhVWsmkplhwntosZTRQSRMOMNONgjPRRQOONNWLHLQSPTMLNKFNKNPsTLQaXRPHMZQQURLOkSOZjkmbVh_nfsmpTSludhcdeorWUYcfXars_cLnxmsaMf_nosnrq_uxuhffijltkiihinkhRXZNXOLPXMONIHKXVUqMMKWPMJIULRQRMINiRclogcONO_gZSWaejqmjkUnlrqyeScUWTchbuQKRfrnrs-_ytwkdaUMQMMQNMNPlTORSRLLMKXKJTRPXPNLNJIQWXqXKLSQLKLHVPTQPLN_QLbnssijb_hiqmjeztkoYUgnRVpXTUQZYPOR_igkpihfZUYZZSTTVUURXMaXNPx_viRTTfaSTbQTy_-_oadXXWikvx_Wclfi_opstuwtws-tklswaVXRemedjaXYaaXWSQdbchYVceljnkh_hmxsVQlcgeehNSWTgTXaZYUSQN_vnrhUhrcapUMRQSkUPYqdkTNPWzffaXYiXicdmXWTVWSRbfuzf-Wa_lhWXUldenqaUUXVkbclkimpkkjplkhhfzVRalVXVOaVVVWNRULQQwzuujkebQXXUTq____lYSUVWlw___ytwcVkOUbTURRSRaURTXaQMLL_degfchWXTUVUYnlynpiYfcfbRW_ikodQilkbdlYVVVTQRepTUYYXsohdXWXZggdgjXWXUgQYiirxtvZr_gYZVRcedclZTQSTOMNmez_epZm_rVVTXmcp___rcadefnmkonkoc_gp_glnpesrYWZYZUVWWSYfeUadxtmgdlw__u_cfsrynZUnompogSkmTTXRRedPMKLXsnlkkcgdWXTQR_wswqxrzpgaaYohmpnhXWNQRLMb_lkondohZYXURYXWZWUaOXWZTZcxgYdcdeuw-seUjnrru_nfoojSPf_hjaRRTlYTOLUemollfcZgddhY-qlnjsujZgWdYhdjgylmdgpePPW__rz__rwtj_khWTXWTYTTSWVTSVvbZXVRRpZWcRT_--xqTWXQThourpaghlXiWZZVVSZYZZUPRWTQTWXsppswx-wscZUTeZTUWXVi_nqrvixoaaWfcoZYffdddhbbbZVYbcUbXncebhgf_hiooidejjghjnlkqikcZckqtw_vs_x___uuzxu-wzs_w__z_yzu___w___-_q__ww_xxz-ts_vpnWVUSQTUVOdVPPSVSNSRSZWUpVRYXWSOOTQXZYWTZrWUVZYdVXZ_YYUVWWWRRkWUbQRVaXSWOSYVRoqWSWcbZWaYbecaccuggbbdiaWV_caSaXZZWXVXaaWSPYVSTRXVTQSwbbZYYXRRPUOWVQQRqTRMUZdSVZ_aVURSRWWaSfTUVcalYYaTZcSUV_fabaXZSVZWWbYZaleVQfdaXWWsjWUXSTtbSjoZTZSXaXWUdXSSSU_WSVSSWYXVjWaXXaXeZbVeXYLSS_WTaOSUVXaahbXSaZbdadbVVTUSwXXXSQSaWUqcdjbabaUVhddWQTYnZYWPSecVXoRUbSbaWRZZcebOQawaZZdXUYafnbbaVaeSWYVXfUTYUhcWSVX_VRaXVYeRTTaZlfUtbXccfXUTZbpRWWWWYQTWTTTrXRWPSXfRUnRUxdWwcNXLVUWVSbYcaaWWfkVUWUTQQVdWYXONRQWWWSUVTbbggXZaWfYYTZeVWQYWXWaaSaakkkucYWYcZXdcaYZYTWeRcfYUYXacY_eeaTYcbYQgUTVPTbcSRPQPUSNVpXWWXWQTTOcRVTTRVaSeSSVSVTPtTTUVUXdQWuTOdWYYZZwVYXSZSaaYZYQQ-VgZdVXPVUUPaRsWWZPSlcYZdUPlYU_XSbVabaaZZRRXYZc-XRXXRZUTVWSXZbcczWdRONdUdfxTUcQQbZXXgYXYYediZYUQPZYX_gSQYTRSQYWUVZgddejXZWRPZXbveWUZRUXYUcYVXXUSWXRURRTYYX_VSXSRVXWZTTZVXcUlXXVVTZTTS_XQaTZ_dZYbbbiSZcadb_ZU_iabTRPbVYeXVqecXbWYeTQlhcdVROnbdamYWUQPxbQSTPSUWPUNRPPSQPSO6312C710000SMRSLJGJKLFKMOKCCEFEFIFBDF95710012211001BHEDCFFCEE2018OMFE9011AED8775111011BE8AF66400012233200IRUL121BI97016AQTMLKLKJ4KKLJCEGFFGHGB9B92100232211000HGIJKKIG32001UVPNE31000875664246668A8558976666653268MRROVTJACLD933FTVRTONMKKCMROIFEFGGKQPJIJED9866788765434AKKLJEEHHIG325NRRHA2111FKHDC72211EFMH9HG88A31125553207POPQO58CGKI44IUXZSMNNOPMCSTQHCEFHEXPIDFD5A22233532184RKNRMSRIJKLIJSQeeQKRLJJJVNSqRLLNPQOPQLMRhRTXZbYVWXcUbq_kohfgsnYfccq____-hkkfp_____eoilmhbgbYTUVVYSYVWTabNRi__edglliPORTSccbbVRQUttuo_j_nefejlwsvtpvtwtxuidYXTZeWc_-pmgebuzzZYaikwureiamhdn_-_vyswstrxoon_l_nyolWkfggZd_sqspxrmjcpiakxfjoqawts-ytt_lmgfZYUUYTRPjUcTcRWSTRTMQZ_fiYZXjfbXSVWms___z___rru___ylmdkrgZXgVbVRaVddphaaaea_yhfrscjWcdiolhaYVUbapv_ugV_prrkaYdstlrldisbYTSaqyzkijxeyzvdbrqifpfWaZZYXakhyx_xcocthfYemsYraayTZVaUWstz_jZegabeeop_uz_rgpsbhSVY_wk_ymp_lqugkckisxjpnXghecgggZigb_pZYbaWVUTVkSROMMoNJUMGGOIJpWWUYVYRRQWOSOcYX_cThVYZQTV_dYVUUUMMNZRMcOVQYcQeTQSPTjtWXbPQOXXcSfRlZgdgjogffgdZjjbbcaVYZXYoWTWLMYNKMOHMMII_aVabWWSSYUOOSodbtcQQbYaRUY_gXgUaURUaVPQUTOOcYWofWSVTblVRzaTlmWlZQPRVLXknXZWVONSvhadeafehgqZaXUQQnbLISJOPHJnpUVdWWQPZUbPRVUZeUQSWVaORVxnVbbVYKLOTNPPgZUpWQXRTTSOVlPSURRbXTbNQO_QLSSQRUPOOPSP-lgllbcXZbfVXZTNL_ZScSWaUaemXRQVfcUVXgYYWTanWWUdaXYPT_mYUTTMQMPWWQTaXapONQOTeSSSpSVsYTdmUdubbhchijikhgeVEFCDC85667444443322221111111000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";
  function attack04(t){
    let lo=0,hi=hits04.length/2;
    while(lo<hi){
      const m=(lo+hi)>>1;
      if(hits04[m*2]<=100*t)lo=m+1;else hi=m;
    }
    if(!lo)return 0;
    const i=2*lo-2,age=t-hits04[i]*.01;
    return hits04[i+1]*.01*ramp(age,0,.025)*Math.exp(-8.8*Math.max(0,age-.025));
  }
  function scoreTank(u,t,s,aspect,mobile){
    const win=(a,b,c,d)=>phrase(t,a,b,c,d);
    const soft=s.reduced? .24:1;
    const quiet=win(259,259.94,275.32,276.72);
    const deep=win(119,122.32,131,146)+win(203.529,210.446,254,260);
    const crest=win(275.48,276.93,305,311.3);
    const crowd=win(154,162,185,191);
    const rush=win(206.706,210.428,253,259.8);
    const song=.38*sampleTrack(melody,t,0)+.62*sampleTrack(voice04,t*25/8,0);
    const rushBeat=win(210.18,210.55,211.039,213.063)+win(217.659,217.929,218.245,219.147)
      +win(225.5,226.02,226.5,230.126)+win(243.374,244.58,245.2,247)+win(249.1,249.64,250.5,253);
    const swell=win(10.43,10.81,11,12.88)+win(19.18,19.65,20,22)
      +win(275.48,276.82,277,280)+win(285.06,285.48,285.95,289);
    const high=sampleTrack(silverAttack,t,0),mid=sampleTrack(silverBody,t,0);
    const beat=attack04(t);
    u.uAccent.value.set(high*soft,mid*soft,beat*soft,win(219.134,222.6,224.7,231.462)*soft);
    u.uScore.value.set(t,quiet,deep,crest);
    u.uSong.value.set(soft,song*soft,rushBeat*soft,swell*soft);
    u.uShoal.value.set(crowd,rush,win(175.58,176.4,184.5,189),win(157.1,158,163,170));
    u.uSwimDrive.value=current(s.reduced ? t : u.uTime.value,s.reduced);
    const hush=win(218.204,218.885,220.02,220.28)*soft;
    u.uWaveAmp.value=(1-.78*hush)*(s.waveAmp+.17*beat*soft+.23*deep+.48*crest+.34*swell*soft)*(1-.79*quiet);
    u.uFishCount.value=Math.min(5,s.fishCount+.95*crowd+rush)*ramp(t,94,114)*(1-.95*quiet)*(1-ramp(t,280,288));
    u.uAscend.value=clamp(s.ascend+.27*crest);
    u.uRipple.value=clamp(s.ripple+.32*crest*soft)*(1-.92*quiet);
    u.uPulse.value=.5*lerp(s.pulse,beat,.78*soft)*(1-.93*quiet);
    u.uWaveEnergy.value=s.waveEnergy*(1-.94*quiet);
    const first=t<146, start=first?96.42:190.9;
    const fall=win(start-.15,start+.35,start+20,start+26);
    const gather=win(250,252.45,275.5,276.76);
    const bait=win(281,281.5,285,286.4);
    const join=.28*ramp(t,259.93,264.11)+.35*ramp(t,264.11,268.23)+.37*ramp(t,268.23,272.67);
    const span=Math.min(.57,aspect*.76);
    const cx=aspect<1 ? .129*aspect*win(248,252,275.5,277.4):Math.min(.15*aspect,.29);
    u.uDream.value.set(cx,span*(1-.20*gather),join,gather);
    // Frame a circle in height units. The back wall overscans by 3%.
    const portrait=mobile && aspect<1;
    const naturalRadius=portrait ? Math.min(.553*aspect,.36) : Math.min(.319,.47*aspect,.48*aspect-cx);
    const phone=window.__hueCinemaFX.portraitFrame();
    const radius04=lerp(naturalRadius,Math.min(naturalRadius,aspect*.393),phone.solo);
    const center04=portrait ? 0 : cx;
    u.uFrame04.value.set(center04,radius04,portrait?1:0,hush);
    for(let i=0;i<15;i++){
      const id=(i*7)%15, col=i%5, row=Math.floor(i/5);
      const seed=((i+1)*.618034)%1;
      const x=(col-2)*.19-.082,y=(row-1)*.132;
      const phase=i*2.4+t*.85;
      // Dream fragments settle in song time, independent of frame rate and water displacement.
      if(t<240){
        if(!fall || id>=12){
          u.uPieces.value[i].set(0,0,0,0);
          u.uFlake.value[i]=0;
          continue;
        }
        const key=(id*.41421356+.23)%1;
        const age=t-start-id*(first ? .79 : .71);
        const life=11.4+4.4*key;
        const k=clamp(age/life);
        const visibility=phrase(age,0,.92,life-2.55,life);
        const sway=age*(.42+.19*seed)+6.283*key;
        const nudge=first ? .095*phrase(t,99.2,100.7,101.2,104)*Math.exp(-10*(seed-.42)*(seed-.42)) : 0;
        const drift=(nudge+.123*Math.sin(sway)+.054*Math.sin(.27*age+i))*soft;
        const fan=.45+.55*ramp(k,0,.72);
        const reach=radius04;
        const origin=portrait ? center04 : cx;
        const x0=(seed-.5)*(first ? 1.22 : 1.39)*fan;
        const lane=first ? -.07+.16*Math.sin(4.4*k) : .18-.29*ramp(k,.07,.72);
        const y0=.548-1.24*(k-.043*(1-Math.exp(-k*23)));
        const roll=(key-.5)*2.48+soft*(.39*Math.sin(sway+.55)+.135*Math.sin(.31*age+id));
        const width=(first ? .285 : .323)*(.72+.51*seed);
        u.uPieces.value[i].set(origin+reach*(x0+lane+drift),.143+y0*(portrait ? radius04 : .319),
          roll,width);
        u.uFlake.value[i]=visibility;
        continue;
      }
      // The last offering drifts in screen space, independent of the water normal.
      if(t>=277){
        const age=t-281.07-id*.077;
        const k=clamp(age/(3.91+.43*seed));
        const drift=soft*(.056*Math.sin(.84*age+id)+.018*Math.sin(.52*age+2*i));
        const lane=Math.min(.44,.36*aspect);
        const roll=(seed-.5)*2.28+soft*(.25*Math.sin(.73*age+i)+.092*age*(seed-.5));
        u.uPieces.value[i].set(cx+lane*((seed-.5)*1.78+drift),
          .49-.706*k*(.78+.22*k),roll,.48+.22*seed);
        u.uFlake.value[i]=bait*phrase(age,0,.32,3.49,4.31);
        continue;
      }
      const progress=(t-start-id*(first? .62:.44))/(10+seed*6);
      const sink=(t-281.07-id*.086)/3.9;
      const travel=bait?sink:progress;
      const cue=[259.93,264.11,268.23][Math.abs(col-2)];
      const j=gather ? 1-win(251.5+seed*1.9,258.85,cue+.22*row,cue+4.01):0;
      const side=(gather||bait)?Math.min(.52,aspect*(gather ? .325:.40)):Math.min(.47*aspect,.436,.48*aspect-cx)*.58;
      const px=cx+(first||gather||bait ? 0 : .43*side)+side*(first||gather||bait ? 1 : .64)*((seed-.5)*1.62+.2*Math.sin(phase*.63));
      const py=(gather?-.089+.35*seed+.021*Math.cos(phase) : bait ? .51-.69*travel : .416-.539*travel);
      const gain=gather||(bait||fall)*ramp(travel,0,.12)*(1-ramp(travel,.79,1));
      const fold=(1-j)*soft;
      const size=lerp((first? .4:.66)*(.69+.6*seed),1,j);
      u.uPieces.value[i].set(lerp(px,cx+x*u.uDream.value.y,j),lerp(portrait && !gather && !bait ? .143+(py-.143)*radius04/.319 : py,.167+y*u.uDream.value.y,j),
        fold*(phase+2*seed- Math.round((i*2.4+264*.85)/6.283)*6.283),gain*size);
    }
    stage04(u,t,aspect,cx,span,soft);
  }

  let latest = cueState(0, 0, false);
  const sharkPasses = [
    {start:112,end:139,accent:122.32,shadow:true,width:.44,power:.32},
    {start:154,end:185,accent:162.98,width:.56,power:.56,jaw:.85},
    {start:188,end:256,accent:210.446,width:.67,power:.75,jaw:1}
  ];
  const FISH_PALETTE_GLSL = `
    vec3 fishShadowColor(float warmth) {
      return mix(vec3(.52, .63, .76), vec3(.60, .67, .77), warmth * .4);
    }
  `;
  const SHARK_SHADOW_GLSL = `
    float sweptFin(vec2 p,vec2 root,vec2 tip,float halfWidth,float camber){
      float h=(p.y-root.y)/(tip.y-root.y);
      float v=clamp(h,0.,1.);
      float arc=v*(1.-v);
      float mid=mix(root.x,tip.x,v)+camber*arc;
      float w=halfWidth*(1.-v)*(.99-.27*v);
      return max((abs(p.x-mid)-w)*.78,max(-h,h-1.)*abs(tip.y-root.y));
    }
    float gate(float t,float a,float b,float c,float d);
    vec3 sharkShadow(vec2 local, float phase, float sway, float heading, float blur, float jaw) {
      // Only the broadside profile mirrors. Keep the head-on shadow fixed in screen space.
      vec2 q = vec2(local.x * (heading < 0.0 ? -1.0 : 1.0), local.y);
      // Propagate the leading turn down the spine with a delayed tail stroke.
      float spineLag=1.-smoothstep(-1.08,.58,q.x);
      float bank=1.-smoothstep(.22,.91,abs(heading));
      float arc=sin(.46*phase-2.9*spineLag);
      q.y-=sway*((.21+.56*bank)*arc*(.22+.78*spineLag)
        +sin(phase-4.45*spineLag)*spineLag*spineLag);
      q.x+=.52*sway*bank*spineLag*arc;

      float nose=smoothstep(.40,.95,q.x);
      float snout=(length((q-vec2(.531,.018-.048*nose))/vec2(.405,.194-.052*nose))-1.)*.163;
      float trunk=(length((q-vec2(.20,.017))/vec2(.586,.256))-1.)*.256;
      float neck=sdSegment(q,vec2(.20,.019),vec2(-.742,.018))
        -mix(.041,.218,smoothstep(-.78,.24,q.x));
      float body=smin(smin(snout,trunk,.070),neck,.065);
      float dorsal=sweptFin(q,vec2(.015,.168),vec2(-.206,.596),.242,-.13);
      float pectoral=sweptFin(q,vec2(.286,-.117),vec2(-.235,-.485),.204,.082);
      float tailUpper=sweptFin(q,vec2(-.738,.003),vec2(-1.071,.488),.112,.148);
      float tailLower=sweptFin(q,vec2(-.738,.037),vec2(-.99,-.347),.108,.122);
      float outline=smin(smin(body,dorsal,.031),pectoral,.037);
      outline=smin(outline,min(tailUpper,tailLower),.048);
      outline=min(outline,sweptFin(q,vec2(-.512,.056),vec2(-.616,.166),.083,-.03));
      outline=min(outline,sweptFin(q,vec2(-.317,-.073),vec2(-.473,-.177),.095,.021));

      float teeth = 0.0;
      float cavity = 0.0;
      if (jaw > .001) {
        vec2 hinge = vec2(.49, -.127);
        float angle = .365 * jaw;
        float c = cos(angle), s = sin(angle);
        vec2 relative = q - hinge;
        vec2 jawPoint = hinge + vec2(c * relative.x - s * relative.y, s * relative.x + c * relative.y);
        float lip = smoothstep(.49, .92, q.x);
        float upperLip = mix(-.121,-.079,lip)+.043*sin(lip*3.14159);
        float taper = smoothstep(.48, .88, jawPoint.x);
        float lowerLip = mix(-.121,-.083,taper)-.013*sin(3.14159*taper);
        float jawRear = sdSegment(jawPoint, vec2(.425,-.127),vec2(.66,-.144))-.103;
        float jawTip = sdSegment(jawPoint, vec2(.65, -.153), vec2(.81, -.106))
          - mix(.087, .024, smoothstep(.622,.814,jawPoint.x));
        float openOutline = smin(outline, smin(jawRear, jawTip, .042), .035);
        float opening = -smin(q.x-.491,smin(upperLip-q.y,jawPoint.y-lowerLip,.044*jaw),.032*jaw);
        outline = mix(outline, max(openOutline, -opening), smoothstep(0.0, .24, jaw));
        float inside=1.-smoothstep(-.013,.017,opening);
        float edge=exp(-27.*abs(opening));
        float throat=1.-smoothstep(.495,.83,q.x);
        float detail=smoothstep(.14,.88,uSharkStyle.z);
        cavity=inside*jaw*detail*(.9*edge+.10)*throat;
        // Two staggered rows fade into the throat as the jaws close.
        vec2 row=vec2((q.x-.535)*15.,(jawPoint.x-.557)*16.5);
        vec2 along=vec2(upperLip-q.y,jawPoint.y-lowerLip);
        vec2 lengths=(.83+.17*sin(floor(row)*2.71))*vec2(.041,.0266)*jaw;
        vec2 cell=abs(fract(row+along*vec2(1.8,-1.1))-.5);
        vec2 tooth=max(max(-along,along-lengths),.06*cell-.015*(1.-along/max(lengths,vec2(.001))));
        vec2 mask=1.-smoothstep(vec2(-.013),vec2(.016),tooth);
        teeth=inside*jaw*detail*max(mask.x*gate(q.x,.555,.591,.856,.875),
          .72*mask.y*gate(jawPoint.x,.575,.6,.781,.809));
      }

      // At the turn the two broadside silhouettes meet in a rounded front view.
      float front = (length(local / vec2(.65, .27)) - 1.0) * .27;
      front = smin(front, sweptFin(local,vec2(0.,.18),vec2(0.,.535),.091,0.),.04);
      front=min(front,sweptFin(vec2(-abs(local.x),local.y),vec2(-.38,-.075),vec2(-.928,-.27),.273,.04));
      float broadside = smoothstep(.08, .50, abs(heading));
      float distance = mix(front, outline, broadside);
      float focus=smoothstep(-.62,.62,q.x)*broadside;
      blur*=mix(1.24,.59,focus);
      // Preserve soft focus on the body, with a shorter penumbra at fin tips.
      float edge=max(smoothstep(.23,.39,abs(q.y)),smoothstep(.76,.94,-q.x));
      blur*=mix(1.,.55,edge*broadside);
      return vec3(1.0 - smoothstep(-blur * .90, blur, distance), teeth * broadside, cavity * broadside);
    }
  `;

  // ---------------------------------------------------------------------------
  // 共用 GLSL：極速高效流動水波焦散（零 LAG！）＋細修統一糊度魚影＋魚嘴吐泡泡＋音波互動
  // ---------------------------------------------------------------------------
  const COMMON_WATER_GLSL = /* glsl */ `
    float smin(float a, float b, float k) {
      float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
      return mix(b, a, h) - k * h * (1.0 - h);
    }

    float sdSegment(vec2 p, vec2 a, vec2 b) {
      vec2 pa = p - a, ba = b - a;
      float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
      return length(pa - ba * h);
    }

    // 單次呼叫即可同時回傳：R/G/B 三色道流動水波焦散亮度 + 水面折射梯度 (60fps 絲滑零 LAG + 鮮明音波互動！)
    void evalWaterCaustics(vec2 p, float t, float amp, float pulse, float ripple, float waveEnergy, float wavePos, out vec3 caustRGB, out vec2 waterGrad) {
      // 水平舒展、垂直加密的流動水面波紋座標；重拍時水面產生柔和上下湧動
      float beatHeave = (pulse * .021 + waveEnergy * .0195) * sin(p.x * 2.2 + t * 1.4);
      vec2 wp = vec2(p.x * 0.78, (p.y + beatHeave) * 1.85);
      float flowT = t * .73 + pulse * .073;
      float warpX = sin(wp.y * 1.65 - flowT * 0.55) * (0.28 + 0.18 * pulse);
      float warpY = cos(wp.x * 2.15 + flowT * 0.48) * (0.18 + 0.14 * pulse);
      vec2 q = wp + vec2(warpX, warpY);

      // 4 組交錯行進水波
      float ph1 = q.y * 5.2 + q.x * 1.25 - flowT * 0.95;
      float ph2 = q.y * 7.8 - q.x * 1.85 + flowT * 0.78;
      float ph3 = q.y * 11.4 + q.x * 2.60 - flowT * 1.18;
      float ph4 = q.x * 3.6 + q.y * 2.4 + flowT * 0.58;

      // 隨音波脈衝動態展開微色散張角
      float dPh = 0.22 + 0.26 * pulse + 0.18 * waveEnergy;
      float s1R = sin(ph1 - dPh), s1G = sin(ph1), s1B = sin(ph1 + dPh);
      float s2R = sin(ph2 + dPh * 0.8), s2G = sin(ph2), s2B = sin(ph2 - dPh * 0.8);
      float s3R = sin(ph3 - dPh * 0.6), s3G = sin(ph3), s3B = sin(ph3 + dPh * 0.6);
      float modW = 0.76 + 0.24 * sin(ph4);

      vec3 b1 = pow(clamp(0.5 + 0.5 * vec3(s1R, s1G, s1B), 0.0, 1.0), vec3(2.2));
      vec3 b2 = pow(clamp(0.5 + 0.5 * vec3(s2R, s2G, s2B), 0.0, 1.0), vec3(3.0));
      vec3 b3 = pow(clamp(1.0 - abs(vec3(s3R, s3G, s3B)), 0.0, 1.0), vec3(3.6));

      // 每次鼓點從上方水面往全牆面掃過的柔和光浪（讓水波明顯跟著節奏呼吸傳遞！）
      float waveBandY = 0.55 - wavePos * 0.95;
      float beatWave = exp(-abs(p.y-waveBandY+.055*cos(ph4))*9.)*waveEnergy*.23;

      // 隨高頻音訊擴散的微細圓形水波漣漪
      float rDist = length(p - vec2(0.28 * sin(t * 0.22), 0.18 * cos(t * 0.27)));
      float ring=pow(max(0.,sin(rDist*22.+ph4*.64-t*2.2)),8.)*exp(-rDist*3.1)*(.014+.11*ripple);

      caustRGB = clamp((b1 * 0.44 + b2 * 0.56 + b3 * 0.52 + (b1 * b2) * 0.45) * modW * (0.82 + 0.45 * amp + 0.35 * pulse) + vec3(beatWave + ring), 0.0, 1.6);
      waterGrad = vec2(cos(ph1) * 0.012 - cos(ph2) * 0.010, cos(ph1) * 0.016 + cos(ph2) * 0.014) * (amp + 0.35 * pulse);
    }

    // -------------------------------------------------------------------------
    // 細修版：優雅流線、統一糊度的一體成形魚影（柔和弧形胸腹鰭＋自然收窄尾柄＋飄逸扇尾）
    // -------------------------------------------------------------------------
    float unifiedFishShadow(vec2 lp, float swimPhase, float blur) {
      float tailFactor = (1.-smoothstep(-.76,.14,lp.x));
      float sway = sin(swimPhase - lp.x * 4.2) * (0.012 + 0.10 * tailFactor * tailFactor);
      vec2 q = vec2(lp.x, lp.y - sway);

      // 1) 優雅飽滿流線魚身（前圓潤、後平滑收窄至尾柄）
      float dHead = length((q - vec2( 0.22, 0.00)) / vec2(0.16, 0.115)) * 0.115 - 0.115;
      float dMid  = length((q - vec2( 0.04, 0.005)) / vec2(0.24, 0.155)) * 0.155 - 0.155;
      float dRear = sdSegment(q, vec2(-0.02, 0.0), vec2(-0.36, 0.0)) - mix(0.032, 0.128, smoothstep(-0.36, 0.0, q.x));
      float dBody = smin(smin(dHead, dMid, 0.075), dRear, 0.065);

      // 2) 流暢柔和的弧形背鰭（緊貼魚背向後舒展）
      float dDorsal = sdSegment(q, vec2(0.10, 0.12), vec2(-0.18, 0.185)) - mix(0.014, 0.046, smoothstep(-0.18, 0.08, q.x));

      // 3) 細修胸腹鰭：柔和圓潤的斜向三角薄鰭（不再像兩條細腿！）
      float finFlap = sin(swimPhase * 0.85 + 0.5) * 0.018;
      float dVentral = sdSegment(q, vec2(0.06, -0.10), vec2(-0.12, -0.175 - finFlap)) - mix(0.012, 0.036, smoothstep(-0.12, 0.06, q.x));

      // 4) 優雅雙叉飄逸扇尾（從尾柄平滑展開，與魚身完全一體）
      float tailWaveA = sin(swimPhase - 1.5) * 0.040;
      float tailWaveB = sin(swimPhase - 2.0) * 0.040;
      float dTailUpper = sdSegment(q, vec2(-0.33,  0.01), vec2(-0.72,  0.21 + tailWaveA))
                       - mix(0.026, 0.062, (1.-smoothstep(-0.70, -0.33, q.x)));
      float dTailLower = sdSegment(q, vec2(-0.33, -0.01), vec2(-0.70, -0.19 + tailWaveB))
                       - mix(0.026, 0.058, (1.-smoothstep(-0.68, -0.33, q.x)));
      float dTailWeb   = sdSegment(q, vec2(-0.34,  0.00), vec2(-0.54,  0.01 + tailWaveA * 0.5))
                       - mix(0.032, 0.076, (1.-smoothstep(-0.54, -0.34, q.x)));
      float dTail = smin(smin(dTailUpper, dTailLower, 0.055), dTailWeb, 0.048);

      float dFish = smin(dBody, dTail, 0.042);
      dFish = smin(dFish, dDorsal, 0.035);
      dFish = smin(dFish, dVentral, 0.032);

      float silhouette = 1.0 - smoothstep(-blur * 0.65, blur, dFish);
      float body = 1.0 - smoothstep(-blur * 0.45, blur, dBody);
      return mix(silhouette * 0.68, silhouette, body);
    }

    // 計算魚群淡雅水影 + 同色系柔焦上升泡泡（透過積分 swimDrive 實現絲滑的鼓點甩尾推進感！）
    vec2 fishAndBubbles(vec2 uv, float aspect, float t, float swimDrive, float fishCount, float ascend, float pulse, float ripple, vec2 waterGrad, vec3 predator) {
      vec2 p = (uv - 0.5) * vec2(aspect, 1.0) + waterGrad * 0.85;
      float fishAccum = 0.0;
      float bubbleAccum = 0.0;

      for (int i = 0; i < 5; i++) {
        float fi = float(i);
        float appear = smoothstep(fi, fi + 0.85, fishCount);
        if (appear < 0.01) continue;

        float dir = mod(fi, 2.0) < 0.5 ? 1.0 : -1.0;
        // 游動進度由時間＋累積音波推進（swimDrive）共同驅動：每次重拍絲滑往前加速滑行一段！
        float speed = 0.048 + mod(fi * 0.016, 0.028);
        float span = aspect + 0.85;
        float startOff = (fi == 0.0 ? 0.30 : fi == 1.0 ? 0.66 : fi == 2.0 ? 0.18 : fi == 3.0 ? 0.78 : 0.48);
        float progress = fract((swimDrive * speed) / span + startOff);
        float fx = dir > 0.0 ? (-span * 0.5 + progress * span) : (span * 0.5 - progress * span);

        float baseY = (fi == 0.0 ? 0.27 : fi == 1.0 ? 0.14 : fi == 2.0 ? -0.14 : fi == 3.0 ? 0.24 : -0.02);
        float fy = baseY + sin(t * (0.28 + fi * 0.06) + fi * 2.1) * 0.055 + ascend * (progress - 0.35) * 0.34;

        float depthScale = (fi == 0.0 ? 0.26 : fi == 1.0 ? 0.21 : fi == 2.0 ? 0.17 : fi == 3.0 ? 0.22 : 0.16);
        float danger=exp(-8.*abs(fx-predator.x*.5*aspect))*predator.z;
        fy+=dir*.13*danger+.046*sin(fi+2.*swimDrive)*danger;
        vec2 d = p - vec2(fx, fy);

        // 1) 前 3 尾魚從魚嘴吐出串狀上升柔焦小泡泡（顏色與魚影完全相同，高頻瞬態時明顯冒出膨脹！）
        if (i < 3) {
          vec2 mouth = vec2(fx + dir * depthScale * 0.36, fy + 0.01);
          if (abs(p.x - mouth.x) < 0.26 && p.y > mouth.y - 0.05 && p.y < mouth.y + 0.46) {
            for (int b = 0; b < 3; b++) {
              float fb = float(b);
              float age = fract(swimDrive * (0.26 + fi * 0.05) + fb * 0.33 + fi * 0.19);
              float riseY = age * (0.32 + 0.08 * pulse);
              float wobbleX = sin(age * 10.0 + fi * 2.0 + fb * 1.7) * 0.016 - dir * age * 0.045;
              vec2 bp = mouth + vec2(wobbleX, riseY);
              float br = (0.0075 + fb * 0.0028) * (0.68 + 0.55 * age) * (1.0 + 0.48 * ripple + 0.22 * pulse);
              float distB = length(p - bp);
              // 柔焦水影泡泡（與魚影同色系同糊度，高頻響起時更清楚浮現）
              float softDot = .18+.82*smoothstep(.42,.9,distB/br); softDot*=1.-smoothstep(.87,1.24,distB/br);
              float bLife = smoothstep(0.0, 0.12, age) * smoothstep(1.0, 0.38, age);
              float bOpacity = (0.08 + 0.14 * ripple + 0.07 * pulse) * bLife * appear;
              bubbleAccum = max(bubbleAccum, softDot * bOpacity);
            }
          }
        }

        // 2) 嚴格早退包圍盒
        if (abs(d.x) > depthScale * 1.25 || abs(d.y) > depthScale * 0.72) continue;

        // 修正左右游向：向右與向左皆為魚頭朝前正面游、背鰭朝上
        float dy = cos(t * (0.28 + fi * 0.06) + fi * 2.1) * 0.055 * (0.28 + fi * 0.06) + ascend * 0.12;
        float pitch = atan(dy, speed * 1.8);
        vec2 dFlip = vec2(d.x * dir, d.y);
        float c = cos(-pitch), s = sin(-pitch);
        vec2 lp = vec2(c * dFlip.x - s * dFlip.y, s * dFlip.x + c * dFlip.y) / depthScale;

        float blur = (fi == 0.0 || fi == 3.0) ? 0.056 : 0.095;
        float opacity = (fi == 0.0 ? 0.20 : fi == 1.0 ? 0.15 : fi == 2.0 ? 0.11 : fi == 3.0 ? 0.16 : 0.10);
        // 擺尾頻率直接由 swimDrive（含鼓點加速）驅動：重拍時尾巴明顯甩動加速！
        float swimPhase = swimDrive * (2.6 + fi * 0.42) + fi * 1.9;
        float sh = unifiedFishShadow(lp, swimPhase, blur);
        fishAccum = max(fishAccum, sh * opacity * appear);
      }
      return vec2(clamp(fishAccum, 0.0, 0.28), clamp(bubbleAccum, 0.0, 0.24));
    }
  `;

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（The Photons 極簡清澈日光水波焦散＋優雅長尾魚影＋微氣泡）
  // ---------------------------------------------------------------------------
  const optics04=`        float gate(float t,float a,float b,float c,float d){
          return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));
        }
        // Composite into the transparent back wall without painting the album.
        void tint(inout vec3 col,inout float a,vec3 dye,float v){
          v=clamp(v,0.,1.);
          float alpha=a*(1.-v)+v;
          col=mix(col,dye,v/max(.00001,alpha));
          a=alpha;
        }
        void pearl(inout vec3 col,inout float a,vec2 d,float r,float life){
          vec2 b=d/max(.0002,r);
          float l=length(b);
          if(l>1.25)return;
          float rim=1.-smoothstep(.0,.21,abs(l-.88));
          float pin=1.-smoothstep(.04,.23,length(b-vec2(-.4,.54)));
          float high=smoothstep(-.32,.39,b.y-b.x);
          tint(col,a,mix(vec3(.21,.49,.68),vec3(1.,1.,.98),high),life*(rim*.77+.12*max(0.,1.-l)));
          tint(col,a,vec3(1.),pin*life);
        }
        // Same swallowtail silhouette for the lead, its reflection and glass inlays.
        float random04(float n){return fract(sin(n*79.23+1.27)*456.81);}
        // A projected glass vessel. The rim, meniscus and optical thickness
        // share the same section, including during the pull-back.
        float waterY04(float x){
          return .587+.014*sin(x*7.+uTime*1.34)+.006*sin(18.*x-uTime);
        }
        void vessel(inout vec3 col,inout float a,vec2 p,float t,float cx){
          float view=gate(t,19.,22.,225.0,229.681);
          float touch=gate(t,58.,62.47,63.,67.);
          if(view<.001)return;
          float pull=smoothstep(21.,27.,t);
          float push=smoothstep(220.17,226.8,t);
          float crossing=smoothstep(222.15,226.85,t);
          vec2 hit=vec2(mix(cx+.62*uBowl.x,.055*min(uAspect,.94),push),.231);
          float zoom=1.+(.66*push+2.12*crossing)*uSong.x;
          vec2 size=vec2(uBowl.x,uFrame04.y)*zoom;
          vec2 z=(p-hit+zoom*vec2(.62*uBowl.x,.088))/size;
          float tilt=0.;
          if(t<39.){
            float dip=smoothstep(21.,31.,t);
            float lift=smoothstep(29.,36.3,t);
            vec2 travel=vec2((.54*uAspect-cx+1.14*size.x)*(1.-dip)-.12*size.x*gate(t,29.,31.,31.3,36.3),
              size.y*(.42-.79*dip+.37*lift+.041*gate(t,34.,36.,36.4,39.)));
            z-=travel/size;
            tilt=1.36*(1.-lift)-.045*gate(t,35.,36.6,37.,39.);
          }
          vec2 level=z;
          if(t<39.)z=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*level;
          if(uBowl.z>.001){
            vec2 stress=z-vec2(.62,.088/size.y);
            z+=stress*(.19*uBowl.z*exp(-5.*dot(stress,stress)));
          }
          float top=.735;
          float wall=length(z)-1.;
          float cut=1.-smoothstep(.726,.749,z.y);
          float d=wall*min(size.x,size.y);
          float rim=length(vec2(z.x/.683,(z.y-top)/.057))-1.;
          float emerge=smoothstep(35.2,36.3,t);
          float slosh=gate(t,33.7,35.5,36.,40.)*.055*sin((t-35.)*3.1)*level.x;
          float water=level.y-waterY04(level.x)-.081*(1.-emerge)-slosh;
          float fill=1.-smoothstep(-.004,.006,d);
          float lobe=pow(abs(sin(3.1*z.y+z.x+.24*sin(uTime*.42))),5.);
          float edge=exp(-82.*abs(d));
          float flash=exp(-286.*abs(d-.001));
          float meniscus=exp(-134.*abs(d+.017));
          float curl=.5+.5*sin(5.1*z.y+3.7*z.x-.59*uTime);
          tint(col,a,vec3(.11,.329,.45),view*cut*meniscus*(.08+.18*curl));
          tint(col,a,vec3(.91,.983,1.),view*cut*exp(-244.*abs(d+.024))*(.13+.56*curl*curl));
          float glint=.25+.74*lobe;
          glint+=uFrame04.z*.24*pow(abs(sin(4.2*z.x-2.3*z.y+.57*uTime)),8.);
          float alpha=view*(.41+.44*pull+.39*touch);
          vec2 delta=p-hit;
          float theta=atan(delta.y,delta.x+.000001);
          // Straight chipped edges between the existing radial fractures.
          float sector=theta*1.43239449+.036*sin(3.*theta)+.058*cos(4.*theta)-.5;
          float piece=floor(sector);
          float weight=fract(sector);
          float l=.63+.86*random04(mod(piece,9.)+13.);
          float r2=.63+.86*random04(mod(piece+1.,9.)+13.);
          float rough=(l*sin((1.-weight)*.69813)+r2*sin(weight*.69813))/.64279;
          rough+=.036*abs(fract(4.*sector)-.5);
          rough+=.086*sin(7.*theta+1.5)+.049*sin(13.*theta-.8);
          float gap=.042*smoothstep(220.17,220.34,t)+.095*smoothstep(220.84,222.7,t)+1.1*crossing*crossing;
          float lip=length(delta)*rough-gap;
          alpha*=mix(1.,smoothstep(-.002,.004,lip),smoothstep(220.17,220.29,t));
          vec3 prism=.72+.27*cos(d*280.+z.y*3.+vec3(0.,2.,4.));
          tint(col,a,vec3(.29,.65,.78),.12*mix(.32,1.,emerge)*fill*cut*(1.-smoothstep(-.008,.008,water))*alpha);
          tint(col,a,vec3(.19,.46,.62),alpha*cut*(.33*edge+.28*exp(-256.*abs(d+.012))));
          tint(col,a,prism,cut*alpha*edge*glint*.68);
          tint(col,a,vec3(1.),cut*alpha*(flash+.53*exp(-156.*abs(d+.021)))*(.48+glint));
          tint(col,a,vec3(1.),alpha*cut*fill*.47*exp(-44.*abs(d+.052))*lobe);
          if(z.y>.38 || abs(water)<.13){
            float surface=length(vec2(level.x/.811,water/.061))-1.;
            tint(col,a,vec3(.19,.46,.60),alpha*(.47*exp(-11.*abs(rim+.11))+.32*cut*fill*emerge*exp(-10.*abs(surface))));
            tint(col,a,vec3(1.),alpha*(exp(-15.*abs(rim))+.76*cut*fill*emerge*exp(-11.*abs(surface+.12))));
          }
          if(t<210.39)return;
          // Branches converge on the impact. Each strike extends existing cracks.
          float open=uBowl.w;

          vec2 v=(p-hit)/min(size.x,size.y);


          float seed=smoothstep(210.39,210.484,t);
          // Curved stress fan with radial and concentric fracture faces.
          vec2 plane=v*(1.+.27*dot(z,z))+vec2(.22*v.y*v.y,.17*v.x*v.y);
          float rad=length(plane);
          float phi=atan(plane.y,plane.x+.00001);
          float a9=phi*1.43239449+.051*sin(3.*phi)+.042*sin(5.*phi);
          float arm=floor(a9+.5);
          float key=random04(mod(arm,9.)+4.);
          float zig=(abs(fract(rad*(2.7+2.1*key)+key)-.5)-.25)*.051
                    +(abs(fract(rad*(7.+3.*key)+key)-.5)-.25)*.022;
          float mainD=(a9-arm)*rad+zig*smoothstep(.015,.15,rad);
          float side=abs(mainD)-.34*max(0.,rad-.11-.17*key)+.38*zig;
          float fork=abs(side)+max(0.,.16+.17*key-rad);
          float second=smoothstep(216.16,216.49,t);
          float width=max(.0036+.001*key,min(.007,.52*fwidth(mainD)))*(1.+.2*second);
          float reach=(.19*seed+.56*smoothstep(216.16,216.49,t)+1.13*smoothstep(220.16,220.42,t))*(.73+.64*key);
          float growth=1.-smoothstep(reach-.042,reach,rad);
          float ring=rad*(1.-.18*abs(fract(a9)-.5))+.014*sin(5.*phi)+.28*zig;
          float crossD=min(abs(ring-.073),min(abs(ring-.22),abs(ring-.407)));
          float links=(.32+.68*smoothstep(-.38,.74,sin(3.*phi+rad*18.)))*(1.-smoothstep(.37,.46,rad));
          float cutD=min(abs(mainD),fork+.002+max(0.,rad-.32-.51*key));
          float branch=abs(abs(side)-.21*max(0.,rad-.34)+.6*zig);
          cutD=min(cutD,branch+.003+max(0.,.34-rad)+max(0.,rad-.69+.26*key)+1.-second);
          float mask=fill*cut*view*growth*smoothstep(-.003,.004,lip)*(1.-.83*smoothstep(220.9,224.9,t));
          float line=max(exp(-cutD/width),links*exp(-crossD/.0046));
          float fire=.5+.5*sin(arm*2.7+rad*23.-uTime*2.3);
          float facetLip=exp(-abs(mainD-.009)/.006);
          float pulse=exp(-23.*abs(rad-(t-216.16)*1.85));
          float planeFlash=pow(.5+.5*sin(arm*4.7+rad*14.-uTime*3.1),6.);
          float crackLip=exp(-abs(cutD-.009)/.005)*second*(1.-smoothstep(.36,.77,rad));
          vec3 spectrum=.61+.39*cos(vec3(.1,2.2,4.3)+arm*1.71+rad*10.-uTime*1.42);
          tint(col,a,spectrum,mask*crackLip*(.07+.42*planeFlash+.24*pulse));
          tint(col,a,vec3(1.),mask*line*(.65*pulse+.39*planeFlash));
          float core=exp(-24.*rad)*seed;
          tint(col,a,vec3(.07,.26,.36),mask*(.73*line+.26*core));
          tint(col,a,prism,mask*facetLip*(.08+.30*fire*fire));
          tint(col,a,vec3(.97,1.,1.),mask*(.48*facetLip+.23*facetLip*fire+.41*line+.91*core+.66*uBowl.z*line));
          tint(col,a,vec3(1.,.995,.92),fill*cut*exp(-8.*rad)*uBowl.z);
          if(t>216.16 && t<218.471 && abs(v.x)<.6 && v.y<.28){
            for(int i=0;i<7;i++){
              float j=float(i),age=t-216.16-.072*j;
              if(age<0. || age>3.5)continue;
              float k=random04(3.+j);
              vec2 travel=vec2((k-.63)*.42*(1.-exp(-3.*age))+.027*sin(age*3.+j),
                  .18*sin(j*3.7)*age/(.3+age)-.087*age*age);
              vec2 chip=(v-travel)/(.019+.026*k);
              float angle=j+age*(1.4+k);
              chip=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*chip;
              chip.x/=max(.13,abs(cos(angle*1.2)));
              float bevelD=max(abs(chip.x)+.32*chip.y,-chip.y*.65)-.48;
              float alive=gate(age,0.,.13,1.9,3.5)*fill*cut*uSong.x;
              tint(col,a,vec3(.37,.66,.79),alive*.31*(1.-smoothstep(-.03,.09,bevelD)));
              tint(col,a,vec3(1.),alive*exp(-6.*abs(bevelD))*(.54+.46*sin(angle*5.)));
            }
          }
          if(t<219.84)return;
          float rimLife=gate(t,220.17,220.6,225.2,226.77)*fill*cut;
          float mirror=pow(.5+.5*sin(4.*piece+.9*uTime+weight),5.);
          float bevel=exp(-260.*abs(lip-.004));
          tint(col,a,vec3(.055,.27,.44),rimLife*(.14+.38*mirror)*bevel);
          tint(col,a,.75+.24*cos(theta*4.+vec3(.1,2.2,4.3)),rimLife*exp(-176.*abs(lip-.008))*mirror);
          tint(col,a,vec3(1.),rimLife*(.22+mirror)*exp(-343.*abs(lip)));
          float jet=exp(-72.*abs(lip+.021))*(.51+.48*sin(24.*theta+6.*t));
          tint(col,a,vec3(.86,1.,1.),rimLife*jet*.58);
        }

`;
  function buildFishtankWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uLoopStart04:{value:0},
        uFrame04:{value:new THREE.Vector4()},
        uBowl:{value:new THREE.Vector4()},
        uAccent: {value:new THREE.Vector4()},
        uScore: { value:new THREE.Vector4() },
        uSong: { value:new THREE.Vector4() },
        uShoal: { value:new THREE.Vector4() },
        uDream: { value:new THREE.Vector4() },
        uScreen04:{value:800},uFlake:{value:new Float32Array(15)},uModels04:{value:0},uLead: { value:new THREE.Vector4() },
        uLife: { value:new THREE.Vector4() },
        uPieces:{value:Array.from({length:15},()=>new THREE.Vector4())},
        uSwimDrive: { value: 0 },
        uWaveAmp: { value: 0.9 },
        uFishCount: { value: 2.0 },
        uWarmth: { value: 0.12 },
        uAscend: { value: 0.0 },
        uLow: { value: 0 },
        uPulse: { value: 0 },
        uRipple: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uSharkCenter: { value: new THREE.Vector2() },
        uSharkSize: { value: new THREE.Vector2(1, 1) },
        uSharkMotion: { value: new THREE.Vector4() },
        uSharkStyle: { value: new THREE.Vector4() },
        uSharkJaw: { value: 0 },
        uSharkLightPhase: { value: 0 },
        uWakeNdc: { value: new THREE.Vector2() },
        uWakeDirection: { value: new THREE.Vector2(1, 0) },
        uWake: { value: 0 },
        uWakeSurge: { value: 0 },
        uWakeRadius: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec4 vClip;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          vClip = gl_Position;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        // Keep all samples, but prevent ANGLE from expanding the entire
        // shard/fish kernel once per iteration. WebGL1 needs constant bounds.
        #if __VERSION__ >= 300
          uniform int uLoopStart04;
        #else
          #define uLoopStart04 0
        #endif
        uniform vec4 uFrame04,uAccent,uBowl,uScore,uSong,uShoal,uDream,uLead,uLife,uPieces[15];
        uniform float uSwimDrive;
        uniform float uWaveAmp;
        uniform float uFishCount;
        uniform float uWarmth;
        uniform float uAscend;
        uniform float uLow;
        uniform float uPulse;
        uniform float uRipple;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform vec2 uSharkCenter;
        uniform vec2 uSharkSize;
        uniform vec4 uSharkMotion;
        uniform vec4 uSharkStyle;
        uniform float uSharkJaw;
        uniform float uSharkLightPhase;
        uniform vec2 uWakeNdc;
        uniform vec2 uWakeDirection;
        uniform float uWake;
        uniform float uWakeSurge;
        uniform float uWakeRadius;
        uniform float uScreen04,uFlake[15],uModels04,uOpacity;
        varying vec2 vUv;
        varying vec4 vClip;

        ${COMMON_WATER_GLSL}
        ${FISH_PALETTE_GLSL}
        ${SHARK_SHADOW_GLSL}
${optics04}
        // Small chipped facets and near plates pass the lens at different depths.
        void flyThrough(inout vec3 col,inout float a,vec2 p,float t){
          float push=smoothstep(220.17,226.8,t);
          vec2 aperture=vec2(mix(uFrame04.x+.62*uBowl.x,.055*min(uAspect,.94),push),.231);
          vec2 r=p-aperture;
          float move=uSong.x;
          float jet=gate(t,220.17,221.03,224.48,227.61)*move;
          float az=atan(r.y,r.x+.00001);
          float radius=length(r);
          float haze=exp(-8.*radius)*smoothstep(.03,.13,radius);
          float streak=pow(.5+.5*cos(23.*az+2.5*sin(6.*az+uTime)+radius*1.6),8.);
          tint(col,a,vec3(.91,.99,1.),jet*haze*streak*(.19+.36*uAccent.z));
          for(int i=uLoopStart04;i<12;i++){
            if(i>=9 && uFrame04.z>.5)break;
            float id=float(i),key=random04(id+17.),nearby=step(.59,key);
            float age=t-220.17-1.62*random04(38.+id);
            if(age<0.)continue;
            float approach=smoothstep(222.04+key,225.95+key,t);
            float scale=1.+move*approach*(2.11+key)+.38*move*gate(t,220.17,220.7,221.5,223.44);
            float peel=1.-exp(-age*.87);
            float theta=id*2.39996+.79*key;
            vec2 ray=vec2(cos(theta),sin(theta));
            float spread=(.055+(.071+.30*random04(id+18.))*peel+.08*approach)*scale;
            vec2 center=spread*ray+vec2(.015*sin(2.*age+id),-.006*age*age);
            float life=gate(age,0.,.26,4.+key,6.2+key);
            float sz=(.019+.075*key*key)*scale;
            vec2 q=(r-center)/sz;
            if(dot(q,q)>1.83)continue;
            float spin=theta+id*.937+move*(peel*1.5+age*(.21+.42*key));
            float c=cos(spin),s=sin(spin);
            q=mat2(c,-s,s,c)*q;
            float face=cos(.61*spin+id);
            q.x/=max(.064,abs(face));
            float edge=max(max(q.x+(.56-.53*key)*q.y-.28,-q.x+(.35-key*.79)*q.y-.37),
                         max(q.y-.61+.63*q.x,-q.y-.39-.49*q.x));
            edge=max(edge,.65*q.x-.77*q.y-.37-.14*key);
            float blur=.009+.028*approach*nearby;
            float glass=1.-smoothstep(-blur,blur,edge);
            float wedge=abs(edge+.049+.023*face);
            float flash=exp(-34.*abs(face+.25*q.x-.32*q.y-.32));
            vec3 coat=.61+.37*cos(14.*face+3.*q.y+vec3(0.,2.09,4.19));
            vec3 ice=mix(vec3(.14,.36,.46),vec3(.93,1.,1.),.5+.44*c+.13*q.y);
            tint(col,a,ice,glass*life*(.15+.125*abs(face)));
            tint(col,a,vec3(.04,.25,.39),life*exp(-55.*wedge)*.34);
            tint(col,a,coat,life*(exp(-26.*abs(edge+.096))*.16+flash*.36*glass));
            tint(col,a,vec3(1.),life*((.3+.46*abs(s))*exp(-abs(edge)/(.016+blur))+glass*flash*(.26+.45*uAccent.x)));
          }
          // Slivers of light roll along the pressure front, then separate into streaks.
          float slip=gate(t,221.45,223.22,225.02,227.61)*move;
          if(slip>.001){
            float pushAge=smoothstep(221.53,227.22,t);
            vec2 flow=r*vec2(.82,1.14);
            float theta=atan(flow.y,flow.x+.00001);
            float dist=length(flow);
            float wav=.012*sin(theta*5.+t*2.)+.008*cos(theta*8.-t);
            float contour=dist-.084-.74*pushAge*pushAge+wav;
            float glint=pow(.5+.5*cos(theta*4.+1.7*sin(theta*3.)-t*1.77),4.);
            float veil=slip*glint*(.53+.39*uAccent.x);
            tint(col,a,vec3(.12,.46,.57),veil*.42*exp(-85.*abs(contour+.012)));
            tint(col,a,vec3(.85,1.,1.),veil*exp(-195.*abs(contour)));
            float shafts=pow(.5+.5*sin(theta*19.+1.7*sin(theta*6.)+.38*t),9.);
            tint(col,a,vec3(.85,.98,1.),shafts*veil*.46*gate(dist,.054,.15,.36,.56));
          }
          if(jet>.01){
            for(int i=uLoopStart04;i<12;i++){
              float j=float(i),k=random04(j+43.);
              float phase=fract(.27*(t-220.17)+k);
              vec2 drift=vec2(cos(j*2.4),sin(j*2.4))*(.03+.34*phase);
              drift.y+=.22*phase*phase;
              pearl(col,a,r-drift,.003+.009*k*phase,jet*gate(phase,0.,.14,.65,.94));
            }
          }
        }

        // A ribbon of silver fish sampled by cell, independent of screen width.
        void ocean(inout vec3 col,inout float a,vec2 p,float t,float cx){
          float sea=gate(t,276.41,286.43,311.,315.);
          float blue=gate(t,220.17,229.748,250.,259.);
          float beyond=blue+sea;
          float opening=gate(t,219.147,224.45,226.5,234.579);
          if(beyond>.001){
            float h=smoothstep(-.18,.47,p.y);
            vec2 gaze=p-vec2(.055*min(uAspect,.94),.231);
            float hole=exp(-8.*dot(gaze,gaze));
            tint(col,a,mix(vec3(.034,.26,.435),vec3(.17,.59,.72),h),blue*(.53-.29*h));
            tint(col,a,vec3(.9,1.,1.),opening*(.29+.19*uAccent.z)*hole);
            // Parallax: a long shoal drifts behind the lit upper layer.
            if(p.y>-.15){
              vec2 layer=p+vec2(.019*uTime,.023*sin(2.5*p.x-.53*uTime));
              float id=floor(layer.x*13.);
              vec2 q=vec2(fract(layer.x*13.)-.5,(layer.y-.059-.049*sin(id*.54)-.041*random04(id))*13.);
              q.x*=-1.43;
              if(abs(q.y)<.48)tint(col,a,vec3(.108,.31,.45),beyond*unifiedFishShadow(q,uSwimDrive*2.+id,.146)*.155);
            }
            vec2 mote=p*vec2(6.,4.)+vec2(.13*sin(uTime*.48),-.32*uTime);
            float id=dot(floor(mote),vec2(37.,1.));
            vec2 d=fract(mote)-.19-.62*vec2(random04(id),random04(id+2.));
            d.y*=1.5;
            tint(col,a,vec3(.98,1.,1.),exp(-490.*dot(d,d))*beyond*(.11+.23*random04(id+1.))*h);
          }
          float wide=smoothstep(284.97,292.,t);
          float homeward=gate(t,285.,293.,306.,311.);
          float exitLane=gate(t,299.,303.,309.,312.);
          float school=.26*gate(t,8.,15.,27.,41.)+gate(t,104.9,110.,116.,122.)*.51+gate(t,153.,158.,169.,174.)*.52
            +gate(t,174.,176.47,186.,190.)+gate(t,227.9,234.579,245.,250.)+.91*sea*wide;
          if(sea>.001){
            float h=smoothstep(-.15,.43,p.y);
            float source=mix(.11*uAspect+.063*sin(.52*uTime)+.066*uSong.y,
               .39*min(.94,uAspect),smoothstep(290.,304.,t));
            float x=p.x-source;
            float dist=.56-p.y;
            float tx=x/max(.072,dist);
            float wave=sin(7.*tx+.56*uTime)+.42*sin(17.*tx-1.21*uTime);
            float s=tx+.055*wave;
            float gold=exp(-4.9*s*s);
            float halo=exp(-7.*x*x-11.*(.49-p.y)*(.49-p.y));
            tint(col,a,vec3(1.,.965,.815),halo*sea*smoothstep(288.,305.,t)*.54);
            float shaft=pow(.5+.5*cos(19.*s+.4*uTime+1.6*sin(5.*s-.36*uTime)),4.);
            float veil=.5+.5*sin(38.*s-.77*uTime+sin(11.*s+uTime));
            shaft*=.59+.4*veil+.39*uAccent.y;
            float net=sin(x*48.+uTime+.67*wave)+.55*cos(x*91.-1.24*uTime+dist*38.);
            tint(col,a,vec3(.96,1.,1.),sea*exp(-19.*abs(net)-11.*dist)*(.5+.46*uAccent.x));
            float lace=sin(53.*p.x+uTime)+.67*sin(37.*p.x-1.45*uTime+3.*wave);
            float top=exp(-8.*abs(.433-p.y+.011*lace));
            tint(col,a,mix(vec3(.076,.414,.589),vec3(.26,.79,.83),h),sea*(.52-.27*h));
            tint(col,a,vec3(.92,1.,.99),sea*top*(.24+.47*exp(-3.*abs(lace))));
            tint(col,a,vec3(1.,.947,.781),sea*h*(gold*.69+.39*shaft*exp(-.41*abs(tx))+.11*wave));
          }
          if(school<.001 || p.y<-.15)return;
          for(int row=uLoopStart04;row<6;row++){
            float k=float(row),z=(k+.5)/6.;
            float scale=(.034+.041*z+sea*(.028*z*z-.009))*mix(.82,1.,smoothstep(219.9,227.9,t));
            // Reverse only between shoal cues when no silhouettes are visible.
            float heading=t>270.?-1.:1.;
            float speed=.76+z*.38+step(270.,t)*(.40*z*z-.17);
            float u=heading*p.x/scale-.044*uSwimDrive*speed/(.034+.041*z)+23.2*k;
            float v=.193+.069*sin(p.x*4.+uTime*.68+z*1.35)+.019*sin(8.*p.x-.85*uTime);
            v+=(z-.5)*(.112+.092*cos(5.*p.x+uTime*.86));
            // The school splits around the moving lip; farther rows react later.
            if(t>21. && t<40.){
              float tt=t-.63*(1.-z);
              float dip=smoothstep(21.,31.,tt);
              float lipX=uFrame04.x+(.54*uAspect-uFrame04.x+1.14*uBowl.x)*(1.-dip)-.72*uBowl.x;
              float wake=gate(tt,22.,28.,31.,39.)*exp(-3.1*abs(p.x-lipX))*uSong.x;
              v+=sign(z-.5)*wake*(.071+.18*abs(z-.5));
              u-=wake*(.32+.36*z);
            }
            float key=random04(floor(u)+31.*k);
            vec2 avoid=p-uSharkCenter*vec2(.5*uAspect,.5);
            float flee=exp(-7.*avoid.x*avoid.x)*uSharkStyle.z*uSong.x;
            v+=(z-.5)*.29*flee;
            v+=.034*sin(3.*p.x+uTime*.47)*wide;
            v+=wide*(z-.5)*(.115+.058*sin(.61*uTime+2.*p.x));
            v+=.042*gate(t,227.9,232.731,239.232,245.59)*sin(4.*p.x+6.*z);
            float aisle=exp(-12.*abs(p.x-uLead.x))*sea;
            v-=.084*exitLane+.035*homeward*(1.-z);
            v+=.068*(2.*z-1.)*aisle;
            vec2 q=vec2((fract(u)-.5)*1.34,(p.y-v)/scale+.27*(key-.5));
            if(abs(q.y)>.50)continue;
            q.y-=heading*q.x*.23*cos(p.x*4.+uTime*.68+z*1.35);
            float fish=unifiedFishShadow(q,3.*uSwimDrive+key*6.,.062);
            float shine=pow(.5+.5*sin(11.*p.x-2.7*uTime+z+key),8.);
            tint(col,a,mix(vec3(.12,.347,.51),vec3(.96,1.,1.),shine),school*fish*(.18+.25*z+.36*shine)*(.94+.57*wide*(z-.5))*(1.-.67*aisle)*(1.-.53*flee));
          }
        }

        float silverFish(vec2 q,float phase,float blur){
          if(abs(q.x)>.81 || abs(q.y)>.4)return 0.;
          float flex=1.-smoothstep(-.71,.09,q.x);
          q.y-=flex*flex*.068*sin(phase+4.1*q.x);
          float side=smoothstep(.1,.375,q.x);
          float belly=(length((q-vec2(.056,.008-.023*side))/vec2(.321,.12-.063*side))-1.)*.114;
          float stem=sdSegment(q,vec2(-.404,.002),vec2(.023,.009))
            -(.024+.085*smoothstep(-.385,.035,q.x));
          float body=smin(belly,stem,.025);
          float sweep=.03*sin(phase-1.25);
          float top=sweptFin(q,vec2(-.439,-.012),vec2(-.709+sweep,.209),.105,-.139);
          float low=sweptFin(q,vec2(-.437,.014),vec2(-.731-sweep,-.247),.106,-.096);
          float back=sweptFin(q,vec2(-.034,.073),vec2(-.308,.193+.014*sin(phase)),.151,.164);
          float fin=sweptFin(q,vec2(.072,-.051),vec2(-.155,-.162+.031*cos(phase)+.016*uAccent.y),.089,.075);
          float edge=smin(body,min(min(top,low),min(back,fin)),.024);
          float cover=1.-smoothstep(-blur,blur,edge);
          return cover*(.72+.28*(1.-smoothstep(-blur,blur,body)));
        }
        void story(inout vec3 col,inout float a,vec2 p,vec2 grad,float light,float predator,float throatMask,float teethMask){
          float t=uScore.x, quiet=uScore.y, deep=uScore.z, tide=uScore.w;
          float move=uSong.x, note=uSong.y, surge=uSong.z;
          vec2 sea=p+grad*.38;
          float upper=smoothstep(-.22,.26,p.y);
          float opening=smoothstep(18.6,20.1,t);
          float freeSea=smoothstep(284.97,292.,t);
          float sun=gate(t,62.45,63.76,67.,69.)+gate(t,104.8,105.9,111.,114.)+gate(t,199.72,200.8,204.588,206.176);
          float angle=.44+.15*sin(.24*uTime)+.047*note+.043*uAccent.y;
          upper*=1.-.26*uAccent.w;
          vec2 drift=sea-uSharkCenter*vec2(.5*uAspect,.5);
          float eclipse=max(gate(t,159.,161.95,163.23,166.5),uSharkStyle.z*uSharkStyle.x);
          eclipse=max(eclipse,.41*gate(t,119.,122.32,130.,137.));
          vec2 penumbra=drift-vec2(.082,-.051);
          penumbra.x*=.71;
          float occlusion=exp(-dot(penumbra,penumbra)*8.)*eclipse;
          float hush=uFrame04.w;
          vec2 strike=p-vec2(uFrame04.x+.62*uBowl.x,.231);
          float gather=exp(-22.*dot(strike,strike));
          upper*=1.-.26*hush*(1.-gather);
          float wake=uShoal.y*move*uSharkStyle.x*exp(-9.*dot(drift,drift));
          float bend=.022*sin(9.*p.y+uTime*.73+3.*p.x)+.009*sin(17.*p.x-1.3*uTime+6.*p.y);
          bend+=wake*(.023+.031*surge)*sin(16.*drift.y+5.*drift.x-uTime*1.64);
          float beam=(sea.x-.13*uAspect+angle*(.51-sea.y)+bend*move)/(1.14-sea.y);
          beam+=.011*move*sin(41.*beam+.86*uTime+2.*sin(2.3*uTime+4.*p.x));
          float ribbons=.52*exp(-42.*beam*beam)+.33*exp(-190.*abs(beam-.22)*abs(beam-.22))
            +.32*exp(-470.*abs(beam+.12)*abs(beam+.12));
          float caul=.67+.24*cos(39.*beam+sin(uTime*.48))+.09*sin(91.*beam+uTime);
          tint(col,a,vec3(.14,.37,.54),(.13+.35*deep+.13*surge)*upper*opening*(1.-.7*quiet));
          float caustic=.82+.34*uAccent.z+.18*cos(uTime*.97+17.*sea.x+6.*sea.y+sin(37.*beam));
          tint(col,a,vec3(.105,.30,.465),upper*(.57*occlusion+.18*wake+.41*hush*(1.-gather)));
          tint(col,a,vec3(1.,.997,.91),upper*ribbons*caul*caustic*opening*(.83+sun+.44*note+.31*tide)*(1.-.91*predator)*(1.-.83*occlusion));
          float snap=gate(t,220.15,220.22,220.29,220.77);
          float shadow=gate(t,208.823,210.446,216.17,220.19)*move;
          float pathShade=exp(-6.*pow(abs(p.x-.35*(.47-p.y)-.5*uAspect*uSharkCenter.x),2.));
          tint(col,a,vec3(.047,.212,.342),shadow*upper*pathShade*(.09+.24*eclipse));
          // Suspended motes enter shafts of light only below the waterline.
          vec2 jar=(p-vec2(uFrame04.x,.143))/vec2(uBowl.x,uFrame04.y);
          float water=gate(t,36.,51.,218.696,220.9)*(1.-smoothstep(.81,.97,dot(jar,jar)))
             *(1.-smoothstep(.42,.56,jar.y))*move;
          if(water>.002){
            vec2 flow=(p+grad*.32+vec2(.013*sin(.59*uTime+8.*p.y),-.009*uTime))*vec2(10.,8.);
            float id=dot(floor(flow),vec2(1.,51.));
            vec2 seed=vec2(random04(id),random04(id+9.4));
            vec2 d=fract(flow)-.17-.66*seed;
            d.y*=1.25;
            float speck=exp(-dot(d,d)*mix(440.,1800.,seed.y));
            float shimmer=.5+.5*sin(9.*seed.y+uTime*.88+13.*beam);
            tint(col,a,vec3(.99,1.,.96),water*speck*(.12+.44*ribbons+.15*note)*shimmer*(1.-.9*hush));
          }
          tint(col,a,vec3(.92,1.,1.),gather*(.14*hush+.54*snap*move));
          if(upper>.03 && ribbons>.07 && move>.5){
            vec2 field=(p+vec2(.011*sin(uTime*.35+4.*p.y),-.014*uTime))*13.;
            vec2 id=floor(field);
            float seed=fract(52.982*fract(dot(id,vec2(.06711,.005837))));
            vec2 dotP=fract(field)-.2-.6*fract(seed*vec2(31.1,7.7));
            float grain=(1.-.89*hush)*(1.-smoothstep(.003,.039,length(dotP)));
            tint(col,a,vec3(.95,1.,1.),grain*smoothstep(.07,.51,ribbons)*upper
              *(.26+.19*sin(seed*31.+uTime*.83))*(1.-predator));
          }
          float freedom=gate(t,275.4,276.77,280.,285.)+gate(t,285.,285.5,289.,296.);
          ocean(col,a,p,t,uDream.x);
          if(tide>.001 && p.y>.106){
            float x=p.x+.08*grad.x;
            float drift=5.7*x+.87*uTime;
            float chop=sin(16.1*x-1.21*uTime+1.3*sin(drift));
            float facets=sin(41.*x+2.6*uTime+1.5*chop);
            float height=.338+(.034+.036*freedom)*sin(drift+.43*chop)
              +.013*chop+.004*facets+.003*sin(81.*x-2.*uTime);
            float d=p.y-height;
            float flare=smoothstep(-.54,.8,.56*facets+.47*chop+.18*sin(121.*x+uTime));
            float strength=tide*(.88-.63*predator);
            tint(col,a,vec3(.16,.435,.577),strength*(.07+.17*flare)*exp(-67.*abs(d+.008)));
            float fold=d+.023+.014*sin(12.*x+uTime)+.006*facets;
            float gleam=exp(-258.*abs(d))*(.15+.84*flare)+.46*exp(-198.*abs(fold))*(1.-flare);
            tint(col,a,vec3(.941,1.,1.),strength*gleam);
          }
          // Reflected shoal breaks in two before the shark arrives.
          float pressure=max(.45*uShoal.z,max(uShoal.y,gate(t,119.,122.,126.,137.)));
          if(pressure>.001 && p.y>-.14){
            for(int j=uLoopStart04;j<14;j++){
              float k=float(j),side=mod(k,2.)*2.-1.;
              float row=floor(.5*k);
              float nearFish=.5+.5*sin(4.*k);
              float scatter=move*min(1.,.52*surge+uSharkStyle.z);
              float run=fract(.124*row+(.053+.059*nearFish)*uSwimDrive+.041*side);
              vec2 center=vec2((run-.5)*(uAspect+.34)*side,.182+.037*cos(row*3.+uTime*.92));
              center.y+=side*(.027*row+.102*scatter)+.018*sin(1.74*uTime+row);
              vec2 rel=center-uSharkCenter*vec2(.5*uAspect,.5);
              float avoid=exp(-6.*dot(rel,rel))*uShoal.y*scatter;
              center.y+=.076*avoid*sin(5.3*k+1.3*uTime);
              center.x+=side*(.054*scatter+.10*avoid);
              vec2 q=(sea-center)/(.048+.11*nearFish);
              if(abs(q.x)<.88 && abs(q.y)<.54){
                q.x*=side;
                q.y-=.22*q.x*cos(uTime+row);
                float body=unifiedFishShadow(q,uSwimDrive*4.+k,mix(.17,.052,nearFish));
                tint(col,a,mix(vec3(.48,.67,.79),vec3(.14,.355,.51),nearFish),
                  body*pressure*(.10+.18*nearFish)*smoothstep(-.135,-.049,p.y));
              }
            }
          }
          float cx=uDream.x,span=uDream.y;
          if(uModels04<.5)vessel(col,a,p,t,uFrame04.x);
          // Faint, moving patch on the far glass beneath the caudal fin.
          vec2 spill=(p-uLead.xy)/max(.06,uLead.z)+vec2(.08*uLead.w,.256);
          float fillet=spill.y+.031*sin(spill.x*12.+uTime*1.8)+.06*spill.x;
          float pathLight=exp(-5.*spill.x*spill.x-21.*abs(fillet));
          tint(col,a,vec3(.92,1.,1.),pathLight*uLife.x*(.097+.19*uAccent.y)*gate(t,40.,55.,218.245,219.9));
          float glass=gate(t,96.23,96.78,116.5,122.5)+gate(t,190.65,191.2,207.764,211.181)+uDream.w*(1.-smoothstep(269.5,273.,t))*(1.-uModels04)+gate(t,281.,281.5,285.,286.4);
          if(glass>.001){
            for(int j=uLoopStart04;j<15;j++){
              vec4 part=uPieces[j];
              if(part.w<.001)continue;
              if(t<240. || t>=277.){
                float life=uFlake[j];
                if(life<.001)continue;
                vec2 delta=(p-part.xy)/(span*part.w);
                if(dot(delta,delta)>.029)continue;
                float idx=float(j),seed=fract((idx+1.)*.618034);
                float key=fract(.41421356*idx+.23);
                float sway=(.32+.17*key)*uTime+6.283*seed;
                float c=cos(part.z),s=sin(part.z);
                vec2 z=vec2(dot(delta,vec2(c,s)),dot(delta,vec2(-s,c)));
                // Continuous projected thickness. The outline is fixed in each shard's own frame.
                float tilt=.88*sin(sway)+.24*sin(.51*sway);
                z.y/=cos(tilt)*(.67+.45*key);
                float x=z.x,y=z.y;
                float a1=y-(.036+.018*seed)+x*(.29+.20*key);
                float a2=-y-.033+x*(.11+.28*seed);
                float a3=-.69*x+.47*y-.054-.019*key;
                float a4=-.44*x-.78*y-.041-.024*seed;
                float a5=.87*x-.24*y-.077-.029*key;
                float sd=max(max(a1,a2),max(a3,max(a4,a5)));
                float aa=clamp(1.12/(max(1.,uScreen04)*span*part.w),.002,.014);
                float mask=1.-smoothstep(-aa,aa,sd);
                if(mask<.001)continue;
                float bevel=smoothstep(-.007-1.3*aa,-.002,sd);
                float cut=smoothstep(-aa,aa,y+.18*x+.009*seed);
                float ray=tilt+.44*part.z+.23*cut+1.7*x;
                float gleam=exp(-39.*ray*ray);
                vec3 tintA=mix(vec3(.18,.46,.596),vec3(.67,.86,.9),.48+.45*sin(2.4*ray));
                vec3 ice=mix(tintA,vec3(.90,.978,1.),.23*cut+.63*gleam);
                vec3 fire=.74+.23*cos(vec3(.35,2.45,4.54)+ray*5.+idx);
                ice=mix(ice,mix(vec3(.97,1.,1.),fire,gleam*.78),bevel);
                float shine=.32+.24*cut+.31*bevel+.12*gleam;
                float clear=1.-.59*exp(-64.*dot(p-uLead.xy,p-uLead.xy));
                tint(col,a,ice,glass*life*mask*shine*clear*(.65+.17*bevel));
                continue;
              }
              vec2 d=(sea-part.xy)/(span*part.w);
              if(dot(d,d)>.039)continue;
              float c=cos(part.z),s=sin(part.z);
              vec2 v=mat2(c,-s,s,c)*d;
              v.x/=max(.19,abs(cos(part.z*.79)));
              vec2 cell=vec2(mod(float(j),5.)-2.,floor(float(j)/5.)-1.);
              vec2 q=v+cell*vec2(.19,.132)+vec2(-.082,0.);
              // One continuous warp across all shards keeps shared edges registered.
              vec2 warp=q+vec2(.032*sin(19.*q.y+6.*q.x),.024*sin(18.*q.x-7.*q.y));
              vec2 edge=(warp-cell*vec2(.19,.132)-vec2(-.082,0.))/vec2(.095,.066);
              float m=max(abs(edge.x),abs(edge.y));
              float bevel=abs(edge.x*.68+edge.y*.73);
              m=max(m,bevel*.89);
              float tile=1.-smoothstep(.91,1.03,m);
              float assemble=max(1.-smoothstep(252.,257.6,t),smoothstep(.22,.94,uDream.z))*uDream.w;
              float mask=mix(1.,silverFish(q,0.,.012),assemble);
              float facet=dot(v,vec2(6.,4.))+.38*bevel+sin(1.91*float(j)+part.z*.72+uTime*.63);
              vec3 rainbow=.61+.36*cos(4.9*facet+vec3(.14,2.23,4.19));
              vec3 cut=mix(vec3(.29,.57,.72),vec3(.97,1.,1.),.45+.46*sin(4.*facet));
              cut=mix(cut,rainbow,.65*exp(-13.*abs(facet-.16)));
              cut+=.49*smoothstep(.78,.97,m)+.34*exp(-24.*abs(facet+.27));
              // Return the colour in the same centre-to-tail order as the glass.
              float weld=smoothstep(259.93+4.15*abs(cell.x),264.11+4.15*abs(cell.x),t)*uDream.w;
              float amber=smoothstep(.11,.34,abs(sin(8.6*q.x-1.71*q.y+.27)));
              cut=mix(cut,mix(vec3(.76,.92,.985),vec3(.98,.79,.603),amber),weld*.71);
              float joinGlow=exp(-19.*abs(m-.95))*(1.-weld)*weld;
              float clearHead=gate(t,197.,199.2,200.8,203.529)*smoothstep(.0,.14,p.x-cx);
              tint(col,a,cut+joinGlow,glass*tile*mask*(.53+.12*note)*(1.-.39*weld)*(1.-.69*clearHead));
            }
          }
          tint(col,a,vec3(.245,.438,.591),throatMask*.273);
          tint(col,a,vec3(.782,.895,.947),teethMask*.64);
          vec2 head=uLead.xy;
          float face=uLead.w;
          if(uLife.x>.001 && uModels04<.5){
            vec2 local=(sea-head)/uLead.z;
            float tilt=.049*cos(t*.87)*move+uLife.z;
            vec2 q=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*local;
            q.x*=(face<0.?-1.:1.)/(.14+.86*abs(face));
            q.y+=uLife.w*.32*q.x*q.x;
            float phase=uSwimDrive*2.7;
            float effort=move*(.49*gate(t,210.23,211.181,217.794,218.245)+.72*gate(t,219.057,219.42,220.2,221.4)+.39*gate(t,221.9,222.9,224.9,226.9));
            float recoil=gate(t,62.47,62.68,62.85,63.64)+gate(t,220.17,220.42,220.61,221.5);
            q.y-=(.036*effort*sin(phase+3.1*q.x)+.067*recoil*move)*pow(1.-smoothstep(-.69,.04,q.x),2.);
            phase+=.24*sin(phase*.5)*effort;
            q.y*=1.-(.018+.028*uAccent.y)*sin(4.8*uTime)*smoothstep(.06,.26,q.x);
            q.x/=1.+.082*smoothstep(270.,273.,t)*(1.-smoothstep(-.55,-.31,q.x));
            float f=silverFish(q,phase,.023);
            float reflect=gate(t,60.7,62.4,63.,65.)+gate(t,104.9,107.,113.6,116.)+gate(t,162.93,164.,169.,172.);
            float wall=uFrame04.x+uBowl.x;
            float lane=wall-p.x;
            if(reflect>.0){
              vec2 ghost=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*vec2(2.*wall-sea.x-head.x,sea.y-head.y)/uLead.z;
              ghost.x*=(face<0.?-1.:1.)/(.14+.86*abs(face));
              tint(col,a,vec3(.27,.55,.74),reflect*.27*silverFish(ghost,phase,.045));
              tint(col,a,vec3(1.),reflect*.79*exp(-240.*abs(lane+.16*grad.y)));
            }
            float pearlLight=uLife.y;
            vec3 scales=mix(vec3(.16,.375,.55),vec3(.7,.885,.95),smoothstep(-.22,.22,q.y));
            scales+=light*.22+.24*exp(-50.*abs(q.y-.081-.041*sin(10.*q.x+uTime)));
            float nacre=exp(-17.*abs(q.y-.067-.042*sin(7.*q.x+uTime)));
            scales=mix(scales,.72+.27*cos(7.*q.x+uTime+vec3(0.,2.,4.)),(.14+.53*nacre)*pearlLight);
            vec2 pupil=q-vec2(.265,.016);
            float eye=1.-smoothstep(.010,.019,length(pupil));
            if(f>.001){
              vec2 normal=vec2(q.x*1.9,q.y*5.7);
              float rim=1.-smoothstep(.035,.90,f);
              float lens=beam+.135*normal.x-.206*normal.y+.021*sin(14.*q.x+uTime);
              float refracted=exp(-65.*lens*lens)-exp(-65.*beam*beam);
              float sweep=gate(t,273.7,274.25,276.36,276.77);
              float band=q.x+.44*q.y+.073*sin(11.*q.y+4.*q.x+uTime)-mix(-.91,.64,smoothstep(273.72,276.73,t));
              float fire=exp(-68.*band*band)*sweep;
              vec2 grain=q*vec2(31.,43.);
              grain.x+=.5*mod(floor(grain.y),2.);
              float scaleArc=abs(length(fract(grain)-vec2(.5,.85))-.55);
              float fleck=(1.-smoothstep(.01,.15,scaleArc))*nacre*smoothstep(-.38,.0,q.x);
              vec3 spectrum=.57+.43*cos(16.*band+vec3(.15,2.2,4.3));
              float gill=abs(length((q-vec2(.251+.006*sin(4.8*uTime),.018))*vec2(1.,.69))-.083);
              float mending=smoothstep(250.,252.45,t)*(1.-.86*smoothstep(254.,258.,t));
              scales+=.44*mending*exp(-151.*abs(q.y+.04*sin(q.x*17.)+.013*sin(46.*q.x)));
              scales+=.28*freeSea*exp(-48.*abs(q.y-.053));
              float flank=exp(-106.*abs(q.y-.012-.021*sin(7.*q.x+.3)))
                *gate(q.x,-.43,-.24,.11,.21);
              float iridescence=exp(-92.*pow(abs(q.y+.058*sin(6.*q.x+.9*uTime)),2.));
              vec3 nacreLight=.5+.5*cos(11.*q.x+13.*q.y+.67*uTime+vec3(.0,2.1,4.2));
              float flashLine=exp(-44.*abs(q.x-.57*q.y+.17+.48*sin(uTime*1.45)));
              scales+=.37*refracted+(.112+.25*uAccent.x)*fleck+.22*rim+.25*flank;
              scales=mix(scales,nacreLight,.16*iridescence*(.35+uAccent.x));
              scales+=flashLine*(.09+.48*uAccent.x)+.11*effort*flank;
              scales+=.09*rim*sin(88.*q.y-16.*q.x+phase*.36);
              scales-=vec3(.21,.13,.073)*exp(-144.*gill)*gate(q.x,.12,.165,.19,.235);
              scales+=.45*exp(-240.*length(pupil-vec2(.005,.006)));
              scales=mix(scales,spectrum,.72*fire)+.52*fire*exp(-460.*band*band);
              tint(col,a,scales-.55*eye,f*uLife.x*(.43+.19*rim+.12*pearlLight+.21*fire+.18*eye));
            }
          }
          if(t>220.17 && t<229.681)flyThrough(col,a,p,t);
          // The first breath and the last one share a thin interference rim.
          float breath=gate(t,306.52,306.92,310.94,311.3);
          float age=clamp((t-306.53)/4.57,0.,1.);
          vec2 bubble=vec2(cx+.074*min(uAspect,.94)-.052*span,.19)+vec2(.014*sin(9.*age),.245*age);
          if(breath>.001)pearl(col,a,(p-bubble)*vec2(1.,1.+.12*sin(12.*age)),(.016+.022*age)*breath,breath);
          if(t>89.08 && t<90.62){
            float ageTap=t-89.08;
            vec2 tap=vec2(uFrame04.x+.384*uLead.z,.143+waterY04(.384*uLead.z/uBowl.x)*uFrame04.y);
            float radius=length((p-tap)*vec2(1.,5.))-.112*ageTap;
            float breathRing=gate(ageTap,0.,.14,.32,1.53)*move;
            tint(col,a,vec3(.23,.52,.65),.26*breathRing*exp(-177.*abs(radius+.008)));
            tint(col,a,vec3(1.),.81*breathRing*exp(-219.*abs(radius)));
          }
          float b=t<24.?10.67:t<145.?62.47:t<200.?162.98:t<300.?276.77:311.1;
          float dt=t-b;
          vec2 origin=b<24.?vec2(cx,.165):b<70.?vec2(uFrame04.x+uBowl.x,.167):b>300.?vec2(bubble.x,.435):vec2(cx+.08*sin(b*5.),mix(.308,.143+.587*uFrame04.y,uFrame04.z*gate(b,80.,81.,87.,88.)));
          if(b<24.){
            float drop=gate(dt,-.75,-.57,-.025,.02);
            if(drop>.001)pearl(col,a,(p-origin-vec2(0.,-.49*dt))*vec2(1.,.68),.016,drop);
          }
          float echo=gate(dt,0.,.084,.135,1.81)*move;
          if(echo>.001){
            vec2 r=p-origin;
            float split=sin(25.*r.x+11.*r.y+uTime*.66)+.44*cos(53.*r.x-1.5*uTime);
            float glint=.12+.88*smoothstep(-.5,1.,split);
            r.y+=.004*split*min(1.,dt*4.);
            float d=length(r*vec2(1.,b>24.&&b<70.?1.:3.8))-.275*dt;
            float k=echo*(.24+.76*glint)*(1.-.55*predator);
            tint(col,a,vec3(.17,.47,.63),.31*exp(-125.*abs(d+.009))*k);
            tint(col,a,vec3(1.),k*(.88*exp(-184.*abs(d))+.36*exp(-135.*abs(d+.041))));
          }
        }


        void main() {
          vec2 wp = (vUv - 0.5) * vec2(uAspect, 1.0) * 1.35;
          float t = uTime * 0.90;
          float amp = uWaveAmp * (0.85 + 0.50 * uPulse);

          // 1) 單次極速計算流動水波焦散（含重拍湧動與光浪傳遞！）
          vec3 caustRgb;
          vec2 waterGrad;
          evalWaterCaustics(wp, t, amp, uPulse, uRipple, uWaveEnergy, uWavePos, caustRgb, waterGrad);

          float sunBeam = 1.-smoothstep(.10, 1.45, length((vUv - vec2(0.62, 0.80)) * vec2(uAspect * 0.58, 1.0)));
          float causticMask = 0.58 + 0.42 * sunBeam;

          vec3 waterShade = mix(vec3(0.58, 0.70, 0.84), vec3(0.72, 0.79, 0.87), uWarmth * 0.55);
          vec3 sunHighlight = mix(vec3(0.99, 0.998, 1.0), vec3(1.0, 0.985, 0.94), uWarmth * 0.65);

          float cMean = (caustRgb.r + caustRgb.g + caustRgb.b) / 3.0;
          vec3 subtleDisp = mix(vec3(cMean), caustRgb, 0.66);

          // 水波淡化 50%，但在節奏重拍與光浪掃過時有清楚的波光呼吸對比
          float shadowStrength = clamp((0.52 - cMean) * (0.44 + 0.18 * uPulse), 0.0, 0.22) * causticMask;
          float lightStrength = clamp(smoothstep(0.32, 1.08, cMean) * (0.24 + 0.28 * uPulse + 0.24 * uWaveEnergy + 0.12 * uRipple), 0.0, 0.48) * causticMask;

          // 2) 柔焦魚影＋與魚影完全同色系的柔焦小泡泡（隨音波脈衝加速甩尾與吐泡！）
          vec2 fb = fishAndBubbles(vUv, uAspect, uTime, uSwimDrive, uFishCount, uAscend, uPulse, uRipple, waterGrad, vec3(uSharkCenter,uSharkStyle.x));
          float fishAndBubbleSh = max(fb.x, fb.y);
          float sharkShade = 0.0;
          float sharkTeeth = 0.0;
          float sharkCavity = 0.0, throatMask = 0.0;
          float sharkLight = 0.0, eyeFlash=0.;
          vec2 screen = vClip.xy / vClip.w;
          if (uSharkStyle.x > .001 && uModels04<.5) {
            vec2 offset = screen - uSharkCenter + waterGrad * .23;
            float c = cos(uSharkMotion.y), s = sin(uSharkMotion.y);
            vec2 q = vec2(c * offset.x + s * offset.y, -s * offset.x + c * offset.y) / uSharkSize;
            if (abs(q.x) < 1.45 && abs(q.y) < .95) {
              vec3 shape = sharkShadow(q, uSharkMotion.z, uSharkMotion.w, uSharkMotion.x, uSharkStyle.y, uSharkJaw);
              float surfaceWash = .82 + .18 * smoothstep(.22, .90, dot(caustRgb, vec3(.3333)));
              sharkShade = shape.x * uSharkStyle.x * surfaceWash;
              float sx=q.x*(uSharkMotion.x<0.?-1.:1.);
              float gill=0.;
              if(sx>.26 && sx<.54){
                float slit=sx+.052*cos(10.*q.y);
                gill=gate(slit,.341,.365,.49,.506)*gate(q.y,-.126,-.075,.055,.116)
                  *pow(max(0.,cos(157.*slit)),3.);
              }
              float iris=1.-smoothstep(.009,.031,length(vec2(sx-.692,q.y-.040)));
              sharkCavity+=sharkShade*smoothstep(.16,.63,abs(uSharkMotion.x))*(1.57*iris+.53*gill);
              throatMask = shape.z * uSharkStyle.x;
              float cycle = uSharkLightPhase;
              float flash = smoothstep(.02, .13, cycle) * (1.0 - smoothstep(.82, .98, cycle));
              float fishX = q.x * (uSharkMotion.x < 0.0 ? -1.0 : 1.0);
              float ribbon = fishX - mix(1.18, -1.30, cycle) + .24 * q.y;
              float beam = exp(-ribbon * ribbon * 12.0) * flash * uSharkStyle.z;
              float spine = exp(-4.1 * abs(q.y - (.18 - .075 * fishX * fishX)));
              sharkLight = beam * spine * sharkShade;
              eyeFlash=iris*sharkShade*smoothstep(.25,.67,abs(uSharkMotion.x))*beam*beam;
              sharkTeeth = shape.y * uSharkStyle.x * smoothstep(.025,.68,beam);
            }
          }
          vec3 fishColor = fishShadowColor(uWarmth);

          // 3) 陽光穿過魚缸玻璃投射在牆上的「震動彩虹水光波紋」（桌機在右側白牆、手機在右上留白處，隨歌曲震動！）
          vec2 patchCenter = uAspect < 1.0 ? vec2(0.72, 0.80) : vec2(0.81, 0.66);
          vec2 pUv = (vUv - patchCenter) * vec2(uAspect, 1.0);
          // 微斜對角姿態，宛如側邊魚缸玻璃折射灑在白牆上
          float angP = -0.22;
          float cp = cos(angP), sp = sin(angP);
          vec2 rp = vec2(cp * pUv.x - sp * pUv.y, sp * pUv.x + cp * pUv.y);

          // 配合歌曲鼓點與高頻瞬態的水面震動（低頻上下彈震 + 高頻細碎水紋顫動）
          float vibFreq = 26.0 + 10.0 * uPulse;
          float vibAmp = (0.018 + 0.055 * uPulse + 0.0225 * uWaveEnergy + 0.015 * uRipple);
          float vWave1 = sin(rp.x * vibFreq + uTime * 3.2 + uPulse * 3.8);
          float vWave2 = sin(rp.x * (vibFreq * 1.65) - uTime * 4.5 + uRipple * 5.2);
          float rippleShift = (vWave1 * 0.62 + vWave2 * 0.38) * vibAmp;

          // 直向細碎波紋明暗條紋（呈現附圖中水面微皺造成的垂直條狀光影感）
          float refraction = rp.x * 42.0 + sin(rp.y * 9.0 - uTime * 1.55) * 1.7 +
            sin(rp.x * 12.0 + rp.y * 14.0) * 0.8;
          float rippleRidge = 0.5 + 0.5 * sin(refraction + uTime * 2.1 + uPulse * 1.8);
          float barShimmer = 0.46 + 0.54 * pow(rippleRidge, 2.1);
          barShimmer *= 0.86 + 0.14 * cos(rp.x * 69.0 - uTime * 2.8 + uRipple * 3.0);

          // 柔焦橢圓光斑包絡（隨音波震動微幅呼吸擴張）
          vec2 pSize = vec2(0.24 + 0.04 * uPulse, 0.16 + 0.05 * uPulse + 0.03 * uWaveEnergy);
          vec2 np = vec2(rp.x, rp.y + rippleShift) / pSize;
          float patchEnv = exp(-dot(np, np) * 2.2) * barShimmer;

          // 由上到下的真實魚缸玻璃色散光譜：暖橘紅 -> 金黃 -> 清亮青綠 -> 冰天藍 -> 淡紫
          float specT = clamp(0.5 - (rp.y + rippleShift * 1.25) / (pSize.y * 1.65), 0.0, 1.0);
          vec3 c0 = vec3(1.00, 0.44, 0.32); // 暖橘紅
          vec3 c1 = vec3(1.00, 0.86, 0.30); // 金黃
          vec3 c2 = vec3(0.45, 0.96, 0.72); // 清亮青綠
          vec3 c3 = vec3(0.36, 0.76, 1.00); // 冰天藍
          vec3 c4 = vec3(0.68, 0.56, 1.00); // 淡紫
          vec3 specCol = specT < 0.25 ? mix(c0, c1, specT * 4.0)
                       : specT < 0.50 ? mix(c1, c2, (specT - 0.25) * 4.0)
                       : specT < 0.75 ? mix(c2, c3, (specT - 0.50) * 4.0)
                       :                mix(c3, c4, (specT - 0.75) * 4.0);
          // 柔和淡雅不刺眼，改為偶爾陽光斜射玻璃時才浮現再柔和退去
          float rbOccasional = smoothstep(0.45, 0.90, sin(uTime * 0.34 + 0.6));
          specCol = mix(vec3(0.91, 0.98, 0.98), specCol, 0.34 + 0.39 * rippleRidge);
          float patchAlpha = clamp(patchEnv * (0.36 + 0.42 * uPulse + 0.26 * uWaveEnergy + 0.24 * uRipple), 0.0, 0.72) * rbOccasional;

          // 合成最終顏色：淡雅水波 → 同色系柔焦魚影與泡泡 → 震動彩虹水光波紋 → 淡雅水波亮脊
          vec3 col = waterShade;
          float a = shadowStrength;

          if (uWake > 0.001) {
            vec2 wakeUv = (screen - uWakeNdc) * vec2(uAspect * .5, .825);
            float along = dot(wakeUv, uWakeDirection);
            float across = dot(wakeUv, vec2(-uWakeDirection.y, uWakeDirection.x));
            float bend = along * along * (.18 + .46 * uWakeSurge) * sin(uTime * .48);
            float gap = .010 + max(0.0, along) * (.09 + .16 * uWakeSurge);
            float wisp = exp(-abs(abs(across - bend) - gap) / (.010 + .014 * uWakeSurge));
            wisp *= smoothstep(-.025, .04, along) * (1.0 - smoothstep(.14, .42 + .44 * uWakeSurge, along));
            float dist = length(vec2(along, across * 1.32));
            float swell = exp(-abs(dist - uWakeRadius) * 13.0) * smoothstep(-.10, .16, along);
            float wakeAlpha = (.40 * wisp + .46 * swell * uWakeSurge) * uWake;
            col = mix(col, vec3(.87, .97, 1.0), wakeAlpha / max(a + wakeAlpha, 1e-4));
            a = clamp(a + wakeAlpha, 0.0, .38);
          }

          float fishShade = max(fishAndBubbleSh, sharkShade);
          float sharkShare = sharkShade / max(fishAndBubbleSh + sharkShade, 1e-4);
          vec3 shadowColor = mix(fishColor, fishColor * vec3(.60, .69, .82), sharkShare);
          shadowColor = mix(shadowColor, vec3(.79, .91, .96), .62 * sharkLight);
          col = mix(col, shadowColor, fishShade / max(a + fishShade, 1e-4));
          a = min(.38 + .28 * sharkShade, a + max(fishAndBubbleSh * (.88 - .23 * uWake), sharkShade * .91));
          float cavityAlpha = sharkCavity * .39;
          col = mix(col, vec3(.086,.208,.342), cavityAlpha / max(a + cavityAlpha, 1e-4));
          a = min(.60, a + cavityAlpha);
          col = mix(col, specCol, patchAlpha / max(a + patchAlpha, 1e-4));
          a = clamp(a + patchAlpha * 0.85, 0.0, 0.60);

          float hiA = clamp(lightStrength, 0.0, 0.48);
          vec3 hiCol = sunHighlight * clamp(subtleDisp * 1.08 + vec3(0.36), 0.0, 1.0);
          col = mix(col, hiCol, hiA / max(a + hiA, 1e-4));
          a = clamp(a + hiA * 0.72, 0.0, 0.64);

          story(col,a,screen*vec2(uAspect*.5,.5),waterGrad,cMean,sharkShade,throatMask,sharkTeeth);
          tint(col,a,vec3(.83,.978,1.),.89*eyeFlash);
          float bottomFade=smoothstep(.22,.47,vUv.y)*(1.-smoothstep(310.85,314.7,uScore.x));
          gl_FragColor = vec4(col, a * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. CD 下方桌面同步水波光影（hue-fishtank-floor）
  // ---------------------------------------------------------------------------
  function buildFishtankFloorMaterial(THREE) {
    // 輕量 1×1 佔位紋理供動態幀 version 追蹤
    const dummyTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, THREE.RGBAFormat);
    dummyTex.needsUpdate = true;

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uWaveAmp: { value: 0.9 },
        uWarmth: { value: 0.12 },
        uPulse: { value: 0 },
        uRipple: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform float uWaveAmp;
        uniform float uWarmth;
        uniform float uPulse;
        uniform float uRipple;
        uniform float uOpacity;
        varying vec2 vUv;

        ${COMMON_WATER_GLSL}

        void main() {
          vec2 p = (vUv - 0.5) * 2.0;
          float d = length(p);
          float fade = smoothstep(1.0, 0.38, d);
          float t = uTime * 0.90;
          float amp = uWaveAmp * (0.85 + 0.42 * uPulse);

          vec3 caustRgb;
          vec2 dummyGrad;
          evalWaterCaustics(p * 1.25, t, amp, uPulse, uRipple, 0.0, 0.0, caustRgb, dummyGrad);
          float cMean = (caustRgb.r + caustRgb.g + caustRgb.b) / 3.0;

          vec3 waterShade = mix(vec3(0.60, 0.72, 0.85), vec3(0.74, 0.80, 0.88), uWarmth * 0.5);
          vec3 caustCol = mix(vec3(cMean), caustRgb, 0.66);
          vec3 hiCol = clamp(caustCol * 1.18 + vec3(0.28), 0.0, 1.0);

          float shA = clamp((0.50 - cMean) * 0.75, 0.0, 0.32);
          float hiA = clamp(smoothstep(0.32, 1.05, cMean) * (0.54 + 0.36 * uPulse + 0.18 * uRipple), 0.0, 0.76);

          vec3 col = mix(waterShade, hiCol, hiA / max(shA + hiA, 1e-4));
          float alpha = clamp(shA + hiA * 0.78, 0.0, 0.66) * fade * uOpacity;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    mat.map = dummyTex;
    let opacityBacking = 0;
    Object.defineProperty(mat, 'opacity', {
      get() { return opacityBacking; },
      set(v) {
        opacityBacking = v;
        mat.uniforms.uOpacity.value = v;
      },
      configurable: true,
    });
    return mat;
  }

  // ---------------------------------------------------------------------------
  // 3. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  function updateShark(u, aspect, time, state, mobile) {
    const pass = sharkPasses.find(p => time >= p.start && time < p.end);
    u.uWake.value = 0;
    u.uWakeSurge.value = 0;
    u.uSharkJaw.value = 0;
    u.uSharkStyle.value.set(0, 0, 0, time);
    if (!pass) return;

    const [noseX,noseY,heading]=hunt04(time,aspect,u.uFrame04.value,pass);
    const soft=state.reduced? .22:1;
    const win=(a,b,c,d)=>phrase(time,a,b,c,d);
    let rush=win(161.3,162.98,163.04,164.9)+win(244.93,245.59,245.72,247.4);
    for(const at of impacts04)rush+=win(at-.76,at,at+.07,at+.82);
    rush+=.74*win(223.02,224.52,224.84,226.1);
    const chase=win(202,208.823,220.9,227.9)+win(227.9,236.806,248,253);
    const approach=pass.shadow? .04+.37*win(115,122.32,124,135):clamp(.15+.51*chase+.49*rush+.43*win(158,162,164,171));
    const R=u.uFrame04.value.y;
    const size=R*(pass.shadow?1.57+1.23*approach:2.12+.65*approach+.31*rush*soft);
    const pitch=.032*Math.sin(.84*time)*soft-.094*rush+.39*win(213.628,215.416,216.16,217.163)+.052*win(218.245,218.696,219.9,220.9);
    const x=2*(noseX-.443*size*heading)/aspect;
    const y=2*(noseY-.443*size*pitch);
    const alpha=pass.shadow? .25+.36*approach:.54+.40*approach;
    u.uSharkCenter.value.set(x,y);
    u.uSharkSize.value.set(size/aspect,.51*size);
    u.uSharkMotion.value.set(heading,pitch,time*4.3,.071+.036*soft*rush);
    u.uSharkStyle.value.set(alpha,.029/size,approach,time);
    u.uSharkLightPhase.value=.5+.5*Math.sin(time*1.5);
    const bite=win(161.76,162.94,163.94,164.53)+win(244.42,245.52,246.45,247.6);
    let gape=bite*.93+.91*win(222.96,224.39,224.72,225.47);
    for(const at of impacts04)gape+=win(at-.88,at-.18,at+.76,at+1.13);
    u.uSharkJaw.value=pass.shadow?0:clamp(gape)*soft;
    u.uWakeNdc.value.set(x-heading*size/aspect,y);
    u.uWakeDirection.value.set(-heading,.08).normalize();
    u.uWake.value=soft*(.08+.25*rush)*pass.power;
    u.uWakeSurge.value=soft*rush;
    u.uWakeRadius.value=.13+.4*rush;
  }

  const vertex04=`precision highp float;

in float part;flat out float region;
#ifdef LEAD04
in vec4 facet;
uniform float scoreTime;
#endif
in vec3 pos;in vec3 normal;in vec2 UV;
uniform float time,aspect,size,yaw,pitch,kind,bank,jaw;uniform vec2 origin;
out vec3 N,V,P;out vec2 uv;
mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
float windowed(float t,float a,float b,float c,float d){
 return smoothstep(a,b,t)*(1.-smoothstep(c,d,t));
}
uniform vec4 intent;uniform vec4 motion; // glide, inspect, alert, sprint
uniform float travel,depth;
vec3 swim(vec3 p){
 float x=p.x,t=time,side=sign(p.z),z=abs(p.z);
 float tail=1.-smoothstep(-1.16,.36,x);
 float delay=tail*tail;
 float wave=travel+3.2*x;
 if(kind>.5){
  float gape=jaw;
  float lower=(1.-smoothstep(-.149,-.083,p.y))*smoothstep(.49,.696,x);
  float upper=smoothstep(-.102,-.043,p.y)*smoothstep(.55,.84,x);
  float tip=smoothstep(.78,.96,x);
  p.x-=.053*tip*tip;
  p.y+=.018*tip*smoothstep(-.054,.072,p.y);
  p.z*=1.+.15*tip;
  vec2 anchor=vec2(.52,-.102);
  p.xy=anchor+rot(lower*(.34-.423*gape)+upper*(.065*gape-.026))*(p.xy-anchor);
  float fin=smoothstep(.249,.49,z)*(1.-smoothstep(.29,.54,abs(x-.18)));
  p.y+=fin*(.025*sin(.93*t+side)+.029*side*sin(.43*t));
  // Turn from the head. Let the caudal fin follow the bank.
  float hinge=smoothstep(.48,.97,tail);
  float trailing=wave-.65*hinge;
  p.z+=delay*(.265+.056*gape)*sin(trailing)+.054*tail*sin(.61*t+1.46*x);
  p.xz=rot(.26*motion.x*delay)*p.xz;
  p.y+=.024*hinge*sin(trailing-.8);
  p.x+=delay*.027*cos(wave*2.);
 }else{
  float fin=smoothstep(.202,.348,z)*(1.-smoothstep(.28,.45,abs(x-.23)));
  float alarm=intent.x,coil=intent.y,look=intent.z,soar=intent.w;
  float finWave=1.29*travel+side*1.52+.28*sin(.68*t);
  float back=smoothstep(.28,.512,p.y);
  float breath=mix(sin(t*3.22+.31*sin(.65*t)),sin(t*5.28),alarm);
  float listen=smoothstep(.33,.91,x);
  p.z+=listen*(look*.071+.024*motion.y)*sin(1.7*t);
  p.y+=listen*(.019*motion.y+.018*look-.023*alarm);
  // Compression travels through the peduncle, then uncoils at the attack.
  p.z+=coil*.37*delay+.104*alarm*tail*sin(5.3*x+travel);
  p.x+=coil*.146*delay;
  p.x-=fin*(.086*alarm+.094*motion.w);
  p.z+=side*fin*(.068*soar-.055*alarm+.022*cos(finWave));
  p.y+=fin*(.037*sin(finWave+.61)-.021*soar);
  p.y+=.012*back*soar*sin(travel+2.5*x);
  float socket=1.-smoothstep(.078,.146,length(vec3(x-.704,p.y-.045,z-.158)));
  float scaleEye=part>0. && part<2.5?1.:socket;
  p.xy-=vec2(x-.704,p.y-.045)*.25*scaleEye;
  p.z-=side*(.008+.20*(z-.158))*scaleEye;
  p.y-=.024*exp(-75.*(x-.847)*(x-.847))*smoothstep(-.08,.13,p.y);
  p.y*=1.-.10*(1.-smoothstep(-.11,.028,p.y));
  p.x*=1.08;
  float lip=smoothstep(.873,.964,x)*(1.-smoothstep(.005,.05,abs(p.y+.10)));
  p.x+=lip*(.008+.005*breath);
  p.y+=lip*.006*breath;
  p.z*=1.+(.028+.025*alarm)*breath*exp(-59.*(x-.46)*(x-.46));
  p.z*=1.-.39*back;
  p.z+=.015*back*sin(3.4*x+travel*.64);
  p.y-=fin*(.103+.055*sin(finWave)+motion.z*.024);
  p.z+=side*fin*(.021+.036*cos(finWave)+motion.z*.051-.037*motion.w);
  p.x+=fin*(.046*sin(finWave+.46)-.069*motion.w);
  float energy=max(.095,.85-.57*motion.x-.22*motion.y-.35*motion.z+.52*motion.w+.23*alarm);
  float fan=1.-smoothstep(-.97,-.654,x);
  p.z+=energy*(delay*.266*sin(wave)+.068*fan*sin(wave-.97+3.5*p.y));
  p.x+=delay*.036*energy*cos(2.*wave)+.012*fan*sin(24.*p.y-time);
  p.y+=fan*.018*sin(13.*p.y+travel*.86);
  p.z+=.021*motion.y*smoothstep(.3,.97,x)*sin(1.3*t);
 }
 // The turn travels from the nose to the tail.
 float lag=time-tail*mix(.71,1.25,kind);
 p.xz=rot(.21*sin(.53*lag+kind)+.091*sin(1.28*lag)*(1.-kind))*p.xz;
 return p;
}
vec3 turn(vec3 p){
 float roll=.073*sin(time*.83)+.11*motion.y-.088*motion.w;
 p.yz=rot(pitch+roll)*p.yz;
 p.xy=rot(bank+.032*sin(time*.74+kind)+(1.-kind)*(.139*motion.y-.073*motion.z+.058*motion.w))*p.xy;
 p.xz=rot(yaw)*p.xz;
 return p;
}

void main(){
 vec3 q=vec3(pos.z,pos.y,-pos.x),n=vec3(normal.z,normal.y,-normal.x);
 vec3 b=normalize(cross(n,abs(n.y)<.88?vec3(0,1,0):vec3(1,0,0))),c=cross(n,b);
 vec3 center=swim(q);
 N=turn(normalize(cross(swim(q+.002*b)-center,swim(q+.002*c)-center)));
#ifdef LEAD04
 if(scoreTime>250. && scoreTime<273.){
   float id=mod(facet.w,18.);
   float seed=fract(.618034*(id+1.));
   // Tidal return. Edge cells form a loose silhouette before the centre closes.
   float outer=smoothstep(.12,.32,abs(facet.y)+.26*abs(facet.x));
   float drift=smoothstep(250.+seed*2.,257.6+.95*seed,scoreTime);
   float recall=smoothstep(259.93+.57*seed,264.11+1.2*seed,scoreTime);
   float start=264.11+3.25*(1.-outer)+1.23*seed;
   float weld=smoothstep(start,min(272.67,start+3.97),scoreTime);
   float loose=drift*(1.-weld);
   float phi=seed*6.283185+(time-250.)*(.12+.09*seed)+1.27*recall;
   float k=loose*(.58+.36*seed)*(1.-.77*recall);
   vec3 pivot=swim(facet.xyz);
   mat2 spin=rot(k*(seed-.5)*3.4);
   mat2 roll=rot(k*sin(phi)*1.45);
   vec3 d=center-pivot;
   if(facet.w>=18.)d-=.047*loose*n;
   d.xy=spin*d.xy;d.yz=roll*d.yz;
   vec3 nn=N;nn.xy=spin*nn.xy;nn.yz=roll*nn.yz;N=nn;
   vec3 tide=vec3(.52*facet.x+.37*cos(phi),.92*facet.y+.34*sin(phi)-.11*seed,.67*sin(phi+2.));
   vec3 spacing=vec3(.22*facet.x,.34*facet.y,.16*facet.z);
   center=pivot+d+k*mix(tide,spacing,recall)+loose*recall*spacing*.49;
 }
#endif
 vec3 p=turn(center)*size;
 V=vec3(0,0,3.5)-p; P=q;uv=UV;region=part;
 gl_Position=vec4(p.x/aspect,p.y,-p.z*.26,1.-p.z/3.5);vec2 screenOrigin=origin;
#ifndef LEAD04
 if(intent.z>.001){
  vec3 tip=turn(swim(vec3(.94952,.05454,.0018)))*size;
  screenOrigin=mix(origin,intent.xy-tip.xy/vec2(aspect,1.)/(1.-tip.z/3.5),intent.z);
 }
#endif
 gl_Position.xy+=screenOrigin*gl_Position.w;
}`;
  const fragment04=`precision highp float;

flat in float region;in vec3 N,V,P;in vec2 uv;
uniform sampler2D bg,paint,backSurface;
uniform float time,kind,size,fade,depth;
uniform vec2 res,env;
uniform bool backs;
out vec4 color;
uniform vec4 cue;
vec3 waterAt(vec2 a){
 vec4 layer=texture(bg,clamp(a,.001,.999));
 return layer.rgb+(1.-layer.a)*vec3(.97,.989,1.);
}
float sat(float x){return clamp(x,0.,1.);}
float line(float x,float sharp){return exp(-sharp*abs(x));}
void main(){
 vec3 n=normalize(N),v=normalize(V),r=reflect(-v,n);
 if(region>1.5 && region<2.5) discard;
 if(backs){
  color=vec4(.5+.5*n,clamp(.5+(3.5-V.z)/(2.6*size),.004,.996));return;
 }
 vec2 screen=gl_FragCoord.xy/res;
 vec3 behind=waterAt(screen);
 vec4 back=texture(backSurface,screen);
 float thick=back.w>.001 ? clamp((3.5-V.z)/size-(back.w-.5)*2.6,.01,1.45) : .05;
 vec3 bn=back.w>.001?back.xyz*2.-1.:-n;
 float rim=pow(1.-sat(dot(n,v)),2.);
 vec3 pigment=texture(paint,uv).rgb;
 float amber=smoothstep(.08,.46,pigment.r-pigment.b);
 float stripe=(1.-amber)*smoothstep(.17,.74,pigment.g);
 float fin=sat(smoothstep(.31,.494,abs(P.y))+smoothstep(.218,.351,abs(P.z))+(1.-smoothstep(-.81,-.61,P.x)));
 float eta=mix(.686,.757,stripe*(1.-kind));
 vec2 path=(refract(-v,n,eta)+v).xy*vec2(res.y/res.x,1.);
 vec2 bend=path*size*(.107+.63*min(thick,.79))*(1.-.41*fin);
 vec2 at=screen+bend;
 float curve=smoothstep(.08,.53,rim);
 float prism=pow(.5+.5*sin(4.7*r.x+3.2*r.y+bn.y*1.8+.42*time),4.)*curve;
 vec2 shift=bend*(.023+.32*prism)*(1.-.68*kind);
 vec3 glass=vec3(waterAt(at+shift).r,waterAt(at).g,waterAt(at-shift).b);
 vec3 echo=waterAt(screen-.48*bend+.045*bn.xy*size);
 glass=mix(glass,echo,min(.23,.22*thick+.05*curve));
 float lamp=pow(sat(dot(r,normalize(vec3(.37,.83,.46)))),68.);
 float edge=line(r.y+.21+.32*r.x+.093*sin(5.*r.x+.41*time),37.)*smoothstep(.04,.51,abs(r.x));
 float dark=line(r.y+.48+.32*r.x,10.)+.55*line(r.x+.70,13.);
 float soft=line(r.y-.52+.17*sin(4.*r.x+.4*time),20.);
 float twinkle=pow(sat(dot(r,normalize(vec3(-.47,.73,.42)))),143.);
 float sheen=.32*lamp+.25*edge+.16*soft+.74*twinkle;
 float light=sin(P.x*7.+time*.89+bn.y*2.9)+.51*sin(P.y*16.+n.y*2.-time*.75);
 float focus=line(light,12.)*(.24+.76*sat(n.y+.35));
 vec3 body;
 vec3 pearl=vec3(.83,.949,1.);
 if(kind<.5){
  float top=smoothstep(-.12,.36,P.y);
  float warm=(.071+.29*top+.27*curve)*amber*(1.-.65*fin);
  body=glass*mix(vec3(1.),vec3(1.27,.86,.59),warm);
  body+=vec3(.33,.133,.023)*warm;
  body+=pearl*(.019+.052*soft+.044*env.y)*stripe;
  body-=vec3(.187,.144,.103)*dark*(.44+.56*env.x);
  body*=1.-.205*rim-.055*max(-n.y,0.)-.10*env.x*thick;
  vec2 grid=vec2(38.*P.x,52.*P.y);
  grid.x+=.5*mod(floor(grid.y),2.);
  float scales=line(length(fract(grid)-vec2(.5,.87))-.523,16.);
  float grain=sin(112.*atan(P.y+.021,P.x+.605)+.24*time);
  body+=pearl*(.119*scales*soft*(1.-fin)+.021*fin*grain+.164*focus);
  vec3 spectral=.52+.48*cos(8.*r.x+6.*r.y+2.*bn.y+vec3(.42,2.49,4.58));
  body=mix(body,spectral,.44*prism*(.30+edge+soft));
  body+=.092*prism*spectral;
  body-=env.x*vec3(.154,.103,.061)*fin*(.42+.58*abs(n.y));
  body+=env.y*pearl*fin*(.043+.058*abs(n.y));
  // Colour lives in the thick part of the glass, leaving clear fins.
  float small=1.-smoothstep(.13,.34,size);
  float honey=small*amber*(1.-fin)*(.52+.48*top);
  body*=1.-honey*vec3(.0,.128,.28);
  body+=honey*(vec3(.164,.061,.012)+env.y*vec3(.42,.14,-.068));
  body+=cue.z*(1.-fin)*stripe*vec3(.23,.207,.15);
  body+=top*rim*vec3(1.,.84,.63)*(.046+.086*small);
  body+=small*focus*pearl*(.079+.12*cue.x);
  body-=small*vec3(.115,.068,.025)*rim*(1.-top);
  if(region>2.5){body=glass*.57;sheen*=.33;}
 }else{
  float value=dot(pigment,vec3(.33,.47,.2));
  float tooth=smoothstep(.71,.96,value)*smoothstep(.58,.72,P.x)*(1.-smoothstep(-.06,.025,P.y));
  vec3 blue=mix(vec3(.052,.253,.38),vec3(.72,.894,.95),smoothstep(.024,.86,value));
  blue=mix(blue,vec3(.13,.19,.265),amber*.79);
  body=mix(glass*blue,glass,.45+.11*rim);
  body-=vec3(.086,.061,.047)*dark;
  body+=pearl*(.063*max(n.y,0.)+.038*focus+.026*(1.-smoothstep(-.42,.04,P.y)));
  body*=1.-.17*tooth;
  sheen*=.48-.21*tooth;
  body=mix(body,behind,depth*(.26+.13*depth));
 }
 float dim=env.y;
 float aqua=pow(max(0.,dot(r,normalize(vec3(-.85,.43,.28)))),6.);
 float outline=sqrt(rim)*(.31+.69*sat(.57+.46*n.y+.19*sin(P.x*9.+time*.56)));
 body+=pearl*(sheen*(1.-.39*env.x)+rim*.066+dim*(.12*aqua+.42*outline+.089*max(0.,n.y)));
 body-=vec3(.18,.132,.10)*outline*env.x;
 body-=vec3(.19,.141,.094)*rim*env.x;
 // Local coordinates keep both lenses attached throughout the swim cycle.
 vec2 lensXY=kind<.5 ? (P.xy-vec2(.704,.0455))/.072 :
                       (P.xy-vec2(.774,.023))/vec2(.023,.022);
 float radius=length(lensXY);
 float eye=kind<.5 ? float(region>.5 && region<1.5) :
              (1.-smoothstep(.69,1.16,radius))*smoothstep(.11,.145,abs(P.z));
 if(eye>0.){
  vec2 u=lensXY/max(1.,radius);
  vec2 axis=vec2(sign(P.z)*u.x,u.y);
  vec2 ray=(axis*.064+n.xy*.03)*size*vec2(res.y/res.x,1.);
  vec3 clear=waterAt(screen-ray);
  float lip=smoothstep(.61,.96,radius);
  vec3 lens=mix(clear,behind,.19)*mix(vec3(.90,.98,1.),vec3(.59,.83,.96),kind);
  lens+=pearl*(.042+.083*env.y+.085*max(-u.y,0.));
  lens*=1.-(.11+.18*env.x)*lip;
  float ring=exp(-11.*abs(radius-.84))*(.43+.57*abs(u.y));
  float arc=exp(-13.*abs(radius-.62))*smoothstep(.08,.62,dot(axis,normalize(vec2(-.56,.83)+.37*r.xy)));
  vec3 fire=.5+.5*cos(6.*axis.y+4.*r.x+vec3(.2,2.3,4.4));
  float flash=pow(sat(.5+.5*sin(time*1.7+2.*r.x+3.*r.y)),8.);
  lens+=pearl*(.104*ring+.23*arc+.17*lamp+.15*soft)+.17*fire*flash*ring;
  body=mix(body,lens*mix(vec3(1.),vec3(.79,.84,.89),kind),eye*(.87-.25*kind));
 }

 // A travelling caustic catches the thin fins and rolls underneath the belly.
 float sweep=P.x+.32*P.y+.095*sin(9.*P.y+3.*n.y)-1.32*sin(time*1.02+.53*kind);
 float catchLight=exp(-88.*sweep*sweep)*(.28+.72*abs(r.y));
 float jewel=pow(sat(.5+.5*cos(14.*r.x+7.*n.y+time)),7.)*catchLight;
 float edgeWeight=sat(fin+.52*rim+.57*abs(n.y));
 float rescue=cue.w*exp(-52.*pow(abs(P.x+.28*P.y-mix(1.,-1.,smoothstep(272.7,275.9,time))),2.));
 vec3 flash=.61+.38*cos(vec3(.12,2.21,4.31)+5.*r.y+2.*time);
 body+=pearl*rescue*(.16+.29*edgeWeight);
 if(kind<.5 && time>259.93 && time<273.){
   float wave=1.1-2.24*smoothstep(263.8,272.67,time);
   float seam=exp(-42.*(P.x-wave)*(P.x-wave))*(.04+.12*edgeWeight);
   body+=pearl*seam*(.55+.45*cue.y);
 }
 body+=edgeWeight*(pearl*catchLight*(.105+.31*cue.y)+flash*jewel*(.19+.48*cue.x))+.37*rescue*flash;
 body+=cue.z*(.016+.063*rim)*pearl;
 body-=cue.z*vec3(.16,.10,.061)*(fin*.56+rim*.6);
 color=vec4(body,fade);

}
`;
  // 04 only. Draw into the same viewport as the tank and composite at wall depth.
  // The album keeps its usual depth test, even while the camera tracks the exit.
  function loadSchool(THREE,owner){
      if(!owner.loading){
        owner.loading=makeCrystalSchool(THREE,owner).then(school=>{owner.school=school;})
          .catch(err=>console.warn('04 fallback',err));
      }
  }
  async function makeCrystalSchool(T,rig){
    const water=new T.Scene(), actors=new T.Scene(), camera=new T.Camera();
    const plate=new T.Mesh(rig.wallMesh.geometry,rig.wallMat);
    plate.matrixAutoUpdate=false;plate.frustumCulled=false;water.add(plate);
    const uniforms=rig.wallMat.uniforms;
    // Split the indexed shell into irregular cells. Duplicate only vertices on seams.
    function facets04(geo){
      const pos=geo.getAttribute('pos'),idx=geo.index.array;
      const seeds=[];
      for(let j=0;j<6;j++)for(let k=0;k<3;k++){
        const i=j*3+k;
        seeds.push([(j-2.5)*.34+.076*Math.cos(7*i),(k-1)*.255+.057*Math.sin(4*i),.074*Math.sin(8*i)]);
      }
      const remap=new Map(),old=[],cells=[],order=[];
      for(let f=0;f<idx.length;f+=3){
        let x=0,y=0,z=0;
        for(let j=0;j<3;j++){const v=idx[f+j];x+=pos.array[v*3+2]/98301;y+=pos.array[v*3+1]/98301;z-=pos.array[v*3]/98301;}
        let best=Infinity,key=0;
        for(let j=0;j<seeds.length;j++){
          const a=seeds[j],d=(x-a[0])**2+(y-a[1])**2+(z-a[2])**2;
          if(d<best){best=d;key=j;}
        }
        for(let j=0;j<3;j++){
          const v=idx[f+j],code=18*v+key;
          if(!remap.has(code)){
            remap.set(code,old.length);old.push(v);
            cells.push(...seeds[key],key);
          }
          order.push(remap.get(code));
        }
      }
      // Extrude paired cell boundaries into thin translucent cut faces.
      const edges=new Map(),inner=new Map();
      function inset(v){
        if(inner.has(v))return inner.get(v);
        const index=old.length;
        old.push(old[v]);cells.push(cells[4*v],cells[4*v+1],cells[4*v+2],cells[4*v+3]+18);
        inner.set(v,index);return index;
      }
      function side(i,j){order.push(j,i,inset(i),j,inset(i),inset(j));}
      for(let f=0;f<idx.length;f+=3)for(let k=0;k<3;k++){
        const i=f+k,j=f+(k+1)%3;
        const a=idx[i],b=idx[j],code=Math.min(a,b)*65536+Math.max(a,b);
        const h=edges.get(code);
        if(h===undefined){edges.set(code,i);continue;}
        const g=h-h%3+(h+1)%3;
        if(cells[4*order[i]+3]!==cells[4*order[h]+3]){
          side(order[i],order[j]);side(order[h],order[g]);
        }
        edges.delete(code);
      }
      const g=new T.BufferGeometry();
      for(const name of ['pos','normal','UV','part']){
        const a=geo.attributes[name],n=a.itemSize,out=new a.array.constructor(n*old.length);
        for(let i=0;i<old.length;i++)for(let k=0;k<n;k++)out[i*n+k]=a.array[old[i]*n+k];
        g.setAttribute(name,new T.BufferAttribute(out,n,a.normalized));
      }
      g.setIndex(order);g.setAttribute('position',g.attributes.pos);
      g.setAttribute('facet',new T.BufferAttribute(new Float32Array(cells),4));
      return g;
    }
    async function model(name,kind){
      const path='assets/tank04/'+name;
      const image=new Image();image.src=path+'.webp';
      const pair=await Promise.all([fetch(path+'.bin').then(r=>{
        if(!r.ok)throw Error('04 '+r.status);
        return r.arrayBuffer();
      }),image.decode()]);
      const data=pair[0],counts=new Uint32Array(data,0,2),n=counts[0],m=counts[1];
      if(8+n*14+m*2!==data.byteLength)throw Error('04 mesh');
      const geo=new T.BufferGeometry(),tex=new T.Texture(image);
      tex.flipY=false;tex.needsUpdate=true;
      const p=new Int16Array(3*n),norm=new Int8Array(3*n),uv=new Uint16Array(2*n),id=new Uint8Array(n);
      const a=new Int16Array(data,8,n*7),b=new Int8Array(data,8,n*14);
      for(let i=0;i<n;i++){
        for(let k=0;k<3;k++){p[i*3+k]=a[i*7+k];norm[i*3+k]=b[i*14+6+k];}
        id[i]=b[i*14+9];uv[2*i]=a[7*i+5];uv[2*i+1]=a[7*i+6];
      }
      geo.setIndex(new T.BufferAttribute(new Uint16Array(data,8+n*14,m),1));
      for(const [key,array,num] of [['pos',p,3],['normal',norm,3],['UV',uv,2],['part',id,1]]){
        geo.setAttribute(key,new T.BufferAttribute(array,num,key!=='part'));
      }
      geo.setAttribute('position',geo.attributes.pos);
      const mat=new T.RawShaderMaterial({glslVersion:T.GLSL3,
        vertexShader:vertex04,fragmentShader:fragment04,uniforms:{
          kind:{value:kind},paint:{value:tex},res:{value:new T.Vector2()},bg:{value:null},
          env:{value:new T.Vector2()},backSurface:{value:null},backs:{value:false},
          motion:{value:new T.Vector4()},origin:{value:new T.Vector2()},cue:{value:new T.Vector4()},
          intent:{value:new T.Vector4()}
        }});
      for(const key of ['time','aspect','size','yaw','pitch','bank','fade','depth','travel','jaw'])mat.uniforms[key]={value:0};
      if(!kind){
        mat.defines={LEAD04:1};mat.uniforms.scoreTime={value:0};
      }
      const mesh=new T.Mesh(kind?geo:facets04(geo),mat);mesh.frustumCulled=false;actors.add(mesh);
      return mesh;
    }
    const [lead,hunter]=await Promise.all([model('reef',0),model('white',1)]);
    const bg=new T.WebGLRenderTarget(1,1,{depthBuffer:false}),back=new T.WebGLRenderTarget(1,1),front=new T.WebGLRenderTarget(1,1);
    const far04=new T.WebGLRenderTarget(1,1);
    const display=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({},uniforms,
      {uPlanePass:{value:0},farFish:{value:far04.texture},farAlpha:{value:0},mouth:{value:new T.Vector2()},ocean:{value:bg.texture},animals:{value:front.texture},fishPose:{value:new T.Vector4()}}),vertexShader:rig.wallMat.vertexShader,
      fragmentShader:`varying vec4 vClip;uniform sampler2D ocean,animals;uniform float uOpacity,uPlanePass;
      uniform vec4 fishPose,uScore,uFrame04,uBowl,uAccent,uSong;uniform sampler2D farFish;uniform float farAlpha,uTime;uniform vec2 mouth;
      uniform float uAspect;
${optics04}
      void main(){
        vec2 uv=vClip.xy/vClip.w*.5+.5;
        vec4 w=texture2D(ocean,uv),f=texture2D(animals,uv);
        vec2 scale=vec2(uAspect,1.),p=(uv-.5)*scale;
        float t=uScore.x;
        // Water target uses premultiplied RGB. Composite glass in straight colour.
        w.rgb/=max(.0001,w.a);
        if(farAlpha>.001){
          vec2 z=(p-vec2(uFrame04.x,.143))/vec2(uBowl.x,uFrame04.y);
          float lens=(1.-smoothstep(.91,1.,length(z)))*(1.-smoothstep(.56,.61,z.y))*(1.-smoothstep(220.17,227.27,t));
          vec2 pick=uv-z*(.012+.023*dot(z,z))*lens/scale;
          if(t>=210.39 && t<222.9){
            vec2 delta=p-vec2(uFrame04.x+.62*uBowl.x,.231);
            float az=atan(delta.y,delta.x+.00001);
            float face=floor(az*1.43239449+.5);
            pick+=vec2(cos(face*2.7),sin(face*2.7))*.012*lens*uBowl.y
              *(1.-smoothstep(.03,.086+.22*uBowl.y,length(delta)))/scale;
          }
          float mist=gate(t,112.,114.,118.,123.)+.59*gate(t,124.,133.,137.,139.);
          vec2 blur=vec2(.0027+.0034*lens+.009*mist)/scale;
          vec4 h=texture2D(farFish,pick)*.44;
          h+=.14*(texture2D(farFish,pick+blur)+texture2D(farFish,pick-blur)
                  +texture2D(farFish,pick+vec2(blur.x,-blur.y))+texture2D(farFish,pick+vec2(-blur.x,blur.y)));
          if(mist>.01){
            vec2 ax=vec2(blur.x,0.),ay=vec2(0.,blur.y);
            vec4 haze=texture2D(farFish,pick+ax)+texture2D(farFish,pick-ax)
                     +texture2D(farFish,pick+ay)+texture2D(farFish,pick-ay);
            h=mix(h,haze*.25,.46*mist);
          }
          tint(w.rgb,w.a,mix(h.rgb,vec3(.66,.84,.93),.16*lens),h.a*(1.-.26*lens));
        }
        vessel(w.rgb,w.a,p,t,uFrame04.x);
          if(t>81.10 && t<87.61){
            for(int k=0;k<10;k++){
              float at=k==0?81.50:k==1?81.81:k==2?82.48:k==3?83.14:k==4?83.54:
                       k==5?84.06:k==6?84.89:k==7?85.56:k==8?86.10:86.77;
              float dt=t-at;
              if(dt<-.38 || dt>.82)continue;
              float lane=.39*sin(float(k)*2.38+.75);
              vec2 off=p-vec2(uFrame04.x+lane*uBowl.x,.143+waterY04(lane)*uFrame04.y);
              if(dt<0.){
                float h=-dt;
                pearl(w.rgb,w.a,(off-vec2(0.,.005+.62*h-.58*h*h))*vec2(1.,.69),.0085,smoothstep(-.38,-.26,dt));
              }else{
                float r=length(off*vec2(1.,4.6));
                float e=r-.147*dt;
                float k0=(1.-smoothstep(.05,.82,dt))*uSong.x;
                tint(w.rgb,w.a,vec3(.23,.51,.61),.71*k0*exp(-159.*abs(e+.006)));
                tint(w.rgb,w.a,vec3(1.),k0*(exp(-244.*abs(e))+.35*exp(-262.*abs(e+.027))));
              }
            }
          }
        if(t>36.26 && t<38.4){
          float age=t-36.26;
          vec2 d=p-vec2(uFrame04.x+.22*uBowl.x,.143+waterY04(.22)*uFrame04.y);
          float r=length(d*vec2(1.,5.6))-.105*age;
          float ring=exp(-225.*abs(r))+.48*exp(-214.*abs(r+.039));
          tint(w.rgb,w.a,vec3(1.),ring*gate(age,0.,.09,.53,1.95));
          for(int i=0;i<4;i++){
            float k=float(i);
            pearl(w.rgb,w.a,d-vec2(.015*sin(4.*k+age*7.),.028*age-.016*k),.004+.001*k,gate(age,.04,.28,.56,1.15)*step(d.y,0.));
          }
        }
        if(t>54.111 && t<58.6){
          float age=t-54.111;
          float up=.047*age+.012*age*age;
          vec2 c=mouth+vec2(.009+.011*sin(age*1.95),up);
          float lane=(c.x-uFrame04.x)/uBowl.x;
          float surface=.143+waterY04(lane)*uFrame04.y;
          float r=(.014+.0036*age)*(.52+.48*smoothstep(0.,.064,age));
          float hit=smoothstep(-.014,.008,c.y+r-surface);
          if(uPlanePass>.5){
            vec4 bead=vec4(0.);
            pearl(bead.rgb,bead.a,(p-c)*vec2(1.,1.+.065*sin(age*12.)),r,1.-hit);
            gl_FragColor=vec4(bead.rgb,bead.a*uOpacity);return;
          }
          if(uPlanePass>-.5)pearl(w.rgb,w.a,(p-c)*vec2(1.,1.+.065*sin(age*12.)),r,1.-hit);
          float d=c.y+r-surface;
          float ring=length((p-vec2(c.x,surface))*vec2(1.,5.))-.84*d;
          tint(w.rgb,w.a,vec3(1.),hit*(1.-smoothstep(.0,.085,d))*exp(-230.*abs(ring)));
        }
        w.rgb*=w.a;
        if(fishPose.w>.001){
          // Sample the actual moving mesh in the curved inner wall.
          float lat=(p.y-.143)/uFrame04.y;
          float edge=uFrame04.x+uBowl.x*sqrt(max(0.,1.-lat*lat));
          float band=edge-p.x;
          float gap=edge-fishPose.x-.493*fishPose.z;
          float mirror=fishPose.w*(1.-smoothstep(.014,.135,gap))*(1.-smoothstep(.35,.66,abs(lat)));
          if(band>-.07 && band<.175 && mirror>.001){
            vec2 sampleP=vec2(edge-abs(band)*2.48-gap*.75,p.y+.24*(p.y-fishPose.y));
            vec4 ghost=texture2D(animals,sampleP/scale+.5);
            float k=mirror*ghost.a*.52*(1.-smoothstep(.0,.15,band))*smoothstep(-.07,-.014,band);
            w.rgb=mix(w.rgb,ghost.rgb*vec3(.79,.93,1.),k);w.a=mix(w.a,1.,k);
            w.rgb+=vec3(.075,.095,.11)*exp(-265.*abs(band-.012))*mirror;
          }
        }
        // A narrow pressure wave crosses the lens after the nose goes through.
        if(t>220.17 && t<227.27){
          float elapsed=t-220.17;
          float age=elapsed-.36*gate(elapsed,.13,.75,.81,2.6)*uSong.x;
          vec2 focus=vec2(mix(uFrame04.x+.62*uBowl.x,.055*min(uAspect,.94),smoothstep(220.17,226.8,t)),.231);
          vec2 d=p-focus;
          float radius=length(d);
          float arc=atan(d.y,d.x+.00001);
          float crest=radius-(.014+.35*age+.107*(1.-exp(-6.*age)))+.007*sin(6.*arc+age);
          float curl=exp(-31.*abs(crest+.072))*(.5+.5*sin(7.*arc+3.*age));
          float surge=exp(-49.*abs(crest))*smoothstep(0.,.12,age)*(1.-smoothstep(.67,1.63,age))*uSong.x;
          vec2 warp=(.026*surge*d+.009*curl*vec2(-d.y,d.x)*surge)/(.015+radius)/scale;
          vec4 bent=texture2D(ocean,uv+warp);
          bent.r=texture2D(ocean,uv+warp*1.27).r;
          w=mix(w,bent,surge);
          w.rgb+=vec3(.15,.21,.23)*surge*(.62+.31*cos(5.*arc+age)+.22*sin(9.*arc-2.*age)+.29*uAccent.z);
          float spray=smoothstep(.02,.16,age)*(1.-smoothstep(4.28,6.4,age))*uSong.x;
          // Near shards drift past the lens, with only their bevels catching light.
          for(int j=0;j<5;j++){
            float id=float(j),b=age-id*.54;
            if(b<0. || b>2.47)continue;
            float side=mod(id,2.)*2.-1.;
            float a=.52*id+b*(1.1+.09*id);
            float size=.008+.015*b*b;
            vec2 z=(d-vec2(side*(.026+.077*b+.108*b*b)*min(1.,uAspect),(.074*sin(id*4.)+.092*b-.052*b*b)))/size;
            if(dot(z,z)>3.)continue;
            z=mat2(cos(a),sin(a),-sin(a),cos(a))*z;
            z.x/=max(.12,abs(cos(a*1.45)));
            float sd=max(max(.85*z.x-.36*z.y,-z.x-.23*z.y),max(z.y*.49,-z.y*.69+.28*z.x))-.48;
            float life=spray*smoothstep(.04,.39,b)*(1.-smoothstep(1.21,2.4,b));
            float k=life*(.28+.49*pow(.5+.5*sin(a*4.),6.))*exp(-20.*abs(sd));
            vec3 edgeCol=.79+.2*cos(vec3(0.,2.1,4.2)+a*5.+z.y);
            f.rgb=mix(f.rgb,edgeCol,k);w.rgb=mix(w.rgb,edgeCol,k);w.a=mix(w.a,1.,k);
          }
        }
        if(uPlanePass>.5){
          gl_FragColor=vec4(f.rgb,f.a*uOpacity);
          return;
        }
        if(uPlanePass<-.5 && t>=220.17)f=vec4(0.);
        float a=f.a+w.a*(1.-f.a);
        gl_FragColor=vec4((f.rgb*f.a+w.rgb*(1.-f.a))/max(a,.0001),a*uOpacity);
      }`});
    const dims=new T.Vector2(),clear=new T.Color();
    function draw(renderer,view,mobile){
      const u=uniforms,t=u.uScore.value.x,L=u.uLead.value,S=u.uSharkStyle.value;
      const soft=u.uSong.value.x,aspect=u.uAspect.value;
      const win=(a,b,c,d)=>phrase(t,a,b,c,d);
      const flight=win(219.084,219.82,220.28,221.35)+win(222.0,223.29,224.9,227.3);
      const recoil=win(62.45,62.63,62.79,63.68)+win(220.11,220.33,220.58,221.27);
      const gather=win(217.546,218.358,219.093,219.66);
      const free=win(226.18,231.462,236.806,241.258)+win(265,273,275.5,277)+ramp(t,287.5,296);
      const near=win(222.5,224.15,224.52,227.37);
      const alarm=u.uLife.value.w+soft*(gather+.72*recoil+.42*win(202,205.647,208.823,211.181));
      const pulse=u.uAccent.value.z,glint=u.uAccent.value.x;
      const held=win(52,54.05,54.58,55.9)+win(60,62.1,62.47,63.1)+win(88,89.1,90.2,91.4)+win(104.9,107,112,115)+win(198,199.76,201,203)+win(281,282,283.2,285);
      const fear=win(121,122.32,126,130)+win(159,162.69,164.2,169)+win(206.706,210.38,214.946,217.884)+win(239.032,245.59,249,253);
      const peek=win(43,46,47,49)+win(99,100,101,104)+win(187,190,191,193)+win(280,281.89,282.6,284.97);
      display.uniforms.fishPose.value.w=0;
      const calm=clamp(held+free+gather+win(120,122,126,131));
      renderer.getDrawingBufferSize(dims);
      const ratio=Math.min(1,(mobile?1100:1680)/Math.max(dims.x,dims.y));
      const w=Math.max(2,Math.round(dims.x*ratio)),h=Math.max(2,Math.round(dims.y*ratio));
      u.uScreen04.value=h;
      const softTime=u.uTime.value;
      for(const mesh of [lead,hunter]){
        const shark=mesh===hunter,U=mesh.material.uniforms;
        mesh.visible=shark?S.x>.002:u.uLife.value.x>.002;
        if(!mesh.visible)continue;
        U.res.value.set(shark?Math.ceil(w*.58):w,shark?Math.ceil(h*.58):h);U.aspect.value=aspect;U.time.value=softTime;
        U.env.value.set(.68-.48*u.uScore.value.z,.37*u.uScore.value.z);
        U.cue.value.set(glint,pulse,near*soft,win(272.65,273.3,275.68,276.24));
        U.bg.value=bg.texture;
        if(shark){
          const m=u.uSharkMotion.value;
          U.origin.value.copy(u.uSharkCenter.value);
          U.size.value=u.uSharkSize.value.x*aspect;
          U.yaw.value=-Math.acos(Math.max(-1,Math.min(1,m.x)));
          U.pitch.value=.065*Math.sin(softTime*.82);U.bank.value=m.y;
          U.depth.value=1-S.z;U.fade.value=S.x;
          // Lock the animated snout to the refracted point only at physical contact.
          let contact=0;
          for(const at of impacts04)contact+=win(at-.37,at,at+.034,at+.39);
          const radius=u.uFrame04.value.y;
          const dy=.088/radius, bend=.012+.023*(.62*.62+dy*dy);
          U.intent.value.set(2*(u.uFrame04.value.x+.62*(radius-bend))/aspect,2*(.231-dy*bend),contact,0);
          U.motion.value.set(soft*Math.sin(softTime*.91),0,0,0);
          U.jaw.value=u.uSharkJaw.value;
          let drive=softTime*2.18+.54*soft*Math.sin(.93*t);
          for(const hit of impacts04)drive+=soft*3.1*ramp(t,hit-.96,hit+.24);
          U.travel.value=drive+4*soft*ramp(t,244.375,245.8);
        }else{
          U.scoreTime.value=t;
          let turn=Math.acos(Math.max(-1,Math.min(1,L.w)));
          const oceanSize=(1-.25*win(250,257,263,272))*Math.min(.732*aspect*leadScale04(t),L.z*(1.09+.22*near+.08*free),
            lerp(2,1.31*u.uBowl.value.x,win(34,42,66,70)));
          const R=u.uBowl.value.x,C=u.uFrame04.value.x;
          const size=lerp(.398*R,oceanSize,ramp(t,220.17,226.8));
          let x=L.x-.092*L.z*L.w-.026*recoil*soft;
          const wall=u.uFrame04.value.x+u.uBowl.value.x;
          const touch=win(57.2,62.47,62.48,63.83);
          x=lerp(x,wall-.49*size, touch);
          const longing=win(105,109,113.6,116)+win(179,183.9,184,185.6);
          x=lerp(x,wall-.51*size,longing);
          x-=Math.min(.94,aspect)*(.12*win(117,122.32,124,132)+.09*win(213.063,216.996,218.204,219.057))*soft;
          x+=Math.min(.94,aspect)*.10*win(227.3,232.353,233.021,239.032)*soft;
          const breathe=win(86.3,89.1,89.64,91.45);
          const stare=win(197.2,199.76,200.1,202.7);
          x=lerp(x,u.uFrame04.value.x+.62*u.uBowl.value.x-size*.49,stare);
          let y=L.y+.016*near*soft+.009*held*soft*Math.sin(1.84*t);
          const flee=win(209.78,210.19,210.898,212.781)+win(215.699,216.028,217.095,217.974);
          y-=.06*win(120.6,122.3,123,125.6)*soft;
          x+=.34*R*win(120.6,122.4,124,129)*soft;
          x+=u.uBowl.value.x*(.17*flee+.12*win(162.98,163.52,164,166)+.16*win(245.59,246.34,247,249))*soft;
          const study=win(96.5,99.9,100.4,103.3);
          x=lerp(x,u.uFrame04.value.x-.12*u.uBowl.value.x-.38*size,study);
          y=lerp(y,.143+.28*u.uFrame04.value.y,study);
          x=lerp(x,u.uFrame04.value.x-.048*size,breathe);
          y=lerp(y,.143+.577*u.uFrame04.value.y-.217*size,breathe);
          y=lerp(y,.231,stare);
          // Hold for a fraction of a beat, slip below the bite, then turn back.
          const flinch=win(120,121.78,122.19,123.1)+win(160.8,162.17,162.54,163.46);
          const dive=win(122.13,122.84,123.6,127)+win(162.49,163.21,164.12,167.4);
          x=lerp(x,C+.18*R,flinch);
          y=lerp(y,.143+.13*R,flinch);
          x=lerp(x,C+R*(t<150?-.44:.57),dive);
          y=lerp(y,.143-.39*R,dive);
          turn=lerp(turn,t<150?3.04:.08,dive);
          // Limit both extremities, including the low tip of the tail in a bank.
          const inside=win(36.35,37.42,218.786,220.17);
          if(inside>0){
            const center=u.uFrame04.value.x,rx=u.uBowl.value.x,ry=u.uFrame04.value.y;
            const ang=lerp(u.uLife.value.z,.51,breathe),dx=.51*size*Math.cos(ang)*L.w;
            const dy=.51*size*Math.sin(ang)*L.w;
            const cy=Math.min(y,.143+.57*ry-Math.abs(dy)-.153*size+.193*size*breathe);
            let left=-Infinity,right=Infinity;
            for(const side of [-1,1]){
              const vertical=(Math.abs(cy-.143+side*dy)+size*(side<0 ? .12 : .041))/ry;
              const reach=rx*Math.sqrt(Math.max(0,.942-vertical*vertical));
              left=Math.max(left,center-reach-side*dx);
              right=Math.min(right,center+reach-side*dx);
            }
            x=lerp(x,Math.max(left,Math.min(right,x)),inside);
            y=lerp(y,cy,inside);
          }
          // The opening faces left underwater. Cross the lip before righting the bowl.
          if(t<43){
            const dip=ramp(t,21,31),lift=ramp(t,29,36.3);
            const settle=ramp(t,36.3,43);
            const approach=lerp(-.59*aspect,C-.19*R,ramp(t,14,31));
            const glide=approach+.52*R*ramp(t,29,34)-.12*R*ramp(t,34,37);
            x=lerp(glide,x,settle);
            y=lerp(.15+.113*ramp(aspect,.91,1.32)*(1-ramp(t,23.7,28.2))+R*(-.24*dip+.31*lift-.21*win(31,34.4,35,38)+.058*Math.sin(.93*t)*soft),y,settle);
          }
          // Dodge just before the snout reaches the glass, then circle back to the breach.
          if(t>206.706 && t<221.7){
            const dodge=win(206.706,208.823,220.16,221.7);
            const knots=[[206.706,0,.14,1],[209.79,.49,.23,1],[210.522,.09,-.27,-1],
              [212.498,-.54,-.12,-1],[214.475,.14,.04,1],[215.708,.48,.19,1],
              [216.43,-.03,-.36,-1],[217.605,-.61,-.26,-1],[218.48,-.5,-.43,1],
              [219.4,.25,.05,1],[220.16,.39,.22,1],[220.53,.58,.28,1],[221.7,.37,.35,1]];
            let i=1;while(i<knots.length-1 && knots[i][0]<t)i++;
            const a=knots[i-1],b=knots[i],h=ramp(t,a[0],b[0]);
            x=lerp(x,C+R*lerp(a[1],b[1],h),dodge);
            y=lerp(y,.143+R*lerp(a[2],b[2],h),dodge);
            turn=lerp(turn,Math.acos(lerp(a[3],b[3],h)),dodge);
          }
          // The jaw closes behind the tail. A second pass misses underneath.
          const escape=win(222.46,224.33,224.47,226.73);
          const leap=win(224.29,225.11,225.45,227.26);
          const feint=win(242.149,244.88,245.08,245.76);
          const evade=win(245.07,245.71,246.61,249.18);
          x=lerp(x,C+.35*R+.56*size,escape);
          y=lerp(y,.143+.29*R,escape);
          x=lerp(x,C+.61*R,leap);
          y=lerp(y,.143+.78*R,leap);
          x=lerp(x,C-.32*R,feint);
          y=lerp(y,.143-.02*R,feint);
          x=lerp(x,C-.64*R,evade);
          y=lerp(y,.143+.51*R,evade);
          turn=lerp(turn,.18,evade);
          const bound=Math.max(.01,.478*aspect-size*.54);
          const hold=win(24,26,310,314);
          U.origin.value.set(2*lerp(x,Math.max(-bound,Math.min(bound,x)),hold)/aspect,
            2*y);
          U.size.value=size;
          // Pin the exhale to the snout at release, independent of the seek direction.
          const lip=display.uniforms.mouth.value;
          lip.set(C+.26*size,.153+.108*size);
          display.uniforms.fishPose.value.set(U.origin.value.x*aspect*.5,y,size,
            win(57.1,61.7,62.8,64.1)+win(105,109,113.6,116)+win(182,184,184.5,186));
          U.intent.value.set(fear*soft,gather*soft,peek*soft,free*soft);
          U.yaw.value=-turn-(.14*held+.37*peek)*Math.cos(turn)*soft-.49*near*soft;
          U.bank.value=lerp(.07-.31*win(23,27,30,32)+.29*win(32,34.5,36,38),lerp(u.uLife.value.z,.51,breathe),ramp(t,38,43))+.045*Math.cos(.87*softTime)*soft+soft*(.12*recoil+.48*win(224.18,224.7,224.9,225.75)+.51*win(245.07,245.44,245.57,246.25)-.36*dive);
          U.pitch.value=soft*(.23*Math.sin(turn)-.29*near+.08*free+.11*peek+.02*pulse);
          U.depth.value=0;U.fade.value=u.uLife.value.x*(1-.245*win(250,256.9,264.11,272.67));
          U.motion.value.set(Math.max(calm,flinch,feint,win(32,34,35,36)),held*soft,alarm,(flight+flee+dive+leap+evade+win(27.8,29.5,30.4,32))*soft);
          const rest=Math.max(0,Math.min(21,t-251));
          U.travel.value=softTime*3.56+soft*(-3.49*rest+2.1*ramp(t,122.12,123.13)+2.6*ramp(t,224.37,225.38)+3.8*ramp(t,216.16,217.163)+3.2*ramp(t,245.59,246.7)+.34*Math.sin(1.53*t)*(1-win(250,254,272,275))
            +3.1*ramp(t,117,121.8)+4.8*ramp(t,202,205.647)+3.7*ramp(t,212.593,215.322)+3.2*ramp(t,226.9,232.353)+2.44*ramp(t,62.46,63.86)
            +3.2*ramp(t,162.69,164.4)-4.6*ramp(t,218.204,219.188)-12*ramp(t,288,304)
            +4.2*ramp(t,210.19,212.122)+6.4*ramp(t,218.931,220.4)+8.3*ramp(t,222.12,226.38)+4.15*ramp(t,276.5,278.58));
        }
      }
      if(!lead.visible&&!hunter.visible){rig.wallMesh.material=rig.wallMat;return;}
      display.uniforms.farAlpha.value=hunter.visible?1:0;
      if(hunter.visible)far04.setSize(Math.ceil(w*.58),Math.ceil(h*.58));
      bg.setSize(w,h);back.setSize(mobile?Math.round(w*.7):w,mobile?Math.round(h*.7):h);front.setSize(w,h);
      const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha(),auto=renderer.autoClear,opacity=u.uOpacity.value;
      renderer.getClearColor(clear);
      try{
        renderer.autoClear=false;renderer.setClearColor(0,0);
        rig.wallMesh.updateMatrix();plate.matrix.copy(rig.wallMesh.matrix);plate.matrixWorldNeedsUpdate=true;
        u.uModels04.value=1;u.uOpacity.value=1;
        renderer.setRenderTarget(bg);renderer.clear();renderer.render(water,view);
        renderer.setRenderTarget(front);renderer.clear();
        for(const mesh of [hunter,lead]){
          if(!mesh.visible)continue;
          const other=mesh===hunter?lead:hunter,shown=other.visible;
          other.visible=false;
          const mat=mesh.material;
          mat.side=T.BackSide;mat.uniforms.backs.value=true;mat.uniforms.backSurface.value=null;
          renderer.setRenderTarget(back);renderer.clear();renderer.render(actors,camera);
          mat.side=T.FrontSide;mat.uniforms.backs.value=false;mat.uniforms.backSurface.value=back.texture;
          renderer.setRenderTarget(mesh===hunter?far04:front);
          if(mesh===hunter)renderer.clear();else renderer.clearDepth();
          renderer.render(actors,camera);
          other.visible=shown;
        }
        rig.wallMesh.material=display;
      }finally{
        u.uOpacity.value=opacity;u.uModels04.value=0;
        renderer.setRenderTarget(prev);renderer.setClearColor(clear,alpha);renderer.autoClear=auto;
      }
    }
    let tested=false;
    function prepare(prelink,scene,view,renderer){
      prelink(water,view,[plate],bg);
      prelink(scene,view,[new T.Mesh(rig.wallMesh.geometry,display)]);
      // Both sides of each fish are rendered into linear offscreen buffers.
      try{
        for(const side of [T.BackSide,T.FrontSide]){
          lead.material.side=hunter.material.side=side;
          prelink(actors,camera,[lead,hunter],front);
        }
      }finally{lead.material.side=hunter.material.side=T.FrontSide;}
      if(tested||renderer.compile.length!==3||rig.wallMesh.visible)return;
      const gl=renderer.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile');
      if(!ext)return;
      gl.flush();
      // Wait without blocking the playing song. Prime the water and each fish
      // in separate idle slices using our own tiny targets and private scenes.
      const until=performance.now()+46000;
      let part=0;
      function again(){
        setTimeout(()=>window.requestIdleCallback?requestIdleCallback(trial,{timeout:900}):trial(),180);
      }
      function trial(){
        const song=window.__hueCurrentTrack,player=window.audioPlayer;
        if(!song||song.num!=='03'||!player||rig.wallMesh.visible||gl.isContextLost()||
           performance.now()>until||player.duration-player.currentTime<1.5||
           window.__hueScreensaver.isFxOff())return;
        if(document.hidden||player.paused||player.seeking){again();return;}
        const object=[plate,lead,hunter][part];
        const links=renderer.properties.get(object.material).programs;
        if(!links||!links.size)return;
        for(const program of links.values()){
          if(!gl.getProgramParameter(program.program,ext.COMPLETION_STATUS_KHR)){again();return;}
        }
        const prior=renderer.getRenderTarget(),a=lead.visible,b=hunter.visible;
        try{
          if(!part){
            renderer.setRenderTarget(bg);
            renderer.render(water,view);
          }else{
            lead.visible=part===1;hunter.visible=part===2;
            const u=object.material.uniforms;
            u.aspect.value=1;u.size.value=.1;u.res.value.set(1,1);
            u.bg.value=bg.texture;u.backSurface.value=null;
            renderer.setRenderTarget(front);
            renderer.render(actors,camera);
          }
        }catch(err){console.warn('04 trial',err);return;}
        finally{
          lead.visible=a;hunter.visible=b;
          renderer.setRenderTarget(prior);
        }
        if(++part<3)again();else tested=true;
      }
      again();
    }
    return {draw,prepare,release(){rig.wallMesh.material=rig.wallMat;for(const target of [bg,front,back,far04])target.setSize(1,1);}};
  }

  window.__hueFXFactories['04']=function(T,scene,mobile,renderer,prelink,view){
    const r=ensureRig(T,scene,mobile);
    if(renderer.capabilities.isWebGL2){
      loadSchool(T,r);
      return r.loading.then(()=>{if(r.school)r.school.prepare(prelink,scene,view,renderer);});
    }
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildFishtankWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-fishtank-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    const floorMat = buildFishtankFloorMaterial(THREE);
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), floorMat);
    floorMesh.name = 'hue-fishtank-floor';
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.renderOrder = 0;
    floorMesh.visible = false;
    scene.add(floorMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      floorMesh,
      floorMat,
      forward: new THREE.Vector3(),
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 4. 2D 畫布極簡清澈日光背景（底部 y >= 0.89 柔順歸白）
  // ---------------------------------------------------------------------------
  window.__drawHueFishtank = function (ctx, width, height, time, liveBass, reduced) {
    // The progress ripple must not wait for the aquarium shader to compile.
    if(window.__hueResponse){
      let at=-1;
      for(const contact of impacts04)if(contact<=time)at=contact;
      window.__hueResponse.cue(4,time,at<0?0:phrase(time,at,at+.075,at+.11,at+.56),liveBass,at);
    }
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 極簡清澈日光白牆漸層（與 The Photons 素雅光學空間一致）
    const cx = width * 0.62;
    const cy = height * 0.18;
    const rad = Math.max(width, height) * 1.02;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.warmth > 0.30 ? '#fdfcf9' : '#f9fcff');
    g.addColorStop(0.42, '#eef3f9');
    g.addColorStop(0.78, '#e1e9f3');
    g.addColorStop(1, '#d5e0ec');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.88);

    // 下段在 CD 專輯以下提早平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.52, 0, height * 0.72);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.65, 'rgba(255,255,255,0.85)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.52, width, height * 0.48);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 5. 3D 場景同步入口（由 build_play_edition.py 每幀呼叫）
  // ---------------------------------------------------------------------------
  window.__syncHueFishtankScene = function (THREE, scene, camera, floor, active, opacity, mobile, playbackTime) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        if(rig.school && rig.wallMesh.visible)rig.school.release();
        rig.wallMesh.visible = false;
        rig.floorMesh.visible = false;
        rig.wallMat.uniforms.uSharkStyle.value.x = 0;
        rig.wallMat.uniforms.uWake.value = 0;
        rig.wallMat.uniforms.uWakeSurge.value = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48); // 穩居 3D 專輯與歌詞本後方
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;
    const time = Number.isFinite(playbackTime) ? playbackTime : s.time;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.06, wallHalfH * 2.06, 1);

    const wu = r.wallMat.uniforms;
    wu.uAspect.value = camera.aspect;
    // The lag ramps at <1 second per second; cues and audio remain on score time.
    const lag04=s.reduced ? 0 : .236*phrase(time,219.62,220.04,220.15,220.69);
    wu.uTime.value = s.reduced ? time*.35 : time-lag04;
    wu.uWarmth.value = s.warmth;
    wu.uLow.value=s.low;
    wu.uWavePos.value=s.wavePos;
    scoreTank(wu,time,s,camera.aspect,mobile);
    wu.uOpacity.value = opacity;
    updateShark(wu, camera.aspect, time, s, mobile);
    // CD 專輯以下不放置地板水波特效，保持下方完全乾淨純白
    r.floorMesh.visible = false;
    r.floorMat.opacity = 0;


    r.wallMesh.visible = true;
  };

  // 統一 2D/3D 背景派發器（讓後續各首曲目皆不增加 index.html 體積，並套用 Hi-Fi 音訊快起慢收阻尼）
  var __wrappedDrawCache = {};
  window.__hueBackdropDraw = function (track) {
    var raw = track === '01' ? window.__drawHueCaustic
      : track === '02' ? window.__drawHueIris
      : track === '03' ? window.__drawHueMajesty
      : track === '04' ? window.__drawHueFishtank
      : track === '05' ? window.__drawHueConquest
      : track === '06' ? window.__drawHueWeight
      : track === '07' ? window.__drawHueHero
      : track === '08' ? window.__drawHuePlaydead
      : track === '09' ? window.__drawHueDevour : null;
    if (!raw) return null;
    if (!__wrappedDrawCache[track] || __wrappedDrawCache[track]._raw !== raw) {
      var fn = function (ctx, width, height, time, liveBass, reduced) {
        var fx = window.__hueCinemaFX;
        if (fx && fx.outgoingTrack() && document.body.classList.contains('hue-prism-active')) return;
        var bass = fx && typeof fx.smoothBass === 'function' ? fx.smoothBass(liveBass, track) : liveBass;
        return raw(ctx, width, height, time, bass, reduced);
      };
      fn._raw = raw;
      __wrappedDrawCache[track] = fn;
    }
    return __wrappedDrawCache[track];
  };
  var lastVisualTime;
  // A cold jump can precede the ordinary pre-roll. Never wait for the
  // aquarium shader on the playback thread when parallel linking is available.
  function aquariumFade(T,scene,camera,renderer,mobile){
    if(!renderer||renderer.compile.length!==3)return 1;
    if(!rig)window.__prepareHueFX('04',T,scene,camera,renderer,mobile);
    if(!rig)return 1;
    const r=rig;
    if(r.ready04)return Math.min(1,(performance.now()-r.ready04)/650);
    if(r.checking04)return 0;
    const gl=renderer.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile');
    const links=renderer.properties.get(r.wallMat).programs;
    if(!ext||!links||!links.size){r.ready04=-Infinity;return 1;}
    const start=performance.now();
    function ready(){
      for(const p of links.values())if(!gl.getProgramParameter(p.program,ext.COMPLETION_STATUS_KHR))return false;
      return true;
    }
    if(ready()){r.ready04=-Infinity;return 1;}
    r.checking04=true;
    function check(){
      const track=window.__hueCurrentTrack;
      if(document.hidden||!track||track.num!=='04'||gl.isContextLost()||
         window.__hueScreensaver.isFxOff()){r.checking04=false;return;}
      if(performance.now()-start<45000&&!ready()){setTimeout(check,200);return;}
      r.checking04=false;r.ready04=performance.now();
      if(window.__wakeHue3D)window.__wakeHue3D(1100);
    }
    setTimeout(check,200);
    return 0;
  }

  window.__syncHueBackdropScene = function (THREE, scene, camera, floor, envMap, trackNum, opacity, mobile, renderer) {
    const audio = window.audioPlayer;
    const fx=window.__hueCinemaFX;
    const active=fx && trackNum && document.body.classList.contains('hue-prism-active');
    if (active) opacity*=fx.backdropMix(trackNum);
    const outgoing=active && fx.outgoingTrack();
    if (outgoing) trackNum=outgoing;
    const playbackTime=outgoing ? lastVisualTime : audio && audio.readyState>=1 ? audio.currentTime : undefined;
    if (active && !outgoing) lastVisualTime=playbackTime;
    if (window.__syncHueMorePrismScene) {
      window.__syncHueMorePrismScene(THREE, scene, camera, trackNum === '01', opacity, mobile, renderer, playbackTime);
    }
    if (window.__syncHueIrisScene) window.__syncHueIrisScene(THREE, scene, renderer, trackNum === '02', opacity, mobile);
    if (window.__syncHueMajestyScene) {
      window.__syncHueMajestyScene(THREE, scene, camera, floor, envMap, trackNum === '03', trackNum === '03' ? opacity : 0, mobile, renderer, playbackTime);
    }
    if(trackNum==='04'&&opacity>.002)opacity*=aquariumFade(THREE,scene,camera,renderer,mobile);
    if (window.__syncHueFishtankScene) window.__syncHueFishtankScene(THREE, scene, camera, floor, trackNum === '04', trackNum === '04' ? opacity : 0, mobile, playbackTime);
    if (window.__syncHueConquestScene) window.__syncHueConquestScene(THREE, scene, camera, floor, trackNum === '05', trackNum === '05' ? opacity : 0, mobile, playbackTime);
    if (window.__syncHueWeightScene) window.__syncHueWeightScene(THREE, scene, camera, floor, trackNum === '06', trackNum === '06' ? opacity : 0, mobile);
    const heroSelected = trackNum === '07';
    const heroWall = window.__syncHueHeroScene &&
      window.__syncHueHeroScene(THREE, scene, camera, floor, heroSelected, heroSelected ? opacity : 0, mobile, audio);
    if (window.__syncHuePlaydeadScene) window.__syncHuePlaydeadScene(THREE, scene, camera, floor, trackNum === '08', trackNum === '08' ? opacity : 0, mobile);
    if (window.__syncHueDevourScene) window.__syncHueDevourScene(THREE, scene, camera, floor, trackNum === '09', trackNum === '09' ? opacity : 0, mobile);
    if (opacity > 0.001 && window.__hueCinemaFX && typeof window.__hueCinemaFX.apply3DParallax === 'function') {
      window.__hueCinemaFX.apply3DParallax(scene, camera);
    }
    if (trackNum==='04' && rig && rig.wallMesh.visible && renderer && renderer.capabilities.isWebGL2){
      loadSchool(THREE,rig);
      if(rig.school)rig.school.draw(renderer,camera,mobile);
    }
    if (trackNum === '05' && window.__updateHueConquestRefraction) {
      window.__updateHueConquestRefraction(THREE, renderer, mobile, camera);
    }
    if (window.__syncHueGlassDog) {
      window.__syncHueGlassDog(THREE, scene, camera, renderer, heroWall, heroSelected, opacity, mobile, playbackTime);
    }
  };
})();

// Timings measured offline from HTDemucs stems of audio/05.mp3.
// Events use centiseconds * 10 + strength (1–9). Paired rows also store duration in centiseconds.
// Guitar hold lengths follow extracted pitches; unmatched attacks use a short glint. Vocal phrases use the local LRC and stem.
const HUE_CONQUEST_EVENTS = {
  kick: [
    10809, 11346, 11619, 12025, 12299, 12979, 13249, 13515, 13779, 14205, 14459, 14869, 15149, 15409, 15665,
    15939, 16619, 17298, 17569, 17835, 18099, 18515, 18789, 19469, 19989, 20539, 21079, 21619, 22159, 22709,
    23249, 23789, 24309, 24859, 25409, 25939, 26489, 27029, 27569, 28109, 28649, 29188, 29588, 30268, 30806,
    31069, 31475, 31719, 32409, 32689, 32975, 33249, 33909, 34218, 34599, 35139, 35679, 36219, 36759, 37299,
    37829, 38379, 38919, 39459, 39999, 40539, 41089, 41629, 42159, 42699, 43239, 43779, 44056, 44327, 44575,
    44736, 45438, 45965, 46209, 46615, 46849, 47569, 47839, 48105, 48389, 48785, 49029, 49439, 49719, 50265,
    50539, 50678, 50965, 51209, 51879, 52149, 52435, 52719, 53369, 53657, 54049, 54599, 54865, 55139, 55376,
    55677, 56197, 56759, 57299, 57557, 58388, 58926, 59189, 59859, 60538, 60808, 61085, 61359, 62009, 62409,
    62689, 63249, 63519, 63779, 64047, 64327, 64587, 65017, 65428, 65615, 65825, 66217, 67069, 67586, 67848,
    68265, 68519, 68929, 69188, 69458, 69735, 69988, 70659, 71049, 71329, 71885, 72159, 72318, 72575, 72819,
    73529, 73799, 74328, 74989, 75389, 75929, 76215, 76489, 77159, 77839, 78119, 78375, 78639, 79066, 79299,
    79709, 80259, 80545, 80839, 80988, 81459, 81909, 82169, 82449, 82695, 82989, 83235, 83489, 83899, 84288,
    84619, 84885, 85159, 85589, 85808, 86499, 86769, 87035, 87299, 87705, 87939, 88379, 88629, 89215, 89469,
    90119, 90275, 90809, 91089, 91335, 91619, 91778, 92055, 92289, 92679, 93269, 93545, 93809, 94205, 94449,
    95109, 95388, 95665, 95929, 96619, 96999, 97559, 97855, 98109, 98555, 98789, 99469, 99749, 100005,
    100269, 100658, 100925, 101199, 101599, 101879, 102155, 102399, 102558, 102845, 103099, 103255, 103769,
    104049, 104305, 104579, 105005, 105269, 105689, 105959, 106229, 106485, 106769, 107175, 107429, 108099,
    108368, 108645, 108929, 109325, 109589, 109745, 110279, 110809, 111349, 111907, 112448, 112998, 113538,
    114067, 114335, 114597, 115137, 115678, 115836, 116237, 116759, 117308, 117837, 118376, 118936, 119467,
    119725, 120006, 120397, 121047, 121615, 121889, 122549, 123208, 123488, 123775, 124049, 124719, 125399,
    125939, 126468, 126626, 127037, 127568, 128117, 128648, 129208, 129737, 130268, 130808, 131358, 131898,
    132448, 132978, 133537, 133936, 134186, 134595, 134986, 135396, 135545, 135806, 136187, 136745, 137009,
    137435, 137699, 138379, 138638, 138925, 139198, 139849, 140148, 140519, 141079, 141335, 141629, 141906,
    142177, 142718, 143249, 143789, 144198, 144868, 145405, 145669, 146105, 146339, 146495, 147028, 147288,
    147575, 147839, 148489, 148908, 149188, 149719, 149988, 150268, 150538, 150827, 151088, 151367, 151908,
    152195, 152425, 152696, 153509, 154065, 154319, 154999, 155669, 155949, 156205, 156469, 157119, 157539,
    157809, 158385, 158649, 159055, 159329, 159999, 160279, 160545, 160799, 161215, 161449, 161869, 162149,
    162715, 162969, 163385, 163649, 164308, 164589, 164865, 165118, 165535, 165789, 166199, 166759, 167035,
    167299, 167706, 167969, 168248, 168648, 169058, 169338, 169868, 170128, 170515, 170795, 179136, 179419,
    179705, 179848, 180248, 180545, 180805, 181085, 181629, 182029, 182429, 182685, 183095, 183485, 183779,
    184169, 184569, 184975, 185265, 185949, 186359, 186749, 187155, 187415, 187575, 188109, 188499, 188919,
    189455, 189725, 189975, 190279, 190679, 191079, 191475, 191735, 192135, 192419, 192829, 193219, 194055,
    194599, 195028, 195409, 195815, 196215, 196485, 196749, 197299, 197575, 197849, 198389, 198775, 198929,
    199469, 199999, 200539, 200775, 201079, 201345, 201619, 201895, 202169, 202709, 203239, 203525, 203799,
    204065, 204338, 204605, 204858, 205126, 205396, 205698, 205958, 206218, 206489, 206758, 207027, 207287,
    207568, 207828, 208098, 208368, 208638, 208908, 209169, 209448, 209728, 209988, 210268, 210548, 210818,
    211088, 211347, 211608, 211858, 212168, 212466, 212645, 212875, 215136, 215308, 215556, 215816, 216246,
    216515, 216775, 217668, 218326, 219189, 219868, 220259, 220528, 220788, 221339, 221765, 222019, 222419,
    222699, 223235, 223529, 224179, 224859, 225129, 225405, 225689, 226329, 226719, 227259, 227545, 227839,
    228509, 229189, 229459, 230009, 230415, 230659, 231069, 231619, 231905, 232169, 232565, 232819, 233239,
    233508, 233778, 234339, 234738, 235279, 235678, 235938, 236489, 236879, 237169, 237559, 237839, 238109,
    238375, 238659, 239268, 239565, 239835, 240015, 240277, 240809, 241219, 241489, 241909, 242168, 242429,
    242705, 242959, 243385, 243639, 244158, 244589, 244865, 245129, 245545, 245809, 246489, 246759, 247025,
    247299, 247969, 248369, 248909, 249195, 249449, 249865, 250139, 250529, 250809, 251069, 251346, 251535,
    251896, 252716, 252888, 253249, 253515, 253759, 254185, 254459, 254849, 255129, 255399, 255919, 256589,
    256989, 257269, 257549, 258089, 258248, 258769, 259468, 259749, 260269, 260417, 260665, 260929, 261228,
    261599, 261878, 262145, 262429, 262845, 263099, 263509, 263778, 264059, 264589, 265005, 265258, 265668,
    265938, 266208, 266609, 266888, 267288, 267715, 268116, 268387, 268778, 269199, 269478, 269878
  ],
  guitar: [
    [
      1999, 2408, 2916, 3467, 3887, 4286, 4737, 5088, 5376, 5676, 6087, 6496, 7018, 7428, 7837, 8228, 8627,
      9068, 9428, 9719, 10109, 10386, 10799, 11196, 11598, 11879, 12537, 12957, 13378, 14059, 14707, 15136,
      15527, 15927, 16468, 17019, 17538, 18079, 18617, 19047, 19376, 19786, 20277, 29319, 29657, 30025,
      30656, 31049, 31745, 32137, 32435, 32816, 33207, 33726, 34158, 34556, 35126, 35628, 44479, 44936,
      45397, 45797, 46076, 46466, 46916, 47267, 47966, 48357, 48626, 49055, 49347, 49736, 50116, 50499,
      51026, 51417, 51857, 52266, 52679, 53307, 53717, 54066, 54425, 54727, 55555, 55936, 56307, 57107,
      57474, 57816, 58306, 58656, 58996, 59438, 59796, 60097, 60496, 60917, 61319, 61607, 61967, 62279,
      62537, 62965, 63449, 63825, 64256, 64687, 65348, 65826, 66319, 66899, 67458, 67956, 68415, 68755,
      69166, 69515, 69885, 70165, 70585, 70926, 71365, 71916, 72275, 72656, 73086, 73486, 73906, 74436,
      74846, 75246, 75967, 76256, 76717, 77247, 77575, 78075, 78407, 78815, 79187, 79524, 79886, 80306,
      80747, 81106, 81716, 82086, 82936, 83436, 83926, 84206, 84576, 84986, 85616, 85986, 86305, 86866,
      87386, 87756, 88067, 88445, 88906, 89295, 89685, 89975, 90315, 90825, 91377, 91806, 92156, 92756,
      93146, 93506, 94067, 94346, 94856, 95296, 95696, 95995, 96466, 96825, 97156, 97585, 97845, 98006,
      98637, 99176, 99745, 100236, 100666, 101055, 101456, 101966, 102388, 102938, 103358, 103748, 104166,
      104536, 105078, 105488, 106106, 106749, 107037, 107377, 107647, 108077, 108466, 108879, 109298,
      109839, 110225, 110766, 111098, 120249, 120726, 121096, 121467, 122007, 122427, 122826, 123259,
      123805, 124556, 124957, 125406, 126247, 135129, 135426, 135985, 136306, 136718, 136996, 137506,
      137946, 138346, 138776, 139146, 139485, 139867, 140466, 140907, 141466, 141945, 142356, 142626,
      143168, 143645, 143985, 144257, 144755, 145387, 145907, 146318, 146987, 147406, 147758, 148057,
      148516, 148878, 149785, 150165, 150437, 151136, 151435, 151828, 152216, 152759, 153409, 153775,
      154097, 154217, 154629, 155097, 155518, 155875, 156008, 156619, 157129, 157499, 157907, 158209,
      158539, 158889, 159279, 159579, 159959, 160399, 160697, 161099, 161479, 162109, 162685, 163036,
      163287, 163709, 164059, 164637, 164989, 165369, 165889, 166359, 166789, 167179, 167689, 168218,
      168538, 168909, 169168, 169709, 170129, 170649, 171069, 171609, 172019, 172419, 172949, 173349,
      173759, 174299, 174859, 175279, 175679, 176209, 176489, 177029, 177579, 178109, 178619, 179179,
      179589, 179969, 180639, 181319, 181859, 182269, 182669, 182959, 183369, 183718, 184297, 184827,
      185499, 185877, 186469, 186878, 187269, 187697, 188078, 188358, 188799, 189449, 190149, 190529,
      191059, 191579, 191989, 192279, 192679, 193218, 193617, 193994, 194288, 194869, 195418, 195919,
      196355, 196726, 197019, 197558, 198099, 198507, 198899, 199429, 199858, 200229, 200779, 201318,
      201736, 202278, 202956, 203368, 203759, 204169, 204577, 204845, 205418, 206086, 206709, 206907,
      207258, 207548, 207979, 208339, 208879, 209425, 209878, 210196, 210656, 211218, 211725, 212289,
      212736, 213358, 218329, 218607, 218985, 219576, 220225, 220535, 220885, 221396, 221915, 222286,
      222735, 223257, 223637, 224036, 224476, 224895, 225435, 225846, 226185, 226535, 226825, 227276,
      227786, 228327, 229005, 229406, 229986, 230315, 230776, 231075, 231467, 232115, 232428, 233206,
      233637, 234288, 234797, 235246, 235785, 236065, 236446, 236956, 237406, 237955, 238486, 239107,
      239407, 239795, 240135, 240766, 241205, 241526, 241985, 242275, 243056, 243506, 243835, 244186,
      244465, 244885, 245676, 246206, 246596, 247045, 247475, 247806, 248125, 248486, 249135, 249336,
      249966, 250796, 251177, 251747, 252779, 253367, 253866, 254287, 254689, 254975, 255358, 255889,
      256168, 256656, 257336, 257808, 258349, 258987, 259447, 259837, 260125, 260507, 260965, 261307,
      261616, 261976, 262526, 263026, 263347, 263748, 264216, 264556, 265087, 265515, 266125, 266478,
      266886, 267276, 267677, 267986, 268286, 268585, 269156, 269557, 269969, 270409
    ],
    [
      18, 18, 14, 18, 14, 18, 18, 14, 18, 18, 18, 18, 18, 18, 14, 14, 14, 18, 14, 18, 18, 18, 18, 18, 14,
      18, 19, 18, 18, 18, 18, 18, 23, 14, 14, 18, 25, 20, 14, 14, 14, 14, 18, 18, 18, 18, 21, 18, 33, 14,
      18, 18, 18, 18, 18, 18, 19, 18, 18, 18, 18, 18, 31, 18, 19, 18, 18, 14, 18, 18, 18, 18, 18, 26, 14,
      14, 14, 18, 14, 26, 18, 30, 22, 94, 26, 14, 53, 18, 31, 25, 18, 32, 18, 18, 18, 14, 18, 14, 18, 18,
      18, 17, 18, 30, 14, 21, 18, 18, 18, 18, 18, 18, 18, 22, 18, 18, 14, 27, 14, 26, 26, 18, 18, 18, 24,
      18, 16, 18, 20, 21, 14, 18, 23, 21, 18, 31, 18, 33, 21, 14, 29, 18, 26, 25, 42, 43, 46, 66, 14, 18,
      17, 18, 18, 18, 25, 18, 16, 18, 18, 18, 18, 18, 29, 18, 21, 18, 21, 18, 18, 18, 18, 18, 18, 18, 18,
      18, 18, 14, 24, 22, 17, 19, 30, 19, 22, 52, 29, 18, 21, 14, 18, 18, 14, 21, 14, 18, 14, 21, 18, 18,
      18, 18, 18, 18, 18, 35, 22, 18, 18, 18, 14, 18, 14, 18, 18, 24, 18, 18, 16, 18, 18, 18, 18, 18, 18,
      18, 18, 18, 18, 18, 24, 18, 14, 15, 18, 18, 18, 18, 18, 18, 18, 18, 50, 38, 23, 14, 18, 18, 16, 30,
      14, 18, 18, 18, 27, 18, 18, 14, 18, 34, 19, 20, 18, 43, 18, 16, 18, 23, 18, 18, 28, 18, 46, 18, 16,
      46, 19, 45, 14, 26, 29, 44, 41, 45, 31, 40, 26, 18, 14, 18, 14, 14, 24, 14, 21, 51, 18, 18, 21, 19,
      37, 40, 18, 20, 16, 14, 25, 14, 21, 23, 25, 21, 24, 23, 14, 26, 14, 22, 22, 23, 14, 14, 21, 21, 14,
      24, 25, 23, 20, 25, 22, 24, 22, 25, 23, 22, 26, 24, 24, 14, 14, 25, 24, 29, 28, 24, 22, 14, 22, 24,
      24, 22, 25, 22, 24, 21, 24, 25, 14, 25, 23, 25, 14, 19, 22, 21, 26, 22, 25, 24, 22, 23, 24, 23, 22,
      26, 18, 17, 39, 25, 24, 22, 23, 24, 21, 21, 39, 23, 52, 24, 43, 14, 32, 23, 28, 39, 14, 24, 43, 26,
      20, 19, 20, 43, 18, 18, 18, 18, 18, 14, 27, 18, 22, 29, 18, 17, 18, 18, 25, 18, 18, 21, 14, 18, 18,
      31, 18, 18, 18, 32, 24, 14, 26, 18, 25, 33, 26, 28, 14, 18, 18, 20, 18, 18, 16, 18, 19, 14, 14, 14,
      22, 18, 18, 27, 14, 14, 16, 17, 20, 18, 18, 18, 18, 18, 15, 30, 18, 14, 18, 14, 18, 29, 18, 27, 46,
      32, 18, 14, 32, 18, 14, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 18, 26, 20, 14, 18, 18, 21, 23, 18,
      18, 14, 18, 19, 18, 18, 18, 18, 14, 18, 27, 18, 18, 18, 18, 18, 18, 18, 18, 21, 18
    ],
  ],
  band: [
    [
      1989, 3204, 4035, 4844, 5374, 6105, 6985, 8624, 9715, 10779, 11329, 11919, 12709, 13097, 13499, 14079,
      14589, 15079, 15719, 16219, 16879, 17425, 17829, 18399, 18818, 19209, 19957, 20549, 21089, 21599,
      22139, 22669, 23229, 23769, 24319, 24808, 25409, 25909, 26469, 27009, 27527, 28109, 28609, 29189,
      29839, 30228, 30789, 31599, 32057, 32658, 33209, 33799, 34318, 35047, 35657, 36199, 36739, 37279,
      37789, 38348, 38898, 39438, 39948, 40509, 41049, 41599, 42109, 42669, 43197, 43747, 44349, 45009,
      45739, 46609, 47009, 47417, 48089, 48779, 49169, 50029, 50649, 51339, 52015, 52419, 52969, 53499,
      54079, 54659, 55169, 55658, 56208, 56839, 57329, 57829, 58345, 58909, 59469, 59879, 60279, 60667,
      61049, 61589, 62019, 62439, 63195, 63589, 64259, 64869, 65908, 66309, 67039, 67559, 68248, 68639,
      69185, 69729, 70308, 70718, 71388, 71868, 72558, 72969, 73627, 74179, 74579, 75118, 75549, 75989,
      76869, 77289, 77677, 78429, 78868, 79429, 79909, 80539, 81299, 81699, 82499, 83208, 83609, 84018,
      84849, 85388, 85958, 86616, 87029, 87528, 87978, 88618, 89349, 89959, 90356, 90748, 91339, 92018,
      92479, 93528, 93906, 94299, 95028, 95456, 95925, 96347, 96739, 97179, 97839, 98257, 98929, 99999,
      100479, 100909, 101319, 102119, 102699, 103239, 103764, 104289, 104849, 105388, 105846, 106469,
      107029, 107569, 108216, 108629, 109289, 110009, 110798, 111559, 112149, 112699, 113229, 113769,
      114319, 114769, 115409, 115929, 116349, 116879, 117289, 117759, 118359, 118778, 119189, 119719,
      120219, 120799, 121599, 122148, 122689, 123205, 123759, 124449, 124849, 125379, 125839, 126799,
      127299, 127839, 128379, 128959, 129439, 129909, 130429, 131109, 131579, 132139, 132689, 133209,
      133759, 134159, 134559, 135099, 135506, 135899, 136739, 137279, 137719, 138109, 138689, 139468,
      139909, 140367, 140796, 141329, 142159, 142709, 143509, 144368, 145149, 145729, 146249, 146669,
      147096, 147559, 148049, 148789, 149199, 149979, 150395, 151049, 151748, 152409, 152809, 153489,
      154038, 154579, 155119, 155638, 156039, 156545, 156979, 157389, 157987, 158459, 159019, 159449,
      160079, 160529, 160929, 161437, 161939, 162679, 163329, 163779, 164169, 164559, 164996, 165529,
      165919, 166579, 167138, 167539, 168089, 168899, 169429, 169909, 170417, 171078, 171614, 172415,
      172945, 173476, 173885, 174565, 175116, 175665, 176196, 176745, 177555, 179127, 179617, 180227,
      181069, 181606, 182005, 182417, 182819, 183219, 184036, 184568, 184964, 185389, 185938, 186348,
      186748, 187139, 187559, 188089, 188659, 189159, 189709, 190298, 190809, 191349, 191869, 192497,
      192959, 193509, 194309, 194879, 195669, 196219, 196729, 197148, 197539, 198109, 198897, 199309,
      199699, 200097, 200518, 201069, 201469, 201869, 202449, 202979, 203519, 204069, 204589, 205139,
      205819, 206207, 206599, 206999, 207689, 208219, 208759, 209169, 209559, 209955, 210369, 210978,
      211479, 212229, 212947, 213468, 213965, 215139, 215556, 215949, 216889, 217289, 218329, 218879,
      219428, 219999, 220669, 221238, 221769, 222264, 222669, 223197, 223619, 224029, 224669, 225239,
      225788, 226449, 226876, 227539, 227997, 228638, 229078, 229708, 230218, 230799, 231229, 231859,
      232549, 232959, 233379, 233829, 234577, 234979, 235399, 236189, 236578, 237187, 237677, 238359,
      238889, 239659, 240137, 240528, 240997, 241599, 242059, 242678, 243539, 244177, 244848, 245536,
      245929, 246309, 247019, 247829, 248528, 248929, 249618, 250269, 251079, 251629, 252679, 253498,
      254049, 254588, 254977, 255639, 256059, 256629, 257059, 257799, 258369, 258789, 259179, 259739,
      260239, 260749, 261289, 261666, 262129, 262679, 263099, 263588, 264097, 264549, 264956, 265369,
      265975, 266489, 267049, 267817, 268339, 268866, 269289, 269739, 270128, 270605
    ],
    [
      63, 86, 86, 86, 86, 86, 86, 86, 86, 86, 42, 73, 90, 86, 86, 48, 86, 29, 48, 74, 83, 86, 86, 51, 48,
      90, 72, 28, 32, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 32, 86, 70, 28, 28, 28, 86,
      28, 63, 43, 76, 28, 28, 28, 28, 32, 28, 28, 28, 28, 28, 32, 28, 32, 28, 28, 28, 28, 58, 64, 37, 75,
      28, 31, 29, 41, 65, 28, 34, 86, 86, 90, 86, 62, 58, 86, 86, 69, 57, 56, 86, 90, 57, 49, 86, 86, 86,
      33, 28, 52, 39, 86, 86, 55, 86, 40, 35, 28, 37, 86, 86, 86, 34, 35, 49, 86, 86, 86, 90, 34, 41, 60,
      86, 86, 86, 28, 64, 86, 37, 86, 86, 79, 43, 50, 33, 62, 41, 90, 46, 58, 86, 86, 86, 86, 86, 53, 86,
      39, 88, 48, 86, 86, 86, 86, 86, 86, 65, 49, 64, 86, 86, 86, 47, 86, 86, 86, 86, 86, 82, 38, 86, 38,
      86, 86, 46, 37, 52, 86, 28, 86, 77, 86, 28, 28, 86, 72, 52, 35, 28, 41, 42, 50, 28, 39, 42, 28, 28,
      28, 28, 28, 28, 40, 40, 86, 86, 86, 86, 86, 86, 33, 86, 33, 72, 78, 38, 39, 58, 39, 37, 90, 45, 28,
      39, 28, 28, 40, 33, 44, 28, 28, 90, 86, 86, 86, 40, 90, 66, 37, 51, 37, 86, 86, 86, 61, 86, 54, 61,
      38, 28, 50, 51, 32, 28, 86, 49, 86, 86, 86, 31, 67, 38, 32, 86, 86, 28, 86, 61, 30, 28, 28, 28, 86,
      28, 34, 28, 34, 31, 80, 48, 28, 45, 30, 39, 35, 28, 90, 28, 43, 28, 28, 52, 86, 86, 86, 36, 86, 36,
      57, 56, 28, 30, 45, 86, 83, 29, 33, 29, 43, 86, 86, 86, 28, 86, 86, 86, 64, 29, 84, 46, 36, 28, 48,
      86, 86, 28, 86, 90, 41, 42, 60, 36, 39, 40, 40, 48, 86, 89, 43, 86, 86, 86, 86, 86, 86, 86, 86, 86,
      86, 86, 86, 86, 86, 86, 40, 35, 36, 39, 62, 29, 33, 86, 30, 86, 57, 62, 32, 86, 59, 86, 28, 49, 28,
      28, 59, 55, 28, 35, 28, 59, 29, 28, 42, 60, 86, 86, 52, 35, 63, 86, 29, 35, 31, 28, 28, 28, 86, 86,
      51, 86, 86, 90, 28, 36, 86, 42, 86, 44, 47, 36, 53, 86, 38, 90, 73, 33, 86, 86, 86, 28, 86, 76, 45,
      86, 76, 86, 62, 86, 64, 46, 41, 86, 79, 33, 86, 30, 86, 86, 79, 86, 90, 40, 77, 86, 90, 69, 86, 45,
      28, 50, 86, 86, 50, 34, 64, 71, 28, 31, 86, 89, 41, 41, 86, 60, 60, 28, 86, 86, 28, 28, 35, 86, 28,
      36, 30, 90, 62, 28
    ],
  ],
  voice: [
    [
      20245, 25165, 35095, 39595, 53215, 62155, 67595, 74349, 78675, 84885, 90049, 92599, 95975, 110815,
      115985, 121925, 126225, 137035, 148365, 179666, 183736, 188176, 192376, 197056, 201036, 205656,
      209646, 218926, 225679, 230046, 236236, 242989, 243919, 247276
    ],
    [
      91, 91, 91, 91, 91, 91, 91, 115, 91, 91, 115, 104, 91, 91, 91, 91, 91, 91, 91, 91, 91, 91, 91, 91, 91,
      91, 91, 91, 134, 91, 91, 115, 104, 91
    ],
  ],
  words: {"ignite1": 74.34, "burst1": 92.59, "ignite2": 225.67, "burst2": 243.91},
};

// Measured from audio/05.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_CONQUEST_AUDIO = {
  low:
    '0000000000000000000000000000000000000000000000000000000000000000000000000000000000000w_QVOUSs_nVUv_W' +
    'KKSvcueaXs_sSSWqVOpUiknpVWewnPVMugTKSxxkrPXRmnSNMmpRQMTkNMHhO00gk00Hn300lR00mp00Gp600mU00hk00bq000oP' +
    '00mq00ap000nN00lp00Vo000pE00or00QypOjYVRQsjHJKSaqlNQGoVNENpqelLSQnvgQOkpSgVVrQLGhdABgk000l400jc00hn0' +
    '09p300mY00ej007n300pZ00ko00Kq400qa00mo00Lr300oN00nqAQc_oQmcWVVifJPQTSlpRONkWQKMjmPjRTOkzlNMmqOZhTlOL' +
    'ORPkzjGOGnVPKLrjnnQRIknRGCiacdJcaCGEgMJIghTgqvkajpHGIkbGIewuwuQEAEXNINSSewkNQMmaMHMkjjmORMkrTHFefGeg' +
    'YdEHKgRfflpQUOaKaLlwYOceSjkOFlZL900huMMTUPooYRVsuQbienRpQXQpvnRRkoThkimEHJRNmzoMMbpNJGJooinLMZmnROMk' +
    'dMfucJekLSKiuWMOkkMKINsPrbRPh-oONnrSOifOJidTORgodSQqdQkjlpcnRSMmTICkcOkpThhMpcTPk_jPehpSQOUnasnQUiwm' +
    'LPetPMmaqYD9GIIilPJHlaRHHfnOlIQKoxnLKjmPgxkLIqrRPethPLktPHIRxfrrXVnywQNLqdLjsdJhqLRNgqfPQopUTNIhOmdS' +
    'Po_pgzpTRiYNtTlaTZp-qPQOvYLEOvuruVaXrsXULovYlqboMlXXTp_vWToyXLNUpZrdWXlzpOMHkQLPPjkMKisE71mXOKhnFHXp' +
    '370XSDJp-aNXzKLJjF00YY67kwYVLmMKNqm7HbhGCIsUKGw-LNsxXYXmjPWsYHijRQLedGJIL7bteILdlOHEQjJiTPQeumLKHnTI' +
    'KOklOOeuJIFqWLNeeIJdm07BhWBCnsOGfyOCRsQAAswGLnzVKJ_YGNvp25IdMJEsVNCjtQVh_rIVqXVpiq_nVcoLYgKHDMPitfIJ' +
    'TgOJFKkZjhNOQkjJPJlVbdQfbAEVjERHjVHDdoUKKfIFJkPGHXrfVcEAEDWKHMRTjvlLMVoRIGJonllORIglLIGhXEUZOUABDhLi' +
    'SljjkYnUtMjsVMgiUttYfrTJ000x_TTUZhvrWcW_tbXaxxr_XcSv-gbZ_uYrprvLJORRl_uUTkxQLKQxmyxXas_sOQbwPOoYtrNP' +
    'NSSquYUV__PKSnsZuWWTw_oUWx_Xa_nNMrfTXt_xUUSrZrmZkmk_maoWNnuhvpbnt_zdWPMA5435233444545444643434442354' +
    '21012222344320130036532442020303AFhh65hQGiV9EEGHGDCAhVGiiAcg59GEIIA98fg7dgEYkD6BBMSMHQejORkK5eT6HNMH' +
    'FCB8jXEhZNkmQQQPTRSPKflRilMYeAFQSSTWIBfhDSiRSmIJQOSVRLTQhTTqoQfiJNUTWfUPPhcGMciQLGkTJKgfTPgmSLOiMGGe' +
    'WLKfkPHPgGGNgZUTdfIWikNQUkaYcqlRONgWZaiheRefNZboHbPgOeYYacfZiSeJcVeQaWffaeRaCaFYPhgbgZkQiQfOdPgJUeNc' +
    'UWohKJMG851000000000AbwjWj_bitULnkMHEDDGgwaMY__XaZXUarnRTNlcQkgpnooPPQjmXPRpuWfghnFEFQMjwjKKhoLHFNnP' +
    'pfSUfzjIJRiRKijOMmiTRNioSQLlkPMJipUpSVTl_nOQnpWYthIGeVPTfwlRLerURkZrdkoTTRlGJgmXOjlYmngtSULhsXebopRf' +
    'nSmPrWTNgykSPo_acms_lkmPMatkEjNoeThhlphmLMMmpSMPnnOOjiHDiOSOaqePNeqRLMWsUqmYXk_rQOPpVMhodKkmORSjjQPM' +
    'ttRnodgZhGdpnxxS00000FZwWndcZv_sRUbzaLqXxpstbap-tPWStYTqXsuhnWaarraWTu-WMNZtPlbYXn_nOPisPgTMkPrgTTkr' +
    'sRTGvgNtnttntVWTrsPWSsoUjlbrrpVTvdpqauwir_pg_Vn_mo_mcrJplZvZIE9B100000000000000000000000000000000000' +
    '000000',
  spark:
    '000000000000000_V0064A798C68967GB3B968C1BAGA8B63I42CG92A7488D59577CB6C7898574QJAA9BFATw28AV63EQTAB9F' +
    'LRG4DFNS93KLY5ILDPA9eU80LV38BZDJFDCPM7BILHHAFBZM4OKFPN4HH2D_KM000NI0qM93M_200W002KI0Y50kd57GM00011C0' +
    '6EGI00FO300H0738M10BA7KD0002U7026F_j053HNGFKCKI5D7OBJ8FHNF3GK6EQ0DCaN2HGEO95QF8Sx0G380YL0zn50S_J00U0' +
    '03S00mE0pb0EJG00011C0376D204B238A0528I00700DA100D543529_u006IKMH8DHI668aJ6DEGIP99BCAU5ABTM8FIEJ4BSDE' +
    '5RD1HNP9D6ARJD9EEBILB7DWd_0Obt80ncN0e5Si_005de40KtMP58RfBFN06pi0dOST00HGBBET9FACFPH8BE6OK2DAZOom9-BD' +
    'JwWK0NT8CbZEICjQN0hjLIFLHj9Z02_V00y_LAFK_m0Z3c45KRi0HHBIIVT1eSl0QN6OJBba4JKGCPVLGINUNLG5JK9NPHc4bZ6E' +
    'Sf0RMHJJNLKIFHSIAOQEIE3HH9INGCkyHO6IdC-M0RUhw60z01P8IODfT0Vb9hYJ2Ti0YW0ETIGBCA__0P8c00dAON0I8TJKeBmU' +
    'QUC0eP-00dNFRQDBXHNP9IQODJHQ7HKR89Z_F0GkOH5ELJEOOFNGRKFDSK5DBGN3OV5KKyoG04OE_e0GR0gI0gc00PCO9fd61h0S' +
    'M3Fmp5GPI9GMIED6TJ2LJRAGAFJPN5FMAIQGAFT9FZ4LO0QVOD0T9DBVR7JCLKIG5JFETF9FIgD9KPLKFD86AmyL0000U0_k0Y00' +
    '760J029CE20j00_WHEL00012H902ASL00SL00I90U8150EG089C05TRpBjPv60_DA0nJKDFIeMSUMSOJUQXSOLMBEP91ABTBC9LL' +
    'AAQL3Dwra0000uFIW0HE_000bF00kP02P05gHAD756F007A960X100L600GD0T6E60LK0Ig00zq1M0rHLq0f_00x0DNHKTHMPNQA' +
    'RHKSUI77MKRJ57FPIt0KTIIBa7Q0rS8ROUzL0VBDJT80Akb6HyO9lX0E_L0POI4P0DENCDADBQM5AK8LJFC4YNaGHiWELmCK0cDM' +
    'ZPPDVGY60AZHjWb_006k00q500__E3DLfH8OVL6HLQMIIFOGKZM2IQSBMWYGk4ql3hLEbJAUCRVWWL05CCBdNSLGhH0_m0S9ISKu' +
    '_00iYKACKe_M1L4RGCZO4ESKNTGUI7_b59LfSA8OlAG5MMIANAKGFJKKF8ENHIJNC434HB01F3B7CAB95C892D2F1EBBB5889698' +
    'F49A795C3C0D9C88BA72B482B5A7A8C979EC4KT00IDY608DF268E64AGC78EIC21J49AND2IEA444B6G3EC84B9176C8B58NB0F' +
    'S525TCGDD42CJD1A3H2IAB3DB67BI8HE70K5GGMLH68C0A9K9I1HI9B1BB916AGC6IME0F9E0IQDJJ14FCQ0C0G2B8FDAD79FG0M' +
    'MC3BD6CNKC6ID0N3U1X60CFB0FF735FIG5DL60REB7NLQE50bH9NK25Q2G6EALBI5BEAKQI4QLCAEUJT82CQ7X0YJ0Zk10_yGHWQ' +
    'Yh0fCM9eT4ND00200000Y50410GA000903C9C7AB00087C_Z88y_0E8K9GJLOX4TDFHNYPTGZMFPN0bDJaLFNHHFVNNMFDYPFF8M' +
    'BKQLKCPvS58qO3cKSFISLIFLMTG7OaIGE2JF9UGDEry8H5iHRxK4D4pm08w0IJ1WBHkV8JU3xd05lW0VECLSEDE1N_-0O4oNPI3U' +
    '0DIEH9fU9uSUMS6bTIAOYPKUM5KVFPQ2KNSBHMEGJRCFIboJ5Oh8BNMUGDTEHCHNREDRFFG8OB9TTBBb_VO08NMnZ2CaAeF9Yh0A' +
    'ACbBT_C0V7BDTGYrc05I0S_PB55NI9DRX3I8FPEFFEIFLEHGKZ7EMIH8ERJJAIN7CBhQ2G8MNQ96SJARAFBJbICPQIRJJACFRG5F' +
    'FUEQ64OKJAEI9OMHH8NJPDOQJFHR3LCOFKDNS9AE3IKELSO5SDNZPSG5AZHQjKKG000000000000000000000000000000000000' +
    '000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 05.lrc 歌詞）：時間、段落名、裂痕強度、燃燒火脈、炭墨煙霧、煙火綻放度
  const cues = [
    [0,      'lurk',     0.55, 0.18, 0.28, 0.15], // 前奏／征服慾望作祟
    [52.5,   'tear',     0.85, 0.46, 0.45, 0.25], // 一層一層把你撕開
    [67.0,   'firework', 0.92, 0.92, 0.78, 0.95], // 副歌一：一把火點著我／成為我的煙火
    [110.0,  'shatter',  1.00, 0.52, 0.56, 0.32], // 主歌二：摔碎、隻手遮天
    [178.5,  'struggle', 0.96, 0.68, 0.92, 0.42], // 橋段：孩子／畜生、不斷掙扎（壓迫炭墨脈動）
    [218.5,  'climax',   1.00, 1.00, 0.88, 1.00], // 終段大高潮：成為我的煙火
    [258.0,  'ashes',    0.48, 0.22, 0.35, 0.18], // 尾聲餘燼散盡
  ];
  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);

    const lowRaw = sampleTrack(HUE_CONQUEST_AUDIO.low, time, .08);
    const low = Math.max(lowRaw, (liveBass || 0) * .48);
    const sparkRaw = sampleTrack(HUE_CONQUEST_AUDIO.spark, time, .04);
    const spark = Math.pow(sparkRaw, 1.20);

    // 動態能量對比：強化鼓點重拍衝擊
    const recentLow = (
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .30), .08) +
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .60), .08) +
      sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, time - .92), .08)
    ) / 3;
    const pulse = clamp(low * 0.85 + 1.50 * Math.max(0, low - recentLow));

    // 偵測鼓點上升沿，推出壓迫震波與煙火光浪
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 9); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.10) continue;
      const rise = sampleTrack(HUE_CONQUEST_AUDIO.low, at, .08) - sampleTrack(HUE_CONQUEST_AUDIO.low, Math.max(0, at - .25), .08);
      const vis = smooth(age / .12) * (1 - smooth((age - .28) / .76));
      const w = clamp((rise - .025) * 7.5) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.05);
    }
    const wavePos = waveEnergy > .02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? .28 : 1;

    return {
      cue: cur[1],
      crack: lerp(prev[2], cur[2], blend),
      burn: lerp(prev[3], cur[3], blend),
      smoke: lerp(prev[4], cur[4], blend),
      burst: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? .30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（自然連續向上燃燒 + 音樂節奏同步律動：單調累積相位＋快攻慢收包絡）
  // ---------------------------------------------------------------------------
  function buildConquestWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, depthTest:false,
      uniforms:{
        uTime:{value:0},uAspect:{value:1},uOpacity:{value:0},
        uPulse:{value:0},uWaveEnergy:{value:0},
      },
      vertexShader:`
        varying vec2 vUv;
        void main() { vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }
      `,
      fragmentShader:`
        varying vec2 vUv;
        uniform float uTime,uAspect,uOpacity,uPulse,uWaveEnergy;
        float haze(vec2 p,vec2 center,vec2 size) {
          vec2 d=(p-center)/size;
          return exp(-dot(d,d)*1.55);
        }
        void main() {
          vec2 p=(vUv-.5)*vec2(min(1.65,uAspect),1.);
          float sway=sin(uTime*.21)*.13;
          float r=haze(p,vec2(-.26+sway,.17),vec2(.47,.51));
          float g=haze(p,vec2(.03,-.10+sway*.62),vec2(.39,.47));
          float b=haze(p,vec2(.28-sway,.24),vec2(.41,.44));
          vec3 mist=mix(vec3(.94,.95,.98),vec3(.98,.80,.86),r*.57);
          mist=mix(mist,vec3(.82,.96,.89),g*.62);
          mist=mix(mist,vec3(.81,.87,1.),b*.53);
          float breathe=.65+.16*uPulse+.13*uWaveEnergy;
          // Soft studio window and horizon. The transmission pass samples this same wall.
          float horizon=p.y+.018-.06*p.x+.026*sway;
          float ribbon=smoothstep(-.10,-.009,horizon)*(1.-smoothstep(-.006,.005,horizon));
          float frame=p.x-.26*p.y+.14*sway;
          float mullion=exp(-pow(abs(frame-.135)*44.,2.))+.65*exp(-pow(abs(frame+.21)*22.,2.));
          float panel=.68*ribbon+.58*mullion;
          // Broad reflected focus drifting through the same wall the glass samples.
          float arc=frame+.12*sin(5.*p.y+.27*uTime)+.12*sin(.39*uTime);
          float caustic=exp(-abs(arc)*42.)*haze(p,vec2(0.,.06),vec2(.51,.42));
          float soft=exp(-abs(arc)*7.);
          mist=mix(mist,vec3(.74,.82,.91),.21*soft);
          mist+=vec3(.24,.21,.16)*caustic*(.35+.65*uWaveEnergy);
          // Sparse pinpoints only appear as the moving window passes them.
          vec2 cell=p*24.+vec2(.18,-.25)*uTime;
          vec2 seed=fract(floor(cell)*mat2(.62,.29,.39,.73));
          vec2 dust=fract(cell)-(.26+.48*seed);
          mist+=vec3(.29)*soft*step(.84,seed.x)*exp(-dot(dust,dust)*310.);
          panel+=.12*soft;
          mist-=vec3(.28,.24,.20)*panel;
          gl_FragColor=vec4(mist,uOpacity*min(1.,breathe*max(r,max(g,b))+.54*panel));
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 3. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  // Lyric cues set the story. Low-band attacks were measured from the MP3
  // around those cues and drive the flame and the three pool impacts.
  const heatAttacks = [74.46, 90.10, 179.41, 183.77, 188.49, 192.41, 197.29,
    201.06, 205.68, 209.72, 219.32, 224.17, 230.12, 235.93, 243.09, 247.42];
  const lastDropAt = 242.02;

  function ramp(time, start, end) {
    return smooth((time - start) / (end - start));
  }

  function audioEventTime(event) {
    return Math.floor(event / 10) / 100;
  }

  function lastEvent(events,time) {
    let left = 0, right = events.length;
    while (left < right) {
      const mid = (left + right) >>> 1;
      if (audioEventTime(events[mid]) <= time) left = mid + 1;
      else right = mid;
    }
    return left - 1;
  }

  function eventEnvelope(track,time,index,shape) {
    if (index < 0) return 0;
    const [events,lengths] = track;
    const event = events[index];
    const age = time-audioEventTime(event);
    const duration = lengths[index]/100;
    if (age >= duration) return 0;
    return (event % 10)/9*smooth(age/shape[0])*(1-smooth((age-duration*shape[1])/(duration*(1-shape[1]))));
  }

  const stringShape = [.035,.38];
  const bandShape = [.04,.48];
  const vocalShape = [.11,.66];
  // Non-drum attacks measured in 05.mp3, encoded like the stem events.
  // Leave the opening silence and the break before 3:35 unaccented.
  const heartAccents=[
    1968,2385,2644,2936,3174,3446,3875,4154,4436,4825,5094,5376,5644,
    6086,6486,6714,6995,7396,7714,7946,8234,8616,8884,9136,9404,9697,10066,10517,
    171325,171586,171854,172116,172526,172927,173174,173457,173734,174007,
    174284,174556,174838,175105,175366,175634,175906,176174,176456,176724,
    176997,177284,177546,177804,178066,178334,178586,178854,
    213135,213486,213977
  ];
  function heartEnvelope(events,time,drums,response,damp) {
    // Sample from the playback clock, so scrubbing and pausing keep the pose.
    const hit=lastEvent(events,time);
    let pulse=0;
    for(let i=hit;i>=0;i--) {
      const age=time-audioEventTime(events[i]);
      if(age>.40) break;
      const strength=(events[i]%10)/9;
      const gap=i+1<events.length ? audioEventTime(events[i+1])-audioEventTime(events[i]) : .5;
      // Compress the return stroke on fast repeats. Keep the vessels
      // anchored and finish the overshoot before the next attack.
      const release=Math.min(.244,.69*gap);
      const squeeze=smooth(age/.042)*(1-smooth((age-.073)/Math.max(.065,release-.073)));
      const width=Math.min(.145,.29*gap);
      const bounce=smooth((age-release+.015)/(.46*width))*
        (1-smooth((age-release-.31*width)/(.69*width)));
      const weight=drums ? .40+.60*strength : .86*strength;
      response.recoil=Math.max(response.recoil,damp*weight*weight*bounce);
      pulse=Math.max(pulse,weight*squeeze);
    }
    return pulse;
  }

  function readPerformance(time, reduced, response) {
    const { kick, guitar, band, voice } = HUE_CONQUEST_EVENTS;
    const hit = lastEvent(kick,time);
    const kickAge = hit < 0 ? 2 : time-audioEventTime(kick[hit]);
    const gap = hit > 0 ? audioEventTime(kick[hit])-audioEventTime(kick[hit-1]) : .48;
    const echo = reduced ? 0 : Math.max(.12,Math.min(.24,gap*.36));
    const strength = hit < 0 ? 0 : (kick[hit] % 10)/9;
    const rear = strength*smooth(kickAge/.024)*Math.exp(-kickAge/.153);
    let nearAge = kickAge-echo;
    let nearStrength = strength;
    if (nearAge < 0 && hit > 0) {
      const priorGap = hit > 1 ? audioEventTime(kick[hit-1])-audioEventTime(kick[hit-2]) : .48;
      nearAge = kickAge+gap-Math.max(.12,Math.min(.24,priorGap*.36));
      nearStrength = (kick[hit-1] % 10)/9;
    }
    const near = nearStrength*smooth(nearAge/.035)*Math.exp(-Math.max(0,nearAge)/.188);
    const guitarIndex = lastEvent(guitar[0],time);
    const guitarStart = guitarIndex < 0 ? time : audioEventTime(guitar[0][guitarIndex]);
    const guitarDuration = guitarIndex < 0 ? 1 : guitar[1][guitarIndex]/100;
    const guitarAge = time-guitarStart;
    const progress = clamp(guitarAge/guitarDuration);
    const damp = reduced ? .30 : 1;
    response.recoil=0;
    response.heart=damp*Math.max(heartEnvelope(kick,time+.025,true,response,damp),
      heartEnvelope(heartAccents,time,false,response,damp));
    response.recoil*=1-smooth(response.heart/.4);
    response.kick = rear*damp;
    response.echo = near*damp;
    response.guitarStart = guitarStart;
    response.sweep = progress*(.12+.88*smooth((guitarDuration-.34)/.45));
    response.guitar = eventEnvelope(guitar,time,guitarIndex,stringShape)*damp;
    response.band = eventEnvelope(band,time,lastEvent(band[0],time),bandShape)*damp;
    response.voice = eventEnvelope(voice,time,lastEvent(voice[0],time),vocalShape)*damp;
  }

  // Playback-clock score. No accumulated state when seeking or changing views.
  function scoreCast(t,i,c,u,reduced,facing) {
    const beat=c.kick, reply=c.echo, note=c.guitar;
    const rise=(a,b)=>ramp(t,a,b);
    const phrase=(a,b)=>rise(a,a+.22)*(1-rise(b-.3,b));
    const hit=(a)=>rise(a,a+.036)*(1-rise(a+.072,a+.39));
    const side=i===0 ? beat : i===2 ? reply : .45*(beat+reply);
    let glow=1, rib=0, strip=0, y=1.99, reflection=0;
    if(t<sliceImpact){
      glow+=.34*hit(10.80)*(i===0?1:0)+.25*phrase(20.12,25.14)*c.voice
        +.19*phrase(25.14,35.02)*beat-.19*phrase(110.78,115.94);
      strip=.47*phrase(35.02,39.62)*c.recoil;
      if(t>=53.15 && t<67.47){
        const reveal=rise(53.15,61.99);
        rib=phrase(53.15,67.47)*(.15+.27*reveal+.25*beat);
        y=2.07-.59*rise(61.99,67.47);
        strip=rib;
      }
      if(t>=67.47 && t<74.29 && i!==2){
        const line=lastEvent(HUE_CONQUEST_EVENTS.voice[0],t);
        if((line&1)===i) glow+=.48*c.voice;
      }
      rib+=phrase(78.65,84.81)*.34*beat+phrase(90.03,95.91)*.36*c.band;
      if(t>=92.59 && t<95.91){
        y=1.82+.29*rise(92.59,93.36);
        strip=.87*phrase(92.59,93.66);
      }
      strip+=.26*note*phrase(95.91,110.78)+.48*phrase(115.94,119.80)*beat;
      if(i===0) glow+=.30*phrase(126.20,132.44);
      if(i===2) rib+=.58*hit(132.44)+.65*hit(132.97);
      if(i===1) glow+=.38*rise(164.05,170.79)*(1-rise(170.79,171.32));
      strip+=phrase(156.26,164.05)*.46*note+phrase(171.32,179.61)*.38*c.heart;
      strip+=.46*phrase(183.49,196.97)*side+.52*phrase(200.99,205.49)*side;
      if(i===1) glow+=.48*phrase(192.35,196.97);
      rib+=.43*rise(209.61,213);
      // Solo: one moving ribbon per guitar attack, rotating between casts.
      if(t>=148.32 && t<179.61){
        const solo=phrase(148.32,179.61);
        const pick=lastEvent(HUE_CONQUEST_EVENTS.guitar[0],t);
        const accent=pick%3===i ? 1 : .55;

        strip+=solo*(.68*accent+.55*facing)*(.86*note+.54*beat+.23*c.band);
        // Hand off the solo through the most visible chest without camera cuts.
        rib+=solo*facing*(.22+.34*note+.28*beat+.18*c.band);
        y=1.39+.92*c.sweep+.075*i;
        glow+=.27*solo*beat;
      }
      // Eight vocal entrances lead into the unison reveal.
      const command= i===2 ? 179.61 : i===0 ? 183.49 : 188.19;
      const second=i===0 ? 196.97 : i===1 ? 201.16 : 200.99;
      const call=hit(command)+hit(second);
      rib+=.54*call;
      glow+=.71*call+.63*hit(192.35)+.36*phrase(192.35,194.8)*beat;
      strip+=.74*call+.41*phrase(205.49,209.61)*beat;
      if(t>=209.61){
        y=1.9+(i-1)*.58*(1-rise(209.61,213));
        strip+=.63*phrase(209.61,213)+.46*hit(213);
      }
      glow+=.29*phrase(213,214.37)+.36*phrase(215.13,218.31);
      if(t>214.37 && t<215.13) glow=0;
      strip+=.8*rise(218.15,218.30);
    }else{
      reflection=.86*beat+.13*reply;
      if(t>=225.67) reflection+=.34*beat;
      if(t>=229.99) reflection+=.27*note;
      const duet=phrase(236.11,242.95);
      reflection=lerp(reflection,1.24*side,duet);
      reflection*=1-.78*phrase(242.95,243.91);
      reflection+=hit(243.91);
      if(t>=247.19) reflection+=.32*reply;
      reflection*=1-.68*rise(260,269.87);
      reflection+=hit(269.87);
      reflection*=1-rise(270.25,270.60);
    }
    u.uScore.value.set(clamp(strip)*(reduced ? .24 : 1),y,clamp(rib),glow);
    u.uFire.value=reduced ? 0 : clamp(reflection);
  }

  function attackAt(time, marks, decay) {
    let signal = 0;
    for (const mark of marks) {
      const age = time - mark;
      if (age >= 0 && age < decay * 4) signal = Math.max(signal, Math.exp(-age / decay));
    }
    return signal;
  }

  // Venus de Milo, CC0 scan from the Royal Cast Collection at SMK.
  // The scans share a normalized source height. Use human-scale display heights
  // in meters, including the Thinker's low seat and bent pose, as uniform scales.
  const davidHeight = 1.83;
  const stageRadius = .58;
  const sculptureModels = [
    { id: 'david', slot: -1, color: [.95,.27,.37], height: davidHeight, perch: .68, angle: -1.466, yaw: -.16,
      face: [-.16,2.43,0],
      vents: [[.48,1.02],[.77,-1.04],[1.14,.31]],
      first: 1, bridge: 179.61, ignite: 224.33, release: 230.12, drop: 233.59, finish: 240.30,
      roots: [[.27,.64,.19],[.35,1.16,.24]], landing: .40, poolDepth: .045,
      glassDrops: [[.51,.021,.10],[.44,.021,.17]], secondDropDelay: .38 },
    { id: 'venus', slot: 0, color: [.14,.72,.42], height: 1.72, perch: .59, angle: 0, yaw: 0,
      face: [-.18,2.43,.20],
      vents: [[.24,.81],[.42,-1.08],[.72,1.06]],
      first: .30, bridge: 192.35, ignite: 228.45, release: 234.46, drop: 238.15, finish: 242.22,
      roots: [[.29,1.24,.23],[.23,1.04,.33]], landing: .45, poolDepth: .035,
      glassDrops: [[.62,.021,.12],[.56,.021,.16]], secondDropDelay: .43 },
    { id: 'thinker', slot: 1, color: [.22,.43,.94], height: 1.26, perch: .48, angle: 2.1533, yaw: -.60,
      face: [.08,2.43,.76],
      vents: [[.48,1.20],[.82,-.94],[1.19,1.79]],
      first: .06, bridge: 205.49, ignite: 233.10, release: 236.11, drop: lastDropAt, finish: 243.58,
      roots: [[.13,2.10,.84],[.18,1.89,.82]], landing: .02, poolDepth: .50,
      glassDrops: [[.30,.021,.62],[.37,.021,.60]], secondDropDelay: .29 },
  ];

  const modelGeometry = new Map();
  // The strongest low-band onset at 3:38 in the shipped track is at 218.31 s.
  const sliceImpact = 218.31;
  const sliceSweepTime = .150;
  const sliceOrbitReturn = 222.30;
  const sculptureSlices = [
    {plane:[.31,1,-.07,1.93],direction:-1,tilt:1,delay:.014,dropAt:.62},
    {plane:[.27,1,-.08,1.91],direction:.39,tilt:-1,delay:.060,dropAt:.69},
    {plane:[.24,1,-.07,1.84],direction:1,tilt:-1,delay:.108,dropAt:.76},
  ];
  const sculptureScans = [
    { subject:0, start:74.29, finish:77.55, hold:79.95, end:81.05, lead:2.6,
      direction:1, angle:1.29, turn:.23, aim:[-.10,1.34,.03] },
    { subject:1, start:84.81, finish:87.12, hold:88.35, end:89.05, lead:2.3,
      direction:-1, angle:.44, turn:-.18, aim:[-.09,1.34,.16] },
    { subject:2, start:148.32, finish:151.55, hold:154.70, end:155.80, lead:3.1,
      direction:1, angle:5.10, turn:-.30, aim:[-.045,1.35,.30] },
    { subject:1, start:164.05, finish:167.12, hold:170.20, end:171.35, lead:2.45,
      direction:-1, angle:.44, turn:-.23, aim:[-.09,1.34,.16] },
    { subject:2, start:179.61, finish:182.76, hold:185.15, end:186.30, lead:2.80,
      direction:1, angle:5.10, turn:-.28, aim:[-.045,1.35,.30] },
    { subject:1, start:188.19, finish:190.45, hold:191.33, end:192.17, lead:1.2, direction:-1 },
    { subject:0, start:196.97, finish:200.30, hold:203.20, end:204.30, lead:3.0,
      direction:1, angle:1.29, turn:.30, aim:[-.10,1.34,.03] },
    { subject:-1, start:213.00, finish:213.66, hold:221.05, end:222.60, lead:2.27,
      angle:.75, turn:.10, aim:[0,1.66,0] },
  ];
  // Each path grows once and stays in the glass. Later accents can open it again.
  const fracturePaths = [
    [
      { line:[-.47,1.96,.22,1.43], hits:[[119.80,1.83,1],[188.19,1.30,.79],[213,1.55,.87]] },
      { line:[.27,1.70,-.39,1.15], hits:[[126.20,1.42,.75]] },
      { line:[.34,1.69,-.18,1.01], hits:[[196.97,1.44,.73]] },
      { line:[-.41,1.50,.11,.99], hits:[[148.36,1.47,.74],[201.03,1.30,.78]] },
    ],
    [
      { line:[.19,1.23,-.29,.32], hits:[[137.04,2.24,.87],[192.35,1.43,.84],[213,1.55,.87]] },
      { line:[-.29,1.15,.27,.29], hits:[[144.10,1.72,.75]] },
      { line:[.30,1.53,-.21,.72], hits:[[209.61,1.52,.75]] },
      { line:[-.23,1.75,.19,1.12], hits:[[168.42,1.35,.75],[197.29,1.1,.72]] },
    ],
    [
      { line:[.30,1.91,-.30,1.22], hits:[[132.44,.53,.87],[205.49,1.45,.98],[213,1.55,.87]] },
      { line:[-.16,1.87,.39,1.12], hits:[[132.97,1.44,.96]], back:true },
      { line:[.17,2.02,-.29,1.37], hits:[[190.07,1.40,.80]] },
      { line:[-.24,1.52,.28,.90], hits:[[156.26,1.3,.76],[203.26,1.12,.81]] },
    ],
  ];
  const finaleCuts = [
    { head: [-.133,2.444,-.012], side: [1,.12,.45], limb: [-.448,1.206,.116], span: [.115,.193,.16], start: 233.59 },
    { head: [-.118,2.440,.259], side: [-1,.13,.56], limb: [.124,1.048,.213], span: [.21,.26,.24], start: 235.19 },
    { head: [.095,2.403,.871], side: [-1,.19,.63], limb: [-.348,1.088,.786], span: [.19,.24,.235], start: 236.49 },
  ];

  const venusBodyShape = `
    uniform vec3 uVenusBody;
    uniform vec2 uVenusRunoff;
    float venusSoftPatch(vec3 p,vec3 center,vec3 span) {
      return 1.-smoothstep(.18,1.,length((p-center)/span));
    }
    vec3 venusBodyHeat(vec3 p) {
      float shoulder=venusSoftPatch(p,vec3(-.27,1.99,.13),vec3(.39,.32,.38));
      float ribs=venusSoftPatch(p,vec3(-.16,1.58,.10),vec3(.42,.44,.37));
      vec3 hem=p;
      hem.x+=.19*(hem.y-1.08)+.023*sin(hem.y*16.);
      float skirt=venusSoftPatch(hem,vec3(-.11,1.08,.20),vec3(.45,.54,.40));
      return vec3(shoulder,ribs,skirt)*uVenusBody;
    }
    vec3 sagVenusBody(vec3 p,vec3 rest) {
      vec3 melt=venusBodyHeat(rest);
      float limit=smoothstep(.21,.61,rest.y)*(1.-smoothstep(2.08,2.235,rest.y));
      // As solid glass drains, contract the heated cross section toward
      // its core. Keep the cold outline and the base seated.
      vec2 core=vec2(.057,.053);
      float inward=clamp(.55*melt.x+.49*melt.y+.53*melt.z,0.,.58)*limit;
      p.xz+=(core-rest.xz)*inward;
      p.y-=max(.116*melt.x,max(.095*melt.y,.174*melt.z))*limit;
      float folds=(.52+.48*sin(rest.y*19.+rest.x*12.))*melt.z*limit;
      p.z+=(core.y-rest.z)*folds*.11;
      return p;
    }
  `;
  const venusFaceShape = `
    uniform vec4 uVenusFace;
    uniform float uVenusTransfer;
    float venusMeltSide(vec3 p) {
      return -.09-p.x+.31*(p.z-.23)+.030*sin((p.y-2.37)*24.);
    }
    float venusMeltMargin(vec3 p) {
      float edge=mix(.23,.008,uVenusFace.x);
      return min(venusMeltSide(p)-edge,(p.y-2.235)*.92);
    }
    float venusShellOpening(vec3 p) {
      float opening=smoothstep(-.006,.019,venusMeltMargin(p))*
        smoothstep(0.,.95,uVenusFace.y);
      vec3 section=p-vec3(-.229,2.347,.307);
      section.xy=mat2(.964,.267,-.267,.964)*section.xy;
      float source=1.-smoothstep(.82,1.16,length(section/vec3(.098,.136,.130)));
      return max(opening,.58*source*uVenusTransfer);
    }
    vec3 sagVenusFace(vec3 p) {
      float sag=smoothstep(-.034,.105,venusMeltMargin(p))*uVenusFace.x;
      float lift=smoothstep(2.24,2.64,p.y);
      float fold=sin((p.y-2.31)*31.+(p.z-.22)*18.);
      vec3 gathered=vec3(-.238+.029*lift,2.220+.158*lift,.349-.058*lift);
      gathered+=vec3(.012,.008,.028)*fold;
      gathered.xz+=vec2(.19,.24)*(p.xz-gathered.xz);
      return mix(p,gathered,sag*.91);
    }
  `;

  // The skull keeps its shape while following the same support tilt as the glass.
  const sculptureSupportTilt = `
    vec3 tiltSculptureSupport(vec3 p, float restHeight) {
      float pivot=uForm<-.5?.78:(uForm>.5?1.09:1.18);
      float bend=smoothstep(pivot-.18,pivot+.32,restHeight)*uMeltStages.z;
      float angle=bend*(uForm<-.5?.72:(uForm>.5?.58:.56));
      mat2 rotate=mat2(cos(angle),-sin(angle),sin(angle),cos(angle));
      if (uForm>.5) {
        p.yz=vec2(pivot,.25)+rotate*(p.yz-vec2(pivot,.25));
      } else {
        p.xy=vec2(.08,pivot)+rotate*(p.xy-vec2(.08,pivot));
      }
      return p;
    }
  `;

  function buildGlassBones(THREE, geometry, glassUniforms, sceneHead = false, internalCore = false, slicePlane = null) {
    const hasCavity = !!geometry.getAttribute('boneCavity');
    const material = new THREE.ShaderMaterial({
      defines: hasCavity ? { HUE_BONE_CAVITY: 1 } : {},
      transparent: sceneHead,
      uniforms: {
        uDetail: { value: sceneHead ? 1 : 0 },
        uBackdrop:glassUniforms.uBackdrop, uGlassColor:glassUniforms.uGlassColor,
        uForm: glassUniforms.uForm,
        uMeltStages: glassUniforms.uMeltStages,
        uAlpha: slicePlane ? {value:0} : glassUniforms.uAlpha,
        ...(slicePlane ? {uSlicePlane:{value:slicePlane}} : {}),
      },
      vertexShader: `
        uniform float uForm;
        uniform vec3 uMeltStages;
        ${sculptureSupportTilt}
        varying vec3 vNormal,vEye; varying vec4 vBoneClip;
        ${sceneHead ? 'varying vec3 vBoneRest;' : ''}
        #ifdef HUE_BONE_CAVITY
          attribute float boneCavity;
          varying float vBoneCavity;
        #endif
        void main() {
          vec3 p=tiltSculptureSupport(position,position.y);
          vec3 direction=tiltSculptureSupport(position+normal,position.y)-p;
          vec4 eye=modelViewMatrix*vec4(p,1.);
          vNormal=normalMatrix*direction;
          vEye=-eye.xyz;
          ${sceneHead ? 'vBoneRest=position;' : ''}
          #ifdef HUE_BONE_CAVITY
            vBoneCavity=boneCavity;
          #endif
          gl_Position=projectionMatrix*eye; vBoneClip=gl_Position;
        }
      `,
      fragmentShader: `
        varying vec3 vNormal,vEye; varying vec4 vBoneClip;
        uniform float uDetail;
        uniform sampler2D uBackdrop;
        uniform vec3 uGlassColor;
        ${sceneHead ? 'varying vec3 vBoneRest; uniform float uAlpha;' : ''}
        ${slicePlane ? 'uniform vec4 uSlicePlane;' : ''}
        #ifdef HUE_BONE_CAVITY
          varying float vBoneCavity;
        #endif
        void main() {
          ${slicePlane ? 'if (dot(uSlicePlane,vec4(vBoneRest,1.))<0. || uAlpha<.002) discard;' :
            sceneHead ? (internalCore ? 'if (uAlpha < .002) discard;' :
              'if (vBoneRest.y < 2.225 || uAlpha < .002) discard;') : ''}
          vec3 n=normalize(vNormal);
          vec3 eye=normalize(vEye);
          vec3 reflection=reflect(-eye,n);
          float key=max(0.,dot(n,normalize(vec3(-.48,.62,.68))));
          float fill=max(0.,dot(n,normalize(vec3(.63,.07,.48))));
          float rim=pow(1.-abs(dot(n,eye)),2.8);
          float glint=pow(max(0.,dot(reflection,normalize(vec3(-.48,.65,.59)))),44.);
          float strip=pow(max(0.,dot(reflection,normalize(vec3(.73,.24,.65)))),18.);
          float openness=1.;
          #ifdef HUE_BONE_CAVITY
            openness=vBoneCavity;
          #endif
          float relief=pow(clamp(openness,.04,1.),1.9);
          float surface=smoothstep(.19,.87,openness);
          float illumination=.38+.48*key+.11*fill;
          vec3 crystal=mix(vec3(.15,.16,.19),vec3(.98,.99,1.),illumination*relief);
          crystal=mix(crystal,vec3(.87,.94,1.),rim*surface*.24);
          crystal=mix(crystal,vec3(1.),surface*clamp(.15*rim+.76*glint+.39*strip,0.,.95));
          // Recesses transmit the background instead of collecting black occlusion.
          vec2 uv=.5+.5*vBoneClip.xy/vBoneClip.w;
          vec2 bend=refract(-eye,faceforward(n,-eye,n),.68).xy*.125;
          vec3 through=texture2D(uBackdrop,clamp(uv+bend,.002,.998)).rgb;
          float band=exp(-pow(abs(reflection.x+.24*reflection.y-.36)*19.,2.));
          // Silver return on the away-facing side, clear white on the key side.
          crystal=mix(crystal,through*vec3(.82,.90,.98),.43*surface*(1.-rim));
          crystal=mix(crystal,mix(vec3(.22,.33,.49),uGlassColor,.12),rim*.74*surface);
          crystal=mix(crystal,vec3(1.),band*surface*.73);
          float recess=1.-smoothstep(.16,.78,openness);
          crystal=mix(crystal,mix(vec3(.52,.64,.75),through,.32),recess*.94);
          float clarity=mix(.57,.72+.21*rim+.06*band,surface);
          ${sceneHead ? '' : 'clarity=.96;'}
          gl_FragColor=vec4(crystal,${sceneHead ? 'uAlpha*clarity' : 'clarity'});
        }
      `,
    });
    const frame = new THREE.Mesh(geometry,material);
    frame.matrixAutoUpdate = false;
    frame.frustumCulled = false;
    return frame;
  }

  function venusHeadGeometry(THREE, skeleton) {
    const geometry = new THREE.BufferGeometry();
    for (const name of ['position','normal','boneCavity']) {
      const attribute = skeleton.getAttribute(name);
      if (attribute) geometry.setAttribute(name,attribute);
    }
    const position = skeleton.getAttribute('position');
    const index = skeleton.index.array, head = [];
    for (let i=0; i<index.length; i+=3) {
      if (Math.max(position.getY(index[i]),position.getY(index[i+1]),position.getY(index[i+2])) >= 2.22) {
        head.push(index[i],index[i+1],index[i+2]);
      }
    }
    geometry.setIndex(head);
    return geometry;
  }

  // Rigid offsets in the shipped spine-v7 meshes. Each span contains whole
  // components only. Leave the skull, vertebrae, limbs and jaw untouched.
  const thoraxFit={
    'david-skeleton':[50161,[[19008,19492,0,.019,0]]],
    'venus-skeleton':[45487,[[6683,7742,.003,-.006,-.009],[11328,18588,.010,-.009,-.019],[18588,19062,0,.028,.009]]],
    'thinker-skeleton':[39867,[[25183,25690,0,.019,.016],[28010,31825,-.012,.026,.001],[31825,32132,0,.036,.034]]]
  };
  function loadSculpture(THREE, id) {
    if (!modelGeometry.has(id)) {
      const suffix = id.endsWith('-skeleton') ? '.glb?fit=spine-v7' : '.glb';
      const modelURL = new URL('assets/conquest-' + id + suffix, document.baseURI).href;
      const request = fetch(modelURL).then(response => {
        if (!response.ok) throw new Error('Conquest sculpture HTTP ' + response.status);
        return response.arrayBuffer();
      }).then(buffer => {
        const header = new DataView(buffer);
        if (header.getUint32(0, true) !== 0x46546c67 || header.getUint32(4, true) !== 2) {
          throw new Error('Conquest sculpture is not a GLB 2 file');
        }
        const jsonSize = header.getUint32(12, true);
        const descriptor = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonSize)));
        const binStart = 28 + jsonSize;
        const primitive = descriptor.meshes[0].primitives[0];

        // The shipped asset has one primitive and three tightly packed accessors.
        function readAttribute(id, ArrayType, components, componentType) {
          const accessor = descriptor.accessors[id];
          const view = descriptor.bufferViews[accessor.bufferView];
          if (accessor.componentType !== componentType || view.byteStride || accessor.sparse) {
            throw new Error('Unsupported Conquest sculpture accessor');
          }
          const start = binStart + (view.byteOffset || 0) + (accessor.byteOffset || 0);
          return new THREE.BufferAttribute(new ArrayType(buffer, start, accessor.count * components), components);
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute('position', readAttribute(primitive.attributes.POSITION, Float32Array, 3, 5126));
        geometry.setAttribute('normal', readAttribute(primitive.attributes.NORMAL, Float32Array, 3, 5126));
        if (primitive.attributes._VESSEL !== undefined) {
          geometry.setAttribute('vessel',readAttribute(primitive.attributes._VESSEL,Float32Array,1,5126));
        }
        if (primitive.attributes._CAVITY !== undefined) {
          geometry.setAttribute('boneCavity', readAttribute(primitive.attributes._CAVITY, Float32Array, 1, 5126));
        }
        geometry.setIndex(readAttribute(primitive.indices, Uint16Array, 1, 5123));
        const fit=thoraxFit[id], pos=geometry.attributes.position;
        if(fit && pos.count===fit[0]){
          for(const [start,end,x,y,z] of fit[1]){
            for(let j=start;j<end;j++) pos.setXYZ(j,pos.getX(j)+x,pos.getY(j)+y,pos.getZ(j)+z);
          }
        }
        return geometry;
      }).catch(error => {
        modelGeometry.delete(id);
        throw error;
      });
      modelGeometry.set(id, request);
    }
    return modelGeometry.get(id);
  }

  function cutSculpture(THREE, geometry, cut) {
    const [nx,ny,nz,level] = cut.plane;
    const normal = new THREE.Vector3(nx,ny,nz).normalize();
    const source = geometry.getAttribute('position');
    const sourceNormal = geometry.getAttribute('normal');
    const position = Array.from(source.array);
    const normals = Array.from(sourceNormal.array);
    const cap = new Array(source.count).fill(0);
    const distance = position.reduce((result,value,index) => {
      if (index%3===0) result.push(nx*value+ny*position[index+1]+nz*position[index+2]-level);
      return result;
    },[]);
    const edges = new Map();
    const nodes = new Map();
    const boundaries = [[],[]];
    const lower = [], upper = [];

    function intersection(a,b) {
      const key = Math.min(a,b)*source.count+Math.max(a,b);
      if (edges.has(key)) return edges.get(key);
      const t = distance[a]/(distance[a]-distance[b]);
      const id = position.length/3;
      for (let axis=0;axis<3;axis++) {
        position.push(lerp(position[a*3+axis],position[b*3+axis],t));
        normals.push(lerp(normals[a*3+axis],normals[b*3+axis],t));
      }
      cap.push(0);
      edges.set(key,id);
      return id;
    }

    function nodeAt(index) {
      const p = new THREE.Vector3().fromArray(position,index*3);
      const key = p.toArray().map(value=>Math.round(value*18000)).join(',');
      if (!nodes.has(key)) nodes.set(key,{p,links:[]});
      return nodes.get(key);
    }

    const sourceIndex = geometry.index.array;
    for (let face=0;face<sourceIndex.length;face+=3) {
      const a=sourceIndex[face], b=sourceIndex[face+1], c=sourceIndex[face+2];
      const count = Number(distance[a]>0)+Number(distance[b]>0)+Number(distance[c]>0);
      if (count===0) {
        lower.push(a,b,c);
      } else if (count===3) {
        upper.push(a,b,c);
      } else {
        boundaries[0].length=boundaries[1].length=0;
        let start=c;
        const crossings=[];
        for (const end of [a,b,c]) {
          const from=Number(distance[start]>0), to=Number(distance[end]>0);
          if (from!==to) {
            const vertex=intersection(start,end);
            boundaries[0].push(vertex);
            boundaries[1].push(vertex);
            crossings.push(vertex);
          }
          boundaries[to].push(end);
          start=end;
        }
        for (const [polygon, indices] of [[boundaries[0],lower],[boundaries[1],upper]]) {
          for (let i=1;i+1<polygon.length;i++) indices.push(polygon[0],polygon[i],polygon[i+1]);
        }
        const startNode=nodeAt(crossings[0]), endNode=nodeAt(crossings[1]);
        if (startNode!==endNode && !startNode.links.includes(endNode)) {
          startNode.links.push(endNode);
          endNode.links.push(startNode);
        }
      }
    }

    // Stitch the intersections into planar contours. Disconnected limbs make
    // their own caps, and inner loops are holes in the corresponding cap.
    const u = new THREE.Vector3(0,0,1).cross(normal).normalize();
    const v = normal.clone().cross(u);
    const loops = [];
    const visited = new Set();
    for (const first of nodes.values()) {
      if (visited.has(first) || first.links.length!==2) continue;
      const points=[];
      let previous=null, current=first;
      while (current && !visited.has(current) && current.links.length===2) {
        points.push(current.p);
        visited.add(current);
        const next=current.links.find(node=>node!==previous);
        previous=current;
        current=next;
      }
      if (current!==first || points.length<3) continue;
      const contour=points.map(p=>new THREE.Vector2(p.dot(u),p.dot(v)));
      const area=Math.abs(THREE.ShapeUtils.area(contour));
      if (area>.0001) loops.push({points,contour,area,holes:[],isHole:false});
    }
    loops.sort((a,b)=>b.area-a.area);
    const inside = (point, polygon) => {
      let hit=false;
      let previous=polygon[polygon.length-1];
      for (const next of polygon) {
        if ((previous.y>point.y)!==(next.y>point.y) &&
          point.x<(next.x-previous.x)*(point.y-previous.y)/(next.y-previous.y)+previous.x) hit=!hit;
        previous=next;
      }
      return hit;
    };
    for (let i=1;i<loops.length;i++) {
      for (let j=i-1;j>=0;j--) {
        if (!inside(loops[i].contour[0],loops[j].contour)) continue;
        loops[i].isHole=!loops[j].isHole;
        if (loops[i].isHole) loops[j].holes.push(loops[i]);
        break;
      }
    }
    const seam = new THREE.Vector3();
    if (loops.length) {
      for (const point of loops[0].points) seam.add(point);
      seam.multiplyScalar(1/loops[0].points.length);
    } else {
      throw new Error('No closed Conquest sculpture section');
    }
    for (const {points,contour,holes,isHole} of loops) {
      if (isHole) continue;
      const faces=THREE.ShapeUtils.triangulateShape(contour.slice(),holes.map(hole=>hole.contour.slice()));
      const allPoints=points.concat(...holes.map(hole=>hole.points));
      const coords=contour.concat(...holes.map(hole=>hole.contour));
      for (const [indices, side] of [[lower,1],[upper,-1]]) {
        const base=position.length/3;
        for (const point of allPoints) {
          position.push(point.x,point.y,point.z);
          normals.push(side*normal.x,side*normal.y,side*normal.z);
          cap.push(1);
        }
        for (const [a,b,c] of faces) {
          const dx=coords[b].x-coords[a].x, dy=coords[b].y-coords[a].y;
          const front=dx*(coords[c].y-coords[a].y)-dy*(coords[c].x-coords[a].x);
          indices.push(base+a,base+(front*side>0 ? b : c),base+(front*side>0 ? c : b));
        }
      }
    }

    const attributes = {
      position:new THREE.Float32BufferAttribute(position,3),
      normal:new THREE.Float32BufferAttribute(normals,3),
      sliceCap:new THREE.Float32BufferAttribute(cap,1),
    };
    function piece(indices) {
      const output=new THREE.BufferGeometry();
      for (const [name,attribute] of Object.entries(attributes)) output.setAttribute(name,attribute);
      output.setIndex(indices);
      return output;
    }
    const vertex = new THREE.Vector3();
    const upperVertices = new Set(upper);
    const landing = [1,.36].map(amount=>{
      const rotation=new THREE.Quaternion().setFromEuler(
        new THREE.Euler(.57*amount,-.21*cut.direction*amount,.565*cut.tilt*amount));
      let minY=Infinity;
      for (const index of upperVertices) {
        vertex.fromArray(position,index*3).sub(seam).applyQuaternion(rotation).add(seam);
        minY=Math.min(minY,vertex.y);
      }
      return minY+.093;
    });
    return {lower:piece(lower),upper:piece(upper),seam,landing,u,v,rim:loops[0].points,capFaces:loops.length};
  }

  function buildSliceGlint(THREE) {
    const flash=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({
      transparent:true, depthTest:false, depthWrite:false,
      uniforms:{
        uStroke:{value:0},uAspect:{value:1},uSweep:{value:0},
        uSeams:{value:[new THREE.Vector2(),new THREE.Vector2(),new THREE.Vector2()]},
      },
      vertexShader:`
        varying vec2 vScreen;
        void main() { vScreen=position.xy; gl_Position=vec4(position.xy,0.,1.); }
      `,
      fragmentShader:`
        varying vec2 vScreen;
        uniform float uStroke,uAspect,uSweep;
        uniform vec2 uSeams[3];
        vec2 streak(vec2 p,vec2 a,vec2 b) {
          vec2 d=b-a;
          float t=dot(p-a,d)/max(.00001,dot(d,d));
          float range=smoothstep(-.20,.01,t)*(1.-smoothstep(.99,1.20,t));
          float offset=length(p-a-t*d);
          return range*vec2(exp(-pow(offset/.0031,2.)),exp(-pow(offset/.013,2.)));
        }
        void main() {
          vec2 metric=vec2(uAspect,1.);
          vec2 p=vScreen*metric;
          vec2 mid=uSeams[1]*metric;
          vec2 line=max(streak(p,uSeams[0]*metric,mid),streak(p,mid,uSeams[2]*metric));
          float progress=(vScreen.x-uSeams[0].x)/max(.04,uSeams[2].x-uSeams[0].x);
          float behind=uSweep-progress;
          float trail=smoothstep(-.055,.018,behind)*(1.-smoothstep(.19,.83,behind));
          float point=exp(-pow(abs(behind-.018)/.083,2.));
          float energy=trail*(.82+.32*point)*uStroke;
          // A cool, thin fringe keeps the blade readable over the white background.
          float flare=point*line.y;
          vec3 color=mix(vec3(.23,.32,.49),vec3(.93,.98,1.),line.y*.60+flare*.36);
          color=mix(color,vec3(1.),smoothstep(.14,.85,line.x)+.1*flare);
          gl_FragColor=vec4(color,energy*min(1.,max(line.x,line.y*.96)+flare*.55));
        }
      `,
    }));
    flash.name='hue-conquest-slice-glint';
    flash.frustumCulled=false;
    flash.renderOrder=3;
    flash.visible=false;
    return flash;
  }

  // A brief handful of chips starts on the actual rim, independent of frame rate.
  function cutChips(THREE,split,u){
    const geo=new THREE.BufferGeometry(), p=[];
    for(let j=0;j<18;j++){
      const q=split.rim[Math.floor(split.rim.length*((j*.618034)%1))];
      p.push(q.x,q.y,q.z);
    }
    geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
    const points=new THREE.Points(geo,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{age:{value:0},tint:u.uGlassColor,alpha:u.uAlpha},
      vertexShader:`
        uniform float age;
        varying float flash;
        void main(){
          float k=fract(dot(position,vec3(54.7,31.4,12.7)));
          float t=max(0.,age-.044*k);
          vec3 v=vec3(3.5*(k-.5),.52+.65*fract(k*9.),.65);
          vec3 p=position+t*v;
          p.y-=6.6*t*t;
          flash=pow(abs(sin(k*14.+t*12.)),6.);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
          gl_PointSize=1.8+2.6*k+1.4*flash;
        }`,
      fragmentShader:`
        uniform vec3 tint;
        uniform float age,alpha;
        varying float flash;
        void main(){
          vec2 p=abs(gl_PointCoord-.5);
          float edge=1.-smoothstep(.22,.51,p.x+1.4*p.y);
          gl_FragColor=vec4(mix(tint*.78,vec3(1.),flash),edge*alpha*(1.-smoothstep(.12,.42,age)));
        }`
    }));
    points.visible=false;
    points.frustumCulled=false;
    points.renderOrder=1.3;
    return points;
  }

  function syncSculptureSlice(sculpture, seconds, reduced) {
    const {body,depthMask,originalGeometry,slice,exposedSlice,uniforms}=sculpture;
    if (!slice) return;
    const age=seconds-sliceImpact-(reduced ? 0 : slice.delay);
    const cut=age>=0;
    slice.chunk.visible=cut && body.visible;
    slice.chips.visible=!reduced && cut && body.visible && age<.42;
    slice.chips.material.uniforms.age.value=age;
    body.geometry=depthMask.geometry=cut ? slice.lower : originalGeometry;
    if (exposedSlice) {
      exposedSlice.visible=cut && body.visible;
      exposedSlice.material.uniforms.uAlpha.value=uniforms.uAlpha.value;
    }
    if (!cut) return;
    const {chunk, seam, direction, tilt, dropAt}=slice;
    const slide=1-Math.pow(1-clamp(age/.118),3);
    const distance=slice.landing[reduced ? 1 : 0]-.020;
    const duration=Math.sqrt(2*distance*sculpture.group.scale.y*(davidHeight/2.62)/9.81);
    const fall=clamp((age-dropAt)/duration);
    const easedFall=fall*fall;
    const contact=age-dropAt-duration;
    const settle=ramp(contact,0,.15);
    const bounce=clamp(contact/.106);
    const spin=reduced ? .36 : 1;
    chunk.rotation.set(spin*(.23*slide+.34*fall),spin*(.18*direction*slide-.39*direction*fall),
      spin*tilt*(.13*slide+.49*fall-.055*settle));
    chunk.position.copy(seam).applyQuaternion(chunk.quaternion).multiplyScalar(-1).add(seam);
    chunk.position.x+=direction*(.36*slide+.06*easedFall);
    chunk.position.y+=.073*slide-distance*easedFall+.068*bounce*(1-bounce)*spin;
    chunk.position.z+=.18*slide+.76*fall;
    if (sculpture.model.id==='venus') chunk.position.x-=.59*fall;
  }

  function syncSculptureScan(sculpture, scan, seconds) {
    const {model,uniforms} = sculpture;
    if (!scan) {
      uniforms.uBoneScan.value.set(0,2.73,1,0);
      return;
    }
    const progress = ramp(seconds,scan.start,scan.finish);
    const visibility = ramp(seconds,scan.start,scan.start+.28)*(1-ramp(seconds,scan.hold,scan.end));
    const direction = scan.direction || (model.id==='venus' ? -1 : 1);
    const high = model.id==='david' ? 2.21 : 2.73;
    const height = direction>0 ? lerp(high,.035,progress) : lerp(.035,high,progress);
    uniforms.uBoneScan.value.set(visibility,height,direction,scan.subject===-1 ? 1 : 0);
  }

  function syncSculptureFracture(sculpture, seconds, signal, mobile) {
    const {model, uniforms} = sculpture;
    const response = signal.reduced ? 0 : clamp(.45*signal.low+.35*signal.pulse+.20*signal.spark);
    const paths = fracturePaths[model.slot+1];
    let kick = 0;
    let spectrum = 0;
    for (let index=0; index<paths.length; index++) {
      const {hits,back} = paths[index];
      const [start,duration] = hits[0];
      const age = seconds-start;
      const decay = Math.min(.62,duration*.76);
      const growth = ramp(age,0,decay);
      const settled = .53*ramp(age,0,.21);
      let pressure = 0;
      for (const [at,length,strength] of hits) {
        const offset = seconds-at;
        const hold = Math.min(.88,.22+length*.36);
        const accent = ramp(offset,0,.075)*(1-ramp(offset,hold,length+.60));
        pressure = Math.max(pressure,accent*strength);
        if (mobile && !signal.reduced) {
          const flash = ramp(offset,.065,.19)*(1-ramp(offset,.34,.76));
          spectrum = Math.max(spectrum,flash*strength);
        }
      }
      const solo=ramp(seconds,148.32,149)*(1-ramp(seconds,178.8,179.61));
      const unison=ramp(seconds,205.49,205.59)*(1-ramp(seconds,206.52,207.6));
      const accent=solo*(.15+.58*signal.pulse)+.84*unison;
      if(growth>.9 && (index===0 || index===model.slot+2)) pressure=Math.max(pressure,accent);
      const opening = signal.reduced ? 0 : Math.min(1,pressure*(.77+.23*response));
      kick = Math.max(kick,opening);
      uniforms.uFracture.value[index].set(
        Math.max(settled,pressure*(signal.reduced ? .63 : 1)),growth,opening,back ? 1 : 0);
    }
    uniforms.uFractureKick.value = kick;
    uniforms.uFractureSpectrum.value = spectrum;
  }

  // Build the lobed relief into David's indexed mesh before depth and
  // slice geometry are derived. The leaf shares the cast's glass shader.
  function withFigRelief(THREE,source) {
    const points=Array.from(source.attributes.position.array);
    const normals=Array.from(source.attributes.normal.array);
    const indices=Array.from(source.index.array);
    const outline=new THREE.Shape();
    outline.moveTo(.045,.70);
    const half=[
      [.12,.90,.33,1.08,.58,.92],[.72,.85,.77,.78,.81,.73],
      [.78,.73,.76,.72,.74,.71],[.91,.63,.94,.42,.97,.31],
      [.93,.33,.91,.33,.87,.34],[.98,.18,1.,.06,1.,-.02],
      [.75,-.09,.43,-.01,.31,.16],[.18,.24,.22,.08,.38,.025],
      [.64,-.06,.87,-.23,.74,-.54],[.71,-.52,.69,-.49,.65,-.47],
      [.68,-.74,.41,-.99,.12,-1.],[.06,-1.,.03,-.96,0.,-.94]
    ];
    const path=[[.045,.70]];
    for(const v of half){
      outline.bezierCurveTo(...v);
      path.push(v.slice(4));
    }
    for(let i=half.length-1;i>=0;i--){
      const [a,b,c,d]=half[i];
      outline.bezierCurveTo(-c,d,-a,b,-path[i][0],path[i][1]);
    }
    outline.lineTo(-.065,1.15);
    outline.quadraticCurveTo(0.,1.21,.064,1.15);
    outline.closePath();
    const plate=new THREE.ExtrudeGeometry(outline,{depth:.026,bevelThickness:.006,
      bevelSize:.017,bevelSegments:2,curveSegments:4});
    function surface(x,y,z){
      return new THREE.Vector3(-.064+.123*x-.011*y,1.317+.123*y-.017*x,
        .185+z-.042*x-.065*x*x-.032*y*y);
    }
    function append(g,curved){
      const pos=g.attributes.position,n=g.attributes.normal;
      const start=points.length/3;
      for(let i=0;i<pos.count;i++){
        const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
        const q=curved?surface(x,y,z):new THREE.Vector3(x,y,z);
        const normal=new THREE.Vector3().fromBufferAttribute(n,i);
        if(curved){
          const u=normal.x+(.042+.130*x)*normal.z;
          const v=normal.y+.064*y*normal.z;
          normal.set(.123*u+.017*v,.011*u+.123*v,.015316*normal.z).normalize();
        }
        points.push(q.x,q.y,q.z);
        normals.push(normal.x,normal.y,normal.z);
      }
      if(g.index) for(const i of g.index.array) indices.push(start+i);
      else for(let i=0;i<pos.count;i++) indices.push(start+i);
      g.dispose();
    }
    // Split long triangles before wrapping the face around the hip.
    const pos=plate.attributes.position,n=plate.attributes.normal;
    const vertices=[],directions=[];
    function wrap(a,b,c,depth){
      const ab=a.distanceToSquared(b),bc=b.distanceToSquared(c),ca=c.distanceToSquared(a);
      if(depth<8 && Math.max(ab,bc,ca)>.052){
        if(bc>ab && bc>=ca) [a,b,c]=[b,c,a];
        else if(ca>ab) [a,b,c]=[c,a,b];
        const m=a.clone().lerp(b,.5);
        wrap(a,m,c,depth+1);wrap(m,b,c,depth+1);
        return;
      }
      for(const p of [a,b,c]){vertices.push(p.x,p.y,p.z);directions.push(0,0,a.z>0?1:-1);}
    }
    for(let i=0;i<pos.count;i+=3){
      if(Math.abs(n.getZ(i))>.999){
        wrap(...[i,i+1,i+2].map(k=>new THREE.Vector3().fromBufferAttribute(pos,k)),0);
      }else for(let k=i;k<i+3;k++){
        vertices.push(pos.getX(k),pos.getY(k),pos.getZ(k));
        directions.push(n.getX(k),n.getY(k),n.getZ(k));
      }
    }
    plate.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
    plate.setAttribute('normal',new THREE.Float32BufferAttribute(directions,3));
    append(plate,true);
    function vein(path,radius){
      const line=new THREE.CatmullRomCurve3(path.map(([x,y])=>surface(x,y,.032)));
      append(new THREE.TubeGeometry(line,14,radius,6,false),false);
    }
    vein([[0,1.10],[0,.64],[-.04,.12],[.01,-.46],[.16,-.90]],.004);
    for(const side of [-1,1]){
      vein([[0,.69],[.21*side,.49],[.57*side,.34],[.89*side,.06]],.0027);
      vein([[.22*side,.49],[.50*side,.62],[.70*side,.59]],.0022);
      vein([[0,-.21],[.31*side,-.36],[.50*side,-.66]],.0025);
    }
    const result=new THREE.BufferGeometry();
    result.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
    result.setAttribute('normal',new THREE.Float32BufferAttribute(normals,3));
    result.setIndex(indices);
    return result;
  }

  function buildGlassSculpture(THREE, model) {
    const group = new THREE.Group();
    const suffix = model.slot === 0 ? '' : '-' + model.id;
    group.name = 'hue-conquest-glass' + suffix;
    group.visible = false;
    const uniforms = {
      uAlpha: { value: 0 }, uHeat: { value: 0 }, uMelt: { value: 0 },
      uPulse: { value: 0 }, uPhase: { value: 0 },
      uRear:{value:null}, uRearMix:{value:0}, uBackdrop: { value: null }, uRefraction: { value: 0 }, uGlassTime: { value: 0 },
      uHeatFront: { value: 0 }, uImpactAge: { value: 6 },
      uForm: { value: model.slot },
      uMeltStages: { value: new THREE.Vector3() },
      uGroundHeat: { value: 0 },
      uMusicResponse: { value: new THREE.Vector4() },
      uPortraitFade: { value: 0 }, uPoolHold: { value: 0 },
      uBoneLayer: { value: null }, uBoneBase:{value:0},
      uScanSpot: { value: 0 }, uHeart:{value:new THREE.Vector4()}, uRecoil:{value:0}, uHeartZ:{value:0}, uHeartMap:{value:null}, uHeartFrame:{value:new THREE.Vector4()},
      uBoneScan: { value: new THREE.Vector4(0,2.73,1,0) },
      uCrackLine: { value: fracturePaths[model.slot+1].map(path=>new THREE.Vector4(...path.line)) },
      uFracture: { value: fracturePaths[model.slot+1].map(()=>new THREE.Vector4()) },
      uFractureKick: { value: 0 },
      uFractureSpectrum: { value: 0 },
      uScore:{value:new THREE.Vector4()}, uPiece:{value:0}, uSliceGlint: { value: 0 }, uFire:{value:0},
      uSectionCenter:{value:new THREE.Vector3()},
      uSectionPlanes:{value:Array.from({length:7},()=>new THREE.Vector3())},
      uBoneStep:{value:new THREE.Vector2()}, uBoneDepth: { value: null }, uBoneDepthRange: { value: new THREE.Vector4(0,0,1,0) },
      uFinalCut: { value: new THREE.Vector2() },
      uVenusFace: { value: new THREE.Vector4(0,0,-1,-1) },
      uVenusVolume: { value: 0 },
      uThermalAge: { value: 0 },
      uThermalRunoff: { value: 0 },
      uThermalFlowAlpha: { value: 1 },
      uVenusTransfer: { value: 0 },
      uVenusBody: { value: new THREE.Vector3() },
      uVenusRunoff: { value: new THREE.Vector2(-1,-1) },
      uCutHead: { value: new THREE.Vector3(...finaleCuts[model.slot+1].head) },
      uCutSide: { value: new THREE.Vector3(...finaleCuts[model.slot+1].side) },
      uCutLimb: { value: new THREE.Vector3(...finaleCuts[model.slot+1].limb) },
      uCutSpan: { value: new THREE.Vector3(...finaleCuts[model.slot+1].span) },
      uStrandRoots: { value: model.roots.map(root => new THREE.Vector3(...root)) },
      uStrandProgress: { value: new THREE.Vector3(-1,-1,-1) },
      uDropLanding: { value: model.glassDrops.map(point => new THREE.Vector3(...point)) },
      uPoolDropLanding: { value: model.glassDrops.map(([x,y,z]) => new THREE.Vector3(
        x * Math.cos(model.yaw) + z * Math.sin(model.yaw), y, -x * Math.sin(model.yaw) + z * Math.cos(model.yaw))) },
      uSecondImpactAge: { value: 6 },
      uPoolCenter: { value: 0 }, uPoolSpan: { value: 1 }, uPoolDepth: { value: model.poolDepth || -.13 },
      uGlassColor: { value: new THREE.Vector3(...model.color) },
    };
    const meltField = `
      uniform vec3 uMeltStages;
      uniform float uForm;
      vec3 meltPosition(vec3 p) {
        if (uForm<-.5) return vec3(p.x+.38*p.z,p.y,1.29);
        if (uForm>.5) return vec3(p.z+.28*p.x,p.y-.57,1.64);
        return vec3(p.x+.44*p.z,p.y,1.35);
      }
      float localHeat(vec3 p) {
        vec3 q=meltPosition(p);
        return smoothstep(-.04,uForm>.5?.63:.31,q.x)*
          smoothstep(.06,.27,q.y)*(1.-smoothstep(q.z,q.z+.41,q.y))*
          (1.-smoothstep(1.68,2.14,p.y));
      }
      float meltGroove(vec3 p) {
        vec3 q=meltPosition(p);
        float crease=q.x+.052*sin(q.y*6.2)+.031*sin(q.y*10.8);
        float center=uForm>.5?.71:.37;
        return max(1.-smoothstep(.028,.154,abs(crease-center)),
          .74*(1.-smoothstep(.024,.116,abs(crease-center+.13))));
      }
      float liquidLoss(vec3 p) {
        vec3 q=meltPosition(p);
        float front=.23+(q.z+.26)*uMeltStages.y;
        return localHeat(p)*meltGroove(p)*uMeltStages.y*smoothstep(q.y-.17,q.y+.14,front);
      }
      float solidCoverage(vec3 p) {
        // Let material drain and round out before it becomes transparent at
        // the very end. Thin patches keep their contours while they run.
        return 1.-.63*smoothstep(.67,.98,liquidLoss(p))*smoothstep(.69,.95,uMeltStages.z);
      }
    `;
    const deformGlass = `
      ${meltField}
      ${sculptureSupportTilt}
      ${venusFaceShape}
      ${venusBodyShape}
      uniform float uVenusVolume;
      vec3 deform(vec3 p, float melt) {
        vec3 rest=p;
        if (uVenusVolume>.5) return tiltSculptureSupport(p,rest.y);
        float load=localHeat(rest);
        float crease=meltGroove(rest);
        float loss=liquidLoss(rest);
        float soft=uMeltStages.x*load*(.17+.52*crease)+.29*loss;
        vec3 drain=vec3(.51,.027,.07);
        if (uForm<-.5) drain=vec3(.48,.027,.14);
        if (uForm>.5) drain=vec3(.33,.027,.61);
        // Hot folds lose relief as the same material feeds the runoff.
        p.y-=soft*min(p.y*.91,uForm>.5?.70:.78);
        p.xz=mix(p.xz,drain.xz,soft*(.18+.26*crease));
        float runoff=uMeltStages.y*smoothstep(.023,.25,p.y)*(1.-smoothstep(.38,.78,p.y));
        runoff*=smoothstep(-.14,.43,meltPosition(rest).x);
        p.y=mix(p.y,drain.y,runoff*.90);
        p.xz=mix(p.xz,drain.xz,runoff*.63);
        // Each cold mass loses support at a different joint and starts
        // rotating only after its drops begin feeding the pool.
        if (abs(uForm)<.5) {
          if (uVenusFace.x>.001) p=sagVenusFace(p);
          p=sagVenusBody(p,rest);
        }
        p=tiltSculptureSupport(p,rest.y);
        p.y=max(.018,p.y-melt*.064*(1.-smoothstep(.52,1.55,rest.y)));
        return p;
      }
    `;
    const glassFracture = `
      uniform vec4 uCrackLine[4],uFracture[4];
      uniform float uFractureKick;

      float crackZig(float t,float phase) {
        // Unequal, piecewise-linear faults shared by the mask, depth and vertex passes.
        float x=t*6.3+phase+.36*sin(t*9.+phase*6.);
        vec2 k=floor(vec2(x,x*2.64));
        vec2 a=fract((k+phase+2.15)*vec2(.413,.739));
        vec2 b=fract(a+vec2(.413,.739));
        vec2 jag=mix(fract(a*a*13.7),fract(b*b*13.7),fract(vec2(x,x*2.64)))-.5;
        return dot(jag,vec2(.035,.011));
      }
      float crackSide(vec3 n,bool back) {
        return back ? smoothstep(-.40,.43,max(abs(n.x),-n.z)-.50*n.z) :
          smoothstep(-.40,.32,n.z);
      }
      vec3 cutDirection(vec2 across,bool back) {
        return back ? vec3(0.,across.y,across.x) : vec3(across,0.);
      }
      void sampleCrack(inout vec3 best,inout vec3 bestAcross,vec3 across,
        float distance,float mask,float width) {
        if (mask>.008 && abs(distance)-width < abs(best.x)-best.z) {
          best=vec3(distance,mask,width);
          bestAcross=across;
        }
      }
      void sampleFork(inout vec3 best,inout vec3 bestAcross,bool back,
        vec2 point,vec2 root,vec2 tip,float growth,float mask,float phase,float width) {
        if (growth<=0.) return;
        vec2 axis=tip-root;
        vec2 rel=point-root;
        float t=dot(rel,axis)/dot(axis,axis);
        if (t<-.04 || t>growth+.06) return;
        vec2 across=normalize(vec2(-axis.y,axis.x));
        float line=dot(rel,across)-(crackZig(t,phase)-crackZig(0.,phase))*.47;
        float fade=smoothstep(-.04,.09,t)*(1.-smoothstep(growth-.14,growth+.06,t));
        sampleCrack(best,bestAcross,cutDirection(across,back),line,mask*fade,width*mix(.93,.12,clamp(t,0.,1.)));
      }
      vec3 crackProfile(vec3 p,vec3 localNormal,float facing,out vec3 bestAcross) {
        vec3 best=vec3(1.,0.,0.);
        bestAcross=vec3(1.,0.,0.);
        float surface=smoothstep(.09,.46,facing);
        if (uFracture[0].x<.001 || surface<.002) return best;
        for (int i=0;i<4;i++) {
          vec4 state=uFracture[i];
          if (state.x<.001) continue;
          vec4 line=uCrackLine[i];
          bool back=state.w>.5;
          vec2 point=back ? p.zy : p.xy;
          vec2 axis=line.zw-line.xy;
          vec2 across=normalize(vec2(-axis.y,axis.x));
          vec2 rel=point-line.xy;
          float t=dot(rel,axis)/dot(axis,axis);
          float perpendicular=dot(rel,across);
          if (t<-.06 || t>1.055 || abs(perpendicular)>.285) continue;
          float mask=crackSide(localNormal,back)*surface*state.x;
          float phase=float(i)*.37+state.w*.46;
          float width=.0016+state.z*.023*(.57+.43*abs(sin(t*11.2+phase)));
          float along=smoothstep(-.025,.07,t)*(1.-smoothstep(state.y-.07,state.y+.065,t));
          sampleCrack(best,bestAcross,cutDirection(across,back),perpendicular-crackZig(t,phase),mask*along,width);
          vec2 root=line.xy+.27*axis+across*crackZig(.27,phase);
          sampleFork(best,bestAcross,back,point,root,root+.36*axis+.20*across,
            clamp((state.y-.29)*2.2,0.,1.),mask*.87,phase+.23,width*.50);
          root=line.xy+.53*axis+across*crackZig(.53,phase);
          sampleFork(best,bestAcross,back,point,root,root+.28*axis-.23*across,
            clamp((state.y-.54)*2.8,0.,1.),mask*.83,phase+.54,width*.46);
          root=line.xy+.64*axis+across*crackZig(.64,phase);
          sampleFork(best,bestAcross,back,point,root,root+.22*axis+.12*across,
            clamp((state.y-.73)*3.9,0.,1.),mask*.51,phase+.78,width*.33);
        }
        return best;
      }
      // Lift the lips in mesh space only while a struck crack opens.
      vec3 liftCrackLips(vec3 rest,vec3 n,float facing) {
        if (uFractureKick<.08) return vec3(0.);
        vec3 offset=vec3(0.);
        for (int i=0;i<4;i++) {
          vec4 state=uFracture[i];
          if (state.z<.08) continue;
          vec4 line=uCrackLine[i];
          bool back=state.w>.5;
          vec2 axis=line.zw-line.xy;
          vec2 across=normalize(vec2(-axis.y,axis.x));
          vec2 rel=(back ? rest.zy : rest.xy)-line.xy;
          float t=dot(rel,axis)/dot(axis,axis);
          if (t<0. || t>state.y) continue;
          float seam=dot(rel,across)-crackZig(t,float(i)*.37+state.w*.46);
          float weight=state.z*crackSide(n,back)*smoothstep(.16,.52,facing)*
            smoothstep(0.,.14,t)*(1.-smoothstep(state.y-.15,state.y,t))*
            (1.-smoothstep(.029,.142,abs(seam)));
          float lip=smoothstep(-.026,.026,seam);
          vec3 slide=cutDirection(across,back);
          slide-=n*dot(slide,n);
          offset+=weight*(n*mix(-.028,.073,lip)+slide*mix(-.009,.016,lip));
        }
        return offset;
      }

      bool crackOpening(vec3 crack) {
        return crack.z>.010 && crack.y>.43 && abs(crack.x)<crack.z-.002;
      }
      vec3 crackTangent(vec3 across,vec3 n) {
        return normalize(across-n*dot(across,n)+vec3(.00001));
      }
      // March the view ray across the opening analytically. A ray can hit either
      // inclined cut wall or pass the finite depth of both walls.
      vec2 crackCrossSection(vec3 crack,vec3 across,vec3 n,vec3 eye) {
        float slope=-dot(crackTangent(across,n),eye)/max(.21,dot(n,eye));
        const float bevel=.29;
        float left=(crack.z+crack.x)/max(.025,bevel-slope);
        float right=(crack.z-crack.x)/max(.025,bevel+slope);
        float leftDepth=.033+1.3*crack.z;
        float rightDepth=.049+1.8*crack.z;
        if (left<=leftDepth && (left<=right || right>rightDepth)) return vec2(-1.,left/leftDepth);
        if (right<=rightDepth) return vec2(1.,right/rightDepth);
        return vec2(0.,1.);
      }
    `;
    const glass = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, side: THREE.FrontSide,
      vertexShader: `
        uniform float uHeat, uMelt;
        uniform vec3 uCutHead;
        varying vec3 vNormal, vLocalNormal, vView, vGlass, vRest;
        varying vec4 vClip;
        varying float vThermalWet;
        varying vec3 vHeadProjection;
        attribute float thermalWet;
        attribute vec3 thermalVelocity;
        attribute float sliceCap;
        varying float vSliceCap;
        uniform float uThermalAge;
        varying vec3 vCrackEye;
        ${deformGlass}
        ${glassFracture}
        void main() {
          vThermalWet=thermalWet;
          vSliceCap=sliceCap;
          vec3 samplePosition=position+thermalVelocity*(uThermalAge/46.);
          vec3 p = deform(samplePosition,uMelt);
          vec3 tangent=normalize(cross(normal,vec3(abs(normal.y)>.94 ? 1. : 0.,1.,0.)));
          vec3 binormal=cross(normal,tangent);
          vec3 t=deform(samplePosition+tangent*.016,uMelt)-p;
          vec3 b=deform(samplePosition+binormal*.016,uMelt)-p;
          vRest = position;
          vLocalNormal = normalize(cross(t,b));
          vNormal = normalMatrix*vLocalNormal;
          vec4 vp = modelViewMatrix*vec4(p,1.);
          // The model uses a uniform scale, so the basis columns recover the
          // view direction in the same coordinates as the cut paths.
          vCrackEye=vec3(dot(-vp.xyz,modelViewMatrix[0].xyz),
            dot(-vp.xyz,modelViewMatrix[1].xyz),dot(-vp.xyz,modelViewMatrix[2].xyz));
          if (uFractureKick>.08) {
            p+=liftCrackLips(vRest,vLocalNormal,dot(normalize(vNormal),normalize(-vp.xyz)));
            vp=modelViewMatrix*vec4(p,1.);
          }
          vGlass = p;
          vView = -vp.xyz;
          vClip = projectionMatrix*vp;
          vec4 headClip=projectionMatrix*modelViewMatrix*vec4(deform(uCutHead,uMelt),1.);
          vHeadProjection=vec3(headClip.x/headClip.w,headClip.w/
            (projectionMatrix[0][0]*length(modelViewMatrix[0].xyz)),headClip.x/headClip.w);
          if (uForm>.5) {
            vec3 jaw=uCutHead+vec3(.028,-.190,.105);
            vec4 jawClip=projectionMatrix*modelViewMatrix*vec4(deform(jaw,uMelt),1.);
            vHeadProjection.z=jawClip.x/jawClip.w;
          }
          gl_Position = vClip;
        }
      `,
      fragmentShader: `
        uniform float uAlpha, uHeat, uPulse, uMelt, uRefraction, uHeatFront, uPhase, uGlassTime,uGroundHeat;
        uniform sampler2D uBackdrop,uBoneLayer,uRear; uniform float uRearMix;
        uniform vec3 uGlassColor;
        uniform float uThermalRunoff,uThermalFlowAlpha;
        varying vec3 vNormal, vLocalNormal, vView, vGlass, vRest;
        varying vec4 vClip;
        varying float vThermalWet;
        varying vec3 vHeadProjection,vCrackEye;
        uniform vec4 uMusicResponse;
        uniform vec4 uScore;
        uniform float uPiece,uRecoil;
        uniform float uPortraitFade,uScanSpot,uFractureSpectrum,uSliceGlint,uFire;
        uniform vec3 uSectionCenter,uSectionPlanes[7];
        varying float vSliceCap;
        uniform float uHeartZ; uniform sampler2D uHeartMap; uniform vec4 uHeartFrame,uBoneScan,uHeart; uniform float uBoneBase;
        uniform sampler2D uBoneDepth;
        uniform vec4 uBoneDepthRange; uniform vec2 uBoneStep;
        uniform vec2 uFinalCut;
        uniform vec3 uCutHead,uCutSide,uCutLimb,uCutSpan;
        ${meltField}
        ${venusFaceShape}
        ${venusBodyShape}
        ${glassFracture}
        float fractureFacetGlint(vec3 p,vec3 n,vec3 tangent,vec3 eye,float side) {
          vec3 along=normalize(cross(n,tangent));
          float angle=dot(eye,tangent)*.90+dot(eye,along)*.54;
          float seam=p.y*1.22+p.x*.32+p.z*.46+side*.083;
          float section=seam*7.3+.19*sin(seam*15.);
          float id=floor(section);
          float phase=fract(sin(id*17.27+uForm*23.11)*451.923);
          float tilt=mix(-.75,.75,phase);
          float center=clamp(.49+.31*(angle-tilt),.23,.77);
          float shape=1.-smoothstep(.025,.202,abs(fract(section)-center));
          float visibility=1.-smoothstep(.14,.68,abs(tilt-angle));
          return shape*visibility;
        }
        float finaleOpening(vec3 p) {
          vec3 head=p-uCutHead;
          float faceCenter=mix(vHeadProjection.z,vHeadProjection.x,smoothstep(-.161,-.034,head.y));
          float across=(vClip.x/vClip.w-faceCenter)*vHeadProjection.y;
          float split=.30*dot(head,uCutSide)+.70*across*(uForm>.5 ? 1. : -1.)
            +.021*sin(head.y*33.+head.z*10.)
            +.010*sin(head.y*79.-head.z*23.);
          float headHeight=uForm>.5?smoothstep(2.101,2.191,p.y)*smoothstep(.62,.76,p.z):
            smoothstep(-.23,-.13,head.y);
          float headCut=headHeight*
            smoothstep(-.024,.032,split-mix(.27,uForm>.5?-.043:-.007,uFinalCut.x))*
            smoothstep(.05,.30,uFinalCut.x);
          vec3 limb=(p-uCutLimb)/uCutSpan;
          float profile=length(limb)+.12*sin(limb.y*6.+limb.z*2.);
          float limbCut=(1.-smoothstep(.65,.99,profile/max(.01,uFinalCut.y)))*
            smoothstep(.05,.44,uFinalCut.y);
          return max(abs(uForm)<.5?0.:headCut,limbCut);
        }
        void main() {
          vec3 n = normalize(vNormal);
          vec3 v = normalize(vView);
          vec3 r = reflect(-v,n);
          float rim = pow(max(0.,1.-abs(dot(n,v))),1.85);
          float side = pow(max(0.,dot(r,normalize(vec3(-.6,.29,.78)))),16.);
          float toplight = pow(max(0.,dot(r,normalize(vec3(.38,.78,.49)))),41.);
          float seam = vGlass.x*1.32 + vGlass.y*.92 + n.x*.30 + n.z*.26;
          float veil = .25+.75*pow(.5+.5*sin(seam*5.2 + .56*sin(vGlass.y*8.)),3.);
          vec3 honey = vec3(1.,.64,.24), rose = vec3(.97,.40,.58);
          vec3 tint=mix(uGlassColor,vec3(1.),.07+.15*veil);
          float hotSide=localHeat(vRest);
          float heatY=vRest.y;
          float reached=1.-smoothstep(uHeatFront-.24,uHeatFront+.28,heatY);
          float front=exp(-pow((heatY-uHeatFront)*3.8,2.));
          float movingLight=.78+.13*sin(vGlass.y*9.4-uPhase*5.4)+.14*uPulse;
          float radiant=uHeat*hotSide*(reached*.60+front*.40)*movingLight;
          radiant=clamp(radiant*.43,0.,1.);
          vec2 screen = .5+.5*vClip.xy/vClip.w;
          vec3 incident=-v;
          vec3 transmitted=refract(incident,faceforward(n,incident,n),.665);
          vec2 slope=transmitted.xy-incident.xy;
          vec2 bend=slope*vec2(.52,.41)*(.74+.69*rim)*(1.-.54*uMelt);
          vec2 refracted = clamp(screen+bend,vec2(.003),vec2(.997));
          vec3 wall = texture2D(uBackdrop,refracted).rgb;
          float red = texture2D(uBackdrop,clamp(refracted+bend*.052,0.,1.)).r;
          float blue = texture2D(uBackdrop,clamp(refracted-bend*.061,0.,1.)).b;
          vec3 shifted = vec3(red,wall.g,blue);
          vec3 clearWall=texture2D(uBackdrop,screen).rgb;
          shifted=clamp(shifted+(shifted-clearWall)*1.08,0.,1.);
          if (uRearMix>.001) {
            vec2 rearUV=clamp(screen+.49*bend,vec2(.002),vec2(.998));
            vec2 blur=vec2(.0027,.0019);
            vec4 behind=.46*texture2D(uRear,rearUV)+.27*(texture2D(uRear,rearUV+blur)+texture2D(uRear,rearUV-blur));
            shifted=mix(shifted,behind.rgb,uRearMix*behind.a*.63);
          }
          if (vSliceCap>.5) {
            float polish=pow(max(0.,dot(r,normalize(vec3(-.35,.64,.68)))),18.);
            float fringe=pow(1.-abs(dot(n,v)),2.0);
            // Both halves share the cast's absorption. Only reflected light is white.
            vec3 cutGlass=shifted*exp(-(1.-uGlassColor)*(.56+.55*fringe));
            cutGlass=mix(cutGlass,uGlassColor,.31+.12*fringe);
            vec3 offset=vRest-uSectionCenter;
            vec3 eyeDir=normalize(vCrackEye);
            vec3 faceN=normalize(vLocalNormal);
            if(dot(faceN,eyeDir)<0.) faceN=-faceN;
            float reach=-10.;
            vec3 slopeAxis=vec3(0.);
            for(int k=0;k<7;k++){
              float d=dot(offset,uSectionPlanes[k]);
              if(d>reach){reach=d;slopeAxis=uSectionPlanes[k];}
            }
            vec3 radial=normalize(slopeAxis);
            float bevel=smoothstep(.18,.62,reach);
            vec3 facetN=normalize(faceN+radial*bevel*.36+offset*.25);
            vec3 studio=normalize(vec3(.72,.29,-.64));
            vec3 reflected=reflect(-eyeDir,facetN);
            vec3 ray=refract(-eyeDir,facetN,1./1.54);
            vec3 baseN=normalize(faceN-.53*radial*bevel);
            float parallax=dot(offset,studio)*2.1+.14*reach;
            float beat=max(0.,uFire);
            float strip=dot(reflect(ray,baseN),studio)+parallax;
            float glint=1.-smoothstep(.006,.073+.026*beat,min(abs(strip-.42),abs(strip+.53)));
            float band=dot(reflected,studio)+parallax*.52;
            float card=1.-smoothstep(.01,.29,abs(band+.12));
            float flash=exp(-abs(band-.055)*32.);
            float azimuth=atan(eyeDir.x,eyeDir.z);
            float sweepPos=.85*sin(5.*azimuth+.91*uForm+1.4*eyeDir.y+.42*uMusicResponse.x*uMusicResponse.y);
            float travel=dot(offset,.82*uSectionPlanes[0]+.37*uSectionPlanes[2]);
            float lane=travel-sweepPos+.115*dot(radial,studio)*bevel;
            float sweep=1.-smoothstep(.034,.26+.08*beat,abs(lane));
            float core=1.-smoothstep(.006,.034+.026*beat,abs(lane));
            float across=dot(offset,uSectionPlanes[2])+.54*dot(reflected,studio);
            float alignment=dot(reflected,studio)-.16+.24*across;
            float sparkle=bevel*exp(-96.*alignment*alignment-14.*abs(reach-.82));
            float caustic=exp(-abs(lane)*17.-across*across*4.);
            cutGlass*=1.-.28*card-.12*bevel;
            cutGlass=mix(cutGlass,uGlassColor*1.14,.42*sweep);
            float white=.09*fringe+.28*polish+.22*uSliceGlint+.20*flash
              +(.12+.23*beat)*glint+(.18+.30*beat)*core
              +(.28+.54*beat)*sparkle+.55*beat*caustic;
            cutGlass=mix(cutGlass,vec3(1.),min(.94,white));
            gl_FragColor=vec4(cutGlass,uAlpha*min(.97,.53+.21*fringe+.11*bevel+.23*sweep+.34*white));
            return;
          }
          float lit=dot(n,normalize(vec3(-.52,.63,.58)));
          float relief=1.-smoothstep(-.56,.23,lit);
          float face=smoothstep(1.32,1.77,vGlass.y)*(1.-smoothstep(.38,.73,abs(vGlass.x)));
          if (abs(uForm)<.5) face=smoothstep(2.13,2.35,vRest.y);
          vec3 body = mix(vec3(.96,.98,.99), shifted, uRefraction*.86);
          body=mix(body,vec3(.39,.50,.66),relief*(.14+.44*face)*(1.-.64*radiant));
          // Clear center, longer optical path at grazing incidence.
          vec3 transmission=shifted*exp(-(1.-uGlassColor)*(.044+1.42*rim+.082*relief+.055*veil));
          body=mix(body,transmission,.98-.09*face);
          body=mix(body,tint,.025+.16*veil*rim);
          body = mix(body,uGlassColor,rim*.32);
          body = mix(body, tint*.73, pow(rim,2.7)*.43);
          body = mix(body, mix(honey,rose, .12+.39*veil), radiant*.79);
          body = mix(body,vec3(1.,.93,.77),front*hotSide*uHeat*rim*.48);
          float groundGlow=uGroundHeat*exp(-vRest.y*2.1)*(.19+.49*side+.29*rim);
          body=mix(body,vec3(1.,.74,.41),groundGlow);
          // Two reflected softboxes separated by a dark return, animated by the view.
          float pane=r.x+.33*r.y-.18*r.z+.15*sin(uGlassTime*.42)+.06*uMusicResponse.z;
          float bank=exp(-pow(abs(pane+.36)*5.,2.));
          float stripLight=exp(-pow(abs(pane+.52)*38.,2.));
          float returnBand=exp(-pow(abs(pane-.58)*9.,2.));
          body*=1.-(.105+.34*rim)*returnBand;
          body=mix(body,uGlassColor*.45+vec3(.05,.08,.14),rim*.47);
          body=mix(body,vec3(.98,.995,1.),(.078*bank+.89*stripLight)*(.67+.33*rim));
          body = mix(body, vec3(1.,.98,.91), clamp(side*.49+toplight*.63,0.,.81));
          // Grazing reflections inherit the glass tint; reserve white for the strip.
          body=mix(body,uGlassColor,.18*rim*(1.-stripLight));
          float shoulder=exp(-pow(abs(vRest.y+.18*vRest.x-uScore.y)*13.,2.));
          body=mix(body,vec3(1.),shoulder*uScore.x*(.19+.68*rim));
          float startHeight=mix(1.45,.81,1.-step(.5,abs(uForm)));
          float lineHeight=startHeight+.79*uMusicResponse.y+.19*vRest.x;
          float gliss=exp(-pow((vRest.y-lineHeight)*12.,2.))*(.18+.82*max(side,rim));
          float strings=uMusicResponse.x*gliss;
          float backing=uMusicResponse.z*(.26*side+.18*toplight)*smoothstep(.40,1.62,vRest.y);
          body=mix(body,mix(vec3(.81,.90,1.),vec3(1.,.99,.92),rim),clamp(strings*.69+backing,0.,.76));
          float vocalLight=uMusicResponse.w*(.20+.45*rim)*smoothstep(.42,1.42,vRest.y);
          body=mix(body,vec3(1.,.87,.70),vocalLight*.32);
          float facialShadow=face*smoothstep(.03,.58,-n.y)*smoothstep(-.04,.66,n.z);
          body=mix(body,vec3(.35,.44,.58),facialShadow*(.28-.11*radiant));
          float remaining=1.;
          {
            float loss=liquidLoss(vRest);
            float crease=meltGroove(vRest)*hotSide;
            float downstream=.5+.5*sin(vRest.y*22.+uGlassTime*4.6+vRest.z*13.);
            float wet=crease*uMeltStages.x*(.27+.37*downstream);
            float glow=crease*uHeat*reached*(.18+.20*movingLight);
            float border=smoothstep(.31,.56,loss)*(1.-smoothstep(.62,.77,loss));
            body=mix(body,mix(vec3(.83,.70,.42),vec3(1.,.95,.72),side),glow);
            body=mix(body,mix(uGlassColor,vec3(.94,1.,.86),.27+.68*side),wet+border*.42);
            remaining=solidCoverage(vRest);
          }
          float portrait=1.-uPortraitFade*(1.-smoothstep(-.75,-.29,vClip.y/vClip.w));
          body=mix(body,mix(uGlassColor,vec3(.94,1.,.89),.46),
            vThermalWet*(.22+.30*rim+.22*side));
          float glassAlpha=remaining*
            clamp(.10 + .45*uRefraction + .024*veil + .68*rim + .25*side + .28*toplight + .14*radiant + .13*relief*face,0.,.95);
          if (abs(uForm)<.5 && uVenusFace.x>.001) {
            float open=venusShellOpening(vRest);
            if (open>.80) discard;
            float border=(1.-smoothstep(.012,.056,abs(venusMeltMargin(vRest))))*
              smoothstep(.10,.65,uVenusFace.x);
            float hotRim=border*(.22+.28*rim+.46*side);
            body=mix(body,mix(uGlassColor,vec3(.98,1.,.81),.47+.37*rim),hotRim);
            glassAlpha=mix(glassAlpha,.88,border*.57)*(1.-smoothstep(.45,.8,open));
          }
          if (abs(uForm)<.5) {
            vec3 heat=venusBodyHeat(vRest);
            float runoff=max(heat.x,max(heat.y,heat.z));
            float wetEdge=smoothstep(.09,.61,runoff)*(.22+.31*rim+.28*side);
            vec3 viscous=mix(uGlassColor,vec3(.88,1.,.81),.28+.37*side);
            body=mix(body,viscous,wetEdge);
            glassAlpha=mix(glassAlpha,.84,wetEdge*.55);
          }
          if (max(uFinalCut.x,uFinalCut.y)>.002) {
            float cut=finaleOpening(vRest);
            float nearCut=abs(uForm)<.5?0.:smoothstep(2.22,2.34,vRest.y)*uFinalCut.x*.18;
            if (max(cut,nearCut)>.002) {
              vec4 bone=texture2D(uBoneLayer,clamp(screen+bend*.009*(1.-cut),vec2(.002),vec2(.998)));
              float exposed=max(cut,nearCut)*smoothstep(.08,.72,bone.a);
              float edge=4.*cut*(1.-cut);
              vec3 meltedEdge=mix(uGlassColor,vec3(1.,.95,.86),.52+.31*side);
              body=mix(body,meltedEdge,.58*edge);
              body=mix(body,bone.rgb,exposed);
              float film=.23+.24*rim;
              glassAlpha=mix(mix(glassAlpha,glassAlpha*film,cut),.98,exposed)+.13*edge;
            }
          }
          glassAlpha=mix(glassAlpha,max(glassAlpha,.59+.23*rim),uThermalRunoff);
          float scanOpacity=uBoneScan.x*(1.-uThermalRunoff);
          if (max(scanOpacity,uBoneBase)>.002) {
            float scanDelta=(vRest.y-uBoneScan.y)*uBoneScan.z;
            float scanArea=smoothstep(-.075,.13,scanDelta)*smoothstep(.017,.072,vRest.y)*scanOpacity;
            // Keep detail at the bowed skull and feet visible through the thick cast.
            scanArea=max(scanArea,uScore.z*smoothstep(1.36,1.56,vRest.y)*(1.-smoothstep(2.02,2.18,vRest.y)));
            float scanTips=scanArea*max(smoothstep(2.13,2.32,vRest.y),
              (1.-smoothstep(.28,.52,vRest.y))*smoothstep(.035,.105,vRest.y));
            float scanFront=exp(-pow(scanDelta*20.,2.))*scanOpacity;
            float facing=abs(dot(n,v));
            float window=smoothstep(.17,.68,facing);
            float shell=clamp((1.-window)*.91+toplight*.32+side*.13,0.,1.);
            if (max(scanArea,uBoneBase)>.002) {
              // Skeleton and cast share a camera and pose. Keep the depth lookup registered.
              vec2 crystalUv=screen;
              vec4 crystal=texture2D(uBoneLayer,crystalUv);
              // Diffuse only the faint image under the glass. Normalize by
              // coverage so empty texels cannot leave a dark outline.
              float haze=(1.-smoothstep(0.,.45,max(scanOpacity,uScore.z)))*(1.-smoothstep(114.,120.,uGlassTime));
              if (haze>.001) {
                vec2 d=uBoneStep*1.12;
                vec4 blur=crystal*.28+.18*(
                    texture2D(uBoneLayer,crystalUv+d)+texture2D(uBoneLayer,crystalUv-d)+
                    texture2D(uBoneLayer,crystalUv+vec2(d.x,-d.y))+
                    texture2D(uBoneLayer,crystalUv+vec2(-d.x,d.y)));
                blur.rgb*=.96/max(blur.a,.001);
                crystal=mix(crystal,blur,haze);
              }
              float submerged=1.;
              float path=.16;
              if (uBoneDepthRange.w>.5) {
                float depth=texture2D(uBoneDepth,crystalUv).r;
                float near=uBoneDepthRange.x, far=uBoneDepthRange.y;
                float space=near*far/(far-depth*(far-near));
                path=(space-vView.z)/uBoneDepthRange.z;
                submerged=smoothstep(mix(.018,.006,scanArea),mix(.108,.077,scanArea)-.038*scanTips,path)*
                  (1.-step(.999999,depth));
              }
              // The heart pass packs surface depth in alpha. Compare with
              // the front rib layer in the same view-space units as the cast.
              float chestLight=0.;
              float chestMask=0.;
              if (uBoneBase>.001 && uHeartFrame.z>0. && uHeart.w>=0.) {
                vec2 uv=(screen-uHeartFrame.xy)*uHeartFrame.zw+.5;
                if (max(abs(uv.x-.5),abs(uv.y-.5))<.49) {
                  float centerPath=(uHeartZ-vView.z)/uBoneDepthRange.z;
                  uv-=n.xy*clamp(centerPath,0.,.32)*.044;
                  vec4 heart=texture2D(uHeartMap,uv);
                  float front=centerPath-(heart.a-.56)*.48;
                  // Diffuse transmission over the local wall thickness. A rib
                  // between the front wall and mid-heart casts a partial shadow.
                  vec2 feather=uBoneStep*1.6;
                  float ribs=.36*crystal.a+.16*(
                    texture2D(uBoneLayer,crystalUv+feather).a+texture2D(uBoneLayer,crystalUv-feather).a+
                    texture2D(uBoneLayer,crystalUv+vec2(feather.x,-feather.y)).a+
                    texture2D(uBoneLayer,crystalUv+vec2(-feather.x,feather.y)).a);
                  float rib=ribs*(uBoneDepthRange.w>.5?
                    smoothstep(-.06,.065,mix(front,centerPath,.73)-path):.72);
                  vec2 spread=vec2(.010+.021*clamp(centerPath,0.,.4),0.);
                  vec4 soft=.32*heart+.17*(texture2D(uHeartMap,uv+spread.xy)
                    +texture2D(uHeartMap,uv-spread.xy)+texture2D(uHeartMap,uv+spread.yx)
                    +texture2D(uHeartMap,uv-spread.yx));
                  float coverage=smoothstep(.02,.58,soft.a);
                  vec3 tissue=soft.rgb/max(.34,smoothstep(.0,.52,soft.a));
                  float veil=smoothstep(.01,.115,centerPath)*exp(-1.85*max(0.,centerPath))
                    *(1.-smoothstep(.28,.54,centerPath))*smoothstep(.13,.69,facing);
                  // Let light diffuse through the cast around the ventricles.
                  vec2 offset=(uv-vec2(.51,.46))*vec2(1.05,.93);
                  float falloff=exp(-(16.-2.5*uHeart.w)*dot(offset,offset))*(1.-smoothstep(.34,.48,length(offset)));
                  chestMask=veil*max(coverage,falloff);
                  float carry=uScore.w*(.17*uMusicResponse.z+.16*uMusicResponse.w+.09*uRecoil);
                  chestLight=veil*falloff*(uScore.w*uHeart.w*(.66+.34*uHeart.w)+carry*(1.+.44*rib));
                  float amount=veil*coverage*(1.-.32*rib);
                  vec3 ruby=mix(tissue,body,.14+.17*shell);
                  body=mix(body,ruby,amount*(.63+.32*uHeart.w));
                }
              }
              vec2 separation=mix(n.xy*vec2(.0018,.0012),uBoneStep*vec2(1.6,1.35),scanArea);
              float scatterA=texture2D(uBoneLayer,clamp(crystalUv-separation,vec2(.002),vec2(.998))).a;
              float scatterB=texture2D(uBoneLayer,clamp(crystalUv+separation,vec2(.002),vec2(.998))).a;
              // The aperture tracks the surface even while the angle changes.
              float scanWindow=smoothstep(.08-.035*scanTips,.52-.19*scanTips,facing);
              // Keep the skeleton registered under the glass between light cues.
              float aperture=mix(uBoneBase*mix(1.52,1.,haze),.99,scanArea)*scanWindow;
              aperture*=1.-chestMask*mix(.57,.38,scanArea);
              float passage=exp(-max(path,0.)*(mix(.76,.46,scanArea)-.23*scanTips));
              float light=crystal.a*aperture*submerged*passage*mix(1.,.83,smoothstep(.6,.98,crystal.g));
              float halo=max(0.,.49*(scatterA+scatterB)-crystal.a*.59)*aperture*submerged;
              light*=mix(1.,.83+.17*min(1.,scatterA+scatterB),scanArea);
              vec3 crystalTint=mix(crystal.rgb,mix(uGlassColor,vec3(.82,.94,1.),.62),clamp(.15+.78*max(path,0.)+.22*shell,.15,.64));
              crystalTint=mix(crystalTint,mix(crystal.rgb,uGlassColor,.23),scanArea*.82);
              // Preserve faint cool silhouettes even against near-white glass.
              crystalTint=mix(crystalTint,crystal.rgb*vec3(.69,.79,.89),.54*(1.-scanArea));
              float sharedGlow=scanArea*uBoneScan.w;
              // A soft return behind the lit bone makes white crystal readable on white.
              float cavity=scanArea*submerged*clamp(scatterA+scatterB-crystal.a,0.,1.);
              body*=1.-(.083+.055*sharedGlow)*cavity;
              crystalTint=mix(crystalTint,clamp(crystal.rgb*1.31-.29,0.,1.),.55*scanArea);
              crystalTint=mix(crystalTint,vec3(.96,.99,1.),scanArea*.15+scanTips*.04+sharedGlow*.025);
              body+=vec3(.74,.94,1.)*halo*(.23+.06*scanArea)*(1.-haze);
              crystalTint+=vec3(.56,.87,1.)*(.036*scanArea+.18*scanFront+.018*sharedGlow);
              glassAlpha=max(glassAlpha,min(.98,light*1.06+.21*scanArea));
              body=mix(body,crystalTint,clamp(light*(1.04+.49*scanArea+.33*scanTips-.28*shell+.27*sharedGlow),
                0.,mix(.91,.95,scanArea)+.03*sharedGlow));
              body=mix(body,vec3(1.,.15,.21),.54*chestLight);
              body+=vec3(.29,.032,.017)*chestLight;
            }
          }
          if (uFracture[0].x>.001) {
            vec3 across;
            vec3 localN=normalize(vLocalNormal);
            vec3 crack=crackProfile(vRest,localN,dot(n,v),across);
            bool open=crackOpening(crack);
            vec3 eye=normalize(vCrackEye);
            vec3 tangent=crackTangent(across,localN);
            if (open) {
              vec2 cut=crackCrossSection(crack,across,localN,eye);
              if (cut.x==0.) discard;
              vec3 facetNormal=normalize(tangent*-cut.x+localN*.48);
              float incidence=clamp(abs(dot(eye,facetNormal)),0.,1.);
              float fresnel=.042+.958*pow(1.-incidence,5.);
              float facetGlint=fractureFacetGlint(vRest,localN,tangent,eye,cut.x);
              float bevelEdge=1.-smoothstep(.035,.22,cut.y);
              float innerEdge=smoothstep(.68,.86,cut.y)*(1.-smoothstep(.91,1.,cut.y));
              vec2 direction=normalize(n.xy+vec2(.33,-.28))*cut.x;
              vec2 throughUv=refracted+direction*(.025+.051*cut.y);
              float prismShoulder=smoothstep(.022,.10,cut.y)*(1.-smoothstep(.31,.48,cut.y));
              float selectedFacet=smoothstep(.08,.64,facetGlint);
              float mobileGlint=uFractureSpectrum*smoothstep(.010,.018,crack.z)*selectedFacet*
                max(max(prismShoulder,bevelEdge*.65),innerEdge*.62);
              float reflectionShift=.004*facetGlint;
              vec3 through=texture2D(uBackdrop,clamp(throughUv+direction*reflectionShift,0.,1.)).rgb;
              vec3 interior=through*exp(-(1.-uGlassColor)*(.55+.48*cut.y));
              float specular=.06*fresnel+facetGlint*(.48*bevelEdge+.19*innerEdge+.10*fresnel);
              body=mix(mix(interior,uGlassColor,.35),vec3(1.),min(.85,specular+.39*mobileGlint));
            }
            float gap=crack.z;
            float edge=abs(crack.x)-gap;
            float lip=1.-smoothstep(.001,.007,abs(edge-.0025));
            float facet=1.-smoothstep(.0025,.019,abs(edge-.012));
            float interior=1.-smoothstep(-.003,.004,edge);
            if (!open && (lip+facet+interior)*crack.y>.009) {
              float lightSide=smoothstep(-.009,.009,crack.x);
              vec2 offset=normalize(n.xy+vec2(.15,.07))*(.009+.78*gap)*sign(crack.x);
              vec3 field=texture2D(uBackdrop,clamp(refracted+offset,0.,1.)).rgb;
              vec3 inside=mix(body*.74,mix(uGlassColor*.81,field,.30),.67);
              body=mix(body,inside,interior*min(.95,crack.y*1.22));
              float facetGlint=fractureFacetGlint(vRest,localN,tangent,eye,sign(crack.x));
              vec3 crystal=mix(mix(body*.89,uGlassColor,.18),vec3(.99,1.,1.),
                facetGlint*(.37+.56*lightSide));
              float trace=exp(-abs(vRest.y+.24*vRest.x-uScore.y)*19.)*uScore.x;
              crystal=mix(crystal,vec3(1.),trace);
              float reflection=(1.+.42*uScore.x)*(lip*(.15+.61*facetGlint)+facet*(.24*facetGlint+.78*trace))*crack.y;
              body=mix(body,mix(crystal,uGlassColor,.19),clamp(reflection,0.,1.));
            }
          }
          if(uPiece>.5){
            body=mix(body,uGlassColor,.21+.16*rim);
            body=mix(body,vec3(1.),min(.85,.52*stripLight+.26*toplight+.12*bank));
          }
          gl_FragColor = vec4(body, uAlpha*portrait*glassAlpha*uThermalFlowAlpha);
        }
      `,
    });
    glass.defaultAttributeValues.thermalWet = [0];
    glass.defaultAttributeValues.sliceCap = [0];
    glass.defaultAttributeValues.thermalVelocity = [0,0,0];
    const body = new THREE.Mesh(new THREE.BufferGeometry(), glass);
    body.name = 'hue-conquest-glass-body' + suffix;
    body.renderOrder = 1;
    body.visible = false;
    group.add(body);

    // Refraction already composites the background. Keep only the nearest
    // surface so overlapping folds do not draw a second eye or jawline.
    const depthMaterial = new THREE.ShaderMaterial({
      uniforms, vertexShader: glass.vertexShader,
      fragmentShader: `
        varying vec3 vRest,vLocalNormal,vNormal,vView,vCrackEye; varying float vSliceCap;
        ${meltField}
        ${venusFaceShape}
        ${glassFracture}
        void main() {
          if (vSliceCap>.5) discard;
          if (uFracture[0].x>.001) {
            vec3 across;
            vec3 n=normalize(vLocalNormal);
            vec3 crack=crackProfile(vRest,n,dot(normalize(vNormal),normalize(vView)),across);
            if (crackOpening(crack) && crackCrossSection(crack,across,n,normalize(vCrackEye)).x==0.) discard;
          }
          if (solidCoverage(vRest)<.58) discard;
          if (abs(uForm)<.5 && venusShellOpening(vRest)>.80) discard;
          gl_FragColor=vec4(0.);
        }
      `,
      transparent: true, colorWrite: false, depthWrite: true,
    });
    depthMaterial.defaultAttributeValues.thermalVelocity = [0,0,0];
    depthMaterial.defaultAttributeValues.sliceCap = [0];
    const depthMask = new THREE.Mesh(body.geometry, depthMaterial);
    depthMask.name = 'hue-conquest-portrait-depth' + suffix;
    depthMask.renderOrder = .5;
    depthMask.visible = false;
    group.add(depthMask);

    const sculpture = { model, group, uniforms, body, depthMask };
    loadSculpture(THREE, model.id).then(geometry => {
      body.geometry.dispose();
      if (model.id==='david') geometry=withFigRelief(THREE,geometry);
      body.geometry = geometry;
      depthMask.geometry = geometry;
      sculpture.originalGeometry = geometry;
      body.userData.portraitReady = true;
      try {
        const cut = sculptureSlices[model.slot+1];
        const split = cutSculpture(THREE,geometry,cut);
        // Fit the optical bevel to the main section without moving the cut geometry.
        uniforms.uSectionCenter.value.copy(split.seam);
        const delta=new THREE.Vector3();
        uniforms.uSectionPlanes.value.forEach((axis,i)=>{
          const a=i*2*Math.PI/7+.19*Math.sin(3*i+model.slot);
          axis.copy(split.u).multiplyScalar(Math.cos(a)).addScaledVector(split.v,Math.sin(a));
          let span=.001;
          for (const point of split.rim) span=Math.max(span,delta.subVectors(point,split.seam).dot(axis));
          axis.multiplyScalar(1/span);
        });
        const mount = new THREE.Group();
        mount.rotation.y = model.yaw;
        group.add(mount);
        const chunk = new THREE.Group();
        chunk.name='hue-conquest-slice-chunk'+suffix;
        chunk.visible=false;
        chunk.userData.capFaces=split.capFaces;
        mount.add(chunk);
        const pieceMaterial = glass.clone();
        pieceMaterial.defaultAttributeValues = glass.defaultAttributeValues;
        pieceMaterial.uniforms = {...uniforms, uPiece:{value:1}, uBoneBase:{value:0}, uBoneScan:{value:new THREE.Vector4()},uScanSpot:{value:0}};
        const piece = new THREE.Mesh(split.upper,pieceMaterial);
        piece.renderOrder=1.1;
        const pieceDepth = new THREE.Mesh(split.upper,depthMaterial);
        pieceDepth.renderOrder=.54;
        chunk.add(pieceDepth,piece);
        const chips=cutChips(THREE,split,uniforms);
        mount.add(chips);
        sculpture.slice={...cut,...split,chunk,chips};
      } catch (error) {
        console.warn('Conquest cut mesh could not be prepared',error);
      }
      if (window.__wakeHue3D) window.__wakeHue3D(1500);
    }).catch(error => console.warn('Conquest sculpture could not load', error));

    return sculpture;
  }

  function syncGlassSculpture(r, sculpture, opacity, state, seconds) {
    const { model, group, uniforms, body, depthMask } = sculpture;
    const t = seconds;
    const accent = attackAt(t, heatAttacks, .24);
    uniforms.uAlpha.value = opacity;
    uniforms.uPulse.value = clamp(r.smoothPulse * .68 + accent * .48);
    uniforms.uPhase.value = r.flamePhase;
    uniforms.uGlassTime.value = state.reduced ? t * .56 : t;

    body.visible = body.userData.portraitReady === true;
    depthMask.visible = body.visible;
    group.visible = true;
  }

  // The orbit can come closer to the lens than the cover. Finish the entire
  // backdrop first (including its own depth masks), then start a fresh depth
  // buffer for the album. Reuse the destination even during view crossfades.
  window.__renderHueConquestBehind = function(renderer,scene,camera,target,drawAlbum) {
    if (!rig || rig.scene!==scene || !rig.stage.visible) return false;
    const {wallMesh,stage,sliceGlint}=rig;
    const wall=wallMesh.visible, glint=sliceGlint.visible;
    const hidden=rig.foregroundRoots;
    const clear=renderer.autoClear;
    try {
      for(const root of scene.children){
        if(root.visible && root!==wallMesh && root!==stage && root!==sliceGlint){
          hidden.push(root);
          root.visible=false;
        }
      }
      renderer.setRenderTarget(target || null);
      renderer.render(scene,camera);
      for(const root of hidden) root.visible=true;
      hidden.length=0;
      wallMesh.visible=stage.visible=sliceGlint.visible=false;
      renderer.autoClear=false;
      renderer.clearDepth();
      drawAlbum(target);
      return true;
    } finally {
      renderer.autoClear=clear;
      for(const root of hidden) root.visible=true;
      hidden.length=0;
      wallMesh.visible=wall;
      stage.visible=true;
      sliceGlint.visible=glint;
    }
  };

  window.__updateHueConquestRefraction = function (THREE, renderer, mobile, camera) {
    const r = rig;
    if (!r || !renderer) return;
    renderGlassBones(THREE, r, renderer, camera, mobile);
    if (!r.sculptures.some(s => s.group.visible && s.body.visible)) return;
    const nowMs = performance.now();
    if (!r.glassBackdrop) {
      const size = mobile ? 136 : 232;
      const target = new THREE.WebGLRenderTarget(size, size, { depthBuffer: false });
      const scene = new THREE.Scene();
      scene.background = new THREE.Color(0xffffff);
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.4), r.wallMat));
      const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, .1, 5);
      camera.position.z = 1;
      r.glassBackdrop = { target, scene, camera, last: -Infinity };
      for (const sculpture of r.sculptures) sculpture.uniforms.uBackdrop.value = target.texture;
    }
    const pass = r.glassBackdrop;
    // Project only the other two casts. This keeps refraction independent of
    // UI, the bone scan and the main color buffer (no texture feedback).
    const t=r.sculptures[0].uniforms.uGlassTime.value;
    const blend=camera ? 1-ramp(t,178,181) : 0;
    if (nowMs-pass.last<(mobile ? 49 : 32) && Math.abs(t-pass.time)<.10) return;
    pass.time=t;
    for (const s of r.sculptures) s.uniforms.uRearMix.value=0;
    if (blend>.001 && r.sculptures.every(s=>s.body.visible)) {
      if (!pass.rear) {
        const scene=new THREE.Scene();
        const target=new THREE.WebGLRenderTarget(1,1,{stencilBuffer:false});
        const proxies=r.sculptures.map(({body,uniforms})=>{
          const mesh=new THREE.Mesh(body.geometry,new THREE.ShaderMaterial({
            uniforms:{tint:uniforms.uGlassColor},
            vertexShader:`varying vec3 N;
              void main(){N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
            fragmentShader:`varying vec3 N; uniform vec3 tint;
              void main(){
                vec3 n=normalize(N);
                float edge=1.-abs(n.z);
                vec3 c=mix(vec3(.98),tint,.20+.67*edge);
                gl_FragColor=vec4(c*(.91+.09*n.y),1.);
              }`,
          }));
          mesh.matrixAutoUpdate=false;
          scene.add(mesh);
          uniforms.uRear.value=target.texture;
          return mesh;
        });
        pass.rear={scene,target,proxies,clear:new THREE.Color(),pos:new THREE.Vector3()};
      }
      const rear=pass.rear;
      let first=-1, nearest=Infinity, next=Infinity;
      r.sculptures.forEach(({body,model},i)=>{
        body.updateWorldMatrix(true,false);
        const proxy=rear.proxies[i];
        proxy.geometry=body.geometry;
        proxy.matrix.copy(body.matrixWorld);
        proxy.matrixWorldNeedsUpdate=true;
        proxy.visible=true;
        const depth=-rear.pos.set(model.face[0],1.82,model.face[2]*.45)
          .applyMatrix4(body.matrixWorld).applyMatrix4(camera.matrixWorldInverse).z;
        if(depth<nearest){next=nearest;nearest=depth;first=i;}
        else next=Math.min(depth,next);
      });
      const strength=blend*ramp((next-nearest)/Math.max(.001,r.stage.scale.y),.02,.45);
      if(first>=0 && strength>.002){
        rear.proxies[first].visible=false;
        const height=mobile?384:448;
        const width=Math.min(960,Math.max(1,Math.round(height*camera.aspect)));
        if(rear.target.width!==width || rear.target.height!==height) rear.target.setSize(width,height);
        const prev=renderer.getRenderTarget(),alpha=renderer.getClearAlpha();
        renderer.getClearColor(rear.clear);
        try {
          renderer.setRenderTarget(rear.target);
          renderer.setClearColor(0xffffff,0);
          renderer.clear();
          renderer.render(rear.scene,camera);
          r.sculptures[first].uniforms.uRearMix.value=strength;
        } finally {
          renderer.setRenderTarget(prev);
          renderer.setClearColor(rear.clear,alpha);
        }
      }
    }
    const previous = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(pass.target);
      renderer.clear();
      renderer.render(pass.scene, pass.camera);
    } finally {
      renderer.setRenderTarget(previous);
    }
    pass.last = nowMs;
    for (const sculpture of r.sculptures) sculpture.uniforms.uRefraction.value = 1;
  };

  // HuBMAP HRA v1.3, Kristen Browne & Heidi Schlehlein (CC BY 4.0).
  // Heart and blood vasculature, cropped and simplified. Full credit in GLB.
  function drawHeart(THREE,pass,layer,geometry,renderer,camera,body,u,mobile) {
    const beat=u.uHeart.value;
    if (!geometry || beat.w<0) return;
    if (!layer.heart) {
      const size=mobile ? 192 : 256;
      layer.heartTarget=new THREE.WebGLRenderTarget(size,size,{minFilter:THREE.LinearFilter,stencilBuffer:false});
      layer.center=new THREE.Vector3();
      layer.heart=new THREE.Mesh(geometry,new THREE.ShaderMaterial({
        uniforms:{uMusic:u.uMusicResponse,uRecoil:u.uRecoil,uHeart:u.uHeart,uHeartFrame:u.uHeartFrame,uForm:u.uForm},
        side:THREE.DoubleSide,
        vertexShader:`
          attribute float vessel;
          uniform vec4 uHeart,uHeartFrame; uniform float uRecoil;
          uniform float uForm;
          varying vec3 N; varying float V,heartDepth;
          void main(){
            vec3 p=position*.91;
            float contraction=(uHeart.w-.235*uRecoil)*(1.-smoothstep(-.052,.090,p.y));
            // Shorten and twist the ventricles while keeping the great vessels anchored.
            float twist=.18*contraction;
            float c=cos(twist),s=sin(twist);
            p.xz=mat2(c,s,-s,c)*p.xz*(1.055-.445*contraction);
            p.y+=.044*contraction;
            p.x+=.005*contraction;
            if(uForm>.5){
              p.yz=mat2(.83,.558,-.558,.83)*p.yz;
              p*=1.22;
            }
            vec4 clip=projectionMatrix*modelViewMatrix*vec4(p+uHeart.xyz,1.);
            clip.xy=(clip.xy-(2.*uHeartFrame.xy-1.)*clip.w)*uHeartFrame.zw;
            gl_Position=clip;
            heartDepth=dot(p,vec3(modelViewMatrix[0].z,modelViewMatrix[1].z,modelViewMatrix[2].z))/length(modelViewMatrix[0].xyz);
            vec3 organNormal=normal;
            organNormal.xz=mat2(c,s,-s,c)*normal.xz;
            if (uForm>.5) organNormal.yz=mat2(.83,.558,-.558,.83)*organNormal.yz;
            N=normalMatrix*organNormal; V=vessel;
          }`,
        fragmentShader:`
          uniform vec4 uHeart,uMusic;
          varying vec3 N; varying float V,heartDepth;
          void main(){
            vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
            float key=max(0.,dot(n,normalize(vec3(-.42,.72,.67))));
            float rim=pow(1.-abs(n.z),2.);
            vec3 muscle=mix(vec3(.39,.035,.074),vec3(.94,.24,.26),key);
            vec3 color=V<.25?muscle:(V<.75?vec3(.83,.13,.16):vec3(.30,.12,.25))*(.62+.6*key);
            float spec=pow(max(0.,dot(n,normalize(vec3(-.26,.34,1.)))),30.);
            color+=vec3(1.,.61,.54)*((.32+.55*uMusic.x*V)*spec+.15*rim)+uHeart.w*vec3(.26,.07,.038);
            gl_FragColor=vec4(color,.56+heartDepth/.48);
          }`
      }));
      layer.heart.frustumCulled=false;
      layer.heart.matrixAutoUpdate=false;
    }
    const center=layer.center.set(beat.x,beat.y,beat.z).applyMatrix4(body.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
    u.uHeartZ.value=-center.z;
    const scale=-center.z/(.25*body.matrixWorld.getMaxScaleOnAxis());
    center.applyMatrix4(camera.projectionMatrix);
    u.uHeartFrame.value.set(.5+.5*center.x,.5+.5*center.y,scale/camera.projectionMatrix.elements[0],scale/camera.projectionMatrix.elements[5]);
    if (Math.abs(center.x)>1+1/u.uHeartFrame.value.z || Math.abs(center.y)>1+1/u.uHeartFrame.value.w) return;
    layer.heart.matrix.copy(body.matrixWorld);
    layer.heart.matrixWorldNeedsUpdate=true;
    pass.scene.add(layer.heart);
    try {
      renderer.setRenderTarget(layer.heartTarget);
      if(!renderer.autoClear||!renderer.autoClearColor||!renderer.autoClearDepth)renderer.clear(true,true,false);
      renderer.render(pass.scene,camera);
      u.uHeartMap.value=layer.heartTarget.texture;
    } finally { pass.scene.remove(layer.heart); }
  }

  function renderGlassBones(THREE, r, renderer, camera, mobile) {
    if (!camera || !r.stage.visible) return;
    // Avoid bone and heart passes when the entire cast is outside the viewport.
    if(!r.cull) r.cull={matrix:new THREE.Matrix4(),view:new THREE.Frustum(),box:new THREE.Box3()};
    const {matrix,view,box}=r.cull;
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    const active=r.sculptures.filter(({model,body,originalGeometry})=>{
      if(!body.visible || !originalGeometry || !r.boneGeometries.has(model.id)) return false;
      if(!originalGeometry.boundingBox) originalGeometry.computeBoundingBox();
      body.updateWorldMatrix(true,false);
      return view.intersectsBox(box.copy(originalGeometry.boundingBox).expandByScalar(.11).applyMatrix4(body.matrixWorld));
    });
    if (!active.length) return;
    if (!r.bones) r.bones = { scene: new THREE.Scene(), layers: new Map(), clearColor: new THREE.Color() };
    const pass = r.bones;
    const previous = renderer.getRenderTarget();
    renderer.getClearColor(pass.clearColor);
    const alpha = renderer.getClearAlpha();
    try {
      renderer.setClearColor(0,0);
      for (const { model, body, uniforms } of active) {
        let layer = pass.layers.get(model.id);
        if (!layer) {
          const options = {minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,stencilBuffer:false};
          if (renderer.capabilities.isWebGL2 || renderer.extensions.get('WEBGL_depth_texture')) {
            options.depthTexture = new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
          }
          layer={target:new THREE.WebGLRenderTarget(1,1,options)};
          pass.layers.set(model.id,layer);
        }
        if (!layer.frame) layer.frame = buildGlassBones(THREE,r.boneGeometries.get(model.id),uniforms);
        const target=layer.target;
        const frame=layer.frame;
        // Keep the scan crisp at portrait scale without resizing on every beat.
        const height=mobile ? (r.stage.userData.groupBoneScan ? 640 : (camera.aspect<.72 ? 536 : 448)) : 560;
        const width = Math.min(1248,Math.max(1,Math.round(height*camera.aspect)));
        if (target.width !== width || target.height !== height) target.setSize(width,height);
        {
          const world = body.matrixWorld.elements;
          const scale = Math.hypot(world[0],world[1],world[2]);
          uniforms.uBoneStep.value.set(1/width,1/height);
          uniforms.uBoneDepth.value = target.depthTexture;
          uniforms.uBoneDepthRange.value.set(camera.near,camera.far,scale,target.depthTexture ? 1 : 0);
        }
        drawHeart(THREE,pass,layer,r.heartGeometry,renderer,camera,body,uniforms,mobile);
        frame.matrix.copy(body.matrixWorld);
        frame.matrixWorldNeedsUpdate = true;
        frame.material.uniforms.uDetail.value = 1;
        pass.scene.add(frame);
        try {
          renderer.setRenderTarget(target);
          if(!renderer.autoClear||!renderer.autoClearColor||!renderer.autoClearDepth)renderer.clear(true,true,false);
          renderer.render(pass.scene,camera);
          uniforms.uBoneLayer.value = target.texture;
          uniforms.uBoneBase.value = .145;
        } finally {
          pass.scene.remove(frame);
        }
      }
    } finally {
      renderer.setClearColor(pass.clearColor,alpha);
      renderer.setRenderTarget(previous);
    }
  }

  window.__hueFXFactories['05']=function(T,scene,mobile,renderer){
    ensureRig(T,scene,mobile);
  };

  function ensureRig(THREE, scene, mobile) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildConquestWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-conquest-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    const stage = new THREE.Group();
    stage.name = 'hue-conquest-orbit';
    stage.visible = false;
    scene.add(stage);
    const models = sculptureModels.map(model => buildGlassSculpture(THREE, model));
    const sliceGlint=buildSliceGlint(THREE);
    scene.add(sliceGlint);
    for (const sculpture of models) {
      const { model, group, body, depthMask } = sculpture;
      const angle = model.angle;
      group.position.set(Math.sin(angle) * stageRadius, model.perch, Math.cos(angle) * stageRadius);
      group.rotation.y = angle;
      group.scale.setScalar(model.height / davidHeight);
      for (const point of sculpture.uniforms.uDropLanding.value) point.y = (.021 - model.perch) / group.scale.y;
      body.rotation.y = model.yaw;
      depthMask.rotation.y = model.yaw;
      stage.add(group);
    }

    rig = {
      scene,
      wallMesh,
      wallMat,
      sculptures: models,
      sliceGlint,
      slicePoint: new THREE.Vector3(),
      stage,
      foregroundRoots: [],
      boneGeometries: new Map(),
      up: new THREE.Vector3(),
      right: new THREE.Vector3(),
      vertical: new THREE.Vector3(0, 1, 0),
      horizontal: new THREE.Vector3(1, 0, 0),
      rollAxis: new THREE.Vector3(0, 0, 1),
      tilt: new THREE.Quaternion(),
      orbit: new THREE.Quaternion(),
      roll: new THREE.Quaternion(),
      portraitAim: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      lastMs: 0,
      flamePhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
      smoothIgnition: 0,
      performance: { kick: 0, echo: 0, sweep: 0, guitar: 0, guitarStart: 0, band: 0, voice: 0 },
      fftBins: null,
    };
    const current = rig;
    loadSculpture(THREE,'heart').then(geometry=>{
      current.heartGeometry=geometry;
      if (window.__wakeHue3D) window.__wakeHue3D(1500);
    }).catch(error=>console.warn('Conquest heart unavailable',error));
    for (const sculpture of models) {
      const { model: { id }, body, uniforms } = sculpture;
      loadSculpture(THREE,id+'-skeleton').then(geometry => {
        current.boneGeometries.set(id,geometry);
        const {slot} = sculpture.model;
        const [nx,ny,nz,level] = sculptureSlices[slot+1].plane;
        const exposed = buildGlassBones(THREE,geometry,uniforms,true,false,new THREE.Vector4(nx,ny,nz,-level));
        exposed.name='hue-conquest-slice-bones-'+id;
        exposed.visible=false;
        exposed.renderOrder=.8;
        body.add(exposed);
        sculpture.exposedSlice=exposed;
        if (window.__wakeHue3D) window.__wakeHue3D(1500);
      }).catch(error => console.warn('Conquest skeleton could not load',error));
    }
    return rig;
  }

  function readLiveAudioEnergy(r) {
    const an = window.__hueAudioAnalyser;
    if (!an || !an.frequencyBinCount) return null;
    if (!r.fftBins || r.fftBins.length !== an.frequencyBinCount) {
      r.fftBins = new Uint8Array(an.frequencyBinCount);
    }
    an.getByteFrequencyData(r.fftBins);
    const n = Math.min(r.fftBins.length, 96);
    let sum = 0;
    let lowSum = 0;
    const lowN = Math.min(12, n);
    for (let i = 0; i < n; i++) {
      const v = r.fftBins[i] / 255;
      sum += v;
      if (i < lowN) lowSum += v;
    }
    return {
      total: n > 0 ? sum / n : 0,
      low: lowN > 0 ? lowSum / lowN : 0,
    };
  }

  // ---------------------------------------------------------------------------
  // 4. 2D 畫布極淡暖白基底（CD 專輯底緣以上提早平滑歸純白，保護歌詞與控制列）
  // ---------------------------------------------------------------------------
  window.__drawHueConquest = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    // 極淡雅暖白微光基底（與半透明純火焰呼應，視覺乾淨清透）
    const cx = width * 0.54;
    const cy = height * 0.22;
    const rad = Math.max(width, height) * 0.96;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.burn > 0.65 ? '#fdfaf7' : '#fafafb');
    g.addColorStop(0.50, '#f5f5f7');
    g.addColorStop(1, '#efeff2');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    // 提早向上於 CD 專輯底緣以上平滑羽化回純白 #ffffff
    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.60, 'rgba(255,255,255,0.82)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 5. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueConquestScene = function (THREE, scene, camera, floor, active, opacity, mobile, playbackTime) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.sliceGlint.visible = false;
        if(rig.stage.visible){
          if(rig.bones)for(const layer of rig.bones.layers.values()){
            layer.target.dispose();
            if(layer.heartTarget)layer.heartTarget.dispose();
          }
          if(rig.glassBackdrop){
            const pass=rig.glassBackdrop;
            pass.last=-Infinity;
            pass.target.dispose();
            if(pass.rear)pass.rear.target.dispose();
          }
        }
        rig.stage.visible = false;
        for (const sculpture of rig.sculptures) sculpture.group.visible = false;
        rig.lastMs = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene, mobile);
    const s = latest;
    const seconds = Number.isFinite(playbackTime) ? playbackTime : s.time;
    const performanceCues = r.performance;
    readPerformance(seconds,s.reduced,performanceCues);
    if(window.__hueResponse)window.__hueResponse.cue(5,seconds,performanceCues.heart,performanceCues.guitar,seconds-sliceImpact);

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 嚴格偵測是否有實際音樂播放與聲音能量：沒音樂／靜音段熄火，有音樂才點火並震動！
    const isPlaying = !!(window.audioPlayer && !window.audioPlayer.paused && !window.audioPlayer.ended);
    const liveAudio = isPlaying ? readLiveAudioEnergy(r) : null;
    let targetIgnition = 0;
    let targetPulse = 0;
    let targetSpark = 0;
    let targetWave = 0;

    if (isPlaying) {
      const trackActivity = s.low * 1.15 + s.spark * 0.75 + s.pulse * 0.55;
      if (liveAudio) {
        const liveLevel = liveAudio.total * 1.45 + liveAudio.low * 0.95;
        targetIgnition = liveLevel < 0.035 ? 0 : smooth((liveLevel - 0.035) / 0.14);
        targetPulse = targetIgnition > 0.01 ? clamp(.48*s.pulse+.27*liveAudio.low+.81*performanceCues.kick)*targetIgnition : 0;
        targetSpark = s.spark * targetIgnition;
        targetWave = s.waveEnergy * targetIgnition;
      } else {
        targetIgnition = trackActivity < 0.05 ? 0 : smooth((trackActivity - 0.05) / 0.22);
        targetPulse = clamp(.52*s.pulse+.81*performanceCues.kick)*targetIgnition;
        targetSpark = s.spark * targetIgnition;
        targetWave = s.waveEnergy * targetIgnition;
      }
    }

    // 點火俐落（~55ms）、熄火自然收斂（~340ms）
    const ignAtk = 1 - Math.exp(-dt / 0.055);
    const ignRel = 1 - Math.exp(-dt / 0.34);
    r.smoothIgnition += (targetIgnition - r.smoothIgnition) * (targetIgnition > r.smoothIgnition ? ignAtk : ignRel);

    // 快攻（~38ms）慢收（~260ms）音訊包絡：鼓點打下瞬間俐落震動竄起，放開後自然呼吸回落
    const atk = 1 - Math.exp(-dt / 0.038);
    const rel = 1 - Math.exp(-dt / 0.26);
    r.smoothPulse += (targetPulse - r.smoothPulse) * (targetPulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (targetSpark - r.smoothSpark) * (targetSpark > r.smoothSpark ? atk : rel);
    r.smoothWave += (targetWave - r.smoothWave) * (targetWave > r.smoothWave ? atk : rel);

    // 單調遞增累積燃燒相位：有火才慢速燃燒推進，重拍時順暢加速震動
    const motionScale = (s.reduced ? 0.35 : 1.0) * (0.15 + 0.85 * r.smoothIgnition);
    r.flamePhase += dt * (0.68 + 0.95 * r.smoothPulse + 0.38 * r.smoothWave) * motionScale;
    const wu = r.wallMat.uniforms;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? 0 : seconds;
    wu.uPulse.value = r.smoothPulse;
    wu.uWaveEnergy.value = r.smoothWave;
    const hush=ramp(seconds,214.1,214.44)*(1-ramp(seconds,215.13,215.36));
    wu.uOpacity.value = opacity*(.43+.075*performanceCues.band+.08*performanceCues.guitar-.12*hush);

    r.up.set(0, 1, 0).applyQuaternion(camera.quaternion);
    r.right.set(1, 0, 0).applyQuaternion(camera.quaternion);
    const stageDepth = wallDepth * .91;
    const halfHeight = wallHalfH * .91;
    // The scene turns in place independently of the album camera.
    // Integrate the turn speed over the line-up so we reach the front
    // without a catch-up spin. Only the music clock drives the orbit.
    const lineAt=180, lineDuration=4.6;
    const frontAngle=s.reduced ? .25 : Math.PI*10;
    const turnRate=(frontAngle-.25)/(lineAt+lineDuration*.5);
    const braking=clamp((seconds-lineAt)/lineDuration);
    const travel=Math.min(seconds,lineAt)+lineDuration*braking*(1-.5*braking);
    const scan = sculptureScans.find(cue=>seconds>cue.start-cue.lead && seconds<cue.end+.88);
    const scanFocus = scan ? ramp(seconds,scan.start-scan.lead,scan.start)*
      (1-ramp(seconds,scan.hold+.60,scan.end+.88)) : 0;
    // Keep the lineup locked as the scan fades. The return arc starts
    // from exactly this pose, without a second turn towards the camera.
    const sharedFocus = seconds>=sliceImpact ? 1 : (scan && scan.subject===-1 ? scanFocus : 0);
    // Hold one composition through the fracture sequence. Cues change the glass,
    // while the camera drifts independently and eases into the frontal scan.
    const settleFraming = ramp(seconds,lineAt,lineAt+lineDuration);
    const orbitReturn = ramp(seconds,sliceOrbitReturn,sliceOrbitReturn+3.65);
    const steady = settleFraming*(1-orbitReturn);
    const drift = s.reduced ? 0 : seconds-119.8;
    const sliceAge = seconds-sliceImpact;
    // Allow room for the left shoulder before the cut travels past David.
    const fallFraming = mobile ? ramp(sliceAge,-.31,.31) : ramp(sliceAge,.07,.54);
    const strike = ramp(sliceAge,0,.008)*(1-ramp(sliceAge,.148,.196));
    r.sliceGlint.visible = !s.reduced && strike>.002 && r.sculptures.every(sculpture=>sculpture.slice);
    r.sliceGlint.material.uniforms.uStroke.value = strike*opacity;
    r.sliceGlint.material.uniforms.uAspect.value = camera.aspect;
    r.sliceGlint.material.uniforms.uSweep.value = lerp(-.13,1.40,clamp(sliceAge/sliceSweepTime));
    wu.uOpacity.value *= 1-.16*scanFocus-.06*steady*(1-scanFocus);
    const orbitStart=frontAngle;
    const returnAge=Math.max(0,seconds-sliceOrbitReturn);
    const acceleration=Math.min(1,returnAge/3.65);
    const resumed=Math.max(0,returnAge-3.65)+1.825*acceleration*acceleration;
    const orbitAngle=.25+turnRate*(travel+resumed);
    // Low angle on both orbits. Only the lineup eases to a level view.
    const closePortrait=mobile && camera.aspect<1;
    const closeFinale=(!mobile || closePortrait) && !s.reduced;
    const opening=s.reduced ? 0 : 1-settleFraming;
    const elevation=lerp(lerp(.18-.49*opening,.055,settleFraming),closeFinale ? -.25 : .32,orbitReturn);
    r.roll.setFromAxisAngle(r.rollAxis,(mobile ? -.068 : -.105)*(1-steady));
    r.orbit.setFromAxisAngle(r.vertical, orbitAngle);
    r.tilt.setFromAxisAngle(r.horizontal, elevation);
    r.stage.quaternion.copy(camera.quaternion).multiply(r.roll).multiply(r.tilt).multiply(r.orbit);
    for (const [index,{model,group}] of r.sculptures.entries()) {
      const side = index-1;
      const column = side*lerp(mobile ? 1.12 : 1.34,mobile ? 1.10 : 1.42,sharedFocus);
      const depth = (index===1 ? .13 : -.09)*steady*(1-sharedFocus);
      group.position.set(lerp(Math.sin(model.angle)*stageRadius,Math.cos(orbitAngle)*column-Math.sin(orbitAngle)*depth,steady),
        lerp(model.perch,.52,steady),
        lerp(Math.cos(model.angle)*stageRadius,Math.sin(orbitAngle)*column+Math.cos(orbitAngle)*depth,steady));
      const glance = [-.12,.19,-.48][index]+.24*Math.sin(drift*.059+index*1.8);
      const turn = -orbitAngle-model.angle-model.yaw+side*-.11+glance*(1-sharedFocus);
      const reference = (orbitReturn>0 ? -orbitStart : s.reduced ? -.25 : -Math.PI*10)-model.angle-model.yaw;
      const rotations = Math.round(reference/(2*Math.PI))*2*Math.PI;
      group.rotation.y = model.angle+(turn-rotations)*steady;
      if (seconds>=lineAt && seconds<lineAt+lineDuration) {
        // Keep lanes in stage space while the camera completes the preceding arc.
        const lineYaw=s.reduced ? .25 : 0;
        group.position.x=lerp(Math.sin(model.angle)*stageRadius,Math.cos(lineYaw)*column-Math.sin(lineYaw)*depth,steady);
        group.position.z=lerp(Math.cos(model.angle)*stageRadius,Math.sin(lineYaw)*column+Math.cos(lineYaw)*depth,steady);
        // Give the two outer shoulders clearance before turning face-on.
        const clearance=4*steady*(1-steady)*(1.6-.9*steady);
        if (index===1) group.position.z+=.31*clearance;
        if (index===0) group.position.x-=.22*clearance;
        group.rotation.y=lerp(model.angle,-lineYaw-model.yaw-side*.11+glance,steady);
      }
      if (orbitReturn>0) {
        // Fold the line into a fan in viewer space before rotating as one group.
        // The three paths stay in their original lanes throughout the fold.
        const theta=side*2*Math.PI/3;
        const radius=.82;
        const yaw=orbitAngle-orbitStart;
        const x=lerp(column,Math.sin(theta)*radius,orbitReturn);
        const z=Math.cos(theta)*radius*orbitReturn;
        group.position.x=Math.cos(orbitStart)*x-Math.sin(orbitStart)*z;
        group.position.z=Math.cos(orbitStart)*z+Math.sin(orbitStart)*x;
        group.rotation.y=-orbitStart+lerp(-yaw-model.yaw-side*.11,theta,orbitReturn);
      }
    }
    // Fixed group pivot and distance throughout each orbit. Bone scans and
    // the currently frontmost subject never steer the camera.
    const trioSize = halfHeight*Math.min(mobile ? .52 : .49,
      camera.aspect*(mobile ? .515 : .43))*lerp(1,mobile ? .85 : .94,fallFraming);

    // Frame the close orbit by height across portrait and desktop screens.
    const openingScale=closePortrait ? .92 : Math.min(.99,camera.aspect*1.20);
    // Leave room for the gap between the two standing torsos on narrow screens.
    const portraitRing=Math.min(.92,1.55*camera.aspect);
    const ringSize=halfHeight*(closeFinale ? (mobile ? portraitRing : .92) : Math.min(.62,camera.aspect*.54));
    const initialSize=halfHeight*lerp(Math.min(.69,camera.aspect*.70),openingScale,opening);
    const phone=window.__hueCinemaFX.portraitFrame();
    const stageSize=lerp(lerp(initialSize,trioSize,settleFraming),ringSize,orbitReturn)*(1-.046*phone.caption);
    const pivotHeight=lerp(lerp(lerp(mobile ? 1.82 : 2.12,closePortrait ? 2.68 : (mobile ? 2.39 : 2.65),opening),1.59,settleFraming),closeFinale ? 2.64 : (mobile ? 1.79 : 2.04),orbitReturn);
    // Ease the framing down from the standing figures to the seated one.
    // This changes neither the stage depth nor its angular velocity.
    // The seated torso passes once per orbit. Ease the aim by phase,
    // including after seeking, without changing the turn speed.
    const seat=Math.pow(.5+.5*Math.cos(orbitAngle+sculptureModels[2].angle),4);
    const portraitLift=closePortrait ? opening*(-.37+.65*seat) : .45*opening*seat;
    const phase=orbitAngle-orbitStart;
    const seated=.5+.5*Math.cos(phase+2*Math.PI/3);
    const finalePan=closeFinale ? orbitReturn*(-.48*Math.sin(3*phase)+.24*Math.pow(seated,5)) : 0;
    const desktopPan=.16*finalePan/camera.aspect;
    // The seated figure passes between the standing silhouettes in the back.
    // Keep its head above the lyric band during that narrow-screen handoff.
    const rearLift=closePortrait ? .77*Math.pow(1-seated,6) : 0;
    const finaleLift=closeFinale ? orbitReturn*((mobile ? -.20 : -.10)+(mobile ? .40 : .41)*Math.pow(seated,4)+rearLift) : 0;
    const aim=r.portraitAim.set(0,pivotHeight,0).multiplyScalar(stageSize).applyQuaternion(r.stage.quaternion);
    r.stage.position.copy(camera.position).addScaledVector(r.forward,stageDepth)
      .addScaledVector(r.right,halfHeight*camera.aspect*(mobile ? finalePan-.39*Math.sin(3*orbitAngle)*opening : lerp(.21,.085,orbitReturn)+desktopPan))
      .addScaledVector(r.up,halfHeight*(.106*phone.caption+ (mobile ? lerp(.185,.235,steady)-.075*opening+portraitLift+finaleLift : -.055*(1-steady)-.055*opening+portraitLift+finaleLift)))
      .sub(aim);
    r.stage.userData.elevation = elevation;
    r.stage.userData.azimuth = orbitAngle;
    r.stage.userData.groupBoneScan = scanFocus>0 && sharedFocus>0;
    r.stage.scale.setScalar(stageSize);
    r.stage.visible = true;
    if (r.sliceGlint.visible) {
      const seams=r.sliceGlint.material.uniforms.uSeams.value;
      for (const [index,sculpture] of r.sculptures.entries()) {
        r.slicePoint.copy(sculpture.slice.seam);
        sculpture.body.localToWorld(r.slicePoint).project(camera);
        seams[index].set(r.slicePoint.x,r.slicePoint.y);
      }
    }
    // Hold one subject for the whole guitar note, including during an orbit handoff.
    const noteAngle = orbitAngle - (s.reduced ? 0 : (seconds-performanceCues.guitarStart)*turnRate);
    let focusIndex = 0, focusScore = -Infinity;
    for (const [index, { model }] of r.sculptures.entries()) {
      const angle = noteAngle + model.angle;
      const score = 2.8*Math.cos(angle)+2.5*Math.cos(angle+model.yaw);
      if (score > focusScore) {
        focusIndex = index;
        focusScore = score;
      }
    }
    for (let i=0; i<r.sculptures.length; i++) {
      const sculpture = r.sculptures[i];
      syncGlassSculpture(r, sculpture, opacity, s, seconds);
      sculpture.uniforms.uRecoil.value=performanceCues.recoil;
      const heart=sculpture.uniforms.uHeart.value;
      if (i===0) heart.set(-.101,1.885,-.032,performanceCues.heart);
      else if (i===1) heart.set(-.093,1.924,.037,performanceCues.heart);
      else heart.set(-.049,1.971,.115,performanceCues.heart);
      if (seconds>=sliceImpact) heart.w=-1;
      const lit = scan && (scan.subject===i || scan.subject===-1);
      sculpture.uniforms.uScanSpot.value = scanFocus*(lit ? 1 : -.72);
      syncSculptureScan(sculpture,lit ? scan : null,seconds);
      syncSculptureFracture(sculpture,seconds,s,mobile);
      const noteEnergy = Math.max(performanceCues.guitar,performanceCues.band,performanceCues.voice);
      const musicGate = isPlaying ? Math.max(r.smoothIgnition,noteEnergy*.34) : r.smoothIgnition;
      const musicMask = musicGate*(.57+.43*Math.max(0,Math.cos(orbitAngle+sculpture.model.angle)));
      sculpture.uniforms.uMusicResponse.value.set(
        i === focusIndex ? performanceCues.guitar*musicMask : 0,performanceCues.sweep,
        performanceCues.band*musicMask*(i === focusIndex ? 1 : .54),performanceCues.voice*musicMask
      );
      const localStrike = sliceAge-sculptureSlices[i].delay;
      sculpture.uniforms.uSliceGlint.value = s.reduced ? 0 :
        ramp(localStrike,0,.018)*(1-ramp(localStrike,.044,.15));
      const facing=ramp(Math.cos(orbitAngle+sculpture.model.angle),.08,.96);
      scoreCast(seconds,i,performanceCues,sculpture.uniforms,s.reduced,facing);
      syncSculptureSlice(sculpture,seconds,s.reduced);
    }

    r.wallMesh.visible = true;
  };
})();

// Measured from audio/06.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_WEIGHT_AUDIO = {
  low:
    '0000000000000000000000000000001111111111111111111111111111111111111111111111111112111111001221211112' +
    '1222111121111112112111111101222111111111112221112222211111111111122222121112222211111111111111111111' +
    '2221111112111111222111121111123421222151111111111122111111116112223222222222221111142111114333211422' +
    '1212243322100137755455523321232122112252212243322112222222333322222282133351121122222443321242222233' +
    '3433382113333544332211144966557764444335433443234322334563223322124444322234433565541144433333333444' +
    '4444443334221221122144444211123323423423323323453443454356335455423444333333444322212223444532211222' +
    '243344576775444543433433456644555A53446653367433556564344554340000002D4B100sPIIOQPSLIGMnKJKK_IEFKHFM' +
    'MOzQQSeNNRJKKJ_MQOOhOMMOML_IHeYQNNMOLJHJUgSKLPZLDFURSTQOnSPMqKKPLJJHkNRSUeQOQRQUyRQTUIJJHGHQOMJeOJLO' +
    'VRGGKIHHOecMJIzPNMPMLOrKKLLTWOLMKJ_JGZRIHLNPMRNNSrPMNMeVNNMKMJQMfQTPtMLNLKJNzOMJKKIiMMuOvZPeJ8776565' +
    '5554444444444333222211233221101123333222222221111221111123332222222322221222222211232252442128222217' +
    'XMKKKJJIJJJJJJIIGLLLMKLLJGBbLJhKHGDDDDDCCBA6KJIJHHPHCClIGFFDCCCCBA98888IIHHGGCBA8eKHnJFEDDBABA9877GI' +
    'HHFFECBCmSRQPPOOMMLJJIHGEASQQOPONMLhIIUNIHGEEEDDDBB7IMKLIJNPGFlFFFBCBCDAAABA876EJIFJHCDBAfIFZJEDEABD' +
    'B9AA97LHFHEWPMPKpSQePPPONNNJUVMAAoPOPNNMLKKiMIPPHJKHGGETLT7AwOJIHIIJHHZHFITABD9998SIc9B-LHFDCDBA9nGE' +
    'PLBBEA999VLPCClFDMNLJNMMrPNPdNMKIHHFcRU89tRPPPPOOONqOKHVILHHGEFVLW87oMJKLKHgFGeJEFYECEAA97PHa78hMIKC' +
    'EEGHJaOIInGFILLSPNLHDK21VS42075GdNDBGFFPIFGNgONNPfOLKLGEGGJnOQIrNMQPNMRqQOJJhQNLPNN_JKcZPPNNPSFEDMdK' +
    'OPLnUOKQRNJIJaWTT_QSRKJHPiSJMJUaOPORQ_NNMfJIJNMNOMKHcIHIKNSGFDEEHLMYPHJ_RQOKNKOcULJHVWMQMKL_HHMfPLLH' +
    'GLNPOPVaKNLJmPNILLHMRWXKLmHfLDEGgQVPQchQ_KHeQEB8_aST_URSMONMLmPQVNpORSPOKNSLkMP_QMLIGIReVOHGOaOPLLJh' +
    'QKJsTTyOOSQQPLOlMQPOpONQSRXQPTtPRrQLHINNIMcMSOEceTQIqLclO_LMoLDFJHHMNtHLQLuIHJFFEHGJuOKXULNLLOGMmHML' +
    'KyNLPNNSbJP_SSdTNQNUYPM_IRNY_VXMJJKFFRtOLVM_QNaP_NQSJKPLgmTbeheSRoFGGCEEGFGEDhEHJEtJEHB99HHFtJJUNGGH' +
    'GEIHjINPKiHFLFFEQnMlNNqJHFMMIKLdJNMHpPNOIKEHJGSaLLHpHPPPLLmNLQHTfROKeRZmMrLLHDGDHHGEBqBILHsDCHD9CHFH' +
    'oILUSKJEGDDHgFIHEHUHLCiFLFNoHGIJJJJMLNMuFLNKhJfKJJOIGPrMLIeNUHCuKFtCtCGgOkHBzPhcOyLIJGHGJGKHGSPFDXZI' +
    'DEDZKB7LNOFIcLUKGHFHWLHGHUHsJikQNGDHgNJNFNLCKKFQRNKNJQsPLbKIMPmOuMGKZPIrCIjLlIJLZcOGSKYPLUYpL_LrOSKO' +
    'PONNMLKJHGNYHE7fJYRLqJuMeNPQQPNOJDdIJQOQgTRTxPQmNJJPNQPTnRPPN_ROVRQPOOKlMPqRPOPMMQRnOMCALlHGWKWVXebc' +
    'IyJkQPKNLLKLLDFIHGJKUNVpKlROxKtQdNPPOQKAABQOkSNqCaVYmSOcSPONMKJDlLONNsLGPOKLLLJkOPOReJOIAJEgcMJIIqHE' +
    'FoO111wHKiIHGKDKIE_JHHEyFFMIGFPRRsLQnUMPRLMOO-OGHMkJcMJwMXmQ_OTsYPPPNNMO_TRMFjSbMRtPWeZvUOgVOSMQNLT_' +
    'JIOIaHdNIwHTnM_IHmLKCJDDJGuKJHEkCmHHwITQXwLMSaLNUWINYzKJOHfRdPNxPZeU_VVfTLOLGMKP-KLNGlUvQLJKfYWuKGHX' +
    'rXjLXyRHJEJ_ZdZTgXfq_j_LFB98765433333322333322222112221122222343333233222221133331221112223223323443' +
    '331233332122132212122132321211522222222222222121224222DA1212332344444332222334325DA13AAA988777885554' +
    '443565554449ADDBBCA8AA978975686686644422111111111111111251162251112222111211101721311188756335234555' +
    '2655422221389BDDAA5343344223332223433221643453145444434443333322822355411155555544321112222211368873' +
    '43312333554321322222228A8755443234343344323432343545554510000000000000000000000000000000000000000000' +
    '00000',
  spark:
    '0000000000000000000000000000000001000000000410000000010000001000000000600000000010000001000000000510' +
    '0000101000000010000001005300000100000000010000001003200000000000000010000001003100000002000000010000' +
    '00100420000010100000001320001Q001214M00000140000010000005100Z0090016000000000800000G0008080000106D00' +
    '0004600100040022060140000000001710000F000002C00001050000024000014000N0A00L0000000000130000IJ00E00C00' +
    'I0004000000800020025003B030750100000001B00000O0S5003F0004000000K7000009430E5000804061044000P70004811' +
    '373000900B0006770000HF0505020010061004000000000H0000090DE0005202b004000000L0004450I40008001H003CK00A' +
    '60003B07A050004200C3090770095005262A80c0000000200400100E00A00PL5b0000wX0_00qo00000H000D00H008005J00J' +
    '007002G00K008000o008B00N00PA0NV0H000C0006002309A01300C4A0040002E004900n530000ZO0_006O0A000D010e00A00' +
    'fY40100M000002200I000D00bMVv000N00u0I10054701010030_80L000E00_000H0Y0008057000j00G000I0060T000000000' +
    '000012000101010001800000000000001003300000102000000000000001002400000100000010013000049100000P000002' +
    '51000094000012406I00Q000L400009004A00000010740HH00C020000010Y0007000801I00E000D00200700880000B520600' +
    '5l000002P000005O0048001Z0000D00L0300008800O005000300JC0F0030E00004800L007005E04K0090002050005000I002' +
    '480B0C90090070A06F000B10001A52e000009208CE0012006BQ0008C0QA00004000d0HMA10300m00AH00000K60CG00902A04' +
    '0000T0010B8k009600000E029B30004Q0300G0BE0B100000B00C4C0D00n0000J0l00FD70101DLF0000003O00D0_000230J02' +
    '0_003C401020400060An2L8000xc0_0D0rT00006030E00E005000L00_G00C80000O001803u000000cR0v108SA00004000D30' +
    'A00BG018007N000007007000I00nS9000C3A0f00J63E0003000_000H00_00_0Bf00B700703G000F00LPBJ000J00FRE000F00' +
    '00300B00z0NF000R00t050020A001H10000RZ04_00fC000M0l00830IFA0_00O0C0W00R000_00l00D0C0P00F00OB09B00i0AC' +
    '000E00F000F03600DIJ2I00Q0_0f0b1000000L00M004J00p00q05J000F02H000U00p00jS00a00F360D004000F00Z00eY0T40' +
    '0P00R000H70900C090J00KA0EL10F00R000F516007100D0050M0F0D0300S0A008J000000f000500DN0D0QA200000IL0B0000' +
    '0040i6K0L0090000240a0L00KD50H000EE3001B0C70000K50E0880022M0A00G0B0D00000G0001CE074P0G0H04XX0D0T60MN0' +
    '0000N0c00D00B030000000L100BX0F00A030I1C003U0000L0000H004000Q0K00L1000071003000J00T2J0FX0t0MH0087000_' +
    '0030HM4000D0cD06JB000b0300OM0505U00090I2001900605F7008040S63700QD0D00100D000ZV0060020m4700a06B040700' +
    'C0B501C0B0P0f0i00J080r00_0080C5A00G00L50E210R001240730q0Q00900C09031c000J00D0X000m0N004F000I00kQ00Ef' +
    '00_03Pj0L05EH00L00O0j4000G019_00_00A3F007M000070_000C006300J00X00_000I00L_00F00W050Mx00_00000q00S04_' +
    'H00100_600Y00R000H00G0070B0B00b00T00D0A0L090300U00H00A900M00V000H00O0g0010F70I004AS0C0b0050000D0H800' +
    '0K10920QC00700L008T00T00O10Cb00BE06B2000I0E00100C0M0700A000056A00F00B010F00A000D00A00C000O00502B1009' +
    '00I0084F0B07E07D002K05000000000000004002027002010000010010000006000010000200000000010100107000010000' +
    '1000010100101001060000002200002100000101000070000100000002010000102000060000010000100000100101000060' +
    '0001000000000001001010000P0B0000U1000027000001000023000Fj00P00A7001000003300000B000B46000040JC000005' +
    '40010001000405009100000000A000001G909000H00003020000007000036000o003003500000000520000090003U00000I0' +
    '00000004D00B00802005V0000900000000060000000000024400202000000000000000000000000000000000000000000000' +
    '00000'
};

(() => {
  'use strict';
// Dominant harmonic register from 06.mp3 (165–932 Hz, median + 1 s Gaussian).
// Sample by song time for the same continuous gesture after a seek or pause.
const melodicLine=[-6,-6,-9,-17,-24,-21,-9,-4,-5,-7,-3,1,4,17,48,52,24,4,5,-5,-17,-22,-22,-10,13,21,15,27,35,0,-31,-37,-37,-33,-27,-31,-42,-38,1,60,83,74,17,-35,-22,8,-9,-43,-55,-60,-61,-47,-10,18,15,18,31,32,28,22,13,17,26,22,21,37,37,8,-24,-28,-16,-17,-26,-16,8,30,36,22,2,0,11,2,15,69,76,-2,-69,-74,-68,-59,-37,-8,-13,-29,-30,-32,-15,61,80,31,-10,-14,-51,-53,8,36,7,5,17,34,69,86,79,60,40,-24,-68,-70,-42,3,1,-12,10,15,-21,-39,-36,-28,-13,1,2,0,0,0,-2,-9,-14,-18,-23,-22,-13,-1,6,5,-3,-15,-25,-24,-19,-26,-16,25,49,41,30,16,-14,-10,27,42,21,0,-3,-35,-53,-31,-18,-15,9,30,31,22,13,7,20,31,21,30,68,58,-34,-73,-69,-57,-51,-46,-34,-14,12,22,16,48,83,71,14,10,7,-30,-43,-35,-22,-9,5,12,18,43,24,-43,-63,-55,-39,-25,7,67,82,58,7,-32,-40,-37,-36,-29,-23,-24,-25,-23,-12,20,61,63,21,-13,-21,-24,-26,-2,38,45,40,38,17,-11,-16,-20,-32,-40,-45,-53,-56,-50,-13,52,57,30,53,65,17,-38,-39,-42,-56,-37,45,68,23,-17,3,28,45,46,10,-32,-44,-41,-46,-57,-60,-54,-37,-1,66,91,87,51,11,2,-32,-53,-46,-34,-38,-42,-31,-3,36,71,80,67,33,-10,-39,-55,-64,-59,-46,-33,-17,23,55,62,64,23,-35,-42,-23,-8,-31,-55,-56,-53,-54,-40,14,37,23,50,53,7,51,94,96,67,-43,-72,-62,-33,-24,-31,-6,20,15,4,-14,-29,-36,-33,-27,-27,-20,-6,8,40,54,23,-20,-28,-13,-8,-19,-24,-32,-35,-8,27,39,43,33,-5,-23,11,22,-15,-42,-50,-47,-40,-45,-61,-68,-73,-79,-75,-19,74,90,89,86,82,81];
function registerAt(t){
  const i=Math.max(0,Math.min(melodicLine.length-2,Math.floor(t)));
  const f=clamp(t-i),a=melodicLine[Math.max(i-1,0)],b=melodicLine[i],c=melodicLine[i+1],d=melodicLine[Math.min(i+2,melodicLine.length-1)];
  return .005*(2*b+f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))));
}
  const cues = [
    [0,      'light',     0.55, 0.26, 0.30, 0.15], // 前奏／我看過一道光 被點亮
    [69.6,   'weight',    0.82, 0.45, 0.42, 0.22], // 這是我的重量 這是我的迴響
    [83.0,   'sea',       0.72, 0.85, 0.62, 0.35], // 海一般的眼淚／沙一般的願望／追不完的浪花
    [123.1,  'dream',     0.62, 0.48, 0.38, 0.25], // 我做過一個夢 真的美
    [177.6,  'sea2',      0.78, 0.90, 0.68, 0.42], // 第二段副歌：海與浪花 在也不在
    [203.4,  'wind',      0.85, 0.95, 0.96, 0.55], // 我是一陣風不停下就不會散／全向妳出發
    [272.8,  'climax',    0.95, 1.00, 1.00, 0.68], // 快跟我說妳要什麼／情緒大爆發
    [352.9,  'frameless', 0.45, 0.58, 0.42, 1.00], // 我看著一幅畫 沒了框 多閃亮（無框銀藍餘暉）
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.6);

    const lowRaw = sampleTrack(HUE_WEIGHT_AUDIO.low, time, 0.08);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.48);
    const sparkRaw = sampleTrack(HUE_WEIGHT_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 72 BPM 沉穩低頻重拍偵測
    const recentLow = (
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.34), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 0.68), 0.08) +
      sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, time - 1.02), 0.08)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.48 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，從重力光環向外推出同心迴響波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 11); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 1.35) continue;
      const rise = sampleTrack(HUE_WEIGHT_AUDIO.low, at, 0.08) - sampleTrack(HUE_WEIGHT_AUDIO.low, Math.max(0, at - 0.28), 0.08);
      const vis = smooth(age / 0.14) * (1 - smooth((age - 0.35) / 0.95));
      const w = clamp((rise - 0.022) * 7.2) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 1.30);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      gravity: lerp(prev[2], cur[2], blend),
      tide: lerp(prev[3], cur[3], blend),
      wind: lerp(prev[4], cur[4], blend),
      frameless: lerp(prev[5], cur[5], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? 0.30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（方案 C：光環重力波 × 藍白絲綢風浪 × 銀藍微光流沙）
  // ---------------------------------------------------------------------------
  // 280–1672 Hz phrase envelope, 125 ms windows.
  const mids='00000000000000000000000000000000000000000000643310342220010000000000000975753352210000000000000000876554485452021006301000000EDCBAA9CA963362004200000100BA8876476641115202200000100B97853345311000002000000000DBA9988B86744320075332EPkJbdYUMPGdNBLWSE20000000000000ILL9NJHSNO2000000786432JaZXTNFQXTHQ63NNL2000SMFOA61040CRPRNMDWHBA643200EDA96B6gFURQOLQJRD9HXSIDA77A898656821VZ6NLIHVPNJCA9976D68AA72fRDUS0JVKIRCGPSRC300QNGICAACC4EbUQSPLJZNIGCA865JIFDA76giBikiXcZOjlknmjihFFjcTIFNOohNnpmYfYHkmmkofYaKGdaQBKRQpkHlknJYUPmekleildhinqdKnbNMNILZhhkhQMhbMQN7A82QSPNNONllQWpuibXdfnMNnnmcfdmgZWNOQpkQVqrlaeeilYOomkhSDhgXNKPUpnRVhhWjpjmpVOfRtgLKORNOKIORplqlmngWimkVPkdTYMJQNKITOKyvsSWU0yvThrwlwqquhirshfyxu-jkjtqixuhgusplideeerifehhhuz--mlg_zjgw_zr__qnjlwpfhsplmfdrv_-zkftv_ouvuqofjfdijgi_unq_-_yjqu_xtywnplqwifxwshkljjjj_-_z__xyxqnjfhfcehhhpyrswyz_umm_ywx__molhedccdZxzln__r_xfryxwqpovzy-_ywwyx-____z--zz_yyvkWSQURSTRNQOQNHLPOPMOMONJKMHIE9BB9D979400512IHFFDBACCB99557436337001500HHGFEBBDCBCC97A65DAA876JhVeRKIRXUUJHFQbKG987cMEBBB8750RNBhgTQTPPNFC9984jQGB797ZXQXF6kbSPUHEWTOB671nUMFXUIDA7LRUjdbUeQKOKHDB97bTOMLUQmalhdYkaVZUIPSNHC787qWQOWJFdIDNURMgVQMRWPNQMMQHpVNOMFMcaTZRKeigVZMPSXRJMLDpZRVXOOUHFVfYXdgbTQPPQQLQKIoWRNPKUovWgyygmxsnuuqosowlRnoaSORUrmTvzuZhlkvqMUwxfiiNsnbZPTXkpQWw_plwrguudmqpnpQrzchz-mWYTSanonmnavxrrvnimQqbXWSQYspZlqzkotsttUyyygniOysxmXWZduZepytqyxhqgSx-y_-Yyyz_YbclzaXr-yrvu-uma-WspnpleWYVvlu-rrgg_veuxehex_xz_wWhdXcXWzvrYZXNzwMcuyjuyupjiluwipwzyijgoqiw_sfyxtxtvrqpiiiffigyzzxjkg_wgfv-tzzuhlimwqiqqrqnkjxxx_upiyxy-vuzziijjgiienxtjy_w-xnivzwzwwrkkoypfj-ysnmjjlh_nnq__yxzovggbliiddfdwupvzrywfdxxzuwwvlshkfZfcbvxsis-s-tgi-vtsmjvszxxunhhiwvljwntyvxgvsUuvwrspettkqqhlosvtwtqtskrrqpmrpnumlkmligpw-puvvxxvjwuhuuqnnmuxqvwxnnutvpstlsmqtxprssrwyx-qmjlnlt-_utnpvuxtwltxutpyn-wwturiorvvuomvusutvwuvqnlkwmjhpqmvuvsxnnxxrwyyxxyxvvixjgdlkervspsqgwwrwzxywyxyxw_zvux-xxzzzyxxyyywxwxwxrpmoukkmjnmonljmkjlmklopojmmmnnwprrqjhisoponrqrsqqmigilprltkhjpnimjkngjkmmjkhllkhinmlokljliilpmmllimmlmkjljiiklhviggjqlmmjjjmplkmijijhjkhmgulklmlikllpnlronmonkjmkkmkkukiillhjjigjihojjlnniklipknnmmmjlkrtsnsnlstprkilnjoleiiomhkohmjklknlxrmnimnmqoljlnonknpllkponllrpnnloolkjjmhjkjkkoikkmpklhvsmrjjnikkimlknormkltwtwvtswqznztjv-zxkkptvgdemxyz-yvstjvfwtiyzyuwlg-umkkqzyzzyyyvnqwz-pzvyz-_-__sqkswx-xzyzzljiyzsmw_yzxy-_lutvz_--_-x_vtjxtmxxzvtml_wjskk-xv--wtsp_o_wnr-_xoqi-_kmyu-_-_yy-mnnuxxqv________styz-_-___wkutrrmm__________rpqx_sutssssqmzyLoppsrqmyqrhmjiorpnqpsrmkoqmonlnjpiujfjkkprtmmpqmuknsqkjnoprmsuorrunmnpvqopkrknnplmloppqpxlmkmptsqrqlmolnsqrnlqproplxqprmrlsntrnossoqqqpqrpplkiukjnljmupqttmptsruvurprtsstxuxuytvxxyvvuturssrtuttuvuuyxxxx-utvwvwxvvuwywwlXKNPQPQQRNRMPJSSQOLLKKSQWNEA77D967D9160BEFGEFHKJGCA9B99507351244008BJGGFFHFFGBCEC7526562631243CJGFEDFXYTMJFEbSQOONLNKNKHGFIIEDAFRROONKILIDJBHHEEA35CFJHIIIMQONVNGDB616330215MLLLbYTSROONNHFEFTQHHDB967240FVeKPSDDOLGZCANZR500004000000000UH0CQLLaLGC951000DB81007ifZNH2UaWSYKHVWQGB88SPMKQB56200URTSPPZLKECA8676MHHFCQOjMNXIBBPGRKDIVaSHCD9OMKJFED970ULKSOIZYMEIIDAA83LMFAAA9dXND31SeQOXZVIIE8977MOKGXDDbgaLD76cUPOYQJJGCCB6JLIHHFDCB98877PNNNNYU000000000000000000000000000000000000000000000000';
  // A lens, its suspension surface and the water it releases share one optical space.
  // All distances are in viewport heights. The camera rack controls the last offset.
  let rig=null;
  const common=`
    uniform float uPrismOffsetY,uAspect,uTime,uOpacity,clockT,radius,press,sea,sand,veil,wind,
      flash,beat,note,light,windowLight,opening,empty,tilt,reflector,swell,rain,freeze,escape,
      ripple,echo,mercy,smallRadius,vis,flow,screenSize,arrive,slosh,undertow,impact,impactAge;
    uniform vec2 center,partner;
    float sat(float x){return clamp(x,0.,1.);}
    float bell(float x){return exp(-x*x);}
    float sq(vec2 v){return dot(v,v);}
    vec3 pearl(float x){return .52+.48*cos(x+vec3(0.,2.094,4.188));}
    vec3 studio(vec2 p){
      float h=p.y+.12*p.x;
      float ray=h-.33+.1*sin(clockT*.16+p.x*1.9)+note*.05;
      vec3 sky=mix(vec3(1.),vec3(.71,.81,.925),smoothstep(-.25,.63,h));
      sky+=vec3(.12,.096,.061)*bell(ray*9.);
      sky+=vec3(.075,.073,.054)*bell((ray+.14)*26.);
      sky+=vec3(.12,.058,.015)*bell((p.x+.39)*2.8)*bell((h-.14)*4.);
      return sky;
    }
    float sheet(float x,float z){
      float d=length(vec2(x,z));
      float basin=exp(-d*d*1.65);
      return -.97-press*.53*basin + press*.088*sin(8.*d-echo*10.)*ripple*bell((d-echo*2.)*1.4)
        +.065*sin(x*2.3+z*.51-clockT*.58)*sin(z+.6*clockT)*(1.-basin);
    }
  `;
  const plateVS=`
    varying vec2 plane;
    void main(){
      plane=(uv-.5)*1.2;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`;
  const plateFS=common+`
    varying vec2 plane;
    void main(){
      vec2 p=vec2(plane.x*uAspect,plane.y+1.2*uPrismOffsetY-.22);
      vec3 col=studio(p);
      vec2 q=(p-center)/radius;
      float beam=p.y-.065-.14*p.x-.032*note;
      col-=vec3(.103,.081,.045)*bell(beam*6.)*light;
      float cone=light*smoothstep(.05,.28,-p.x)*bell((clockT-35.)*.078);
      col+=cone*vec3(.11,.082,.043)*(bell(beam*24.)+bell(beam*280.));
      float d=length(q);
      col+=vec3(.085,.055,.023)*bell((d-1.)*2.4)*light;
      // View across a thin white membrane. Compress the depth axis toward the horizon.
      vec2 g=(p-vec2(center.x,-radius))/radius;
      // Stable contact projection, including where the deformed sheet folds over itself.
      float z=(g.y+.48*press*exp(-1.35*g.x*g.x-2.8*(g.y+.48*press)*(g.y+.48*press)))/.31;
      float h=sheet(g.x,z);
      vec2 slope=vec2(sheet(g.x+.025,z)-h,sheet(g.x,z+.025)-h)*40.;
      float dist=length(vec2(g.x,z));
      float gleam=bell((slope.y+.205)*17.)+.5*bell((slope.y-.39)*31.);
      float shade=bell((slope.y-.16)*6.)+.42*bell((slope.x+.2)*9.);
      float contact=exp(-sq(vec2(g.x*1.14,(g.y+.51*press)*6.)));
      vec3 floorColor=vec3(.957,.968,.983)-vec3(.21,.152,.091)*shade*(.18+.82*press)
        +gleam*vec3(.15,.145,.13);
      float pulseRadius=dist-.16-impactAge*2.12;
      floorColor+=impact*(vec3(.27,.30,.32)*bell(pulseRadius*12.)-vec3(.19,.13,.07)*bell((pulseRadius-.105)*9.));
      floorColor-=vec3(.34,.25,.175)*contact*(.19+.81*press);
      float lens=bell((g.y+.13-.073*g.x*g.x+.50*press)*25.)*bell(g.x*.99);
      floorColor+=lens*(vec3(.26)+.21*pearl(5.*g.x+21.*g.y));
      floorColor-=vec3(.105,.078,.042)*bell((abs(g.x)-.78)*8.)*bell((g.y+.26+.46*press)*4.);
      col=mix(col,floorColor,(1.-smoothstep(1.,3.15,dist))*(1.-smoothstep(.1,.78,g.y))*(.32+.66*press)*(1.-veil)*(1.-freeze));
      // A narrow amber bridge links the two lenses before separation.
      vec2 a=p-center,b=partner-center;
      float proj=sat(dot(a,b)/max(.00001,dot(b,b)));
      float rayD=length(a-b*proj)/radius;
      float joinLight=reflector*smoothstep(.53,.74,proj);
      col-=vec3(.05,.132,.22)*bell(rayD*16.)*joinLight;
      col+=vec3(.31,.255,.196)*bell(rayD*102.)*joinLight;
      col=mix(col,vec3(1.),smoothstep(.18,.51,-plane.y));
      gl_FragColor=vec4(col,uOpacity*.98);
    }`;
  // The same closed surface changes from sphere to a billowing, folded sheet.
  const orbVS=common+`
    uniform float other;
    varying vec3 surfaceN,local;
    varying vec2 screenP;
    vec3 shape(vec3 n){
      float v=veil*(1.-other);
      float phase=clockT*1.1;
      float wave=sin(n.x*4.4-phase+1.8*n.z)+.38*sin(n.x*8.5+n.y*3.5-phase*1.48);
      float fold=sin(5.*n.y+2.9*n.x+phase*.64+wave*.66);
      float dent=1.+(.022+.024*beat)*sin(n.x*3.+phase)*sin(3.*n.y-phase)*wind;
      vec3 s=n*dent;
      s.y+=.075*wind*wave;
      s.x+=wind*.20*(1.-n.y*n.y);
      s.y+=.10*press*max(0.,-n.y-.56);
      float wide=min(5.6,.62*uAspect/radius);
      vec3 cloth=vec3(n.x*wide+.12*fold, n.y*(1.08+.21*wave)+.48*wave+.26*fold,
        n.z*.072+.45*fold+.22*wave+.12*sin(n.y*11.+wave*2.+phase));
      return mix(s,cloth,v);
    }
    void main(){
      vec3 n=normalize(position),p=shape(n);
      vec3 t=normalize(cross(abs(n.y)<.92?vec3(0,1,0):vec3(1,0,0),n));
      vec3 b=cross(n,t);
      surfaceN=normalize(cross(shape(normalize(n+.004*t))-p,shape(normalize(n+.004*b))-p));
      local=n;
      vec3 w=p*mix(radius,smallRadius,other);
      w.xy+=mix(center,partner,other);
      w.y+=.22-1.2*uPrismOffsetY;
      screenP=w.xy;
      w.z*=.35;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
    }`;
  const orbFS=common+`
    varying vec3 surfaceN,local;
    varying vec2 screenP;
    uniform float other;
    // Two counter-propagating swells, steepening only on the windward side.
    float wave(vec2 x){
      float a=3.36*x.x+1.45*x.y-flow+.4*slosh;
      float b=5.4*x.x-2.74*x.y+.83*flow+undertow;
      float crest=sin(a+.31*cos(a)+.16*sin(b));
      float capillary=sin(16.*x.x+7.*x.y-2.1*flow+.95*sin(b));
      return .156*crest+.062*sin(b)+.021*capillary*(.45+.55*max(0.,crest))
         +.009*sin(31.*x.x-10.*x.y+2.82*flow)*max(0.,crest);
    }
    float frame(vec2 p){
      vec2 r=abs(p)-vec2(.45,.565)*(1.+5.*opening);
      return max(r.x,r.y);
    }
    void main(){
      vec3 n=normalize(surfaceN),v=normalize(vec3(-screenP*.38,1.));
      if(dot(n,v)<0.)n=-n;
      float ct=sat(dot(n,v));
      vec3 refl=reflect(-v,n);
      vec3 through=refract(-v,n,.685);
      vec3 back=local+2.*max(.01,dot(-through,n))*through;
      vec2 uv=back.xy;
      float rim=1.-ct;
      float edge=rim*rim;
      float t=clockT;
      // Trace the rear boundary analytically while the surface is spherical.
      // Fade into a thin refracting interface as the sphere becomes silk.
      vec3 exitN=normalize(n-2.*dot(through,n)*through);
      vec3 outgoing=refract(through,-exitN,1./.685);
      vec2 sampleP=screenP+mix(.64*outgoing.xy,.52*through.xy,veil);
      vec3 color=studio(sampleP);
      float lensRay=sampleP.y-.24*sampleP.x-.025+.09*sin(.31*t+note*.35);
      float bounce=exitN.x*.64+exitN.y*.91+.45*exitN.z+.14*cos(.25*t);
      float glass=1.-veil;
      color+=glass*(vec3(.115,.12,.12)*bell((lensRay+.085)*20.)
        -vec3(.185,.132,.074)*bell(lensRay*8.)
        -vec3(.245,.19,.118)*bell(bounce*17.)*(.29+.71*rim));
      color+=glass*(pearl(39.*bounce+.7)-.47)*.134*bell((bounce+.039)*24.);
      color+=vec3(.16,.156,.145)*glass*bell((bounce+.062)*48.)*(.4+.5*flash);
      // Broad diffused light through the back interface, with a narrower internal reflection.
      float band=local.y+.31*local.x+.10*sin(t*.27)+.06*note;
      color-=vec3(.141,.119,.075)*(.32+.68*bell((band-.48)*3.6));
      color-=vec3(.17,.116,.068)*bell((ct-.52-.23*refl.x)*8.)*(.32+.62*sat(refl.y+.42));
      color+=vec3(.081,.092,.107)*bell((band-.26)*10.);
      color-=veil*vec3(.128,.09,.047)*bell((ct-.51)*5.);
      color+=veil*(pearl(8.*ct+refl.x*3.)-.52)*.148*bell((ct-.36)*6.);
      // Interior caustic and two softbox reflections; dark bands give the rim thickness.
      float strip=refl.x*.78+refl.y*.38+.22*refl.z+.19*sin(.28*t);
      float arc=uv.y-.57*uv.x+.32+.15*sin(.42*t+.6*note);
      color-=vec3(.25,.188,.108)*bell(arc*4.1)*(.38+.62*rim);
      color-=vec3(.48,.386,.246)*bell((ct-.245-.071*refl.y)*12.);
      color-=vec3(.26,.192,.12)*bell((strip-.13)*8.)*(.28+rim);
      color+=vec3(.14,.138,.128)*bell((arc+.14)*16.);
      float pane=frame(.8*local.xy+.28*refl.xy+vec2(.1*sin(.38*t),.04*note));
      color+=windowLight*(.255*bell(pane*60.)-.176*bell((pane-.047)*23.)+.045*sat(-pane*8.));
      float gl=length(uv-vec2(-.15+.23*sin(.25*t),.15+.13*note));
      color+=light*(1.-empty)*vec3(.295,.166,.046)*(bell(gl*5.)+.33*bell(gl*1.9));
      color+=light*vec3(.26,.194,.081)*bell((uv.y+.24*uv.x-.12*note)*57.)*bell((t-34.)*.12);
      float water=sea*(1.-other)*(1.-veil);
      if(water>.002){
        vec2 h=vec2(local.x*.74+uv.x*.26,local.z);
        float meniscus=.065*bell((1.-length(local.xy))*21.);
        float level=.037*undertow+.048*impact+local.y+.90-.98*water+local.x*tilt-meniscus;
        float depth=.079*local.z;
        float f=level+depth-wave(h)*(.86+.59*swell);
        float rear=level-depth-wave(vec2(h.x,-h.y))*.88;
        float middle=level-wave(vec2(h.x,.025+.12*undertow))*(.82+.44*swell);
        float facet=sat(.5+5.*(rear-f));
        float caustic=wave(uv*1.8+vec2(level,local.z));
        vec3 liquid=mix(vec3(.31,.57,.73),vec3(.84,.953,.99),sat(.43-f*.48+1.32*caustic));
        liquid+=.34*bell(caustic*25.)*sat(-f)*(.45+flash);
        liquid+=.17*bell((f+.233+caustic)*9.);
        float line=caustic+.12*sin(6.*uv.y+flow*.74+3.1*local.x);
        liquid+=vec3(.14,.14,.12)*bell(line*46.)*sat(-f*3.);
        liquid-=vec3(.187,.119,.059)*sat(-f*1.7)*(.45+.55*local.z);
        liquid+=vec3(.14,.094,.064)*bell((f+.081)*20.)*facet;
        color=mix(color,liquid,.35*(1.-smoothstep(-.012,.008,rear))*water);
        color=mix(color,vec3(.46,.703,.84),.29*(1.-smoothstep(-.022,.01,middle))*water);
        color+=water*bell(middle*52.)*vec3(.21,.22,.23)*(.35+.63*facet);
        color=mix(color,liquid,.71*(1.-smoothstep(-.012,.008,f))*water);
        // A narrow travelling glint follows the near crest and fades in the troughs.
        float glint=bell((caustic+.075*sin(7.*h.x+flow*.54))*13.)*sat(.57+facet);
        color+=water*((.182+.32*glint)*bell(f*68.)+.128*bell(rear*52.)-(.105+.105*facet)*bell((f+.032)*42.));
        color+=water*vec3(.33,.31,.26)*glint*bell(f*19.)*(.21+.41*flash);
      }
      float prism=bell((ct-.32+.065*refl.x)*18.)+.5*bell((arc+.13)*42.);
      color+=(pearl(58.*ct+4.*refl.y+2.*note)-.56)*prism*(.31+.12*flash);
      color=mix(color,studio(screenP),empty*(1.-edge)*.53);
      float bar=bell((strip+.1)*28.)+.72*bell((strip+.19)*84.);
      float softbox=bell((refl.y-.66)*9.)*bell((refl.x+.41)*2.1);
      color+=vec3(.68,.715,.74)*(bar*(.16+.82*rim)+softbox*.85);
      color+=vec3(.72,.76,.79)*bell((ct-.125)*30.)*(.38+.55*refl.y+.17*flash);
      color-=vec3(.31,.25,.17)*bell(ct*18.);
      color+=vec3(.5,.43,.32)*bell(length(refl.xy-vec2(-.48,.62+.08*note))*13.)*(.7+flash);
      // The amber reflection meets the two facing surfaces, even on pale backgrounds.
      vec2 axis=(partner-center)/max(.00001,length(partner-center));
      float flare=bell(length(local.xy-axis*mix(.925,-.89,other))*6.);
      color+=reflector*flare*vec3(.53,.29,.06);
      float alpha=mix(vis,mercy,other)*uOpacity;
      // Compress broad highlights without clipping the back surface to white.
      color=min(color,vec3(.87))+.14*(1.-exp(-max(color-.87,vec3(0.))*6.8));
      gl_FragColor=vec4(color,alpha*min(1.,.83+.3*rim+.1*water));
    }`;
  // Seeds stay fixed across seeks. A single draw call handles drops in depth.
  const dropVS=common+`
    varying vec3 dropLight;
    varying float alpha,jewel,defocus;
    void main(){
      float a=position.x,b=position.y,c=position.z;
      float phase=a*6.283185;
      float seed=fract(33.3*a+4.8*b);
      float age=fract(clockT*(.081+.046*c)+b);
      vec3 s=vec3(cos(phase),sin(phase),c-.5);
      float closing=1.-smoothstep(0.,.76,age);
      vec3 dew=s*(radius+.51*closing);
      dew.y+=.046*sin(clockT*.64+phase)*closing;
      vec3 stream=vec3((age-.5)*max(uAspect*1.3,.89),.21*sin(phase+4.*age)+.24*(b-.5),.35*(c-.5));
      stream.y+=.12*sin(age*6.+c*2.+clockT*.53);
      vec3 rainP=vec3((a-.5)*max(1.,uAspect*1.31),1.58*(age-.44),.68*(c-.45));
      float take=smoothstep(.0,.24,age);
      vec3 drop=mix(dew,stream,escape);
      drop=mix(drop,mix(s*.145,rainP,take),rain);
      drop.xy+=center;
      drop.y+=.22-1.2*uPrismOffsetY;
      float show=mix(1.-smoothstep(.58,.79,age),1.-smoothstep(.77,1.,age),max(escape,rain));
      alpha=show*smoothstep(.0,.14,age)*arrive*uOpacity*(.31+.69*c);
      jewel=seed;
      dropLight=vec3(drop.xy,.13*sin(phase+clockT*.82)+.08*note);
      float nearField=smoothstep(.53,1.,c);
      defocus=rain*smoothstep(.72,.98,c)*smoothstep(.41,.91,seed)*smoothstep(-.57,.39,drop.y);
      alpha*=(.76+.24*nearField)*(1.-.59*defocus);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(drop,1.);
      float sy=gl_Position.y/gl_Position.w;
      alpha*=1.-smoothstep(.72,.91,sy);
      if(uAspect<1.)alpha*=mix(1.,smoothstep(-.26,.015,sy),smoothstep(.001,.075,.16-uPrismOffsetY));
      gl_PointSize=max(1.,screenSize*(.004+pow(seed,4.)*.071)*(.36+.64*c)*(.66+.34*rain)*(1.+.78*defocus));
    }`;
  const dropFS=common+`
    varying float alpha,jewel,defocus;
    varying vec3 dropLight;
    void main(){
      vec2 p=gl_PointCoord*2.-1.;
      p.y=-p.y;
      p*=1.+.29*defocus;
      p.x+=(.15*dropLight.z+.04*cos(jewel*31.))*p.y;
      p.x*=1.+jewel*(.10+.17*rain-.11*p.y+dropLight.z*.35);
      float d=dot(p,p);
      if(d>=1.+.62*defocus)discard;
      float cover=1.-smoothstep(.83-.44*defocus,1.+.62*defocus,d);
      p*=inversesqrt(max(1.,d+.001));
      vec3 n=vec3(p,sqrt(max(.001,1.-dot(p,p))));
      vec3 rays=refract(vec3(0.,0.,-1.),n,.75);
      vec3 rear=n-2.*dot(n,rays)*rays;
      vec3 exitRay=refract(rays,-rear,1.33333);
      // Curve the reflected horizon with the lens; offset it for each falling drop.
      float height=exitRay.y+(.14+.22*cos(39.*jewel))*exitRay.x+dropLight.z+.07*dropLight.y
                   +(.26+.17*jewel)*p.x*p.x-.18*d*d+.19*sin(53.*jewel);
      float lower=bell((n.z-.54)*5.5)*smoothstep(.03,.68,-p.y);
      float crown=length((p-vec2(-.32,.51))*vec2(1.25,2.1));
      float foot=length((p-vec2(.19,-.63))*vec2(.86,2.35));
      vec3 c=mix(vec3(.59,.746,.86),vec3(.864,.927,.968),smoothstep(-.54,.39,height));
      c-=vec3(.32,.26,.18)*bell((height+.09)*4.8)*(.54+.46*n.z);
      c-=vec3(.32,.28,.215)*bell((n.z-.39)*8.)*sat(.61+.5*p.x);
      c+=vec3(.59,.51,.416)*bell(foot*2.25)+.78*bell(crown*4.2);
      c+=vec3(.18,.198,.21)*bell((height-.11)*16.)*sat(.72-p.x);
      c-=vec3(.39,.301,.19)*lower;
      c+=vec3(.54,.58,.62)*bell((n.z-.672)*16.)*smoothstep(.23,.84,-p.y+.29*p.x);
      c+=vec3(.14,.119,.086)*bell((p.x+.57+.42*p.y*p.y)*15.)*bell((p.y-.12)*2.);
      c=mix(c,min(c,vec3(1.)),.86);
      c+=.16*bell((n.z-.31)*12.)*(pearl(18.*n.z+.6)-.42);
      vec3 haze=mix(vec3(.51,.69,.84),vec3(.96,.985,1.),smoothstep(-.85,.76,height));
      gl_FragColor=vec4(mix(c,haze,smoothstep(.0,.91,defocus)),alpha*cover);
    }`;
  const grainVS=common+`
    varying float alpha,cold;
    void main(){
      float a=position.x,b=position.y,c=position.z;
      float angle=a*6.283185+clockT*(.28+.32*b);
      float bed=mix(-.61,.05,sea);
      vec3 v=vec3(cos(angle),bed+.54*(c-.5)+.19*sin(angle*2.+flow*.58),sin(angle));
      v.xz*=sqrt(b)*sqrt(max(.0,.91-v.y*v.y));
      float x=fract(a+clockT*.075+.032*c)-.5;
      vec3 gust=vec3(x*max(1.12,uAspect*1.4),.126*sin(x*6.7+flow*.42+3.*c)+.18*(b-.5),.23*(c-.5));
      vec3 w=mix(v*radius,gust,escape);
      float age=fract(b+clockT*(.09+.03*a));
      vec3 plume=vec3((a-.5)*(.35+age)*min(1.4,uAspect)+.11*sin(6.*age+clockT*.65+c),age*1.45-.55,.12*c);
      w=mix(w,plume,rain);
      w.xy+=center;
      w.y+=.22-1.2*uPrismOffsetY;
      cold=sin(c*190.+clockT*2.3);
      alpha=uOpacity*sand*(.13+.51*b)*mix(1.,1.-smoothstep(.32,.5,abs(x)),escape);
      gl_Position=projectionMatrix*modelViewMatrix*vec4(w,1.);
      alpha*=mix(1.,smoothstep(0.,.085,age)*(1.-smoothstep(.89,1.,age)),rain);
      if(uAspect<1.)alpha*=mix(1.,smoothstep(-.26,.015,gl_Position.y/gl_Position.w),smoothstep(.001,.075,.16-uPrismOffsetY));
      gl_PointSize=max(1.,screenSize*.0026*(.55+b+.62*flash));
    }`;
  const grainFS=`
    varying float alpha,cold;
    void main(){
      float d=length(gl_PointCoord-.5);
      vec3 col=mix(vec3(.24,.36,.49),vec3(1.,.97,.87),smoothstep(-.2,.68,cold));
      gl_FragColor=vec4(col,alpha*(1.-smoothstep(.21,.5,d)));
    }`;

  function build(T,scene,mobile){
    if(rig && rig.scene===scene)return rig;
    const u={center:{value:new T.Vector2()},partner:{value:new T.Vector2()}};
    'uPrismOffsetY uAspect uTime uOpacity clockT radius press sea sand veil wind flash beat note light windowLight opening empty tilt reflector swell rain freeze escape ripple echo mercy smallRadius vis flow screenSize arrive slosh undertow impact impactAge'.split(' ').forEach(k=>{u[k]={value:0};});
    function mat(v,f,extra){
      return new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,
        uniforms:Object.assign({},u,extra),vertexShader:v,fragmentShader:f});
    }
    const wall=new T.Mesh(new T.PlaneGeometry(1,1),mat(plateVS,plateFS));
    wall.name='hue-weight-wall';wall.renderOrder=-2;wall.frustumCulled=false;
    const root=new T.Group();
    root.name='hue-weight-cast';root.renderOrder=0;
    scene.add(wall,root);wall.visible=root.visible=false;
    function part(o,name,order){
      o.frustumCulled=false;o.name=name;o.renderOrder=-2+order*.1;o.userData.rackSubject=true;
      root.add(o);return o;
    }
    const sphere=part(new T.Mesh(new T.SphereGeometry(1,mobile?86:132,mobile?56:88),mat(orbVS,orbFS,{other:{value:0}})),'weight-lens',1);
    const memory=part(new T.Mesh(new T.SphereGeometry(1,48,32),mat(orbVS,orbFS,{other:{value:1}})),'weight-memory',2);
    let seed=73051;
    function field(count,v,f,name){
      const pos=new Float32Array(3*count);
      for(let i=0;i<pos.length;i++){seed=seed*16807%2147483647;pos[i]=seed/2147483647;}
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.BufferAttribute(pos,3));
      return part(new T.Points(geo,mat(v,f)),name,3);
    }
    const drops=field(mobile?330:580,dropVS,dropFS,'weight-rain');
    const grains=field(mobile?1450:2800,grainVS,grainFS,'weight-silver');
    rig={scene,wall,root,sphere,memory,drops,grains,u,forward:new T.Vector3(),last:-5};
    return rig;
  }
  window.__hueFXFactories['06']=function(T,scene,mobile,renderer,prelink,camera){
    const r=build(T,scene,mobile);prelink(scene,camera,[r.wall,r.root]);
  };
  window.__drawHueWeight=function(ctx,w,h,time,bass,reduced){
    latest=cueState(time,bass,reduced);
    ctx.fillStyle='#fff';ctx.fillRect(0,0,w,h);
    return latest.cue;
  };
  // The coast is a separate, late-loaded scene. Do not fetch its art on
  // startup, in Lite mode, or for a listener who never enables 06's effects.
  const coastBase='assets/weight-end/';
  let coast=null,loadingCoast=false,retryAt=0;
  function wakeCoast(){
    if(window.__wakeHue3D)window.__wakeHue3D(1600);
  }
  function releaseCoast(){
    if(!coast)return;
    const old=coast;
    coast=null;
    if(old.wall.parent)old.wall.parent.remove(old.wall);
    old.dispose();
  }
  function coastFailed(){
    releaseCoast();
    retryAt=performance.now()+15000;
    console.warn('06 海岸場景載入失敗，保留原場景');
  }
  function syncCoast(T,scene,active,opacity,mobile,t){
    if(!active||opacity<.002||window.__hueLite||t<318){
      releaseCoast();
      return 0;
    }
    const viewer=window.hueViewer;
    if(!viewer||!viewer.renderer||loadingCoast||performance.now()<retryAt)return 0;
    if(!window.__createHueWeightCoast){
      loadingCoast=true;
      const tag=document.createElement('script');
      tag.src=coastBase+'coast.js?v=6f3724c52dff';
      tag.onload=tag.onerror=function(){
        loadingCoast=false;
        tag.remove();
        if(window.__createHueWeightCoast)wakeCoast();
        else coastFailed();
      };
      document.head.appendChild(tag);
      return 0;
    }
    if(coast&&coast.wall.parent!==scene)releaseCoast();
    if(!coast){
      const shot=coast=window.__createHueWeightCoast(T,viewer.renderer,coastBase,mobile,wakeCoast);
      shot.wall.visible=false;
      scene.add(shot.wall);
      shot.ready.then(function(){
        if(coast!==shot)return;
        shot.readyAt=performance.now();
        wakeCoast();
      },function(){if(coast===shot)coastFailed();});
    }
    coast.time=t;
    if(!coast.readyAt||t<=324.5){
      coast.wall.visible=false;
      coast.captionMode(false,0);
      return 0;
    }
    // The musical dissolve ends at 5:27. A direct seek also gets a short
    // reveal, keeping the original scene visible until the art is ready.
    const now=performance.now();
    const blend=smooth((t-324.5)/2.5)*smooth((now-coast.readyAt)/680);
    const goal=document.body.classList.contains('hue-prism-only')?1:(mobile ? .38 : .29);
    coast.focus=!coast.thenAt||now-coast.thenAt>800?goal:
      goal+(coast.focus-goal)*Math.exp((coast.thenAt-now)/248);
    coast.thenAt=now;
    const ok=coast.update(t,innerWidth/innerHeight,opacity*blend,coast.focus,coastReduced.matches);
    coast.wall.visible=ok&&blend>.001;
    coast.captionMode(ok&&blend>.4,t);
    return ok?blend:0;
  }
  const coastReduced=window.matchMedia('(prefers-reduced-motion: reduce)');
  window.__syncHueWeightScene=function(T,scene,camera,floor,active,opacity,mobile){
    const audio=window.audioPlayer;
    const current=window.__hueCurrentTrack;
    const t=audio&&audio.readyState>=1&&current&&current.num==='06'?
      audio.currentTime:(coast?coast.time:latest.time);
    if(active||coast)opacity*=1-syncCoast(T,scene,active,opacity,mobile,t);
    if(!active||opacity<.002){
      if(rig){rig.wall.visible=rig.root.visible=false;rig.last=-5;}
      if(active&&coast&&coast.wall.visible&&window.__hueResponse){
        const u=coast.wall.material.uniforms;
        window.__hueResponse.cue(6,t,t>=365.83?365.83:t>=352.97?352.97:327.9,
          clamp(1-.32*u.pulse.value),latest.waveEnergy);
      }
      return;
    }
    const r=build(T,scene,mobile),u=r.u;
    const s=cueState(t,latest.low,latest.reduced);
    const go=(a,b)=>smooth((t-a)/(b-a)),span=(a,b,c,d)=>go(a,b)*(1-go(c,d));
    const dt=t-r.last,skip=dt<0||dt>.32;
    r.last=t;
    function ease(k,v){
      const old=u[k].value;
      return skip?v:lerp(old,v,1-Math.exp(-dt/(v>old ? .065:.36)));
    }
    const ramp=(a,b)=>{const v=clamp((t-a)/(b-a));return (b-a)*v*v*.5+Math.max(0,t-b);};
    const freeze=span(327.75,329,345,354);
    const motion=s.reduced ? .32:1;
    const clockT=(t-ramp(327.75,328.6)+ramp(344,353))*motion;
    const beat=ease('beat',s.pulse*(1-freeze)),flash=ease('flash',s.spark*(1-freeze));
    const note=registerAt(t)*motion*(1-freeze);
    const voice=sampleTrack(mids,t,.02)*(1-freeze)*motion;
    const focus=span(108,123,131,140),wind=span(199,215,265,278),veil=span(211,228,259,277);
    const rain=span(298.71,305,349,354),escape=span(179,207,262,275);
    const fall=span(69.5,70.57,104,115),sink=span(162.1,163.48,198,207);
    const settle=.18*span(69.66,70.25,70.3,71.04)+.15*span(162.3,162.97,163,163.96);
    // Reconstruct the last bass attack from the song clock, including after seeks.
    let impact=0,impactAge=0;
    const contact=fall*.74+sink;
    if(contact>0 && !s.reduced){
      for(let i=0;i<9;i++){
        const at=(Math.floor(t*8)-i)/8;
        const attack=sampleTrack(HUE_WEIGHT_AUDIO.low,at,0)-sampleTrack(HUE_WEIGHT_AUDIO.low,at-.125,0);
        if(attack>.075){
          const age=t-at;
          const force=contact*clamp((attack-.075)*4.6)*smooth(age/.10)*(1-smooth((age-.15)/.82));
          if(force>impact){impact=force;impactAge=age;}
        }
      }
    }
    const press=contact*(.89+.11*beat)+motion*settle+.122*impact;
    const wave=span(82.75,86,110,122)+span(176,181,201,213);
    const close=span(134,138,140,149),again=span(195,197,200,202)+span(287,292,295,299);
    const tiny=go(298.71,326)*(1-go(352.97,362));
    const size=Math.min(.211,camera.aspect*.309);
    const radius=size*(.185+.815*go(0,27))*(1+.32*focus+.1*sink-.82*tiny-.31*veil);
    const cx=size*(.17*Math.sin(clockT*.18)*span(51,56,65,70)-.41*close-.29*again);
    const cy=radius*(-.48*press+.105*Math.sin(clockT*.51)*(1-press)+.32*span(60,64,68.2,69.66)+.22*span(156,159,161,162.3)-.25*veil);
    const memory=close+again;
    u.center.value.set(cx,cy);u.partner.value.set(cx+radius*(1.39+2.1*(1-memory)),cy+radius*(.43-1.09*go(137,144)+.97*again+.14*again*Math.sin(clockT*.96)));
    const travel=span(102.6,103.15,103.25,104.65)+span(105.2,105.65,105.8,108)+span(197.2,197.5,197.8,199)+span(200,200.34,201,203);
    const light=(.13+.85*span(28.21,29.8,102,110)+.6*span(121,125,195,202)+.78*span(352.9,355,379,387))*(1-.91*travel);
    // Causal response to bass transients sampled on the track's own 8 Hz grid.
    // A finite history keeps the return wave identical after pause or seeking.
    let slosh=0,undertow=0;
    if(wave+focus>.001){
      for(let i=0;i<20;i++){
        const k=Math.floor(t*8)-i,age=t-k/8;
        const hit=Math.max(0,sampleTrack(HUE_WEIGHT_AUDIO.low,k/8,0)-sampleTrack(HUE_WEIGHT_AUDIO.low,k/8,.125)-.048);
        if(!hit)continue;
        const amp=hit*Math.exp(-1.64*age)*smooth((2.5-age)*2);
        slosh+=amp*Math.sin(age*6.4);
        undertow+=amp*Math.sin(Math.max(0,age-.27)*8.1);
      }
    }
    slosh=motion*Math.tanh(slosh*2.4);
    undertow=motion*Math.tanh(undertow*2.15);
    const a={slosh,undertow,impact,impactAge,
      uTime:t,uAspect:camera.aspect,uOpacity:opacity*(1-go(380,387.8)),uPrismOffsetY:0,
      clockT,radius,press,sea:wave+.51*focus,sand:span(47,54,104,117)*(.18+.82*go(89.38,93))+
        span(122,129,257,275)*(.36+.64*go(184,187))+span(299,305,328,337)*.49,
      veil,wind,flash,beat,note,light:light*(.68+.46*voice),windowLight:span(41.44,43,51,58)+span(358,363,368,371),
      opening:go(365.83,370),empty:span(278,281,296,300),tilt:wave*(.144*Math.sin(clockT*.84)+.14*slosh-.063*undertow)+.42*focus,
      reflector:span(292,294,296,298.71),swell:.52*beat+.48*Math.abs(slosh)+.45*span(96,99,102,105)+.5*span(190,192,197,200),
      rain,freeze,escape,ripple:s.waveEnergy,echo:s.wavePos,mercy:memory,smallRadius:.26*radius,
      vis:(1-.48*span(234,249,259,269))*(1-go(376,385)),
      flow:clockT*1.26+note*.56+.064*voice+.14*undertow+motion*(3.4*go(96,101)+5*go(190,195)),
      screenSize:innerHeight*(window.hueViewer?window.hueViewer.renderer.getPixelRatio():1),
      arrive:.42*span(0,5,18,27)+.44*span(179,190,263,276)+span(298.71,303,328,349)
    };
    for(const k in a)u[k].value=a[k];
    camera.getWorldDirection(r.forward);
    const z=Math.max(12,camera.position.length())*(mobile?1.56:1.48);
    const H=2*Math.tan(camera.fov*Math.PI/360)*z/(camera.zoom||1);
    r.wall.position.copy(camera.position).addScaledVector(r.forward,z);
    r.root.position.copy(r.wall.position);
    r.root.quaternion.copy(camera.quaternion);r.wall.quaternion.copy(camera.quaternion);
    r.wall.scale.set(H*camera.aspect*1.2,H*1.2,1);r.root.scale.setScalar(H);
    r.root.visible=r.wall.visible=true;
    r.drops.visible=a.arrive>.001;r.grains.visible=a.sand>.001;r.memory.visible=memory>.001;
    if(window.__hueResponse){
      const strike=[69.66,82.75,96.32,162.3,177.68,190.92,203.4,223.44,272.85,298.71,327.9,352.97,365.83].reduce((x,k)=>t>=k?k:x,0);
      window.__hueResponse.cue(6,t,strike,clamp(1-press-.32*beat),s.waveEnergy);
    }
  };
})();


// Detected from the stereo mix of audio/07.mp3 (10 ms hops, band-limited spectral flux).
// Each entry is centiseconds * 10 + strength (1–9). Transients are not separated drum stems.
const HUE_HERO_DOG_EVENTS = {
  low: [
    2229, 2646, 3069, 3349, 4366, 4739, 5187, 5589, 6049, 6419, 6699, 7157,
    7549, 7819, 8404, 8836, 9209, 9506, 9788, 10049, 10499, 10899, 11159, 11616,
    11989, 12289, 13336, 13729, 14178, 14549, 15007, 15389, 15657, 16127, 16519, 16799,
    17816, 18209, 18487, 18919, 19469, 19875, 20149, 21705, 21975, 22224, 23757, 24077,
    24337, 24649, 25106, 25479, 25759, 26325, 26786, 27169, 27618, 28018, 28478, 28857,
    29139, 29655, 31315, 31904, 32736, 33047, 33367, 33629, 34065, 34469, 34749, 35756,
    36139, 36577, 36849, 37439, 37818, 38088, 38654, 38939, 39229, 40256, 40629, 41057,
    41469, 41909, 42285, 42579, 43005, 43286, 43699, 43998, 44438, 44829, 45108, 45415,
    45949, 46238, 46519, 46786, 47078, 47824, 48198, 48478, 49036, 49307, 49589, 49896,
    50135, 50418, 50699, 51225, 51549, 52668, 52948, 53668, 54079, 54495, 54768, 55188,
    56029, 56317, 56617, 57178, 57457, 57876, 58178, 58568, 58984, 59269, 59688, 60529,
    61115, 61658, 61948, 62305, 62768, 63068, 63479, 63759, 64154, 64466, 64747, 65028,
    65735, 66057, 66419, 67177, 67538, 68298, 68648, 69498, 69808, 70247, 70517, 70909,
    71375, 71667, 72019, 72325, 72867, 73335, 73726, 73978, 74277, 75018, 75398, 76147,
    76518, 77237, 77628, 78144, 78439, 79035, 79478, 79879, 80169, 80713, 80998, 81268,
    81566, 82697, 82969, 83436, 83809, 84079, 84635, 85106, 85479, 85949, 86346, 86609,
    86876, 87179, 87449, 87877, 88289, 88579, 89136, 89689, 89979, 90549, 90799, 91089,
    91366, 91639, 91919, 92236, 92487, 92789, 93059, 93645, 94026, 94549, 94928, 95279,
    95649, 96014, 96399, 96987, 97269, 97549, 98116, 98668, 99118, 99498, 99758, 100108,
    100899, 101346, 101778, 102048, 102328, 102779, 103019, 103399, 103898, 104169, 104555, 104836,
    105137, 105399, 105827, 106237, 106527, 106789, 107269, 107549, 107869, 108358, 108669, 109054,
    109316, 109889, 110448, 110738, 111289, 111729, 111979, 112369, 112889, 113149, 113798, 114359,
    114906, 115398, 115768, 116197, 116609, 116878, 117708, 118167, 118819, 119708, 119965, 120538,
    120818, 121095, 121369, 121928, 122237, 122818, 123088, 123368, 123618, 123918, 124487, 125037,
    125319, 125705, 125988, 126388, 126988, 127278, 127808, 128118, 128668, 129508, 129787, 130349,
    130879, 131206, 131445, 131737, 132027, 132308, 132718, 133148, 133516, 133989, 134259, 134559,
    134979, 135388, 135809, 136165, 136517, 136807, 137208, 137629, 137905, 138468, 138758, 139308,
    139879, 140718, 140998, 141278, 141698, 142148, 142406, 142979, 143259, 143938, 144369, 144636,
    144899, 145156, 145768, 146188, 146608, 146874, 147459, 147739, 148139, 148569, 148988, 149438,
    149746, 150284, 151853, 152143, 155019, 155309, 155589, 155869, 156149, 156429, 156689, 157169,
    157458, 157738, 158018, 158297, 158558, 159228, 159815, 160258, 160629, 161388, 161759, 162498,
    162868, 163154, 163708, 164275, 164748, 165098, 165497, 165958, 166228, 166978, 167349, 167915,
    168189, 168487, 168766, 169227, 169608, 170146, 170437, 170729, 171005, 171467, 171839, 172434,
    172689, 172958, 173504, 173808, 174098, 174375, 174649, 175199, 175564, 176039, 176477, 176714,
    177168, 177447, 177784, 178298, 178578, 179116, 179407, 179699, 179986, 180398, 180827, 181365,
    181659, 182247, 182648, 183048, 183355, 183898, 184177, 184466, 184754, 185019, 185308, 185578,
    185878, 186128, 186418, 186717, 186964, 187278, 187557, 187934, 188287, 188678, 189235, 189507,
    189778, 190345, 190609, 190888, 191484, 191748, 192178, 192646, 193155, 193755, 194106, 194385,
    194645, 195109, 195665, 196127, 196518, 196786, 197268, 197649, 197946, 198378, 198759, 199058,
    199326, 199588, 199878, 200709, 201018, 201435, 201739, 202127, 202436, 202868, 203238, 203518,
    203797, 204098, 204369, 204679, 205127, 205488, 206227, 206617, 207348, 207728, 208007, 208588,
    208988, 209408, 209715, 209968, 210376, 210667, 210957, 211787, 212228, 212669, 212974,
  ],
  attack: [
    2229, 2789, 3078, 3359, 3929, 4749, 5049, 5588, 6159, 6428, 6699, 7269,
    7548, 7829, 8399, 9219, 9509, 9797, 10059, 10599, 10898, 11169, 11719, 11998,
    12299, 12889, 13739, 14019, 14558, 15129, 15398, 15679, 16239, 16528, 16809, 17379,
    18219, 18489, 19029, 19599, 19879, 20157, 20539, 21029, 21298, 21719, 22399, 23016,
    23448, 23747, 24079, 24537, 25197, 25488, 25769, 26319, 27179, 27449, 28019, 28579,
    28869, 29399, 29677, 29937, 30259, 30718, 31358, 31909, 32389, 32748, 33247, 33627,
    34199, 34479, 34759, 35309, 35874, 36149, 36439, 36979, 37559, 37828, 38098, 38378,
    38669, 39219, 39608, 40318, 40628, 40909, 42039, 42467, 42797, 43159, 43699, 44268,
    44547, 45847, 46437, 47039, 48367, 49856, 50266, 52097, 53887, 55447, 55906, 57716,
    58526, 58848, 59946, 61088, 62737, 63307, 64986, 65556, 66707, 67816, 68927, 69396,
    70056, 71186, 72328, 74259, 74569, 75276, 75657, 76396, 76787, 77506, 77898, 78346,
    79036, 79566, 80417, 80966, 81519, 82596, 82976, 83528, 83807, 84089, 84649, 85489,
    86049, 86615, 86899, 87179, 87449, 88019, 88298, 88589, 89149, 89708, 89979, 90259,
    90798, 91087, 91369, 91638, 91929, 92489, 92789, 93069, 93649, 94379, 94759, 95289,
    95649, 96048, 96409, 96989, 97279, 97559, 98119, 98679, 99129, 99509, 100269, 100909,
    101227, 101677, 102049, 102497, 103127, 103707, 104286, 104838, 105127, 105378, 105957, 106208,
    106518, 106957, 107268, 107597, 107897, 108756, 109319, 109608, 110417, 111257, 111727, 112108,
    112388, 113766, 114337, 114626, 114939, 115467, 116049, 116338, 116856, 117697, 118279, 118838,
    119435, 119947, 121087, 121368, 121636, 122249, 122778, 123308, 124147, 124446, 125608, 126117,
    126698, 127236, 127657, 128646, 128917, 130069, 130336, 130617, 131189, 131718, 132266, 132857,
    133408, 135927, 137917, 138525, 139047, 139556, 140159, 140766, 142357, 142807, 143528, 144365,
    144649, 145218, 145697, 146605, 146898, 148147, 148727, 149069, 149649, 149938, 150217, 151067,
    155024, 155316, 155588, 155879, 156149, 156619, 156989, 157469, 157849, 158368, 158656, 159787,
    160517, 161996, 163126, 164256, 164997, 166497, 168456, 170988, 172107, 172926, 174908, 175457,
    178268, 181076, 185997, 192127, 192859, 193617, 194547, 195077, 195647, 196597, 197886, 199497,
    200166, 204259, 204659, 205606, 208246, 209138, 209657, 210109, 211228, 212369, 212649,
  ]
};

function heroDogLastHit(events, time) {
  let low = 0;
  let high = events.length;
  const tick = Math.floor(time * 100 + 1e-8);
  while (low < high) {
    const mid = (low + high) >>> 1;
    if (Math.floor(events[mid] / 10) <= tick) low = mid + 1;
    else high = mid;
  }
  return events[low - 1] || 0;
}

function heroDogHitAge(hit, time) {
  return hit ? time - Math.floor(hit / 10) / 100 : Infinity;
}

function heroDogHitEnvelope(hit, age, attack, release) {
  if (age < 0 || age >= release) return 0;
  const rise = Math.min(1, age / attack);
  const fall = Math.min(1, (release - age) / (release - attack));
  return (hit % 10) / 9 * rise * rise * (3 - 2 * rise) * fall * fall * (3 - 2 * fall);
}

// Stereo RMS of audio/07.mp3 in 125 ms windows. Floor: -61 dBFS. Full level: -32 dBFS.
const HUE_HERO_SOUND_LEVEL =
  '000000000000000000fffffffffffffffd9fafffffffffffffffffffffffffeffffffd9f8fffffffffffffffffffffffffff' +
  'fffffd7f9ffffffffffffffffffffffffffffffffd9f7fffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'fffffffffffffbfdcffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffcfdffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'fffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffd8f9fffffffffffffffff' +
  'fffffffffffffffeaffffffffffffffffffffffffffffffffffdffeffffffffffffffffffffffffffffffffcffffffffffff' +
  'ffffffefffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffe64321000000000000ffbfcfffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff' +
  'ffffffffffedcba98765432211000000000000000000000000000000000000000000000000000';

function heroDogSoundLevel(time) {
  const frame = Math.max(0, time * 8);
  const index = Math.floor(frame);
  const a = parseInt(HUE_HERO_SOUND_LEVEL[index] || '0', 16);
  const b = parseInt(HUE_HERO_SOUND_LEVEL[index + 1] || '0', 16);
  return (a + (b - a) * (frame - index)) / 15;
}

// Measured from audio/07.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_HERO_AUDIO = {
  low:
    '00000000000000000iF83932t8iHB87510201WI35935tA9Bi89qAxA92A24q4vCB97600303tB64Bg3s8ARO8HaBjB87B4dIAlB' +
    'B87510103jF62A53u89DU3IUApA85C4GZ4qBCB9210203r86285YcB8mC997CfA110010011010101000100001101315153CZ96' +
    '783lDJYAB89301104s876A5cZ9AjE478MUA9AFC9742100010111001100200342A9EARNB8A53nBQTCD8740200GZ849AamDA7s' +
    'B9y9sFB9A54y8lF998641211KS85965hD8AgABBDvBA39377Fv8WI829BAtAdF79898s8aHHWEODyGEHIEKHjtBkFIABJcrDsECF' +
    '7JRkDrCEAC8CmEFGIDGJWfCsBGBBJXjEtFDHBJUfLsDD7CBEiGoCFFIFdmDpEKAEKfiEtECFDISZKqED78AFgHGGDMKCDfIpFIFC' +
    'FDdEt8AlAPQEEKJGEOFLfOGAHGLPnXAoHLGLIpRAsKB98BoRJeBDECBbQCw9FHNQiOClLMDGKoLLYKF8BEeSFBDA6BQqIJgFBBHK' +
    'pHHbKLFGQqFGdKC8GaxJVRFEF89_NOHAGKLmNERRAqAGHHMeQMiHKKIGHFCEBLAuBA3954v6vB985210202jH35r9388fH621uAx' +
    '994A25o4wCCB52212q3fC734o3l5s878JV4n335716o3u66341012053n615SFh6FaA55LJaB9563CY3oAB8920234606414344C' +
    'cm9644BkA4764292BDu878WASP8gA88e2fd99BA89BHd92984894D9q66AQ2bNTHcCMR5fU999A994LV842968839Bj77X8Sg8SI' +
    'UHIRBaG5557957lIA7497ADfEHW96997iCMH7AA79jkChhGDA9_98FFSOyBIOVSIi8_A89OTX84_F7NXYF_Bt8fFWJIlQbXOVURH' +
    'nH_A47chF8TaNIGcrDNPJIs7VbF4BrFB46AVSOpF76jiI6RXBHTRIjVRkFu8glB8Ek87633gILXDxEFrHEOYB7yA7BFFHJnLbu86' +
    'WN89CDFtKVQQPJoqD8WT5855Cz9ZLIb5nxA9Fi56976mFQWCGSku9BeO47EeSKJMNSYMhvDDpF73222_FfBKTVXK-KKkOAFsg9DG' +
    'NKIQJMLGHC7666679EDGB400000000000000000390G2M5JBAU7j6n366tAvCgHHXEpDqBCAAkHCEEGILTrFWOJDGKPtFQRFFBIS' +
    'rHRRCADADqFEHGMIHYtBcLGCDKYvGhJD89Fcv9kEE9BCE_FcKCHKOesAfHMDCMdvGlKDHCBjpDuKN7AIB_CvCCMLPIwHpFJAHYg9' +
    'C-BBDDC9j68CF9C8DkFtDBNKLckArHJCDMZfCxFFJGHYlDsGHGEIEgDFFEKKNWcFmKNKHPSdIvJMKDIMcHtCtEZPOYGiDkJHGbXI' +
    'oGOHGLdSHmIICCKePDcABDDHoJTWGFJJKgKHFxGNSrME9AG5554645695459rSGADLJEJuMRd8CBGQuNRcFMLGPyDTW9yBLHvMaU' +
    'JNEEI_FQcDCFHb-HeOG9BGg-JiHSbM_N_BWT7_JDX-LqOAIAIg_LnJKIMCk_JvIWOOFJ_CEfuLP-HHK_KKGFPtGqzDCIBCrUO-KL' +
    'KuNRRA54332221111110000000000000000000000000000000000000000000000000000000000',
  spark:
    '00000000000000000x000770A0b0001W00020L50O000I0007F0T0R00054030l0008F00100P030000J005h0004P004H0202S0' +
    '02E200020O016001J004E00K0L000F0000W000H000101f060003j000P0007G0_0p00h0100860800D20G0052003R0P0200500' +
    '6D0807D010S000505d0Q000D640HE0M0542y000o0Bv004010710100O080O04N060303D000J0B0J0002S00070CH0R000G0008' +
    'O0N0K04v0r004S000V07V0040_010J0Y0050E00BD09U000i0B00F0_0000000EC000H04007000_A0N00040OIA0I0B00b00019' +
    '00B060A100099J2G000A0ZJ0640701B040C040A04709000110B0J006A1RA000e0000B0S000403C0D002000X0Z0000BY0n060' +
    '0A7040z00000005BM0000060A0000900C603007001G0030150BL00G60000E0001430A802007303K003002030021000W0i000' +
    '0740D008005A07A02102500708000002F0503K00100M03040900c1200074004000080020a0005800020L000BG07090D80M0W' +
    '000530B0d00036000A0L0G0020Q060I03Q0U00170080j0007200360O0B0500Y00A50F00P003E0060a000C0004M504H013060' +
    '06I0007z0pn00010_000i0G00C0J0M060I503090250M0_0S0X00i00e0060Q06K090B000400U010730yG00000_02400L00T0_' +
    '0rL00k0J000070G41i000J00B0_0jC0006000V000N1050h021g9000Q000N00002009P0H00C000t5000f925U000003E080000' +
    '0060a000Ce005B500600H000004U000B60000001m0G035004_000Y50325270J200Ca0008000900A04001H30Q0000215700O0' +
    '00K900001003P0J0I0303-0A001006K0009000P407C00005Z000B000D_000xU00gH000C200KM001050050TD05000_0000_08' +
    '0A3006004008000000640000000000000000000220A0G08034707E0M000E0CE00GOa0A065AG0o000900DP0N021103300900E' +
    '04509A0F0I0JQ010H0Ao00J0A00a0C0900090H009700310W006003Fo1000N003000H000G004C7004000O0H5000GKP0c0000u' +
    '080WX00E0F50L000D803C00080QR0700k0O0000S00040H03B00088L0609000WS0830404D000N05040B06001390JC0M00590_' +
    '0H0LD0C0803E20040E00E0340206ASA003Hf0X0C00g20k0XOm0C0002N057B5000F0030630F0A0077006F0100D00800606600' +
    '9H0000E00U0100D4030C0687000C000800o00O000040001E0008030E0000C00D00D930020F705D50OO0000I00DD0I00A00A2' +
    '0_000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 07.lrc 歌詞）：時間、段落名、流光速度強度、反咬斜切力道、咆哮震波強度
  const cues = [
    [0,      'leash',  0.48, 0.20, 0.25], // 前奏／啃骨頭、項圈束縛（平順破曉流光蓄勢）
    [47.0,   'bite1',  0.88, 0.85, 0.80], // 副歌一：握個手／甩個頭／反咬一口
    [68.0,   'groove', 0.62, 0.36, 0.40], // 間奏與主歌二：叫好叫滿、放風
    [159.1,  'bite2',  0.92, 0.90, 0.86], // 副歌二：反咬一口 動口別動手
    [176.9,  'hero',   1.00, 1.00, 1.00], // 終段爆發：別再讓人牽著走／Hey Yo 吼一吼／當條狗英雄
    [206.0,  'outro',  0.52, 0.28, 0.30], // 尾奏收束：破曉流光柔緩拉長
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 1.8);

    const lowRaw = sampleTrack(HUE_HERO_AUDIO.low, time, 0.06);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_HERO_AUDIO.spark, time, 0.03);
    const spark = Math.pow(sparkRaw, 1.15);

    // 138 BPM 爽快重拍衝擊偵測（短窗高靈敏度）
    const recentLow = (
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.24), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.48), 0.06) +
      sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, time - 0.72), 0.06)
    ) / 3;
    const pulse = clamp(low * 0.84 + 1.55 * Math.max(0, low - recentLow));

    // 偵測低頻上升沿，推出短促俐落的咆哮音浪震波
    const latestFrame = Math.floor(time * 8);
    let waveEnergy = 0;
    let waveDist = 0;
    for (let f = Math.max(2, latestFrame - 8); f <= latestFrame; f++) {
      const at = f / 8;
      const age = time - at;
      if (age < 0 || age > 0.92) continue;
      const rise = sampleTrack(HUE_HERO_AUDIO.low, at, 0.06) - sampleTrack(HUE_HERO_AUDIO.low, Math.max(0, at - 0.20), 0.06);
      const vis = smooth(age / 0.09) * (1 - smooth((age - 0.22) / 0.65));
      const w = clamp((rise - 0.024) * 7.6) * vis;
      waveEnergy += w;
      waveDist += w * clamp(age / 0.88);
    }
    const wavePos = waveEnergy > 0.02 ? waveDist / waveEnergy : 0;
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      rush: lerp(prev[2], cur[2], blend),
      bite: lerp(prev[3], cur[3], blend),
      roar: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      waveEnergy: clamp(waveEnergy) * (reduced ? 0.30 : 1),
      wavePos,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（方案 C：破曉變形寬銀幕疾馳流光 × 反咬斜切光痕 × 短促咆哮震波）
  // ---------------------------------------------------------------------------
  function buildHeroWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uStreakPhase: { value: 0 },
        uSlashPhase: { value: 0 },
        uRush: { value: 0.5 },
        uBite: { value: 0.3 },
        uRoar: { value: 0.3 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
        uOpacity: { value: 0 },
        uLightLevel: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uStreakPhase;
        uniform float uSlashPhase;
        uniform float uRush;
        uniform float uBite;
        uniform float uRoar;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
        uniform float uOpacity;
        varying vec2 vUv;

        // 單道電影寬銀幕水平流光（平時俐落平順，遇 138 BPM 重拍與音波時產生電吉他弦般的震動與色散爆發！）
        float anamorphicStreak(vec2 uv, float yPos, float speedMul, float phaseOff, float thick, float pulse, float waveE, float spark, float phase, float t, float vibSeed) {
          // 音樂驅動的橫向音波弦震（平時幾乎平直，重拍與高頻瞬態時上下高頻彈震！）
          float x=uv.x-.5;
          float drift=t*.64+vibSeed;
          float arc=sin(x*4.2+drift)*(.022+.011*waveE)+.029*x*cos(drift*.73);
          float dy=uv.y-yPos-arc-.007*sin(x*8.3-phase*1.8+vibSeed)*(pulse+.38*spark);
          float headX = fract(phase * speedMul + phaseOff) * 1.9 - 0.45;
          float dx = uv.x - headX;
          float tailLen = 0.28 + 0.26 * pulse + 0.18 * waveE;
          float envX = dx < 0.0
            ? exp(dx / tailLen)
            : exp(-dx * dx * 24.0);
          // 重拍時整條水平流光同步閃出一道全寬弦震基準光（讓每次鼓點都看得見整條線震動！）
          float beatSpan = (0.28 * pulse + 0.42 * waveE) * exp(-pow((uv.x - 0.5) * 1.15, 2.0));
          float xVis = clamp(envX + beatSpan, 0.0, 1.35);

          float q=dy/(thick*(1.35+.62*pulse+.42*waveE));
          float ridge=exp(-q*q*2.);
          float band=exp(-.086*(q+1.8)*(q+1.8));
          return (ridge*.68+band*.76)*xVis;
        }

        // 俐落斜切光痕（反咬瞬間的動感斜切刀光：核心銳利＋漸層尾跡）
        float kineticSlash(vec2 p, vec2 origin, float angle, float progress, float width) {
          vec2 d = p - origin;
          float c = cos(angle), s = sin(angle);
          vec2 r = vec2(c * d.x + s * d.y, -s * d.x + c * d.y);
          float sweep = mix(-0.85, 0.85, progress);
          float along = r.x - sweep;
          float seg = smoothstep(0.42, -0.02, abs(along)) * smoothstep(0.0, 0.14, progress) * smoothstep(1.0, 0.22, progress);
          float taper = width * (0.45 + 0.85 * smoothstep(0.45, 0.0, abs(along)));
          float blade = exp(-pow(r.y / max(taper, 0.002), 2.0));
          float glow = exp(-pow(r.y / max(taper * 4.5, 0.008), 2.0)) * 0.30;
          return (blade + glow) * seg;
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (uOpacity <= 0.001 || bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.72)) * asp;

          // 2) 6 道 RGB 三原色水平震動流光（R 紅／G 綠／B 藍三通道錯落疾馳，遇 138 BPM 重拍同步弦震與色散爆發！）
          float splitY = 0.005 + 0.012 * uPulse + 0.009 * uWaveEnergy;
          float stR = 0.0;
          float stG = 0.0;
          float stB = 0.0;

          // R 紅通道流光
          stR += anamorphicStreak(vUv, 0.67, 0.44, 0.10, 0.0055, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 1.1) * 1.00;
          // G 綠通道流光
          stG += anamorphicStreak(vUv, 0.747, 0.62, 0.34, 0.0060, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 2.3) * 1.00;
          // B 藍通道流光
          stB += anamorphicStreak(vUv, 0.827, 0.50, 0.22, 0.0066, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 4.3) * 1.05;

          // 重拍瞬間的 RGB 水平寬銀幕爆閃光帶（三原色微錯位震開）
          float flareDy = (vUv.y - 0.75) - sin(vUv.x * 5.0 - uStreakPhase * 1.5) * 0.010 * uWaveEnergy;
          float burstGain = uWaveEnergy * (0.50 + 0.45 * uRoar);
          stR += exp(-pow((flareDy - splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;
          stG += exp(-pow(flareDy / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.85;
          stB += exp(-pow((flareDy + splitY) / (0.007 + 0.013 * uWaveEnergy), 2.0)) * burstGain * 0.90;

          float streakGain = 0.46 + 0.36 * uRush + 0.58 * uPulse + 0.28 * uWaveEnergy;
          stR = clamp(stR * streakGain, 0.0, 1.40);
          stG = clamp(stG * streakGain, 0.0, 1.35);
          stB = clamp(stB * streakGain, 0.0, 1.40);

          // 3) 偶爾出現的一條彩虹震動流光（保留！約每 10~12 秒柔和掠過一次，同樣隨音樂弦震）
          float rbGate = smoothstep(0.72, 0.94, sin(uTime * 0.52 + 0.6));
          float rbY = 0.76 + sin(uTime * 0.25) * 0.06;
          float rbStreak = anamorphicStreak(vUv, rbY, 0.46, 0.35, 0.0068, uPulse, uWaveEnergy, uSpark, uStreakPhase, uTime, 8.8) * rbGate * (0.75 + 0.45 * uPulse);
          float rbPhase = vUv.x * 5.2 - uStreakPhase * 1.4 + uTime * 0.6;
          vec3 rainbowCol = 0.62 + 0.38 * cos(rbPhase + vec3(0.0, 2.094, 4.188));
          rainbowCol = mix(rainbowCol, vec3(1.0, 0.99, 1.0), 0.22);

          // 4) 反咬斜切光痕（3 道 RGB 交錯斜切，隨高頻瞬態與副歌爆發俐落劃過）
          float p1 = fract(uSlashPhase * 0.46 + 0.10);
          float p2 = fract(uSlashPhase * 0.38 + 0.55);
          float p3 = fract(uSlashPhase * 0.52 + 0.82);

          float sl1 = kineticSlash(p, vec2(-0.18, 0.04),  0.46, p1, 0.008 + 0.006 * uPulse);
          float sl2 = kineticSlash(p, vec2( 0.22, 0.08), -0.42, p2, 0.007 + 0.006 * uSpark);
          float sl3 = kineticSlash(p, vec2( 0.02, 0.02),  0.28, p3, 0.007 + 0.005 * uPulse);

          float slashGate = 0.20 + 0.72 * uBite + 0.52 * uSpark + 0.30 * uPulse;
          float slashR = clamp(sl1 * 0.95 * slashGate, 0.0, 1.25);
          float slashG = clamp(sl3 * 0.90 * slashGate, 0.0, 1.20);
          float slashB = clamp(sl2 * 0.95 * slashGate, 0.0, 1.25);

          // 5) 清透高明度 RGB 三原色調色（整體淡化 50%，保留偶發彩虹流光）
          vec3 rgbRed   = vec3(0.92, 0.36, 0.44); // R 紅
          vec3 rgbGreen = vec3(0.28, 0.72, 0.53); // G 綠
          vec3 rgbBlue  = vec3(0.32, 0.52, 0.90); // B 藍

          float wR = (stR * 0.21 + slashR * 0.18);
          float wG = (stG * 0.19 + slashG * 0.16);
          float wB = (stB * 0.21 + slashB * 0.18);
          float wRain = clamp(rbStreak * 0.34, 0.0, 0.38);

          float totalW = max(wR + wG + wB + wRain, 1e-4);
          vec3 col = (rgbRed * wR + rgbGreen * wG + rgbBlue * wB + rainbowCol * wRain) / totalW;
          float sharedCore = min(stR, min(stG, stB));
          float lensWhite = smoothstep(0.24, 1.18, sharedCore) * (0.44 + 0.32 * uWaveEnergy);
          col = mix(col, vec3(0.97, 0.98, 1.0), 0.22 + 0.78 * lensWhite);

          float alpha = clamp(wR + wG + wB + wRain, 0.0, 0.32);
          gl_FragColor = vec4(col, alpha * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;
  let observedAudio = null;

  function wakeHeroLights() {
    if (window.__hueCurrentTrack && window.__hueCurrentTrack.num === '07' &&
        document.body.classList.contains('hue-prism-layer') && window.__wakeHue3D) {
      window.__wakeHue3D(900);
    }
  }

  function watchHeroAudio(audio) {
    if (!audio || observedAudio === audio) return;
    const events = ['playing', 'pause', 'ended', 'volumechange', 'seeked'];
    for (const event of events) {
      if (observedAudio) observedAudio.removeEventListener(event, wakeHeroLights);
      audio.addEventListener(event, wakeHeroLights);
    }
    observedAudio = audio;
  }

  window.__hueFXFactories['07']=function(T,scene,mobile,renderer){
    ensureRig(T,scene);
    return window.__prepareDog(T,scene);
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildHeroWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-hero-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      streakPhase: 0,
      slashPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡破曉暖白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueHero = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.48;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.bite > 0.65 ? '#fff8f4' : '#fbf9f8');
    g.addColorStop(0.55, '#faf8f7');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueHeroScene = function (THREE, scene, camera, floor, active, opacity, mobile, audio) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wallMat.uniforms.uLightLevel.value = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    watchHeroAudio(audio);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const elapsed = r.lastMs ? Math.max(0.001, (nowMs - r.lastMs) * 0.001) : 1 / 60;
    const dt = Math.min(0.05, elapsed);
    r.lastMs = nowMs;

    // 138 BPM 爽快搖滾包絡（38ms 快攻／220ms 俐落回彈）
    const atk = 1 - Math.exp(-dt / 0.038);
    const rel = 1 - Math.exp(-dt / 0.22);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：0:47 & 2:39「反咬一口」銳利閃光衝擊；2:57「當條狗英雄」終段滿屏彩虹流光高速奔馳！
    const biteFlash = Math.max(
      Math.exp(-Math.pow((s.time - 47.2) / 1.4, 2)),
      Math.exp(-Math.pow((s.time - 159.3) / 1.4, 2))
    );
    const heroClimax = smooth((s.time - 176.5) / 2.2) * (1 - smooth((s.time - 205.5) / 3.5));

    // 單調遞增累積相位：流光與斜切永遠順向高速推進、終段高潮再提速！
    const wu = r.wallMat.uniforms;
    const audible = audio && !audio.paused && !audio.ended && !audio.muted && audio.volume > 0 && audio.readyState >= 2;
    const target = audible ? heroDogSoundLevel(audio.currentTime) : 0;
    const light = wu.uLightLevel;
    light.value += (target - light.value) * (1 - Math.exp(-elapsed / (target > light.value ? .17 : .105)));
    if (target === 0 && light.value < .014) light.value = 0;
    if (target === 0 && light.value > 0 && window.__wakeHue3D) window.__wakeHue3D(550);
    const motionScale = (s.reduced ? 0.30 : 1.0) * light.value;
    const kick = heroDogLastHit(HUE_HERO_DOG_EVENTS.low, s.time);
    const beatPush = heroDogHitEnvelope(kick, heroDogHitAge(kick, s.time), .045, .31);
    r.streakPhase += dt * (0.58 + 0.55 * s.rush + 0.85 * r.smoothPulse + 0.72 * heroClimax + .27 * beatPush) * motionScale;
    r.slashPhase += dt * (0.52 + 0.65 * s.bite + 1.05 * r.smoothSpark + 0.45 * r.smoothPulse + 0.85 * biteFlash + 0.60 * heroClimax) * motionScale;

    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uStreakPhase.value = r.streakPhase;
    wu.uSlashPhase.value = r.slashPhase;
    wu.uRush.value = clamp(s.rush + 0.35 * heroClimax);
    wu.uBite.value = clamp(s.bite + 0.65 * biteFlash);
    wu.uRoar.value = clamp(s.roar + 0.48 * heroClimax);
    wu.uPulse.value = clamp(r.smoothPulse + 0.55 * biteFlash);
    wu.uSpark.value = clamp(r.smoothSpark + 0.65 * biteFlash + 0.28 * heroClimax);
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity * light.value * .62 * clamp((221.6-s.time)/10);

    r.wallMesh.visible = true;
    return r.wallMesh;
  };
})();

// Dalmatian by vinish.dev (CC BY 4.0), adapted to clear glass with asymmetric ears.
(() => {
  'use strict';

  const assetBase = new URL('./hero-dog/', document.currentScript.src);
  const maskLayer = 7;
  const backdropLayer = 8;
  const reflectionLayer = 9;
  let rig;
  let loaderPromise;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Song seconds, edge light, moving layers, arcs, backlight, foot shadows, open space.
  const scenes = [
    [0,      .22, .15, 0,   .18, .26, .32],
    [20.51,  .26, .23, 0,   .08, .64, .24],
    [47.03,  .56, .46, 0,   .44, .60, .35],
    [68,     .36, .82, 0,   .23, .46, .61],
    [101.25, .32, .39, 0,   .15, .62, .28],
    [110.09, .38, .46, 0,   .27, .57, .83],
    [154,    .49, .68, .18, .34, .59, .92],
    [159.15, .62, .78, .79, .47, .65, .85],
    [176.97, .77, .89, .84, .65, .67, .97],
    [190.03, .95, .94, .65, .94, .58, 1],
    [197,    .71, .76, .47, .62, .53, .90],
    [206,    .47, .42, .18, .36, .33, .87],
    [222.06, .14, .09, 0,   .08, .13, .96]
  ];
  const accents = [60.25, 172.77, 190.03];
  const firstChorus = [47.03, 51.49, 56.25, 60.25];
  const secondChorus = [159.15, 163.85, 168.39, 172.77];
  // Integrate cadence once so a tempo change never resets a stride.
  const gaitHz=60;
  const strideClock=new Float64Array(225*gaitHz+1);
  // 07 stereo mix: 20 ms spectral flux peaks, same packing as heroDogLastHit.
  const midOnsets=[
    2209,2786,3064,3345,3926,4747,5049,5584,6166,6445,6705,7266,7545,7845,8408,
    9225,9509,9686,10045,10625,11726,12889,13745,14006,14165,14546,15127,15405,16246,16525,
    16805,17365,18208,18488,19026,19606,19885,20066,20469,20647,20906,21028,21309,21745,22085,
    22406,22745,23026,23449,23766,24086,24384,24545,24665,25765,26345,27186,27448,27625,28006,
    28206,28446,28586,28869,29408,29689,29965,30345,30466,30728,30845,31105,31385,31704,31965,
    32145,32408,32586,32786,33065,33324,33565,33685,34204,34765,35326,36145,36445,36984,37567,
    38407,38666,38845,39006,39229,39425,39805,40205,40366,40646,40929,41145,41446,41886,42046,
    42986,43166,43445,43727,43924,44144,44266,44568,44746,45405,45985,46445,46564,47069,47686,
    48225,48645,48765,48985,49205,49325,49665,49905,50366,50885,51568,52125,52667,52864,53145,
    54105,54367,54825,55105,55486,55945,56307,56626,57168,57626,58285,58866,59045,59285,59705,
    59965,60305,60826,61107,61525,61668,62065,62405,62584,62769,63085,63328,63444,63565,63865,
    64184,64426,64665,64966,65586,66705,67844,68947,69225,70085,71206,73185,73345,74568,75305,
    76424,76785,77906,78366,79066,79605,80446,80727,81548,82426,82607,83528,83805,84086,84646,
    85485,86048,86906,87185,88025,88584,89149,89704,89966,90246,90525,90687,91366,91927,92225,
    92486,92785,93648,94386,94748,94927,95847,96046,96987,97266,97565,98127,98668,98849,99129,
    99248,99509,99767,100269,100907,101168,101505,101686,102069,102528,102826,103165,103725,104169,104284,
    104565,104844,105125,105669,105844,105967,106125,106248,106528,106685,106987,107269,107425,107626,107905,
    108207,108666,109327,109464,109748,110149,110447,110746,111027,111265,111428,111727,112129,112386,112525,
    112706,112986,113187,113525,113646,113806,114667,114947,115226,115488,115785,116049,116205,116348,116525,
    117185,117724,118287,119965,121084,121369,122249,122786,123207,123345,124046,124305,124486,124945,125605,
    126708,127246,127768,127965,128085,128244,128366,128825,128946,129504,130564,131188,132286,132864,133005,
    133346,134504,134846,135325,135685,135946,136224,136605,136767,137064,137185,137325,137627,137745,137866,
    138704,139307,139824,140169,140325,140606,140905,141346,141545,141825,142368,142665,142805,142965,143085,
    143546,144084,144646,145225,145725,146887,147126,148285,148425,148685,149066,149667,149946,150249,150525,
    150805,151225,155304,155588,155887,156149,156326,156629,156989,157849,158247,158366,158665,158865,159228,
    159786,160346,160585,160845,161105,161345,161467,161764,162027,162506,162645,162786,163689,164326,164524,
    164847,165025,165585,165905,166245,166509,166987,168105,168486,168766,169287,169466,169769,169885,170145,
    170304,170466,171007,171185,171446,171885,172126,172426,172626,172966,173267,173565,173826,174204,174345,
    174525,174927,175245,175485,175625,175965,176327,176607,176885,177148,177726,178025,178288,178485,178745,
    178865,179145,179285,179425,180025,180466,180684,180804,181106,181649,182225,182564,182808,183285,183545,
    183885,184185,184465,184966,185084,185305,186024,186389,186709,187247,187465,187706,188045,188366,188666,
    188927,189086,189405,189665,189785,190046,190346,190565,190907,191168,191484,191767,192145,192465,192889,
    193024,193186,193467,193585,194006,194325,194565,195686,196628,196904,197925,198644,199046,199225,200185,
    201206,201485,202405,204249,204368,204668,205646,205905,206885,208006,208286,208465,208584,209147,209686,
    210107,210325,210825,210986,211227,211545,211949,212369,212667
  ];
  const airOnsets=[
    2228,2789,3086,3369,3645,3929,4746,5049,5585,6169,6424,6709,7269,7545,7829,
    8106,8409,9228,9509,9783,10065,10344,10609,10906,11168,11728,12004,12289,12889,13624,
    13745,14009,14566,14864,15129,15686,16246,16527,16809,17389,18104,18227,18489,19026,19229,
    19588,19867,20068,20423,20608,20884,21026,21304,21484,21728,22289,22409,22585,23445,24066,
    24344,24544,25205,25487,25769,26044,26329,27166,27449,28029,28209,28589,28869,29045,29388,
    29666,29846,30266,30725,31028,31369,31506,31928,32386,32765,33044,33245,33645,34188,34486,
    34768,35024,35309,35885,36146,36429,36966,37168,37569,37824,38107,38348,38668,38967,39226,
    39426,39609,39807,40147,40346,40644,40886,41086,41287,41624,42027,42304,42465,42605,42805,
    43146,43348,43709,44165,44548,44744,45224,45405,45684,45844,47086,47625,47924,48204,48489,
    48644,48766,49305,49487,49865,50287,50624,50984,51644,52125,52384,52547,52864,53046,53785,
    53927,54365,54763,55105,55485,55764,55944,56584,57104,57384,57745,57924,58167,58286,58567,
    58868,59005,59265,59604,59964,60805,61105,61524,61646,62225,62765,63024,63327,63626,63765,
    64664,65026,65605,66144,66344,66707,67263,67463,67847,68948,69225,69404,70087,70824,71208,
    71944,72327,72604,73344,73805,73987,74289,74569,75306,75666,76264,76427,76786,77344,77544,
    77909,78184,78365,78765,79066,79246,79605,80449,80725,81284,81549,82428,82606,82966,83524,
    84089,84649,85487,85784,86049,86889,87185,87466,88026,88589,89149,89708,89987,90249,90544,
    90825,91087,91369,91644,91929,92488,92784,93069,93649,94205,94367,94749,95289,95649,95844,
    96048,96409,96989,97284,97549,98129,98667,98847,99129,99246,99509,99765,100268,100907,101504,
    101625,102006,102324,102485,102784,103069,103724,104285,104847,105406,105744,105965,106209,106445,106806,
    107086,107266,107505,107885,108165,108365,108784,109328,109608,109805,110425,110705,111264,111545,111785,
    112107,112387,112565,112724,113264,113806,114423,114564,114946,115104,115469,115705,116048,116327,116624,
    116865,117325,117704,118289,118885,119464,119965,120545,120824,121686,122249,122824,123185,123305,123744,
    124165,124304,124487,125084,125605,126146,126708,127269,127665,127865,128104,128244,128505,128624,128784,
    128949,129524,130085,130645,131189,131805,132083,132305,132885,133447,134004,134564,134844,135084,135524,
    135948,136665,136845,137084,137204,137345,137504,137927,138544,139065,139606,140168,140765,141004,141325,
    141544,141704,141825,142365,142664,142805,142964,143546,144083,144649,145149,145766,146324,146905,147465,
    148147,148287,148425,148729,148868,149004,149126,149284,149668,149945,150245,150784,151066,151205,155024,
    155304,155588,155886,156149,156325,156627,156989,157467,157849,158668,158864,159285,159785,160606,160764,
    160905,161465,161625,162028,162425,162785,163164,164265,164685,165025,165225,165543,166085,166505,166946,
    167264,167626,168105,168764,169624,169885,170064,170344,170585,171008,171745,172125,172684,172925,173264,
    173805,174364,174524,174786,175188,175486,175744,176325,176606,176887,177068,177725,178484,178864,179244,
    179604,179906,180145,180364,180723,181105,181624,182223,183904,184186,184445,184625,185484,185864,186029,
    186345,186645,187503,187824,187984,188525,188944,189684,190063,190724,190886,191164,191343,191745,192184,
    192448,192826,193129,193429,193766,194564,195107,195685,196627,196944,197364,197904,198484,198944,199344,
    199509,199644,200185,200804,201185,202404,202964,203424,203543,203806,203985,204105,204386,204669,205644,
    205905,206885,208005,208284,208465,209148,209689,210109,210224,210805,211224,211564,211945,212084,212369,
    212669
  ];
  function ramp(t,a,b) {
    const u=Math.max(0,Math.min(1,(t-a)/(b-a)));
    return u*u*(3-2*u);
  }
  function gaitAt(t) {
    return ramp(t,45.6,47.6)-ramp(t,66.8,69.2)+ramp(t,157,159.4)+ramp(t,175.9,177.45);
  }
  for(let i=1;i<strideClock.length;i++) {
    const t=(i-.5)/gaitHz;
    const brake=.24*bell((t-41.12)/.4)+.38*(bell((t-48.92)/.49)+bell((t-161.07)/.47))+.22*bell((t-58.65)/.51);
    const rate=1.33-brake+.15*ramp(t,177,179)+.08*ramp(t,0,19)+.18*ramp(t,101,156)+.23*gaitAt(t)+.25*(ramp(t,190.03,196.8)-ramp(t,206,217))-.92*ramp(t,199,222);
    strideClock[i]=strideClock[i-1]+rate/gaitHz;
  }
  function cycleAt(t,speed) {
    const x=Math.min(strideClock.length-1.001,Math.max(0,t*gaitHz));
    const i=Math.floor(x);
    return speed*(strideClock[i]+(strideClock[i+1]-strideClock[i])*(x-i));
  }
  // Front left/right, hind left/right. The canter shares one diagonal beat.
  const phases=[[.5,0,0,.5],[.57,.28,0,.28],[.66,.49,0,.16]];
  function offsetAt(i,g) {
    const j=g<1?0:1;
    return phases[j][i]+(phases[j+1][i]-phases[j][i])*(g-j);
  }
  function legCycle(i,t,speed) { return cycleAt(t,speed)-offsetAt(i,gaitAt(t)); }
  function stance(g) { return .408-.101*g; }
  function reach(i,g) { return (i<2 ? .242:-.279)+.110+.018*g; }
  function torso(state,phase,g) {
    const b=state.bones;
    const a=phase*Math.PI*2;
    const bend=Math.sin(a-.52)*g;
    b.Root.position.z=0;
    b.Root.position.y=-.025+.011*Math.cos(2*a+.52)+.004*bend;
    b.Hips.rotation.set(.042*bend,0,0);
    b.Spine.rotation.set(-.069*bend,0,0);
    b.Chest.rotation.set(.018*bend+.018*Math.sin(2*a-.6),0,0);
  }
  // Solve the elbow/knee in the sagittal plane after choosing the wrist/hock
  // angle. Bone lengths and the outward spacing of the four paws stay intact.
  function poseLeg(leg,i,clock,g,rootY,touch,retreat,extension,pressure) {
    const phase=clock-Math.floor(clock);
    const duty=stance(g);
    const u=Math.max(0,(phase-duty)/(1-duty));
    const arc=Math.sin(Math.PI*u);
    const lift=arc*arc;
    const stride=.22+.036*g+extension;
    const fore=i<2;
    // A planted paw travels linearly with the floor. Ease forward during
    // recovery and spread the two swing paths away from the belly.
    let z=reach(i,g)-stride*phase/duty+stride/duty*u*u*(3-2*u)
      +(fore ? .054 : -.024)*lift;
    let y=.017+(fore ? .062+.018*g : .076+.021*g)*lift;
    if(i===0){z+=(.42-z)*touch-.127*retreat;y+=(.148-y)*touch-pressure+.103*retreat;}
    let baseY=rootY,baseZ=0,pitch=0;
    for(const joint of leg.chain) {
      baseY+=joint.position.y*Math.cos(pitch)-joint.position.z*Math.sin(pitch);
      baseZ+=joint.position.z*Math.cos(pitch)+joint.position.y*Math.sin(pitch);
      if(joint!==leg.upper) pitch+=joint.rotation.x;
    }
    const dz=z-baseZ, down=baseY-y;
    const footAngle=Math.atan2(dz,down)+(fore ? .09:.27)-(fore ? .87 : .39)*lift*(1.21-u);
    const x=dz-leg.c*Math.sin(footAngle), h=down-leg.c*Math.cos(footAngle);
    const d=Math.max(.001,Math.hypot(x,h));
    const cosine=(leg.a*leg.a+d*d-leg.b*leg.b)/(2*leg.a*d);
    const first=Math.atan2(x,h)+(fore?-1:1)*Math.acos(Math.max(-1,Math.min(1,cosine)));
    const second=Math.atan2(x-leg.a*Math.sin(first),h-leg.a*Math.cos(first));
    const upper=leg.alpha-first, lower=leg.beta-second, ankle=leg.gamma-footAngle;
    leg.upper.rotation.set(upper-pitch,0,0);
    leg.lower.rotation.set(lower-upper,0,0);
    leg.ankle.rotation.set(ankle-lower,0,0);
    leg.paw.rotation.set(-ankle+.24*lift*(1-2*u),0,0);
  }

  const pawNames = ['Front_Paw_L', 'Front_Paw_R', 'Hind_Paw_L', 'Hind_Paw_R'];

  const motionStep = .125;
  const motionLength = Math.ceil(scenes[scenes.length - 1][0] / motionStep) + 2;
  const energyByTime = new Float32Array(motionLength);
  const driftByTime = new Float32Array(motionLength);
  for (let i = 1; i < motionLength; i++) {
    const time = i * motionStep;
    const lowAge = heroDogHitAge(heroDogLastHit(HUE_HERO_DOG_EVENTS.low, time), time);
    const highAge = heroDogHitAge(heroDogLastHit(HUE_HERO_DOG_EVENTS.attack, time), time);
    const quietAge = Math.min(lowAge, highAge);
    const target = 1 - Math.min(1, Math.max(0, (quietAge - .28) / .89));
    const previous = energyByTime[i - 1];
    energyByTime[i] = previous + (target - previous) * (target > previous ? .46 : .25);
    driftByTime[i] = driftByTime[i - 1] + (.26 + .74 * energyByTime[i]) * motionStep;
  }

  function timeSinceLine(lines, seconds) {
    for (let i = lines.length - 1; i >= 0; i--) {
      if (seconds >= lines[i]) return seconds - lines[i];
    }
    return Infinity;
  }

  function sceneAt(THREE, state, seconds, reduced, light) {
    let next = 1;
    while (next < scenes.length - 1 && seconds >= scenes[next][0] + 1.1) next++;
    const from = scenes[next - 1];
    const to = scenes[next];
    const boundary = to[0];
    const blend = next === scenes.length - 1
      ? THREE.MathUtils.smoothstep(seconds, from[0] + 1.1, boundary)
      : THREE.MathUtils.smoothstep(seconds, Math.max(from[0], boundary - 1.3), boundary + 1.1);
    for (let i = 1; i < from.length; i++) {
      state.sceneValues[i - 1] = THREE.MathUtils.lerp(from[i], to[i], blend);
    }
    let accent = 0;
    for (const at of accents) {
      const elapsed = seconds - at;
      const pulse = THREE.MathUtils.smoothstep(elapsed, 0, .26) *
        (1 - THREE.MathUtils.smoothstep(elapsed, .58, at === 190.03 ? 3.1 : 1.8));
      accent = Math.max(accent, pulse);
    }
    const lastLine = seconds - 190.03;
    const sweep = THREE.MathUtils.smoothstep(lastLine, 0, 2.15);
    const [rim, layers, arcs, backlight, ground, open] = state.sceneValues;
    const motionIndex = Math.min(motionLength - 1, seconds / motionStep);
    const index = Math.min(motionLength - 2, Math.floor(motionIndex));
    const mix = motionIndex - index;
    const energy = THREE.MathUtils.lerp(energyByTime[index], energyByTime[index + 1], mix);
    const drift = THREE.MathUtils.lerp(driftByTime[index], driftByTime[index + 1], mix);
    const litRim = rim * (.52 + .48 * energy) + accent * (reduced ? .11 : .30);
    state.rimLight.value = Math.min(1, THREE.MathUtils.lerp(.15, litRim, light));
    state.sideLight.value = THREE.MathUtils.lerp(.59, (.70 + .20 * rim) * (.45 + .55 * energy), light);

    const firstAge = timeSinceLine(firstChorus, seconds);
    const firstSweep = THREE.MathUtils.smoothstep(firstAge, 0, 1.15);
    const firstGlow = THREE.MathUtils.smoothstep(firstAge, 0, .16) *
      (1 - THREE.MathUtils.smoothstep(firstAge, .65, 1.45));
    const finalGlow = lastLine >= 0 && lastLine < 3.1 ? accent : 0;
    state.lightSweep.value.set(finalGlow > 0 ? sweep : firstSweep,
      (finalGlow > 0 ? finalGlow : firstGlow * (reduced ? .23 : .59)) * light);
    const secondAge = timeSinceLine(secondChorus, seconds);
    const secondWeight = 1 - THREE.MathUtils.smoothstep(seconds, 176.4, 178.1);
    const scenery = state.scenery.material.uniforms;
    scenery.uAtmosphere.value.set(layers * (.54 + .46 * energy), arcs, backlight, open);
    scenery.uMotion.value.set(seconds * (reduced ? .20 : 1), accent * light * (reduced ? .3 : 1));
    scenery.uBeamGain.value = .57 * light;
    state.soundLight.value = light;
    scenery.uDrift.value = drift * (reduced ? .20 : 1);
    scenery.uChorusArcs.value.set(Number.isFinite(secondAge) ? secondAge * (reduced ? .48 : 1) : 0,
      Number.isFinite(secondAge) ? secondWeight : 0);
    const attack = heroDogLastHit(HUE_HERO_DOG_EVENTS.attack, seconds);
    const attackAge = heroDogHitAge(attack, seconds);
    const damp = reduced ? .27 : 1;
    const edgePulse = heroDogHitEnvelope(attack, attackAge, .055, .32) * damp;
    state.edgeBeat.value.set(edgePulse * light * (.24 + .48 * rim), Math.min(1, attackAge / .32));
    const mid=heroDogLastHit(midOnsets,seconds),air=heroDogLastHit(airOnsets,seconds);
    const hit=heroDogHitEnvelope(mid,heroDogHitAge(mid,seconds),.04,.49)*light*damp;
    const spark=heroDogHitEnvelope(air,heroDogHitAge(air,seconds),.028,.23)*light*damp;
    const push=ramp(seconds,60.25,63.72)*(1-ramp(seconds,97,101.25));
    const struggle=ramp(seconds,118.24,123.88)*(1-ramp(seconds,156.1,159.15));
    const free=ramp(seconds,190.03,192.14)*(1-ramp(seconds,204.62,219));
    const force=push*.73+struggle+free;
    scenery.uScore.value.set(force*light*damp,seconds>=190.03?1:0,hit,spark);
    scenery.uEcho.value.set(seconds,light*damp);
    scenery.uBeamGain.value*=1-.62*ramp(seconds,175.84,176.74)*(1-ramp(seconds,176.97,177.58));
    state.edgeBeat.value.x+=.39*spark;
    state.sideLight.value+=.18*hit;
    state.groundStrength = ground;
  }

  function makeScenery(THREE, state) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      toneMapped: false,
      uniforms: {
        uOpacity: state.opacity,
        uAtmosphere: { value: new THREE.Vector4() },
        uMotion: { value: new THREE.Vector2() },
        uBeamGain: { value: 0 },
        uScore: { value: new THREE.Vector4() },
        uEcho: { value: new THREE.Vector2() },
        uChorusArcs: { value: new THREE.Vector2() },
        uDrift: { value: 0 },
        uFloor: { value: new THREE.Vector4() },
        uPaws: { value: state.contacts },
        uAspect: { value: 1 }
      },
      vertexShader: `
        varying vec2 screenUV;
        void main() {
          screenUV = uv;
          gl_Position = vec4(position.xy, .99996, 1.);
        }
      `,
      fragmentShader: `
        varying vec2 screenUV;
        uniform vec4 uAtmosphere, uFloor, uScore;
        uniform vec4 uPaws[4];
        uniform vec2 uMotion, uChorusArcs, uEcho;
        uniform float uAspect, uOpacity, uDrift, uBeamGain;
        float falloff(float x) { return exp(-x * x); }

        void main() {
          float layers = uAtmosphere.x;
          float arches = uAtmosphere.y * uBeamGain;
          float key = uAtmosphere.z * uBeamGain;
          float openness = uAtmosphere.w;
          float t = uDrift;
          float accent = uMotion.y;
          vec2 uv = screenUV;
          vec2 p = (uv - vec2(uFloor.x, uFloor.y)) * vec2(uAspect, 1.);
          float under = max(0., -p.y);

          // The close ground drifts quicker than the distant illumination.
          float farRibbon = falloff((p.y - .17 - .115 * sin(p.x * 1.8 - t * .22)) / .105);
          float nearerRibbon = falloff((p.y - .044 - .05 * sin(p.x * 2.7 - t * .59)) / .052);
          float track = pow(.5 + .5 * cos(p.x * 23. - t * 4.25 + under * 12.), 3.);
          track *= smoothstep(.015, .07, under) * (1. - smoothstep(.17, .36, under)) * falloff(p.x * .91);
          vec3 paper = vec3(.985, .990, .999);
          paper -= vec3(.052, .043, .025) * farRibbon * (.35 + layers * .57) * uBeamGain;
          paper -= vec3(.076, .046, .022) * nearerRibbon * layers * uBeamGain;
          paper -= vec3(.027, .020, .010) * track * layers * uBeamGain;
          float boundary = smoothstep(.24 + openness * .35, 1.42, abs(p.x + .12));
          paper -= vec3(.070, .053, .034) * boundary * (1. - openness) * falloff((p.y - .09) * 3.);

          // Pale glass arches expand toward the viewer during the second chorus.
          if (arches > .01) {
            for (int i = 0; i < 3; i++) {
              float continuousPhase = fract(t * .19 + float(i) / 3.);
              float phrasePhase = clamp((uChorusArcs.x - float(i) * .37) / 2.35, 0., 1.);
              float phase = mix(continuousPhase, phrasePhase, uChorusArcs.y);
              vec2 center = vec2(-.19 + phase * .27, .035);
              float distanceToArch = length((p - center) * vec2(.91, 1.45)) - (.11 + phase * 1.23);
              float fade = smoothstep(0., .18, phase) * (1. - smoothstep(.66, 1., phase));
              float arch = falloff(distanceToArch / (.014 + phase * .014));
              paper -= vec3(.054, .045, .028) * arch * fade * arches;
              paper += vec3(.025, .023, .021) *
                falloff((distanceToArch + .014) / .012) * fade * arches;
            }
          }

          float beam = falloff((p.x + (p.y - .19) * .80 - .21 + .18 * sin(t * .35)) / (.17 + .22 * key));
          float wash = .68 * key * beam * falloff((p.y - .20) / .34);
          paper = mix(paper, vec3(1., .999, .994), min(.96, wash + accent * beam * .32));

          // Defocused memories on the floor, moving with its perspective.
          if(uEcho.x>118. && uEcho.x<159. && under>.003){
            vec2 q=vec2(p.x,under*3.8);
            q.x+=.013*sin(under*160.+t*5.);
            for(int i=0;i<3;i++){
              float age=uEcho.x-(i==0?123.88:(i==1?139.84:156.1));
              if(abs(age)>2.6)continue;
              vec2 v=q-vec2(age*.26,.25+.032*sin(t));
              v.y-=.15*v.x;
              vec2 a=abs(v);
              float ring=abs(length(v)-.108);
              float shaft=max(a.x-.127,a.y-.021);
              float tip=length(vec2(a.x-.121,abs(a.y-.026)))-.033;
              float bone=min(shaft,tip);
              float cup=max(a.x-.095+.35*v.y,a.y-.043);
              float dist=i==0?bone:(i==1?ring:cup);
              float weight=falloff(age*.69)*uEcho.y;
              paper-=vec3(.17,.135,.078)*falloff(max(dist,0.)/.026)*weight;
              paper+=.08*weight*falloff((dist+.006)/.015);
            }
          }
          // Two translucent, curved surfaces with different depth and speed.
          float mist=falloff((p.y-.225-.079*sin(2.7*p.x+.39*t))/.244);
          paper-=mix(vec3(.106,.057,.012),vec3(.01,.071,.088),.5+.47*sin(p.x*3.+t*.36))*mist*uBeamGain;
          for(int j=0;j<2;j++){
            float l=float(j);
            float height=.15+.18*l+.108*sin(2.3*p.x+t*.43+l*2.4)+.034*sin(t*.9-p.x*3.2);
            float v=p.y-height;
            float body=falloff(v/(.031+l*.041));
            float edge=falloff((v-.016)/(.004+.006*l));
            float reach=falloff((p.x-.46*sin(.41*t+3.*l))*.97);
            paper+=reach*uBeamGain*(.19*edge-vec3(.156,.113,.05)*body)*(.62+.65*uScore.z);
          }
          float pass=fract(t*.137);
          float veil=falloff((p.x+.53*p.y+1.6-3.2*pass)/.138)*mist;
          paper=mix(paper,vec3(1.,.985,.946),veil*.75*uBeamGain);
          // Opposing light runs against the dog until release. The same strips
          // are sampled through the body in the background pass.
          if(uScore.x>.001){
            float spread=smoothstep(190.,196.,uEcho.x);
            float h=p.y-.19;
            float focus=falloff(h*3.9);
            for(int j=0;j<4;j++){
              float i=float(j);
              float slope=mix(.65,-.48,uScore.y)+.21*sin(i*4.+t*.52);
              float flight=smoothstep(196.,198.,uEcho.x)*(1.-smoothstep(207.,214.,uEcho.x));
              float x=p.x+h*slope;
              float drive=t*(.49+i*.09);
              // Crossfade the two fields. Never scale an accumulated phase by a fade.
              float axis=fract((x+mix(-drive,drive,uScore.y))*.61+i*.287)-.5;
              float fan=(i-1.5)*spread;
              float stream=h*1.67-.10*p.x+.028*sin(3.3*p.x+i+t)-.034+fan*(.16+.085*p.x);
              axis+=.048*spread*fan*falloff(h*2.6);
              float trail=falloff((p.x-.95+1.8*fract(t*.73+i*.38))/.49);
              stream+=.02*sin(i*3.+t*.61);
              float width=.022+i*.009+.018*uScore.z;
              float bar=mix(falloff(axis/width),falloff(stream/width),flight);
              vec3 ink=mix(vec3(.43,.22,.056),vec3(.04,.29,.35),.5+.5*cos(3.7*i+t*.73));
              float amp=focus*uScore.x*(.36+.28*uScore.z)*mix(1.,.31+trail*1.8,flight);
              paper-=ink*amp*(bar+.31*mix(falloff(axis/(width*2.35)),falloff(stream/(width*2.35)),flight));
              paper+=amp*(.14+.31*uScore.w)*mix(falloff((axis-width*.54)/.005),falloff((stream-width*.54)/.005),flight);
            }
          }
          float lift=falloff((uEcho.x-182.86)*2.7)*uEcho.y;
          paper+=vec3(.12,.11,.075)*lift*falloff((p.y-.34)*3.)*falloff(p.x*2.6);
          float groundShadow = falloff(p.x / max(.02, uFloor.z)) * falloff(p.y / .024);
          float paws = 0.;
          for (int i = 0; i < 4; i++) {
            vec2 delta = (uv - uPaws[i].xy) * vec2(uAspect, 1.);
            float width = max(.009, uPaws[i].w);
            paws += uPaws[i].z * falloff(delta.x / width) * falloff(delta.y / (width * .38));
          }
          paper -= vec3(.16, .14, .11) * (groundShadow * uFloor.w * .42 + min(1., paws) * .64);
          float layoutFade = smoothstep(0., .22, uv.y) * (1. - smoothstep(.83, 1., uv.y));
          paper=mix(paper,vec3(1.),smoothstep(208.,221.8,uEcho.x));
          gl_FragColor = vec4(clamp(paper, 0., 1.), uOpacity * layoutFade);
        }
      `
    }));
    mesh.frustumCulled = false;
    // Draw the white scenery beneath the original wall ribbons in both render passes.
    mesh.renderOrder = -2.2;
    mesh.layers.enable(backdropLayer);
    return mesh;
  }

  function smoothRunClip(THREE, clip) {
    const previous = new THREE.Quaternion();
    const current = new THREE.Quaternion();
    const following = new THREE.Quaternion();
    for (const track of clip.tracks) {
      const keys = track.times.length - 1;
      if (keys < 3) continue;
      const source = track.values.slice();
      if (track.ValueTypeName === 'quaternion') {
        const limbs = /(?:Front|Hind)_(?:Upper|Lower|Pastern)/.test(track.name);
        const blend = limbs ? .38 : .30;
        for (let step = 0; step < keys; step++) {
          previous.fromArray(source, ((step + keys - 1) % keys) * 4);
          following.fromArray(source, ((step + 1) % keys) * 4);
          current.fromArray(source, step * 4);
          current.slerp(previous.slerp(following, .5), blend).normalize().toArray(track.values, step * 4);
        }
        track.values.set(track.values.subarray(0, 4), keys * 4);
      } else if (track.name === 'Root.position') {
        let mean = 0;
        for (let step = 0; step < keys; step++) mean += source[step * 3 + 1] / keys;
        for (let step = 0; step < keys; step++) {
          const before = source[((step + keys - 1) % keys) * 3 + 1];
          const after = source[((step + 1) % keys) * 3 + 1];
          const filtered = source[step * 3 + 1] * .6 + (before + after) * .2;
          track.values[step * 3 + 1] = mean + (filtered - mean) * .58;
        }
        track.values[keys * 3 + 1] = track.values[1];
      }
    }
  }

  function calibrateStance(THREE, state, dog, clip) {
    const samples = 96;
    state.neckTrace=new Float32Array(samples*3*3);
    state.bones={};
    for(const name of ['Root','Hips','Spine','Chest']) state.bones[name]=dog.getObjectByName(name);
    const length=b=>Math.hypot(b.position.y,b.position.z);
    const angle=b=>Math.atan2(b.position.z,-b.position.y);
    state.legs=state.paws.map(paw=>{
      const ankle=paw.parent,lower=ankle.parent,upper=lower.parent;
      const chain=[upper];
      while(chain[0].parent!==state.bones.Root) chain.unshift(chain[0].parent);
      return {paw,ankle,lower,upper,chain,a:length(lower),b:length(ankle),c:length(paw),
        alpha:angle(lower),beta:angle(ankle),gamma:angle(paw)};
    });
    const body = state.body;
    const attrs = body.geometry.attributes;
    // r128 CPU getters expose raw UNORM16 weights. Match the normalized GPU skin.
    const weights = new THREE.Vector4().fromBufferAttribute(attrs.skinWeight,state.clasp);
    weights.divideScalar(weights.x+weights.y+weights.z+weights.w);
    const indices = new THREE.Vector4().fromBufferAttribute(attrs.skinIndex,state.clasp);
    const bind = new THREE.Vector3().fromBufferAttribute(attrs.position,state.clasp).applyMatrix4(body.bindMatrix);
    // Read the clasp from the actual pose while connected. Keep the sampled
    // trace for delayed link motion and deterministic post-break trajectories.
    state.liveClasp=()=>{
      state.anchor.set(0,0,0);
      for(let j=0;j<4;j++){
        const bone=indices.getComponent(j);
        state.foot.copy(bind).applyMatrix4(body.skeleton.boneInverses[bone])
          .applyMatrix4(body.skeleton.bones[bone].matrixWorld);
        state.anchor.addScaledVector(state.foot,weights.getComponent(j));
      }
    };
    for(let mode=0;mode<3;mode++) for(let step=0;step<samples;step++) {
      state.mixer.setTime(clip.duration*step/samples);
      torso(state,step/samples,mode);
      dog.updateMatrixWorld(true);
      state.liveClasp();
      state.anchor.toArray(state.neckTrace,(mode*samples+step)*3);
    }
    state.groundLevel=0;
    state.runDuration=clip.duration;
    state.landings=state.legs.map(leg=>({z:leg.upper.position.x+leg.lower.position.x+leg.ankle.position.x+leg.paw.position.x}));
  }

  function neckAt(state,t,speed,axis) {
    const size=state.neckTrace.length/9;
    const phase=cycleAt(t,speed);
    const f=(phase-Math.floor(phase))*size;
    const i=Math.floor(f),j=(i+1)%size;
    const g=gaitAt(t),mode=g<1?0:1;
    const trace=state.neckTrace;
    const a=(mode*size+i)*3+axis,b=(mode*size+j)*3+axis;
    const v=trace[a]+(trace[b]-trace[a])*(f-i);
    const w=trace[a+size*3]+(trace[b+size*3]-trace[a+size*3])*(f-i);
    return v+(w-v)*(g-mode);
  }

  // World-space glass floor. Local XY in the plane maps to the dog's X and -Z.
  function makeGround(THREE, state) {
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 5.4), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false,
      uniforms: {
        exitRing:{value:0},impacts:{value:state.impacts},song:state.song, prints: { value: state.prints }, opacity: state.opacity, light: state.soundLight,
        floorUV: state.scenery.material.uniforms.uFloor, reflection: { value: state.reflection.texture },
        size: state.lensSize, pixel: state.pixelStep
      },
      vertexShader: `
        varying vec2 point;
        varying vec4 clip;
        void main() {
          point = vec2(position.x + .6,-position.y);
          clip = projectionMatrix * modelViewMatrix * vec4(position,1.);
          gl_Position = clip;
        }
      `,
      fragmentShader: `
        varying vec2 point;
        varying vec4 clip;
        uniform vec4 prints[8], floorUV;
        uniform vec3 impacts[6]; uniform float exitRing;
        uniform float opacity, light, size, song;
        uniform vec2 pixel;
        uniform sampler2D reflection;
        float bell(float x) { return exp(-x*x); }
        void main() {
          vec2 uv = clip.xy / clip.w * .5 + .5;
          float width = clamp(pixel.y / size * 2.4,.010,.026);
          float shade = .085 * bell(point.y * 4.) * bell(point.x * 1.95);
          vec2 rippleSlope=vec2(0.);
          float crestSum=0.,interference=0.;
          float shine = 0.;
          vec3 tint = vec3(0.);
          for(int i=0;i<8;i++){
            vec4 hit = prints[i];
            if(hit.w <= 0.) continue;
            vec2 d = point - hit.xy;
            float r = length(d);
            r*=1.+.031*sin(5.*atan(d.y,d.x+.000001)+float(i/2))+.026*d.x;
            float age = hit.z;
            float wave = (.32 + .26 * hit.w + .11*smoothstep(118.,157.,song)) * age * (1.7 - .7 * age);
            if(r > wave + .10) continue;
            float fade = hit.w * (1. - smoothstep(.12,1.,age));
            float crest = (r - wave) / width;
            float grazing = d.x / max(.001,r);
            float arc = .30 + .70 * abs(grazing * .68 - .72 * d.y / max(.001,r));
            float weight = fade * arc;
            float echo = smoothstep(.60,.94,hit.w) * smoothstep(.17,.32,age);
            float ridge = bell(crest) + echo * .55 * bell(crest + 3.8);
            float crestEnergy=weight*ridge;
            interference+=crestSum*crestEnergy;
            crestSum+=crestEnergy;
            rippleSlope+=weight*d/max(.002,r)*crest*bell(crest*.78);
            float spot = bell(d.x/.074) * bell(d.y/.048) * bell(age/.15);
            spot+=.62*bell((r-.039)/.012)*bell(age/.16)*abs(grazing);
            shade += weight * (.57 * bell((crest - 1.65)*.69) + .21 * bell((crest + 1.8)*.54));
            float afterglow=smoothstep(190.,192.,song)*(1.-smoothstep(209.,215.,song))*fade*1.34;
            float printGlow=afterglow*bell(d.x/.094)*bell(d.y/.059);
            tint+=printGlow*vec3(bell((d.x+.042)*20.),bell(d.x*21.),bell((d.x-.042)*20.))*1.8;
            shine += printGlow*.74 + weight * ridge + spot * fade * 1.25;
            tint += weight * vec3(bell(crest-1.1),bell(crest),bell(crest+1.1)) * (.38 + .62 * abs(grazing))*(1.+.68*smoothstep(118.,157.,song)+.58*smoothstep(190.,191.,song));
          }
          shine+=min(.45,interference*1.62);
          tint+=vec3(.48,.64,.9)*min(.38,interference);
          float propAge=song<50.?song-21.92:(song<100.?song-59.06:song-183.33);
          if(propAge>0. && propAge<.52){
            vec2 origin=song<50.?vec2(-.309,.049):(song<100.?vec2(-.22,.12):vec2(.52,.16));
            float k=(length(point-origin-vec2(.58*propAge,0.))-.49*propAge)/width;
            float a=1.-smoothstep(.04,.52,propAge);
            shade+=.33*a*bell(k+1.2);
            shine+=.45*a*bell(k);
          }
          float impact=min(abs(song-22.68),min(abs(song-170.72),abs(song-183.29)));
          if(impact<.57 && ((song>=22.68&&song<24.)||(song>=170.72&&song<172.)||song>=183.29)){
            float k=(length(point-vec2(-.31+impact*.6,.05))-.68*impact)/width;
            tint+=vec3(bell(k-1.),bell(k),bell(k+1.))*(1.-smoothstep(.04,.57,impact));
          }
          if(song>188.72 && song<190.03){
            for(int i=0;i<6;i++){
              vec2 origin=impacts[i].xy;
              float a=impacts[i].z;
              if(a<0. || a>.68)continue;
              float k=(length(point-origin)-a*.54)/width;
              float weight=(1.-smoothstep(.05,.68,a))*.62;
              shine+=weight*bell(k);
              shade+=weight*.55*bell(k+1.9);
            }
          }
          float release = song-190.03;
          if(release>0. && release<1.65){
            float r = length(point-vec2(-.23,0.));
            float k = (r - 1.34*release/(.56+release))/width;
            float strength = (1.-smoothstep(.22,1.65,release)) * smoothstep(.0,.04,release);
            shade += .64*strength*bell((k-2.)*.52);
            shine += strength*(bell(k)+.36*bell(k+5.));
            tint += strength*vec3(bell(k-1.),bell(k),bell(k+1.));
          }
          float below=(floorUV.y-uv.y)/size;
          float reflectionWeight=0.;
          vec3 reflected=vec3(0.);
          if(below>0. && below<.56) {
            // Narrow, contact-sharp footprint widening in the rough floor.
            vec2 centre=vec2(uv.x,floorUV.y+size*below*1.57);
            vec2 unit=size*vec2(pixel.x/pixel.y,1.);
            centre+=unit*.057*rippleSlope;
            centre+=unit*vec2(.012*sin(point.x*24.+point.y*18.),.032)*(shine-.35*shade);
            vec2 radius=unit*(.004+.108*below);
            vec4 frost=.28*texture2D(reflection,centre);
            for(int i=0;i<6;i++){
              float a=float(i)*2.39996;
              frost+=.12*texture2D(reflection,centre+radius*vec2(cos(a),sin(a))*(.62+.16*float(i)));
            }
            reflected=mix(vec3(.38,.48,.62),frost.rgb/max(.01,frost.a),.46);
            reflectionWeight=frost.a*.29*(1.-smoothstep(.012,.49,below))*smoothstep(0.,.014,below);
          }
          float edge = (1.-smoothstep(2.28,2.68,abs(point.y))) * (1.-smoothstep(1.44,1.79,abs(point.x-.6)));
          float alpha = min(.88,shade + shine + .32*length(tint));
          vec3 col = mix(vec3(.23,.32,.45),vec3(1.),min(1.,shine*1.65));
          col += tint * .94;
          float quiet=smoothstep(211.,217.,song);
          alpha*=light;
          float wet=reflectionWeight*(1.-alpha)*max(light,.69*quiet);
          col=(col*alpha+reflected*wet)/max(.001,alpha+wet);
          float coverage=(alpha+wet)*edge*opacity;
          if(song>218.1){
            float age=song-218.1;
            float arc=(length(point-vec2(-.13,.04))-.105-.24*age)/width;
            float echo=exitRing*smoothstep(0.,.43,age)*(1.-smoothstep(1.01,3.61,age));
            float last=echo*(.37*bell(arc)+.14*bell((arc-2.2)*.67))*edge;
            col=mix(col,vec3(.36,.55,.76)+.19*vec3(bell(arc-1.),bell(arc),bell(arc+1.)),last/max(.001,last+coverage));
            coverage+=last;
          }
          gl_FragColor=vec4(col,min(1.,coverage));
        }
      `
    }));
    ground.name = 'hue-dog-ground';
    ground.rotation.x = -Math.PI / 2;
    ground.renderOrder = -1.5;
    // The floor samples the current reflection after the refracted backdrop pass.
    return ground;
  }

  function updateGround(state, seconds, speed, reduced) {
    let contact=-1,weight=0;
    for(let i=0;i<4;i++) {
      const paw=state.landings[i];
      const cycle=Math.floor(legCycle(i,seconds,speed));
      for(let n=0;n<2;n++) {
        // Invert the same continuous paw clock used by the IK solver.
        const print=state.prints[i*2+n];
        print.w=0;
        if(cycle-n < legCycle(i,0,speed)) continue;
        let lo=Math.max(0,seconds-1.3), hi=seconds;
        for(let k=0;k<14;k++) {
          const mid=(lo+hi)*.5;
          if(legCycle(i,mid,speed)<cycle-n) lo=mid;
          else hi=mid;
        }
        const at=hi;
        const age = seconds - at;
        if (age > .94 || jump(at)>.025 || (i===0 && (Math.abs(at-48.92)<.42||Math.abs(at-161.07)<.42))) continue;
        const kick = heroDogLastHit(HUE_HERO_DOG_EVENTS.low,at + .045);
        const strength = kick ? (kick % 10) / 9 * Math.exp(-Math.abs(heroDogHitAge(kick,at)) * 8) : 0;
        const power = (.34 + .66 * strength) * (reduced ? .45 : 1);
        const duration = Math.min(.94,.68 + .55 * power);
        if (age >= duration) continue;
        const g=gaitAt(at);
        const elapsed=cycleAt(seconds,speed)-cycleAt(at,speed);
        const travel=(.22+.036*g+freeStride(at,reduced))*(Math.min(1,elapsed/stance(g)) +
          Math.max(0,elapsed-stance(g))*2.45);
        print.set(-reach(i,g)+travel,paw.z,age / duration,power);
        if(at>contact){contact=at;weight=power;}
      }
    }
    if(window.__hueResponse)window.__hueResponse.cue(7,seconds,contact,weight,seconds-176.97);
  }

  // Each bevelled tile stays in the same instance slot through fitting and release.
  function makeCollar(T,s,parent){
    const collar=s.collar=new T.Group();
    collar.name='hue-crystal-collar';
    parent.add(collar);
    const radius=.086, count=9, step=Math.PI/count;
    const profile=[[.006,-.014],[.006,.014],[.003,.019],[-.004,.019],
      [-.006,.015],[-.006,-.015],[-.004,-.019],[.003,-.019]];
    const vertices=[];
    function vertex(i,j){
      const [dr,y]=profile[j%8],a=(i-.5)*(step-.004);
      return [(radius+dr)*Math.cos(a)-radius,y,(radius+dr)*Math.sin(a)];
    }
    for(let j=0;j<8;j++){
      const a=vertex(0,j),b=vertex(1,j),c=vertex(1,j+1),d=vertex(0,j+1);
      vertices.push(...a,...d,...b,...b,...d,...c);
      if(j>0 && j<7)vertices.push(...vertex(0,0),...d,...a,...vertex(1,0),...b,...c);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.computeVertexNormals();
    const fit={value:0},mat=new T.ShaderMaterial({
      uniforms:{song:s.song,beat:s.edgeBeat,opacity:s.opacity,fit,wall:{value:s.background.texture}},
      transparent:true,depthWrite:false,toneMapped:false,
      vertexShader:`
        varying vec3 N,P;
        varying vec4 screen;
        void main(){
          P=position;
          vec4 q=vec4(position,1.);
          vec3 n=normal;
          #ifdef USE_INSTANCING
            q=instanceMatrix*q;
            n=mat3(instanceMatrix)*n;
          #endif
          N=normalMatrix*n;
          screen=projectionMatrix*modelViewMatrix*q;
          gl_Position=screen;
        }`,
      fragmentShader:`
        varying vec3 N,P;
        varying vec4 screen;
        uniform sampler2D wall;
        uniform float song,opacity,fit;
        uniform vec2 beat;
        void main(){
          vec3 n=normalize(N);
          vec2 uv=.5+.5*screen.xy/screen.w;
          vec3 bg=texture2D(wall,clamp(uv-.031*n.xy,.001,.999)).rgb;
          vec3 r=reflect(vec3(0.,0.,-1.),n);
          float l=dot(r,vec3(-.45,.81,.33))+.092*sin(song*2.);
          float key=exp(-99.*(l-.56)*(l-.56));
          float bevel=smoothstep(.013,.018,abs(P.y));
          float edge=1.-smoothstep(.0003,.002,abs(abs(P.z)-.014));
          float facet=exp(-abs(P.z+.42*P.y-.005*sin(song*3.4))*390.);
          vec3 f=vec3(l)-vec3(-.51,-.42,-.33);
          float lock=exp(-abs(song-30.43)*15.);
          float stress=smoothstep(60.,168.,song)*.26+.55*smoothstep(186.6,190.,song);
          float cut=abs(P.y+.004*sin(P.z*274.)+.002*sin(P.z*682.));
          vec3 c=mix(bg*vec3(.68,.87,.99),vec3(.09,.22,.36),.41+.29*r.x);
          c+=vec3(.23,.29,.34)*(facet+.52*edge)+vec3(.23,.14,.049)*bevel*key;
          c+=vec3(.91,.97,1.)*(.38*bevel+.61*key+.26*lock+stress*(1.-smoothstep(.0003,.0016,cut)));
          c+=exp(-146.*f*f)*(.29+.36*beat.x);
          gl_FragColor=vec4(c,opacity*fit*(.86+.13*bevel));
        }`
    });
    const halves=[-1,1].map(side=>{
      const m=new T.InstancedMesh(geo,mat,count);
      m.name=side<0?'collar-far':'collar-near';
      m.frustumCulled=false;
      m.renderOrder=side<0?-1.38:-1.14;
      m.layers.enable(reflectionLayer);
      collar.add(m);
      return m;
    });
    const bail=new T.Mesh(new T.TorusGeometry(.019,.0055,8,24),mat);
    bail.name='collar-bail';bail.renderOrder=-1.12;
    collar.add(bail);
    const obj=new T.Object3D();
    const throat=new T.Vector3(),rear=new T.Vector3();
    let index=0,best=Infinity;
    const attrs=s.body.geometry.attributes;
    for(let i=0;i<attrs.position.count;i++){
      throat.fromBufferAttribute(attrs.position,i);
      const d=Math.hypot(throat.x,throat.y-.552,throat.z-.346);
      if(d<best){index=i;best=d;}
    }
    const bind=throat.fromBufferAttribute(attrs.position,index).applyMatrix4(s.body.bindMatrix).clone();
    const ids=new T.Vector4().fromBufferAttribute(attrs.skinIndex,index);
    const w=new T.Vector4().fromBufferAttribute(attrs.skinWeight,index);
    w.divideScalar(w.x+w.y+w.z+w.w);
    s.poseCollar=(t,scale,reduced)=>{
      const age=Math.max(0,t-190.03);
      collar.visible=age<1.32;
      if(!collar.visible)return;
      const damp=reduced ? .29:1;
      // The leash carries the open collar. Its final tug travels through the links.
      const approach=Math.pow(1-ramp(t,29.19,30.22),1.32);
      const open=1-ramp(t,29.73,30.43);
      const tug=bell((t-30.64)/.105)-.43*bell((t-30.86)/.14);
      fit.value=ramp(t,29.19,29.48)*(1-ramp(age,.91,1.32));
      if(age<.12){
        s.liveClasp();rear.copy(s.root.worldToLocal(s.anchor)).divideScalar(scale);
        throat.set(0,0,0);
        for(let j=0;j<4;j++){
          const b=ids.getComponent(j);
          s.foot.copy(bind).applyMatrix4(s.body.skeleton.boneInverses[b]).applyMatrix4(s.body.skeleton.bones[b].matrixWorld);
          throat.addScaledVector(s.foot,w.getComponent(j));
        }
        s.root.worldToLocal(throat).divideScalar(scale);
      }
      if(age>0){
        const speed=reduced ? .55:1;
        const freeze=ramp(age,0,.12);
        s.foot.set(-neckAt(s,190.03,speed,2),neckAt(s,190.03,speed,1),neckAt(s,190.03,speed,0));
        rear.lerp(s.foot,freeze);s.foot.x-=.157;s.foot.y-=.061;throat.lerp(s.foot,freeze);
      }
      const angle=Math.atan2(rear.y-throat.y,rear.x-throat.x);
      const r=Math.max(.078,Math.min(.105,throat.distanceTo(rear)*.5+.007));
      collar.position.lerpVectors(rear,throat,.5);
      collar.position.x+=damp*(approach*.306+age*.83+.006*tug);
      collar.position.y+=damp*(approach*.116+.031*Math.sin(approach*Math.PI)+.004*tug);
      const tilt=angle+damp*(approach*.24+.044*Math.sin(approach*5)+.035*tug);
      const pitch=(.095+.86*(1-ramp(t,29.67,30.37)))*(1-ramp(age,0,.11));
      collar.rotation.set(pitch,0,tilt,'ZXY');
      collar.scale.x=r/radius;
      for(let k=0;k<2;k++){
        const side=k*2-1, swing=side*open*.79;
        for(let i=0;i<count;i++){
          const a=side*(i+.5)*step;
          const center=a-swing,seed=(k*count+i)*2.4;
          const dt=Math.max(0,age-.004*i)*damp;
          const x=radius*(1-Math.cos(swing)+Math.cos(center));
          const z=radius*(Math.sin(swing)+Math.sin(center));
          obj.position.set(x,0,z);
          if(dt>0){
            // Gravity and bounce are vertical in stage space even when the neck tilts.
            const cs=Math.cos(tilt),sn=Math.sin(tilt);
            const h=collar.position.y+x*collar.scale.x*sn-.018;
            const vy=.34+.48*Math.sin(seed);
            const land=(vy+Math.sqrt(vy*vy+8.4*h))/4.2;
            const air=Math.min(dt,land),bounce=Math.max(0,dt-land);
            const dy=air*(vy-2.1*air)+Math.max(0,bounce*(.34-2.1*bounce));
            const dx=(air+.08*(1-Math.exp(-8*bounce)))*.51*Math.cos(seed);
            obj.position.set(x+(cs*dx+sn*dy)/collar.scale.x,cs*dy-sn*dx,z+air*.38*Math.sin(seed+.83));
          }
          obj.rotation.set(dt*(5+3*Math.cos(seed)),-center+dt*(4+i),dt*side*5);
          const settle=.5+.5*Math.sin(seed*4.13);
          obj.scale.setScalar(1-ramp(age,.64+.28*settle,1.03+.28*settle));
          obj.updateMatrix();halves[k].setMatrixAt(i,obj.matrix);
        }
        halves[k].instanceMatrix.needsUpdate=true;
      }
      const elapsed=age*damp;
      const fall=Math.max(elapsed*(.34-2.1*elapsed),.023-collar.position.y-.102*collar.scale.x*Math.sin(tilt));
      bail.position.set(.102+fall*Math.sin(tilt)/collar.scale.x,.002+fall*Math.cos(tilt),.011);
      bail.scale.setScalar(1-ramp(age,.63,1.23));
      bail.rotation.y=.34*Math.sin(t*5)*damp+age*7;
      bail.rotation.x=age*8;
      if(t<176.97){
        s.anchor.copy(bail.position).multiply(collar.scale).applyQuaternion(collar.quaternion).add(collar.position);
      }
    };
  }

  function makeTether(THREE,state) {
    const group = state.tether = new THREE.Group();
    group.userData.rackSubject=true;state.root.add(group);
    const pos = state.body.geometry.attributes.position;
    const point = state.anchor = new THREE.Vector3();
    let best = Infinity;
    for (let i=0;i<pos.count;i++) {
      point.fromBufferAttribute(pos,i);
      const distance = Math.hypot(point.x,point.y-.61,point.z-.175);
      if (distance < best) { best = distance; state.clasp = i; }
    }
    makeCollar(THREE,state,group);
    // Stretch the ring centreline into an oval while keeping a round glass tube.
    const geometry = new THREE.TorusGeometry(.026,.0086,8,24);
    const vertices = geometry.attributes.position;
    for (let i=0;i<vertices.count;i++) {
      const angle=geometry.attributes.uv.getX(i)*Math.PI*2;
      vertices.setX(i,vertices.getX(i)+.026*Math.cos(angle));
    }
    geometry.computeVertexNormals();
    geometry.setAttribute('linkNumber',new THREE.InstancedBufferAttribute(Float32Array.from({length:44},(_,i)=>i),1));
    const cord = state.cord = new THREE.InstancedMesh(geometry,new THREE.ShaderMaterial({
      transparent:true, depthWrite:false, toneMapped:false,
      uniforms:{song:state.song,opacity:state.opacity,beat:state.edgeBeat,wall:{value:state.background.texture}},
      vertexShader:`
        varying vec3 face;
        varying vec4 clip;
        varying float along; varying vec3 ringCoord; attribute float linkNumber;
        void main(){
          face=normalMatrix*mat3(instanceMatrix)*normal;
          ringCoord=vec3(uv,linkNumber); along=instanceMatrix[3].x;
          clip=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
          gl_Position=clip;
        }`,
      fragmentShader:`
        varying vec3 face;
        varying vec4 clip;
        varying float along; varying vec3 ringCoord;
        uniform float song,opacity;
        uniform vec2 beat;
        uniform sampler2D wall;
        void main(){
          vec3 n=normalize(face);
          vec2 uv=clip.xy/clip.w*.5+.5;
          vec2 shift=n.xy*.018;
          vec3 behind=vec3(texture2D(wall,uv-shift*.78).r,texture2D(wall,uv-shift).g,texture2D(wall,uv-shift*1.22).b);
          float rim=1.-smoothstep(.08,.78,abs(n.z));
          float strip=dot(reflect(vec3(0.,0.,-1.),n),vec3(-.48,.83,.28));
          float sparkle=pow(max(0.,strip),14.);
          vec3 offsets=vec3(strip)-vec3(-.46,-.30,-.14);
          vec3 fire=exp(-52.*offsets*offsets);
          float snap=exp(-abs(song-176.97)*21.)*exp(-abs(along-.15)*8.);
          vec3 col=mix(behind*vec3(.58,.73,.88),vec3(.10,.22,.39),.82*rim);
          col+=fire*(.32+.24*beat.x)+vec3(.89,.97,1.)*(sparkle+.82*snap);
          float stress=smoothstep(60.25,63.72,song)*.42+smoothstep(118.24,156.1,song)*.58;
          float band=ringCoord.x+.022*sin(ringCoord.y*12.56)+.01*sin(ringCoord.y*31.4);
          float split=1.-smoothstep(.006,.034,min(abs(band-.23),abs(band-.71)));
          float fissure=(1.-step(.5,abs(ringCoord.z-4.)))*stress*(.15+split*(.83+smoothstep(174.,176.97,song)));
          col+=split*fire*.3*stress;
          float sweep=exp(-abs(along+.17-1.72*fract(song*.79)) * 12.);
          float wave=abs(abs(ringCoord.z-4.)-max(0.,song-176.97)*46.);
          col+=vec3(.83,.95,1.)*exp(-wave*1.43)*smoothstep(176.93,176.99,song);
          float focus=exp(-abs(along-.15-(176.97-song)*2.)*16.)*smoothstep(176.32,176.68,song);
          col+=vec3(.84,.96,1.)*(fissure*(.32+beat.x)+sweep*beat.x+.82*focus);
          float fade=smoothstep(29.19,29.48,song)*(1.-smoothstep(177.54,177.98,song));
          gl_FragColor=vec4(col,opacity*fade*(.83+.16*rim));
        }`
    }),44);
    cord.name='hue-crystal-chain';
    cord.renderOrder=-1.35;
    cord.frustumCulled=false;
    group.add(cord);
    state.snapPoint=new THREE.Vector3();
    const gem = new THREE.OctahedronGeometry(1);
    const chips = state.chips = new THREE.InstancedMesh(gem,new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,
      uniforms:{opacity:state.opacity,fade:{value:0}},
      vertexShader:`
        varying vec3 face;
        void main(){
          face=normalMatrix*mat3(instanceMatrix)*normal;
          gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        varying vec3 face;
        uniform float opacity,fade;
        void main(){
          vec3 n=normalize(face);
          float f=dot(n,normalize(vec3(-.6,.7,.35)));
          vec3 col=mix(vec3(.19,.32,.48),vec3(.94,.99,1.),abs(f));
          vec3 d=vec3(f)-vec3(.52,.64,.76);
          gl_FragColor=vec4(col+exp(-65.*d*d)*.52,opacity*fade*(.56+.39*abs(f)));
        }`
    }),36);
    state.dummy = new THREE.Object3D();
    state.linkPose = new THREE.Object3D();
    chips.frustumCulled=false;
    chips.renderOrder=-1.06;
    group.add(chips);
  }

  // Sample the measured neck motion with a propagation delay. Absolute song time
  // reconstructs the same tension and recoil after a seek, even at low frame rates.
  function neckY(state,time,speed) {
    return neckAt(state,time,speed,1)+jump(time);
  }

  function updateChain(state,t,reduced) {
    const cord=state.cord, obj=state.linkPose, a=state.anchor;
    const speed=reduced ? .55 : 1;
    const age=Math.max(0,t-176.97);
    const clock=Math.min(t,176.97);
    const damp=reduced ? .26 : 1;
    const pull=Math.max(0,Math.min(1,(clock-159.15)/17.82));
    const strain=.66*ramp(clock,60.25,85.44)*(1-ramp(clock,95,101.25))
      +.81*ramp(clock,118.24,156.1)*(1-ramp(clock,157.14,164));
    const taut=Math.max(strain,pull*pull*(3-2*pull));
    const gap=.084;
    let x=a.x-.009, y=a.y, z=a.z-.006;
    const fall=Math.max(0,age-.07);
    const recoil=1-Math.exp(-age*9);
    const neck=neckY(state,clock,speed);
    // Accumulate the intact pivots separately so the shard origin stays fixed
    // even if playback jumps straight into the middle of the break.
    state.snapPoint.set(x,y,z);
    // Consecutive links share a pivot, so the chain bends without stretching.
    for(let i=0;i<cord.count;i++) {
      const length=i*gap;
      const delay=length*(.34-.19*taut);
      const time=clock-delay;
      const lag=neckY(state,time,speed);
      const velocity=(lag-neckY(state,time-.065,speed))/.065;
      const rebound=(neckY(state,time-.13,speed)-lag)*Math.exp(-length*.42);
      const kick=heroDogLastHit(HUE_HERO_DOG_EVENTS.low,time);
      const impulse=heroDogHitEnvelope(kick,heroDogHitAge(kick,time),.06,.36);
      const slack=(1-taut)*Math.exp(-length*.6);
      let angle=.215+slack*(.32*Math.tanh((length-.55)*2.6)
        +damp*(2.6*rebound-.22*velocity+.115*impulse));
      const phaseLag=time-.017*Math.sin(i*1.81);
      angle+=damp*((lag-neck)*.42+slack*(.077*Math.sin(phaseLag*8.-length*2.8)+.046*Math.sin(phaseLag*4.6-length*6.)));
      const travel=clock-.22*length;
      const load=bell((travel-30.63)/.116)-.56*bell((travel-30.88)/.153);
      angle+=damp*(.31*load-.16*bell((travel-30.29)/.28)+.27*(1-ramp(clock,29.39,30.12)));
      // Support the loose links above the moving back as the clasp settles.
      const clearance=.074-.042*Math.tanh((length-.44)*5);
      const support=(1-ramp(clock,30.75,31.2))*ramp(clock,29.68,30.22);
      angle+=support*Math.max(0,clearance-angle);
      if(i<=4) {
        const step=gap*(i===4 ? .5 : 1);
        state.snapPoint.x+=step*Math.cos(angle);
        state.snapPoint.y+=step*Math.sin(angle);
      }
      if(age>0 && i===4) {
        // One link shatters. Rebuild the far half from the cut, not the loose tip.
        obj.scale.setScalar(0);
        obj.updateMatrix();
        cord.setMatrixAt(i,obj.matrix);
        obj.scale.setScalar(1);
        x=state.snapPoint.x+.041+age*(1.28+age*2.1);
        y=state.snapPoint.y+.009+recoil*.08-Math.sin(age*14)*Math.exp(-age*4)*.076*damp;
        continue;
      }
      if(age>0 && i<4) {
        angle+=damp*(.95*recoil*(1.-i*.13)+.36*Math.sin(age*18-i*.3)*recoil*Math.exp(-age*3.)-fall*1.7);
      } else if(age>0) {
        const wave=Math.max(0,age-(i-5)*.022);
        angle+=damp*.56*Math.sin(wave*21)*Math.exp(-wave*5);
      }
      const dx=gap*Math.cos(angle), dy=gap*Math.sin(angle);
      const loose=age>0 && i<4;
      obj.position.set(x+dx*.5+(loose ? fall*1.49 : 0),
        y+dy*.5+(loose ? fall*(.98-1.54*fall)*damp : 0),z);
      obj.rotation.set(.56+(i%2)*Math.PI*.5+damp*((.07+.24*slack)*Math.sin(phaseLag*5.3-i*.17)+velocity*.13+age*3+.14*slack*Math.sin(i*2.8+phaseLag*4.)),0,angle,'ZYX');
      obj.updateMatrix();
      cord.setMatrixAt(i,obj.matrix);
      x+=dx;
      y+=dy;
    }
    cord.instanceMatrix.needsUpdate=true;
  }

  function updateTether(state,t,scale,reduced) {
    state.song.value = t;
    const group=state.tether, cord=state.cord, chips=state.chips;
    group.visible=t>=29.19 && t<193.4;
    if(!group.visible) return;
    group.scale.setScalar(scale);
    const a=state.anchor;
    const sampleTime = t>=190.03 ? 190.03 : Math.min(t,176.97);
    const speed=reduced ? .55 : 1;
    state.poseCollar(t,scale,reduced);
    if(t>=176.97)a.set(.018-neckAt(state,sampleTime,speed,2),neckAt(state,sampleTime,speed,1)+jump(sampleTime)+.009,neckAt(state,sampleTime,speed,0)+.011);
    const damp=reduced ? .28 : 1;
    cord.visible=t>=29.19 && t<177.98;
    if(cord.visible) updateChain(state,t,reduced);
    const final=t>=190.03, age=t-(final?190.03:176.97);
    chips.visible=age>=0 && age<(final?3.3:1.35);
    if(!chips.visible) return;
    chips.count=final?17:26;
    const origin=final ? a : state.snapPoint;
    chips.material.uniforms.fade.value=Math.min(1,Math.max(0,((final?3.3:1.35)-age)*1.8));
    const obj=state.dummy;
    for(let i=0;i<chips.count;i++) {
      const angle=i*2.39996, k=(i*17%37)/37, dt=age*damp;
      const size=final ? .003+.008*k : .009+.019*k;
      const vy=(final ? .28 : .43)+.78*Math.sin(angle);
      const start=origin.y-(final ? .025 : 0);
      const h=start+vy*dt-1.35*dt*dt;
      const impact=(vy+Math.sqrt(vy*vy+5.4*start))/2.7;
      const bounce=Math.max(0,dt-impact);
      obj.position.set(origin.x + (final ? -.075+.075*Math.cos(angle):.024*Math.cos(angle)) + dt*(final ? .39+k*.92 : -.47+k*1.98),
        Math.max(.012,h)+Math.max(0,.43*bounce-1.35*bounce*bounce),
        origin.z+.039*Math.sin(angle)+dt*.21*Math.cos(angle));
      obj.rotation.set(angle+dt*5.,i+dt*(2.+k*7.),dt*4.+i);
      obj.scale.set(size*.51,size*1.5,size*.76);
      obj.updateMatrix();
      chips.setMatrixAt(i,obj.matrix);
    }
    chips.instanceMatrix.needsUpdate=true;
  }

  // Cue time is the gesture, not the first frame. All prop coordinates use the
  // dog's running plane; absolute time also reconstructs a mid-shot seek.
  const cues = [
    ['bone',21.92,2,2.55],
    ['whistle',40.90,2.4,1.9], ['mask',44.12,1.8,2.45],
    ['shake',48.92,1.9,1.85], ['spray',53.21,.22,1.55], ['can',58.84,2.3,2.35],
    ['reach',103.85,2.65,1.72], ['sign',106.51,1.45,2.98],
    ['bowl',110.43,1.75,2.46], ['cup',114.92,1.8,2.66],
    ['shake',161.07,1.95,1.8], ['spray',165.58,.22,1.8], ['hurdle',170.05,1.82,1.95],
    ['crown',182.50,1.65,2.24], ['house',188.64,2.81,1.39]
  ];
  function bell(x) { return Math.exp(-x*x); }
  function jump(t) {
    return .135*bell((t-22.29)/.37)+.28*bell((t-170.25)/.39)+.285*bell((t-182.86)/.46);
  }
  function freeStride(t,reduced) {
    return (reduced ? .008:.033)*ramp(t,190.03,193.6)*(1-ramp(t,207,216));
  }
  function gesture(state,t,reduced,phase) {
    const angle=phase*Math.PI*2, freed=ramp(t,176.97,180),damp=reduced ? .25:1;
    const listen=bell((t-41.18)/.46);
    const bark=bell((t-186.66)/.19)+bell((t-188.23)/.27);
    // A landing compresses the chest before the ears and tail settle.
    const contact=(i,lag)=>{
      const p=phase-offsetAt(i,gaitAt(t))-lag;
      return bell((p-Math.round(p))/.112);
    };
    const load=damp*(1-Math.min(1,jump(t)*9));
    const sink=(contact(0,.075)+contact(1,.075))*load;
    state.bones.Root.position.y-=.0036*sink;
    state.bones.Chest.rotation.x+=.021*sink+.014*Math.sin(t*4.1+Math.sin(t*.71))*damp;
    for(let i=0;i<2;i++){
      state.ears[i].rotation.x+=load*(.137*contact(i,.145)-.077*contact(i,.264));
    }
    for(let i=0;i<5;i++)state.tail[i].rotation.x+=load*(.017+.004*i)*Math.sin(angle*2-i*.87-1.43);
    state.jaw.rotation.x+=.38*bark*damp;
    const braced=ramp(t,172.5,176.67)*(1-ramp(t,176.97,177.35));
    const loose=ramp(t,190.03,191.48)*(1-ramp(t,211,219));
    const pull=bell((t-30.64)/.14)-.48*bell((t-30.94)/.18);
    const accept=bell((t-48.85)/.49), resist=bell((t-160.77)/.35);
    const uneasy=bell((t-30.21)/.56);
    state.face.rotation.x+=damp*(.105*pull+.065*uneasy-.13*accept-.105*resist+.143*braced-.19*loose);
    state.face.rotation.z+=damp*(.078*accept-.132*resist);
    state.bones.Chest.rotation.x+=damp*(.053*pull+.045*braced-.023*loose);
    state.bones.Root.position.z+=damp*(.022*braced-.018*pull);
    for(let i=0;i<2;i++){
      state.ears[i].rotation.x+=damp*((.33-i*.06)*uneasy+.16*pull+.32*braced-.11*loose);
    }
    for(let i=0;i<5;i++){
      state.tail[i].rotation.x+=damp*(.042*braced-.062*loose)*(1-i*.14);
      state.tail[i].rotation.y+=damp*.053*loose*Math.sin(t*6.8-i*.52);
    }
    const sniff=bell((t-21.41)/.42),flinch=bell((t-30.43)/.21);
    const retreat=bell((t-161.34)/.22);
    state.face.rotation.x+=damp*(.13*sniff+.17*flinch-.12*retreat-.16*bell((t-103.54)/.35));
    state.ears[0].rotation.x-=damp*(.22*sniff+.18*freed);
    state.ears[1].rotation.x-=damp*(.16*sniff+.14*freed);
    state.bones.Chest.rotation.x+=damp*(.058*flinch-.05*bark+.091*bell((t-177.08)/.31));
    state.bones.Spine.rotation.y+=damp*.077*(Math.sin((t-53.29)*19)*bell((t-53.29)/.41)+Math.sin((t-165.66)*19)*bell((t-165.66)/.4));
    state.face.rotation.x-=(.12*listen+.24*bark)*damp;
    for(let j=0;j<5;j++){
      state.tail[j].rotation.y+=damp*(.034+.049*freed+.098*bell((t-25.42)/1.47))*Math.sin(angle-j*.52);
      state.tail[j].rotation.x+=damp*(.04*Math.sin(angle-j*.43-.68)-.036*freed);
    }
    for(let j=0;j<2;j++)state.ears[j].rotation.x+=damp*(.12*Math.sin(angle*2-1.33-j*.35)-.38*listen);
    const nod=bell((t-21.6)/.48)+.76*bell((t-58.56)/.38)+bell((t-110.13)/.42)+.66*bell((t-103.88)/.36);
    const shake=(at)=>Math.sin((t-at)*19)*bell((t-at)/.38);
    const twist=(shake(53.21)+1.24*shake(165.58))*(reduced ? .24 : 1);
    // Mixer has already sampled the original head and ear tracks.
    state.face.rotation.x+=.28*nod-.09*bell((t-103.35)/.4);
    state.face.rotation.y+=twist*.46;
    state.face.rotation.z+=twist*.22;
    state.ears[0].rotation.z+=twist*.28;
    state.ears[1].rotation.z-=twist*.28;
  }

  function makeStage(T,s) {
    const stage=new T.Group(), items={};
    stage.name='hue-hero-story';
    s.root.add(stage);
    // Share the open WebXR hand mesh between touches. Keep the procedural
    // silhouette as a local fallback while the optional asset is in flight.
    let hand;
    new T.GLTFLoader().load(new URL('left.glb',assetBase).href,model=>{
      model.scene.traverse(m=>{
        if(!m.isMesh||hand)return;
        hand=m.geometry;
        const v=hand.attributes.position;
        for(let i=0;i<v.count;i++){
          const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
          v.setXYZ(i,1.94*(z-.012+y*.04),-.024-1.99*y,1.96*(x+.034)+.12*y);
        }
        hand.computeVertexNormals();hand.computeBoundingSphere();
      });
    },undefined,()=>console.warn('Using procedural glass hand'));
    function create(kind) {
      const rear=['mask','sign','house','cup','reach','hurdle'].includes(kind);
      const group=new T.Group(), body=new T.Group();
      group.name='hero-'+kind;
      group.add(body);
      stage.add(group);
      const fade={value:0}, crack={value:0}, flash={value:0};
      const mats={};
      function material(style) {
        if(mats[style]) return mats[style];
        const color={ice:0xb6d5ec,pearl:0xf2dfbd,gold:0xf6d9a7,steel:0x9bb7ce,
          ruby:0xf18a96,jade:0x82d7b4,blue:0x89a9ec}[style];
        const metal=style==='steel';
        return mats[style]=new T.ShaderMaterial({
          transparent:true,depthWrite:false,toneMapped:false,
          uniforms:{tint:{value:new T.Color(color)},fade,crack,flash,
            metal:{value:metal?1:0}, beat:s.edgeBeat, clock:s.song,
            wall:{value:rear?null:s.background.texture}},
          defines:Object.assign({},rear?{REAR_PROP:1}:{},
            kind==='sign'?{SIGN:1}:{},kind==='house'?{HOUSE:1}:{},
            kind==='mask'?{MASK_PROP:1}:{},kind==='hurdle'?{WALL_PROP:1}:{},
            kind==='reach'||kind==='shake'?{HAND:1}:{}),
          vertexShader:`
            varying vec3 N,P; varying vec4 clip;
            uniform float flash;
            void main(){
              N=normalMatrix*normal; P=position;
              vec3 local=position;
              #ifdef HAND
                float curl=smoothstep(.052,.218,P.y);
                local.z+=curl*(.012+.052*flash);
                local.y-=.015*flash*curl;
              #endif
              clip=projectionMatrix*modelViewMatrix*vec4(local,1.);
              gl_Position=clip;
            }`,
          fragmentShader:`
            varying vec3 N,P; varying vec4 clip;
            uniform vec3 tint;
            uniform vec2 beat;
            uniform float fade,crack,flash,metal,clock;
            uniform sampler2D wall;
            void main(){
              vec3 n=normalize(N);
              vec3 r=reflect(vec3(0.,0.,-1.),n);
              vec3 light=vec3(.94,.97,1.);
              #ifndef REAR_PROP
                vec2 uv=clip.xy/clip.w*.5+.5;
                vec2 bend=n.xy*(.026+.025*abs(n.z));
                light=vec3(texture2D(wall,uv-bend*.77).r,texture2D(wall,uv-bend).g,texture2D(wall,uv-bend*1.24).b);
              #endif
              float edge=pow(max(0.,1.-abs(n.z)),.72);
              float l=dot(r,vec3(-.51,.79,.31))+.09*sin(clock*1.6);
              float strip=1.-smoothstep(.024,.105,abs(l-.53));
              float dark=(1.-smoothstep(.07,.25,abs(l+.39)))*.32+edge*.70;
              vec3 d=vec3(l)-vec3(-.21,-.10,.02);
              vec3 fire=exp(-116.*d*d);
              vec3 col=mix(light*tint,vec3(.10,.21,.36)*tint,min(.94,dark));
              vec3 chrome=mix(vec3(.22,.31,.43),light,.42+.34*r.y);
              col=mix(col,chrome,metal*.54);
              #if !defined(HOUSE) && !defined(HAND)
                col=mix(col,light*(.79+.21*tint),.36*(1.-edge));
                float gleam=dot(r,normalize(vec3(.43,.67,.57)));
                col+=vec3(.99,.92,.8)*pow(max(0.,gleam),30.)*(.65+.27*beat.x);
              #endif
              col+=fire*(.39+.26*beat.x)+strip*(.64+.45*flash)+.1*flash;
              #ifndef HOUSE
              if(crack>0.){
                float vein=abs(fract(11.*P.y+P.x*4.+.18*sin(P.x*90.)+.08*sin(P.x*187.))-.5);
                col+=crack*(1.-smoothstep(.015,.066,vein))*.82;
              }
              #endif
              float alpha=fade*min(1.,.60+edge*.5+.22*strip+metal*.31);
              #ifdef HOUSE
                float glint=exp(-abs(P.x+.37*P.y-.4*sin(clock*3.))*46.);
                float facet=pow(max(0.,dot(r,normalize(vec3(.38,.62,.72)))),22.);
                col=mix(vec3(.78,.91,.98),col,.29+edge*.26)+glint*.22+facet*.87+fire*.27*edge;
                col+=vec3(.84,.95,1.)*edge*flash*.66;
                vec3 glints=vec3(dot(r,vec3(.68,.63,.35)))-vec3(.88,.925,.97);
                col+=exp(-980.*glints*glints)*(.12+.46*edge+.23*flash);
                alpha*=.21+.52*edge+.24*strip+.36*facet;
                if(crack>.001){
                  vec2 v=P.xy+vec2(.076,-.011);
                  float a=atan(v.y,v.x+.00001)*1.59155;
                  float dist=length(v);
                  float branch=fract(a+.08*sin(7.*a)+.046*sin(dist*77.+a)+.024*sin(dist*189.))-.5;
                  float line=min(abs(branch),abs(branch+.64*max(0.,dist-.079))*1.8)*dist;
                  float cut=(1.-smoothstep(.0008,.0045,line))*(1.-smoothstep(crack*.42,crack*.42+.052,dist))*crack;
                  col=mix(col,vec3(.56,.84,1.)+.63*fire,cut);
                  alpha+=fade*cut*.68;
                }
              #endif
              #ifdef WALL_PROP
                col+=.22*fire+.13*strip; alpha*=.39+edge*.58;
              #endif
              #ifdef SIGN
                float scan=exp(-abs(P.x-.18*sin(clock*5.))*62.);
                if(metal<.5){
                  float bevel=smoothstep(.16,.68,edge);
                  col=mix(col,tint,.14+.40*bevel)+.19*scan+.1*strip;
                  col+=vec3(.08,.11,.14)*exp(-abs(P.y-.022)*290.);
                  alpha*=.56+.44*bevel;
                }
              #endif
              #ifdef MASK_PROP
                float filigree=abs(length((abs(P.xy)-vec2(.114,.002))*vec2(1.,1.7))-.089);
                col+=vec3(.78,.52,.14)*exp(-filigree*310.);
              #endif
              #ifdef HAND
                col=mix(col,light*vec3(.96,.98,1.),.53*(1.-edge));
                alpha*=smoothstep(-.19,-.055,P.y)*(.77+.23*edge);
              #endif
              gl_FragColor=vec4(col,alpha);
            }`
        });
      }
      function add(geo,x,y,z,style='ice',parent=body) {
        const m=new T.Mesh(geo,material(style));
        m.position.set(x,y,z);
        m.renderOrder=rear?-1.42:-1.02;
        if(parent===body && !['reach','mask','spray','whistle'].includes(kind))
          m.layers.enable(reflectionLayer);
        if(rear)m.layers.enable(backdropLayer);
        parent.add(m);
        return m;
      }
      function ring(radius,tube,x,y,z,style='ice'){
        return add(new T.TorusGeometry(radius,tube,8,36),x,y,z,style);
      }
      function lathe(profile,style='ice'){
        const g=new T.LatheGeometry(profile.map(p=>new T.Vector2(p[0],p[1])),36);
        return add(g,0,0,0,style);
      }
      function shape(path,depth,style='ice',round=.005) {
        return add(new T.ExtrudeGeometry(path,{depth,bevelEnabled:round>0,bevelThickness:round,
          bevelSize:round,bevelSegments:3,curveSegments:10}),0,0,-depth*.5,style);
      }
      function polygon(points){
        const path=new T.Shape();
        points.forEach(([x,y],i)=>i?path.lineTo(x,y):path.moveTo(x,y));
        path.closePath();
        return path;
      }
      function oval(x,y,z,w,h,d,style){
        const part=add(new T.SphereGeometry(1,20,14),x,y,z,style);
        part.scale.set(w,h,d);
        return part;
      }
      const parts=[],rings=[];
      let facade;
      let width=.17;
      if(kind==='bone'){
        // One continuous hourglass with two gently indented knuckles.
        const bone=new T.SphereGeometry(1,36,32);
        const v=bone.attributes.position;
        for(let i=0;i<v.count;i++){
          const u=v.getY(i),h=v.getX(i),z=v.getZ(i);
          const end=bell((Math.abs(u)-.816)/.176);
          const radius=.022+.071*end;
          v.setXYZ(i,-u*(.164-.014*end*z*z),h*radius*(1+.07*u),
            z*(.024+.039*end)*(1-.25*end*bell(h/.18)));
        }
        bone.computeVertexNormals();
        add(bone,0,0,0,'pearl');
      } else if(kind==='whistle'){
        const p=new T.Shape();
        p.moveTo(-.04,.065);p.lineTo(.13,.055);p.lineTo(.13,.017);p.lineTo(.024,.007);
        p.bezierCurveTo(.023,-.094,-.122,-.078,-.105,.016);
        p.quadraticCurveTo(-.093,.065,-.04,.065);
        shape(p,.06,'ice',.007);
        ring(.048,.006,-.043,.001,.039,'steel');
        ring(.025,.005,-.123,.025,0,'pearl');
        add(new T.BoxGeometry(.038,.007,.049),.037,.064,0,'steel');
      } else if(kind==='mask'){
        const p=new T.Shape();
        p.moveTo(-.245,.125);p.quadraticCurveTo(0,.035,.245,.125);
        p.bezierCurveTo(.227,-.13,.08,-.08,0,-.151);
        p.bezierCurveTo(-.08,-.08,-.227,-.13,-.245,.125);
        for(const side of [-1,1]){
          const eye=new T.Path();eye.absellipse(side*.112,.002,.067,.031,0,Math.PI*2,false,side*.27);p.holes.push(eye);
        }
        const mask=shape(p,.018,'pearl',.009).geometry;
        const pos=mask.attributes.position;
        for(let i=0;i<pos.count;i++){
          const x=pos.getX(i),y=pos.getY(i);
          pos.setZ(i,pos.getZ(i)-1.58*x*x+.056*bell(x/.047)*bell((y+.06)/.11));
        }
        for(const side of [-1,1]){
          const v=[];
          for(let i=0;i<=18;i++){
            const u=i/18,x=side*(.024+.193*u),y=.044+.043*u+.016*Math.sin(u*5.6);
            v.push(new T.Vector3(x,y,.016-1.58*x*x+.033*bell(x/.047)));
          }
          add(new T.TubeGeometry(new T.CatmullRomCurve3(v),20,.0036,5,false),0,0,0,'gold');
        }
        mask.computeVertexNormals();
      } else if(kind==='shake'||kind==='reach'){
        if(hand) add(hand,0,0,0);
        else {
        // Elliptical cross sections along wrist, palm, knuckles and tapered finger pads.
        function skin(rows){
          const data=[],idx=[],sides=14;
          rows.forEach(([x,y,z,w,h],i)=>{
            for(let j=0;j<sides;j++){
              const a=j*Math.PI*2/sides;
              data.push(x+w*Math.cos(a),y,z+h*Math.sin(a));
              const k=i*sides+j,l=i*sides+(j+1)%sides;
              if(i)idx.push(k-sides,k,l,l,l-sides,k-sides);
            }
          });
          const geo=new T.BufferGeometry();
          geo.setAttribute('position',new T.Float32BufferAttribute(data,3));geo.setIndex(idx);geo.computeVertexNormals();
          add(geo,0,0,0);
        }
        skin([[0,-.20,0,0,0],[0,-.19,0,.064,.039],[0,-.102,0,.056,.033],
          [.002,-.061,0,.074,.041],[0,.018,0,.087,.037],[0,.064,.005,.083,.027],[0,.074,.008,.064,.018]]);
        for(let j=0;j<4;j++){
          const w=.0205-j*.001,x=(j-1.5)*.041,L=[.148,.166,.15,.112][j];
          skin([0,.12,.38,.51,.72,.87,.95,1].map((f,k)=>{
            const r=w*[.99,1,.88,.93,.78,.74,.54,0][k];
            return [x*(1+.26*f),.052+L*f,.006+.054*f*f+.008*j*f,r,r*.92];
          }));
        }
        skin([[-.046,-.075,.006,.016,.023],[-.065,-.038,.023,.033,.031],
          [-.089,-.008,.041,.029,.027],[-.116,.025,.055,.023,.022],
          [-.121,.052,.079,.019,.018],[-.124,.065,.084,0,0]]);
        }
        width=.23;
      } else if(kind==='can'){
        lathe([[0,-.096],[.074,-.096],[.074,.096],[0,.096]]);
        for(const y of [-.094,.094]){
          ring(.074,.006,0,y,0,'steel').rotation.x=Math.PI/2;
          add(new T.CylinderGeometry(.073,.073,.006,32),0,y,0,'steel');
        }
        for(const y of [-.066,-.056,-.046,.046,.056,.066]) ring(.074,.002,0,y,0).rotation.x=Math.PI/2;
        ['ruby','jade','blue'].forEach((color,i)=>oval((i-1)*.026,0,.072,.011,.011,.005,color));
        ring(.018,.004,0,.10,.02,'steel').rotation.x=Math.PI/2;
        ring(.058,.002,0,.098,0,'steel').rotation.x=Math.PI/2;
        oval(0,.101,-.003,.006,.004,.006,'steel');
      } else if(kind==='sign'){
        add(new T.CylinderGeometry(.009,.015,.64,12),0,.32,0,'steel');
        for(let i=0;i<3;i++){
          const arrow=shape(polygon([[-.139,-.027],[.082,-.027],[.082,-.055],[.155,0],[.082,.055],[.082,.027],[-.139,.027]]),.031,['ruby','jade','blue'][i],.008);
          arrow.position.set(i===1?-.06:.06,.60-i*.106,.034);arrow.rotation.z=i===1?Math.PI-.12:.1-i*.13;
        }
      } else if(kind==='bowl'){
        lathe([[0,0],[.167,0],[.17,.012],[.133,.096],[.119,.099],[.105,.089],[.092,.043],[.066,.025],[0,.024]]);
        ring(.123,.007,0,.095,0,'pearl').rotation.x=Math.PI/2;
        ring(.162,.005,0,.023,0).rotation.x=Math.PI/2;
      } else if(kind==='cup'){
        lathe([[0,0],[.117,0],[.118,.03],[.082,.046],[.026,.065],[.018,.15],[.078,.205],
          [.112,.263],[.122,.353],[.112,.357],[.096,.275],[.069,.22],[0,.186]],'gold');
        for(const side of [-1,1])ring(.058,.011,side*.118,.278,0,'gold').scale.y=1.14;
        ring(.121,.007,0,.35,0,'pearl').rotation.x=Math.PI/2;
      } else if(kind==='hurdle'){
        const wall=shape(polygon([[-.012,0],[.012,0],[.012,.148],[-.012,.148]]),.35,'ice',.008);
        wall.position.z=0;wall.geometry.translate(0,0,-.175);wall.rotation.y=.54;
        add(new T.BoxGeometry(.025,.006,.351),0,.151,0,'pearl').rotation.y=.54;
      } else if(kind==='crown'){
        const crown=window.__hueCrownGeometry(T);
        crown.center();crown.computeBoundingSphere();
        add(crown,0,0,0,'pearl').scale.setScalar(.208/crown.boundingSphere.radius);
        width=.22;
      } else if(kind==='house'){
        // Shared contours: each bevel becomes the exact edge of a moving shard.
        const arch=new T.Shape();
        arch.moveTo(-.56,0);arch.lineTo(-.56,.648);arch.lineTo(0,.984);
        arch.lineTo(.56,.648);arch.lineTo(.56,0);arch.lineTo(.225,0);
        arch.lineTo(.225,.36);arch.absarc(0,.36,.225,0,Math.PI,false);
        arch.lineTo(-.225,0);arch.closePath();
        facade=shape(arch,.031,'ice',.004);
        // One draw for all fragments of suspended glass dust.
        const dustGeo=new T.BufferGeometry();
        const seeds=new Float32Array((s.mobile?64:112)*3);
        for(let k=0;k<seeds.length;k++)seeds[k]=.5+.5*Math.sin(78.212*k+4.63*k*k);
        dustGeo.setAttribute('position',new T.BufferAttribute(seeds,3));
        const dust=new T.Points(dustGeo,new T.ShaderMaterial({
          transparent:true,depthWrite:false,uniforms:{clock:s.song,fade},
          vertexShader:`
            uniform float clock; varying float energy;
            void main(){
              float age=clock-188.64-position.z*.14;
              float t=max(0.,age);
              float angle=position.x*6.283;
              vec2 dir=vec2(cos(angle),sin(angle));
              vec2 q=vec2(-.17,.60)+dir*(.08+t*(.27+position.y)) + vec2(.22*t,t*(.49-(.58+.77*position.x)*t));
              gl_Position=projectionMatrix*modelViewMatrix*vec4(q,position.z*t*.32,1.);
              energy=smoothstep(0.,.046,age)*(1.-smoothstep(.34,1.16,age))*step(.01,q.y);
              gl_PointSize=1.+2.6*pow(.5+.5*sin(t*21.+angle*9.),6.);
            }`,
          fragmentShader:`
            uniform float fade; varying float energy;
            void main(){
              gl_FragColor=vec4(.58,.83,1.,energy*fade*(1.-smoothstep(.19,.5,length(gl_PointCoord-.5))));
            }`
        }));
        dust.frustumCulled=false; dust.renderOrder=-1.42; group.add(dust);
        const spokes=s.mobile?12:20;
        const splinter=new T.OctahedronGeometry(1);
        for(let i=0;i<(s.mobile?14:27);i++){
          const theta=i*2.4;
          const m=add(splinter,0,0,0,i%2?'ice':'pearl');
          m.layers.disable(backdropLayer);
          m.layers.disable(reflectionLayer);
          parts.push({m,
            cx:.27*Math.cos(theta),cy:.64+.105*Math.sin(theta),chip:true});
        }
        function shard(points,roof){
          const cx=points.reduce((v,p)=>v+p[0],0)/points.length;
          const cy=points.reduce((v,p)=>v+p[1],0)/points.length;
          const m=shape(polygon(points.map(([x,y])=>[x-cx,y-cy])),roof? .057:.031,roof?'pearl':'ice',.0014);
          m.geometry.computeBoundingSphere();
          parts.push({m,cx,cy,roof,radius:m.geometry.boundingSphere.radius});
        }
        for(const side of [-1,1]){
          const path=[];
          for(let i=0;i<=spokes/2;i++){
            const u=2*i/spokes,a=u*Math.PI*.5+.059*Math.sin(39*i+side)*Math.sin(Math.PI*u);
            const x=.56*Math.sin(a),y=.984-.6*x;
            const b=a+(.103*Math.sin(i*4+side)+.049*side)*Math.sin(2*a);
            path.push([[side*.225*Math.sin(a),.36+.225*Math.cos(a)],
              [side*(.366+.069*Math.cos(i*4+side))*Math.sin(b),.36+(.395+.076*Math.sin(i*5)*side)*Math.cos(b)],
              [side*x,y]]);
          }
          for(let j=1;j<=3;j++){
            path.push([[side*.225,.36-.12*j],[side*(.37+.038*Math.sin(j*2)),.32-.10666*j],
              [side*.56,.648-.216*j]]);
          }
          // Fan terminates at the wall corner.
          path[spokes/2][1][1]=.46;
          for(let j=1;j<path.length;j++)for(let k=0;k<2;k++){
            const A=path[j-1],B=path[j];
            if((j+side+k)%3===0){
              shard([A[k],A[k+1],B[k]]);
              shard([A[k+1],B[k+1],B[k]]);
            }else shard([A[k],A[k+1],B[k+1],B[k]]);
          }
          for(let j=0;j<3;j++){
            const x=.202*j,y=.984-x*.60;
            shard([[side*x,y],[side*(x+.202),y-.1212],[side*(x+.202),y-.0812],[side*x,y+.04]],true);
          }
        }
        let impactSlot=0;
        for(const part of parts){
          if(part.chip)continue;
          // Only the principal shards need separate impact rings and reflected silhouettes.
          if(part.roof||part.radius>.095){
            if(impactSlot<6 && (impactSlot<3 ? part.cx<0:part.cx>0))part.impact=impactSlot++;
          }else part.m.layers.disable(reflectionLayer);
        }
        width=.57;
      } else if(kind==='spray'){
        const cut=new T.OctahedronGeometry(.012);
        for(let i=0;i<18;i++)parts.push(add(cut,0,0,0,i%3?'ice':'pearl'));
      }

      if(kind==='whistle'||kind==='reach'||kind==='house'){
        const circle=new T.TorusGeometry(1,.023,6,48);
        for(let i=0;i<3;i++){
          const m=add(circle,0,0,0,'ice',group);
          m.material=new T.ShaderMaterial({vertexShader:m.material.vertexShader,fragmentShader:m.material.fragmentShader,
            defines:m.material.defines,transparent:true,depthWrite:false,toneMapped:false});
          m.material.uniforms=Object.assign({},material('ice').uniforms,{fade:{value:0}});
          rings.push(m);
        }
      }
      const shadow=new T.Mesh(new T.PlaneGeometry(width*3,.32),new T.ShaderMaterial({
        uniforms:{fade},transparent:true,depthWrite:false,
        vertexShader:'varying vec2 xy; void main(){xy=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader:'varying vec2 xy; uniform float fade; void main(){gl_FragColor=vec4(.19,.27,.41,fade*.34*exp(-20.*dot(xy,xy)));}'
      }));
      shadow.rotation.x=-Math.PI/2;
      shadow.renderOrder=-1.44;
      shadow.visible=!['shake','reach','spray','whistle','mask'].includes(kind);
      group.add(shadow);
      return items[kind]={group,body,shadow,facade,parts,rings,fade,flash,crack};
    }
    return function(t,scale,reduced){
      stage.scale.setScalar(scale);
      for(const k in items)items[k].group.visible=false;
      for(const [kind,at,lead,tail] of cues){
        const d=t-at;
        if(d< -lead||d>tail)continue;
        const {group,body,facade,parts,rings,fade,flash,crack}=items[kind]||create(kind);
        group.visible=true;
        const after=Math.max(0,d),hit=ramp(d,-.04,.32),approach=ramp(d,-lead,-.08);
        fade.value=s.opacity.value*ramp(d,-lead,-lead+.33)*(1-ramp(d,tail-Math.min(.54,tail),tail));
        flash.value=bell(d/.125)*(reduced? .22:1);
        let x=-.36+.59*Math.min(0,d),y=0,z=.12,rx=0,ry=0,rz=0,size=1;
        if(kind==='bone'){
          const roll=1-Math.exp(-3.3*after);
          x=-.309+.56*d+.19*roll;
          y=.051+.028*Math.max(0,Math.sin(Math.min(1,after/.246)*Math.PI))+.008*Math.abs(Math.sin(roll*7));
          ry=-.24+.69*roll;rx=roll*6.5;rz=.18*Math.sin(16*after)*Math.exp(-3*after);
          z=.049+.078*roll;
        }else if(kind==='whistle'){
          x=-.60+.058*d;y=.36+.052*Math.sin(2*d);rz=.18-.35*hit;ry=-.32;
        }else if(kind==='mask'){
          x=.46*d;y=.81+.085*Math.cos(d*2);z=-.3;ry=d*.94;rz=-.16;size=1.22;
        }else if(kind==='shake'){
          const foot=s.root.worldToLocal(s.paws[0].getWorldPosition(s.foot)).divideScalar(scale);
          const contact=bell(d/(at>100 ? (d>0 ? .112:.18):.31));
          x=-.61-.45*(1-approach+ ramp(d,.18,1.7));
          x+=(foot.x-.072-x)*contact;
          const rebound=at>100 ? .015*bell((d-.23)/.1):.009*bell((d-.34)/.12);
          y=.147+(foot.y-.239)*contact+.009*Math.sin(7*d)*(1-contact)+rebound;
          z=.08+(foot.z-.097)*contact;
          rz=-1.27-.245*contact-.09*hit;rx=-.63-.43*contact;
          crack.value=at>100?hit:0;
        }else if(kind==='spray'){
          x=-.31;y=.68;z=.06;
          parts.forEach((m,i)=>{
            const age=Math.max(0,d+.19-(i%6)*.063),v=1.05+.65*Math.cos(i*7.71);
            m.visible=age>0;
            m.position.set(age*(.32+.58*Math.sin(i*17)),age*(v-1.75*age),.2*Math.sin(i*6.8)*age);
            m.rotation.z=i+age*6;m.scale.setScalar((.98+i%3*.28)*(1-ramp(age,.29,.95)));
            if(m.scale.x<.01)m.visible=false;
          });
        }else if(kind==='can'){
          x=-.43+.46*d+.34*after;y=.10-.025*hit+.038*bell((d-.16)/.1);
          rz=-1.57*hit;ry=-.26+after*5.8*hit;
        }else if(kind==='reach'){
          x=-.36+.13*d-.34*ramp(d,.01,.42);y=1.39-.32*approach-.75*ramp(d,.02,.52);z=-.23;
          size=1.46;rz=3.02;ry=.32;
        }else if(kind==='sign'){
          x=.43*d;y=0;z=-.36;ry=.54*Math.sin(2.4*d);size=1.59;
        }else if(kind==='bowl'){
          x=-.42+.6*d;rz=-.42*Math.sin(after*13)*Math.exp(-after*2.4);y=.16*Math.abs(rz);ry=after*3;
        }else if(kind==='cup'){
          x=-.38+.52*d;z=-.13;size=1.23;
          rz=-1.52*ramp(d,.04,.55)+.14*Math.abs(Math.sin(15*(after-.55)))*ramp(d,.55,.58)*Math.exp(-2*(after-.55));
          y=.14*Math.abs(Math.sin(rz));crack.value=hit;
        }else if(kind==='hurdle'){
          x=-.29+1.2*d;z=-.04;body.scale.y=.04+1.16*approach;
        }else if(kind==='crown'){
          // The trailing foot clips the far point on the descent.
          const dt=Math.max(0,d-.50),tilt=ramp(dt,0,.33);
          x=-.428+1.045*d+.083*(1-Math.exp(-5*dt));
          y=.119+.014*bell((d-.495)/.074)+.042*tilt+.044*Math.sin(tilt*Math.PI)+.016*bell((dt-.46)/.062);
          z=.064+.096*tilt;ry=d*.29+.47*tilt;
          rz=-.08-1.44*tilt+.17*Math.sin(24*dt)*tilt*Math.exp(-3*dt);rx=.09;
        }else if(kind==='house'){
          x=.22*Math.min(0,d);z=-.41;ry=-.12+.16*Math.min(d,0);
          const spread=ramp(d,-.62,-.025);
          facade.visible=d<-.125;
          crack.value=spread*(1-ramp(d,0,.31));
          parts.forEach(({m,cx,cy,roof,chip,impact:slot},i)=>{
            const radial=Math.hypot(cx+.27,cy-.57);
            const a=Math.max(0,d-.094*radial)*(reduced? .51:1);
            const side=cx<0?-1:1;
            if(chip){
              m.visible=a>0&&a<1.18;
              const k=(.005+.011*Math.abs(Math.sin(i*5.4)))*(1-ramp(a,.41+.24*Math.cos(i),1.18));
              m.position.set(cx+side*a*(.49+.39*Math.cos(i*62)),cy+a*(.15+.49*Math.sin(38*i)-.82*a),a*.39);
              if(m.position.y<0)m.visible=false;
              m.scale.set(k*.46,k*(1.35+.66*Math.sin(i)),k*.4);
              m.rotation.set(a*7,i+a*9,i+a*12);
              return;
            }
            // Ballistic flight, one damped impact and a short slide. Use song time
            // throughout so seeking to the middle of the burst gives the same pose.
            const speed=.19+.29*cy+.125*Math.sin(39*i);
            const v=.26+.23*cy+.175*Math.sin(i*73);
            const base=roof? .029:.019,gravity=2.31;
            const impact=(v+Math.sqrt(v*v+4*gravity*(cy-base)))/(2*gravity);
            if(slot!==undefined){
              const dx=cx+side*(.002+impact*speed),dz=-.015+impact*.39*Math.sin(i*64);
              s.impacts[slot].set(x+dx*Math.cos(ry)+dz*Math.sin(ry),z+dz*Math.cos(ry)-dx*Math.sin(ry),a-impact);
            }
            const elapsed=Math.max(0,a-impact),flying=Math.min(a,impact);
            const bounce=elapsed<.22 ? .047*Math.sin(Math.PI*elapsed/.22):0;
            const skid=(.042+.083*Math.abs(Math.sin(7*i)))*(1-Math.exp(-elapsed*8));
            const shiver=bell((radial-1.12*spread)/.22);
            const open=spread*(.002+.007*shiver);
            const spin=flying+.31*skid;
            const rest=ramp(a,impact-.16,impact+.04);
            const linger=.5+.5*Math.sin(i*18.61);
            const shrink=Math.max(.001,1-ramp(elapsed,.068+.125*linger,.26+.26*linger));
            m.rotation.set((1-rest)*spin*Math.cos(i)*4+rest*1.57,
              (1-rest)*spin*side*2.1,-side*spin*(.85+i%3));
            const y=cy+flying*(v-gravity*flying)+bounce+open*(cy-.48);
            m.position.set(cx+side*(open+(flying+skid)*speed),Math.max(base*shrink,y*shrink),
              -.015+(flying+skid)*.39*Math.sin(i*64));
            m.visible=(roof||d>=-.62+radial*.42)&&shrink>.001;
            m.scale.setScalar(shrink);
          });
        }
        group.position.set(x,0,z);
        body.position.y=y;body.rotation.set(rx,ry,rz);if(kind!=='hurdle')body.scale.setScalar(size);
        rings.forEach((m,i)=>{
          const air=kind==='whistle',howl=kind==='house';
          const u=howl?(d+1.98-i*.14)/1.42:(d-i*.18-(air?0:.52))/.84;
          m.visible=u>=0&&u<1;
          m.material.uniforms.fade.value=fade.value*ramp(u,0,.12)*(1-ramp(u,.52,1));
          if(!m.visible)return;
          if(howl){
            m.position.set(-.53-x,.58,.39-u*.36);
            m.scale.setScalar(.028+.97*u);
            return;
          }
          m.rotation.x=air?0:Math.PI/2;m.rotation.y=air?1.14:0;
          m.position.set(air? .12+.37*u:0,air?y:.008,0);
          m.scale.setScalar(.046+u*(air? .18:.5));
        });
      }
    };
  }

  function reshapeEars(THREE, mesh) {
    const { position, skinIndex, skinWeight } = mesh.geometry.attributes;
    const left = mesh.skeleton.bones.findIndex(bone => bone.name === 'Ear_L');
    const right = mesh.skeleton.bones.findIndex(bone => bone.name === 'Ear_R');
    const center = new THREE.Vector3();
    const rest = new THREE.Matrix4();
    for (const [boneIndex, side] of [[left, 1], [right, -1]]) {
      if (boneIndex < 0) throw new Error('Missing ear bone');
      rest.copy(mesh.skeleton.boneInverses[boneIndex]).invert().premultiply(mesh.bindMatrixInverse);
      center.setFromMatrixPosition(rest);
      for (let i = 0; i < position.count; i++) {
        if (skinIndex.getX(i) !== boneIndex || skinWeight.getX(i) < .5) continue;
        const x = position.getX(i) - center.x;
        const y = position.getY(i) - center.y;
        const z = position.getZ(i) - center.z;
        const tip = THREE.MathUtils.smoothstep(-y, .014, .085);
        const attach = THREE.MathUtils.smoothstep(Math.hypot(x, y, z), .014, .046);
        const angle = side * attach * (side > 0 ? 2.26 : 2.20 - .98 * tip);
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        position.setXYZ(i, center.x + x * cos - y * sin,
          center.y + x * sin + y * cos + tip * (side > 0 ? .016 : .004),
          center.z + z - tip * (side > 0 ? .002 : .014));
      }
    }
    position.needsUpdate = true;
    mesh.geometry.computeVertexNormals();
  }

  const outlineSampling = `
    vec2 edgeDirection(float index) {
      float angle = index * .78539816;
      return vec2(cos(angle), sin(angle));
    }
  `;

  function makeOutlineMask(THREE, rimLight, sideLight, lightSweep, edgeBeat) {
    return new THREE.ShaderMaterial({
      skinning: true,
      uniforms: { rimLight, sideLight, lightSweep, edgeBeat },
      vertexShader: `
        varying vec3 viewNormal;
        varying vec2 profilePosition;
        #include <common>
        #include <skinning_pars_vertex>
        void main() {
          #include <beginnormal_vertex>
          #include <skinbase_vertex>
          #include <skinnormal_vertex>
          #include <defaultnormal_vertex>
          viewNormal = transformedNormal;
          #include <begin_vertex>
          #include <skinning_vertex>
          profilePosition = transformed.yz;
          #include <project_vertex>
        }
      `,
      fragmentShader: `
        varying vec3 viewNormal;
        varying vec2 profilePosition;
        uniform float rimLight;
        uniform float sideLight;
        uniform vec2 lightSweep, edgeBeat;
        void main() {
          vec3 normal = normalize(viewNormal);
          float grazing = 1. - clamp(normal.z, 0., 1.);
          vec3 softbox = normalize(vec3(-.46, .86, .22));
          float acrossLight = dot(normal, softbox);
          // Offset each channel's response across the studio strip, as at a prism edge.
          vec3 distanceToStrip = vec3(acrossLight) - vec3(.21, .37, .52);
          vec3 split = exp(-36. * distanceToStrip * distanceToStrip);
          float response = pow(grazing, 1.85) * (.18 + .82 * rimLight);

          // Light the top of the back and tail when the dog presents a side profile.
          float back = smoothstep(.20, .42, profilePosition.x) *
            (1. - smoothstep(.09, .33, profilePosition.y));
          float tail = 1. - smoothstep(-.47, -.32, profilePosition.y);
          float upperEdge = smoothstep(.04, .52, normal.y);
          float sideStrip = max(back * upperEdge, .68 * tail * smoothstep(-.20, .43, normal.y));
          float sideAngle = .63 * normal.y + .27 * normal.x - .30 * profilePosition.y;
          vec3 sideDistance = vec3(sideAngle) - vec3(.36, .56, .76);
          vec3 sideSpectrum = exp(-24. * sideDistance * sideDistance);
          vec3 profileRim = sideSpectrum * (sideStrip * sideLight * .66 * pow(grazing, 1.42));
          float distanceFromSweep = (profilePosition.y - mix(.61, -.69, lightSweep.x)) / .22;
          float sweep = exp(-distanceFromSweep * distanceFromSweep) * pow(grazing, 1.3) * lightSweep.y;
          float beatDistance = (profilePosition.y - mix(.34, -.48, edgeBeat.y)) / .19;
          float rimAccent = exp(-beatDistance * beatDistance) * pow(grazing, 1.6) * edgeBeat.x;
          gl_FragColor = vec4(max(split * response, profileRim) + sideSpectrum * sweep * .58
            + sideSpectrum * rimAccent * .56, 1.);
        }
      `
    });
  }

  function makeOutlineSpill(THREE, state) {
    const material = new THREE.ShaderMaterial({
      uniforms: {
        outline: { value: state.mask.texture },
        background: { value: state.background.texture },
        pixelStep: state.pixelStep,
        spillBounds: state.spillBounds,
        rimLight: state.rimLight,
        lensSize: state.lensSize,
        opacity: state.opacity,
        soundLight: state.soundLight
      },
      depthTest: false,
      depthWrite: false,
      transparent: true,
      vertexShader: `
        varying vec2 screenUV;
        void main() {
          screenUV = uv;
          gl_Position = vec4(position.xy, 0., 1.);
        }
      `,
      fragmentShader: `
        varying vec2 screenUV;
        uniform sampler2D outline, background;
        uniform vec2 pixelStep;
        uniform vec4 spillBounds;
        uniform float rimLight, opacity, soundLight, lensSize;
        ${outlineSampling}
        void main() {
          if (any(greaterThan(abs(screenUV - spillBounds.xy), spillBounds.zw))) discard;
          float inside = texture2D(outline, screenUV).a;
          if (inside > .52) discard;
          float spread = smoothstep(.20, .92, rimLight);
          float bandScale = mix(.72, 1.12, smoothstep(.20, .55, lensSize));
          vec3 spill = vec3(0.);
          for (int tap = 0; tap < 8; ++tap) {
            vec2 stepUV = edgeDirection(float(tap)) * pixelStep;
            vec2 angledStep = edgeDirection(float(tap) + .5) * pixelStep;
            spill += .36 * texture2D(outline, screenUV + stepUV * bandScale * mix(3.6, 6.2, spread)).rgb;
            spill += .40 * texture2D(outline, screenUV + angledStep * bandScale * mix(8.0, 13.4, spread)).rgb;
            spill += .24 * texture2D(outline, screenUV + stepUV * bandScale * mix(14.0, 21.5, spread)).rgb;
          }
          spill *= .125;
          float intensity = max(max(spill.r, spill.g), spill.b);
          vec3 tint = mix(vec3(.91, .955, 1.), spill / max(intensity, .001), .74);
          float glow = intensity * .53 + sqrt(intensity) * (.13 + .40 * spread);
          if (intensity > .015 && soundLight > .01) {
            vec2 scatter = pixelStep * vec2(5., 10.);
            vec3 a = texture2D(background, screenUV + scatter).rgb;
            vec3 b = texture2D(background, screenUV - scatter).rgb;
            float contrast = length(a - b);
            float separation = smoothstep(.018, .15, contrast) * soundLight;
            vec3 transmitted = vec3(a.r, (a.g + b.g) * .5, b.b);
            float mean = dot(transmitted, vec3(.3333));
            tint = mix(tint, clamp(.68 + (transmitted - mean) * 3.4, 0., 1.), .37 * separation);
            glow += separation * min(.10, intensity * .52);
          }
          gl_FragColor = vec4(tint, min(.22, glow * .42) * opacity);
          #include <encodings_fragment>
        }
      `
    });
    const spill = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    spill.frustumCulled = false;
    spill.renderOrder = -1.1;
    return spill;
  }

  function makeGlassMaterial(THREE, state) {
    return new THREE.ShaderMaterial({
      skinning: true,
      transparent: true,
      depthWrite: false,
      uniforms: {
        song: state.song,
        floorOrigin: state.scenery.material.uniforms.uFloor,
        motion: state.scenery.material.uniforms.uMotion,
        edgeBeat: state.edgeBeat,
        lightSweep: state.lightSweep,
        background: { value: state.background.texture },
        pixelStep: state.pixelStep,
        rimLight: state.rimLight,
        lensSize: state.lensSize,
        opacity: state.opacity
      },
      vertexShader: `
        varying vec3 viewNormal;
        varying vec4 screenPoint;
        varying vec3 eyePosition;
        varying vec3 lensPosition;
        #include <common>
        #include <skinning_pars_vertex>
        void main() {
          #include <beginnormal_vertex>
          #include <skinbase_vertex>
          #include <skinnormal_vertex>
          #include <defaultnormal_vertex>
          viewNormal = transformedNormal;
          #include <begin_vertex>
          #include <skinning_vertex>
          #include <project_vertex>
          lensPosition = position;
          eyePosition = -mvPosition.xyz;
          screenPoint = gl_Position;
        }
      `,
      fragmentShader: `
        varying vec3 viewNormal;
        varying vec4 screenPoint;
        varying vec3 eyePosition;
        varying vec3 lensPosition;
        uniform sampler2D background;
        uniform vec2 pixelStep, motion, edgeBeat, lightSweep;
        uniform vec4 floorOrigin;
        uniform float song;
        uniform float rimLight, opacity, lensSize;

        // Project the rear softboxes through the same lens as the moving backdrop.
        vec3 transmit(vec2 uv, vec2 p, vec2 scale, vec2 bend, float phase) {
          vec3 wall = texture2D(background, clamp(uv + bend * scale, .001, .999)).rgb;
          vec2 q = p + bend;
          float x = q.x + .17 * q.y + phase + .058 * sin(q.y * 8. + phase * 5.);
          float edge = smoothstep(.012,.14,abs(bend.y) + abs(bend.x));
          float panel = smoothstep(.076,.099,abs(x + .25)) *
                        (1. - smoothstep(.155,.215,abs(x + .25)));
          float flag = 1. - smoothstep(.072,.108,abs(x - .165));
          float slit = 1. - smoothstep(.009,.022,abs(x - .195));
          float shade = max(panel,flag * (1. - slit)) * smoothstep(.04,.24,q.y);
          // Preserve the transmitted scene even where a studio flag is visible.
          wall = clamp(vec3(.94) + (wall - .94) * 1.42, 0., 1.);
          return wall * (1. - vec3(.162,.137,.105) * shade * (.65 + .35 * edge));
        }
        void main() {
          vec3 normal = normalize(viewNormal);
          vec3 incident = -normalize(eyePosition);
          float grazing = 1. - clamp(dot(normal, -incident), 0., 1.);
          vec2 viewport = screenPoint.xy / screenPoint.w * .5 + .5;
          float torso = smoothstep(.22, .44, lensPosition.y) *
            (1. - smoothstep(.30, .56, abs(lensPosition.z - .025)));
          float cheekOffset = lensPosition.z - .48;
          float cheek = exp(-48. * cheekOffset * cheekOffset) * smoothstep(.41, .69, lensPosition.y);
          // Ellipsoidal optical thickness follows the bind pose, independent of gait.
          vec2 shoulder=(lensPosition.zy-vec2(.208,.377))/vec2(.132,.164);
          vec2 haunch=(lensPosition.zy-vec2(-.246,.369))/vec2(.142,.149);
          float muscle=max(exp(-dot(shoulder,shoulder)),exp(-dot(haunch,haunch)));
          float bulk = max(torso*(.79+.43*muscle), cheek * .70);
          vec2 scale = vec2(pixelStep.x / pixelStep.y, 1.) * max(.01,lensSize);
          vec2 p = (viewport - floorOrigin.xy) / scale;
          vec3 ray = refract(incident, normal, 1. / 1.51);
          vec2 bend = (ray.xy - incident.xy) * (.38 + .84 * bulk);
          float sweep = lightSweep.y * exp(-38. * pow(abs(p.x + .52 - lightSweep.x), 2.));
          float phase = .115 * sin(motion.x * .88) + .042 * sin(motion.x * .39);
          float pulse = min(1., edgeBeat.x + sweep + motion.y * .35);
          float curve=smoothstep(.09,.46,grazing)*(1.-smoothstep(.72,.96,grazing));
          float split = .066 + .052 * rimLight + .046 * pulse + .083*curve;
          vec2 fringe = bend * split + vec2(.014,.004) * bulk;
          vec3 red = transmit(viewport,p,scale,bend - fringe,phase);
          vec3 green = transmit(viewport,p,scale,bend,phase);
          vec3 blue = transmit(viewport,p,scale,bend + fringe,phase);
          // Amplify spectral differences only where rays cross a light boundary.
          vec3 delta = vec3(red.r - green.r, 0., blue.b - green.b);
          vec3 clearView=texture2D(background,viewport).rgb;
          vec3 glass = mix(green,clearView,.26*torso*(1.-curve))+delta;
          vec2 internal=viewport-scale*bend*(.28+.29*muscle);
          vec3 bounce=texture2D(background,clamp(internal,.001,.999)).rgb;
          glass=mix(glass,bounce*vec3(.91,.965,1.),muscle*(.088+.18*curve));
          float path=normal.x*.48+normal.y*.75+normal.z*.13-.39+.18*sin(motion.x*1.41+lensPosition.z*4.);
          glass+=muscle*vec3(.19,.21,.24)*exp(-path*path*512.)*(.65+.35*pulse);
          glass += (delta - vec3(dot(delta,vec3(.299,.587,.114)))) * (.72 + .38 * pulse)*(.50+.50*smoothstep(.03,.29,grazing));
          glass = clamp(glass,0.,1.);
          // Polished edges pick up alternating dark flags and long white strip lights.
          vec3 r = reflect(incident,normal);
          float incidence = dot(r,vec3(.36,.88,.29)) + phase;
          float key = 1. - smoothstep(.026,.10,abs(incidence - .61));
          float rail = 1. - smoothstep(.009,.032,abs(incidence + .54));
          float silver = smoothstep(.62,.99,abs(r.x + .15*r.z));
          float dark = smoothstep(.19,.69,grazing);
          float flash = pow(max(0.,dot(r,normalize(vec3(-.48,.68,.56)))),36.);
          float shine = max(key,rail) * (.67 + .32 * rimLight) + flash * (.60 + pulse);
          vec3 studio = vec3(.074,.115,.18) + vec3(.25,.32,.45) * silver;
          glass = mix(glass,studio,dark * (.128 + .31 * smoothstep(.48,.76,grazing)));
          glass = mix(glass,vec3(.94,.98,1.),clamp(shine * (.32 + dark * .63) + pulse * silver * .24,0.,1.));
          glass += vec3(.56,.74,1.) * smoothstep(.70,.96,grazing);
          float sweepAngle=.12*sin(motion.x*.72);
          float glancing=abs(dot(normal,normalize(vec3(.13+sweepAngle,.91,.39)))+.032*sin(motion.x*.89+p.x*3.)-.69);
          float ribbon=1.-smoothstep(.009,.045,glancing);
          glass=mix(glass,vec3(.98,.996,1.),ribbon*(.34+.39*pulse));
          float freeAge = song-190.03;
          float release = smoothstep(-.03,.1,freeAge)*(1.-smoothstep(.12,1.1,freeAge));
          float front = abs(length(p-vec2(-.27,.53))-freeAge*1.2);
          float neckFlash=release*(1.-smoothstep(.008,.105,front))*rimLight;
          glass=mix(glass,vec3(.95,.99,1.),min(.56,neckFlash*.56));
          // Fade unstable grazing samples instead of leaving hard dark pixels.
          float support=smoothstep(.005,.18,abs(normal.z));
          glass=mix(max(glass,vec3(.55,.69,.81)),glass,support);
          gl_FragColor = vec4(glass, opacity*(.28+.72*support));
          #include <encodings_fragment>
        }
      `
    });
  }

  function loadModel(THREE) {
    if (!loaderPromise) {
      const loadScript = THREE.GLTFLoader ? Promise.resolve() : new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = new URL('GLTFLoader-r128.js', assetBase).href;
        script.onload = resolve;
        script.onerror = () => reject(new Error('GLTFLoader did not load'));
        document.head.appendChild(script);
      });
      const modelURL = new URL('dalmatian-run.glb', assetBase).href;
      loaderPromise = Promise.all([
        loadScript,
        fetch(modelURL).then(response => {
          if (!response.ok) throw new Error('Dog model HTTP ' + response.status);
          return response.arrayBuffer();
        })
      ]).then(([, binary]) => new Promise((resolve, reject) => {
        new THREE.GLTFLoader().parse(binary, assetBase.href, resolve, reject);
      }));
    }
    return loaderPromise;
  }

  window.__prepareDog=function(T,scene){if(!rig)rig=createRig(T,scene);return rig.loaded;};
  function createRig(THREE, scene) {
    const root = new THREE.Group();
    root.name = 'hue-glass-dog';
    root.visible = false;
    scene.add(root);

    const state = {
      scene, root, song: { value: 0 },
      impacts:Array.from({length:6},()=>new THREE.Vector3(0,0,-1)),
      mask: new THREE.WebGLRenderTarget(1, 1),
      reflection: new THREE.WebGLRenderTarget(1,1),
      background: new THREE.WebGLRenderTarget(1, 1, { depthBuffer: false }),
      rimLight: { value: 0 },
      lensSize: { value: .26 },
      soundLight: { value: 0 },
      sideLight: { value: 0 },
      lightSweep: { value: new THREE.Vector2() },
      prints: Array.from({ length: 8 }, () => new THREE.Vector4(0,0,2,0)),
      edgeBeat: { value: new THREE.Vector2() },
      opacity: { value: 0 },
      pixelStep: { value: new THREE.Vector2() },
      spillBounds: { value: new THREE.Vector4() },
      size: new THREE.Vector2(),
      clear: new THREE.Color(),
      forward: new THREE.Vector3(),
      offset: new THREE.Vector3(),
      projected: new THREE.Vector3(),
      sceneValues: new Float32Array(6),
      contacts: pawNames.map(() => new THREE.Vector4()),
      up: new THREE.Vector3(),
      foot: new THREE.Vector3(),
      groundStrength: 0,
      center: 0,
      lastTime: 0,
      readyAt: 0,
      mobile: false
    };
    state.maskMaterial = makeOutlineMask(THREE, state.rimLight, state.sideLight, state.lightSweep, state.edgeBeat);
    state.scenery = makeScenery(THREE, state);
    root.add(state.scenery);
    state.ground = makeGround(THREE, state);
    root.add(state.ground);
    const spill = makeOutlineSpill(THREE, state);
    root.add(spill);

    const glass = makeGlassMaterial(THREE, state);
    state.details = new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,skinning:true,
      uniforms:{opacity:state.opacity,beat:state.edgeBeat},
      vertexShader:glass.vertexShader,
      fragmentShader:`
        varying vec3 viewNormal;
        uniform float opacity;
        uniform vec2 beat;
        void main(){
          vec3 n=normalize(viewNormal);
          float glint=pow(max(0.,dot(n,normalize(vec3(-.37,.52,.8)))),29.);
          float edge=1.-abs(n.z);
          vec3 c=vec3(.035,.083,.154)+vec3(.26,.43,.63)*edge*edge+glint*(1.24+.54*beat.x)+.47*pow(max(0.,dot(n,normalize(vec3(.58,.3,.76)))),57.);
          gl_FragColor=vec4(c,opacity*(.59+.34*glint));
          #include <encodings_fragment>
        }`
    });
    state.loaded=loadModel(THREE).then(gltf => {
      gltf.scene.updateMatrixWorld(true);
      let hasBody = false;
      gltf.scene.traverse(mesh => {
        if (!mesh.isSkinnedMesh) return;
        mesh.frustumCulled = false;
        if (mesh.material.name === 'Fur') {
          reshapeEars(THREE, mesh);
          mesh.material = glass;
          state.body = mesh;
          mesh.layers.enable(maskLayer);
          mesh.layers.enable(reflectionLayer);
          mesh.renderOrder = -1.2;
          hasBody = true;
        } else {
          mesh.material = state.details;
          mesh.renderOrder = -1.05;
        }
      });
      const clip = THREE.AnimationClip.findByName(gltf.animations, 'Run');
      if (!hasBody || !clip) throw new Error('The dog rig or Run clip is missing');
      const dog = new THREE.Group();
      dog.add(gltf.scene);
      dog.userData.rackSubject=true;root.add(dog);
      state.mixer = new THREE.AnimationMixer(gltf.scene);
      smoothRunClip(THREE, clip);
      state.mixer.clipAction(clip).play();
      state.paws = pawNames.map(name => gltf.scene.getObjectByName(name));
      if (state.paws.some(paw => !paw)) throw new Error('The dog paw bones are missing');
      makeTether(THREE,state);
      calibrateStance(THREE, state, dog, clip);
      state.dog = dog;
      state.face=dog.getObjectByName('Head');
      state.ears=['Ear_L','Ear_R'].map(n=>dog.getObjectByName(n));
      state.tail=[1,2,3,4,5].map(i=>dog.getObjectByName('Tail'+i));
      state.jaw=dog.getObjectByName('Jaw');
      state.rest=[state.face,state.jaw,...state.tail,...state.ears].map(b=>({b,q:b.quaternion.clone()}));
      state.story=makeStage(THREE,state);
      state.readyAt = performance.now();
      if (window.__wakeHue3D) window.__wakeHue3D(1000);
    }).catch(problem => {
      console.warn('玻璃狗模型載入失敗，保留原有的 07 背景。', problem);
    });
    return state;
  }

  function renderOptics(state, scene, camera, renderer, wall) {
    renderer.getSize(state.size);
    const width = Math.max(1, state.size.x);
    const height = Math.max(1, state.size.y);
    state.pixelStep.value.set(1 / width, 1 / height);
    const maskScale = state.mobile ? .92 : 1;
    const frost=Math.min(state.mobile ? .46:.39,640/Math.max(width,height));
    state.reflection.setSize(Math.max(1,Math.round(width*frost)),Math.max(1,Math.round(height*frost)));
    const bgScale = state.mobile ? .55 : .75;
    state.mask.setSize(Math.max(1, Math.round(width * maskScale)), Math.max(1, Math.round(height * maskScale)));
    state.background.setSize(Math.max(1, Math.round(width * bgScale)), Math.max(1, Math.round(height * bgScale)));

    const target = renderer.getRenderTarget();
    const clearAlpha = renderer.getClearAlpha();
    renderer.getClearColor(state.clear);
    const layers = camera.layers.mask;
    const wallLayers = wall.layers.mask;
    const background = scene.background;
    const override = scene.overrideMaterial;
    const autoClear = renderer.autoClear;
    try {
      scene.background = null;
      renderer.autoClear = true;
      camera.layers.set(maskLayer);
      scene.overrideMaterial = state.maskMaterial;
      renderer.setClearColor(0x000000, 0);
      renderer.setRenderTarget(state.mask);
      renderer.render(scene, camera);

      camera.layers.set(backdropLayer);
      scene.overrideMaterial = null;
      wall.layers.enable(backdropLayer);
      renderer.setClearColor(0xffffff, 1);
      renderer.setRenderTarget(state.background);
      renderer.render(scene, camera);

      // Capture the posed glass and the active props, never the album or floor.
      camera.layers.set(reflectionLayer);
      renderer.setClearColor(0x000000,0);
      renderer.setRenderTarget(state.reflection);
      renderer.render(scene,camera);
    } finally {
      wall.layers.mask = wallLayers;
      camera.layers.mask = layers;
      scene.background = background;
      scene.overrideMaterial = override;
      renderer.setClearColor(state.clear, clearAlpha);
      renderer.setRenderTarget(target);
      renderer.autoClear = autoClear;
    }
  }

  function animate(THREE, state, camera, seconds, reduced) {
    const pure = document.body.classList.contains('hue-prism-only');
    const now = performance.now();
    const elapsed = state.lastTime ? Math.min(.06, (now - state.lastTime) / 1000) : 1 / 60;
    state.lastTime = now;
    state.center += ((pure ? 1 : 0) - state.center) * (1 - Math.exp(-elapsed * 6));
    const depth = Math.max(12, camera.position.length()) * 1.30;
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * .5)) * depth / (camera.zoom || 1);
    const halfW = halfH * camera.aspect;
    const approach=reduced?1:.68+.32*ramp(seconds,0,16);
    // Frame the rig in song time, without changing the album camera or accumulating drift.
    const elapsedBreak=seconds-188.64;
    const impulse=elapsedBreak>0 ? Math.sin(64*elapsedBreak)*Math.exp(-elapsedBreak*17):0;
    const zoom=reduced?1:1+.012*Math.sin(seconds*.54)+.046*(bell((seconds-48.92)/1.24)+bell((seconds-161.07)/1.06))
      +.055*bell((seconds-176.42)/1.12)-.048*bell((seconds-179.52)/1.83)
      -.052*ramp(seconds,192,205)-.39*ramp(seconds,206,221);
    const phone=window.__hueCinemaFX.portraitFrame();
    const scale = (1+.092*phone.solo)*zoom*approach*Math.min(halfH * (1.02 + .12 * state.center), halfW * (state.mobile ? .9 + .29 * state.center : .82));
    const placement = (state.mobile ? .39 : .40) * (1 - state.center) + .12 * state.center+.165*phone.caption;
    camera.getWorldDirection(state.forward);
    // Keep a shallow view across the plane even when the rig is raised behind the CD.
    state.root.quaternion.copy(camera.quaternion);
    state.root.rotateX(.205 + Math.atan2(halfH * placement - scale * (.35 - state.groundLevel), depth));
    state.ground.scale.setScalar(scale);
    state.ground.position.set(.6 * scale, state.groundLevel * scale, 0);
    state.offset.set(halfW * (.06+.88*(1-approach)), halfH * placement - scale * .35 + (reduced?0:impulse*.009*halfH), 0);
    state.root.position.copy(camera.position).addScaledVector(state.forward, depth)
      .add(state.offset.applyQuaternion(camera.quaternion));
    state.dog.scale.setScalar(scale);
    state.dog.rotation.set(0, -Math.PI / 2, 0);
    const speed=reduced ? .55 : 1;
    const clock=cycleAt(seconds,speed),phase=clock-Math.floor(clock),g=gaitAt(seconds);
    for(const {b,q} of state.rest)b.quaternion.copy(q);
    state.mixer.setTime(phase*state.runDuration);
    for(const {b,q} of state.rest)q.copy(b.quaternion);
    torso(state,phase,g);
    gesture(state,seconds,reduced,phase);
    state.dog.position.y=jump(seconds)*scale;
    const touch=bell((seconds-48.92)/.32)+bell((seconds-161.07)/.21);
    const pressure=.023*bell((seconds-49.02)/.12)+.009*bell((seconds-161.11)/.07);
    const retreat=bell((seconds-161.29)/.144);
    for(let i=0;i<4;i++) poseLeg(state.legs[i],i,clock-offsetAt(i,g),g,state.bones.Root.position.y,touch,retreat,freeStride(seconds,reduced),pressure);
    state.root.updateMatrixWorld(true);

    state.up.set(0, 1, 0).applyQuaternion(state.root.quaternion);
    const groundHeight = state.groundLevel * scale;
    const groundWidth = scale / (2 * halfH);
    state.lensSize.value = groundWidth;
    state.projected.copy(state.root.position).addScaledVector(state.up, groundHeight).project(camera);
    state.scenery.material.uniforms.uFloor.value.set(
      state.projected.x * .5 + .5, state.projected.y * .5 + .5,
      .63 * groundWidth, state.groundStrength);
    state.scenery.material.uniforms.uAspect.value = camera.aspect;
    for (let i = 0; i < state.paws.length; i++) {
      const foot = state.paws[i].getWorldPosition(state.foot);
      const lift = foot.sub(state.root.position).dot(state.up) - groundHeight;
      const contact = 1 - THREE.MathUtils.smoothstep(lift / scale, .019, .091);
      foot.add(state.root.position).addScaledVector(state.up, -lift).project(camera);
      state.contacts[i].set(foot.x * .5 + .5, foot.y * .5 + .5,
        state.groundStrength * contact, (.056 + .064 * (1 - contact)) * groundWidth);
    }

    updateGround(state, seconds, speed, reduced);
    updateTether(state,seconds,scale,reduced);
    state.story(seconds,scale,reduced);
    state.projected.copy(state.root.position).addScaledVector(state.up, scale * .38).project(camera);
    const radius = scale;
    state.spillBounds.value.set(
      state.projected.x * .5 + .5, state.projected.y * .5 + .5,
      radius / (2 * halfW) + 26 * state.pixelStep.value.x,
      radius / (2 * halfH) + 26 * state.pixelStep.value.y);
  }

  window.__syncHueGlassDog = function (THREE, scene, camera, renderer, wall, selected, opacity, mobile, time) {
    if (!selected || !wall || !renderer) {
      if (rig) {
        if(rig.hasOptics){
          rig.hasOptics=false;
          rig.mask.dispose();rig.background.dispose();rig.reflection.dispose();
        }
        rig.root.visible = false;
        rig.lastTime = 0;
      }
      return;
    }
    if (!rig) rig = createRig(THREE, scene);
    const state = rig;
    if (!state.dog || opacity <= .002 || state.scene !== scene) {
      state.root.visible = false;
      return;
    }
    state.mobile = mobile;
    state.root.visible = true;


    const seconds = Number.isFinite(time) ? Math.max(0, time) : 0;
    const reduced = reduceMotion.matches;
    state.opacity.value = opacity * Math.min(1,(performance.now()-state.readyAt)/420)*(1-ramp(seconds,215.6,219.84));
    state.ground.material.uniforms.exitRing.value=opacity*(reduced ? .35:1);
    sceneAt(THREE, state, seconds, reduced, wall.material.uniforms.uLightLevel.value);
    animate(THREE, state, camera, seconds, reduced);
    state.hasOptics=true;
    renderOptics(state, scene, camera, renderer, wall);
  };
})();

// Measured from audio/08.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_PLAYDEAD_AUDIO = {
  low:
    '00000000000000_GGHvHGWYGHzGCA_HBLcHPmFFFq9DQjGDoIBA_A8Bt97jJA6-CF9_PDRXEHkEA7v67PY65wC66_86Ie65gRBIz' +
    'SKKdC9gK76_867x65VZG5maAbBAbROLIhMGDzDCIgB8nJ99_CUIgPHVN7PyEEGwGFVPDA_IDAuEDWVD8wHE8_E9LnNGjK98_D9Dc' +
    '88eNB9weC57FjNNlbEHADl9BPYRFgDiEnFmHVOOYHgFnHkCfF313445244334433344446343424553343336843535544353455' +
    '4323445443533585633465333533645222433334333554344352332335235cMLDD8YWLDFw8GJhEEaM87wA88r97NX6HhLE9_H' +
    'GHn9HgMDF-89Bq88SWA5pCDJxGAMb97gHEA-FFJeH8mI89xC9Bj6DdMD9-FCIf7MfNCCyBBDxCFHg8DmHMDu9CJV52kG22_626p5' +
    '5RV21x873u41LX86pB21z51Ff31cK21z819m92ZL41z793y43WP27w921_78KZ51oD82x61Fh82qB22_55Eh45fI21_615s40000' +
    '0000Lr4GjE6Dw6CDo5FhG9Dz7EDt6FUQ8Hv6CFv5EQT6EoCBGx5GJh9GhFAF_CCJY9GbL7Fw9CAt7HVRCFrC9Au5DHi7InACBxBC' +
    'MZ6BhKBCy9CFl9B91000005_GJTOBFnCDEqDDIaBDZJDCyBBBmC9OTEHnEDBuEFLaDGhHBBsBEIbIBRSCCv9DCe89aJ9Eo8AAn99' +
    'LV89pEC8rH9XQEEfICGwHEEjDAfIAArEBEqBALNBCp9EGaFDRRFCmBGDsDAFcABoCHEtDCElCGYKEFtICAl6FURCBoEHHfBCMVCA' +
    'u8C9lBBPL98aC6DrBAHb7ETS98rIC7wFBEPHEsDCGnCAPYBDfVCCfSCAVVKhJCDq9ETSDHp998s67NQ75uBHItHBNYGFcIJFzEFH' +
    'kA6XQB9vE74v7EIQCAtFA8jDEJcCAdLDBzC9Bn77WOCKtFC9uHDIZBGfMHDs7EFtCKI9wbPVlZGCAWMDCzCA8vBOTKJLqCIE-ECG' +
    'XFMaLKGuGDCmAAYQNLyDLJuFCQUCBwFZJuEQLfI8lD77_GQKWDIfCADv94AmMRuGeDdIB59796778311738620000000000D_FDR' +
    'LHEjDBCYHFRUOFjKGBrGKQQHGgHA7xGCHcDBbPGJpIADbGHeMVJoIVGiF8HTDBnECBzCFPRB7jJA4_FNNR9IhJBAqDBFhDEbMCLo' +
    'GAAfGETOB9lFHDiA9LT9ApDDByCEFZHDcD98q88BZMJXMHCo8EEnBAFXCHoIC9uBFLVB6fRIEbF9Dc9CiECCl8CJcF9ZE8BoD79q' +
    'MHbI96o6FGn6CWKBMoEDFkIBFZIDUD83_BIGaCFeIACgBDJZACSEGHpFCEdI8aMCFeGD8kHGQSEJmKBImEEaNFEnHDEs9ABc7AWJ' +
    '87dDBJgA9QQADnDEAqG8SVFDiIFIrFGOSHBpF96nBCFj77NQACnADDjCFVMBBeDDJmEDEeBGcKEAsBAHcBGQICJlI96iAENMADiE' +
    'EGeCAVPDEuA99a8DOSB6TF5CrCDAcAGbLBAjJB9mCFSHECpFDHZEBMYC9gZEDcTDOKIHpJCBkBEKfDGdMCGxFHKZEJlMCErGDEpE' +
    'CUTBNtFEHlIFIfGHZICD_GCAXDHiJBCkD9KfDCVOEHyECFiBDUSDCuXPHuHiEDYXL9kDlFDHdCCBA_hJGmHUQRSJCBB9B9861110' +
    '101011062221011101001111000101110010000010001000000000000000000000000000000000000000000113EdLEUXDRPB' +
    'B86eNOSJBDrEYSEWAQJQSBeD9iAQMLKCaIBAxHEDaJMFbDClFULJSFUIaUCaD9W86OXA8nCXUAWCMFKOBXD7kDRJJKDbJCCzEIKk' +
    'EGZaEWE89CpBBKRCBEDDCDRYFNGGgHaGhICEcHNTFECxBaCWDEPWCAmGGBsERLPLEoHeBdDCNOLOEFHE_9ABvDBNOUGbFGBmFVHP' +
    'EDlDeCZFFNgFIcMcIeHJQYLTLABC-CDGbMFQXGFoHDEFF400000000000',
  spark:
    '00000000000000t7000000002000040010403070601RS000010000002110U000002004050hE0000000001020000200080135' +
    '015p000020000000000G000H04000011bK0000300220020001000080080016p0000000000000L00040P00020026TR0003010' +
    '00000000Q05000030000g0000060A0P0N0L0470I0Q070F2000GR0020m000400M400a00CL0130400A001004D500000S00R600' +
    'i70060000260200L020A00J900k005N0440010520000A8060500S000B0B0000B3400A00000h00C030DI00S800S0023005403' +
    '4000V000020l000d008P0010010211060S014B000Y00a300f00801025040002N003500b005A006000E0011000040A0000S00' +
    '08000D0D000N0050B00080130008000B06A0101040520B000D0H02000A022001D5901050004I000R40000080009002400520' +
    '07000002Q000H100800b000D09001000BBO01060E4020807090D1020009080CB00GU0R030E2000002I40AL0C00235F080D01' +
    '1055007090A0704G0A0O009c05I007T0d0e000g2P000064B000h00R0_001t0B0y00LE00J0B_002C0W00Z000_0080040_0930' +
    '0003CS0P4M000Th00w0280x08000g00G7084j0A072304G0HP000O0B0-0001013CMj00H06O6B000_0I0p028IL0L00D806C0A0' +
    '8hH006T404000b0R00020A02A0INN00000075e05025O00H0B09000C0m00000000Q006400KC00b30LD0071001103090Y00111' +
    '00S00Z100W00700000404000X00B020IA00a000O0020J09011040D9000A00R00D90000504070A000010D300050B70000E0X0' +
    '0C010F0B0100D080A0A0C0906G0I050CF000R000D0N0610O06F003070001609166900060006030S30000100000000065O00D' +
    'D00400800DD000L0D10B09000A040C001B00I08500630L060L0400009G1000F05040C00D8A0H8602403008M09000Z00A0520' +
    '00301J015080E000G0503RJ0000Z007C200250PK00Q00C29003I07a09050E0R00k640b00030I0GB0CB0La02000C610290G0L' +
    '03I00540200094070334080000C67000k08R004W0C0N070e064040628600_0C20o000g000U00g0X0F0i000470z00C000_0F0' +
    '7010l0J0D00900J03X8200eS03e06G8i0f000_0B0X01Dc0F0A000S007_0k0M020_0j000060_000740N0J000_0S0Q060E6040' +
    '45J0EB0G006S01Ja039000T00E1050000Q709N000110AKK0E083N00Fa40i02DA0_0H100040058F030C013080C000J000600P' +
    'F090003B000D00702000031430400P00A300C0R00804600E0028000140820700560040500490001933J090780B0800F000C0' +
    '0T000O00131260360090G00W0007006F00F0011140U3000A0A000E00434009004301504007070B060K060HA0P0Ew0070V0BG' +
    '0Z0T0600Y000_0C0901n000u020b0_002050L0a03B060Q001j0T0D0T4080A0G03B0080I00608690KD0800051D0Kh00400903' +
    'Z0006PM000ABS0Q00H0_0i0400C400_000b00JY00X000p00009S0000_000g00Z000_060f0A0K0020r00B00ER0Q090FDN09A0' +
    '53i0K00GV0l0060IE00S0fO06L0J0I_00390Ah0P005b0000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 08.lrc 歌詞）：時間、段落名、心電起搏度、薄荷幽霧濃度、幽影重疊度
  const cues = [
    [0,      'queue',   0.22, 0.36, 0.15], // 前奏／隊伍盡頭、沒有出口（近乎裝死平線＋淡淡薄荷霧）
    [89.5,   'vanish1', 0.78, 0.74, 0.45], // 副歌一：看不見／變不見／再一遍（隨 130 BPM 起搏又歸平）
    [135.1,  'confess', 0.38, 0.48, 0.25], // 主歌二：我想自首、拿著號碼牌走
    [179.4,  'vanish2', 0.86, 0.82, 0.62], // 副歌二：看不見／變不見／再一遍
    [223.8,  'ghost',   0.95, 0.96, 0.92], // 終段：再一遍／當一個裝死的鬼（雙層微脈＋空靈薄荷薄紗）
    [268.0,  'flat',    0.16, 0.42, 0.30], // 尾聲：裝死歸於靜謐平線
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.2);

    const lowRaw = sampleTrack(HUE_PLAYDEAD_AUDIO.low, time, 0.07);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.48);
    const sparkRaw = sampleTrack(HUE_PLAYDEAD_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 130 BPM 催眠重拍偵測
    const recentLow = (
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.30), 0.07) +
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.60), 0.07) +
      sampleTrack(HUE_PLAYDEAD_AUDIO.low, Math.max(0, time - 0.90), 0.07)
    ) / 3;
    const pulse = clamp(low * 0.80 + 1.50 * Math.max(0, low - recentLow));
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      wake: lerp(prev[2], cur[2], blend),
      veil: lerp(prev[3], cur[3], blend),
      echo: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      time,
      reduced: !!reduced,
    };
  }

  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（純即時音樂音波抖動 × 極簡翡翠心電監測儀表美學）
  //    歌曲時間定位脈衝，錄音低頻及即時頻譜決定振幅，無聲時平線。
  // ---------------------------------------------------------------------------
  const ECG_SAMPLES = 192;

  function createEcgTexture(THREE) {
    const data = new Uint8Array(ECG_SAMPLES * 4);
    for (let i = 0; i < ECG_SAMPLES; i++) {
      data[i * 4 + 0] = 128; // 主即時音波高度（0..255，128 = 基準平線）
      data[i * 4 + 1] = 128; // 次層微弱回音音波
      data[i * 4 + 2] = 0;
      data[i * 4 + 3] = 255;
    }
    const tex = new THREE.DataTexture(data, ECG_SAMPLES, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.needsUpdate = true;
    return { tex, data };
  }

  const vertex = `
    uniform float uAspect,uPrismOffsetY,clock,head,braid,heart,beat,bars,queue,zoom,alive,late,vanish,red,quiet,depth,spread;
    uniform sampler2D uEcgTex;
    varying vec3 vN; varying vec2 space; varying float blur;
    varying vec4 vTrace;

    const float TAU=6.2831853;
    vec3 path(float u,float j){
      float k=abs(j),lead=1.-step(.5,k);
      float a=TAU*u;
      float lag=j*.76+.16*sin(1.71*j);
      float phase=a*(1.03+.045*j)-clock*1.34+lag;
      phase+=.21*sin(phase+.38*j+.31*clock)+.085*sin(2.*phase-.62*j);
      vec4 data=texture2D(uEcgTex,vec2(clamp(u+.024*sin(j*4.)*(1.-queue)+j*.009*(1.-queue),0.,1.),.5));
      vec2 raw=(data.rg*255.-128.+(data.ba*255.-128.)/252.)/127.;
      float h=mix(raw.y,raw.x,lead);
      float x=(u-.5)*uAspect*1.19;
      float level=j*(.029+.008*queue)+(1.-queue)*.032*sin(j*1.83);
      float wing=sin(a*1.24+.62*lag-clock*.84+.19*sin(.51*clock+lag));
      float y=level+(.15+.041*beat)*h*(1.-.045*k)+alive*(.012+.009*k)*wing*(1.-queue)*(1.-late*lead);
      float z=-.042*k+lead*.028+alive*.026*cos(phase)*(1.-late*lead);
      float gate=bars*(1.-lead);
      float cage=cos(a*3.+.46*j-clock*.64);
      y+=gate*(.049*cage+.04*sign(j))*sin(.5*a);
      z+=gate*.112*sin(a*3.+.46*j-clock*.64);
      y=mix(y,.21*level+(.087+.031*cos(j*4.))*(sin(phase+j*.28)+.105*sin(2.*phase+.78*j))+.023*h,braid);
      z+=braid*.119*cos(phase+j*.28);
      // The strands follow different orbits about a tilted, breathing cavity.
      float size=min(.179,uAspect*.31)*(1.-beat*.082);
      float theta=a+clock*.39+.44*j;
      float turn=theta+.17*sin(2.*theta+.35*clock+j*.8);
      float bulge=1.+.119*cos(3.*theta-clock*.36)+.067*sin(2.*turn+.29*clock);
      vec3 core=vec3(.93*sin(turn)*bulge,.98*cos(theta)-.19*cos(2.*theta)+.08,.49*cos(2.*theta+.32*clock+.75*j));
      core.xy*=1.-.128*k;
      float lean=.32*sin(clock*.66)+j*.76;
      core.yz=mat2(cos(lean),sin(lean),-sin(lean),cos(lean))*core.yz;
      float yaw=.55*sin(clock*.54)+j*.56;
      core.xz=mat2(cos(yaw),sin(yaw),-sin(yaw),cos(yaw))*core.xz;
      core.y+=.14*core.x;
      return mix(vec3(x,y,z),size*core,heart);
    }
    void main(){
      float u=position.x,j=position.z,k=abs(j);
      float lead=1.-step(.5,k);
      float phi=position.y;
      vec3 p=path(u,j);
      vec3 tangent=normalize(path(u+.0065,j)-path(u-.0065,j)+vec3(.000001,0.,0.));
      vec3 side=normalize(cross(vec3(0.,0.,1.),tangent)+vec3(0.,.00001,0.));
      vec3 n=cos(phi)*side+sin(phi)*cross(tangent,side);
      float focus=sin(6.2831853*u*2.-clock*2.48+j);
      float gather=exp(-pow(abs((u-head)*13.),2.))*alive*(1.-late);
      float drift=.5+.5*sin(6.2831853*u*3.-clock*1.34+.68*j);
      float width=(.0076+.006*drift+.009*gather+.0028*beat+.022*zoom);
      width*=mix(1.,.76,smoothstep(.8,2.,uAspect))*(1.-.54*smoothstep(.06,1.,abs(tangent.y)));
      float rebound=exp(-pow(abs((u-head+.074)*16.),2.));
      width*=1.+alive*(1.-late)*(.18*rebound-.12*gather)*(.38+.62*beat);
      width=mix(width,.022+.015*drift,late);
      float thick=mix(.002+.0026*drift+.007*braid,width,lead);
      thick=mix(thick,(.021+.031*drift+.008*focus)*(1.-.24*k)*min(1.,uAspect*1.9),heart);
      blur=(1.-lead)*smoothstep(.12,3.35,k-.62*focus)*(1.-heart)*(1.-.64*braid);
      thick+=.013*blur;
      float alpha=mix((.225+.575*heart+.14*braid+.075*spread)*smoothstep(k-.99,k,depth),1.-.54*vanish,lead);
      alpha*=1.-heart*smoothstep(1.,2.,k);
      p+=thick*n;
      p.y+=.22-1.2*uPrismOffsetY-.046*(1.-smoothstep(.0,.09,uPrismOffsetY));
      p.z*=.62;
      space=p.xy;
      vN=n;
      vTrace=vec4(u,j,alpha,p.z);
      
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
    }`;
  // Shared studio lighting. The glass samples the same field as the wall.
  const studio=`
    float bell(float x){return exp(-x*x);}
    vec3 lightField(vec2 p,float t){
      float plane=p.y+.31*p.x+.055*sin(4.*p.x+t*.35);
      vec3 c=mix(vec3(.998,.99,.982),vec3(.817,.907,.95),smoothstep(-.19,.54,plane));
      c+=vec3(.09,.075,.043)*bell((plane-.281)*15.);
      c-=vec3(.067,.044,.022)*bell((plane-.19)*11.)*bell((p.x-.18)*3.);
      c+=vec3(.037,.056,.064)*bell((p.y-.14*p.x)*9.);
      return mix(vec3(.994,.992,.988),c,.60);
    }`;
  const glass = studio+`
    uniform float clock,beat,spark,uOpacity,red,late,head,life,vanish,heart,braid,alive;
    varying vec3 vN; varying vec2 space; varying float blur;
    varying vec4 vTrace;
    void main(){
      vec3 n=normalize(vN);
      float u=vTrace.x;
      float j=vTrace.y,lead=1.-step(.5,abs(j));
      float facing=abs(n.z);
      vec3 eye=vec3(0.,0.,-1.);
      vec3 inRay=refract(eye,n,.687);
      vec3 exitN=n-2.*dot(n,inRay)*inRay;
      vec3 ray=refract(inRay,-exitN,1.455);
      vec3 mirror=reflect(eye,n);
      float flow=sin(12.56637*u-clock*.83+.74*j);
      vec3 c=lightField(space+ray.xy*.49,clock);
      float strip=ray.y+.36*ray.x+.26*flow+.21*mirror.x;
      float light=mirror.y-.36*mirror.x+.14*flow;
      float rim=bell((facing-.36+.11*flow)*6.);
      c-=vec3(.34,.244,.139)*bell((strip-.31)*4.)*(.78+.22*flow);
      c-=vec3(.31,.254,.18)*rim*(.55+.4*sin(7.*u+clock*.55+j));
      c-=vec3(.24,.18,.135)*bell((light+.56)*9.);
      float caustic=bell((strip+.063)*23.)+.68*bell((light-.45)*18.);
      vec3 prism=.5+.5*cos(vec3(0.,2.094,4.188)+17.*strip+4.*mirror.x+flow);
      c+=(prism-.51)*(.17+.17*spark)*rim*(1.-smoothstep(.52,.75,facing));
      c-=vec3(.21,.174,.111)*bell((ray.x+.4*ray.y-.36*flow+.18)*6.)*bell((facing-.71)*3.);
      c+=vec3(.41,.39,.34)*caustic;
      c+=.17*bell((light+.31)*6.)*bell(flow*2.);
      c=mix(c,vec3(.997,.984,.946),.58*bell((light-.11)*30.)*bell((flow-.45)*1.6));
      float dx=(u-.5)*45.;
      float pulse=late*red*(.53*bell(dx)-.25*bell((dx-.91)*2.)-.15*bell((dx+1.)*2.));
      float spot=bell((u-head)*34.);
      float fine=bell((n.y-pulse)*mix(4.,9.,late));
      float hot=lead*red*(.074+.926*spot);
      c=mix(c,vec3(1.,.166,.104),hot*(.8*fine+.2*bell((n.y-pulse)*2.)));
      c+=life*bell((u-head)*123.)*vec3(.75,.374,.22)*lead;
      c+=vec3(.155,-.09,-.07)*heart*bell(10.*length(space.xy-vec2(.0,.021)))*(.46+beat);
      c+=spark*.39*bell(14.*(mirror.x+.39))*bell(4.*(light-.29));
      float soft=blur*.89;
      c=mix(c,vec3(.646,.757,.82),soft);
      float alpha=vTrace.z*mix(.92,.32*pow(facing,4.),soft);
      gl_FragColor=vec4(c,uOpacity*alpha*smoothstep(.0,.26,facing));
    }`;
  function buildPlaydeadWallMaterial(T,tex){
    const uniforms={uEcgTex:{value:tex}};
    'uOpacity uAspect uPrismOffsetY uFlatline uRevive uTime uPulse clock braid heart beat bars queue zoom alive late vanish red quiet depth spread spark head life ripple'.split(' ').forEach(k=>{uniforms[k]={value:0};});
    return new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,depthTest:false,
      vertexShader:`varying vec2 p;void main(){p=(uv-.5)*1.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:studio+`
      varying vec2 p;
      uniform float uOpacity,uAspect,uPrismOffsetY,clock,beat,red,heart,alive,ripple,head,life,braid,late;
      uniform sampler2D uEcgTex;
      float glow(float x){return exp(-x*x);}
      void main(){
        vec2 q=vec2(p.x*uAspect,p.y-.22+1.2*uPrismOffsetY+.046*(1.-smoothstep(.0,.09,uPrismOffsetY)));
        vec3 wall=lightField(q,clock),col=wall;
        float trace=(texture2D(uEcgTex,vec2(.5+p.x/1.19,.5)).r*255.-128.)/127.;
        float height=q.y-.108*trace;
        float y=height+.065;
        col-=vec3(.126,.081,.047)*glow(y*8.)*(1.-heart)*(1.-braid);
        float offset=q.y+.21+.019*sin(q.x*9.+clock*.75);
        float focus=glow(offset*24.)*glow(q.x*2.8);
        col-=vec3(.087,.069,.052)*focus*(.24+.76*heart);
        float arc=offset+.036*cos(10.*q.x+clock*.9)+.024*trace;
        vec3 color=.5+.5*cos(vec3(0.,2.094,4.188)+q.x*16.+arc*91.+.46*clock);
        col+=focus*(.012+beat*.022)*glow(arc*64.)*mix(vec3(.73),color,.18);
        col=mix(wall,col,.5);
        col=mix(col,vec3(.997,.996,.992),.92*late);
        col-=heart*vec3(.122,.088,.049)*glow(length(q)*5.6);
        col+=vec3(.062,-.046,-.03)*red*late*glow(q.x*12.)*glow(q.y*16.);
        gl_FragColor=vec4(col,uOpacity);
      }`});
  }
  // Static tube grids. Only the shared 192-sample score and uniforms change.
  function theatre08(T,r,scene,mobile){
    const root=new T.Group();
    root.name='hue-playdead-pulse';root.renderOrder=0;
    scene.add(root);
    const u=r.wallMat.uniforms;
    function tube(lanes,N,M,name,near,order){
      const g=new T.BufferGeometry(),points=[],ids=[];
      for(const j of lanes){
        const start=points.length/3;
        for(let i=0;i<=N;i++)for(let a=0;a<M;a++){
          points.push(i/N,2*Math.PI*a/M,j);
          if(i===N)continue;
          const p=start+i*M+a,b=start+i*M+(a+1)%M;
          ids.push(p,b,p+M,b,b+M,p+M);
        }
      }
      g.setAttribute('position',new T.Float32BufferAttribute(points,3));
      g.setIndex(ids);
      const mesh=new T.Mesh(g,new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,vertexShader:vertex,fragmentShader:glass}));
      mesh.name=name;mesh.userData.rackSubject=near;mesh.frustumCulled=false;mesh.renderOrder=order;
      root.add(mesh);
      return mesh;
    }
    const back=tube([-3,3],mobile?152:226,6,'pulse-choir',false,-1.7);
    const pair=tube([-2,2,-1,1],mobile?220:320,12,'pulse-echo',true,-1.6);
    tube([0],mobile?370:566,20,'pulse-life',true,-1.5);
    const bell=x=>Math.exp(-x*x);
    // Positive phase leads the travelling peak. Leave more time for the pressure to settle.
    const signal=y=>.185*bell((y+.202)*13)-.302*bell((y+.091)*23)
      +bell(y*(21+9*smooth((y+.027)/.054)))-.215*bell((y-.065)*30)+.13*bell((y-.161)*20);
    const beats=[89.49,105.65,179.45,194.37,223.8,238.52];
    const lines=[94.67,109.27,183.15,197.95,227.54,242.24];
    const returns=[98.39,113.01,186.85,201.65,231.38,245.98];
    function draw(camera,d,H,t,s,on,opacity,dt){
      const go=(a,b)=>smooth((t-a)/(b-a)),span=(a,b,c,e)=>go(a,b)*(1-go(c,e));
      const motion=s.reduced ? .28:1;
      const live=on && t>1.81 && t<268.5 && !(t>90.17 && t<90.36) && !(t>148.48 && t<149.30);
      const alive=live?1:0;
      const metric=(t-1.81)*130/60;
      const chorus=span(88.6,89.49,119,121)+span(178.5,179.45,208,210)+go(222,223.8);
      let vanish=0,press=0,revive=0;
      for(let i=0;i<beats.length;i++){
        vanish+=span(beats[i],beats[i]+1.38,lines[i],returns[i]);
        press+=span(lines[i],lines[i]+1.65,returns[i]-.15,returns[i]+.14);
        revive+=span(returns[i]-.06,returns[i]+.16,returns[i]+.4,returns[i]+1.7);
      }
      let thinning=0,loss=0,last=0;
      for(let i=0;i<4;i++){
        thinning+=.25*go(253.3+i*.92,253.82+i*.92);
        loss+=.25*go(257.04+i*.92,257.73+i*.92);
        last+=bell((t-260.74-i*.92)/.172);
      }
      const late=go(263.87,264.14),end=go(267.5,268.43);
      const secret=bell((t-267.19)/.105)+.41*bell((t-267.38)/.077);
      const quiet=span(30.4,32,45,46.2);
      const braid=alive*span(119,123,130,135.15);
      const heart=alive*span(207,212,221.7,225.5);
      const queue=span(44,58,65,67)+span(71,75,83,89)+span(149,152,156,159);
      const bars=alive*(span(66,68,71.3,75)+span(170,173,177,179));
      const spread=span(156,157.55,158.2,159.45)+span(223.7,225,230,232)+span(238.5,239.7,249,253.3);
      // One soft echo pair at rest. Open the field on refrains and clear it before the final flatline.
      const layers=1.12+.24*queue+.94*chorus+.61*spread+.88*braid+.45*bars;
      const opening=go(14,23)*(1-.95*quiet)*(1-.82*span(134,136,146,150));
      const depth=alive*lerp(layers*opening,1,heart)*(1-loss);
      const ticks=metric-Math.floor(metric),slow=metric*.5-Math.floor(metric*.5);
      const attack=lerp(bell((slow-.086)*11),bell((ticks-.135)*7),chorus);
      const bass=sampleTrack(HUE_PLAYDEAD_AUDIO.low,t,0);
      // Damped afterbeat, evaluated in song time so seeking cannot leave trailing motion.
      const cycle=lerp(slow,ticks,chorus);
      const after=bell((cycle-.41)*6.7);
      const beat=alive*motion*clamp(attack*(.42+.58*bass)+.24*after+.27*s.pulse+.32*revive);
      const zoom=alive*(span(30,34,40,46)+.54*span(200,202,204,207)+go(264,267));
      const strength=alive*motion*(1-late)*(.34+.39*go(1.81,18)+.21*chorus+.26*revive-.42*quiet)
          *(1-.96*press)*(1-.4*zoom)*(1-.63*loss+.86*last);
      const clock=t*motion;
      const head=late ? .5+(t-267.19)*.36:((metric/4+.5)%1+1)%1;
      const red=alive*clamp((.58+.34*beat+.13*heart)*(1-.7*vanish)*(1-thinning)+secret+.085*late*(1-end));
      
      const bins=r.frequencyBins;
      for(let i=0;i<ECG_SAMPLES;i++){
        const v=i/(ECG_SAMPLES-1);
        const phase=(v-.5)*(mobile?1.18:2.28)*(1-.46*zoom*(1-late))-metric*.25-.5;
        const lag=(1-queue)*.105*(1-go(65,80));
        const x=phase+.5-lag-Math.round(phase+.5-lag);
        const e=phase+.5-Math.round(phase+.5);
        
        const amp=live?bins[Math.min(bins.length-1,Math.floor(Math.abs(v-.5)*31))]/255:0;
        const ripple=.021*amp*Math.sin(39*v-6*clock);
        const main=strength*(signal(x*(mobile ? .75:.94)*(1-.31*zoom))*(1-smooth((Math.abs(x)-.39)/.11))*(.71+.32*bass+.19*amp)-.073*after*bell((x+.099)*10)+ripple);
        const mirror=1-2*span(142.8,144.65,147.85,148.5);
        const echo=alive*motion*(1-end)*(.53+.29*chorus)*mirror*(signal(e)*(.65+.4*amp)+ripple);
        // Preserve subtle curvature under magnification without float texture extensions.
        const a=127*Math.min(1,Math.max(-1,main)),b=127*Math.min(1,Math.max(-1,echo));
        r.ecgData[i*4]=128+Math.round(a);
        r.ecgData[i*4+1]=128+Math.round(b);
        r.ecgData[i*4+2]=128+Math.round(252*(a-Math.round(a)));
        r.ecgData[i*4+3]=128+Math.round(252*(b-Math.round(b)));
      }
      r.ecgTex.needsUpdate=true;
      const vals={clock,alive,beat,heart,queue,braid,bars,depth,head,spread,late,red,zoom,quiet,
        uTime:t,uOpacity:opacity,uAspect:camera.aspect,uPrismOffsetY:0,uPulse:beat,uFlatline:live?late:1,uRevive:live?revive:0,
        life:alive*(1-late+secret),spark:alive*s.spark,ripple:slow,vanish:Math.max(vanish,thinning)*(1-late)};
      for(const k in vals)u[k].value=vals[k];
      root.position.copy(r.wallMesh.position);root.quaternion.copy(camera.quaternion);root.scale.setScalar(2*H);
      root.visible=true;pair.visible=depth>.001;back.visible=depth>2;
      if(window.__hueResponse)window.__hueResponse.cue(8,t,alive*(1-late),alive*secret,live?revive:0);
    }
    return {root,draw};
  }

  let rig = null;

  window.__hueFXFactories['08']=function(T,scene,mobile,renderer){
    const r=ensureRig(T,scene,mobile);
    if(!r.theatre){r.theatre=theatre08(T,r,scene,mobile);r.theatre.root.visible=false;}
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const { tex: ecgTex, data: ecgData } = createEcgTexture(THREE);
    const wallMat = buildPlaydeadWallMaterial(THREE, ecgTex);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-playdead-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      ecgTex,
      ecgData,
      frequencyBins: null,
      pcm: null,
      lastSoundMs: -Infinity,
      forward: new THREE.Vector3(),
      lastMs: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡薄荷冷白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHuePlaydead = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.veil > 0.65 ? '#f4fbf8' : '#f7fbf9');
    g.addColorStop(0.55, '#f8fbfa');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  function hasAudioSignal(r, nowMs) {
    const audio = window.audioPlayer;
    const analyser = window.__hueAudioAnalyser;
    const volume = typeof window.__hueGetVolume === 'function' ? window.__hueGetVolume() : 1;
    if (!audio || audio.paused || audio.ended || audio.seeking || audio.readyState < 2 ||
        audio.muted || audio.volume === 0 || volume === 0 || !analyser ||
        (analyser.context && analyser.context.state !== 'running')) {
      r.lastSoundMs = -Infinity;
      return false;
    }

    const count = analyser.frequencyBinCount;
    if (!count || typeof analyser.getByteFrequencyData !== 'function') return false;
    if (!r.frequencyBins || r.frequencyBins.length !== count) r.frequencyBins = new Uint8Array(count);
    analyser.getByteFrequencyData(r.frequencyBins);

    // Time-domain samples distinguish silence from a spectrum still easing down.
    const size = analyser.fftSize;
    const floats = typeof analyser.getFloatTimeDomainData === 'function';
    const sample = floats ? analyser.getFloatTimeDomainData : analyser.getByteTimeDomainData;
    let soundPresent = false;
    if (size && typeof sample === 'function') {
      const Buffer = floats ? Float32Array : Uint8Array;
      if (!(r.pcm instanceof Buffer) || r.pcm.length !== size) r.pcm = new Buffer(size);
      sample.call(analyser, r.pcm);
      let power = 0;
      for (let i = 0; i < size; i++) {
        const value = floats ? r.pcm[i] : (r.pcm[i] - 128) / 128;
        power += value * value;
      }
      soundPresent = power > size * 0.000004;
    } else {
      soundPresent = r.frequencyBins.some(value => value > 10);
    }

    if (soundPresent) r.lastSoundMs = nowMs;
    return nowMs - r.lastSoundMs < 90;
  }

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHuePlaydeadScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        if(rig.theatre)rig.theatre.root.visible=false;
        rig.lastMs = 0;
        rig.lastSoundMs = -Infinity;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    const audible = hasAudioSignal(r, nowMs);
    r.wallMesh.visible = true;
    if(!r.theatre)r.theatre=theatre08(THREE,r,scene,mobile);
    const song=window.audioPlayer;
    const t=song&&window.__hueCurrentTrack&&window.__hueCurrentTrack.num==='08'?song.currentTime:s.time;
    r.theatre.draw(camera,wallDepth,wallHalfH,t,s,audible,opacity,dt);
  };
})();

// Measured from audio/09.mp3 in 200 ms windows at 8 Hz.
// Low-band energy at 38–160 Hz and positive high-band transients at 1.8–4.8 kHz.
const HUE_DEVOUR_AUDIO = {
  low:
    '0000000000000000005636684201314618111347777700141361B11126578366112446499795879835413132021997557668' +
    '5401214629111255747720021462A11115899468011435687786698855A3155aMNVNLKwXaopY-ThhaVyjYbndTrbWlxWtXaob' +
    'XxgcZqYOySWVuWwUcmYZwlbUsVWybZooSwYZpVMoiSQpRUtdUppSsWXoZYyhXXtcarXZvtVsXZqZXvgaJnZPvWYroWuQcsTQvlVT' +
    'sVWpTZjoSTfbmVPOqaOQNZjVD98pO592ayHFUeOUQiJ7Q6rE6M2vpCHTcPmKbVGKIwPLIFyq99QhJHMjMEUBpLGT6_rLNSfPPNmU' +
    'G87sT683yxBERgLMQcL8bAgO7W6wtOLQeJuJdWJEJrQCHA_oDCRhEQJcOUVOrXHSQuCLYVATvNZWLE9iVL72upEBSjLPPaQFhNdM' +
    '5QMvjPKQePsSaYN9DaTK82ymAARiJOKhMAeGgVESQwrOORhSTUXbG97bU862wlEPWlRKMaQ9fHdV8U6wjD8XdLpMUYGADfSD72wk' +
    'KUUpIEKVYcPQlSSSRvnTP8aIKLTYSoPQPTilQQTdlUVTOTZXquRNThlRWTQjTOpRUhT_WSRSwzTPQQnUQqVYpWsOPRUevPLfQWMR' +
    'vNObQVUPOWgpRRSehUSUQVWTtlPSYgpROSUkTTwTaUZSbROUZyuNkVXZP-NcVOsPPTatiLldUPbjKNRbTnpNYWVlQNaXaStQQTeZ' +
    'yqRdfV_URaZbSyQYRZMplPYdXwONYdiQvQRVhS_mQajX_8JcZfT_ZSVXTplQXeXvTQWaeSoOTbtWtuTYlZ_TZXdbUwWNRnUyoSVe' +
    'U-RSZeiUzQRcoUwqRVavrRLUXqPyXVVfN9AecF63xT8BWsPINPb6OHPS4N7rO99XmRNJJpRMMWZK66vR9WLoGINOh7MIQV8NDsRF' +
    '7SnHKNCmNC6KaH64tPDIVlMGMLh9TPGd3XDpU6KbqLFORqPJNNgOAIyTDEUlROPPglKNYKZNNwVNKOuPRSJoQNHUZNNInLOaUlNO' +
    'ULoXRJNjPJKiMObTqLQSXmbNMUcURSsRTOPqWUWKmUVMVYQSQjRScYoSVRKoYUMQbLLJkLIVVjTUTKnSVMMdNLKiSQaXjWKWRmVS' +
    'QSdVTShSSeYgWUVRjjQgWPiOiaQN8FKJI78mNtUWVVyjPcTdxSTVVTwNphWTVrtOXaRyTNkaPtPxWXTTRwmbVkRTScZT_PQUYYVR' +
    'kfSRkJQNWZNnMNQXROvpRVSZ_MOTPTlQmbbXTwpPQZT_ONfcWsRSPbNRQwnSWiSXTZbSwOngaUT_fTPbnMobTRUwTqXOSRtkJKbB' +
    'rFD9IWxrSdPHLvnGKbGtFKRUMyrQVY97_nFIfAsNHBFKmjDYaPV_iJNYhnA558DxnROWE8xmHEhCxF8GMIwmKOTFG_iMEjBvGKXS' +
    'Jw-KTUB6znHIdDsKICFJxtNPRMTypQCPycUcSGF-WhTZohxXeNPhneoOLK_PKJEJ855666785887356956F86575786377IBJRQP' +
    'OOSRPPMOPMLLLKIFDDEFAKEnbHIwNOcaKXlPZPTDtMYqFGwOOdTSOwXeRVFuQVoGJyFQbUGJ_RZOXFwLVfECyJJYWWW_RXZNIzNk' +
    'UWYTjYIZcO-SdSbGrNXkOTyOGYV8O_QcOXOtLvbRcOMoePRT_HbPaHnPxhLQuHKpNQLuNePOwKiTSgLrNYUTmHxRTWWVRmfWQUV_' +
    'TTYQVsQahkQQrgcWZQtXWVtQvPTZaXRQiccWxRSOaqYuRWVaUQrbajSoNOQUdQsNLWXVRlcWTXe_QNXLOmRYflVSjaXSMMtPJIzR' +
    'uTUbXVPNUeeQwWOYTmMwMRUiJMrWbNjJMI9KONprYVoQtQWbigQvXXhS_mqZZtRsVbjhgsbabepffxZUrQoQXcifPlORfXqjhWcv' +
    'PvLWfermWZW_OTptRQsOpXfmtYUpiRbeahcRYuQoOZghjOdQQvTOjwWPtQpXfrnTvifTebeslViySnPVTddkVbfTkcUD31100000' +
    '000000000000000000000000000000000000000000000000000000000000000000000000000000000000000',
  spark:
    '000000000000000000G0100P000709700450140000E700A07080303700000900070B102004040000D00080H001300130000I' +
    '500C076204410500109400C044502009000006100706800205020050550050V600F004A0007A1003I004060080000A600410' +
    '002070000600450300A00007010700215502020900H01424000E0070A0111200080000C0060H006029001G00076001205003' +
    '01054000502032070040200000EA01020G9DC0000J00D0Q000C0RL00D00060000K00080202060B080050I000G0A000813050' +
    '08BE090R006906060N00PF8020B0NP018040W0022D700D000031050500009000780620F000A00JJT080000290H0I7500R0N0' +
    '00G0AQ7L0081400C0K000I20001707030040D000B1500050B0200IA0000C0018B60T0N00B0F080I20Q00P000500J0H000N00' +
    '01590020B0L0308D013z0000C04F0001070020140_00020Aq0000530ED0085AA40000U0E04V00000007040089i0G1D40Y000' +
    '413120250600200C0_0000B0y000V0005S00OHM0C000750D0400A8000F_00003004009601020A0H03070E00G04I00J0K0900' +
    '203707070000G0100C0900270901000A000050110701260000T00063000090025000840020000A020400806M0300F00000F0' +
    '0710000D4020C0000500301000N002100O06A00B00H20W001J00b0970H000090X0602B00213107000619050200005200E001' +
    '00F040c0F00O001000I00I030G00M0D6050000D0F0I01000037060406F09010210412006000060A00034BW09Wl00Q0095601' +
    '0700e0J_0l0000S07000C00R00P0J0U000FD0TJ0F2U0G70V08F0208000090m0AYGK0v00D6A050100_000000A0170C020501N' +
    '07nV003006JJ0BP0LH03B00K04D0N0E0210A620A00200F050_0000440_000F00A500650L0X0002i0109I0B06506070003p0E' +
    'AD40q00060850700203050020wU00046OP0I0L004140GAF10A0010G003405m0050m00000009090100BA060002H00_M00R700' +
    '800402A0Q08_000CB0L80000390703Ja008F00J00EQ802N00K0T0CG0190002720I00WI00VY01100100B70_03000280000100' +
    '0D0200TeB00N70G2j0f0F07A0F0H00OY09m0300e00000020900B7n0P00F00230403000600040030B80006002054004006014' +
    '1300001026005009025200B00L00K003B060070620007054001B07040400010B064100D040200380016070400E051400D002' +
    '070H0000C2D0080340A0308040090905010010290J0000W060060210005007001C0E00101040430l0E017040414080000420' +
    'XT00050Cy0O0H0009B00C0O0M0000G0046R0E00039060080c60i8F0g008004B2000701204208H_0303ECk04D90109200OK50' +
    '90009R0B0800U0040OR00000E4000J050J0001350Pa0U0n000YG008j0004s0Jq000m000070_0020Ey00000G0CV000N000Er0' +
    '0Mj00y00F0_0D2000S_000FF00Sn00Cl0000_02_0X08Y000O0-0010Z8C000004jb040U0000_00Rd00jZ0002B_Hh000000001' +
    '010101010000000000000000000000000000000000000000000000000000000000000000000000000000000'
};

(() => {
  'use strict';

  // 音訊時間軸段落（對應 09.lrc 歌詞）：時間、段落名、吞沒融合度、膨脹張力、二向色虹彩邊光強度
  const cues = [
    [0,      'spread',   0.32, 0.35, 0.28], // 前奏／明明說好別再擴散、偏偏蔓延開來
    [59.6,   'invade',   0.65, 0.62, 0.52], // 來 狠狠扎進肉裡、慢慢入侵到底
    [76.34,   'meInYou1', 0.92, 0.88, 0.85], // 副歌一：啃著我 一口一口把我消化成新的世界 活在你裡面
    [116.5,  'whisper',  0.48, 0.45, 0.40], // 主歌二：緊緊把我含在嘴裡、熟悉的慢動作
    [153.52,  'meInYou2', 0.94, 0.92, 0.88], // 副歌二：緩緩地吞沒、活在你裡面
    [222.53,  'climax',   1.00, 1.00, 1.00], // 終段：啃著我／狠狠扎進肉裡 牢牢佔據神經
  ];

  const digits = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
  const clamp = n => Math.max(0, Math.min(1, n));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = t => {
    const x = clamp(t);
    return x * x * (3 - 2 * x);
  };

  function sampleTrack(source, time, lag) {
    const pos = Math.max(0, (time - lag) * 8);
    const i = Math.floor(pos);
    const a = digits.indexOf(source[i] || '0');
    const b = digits.indexOf(source[i + 1] || '0');
    return lerp(Math.max(0, a), Math.max(0, b), pos - i) / 63;
  }

  function cueState(time, liveBass, reduced) {
    let i = 0;
    while (i + 1 < cues.length && time >= cues[i + 1][0]) i++;
    const cur = cues[i];
    const prev = cues[Math.max(0, i - 1)];
    const blend = smooth((time - cur[0]) / 2.4);

    const lowRaw = sampleTrack(HUE_DEVOUR_AUDIO.low, time, 0.07);
    const low = Math.max(lowRaw, (liveBass || 0) * 0.50);
    const sparkRaw = sampleTrack(HUE_DEVOUR_AUDIO.spark, time, 0.04);
    const spark = Math.pow(sparkRaw, 1.18);

    // 108 BPM 催眠低頻脈動偵測
    const recentLow = (
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.28), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.56), 0.07) +
      sampleTrack(HUE_DEVOUR_AUDIO.low, Math.max(0, time - 0.84), 0.07)
    ) / 3;
    const pulse = clamp(low * 0.82 + 1.50 * Math.max(0, low - recentLow));
    const damp = reduced ? 0.28 : 1;

    return {
      cue: cur[1],
      merge: lerp(prev[2], cur[2], blend),
      swell: lerp(prev[3], cur[3], blend),
      dichroic: lerp(prev[4], cur[4], blend),
      low: low * damp,
      pulse: pulse * damp,
      spark: spark * damp,
      time,
      reduced: !!reduced,
    };
  }

  // Integrate the recorded bass envelope once. Orbit and stream positions
  // depend on the score, even after a seek or a change of view.
  let score09;
  function scoreAt(t, reduced, uniforms) {
    if (!score09) {
      score09 = new Float32Array(2200);
      for (let i = 1; i < score09.length; i++) {
        const low = sampleTrack(HUE_DEVOUR_AUDIO.low, i / 8, .07);
        const edge = sampleTrack(HUE_DEVOUR_AUDIO.spark, i / 8, .04);
        score09[i] = score09[i-1] + (.32 + 1.58*low + .78*edge) / 8;
      }
    }
    const at = Math.min(2198, Math.max(0, t*8)), i = Math.floor(at);
    const flow = lerp(score09[i],score09[i+1],at-i);
    const go = (a,b) => smooth((t-a)/(b-a));
    const span = (a,b,c,d) => go(a,b)*(1-go(c,d));
    const calm = span(193,196,200,205);
    const rush = span(212,220,222.53,225);
    const intake = span(135.7,142,153.52,160);

    const end = go(261.34,264.2);
    const slow = reduced ? .26 : 1;
    const fusion = span(72,76.34,87.66,97)+span(148,153.52,163.76,174)+go(215.7,222.53);
    const reach = .32*span(40.5,52.18,59.66,65)+.88*span(59.66,69.14,75.9,76.34)
      +.45*span(87.8,94,109,116)+.64*span(116.56,128.18,135.7,142)+intake
      +.84*span(163.76,174,189,195)+span(201,214,221,222.53);
    let answer = 0;
    for (const a of [59.66,62.26,69.14,71.84,118.8,125.82,128.18,140.42,144.8,149.92,
                     173.58,178.24,183.04,187.96,242.57,245.25,247.11,250.13,252.09,254.77,256.71,259.51]) {
      const age=t-a;
      if (age>=0 && age<1.55) answer=Math.max(answer,smooth(age/.12)*(1-smooth((age-.12)/1.43)));
    }
    // Estimated onsets inside the four sung lines, after each lead-in.
    const calls=[245.93,250.68,255.44,260.16];
    let intakeBeat=0, strike=0, countIn=0, since=-1;
    for (let j=0;j<calls.length;j++) {
      const age=t-calls[j], gain=.57+j*.14;
      intakeBeat+=gain*smooth((age+.37)/.36)*(1-smooth(age/.52));
      strike+=gain*smooth(age/.075)*(1-smooth((age-.075)/.91));
      if(age>=0) since=age;
      countIn+=smooth(age/.32);
    }
    uniforms.uVoice.value.set(intakeBeat*slow,strike*slow,countIn,slow);
    uniforms.uScore.value.set(t,reach,answer*slow,calm);
    uniforms.uArc.value.set(go(87.66,96)*.16+go(153.52,165)*.44, intake, rush, end);
    uniforms.uOrbitPhase.value=.31+slow*(.109*Math.min(t,261.34)+.052*flow
      +1.55*go(70,76.34)+2.36*go(145,153.52)+4.85*go(212,222.53)
      -.89*go(193,202)+1.3*go(242,261.34));
    uniforms.uMergerBurst.value=fusion;
    // Different numbers of wavefronts for each encounter, with a final release.
    const event = t>=260.16 ? 260.16 : t>=222.53 ? 222.53 : t>=153.52 ? 153.52 : 76.34;
    const count = event===76.34 ? 1 : event===153.52 ? 2 : 3;
    for(let k=0;k<3;k++){
      const age=t-event-k*(count===3 ? .42:.56);
      const power=age>=0 && k<count ? slow*smooth(age/(count===1 ? .21:.085))*Math.exp(-age*(count===1 ? .65:.82))*(.62+.19*count) : 0;
      uniforms.uShockA.value.setComponent(k,power);
      uniforms.uShockR.value.setComponent(k,power>.001 ? .008+age*(.15+.045*count-.026*k) : 9);
    }
    // Four progressively broader responses; arrive at the rim on the sung accent.

    uniforms.uShockA.value.w=since<0?0:slow*(.32+.16*countIn)*smooth(since/.12)*(1-smooth(since/1.36));
    uniforms.uShockR.value.w=.006+.185*Math.max(0,since);
    return slow*(flow+.74*go(59,76.34)+2.4*go(145,153.52)+6*go(211,222.53)+8*go(242,262));
  }
  let latest = cueState(0, 0, false);

  // ---------------------------------------------------------------------------
  // 1. 全畫面牆面材質（NASA SXS 雙黑洞合併：16 階液態聲波邊界 + 即時鼓點重力波環 + 吞嚥引力脈動 + 漩渦吸波共振）
  // ---------------------------------------------------------------------------
  function buildDevourWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uOrbitPhase: { value: 0 },
        uInflowPhase: { value: 0 },
        uVoice: { value: new THREE.Vector4() }, uScore: { value: new THREE.Vector4() }, uArc: { value: new THREE.Vector4() },
        uMerge: { value: 0.5 },
        uMergerBurst: { value: 0 },
        uSwell: { value: 0.5 },
        uDichroic: { value: 0.5 },
        uBass: { value: 0 },
        uMid: { value: 0 },
        uHigh: { value: 0 },
        uKick: { value: 0 },
        uShockR: { value: new THREE.Vector4(9, 9, 9, 9) },
        uAfterA: { value: new THREE.Vector4() }, uAfterB: { value: new THREE.Vector4() },
        uInkA: { value: new THREE.Vector4() }, uInkB: { value: new THREE.Vector4() },
        uShockA: { value: new THREE.Vector4(0, 0, 0, 0) },
        uSpec: { value: new Float32Array(16) },
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        uniform float uPrismOffsetY;
        varying vec2 vUv;
        void main() {
          vUv = uv + vec2(0.0, uPrismOffsetY);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uAspect;
        uniform float uTime;
        uniform float uOrbitPhase;
        uniform float uInflowPhase;
        uniform vec4 uScore, uArc, uVoice;
        uniform float uMerge;
        uniform float uMergerBurst;
        uniform float uSwell;
        uniform float uDichroic;
        uniform float uBass;
        uniform float uMid;
        uniform float uHigh;
        uniform float uKick;
        uniform vec4 uShockR;
        uniform vec4 uShockA, uInkA, uInkB, uAfterA, uAfterB;
        uniform float uSpec[16];
        uniform float uOpacity;
        varying vec2 vUv;

        float hash21(vec2 p) {
          p = fract(p * vec2(234.34, 435.345));
          p += dot(p, p + 34.23);
          return fract(p.x * p.y);
        }

        float vnoise(vec2 p) {
          vec2 i = floor(p);
          vec2 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          float a = hash21(i);
          float b = hash21(i + vec2(1.0, 0.0));
          float c = hash21(i + vec2(0.0, 1.0));
          float d = hash21(i + vec2(1.0, 1.0));
          return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
        }

        // 3 層旋轉脊狀 FBM（銳利絲縷狀電漿吸積紋理，60fps 極省 GPU）
        float filamentFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            float n = vnoise(p);
            v += a * (1.0 - abs(n * 2.0 - 1.0));
            p = rot * p * 2.08 + vec2(3.1, 1.7);
            a *= 0.50;
          }
          return v;
        }

        // 二維旋轉工具（純向量旋轉，徹底杜絕 +-PI 水平接縫）
        vec2 rot2d(vec2 v, float ang) {
          float c = cos(ang), s = sin(ang);
          return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
        }

        // 平滑連續取樣 16 階對數頻譜（僅用常數索引，相容 WebGL1/WebGL2 且呈現流體有機曲線）
        float sampleSpec(float u) {
          float x = clamp(u, 0.0, 1.0) * 15.0;
          float sum = 0.0;
          float wSum = 0.0;
          for (int i = 0; i < 16; i++) {
            float d = x - float(i);
            float w = exp(-0.85 * d * d);
            sum += uSpec[i] * w;
            wSum += w;
          }
          return sum / max(wSum, 1e-4);
        }

        // 平滑最小值函式（Smooth Minimum）：讓兩顆黑洞的事件視界真正拉出黑色引力頸、融合成花生形共同視界
        float smin(float a, float b, float k) {
          float h = clamp(0.5 + 0.5 * (b - a) / max(k, 1e-4), 0.0, 1.0);
          return mix(b, a, h) - k * h * (1.0 - h);
        }

        // 單顆黑洞專屬 Gargantua 真實相對論光學結構：
        // x = 重力透鏡上下彎折光拱（後側吸積盤光線繞過黑洞上下方）
        // y = 斜向赤道吸積光帶（橫切黑洞正前方，具高速纖維絲縷與聲波熱浪）
        // z = 都卜勒單側增亮權重（左側逼近端更熾白、右側遠離端呈暖銅琥珀）
        vec3 gargantuaHalo(vec2 q, float rBH, float phase, float seed, float shockWarp, float specGain) {
          float r = length(q) + shockWarp;
          vec2 uDir = q / max(length(q), 1e-4);

          // 1) 重力透鏡上下彎折光拱（外圍漩渦隨旋律 uMid 與 16 階即時頻譜產生立體徑向起伏與呼吸張縮！）
          float logR = log(max(r, rBH * 0.65));
          vec2 sDir = rot2d(uDir, 1.95 / (r + 0.13) - phase * 0.88);
          float rFreq = logR * 10.5 + phase * 1.45;
          float a1 = filamentFbm(sDir * 2.35 + vec2(rFreq + seed, -phase * 0.34));
          float a2 = filamentFbm(sDir * 4.65 + vec2(rFreq * 1.58 + seed + 2.9, phase * 0.28));
          float archFibers = pow(clamp(a1 * 0.56 + a2 * 0.54, 0.0, 1.25), 1.38);

          // 旋律頻譜映射到外圍漩渦 360° 方位角（純向量點積零接縫），帶動外圈光拱波浪式起伏！
          vec2 melAxis = vec2(cos(phase * 0.42 + seed), sin(phase * 0.42 + seed));
          float melU = 0.5 + 0.5 * dot(uDir, melAxis);
          float melSpec = sampleSpec(melU);
          float melLift = (melSpec - 0.12) * rBH * (0.46 + 0.38 * uMid) + sin(dot(uDir, melAxis) * 6.0 - phase * 2.4) * rBH * 0.08 * uMid;
          float rMel = r - melLift - rBH * (0.18 * uMid + 0.10 * uKick);

          // 聲波沿光拱與螺旋徑向高速奔騰的熱浪共振
          float waveCoord = abs(fract(logR * 0.50 + phase * 0.24 + seed * 0.05) * 2.0 - 1.0);
          float acousticWave = sampleSpec(waveCoord);
          archFibers *= (0.72 + 1.05 * acousticWave * specGain) * (0.78 + 0.42 * melSpec);

          // 上方重力透鏡主拱 + 下方重力透鏡副拱 + 外圍旋律呼吸光暈（柔化脈動，護眼不閃爍）
          // The innermost filaments pass the slower outer arcs. Use periodic direction
          // coordinates instead of a polar seam through the back of the disk.
          float radiusRatio=r/max(rBH,.001);
          float winding=phase*(.68+1.46/(1.+radiusRatio*radiusRatio));
          float strandPhase=logR*64.+3.2*a1+2.3*a2+2.8*dot(sDir,uDir)+winding;
          float thread=pow(max(0.,cos(strandPhase)),8.);
          float filament=pow(max(0.,cos(1.54*strandPhase+6.*a2-phase*.52)),6.);
          archFibers*=.79+(.59*thread+.47*filament)*(.6+.43*melSpec);
          float archBreath = 1.0 + 0.12 * uMid + 0.07 * uKick;
          float innerGap = smoothstep(rBH * 1.04, rBH * 1.18, r);
          float upperArch = exp(-pow((rMel - rBH * 1.44) / (rBH * 0.54 * archBreath), 2.0)) * smoothstep(-rBH * 0.32, rBH * 0.24, q.y);
          float lowerArch = exp(-pow((rMel - rBH * 1.28) / (rBH * 0.34 * archBreath), 2.0)) * (1.-smoothstep(-rBH*.20,rBH*.20,q.y)) * 0.78;
          float outerHaze = exp(-pow((rMel - rBH * (1.76 + 0.14 * uMid)) / (rBH * 0.73 * archBreath), 2.0)) * (0.28 + 0.20 * uMid + 0.16 * melSpec);
          // 保留明暗絲縷間隙，避免整片糊成單色塊
          float lensedArch = (upperArch + lowerArch + outerHaze) * innerGap * (0.22 + 1.18 * archFibers) * (0.86 + 0.24 * uMid);

          // 2) 斜向赤道吸積光帶（純淨經典 Gargantua 平直赤道吸積盤，僅保留極柔和聲波微紋）
          float beltWave = sampleSpec(abs(fract(abs(q.x) * 1.45 - phase * 0.30) * 2.0 - 1.0));
          float acousticDisp = (beltWave - 0.15) * rBH * (0.085 + 0.06 * uKick) * sin(q.x * 16.0 - phase * 4.2);
          float yCurve = q.y + 0.025 * rBH * exp(-pow(q.x / (rBH * 1.55), 2.0)) + acousticDisp;
          float xNorm = abs(q.x) / max(rBH, 0.02);
          float beatFlare = 1.0 + 0.23 * uKick + 0.11 * uBass;
          float beltThickness = rBH * (0.078 + 0.032 * smoothstep(1.2, 4.0, xNorm)) * (1.0 + 0.10 * uKick);
          float beltCore = exp(-pow(yCurve / beltThickness, 2.0));
          float beltFlare = exp(-pow(yCurve / (rBH * 0.32 + abs(q.x) * 0.048), 2.0)) * 0.54;
          // 以柔和高斯漸隱取代尖銳三角切尾
          float beltSpan = exp(-pow(xNorm / (3.15 + 0.24 * uKick), 2.2));

          // 高拉伸比橫向高速電漿絲縷（還原《星際效應》清晰拉絲紋理，不糊成實心長條）
          float flowX = (q.x + shockWarp * 1.6) * 5.2 - phase * 2.75 + seed;
          float flowY = yCurve * 34.0;
          float b1 = filamentFbm(vec2(flowX * 0.30, flowY * 0.34));
          float b2 = filamentFbm(vec2(flowX * 0.68 + 4.3, flowY * 0.72 - phase * 0.38));
          float beltFibers = pow(clamp(b1 * 0.56 + b2 * 0.54, 0.0, 1.25), 1.62);

          float innerHeat = exp(-pow(xNorm / 1.85, 2.0));
          float hairline=exp(-pow(abs(yCurve/beltThickness)-1.68,2.)*12.);
          // Narrow, foreshortened far edge; near edge passes in front of the horizon.
          float nearLip=1.-smoothstep(-1.25,.48,yCurve/beltThickness);
          float relief=mix(.77,1.18,nearLip);
          float frontBelt = relief*(hairline*(.14+.24*beltWave)+beltCore * (0.34 + 0.42 * innerHeat) + beltFlare * 0.30 + (beltCore * 0.96 + beltFlare * 0.74) * beltFibers) * beltSpan * beatFlare * (0.78 + 0.90 * beltWave * specGain);

          // 相對論都卜勒單側增亮（左側朝鏡頭旋轉更熾白、右側遠離端呈暖琥珀／深海藍）
          float doppler = 1.-smoothstep(-rBH*1.8,rBH*2.5,q.x);
          float dopplerBoost = 0.62 + 0.68 * pow(doppler, 1.35);

          return vec3(lensedArch * dopplerBoost, frontBelt * dopplerBoost, doppler);
        }

        // 單顆黑洞專屬吸入微細星塵（沿重力透鏡與赤道光帶飛掠）
        float bhDust(vec2 q, float rBH, float phase, float seed) {
          float r = length(q);
          vec2 uDir = q / max(r, 1e-4);
          vec2 sDir = rot2d(uDir, 2.2 / (r + 0.12) - phase * 0.85);
          float logR = log(max(r, rBH * 0.65));
          vec2 dustCoord = sDir * 4.4 + vec2(logR * 5.6 + phase * 2.3 + seed, seed * 0.37);
          vec2 dc = floor(dustCoord);
          vec2 df = fract(dustCoord) - 0.5;
          float drnd = hash21(dc);
          return step(0.85, drnd) * (1.-smoothstep(.02,.13,length(df)))*(1.-smoothstep(rBH*1.08,rBH*3.8,r));
        }

        // 黑洞 A：Gargantua 暖琥珀金黑體光譜（深焙銅煙 -> 熔岩琥珀橘 -> 暖香檳金 -> 熾熱奶油白）
        vec3 gargantuaWarmColor(float energy, float doppler) {
          vec3 espressoSmoke = vec3(0.24, 0.13, 0.09);
          vec3 burntCopper   = vec3(0.76, 0.34, 0.13);
          vec3 moltenAmber   = vec3(0.96, 0.62, 0.25);
          vec3 champGold     = vec3(1.00, 0.84, 0.54);
          vec3 creamWhite    = vec3(1.00, 0.97, 0.90);

          vec3 col = mix(espressoSmoke, burntCopper, smoothstep(0.06, 0.34, energy));
          col = mix(col, moltenAmber, smoothstep(0.28, 0.68, energy));
          col = mix(col, champGold, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, creamWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 黑洞 B：先前版本的高級冰霧藍黑體光譜（深靛藍 -> 鈷藍電漿 -> 冰霧青 -> 銀白高熱）
        vec3 gargantuaBlueColor(float energy, float doppler) {
          vec3 deepNavy   = vec3(0.11, 0.17, 0.36);
          vec3 cobaltBlue = vec3(0.22, 0.46, 0.86);
          vec3 iceCyan    = vec3(0.46, 0.78, 0.99);
          vec3 frostGlow  = vec3(0.76, 0.92, 1.00);
          vec3 iceWhite   = vec3(0.96, 0.99, 1.00);

          vec3 col = mix(deepNavy, cobaltBlue, smoothstep(0.06, 0.34, energy));
          col = mix(col, iceCyan, smoothstep(0.28, 0.68, energy));
          col = mix(col, frostGlow, smoothstep(0.58, 1.05, energy * (0.82 + 0.36 * doppler)));
          col = mix(col, iceWhite, smoothstep(0.95, 1.55, energy * (0.78 + 0.48 * doppler)) * 0.90);
          return col;
        }

        // 依雙黑洞勢能權重平滑混合暖琥珀金（A）與冰霧藍（B），融合時呈現冷暖雙色星蝕交融！
        vec3 dualGargantuaColor(float energy, float doppler, float blueMix) {
          return mix(gargantuaWarmColor(energy, doppler), gargantuaBlueColor(energy, doppler), clamp(blueMix, 0.0, 1.0));
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          vec2 p = (vUv - vec2(0.5, 0.76)) * asp;

          // 2) NASA SXS 雙黑洞合併週期：前奏維持雙核互繞，副歌高潮（uMerge > 0.7）＋ uMergerBurst 毫秒精準撞擊合體！
          float t=uScore.x, linkPower=uScore.y, reply=uScore.z, hush=uScore.w;
          float memory=uArc.x, tide=uArc.y, rush=uArc.z, endFade=uArc.w;
          float emerge=smoothstep(.3,18.,t);
          float inhale=uVoice.x, hit=uVoice.y, layers=uVoice.z;
          float hushBefore=smoothstep(221.12,222.26,t)*(1.-smoothstep(222.50,222.75,t))*uVoice.w;
          float release=smoothstep(222.53,222.76,t)*(1.-smoothstep(222.78,223.86,t))*uVoice.w;
          float remnant=smoothstep(222.53,223.38,t)*(1.-smoothstep(259.9,264.,t));
          float musicIn=smoothstep(19.85,21.4,t);
          float finale=smoothstep(242.57,243.4,t)*(1.-endFade);
          float collapse=smoothstep(264.12,269.98,t);
          // Leave a gap until the final approach, preserving the impact cue.
          float before=max(max(1.-smoothstep(75.70,76.34,t),
            smoothstep(96.,115.,t)*(1.-smoothstep(152.88,153.52,t))),
            smoothstep(173.,188.,t)*(1.-smoothstep(221.89,222.53,t)));
          float mergeAmt=mix(.31*uMergerBurst+.69*smoothstep(.83,1.,uMergerBurst),
            .19*uMergerBurst,before);
          float chorusLock=smoothstep(.62,.92,uMerge);
          float portrait=1.-smoothstep(.68,1.25,uAspect);
          // Leave room on both sides of each core, including narrow portrait screens.
          float fit=min(1.,uAspect/.5);
          float zoom=fit*(.91+.072*musicIn+.052*mergeAmt-.105*hush+.04*rush);
          zoom*=1.+.124*remnant-.057*inhale+.047*hit;
          p/=zoom;
          vec2 pointUV=p;
          // A breath of white, then the top shelf's 6px dots and 5px gaps, scaled together.
          if(t>=269.85){
            float light=smoothstep(270.22,270.56,t)*(1.-smoothstep(272.02,273.04,t));
            float split=smoothstep(270.48,271.39,t);
            float radius=mix(.008,.0055,portrait);
            vec3 x=pointUV.x/radius+vec3(1.,0.,-1.)*(11./3.)*split;
            float y=pointUV.y/radius;
            vec3 d=sqrt(x*x+y*y);
            vec3 dots=(1.-smoothstep(.81,1.14,d))+.13*exp(-d*d*.38);
            vec3 rgb=(dots.r*vec3(232.,34.,50.)+dots.g*vec3(38.,195.,103.)+dots.b*vec3(70.,122.,236.))/255.;
            float amount=dot(dots,vec3(1.));
            gl_FragColor=vec4(mix(vec3(.61,.70,.81),rgb/max(.001,amount),smoothstep(.05,.67,split)),
              min(1.,amount)*uOpacity*light);
            return;
          }
          p/=max(.046,1.-.954*collapse);
          float maxSepX=mix(.293,min(.142,uAspect*.282/fit),portrait);
          float maxSepY=mix(.113,.117,portrait);
          float beatPull = 1.0 - clamp(0.08 * uKick + 0.04 * uBass, 0.0, 0.14);
          float sepScale = pow(max(0.0, 1.0 - mergeAmt), 1.12) * beatPull;
          float orbAng = uOrbitPhase;
          vec2 bhA = vec2(cos(orbAng) * maxSepX * sepScale, sin(orbAng) * maxSepY * sepScale);
          vec2 bhB;

          // 雙黑洞縮小約 24%，並以極柔和幅度隨重拍微幅呼吸（不刺眼不彈跳）
          float baseR = mix(.076,.054,portrait)*(.37+.63*emerge);
          baseR*=1.+.17*mergeAmt*portrait;
          float rA = baseR * (1.00 + 0.16 * mergeAmt + 0.065 * uKick + 0.045 * uBass + 0.03 * uSwell);
          float rB = baseR * (0.84 - .24*tide*(1.-mergeAmt) + 0.15 * mergeAmt + 0.075 * uKick + 0.050 * uBass + 0.03 * uSwell);

          // 3) 統一雙黑洞事件視界距離場（Common Horizon SDF）
          // In projection the short orbital axis can close the gap a beat early.
          // Ease through a minimum apparent radius until the last half-second.
          float minSep=(rA+rB+.073)/1.92;
          float projected=length(bhA);
          float safeRadius=projected-smin(0.,projected-minSep,.035);
          bhA*=mix(1.,safeRadius/max(.0001,projected),before);
          bhB=-bhA*.92;
          vec2 dVecA = p - bhA;
          vec2 dVecB = p - bhB;
          float distA = length(dVecA);
          float distB = length(dVecB);
          float dA = distA - rA;
          float dB = distB - rB;

          float proximity = 1.-smoothstep(.02,maxSepX*1.35,length(bhA-bhB));
          float kNeck = (0.025 + 0.119 * proximity + 0.032 * uKick + 0.019 * uBass) * (uAspect < 1.0 ? 0.82 : 1.0);
          float dBase = smin(dA, dB, kNeck);

          // 無接縫方位單位向量 ＋ 冷暖雙黑洞歸屬權重（0 = 暖金黑洞 A，1 = 冰藍黑洞 B）
          vec2 unitA = dVecA / max(distA, 1e-4);
          vec2 unitB = dVecB / max(distB, 1e-4);
          float wA = exp(-distA * 4.6);
          float wB = exp(-distB * 4.6);
          vec2 horDir = normalize(unitA * wA + unitB * wB + vec2(1e-5, 0.0));
          // 分開時左右冷暖截然分明；合體時透過方位角自然呈現半金半藍交融光環！
          float spatialBlue = wB / max(wA + wB, 1e-4);
          float mergedSplit = smoothstep(-0.35, 0.35, -dot(horDir, vec2(cos(orbAng), sin(orbAng))));
          float blueMix = mix(spatialBlue, mergedSplit, smoothstep(0.65, 0.98, mergeAmt) * 0.72);

          // 4) 強化版事件視界「16 階液態聲波邊界（Horizon Acoustic Ripples）」
          vec2 orbAxis = vec2(cos(orbAng), sin(orbAng));
          vec2 orbPerp = vec2(-orbAxis.y, orbAxis.x);
          float uAx = 0.5 + 0.5 * dot(horDir, orbAxis);
          float uPr = 0.5 + 0.5 * dot(horDir, orbPerp);
          float specAx = sampleSpec(uAx);
          float specPr = sampleSpec(uPr);
          float specLocal = specAx * 0.62 + specPr * 0.38;

          float fineWave = cos(dot(horDir, orbAxis) * 9.5 - uInflowPhase * 5.2) * (specAx - specPr) * (0.015 + 0.012 * uKick);
          float horizonRipple = ((specLocal - 0.12) * (0.032 + 0.028 * uKick + 0.015 * uMid) + fineWave);
          float horNear = exp(-pow(dBase / (baseR * 1.40), 2.0));

          float centerAng = atan(p.y, p.x);
          float ringdownGate = smoothstep(0.62, 0.96, mergeAmt) * (0.48 + 0.85 * uKick);
          float ringdown = cos(2.0 * (centerAng - orbAng) - uInflowPhase * 5.4) * (0.011 + 0.012 * uKick) * ringdownGate;
          // Keep the silhouette steady; shift beat energy into the orbiting filaments.
          float dMerged = dBase + .65*(ringdown*.34 - horizonRipple*horNear*.48)*(1.-endFade);
          // Local arrivals couple the actual lettering to the disc and horizon.
          vec2 arrival=vec2(0.);
          if(uInkA.z+uInkB.z>.001){
            vec2 alignment=max(vec2(0.),vec2(dot(unitA,uInkA.xy),dot(unitB,uInkB.xy)));
            vec2 width=mix(vec2(48.),vec2(8.),vec2(uInkA.w,uInkB.w));
            arrival=pow(alignment,width)*vec2(uInkA.z,uInkB.z);
            arrival*=1.-smoothstep(vec2(.006),vec2(.067),vec2(dA,dB)-dBase);
          }
          float bite=max(arrival.x,arrival.y);
          dMerged+=.003575*bite*horNear;
          float meet=max(uShockA.x,max(uShockA.y,uShockA.z));

          // 5) 強化版真實鼓點觸發「4 組雙波峰重力聲波擴散環（主波＋跟隨餘波）」＋ 空間折射扭曲
          float shockGlow = 0.0;
          float shockWarp = 0.0;

          // Wavefronts displace the background; highlights remain thin.
          vec3 dr=vec3(dBase)-uShockR.xyz;
          vec3 wave=exp(-dr*dr*650.)*uShockA.xyz;
          shockWarp=dot(wave,sin(dr*76.))*.044;
          shockGlow=dot(exp(-dr*dr*12200.),uShockA.xyz);
          float wake=dBase-uShockR.w;
          float echoForce=uShockA.w*exp(-wake*wake*860.);
          shockWarp+=.033*echoForce*sin(74.*wake);
          shockGlow+=.7*echoForce*exp(-wake*wake*9400.);
          float warp=.62*shockWarp+.008*bite*horNear;
          float lensBend=(.082+.077*linkPower+.12*bite)*horNear*(1.-endFade);
          float tiltAng = -.31+.05*sin(orbAng*.5);
          float crossing=smoothstep(213.,221.7,t)*(1.-smoothstep(222.53,227.,t));
          vec2 qA = rot2d(dVecA+warp*unitA, tiltAng+lensBend);
          vec2 qB = rot2d(dVecB+warp*unitB, tiltAng+lensBend+.105*mergeAmt*finale+.48*crossing);
          float specGain=.90+.65*uMid+.65*uKick+.42*reply;
          float feed=(1.-.89*hushBefore+.27*release)*(.13+.48*emerge+.39*musicIn)*(1.-.91*hush)*(1.-endFade);
          float pass=(1.-smoothstep(260.1,263.95,t))*(1.-.86*hushBefore);
          float shell=feed*(.78+.16*uMid+.43*meet+.32*hit+.11*uKick);
          float blueTrail=memory*(.5+.5*cos(3.*centerAng-uInflowPhase*2.6));


          vec3 gA = gargantuaHalo(qA, rA, uInflowPhase, 0.0, shockWarp, specGain);
          vec3 gB = gargantuaHalo(qB, rB, uInflowPhase * 1.05, 5.1, shockWarp, specGain);

          float mergeNorm = 1.0 / (1.0 + 0.72 * proximity);
          float archA = shell*gA.x * mergeNorm;
          float archB = shell*gB.x * 0.94 * mergeNorm;
          float beltA = feed*gA.y * mergeNorm;
          float beltB = feed*gB.y * 0.94 * mergeNorm;
          float doppler = clamp((gA.z * wA + gB.z * wB) / max(wA + wB, 1e-4), 0.0, 1.0);

          // 飛掠星塵（隨高頻瞬態 uHigh 微閃）
          // Deflect dust by both lens centres, then advect it through the wave.
          vec2 sky=p-(.68+.16*horNear+.08*bite)*(unitA*rA*rA/max(distA,.02)+unitB*rB*rB/max(distB,.02))+horDir*shockWarp;
          float dustDot = pass*(bhDust(sky-bhA, rA, uInflowPhase*.41, 0.0) + bhDust(sky-bhB, rB, uInflowPhase*.44, 4.7)) * mergeNorm * (0.48 + 1.35 * uHigh);

          // 7) 內圈「雙層極細白熱／冰白光子球細線」（隨重拍 uKick 明顯脈動銳化）
          // Background rays sample the same displaced coordinates as the dust.
          // Each sparse star stretches along the tangent near the photon ring.
          vec2 field=sky*27.+vec2(.018,-.014)*uInflowPhase;
          vec2 cell=floor(field), offset=fract(field)-.5;
          float starID=hash21(cell);
          vec2 axisDust=vec2(-horDir.y,horDir.x);
          float stretch=1.+5.1*exp(-abs(dBase)*12.);
          vec2 grain=vec2(dot(axisDust,offset)/stretch,dot(horDir,offset));
          float pin=exp(-dot(grain,grain)*310.)*smoothstep(.83,.99,starID);
          float farLight=pin*(.31+.36*uHigh+4.*abs(shockWarp))*(1.-smoothstep(.13,.39,dBase))*pass;
          float dRing1 = abs(dMerged - 0.0038);
          float dRing2 = abs(dMerged - 0.0155);
          float dopplerRim = 0.66 + 0.64 * pow(doppler, 1.25);

          float razorLine1 = exp(-pow(dRing1 / (.0016 + .00065*uKick + .0005*specLocal), 2.0)) * (1.18 + 0.32 * uKick + 0.28 * uHigh);
          float razorLine2 = exp(-pow(dRing2 / 0.0034, 2.0)) * (0.46 + 0.15 * uKick + 0.16 * uMid);
          float innerGlow  = exp(-pow(dRing1 / 0.017, 2.0)) * (0.36 + 0.14 * uKick);
          float glint=pow(max(0.,dot(horDir,vec2(cos(uInflowPhase*1.4),sin(uInflowPhase*1.4)))),22.);
          float photonRing=(razorLine1+razorLine2+innerGlow)*dopplerRim*(1.+glint*(uHigh*2.4+reply+finale)+meet*.82);

          // 鼓點擴散重力聲波環（依冷暖勢能帶出更鮮明的金／藍雙色波紋）
          float shockRing = shockGlow * smoothstep(-0.01, 0.022, dBase) * (0.68 + 0.32 * doppler);

          // 8) 立體前後層次合成（分別著色暖金 A 與冰藍 B 再自然融合，色彩純淨不髒）
          // Attenuate the far belt where the nearer disc passes across it.
          // Ease the occlusion away as the pair becomes one horizon.
          float depthOrder=smoothstep(-.28,.28,orbAxis.y);
          float separate=1.-smoothstep(.26,.89,mergeAmt);
          beltA*=1.-.86*separate*(1.-depthOrder)*(1.-smoothstep(-.004,.015,dB));
          beltB*=1.-.86*separate*depthOrder*(1.-smoothstep(-.004,.015,dA));
          float nearBand=smoothstep(.16,1.1,max(beltA,beltB));
          photonRing*=(1.-.58*nearBand)*(1.-.64*hushBefore+.25*release);
          float musicGain = 0.78 + 0.24 * uMid + 0.16 * uKick;
          float backA = clamp(archA * 1.04 * musicGain, 0.0, 1.9);
          float backB = clamp(archB * 1.04 * musicGain, 0.0, 1.9);
          float backExtra = clamp(dustDot * musicGain, 0.0, 1.2);
          float backEnergy = clamp(backA + backB + backExtra, 0.0, 2.0);

          // 偶發重力透鏡彩虹色散（每 15 秒自然泛起，且在副歌合體爆發時額外點亮七彩重力震波！）
          float rbGate = uDichroic*clamp(max(smoothstep(0.72, 0.95, sin(uTime * 0.42 + 1.4)), chorusLock * smoothstep(0.72, 0.98, mergeAmt) * 0.92), 0.0, 1.0);
          vec3 prismLensing = 0.62 + 0.38 * cos(dot(horDir, orbAxis) * 4.8 + dBase * 18.0 - uInflowPhase * 1.6 + vec3(0.0, 2.094, 4.188));

          vec3 colBackA = gargantuaWarmColor(backA * 0.88, gA.z);
          vec3 colBackB = gargantuaBlueColor(backB * 0.88, gB.z);
          colBackA=mix(colBackA,vec3(.26,.7,.98),blueTrail*.82);
          colBackB=mix(colBackB,vec3(1.,.74,.33),(.72*memory-blueTrail*.6));
          vec3 colExtra = mix(dualGargantuaColor(backExtra * 0.95, doppler, blueMix), prismLensing, rbGate * 0.45);
          float wBackSum = max(backA + backB + backExtra, 1e-4);
          vec3 backCol = (colBackA * backA + colBackB * backB + colExtra * backExtra) / wBackSum;
          backCol = backCol / (vec3(0.88) + backCol * 0.22);
          float backAlpha = clamp(backEnergy * 0.66, 0.0, 0.84);

          // 半透明深炭灰雙黑洞共同事件視界（冰藍黑洞核心微帶深靛冷韻，暖金黑洞微帶炭褐）
          vec3 frost=mix(vec3(1.,.89,.66),vec3(.72,.93,1.),blueMix);
          float highlight=clamp(farLight/(backAlpha+farLight+.0001),0.,1.);
          backCol=mix(backCol,1.12*frost,highlight);
          backAlpha=max(backAlpha,farLight*.65);
          float coreMask = 1.-smoothstep(-.003,.003,dMerged);
          float coreDepth = clamp(-dMerged / max(baseR * 1.15, 0.02), 0.0, 1.0);
          vec3 coreEdgeCol = mix(vec3(0.17, 0.16, 0.19), vec3(0.13, 0.18, 0.26), blueMix);
          vec3 charcoalCore = mix(coreEdgeCol, vec3(.006,.009,.018),smoothstep(.0,.39,coreDepth));

          vec3 col = mix(backCol, charcoalCore, coreMask);
          float alpha = max(backAlpha, coreMask*(.89+.105*smoothstep(.0,.24,coreDepth)));

          // 疊加「內圈雙色極細光子球細線」＋「前方橫切暖金／冰藍斜向赤道吸積光帶」
          float fBeltA = clamp(beltA * musicGain * 0.98, 0.0, 1.95);
          float fBeltB = clamp(beltB * musicGain * 0.98, 0.0, 1.95);
          float beltEnergy = clamp(fBeltA + fBeltB, 0.0, 2.0);
          float frontTotal = beltEnergy + photonRing * 0.90;

          vec3 colBeltA = gargantuaWarmColor(fBeltA * 0.88, gA.z);
          vec3 colBeltB = gargantuaBlueColor(fBeltB * 0.88, gB.z);
          colBeltA=mix(colBeltA,vec3(.44,.82,1.),blueTrail*.56);
          vec3 colRim   = mix(dualGargantuaColor(photonRing * 0.95, doppler, blueMix), prismLensing, rbGate * 0.56);
          float wFrontSum = max(fBeltA + fBeltB + photonRing * 0.85, 1e-4);
          vec3 frontCol = (colBeltA * fBeltA + colBeltB * fBeltB + colRim * photonRing * 0.85) / wFrontSum;

          vec3 hotWhite = mix(vec3(1.00, 0.98, 0.93), vec3(0.95, 0.99, 1.00), blueMix);
          float narrowCore = smoothstep(0.20, 0.91, razorLine1);
          frontCol = mix(frontCol, hotWhite, clamp(narrowCore * 0.64 + smoothstep(1.22, 1.85, beltEnergy) * 0.34, 0.0, 0.81));

          float frontMix = clamp(beltEnergy * 0.68 + photonRing * 0.66, 0.0, 0.95);
          col = mix(col, frontCol, frontMix);
          alpha = max(alpha, clamp(frontTotal * 0.64, 0.0, 0.91));

          // 獨立疊加「重拍重力震波環」（無論分開、融合中或合體成巨型黑洞，皆清晰穿透吸積光環向外擴散！）
          float shockVis = clamp(shockRing * (.27+.12*tide+.19*rush+.13*release), 0.0, 1.35) * (1.0 - coreMask);
          vec3 shockCol = mix(dualGargantuaColor(shockVis * 1.15, doppler, blueMix), hotWhite, 0.36);
          shockCol = mix(shockCol, prismLensing, rbGate * 0.48);
          col = mix(col, shockCol, clamp(shockVis * 0.72, 0.0, 0.85));
          alpha = max(alpha, clamp(shockVis * 0.78, 0.0, 0.88));

          // A curved stream leaves the blue lobe and grazes the warm rim.
          // The narrowing head and travelling hot knots show the direction of transfer.
          if(linkPower>.001 && mergeAmt<.97){
            vec2 axis=bhA-bhB;
            float size=max(.001,length(axis));
            axis/=size;
            vec2 side=vec2(-axis.y,axis.x);
            float u=dot(p-bhB,axis)/size;
            float arc=sin(clamp(u,0.,1.)*3.14159);
            float y=dot(p-bhB,side)-mix(-rB,rA,smoothstep(.10,.90,u))*1.135
              -arc*arc*(.013+.011*uMid+.009*tide)*sin(4.9*u+uInflowPhase*.57);
            float tail=clamp(u,0.,1.);
            float width=mix(.0037,.00115,tail)*(.91+.25*uMid);
            float strand=y/width;
            float knot=pow(.5+.5*cos(12.5*u-4.9*uInflowPhase),6.);
            float ribbons=0.;
            for(int k=-2;k<=2;k++){
              float id=float(k);
              float bend=arc*(2.25*id+1.3*sin(5.*u+id*1.7-.83*uInflowPhase));
              float q=(strand-bend)*(.91+.24*abs(id));
              float motes=.5+.5*cos(11.*tail-3.45*uInflowPhase+id*1.36);
              ribbons+=exp(-q*q)*(.36+.64*motes)/(1.+.36*abs(id));
            }
            float jet=(ribbons+.16*exp(-strand*strand*.026))*smoothstep(-.06,.18,u)
              *(1.-smoothstep(.89,1.09,u))*linkPower*(.85+.44*knot+.21*reply)*(1.-.86*hushBefore)
              *smoothstep(-.002,.006,dMerged)*(1.-smoothstep(.42,.94,mergeAmt));
            // A fine counterstream feeds the cool disc ahead of each collision.
            float exchange=(1.-.86*hushBefore)*linkPower*arc*(.46+.72*tide+.98*rush)*(1.-smoothstep(.36,.86,mergeAmt));
            float back=dot(p-bhB,side)-mix(rB,-rA,smoothstep(.03,.96,tail))*1.09
              -.019*arc*sin(5.6*tail+uInflowPhase*.89);
            float stream=back/(.00125+.00165*tail);
            float thread=exp(-stream*stream)+.41*exp(-abs(stream+3.2*arc));
            float bead=pow(.5+.5*cos(16.*tail+4.6*uInflowPhase),5.);
            float counter=exchange*thread*(.49+.72*bead)*(1.-coreMask);
            col=mix(col,mix(vec3(.93,.55,.16),hotWhite,.31+.63*bead),min(.91,counter));
            alpha=max(alpha,min(.88,counter));
            vec3 ice=mix(vec3(.075,.47,.84),vec3(.92,.99,1.),.21+.59*knot);
            col=mix(col,ice,min(.97,jet));alpha=max(alpha,min(.93,jet));
          }
          // Traces circulate at different radii; only the near rim crosses the disc.
          float traces=clamp(memory*.7+tide+.65*rush+finale,0.,1.)*feed;
          if(traces>.001){
            float phi=atan(qA.y,qA.x);
            float a=phi*2.-uInflowPhase*2.2;
            float track=distA/rA-1.38+.32*inhale-.22*hit-.16*sin(phi*3.-uInflowPhase*.76);
            float heat=pow(.5+.5*cos(a+7.*track),4.);
            float path=exp(-track*track*620.)*(.16+.84*heat);
            // A second, trailing strand winds onto the warm disc before capture.
            float wrap=fract(phi*.15915494+.5);
            float trail=distA/rA-1.08-.72*wrap;
            path+=tide*1.4*exp(-trail*trail*560.)*sin(wrap*3.14159)*(.64+.32*cos(phi*4.-uInflowPhase*4.));
            float b=track-.19-.13*cos(a*.5);
            float c2=track-.39-.1*sin(phi*2.+uInflowPhase);
            path+=exp(-b*b*920.)*(.24+.63*heat)*(tide+smoothstep(.0,1.,layers));
            path+=exp(-c2*c2*860.)*(1.-heat)*smoothstep(1.,2.,layers);
            float echo=track-.59-.12*cos(phi*3.+uInflowPhase*.8);
            path+=smoothstep(2.,3.,layers)*exp(-echo*echo*730.)*(.17+.68*heat);
            path+=hit*exp(-pow(abs(track+.17)*7.,2.))*(.48+.48*cos(phi*4.-uInflowPhase));
            float ray=clamp(path*traces*(.58+.72*reply+.62*uHigh+.78*hit)*(1.-coreMask),0.,.92);
            vec3 silk=mix(vec3(.14,.58,.94),vec3(.96,.66,.21),.5+.5*cos(a));
            silk=mix(silk,vec3(.14,.55,.97),tide*.92);
            col=mix(col,mix(silk,hotWhite,heat*.77),ray);
            alpha=max(alpha,ray);
          }
          // A short, tapered afterglow survives the lettering, hugging the common rim.
          if(uAfterA.z+uAfterB.z>.001 && abs(dMerged)<.055){
            vec2 along=vec2(dot(unitA,uAfterA.xy),dot(unitB,uAfterB.xy));
            vec2 across=vec2(dot(unitA,vec2(-uAfterA.y,uAfterA.x)),dot(unitB,vec2(-uAfterB.y,uAfterB.x)));
            vec2 age=vec2(uAfterA.w,uAfterB.w);
            vec2 band=vec2(dMerged-.009)-.011*age+.008*across;
            vec2 falloff=exp(-abs(band)*285.)+.23*exp(-abs(band)*80.);
            vec2 glimmer=falloff*vec2(uAfterA.z,uAfterB.z)*smoothstep(vec2(.64),vec2(.995),along);
            glimmer*=1.-smoothstep(vec2(.008),vec2(.055),vec2(dA,dB)-dBase);
            float strand=min(.9,max(glimmer.x,glimmer.y))*(1.-coreMask);
            vec3 sheen=mix(vec3(1.,.74,.39),vec3(.41,.82,1.),smoothstep(-.08,.08,glimmer.y-glimmer.x));
            col=mix(col,mix(sheen,hotWhite,.53),strand);
            alpha=max(alpha,strand);
          }
          if(bite>.001){
            float band=dMerged-.006-.019*max(arrival.x*uInkA.w,arrival.y*uInkB.w);
            float hot=bite*(.84*exp(-band*band*51000.)+.31*exp(-band*band*2600.));
            vec3 tint=mix(vec3(1.,.69,.32),vec3(.35,.79,1.),smoothstep(-.2,.2,arrival.y-arrival.x));
            col=mix(col,mix(tint,hotWhite,.72),min(.94,hot));
            alpha=max(alpha,hot*.88);
          }
          float slit=meet*exp(-abs(qA.y)*115.)*exp(-qA.x*qA.x*24.);
          float crest=min(1.25,meet+.92*hit)*exp(-abs(dMerged-.008)*59.);
          float cut=exp(-abs(qA.y+.25*qA.x)*350.)*exp(-qA.x*qA.x*14.);
          slit+=cut*remnant*meet*1.35;
          col=mix(col,hotWhite,crest*.68);
          alpha=max(alpha,crest);
          col=mix(col,hotWhite,min(1.,slit));
          alpha=max(alpha,slit);
          // The last swallowed word leaves a single point in the white field.
          float ember=smoothstep(267.,269.55,t);
          col=mix(col,vec3(.58,.71,.78),smoothstep(.83,.95,collapse));
          float pinEnd=1.-smoothstep(.001,.006,length(pointUV));
          alpha=mix(alpha,pinEnd,ember);
          col=mix(col,vec3(.32,.45,.59),ember);
          gl_FragColor = vec4(col,clamp(alpha,0.,.99)*bottomFade*uOpacity*smoothstep(0.,5.5,t)*(1.-smoothstep(269.46,269.85,t)));
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  // Track 09 only. Project the same orbital coordinates as the wall shader,
  // after cinema_fx has applied the current view offset and parallax.
  function horizons(wall,camera,t) {
    const u=wall.material.uniforms, a=u.uAspect.value, f=u.uMergerBurst.value;
    const ramp=(l,h)=>smooth((t-l)/(h-l));
    const before=Math.max(1-ramp(75.70,76.34),ramp(96,115)*(1-ramp(152.88,153.52)),ramp(173,188)*(1-ramp(221.89,222.53)));
    const m=lerp(.31*f+.69*smooth((f-.83)/.17),.19*f,before);
    const portrait=1-smooth((a-.68)/.57), fit=Math.min(1,a/.5);
    const arc=u.uArc.value, voice=u.uVoice.value, k=u.uKick.value,b=u.uBass.value;
    const zoom=fit*(.91+.072*ramp(19.85,21.4)+.052*m-.105*u.uScore.value.w+.04*arc.z)*
      (1+.124*ramp(222.53,223.38)*(1-ramp(259.9,264))-.057*voice.x+.047*voice.y);
    const scale=Math.pow(Math.max(0,1-m),1.12)*(1-Math.min(.14,.08*k+.04*b));
    const angle=u.uOrbitPhase.value;
    const x=Math.cos(angle)*lerp(.293,Math.min(.142,a*.282/fit),portrait)*scale;
    const y=Math.sin(angle)*lerp(.113,.117,portrait)*scale;
    const base=lerp(.076,.054,portrait)*(.37+.63*ramp(.3,18))*(1+.17*m*portrait);
    const ra=base*(1+.16*m+.065*k+.045*b+.03*u.uSwell.value);
    const rb=base*(.84-.24*arc.y*(1-m)+.15*m+.075*k+.05*b+.03*u.uSwell.value);
    const d=Math.hypot(x,y),gap=d-(ra+rb+.073)/1.92,h=clamp(.5+.5*gap/.035);
    const safe=d-gap*(1-h)+.035*h*(1-h);
    const extent=zoom*lerp(1,safe/Math.max(.0001,d),before);
    const holes=[1,-.92].map((side,i)=>{
      const p=wall.position.clone().set(side*x*extent/a,.26-u.uPrismOffsetY.value+side*y*extent,0)
        .applyMatrix4(wall.matrixWorld).project(camera);
      // Match rot2d(q, tilt) and the phase in gargantuaHalo's sDir.
      // Projected canvas Y points down. Both discs rotate counterclockwise.
      const tilt=-.31+.05*Math.sin(angle*.5)+(i ? .105*m*ramp(242.57,243.4)*(1-arc.w)
        +.48*ramp(213,221.7)*(1-ramp(222.53,227)):0);
      const phase=.88*u.uInflowPhase.value*(i?1.05:1)-tilt;
      return {phase,ink:i?u.uInkB.value:u.uInkA.value,x:(1+p.x)*innerWidth*.5,y:(1-p.y)*innerHeight*.5,r:(i?rb:ra)*zoom*innerHeight*1.2};
    });
    // Match the smooth union of the two event horizons, including the enlarged remnant.
    const sep=1.92*Math.hypot(x,y)*extent/zoom;
    const near=1-smooth((sep-.02)/(lerp(.293,Math.min(.142,a*.282/fit),portrait)*1.35-.02));
    holes.neck=(.025+.119*near+.032*k+.019*b)*(a<1 ? .82:1)*zoom*innerHeight*1.2;
    return holes;
  }

  function rimAt(holes,index,theta){
    const p=holes[index],other=holes[1-index],k=holes.neck;
    const dx=p.x-other.x,dy=p.y-other.y;
    if(Math.hypot(dx,dy)>p.r+other.r+k)return p.r;
    const cx=Math.cos(theta),sy=Math.sin(theta);
    let r=p.r;
    for(let j=0;j<5;j++){
      const d1=r-p.r,d2=Math.hypot(dx+r*cx,dy+r*sy)-other.r;
      const h=clamp(.5+.5*(d2-d1)/k);
      r-=lerp(d2,d1,h)-k*h*(1-h);
    }
    return r;
  }

  let capture=null;
  function releaseLyrics(){
    if(!capture)return;
    capture.hidden.forEach(el=>el.removeAttribute('data-devoured'));
    capture.css.remove();
    if(capture.layer)capture.layer.remove();
    capture=null;
  }

  // Preserve line wrapping and spacing, including clauses split across spans.
  function takeLine(c,line,t,holes,last){
    const style=getComputedStyle(line), fs=parseFloat(style.fontSize);
    const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
    const range=document.createRange(), letters=[];
    for(let n=walker.nextNode();n;n=walker.nextNode()){
      let j=0;
      for(const ch of n.data){
        range.setStart(n,j); j+=ch.length;
        if(!ch.trim())continue;
        range.setEnd(n,j);
        const box=range.getBoundingClientRect();
        if(box.width)letters.push({ch,x:box.left+box.width/2,y:box.top+box.height/2});
      }
    }
    if(!letters.length)return;
    const cell=Math.ceil(fs*1.5), atlas=document.createElement('canvas');
    atlas.width=2*cell*letters.length; atlas.height=cell*2;
    const ink=atlas.getContext('2d');
    ink.scale(2,2);ink.textAlign='center';ink.textBaseline='middle';
    ink.font=style.fontWeight+' '+fs+'px '+style.fontFamily;
    ink.fillStyle='#253049';
    const duet=t>=76 && t<105, braid=t>=153 && t<176;
    const lift=line.classList.contains('active')?0:Math.min(line.clientHeight,fs*3.1);
    const dist=(g,p)=>Math.hypot(g.x-p.x,g.y-p.y);
    letters.forEach((g,i)=>{
      g.i=i;
      ink.fillText(g.ch,(i+.5)*cell,cell*.54);
      g.core=duet?Number((i<letters.length/2)===(holes[1].x<holes[0].x)):
        braid?i%2:t>=222?0:Number(dist(g,holes[1])<dist(g,holes[0]));
      g.dist=dist(g,holes[g.core]);
    });
    // Leave room for the next line in the short verse pairs and closing call/response.
    // Reserve time for the next departure in the rapid call-and-response.
    const next=[42.72,52.18,62.26,71.84,118.80,128.18,153.52,
      245.25,247.11,250.13,252.09,254.77,256.71,259.51,261.34].find(at=>at>t+.55);
    const remaining=window.audioPlayer.duration-t;
    const budget=last ? (Number.isFinite(remaining)?Math.max(1,Math.min(4.15,remaining-.15)):3.45)
      : Math.min(3.82,next ? next-t-.14:3.82);
    if(!last)letters.sort((x,y)=>x.dist-y.dist);
    letters.forEach((g,i)=>{
      const rank=i/Math.max(1,letters.length-1);
      // Stable per-glyph timing: the same phrase replays identically after seeking.
      const drift=Math.sin(g.ch.charCodeAt(0)*.79+g.i*2.41);
      g.delay=rank*(last ? .55:.31)+.025*(1+drift);
      g.span=budget-g.delay-.16*(1-rank)-.04*(1-drift);
      const p=holes[g.core];
      g.start=Math.atan2(g.y-lift-p.y,g.x-p.x);
      g.radius=Math.hypot(g.x-p.x,g.y-lift-p.y);
      g.phase=p.phase;
      g.arc=(braid?2.5:duet?2.25:2.02)+rank*.34+.19*drift;
      g.lane=1.24+.28*rank+.043*drift+(braid ? .08*(i%2):0);
    });
    // Fan each stream into an arc; retain the signed spin across the +/- pi seam.
    for(let core=0;core<2;core++){
      const group=letters.filter(g=>g.core===core);
      if(group.length<2)continue;
      const origin=group[0].start;
      const step=Math.min(3.65/group.length,Math.max(.13,1.52*fs/Math.max(1,holes[core].r)));
      group.forEach((g,i)=>{
        const delta=g.start-origin;
        g.arc=Math.max(.46,2.36+Math.atan2(Math.sin(delta),Math.cos(delta))
          +step*((group.length-1)*.5-i));
      });
    }
    if(!c.layer){
      c.layer=document.createElement('canvas');
      c.layer.id='devour-ink';
      c.layer.setAttribute('aria-hidden','true');
      c.layer.style.cssText='pointer-events:none;position:fixed;left:0;top:0;width:100%;height:100%;z-index:31';
      const ratio=Math.min(devicePixelRatio||1,1.5);
      c.layer.width=innerWidth*ratio;c.layer.height=innerHeight*ratio;
      c.ctx=c.layer.getContext('2d');c.ctx.scale(ratio,ratio);
      document.body.appendChild(c.layer);
    }
    c.flight={letters,cell,atlas,t,last,lift};
  }
  function paintFlight(c,t,holes,mobile){
    const ctx=c.ctx,{letters,cell,atlas,last}=c.flight;
    ctx.clearRect(0,0,innerWidth,innerHeight);
    let live=false;
    for(const g of letters){
      const p=holes[g.core], u=clamp((t-c.flight.t-g.delay)/g.span);
      if(u>=1)continue;
      live=true;
      // Approach in seconds, drift with the disc, then plunge through its rim.
      const age=u*g.span, entry=Math.min(1.03,g.span*.405);
      const attach=smooth(age/(entry*.69)),fall=smooth(age/entry);
      // Carry angular momentum through capture. Never ease to a stop on the rim.
      const inward=clamp((u-.68)/.32);
      const plunge=inward*inward;
      const sweep=.26*g.span*(u*u)+.74*plunge;
      const theta=g.start-g.arc*smooth(age/(entry*1.52))-(p.phase-g.phase)*fall-sweep;
      const rim=rimAt(holes,g.core,theta);
      const lane=lerp(g.lane,.48,plunge);
      const r=lerp(Math.max(g.radius,rim*lane),rim*lane,fall);
      const lift=c.flight.lift*smooth((t-c.flight.t)/.28);
      const x=lerp(g.x,p.x+Math.cos(theta)*r,attach);
      const y=lerp(g.y-lift,p.y+Math.sin(theta)*r,attach);
      // The glyph crosses the horizon before the last strokes vanish.
      const sink=smooth((1.14-lane)/.47);
      const stretch=.31*fall+.69*smooth(inward), fade=.28*fall+.72*sink;
      const tangent=smooth((age/entry-.36)/.75);
      const phi=theta+tangent*(Math.PI*.5-.59*plunge);
      const rot=Math.atan2(Math.sin(phi),Math.cos(phi));
      if(g.angle!==undefined){
        g.offset+=(rot-g.angle>Math.PI?-2:rot-g.angle < -Math.PI?2:0)*Math.PI;
      }else g.offset=0;
      g.angle=rot;
      const a=(rot+g.offset)*fall;
      const hue=g.core?'111,196,252':'255,166,119';
      if(u>.32){
        // A faint curved wake remains on the rotating rim after the ink vanishes.
        const length=Math.min(r*.92,(mobile?52:91))*stretch;
        const trail=ctx.createLinearGradient(x,y,x+length*Math.cos(phi),y+length*Math.sin(phi));
        trail.addColorStop(0,'#fff');trail.addColorStop(.29,'rgba('+hue+',.96)');trail.addColorStop(1,'rgba('+hue+',0)');
        ctx.save();ctx.strokeStyle=trail;ctx.lineCap='round';
        ctx.globalAlpha=smooth((u-.25)/.27)*(1-smooth((u-.72)/.28))*(last ? .87:.67);
        for(let i=0;i<(mobile?1:2);i++){
          ctx.lineWidth=i ? .55:1.35;ctx.beginPath();ctx.moveTo(x,y);
          for(let k=1;k<=8;k++){
            const d=k*length/8, angle=theta+d*tangent/Math.max(1,r);
            const radial=r+d*(1-tangent)+d*(.10+i*.07)*tangent;
            ctx.lineTo(p.x+Math.cos(angle)*radial,p.y+Math.sin(angle)*radial);
          }
          ctx.stroke();
        }
        ctx.restore();
      }
      if(fade<1){
        ctx.save();ctx.translate(x,y);ctx.rotate(a);
        ctx.scale((1+1.35*stretch)*(1-.73*sink),1-.93*stretch);
        ctx.globalAlpha=(1-fade)*(.9-.17*stretch);
        if(stretch>.06){
          ctx.shadowBlur=2.5;ctx.shadowColor='rgba('+hue+',.92)';
          ctx.shadowOffsetY=2.5*stretch;
        }
        const strips=stretch<.04?1:mobile?6:10,w=cell/strips;
        for(let j=0;j<strips;j++){
          const offset=j*w-cell*.5;
          // Local -X is closest to the hole: accelerate the leading strokes first.
          const left=offset-.68*stretch*offset*offset/cell;
          const width=w*(1-.68*stretch*(2*offset+w)/cell);
          // Bend the leading strokes more strongly near the photon ring.
          const lens=clamp(cell/Math.max(1,r)*2.6)*tangent;
          const curve=(.34+1.35*lens)*stretch*(offset+w*.5)*(offset+w*.5)/cell;
          ctx.drawImage(atlas,2*(g.i*cell+j*w),0,2*w,2*cell,left,curve-cell*.5,width+.32,cell);
        }
        ctx.restore();
      }
      if(u>.79){
        const flash=smooth((1.19-lane)/.19)*(1-smooth((.99-lane)/.32));
        // Circular mean avoids a discontinuity when a stream passes through +/- pi.
        const weight=flash*(last?1.5:1);
        p.ink.x+=weight*Math.cos(theta);p.ink.y-=weight*Math.sin(theta);
        p.ink.z+=weight;p.ink.w+=weight*clamp((u-.79)/.21);
        ctx.save();ctx.translate(x,y);
        ctx.rotate(theta);ctx.scale(1,3.6);
        const size=p.r*(last ? .15:.10);
        const glow=ctx.createRadialGradient(0,0,0,0,0,size);
        glow.addColorStop(0,'#fff');glow.addColorStop(.3,'rgba('+hue+',.52)');glow.addColorStop(1,'rgba('+hue+',0)');
        ctx.globalAlpha=flash*.26;ctx.fillStyle=glow;ctx.fillRect(-size,-size,size*2,size*2);ctx.restore();
      }
    }
    for(const p of holes){
      const v=p.ink, mag=Math.hypot(v.x,v.y);
      if(mag<.0001){v.set(0,0,0,0);continue;}
      v.x/=mag;v.y/=mag;v.w/=v.z;v.z=1-Math.exp(-.53*mag);
    }
    if(!live){c.flight=null;c.layer.remove();c.layer=null;c.ctx=null;}
  }

  // A seek or late entry can skip any number of lines. Rebuild the hidden
  // prefix from the live lyric cursor, independent of which flights ran.
  function syncInkHistory(c,scroll,line,rest){
    if(c.cursor===line && c.rest===rest)return;
    c.cursor=line;c.rest=rest;
    const end=Array.prototype.indexOf.call(scroll.children,line)+(rest?1:0);
    while(c.hidden.length>end)c.hidden.pop().removeAttribute('data-devoured');
    while(c.hidden.length<end){
      const row=scroll.children[c.hidden.length];
      row.setAttribute('data-devoured','');
      c.hidden.push(row);
    }
  }

  // Store impact directions in the rotating disc frame. Audio time freezes on pause.
  function carryLight(c,t,holes,uniforms){
    for(let i=0;i<2;i++){
      const p=holes[i],v=p.ink,tail=c.tails[i];
      if(v.z>.035){
        tail.direction=Math.atan2(v.y,v.x)-p.phase;
        tail.time=t;
        tail.power=Math.max(v.z,tail.power);
      }
      const age=t-tail.time;
      if(age>=1.04 || age<0){tail.power=0;continue;}
      const angle=tail.direction+p.phase;
      const power=tail.power*(1-smooth(age/1.04))*(1-.56*v.z);
      (i?uniforms.uAfterB:uniforms.uAfterA).value.set(Math.cos(angle),Math.sin(angle),power,age/1.04);
    }
  }

  function swallowLyrics(wall,camera,mobile,holes){
    const body=document.body.classList, audio=window.audioPlayer;
    if(!audio || document.hidden || latest.reduced || !body.contains('hue-prism-active') ||
       body.contains('hue-visual-only') || body.contains('rgb-lightbox-open') ||
       !(body.contains('music-mode') || body.contains('hue-captions-set')))return releaseLyrics();
    const t=audio.currentTime;
    const view=(body.contains('hue-prism-only')?'prism':body.contains('music-mode')?'music':'home')+innerWidth+'/'+innerHeight;
    const jump=capture && (audio.seeking || capture.view!==view || t<capture.t-.05 || t>capture.t+.55);
    if(jump)capture.tails=null;
    if(jump && capture.layer){
      capture.layer.remove();capture.layer=null;capture.ctx=null;capture.flight=null;
    }
    const scroll=document.getElementById('playerLyricsScroll');
    const line=scroll && scroll.querySelector('.ig-lyric-line.active');
    if(!line || line.parentNode!==scroll)return releaseLyrics();
    if(capture && !capture.line.isConnected)releaseLyrics();
    if(!capture){
      const css=document.createElement('style');
      css.textContent='#playerLyricsScroll .ig-lyric-line[data-devoured]{visibility:hidden!important}';
      document.head.appendChild(css);
      capture={css,line,hidden:[],view,t};
    }
    const c=capture;
    // The two long instrumental gaps and final line have no immediate next cue.
    const tail=t<116.4?98.3:t<222.38?192.6:261.34;
    const changed=c.line!==line;
    const inRest=t>=tail;
    if(c.cursor && c.t===t && !changed && !c.flight && !c.tails)return;
    const departed=changed && c.line.nextElementSibling===line;
    const rest=c.t<tail && t>=tail;
    if(!jump && !audio.seeking && !audio.paused && (departed||rest) && !c.line.hasAttribute('data-devoured') &&
       getComputedStyle(scroll).visibility!=='hidden' && parseFloat(getComputedStyle(scroll).opacity)>.12){
      if(!holes)holes=horizons(wall,camera,latest.time);
      takeLine(c,c.line,t,holes,tail===261.34 && rest);
    }
    syncInkHistory(c,scroll,line,inRest);
    c.line=line;c.t=t;
    if(c.flight || c.tails){
      if(!holes)holes=horizons(wall,camera,latest.time);
      if(!c.tails)c.tails=[{time:-2,power:0},{time:-2,power:0}];
      if(c.flight)paintFlight(c,t,holes,mobile);
      carryLight(c,t,holes,wall.material.uniforms);
      if(!c.flight && !c.tails[0].power && !c.tails[1].power)c.tails=null;
    }
  }

  let rig = null;

  window.__hueFXFactories['09']=function(T,scene,mobile,renderer){
    ensureRig(T,scene,mobile);
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildDevourWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-devour-wall';
    wallMesh.frustumCulled = false;
    wallMesh.renderOrder = -2;
    wallMesh.visible = false;
    wallMesh.onBeforeRender = function(renderer, scene, camera){
      const u=this.material.uniforms;
      u.uAfterA.value.set(0,0,0,0);u.uAfterB.value.set(0,0,0,0);
      u.uInkA.value.set(0,0,0,0);u.uInkB.value.set(0,0,0,0);
      const trace=window.__hueResponse;
      const holes=this.userData.measureFocus || (trace && trace.railVisible()) ? horizons(this,camera,latest.time) : null;
      if(trace && holes)trace.cue(9,latest.time,holes[0].x/innerWidth,holes[1].x/innerWidth,holes[0].r/innerHeight);
      swallowLyrics(this,camera,camera.aspect<1,holes);
      if(this.userData.measureFocus){
        const [h,other]=holes;
        this.userData.measureFocus.uHole.value.set(h.x/innerWidth,1-h.y/innerHeight,h.r/innerHeight);
        this.userData.measureFocus.uTwin.value.set(other.x/innerWidth,1-other.y/innerHeight,other.r/innerHeight);
      }
    };
    scene.add(wallMesh);

    rig = {
      scene,
      wallMesh,
      wallMat,
      forward: new THREE.Vector3(),
      lastMs: 0,
      smoothBass: 0,
      smoothMid: 0,
      smoothHigh: 0,
      smoothKick: 0,
      avgBass: 0.22,
      prevBass: 0,
      prevLiveHigh: 0,
      beatKick: 0,
      lastBeatMs: 0,
      activeAge: 0,
      wasActive: false,
      specSmooth: new Float32Array(16),
      fftData: null,
    };
    return rig;
  }

  // 即時 Web Audio 16 階對數頻譜與低／中／高頻能量分析
  const SPEC_EDGES_HZ = [35, 52, 75, 110, 155, 220, 310, 440, 620, 880, 1250, 1750, 2450, 3400, 4700, 6400, 8800];

  function readLiveSpectrum(r) {
    const an = window.__hueAudioAnalyser;
    if (!an || !an.frequencyBinCount) return null;
    if (!r.fftData || r.fftData.length !== an.frequencyBinCount) {
      r.fftData = new Uint8Array(an.frequencyBinCount);
    }
    an.getByteFrequencyData(r.fftData);

    const sr = (an.context && an.context.sampleRate) || 48000;
    const binHz = sr / (an.fftSize || (an.frequencyBinCount * 2));
    const bandAvg = (loHz, hiHz) => {
      const i0 = Math.max(1, Math.floor(loHz / binHz));
      const i1 = Math.min(r.fftData.length - 1, Math.ceil(hiHz / binHz));
      if (i1 < i0) return 0;
      let sum = 0;
      for (let i = i0; i <= i1; i++) sum += r.fftData[i];
      return sum / ((i1 - i0 + 1) * 255);
    };

    const bins = new Float32Array(16);
    let total = 0;
    for (let k = 0; k < 16; k++) {
      const v = bandAvg(SPEC_EDGES_HZ[k], SPEC_EDGES_HZ[k + 1]);
      bins[k] = v;
      total += v;
    }
    if (total <= 0.008) return null;

    const low = (bins[0] + bins[1] + bins[2] + bins[3]) * 0.25;
    const mid = (bins[5] + bins[6] + bins[7] + bins[8] + bins[9] + bins[10]) / 6;
    const high = (bins[11] + bins[12] + bins[13] + bins[14] + bins[15]) * 0.20;
    return { low, mid, high, bins };
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡淡紫微白基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueDevour = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.merge > 0.7 ? '#fcf6fb' : '#faf7fc');
    g.addColorStop(0.55, '#fbf9fc');
    g.addColorStop(1, '#ffffff');
    ctx.globalAlpha *= 1-smooth((time-267)/2.65);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height * 0.58);

    const floorFade = ctx.createLinearGradient(0, height * 0.36, 0, height * 0.58);
    floorFade.addColorStop(0, 'rgba(255,255,255,0)');
    floorFade.addColorStop(0.62, 'rgba(255,255,255,0.84)');
    floorFade.addColorStop(1, 'rgba(255,255,255,1)');
    ctx.fillStyle = floorFade;
    ctx.fillRect(0, height * 0.36, width, height * 0.64);

    ctx.restore();
    return s.cue;
  };

  // ---------------------------------------------------------------------------
  // 4. 3D 場景同步入口
  // ---------------------------------------------------------------------------
  window.__syncHueDevourScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if(capture)releaseLyrics();
      if (rig) {
        rig.wallMesh.visible = false;
        rig.lastMs = 0;
        rig.wasActive = false;
        rig.activeAge = 0;
        rig.beatKick = 0;
        rig.smoothKick = 0;
      }
      return;
    }

    const r = ensureRig(THREE, scene);
    const s = latest;

    camera.getWorldDirection(r.forward);
    const camDist = Math.max(12, camera.position.length());
    const wallDepth = camDist * (mobile ? 1.56 : 1.48);
    const wallHalfH = Math.tan(THREE.MathUtils.degToRad(camera.fov * 0.5)) * wallDepth / (camera.zoom || 1);
    const wallHalfW = wallHalfH * camera.aspect;

    r.wallMesh.position.copy(camera.position).addScaledVector(r.forward, wallDepth);
    r.wallMesh.quaternion.copy(camera.quaternion);
    r.wallMesh.scale.set(wallHalfW * 2.4, wallHalfH * 2.4, 1);

    const nowMs = performance.now();
    const dt = r.lastMs ? Math.min(0.05, Math.max(0.001, (nowMs - r.lastMs) * 0.001)) : 1 / 60;
    r.lastMs = nowMs;

    // 1) 結合即時 Web Audio 16 階對數頻譜與實測音軌（暫停／未播放時完全靜止不誤觸發震波！）
    const isAudioPlaying = !!(window.audioPlayer && !window.audioPlayer.paused && !window.audioPlayer.ended);
    const live = isAudioPlaying ? readLiveSpectrum(r) : null;
    const damp = s.reduced ? 0.30 : 1.0;

    let bassInstant = isAudioPlaying ? s.pulse : 0;
    let midTarget = isAudioPlaying ? clamp(s.low * 0.72 + s.swell * 0.28) : 0;
    let highTarget = isAudioPlaying ? s.spark : 0;

    // 進場首幀暖啟動：同步基準線與濾波狀態，徹底根除黑洞剛出現時的大幅跳動與抖動！
    if (!r.wasActive || Math.abs(s.time-r.lastSongTime)>.65) {
      r.specSmooth.fill(0);
      r.smoothBass=r.smoothHigh=r.smoothMid=0;
      r.wasActive = true;
      r.activeAge = 0;
      const initLow = live ? clamp(live.low * 1.2 * damp) : bassInstant;
      r.prevBass = initLow;
      r.avgBass = Math.max(0.22, initLow);
      r.prevLiveHigh = live ? live.high : 0;
      r.beatKick = 0;
      r.smoothKick = 0;
      r.lastBeatMs = nowMs;
    } else {
      r.activeAge = Math.min(10, r.activeAge + dt);
    }

    // 進場前 0.85 秒平滑拉起聲波與拍點幅度，確保黑洞優雅浮現不劇烈抖動
    r.lastSongTime=s.time;
    const enterRamp = smooth(r.activeAge / 0.36);

    const specAtk = 1 - Math.exp(-dt / 0.048);
    const specRel = 1 - Math.exp(-dt / 0.22);

    if (live) {
      const highHit = Math.max(0, live.high - r.prevLiveHigh);
      r.prevLiveHigh = lerp(r.prevLiveHigh, live.high, 0.30);

      // 有即時音訊頻譜時以真實低頻為主，避免靜音或輕柔段落誤觸發重拍震波
      const liveLowScaled = clamp(live.low * 1.25 * damp);
      bassInstant = live.low < 0.06 ? liveLowScaled : clamp(Math.max(s.pulse * 0.62, liveLowScaled));
      midTarget = clamp(Math.max(midTarget * 0.45, live.mid * 1.38 * damp));
      highTarget = clamp(Math.max(s.spark * 0.65, (live.high * 1.18 + highHit * 2.15) * damp));

      for (let k = 0; k < 16; k++) {
        const tilt = 1.0 + (k / 15) * 0.55;
        const targetBin = clamp(Math.pow(live.bins[k] * tilt, 0.92) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    } else {
      for (let k = 0; k < 16; k++) {
        const u = k / 15;
        const harmonic = 0.5 + 0.5 * Math.sin(u * 9.42 - s.time * 4.2 + k * 0.45);
        const lowPart = s.pulse * (1.0 - u) * 1.05;
        const midPart = s.low * Math.sin(u * Math.PI) * 0.90;
        const hiPart = s.spark * u * 1.10;
        const targetBin = clamp((lowPart + midPart + hiPart) * (0.68 + 0.48 * harmonic) * damp * enterRamp);
        r.specSmooth[k] += (targetBin - r.specSmooth[k]) * (targetBin > r.specSmooth[k] ? specAtk : specRel);
      }
    }

    // 2) 自適應動態基準線 ＋ 精準上升沿鼓點偵測（僅在真實鼓點起音時觸發，杜絕持續音連環抖動）
    const baseRate = 1 - Math.exp(-dt / 1.6);
    r.avgBass += (bassInstant - r.avgBass) * baseRate;
    const bassFlux = Math.max(0, bassInstant - r.prevBass);
    const relBass = Math.max(0, bassInstant - r.avgBass * 0.85);
    r.prevBass = lerp(r.prevBass, bassInstant, 0.32);

    // 秒數劇情：1:16（副歌一）、2:33（副歌二）、3:42（終段）對齊歌詞瞬間引爆超大圈七彩重力震波環！
    const onsetHit =
      isAudioPlaying &&
      r.activeAge > 0.40 && (
        (bassFlux > 0.058 && relBass > 0.065 && bassInstant > 0.34 && (nowMs - r.lastBeatMs > 620)) ||
        (s.merge > 0.62 && bassInstant > 0.62 && (nowMs - r.lastBeatMs > 950))
      );

    if (onsetHit) {
      r.lastBeatMs = nowMs;
      r.beatKick = Math.max(r.beatKick, clamp(0.45 + relBass * 0.85 + bassFlux * 1.00) * damp * enterRamp);
    }

    // 護眼溫潤脈衝：慢起（110ms）＋ 柔彈長收尾（420ms），消除任何生硬彈跳與閃爍感
    r.beatKick *= Math.exp(-dt / 0.26);
    const kAtk = 1 - Math.exp(-dt / 0.11);
    const kRel = 1 - Math.exp(-dt / 0.42);
    r.smoothKick += (r.beatKick - r.smoothKick) * (r.beatKick > r.smoothKick ? kAtk : kRel);

    const bassTarget = clamp((bassInstant + relBass * 0.85) * enterRamp);
    const midScaled = clamp(midTarget * enterRamp);
    const highScaled = clamp(highTarget * enterRamp);
    const bAtk = 1 - Math.exp(-dt / 0.042);
    const bRel = 1 - Math.exp(-dt / 0.23);
    const mAtk = 1 - Math.exp(-dt / 0.075);
    const mRel = 1 - Math.exp(-dt / 0.32);
    const hAtk = 1 - Math.exp(-dt / 0.032);
    const hRel = 1 - Math.exp(-dt / 0.18);

    r.smoothBass += (bassTarget - r.smoothBass) * (bassTarget > r.smoothBass ? bAtk : bRel);
    r.smoothMid += (midScaled - r.smoothMid) * (midScaled > r.smoothMid ? mAtk : mRel);
    r.smoothHigh += (highScaled - r.smoothHigh) * (highScaled > r.smoothHigh ? hAtk : hRel);

    // 主體軌道取自歌曲時間，暫停時固定；局部反光跟隨即時頻譜收斂。
    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.30 : s.time;
    wu.uInflowPhase.value = scoreAt(s.time,s.reduced,wu);
    wu.uMerge.value = s.merge;

    wu.uSwell.value = s.swell;
    wu.uDichroic.value = s.dichroic;
    wu.uBass.value = r.smoothBass;
    wu.uMid.value = r.smoothMid;
    wu.uHigh.value = r.smoothHigh;
    wu.uKick.value = r.smoothKick;
    wu.uSpec.value.set(r.specSmooth);
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
  };
})();
