// Written by scripts/wheel.ts, from the two pictures in #colour. Don't edit it.
import type { RGB } from '../palette.ts'

/** How many pixels across the tiny pictures are. */
export const COLS = 40
/** The character that stands for the first colour. */
export const CODE = 48

/** The colours both pictures are made of, in their order round the wheel. */
export const COLOURS: RGB[] = [
  [80, 37, 33],
  [100, 58, 46],
  [129, 55, 30],
  [167, 88, 62],
  [150, 78, 52],
  [136, 72, 46],
  [173, 105, 77],
  [112, 82, 67],
  [132, 100, 77],
  [57, 45, 35],
  [93, 78, 65],
  [84, 68, 55],
  [74, 58, 45],
  [161, 134, 108],
  [108, 93, 79],
  [175, 134, 90],
  [139, 116, 93],
  [145, 130, 115],
  [166, 149, 131],
  [200, 165, 128],
  [160, 120, 74],
  [182, 152, 120],
  [121, 88, 49],
  [123, 110, 94],
  [224, 195, 162],
  [210, 188, 163],
  [91, 67, 34],
  [144, 107, 52],
  [23, 19, 13],
  [199, 184, 165],
  [188, 176, 160],
  [60, 55, 48],
  [111, 104, 92],
  [95, 90, 81],
  [121, 102, 59],
  [69, 66, 61],
  [41, 39, 32],
  [170, 166, 154],
  [193, 181, 138],
  [146, 138, 101],
  [91, 87, 60],
  [28, 27, 19],
  [75, 77, 74],
  [145, 150, 143],
  [123, 128, 123],
  [110, 115, 112],
  [166, 175, 171],
  [130, 140, 138],
  [151, 163, 162],
  [96, 100, 99],
  [32, 35, 35],
  [83, 89, 90],
  [127, 154, 162],
  [105, 143, 156],
  [36, 126, 154],
  [93, 126, 140],
  [28, 113, 143],
  [39, 49, 54],
  [76, 112, 129],
  [49, 71, 83],
  [44, 100, 129],
  [53, 85, 104],
  [45, 60, 69],
  [23, 74, 103],
]
/** How light and how strong each of them is. */
export const LIGHT = [0.32, 0.40, 0.43, 0.55, 0.51, 0.47, 0.59, 0.47, 0.53, 0.31, 0.44, 0.40, 0.36, 0.64, 0.49, 0.65, 0.58, 0.62, 0.68, 0.74, 0.60, 0.70, 0.49, 0.55, 0.83, 0.81, 0.40, 0.55, 0.19, 0.79, 0.76, 0.34, 0.52, 0.47, 0.52, 0.38, 0.27, 0.72, 0.77, 0.63, 0.45, 0.22, 0.42, 0.67, 0.59, 0.55, 0.74, 0.63, 0.70, 0.50, 0.25, 0.46, 0.67, 0.63, 0.55, 0.57, 0.51, 0.31, 0.53, 0.39, 0.48, 0.43, 0.35, 0.39]
export const STRONG = [0.065, 0.063, 0.109, 0.110, 0.104, 0.095, 0.097, 0.047, 0.053, 0.025, 0.029, 0.030, 0.031, 0.049, 0.029, 0.077, 0.045, 0.029, 0.033, 0.065, 0.079, 0.057, 0.069, 0.029, 0.055, 0.042, 0.058, 0.086, 0.014, 0.031, 0.026, 0.015, 0.020, 0.016, 0.065, 0.010, 0.012, 0.017, 0.059, 0.052, 0.041, 0.014, 0.005, 0.011, 0.010, 0.007, 0.011, 0.013, 0.013, 0.005, 0.004, 0.007, 0.033, 0.046, 0.092, 0.043, 0.090, 0.016, 0.049, 0.034, 0.075, 0.048, 0.025, 0.072]

/** The shot before and after the grade, row by row, a character for each pixel. */
export const AS_SHOT = "MNU````_@::<<Tn_ddeeeeeeeeeeegggggjjjjjjN^``````UQA;OTadddddddddeeeeeeeeggggjjjjNNUU^``^N@A:99]```ddddddddddddeeeegggggj^U`_jcUNNAQ99Q[`````````ddddddddd__e\\\\gg\\]cmmm\\MM=:901[^^^^^^^````````````[_____ccmmkmmdIE7901\\N^^^^^^^^^^^^^^^^^``\\]_[`ZammkkkmUA;901PMNN`_`^^^^^^`[^^^^^]\\=GB@nkkkkkkma]QA45:[`ggjlefhffcbi```\\\\>A@@=7innnnnkkkc>B347:looooljjgjZLojjjGA@@8@DRZOinnnnnkc8=32ZSoooommoomlaSkmQ]@@88KKDKOQniiinnnZ8@41;7kkkkkmmoomcZikkkZZ:FKDDKTiS9iiinnZOa9Zinkkkkkmmm]]QSibck;;JRKKKJbbbiiiinSZicikinnnnkkaWVU;kknikk;SJJFKKFbTbbiiinSZOainZnkccZWVVB]ZkiOaZZQSJRDFJJTTbbbiiiOZ;>iZZSZZXWVVWGGGZiOQXP\\;TS7<<<YbYbbTOOin;STS<OZZGVVW>>ZZQQZQS>@:ii9O99YYLYYYTTOO<;9QO9>PEEW@RXSXXXSZZSGXSbYT99"
export const GRADED = "HIMNNNNB=F8::<Z`````````[[[[[_____\\\\\\\\]]IINNNNNNN8B7:<GUUUUUUUUU````[[[[___\\\\\\\\\\IIMMMNNMI=B8;;ANNN^UUUUUUUUUU```[[[___\\\\MMNBA]NIIBG;;GUNNNNNNNNNNNUUUUUUUUBB[[[_BA]aaa=HHE>;17NMMMMMMMMNNNNNNNNNNNUBBBBBGPaacaPUHC8117BIIIIMMMMMMMMMMMMMMNNBAUUNQGaaccQPIE7117@HIINUNIIIIMMNUMIIIM==E=C=ZcQccccaGA@B638EN[_\\]`_\\__G<;NMNBB@==?E8SZZZZZccQG@E6388]ccca]\\\\_A>9c\\\\\\=E??D=?DQ:ZZZZZZcPDE64>7ccccaacca]@:caGA==DD???D;GZSSSZZ:>D?6578ccccQaaccaGQScQQ>>8@D??DOS:SSSZZ:>:@;>SZZccccaPPAAGQSOPQ7>F@DDDFOOOSSSSZ:>;GSQSZZZZcQ\\EIN>cc:SQQ>QFFK??KO<OOSSSZ:Q:@SZ>:QPGPEHHCA>cS:@>>G:FD?KFFO<OOOSSSZQ>GS>>:P>GEHIE=AAaS:P8@=>O:87:79OOOOS::SZ77<>:;Q>WHIE@@>QGP>P:G=>SS;;JJ99T999O<:::>;G:;G@CVE?@RXP88:>>:A8QO9S<<"
