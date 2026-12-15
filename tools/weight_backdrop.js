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
// Sculpted from the CC0 MakeHuman/MPFB base (Data Collection AB, MakeHuman team).
// https://github.com/makehumancommunity/mpfb2/blob/0bf1118c5918b60c6f86c7ad7f05fa3cf1012613/LICENSE.md
// Little-endian: vertex count, xyz * 3000, triangle indices, arm weights, 25 Hz bass onset / mid envelope / high onset.
const CAST_URL='assets/weight-1eff3a20ad5d.bin';
// Dominant harmonic register from 06.mp3 (165–932 Hz, median + 1 s Gaussian).
// Sample by song time for the same continuous gesture after a seek or pause.
const melodicLine=[-6,-6,-9,-17,-24,-21,-9,-4,-5,-7,-3,1,4,17,48,52,24,4,5,-5,-17,-22,-22,-10,13,21,15,27,35,0,-31,-37,-37,-33,-27,-31,-42,-38,1,60,83,74,17,-35,-22,8,-9,-43,-55,-60,-61,-47,-10,18,15,18,31,32,28,22,13,17,26,22,21,37,37,8,-24,-28,-16,-17,-26,-16,8,30,36,22,2,0,11,2,15,69,76,-2,-69,-74,-68,-59,-37,-8,-13,-29,-30,-32,-15,61,80,31,-10,-14,-51,-53,8,36,7,5,17,34,69,86,79,60,40,-24,-68,-70,-42,3,1,-12,10,15,-21,-39,-36,-28,-13,1,2,0,0,0,-2,-9,-14,-18,-23,-22,-13,-1,6,5,-3,-15,-25,-24,-19,-26,-16,25,49,41,30,16,-14,-10,27,42,21,0,-3,-35,-53,-31,-18,-15,9,30,31,22,13,7,20,31,21,30,68,58,-34,-73,-69,-57,-51,-46,-34,-14,12,22,16,48,83,71,14,10,7,-30,-43,-35,-22,-9,5,12,18,43,24,-43,-63,-55,-39,-25,7,67,82,58,7,-32,-40,-37,-36,-29,-23,-24,-25,-23,-12,20,61,63,21,-13,-21,-24,-26,-2,38,45,40,38,17,-11,-16,-20,-32,-40,-45,-53,-56,-50,-13,52,57,30,53,65,17,-38,-39,-42,-56,-37,45,68,23,-17,3,28,45,46,10,-32,-44,-41,-46,-57,-60,-54,-37,-1,66,91,87,51,11,2,-32,-53,-46,-34,-38,-42,-31,-3,36,71,80,67,33,-10,-39,-55,-64,-59,-46,-33,-17,23,55,62,64,23,-35,-42,-23,-8,-31,-55,-56,-53,-54,-40,14,37,23,50,53,7,51,94,96,67,-43,-72,-62,-33,-24,-31,-6,20,15,4,-14,-29,-36,-33,-27,-27,-20,-6,8,40,54,23,-20,-28,-13,-8,-19,-24,-32,-35,-8,27,39,43,33,-5,-23,11,22,-15,-42,-50,-47,-40,-45,-61,-68,-73,-79,-75,-19,74,90,89,86,82,81];
function registerAt(t){
  const i=Math.max(0,Math.min(melodicLine.length-2,Math.floor(t)));
  const f=clamp(t-i),a=melodicLine[Math.max(i-1,0)],b=melodicLine[i],c=melodicLine[i+1],d=melodicLine[Math.min(i+2,melodicLine.length-1)];
  return .005*(2*b+f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a))));
}
// CMU Graphics Lab Motion Capture Database, mocap.cs.cmu.edu, NSF EIA-0196217.
// 05_14, 05_13, 05_18. Phrase-normalized elevation, spine, head, arm contrast and knee.
const variations=[[-6,11,-19,-1,-3,9,-6,13,-18,-1,-3,9,-6,15,-16,-1,-3,10,-6,17,-12,0,-4,10,-7,19,-3,0,-5,5,-9,19,7,0,-7,-5,-12,15,19,1,-5,-11,-14,3,27,8,4,-8,-13,-8,20,18,14,-12,-13,-16,4,23,20,-22,1,-12,-11,15,11,-20,24,-2,-5,3,-33,-13,23,1,16,-1,-82,-13,4,-3,35,0,-75,-13,-7,-5,52,-1,-34,-10,-10,-1,59,-3,-15,-8,7,2,33,-4,-5,-4,31,13,-1,-1,8,-2,45,22,-19,0,12,-4,42,17,-11,3,13,11,20,7,24,14,16,35,-9,-5,43,18,18,53,-14,-14,24,12,7,60,19,-18,9,2,-10,49,37,-17,28,-2,-12,35,17,-20,43,0,-6,39,5,-27,14,-3,1,55,30,-51,-37,-16,3,75,56,-90,-61,-35,-2,89,63,-90,-54,-32,-1,85,49,-64,-32,-7,17,59,24,-4,-11,7,43,15,-10,17,-12,9,52,-19,-48,10,-41,13,38,-37,-72,6,-71,24,25,-47,-77,4,-81,30,21,-50],[-1,-19,-6,19,9,14,-1,-18,-7,15,8,14,-1,-14,-8,-6,7,13,-1,-5,-5,-40,1,13,0,6,1,-53,-8,12,0,12,5,-38,-12,12,1,11,13,-20,-3,13,4,9,21,-8,10,14,11,15,26,-2,18,16,14,18,28,2,-5,18,7,9,30,6,-43,15,-3,0,30,12,-34,4,2,13,24,8,-11,-1,29,31,25,-5,-29,5,23,17,31,-19,-78,4,-11,-10,23,-34,-90,-8,-39,-11,10,-47,-50,-24,-43,2,5,-37,-14,-22,-17,-8,3,-5,5,-1,35,-41,-5,6,10,19,75,-67,-14,-23,8,32,60,-63,-17,-30,-2,27,22,-45,-15,5,-36,-6,41,-59,-15,37,-71,-69,76,-70,-13,11,-61,-90,58,-34,-1,-33,-33,-68,-1,-9,21,-28,-7,-21,-56,-11,31,3,4,-14,-57,-4,-6,20,12,-15,-26,3,-66,25,14,-10,-8,0,-90,28,11,-9,-5,1,-90,33,13,-11,-4,6,-90,51,20,-12,0,12,-69,77,36,-9,4,21,-43,87,42,-3,6,27,-33,86,33,0],[-5,8,25,-1,13,-6,-5,25,20,-1,20,-4,-4,39,19,0,24,-2,-3,26,24,0,13,-1,-4,15,24,-2,2,0,-4,22,17,-4,4,1,-4,37,14,-5,10,2,-3,36,19,-5,10,2,0,13,29,2,7,0,7,-1,32,13,7,0,10,-9,20,16,-1,2,6,-21,14,15,-22,3,2,-12,9,16,-29,4,-1,7,-2,13,-34,6,-3,9,-12,1,-36,6,-4,1,-13,-5,-24,6,-3,-1,-8,-6,-10,6,-3,3,-2,-5,1,6,-2,4,1,-3,18,5,-2,2,1,-2,29,5,-2,-3,1,-3,33,5,-2,-7,-1,-3,24,5,0,-9,-4,-2,6,3,14,-9,-20,-3,-13,-6,47,-23,-52,0,-38,-27,57,-15,-51,40,-40,-68,49,41,-14,79,-44,-90,65,57,7,65,-45,-90,90,21,-20,44,-27,-90,90,-23,-52,20,-14,-90,48,-19,-49,-3,-9,-90,24,-41,-65,2,-7,-90,18,-71,-90,7,-3,-90,16,-77,-85,10,0,-90,11,-72,-22,27,4,-90,6,-67,6,38,3,-90]];
function balletAt(t,a,b,clip,gain){
  const data=variations[clip], f=clamp((t-a)/(b-a)), k=f*35, i=Math.min(34,Math.floor(k)), x=k-i;
  const w=gain*smooth(f*6)*smooth((1-f)*6)/180;
  return j=>{
    const p=n=>data[6*Math.max(0,Math.min(35,n))+j];
    const l=p(i-1),m=p(i),n=p(i+1),r=p(i+2);
    return w*(2*m+x*(n-l+x*(2*l-5*m+4*n-r+x*(3*(m-n)+r-l))));
  };
}
// CMU Graphics Lab, subject 05 (NSF EIA-0196217). Rotations retargeted
// from ASF/AMC at 20 Hz. Separate yaw retains multi-turn pirouettes.
const rigData={"name":"weight-ballet-a3d1219860a9.bin","bind":[[0,0.54,0.24],[0,0.63,0.27],[0,2,0.27],[0,3.46,0.27],[0,5.39,0.27],[0,5.91,0.27],[0,6.34,0.27],[0.24,5,0.17],[1.65,5.23,0.21],[2.04,3.18,1.04],[1.14,3.79,2.94],[0.94,4,3.53],[0.82,4.21,3.94],[1,4,3.54],[1,0.34,0.32],[1.1,-3.68,1.51],[1.26,-7.43,0.16],[1.23,-8.850000000000001,0.64],[-0.24,5,0.17],[-1.65,5.23,0.21],[-2.04,3.18,1.04],[-1.14,3.79,2.94],[-0.94,4,3.53],[-0.82,4.21,3.94],[-1,4,3.54],[-1,0.34,0.32],[-1.1,-3.68,0.5900000000000001],[-1.26,-7.43,-0.36],[-1.23,-8.25,0.020000000000000018]],"parents":[-1,0,1,2,3,4,5,3,7,8,9,10,11,10,0,14,15,16,3,18,19,20,21,22,21,0,25,26,27],"clips":{"2":[0,188],"3":[22184,73],"4":[30798,200],"5":[54398,153],"9":[72452,191],"12":[94990,226],"13":[121658,183],"14":[143252,107],"18":[155878,305]},"size":475752};
// Clip, entrance, exit, source interval, entrance and exit easing.
// Song time drives the score, including after a seek. Leave contact scenes
// to the sculpted pose solver so the two palms and sphere stay registered.
const score06=[
 [12,27,55.04,.78,1,6,5],
 [14,76,104,.22,1,6,6],
 [4,106,134,.05,.56,6,6],
 [3,155,178,.12,.91,6,5],
 [9,174,201,.42,1,4,5],
 [14,197,218,0,1,4,4],
 [13,214,237,.27,.97,4,4],
 [4,233,255,.03,.93,4,4],
 [5,251,274,.1,1,4,5],
 [18,290,314,.54,1,6,5],
 [2,309,328,.32,.94,5,5],
 [12,347,374,.74,1,6,8]
];
function bindBallet(T,bytes,geo,u,n){
  const ids=new Uint8Array(bytes,0,n*4),weights=new Uint8Array(bytes,n*4,n*4);
  const data=new Int16Array(bytes,n*8);
  const bind=rigData.bind.map(v=>new T.Vector3(...v)),count=bind.length;
  const joints=bind.map(()=>new T.Vector3()),rot=bind.map(()=>new T.Quaternion());
  const secondary=bind.map(()=>new T.Quaternion()),temp=new T.Quaternion();
  const palette=new Float32Array(8*count);
  u.bones06={value:palette};u.capture06={value:0};
  u.palm06={value:new T.Vector3()};u.palmR06={value:new T.Vector3()};
  function attach(g,map){
    const pick=src=>{
      if(!map)return src;
      const dst=new Uint8Array(map.length*4);
      for(let i=0;i<map.length;i++)for(let j=0;j<4;j++)dst[i*4+j]=src[map[i]*4+j];
      return dst;
    };
    g.setAttribute('joints06',new T.BufferAttribute(pick(ids),4));
    g.setAttribute('weights06',new T.BufferAttribute(pick(weights),4,true));
  }
  attach(geo);
  function sample(row,t,out){
    const [id,start,stop,from,to,enter,exit]=row;
    const [offset,len]=rigData.clips[id];
    const f=clamp((t-start)/(stop-start));
    // Slow into extensions, then follow through the phrase. Zero offset and
    // velocity change at both blend boundaries, with a monotone time map.
    const stretch=.095*Math.sin(2*Math.PI*f)*Math.pow(Math.sin(Math.PI*f),2);
    const frame=(from+(to-from)*(f+stretch*.68))*(len-1),i=Math.min(len-2,Math.floor(frame)),mix=frame-i;
    const stride=count*4+2,base=offset+i*stride;
    function q(obj,j){return obj.set(data[j]/32767,data[j+1]/32767,data[j+2]/32767,data[j+3]/32767).normalize();}
    for(let j=0;j<count;j++){
      const a=base+4*j;
      q(out[j],a).slerp(q(temp,a+stride),mix);
    }
    const read=k=>(data[k]*(1-mix)+data[k+stride]*mix)/32767;
    const yaw=20*read(base+stride-2),last=20*data[offset+len*stride-2]/32767;
    return {weight:smooth((t-start)/enter)*smooth((stop-t)/exit),
      yaw:yaw*smooth((t-start)/enter)*smooth((stop-t)/exit)+Math.PI*2*Math.round(last/(Math.PI*2))*smooth((t-stop+exit)/exit),
      rise:read(base+stride-1)*4.7};
  }
  // Choose one hemisphere for each whole crossfade, never switch sides
  // at the 180 degree boundary in the middle of a pirouette.
  const signs=new Map();
  for(let i=1;i<score06.length;i++){
    const prev=score06[i-1],next=score06[i];
    if(next[1]>=prev[2])continue;
    const center=(prev[2]+next[1])*.5;
    sample(prev,center,rot);sample(next,center,secondary);
    signs.set(next,rot.map((q,k)=>q.dot(secondary[k])<0?-1:1));
  }
  const delta=new T.Vector3();
  function play(t,actor,gentle,portrait,melody){
    let strength=0,height=0,angle=0;
    for(const row of score06){
      if(t<=row[1]||t>=row[2])continue;
      const bank=strength?secondary:rot;
      const a=sample(row,t,bank);
      const f=a.weight/(a.weight+strength);
      if(strength)for(let j=0;j<count;j++){
        const q=rot[j],b=bank[j],k=signs.get(row)[j]*f,h=1-f;
        q.set(h*q.x+k*b.x,h*q.y+k*b.y,h*q.z+k*b.z,h*q.w+k*b.w).normalize();
      }
      // Compose the root heading separately from the camera.
      angle+=a.yaw;height+=(a.rise-height)*f;strength+=a.weight;
    }
    const blend=smooth(strength)*gentle;
    u.capture06.value=blend;
    if(!blend)return;
    actor.position.y+=blend*height;
    actor.scale.multiplyScalar(1-blend*(portrait ? .084:.032));
    for(let j=0;j<count;j++){
      const parent=rigData.parents[j],q=rot[j];
      if(parent<0)joints[j].copy(bind[j]);
      else joints[j].copy(bind[j]).sub(bind[parent]).applyQuaternion(rot[parent]).add(joints[parent]);
      delta.copy(bind[j]).applyQuaternion(q).sub(joints[j]).multiplyScalar(-.5);
      const a=j*8,x=delta.x,y=delta.y,z=delta.z;
      q.toArray(palette,a);
      palette[a+4]= x*q.w+y*q.z-z*q.y;
      palette[a+5]=-x*q.z+y*q.w+z*q.x;
      palette[a+6]= x*q.y-y*q.x+z*q.w;
      palette[a+7]=-x*q.x-y*q.y-z*q.z;
    }
    if(gentle===1)actor.rotation.y+=angle;
    actor.rotation.y+=blend*(.13*melody-.68*smooth((t-154)/12)*smooth((181-t)/8)+.59*smooth((t-199)/10)*smooth((219-t)/8)+.47*smooth((t-27)/7)*smooth((57-t)/8));
  }
  function point(v,rest,i){
    if(!u.capture06.value)return;
    const j=[23,12,28,17][i];
    delta.copy(rest).sub(bind[j]).applyQuaternion(rot[j]).add(joints[j]);
    v.lerp(delta,u.capture06.value);
  }
  return {attach,play,point};
}

