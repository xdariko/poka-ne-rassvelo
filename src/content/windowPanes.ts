// Visible glass in 480 × 270 artwork coordinates. Each subpath excludes the frame and foreground.
const officeWriting = 'M139 101H190L174 111L151 129H139Z M336 102H366V116L361 125L338 112Z'
const officeEvening = 'M157 125H181V137H157Z M192 125H217V130H192Z M229 125H253V134H229Z'
const ninaDoor = 'M134 13H153V38H134Z M162 14H174L171 38H162Z'
const opening = 'M31 0H142V246H31Z M167 0H318V246H167Z M353 0H449V246H353Z'
const kitchen = 'M219 56L231 54V119L219 117Z M243 53L261 51V122L243 119Z M274 50L299 46V108L274 113Z'
const livingRoom = 'M153 64H159V127H153Z M169 64H189V127H169Z M199 64H203V127H199Z M241 75H259V127H241Z'
const officeDesk = 'M157 124H181V137H157Z M192 124H217V135H192Z M229 124H253V135H229Z'
const briefing = 'M351 73L355 72V85H351Z M361 71L368 69V83H361Z M374 67L382 64V81H374Z M351 93H355V126L351 125Z M361 91H368V130L361 128Z M374 89L382 87V134L374 132Z M443 52L460 47V68L443 70Z M471 44L480 41V65L471 66Z M443 80L460 78V147L443 144Z M471 77L480 76V152L471 150Z'
const stairwell = 'M195 41H201V55H195Z M205 42H213V55H205Z M217 43H221L219 55H217Z'
const landing = 'M148 48L152 54V134L148 132Z M159 64L162 69V138L159 136Z'
const notebook = 'M57 0H442V138H57Z'
const canteen = 'M103 121L107 108V127H103Z M113 101H119V122H113Z M116 90L118 80L120 91Z M127 105L129 117V121H127Z'
const curtains = 'M31 110L38 98V117H31Z M48 78L57 61V116H48Z M66 68L70 70V116H66Z'
const office = 'M45 10L69 21V61L34 52Z M32 68L36 69V131H18Z M46 70L70 77V145L46 147Z M115 45L128 52V79L115 74Z M116 87L126 90V129H116Z'
const officeClose = 'M29 5L49 16V72L21 65Z M28 81L49 87V151L28 154Z M17 79L19 80V153H7Z'
const windshield = 'M13 180L39 31Q42 11 67 11L207 17V22H221Q211 55 226 56H319Q329 52 319 24L447 30Q469 31 463 51L438 182L350 173L274 191L176 175L119 177L83 178L54 190H10Z'
const hall = 'M21 0H50V171L21 178Z M65 0H86V167L65 170Z'

const cafeTable = 'M0 0H54V60H0Z M109 0H229V59H109Z M272 0H438V33L406 60H272Z'
const cafeGleb = 'M16 59L72 82V166L16 197Z M308 108H321V122L308 117Z M333 111H345V128H333Z'
const cafeLida = 'M352 96L377 90V155L352 141Z M403 83L480 64V197L403 173Z'

