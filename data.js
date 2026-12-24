// Original characters. Add entries here to expand the roster.
export const CHARS = {
 kael:{name:'Kael Emberfist',icon:'🔥',rarity:'Common',el:'Fire',hp:110,atk:24,def:12,spd:14,special:'Cinder Knuckle',ult:'Phoenix Barrage',story:'A noodle courier who learned to fight protecting his delivery route. Loud and loyal.'},
 mira:{name:'Mira Tidewell',icon:'🌊',rarity:'Uncommon',el:'Water',hp:125,atk:22,def:17,spd:12,special:'Riptide Palm',ult:'Moonpull',story:'A patient lighthouse keeper who hears storms before they form.'},
 bram:{name:'Bram Rootwall',icon:'🌿',rarity:'Rare',el:'Leaf',hp:160,atk:23,def:24,spd:7,special:'Bramble Crush',ult:'Elder Canopy',story:'A gentle gardener bound to a thousand-year seed.'},
 yuna:{name:'Yuna Voltcrest',icon:'⚡',rarity:'Epic',el:'Volt',hp:130,atk:33,def:16,spd:24,special:'Arc Step',ult:'Skybreaker',story:'A rooftop racer chasing the bolt that gave her power. Hates losing.'},
 oren:{name:'Oren Duskveil',icon:'🌙',rarity:'Legendary',el:'Shadow',hp:175,atk:40,def:24,spd:20,special:'Eclipse Edge',ult:'Last Night',story:'A quiet swordsman who remembers a city no map shows.'}
};
export const SPAWN_WEIGHT={Common:50,Uncommon:28,Rare:14,Epic:6,Legendary:2};
export const RECRUIT={Common:.8,Uncommon:.65,Rare:.45,Epic:.3,Legendary:.15};
export const BEATS={Fire:'Leaf',Leaf:'Water',Water:'Fire',Volt:'Shadow',Shadow:'Volt'};
export const PLACES=[
 {icon:'🏫',name:'Starline Academy',item:'Training Token'},
 {icon:'🥋',name:'Iron Lotus Dojo',item:'Ability Scroll',draws:'kael'},
 {icon:'⛩️',name:'Temple of Second Dawn',item:'Awakening Fragment',draws:'oren'},
 {icon:'🍜',name:'Comet Ramen House',item:'Experience Booster'}];
