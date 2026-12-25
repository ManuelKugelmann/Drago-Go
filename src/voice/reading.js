// How a text was read aloud: whether all of it was heard, how fluently, with how much melody. Pure: it gets the measures of the voice (listen.js), never
// words or sound. It only ever finds something to praise; what is not there is not told as a fault.
// The syllables are counted as in N. de Jong and T. Wempe, "Praat script to detect syllable nuclei and measure speech rate automatically" (2009):
// tops of the loudness with a dip before them, where there is voice.

export const GAP = 0.02; // s between two measures
export const QUIET = -58; // dB: nothing below this is speech, however still the room is
export const OVER = 9; // dB a voice is over the noise of the room
export const DIP = 2; // dB between two syllables
export const PAUSE = 0.22; // s
const LONG = 0.9; // s
const WHOLE = [0.55, 1.9]; // syllables heard for each one written: the count is rough, and children say "ähm"
const LIVELY = 2.1; // semitones the voice wanders around its middle; who reads word by word on one note has about one
/** Syllables a second that are fluent in grade 1..13. */
const FLUENT = [1.3, 1.9, 2.4, 2.8, 3, 3.2, 3.3, 3.4, 3.5, 3.5, 3.6, 3.6, 3.6];

const VOWELS = { german: /(?:ei|ai|ie|au|eu|äu|aa|ee|oo|[aeiouyäöü])/gi, english: /[aeiouy]+/gi, italian: /[aeiouàèéìòù]+/gi };
/** About how many syllables a text has when it is spoken. */
export const syllablesOf = (text, subject = 'german') => (text.match(VOWELS[subject] ?? VOWELS.german) ?? []).length;
export const sentencesOf = (text) => Math.max(1, (text.match(/[.!?]+(?=["“”»'’]*(\s|$))/g) ?? []).length);

const sorted = (list) => [...list].sort((a, b) => a - b);
const share = (list, part) => sorted(list)[Math.min(list.length - 1, Math.floor(list.length * part))];

function smooth(list, reach) {
    return list.map((_, i) => { const near = list.slice(Math.max(0, i - reach), i + reach + 1); return near.reduce((sum, one) => sum + one, 0) / near.length; });
}

/** measures: [{ loud: dB, pitch: Hz or 0 }], GAP seconds apart. -> { seconds, syllables, pauses: s of each, melody: semitones } */
export function measureVoice(measures) {
    const none = { seconds: 0, syllables: 0, pauses: [], melody: 0 };
    if (measures.length < 10) return none;
    const loud = smooth(measures.map((one) => one.loud), 2), floor = share(loud, 0.08), line = Math.max(QUIET, floor + Math.min(OVER, (share(loud, 0.95) - floor) * 0.4));
    const spoken = loud.map((one) => one > line), first = spoken.indexOf(true), last = spoken.lastIndexOf(true);
    if (first < 0) return none;
    const pauses = [];
    let still = 0, top = -Infinity, dip = Infinity, syllables = 0, rising = true;
    for (let i = first; i <= last; i++) {
        if (spoken[i]) { if (still * GAP >= PAUSE) pauses.push(still * GAP); still = 0; } else still += 1;
        // a syllable counts when the loudness has come up by DIP and goes down by DIP again
        const voiced = measures.slice(Math.max(0, i - 2), i + 3).some((one) => one.pitch);
        if (rising) {
            top = Math.max(top, loud[i]);
            if (loud[i] < top - DIP) { rising = false; dip = loud[i]; if (top > line && (voiced || measures.slice(Math.max(0, i - 8), i).some((one) => one.pitch))) syllables += 1; }
        } else {
            dip = Math.min(dip, loud[i]);
            if (loud[i] > dip + DIP) { rising = true; top = loud[i]; }
        }
    }
    if (rising && top > line) syllables += 1;
    const tones = measures.filter((one, i) => one.pitch && spoken[i]).map((one) => 12 * Math.log2(one.pitch / 100));
    let melody = 0;
    if (tones.length > 20) {
        const middle = share(tones, 0.5), near = tones.filter((one) => Math.abs(one - middle) < 11); // an octave off is a slip of the measure
        melody = Math.sqrt(near.reduce((sum, one) => sum + (one - middle) ** 2, 0) / near.length);
    }
    return { seconds: (last - first + 1) * GAP, syllables, pauses, melody };
}

/**
 * -> { whole, fluent, lively, breath }: heard to its end; as fast as the class reads and without getting stuck; with a voice that goes up and down;
 * with a rest at the end of most sentences. Where not enough was heard nothing is said about the rest.
 */
export function listenTo(measures, { text, subject = 'german', grade }) {
    const voice = measureVoice(measures), written = Math.max(1, syllablesOf(text, subject)), sentences = sentencesOf(text), heard = voice.syllables / written;
    const whole = heard >= WHOLE[0] && heard <= WHOLE[1];
    if (!whole) return { whole, fluent: false, lively: false, breath: false };
    const pace = written / voice.seconds, stuck = voice.pauses.filter((one) => one > LONG).length;
    return {
        whole,
        fluent: pace >= FLUENT[Math.min(12, Math.max(0, Math.round(grade) - 1))] && stuck <= sentences,
        lively: voice.melody >= LIVELY,
        breath: sentences > 1 && voice.pauses.length >= Math.ceil((sentences - 1) * 0.7) && voice.pauses.length <= sentences * 3 + 2,
    };
}

/** What the reading earns on top: one for reading aloud at all, one for each thing that was fine. 0..4 */
export const bonusOf = (heard) => (heard.whole ? 1 + ['fluent', 'lively', 'breath'].filter((one) => heard[one]).length : 0);
