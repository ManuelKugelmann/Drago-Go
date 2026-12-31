// From class 10 on: the same said with a noun instead of a verb ("weil es regnete" - "wegen des Regens"), and the other way round. The rows are the game's own.
// 'what is said/the same in the other style/two that mean something else'; each group is a rule of tasks/rules.js: which word takes the place of which.
const WITH_NOUN = {
    styleReason: `weil es regnete/wegen des Regens/trotz des Regens/nach dem Regen|weil es laut war/wegen des Lärms/trotz des Lärms/ohne Lärm|weil er krank war/wegen Krankheit/trotz Krankheit/ohne Krankheit
        |weil sie sich freute/aus Freude/trotz der Freude/ohne Freude|weil er neugierig war/aus Neugier/ohne Neugier/trotz der Neugier|weil sie Angst hatte/aus Angst/ohne Angst/trotz der Angst
        |weil es neblig war/wegen des Nebels/trotz des Nebels/nach dem Nebel|weil es stürmte/wegen des Sturms/trotz des Sturms/nach dem Sturm|weil er sich ärgerte/aus Ärger/ohne Ärger/trotz des Ärgers`,
    styleAgainst: `obwohl es regnete/trotz des Regens/wegen des Regens/nach dem Regen|obwohl es kalt war/trotz der Kälte/wegen der Kälte/vor der Kälte|obwohl es laut war/trotz des Lärms/wegen des Lärms/ohne den Lärm
        |obwohl es verboten ist/trotz des Verbots/wegen des Verbots/nach dem Verbot|obwohl sie warnte/trotz der Warnung/wegen der Warnung/ohne Warnung|obwohl es heiß war/trotz der Hitze/wegen der Hitze/nach der Hitze
        |obwohl er sich bemühte/trotz aller Mühe/ohne Mühe/dank seiner Mühe|obwohl sie stritten/trotz des Streits/wegen des Streits/ohne Streit`,
    styleTime: `bevor sie aßen/vor dem Essen/nach dem Essen/beim Essen|nachdem sie gegessen hatten/nach dem Essen/vor dem Essen/beim Essen|als sie aßen/beim Essen/vor dem Essen/nach dem Essen
        |bevor der Zug abfuhr/vor der Abfahrt/nach der Abfahrt/seit der Abfahrt|als der Zug ankam/bei der Ankunft/vor der Ankunft/seit der Ankunft
        |nachdem das Spiel aus war/nach dem Spielende/vor dem Spielende/bis zum Spielende|bevor die Sonne aufgeht/vor Sonnenaufgang/nach Sonnenaufgang/bei Sonnenaufgang
        |als er sprach/bei seiner Rede/vor seiner Rede/nach seiner Rede|als er erwachte/beim Erwachen/vor dem Erwachen/bis zum Erwachen`,
    styleStays: `bis sie zurückkehrt/bis zur Rückkehr/seit der Rückkehr/nach der Rückkehr|seit er umgezogen ist/seit dem Umzug/bis zum Umzug/vor dem Umzug|seit sie geboren wurde/seit der Geburt/vor der Geburt/bis zur Geburt
        |bis er heimkam/bis zur Heimkehr/seit der Heimkehr/vor der Heimkehr|seit sie gesiegt hat/seit ihrem Sieg/vor ihrem Sieg/bis zu ihrem Sieg`,
    styleAim: `um sich zu erholen/zur Erholung/trotz der Erholung/nach der Erholung|um zu üben/zum Üben/beim Üben/nach dem Üben|damit alle sicher sind/zur Sicherheit/trotz Sicherheit/ohne Sicherheit|um sich zu erinnern/zur Erinnerung/ohne Erinnerung/aus der Erinnerung
        |um sie zu begrüßen/zur Begrüßung/nach der Begrüßung/vor der Begrüßung|um Energie zu sparen/zum Energiesparen/beim Energiesparen/ohne Energiesparen|um es zu klären/zur Klärung/ohne Klärung/nach der Klärung
        |um ihn zu schützen/zu seinem Schutz/trotz des Schutzes/ohne seinen Schutz`,
    styleIf: `falls es brennt/bei Feuer/ohne Feuer/nach dem Feuer|wenn es regnet/bei Regen/ohne Regen/trotz des Regens|falls er zustimmt/bei Zustimmung/ohne Zustimmung/trotz Zustimmung|falls jemand krank wird/bei Krankheit/trotz Krankheit/nach Krankheit
        |falls es glatt ist/bei Glätte/trotz Glätte/ohne Glätte|wenn man Fieber hat/bei Fieber/ohne Fieber/trotz Fieber|falls Gefahr droht/bei Gefahr/trotz der Gefahr/ohne Gefahr`,
    styleHow: `indem man übt/durch Übung/ohne Übung/trotz der Übung|indem er fragte/durch Fragen/ohne Fragen/trotz der Fragen|ohne dass sie half/ohne ihre Hilfe/dank ihrer Hilfe/trotz ihrer Hilfe|indem man vergleicht/durch Vergleichen/ohne Vergleich/vor dem Vergleich
        |ohne zu zögern/ohne Zögern/nach langem Zögern/trotz des Zögerns|indem man es wiederholt/durch Wiederholung/ohne Wiederholung/trotz Wiederholung|ohne dass sie grüßte/ohne Gruß/nach dem Gruß/trotz des Grußes`,
};
const WITH_VERB = {
    styleReason: 'wegen des Regens/weil es regnete/obwohl es regnete/bevor es regnete|aus Freude/weil er sich freut/bis er sich freut/ehe er sich freut|wegen der Kälte/weil es kalt war/obwohl es kalt war/bis es kalt war|aus Angst/weil er Angst hat/bis er Angst hat/ehe er Angst hat',
    styleAgainst: 'trotz des Regens/obwohl es regnete/weil es regnete/bevor es regnete|trotz der Müdigkeit/obwohl er müde war/weil er müde war/bis er müde war|trotz des Lärms/obwohl es laut war/weil es laut war/bis es laut war|trotz der Eile/obwohl es eilte/weil es eilte/bevor es eilte',
    styleTime: 'vor der Abreise/bevor er abreist/wenn er abreist/weil er abreist|vor dem Aufstehen/bevor sie aufsteht/wenn sie aufsteht/weil sie aufsteht|beim Kochen/als er kochte/bevor er kochte/weil er kochte',
    styleStays: 'bis zur Ankunft/bis er ankommt/weil er ankommt/wenn er ankommt|seit der Abreise/seit er weg ist/bis er weg ist/ehe er weg ist',
    styleAim: 'zur Beruhigung/um zu beruhigen/ohne zu beruhigen/statt zu beruhigen|zum Lernen/um zu lernen/ohne zu lernen/statt zu lernen|zur Kontrolle/um zu prüfen/ohne zu prüfen/statt zu prüfen',
    styleIf: 'bei Regen/wenn es regnet/obwohl es regnet/bevor es regnet|bei Gefahr/wenn Gefahr droht/bis Gefahr droht/bevor Gefahr droht|bei Dunkelheit/wenn es dunkel ist/bis es dunkel ist/ehe es dunkel ist',
    styleHow: 'durch Übung/indem man übt/ohne zu üben/bevor man übt|ohne Zögern/ohne zu zögern/weil er zögert/bis er zögert|durch Drehen/indem man dreht/ohne zu drehen/bevor man dreht',
};
const HINT = 'Was steckt darin: Grund, Gegengrund, Zeit, Ziel, Bedingung oder Art und Weise?';
const rowsOf = (groups, asks) => Object.entries(groups).flatMap(([rule, rows]) => rows.split('|').map((row) => { const [word, ...forms] = row.trim().split('/'); return { word, forms, rule, asks, hint: HINT, why: 'Das ist „{answer}“. {rule}' }; }));
export const NOMINAL_STYLE = [...rowsOf(WITH_NOUN, 'Wie sagt man das mit einem Nomen?  „{word}“'), ...rowsOf(WITH_VERB, 'Wie sagt man das mit einem Verb?  „{word}“')];
