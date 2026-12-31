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
    // On narrow CPU canvases preserve about two pixels per wavelength at
    // the tip. Spread across the projected ray, keeping the launch fixed.
    const count = rays.length - 1;
    const centre = rays[rays.length >> 1];
    const origin = project(...centre.exit);
    const middle = centre.end && project(...centre.end);
    const tips = rays.map(ray => ray.end && project(...ray.end));
    if (middle && tips[0] && tips[count]) {
      const dx = middle[0] - origin[0], dy = middle[1] - origin[1];
      const length = Math.max(1, Math.hypot(dx, dy));
      const nx = -dy / length, ny = dx / length;
      const span = (tips[count][0] - tips[0][0]) * nx + (tips[count][1] - tips[0][1]) * ny;
      const increase = Math.sign(span) * Math.max(0, Math.min(count * 2, length * .42) - Math.abs(span));
      if (increase) tips.forEach((tip, i) => {
        if (!tip) return;
        const offset = increase * (i / count - .5);
        tip[0] += nx * offset;
        tip[1] += ny * offset;
      });
    }
    for (let i = 1; i < rays.length; i++) {
      const a = rays[i - 1];
      const b = rays[i];
      if (!a.end || !b.end) continue;
      const start = project(...a.exit);
      const end = tips[i - 1];
      const f=1.68*(1-2*(i-.5)/(rays.length-1));
      // Keep the red and violet edges of the fan legible on the small 2D
      // canvas as well. Use the same wavelength order as the glass mesh.
      const color = spectrum[i - 1][1];
      const alpha = .62 * power * (.6 + .4 * Math.exp(-1.05 * f * f));
      const glow = ctx.createLinearGradient(...start, ...end);
      glow.addColorStop(0, `rgba(${color},0)`);
      glow.addColorStop(.17, `rgba(${color},${alpha * .63})`);
      glow.addColorStop(.58, `rgba(${color},${alpha * .79})`);
      glow.addColorStop(1, `rgba(${color},0)`);
      polygon(ctx, [start, end, tips[i], project(...b.exit)], glow);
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
        eachReflection(flash, (a, b, gain, i, lane) => {
          const start = project(...a), end = project(...b);
          const width = lane ? .014 : .020;
          line(ctx, start, end, `rgba(255,255,255,${gain * .43})`, unit * width * 2.4);
          line(ctx, start, end, `rgba(255,255,255,${gain})`, unit * width);
        });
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
  // One optical profile for both the prism and its later cameo.
  window.__huePrismBand=`
    vec4 hueBand(float f,float x){
      vec3 color=.52+.46*cos(2.9*f+vec3(-1.8,.1,2.));

      float strength=exp(-f*f*1.55)+.16*exp(-f*f*.28);
      strength*=.86+.14*cos(f*16.)+.09*cos(35.*f);
      color=mix(color,vec3(1.),.17);
      color+=.68*exp(-abs(x-.11)*18.);
      return vec4(color,strength);
    }`;
  const beamFragment = `
    ${window.__huePrismBand}
    uniform float resolve;
    uniform float opacity;
    uniform float power;
    uniform float strike;
    uniform float cloudLight;
    varying vec3 color;
    varying vec2 beamUv;
    void main() {
      // Recover the transverse coordinate after perspective interpolation
      // from a shared point. Otherwise every wedge repeats its own colour.
      float across = (beamUv.y * 2. - 1.) / (color.g>.98 && color.b>.98 ? 1. : max(.001,beamUv.x));
      float edge = abs(across);
      float white = step(.98, color.g) * step(.98, color.b);
      float core = mix(1. - smoothstep(.68, 1., edge),
        exp(-edge * edge * 12.) * (1. - smoothstep(.71, 1., edge)), white);
      float ends = mix(smoothstep(0., .035, beamUv.x) * (1. - smoothstep(.57, 1., beamUv.x)),
        smoothstep(0., .62, beamUv.x), white);
      vec4 band=hueBand(-1.68*across,beamUv.x*2.);
      core=mix(band.a*(1.-smoothstep(.83,1.,edge)),core,white);
      float bright = .5 * sqrt(power) * (.77 + .24 * strike);
      float through = mix(.83 + .17 * cloudLight, .28 + .72 * cloudLight, white);
      vec3 light = mix(vec3(1.),band.rgb,smoothstep(.03,.25,beamUv.x*2.)*(1.-white));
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
  const prismReflectionCount = 8;
  // Split the return hit at one point on the glass, not at the camera.
  const burstOffsets = [0, -.31, .36, -.57, .63];
  // Times are media time except the three caption cues, which use the player's lyric lead.
  const lyricLead = .15;
  const reflectionCues = [
    [2.66, .56, .18, .40, .72, .032, .86, 0],
    [6.99, .81, -.24, .40, .72, .032, .86, 0],
    [12.25, .47, .11, .40, .72, .032, .86, 0],
    [17.37, .63, -.18, .55, .64, .038, .86, 0],
    [21.04, .71, .12, .40, .72, .032, .86, 0],
    [26.12, .49, -.15, .36, .68, .033, .83, 0],
    [39.25, .57, -.25, .40, .72, .032, .86, 0],
    [40.52, .84, .23, .36, .77, .034, .86, 1],
    [42.10, .72, -.19, .40, .72, .032, .86, 0],
    [43.16 - lyricLead, .52, .13, .59, .84, .055, .82, 1],
    [47.83, .77, .09, .53, .72, .030, .86, 1],
    [76.26, .53, -.12, .57, .75, .040, .87, 0],
    [102.05, .61, .14, .43, .91, .041, .88, 0],
    [119.20, .71, .17, .58, .72, .039, .86, 1],
    [121.01, .65, -.21, .40, .72, .032, .86, 0],
    [128.61, .45, .23, .40, .72, .032, .86, 0],
    [133.39, .79, -.12, .39, .87, .038, .89, 1],
    [155.15, .51, -.18, .48, .72, .031, .88, 1],
    [156.58, .82, .15, .54, .79, .037, .88, 0],
    [170.42, .46, .12, .38, .78, .039, .87, 0],
    [175.67 - lyricLead, .43, -.20, .24, .86, .028, .80, 0],
    [178.19 - lyricLead, .76, .06, .34, 1, .039, .88, 1],
    [181.25 - lyricLead, .94, .29, .53, .94, .046, .93, 0],
    [183.04, .66, -.08, .40, .72, .032, .86, 0],
    [183.80, .66, -.08, .42, 1, .034, .85, 1],
    [185.49, .54, .13, .49, .89, .035, .87, 0],
    [196.57, .72, -.08, .60, .78, .041, .89, 1],
    [201.67, .70, -.11, .56, .84, .043, .85, 1]
  ].map(([at, height, tilt, length, strength, delay, falloff, side]) => {
    const entry = [-prismHalfWidth + faceSlope * height, height, .13];
    const incoming = normalize([1, tilt, .05]);
    const burst = at === vocalReturnHits[0];
    const paths = (burst ? burstOffsets : [0]).map((offset, lane) =>
      prismReflectionPath(entry, normalize([1, tilt + offset, .05 - lane * .045])));
    return {at, source: move(entry, incoming, -8), paths, length, strength, delay, falloff, side,
      sustain: burst ? 1.42 : at === 183.04 ? .76 : length * 1.45 + .22};
  });
  const sceneLightForms = [7, 7, 1, ...Array(prismReflectionCount * burstOffsets.length).fill(3)];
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
    const cue = reflectionCues.find(({at, sustain, length}) => time >= at && time < at + (reduced ? length : sustain));
    if (!cue) return null;
    const age = time - cue.at;
    const gain = soften(age / .034) * (1 - soften((age - .034) / (cue.length - .034)));
    return {source: cue.source, path: cue.paths[0], paths: cue.paths, reduced, age, side: cue.side, progress: clamp(age / cue.length),
      delay: reduced ? 0 : cue.delay, falloff: cue.falloff, length: reduced ? cue.length : cue.sustain, strength: cue.strength, gain: gain * cue.strength * (reduced ? .25 : 1)};
  }

  function eachReflection(flash, draw) {
    const burst = flash.paths.length > 1;
    const lanes = flash.reduced ? 1 : flash.paths.length;
    for (let lane = 0; lane < lanes; lane++) {
      const path = flash.paths[lane];
      for (let i = 0; i + 1 < path.length; i++) {
        const onset = flash.reduced ? 0 : burst ? lane * .043 + i * .021 : i * flash.delay;
        const age = flash.age - onset;
        if (age <= 0) continue;
        const hold = burst ? .31 : .16;
        const fade = 1 - soften((age - hold) / (flash.length - onset - hold));
        const gain = flash.reduced ? flash.gain * Math.pow(flash.falloff, i) :
          flash.strength * soften(age / .029) * fade * Math.pow(flash.falloff, i);
        if (gain > .001) draw(path[i], path[i + 1], gain, i, lane, age);
      }
    }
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
    if (!flash && curtain < .01 && bridgeStrike < .01) return;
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
      eachReflection(flash, (a, b, gain, i, lane, age) => {
        const start = projectPrismPoint(rig, camera, a, concert.entry);
        const end = projectPrismPoint(rig, camera, b, concert.exit);
        const travel = reduced ? .5 : soften(age / .13);
        const width = (lane ? .018 : .024) - i * .0008;
        writePath(concert, concert.sceneVertex + (3 + lane * prismReflectionCount + i) * 6,
          start, end, concert.source.z, aspect, width, gain * (lane ? 1.35 : 1.76), whiteBeam, travel);
      });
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

  // 01 and 07 use the same bevelled glass and internal optical path.
  function prismGlass(THREE,texture){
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
    return {solid, opacity, power, strike, edgeLight, cloudLight, glintSweep, facetFlash, facetPath};
  }
  window.__huePrismGlass=prismGlass;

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
    const {solid, opacity, power, strike, edgeLight, cloudLight, glintSweep, facetFlash, facetPath}=prismGlass(THREE,texture);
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
      const tip=corner===1||corner===2||corner===4;
      uv.setXY(i,tip?1:0,color&&!tip ? .5:across);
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
      // Fan from the same facet as the white feed. Spread about the
      // refracted direction in air, without projecting a second floor band.
      const spreadAngle=.245+.052*Math.sin(state.seconds*2.)*(state.reduced?0:1)+.091*spreadPulse;
      const aimed = rays.map((ray,i)=>{
        if(!axis||!ray.end)return aim(ray.end);
        const side=1-2*i/(rays.length-1);
        const rayAngle=Math.atan2(ray.end[1]-exit.y,ray.end[0]-exit.x);
        const angle=.24*rayAngle+.17+side*spreadAngle;
        const reach=4.7+.62*spreadPulse;
        return aim([exit.x+reach*Math.cos(angle),exit.y+reach*Math.sin(angle),exit.z+.31*(ray.end[2]-exit.z)*(1-gather)]);
      });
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
