// More sentences without their comma for classes 9 to 13, by the rule behind it (tasks/rules.js); written for this game. The first ones stand in german-secondary.js.
// 'sentence/word before the comma/two other places, each named by the word before it'. What stands under `insertion` has one of its two commas already.
const ROWS = {
    pointer: `Es macht Spaß im See zu baden./Spaß/macht/zu|Ich warte darauf vom Zug abgeholt zu werden./darauf/warte/zu|Er bat mich darum still zu sein./darum/bat/zu
        Es gelang ihr das Rätsel zu lösen./ihr/das/zu|Wir träumen davon Pferde zu züchten./davon/Wir/zu|Es fiel ihm schwer nicht zu lachen./schwer/ihm/nicht|Sie hat Angst davor laut zu singen./davor/hat/zu`,
    nounGroup: `Er hat den Plan nach Rom zu fahren./Plan/hat/Rom|Sie fasste den Entschluss Ärztin zu werden./Entschluss/fasste/Ärztin|Ich habe keine Lust jetzt zu kochen./Lust/keine/zu
        Er gab mir den Rat mehr zu schlafen./Rat/mir/mehr|Wir haben die Chance das Spiel zu drehen./Chance/haben/Spiel|Sie wagte den Versuch alles zu erklären./Versuch/wagte/alles
        Es war seine Idee im Freien zu essen./Idee/war/zu|Er hatte das Gefühl etwas zu verpassen./Gefühl/hatte/zu`,
    comparing: `Er ist klüger als wir dachten./klüger/ist/als|Es kam anders als wir wollten./anders/als/wir|Der Weg ist weiter als er aussieht./weiter/als/ist|Wir blieben länger als es erlaubt war./länger/als/erlaubt
        Er arbeitet so viel wie er kann./viel/so/wie|Sie singt besser als ich vermutet hatte./besser/als/vermutet|Es war so schön wie alle gesagt hatten./schön/so/wie|Das Haus ist älter als man denkt./älter/als/ist`,
    insertion: `Der Mann, der dort steht ist mein Onkel./steht/dort/ist|Das Buch, das du suchst liegt hier./suchst/du/liegt|Die Frage, ob er kommt bleibt offen./kommt/er/bleibt
        Max, mein bester Freund zieht um./Freund/bester/zieht|Er sagte, dass er müde sei und ging./sei/müde/und|Rom, die Hauptstadt Italiens ist sehr alt./Italiens/die/ist
        Alle, die fertig sind dürfen gehen./sind/fertig/dürfen|Sie hofft, dass es klappt und übt weiter./klappt/es/und|Der Tag, an dem wir ankamen war heiß./ankamen/dem/war
        Unser Hund, ein alter Dackel schläft viel./Dackel/alter/schläft|Das Haus, in dem sie wohnt ist blau./wohnt/sie/ist|Die Idee, im Freien zu essen war gut./essen/Freien/war`,
    group: `Er half mir anstatt nur zuzusehen./mir/half/anstatt|Uns blieb nichts übrig als zu warten./übrig/nichts/als|Um Geld zu sparen fährt sie Rad./sparen/Geld/fährt
        Ohne lange zu überlegen sprang er./überlegen/lange/sprang|Er konnte nichts tun außer zu warten./tun/nichts/außer|Um dich zu verstehen brauche ich Zeit./verstehen/dich/brauche`,
    clause: `Niemand ahnte wie lange es dauern würde./ahnte/lange/Niemand|Er tat so als ob er schliefe./so/als/er|Es hängt davon ab ob alle mitmachen./ab/davon/ob
        Sie ging früh sodass sie pünktlich war./früh/sodass/ging|Mir ist egal was die anderen sagen./egal/was/ist|Er blieb sitzen bis alle fort waren./sitzen/bis/blieb`,
    clauseFirst: `Nachdem alle gegangen waren wurde es still./waren/gegangen/wurde|Ehe man es merkte war der Tag vorbei./merkte/es/war|Seitdem sie übt spielt sie viel besser./übt/sie/spielt
        Hätte er gefragt wäre ich gekommen./gefragt/er/wäre|Indem man Fehler macht lernt man dazu./macht/Fehler/lernt|Sosehr er sich bemühte es half nichts./bemühte/sich/half`,
    whoClause: `Wie es weiterging weiß niemand mehr./weiterging/es/weiß|Warum er ging bleibt sein Geheimnis./ging/er/bleibt|Was gestern galt gilt heute nicht mehr./galt/gestern/gilt|Wen sie meinte war allen klar./meinte/sie/war`,
    pairs: `Je länger er wartete desto müder wurde er./wartete/er/desto|Je weniger Lärm es gibt umso besser./gibt/es/umso|Mal lacht er mal weint er./er/lacht/weint|Halb lachte sie halb weinte sie./sie/lachte/halb`,
    twoSentences: `Die Sonne ging unter es wurde kühl./unter/ging/es|Manche lachten andere schwiegen./lachten/andere/Manche|Ich kam ich sah ihn und ich lief weg./kam/sah/und|Der Wind legte sich das Meer wurde ruhig./sich/legte/Meer`,
    addition: `Viele helfen mit insbesondere die Eltern./mit/helfen/insbesondere|Er kommt morgen und zwar um acht./morgen/kommt/zwar|Alle waren da sogar der Bürgermeister./da/waren/sogar
        Sie mag Obst zum Beispiel Birnen./Obst/mag/Beispiel|Da steht das Schloss ein alter Bau./Schloss/steht/alter`,
};
const FROM = 9, TO = 13;
/** [[from, to, rule, [[sentence, word before the comma, wrong, wrong]]]] */
export const UPPER_COMMAS = Object.entries(ROWS).map(([rule, rows]) => [FROM, TO, rule, rows.split(/\s*\n\s*|\|/).map((row) => row.split('/'))]);
