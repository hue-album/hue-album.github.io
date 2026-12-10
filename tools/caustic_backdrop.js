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
    return response * (reduced ? .39 : 1);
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
    return {exit, landing: outgoing && outgoing[1] < 0
      ? move(exit, outgoing, -exit[1] / outgoing[1]) : null};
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
        const lit = .94 * bell(across / spread);
        const scatter = .32 * bell(across / (spread * 2.18));
        const texture = .90 + .06 * Math.cos(across * 8 + along * 2.8);
        const i = (y * canvas.width + x) * 4;
        const daylight = 255 - 19 * scatter / (lit + scatter);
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
        image.data[i + 1] = 255 - 9 * feather;
        image.data[i + 2] = 255 - 12 * feather;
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
    const scale = Math.min(1, 440 / width, 380 / height);
    const layerWidth = Math.max(1, Math.round(width * scale));
    const layerHeight = Math.max(1, Math.ceil(height * .67 * scale));
    if (layer.width !== layerWidth || layer.height !== layerHeight) {
      layer.width = layerWidth;
      layer.height = layerHeight;
    }
    const span = Math.min(width, height * .84);
    const motion = state.reduced ? 0 : Math.sin(time * .36) * .035 + Math.sin(time * .17 + .75) * .043;
    const presence = .57 + .31 * state.body + .12 * state.pulse;
    const glow = (.46 + .39 * state.body + .26 * state.pulse) * (1 - state.eclipse * .62);
    const clouds = state.clouds;

    sky.setTransform(scale, 0, 0, scale, 0, 0);
    sky.clearRect(0, 0, layerWidth / scale, layerHeight / scale);
    // Mirror the shallow legacy shafts so the surrounding cloud light also originates left of the glass.
    sky.save();
    sky.translate(width, 0);
    sky.scale(-1, 1);
    for (const cloud of clouds) {
      sky.save();
      sky.translate(width * cloud.x, height * cloud.y);
      sky.rotate(-.23);
      sky.globalAlpha = cloud.density * (.19 + state.mist * .09);
      sky.drawImage(bank, -width * cloud.radius * 1.14, -height * .069, width * cloud.radius * 2.28, height * .18);
      sky.restore();
    }

    const rays = width < height ? cloudPortraitRays : cloudLandscapeRays;
    for (const [index, [entry, slope, reach, breadth, strength, threshold, fan, depth]] of rays.entries()) {
      const phase = time * .31 - index * .78;
      const source = entry + motion + Math.sin(phase) * .096 + state.notes * .063;
      const clarity = cloudClarity(clouds, source);
      const angle = Math.max(Math.PI - .38, Math.min(Math.PI - .13,
        Math.atan2(height * slope * .68, -width) + motion * .39 + fan * .019));
      const origin = Math.max(span * .32, depth > 0 ? width * (1.035 - source) / -Math.cos(angle) : 0);
      const length = Math.hypot(width, height * slope * .68) * reach *
        (.53 + .24 * state.body + .10 * state.pulse) + origin;
      const thickness = span * breadth * (.78 + .31 * state.body + .18 * state.pulse);
      sky.save();
      sky.translate(width * source - Math.cos(angle) * origin, height * depth - Math.sin(angle) * origin);
      sky.rotate(angle);
      sky.globalAlpha = clamp(strength * soften((presence - threshold) / .38) * clarity * glow * .96);
      sky.drawImage(shaft, 0, -thickness / 2, length, thickness);
      sky.restore();
    }

    // Brief shafts from the old cloud-edge pattern appear and recede as gaps pass across the frame.
    if (!state.reduced) {
      for (const [index, cloud] of clouds.entries()) {
        const source = cloud.x + cloud.radius * (index === 1 ? -.69 : .69);
        const inside = soften((source - .30) / .28) * (1 - soften((source - 1.02) / .26));
        const brightness = cloud.density * inside * cloudClarity(clouds, source) * glow * .60;
        if (brightness < .015) continue;
        const angle = Math.PI - .19 - index * .055 + motion * .26;
        const offset = span * .19;
        const thickness = span * (.23 + state.pulse * .065);
        sky.save();
        sky.translate(width * source - Math.cos(angle) * offset, height * .19 - Math.sin(angle) * offset);
        sky.rotate(angle);
        sky.globalAlpha = brightness;
        sky.drawImage(shaft, 0, -thickness / 2, width * .79 + offset, thickness);
        sky.restore();
      }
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
    line(ctx, source, entry, `rgba(97,119,150,${power * .11})`, unit * .030);
    line(ctx, source, entry, glow, Math.max(1, unit * .016));
  }

  function spectrumRays(entry, pitch, azimuth, spread, pulse, body) {
    const aperture = .17 + spread * .054 + pulse * .13;
    const direction = normalize([1, pitch - .044, azimuth - aperture * .40]);
    const reach = Math.min(.97, .79 + body * .12 + pulse * .12);
    return spectrum.map(([index]) => {
      const {exit, landing} = tracePrism(entry, direction, index);
      return {exit, end: landing && exit.map((value, axis) => mix(value, landing[axis], reach))};
    });
  }

  function reflectedLights(state, portrait) {
    // Start on the right refracting face, at two different depths.
    const colorY = .71;
    const whiteY = .88;
    return {
      colorStart: [prismHalfWidth - faceSlope * colorY + .022, colorY, .13],
      colorEnd: [portrait ? 1.30 : 1.63, .67 + state.echo * .035, -.12],
      whiteStart: [prismHalfWidth - faceSlope * whiteY + .022, whiteY, -.05],
      whiteEnd: [portrait ? 1.14 : 1.48, 1.22 + state.white * .095, -.26]
    };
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
    const illumination = clamp(mix(.36 + .52 * cloudGap, .98, Math.max(wakeGap * .64, refrainGap)) *
      (1 - eclipse * .64 * (1 - refrainGap)) + darkGlints * .19);
    const power = clamp((.06 + opening * .18 + level * .085 + bass * .115 + body * .14 +
      pulse * .65 + returnLight * .29 + returnAccent * .25 + finale * .125) *
      intro * (1 - eclipse * .88) * (1 - coda * .98));
    return {seconds, cue, spread, mist, notes, eclipse, pulse, body, mid, edge, clouds, illumination,
      echo, white, finale, power, returnLight, reduced};
  }

  function opticsAt(state, portrait) {
    const {notes, pulse, returnLight, finale} = state;
    const entryHeight = .67 + notes * .04;
    const entry = [-prismHalfWidth + faceSlope * entryHeight, entryHeight, -.14];
    const pitch = (portrait ? .163 : .206) + notes * .033 + state.body * .025 +
      pulse * .102 + returnLight * .034 + finale * (.018 + state.mid * .025);
    const azimuth = .16 + notes * .053;
    return {entry, pitch, azimuth, incoming: normalize([1, pitch, azimuth])};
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
    const cosine = Math.cos(yaw);
    const sine = Math.sin(yaw);
    const project = (x, y, z) => [
      center + (x * cosine - z * sine) * unit,
      ground + ((x * sine + z * cosine) * (portrait ? .54 : .45) - y * .91) * unit
    ];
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
      if (state.echo > .002 || state.white > .002) {
        const reflected = reflectedLights(state, portrait);
        line(ctx, project(...reflected.colorStart), project(...reflected.colorEnd),
          `rgba(158,143,214,${state.echo * .50})`, unit * .039);
        line(ctx, project(...reflected.whiteStart), project(...reflected.whiteEnd),
          `rgba(248,251,255,${state.white * .78})`, unit * .021);
      }
      drawGlass(ctx, project, unit, .30 + power * .70, entrance, exit);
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
      vec3 color = mix(sceneColor, vec3(.41,.47,.54), rim * .105 + foot * (.16 - .078 * frontBase) + side * .069);
      color = mix(color, vec3(1.,.997,.986),
        clamp((softbox * (.11 + .18 * side) + edgeReflection * edgeWindow * side * .28) * polish +
          glint + footCorner * portrait * .16, 0., .89));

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
      float coolEdge = softLight(cut * .48) * ridge * .30 + tip * .11;
      color = mix(color, vec3(.54,.64,.74), coolEdge * portrait);
      float edgeLight = softLight(cut * .85) * softLight((samplePoint.y - .78) * 2.6);
      vec2 rightStart = screenPoint(vec3(.66, .035, .29));
      float rightCut = rayDistance(rightStart / pixel, (edgeTip - rightStart) / pixel, pixelCenter);
      float movingHighlight = softLight(min(cut, rightCut) * .71) * sweepLight;
      color = mix(color, vec3(.977,.986,1.), clamp(edgeLight * (.34 - .18 * portrait) +
        movingHighlight * .37, 0., .72));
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
    attribute float lightKind;
    varying vec3 color;
    varying vec2 beamUv;
    varying float kind;
    void main() {
      color = lightColor;
      beamUv = uv;
      kind = lightKind;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }
  `;
  const beamFragment = `
    uniform float opacity;
    uniform float power;
    uniform float strike;
    uniform float echo;
    uniform float whiteEcho;
    uniform float cloudLight;
    varying vec3 color;
    varying vec2 beamUv;
    varying float kind;
    void main() {
      float across = beamUv.y * 2. - 1.;
      float edge = abs(across);
      float pixelSpan = fwidth(across);
      if (kind > .5) {
        float pure = step(1.5, kind);
        float edgeFade = 1. - smoothstep(.39,.99,edge);
        float distanceFade = smoothstep(0., .09, beamUv.x) *
          (1. - smoothstep(.30 + .23 * pure, 1., beamUv.x));
        // Broaden the white core over a pixel-sized interval as the thin strip recedes.
        float filterWidth = 1. + pixelSpan * pixelSpan * 1.15;
        float whiteCore = exp(-edge * edge * (7. / filterWidth)) / sqrt(filterWidth);
        float halo = exp(-edge * edge * 2.6);
        vec3 reflected = mix(color, mix(vec3(.73,.80,.89), vec3(1.,1.,1.), whiteCore), pure);
        float reflectivity = mix(echo * .63, whiteEcho * (.23 * halo + whiteCore * .75), pure);
        gl_FragColor = vec4(reflected, reflectivity * edgeFade * distanceFade * opacity * (.71 + .29 * cloudLight));
        return;
      }
      float white = step(.98, color.g) * step(.98, color.b);
      float core = mix(1. - smoothstep(.68, 1., edge),
        exp(-edge * edge * 12.) * (1. - smoothstep(.71, 1., edge)), white);
      float ends = mix(smoothstep(0., .075, beamUv.x) * (1. - smoothstep(.57, 1., beamUv.x)),
        smoothstep(0., .62, beamUv.x), white);
      float bright = power * (.52 + .16 * strike);
      float through = mix(.48 + .52 * cloudLight, .28 + .72 * cloudLight, white);
      gl_FragColor = vec4(color, core * ends * opacity * through * mix(bright, .29 + power * .44, white));
    }
  `;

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
    const echo = {value: 0};
    const whiteEcho = {value: 0};
    const cloudLight = {value: .5};
    const glintSweep = {value: .45};
    const solid = new THREE.Mesh(shapeGeometry, new THREE.ShaderMaterial({
      vertexShader: glassVertex, fragmentShader: glassFragment, transparent: true,
      uniforms: {studio: {value: texture}, eye: {value: new THREE.Vector3()}, pixel: {value: new THREE.Vector2()},
        entry: {value: new THREE.Vector3()}, exitPoint: {value: new THREE.Vector3()}, opacity, energy: power,
        strike: edgeLight, cloudLight, glintSweep}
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
    const echoTints = [
      new THREE.Vector3(.88, .64, .59), new THREE.Vector3(.61, .76, .86), new THREE.Vector3(.57, .46, .79)
    ];
    const count = (spectrum.length + 3) * 6;
    const positions = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    positions.setUsage(THREE.DynamicDrawUsage);
    const uv = new THREE.BufferAttribute(new Float32Array(count * 2), 2);
    const beamColors = new THREE.BufferAttribute(new Float32Array(count * 3), 3);
    const beamKinds = new THREE.BufferAttribute(new Float32Array(count), 1);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', positions);
    geometry.setAttribute('uv', uv);
    geometry.setAttribute('lightColor', beamColors);
    geometry.setAttribute('lightKind', beamKinds);
    for (let i = 0; i < count; i++) {
      const strip = Math.floor(i / 6);
      const corner = i % 6;
      const opposite = corner === 2 || corner >= 4 ? 1 : 0;
      const isSpectrum = strip > 0 && strip < colors.length;
      const echoTint = strip - colors.length + opposite;
      const isEcho = strip >= colors.length && strip < colors.length + 2;
      const color = isSpectrum ? colors[strip - 1 + opposite] : isEcho ? echoTints[echoTint] : null;
      const across = isSpectrum ? (strip - 1 + opposite) / (colors.length - 1) : isEcho ? echoTint / 2 : opposite;
      uv.setXY(i, corner === 1 || corner === 2 || corner === 4 ? 1 : 0, across);
      beamColors.setXYZ(i, color ? color.x : 1, color ? color.y : 1, color ? color.z : 1);
      beamKinds.setX(i, isEcho ? 1 : strip > colors.length ? 2 : 0);
    }
    const beam = new THREE.Mesh(geometry, new THREE.ShaderMaterial({
      vertexShader: beamVertex, fragmentShader: beamFragment, transparent: true,
      extensions: {derivatives: true},
      side: THREE.DoubleSide, depthWrite: false, uniforms: {opacity, power, strike, echo, whiteEcho, cloudLight}
    }));
    beam.name = 'hue-more-prism-beams';
    beam.frustumCulled = false;
    beam.renderOrder = -4;
    prism.add(beam);
    return {root, stage, prism, solid, texture, positions, opacity, power, strike, edgeLight, echo, whiteEcho, cloudLight, glintSweep,
      localEye: new THREE.Vector3(), sourceUv: new THREE.Vector3(), entryUv: new THREE.Vector3(),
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
    const centerX = portrait ? mix(.18, -.26, r.blend) : mix(.31, -.025, r.blend);
    const centerY = portrait ? mix(.22, -.02, r.blend) : mix(.07, -.24, r.blend);
    const scale = Math.min(halfW * (portrait ? .56 : .48), halfH * mix(.41, .58, r.blend));
    r.root.position.set(centerX * halfW, centerY * halfH, -depth).applyQuaternion(camera.quaternion).add(camera.position);
    r.root.quaternion.copy(camera.quaternion);
    r.root.scale.setScalar(scale);
    r.stage.rotation.x = portrait ? .44 : .36;

    // The stage placement follows the camera. All light positions share the prism's local frame.
    if (now - r.lastFrame >= (mobile ? 40 : 24)) {
      const state = readCue(time, prefersReduced.matches);
      const {entry, pitch, azimuth, incoming} = opticsAt(state, portrait);
      r.prism.rotation.y = (portrait ? -.32 : -.24)
        + (state.reduced ? 0 : Math.sin(state.seconds * .43) * .068 + state.notes * .043);
      r.solid.material.uniforms.entry.value.fromArray(entry);
      const spreadPulse = Math.pow(beatAt(Math.max(0, state.seconds - .062), state.reduced), .84);
      const rays = spectrumRays(entry, pitch, azimuth, state.spread, spreadPulse, state.body * (.58 + .42 * state.illumination));
      r.solid.material.uniforms.exitPoint.value.fromArray(rays[spectrum.length >> 1].exit);
      placeBeam(r.positions, 0, move(entry, incoming, -9), entry, .013, .014);
      const empty = {exit: entry, end: entry};
      for (let i = 1; i < rays.length; i++) {
        const a = rays[i - 1];
        const b = rays[i];
        if (a.end && b.end) placeSpectralBand(r.positions, i, a, b);
        else placeSpectralBand(r.positions, i, empty, empty);
      }
      if (state.echo > .002 || state.white > .002) {
        const reflected = reflectedLights(state, portrait);
        const echoRays = [-1, 0, 1].map(band => ({
          exit: reflected.colorStart.map((v, axis) => axis === 1 ? v + band * .008 : v),
          end: reflected.colorEnd.map((v, axis) => axis === 1 ? v + band * (.058 + .03 * state.echo) : v)
        }));
        placeSpectralBand(r.positions, spectrum.length, echoRays[0], echoRays[1]);
        placeSpectralBand(r.positions, spectrum.length + 1, echoRays[1], echoRays[2]);
        placeBeam(r.positions, spectrum.length + 2, reflected.whiteStart, reflected.whiteEnd, .021, .024);
      }
      r.positions.needsUpdate = true;
      r.power.value = state.power;
      r.strike.value = state.pulse;
      r.edgeLight.value = state.edge;
      r.echo.value = state.echo;
      r.whiteEcho.value = state.white;
      r.cloudLight.value = state.illumination;
      r.glintSweep.value = state.reduced ? .45 : .5 + .43 * Math.sin(state.seconds * .43 + .62);
      r.lastFrame = now;
    }
    r.opacity.value = opacity;
    r.solid.material.uniforms.pixel.value.set(1 / Math.max(1, canvas.width), 1 / Math.max(1, canvas.height));
    r.root.updateMatrixWorld(true);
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
