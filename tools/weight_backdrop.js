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

