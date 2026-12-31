// Short talks in Italian: what somebody says, and which of three answers fits. By the class from which on a row is asked.
// what is said = in German | the answer = in German | two answers that do not fit
const ROWS = {
    3: `Grazie!=Danke! | Prego!=Gern geschehen! | Buonanotte! | Aiuto!
        Come stai?=Wie geht’s? | Sto bene.=Mir geht es gut. | Mi chiamo Leo. | Ho nove anni.
        Come ti chiami?=Wie heißt du? | Mi chiamo Leo.=Ich heiße Leo. | Sto bene. | Ho nove anni.
        Quanti anni hai?=Wie alt bist du? | Ho nove anni.=Ich bin neun. | Sto bene. | Ho fame.
        Dove abiti?=Wo wohnst du? | A Monaco.=In München. | A domani. | A presto.
        Hai fame?=Hast du Hunger? | Sì, ho fame.=Ja, ich habe Hunger. | Sì, è rosso. | Sì, ho un cane.
        Di che colore è?=Welche Farbe hat es? | È rosso.=Es ist rot. | È un cane. | È lunedì.
        Che cos’è?=Was ist das? | È una mela.=Das ist ein Apfel. | Sto bene. | È lunedì.
        Chi è?=Wer ist das? | È mio fratello.=Das ist mein Bruder. | È una mela. | È rosso.`,
    4: `Che giorno è oggi?=Welcher Tag ist heute? | È lunedì.=Es ist Montag. | È rosso. | È un gatto.
        Ti piace la pizza?=Magst du Pizza? | Sì, mi piace.=Ja, ich mag sie. | Sì, ti piace. | Sì, sto bene.
        Hai un cane?=Hast du einen Hund? | No, ho un gatto.=Nein, ich habe eine Katze. | No, sei un gatto. | No, sono un gatto.
        Quanto fa due più tre?=Wie viel ist 2 + 3? | Cinque.=Fünf. | Quattro. | Sei.
        Di dove sei?=Woher kommst du? | Sono di Monaco.=Ich bin aus München. | Vado a Monaco. | Sono a scuola.
        Dov’è il gatto?=Wo ist die Katze? | Sotto il tavolo.=Unter dem Tisch. | Alle tre. | È nero.`,
    5: `Che ore sono?=Wie spät ist es? | Sono le tre.=Es ist drei Uhr. | È lunedì. | Ho tre anni.
        Quando vieni?=Wann kommst du? | Alle tre.=Um drei Uhr. | A scuola. | Sono le tre.
        Con chi giochi?=Mit wem spielst du? | Con Anna.=Mit Anna. | Con la palla. | A casa.
        Che tempo fa?=Wie ist das Wetter? | Piove.=Es regnet. | Alle due. | Sto bene.
        Vuoi un gelato?=Möchtest du ein Eis? | Sì, grazie!=Ja, danke! | Sì, è un gelato. | Sì, ho un gelato.
        Che cosa fai?=Was machst du? | Leggo un libro.=Ich lese ein Buch. | Sono le due. | È un libro.`,
    6: `Quanto costa?=Wie viel kostet das? | Due euro.=Zwei Euro. | Due ore. | Due anni.
        Parli italiano?=Sprichst du Italienisch? | Sì, un po’.=Ja, ein bisschen. | Sì, due euro. | Sì, a Roma.
        Dove vai?=Wohin gehst du? | Vado al mare.=Ich fahre ans Meer. | Vengo dal mare. | È il mare.
        A che ora mangi?=Um wie viel Uhr isst du? | Alle otto.=Um acht Uhr. | Sono le otto. | Otto ore.`,
};

/** Items of the kind italianPhrase, each with its own question. */
export const TALK = Object.entries(ROWS).flatMap(([from, rows]) => rows.split('\n').map((row) => {
    const [[word, means], [right, said], ...wrong] = row.split('|').map((cell) => cell.trim().split('=')), forms = [right, ...wrong.map(([text]) => text)];
    return { from: Number(from), word, forms, asks: 'Welche Antwort passt?  „{word}“', set: 'talk', hint: `Das heißt: „${means}“`, why: `„{word}“ heißt „${means}“, „{answer}“ heißt „${said}“.` };
}));
