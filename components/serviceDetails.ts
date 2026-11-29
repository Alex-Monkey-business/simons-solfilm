// Et punkt i videoens egne piksler, [x, y].
export type Point = [number, number];

// Et lite kort som spretter opp på selve videoen: en fordel, og én setning
// som forklarer den. Setningen må få plass på to linjer i den smaleste ruta
// (260 px), ellers går kortet opp i brikken. Det er rundt 55 tegn.
export type VideoNote = { title: string; text: string };

// Det som skjer i en jobbvideo, tid for tid: hvilket vindu som blir ferdig
// når, og et før-bilde til avslutningen. Kameraet må stå stille gjennom hele
// videoen. Alt er målt i videoens egne piksler og sekunder, så strekene
// sitter på glasset uansett hvor stor ruta er.
export type VideoStory = {
  // Videoens bredde og høyde.
  size: [number, number];
  // Avspillingsfart mens det jobbes. Fra det siste vinduet er ferdig, går
  // videoen i vanlig fart.
  rate: number;
  // Det som telles i brikken: «Vindu 2 av 4».
  unit: string;
  // Høyden kortene står på, målt til underkanten. Rett over vinduene, der
  // bildet bare viser tak og himmel.
  notesY: number;
  steps: {
    // Sekundet montøren går fra vinduet.
    doneAt: number;
    // Kanten av glasset, med klokka fra øverst til venstre.
    outline: Point[];
    // Kortet som spretter opp over vinduet når det er ferdig.
    note: VideoNote;
  }[];
  // De siste sekundene, når bildet står stille: før-bildet sveiper over
  // glasset og av igjen.
  finale: {
    startAt: number;
    // Et utsnitt av videoens første bilde, og hvor i videoen det hører hjemme.
    still: { src: string; x: number; y: number; width: number; height: number };
    // Glassflatene før-bildet skal vises i. Stolpene mellom dem er de samme
    // før og etter, men lyset på dem er det ikke, så de holdes utenfor.
    panes: Point[][];
    before: VideoNote;
    after: VideoNote;
  };
};

// En stående video av en jobb, uten lyd. Vises i en VideoTile.
export type JobVideo = {
  src: string;
  poster: string;
  alt: string;
  caption: string;
  meta: string;
  length: string;
  story?: VideoStory;
};

// Videoen i toppen av en tjenesteside, i stedet for stillbildet.
export type HeroVideo = JobVideo & {
  // Et lite stillbilde som ligger halvveis foran videoen på brede skjermer,
  // så toppen viser to jobber og ikke bare én.
  aside?: { src: string; alt: string; label: string };
};

// Fra Simons Instagram, 14. oktober 2026. Lyden der er lånt fra en annen
// konto, så fila her er kodet om uten lydspor (scripts/encode-video.swift).
// Simon skrev «husruter» i innlegget; teksten her er omskrevet til vanlig
// norsk og står derfor ikke som sitat.
export const boligVideo: JobVideo = {
  src: "/brand/videoes/bolig-solfilm.mp4",
  poster: "/brand/videoes/bolig-solfilm-poster.webp",
  alt: "Simon monterer solfilm på fire stuevinduer i en bolig, vist i hurtigfilm",
  caption: "Solfilm på vinduene, mot innsyn og varme.",
  meta: "Bolig · oktober 2026",
  // 51 sekunder i halvannen fart, og ni i vanlig.
  length: "45 sek",
  // Tidene er lest av videoen bilde for bilde, og kantene er målt i det
  // siste bildet. Byttes videofila, må begge deler måles på nytt.
  story: {
    size: [540, 960],
    rate: 1.5,
    unit: "Vindu",
    notesY: 290,
    steps: [
      {
        doneAt: 11.3,
        outline: [[42.5, 323], [135.5, 318], [135.5, 517], [42.5, 514]],
        note: {
          title: "Mindre varme inn",
          text: "Filmen sender solvarmen ut igjen før den når rommet.",
        },
      },
      {
        doneAt: 25.8,
        outline: [[162.5, 315.5], [267.5, 314.5], [267.5, 520], [162.5, 518.5]],
        note: {
          title: "Mindre blending",
          text: "Skarpt lys dempes. Skjermer blir lettere å se.",
        },
      },
      {
        doneAt: 38.6,
        outline: [[294.5, 314.5], [399.5, 317.5], [399.5, 520], [294.5, 520]],
        note: {
          title: "Mindre innsyn",
          text: "På dagen ser du ut. Utenfra er glasset et speil.",
        },
      },
      {
        doneAt: 50.6,
        outline: [[428.5, 319.5], [520.5, 326], [520.5, 518.5], [428.5, 519.5]],
        note: {
          title: "Du beholder vinduene",
          text: "Filmen legges på glasset du har. Ingenting byttes.",
        },
      },
    ],
    finale: {
      startAt: 56,
      still: {
        src: "/brand/videoes/bolig-solfilm-foer.webp",
        x: 40,
        y: 312,
        width: 362,
        height: 212,
      },
      // Det fjerde glasset er ei dør som står i en annen vinkel til slutt,
      // så før-bildet passer ikke der.
      panes: [
        [[41, 321.5], [137, 316.5], [137, 520], [41, 516]],
        [[161, 314], [269, 313], [269, 523], [161, 521]],
        [[293, 313], [401, 316], [401, 522], [293, 523]],
      ],
      before: { title: "Før", text: "Du ser rett inn." },
      after: { title: "Etter", text: "Glasset speiler." },
    },
  },
};

