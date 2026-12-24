/* eslint-disable @typescript-eslint/no-unused-vars -- plain browser scripts sharing one global scope */
/* Stock, prices and shop particulars. Edit this file to change what is sold. All prices are in old pence. */

const money = (pounds, shillings, pence = 0) => pounds * 240 + shillings * 12 + pence;
const lsd = d => { const L = Math.floor(d / 240), s = Math.floor(d % 240 / 12), p = d % 12; return [L && `£${L}`, (s || (L && p)) && `${s}s`, p && `${p}d`].filter(Boolean).join(' ') || '0d'; };

const DEPARTMENTS = {
  vapours: { name: 'Vapours', lining: 'teal' },
  measures: { name: 'Measures', lining: 'egg' },
  optics: { name: 'Optics and sound', lining: 'rose' },
  conjuring: { name: 'Conjuring', lining: 'primrose' },
};

/* sends: v = van, t = pneumatic tube (four inches wide at most), d = dream (nothing liquid) */
const ITEMS = [
  { id: 'storm', dept: 'vapours', name: 'Domestic Thunderstorm', price: money(6, 15), sends: 'v',
    text: 'A complete summer storm over a village of six buildings. It breaks most evenings at about six and clears within the hour. The villagers have been told.',
    spec: [['Height', '11 in under glass'], ['Rainfall', '2 in a week'], ['Voltage', 'Enough to lift the hair'], ['Upkeep', 'A saucer of tap water on Sundays']], care: 'Never lift the dome indoors.' },
  { id: 'armillary', dept: 'measures', name: 'Armillary of Unfixed Stars', price: money(24, 0), sends: 'vd',
    text: 'Shows the sky as it will be arranged once the present stars have finished with it. The rings are divided by hand and driven by a weight that falls once a century.',
    spec: [['Height', '22 in'], ['Divisions', 'Quarter of a degree'], ['Winding', 'Once every hundred years'], ['Accuracy', 'Not yet known']], care: 'Loose stars should be returned to the nearest ring.' },
  { id: 'flask', dept: 'vapours', name: 'St Elmo’s Fire in Solution', price: money(1, 8), sends: 'v',
    text: 'Drawn from a ship’s rigging in foul weather and kept in suspension. It reads small print at four feet, burns cold, and dims when somebody lies near it.',
    spec: [['Contents', '1 pint'], ['Light', 'Four candles'], ['Keeps', 'Nine years sealed, one night open'], ['Temper', 'Placid']], care: 'Keep away from masts.' },
  { id: 'hourglass', dept: 'vapours', name: 'Contrary Hourglass', price: money(3, 3), sends: 'vd',
    text: 'The sand falls upward. An hour spent beside it is handed back to you at the end, less four minutes lost to friction.',
    spec: [['Runs for', '60 minutes'], ['Returns', '56 minutes'], ['Sand', 'From a beach that isn’t there yet'], ['Service', 'New sand after 300 turns']], care: 'Two on one table will argue.' },
  { id: 'aetherometer', dept: 'measures', name: 'Pocket Aetherometer', price: money(4, 10), sends: 'vtd',
    text: 'Reads the strength of enchantment in a room, from Still, through Stirring, to Leave. Sensitive enough to find a hex through a nine-inch wall.',
    spec: [['Case', '2½ in, gilt brass'], ['Range', '0 to 40 murmurs'], ['Tolerance', 'Half a murmur'], ['Service', 'Every second year']], care: 'At Leave, do so. The needle can wait.' },
  { id: 'compass', dept: 'measures', name: 'Lost-Property Compass', price: money(2, 12, 6), sends: 'vtd',
    text: 'Ignores north and points to whatever you lost most recently. Think hard about the object for a finer bearing. It can’t be used to find the compass.',
    spec: [['Dial', '2¾ in'], ['Range', '9 miles'], ['Bearing', 'To within one coat pocket'], ['Umbrellas', 'Approximate only']], care: 'Not for use on people who left on purpose.' },
  { id: 'globe', dept: 'optics', name: 'Scrying Globe, Seconds', price: money(5, 5), sends: 'vd',
    text: 'Clear crystal with one small bubble, which is why it’s sold as a second and why it tells the truth. It shows the place you ask about upside down, as any honest lens must.',
    spec: [['Diameter', '5 in'], ['Reach', 'Anywhere that has weather'], ['Image', 'Inverted, in colour'], ['Delay', 'About a minute']], care: 'Cover it at night, or it will watch you back.' },
  { id: 'spectacles', dept: 'optics', name: 'Yesterday Spectacles', price: money(1, 17, 6), sends: 'vtd',
    text: 'Look at a room and see it as it was this time yesterday. Useful for keys, arguments and the question of who moved the ladder.',
    spec: [['Look-back', '24 hours exactly'], ['Frame', 'Gilt wire'], ['Lenses', 'Rose left, sea-green right'], ['Books', 'Not included']], care: 'Fold them before midnight or the day will stick.' },
  { id: 'fork', dept: 'optics', name: 'Fork in the Key of Silence', price: money(0, 18, 6), sends: 'vd',
    text: 'Struck on the knee, it sounds a note that cancels every other note in the room for as long as it rings. The resonance box deepens the quiet.',
    spec: [['Pitch', 'None'], ['Rings for', '90 seconds'], ['Covers', 'One good-sized drawing room'], ['Box', 'Red cedar']], care: 'Warn the pianist.' },
  { id: 'hat', dept: 'conjuring', name: 'Bottomless Hat', price: money(2, 2), sends: 'vd',
    text: 'Silk plush, lined to a depth of nine inches and unlined after that. A ladder is supplied for customers who go in after something.',
    spec: [['Sizes', '6⅝ to 7¾'], ['Depth', 'Sounded to 400 fathoms'], ['Weight', '5 oz, whatever is inside'], ['Rabbits', 'Not supplied, sometimes reported']], care: 'Don’t wear it in a lift.' },
  { id: 'cards', dept: 'conjuring', name: 'Pack of Fifty-Three', price: money(0, 7, 6), sends: 'vtd',
    text: 'Fifty-two cards and the one your audience is thinking of. The last card is a door until it’s needed, and a door again before anyone can check.',
    spec: [['Suits', 'Stars, moons, keys and eyes'], ['Stock', 'Linen, air-cushioned'], ['Marked', 'Only by you'], ['Case', 'Gilt-blocked tuck box']], care: 'Count them after every performance.' },
  { id: 'ink', dept: 'conjuring', name: 'Ink of the Following Day', price: money(0, 4, 6), sends: 'vt',
    text: 'Write tonight and the page stays blank until morning, when the words arrive with the spelling corrected.',
    spec: [['Volume', '2 fl oz'], ['Dries in', 'One day'], ['Colour', 'Oxblood'], ['Quill', 'Included']], care: 'Never sign anything with it on a Sunday.' },
];

