// Italian grammar for classes 8 to 13: more sentences with a gap, by the grade from which they are asked and the rule behind them (data/tasks/rules.js). The game's own sentences.
// 'sentence/right/wrong/wrong|…': only one of the three makes an Italian sentence that says something.
const gaps = (from, rows) => Object.entries(rows).flatMap(([rule, list]) => list.split('|').map((row) => {
    const [text, ...forms] = row.split('/');
    return { from, text, forms, rule };
}));

export const UPPER_GAPS = [
    ...gaps(8, {
        reflexive: 'Luca si ___ svegliato tardi./è/ha/sono|Vi ___ divertiti alla festa?/siete/avete/sono|Le ragazze si ___ vestite in fretta./sono/hanno/è|Ci ___ incontrati al parco./siamo/abbiamo/siete|Stamattina mi ___ lavato i capelli./sono/ho/è',
        ce: '___ molte stelle in cielo./Ci sono/C’è/Ci siamo|Oggi ___ il sole./c’è/ci sono/ci siamo|Nel frigo ___ tre uova./ci sono/c’è/ci siamo|Dietro la casa ___ un giardino./c’è/ci sono/ci siamo',
        nonMai: 'Non conosco ___ in questa città./nessuno/qualcuno/ognuno|Non arrivo ___ in ritardo./mai/niente/nessuno|Non bevo ___ a colazione./niente/nessuno/qualcuno|Non siamo ___ stati in Grecia./mai/niente/nessuno',
        vorrei: '___ un chilo di mele, per favore./Vorrei/Voglia/Volere|Buonasera, ___ una camera per due notti./vorrei/voglia/volere|Buongiorno, ___ un francobollo./vorrei/voglia/volere',
        commandOne: 'Sara, ___ la mia mano!/prendi/prende/prendere|Marco, ___ la finestra!/chiudi/chiude/chiudere|Nico, ___ più veloce!/corri/corre/correre|Anna, ___ che musica!/senti/sente/sentire',
        commandMany: 'Ragazzi, ___ i libri!/aprite/apri/aprire|Bambini, ___ piano!/parlate/parla/parlare|Ragazzi, ___ un momento!/aspettate/aspetta/aspettare|Bambine, ___ il latte!/bevete/bevi/bere',
        stare: 'Che cosa stai ___?/facendo/fare/fatto|Sto ___ la musica./ascoltando/ascoltare/ascoltato|Stanno ___ la tv./guardando/guardare/guardato|Il treno sta ___./arrivando/arrivare/arrivato',
    }),
    ...gaps(9, {
        futuro: 'Fra un mese ___ dodici anni./avrò/avevo/ho avuto|Domani sera ___ una pizza./mangeremo/mangiavamo/abbiamo mangiato|L’estate prossima ___ in Italia./andranno/andavano/sono andati|Domani il tempo ___ bello./sarà/era/è stato|'
            + 'Fra due anni Marco ___ a Roma./abiterà/abitava/ha abitato|La settimana prossima ti ___./chiamerò/chiamavo/ho chiamato',
        congiuntivo: 'Penso che Luca ___ stanco./sia/è/essere|Spero che voi ___ tempo./abbiate/avete/avere|Voglio che tu mi ___./ascolti/ascolta/ascoltare|Credo che loro ___ in vacanza./siano/sono/essere|'
            + 'Non penso che lei ___ la risposta./sappia/sa/sapere|Spero che domani non ___./piova/piove/piovere',
        piuDi: 'La mia borsa è ___ pesante della tua./più/molto/tanto|Oggi fa ___ freddo di ieri./più/molto/tanto|Il gatto è ___ piccolo del cane./più/molto/tanto|Una bici è ___ veloce di un’auto./meno/molto/tanto|Tu sei ___ paziente di me./più/molto/tanto',
        migliore: 'Il tuo disegno è ___ del mio./migliore/buono/bene|Questo gelato è ___ di quello./migliore/buono/bene|Sara è la mia ___ amica./migliore/bene/meglio|È il film ___ dell’anno./migliore/bene/meglio',
        mente: 'Marco parla ___./chiaramente/chiara/chiari|Lui ha risposto ___./correttamente/corretto/corretta|Devi leggere ___ il testo./attentamente/attenzione/attente|La porta si apre ___./facilmente/facili/facilità|Lei sorride ___./dolcemente/dolci/dolcezza',
        bene: 'Tu parli ___ l’italiano./bene/buono/buona|Non vedo ___ senza occhiali./bene/buono/buona|La nonna cucina molto ___./bene/buona/buono|Questo lavoro è fatto ___./bene/buono/buona',
        some: 'Prendo ___ acqua./dell’/del/della|Ho comprato ___ arance./delle/degli/dei|Ci sono ___ studenti in classe./degli/dei/delle|Mangio ___ biscotti./dei/degli/delle|Vuoi ___ insalata?/dell’/del/dello|Metto ___ sale nella zuppa./del/dello/della',
        ci: 'Vai a scuola a piedi? No, ___ vado in bici./ci/ne/lo|Sei stato a Napoli? Sì, ___ sono stato./ci/ne/la|Andate al cinema? Sì, ___ andiamo stasera./ci/ne/li|Ti piace il parco? Sì, ___ vado ogni giorno./ci/ne/lo|Abiti a Verona? Sì, ___ abito da un anno./ci/ne/lo',
        ne: 'Quante mele vuoi? ___ voglio due./Ne/Ci/Le|Hai fratelli? Sì, ___ ho due./ne/ci/li|Che bella torta! ___ prendo una fetta./Ne/Ci/La|Quanti anni hai? ___ ho dodici./Ne/Ci/Li|Avete uova? Sì, ___ abbiamo sei./ne/ci/le',
        cui: 'È la città in ___ sono nato./cui/che/chi|Il film di ___ parli è vecchio./cui/che/chi|L’amica a ___ scrivo vive a Roma./cui/che/chi|La sedia su ___ sei seduto è rotta./cui/che/chi|Ecco il motivo per ___ sono qui./cui/che/chi',
        verbA: 'Mia sorella impara ___ nuotare./a/di/per|Hai finito ___ fare i compiti?/di/a/in|Provo ___ spiegarti tutto./a/di/per|Cerchiamo ___ arrivare presto./di/a/per|Comincia ___ piovere./a/di/per|Speriamo ___ vincere la partita./di/a/per',
        imperfetto: 'Da piccolo ___ paura del buio./avevo/avrò/avrei|Mentre ___, ascoltavo la radio./studiavo/ho studiato/studierò|Da bambini ___ sempre al mare./andavamo/andremo/andiamo|Mentre ___, è suonato il telefono./dormivo/ho dormito/dormirò|'
            + 'Quando ero piccola, ___ un gatto./avevo/avrò/ho|Ieri alle otto ___ già a letto./ero/sarò/sarei',
        commandPolite: 'Signora, ___ qui!/guardi/guarda/guardare|Signore, ___ a destra!/giri/gira/girare|Scusi, ___ più piano, per favore!/parli/parla/parlare|Signora, ___ questo numero!/chiami/chiama/chiamare|Signore, ___ bene la domanda!/ascolti/ascolta/ascoltare',
    }),
    ...gaps(10, {
        se: 'Se ___ le ali, volerei./avessi/ho/avrei|Se sapessi cucinare, ti ___ una torta./farei/farò/faccio|Se tu ___ qui, giocheremmo insieme./fossi/sei/saresti|Se non piovesse, ___ a calcio./giocheremmo/giocheremo/giochiamo|'
            + 'Se ___ il numero, lo chiamerei./sapessi/so/saprei|Se vincessi, ___ il mondo./girerei/girerò/giro',
        passivo: 'Il ponte ___ costruito nel 1890./è stato/ha stato/è stata|Il pane ___ fatto ogni mattina./viene/ha/sta|Questa canzone ___ cantata da tutti./è/ha/sta|I compiti ___ corretti dal maestro./vengono/hanno/stanno|'
            + 'La città ___ visitata da molti turisti./è/ha/sta|Le finestre ___ state chiuse./sono/hanno/è',
        teLo: 'Vuoi la penna? ___ presto io./Te la/Ti la/La ti|I libri? ___ porto domani./Te li/Ti li/Li ti|Le foto? ___ mostro subito./Te le/Ti le/Le ti|Non capisci il gioco? ___ spiego./Te lo/Ti lo/Lo ti|Se vuoi il mio numero, ___ do./te lo/ti lo/lo ti',
        giaPrima: 'Quando siamo arrivati, il film ___ già finito./era/ha/sarà|Non avevo fame: ___ già mangiato./avevo/ero/sono|Era triste perché ___ perso le chiavi./aveva/era/è|Dopo che Anna ___ finito, siamo usciti./aveva/era/è|Il treno ___ già partito quando arrivai./era/aveva/ha',
        credevo: 'Pensavo che voi ___ a scuola./foste/siete/sarete|Volevo che tu mi ___./aiutassi/aiuti/aiuterai|Credevo che loro ___ ragione./avessero/hanno/avranno|Speravo che ___ il sole./ci fosse/c’è/ci sarà|Credevo che Luca ___ Anna./conoscesse/conosce/conoscerà',
        farcela: 'Coraggio, ce la ___ anche voi!/farete/andrete/starete|Che bello, ce l’ho ___!/fatta/andata/stata|Noi ce la ___ senza aiuto./facciamo/andiamo/stiamo|Lui non ce la ___ a salire./fa/va/sta|Loro ce la ___ sempre./fanno/vanno/stanno',
        andarsene: 'Perché te ne ___ così presto?/vai/fai/dici|Maria se ne ___ senza salutare./va/fa/dice|Ve ne ___ già?/andate/fate/dite|Gli ospiti se ne ___ a mezzanotte./vanno/fanno/dicono|È noioso qui: me ne ___./vado/faccio/dico',
        benche: 'Benché ___ stanco, studio./sia/sono/sarò|Sebbene ___ freddo, esco./faccia/fa/farà|Prima che tu ___, mangiamo qualcosa./parta/parti/partirai|Benché ___ poco tempo, ti aiuto./abbia/ho/avrò|Torna prima che ___ buio!/sia/è/sarà',
        avrei: 'Senza di te ___ perso la strada./avrei/sarei/ero|Al tuo posto ___ andato a piedi./sarei/avrei/avevo|Ti avrei ___, ma non avevo il telefono./chiamato/chiamare/chiamando|Con un’ora in più ___ finito tutto./avrei/sarei/ero|Noi ___ venuti volentieri, ma pioveva./saremmo/avremmo/abbiamo',
    }),
];