export type ServiceDetail = {
  slug: string;
  eyebrow: string;
  title: string;
  titleAccent: string;
  intro: string;
  enquiryHelp: string;
  heroImage: string;
  heroAlt: string;
  // Hvor motivet ligger når ruta har en annen form enn bildet. Toppbildet er
  // nesten kvadratisk på desktop, og et liggende bilde av en bil mister da
  // den ene enden.
  heroPosition?: string;
  // Valgfri. Med den viser toppen video; heroImage brukes da fortsatt i de
  // strukturerte dataene.
  heroVideo?: HeroVideo;
  benefits: { title: string; body: string }[];
  filmTypes: { name: string; body: string }[];
  // «Filmtyper jeg jobber med.» er riktig for de tre solfilm- og
  // lakkbeskyttelsesflatene, men overskriften er ikke universell — en dør som
  // en dag selger noe som ikke er film trenger sin egen. Valgfri: uten den
  // faller malen tilbake til standardoverskriften.
  benefitsHeading?: string;
  filmTypesHeading?: string;
  // NOTE: Qualitative specs only — no fabricated numbers. Simon should confirm
  // exact VLT %, varmeavvisning og garantitid for filmtypene han faktisk bruker.
  specs: { label: string; value: string }[];
  process: { step: string; title: string; body: string }[];
  faq: { q: string; a: string }[];
  // Kryss-lenke til en flate som IKKE er en dør. Lakkbeskyttelse trenger å
  // peke på bilpleieproduktene, men de er en vare på hylla og hører ikke i
  // filmtype-lista — der ville de lest som noe han monterer.
  related?: {
    label: string;
    title: string;
    body: string;
    href: string;
    cta: string;
  };
};

