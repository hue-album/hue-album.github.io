// Album reflections, transport and outgoing lyrics share the player's clock.
(function(){
  'use strict';
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const audio=document.getElementById('audioPlayer') || window.audioPlayer;
  const fill=document.getElementById('playerProgressFill'), rail=fill.parentElement;
  const body=document.body.classList;
  let song=0,last=0,lastTime=-1,low=0,air=0,base=0,accent=0,hit=-10,drawn=0;
  const tint=['','#bc5064','#9373bd','#ad783b','#328995','#ce4336','#6477a0','#46788e','#798c99','#665596'];
  const clamp=x=>Math.max(0,Math.min(1,x));
  const fxOn=()=>body.contains('hue-prism-active') && !motion.matches &&
    window.__hueScreensaver && !window.__hueScreensaver.isFxOff();
  const sceneMap={value:null},light={value:new Float32Array(4)},size={value:new Float32Array(2)};
  // Inputs come from the actual animation clocks. Ignore an outgoing scene during a dissolve.
  const event={time:-1,a:0,b:0,c:0};
  // 10 ms deltas from the nine album masters. Lowest bits encode band and intensity.
  const masters=["0TTW01M501K401M6015W020E01IC01M5017O01YL01L001LA01JB00UC01LW00R000SL00UK01K500RP00TP015X00SM01730152015W00TP016S020E00RX00SL00SK00TP00RP017P017202AS00TP015100SU00RP00TI00SS015W00WC016S00RW017W01IC00TG00TO015100TQ00RP017Y00RP00TG00UN00RP015201MT015100SL00TQ00ST017000RP00SK0150014S00JX01J801N1015000RP017Z01XG015A00PO00X101N301K401M601J801NY01J801M600U400QS01L901L101KE01J901N201K401LA019800DG01LA015W00QS018U01J801M600SU00RO01LA01K507WC0HCS001Y00SK00SS00TG01K4017P0170005800NA01YC01IC00TH00RX016U00UF00D800F8019G00RP00RO00SJ00RO017X015W01K4017O00E400DH01L8016S00TI00RO00UD00RP00GS00RP00TP015000TI017Y00RY00RQ00TG00N0007H00QS02EL02QT017200SK015000SK00SS020C015W00RP018T01K400SM00SU01XP017X00TO00PX00TI00SU00SL015X00RQ00V9015100TI00TP015X00RZ00TH016600SM00PO00Y401XG018S015W020D01VO017Y00FW015X01M401YD017W01K301M501K501L901K3004C00RO00Q401YC0165017O01ZH01XH00TH01GC006B01ZI01XH016S00UJ02CK00SU00RO0165017X00TG07VG02ED017O01450884000S019G034F00SK01LY017O00RO00TG017X004C011G016U03AC00PX00QS019800CK016T01640151016S00UM00SL01LX00R30159000S020D00RP016R00RO00UC015X006401FW0170017P00ST00SU00PX00UC00TP00CC00G3015X00SL00V800P1015X00SU018L015100UJ00SL00R901N001YD00RP00UD00P2017O016T00TH00TO00QS00SL018L00SL00RX016R00P0017X01MT00QU00UJ00QS01NP00RY00TG01K400UL00SM015W017X01K400RO00ST016S00QT00TH00SM015X00SL014401AC016T00SK01C500PX011H016U01OS00SL00RO00FW068S07KS069B014301J8016S00F000FH00TH00SS015W019H00TP01FG003R00RP00TO015X019I00SV00R100QS00V900TP00GS00RO00RO00SK01K500TG00QT01L000UC015900UC00IK01U7017P00TO017X01IL00GS00BP00UK015X015X00ST00SS00SM00SK00RY002K00PW018K017100RW00TH0138016502HX00UC00P101N001YC017201K501LA01ID01N200SJ00SM01LA01XG019R00PV00RP01NX01WM016600ST", "1IJ801JB016T01L101K601Z9014401L201J90205014401K501K502050138018L015A0171016501LX01L101HH0205014401L101IE01AD01WL01K501K501Z9015001K501L101EK007H02PY02CU01K502CM02BW01L101JI017P01XQ01YE02DG01OC00A401L202AU02EL01WM02BP03Z9015A015Y020D01WM01710152017P014600D800UD02QT01XO01XH018T016S01XO01K501KC015X020D01XH0164017O015X016T00V000AS01IK016T01YL01Z900D801LY02B001K502RO01WT02050165015Y01K5015O00EK0NTO0LB000ME01JA01WL018L02O401K40211015001JA01LX01ZA02DG02B1015X004C014401IE02CU01K5006402JQ01K502110150015X01XH017P01J901YE01YL00BG01B801HQ015101LX01YD01L301J901L201VP01L1016T01LW01L101JB01YD016U01K401KD01XG017001L201XG01L001450205016V01J801L201J901KE01K501LX01K4016S01YC014402120150016U01K5022S010L01J901XI0211016T01L101IE01ZA01JH01ZH014D01LX015101LX01ID0205015101LX01J9016U01K401Z901IE01Z901JH017O01JA01DO00JP01M5035801LX01HO034D020504B101K501IL033H00U400SL01L8034C01Z90159032K01LY01L9034D01WL018T033H00E4018L01JI016T01XR01L202DI02B101K602DJ02B301WL020702BY00SC016S01AL014501XQ01MK00BP017Z015X01XQ01YD02CL01YN01WL01ZA02CU00NW01B8016701K401ME01L301K601HH01LX01K501L201J901M701K5014S00G601J901K601J801LZ01J901LZ01XG016U01XG017X01HG01MV01J901L002AS016S00L800MC016T01ZA029001Z90211015W01K501YL01K501IK017P01YL01DO007A01JI015W01L1016T00U400QT01XJ01L101Z9015X016U02BX01J902DH02BG0031029Y01XI01MT02AT015Z01J901L201VO017P01YC017O01L101L201K701J901LX03HH010L01PI01K701K501IE01YC01LX01J9017Q01JA01LB01K501L001J8015W02DG017Y01K50OXY02PX02P2017Q015Y01JH03460365030N01NP01K6012D020601M501YL016402BP01L101XH01YE01M5016T01J901XH01LA015X01ID016T01MT01ZA01XQ01J9015X016U01WL016U01LX01L2014D01LY01WM02ED015102BP01L1016U01Z9015W015101YD015X02EC01L101J901L101K501J9015X01YD01K5015901J9016T02CM01L0015X016T01YD015201L0017P015X015X016T01WS01WL017R00HO02AT01L102QT01WM01J901ZA02DH02CU013W00HX01JG015X01XP01K5007W02JQ01K501Z9015W01L201K501YF01KC015W01K500F000RW04P302CN02ED014501XI01K501K5016T017001JA01L9016T01YK01L1015102SK012C016T01M6016T01HH018L01JA01ID017W017101JA01L9015X02BO02CL018L01MS011G01XH0145016T021X018U01K5015X01HH01L2015X01L9017101K6017Q01ZA01510151016501HH0150016T016T02260170015A01VP01NP01IM01ZB01YD01YE015W015X017Q01KD", "1VTO0FH80FJ00FJ00FP80FFG0CZQ01GN01TO005P01FQ02GD010M02EE02G501HG01FP00ZP00ZG00JQ02F901ET01HH02G600ZO01FP01ID00ZO01GM01GM001O02BQ01GL01GK02H2010K01ET01L101F000YS01A4007902DJ01ZG010J02H202G5013900UD01YB01ET02IT01GL00X002YU00ZO01FQ01HH01FP010L01GL02G401GL01GL00XX01IE00ZP00XW00YS00ZW00YS01J901C602H201IE01ES02H000ZO01FO00XX01HG01GM01GM02H301GL00YT010L01HI01J901E7010J00XY01HI0VNR01BW00OC04UD02YZ03V101XJ01CS00NF02XW00X8010N02YZ02W3010R01WM01EK00LO03VW00ZR02Y403DX02H001DO05GM02WB01GS010M01HI00ZV00ZP00PO009X00YZ01XJ010M02F9001O01GM02XZ00XY02G6018C00AT02W700ZQ00X701FP004C01GL00Y401YF00YU02FA0198009200YZ01YF00ZR02FA003G01FR02XZ00XZ00YZ01GL01HH00Y3010M00YU00ZP00OS01AD00YS00YS00X8011I01HH00XY02G701GL00F001K601GL00Y3011I02G600ZO01EU01YK00YU010M00VW00ME02FA01GL00ZO02XY010K01FO01FP00YS01HI01FQ004C02BR01ID01FR02HX00YS01ET01GK012D01ET018C009102FA01ID010K01D800RW00SL02DJ010K00YR00ZQ00YK0FKS0FNG001007T007S4000S07T107T1000S020601WL03XG01XG01YD01Z701WC001001Z8010L00YT00ZN00Z100YT00ZP02X000X101XQ020700ZP00JG00GC01L201DX00Y3010N00ZO00ZO02KL01AC01C4018K01AD007W00RW01PI01AE00X8011H00YS020501TW00W3023P00ZP01H8023P01CZ00X7010M00YS00ZO00Y401MT01C401AC00VF01NO00CC00NG01YE010M00Y4021103V101MZ011H011H", "0QCL01C401AL01NP012C01YM01NO01C401OJ01AN010T01NO02N802O701BI010J01N001NW010T01C400XX01PG01BJ00ZO01NY01NX00ZZ01C401BH010U01N002OD01NX00Z001C501NR010K01BH01NV00ZX01OT00Z101D100YS010U0219029001CZ01N101BG01BG01D101CE02AT01AD01OV01BG01DA02NJ02AU01B901QK028401OK01D901XH01OM01PR02LP010R039806DG01B801BG02OD010S01N302OD01B800VW00HA02NG00ZN01NY01B801BG02OC01OK00ZW01B000BW011J010S01NP039G020E02ML07YM02NQ01BH01CE01B801AK02Q401KS003X00ZY01C500XX030S02NG00ZO01NX01C4018S00ZX01QK01C300IK00UL01N100Z101C401CD01C401CE01NO00ZW01N101M4021Y01D0001O01YB01NO01Z700ZX02ML02P801XG01D0020D02MK00ZX0070016R010K01LH011I00XV011P02ML02P902NH02MK01Z80205006400V801MR01AM01D001AK01C301AK00ZO00NW013O01C401CC018M01D901C401BJ01C400KC00UK01AD021H01ZG01B801BH02NH00ZY010J039P01YJ01L801PQ01NW011Q01RH00Z101B901BJ01C301AN010K01NZ01OU00ZX01AC011G00Z2020F01NP010U01M500ZY01C401CE01B801D901MS00Z201PP00ZZ000S01C501BI018U09AK01ER01CF02ML00ZP01N301BF01BH00ZO01OU00GS00XG010T01AD01OV01BG01NQ00ZP01DA02ML00ZP00QK00ZP01AN01CD01AB02OC05BG05AK02N702N801CE019G01CD02OD01N0007W00SL01C300ZP01NN01E500Y401NX01OS010S01B7018S00Z201OU012J01N101PO007001FP021801C301BH010J01MZ01NX00Z201DA01CD01C600JG00RW02AT031Q03BA01B901C501C301BA01ZG02OC01B800XW00BG00RO01MC012D01YN02NH02NH02AR012E020D02LN01AC00F000Z301B801CE01D001AL01C4019P01DV00BG010U01D101BG01B901BH01C4011F00ZP007001RI01DV01AK02NG01C501CB03BH02O40284011N01BI01B801CC01NW010S00ZO01N201OS00Y501ER01AL01NX010U01NO00ZZ00ZO01N201D001AL02NH02OC00ZO01NW00ZY01OS010K00YR01CD01BJ01BH01BG01CD020C00YS01OS00ZO01OT00ZO01NZ00YR01NY010K00XV01F1018U01E401CE01AL0219010J01AD01NO00ZP010L01ZI02NI01C300YS00ZY01N101B8010T01NZ021O0ACC0A700AZG07V101D100XO00FF01B701WZ023101CZ00YS011G01D0007W012C00YS01PF01WT010T01N001C600HO00VG02N802BO01Z701OL01AB01D001YL01CD01D000ZW01CC01LX01CE01OL00Y401QL00ZY01C4019O01D101BI01OK00Y601PP00ZY01D001XQ00XV00ZX01PP010V01D001BJ01N100Z101OM010T01OT00Z101B801BH01NX01CC", "0QLJ01E4010K01B802CK01OL01B901OL01BG011G01B901OK01CB010J01C401NO01C600E400ZP01C701C701C701C701C601C601BA01C600SC00LI01BB01D301C701C601C601C701OL02BN01BF010K01AC02DG01ES01MS01OL014S008401C501C701C601C701C701C601C601C600HO00VB01C601C701D201BB01D201BB01C701D1010J01QC0290018J01S4021001LW01NO01D7012C01B802BN01ES014S00GZ01NO01DX01D001C4019H01DX01C5010K01NO02CL01C502BP01D001MS000S01MT01DV01C601DA01FO01AB00ZO00YT023R0130019G01AC02BO01OK01AC01MT02F901AC02F801A4001001NN01AC010J01PF01C301PG022K009W019F01D1010L01T2029W01C501C5018J02SJ00KC00SL012C01E301J801OK018K01OL02G4013W005F01QD02DH019F01C5013801OK017O01OK01D700OS00DG01B801AD011I01QD01B802EC01KZ00X0021Y02DH01C302CK01C401PF01OL01AJ0138019G02CK01D101MT01OK01C6000S01C501EU01C501C401C501C5019G01D201C600QK00O501B901C401B901ER01B901XQ01CK01Z8027W007801B801MR02EB01B801OK01DX00OS00MC01E501C601C501BA01DY01B901C701B901D301C501D001BB01D101MS010K01BP01OJ00XX0270007801D001OJ02DG019F01NO01DW01CZ02O501D001B802O502CL01AC01PF020401A400DG010K020501D1021200YS012D01YD021202CK01C402BO01NP019G01OK02ED01D202CL01B901LW01PG02DG01C402BO01C401NO01AC013901C502CK00ZO010L0204029W0LB800KC00KK00XX03DW010K00ZP020B00PO00N900ZO00ZP03DW00ZN00ZP022301B800AK00PW010K03D000ZO00ZO020B018C003P010J00YT03ET020401ZG01D000M400QS02P101C501B701C501C5017G005G01C301DV01B701B801D001CZ01AM01C300BG00G401B901B7020401B901C501C6015O008401D001BF01C4019I01HG01AK05CD01NO012C010J01M300X001MV01RW00PV01D001LW02DI01B901OM021V01MS01NO01CB00RG00AS019F01B8010K01QD01D001NO022K00AS01NW00ZP010K01PH019G01PG021Y02BN010J014S00W401NO00ZO01C501CZ01IC01TW02BN01D0011G01AB01CS00BO01B7019H014401NO01C302DH014S00JP01B801C5010K01OK01D000YS01BA0211021G01D001LW01D000ZP01D001MS01AC01OK02F801AC01QC01Z801MS00QS00X001C3014301AD00YS01DV01B801NN01OL01NN01PG012C01MT00YR011H01OL", "1XP80HUK0EU40IAK0FBW0IL80HJW0EXO0I8S03GN024R01K401K6045J02ME004C01J9021Y04QS01L2031I023V01L100JG013A020604RQ01L2044N02ME00HO01530207033W01MU01L2045H02JQ034601MV0ST804MC08CL049O043Q08WS00IT079H09GK01Y405B809ET038C0551047A047902MB00PO00VA046D045I0346007W03GJ01K5035103NN01L2046D02MB00E4016U022S023P045G049W020401L2003G017O02DJ022Z01MU01JA045I02ME003G01HH021304RP01K7033A03PI00FW015Y022V04O501LY045I02IK004M01J9023R03DO01DX01L2031I01KS003N021X01IF01J901IF03UU01K5032E01P801ZA01K6023P023P02NA01K5037G010N02JR01L001K702NA02ME01JB042K007B02IT01L2022U024M02LI01K6033901LY01JA02UD02BQ03QE01LX045H02KM01K4032F03PH01L1030K01MT025G021102LI03R901JA047A02JO033901JA03TX021W02LG02P101JA01IE02ME03S501J901J901L001L0023Q021X02NB03NO031H024L023P01J801C400M4029Z01MT053W001101LZ027A032F01MK01JB03OM01MT044M02KM01J701B0008602NA053W00N8024L01L304NW002T01ID03PI01K6034301OL01H8011J02LH01K703QE01IE046E00OS01ZA022T022T01K702ME023P02OS00YU02P2031H02LI02ME024M03NQ02KL023Q02ME03MT024M02KL01L301K501R901OK01T21Q0S0H980EJG0IU4", "05IE01D701EV01F00211023P015V01K602TI01E40212022U014401MU01D801EU01HO023Q021Y015W00W6022Z01EU01FW021Y0211013801PH00VW01XO08AS02QU01F0022U023P015001MT00XO00FG09R901D701EU01E4021Y021X016S01L100PO0024021Z03IE021X013801NP00OS00Q401DZ01E301ET01EZ01DX01DX01A4003R02RP02RP02DG012C01Z0004M01E401DY02SL02F8034500KC00WC01DX02H000YT01QD013801DO00P101E401EV02QT00QS01PH034501E3022S02SL01TW00W5023O00RO02PW02QT00R001D102QT00QT01UR00X0021V00QS01R800YS020501IK013801OL021X01BG02MK00X101E401DY01E5022U015X01MS01EU022301DY01E501ET01CC00RO01C5021Z01E301FR01F001U400X901C500X101UU01FX01EV01E401D9015900Y501PG01RB00VW01ZH01T001K501VP01N001ET00JG01JO00R1013G00QT01HG01Z901L801FP00IK00VH023O013J01L2019G00WZ01CC00NW00RQ01F001D001E501DX02QT01F101C5027802QS01ES023X023O01B800QS01D7023P01MS010K026C01B80138012D022T022T01B900R802RO012C012D021X01DX012C010L011H02G400ZN011H024K02CJ01T901DX01DW011G014502QT01NO013901L001UT011G012D023P01OL012D012C01MD0G1A01DX01VP00X801500258006E01E401DY02RO00QT01TX00XW01ZG00FW010S01EU03HH01TW00X0022T00IK00XA023O01TV00XX02QS02BG00G6024N022S01C601SD02N000HW02RQ00QS01PF011H01QC012C019800SN02SL02RO01E501DX01DX00N000RO01ES01DW03HG01SZ00X000N0024M023Q012D01QM05JA01E4023P01TW00XY022S01EU014C00XY02SL014C00XW01D801ES01DX024M021X011O01IC00X1022S01CD01HH00ZO011H01OU01EU01E500R001R9011J", "04HZ015W015001500152015X015001500145015W0151015X01450151016U014501520150015101510151015X015Y015001450150015X0151015X01OT015W01PF0150015001510151014Z029V015X0150015101500146016T015X01450152015101500151016S01PH014401PG015Y01PI016T014601QE01450ZC3014D013901460150015X015W0153015W016U015101520145015201510152016S01460151015Z01440153015X0146015X015301500146015W0152015W015Z015101450150015100KC00MD015Y015201510151015X015101510152015Y015Y00OS00F9015X0151015X014500KC00LH015Y01520151005800ZP015Y0145015Y015101520152015Y02L800RR0151016T01500139015X015W01500144015W0150015W01440118005H0144016T0138015W00KC00LG015W0151015W00F000PW015X014501510150015X015W0145015O02AV015A015001660151015Y0146015Y015W014D008S00Y6015Y0150014F015V015Y0138015100BG00UD01660151016701500151013800M400LP0152015X01500145016T0151014Z013W015W0152015W015A01500151015W00XO008F015X01530151015B0138016T0137013W003P0145016U013P015Y017P0139015W013W002R0150013A015W015V015W0290013801500138015W01530150015A015X015Y0151015Y015001520150014C015X0159015X0152015W01520150015Y01500152016S013A016T01PH014Z02PO004L015Y0150015V01500144016S0151015001510151016S00WS008401500150015V013800M400JO016R0143015000JG00N9012C0159097R00WS0099028E017N01590144015W014Z014E015X015A015W014D00HO00N7016T0150014D00HO00PY015B0143015A00M400KM0146015V015B0151015W029G015W01450150016600F000QS015X016S012C015V014D015W015W01500159015W016500D800RO015101640146015000HO00OF01500152015V00GS00P101440146015X0151015W015X014Z016R012F010C004R016T029W012J016S014C016S0118004S015X01520150014F0144017O01430124003X016S014C015H015Y01500150015000IK00O4014601440150015X015W016T0137015W007W00X0014D017P0158015W01500144013000310158019G012D012K015W015V0144014S00240150015W015002AT0150014Z00M400JN01430157016S01PQ015701OK015W0150015101440158015W016R01440152015W016301500137015W017N012C01590150016U0144015201500146016R029902AS01PH01OS029O099809I4084C002Z03WU01RG015H016U01I4005N016T013F017001QD0299015W00GS00PX01PN015801QC0291015W00KC00LG02V9014B02UD0151000S01QL01PN0144016T01OR0144011800RO01PO015901PH014Z015W015W00HO00O501OS01440164015X01OM017O008S00X001NW015V014C015X01PH00YK00SK01PH014D0153015202BO", "1GPY01TW01VO012B0151014401GL01450138012D014401HH014501380138014401HH01450139013A02KL01460145012C014401HH01450139012D02MD0144013901US01GL01T101US00CC015301TX013901GC001X01GN01HI01HH01GM01GN01ID01GM01FQ01HJ01HI01GL01FP00IK010N01HI01FP01BW006D01HI01GL01GM01GK01HJ01HI01GL01HH01GL01GL013A01TX00QK00RQ01HH01GS01HH0198009001GL01FW01HH01HG01HI01GJ01FQ01HP01HI01GL01GL00NW00UD01GN01HG01FQ01H8001Y01GM01FQ01HH01HI01HH01J701EU00T800N901HH01GL028401GJ01TW01US0138014601TX01VQ028401T101TX02JO013A01NG00KL028501T0015V01GL01FO01UT0139026L0144013901HI01HH01HI01FO01430138014401FO02910145012C01HH0152012C014501TW01UT013901US01T10151013801US01T1014401440151010K01ID01440138013A02KL0151012C01440138014502JO014600F0012E01IE01GM01GL002K01FP01GL01GK01HH01GM01HI01FQ01ID01GN01HI01FQ01A4008701HI01GM01GL018C009X01ID01FQ01FV01HH01IC01ET02YT01GL01TY014501GL00QK00RO01GN01GS01HH01K401ET01GK01FO00NW00W401ET028703NP01HG016K00AT01IE01FP02W501K301ET02X100NW00VG01GL00ZV01YD013701UU00PO00RV01GL029001SZ02KK01HI01TX013901GL01UT013901HI03D0011I01HH00BG02O401S502LH01HI01T101TY01GR0152013901HI01HH01FP01GL014401H800EE01GM01T201VP012D01HH01GL01UT005800YU0147013902LG0138014601T001VP008S00VB014701T201UT0139014601T201VP00NW00G6014701TY01TY0145013A01GK0144013901HF01FR01GS01IE0B0J0A9X013901TW014500WZ00X20139015101TX01T10146014601TY01UT0139013901TX023N01YD014501HH01390139014501GT00ZP01YE01GK013A01DX015X013A014301J901GK00YK00JP01DW029W01TW01TW028601TW01TY01GS01440145026E028401DX01HH001O03B801FQ01XH012C01HG01GK0146027F027901GM01HI01FP014502LI00KC01AD014M013801GL01HH007W01MT01GT014400F000RW012E013A014501FP01IC00IK00YU01380144014400L800HY015H01SZ01UU01CS00HX013801US019F004C00UC01NO00X201F901WK007W01ME028Z"];
  let timelineId=0,notes,bodyPulse=0,detail=0,phrase=0;
  function follow(id,t){
    if(timelineId!==id){
      const code=masters[id-1]||'';
      notes=new Uint32Array(code.length/4);
      let at=0;
      for(let i=0;i<notes.length;i++){
        const item=parseInt(code.slice(i*4,i*4+4),36);
        at+=item>>>5; notes[i]=at*32+(item&31);
      }
      timelineId=id;
    }
    // Binary search also handles mid-song entry and backward seeks.
    let lo=0,hi=notes.length;
    const now=t*100+1;
    while(lo<hi){
      const i=(lo+hi)>>>1;
      if((notes[i]>>>5)<=now)lo=i+1;else hi=i;
    }
    bodyPulse=detail=phrase=0;
    for(let i=lo-1;i>=0;i--){
      const note=notes[i],age=now-(note>>>5);
      if(age>110)break;
      const band=(note>>>3)&3,a=(note&7)/7;
      if(band===3)phrase=Math.max(phrase,Math.sin(Math.PI*age/110));
      else if(band===2)detail=Math.max(detail,a*Math.exp(-age/11));
      else bodyPulse=Math.max(bodyPulse,a*Math.exp(-age/(band?22:15)));
    }
  }
  function lightLevel(id){
    return id===song && audio && !audio.paused && !audio.muted && audio.volume>0 ?
      tail*clamp(.55*accent+.26*detail+.19*phrase):0;
  }
  let mid=0,drive=0,spring=0,velocity=0,amplitude=0,tail=1;
  let lastBeat=-1,lastStrike=-1,drop=.5,brightness=0,peakTime=-10;
  function cue(id,t,a,b,c){
    if(id!==song||!Number.isFinite(t+a+b+c))return;
    event.time=t;event.a=a;event.b=b;event.c=c;
  }
  function railVisible(){return song===9&&!strip.hidden;}
  const shine={value:new Float32Array(4)};
  const glint=`
    if(hueCue.w>0.001){
      float song=hueCue.x,t=hueCue.y,k=hueCue.z;
      vec3 eye=normalize(vViewPosition);
      vec3 ray=reflect(-eye,normal);
      float edge=1.-clamp(abs(dot(eye,normal)),0.,1.);
      vec2 p=gl_FragCoord.xy*huePixel;
      vec2 q=vec2(1.-p.x,p.y)*.66+.17+ray.xy*.27;
      vec4 env=texture2D(hueSky,clamp(q,vec2(.005),vec2(.995)));
      vec3 reflected=env.rgb+vec3(1.-env.a);
      float x=q.x+.25*q.y,y=q.y;
      float phase=6.2831853;
      float hot=0.;
      vec3 hue=vec3(1.);
      if(song==1.){
        float scan=x-.6-.68*sin(t*1.9+.35*hueMusic.x);
        hot=exp(-140.*scan*scan);
        hue=.53+.47*cos(scan*27.+vec3(0.,2.1,4.2));
      }else if(song==2.){
        vec2 cell=vec2(q.x*14.,(y+.12*t)*7.);
        cell.y+=sin(floor(cell.x)*74.);
        float rim=length(fract(cell)-.5)-.164;
        hot=exp(-970.*rim*rim)*(.3+.7*fract(cell.y));
        hue=vec3(.66,.72,1.);
      }else if(song==3.){
        float facet=sin(28.*x+3.*t)*sin(15.*y-t);
        hot=pow(abs(facet),10.)*(1.+k);
        hue=vec3(1.,.88,.68);
      }else if(song==4.){
        float caustic=sin(23.*y+t*2.+sin(16.*x-t))+cos(17.*x+t+sin(20.*y));
        hot=exp(-49.*caustic*caustic);
        hue=vec3(.32,.85,1.);
      }else if(song==5.){
        // Refracted cool and warm faces come from the actual orbit render.
        reflected=mix(reflected,reflected*reflected,.48);
        float cut=x-.88*y-.24-.34*sin(t*.82);
        hot=exp(-230.*cut*cut)+.38*exp(-3.*y)*(.6+.4*sin(31.*x-t*4.));
        hue=mix(vec3(1.,.22,.09),vec3(1.),smoothstep(217.8,218.1,t)*(1.-smoothstep(218.15,218.8,t)));
      }else if(song==6.){
        float arc=y-.5+.3*sin(t*.91)-.48*(x-.6)*(x-.6);
        hot=exp(-72.*arc*arc);
        hue=vec3(.55,.76,1.);
      }else if(song==7.){
        float trail=fract(x*.9+t*.52+.13*sin(phase*y));
        hot=exp(-185.*(trail-.5)*(trail-.5));
        hue=.62+.38*cos(trail*30.+vec3(0.,2.1,4.2));
      }else if(song==8.){
        hot=exp(-180.*pow(abs(y-.42-.08*sin(11.*x-t)),2.))*k;
        hue=vec3(.56,.93,.93);
      }else{
        float arc=length((q-vec2(.52,.68))*vec2(.92,1.6))-.31-.07*sin(t*1.4);
        hot=exp(-440.*arc*arc);
        hue=mix(vec3(.45,.66,1.),vec3(1.,.65,.34),smoothstep(.35,.75,x));
      }
      // Split only grazing highlights, leaving the printing legible.
      float fresnel=edge*edge*(.35+.65*edge);
      float gain=hueCue.w*(.23+.77*k)*(.54+1.16*fresnel);
      float sweep=dot(ray.xy,vec2(.82,.57))-.48*sin(hueMusic.z+t*.51);
      float flash=exp(-920.*sweep*sweep)*hueMusic.x;
      #ifdef HUE_CASE
        flash*=.25+1.5*fresnel;
      #else
        flash*=.48;
      #endif
      hot*=.68+.32*hueMusic.y;
      gain*=.66+.34*hueMusic.w;
      vec3 tint=clamp(reflected,0.,1.);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,tint,min(.36,gain*(.135+.19*edge+(song==5. ? .18:0.))));
      gl_FragColor.rgb+=gain*(hot*hue*(.36+.38*edge)+flash*vec3(.65,.68,.72));
      #ifdef HUE_CASE
        gl_FragColor.a+=gain*(.105*hot+.09*flash)*(1.-gl_FragColor.a);
      #endif
    }`;
  function install(){
    const list=window.__hueReflectors;
    if(!list)return;
    list.forEach((m,i)=>{
      if(m.userData.hueSceneLight)return;
      m.userData.hueSceneLight=true;
      const original=m.onBeforeCompile;
      m.onBeforeCompile=function(shader,renderer){
        original.call(this,shader,renderer);
        Object.assign(shader.uniforms,{hueMusic:shine,hueSky:sceneMap,hueCue:light,huePixel:size});
        shader.fragmentShader=(i<4?'#define HUE_CASE\n':'')+
          'uniform vec4 hueMusic;uniform sampler2D hueSky;uniform vec4 hueCue;uniform vec2 huePixel;\n'+
          shader.fragmentShader.replace('#include <tonemapping_fragment>',glint+'\n#include <tonemapping_fragment>');
      };
      m.needsUpdate=true;
    });
  }
  function bind(tex,buffer,id,t,amount,angle){
    if(motion.matches)return;
    sceneMap.value=tex;
    size.value[0]=1/buffer.x;size.value[1]=1/buffer.y;
    const v=light.value,m=shine.value;
    m[0]=brightness;m[1]=mid;m[2]=angle||0;m[3]=drive;
    v[0]=id;v[1]=t;v[2]=song===id?accent:0;v[3]=amount*tail*(body.contains('music-mode') && window.__mobileMusicView==='pet' ? .32:1);
  }
  function unbind(){sceneMap.value=null;light.value[3]=0;}
  const css=document.createElement('style');
  css.textContent=`
  #musicModeBottomBar .spotify-progress-track.hue-score,
  #musicModeBottomBar .hue-score #playerProgressFill{background:transparent!important}
  #musicModeBottomBar .hue-score #playerProgressFill::before{opacity:0}
  #hueScoreRail{position:absolute;top:50%;left:0;transform:translateY(-50%);pointer-events:none;width:100%;height:20px}
  #playerLyricsScroll .ig-lyric-line[data-spent]:not(.active){visibility:hidden!important}
  `;
  document.head.appendChild(css);
  const strip=document.createElement('canvas');
  strip.id='hueScoreRail';strip.hidden=true;strip.setAttribute('aria-hidden','true');
  rail.insertBefore(strip,fill);
  const pen=strip.getContext('2d');
  let width=0;
  function resize(){width=rail.getBoundingClientRect().width;}
  if(window.ResizeObserver)new ResizeObserver(resize).observe(rail);
  window.addEventListener('resize',resize);
  function off(){
    if(strip.hidden)return;
    strip.hidden=true;rail.classList.remove('hue-score');
  }
  function paint(t,live){
    if(!width)resize();
    if(!pen||width<1)return off();
    const dpr=Math.min(3,window.devicePixelRatio||1);
    const w=Math.ceil(width*dpr);
    if(strip.width!==w||strip.height!==Math.ceil(20*dpr)){
      strip.width=w;strip.height=Math.ceil(20*dpr);
    }
    if(strip.hidden){strip.hidden=false;rail.classList.add('hue-score');}
    const end=clamp(parseFloat(fill.style.width||'0')/100);
    const a=t-(song===3?peakTime:hit);
    const strike=t-lastStrike;
    const A=live?event.a:0,B=live?event.b:0,C=live?event.c:0;
    const seek=rail.classList.contains('is-seeking');
    const power=amplitude*tail*(.44+.56*drive);
    const projection=innerWidth/width;
    const blackA=.5+(A-.5)*projection,blackB=.5+(B-.5)*projection;
    const merge=song===9 ? t-(t<110?76.34:t<200?153.52:222.53) : -1;
    const beat=accent, PI=Math.PI;
    const bell=x=>Math.exp(-x*x);
    const scan=(t*.37)%1.4-.2;
    const swell=live&&song===6?B:.5;
    const chain=song===7&&live&&C>=0?Math.exp(-5*C)*Math.sin(25*C):0;
    function y(x){
      const border=Math.min(1,x*14,(1-x)*14,Math.abs(x-end)*width/13);
      let dy=0;
      if(song===2)dy=(2+2*B)*bell((x-drop)/.056);
      if(song===4){
        const d=Math.abs(x-.6);
        dy=(1+beat*2.6)*Math.sin(19*x-3.5*t+.58*Math.sin(8*x+t))
          +1.45*spring*Math.sin(11*x-7*t)+5*bell((d-strike*.99)/.085)*Math.exp(-1.5*Math.max(0,strike));
      }
      if(song===5)dy=live?bell((C-.04)/.15)*6*Math.tanh((x-.5)*66)-3*A*bell((x-.5)/.15):0;
      if(song===6)dy=(2.6+4*(1-swell)+2.1*spring)*Math.sin(x*PI)+2*bell((Math.abs(x-.5)-strike*.81)/.1);
      if(song===7)dy=(2.9+3*B)*Math.sin(40*x-15*strike)*bell((x-.82+strike*1.35)/.205)+chain*7*Math.sin(PI*x);
      if(song===8){
        const p=(x-.06-.99*a)*width;
        const ecg=3*bell((p+7)/3)-10*bell(p/2.7)+5*bell((p-6)/3);
        dy=Math.min(1,beat*2.7)*A*ecg-9*B*bell((x-.5)*55);
      }
      if(song===9&&live){
        const bend=bell((x-blackA)/.19)+bell((x-blackB)/.19);
        dy=-(4.6+beat*2.6)*Math.min(1.15,bend)+
          (merge>=0&&merge<1?5*bell((Math.abs(x-.5)-merge*.77)/.075)*(1-merge):0);
      }
      return 10+Math.max(-8,Math.min(8,dy*power))*border;
    }
    pen.setTransform(dpr,0,0,dpr,0,0);pen.clearRect(0,0,width+1,20);
    pen.lineCap='round';pen.lineJoin='round';pen.lineWidth=2.5;
    function line(start,finish,color){
      if(finish<=start)return;
      pen.beginPath();pen.moveTo(start*width,y(start));
      for(let x=start*width+2;x<finish*width;x+=2)pen.lineTo(x,y(x/width));
      pen.lineTo(finish*width,y(finish));pen.strokeStyle=color;pen.stroke();
    }
    line(end,1,'rgba(15,23,42,.22)');
    line(0,end,'#172036');
    pen.globalAlpha=.23+beat*.2;line(0,end,tint[song]);pen.globalAlpha=1;
    if(!seek && (song<=3||song===5||song===7)){
      const x=song===2?drop:song===7 ? .84-1.35*strike:song===3 ? .94-1.12*a:song===1&&C?B:scan;
      const span=song===1 ? .128:song===3 ? .035:.065;
      const g=pen.createLinearGradient((x-span)*width,0,(x+span)*width,0);
      g.addColorStop(0,'transparent');g.addColorStop(1,'transparent');
      if(song===1)['#ec6874','#f2bb55','#54cfb4','#7694f9','#aa74d6'].forEach((c,i)=>g.addColorStop(.18+i*.16,c));
      else{g.addColorStop(.32,tint[song]);g.addColorStop(.5,'#fff');g.addColorStop(.68,tint[song]);}
      pen.globalAlpha=power*(.41+.58*beat);
      line(Math.max(0,x-span),Math.min(1,x+span),g);
      if(song===1&&C){
        for(const shift of [-.17,.17]){
          const z=x+shift;
          pen.globalAlpha=power*brightness*.82;
          line(Math.max(0,z-.032),Math.min(1,z+.032),shift<0?'#61c7df':'#e98087');
        }
      }
      if(song===3&&B>.04){
        for(let i=1;i<=4;i++){
          const z=.5+.47*Math.sin(t*(.72+i*.13)+i*7);
          pen.globalAlpha=power*brightness*(.75+.25*Math.cos(t*6+i));
          line(z-.007,z+.007,i%2?'#d69b56':'#fff');
        }
      }
      pen.globalAlpha=1;
    }
  }
  // Keep scroll geometry, hit targets and line wrapping intact.
  const spent=new Set(),running=new Set();
  const fragments=new Set(),pool=[];
  function recycle(el){if(!fragments.delete(el))return;el.remove();if(el.tagName==='I'&&pool.length<10)pool.push(el);}
  function fragment(el,keyframes,ms){
    fragments.add(el);
    const run=el.animate(keyframes,{duration:ms,easing:'cubic-bezier(.2,.56,.33,1)'});
    run.onfinish=()=>recycle(el);
  }
  function scatter(row,id){
    if(id!==4&&id!==5&&id!==3)return;
    const r=row.getBoundingClientRect();
    if(!r.width||!r.height)return;
    const add=(el)=>{
      el.setAttribute('aria-hidden','true');
      el.style.cssText='position:fixed;pointer-events:none;z-index:49;margin:0;user-select:none;';
      document.body.appendChild(el);
    };
    if(id===5){
      const part=row.cloneNode(true),style=getComputedStyle(row);
      part.removeAttribute('id');part.className='';add(part);
      for(const key of ['fontFamily','fontSize','fontWeight','lineHeight','letterSpacing','textAlign','padding','whiteSpace','wordBreak','color'])part.style[key]=style[key];
      Object.assign(part.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',
        clipPath:'polygon(0 94%,100% 30%,100% 100%,0 100%)'});
      fragment(part,[{opacity:.6},{opacity:0,transform:'translate(13px,10px)',filter:'blur(2px)'}],470);
      return;
    }
    const start=getComputedStyle(row).textAlign==='center' ? .5:.24;
    for(let i=0;i<5;i++){
      const dot=pool.pop()||document.createElement('i'),sz=id===3?3:3+(i*3)%5;
      add(dot);
      Object.assign(dot.style,{left:r.left+r.width*start+(i-2)*Math.min(34,r.width*.09)+'px',
        top:r.top+r.height*(.33+.28*(i%2))+'px',width:sz+'px',height:sz+'px',
        borderRadius:id===4?'50%':'1px',border:id===4?'1px solid rgba(42,132,156,.56)':'none',
        background:id===4?'radial-gradient(circle at 28% 23%,white,transparent 54%)':'#f4c484',
        boxShadow:id===3?'0 0 5px #f4b161':'inset 0 -1px 1px #a3d6e1'});
      fragment(dot,[{opacity:0,transform:'scale(.4)'},{opacity:.78,offset:.22},
        {opacity:0,transform:'translate('+(i-2)*4+'px,-'+(id===3?10:23+i*4)+'px) rotate(45deg) scale(.7)'}],(id===3?380:650)+60*i);
    }
  }
  function clearInk(){
    for(const node of fragments){for(const a of node.getAnimations())a.cancel();recycle(node);}
    fragments.clear();
    for(const a of running)a.cancel();
    running.clear();
    for(const row of spent)row.removeAttribute('data-spent');
    spent.clear();
  }
  let lastLine=-1;
  function leave(scroll,previous,next,forced){
    const row=scroll.children[previous],a=window.audioPlayer;
    if(next<previous || next>previous+1){clearInk();return;}
    if(!row||!row.animate||!song||song===9||next!==previous+1||forced||
        !fxOn()||!a||a.paused||a.seeking||
        song!==Number(window.__hueCurrentTrack.num)||body.contains('hue-visual-only')||
        !(body.contains('music-mode')||body.contains('hue-captions-set')))return;
    const t=a.currentTime;
    if(t-lastLine<.12)return;
    lastLine=t;scatter(row,song);
    const distance=9+accent*7;
    const end=['','translateX(12px)','translateY(6px)','translateY(-5px)',
      'translateY(-'+distance+'px) scale(.95)','translate(-8px,5px) skewX(-9deg)',
      'translateY('+distance+'px)','translateX(-'+distance+'px)','translateY(2px)'][song];
    const middleFrame=[
      {},{textShadow:'-4px 0 #df6787, 4px 0 #4dbeda'},
      {filter:'blur(2.8px)',color:'#977aa9'},
      {textShadow:'0 0 5px #ffe0a1',color:'#ab8755'},
      {color:'#478aab',transform:'translate(3px,-5px)'},
      {clipPath:'polygon(0 0,100% 0,100% 30%,0 94%)',color:'#bf5154'},
      {transform:'translateY(2px)',filter:'blur(.7px)'},
      {textShadow:'6px 0 #7fbdcc,10px 0 #caa1ba'},
      {clipPath:'inset(40% 0 36%)'}
    ][song];
    const k=[{opacity:.68,transform:'translate(0,0)',filter:'blur(.3px)'},Object.assign({offset:song===6 ? .5:.35,opacity:.47},middleFrame),
      {opacity:0,transform:end,filter:song===2?'blur(5px)':'blur(1.4px)'}];
    if(song===8){k[0].clipPath='inset(0 0 0%)';k[2].clipPath='inset(49% 0 49%)';}
    if(song===5){k[0].clipPath=middleFrame.clipPath;k[2].clipPath='polygon(0 0,100% 0,100% 0,0 0)';}
    const times=window.__hueCurrentTrack.lyricTimes;
    const remaining=times&&times[next+1]?Math.max(180,780*(times[next+1]-t-.15)):1800;
    const duration=Math.min(remaining,[0,800,1400,900,1300,700,1500,800,1000][song]*(1.08-.15*mid));
    if(song!==5&&song!==8){
      // A feathered trailing edge erases the end of the old line first.
      for(const frame of k){
        frame.webkitMaskImage='linear-gradient(90deg,black 38%,transparent 62%)';
        frame.webkitMaskSize='280% 100%';
      }
      k[0].webkitMaskPosition='0% 0%';k[1].webkitMaskPosition='20% 0%';k[2].webkitMaskPosition='100% 0%';
    }
    const anim=row.animate(k,{duration,easing:song===6?'ease-in':'cubic-bezier(.26,.04,.31,1)'});
    running.add(anim);
    anim.onfinish=()=>{
      if(running.delete(anim)&&row.isConnected&&!row.classList.contains('active')){
        row.setAttribute('data-spent','');spent.add(row);
      }
    };
  }
  function reset(){
    clearInk();off();lastLine=-1;hit=peakTime=lastStrike=-10;lastBeat=-1;
    low=base=air=mid=accent=velocity=spring=amplitude=brightness=drive=0;tail=1;event.time=-1;bodyPulse=detail=phrase=0;lastTime=-1;
  }
  function tick(now,bass,bins){
    const a=window.audioPlayer,id=Number((window.__hueCurrentTrack||{}).num);
    if(!a||!id||!fxOn()||document.hidden){
      if(song){reset();song=0;}return;
    }
    const t=a.currentTime;
    if(song!==id||a.seeking){reset();song=id;}
    lastTime=t;
    if(a.paused||a.ended||a.seeking){off();return;}
    if(now-last<26)return;
    const dt=Math.min(.15,(now-last)/1000);last=now;
    // The existing 128-point FFT has coarse bands. The authored scene
    // cues supply precise instrumental attacks and physical contacts.
    const live=Math.abs(event.time-t)<.42;
    const A=live?event.a:0,B=live?event.b:0,C=live?event.c:0;
    let l=bass,m=bass,h=bass;
    if(bins&&bins.length>=32){
      l=m=h=0;
      for(let i=0;i<2;i++)l+=bins[i]/510;
      for(let i=2;i<10;i++)m+=bins[i]/2040;
      for(let i=10;i<32;i++)h+=bins[i]/5610;
    }
    const quiet=a.muted||a.volume===0;
    const dt2=Math.min(.05,dt);
    const ease=(v,tau)=>1-Math.exp(-v/tau);
    const previous=low,treble=air;
    low+=(l-low)*ease(dt,.052);
    mid+=(m-mid)*ease(dt,.09);
    air+=(h-air)*ease(dt,.042);
    const energy=low*.69+mid*.24+air*.07;
    base+=(energy-base)*ease(dt,.53);
    const onset=clamp((energy-base)*3.7+Math.max(0,low-previous)*2.3);
    const focus=window.__hueCinemaFX.scoreFocus(String(id),t);
    const progress=t/Math.max(1,a.duration||300);
    const end=Number.isFinite(a.duration)?clamp((a.duration-t)/7):1;
    tail=end*end*(3-2*end);
    const target=clamp(.22+.21*progress+.26*base+.39*focus);
    drive+=(target-drive)*ease(dt,target>drive ? .24:.86);
    follow(id,t);
    const response=clamp(energy*7);
    const score=response*(bodyPulse*.72+detail*.19);
    let attack=Math.max(onset*.83,score);
    if(song===1||song===3||song===5)attack=Math.max(onset*.69,score,clamp(A));
    if(song===2)attack*=1-.7*C;
    if(song===4&&live&&C>0&&C>lastStrike){lastStrike=C;velocity+=6;attack=1;}
    if((song===6||song===7)&&live&&A>lastStrike&&A>0&&A<=t+.08){
      lastStrike=A;velocity+=song===6?9:3*B;
    }
    if(song===7&&live&&C>=0&&C<.65)attack=Math.max(attack,Math.exp(-4*C));
    if(song===4&&live)attack=Math.max(attack,A,B*.7);
    if(song===8)attack=live?Math.max(attack*A,B,C):0;
    if(attack>.3&&lastBeat<.3&&t-hit>.22){
      hit=t;velocity+=attack*7;
    }
    lastBeat=attack;
    if(song===8&&B>.25)hit=t-.46;
    if(attack>.24&&t-peakTime>.3)peakTime=t;
    // Damped oscillator, bounded substeps even after a slow frame.
    for(let left=dt2;left>0;left-=.012){
      const step=Math.min(left,.012);
      velocity+=(-105*spring-11*velocity)*step;
      spring+=velocity*step;
    }
    if(quiet){accent=brightness=0;off();return;}
    brightness=Math.max(brightness*Math.exp(-dt/.18),clamp(air*1.24+response*(detail*.47+phrase*.18)+Math.max(0,air-treble)*7+attack*.48));
    accent=Math.max(accent*Math.exp(-dt/.29),clamp((.45*energy+.95*attack+.23*brightness)*(.56+.62*drive)));
    if(body.contains('hue-idle-ui')){off();return;}
    const pull=rail.classList.contains('is-seeking');
    amplitude+=((pull?0:1)-amplitude)*ease(dt,pull ? .032:.21);
    drop=.5+.36*Math.sin(t*.92+.22*mid);
    if(now-drawn>=32){paint(t,live);drawn=now;}
  }
  new MutationObserver(()=>{
    if(!fxOn()){if(song)reset();song=0;}
    else if(body.contains('hue-visual-only'))clearInk();
    if(body.contains('hue-idle-ui'))off();
  }).observe(document.body,{attributes:true,attributeFilter:['class']});
  if(audio){
    audio.addEventListener('seeking',reset);
    audio.addEventListener('pause',off);
    audio.addEventListener('emptied',reset);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
  window.__hueResponse={install,bind,unbind,lightLevel,tick,leave,cue,railVisible};
  install();
})();