const castPose=`
  attribute float limb;
  uniform float highArm,backLeg,curve,wrist,gaze,sink,kneel,grip,load,wind,reach,breath,unfold,curl,offer,freedom;
  mat2 turn(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
  vec3 pivot(vec3 v,vec3 axis,float angle){
    float c=cos(angle);
    return v*c+cross(axis,v)*sin(angle)+axis*dot(axis,v)*(1.-c);
  }
  vec3 dancePose(vec3 p,inout vec3 n,float limb){
    float side=sign(p.x), y=p.y;
    float head=smoothstep(5.45,6.45,y);
    float chest=smoothstep(.8,5.,y);
    float fore=limb*smoothstep(.92,1.89,p.z);
    float raised=max(0.,side*highArm);
    float free=clamp(unfold*(.97+.03*side)+raised*.22,0.,1.);
    float palm=limb*smoothstep(2.84,3.58,p.z);
    mat2 fingers=turn((grip*.43-wrist*.18)*limb*smoothstep(3.45,4.24,p.z));
    p.yz=vec2(4.1,3.57)+fingers*(p.yz-vec2(4.1,3.57));n.yz=fingers*n.yz;
    mat2 carpal=turn((wrist+.11*side*curve)*palm);
    p.yz=vec2(3.83,3.)+carpal*(p.yz-vec2(3.83,3.));n.yz=carpal*n.yz;
    mat2 look=turn(gaze*head);
    p.xz=vec2(0.,.35)+look*(p.xz-vec2(0.,.35));n.xz=look*n.xz;
    float bend=(.13*load+.34*curl-.39*freedom)*head;
    mat2 joint=turn(bend);
    p.yz=vec2(5.78,.28)+joint*(p.yz-vec2(5.78,.28));n.yz=joint*n.yz;
    // Uncup the forearms before lifting from the shoulders.
    vec3 elbow=vec3(side*2.04,3.18,1.04);
    vec3 h=p-elbow;
    vec3 axis=normalize(vec3(4.43,1.73*side,1.73*side));
    float lengthen=fore*free*1.29;
    h=pivot(h,axis,lengthen);n=pivot(n,axis,lengthen);
    mat2 hinge=turn(fore*(.53*load-.18*curl+.18*offer));
    h.yz=hinge*h.yz;n.yz=hinge*n.yz;
    mat2 fan=turn(-side*fore*(.24*free+.35*offer));
    h.xz=fan*h.xz;n.xz=fan*n.xz;
    vec3 shoulder=vec3(side*1.65,5.23,.21);
    h+=elbow-shoulder;
    mat2 lift=turn(side*limb*(1.88*free+.66*raised-.16*max(0.,-side*highArm)+.042*breath-.1*sink));
    h.xy=lift*h.xy;n.xy=lift*n.xy;
    mat2 extend=turn(limb*(-.46*offer-.16*reach+.15*load+.19*free));
    h.yz=extend*h.yz;n.yz=extend*n.yz;
    // Compress only the blended inner shoulder as the arm rises.
    float axilla=4.*limb*(1.-limb)*free*smoothstep(.2,1.16,5.23-y);
    h.xy*=1.-.42*axilla;
    p=h+shoulder;
    p.y+=limb*(.17*side*curve-.32*sink);
    mat2 spine=turn(curve*(.115*chest+.068*head));
    p.xy=vec2(0.,2.1)+spine*(p.xy-vec2(0.,2.1));n.xy=spine*n.xy;
    p.z+=.092*breath*chest;
    p.x*=1.+.019*breath*chest;
    mat2 lean=turn((sink*.16+wind*.22+curl*.16-.11*freedom)*smoothstep(-1.,4.,y));
    p.yz=lean*p.yz;n.yz=lean*n.yz;
    float leg=max(side*backLeg,0.);
    float knee=(.43*kneel+.28*curl+.17*wind)*(1.+.22*side)*(1.-leg);
    mat2 toe=turn(.33*(1.-smoothstep(-8.1,-7.14,y))*(.59+leg*.63));
    p.yz=vec2(-7.6,.18)+toe*(p.yz-vec2(-7.6,.18));n.yz=toe*n.yz;
    mat2 shin=turn((1.79*knee-.40*leg)*(1.-smoothstep(-4.3,-3.15,y)));
    p.yz=vec2(-3.7,1.22+.47*side)+shin*(p.yz-vec2(-3.7,1.22+.47*side));n.yz=shin*n.yz;
    mat2 thigh=turn((1.03*leg-knee)*(1.-smoothstep(-1.,.7,y)));
    p.yz=thigh*p.yz;n.yz=thigh*n.yz;
    mat2 turnout=turn(side*(.24*leg+.06*freedom)*(1.-smoothstep(-1.3,.18,y)));
    p.xy=turnout*p.xy;n.xy=turnout*n.xy;
    return p;
  }
  attribute vec4 joints06,weights06;
  uniform vec4 bones06[58];
  uniform float capture06;
  uniform vec3 palm06,palmR06;
  vec3 spin06(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}
  vec3 skin06(vec3 p,inout vec3 n,float arm){
    vec3 rest=n;
    vec3 pose=dancePose(p,n,arm);
    if(capture06<=0.)return pose;
    int base=2*int(joints06.x);
    vec4 refQ=bones06[base],a=refQ*weights06.x,b=bones06[base+1]*weights06.x;
    for(int i=1;i<4;i++){
      int k=2*int(joints06[i]);
      float w=weights06[i]*(dot(refQ,bones06[k])<0.?-1.:1.);
      a+=bones06[k]*w;b+=bones06[k+1]*w;
    }
    float inv=inversesqrt(max(dot(a,a),.00001));
    a*=inv;b*=inv;
    vec3 shift=2.*(a.w*b.xyz-b.w*a.xyz+cross(a.xyz,b.xyz));
    n=mix(n,spin06(a,rest),capture06);
    return mix(pose,spin06(a,p)+shift,capture06);
  }

`;