export const serviceDetails: Record<string, ServiceDetail> = {
  "solfilm-bil": {
    slug: "solfilm-bil",
    eyebrow: "Tjeneste",
    title: "Solfilm til",
    titleAccent: "bil",
    intro:
      "Jeg legger solfilm på bil for deg som vil ha mindre varme, et interiør som holder seg og et penere uttrykk. Vi finner filmtypen sammen — tilpasset bilen, bruken din og hvor mørkt du vil ha det. Send meg gjerne et bilde av bilen, så får du pris raskt.",
    heroImage: "/brand/pics_work/corvette_orange.webp",
    heroPosition: "40% center",
    enquiryHelp: "Send gjerne et bilde, bilmodell og årsmodell. Fortell hvilke ruter du vil ha film på, så kan jeg gi deg et tilbud.",
    heroAlt: "Oransje Corvette med solfilm og lyktefolie, montert av Simon",
    benefits: [
      {
        title: "Mindre varme",
        body: "Metallisert film tar mye av varmen og demper blendingen — bedre for både folk, hund og utstyr i baksetet.",
      },
      {
        title: "Beskyttelse mot innsyn",
        body: "Tonede ruter gjør det vanskeligere å se inn i bilen og gir mer privatliv i baksetet.",
      },
      {
        title: "Skåner interiøret",
        body: "Filmen demper UV-strålingen som falmer og sprekker dashbord, seter og interiør over tid.",
      },
      {
        title: "Penere uttrykk",
        body: "Tonede ruter gir bilen et mer helhetlig og forseggjort uttrykk — montert med rene kanter og uten bobler.",
      },
    ],
    filmTypes: [
      {
        name: "Metallisert solfilm",
        body: "Hovedvalget mitt for bil — reduserer varme effektivt og holder seg pent over tid.",
      },
      {
        name: "Mørkhetsgrad etter ønske",
        body: "Fra lett tonet til helt mørkt. Vi velger en grad som passer bilen og hvordan du bruker den.",
      },
      {
        name: "UV-beskyttelse",
        body: "Filmen demper UV-strålingen, som skåner interiøret mot falming og sprekker.",
      },
    ],
    specs: [
      { label: "Filmtype", value: "Metallisert solfilm" },
      { label: "Varmeavvisning", value: "Reduserer varme merkbart" },
      { label: "UV-beskyttelse", value: "Demper UV-strålingen" },
      { label: "Montering", value: "På verkstedet i Larvik" },
      { label: "Garanti", value: "Kontakt meg for vilkår" },
    ],
    process: [
      {
        step: "01",
        title: "Send bilde + få tilbud",
        body: "Send meg et bilde av bilen og si litt om hva du ønsker, så gir jeg deg pris raskt.",
      },
      {
        step: "02",
        title: "Lever bilen",
        body: "Du leverer bilen på verkstedet — mange leverer på kvelden og henter dagen etter.",
      },
      {
        step: "03",
        title: "Presis montering",
        body: "Jeg gjør jobben selv, fra start til slutt. Rene kanter, ingen bobler.",
      },
      {
        step: "04",
        title: "Klar til bruk",
        body: "Du henter en bil med mindre varme, mindre blending og et penere uttrykk.",
      },
    ],
    faq: [
      {
        q: "Hva trenger du for å gi meg pris?",
        a: "Send bilmodell, årsmodell og hvilke ruter du ønsker film på. Legg gjerne ved et bilde, og si fra om det sitter film på rutene fra før.",
      },
      {
        q: "Hvor mørk film kan jeg ha?",
        a: "Forskriften forbyr påklebet film på frontruta og sidevinduene foran, uansett hvor lys den er. Bakruta og sidevinduene bak omfattes ikke av forbudet. Paragrafen står ordrett på siden «Er solfilm lovlig?».",
      },
      {
        q: "Hvor lang tid tar det?",
        a: "De fleste biler gjøres på en dag. Mange leverer på kvelden og henter dagen etter.",
      },
      {
        q: "Holder filmen seg over tid?",
        a: "Ja — med riktig film og ryddig montering holder solfilmen seg pen i mange år.",
      },
    ],
    // Solfilm-kunden er den samme bilen som kjøper bilpleie, og han er
    // alt på verkstedet når han henter. Bygg-sida får ikke dette — annen
    // kunde.
    related: {
      label: "Bilpleie",
      title: "Produktene står på hylla",
      body: "XPELs Superior Car Care-serie står i samme lokale — vask, interiør, glass og lakkpleie. Jeg selger den ikke på nett, men henter du bilen er det bare å teste.",
      href: "/bilpleie",
      cta: "Se produktene",
    },
  },
  "solfilm-bygg": {
    slug: "solfilm-bygg",
    eyebrow: "Tjeneste",
    title: "Solfilm til",
    titleAccent: "bygg",
    intro:
      "Jeg legger solfilm på bolig, kontor, butikk og næringsbygg. Det gir mindre varme, mindre innsyn og bedre komfort — uten at du må bytte vinduer eller sette opp tung solskjerming. Næringskunder kjører jeg ut til over hele Vestfold.",
    heroImage: "/brand/pics_work/stainless_steel_office_building.webp",
    enquiryHelp: "Send bilder, omtrentlige vindusmål og hvor bygget ligger. Fortell om du ønsker mindre varme, mindre blending eller skjerming mot innsyn.",
    heroAlt: "Næringsbygg med solfilm",
    heroVideo: {
      ...boligVideo,
      aside: {
        src: "/brand/pics_work/frosted_terrase.webp",
        alt: "Terrasse med frostet film på glasset",
        label: "Frostet film",
      },
    },
    benefits: [
      {
        title: "Reduserer varme",
        body: "Solfilm demper varmen fra sola, så det blir jevnere inne — i stua, i kontorlandskapet og på møterommet.",
      },
      {
        title: "Demper innsyn",
        body: "Frostet film demper innsyn uten at du mister dagslyset.",
      },
      {
        title: "Mindre blending",
        body: "Skjermer mot sol som blender på skjermen og arbeidsplassen.",
      },
      {
        title: "Slipper å bytte vinduer",
        body: "Rimeligere enn nye vinduer eller utvendig solskjerming, og monteres på glasset du allerede har.",
      },
    ],
    filmTypes: [
      {
        name: "Solfilm / varmedempende film",
        body: "Demper varmen fra sola og jevner ut temperaturen i bolig og næringsbygg.",
      },
      {
        name: "Frostet innsynsfilm",
        body: "Stort utvalg — gir privatliv på balkong, bad, møterom og fasade uten å miste lyset.",
      },
      {
        name: "Dekor- og UV-film",
        body: "Dekorfilm med mønster, samt UV-film som beskytter interiør og verdier mot falming.",
      },
    ],
    specs: [
      { label: "Bruksområder", value: "Bolig, kontor, butikk, næringsbygg" },
      { label: "Varmeavvisning", value: "Reduserer varme merkbart" },
      { label: "Innsyn", value: "Frostet film i stort utvalg" },
      { label: "Montering", value: "Hos deg / på byggeplass" },
      { label: "Dekningsområde", value: "Hele Vestfold" },
    ],
    process: [
      {
        step: "01",
        title: "Befaring eller bilde",
        body: "Jeg kan komme på befaring, eller du sender meg bilder og mål — så gir jeg deg pris.",
      },
      {
        step: "02",
        title: "Vi velger film",
        body: "Vi finner riktig film for behovet — varmedemping, innsyn eller dekor.",
      },
      {
        step: "03",
        title: "Montering på stedet",
        body: "Jeg kommer ut og monterer på glasset som står der. Ryddig, og uten at dere må flytte ut.",
      },
      {
        step: "04",
        title: "Bedre inneklima",
        body: "Mindre varme, mer privatliv, og bedre å være i.",
      },
    ],
    faq: [
      {
        q: "Kommer du ut til oss?",
        a: "Ja. Privatkunder i nærområdet og næringskunder over hele Vestfold — jeg kommer ut og monterer på stedet.",
      },
      {
        q: "Mister jeg dagslyset med innsynsfilm?",
        a: "Nei. Frostet film demper innsyn, men slipper fortsatt inn lyset.",
      },
      {
        q: "Må jeg bytte vinduer?",
        a: "Nei — filmen monteres på de vinduene du allerede har, og er en rimeligere løsning enn nye vinduer.",
      },
    ],
  },
  "lakkbeskyttelse": {
    slug: "lakkbeskyttelse",
    eyebrow: "Tjeneste",
    title: "Lakkbeskyttelse og",
    titleAccent: "lyktefolie",
    intro:
      "Jeg legger gjennomsiktig film på lakken som tar steinsprut, slitasje og småskader, og folie på lyktene i klar eller sotet variant. Jeg bruker XPEL og holder kurs for dem, så det er faget jeg lærer bort til andre montører. Send meg gjerne et bilde av bilen, så får du pris raskt.",
    heroImage: "/brand/pics_work/porche_behind.webp",
    enquiryHelp: "Send gjerne et bilde, bilmodell og årsmodell. Fortell hvilke deler av bilen du vil beskytte, så finner vi et passende omfang.",
    heroAlt: "Porsche 911 i Simons verksted med lakkbeskyttelse på fronten",
    benefits: [
      {
        title: "Tar støtene for lakken",
        body: "Steinsprut fra veien, slitasje og småskader treffer filmen i stedet for lakken.",
      },
      {
        title: "Skal ikke synes",
        body: "Filmen er gjennomsiktig. Den skal bare ligge der og ta imot, uten å endre farge eller uttrykk.",
      },
      {
        title: "Lyktene også",
        body: "Klar folie beskytter mot riper og steinsprut. Sotet gir et mer tilpasset uttrykk.",
      },
      {
        title: "Monteringen er halve jobben",
        body: "En film er ikke bedre enn den som legger den. Kanter som slipper eller skjæremerker i lakken ødelegger resultatet uansett hvor god folien er — derfor gjør jeg hele jobben selv.",
      },
    ],
    // Overskriften over lista. «Filmtyper jeg jobber med» er sant, men denne
    // døra dekker to ulike steder på bilen — lakken og lyktene — og da sier
    // «det jeg legger på bilen» mer med de samme ordene.
    benefitsHeading: "Derfor lakkbeskyttelse.",
    filmTypesHeading: "Det jeg legger på bilen.",
    filmTypes: [
      {
        name: "Lakkbeskyttelse (PPF)",
        // Ikke merkeliste: «Mercedes AMG, Porsche og Ferrari» sa eksklusivt.
        // Simon tar alt, og ferdighetene gjør at de dyre bilene også kommer.
        body: "Gjennomsiktig film på lakken. Alt fra veteranbil og arbeidsbil til sportsbil.",
      },
      {
        name: "Lyktefolie, klar",
        body: "Beskytter lyktene mot riper og steinsprut uten å endre uttrykket.",
      },
      {
        name: "Lyktefolie, sotet",
        body: "Gir et mer tilpasset uttrykk. Vi finner en grad som holder seg innenfor regelverket.",
      },
    ],
    specs: [
      { label: "Film", value: "XPEL lakkbeskyttelse" },
      { label: "Lyktefolie", value: "Klar eller sotet" },
      { label: "Omfang", value: "Vi avtaler hva som dekkes" },
      { label: "Montering", value: "På verkstedet i Larvik" },
      { label: "Garanti", value: "Kontakt meg for vilkår" },
    ],
    process: [
      {
        step: "01",
        title: "Send bilde + få tilbud",
        body: "Send meg et bilde av bilen og si hva du vil beskytte, så gir jeg deg pris raskt.",
      },
      {
        step: "02",
        title: "Vi avtaler omfanget",
        body: "Front, hele bilen eller bare lyktene — vi finner ut hva som er verdt det for din bil og bruk.",
      },
      {
        step: "03",
        title: "Lever bilen",
        body: "Bilen må være ren og tørr før filmen legges. Vi avtaler tid som passer deg.",
      },
      {
        step: "04",
        title: "Presis montering",
        body: "Jeg gjør jobben selv, fra start til slutt. Rene kanter, ingen bobler, ingen skjæremerker i lakken.",
      },
    ],
    faq: [
      {
        q: "Synes filmen etterpå?",
        a: "Lakkbeskyttelsen er gjennomsiktig og skal ikke synes når den er lagt riktig. Lyktefolie i sotet variant er ment å synes — det er hele poenget med den.",
      },
      {
        q: "Kan jeg vaske bilen som normalt?",
        a: "Ja. Det finnes egne produkter for å vaske film — jeg har XPELs PPF Cleaner på hylla, og kan vise deg hvordan du bruker den.",
      },
      {
        q: "Hvor mye av bilen bør jeg beskytte?",
        a: "Det avhenger av bilen og hvordan du kjører den. Mange tar fronten, som er der steinsprutet treffer. Ring meg, så gir jeg deg et ærlig råd.",
      },
      {
        q: "Er sotet lyktefolie lovlig?",
        a: "Det er grenser for hvor mye lys lyktene kan miste. Jeg veileder deg slik at det blir lovlig — si hva du ser for deg, så finner vi en grad som går.",
      },
    ],
    related: {
      label: "Bilpleie",
      title: "Produktene står på hylla",
      body: "XPELs Superior Car Care-serie — vask, interiør, glass og lakkpleie, inkludert PPF Cleaner til filmen. Jeg selger den ikke på nett, men står du på Hegdal er det bare å komme innom og teste.",
      href: "/bilpleie",
      cta: "Se produktene",
    },
  },
};
