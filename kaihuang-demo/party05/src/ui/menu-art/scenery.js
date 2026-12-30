// 行囊页卷首。山石、松林和行装直接按逻辑尺寸绘制，不依赖远端图案。
function khBagVignette(){
  return `<svg viewBox="0 0 360 120" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="kaSky" x2="0" y2="1">
        <stop stop-color="#273d46"/><stop offset=".52" stop-color="#9b8b6a"/><stop offset="1" stop-color="#b97b4c"/>
      </linearGradient>
      <linearGradient id="kaMist"><stop stop-color="#10181c"/><stop offset=".46" stop-color="#111b20" stop-opacity=".9"/><stop offset=".7" stop-color="#172226" stop-opacity="0"/></linearGradient>
      <linearGradient id="kaHide" x2=".38" y2="1"><stop stop-color="#e69d50"/><stop offset=".55" stop-color="#a85729"/><stop offset="1" stop-color="#62311d"/></linearGradient>
      <g id="kaFir"><path d="M0 0L-6 14L-3 13L-10 25L-5 23L-14 37L-2 33V43H2V34L13 37L5 23L10 25L3 13L6 14Z"/></g>
    </defs>
    <path fill="url(#kaSky)" d="M0 0H360V120H0Z"/>
    <circle cx="205" cy="39" r="27" fill="#ffd788" opacity=".2"/><circle cx="205" cy="39" r="22" fill="#ffdb85"/>
    <path fill="#f4dbaa" opacity=".55" d="M145 31L219 34H136ZM208 26L297 24L250 27ZM195 42H262L242 45Z"/>
    <path fill="#66736b" d="M0 38L86 56L126 32L148 43L161 38L191 56L213 46L227 53L257 33L267 36L310 8L346 40L360 26V120H0Z"/>
    <path fill="#d7b782" d="M155 56L126 32L148 43L161 38L191 56L161 44L159 51ZM269 50L310 8L303 23L294 26Z"/>
    <path fill="#3c5654" d="M0 73L99 39L122 54L143 44L158 50L178 70L191 65L222 75L250 56L275 61L299 39L310 44L336 21L360 19V120H0Z"/>
    <path fill="#c7b887" opacity=".64" d="M132 70L271 66L232 71L311 73L159 79Z"/>
    <path fill="#23383a" d="M0 66L85 59L98 73L146 52L186 84L221 91L252 73L306 56L360 49V120H0Z"/>
    <g fill="#18282b">
      <use href="#kaFir" transform="translate(174 53) scale(.7)"/><use href="#kaFir" transform="translate(190 72) scale(.48)"/>
      <use href="#kaFir" transform="translate(331 15) scale(1.8)"/><use href="#kaFir" transform="translate(314 37) scale(1.3)"/>
      <use href="#kaFir" transform="translate(356 -9) scale(2.6)"/><use href="#kaFir" transform="translate(206 81) scale(.6)"/>
      <path d="M0 86L183 96L240 90L285 72L360 90V120H0Z"/>
    </g>
    <path stroke="#241d1b" fill="none" stroke-width="1.6" d="M190 24Q195 24 196 27Q198 23 202 23M213 17Q216 16 217 19Q220 16 223 16M224 40L228 42L232 39"/>
    <path fill="url(#kaMist)" d="M0 0H360V120H0Z"/>
    <path fill="#070f13" d="M211 109L231 100L295 94L331 105L360 99V120H200Z"/>
    <g transform="translate(222 7) rotate(-6 48 52)" stroke="#241814" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round">
      <path fill="#a75629" d="M53 29L80 33Q98 34 93 66L88 96L66 100L37 87Z"/>
      <path fill="#4c3022" d="M58 38L73 32L86 40L85 94L67 99Z"/>
      <path fill="url(#kaHide)" d="M16 36L65 35L73 47L72 96L64 101H14L7 96L9 47Z"/>
      <path fill="#e5ac64" d="M11 41L15 35L65 34L73 40L71 61L47 72L21 68L8 60Z"/>
      <path fill="url(#kaHide)" d="M10 41L20 32L61 31L74 40L71 56L45 67L11 57Z"/>
      <path fill="#824327" d="M7 63L16 66L13 95L4 93L2 72ZM18 73L62 73L64 95L16 96Z"/>
      <path fill="#be6b37" d="M17 75L61 71L65 81L40 88L15 83ZM74 62L90 57L94 65L89 90L74 94Z"/>
      <path fill="#f0d59f" d="M84 60L94 28L103 32L94 67Z"/>
      <path fill="#b5663b" d="M81 59L94 29L98 31L90 65Z"/>
      <path fill="#91552d" d="M76 59L97 61L93 75L75 73Z"/>
      <path fill="#a9472c" d="M90 27L93 22L109 28L107 35Z"/>
      <path fill="#4b2921" d="M20 35L28 37L24 69L17 67ZM52 34H59L61 68H54Z"/>
      <g fill="#e8ae48"><path d="M16 51H27V61H16ZM51 50H62V60H51ZM36 80H45V89H36Z"/>
      <path fill="#375653" d="M3 26Q6 10 17 13L80 10Q99 11 95 29Q94 40 80 40L12 42Q1 39 3 26Z"/>
      <path fill="#598982" d="M5 24Q4 15 17 14L81 11L87 19L75 24Z"/>
      <ellipse cx="81" cy="25" rx="13" ry="15" fill="#46726f"/>
      <path stroke="#213937" fill="none" d="M85 35Q71 36 73 22Q77 11 87 20Q92 29 83 31Q75 29 81 23L84 24"/>
      <path fill="#8a4b2a" d="M14 11L24 11Q17 26 23 43H13Q8 25 14 11ZM53 10H63Q56 25 64 41H54Q48 23 53 10Z"/>
      <path fill="none" stroke="#ffe49c" stroke-width="2" d="M15 15Q11 26 15 37M54 14Q51 25 55 35M27 17L47 16M22 76L53 74M12 48V54M31 46L48 46M77 17Q81 13 86 17"/>
      <path d="M41 48L51 58L41 69L31 58Z"/><path fill="#6be0bf" d="M41 52L47 58L41 64L35 58Z" stroke="#18453c" stroke-width="1.5"/>
      <path d="M66 53Q77 67 66 79L63 89L72 91L72 80Q80 66 66 53Z" fill="#be492c"/>
      <circle cx="70" cy="74" r="4"/></g>
    </g>
  </svg>`
}