function makeCast(T,r,buffer,mobile,rigBytes){
  const n=new Uint16Array(buffer,0,1)[0], count=69000;
  const coords=Float32Array.from(new Int16Array(buffer,2,n*3),x=>x/3000);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(coords,3));
  geo.setIndex(new T.BufferAttribute(new Uint16Array(buffer,2+n*6,count),1));
  geo.computeVertexNormals();
  const weights=new Uint8Array(buffer,2+n*6+count*2,n);
  geo.setAttribute('limb',new T.BufferAttribute(weights,1,true));
  const band=new Uint8Array(buffer,2+n*7+count*2);
  const u=Object.assign({},r.wallMat.uniforms);
  'highArm backLeg curve wrist gaze sink kneel grip dissolveFront contact unfold curl offer freedom load wind reach breath water spray shell dissolve missing flash hit shine stream still arc release alpha sand clock sizePx'.split(' ').forEach(k=>u[k]={value:0});
  const rig=bindBallet(T,rigBytes,geo,u,n);
  const root=new T.Group(),actor=new T.Group();
  root.name='hue-weight-cast'; root.renderOrder=-1.5;
  actor.userData.rackSubject=true;root.add(actor);r.scene.add(root);
  // Re-evaluate the same sky at the bent exit direction; no extra full-screen pass.
  const sky=r.wallMat.fragmentShader.replace('varying vec2 vUv;','vec2 vUv; vec4 sampleColor;')
    .replace('void main()','void readSky()').replace(/gl_FragColor/g,'sampleColor');
  const vert=castPose+`
    varying vec3 N,P,E;
    varying vec2 screen;
    void main(){
      P=position;
      vec3 norm=normal; vec4 eye=modelViewMatrix*vec4(skin06(P,norm,limb),1.);
      E=-eye.xyz;
      N=normalMatrix*norm;
      gl_Position=projectionMatrix*eye;
      screen=.5+.5*gl_Position.xy/gl_Position.w;
    }`;
  const frag=sky+`
    varying vec3 N,P,E;
    varying vec2 screen;
    uniform float uPrismOffsetY,alpha,water,hit,shine,dissolve,missing,flash,breath,clock,wind,echo,coat,orb,dissolveFront,contact;
    float sq(float x){return x*x;}
    float band(float d,float k){return exp(-sq(d*k));}
    void main(){
      vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.),eye=normalize(E),R=reflect(-eye,n);
      float edge=1.-clamp(dot(n,eye),0.,1.);
      float fres=edge*edge;
      float f=sin(P.y*2.7+P.z+clock*.82)*.11+sin(P.z*3.7-P.y*1.45+clock)*.12;
      float cut=1.-smoothstep(.01,.25,missing*.57-P.x*.51+.48*f-.44);
      float mask=(1.-smoothstep(.05,.98,dissolve+.14*f))*(1.-.92*missing*(1.-cut));
      if(echo>.5){
        float path=length(P-vec3(0.,4.42,4.18))+.58*f;
        mask*=smoothstep(dissolveFront*16.-1.4,dissolveFront*16.+.14,path);
      }
      if(coat>.5||orb>.5)mask=1.;
      vec3 ray=refract(-eye,n,.68);
      vec2 uv=(screen-.5)/1.2+.5;
      vUv=uv+vec2(0.,uPrismOffsetY)+ray.xy*vec2(.46/uAspect,.46)*(1.-.46*fres);
      readSky();
      vec3 glass=mix(vec3(.97,.99,1.),sampleColor.rgb,sampleColor.a);
      float height=P.y+.33*sin(P.x*2.2+clock*2.5)+(.14+.5*hit)*sin(2.6*P.z-clock*3.1+P.x);
      float wet=(1.-smoothstep(water-.05,water+.03,height))*(1.-orb);
      float lens=sin(3.8*ray.x+1.3*R.y+P.y*.64+f);
      float folds=sin(R.y*6.3+ray.z*7.+P.z*.5+clock*.5);
      float key=dot(R,normalize(vec3(.76,1.,.24)));
      float glint=band(key-.46,28.)+.58*band(R.x-.74,50.)+.36*band(folds-.85,17.);
      float strip=band(R.x+.55*R.z+.3,5.)+.42*band(R.y+.45,6.);
      vec3 indigo=vec3(.065,.19,.41);
      float ridge=band(R.y+.43*R.x-.28,14.)+.56*band(R.x-.38*R.y+.51,23.);
      vec3 tone=mix(glass,vec3(.28,.56,.85),.094+.21*abs(lens));
      tone=mix(tone,vec3(.08,.24,.45),.32*band(R.y+.43*R.x-.12,5.5));
      tone+=vec3(.48,.69,.91)*ridge*(.64+.24*shine);
      tone=mix(tone,indigo,.19*strip+.49*fres+.15*band(folds+.46,5.));
      float pearl=smoothstep(.18,.84,fres)*max(smoothstep(2.7,4.,P.z),max(1.-smoothstep(-8.3,-7.,P.y),band(P.y-5.1,1.8)));
      tone+=pearl*(.13+.12*cos(5.*ray.y+2.8*ray.x+vec3(0.,2.,4.)));
      tone+=vec3(.21,.24,.25)*band(R.x+.22*R.y+.28,10.);
      float sweep=P.y-8.2*sin(clock*.39+breath*.14)+P.x*.84+R.z*.54;
      float contour=band(R.y-.42*R.x+.15*sin(P.y+.42*clock),12.);
      float silkEdge=band(sweep+.21*ray.y,.62)*(.22+.78*fres);
      vec3 pearlRGB=.63+.37*cos(vec3(.7,2.5,4.3)+5.6*ray.x+2.1*R.y);
      tone+=pearlRGB*(.25*contour+.43*silkEdge)*(.74+.6*flash);
      tone+=.12*(glass-.7)*fres;
      tone+=vec3(.35,.40,.48)*band(sweep,1.14)*(.44+.56*abs(R.x));
      tone+=contact*band(length(P-vec3(0.,4.36,4.1)),.84)*vec3(.84,.86,1.);
      vec3 wave=mix(vec3(.025,.23,.58),vec3(.32,.84,1.),.5+.45*lens);
      float caustic=band(sin(P.y*3.+3.2*ray.z+sin(P.x*2.+clock*1.2)+f+clock),8.);
      tone=mix(tone,wave+.26*caustic,wet*(.66+.18*folds));
      tone+=vec3(.45,.8,1.)*(band(height-water,11.)+.28*band(height-water-.17,24.))*(1.-orb);
      float fire=band(key-.59,9.)*smoothstep(.08,.43,edge)+band(folds+.8,10.)*.6;
      vec3 prism=.52+.48*cos(vec3(0.,2.1,4.2)+R.y*14.+6.*R.x+.7*clock);
      tone+=fire*(prism-.45)*(.32+.25*shine)*smoothstep(.14,.8,edge);
      tone+=.18*(prism-.45)*band(edge-.78,12.);
      float heart=exp(-.49*dot(P-vec3(0.,4.8,.98),P-vec3(0.,4.8,.98)));
      tone+=glint*(.31+.19*shine)+.42*band(edge-.83,10.)+heart*(.18+.24*breath)+flash*(.075+.24*ridge);
      if(orb>.5)tone=mix(tone,vec3(.3,.56,.98),.32)+.52*pow(max(0.,1.-edge),5.);
      float density=clamp(.49+.48*edge+.22*wet+.12*abs(folds)+.16*orb,0.,1.);
      if(coat>.5){
        // Leave just the back of the cast and its polished fracture edge.
        float seam=.37+.14*sin(2.2*P.y+P.x*1.4)-P.z;
        float trim=min(min(5.72-P.y,P.y+1.12),min(seam,1.98-abs(P.x)));
        mask=smoothstep(-.04,.035,trim);
        float lip=band(edge-.69,8.)+band(trim-.06,12.);
        density=.16+.36*fres+.38*lip+.17*ridge;
        tone=mix(vec3(.35,.60,.82),vec3(.98,1.,1.),clamp(.5*ridge+lip+.34*glint,0.,1.));
      }
      gl_FragColor=vec4(mix(tone,vec3(.75,.86,1.),echo*.32),alpha*mask*density);
    }`;
  function figure(name,geometry,order,echo,coat,orb){
    const uniforms=Object.assign({},u,{dissolveFront:{value:0},echo:{value:echo},coat:{value:coat},orb:{value:orb},alpha:{value:0}});
    const obj=new T.Mesh(geometry,new T.ShaderMaterial({uniforms,vertexShader:vert,fragmentShader:frag,transparent:true,depthWrite:false}));
    obj.name=name;obj.frustumCulled=false;obj.renderOrder=order;actor.add(obj);return obj;
  }
  const body=figure('weight-vessel',geo,2,0,0,0);
  const ghost=figure('weight-memory',geo,1,1,0,0);
  const shell=figure('weight-shell',geo,3,0,1,0);
  const orb=figure('weight-orb',new T.SphereGeometry(1,36,24),4,0,0,1);
  orb.geometry.setAttribute('limb',new T.BufferAttribute(new Float32Array(orb.geometry.attributes.position.count),1));
  rig.attach(orb.geometry,new Uint16Array(orb.geometry.attributes.position.count));orb.material.uniforms.capture06={value:0};
  // Glass frame splits into four free edges at the final lyric.
  const frame=new T.Group();root.add(frame);
  u.unitSize={value:1};u.leftTip={value:new T.Vector2()};u.rightTip={value:new T.Vector2()};
  const railMat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:Object.assign({},u,{alpha:{value:0}}),
    vertexShader:`uniform float sink;varying vec3 v;varying vec2 atRail;
    void main(){v=position;vec3 p=position;
      p.z+=sink*(1.-4.*p.x*p.x)*1.9;atRail=(modelViewMatrix*vec4(p,1.)).xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 v;varying vec2 atRail;uniform vec2 leftTip,rightTip;uniform float alpha,clock,shine,unitSize;
    void main(){float h=abs(v.y+.5*v.z);float t=.5+.5*sin(clock*1.4+v.x*4.);
      float edge=smoothstep(.22,.49,abs(v.y));
      float glint=exp(-abs(v.x-.46*sin(clock*1.22))*29.);
      vec3 tint=.56+.42*cos(h*12.+clock*.52+vec3(0.,2.,4.));
      vec3 glass=mix(vec3(.08,.25,.48),vec3(1.),smoothstep(.12,.39,h)+t*.21);
      float nearHand=exp(-min(distance(atRail,leftTip),distance(atRail,rightTip))/unitSize*.74);
      float inner=exp(-abs(h-.17)*34.)*(.22+.41*nearHand);
      gl_FragColor=vec4(glass+.18*edge*tint+inner+.93*nearHand+.66*glint+.22*step(.28,abs(v.y)),alpha*(.36+.44*edge+.16*t+.18*shine+.68*nearHand));}`});
  // Mitered ends and a polished octagonal profile. Sections allow elastic bowing.
  const section=[[-.5,-.28],[-.28,-.5],[.28,-.5],[.5,-.28],[.5,.28],[.28,.5],[-.28,.5],[-.5,.28]];
  const rail=new T.BufferGeometry(),rp=[],ri=[];
  for(let j=0;j<=32;j++){
    section.forEach(([y,z],k)=>{
      rp.push(j/32-.5,y,z);
      if(j<32){
        const a=8*j+k,b=8*j+(k+1)%8;
        ri.push(a,b,a+8,b,b+8,a+8);
      }
    });
  }
  for(let i=1;i<7;i++)ri.push(0,i+1,i,256,256+i,257+i);
  rail.setAttribute('position',new T.Float32BufferAttribute(rp,3));rail.setIndex(ri);
  for(let i=0;i<4;i++){
    const bar=new T.Mesh(rail,railMat);bar.renderOrder=-1;frame.add(bar);
    if(i<2)bar.rotation.z=Math.PI/2;
  }
  // Stable sampling from the actual cast. All motion is seekable.
  const total=mobile?6800:15800, cloud=new T.BufferGeometry();
  const sources=new Uint16Array(total);
  const grainWeights=new Uint8Array(total);
  const samples=new Float32Array(total*3), seeds=new Float32Array(total*3);
  let seed=603;function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  for(let i=0;i<total;i++){
    const j=3*Math.floor(rng()*n);
    sources[i]=j/3;grainWeights[i]=weights[j/3];samples.set(coords.subarray(j,j+3),i*3);seeds.set([rng(),rng(),rng()],i*3);
  }
  cloud.setAttribute('position',new T.BufferAttribute(samples,3));
  rig.attach(cloud,sources);
  cloud.setAttribute('limb',new T.BufferAttribute(grainWeights,1,true));
  cloud.setAttribute('seed',new T.BufferAttribute(seeds,3));
  const dust=new T.Points(cloud,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,
    vertexShader:castPose+`
      attribute vec3 seed;uniform float dissolveFront,alpha,dissolve,missing,hit,sand,stream,clock,still,shine,sizePx,release,arc,spray;
      varying vec2 light; varying vec2 jewel;
      void main(){
        vec3 dummy=vec3(0.);vec3 p=skin06(position,dummy,limb);float t=clock;float a=seed.x*6.2832;
        float phase=a+position.y*.7+.84*t;
        float s=sin(phase),c=cos(phase);
        float spread=max(dissolve,missing*(1.-smoothstep(-.6,.35,position.x)));
        if(dissolveFront>0.){
          float path=length(position-vec3(0.,4.42,4.18));
          spread=smoothstep(path-.4,path+3.4,dissolveFront*16.);
        }
        float k=spread*(.24+1.26*seed.y);
        float bright=.50+.49*seed.x;
        if(seed.z<.56){
          float lane=floor(seed.x*4.)*1.5708;
          float ribbon=lane+p.y*.42+t*.83+seed.y*.30;
          float sweep=sin(ribbon);
          p+=k*vec3(3.1*sweep+wind*5.+.55*s,1.8*cos(ribbon)+sin(a+t)*.48,2.7*cos(ribbon)+.34*c);
          p.y-=load*seed.y*2.+spread*seed.y*seed.y*3.;
          p+=release*vec3(s*13.,c*19.,sin(a)*6.);
          bright*=min(1.,spread*2.3+.012+release)*(.78-.19*spread);
        }else if(seed.z<.72){
          float f=fract(t*(.26+.12*seed.y)+seed.x);
          f=mix(f,1.-f,still);
          float side=sign(position.x);
          p=side>0.?palm06:palmR06;
          p+=vec3(sin(f*6.+a)*f*.56,-14.*f*f,f*.76*c);
          bright*=sand*smoothstep(0.,.075,f)*(1.-smoothstep(.65,1.,f));
        }else{
          float q=fract(seed.x+.117*t);
          float x=(q-.5)*39.;
          float b=floor(seed.y*5.)*1.2566+.19*seed.y;
          float layer=(seed.z-.72)/.28;
          p=vec3(x,sin(x*.3+1.13*t+b*.52)*(1.3+2.7*spray)+cos(b)*2.4+(layer-.5)*2.,sin(b)*4.+2.);
          p.y+=arc*(9.-.04*x*x)*layer;
          p.z+=1.2*sin(t+layer*3.)+smoothstep(.88,1.,layer)*3.;
          bright*=stream*smoothstep(0.,.15,q)*(1.-smoothstep(.82,1.,q));
        }
        float spark=pow(.5+.5*sin(a*25.+t*5.),14.)*(.5+.6*shine);
        jewel=vec2(step(.985,seed.z)+.55*step(seed.z,.18),a+.28*t);
        light=vec2(alpha*bright,.12+.35*seed.y+spark);
        gl_PointSize=clamp(sizePx*(.52+.68*seed.y+spark*1.4)*(1.+jewel.x*1.36),.75,8.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`varying vec2 light; varying vec2 jewel;void main(){
      float d=length(gl_PointCoord-.5);
      vec2 q=gl_PointCoord-.5;
      float facet=abs(q.x)+.71*abs(q.y);
      vec3 tint=.61+.36*cos(jewel.y+vec3(0.,2.1,4.2)+q.x*4.);
      vec3 silver=mix(vec3(.13,.29,.5),vec3(1.),min(light.y,1.));
      gl_FragColor=vec4(mix(silver,tint,jewel.x*.63),light.x*(1.-smoothstep(.09,.5,mix(d,facet,jewel.x))));}`
  }));
  dust.frustumCulled=false;dust.renderOrder=6;actor.add(dust);
  const memoryDust=dust.clone();
  memoryDust.material=new T.ShaderMaterial({uniforms:Object.assign({},u,{dissolveFront:{value:0},alpha:{value:0},dissolve:{value:0},sand:{value:0},stream:{value:0}}),
    vertexShader:dust.material.vertexShader,fragmentShader:dust.material.fragmentShader,transparent:true,depthWrite:false});
  actor.add(memoryDust);
  for(const k of ['offer','wrist','gaze','curl','breath','grip']){
    ghost.material.uniforms[k]=memoryDust.material.uniforms[k]={value:0};
  }

  const ribbonGeo=new T.PlaneGeometry(1,1,116,1);
  const silk=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:Object.assign({},u,{alpha:{value:0},shaft:{value:0}}),
    vertexShader:`
      uniform float arc,clock,shaft,hit;
      varying vec2 st;
      void main(){
        st=uv;
        float x=(uv.x-.5)*34.;
        float a=x*.43-clock*1.3;
        float y=sin(a)*(1.55+arc*2.4)+.26*x+.9*sin(clock*.71);
        float w=(uv.y-.5)*(1.+.74*cos(a)+.48*hit);
        vec3 q=vec3(x,y+w,4.*cos(a)-1.);
        vec3 beam=vec3(-x*.45+w*.66-.8,x+4.5,1.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(mix(q,beam,shaft),1.);
      }`,
    fragmentShader:`
      varying vec2 st;uniform float alpha,shine,clock,shaft;
      void main(){
        float d=abs(st.y-.5);
        float taper=smoothstep(.0,.31,st.x)*(1.-smoothstep(.75,1.,st.x));
        float streak=sin(st.x*18.-clock*3.);
        float filament=exp(-abs(d-.24-.05*streak)*61.);
        float lobe=exp(-d*7.);
        vec3 tone=mix(vec3(.12,.46,.83),vec3(1.),min(1.,lobe*1.24+filament*.87+shaft*.29));
        gl_FragColor=vec4(tone,alpha*taper*(.64*lobe+.56*filament+.18*(1.-smoothstep(.13,.5,d)))*(.87+.18*shine+.14*streak));
      }`});
  const silkMesh=new T.Mesh(ribbonGeo,silk);
  silkMesh.frustumCulled=false;silkMesh.renderOrder=5;silkMesh.userData.rackSubject=true;root.add(silkMesh);
  const ties=new T.Group();
  actor.add(ties);
  const filament=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{alpha:{value:0}},
    vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`varying vec2 st;uniform float alpha;
      void main(){float f=abs(st.y-.5);
        gl_FragColor=vec4(mix(vec3(.15,.46,.74),vec3(1.),smoothstep(.22,.48,f)),alpha*(.44+.55*smoothstep(.16,.36,f))*(1.-smoothstep(.39,.5,f)));}`
  });
  for(let i=0;i<3;i++){
    const mesh=new T.Mesh(new T.PlaneGeometry(1,1,30,1),filament.clone());
    mesh.frustumCulled=false;mesh.renderOrder=4;ties.add(mesh);
  }
  // Follow four skinned vertices in cast space, before camera motion.
// Keep the pivot order identical to dancePose. No GPU readbacks.
  const marks=[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()];
  const tips=marks.map((_,i)=>{
    let id=-1;
    for(let j=0;j<n;j++){
      if((i%2?1:-1)*coords[j*3]<=0)continue;
      if(i<2?weights[j]<255:coords[j*3+1]>-8)continue;
      if(id<0||(i<2?coords[3*j+2]>coords[3*id+2]:coords[3*j+1]<coords[3*id+1]))id=j;
    }
    return new T.Vector3().fromArray(coords,id*3);
  });
  const axes=[-1,1].map(d=>new T.Vector3(4.43,1.73*d,1.73*d).normalize());
  function endpoint(p,i){
    p.copy(tips[i]);
    const d=Math.sign(p.x),y=p.y, val=k=>u[k].value;
    function rot(a,b,r,h=0,k=0){
      const c=Math.cos(r),s=Math.sin(r),x=p[a]-h,z=p[b]-k;
      p[a]=h+c*x-s*z;p[b]=k+s*x+c*z;
    }
    if(i<2){
      const high=d*val('highArm'),rise=Math.max(0,high),free=clamp(val('unfold')*(.97+.03*d)+.22*rise);
      const chest=smooth((y-.8)/4.2),sway=val('curve');
      rot('y','z',val('grip')*.43-val('wrist')*.18,4.1,3.57);
      rot('y','z',val('wrist')+.11*d*sway,3.83,3);
      p.x-=d*2.04;p.y-=3.18;p.z-=1.04;
      p.applyAxisAngle(axes[i],1.29*free);
      rot('y','z',.53*val('load')-.18*val('curl')+.18*val('offer'));
      rot('x','z',-d*(.24*free+.35*val('offer')));
      p.x+=d*.39;p.y-=2.05;p.z+=.83;
      rot('x','y',d*(1.88*free+.66*rise-.16*Math.max(0,-high)+.042*val('breath')-.1*val('sink')));
      rot('y','z',-.46*val('offer')-.16*val('reach')+.15*val('load')+.19*free);
      p.x+=d*1.65;p.y+=5.23+.17*d*sway-.32*val('sink');p.z+=.21;
      rot('x','y',sway*.115*chest,0,2.1);
      p.z+=.092*val('breath')*chest;p.x*=1+.019*val('breath')*chest;
      rot('y','z',val('sink')*.16+val('wind')*.22+val('curl')*.16-.11*val('freedom'));
    }else{
      const leg=Math.max(d*val('backLeg'),0);
      const knee=(.43*val('kneel')+.28*val('curl')+.17*val('wind'))*(1+.22*d)*(1-leg);
      rot('y','z',.33*(.59+leg*.63),-7.6,.18);
      rot('y','z',1.79*knee-.40*leg,-3.7,1.22+.47*d);
      rot('y','z',1.03*leg-knee);
      rot('x','y',d*(.24*leg+.06*val('freedom')));
    }
    rig.point(p,tips[i],i);
    if(i<2)(i?u.palm06:u.palmR06).value.copy(p);
    return p.applyMatrix4(actor.matrix);
  }
  // Reflect the posed glass, including the partner, in the cast's local space.
  // Projected ripples and the mirror share the same waterline and impact centres.
  const waves=Array.from({length:4},()=>new T.Vector4(0,0,9,0));
  const surface={rings06:{value:waves},pool06:{value:0},tide06:{value:0}};
  const refraction=`
    uniform vec4 rings06[4];
    uniform float pool06,tide06;
    float ripples(vec2 p){
      float h=0.;
      for(int i=0;i<4;i++){
        vec4 w=rings06[i];
        float r=length((p-w.xy)*vec2(1.,5.7));
        float d=r-4.1*w.z;
        h+=w.w*exp(-d*d*1.94)*sin(d*6.1-w.z*1.35+.11*sin(p.x*3.));
      }
      return h;
    }`;
  function mirror(source){
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.BackSide,
      uniforms:Object.assign({},source.material.uniforms,surface,{castMatrix:{value:new T.Matrix4()}}),
      vertexShader:castPose+refraction+`
        uniform mat4 castMatrix;
        varying vec3 gloss;
        void main(){
          vec3 n=normal;
          vec3 p=(castMatrix*vec4(skin06(position,n,limb),1.)).xyz;
          float h=max(0.,p.y+9.25);
          p.y=-9.25-h*.265;
          float wave=ripples(p.xy);
          float grain=sin(21.*p.y+.93*p.x+tide06*1.8)+.51*sin(38.*p.y-p.x-tide06*2.4);
          p.x+=.10*wave+.028*grain*min(h,3.);
          p.y+=.026*wave;
          vec3 normalEye=normalize(mat3(castMatrix)*n);
          gloss=vec3(h,abs(normalEye.z),length(position-vec3(0.,4.42,4.18)));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`uniform float pool06,alpha,echo,dissolveFront;
        varying vec3 gloss;
        void main(){
          float a=(1.-smoothstep(.0,9.8,gloss.x))*(.33+.53*(1.-gloss.y));
          if(echo>.5)a*=smoothstep(dissolveFront*16.-1.4,dissolveFront*16.+.14,gloss.z);
          gl_FragColor=vec4(mix(vec3(.14,.37,.61),vec3(.73,.88,.99),gloss.y),alpha*pool06*a);
        }`});
    const obj=new T.Mesh(geo,m);
    obj.frustumCulled=false;obj.renderOrder=-.7;root.add(obj);
    return obj;
  }
  const twin=mirror(body),memory=mirror(ghost);
  const lake=new T.Mesh(new T.PlaneGeometry(23,4.5),new T.ShaderMaterial({
    uniforms:surface,transparent:true,depthWrite:false,
    vertexShader:`varying vec2 uvLake;void main(){
      uvLake=position.xy;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
    fragmentShader:refraction+`varying vec2 uvLake;
      void main(){
        vec2 p=uvLake;
        float wave=ripples(p+vec2(0.,-9.25));
        float edge=(1.-smoothstep(6.,11.45,abs(p.x)))*(1.-smoothstep(1.,2.23,abs(p.y)));
        float glimmer=.5+.5*sin(p.x*1.14+tide06*.56+sin(p.y*22.));
        float haze=exp(-.034*p.x*p.x-p.y*p.y*1.7);
        float a=haze*(.22+.16*glimmer)+abs(wave)*.76;
        vec3 tint=mix(vec3(.26,.52,.78),vec3(.98,.995,1.),smoothstep(-.4,.44,wave));
        gl_FragColor=vec4(tint,edge*pool06*a);
      }`
  }));
  lake.position.y=-9.25;lake.renderOrder=-.5;root.add(lake);
  const feet=[{},{}];
  let cursor=0,previousTime=-10;
  function waterMirror(t,alpha,amount,time,gentle){
    const dt=t-previousTime;
    previousTime=t;
    const reset=dt<0||dt>.24||amount*alpha<.005;
    if(reset)waves.forEach(w=>w.w=0);
    lake.visible=twin.visible=amount*alpha>.005;
    memory.visible=lake.visible&&ghost.visible;
    if(!lake.visible){feet.forEach(f=>f.y=null);return;}
    surface.pool06.value=amount;
    surface.tide06.value=time;
    twin.material.uniforms.castMatrix.value.copy(actor.matrix);
    if(memory.visible){
      ghost.updateMatrix();
      memory.material.uniforms.castMatrix.value.multiplyMatrices(actor.matrix,ghost.matrix);
    }
    feet.forEach((foot,i)=>{
      const p=marks[i+2],height=p.y+9.25;
      if(reset||foot.y==null){foot.y=height;foot.last=t-1.1;foot.ready=height>1.18;}
      if(height>1.67)foot.ready=true;
      const down=(foot.y-height)/Math.max(dt,.001);
      const bowImpact=!reset&&t>=69.92&&t-dt<69.92&&p.y<=marks[3-i].y;
      if(dt>0&&height<1.32&&(bowImpact||(foot.ready&&down>.18&&t-foot.last>1.24))){
        const w=waves[cursor++%4];
        w.set(p.x,-9.25,0,0);w.start=t;
        w.power=gentle*(bowImpact ? 1 : .48+.27*clamp(down*.48)+.15*u.hit.value);
        foot.last=t;foot.ready=false;
      }
      foot.y=height;
    });
      if(window.__hueResponse)window.__hueResponse.cue(6,t,Math.max(feet[0].last,feet[1].last),clamp((marks[0].y+marks[1].y+10)/24),u.hit.value);
    for(const w of waves){
      if(reset||w.start==null){w.start=null;w.w=0;continue;}
      w.z=t-w.start;
      w.w=w.power*smooth(w.z/.12)*(1-smooth((w.z-.1)/1.76));
    }
    lake.material.uniforms.pool06.value=amount*alpha;
  }
  const steps=38, history=[], eyeTip=new T.Vector3();
  const ribbons=marks.map((_,i)=>{
    const g=new T.PlaneGeometry(1,1,steps-1,1);
    const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
      uniforms:{strength:{value:0}},
      vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 st;uniform float strength;
      void main(){float x=abs(st.y-.5);
        float ridge=x-.18*sin(3.14159*st.x);
        float a=(.86*exp(-x*x*165.)+.19*exp(-ridge*ridge*370.)+.21*exp(-x*x*22.))*pow(1.-st.x,1.7);
        gl_FragColor=vec4(mix(vec3(.28,.55,.85),vec3(1.,.985,.945),exp(-x*14.)),a*strength);}`});
    const ribbon=new T.Mesh(g,m);root.add(ribbon);ribbon.frustumCulled=false;ribbon.renderOrder=3;
    return ribbon;
  });
  function drawTrails(t,camera,opacity){
    actor.updateMatrix();root.updateMatrixWorld(true);
    u.unitSize.value=root.scale.x;
    marks.forEach((p,i)=>{
      endpoint(p,i);
      if(i<2){
        eyeTip.copy(p).applyMatrix4(root.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
        (i?u.rightTip:u.leftTip).value.set(eyeTip.x,eyeTip.y);
      }
    });
    // Ease the lowest toe onto the mirror instead of crossing the surface.
    const floorGap=Math.min(marks[2].y,marks[3].y)+9.25;
    const lift=.5*(Math.sqrt(floorGap*floorGap+.028)-floorGap);
    if(lift>.001){
      actor.position.y+=lift;actor.updateMatrix();
      for(const m of marks)m.y+=lift;
      u.leftTip.value.y+=lift*root.scale.x;u.rightTip.value.y+=lift*root.scale.x;
    }
    if(history.length&&(t<history[0].t||t-history[0].t>.22))history.length=0;
    if(!history.length||t-history[0].t>=.031)history.unshift({t,pts:marks.map(p=>p.clone())});
    while(history.length>steps||t-history[history.length-1].t>1.26)history.pop();
    ribbons.forEach((mesh,i)=>{
      const last=history.length-1,attr=mesh.geometry.attributes.position;
      let path=0;
      for(let k=1;k<=last;k++)path+=history[k].pts[i].distanceTo(history[k-1].pts[i]);
      const speed=smooth((path-.22)/2.15);
      const strength=opacity*speed*(i<2 ? .94 : .66)*(.84+.16*u.flash.value);
      mesh.visible=last>1&&strength>.008;
      if(!mesh.visible)return;
      mesh.material.uniforms.strength.value=strength;
      for(let j=0;j<steps;j++){
        const f=j/(steps-1),k=f*last,l=Math.floor(k),a=history[l].pts[i],b=history[Math.min(l+1,last)].pts[i];
        const prev=history[Math.max(l-1,0)].pts[i],next=history[Math.min(l+2,last)].pts[i];
        const dx=(b.x-prev.x)*(1-k+l)+(next.x-a.x)*(k-l),dy=(b.y-prev.y)*(1-k+l)+(next.y-a.y)*(k-l);
        const w=(.115+.12*speed)*(.99-.82*f)/Math.max(.001,Math.hypot(dx,dy));
        const x=a.x+(b.x-a.x)*(k-l),y=a.y+(b.y-a.y)*(k-l),z=a.z+(b.z-a.z)*(k-l);
        attr.setXYZ(j,x-dy*w,y+dx*w,z);attr.setXYZ(j+steps,x+dy*w,y-dx*w,z);
      }
      attr.needsUpdate=true;
    });
  }


  return {rig,drawTrails,waterMirror,ties,memoryDust,silkMesh,root,actor,body,ghost,shell,orb,u,band,frame,railMat};
}
function loadCast(T,r,mobile){
    if(!r.loading && (!r.retry || performance.now()>r.retry)){
      r.loading=true;
      r.castReady=Promise.all([CAST_URL,'assets/'+rigData.name].map(url=>fetch(url).then(res=>{
        if(!res.ok)throw Error('weight '+res.status);
        return res.arrayBuffer();
      }))).then(([bytes,rigBytes])=>{
        if(bytes.byteLength!==247619||rigBytes.byteLength!==rigData.size)throw Error('weight asset length');
        r.cast=makeCast(T,r,bytes,mobile,rigBytes);
        r.cast.root.visible=false;
        if(window.__wakeHue3D)window.__wakeHue3D(1800);
      }).catch(err=>{r.retry=performance.now()+8000;r.loading=false;console.warn(err);});
    }
    return r.castReady;
}
function updateCast(T,r,s,camera,depth,half,dt,opacity,mobile){
  if(!r.cast){loadCast(T,r,mobile);return;}
  const {root,actor,body,ghost,orb,shell,u,band,frame,railMat}=r.cast;
  const audio=window.audioPlayer;
  const t=audio && window.__hueCurrentTrack && window.__hueCurrentTrack.num==='06'
    ? audio.currentTime : s.time;
  const go=(a,b)=>smooth((t-a)/(b-a)), span=(a,b,c,d)=>go(a,b)*(1-go(c,d));
  const glint=(x,len)=>span(x-.12,x,x+.04,x+len);
  const pos=Math.min(t*25,band.length/3-2),at=Math.floor(pos);
  function value(channel,i){
    const j=3*Math.max(0,at-i)+channel;
    return (band[j]+(pos-at)*(band[j+3]-band[j]))/255;
  }
  function transient(k){
    let peak=0;
    for(let i=0;i<7;i++)peak=Math.max(peak,value(k,i)*(1-i/7));
    return peak;
  }
  const hush=span(326,328,342,353);
  const low=transient(0)*(1-hush), mid=value(1,0)*(1-hush), high=transient(2)*(1-hush);
  // Integrate a soft stop, then restart in the instrumental pickup before the last line.
  const ramp=(a,b)=>{const k=clamp((t-a)/(b-a));return (b-a)*k*k*.5+Math.max(0,t-b);};
  const time=(t-ramp(326,330)+ramp(342,352))*(s.reduced ? .25 : 1);
  const gentle=s.reduced ? .32 : 1;
  const melody=registerAt(t)*(1-hush)*gentle, follow=registerAt(t-.62)*(1-hush)*gentle;
  // Each port de bras spans a phrase. Sound transients never operate the joints.
  const phrase=span(26,35,47,55)-span(80,86,91,101)+span(111,121,125,134)
    -span(162,170,176,185)+span(185,191,194,201)
    +span(203,210,213,218)-span(216,223,226,232)+span(231,239,242,249)
    -span(247,254,258,265)+span(263,268,269,274)
    -span(291,299,302,307)+span(305,312,316,326)+span(355,362,366,374);
  const dance=gentle*phrase, line=Math.abs(dance);
  const movement=t<219?[201,219,0]:t<235?[219,235,1]:t<255?[235,255,2]:t<281?[255,274,0]:[291,326,2];
  const live=balletAt(t,...movement,gentle);
  const inhale=gentle*(registerAt(t+.38)-registerAt(t-.55))*(1-hush);
  const prepare=gentle*(span(25,27.8,28,31)+span(79,81,82,85)+span(201,203,204,208)+span(218,220,221,225)+span(292,294,295,299));
  const arab=gentle*(span(81,87,89,96)-span(161,172,174,182)
    +span(202,211,215,221)-span(230,239,242,251)+span(247,255,259,268)
    -span(293,301,304,310)+span(307,314,318,326));
  const fade=go(0,7)*(1-go(380,387.9)),solo=document.body.classList.contains('hue-prism-only')?1:0;
  const portrait=camera.aspect<.94;
  r.blend=r.blend==null?solo:r.blend+(solo-r.blend)*(1-Math.exp(-dt*4.5));
  // Anchor the stage to the optical centre. Only the choreography moves laterally.
  const music=document.body.classList.contains('music-mode')?1:0;
  const disc=music && window.__mobileMusicView!=='pet'?1:0;
  const ease=1-Math.exp(-dt*4.5);
  r.music=r.music==null?music:r.music+(music-r.music)*ease;
  r.disc=r.disc==null?disc:r.disc+(disc-r.disc)*ease;
  root.visible=opacity>.001 && fade>0;
  root.position.copy(camera.position).addScaledVector(r.forward,depth*.88);
  root.quaternion.copy(camera.quaternion);
  const phone=window.__hueCinemaFX.portraitFrame();
  const albumLift=portrait ? .39-.13*r.music : .24+.073*r.disc;
  root.translateY(half*.88*(.053+.052*phone.solo+.184*phone.caption+(1-r.blend)*albumLift));
  const close=span(52,66,76,83)+span(271,279,294,301);
  const scale=Math.min(.072+.002*close,camera.aspect*(.127-.009*span(132,140,147,154)))*(1-(1-r.blend)*(portrait? .39+.16*r.music:.245+.16*r.disc));
  const closeUp=span(82,93,97,106)+span(156,169,172,181)+span(232,241,244,252);
  const lateral=span(79,91,95,103)-span(157,167,173,182)+span(229,239,245,256);
  root.translateY(half*.88*r.blend*.032*gentle*(1-go(361,377)));
  root.translateX(half*.88*r.blend*gentle*lateral*(portrait ? .009 : .044));
  const dolly=-.033*r.blend+.064*gentle*r.blend*closeUp+gentle*r.blend*(.119*span(22,36,48,60)+.103*span(118,133,146,157)+.12*span(269,280,287,299)-.036*span(299,309,319,328)+.098*span(333,349,354,366));
  root.translateX(half*.88*.025*gentle*r.blend*(span(129,136,137,144)-span(144,149,150,159)));
  root.scale.setScalar(half*.88*scale*(1+dolly)*(1-(.12+.1*Math.max(0,Math.min(1,(camera.aspect-.48)*12)))*phone.caption));
  const impact=span(69.66,70.08,70.19,71.48);
  const bow=delay=>.80*span(69.48+delay,70.63+delay,75.7+delay,82+delay)
    +.18*span(69.73+delay,70.64+delay,70.68+delay,72.58+delay)
    +.61*span(273+delay,278.5+delay,281+delay,287+delay);
  const weight=bow(0);
  const meet=span(135.4,143.16,144,150.42), part=go(143.16,149.8);
  const handoff=span(137,142,144,150), grasp=span(144.2,146.6,147.1,150.8);
  const freedom=go(365.83,374.1);
  const drift=span(280.1,287.9,293,299);
  const stage=span(132,140,147,154), rush=span(203,211,266,274), peak=span(296,300,322,328);
  const tide=span(83.08,89,96,103)+span(177.68,184,191,197);
  const echo=glint(103.06,1.84)+glint(105.58,3.8)+glint(197.46,2.3)+glint(200.34,2.8);
  const flare=glint(28.22,2.1)+glint(69.72,1.1)+glint(110.88,1.1)+glint(125.04,1.4)+glint(180.64,1.2)+glint(206.12,1.3)+glint(274.44,.8)+glint(276.49,.9)+glint(295.56,1.7)+glint(327.88,1.6)+glint(352.97,2)+glint(373.45,2.5);
  const loss=span(150.42,157.24,159,163), slip=go(286.55,295);
  const end=go(373.45,387);
  u.clock.value=time;
  u.wind.value=.48*rush+.8*peak;
  const cant=dance*(.79+.09*melody)+.16*live(4)+.055*inhale;
  u.highArm.value=cant+.47*span(283,286,287,294);
  u.backLeg.value=arab*(.93-.14*live(5));
  u.curve.value=.24*live(1)-.79*dance+.34*follow*(1-stage)+.24*span(280,284,289,294);
  u.wrist.value=.095*live(4)+.07*follow+.20*dance-.14*follow+.16*weight-.3*grasp-.17*freedom;
  u.gaze.value=.22*live(3)+.14*inhale+.34*dance-.25*span(129,134,137,141)+.15*span(145,150,154,159);
  u.grip.value=.37*span(57,62,70,77)+grasp+.36*span(342,348,353,359)-.24*line;
  u.breath.value= .46*inhale+.32*Math.sin(time*.79)+.37*melody+.46*span(208,210.22,211,215);
  u.load.value=weight;
  u.sink.value=bow(.24);
  u.kneel.value=bow(.47)+.36*prepare+.19*Math.max(0,live(5));
  u.offer.value=meet+.26*grasp+.36*span(148,151,153,161)+.48*span(216,224,229,234);
  u.curl.value= .13*prepare+.76*span(10,18,28,37)+.32*span(55,61,66,71)+.61*span(100,108,115,123)
    +.85*span(148,155,159,164)+.62*span(271,276,281,286)+.68*span(324,328,344,353);
  u.freedom.value=freedom+.38*line+.26*span(292,301,312,326);
  u.unfold.value=Math.min(1,.78*line+.46*span(282,287,289,297)+.22*span(294,301,310,326)+freedom);
  u.reach.value=span(54,62,68,70)+stage+.29*grasp+span(162,169,176,183);
  u.contact.value=span(142.85,143.16,143.38,144.32);
  // Mid-band phrase peaks measured in 06.mp3. Keep accents off the joints.
  const arcLight=glint(28.96,1.4)+glint(42.44,1.6)+glint(69.92,1.25)+glint(84.48,1.65)
    +glint(111.52,1.46)+glint(135.2,1.8)+glint(144.48,1.25)+glint(157.6,1.46)
    +glint(177.44,1.52)+glint(204.48,1.6)+glint(211.04,1.67)+glint(216.76,1.75)
    +glint(223.52,1.9)+glint(240.8,1.25)+glint(254.32,1.46)+glint(272.88,1.12)
    +glint(280.56,1.14)+glint(299.16,1.31)+glint(304.64,1.4)+glint(312.48,1.52)
    +glint(321.96,1.45)+glint(343.88,2.1)+glint(353.44,1.25)+glint(366.96,1.62)+glint(373.56,2.6);
  u.flash.value=gentle*(.44*flare+.31*arcLight+.058*low);
  u.shine.value=high+.5*low+.64*end;
  u.hit.value=low;
  u.water.value=-10+16.7*tide;
  u.missing.value=loss;
  const beam=span(27.8,28.22,33,38)+span(352,352.97,357,361);
  const silk=r.cast.silkMesh;
  const silkAlpha=clamp(beam+.55*tide+.84*rush+peak+.62*span(232,245,267,272)+.58*span(368,373,377,382));
  silk.visible=silkAlpha>.001;
  silk.material.uniforms.alpha.value=silkAlpha*opacity;
  silk.material.uniforms.shaft.value=beam>0?1:0;
  u.still.value=span(110,121,132,134);
  u.dissolve.value=clamp(1-go(10,35.44)+.21*echo+.33*span(116,123,127,135)+.24*span(246,265,267,273)+.54*span(314,321,322,327)+.44*span(320,328,342,360)+.08*span(342,347,348,352)+end);
  u.sand.value=.79*span(69.72,70.08,71.7,74)+span(121,124,130,132)+span(55,59,62,65)+span(89.38,91,96,102)+span(184.02,186,191,197);
  u.stream.value=clamp(.08+.31*span(342,349,352,360)+.78*span(0,5,20,33)+.63*tide+.78*rush+.9*peak+.55*span(234,248,272,279)+end);
  u.spray.value=low*.12+peak+.6*tide;
  u.arc.value=span(95,99,100,104)+span(190,194,196,199)+.73*peak;
  u.release.value=end;
  u.alpha.value=opacity*fade*.87;
  u.sizePx.value=mobile?3.9:2.65;
  const base=-.82+.27*Math.sin(time*.205)+.13*Math.cos(time*.12);
  const heading=base+.17*melody+.81*span(150,155,160,165)+.42*span(252,260,265,273)+.24*gentle*span(134,141,146,152)+.23*live(1);
  const facing=heading+(1.54-heading)*stage;
  actor.rotation.y=facing+(.04-facing)*freedom+.21*gentle*lateral;
  actor.rotation.z=(.13*dance-.047*Math.sin(time*.37)-.095*rush-.11*peak)*(1-stage)*(1-freedom);
  actor.rotation.x=.135*live(2)-.13*peak+.06*u.sink.value+.13*Math.abs(arab);
  actor.position.y=1.92*gentle*go(365.83,378)+.53*live(0)+.22*Math.sin(time*.69)+.28*follow-.96*u.kneel.value+.67*peak+.32*line;
  actor.position.x=-3.6*stage-1.15*drift+.29*dance-.34*arab;
  actor.scale.setScalar(1-.13*stage-.10*freedom-.10*drift-.15*line);
  r.cast.rig.play(t,actor,gentle,portrait,melody);
  // Compensate for the compositional scale of the dancer. Keep deliberate
  // airborne phrases aloft and let the finale leave the water completely.
  const grounded=gentle*u.capture06.value*(1-go(318,326))*(1-.48*peak);
  actor.position.y-=grounded*(8.8*(1-actor.scale.x)+.85);
  r.cast.drawTrails(t,camera,opacity*fade*gentle*(1-hush)*(1-u.dissolve.value));
  function show(obj,a){
    obj.visible=a>.002;
    obj.material.uniforms.alpha.value=a*opacity*fade;
  }
  show(body,1);
  show(orb,span(60,62.56,69.66,73));
  orb.position.set(0,5.03+u.reach.value*.48-weight*3.17,3.92+weight*.49);
  orb.scale.setScalar(.82+.043*melody);
  // A shared local origin keeps the disappearing hand and the grains registered.
  const hesitation=span(137.7,139.2,139.6,141.8);
  const partner=ghost.material.uniforms;
  partner.offer.value=span(135.94,143.16,143.65,149.9)-.21*hesitation+.26*grasp+.48*span(216,224,229,234);
  partner.wrist.value=u.wrist.value+.29*hesitation-.21*grasp;
  partner.gaze.value=u.gaze.value-.28*hesitation+.24*grasp;
  partner.curl.value=u.curl.value+.19*hesitation;
  partner.breath.value=u.breath.value-.22*stage*Math.sin(time*.82);
  partner.grip.value=u.grip.value+.38*hesitation;
  ghost.material.uniforms.dissolveFront.value=part;
  show(ghost,.69*stage*(1-go(148.1,150.42))+.59*echo+.24*span(215,217,224,230));
  ghost.rotation.y=Math.PI+.23*stage*(1-handoff);
  ghost.position.y=.36*stage*(1-handoff);
  ghost.position.set(1.68*(1-stage),ghost.position.y,3.8+stage*(8.6+.53*hesitation-3.67*meet+.34*grasp));
  const mirrorLevel=go(21,35.44)*(1-go(365.83,378))*(1-.68*u.dissolve.value)
    *(.64+.20*tide+.09*mid+.08*impact)*(.18+.82*r.blend);
  r.cast.waterMirror(t,opacity*fade,mirrorLevel,time,gentle);
  const mist=r.cast.memoryDust;
  mist.position.copy(ghost.position);mist.rotation.copy(ghost.rotation);
  mist.material.uniforms.dissolveFront.value=part;
  show(mist,.97*span(143.16,143.65,148.2,151));
  show(shell,span(279.93,281.13,290,293.41));
  shell.material.side=T.DoubleSide;
  shell.scale.setScalar(1.012+.025*drift);
  shell.position.set(1.34*drift,-4.75*slip,-3.06*drift);
  shell.rotation.x=-.22*drift-.35*slip;
  shell.rotation.y=-.55*drift-.29*slip;
  r.cast.ties.visible=t>281 && t<291;
  if(r.cast.ties.visible)r.cast.ties.children.forEach((mesh,i)=>{
    const breakAt=286.55+i*1.33, cut=go(breakAt,breakAt+.44);
    const attr=mesh.geometry.attributes.position;
    const attach=4.78-i*.56, sx=(i-1)*.72;
    const far=new T.Vector3(sx,attach,-.21).multiply(shell.scale).applyQuaternion(shell.quaternion).add(shell.position);
    mesh.material.uniforms.alpha.value=opacity*span(281.6,284,breakAt,breakAt+.43)*.81;
    for(let j=0;j<attr.count;j++){
      const f=(j%31)/30*(1-cut), bowing=Math.sin(f*Math.PI);
      attr.setXYZ(j,sx+(far.x-sx)*f,
        attach+(far.y-attach)*f-bowing*(.32+.2*i)+(j<31?1:-1)*(.067-.05*bowing),
        -.28+(far.z+.28)*f);
    }
    attr.needsUpdate=true;
    mesh.geometry.boundingSphere=null;
  });
  const open=go(365.83,373.45);
  frame.visible=t>41.44 && open<1;
  frame.rotation.y=-.28+.22*Math.sin(time*.18);
  frame.position.z=-3.5;
  railMat.uniforms.alpha.value=opacity*go(41.44,45)*(1-open)*(.27+.45*span(41.44,46,59,68)+.32*span(123,134,149,159)+.5*span(356,363,368,372)+.11*mid);
  frame.children.forEach((bar,i)=>{
    const side=i%2?1:-1;
    const leave=go(365.83+i*.82,370.8+i*.82);
    bar.position.set(i<2?side*(6.2+leave*12):0,i<2?0:side*(9.6+leave*7),side*leave*(i<2?4:7));
    bar.scale.set(i<2?19.2:12.5,.54,.68);
    bar.rotation.y=side*leave*1.4;bar.rotation.x=.65*leave;
  });
  const wall=r.wallMat.uniforms;
  wall.uTime.value=time;
  wall.uFlowPhase.value=time*.82+8*go(203,267)+5*go(299,328);
  wall.uHaloPhase.value=time*.76;
  wall.uGravity.value=clamp(weight+.22*low+.27*tide+.12*mid);
  wall.uPulse.value=low*.69+impact*.36;
  wall.uSpark.value=high;
  wall.uOpacity.value=opacity*(1-.59*hush)*(1-go(379,388));
}


  // 音訊時間軸段落（對應 06.lrc 歌詞）：時間、段落名、光環重力感、藍白風浪強度、風速推進、無框微光散開度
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
  function buildWeightWallMaterial(THREE) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      side: THREE.DoubleSide,
      uniforms: {
        uPrismOffsetY: { value: 0 },
        uAspect: { value: 1.6 },
        uTime: { value: 0 },
        uFlowPhase: { value: 0 },
        uHaloPhase: { value: 0 },
        uGravity: { value: 0.6 },
        uTide: { value: 0.4 },
        uWind: { value: 0.4 },
        uFrameless: { value: 0.2 },
        uPulse: { value: 0 },
        uSpark: { value: 0 },
        uWaveEnergy: { value: 0 },
        uWavePos: { value: 0 },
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
        uniform float uFlowPhase;
        uniform float uHaloPhase;
        uniform float uGravity;
        uniform float uTide;
        uniform float uWind;
        uniform float uFrameless;
        uniform float uPulse;
        uniform float uSpark;
        uniform float uWaveEnergy;
        uniform float uWavePos;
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

        // 3 層旋轉 FBM（絲綢風浪與潮汐紋理，極省 GPU、60fps 流暢）
        float silkFbm(vec2 p) {
          float v = 0.0;
          float a = 0.52;
          mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
          for (int i = 0; i < 3; i++) {
            v += a * vnoise(p);
            p = rot * p * 2.04 + vec2(2.7, 1.4);
            a *= 0.50;
          }
          return v;
        }

        // 單層順風飄散的閃爍銀色流沙（帶微細星芒十字閃光，一閃一閃發光！）
        // 回傳 vec2(metallicBase, sparkleFlash)
        vec2 sandLayer(vec2 wp, float gridScale, float speedMul, float densityCut, float flowPhase, float t) {
          vec2 sp = vec2(
            wp.x * gridScale - flowPhase * speedMul,
            (wp.y - wp.x * 0.14) * gridScale + sin(wp.x * 3.6 - flowPhase * 0.85) * 0.95
          );
          vec2 cell = floor(sp);
          vec2 f = fract(sp) - 0.5;
          float r1 = hash21(cell);
          if (r1 < densityCut) return vec2(0.0);
          vec2 jitter = vec2(hash21(cell + 19.3), hash21(cell + 47.1)) - 0.5;
          vec2 d = f - jitter * 0.64;

          // 每顆銀沙獨立的「一閃一閃」高反差閃爍節奏
          float speed = 3.2 + fract(r1 * 13.7) * 4.8;
          float wave = 0.5 + 0.5 * sin(t * speed + r1 * 57.0);
          float flash = pow(wave, 3.8); // 明顯一閃一閃發光峰值！

          // 銀沙微粒本體（略微隨風拉伸）
          vec2 dGrain = vec2(d.x * 0.68, d.y * 1.22);
          float dist = length(dGrain);
          float sz = mix(0.052, 0.098, fract(r1 * 17.3));
          float grain = smoothstep(sz, sz * 0.16, dist) * (0.35 + 0.65 * wave);

          // 閃光峰值時綻放細緻微距銀白星芒（半徑縮為原本三分之一，更精緻如細沙微閃）
          float starH = exp(-abs(d.y) * 78.0) * exp(-abs(d.x) * 19.5);
          float starV = exp(-abs(d.x) * 78.0) * exp(-abs(d.y) * 19.5);
          float coreGlow = exp(-dot(d, d) * 430.0);
          float sparkle = (starH + starV + coreGlow * 1.35) * flash;

          return vec2(grain, sparkle);
        }

        // 俐落風切絲帶：纖細清晰核心＋柔和氣流尾韻
        float windRibbon(vec2 uv, float baseY, float freq, float phaseMul, float amp, float coreW, float haloW, float flowPhase, float turb) {
          // 微微向右上吹拂的動態斜度
          float tilt = (uv.x - 0.5) * 0.16;
          float wave = sin(uv.x * freq - flowPhase * phaseMul) * amp
                     + cos(uv.x * (freq * 0.52) - flowPhase * (phaseMul * 0.68) + 1.3) * (amp * 0.45)
                     + (turb - 0.5) * 0.055;
          float dy = uv.y - (baseY + tilt + wave);
          // 沿 X 軸自然明暗斷續，像一陣陣吹過的風線而非死板長條
          float gustEnvelope = 0.42 + 0.58 * sin(uv.x * 2.6 - flowPhase * (phaseMul * 0.55) + baseY * 14.0);
          float core = exp(-pow(dy / coreW, 2.0));
          float halo = exp(-pow(dy / haloW, 2.0)) * 0.34;
          return (core * 0.92 + halo) * (0.45 + 0.85 * turb) * clamp(gustEnvelope, 0.18, 1.0);
        }

        void main() {
          // 1) CD 專輯底緣以上平滑淡出歸純白，保護歌詞與播放控制列
          float bottomFade = smoothstep(0.42, 0.62, vUv.y);
          if (bottomFade <= 0.001) {
            gl_FragColor = vec4(1.0, 1.0, 1.0, 0.0);
            return;
          }

          vec2 asp = vec2(uAspect, 1.0);
          // 重力光環中心：柔和懸浮於 CD 後上方，隨「重量」微微下沉與呼吸托起
          float weightSink = sin(uHaloPhase * 0.65) * 0.020 - uPulse * 0.024;
          vec2 haloCenter = vec2(
            0.50 + sin(uHaloPhase * 0.32) * 0.032,
            (uAspect < 1.0 ? 0.74 : 0.72) + weightSink
          );
          vec2 hp = (vUv - haloCenter) * asp;
          hp.y*=1.+.22*uGravity;
          hp.x+=.035*uWind*sin(hp.y*7.+uHaloPhase);
          float r = length(hp);

          // 2) 重力微彎力場：光環與迴響波輕微壓彎周圍的風線與流沙
          float echoRadius = 0.14 + uWavePos * (uAspect < 1.0 ? 0.54 : 0.82);
          float echoRing = exp(-pow((r - echoRadius) / (0.022 + 0.020 * uWavePos), 2.0)) * uWaveEnergy;
          float gravLens = exp(-r * r * 5.8) * (0.028 + 0.035 * uPulse) + echoRing * 0.032;
          vec2 warpedUv = vUv + vec2(0.,uGravity*.119*exp(-r*r*12.)) - (hp / max(r, 0.08)) * gravLens;

          // 3) 各向異性水平拉絲風場（橫向拉長、縱向收細，呈現俐落風吹絲縷質感！）
          vec2 wp = (warpedUv - vec2(0.5, 0.68)) * asp;
          vec2 windUv = vec2(wp.x * 1.15 - uFlowPhase * 1.35, wp.y * 5.4 + sin(wp.x * 2.2 - uFlowPhase * 0.7) * 0.35);
          float q1 = silkFbm(windUv);
          float q2 = silkFbm(windUv * 1.55 + vec2(q1 * 1.45 - uFlowPhase * 0.45, 0.6));

          // 5 道俐落錯落的藍白風浪線條（主風線纖細銳利 + 柔霧氣流陪襯）
          float beatAmp = 0.028 * uPulse + 0.024 * uWaveEnergy;
          float wSoft = mix(1.0, 2.2, uFrameless);
          float r1 = windRibbon(warpedUv, 0.64, 4.6, 1.35, 0.036 + beatAmp, 0.0085 * wSoft, 0.042 * wSoft, uFlowPhase, q2);
          float r2 = windRibbon(warpedUv, 0.71, 3.8, 1.12, 0.044 + beatAmp, 0.0110 * wSoft, 0.052 * wSoft, uFlowPhase + 1.2, q1);
          float r3 = windRibbon(warpedUv, 0.77, 5.4, 1.52, 0.032 + beatAmp, 0.0075 * wSoft, 0.036 * wSoft, uFlowPhase + 2.5, q2);
          float r4 = windRibbon(warpedUv, 0.83, 3.2, 0.96, 0.040 + beatAmp, 0.0100 * wSoft, 0.048 * wSoft, uFlowPhase + 3.8, q1);
          float r5 = windRibbon(warpedUv, 0.89, 4.8, 1.28, 0.028 + beatAmp, 0.0080 * wSoft, 0.038 * wSoft, uFlowPhase + 5.1, q2);

          float ribbonSharp = clamp(
            (r1 * 0.88 + r2 * 0.95 + r3 * 0.82 + r4 * 0.78 + r5 * 0.70) * (0.58 + 0.48 * uTide + 0.38 * uPulse),
            0.0, 1.35
          );
          // 細緻風絲微紋（讓風帶之間有空氣流動的微弱斜向氣絲）
          float airStreaks = smoothstep(0.56, 0.88, q2) * 0.24 * (0.45 + 0.55 * uWind + 0.35 * uPulse);
          float silkField = clamp(ribbonSharp + airStreaks, 0.0, 1.45);

          // 4) 俐落銀藍重力光環與同心迴響波（纖細光環＋柔暈，不搶走風線清晰度）
          float haloR = (uAspect < 1.0 ? 0.20 : 0.25) + 0.032 * uPulse + 0.04 * uFrameless;
          float ringCore = exp(-pow((r - haloR) / mix(0.012, 0.085, uFrameless), 2.0)) * (0.42 + 0.38 * uGravity + 0.36 * uPulse);
          float ringSoft = exp(-pow((r - haloR) / mix(0.042, 0.140, uFrameless), 2.0)) * (0.18 + 0.20 * uGravity);
          float ripple=sin(86.*r-uHaloPhase*5.+hp.y*6.)*.5+.5;
          float haloRing = ringCore + ringSoft + uGravity*.45*pow(ripple,7.)*exp(-abs(r-haloR)*11.);
          float innerGlow = exp(-r * r / (0.055 + 0.08 * uFrameless)) * (0.14 + 0.24 * uFrameless + 0.18 * uPulse);
          float echoVis = echoRing * (0.58 + 0.42 * uGravity);

          // 5) 三層大量飄散的純銀色微光流沙（帶一閃一閃星芒閃光！）
          vec2 sandNear = sandLayer(wp, 17.0, 4.2, 0.54, uFlowPhase, uTime);
          vec2 sandMid  = sandLayer(wp + vec2(0.37, 0.19), 26.0, 3.1, 0.50, uFlowPhase, uTime * 1.15);
          vec2 sandFar  = sandLayer(wp + vec2(0.71, 0.43), 38.0, 2.2, 0.54, uFlowPhase, uTime * 0.85);

          float sandGrain = clamp(sandNear.x * 0.95 + sandMid.x * 0.78 + sandFar.x * 0.60, 0.0, 1.35);
          float sandFlash = clamp(sandNear.y * 1.15 + sandMid.y * 0.92 + sandFar.y * 0.68, 0.0, 1.60);

          float sandEnv = 0.52 + 0.48 * clamp(silkField, 0.0, 1.0);
          float grainVis = sandGrain * sandEnv * (0.37 + 0.32 * uSpark + 0.20 * uPulse + 0.22 * uFrameless);
          float flashVis = sandFlash * (0.37 + 0.72 * uSpark + 0.34 * uPulse + 0.26 * uFrameless);

          // 6) 色彩合成：極淡冷霧藍底襯托「純白俐落風帶」＋「B 藍重力光環」＋「一閃一閃純銀流沙」
          vec3 mistBg      = mix(vec3(.88,.93,.99),vec3(.65,.79,.96),.54*uWind+.37*uGravity); // 冷藍薄霧襯托白色風帶
          vec3 haloBlue    = vec3(0.35, 0.52, 0.82); // B 藍重力光環與迴響波
          vec3 pureWhite   = vec3(1.00, 1.00, 1.00); // 純白風帶
          vec3 silverMetal = vec3(0.56, 0.58, 0.62); // 純銀色流沙金屬本體（零藍偏）
          vec3 silverGlint = vec3(1.00, 1.00, 1.00); // 一閃一閃亮銀白星芒

          // 先鋪極淡薄霧＋B 藍重力光環
          vec3 col = mistBg;
          float veil=exp(-abs(wp.y+.26*sin(wp.x*2.45-uHaloPhase*.32)+.14)*11.);
          col=mix(col,vec3(.57,.75,.94),veil*(.16+.36*uWind));
          col+=.14*exp(-abs(wp.y+.31*sin(wp.x*1.9-uHaloPhase*.33)+.17)*28.);
          float a = 0.36;

          float haloMix = clamp(haloRing * 0.17 + innerGlow * 0.16 + echoVis * 0.34, 0.0, 0.52);
          col = mix(col, haloBlue, haloMix);
          a = clamp(a + haloMix * 0.35, 0.0, 0.62);

          // 疊上純白俐落風帶（白色絲帶在淡藍霧與光環上自然透亮發光！）
          float whiteWind = clamp(silkField * 0.78, 0.0, 0.94);
          col = mix(col, pureWhite, whiteWind);
          a = clamp(a + whiteWind * 0.28, 0.0, 0.76);

          // 偶發珍珠母貝虹彩折光（約每 14 秒在重力迴響波與風切絲帶上短暫流過七彩再恢復純白冷藍）
          float rbGate = smoothstep(0.70, 0.94, sin(uTime * 0.44 + 0.8));
          vec3 pearlRainbow = 0.64 + 0.36 * cos(vUv.x * 5.6 + r * 6.5 - uFlowPhase * 1.4 + vec3(0.0, 2.094, 4.188));
          float rbMask = clamp((r2 * 0.65 + r3 * 0.55 + echoVis * 0.85 + haloRing * 0.35) * rbGate, 0.0, 0.72);
          vec3 pearlEdge = mix(vec3(0.85, 0.91, 0.97), pearlRainbow, 0.47);
          col = mix(col, pearlEdge, rbMask * 0.58);
          a = clamp(a + rbMask * 0.20, 0.0, 0.84);

          // 疊上純銀色流沙金屬顆粒（清楚的銀灰微粒質感）
          float gMix = clamp(grainVis * 0.72, 0.0, 0.78);
          col = mix(col, silverMetal, gMix);
          a = clamp(a + gMix * 0.32, 0.0, 0.86);

          // 最後疊上一閃一閃的亮銀白星芒高光（真正發光閃爍！）
          float fMix = clamp(flashVis * 0.92, 0.0, 0.98);
          col = mix(col, silverGlint, fMix);
          a = clamp(a + fMix * 0.38, 0.0, 0.95);

          gl_FragColor = vec4(col, a * bottomFade * uOpacity);
        }
      `,
    });
  }

  // ---------------------------------------------------------------------------
  // 2. 場景整合
  // ---------------------------------------------------------------------------
  let rig = null;

  window.__hueFXFactories['06']=function(T,scene,mobile,renderer,prelink,camera){
    const r=ensureRig(T,scene,mobile);
    if(r.cast)prelink(scene,camera,[r.cast.root]);
    else return loadCast(T,r,mobile).then(()=>{if(r.cast)prelink(scene,camera,[r.cast.root]);});
  };

  function ensureRig(THREE, scene) {
    if (rig && rig.scene === scene) return rig;

    const wallMat = buildWeightWallMaterial(THREE);
    const wallMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), wallMat);
    wallMesh.name = 'hue-weight-wall';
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
      flowPhase: 0,
      haloPhase: 0,
      smoothPulse: 0,
      smoothSpark: 0,
      smoothWave: 0,
    };
    return rig;
  }

  // ---------------------------------------------------------------------------
  // 3. 2D 畫布極淡冷白微光基底（CD 底緣以上提早平滑歸純白 #ffffff）
  // ---------------------------------------------------------------------------
  window.__drawHueWeight = function (ctx, width, height, time, liveBass, reduced) {
    latest = cueState(time, liveBass, reduced);
    const s = latest;

    ctx.save();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const cx = width * 0.50;
    const cy = height * 0.24;
    const rad = Math.max(width, height) * 0.94;
    const g = ctx.createRadialGradient(cx, cy, rad * 0.04, cx, cy, rad);
    g.addColorStop(0, s.frameless > 0.6 ? '#f5f9ff' : '#f4f7fc');
    g.addColorStop(0.55, '#f7f9fc');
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
  window.__syncHueWeightScene = function (THREE, scene, camera, floor, active, opacity, mobile) {
    if (!active || opacity <= 0.002) {
      if (rig) {
        rig.wallMesh.visible = false;
        if(rig.cast)rig.cast.root.visible=false;
        rig.lastMs = 0;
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

    // 快攻（~55ms）慢收（~320ms）音訊包絡：平時溫柔流動，72 BPM 節奏落下時沉穩彈性呼應
    const atk = 1 - Math.exp(-dt / 0.055);
    const rel = 1 - Math.exp(-dt / 0.32);
    r.smoothPulse += (s.pulse - r.smoothPulse) * (s.pulse > r.smoothPulse ? atk : rel);
    r.smoothSpark += (s.spark - r.smoothSpark) * (s.spark > r.smoothSpark ? atk : rel);
    r.smoothWave += (s.waveEnergy - r.smoothWave) * (s.waveEnergy > r.smoothWave ? atk : rel);

    // 秒數劇情：3:23「我是一陣風 不停下就不會散」風勢拖尾加速；5:52「一幅畫 沒了框 多閃亮」無框珍珠母貝彩虹全面浮現！
    const windRush = smooth((s.time - 203.0) / 3.0) * (1 - smooth((s.time - 270.0) / 4.0));
    const framelessGlow = smooth((s.time - 352.0) / 3.5);

    // 單調遞增累積相位：藍白風浪與銀藍流沙永遠平順順風吹拂、絕不跳格或倒退
    const motionScale = s.reduced ? 0.32 : 1.0;
    r.flowPhase += dt * (0.62 + 0.65 * s.wind + 0.85 * windRush + 0.68 * r.smoothPulse + 0.32 * r.smoothWave) * motionScale;
    r.haloPhase += dt * (0.68 + 0.42 * r.smoothPulse + 0.55 * framelessGlow) * motionScale;

    const wu = r.wallMat.uniforms;
    wu.uPrismOffsetY.value = 0;
    wu.uAspect.value = camera.aspect;
    wu.uTime.value = s.reduced ? s.time * 0.32 : s.time;
    wu.uFlowPhase.value = r.flowPhase;
    wu.uHaloPhase.value = r.haloPhase;
    wu.uGravity.value = s.gravity * (1 - 0.35 * framelessGlow);
    wu.uTide.value = s.tide;
    wu.uWind.value = clamp(s.wind + 0.45 * windRush);
    wu.uFrameless.value = clamp(Math.max(s.frameless, framelessGlow));
    wu.uPulse.value = r.smoothPulse;
    wu.uSpark.value = r.smoothSpark;
    wu.uWaveEnergy.value = r.smoothWave;
    wu.uWavePos.value = s.wavePos;
    wu.uOpacity.value = opacity;

    r.wallMesh.visible = true;
    updateCast(THREE,r,s,camera,wallDepth,wallHalfH,dt,opacity,mobile);
  };
})();