const CARRIAGE = {
  van: { key: 'v', name: 'Carrier’s van', time: '3 to 5 days', price: money(0, 2, 6), note: 'Takes anything in the shop, upright, with the driver on speaking terms with it.', why: '' },
  tube: { key: 't', name: 'Pneumatic tube', time: 'Same afternoon', price: money(0, 1), note: 'Within the city, for things no wider than four inches. Stand clear of the hatch.', why: 'too wide for the tube' },
  dream: { key: 'd', name: 'By dream', time: 'Overnight', price: money(0, 10, 6), note: 'Any distance. You wake up holding it. Nothing liquid, because of the bedclothes.', why: 'liquid, so it can’t go by dream' },
};

/* Commission bench. Densities in kg per cubic metre; prices added to the base. */
const BENCH = {
  base: money(0, 18), perInch: money(0, 1), min: 7, max: 16,
  timber: {
    ash: { name: 'Ash', note: 'Willing. Good for daily work.', rho: 690, price: 0, tone: ['#f3e3bd', '#d3b47c', '#8c6a3a'] },
    holly: { name: 'Holly', note: 'Steady and very white.', rho: 750, price: money(0, 2), tone: ['#fffdf0', '#e3dcc0', '#9a916d'] },
    hawthorn: { name: 'Hawthorn', note: 'Quick, and inclined to argue.', rho: 780, price: money(0, 4), tone: ['#eab98c', '#b87344', '#64351c'] },
    bogoak: { name: 'Bog oak', note: 'Slow. Remembers everything.', rho: 870, price: money(0, 9), tone: ['#8d8273', '#4f463c', '#1f1a16'] },
    ebony: { name: 'Ebony', note: 'Heavy, exact, no small talk.', rho: 1120, price: money(0, 14), tone: ['#7a6870', '#2b1f25', '#0b0508'] },
  },
  core: {
    copper: { name: 'Copper wire', note: 'Conducts whatever you give it.', rho: 8960, price: money(0, 3), ink: '#c4653a' },
    silk: { name: 'Moth silk', note: 'Soft in charms, poor in weather.', rho: 1300, price: money(0, 5), ink: '#8dbdb0' },
    iron: { name: 'Meteoric iron', note: 'Strong. Pulls a little to the left.', rho: 7800, price: money(0, 12, 6), ink: '#5b7682' },
    hollow: { name: 'Nothing at all', note: 'For experts, and priced for them.', rho: 0, price: money(1, 1), ink: '#c9d54a' },
  },
  grip: {
    plain: { name: 'Plain taper', note: 'Nothing to notice.', price: 0 },
    beaded: { name: 'Beaded', note: 'Turned rings hold in the wet.', price: money(0, 3) },
    reeded: { name: 'Reeded', note: 'A spiral for the fingers.', price: money(0, 4) },
    knop: { name: 'Knopped', note: 'A weight behind the palm.', price: money(0, 5) },
  },
};