export const windowPanes: Partial<Record<string, string>> = {
  'window-fifth': opening,
  'prologue-cutaway-house': opening,
  'prologue-kitchen': kitchen,
  'prologue-kitchen-wall': 'M0 0H47V123H0Z',
  'prologue-bedroom': 'M44 5L64 11V80H44Z M79 17L93 22V80H79Z',
  'home-alarm-reach': 'M402 0H465V70H402Z',
  'home-bed-dawn': 'M192 37H205V123H192Z M217 37H253V123H217Z M265 37H276V123H265Z',
  'hand-under-blanket': 'M395 0H464V70H395Z',
  'home-kitchen-day': kitchen,
  'office-day': officeDesk,
  'office-day-occupied': 'M157 124H181V137H157Z M192 124H217V129H192Z M229 124H253V135H229Z',
  'office-roma-writes': officeWriting,
  'office-roma-dialogue': officeWriting,
  'canteen-empty': 'M0 116L9 121H0Z M0 130H12V162L0 164Z M18 138L29 149V158L18 160Z M130 140L137 123V142L130 145Z M142 114H145V123H142Z M142 129H145V139H142Z',
  'briefing-empty': briefing,
  'briefing-hall': briefing,
  'briefing-pen': 'M326 0H334V16H326Z M343 0H349V16H343Z M354 0H359V16H354Z M368 0H379V17H368Z M388 0H432V22L388 18Z M453 0H480V27L453 25Z',
  'office-evening': officeEvening,
  'office-evening-after-roma': officeEvening,
  'home-kitchen-evening': kitchen,
  'home-living': livingRoom,
  'home-remote': 'M151 15L157 16V101H151Z M169 17L198 21V101H169Z M212 22H217V101H212Z M265 37L288 39V101H265Z',
  'nina-peephole': stairwell,
  'nina-open-door': ninaDoor,
  'nina-letter-chest': ninaDoor,
  'nina-leaving': 'M126 20H148V39H126Z M156 21H160V40H156Z',
  'nina-raised-sleeve': stairwell,
  'dorm-landing-top': landing,
  'dorm-landing': landing,
  'dorm-boots': 'M0 11H3V58H0Z M12 12H27V58H12Z',
  'dorm-notebook-sill': 'M57 0H442V138H367Q335 110 294 138H57Z',
  'dorm-roma-blank': 'M54 5L117 25V195L54 202Z M134 31L188 48V188L134 194Z M203 52L222 59V185L203 187Z',
  'dorm-threshold-open': 'M198 0H221V50H205V46H198Z M235 0H267V50H235Z M281 0H302V46H292V50H281Z',
  'dorm-writing': notebook,
  'dorm-notebook-rest': notebook,
  'dorm-notebook-return': notebook,
  'dorm-roma-dialogue': 'M0 4L54 25V223L0 231Z M67 31L116 50V216L67 222Z M130 56L146 63V212L130 215Z',
  'dorm-writing-name': notebook,
  'dorm-window': 'M156 27L201 37V130L156 132Z M214 41L263 52V127L214 129Z M274 55L290 59V125H274Z',
  'home-tv-on': livingRoom,
  'home-gleb-call': 'M0 0H64V178Q44 186 30 199H0Z',
  'home-kitchen-call': kitchen,
  'previous-canteen-empty': canteen,
  'canteen-lunch': 'M113 101H119V113L113 110Z M116 90L118 80L120 91Z M127 105L129 117H127Z',
  'canteen-tonya': curtains,
  'canteen-after-lunch': 'M103 121L107 108V127H103Z M113 101H119V122H113Z M116 90L118 80L120 91Z',
  'canteen-tonya-aside': curtains,
  'previous-office-day': office,
  'previous-office-roma-dialogue': officeClose,
  'morning-office-box': officeDesk,
  'morning-office-clear': officeDesk,
  'morning-roma-dialogue': officeWriting,
  'roma-scarf': officeWriting,
  'investigation-roma': officeWriting,
  'investigation-drawer': 'M20 0H72V40H20Z M89 0H118V41H89Z',
  'cafe-empty': 'M58 99L83 105V162L58 164Z M89 106L108 111V162H89Z M114 112L129 117V161H114Z',
  'bus-cafe-gleb-order': 'M378 124H384V160L378 158Z M395 124H407V167L395 163Z M420 123H445V184L420 173Z M462 122H480V197L462 191Z',
  'bus-cafe-spill': cafeTable,
  'bus-cafe-table-edge': cafeTable,
  'bus-cafe-gleb': cafeGleb,
  'bus-cafe-gleb-apology': cafeGleb,
  'bus-cafe-window-table': 'M164 102H186V154H164Z M202 102H225V154H202Z M229 102H269V154H229Z M285 102H314V154H285Z',
  'bus-cafe-lean': 'M108 101H125V123L108 131Z M218 102H225V154H218Z M229 102H269V154H229Z',
  'bus-cafe-exit': 'M425 0H455V72H425Z M465 0H480V81H465Z',
  'lida-dialogue': cafeLida,
  'lida-memory': cafeLida,
  'lida-water-glass': 'M416 0H480V68L416 58Z',
  'lida-whisper': cafeLida,
  'lida-glance': cafeLida,
  'lida-drink': cafeLida,
  'lida-meeting': cafeLida,
  'previous-office-evening': office,
  'ops-office-evening': 'M122 116H161L145 139H122Z',
  'stakeout-windshield': windshield,
  'roma-heater': 'M0 0H391L376 48Q366 89 332 89L0 78Z M480 22V105Q460 95 480 22Z',
  'stakeout-roma': 'M0 0H28Q65 15 38 41L0 85Z M17 144L97 53Q111 31 174 32L253 31Q230 66 268 88L270 136L245 174L250 193L54 198Q64 141 41 144Z',
  'stakeout-cars': windshield,
  'stakeout-car-second': windshield,
  'stakeout-notebook': 'M53 0H257L80 55Q52 58 53 0Z',
  'stakeout-tea': 'M25 0H425L418 83H354L351 65Q323 40 290 59L283 82H133Q95 43 43 41Z',
  'stakeout-mug-transfer': 'M149 11H212Q201 42 220 42H301Q312 40 310 26H371L389 97L203 98L149 84Z',
  'stakeout-roma-cup': 'M0 0H28Q65 15 38 41L0 85Z M17 144L97 53Q111 31 174 32L253 31Q230 66 268 88L270 136L245 174L209 184L195 195L54 198Q64 141 41 144Z',
  'stakeout-jacket': windshield,
  'stakeout-departure': windshield,
  'ops-hall-empty': hall,
  'ops-last-sunset': 'M21 0H50V171L21 178Z M65 0H86V112L71 164L65 170Z',
  'ops-tonya': hall,
  'ops-container': 'M18 0H24V74H18Z M36 0H48V69H36Z',
  'ops-last-sunset-empty': hall,
  'ops-dinner-before': office,
  'ops-colleague': officeClose,
  'ops-fork-under-desk': 'M119 46L139 48V73L119 67Z M119 78L139 82V100H119Z',
  'ops-fight-aftermath': 'M45 10L69 21V61L34 52Z M32 68L36 69V131H18Z M46 70L70 77V145L46 147Z M115 45L128 52V79L115 74Z',
  'ops-roma-blocks-door': office,
  'ops-roma-close': 'M32 0H49V70L21 62Z M28 77L49 84V153L28 156Z',
  'previous-office-evening-after-roma': office,
  'ops-hall-tonya': hall,
  'ops-tonya-late': hall,
  'ops-hall-late': hall,
  'komsomolskaya-stair-base': 'M98 16L108 18V66L95 65L82 51V40Z M119 21L144 26V69L119 66Z',
  'komsomolskaya-stair-dark': 'M202 53H226V100L202 98Z M237 53H266V99H237Z',
  'komsomolskaya-rail-hand': 'M235 50H263V101H235Z M277 50H309V101H277Z',
  'komsomolskaya-rail-blur': 'M187 53L209 48L220 97L197 101Z M221 46L249 40L259 90L231 96Z',
}
