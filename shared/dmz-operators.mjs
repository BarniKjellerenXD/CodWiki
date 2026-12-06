const quickReactionForce = 'South Korean Quick Reaction Force'
const strikeCell = 'Valeria’s Strike Cell'
const shadowCompany = 'Shadow Company'
const jsof = 'JSOF'

function operator(name, access, unlock, faction = null, note = null) {
  return { name, access, unlock, faction, note }
}

// Access methods come from the publisher's roster, Prestige documentation,
// and published Season 1 unlocks.
export const dmzOperatorRoster = [
  operator('Min-Hee', 'Starting roster', 'Available immediately', quickReactionForce),
  operator('CTSFO', 'Starting roster', 'Available immediately', quickReactionForce),
  operator('Mil-Sim KSK Arctic', 'Starting roster', 'Available immediately', quickReactionForce),
  operator('UCTF', 'Starting roster', 'Available immediately', quickReactionForce),
  operator('ISOF North', 'Starting roster', 'Available immediately with Army SF Airborne', null, 'JTF2 is a skin for this Operator.'),
  operator('Reece', 'DMZ', 'Reach DMZ level 4', shadowCompany),
  operator('Coffey', 'DMZ', 'Reach DMZ level 9', jsof),
  operator('Simone', 'DMZ', 'Reach DMZ level 15', shadowCompany),
  operator('Hector', 'DMZ', 'Reach DMZ level 19', strikeCell),
  operator('Cho', 'Campaign', 'Finish Mayhem', quickReactionForce),
  operator('Dallas', 'Campaign', 'Finish Hired Gun', shadowCompany),
  operator('Luca', 'Campaign', 'Finish Traffic', strikeCell),
  operator('Oh-Ji', 'Campaign', 'Finish Assassins', strikeCell),
  operator('Kal', 'Campaign', 'Finish Defection', quickReactionForce),
  operator('Dunn', 'Campaign', 'Finish Counter Attack', jsof),
  operator('West', 'Campaign', 'Finish Losing Ground', jsof),
  operator('Park', 'Campaign', 'Finish Decapitation', quickReactionForce),
  operator('Blackwell', 'Multiplayer', 'Get 3 Operator eliminations without dying on 10 separate occasions', jsof),
  operator('Jae', 'Multiplayer', 'Get 50 hipfire Operator eliminations', quickReactionForce),
  operator('Velikan', 'Multiplayer', 'Get 15 Operator double kills or better', shadowCompany),
  operator('Valen', 'Multiplayer', 'Get 20 longshot Operator eliminations', strikeCell),
  operator('Zimo', 'Multiplayer', 'Get 50 headshot Operator eliminations', quickReactionForce),
  operator('Ju Kwon', 'Career Prestige', 'Reach Prestige Master level 1,000 (Prestige Legend)', quickReactionForce),
  operator('Ghost', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('Blix', 'Vault Edition', 'Included with Vault Edition and offered as a Season 1 Battle Pass instant reward', quickReactionForce),
  operator('Valeria', 'Vault Edition', 'Included with Vault Edition', strikeCell),
  operator('Price', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('SAS', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('South Korean SF', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('COM FST', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('KSK Amphibious', 'Vault Edition', 'Included with Vault Edition', quickReactionForce),
  operator('Hunter Killer', 'Pre-order', 'Digital Standard or Vault Edition pre-order bonus', quickReactionForce),
  operator('Kyle', 'Store', 'Call of Duty Endowment Valor Pack', quickReactionForce),
  operator('XERO', 'Season 1', 'Season 1 BlackCell instant reward', 'BlackCell'),
  operator('Klaus', 'Season 1 Reloaded', 'War on Christmas Event Pass Premium Track'),
  operator('CDL Male', 'Season 1 Reloaded', 'Home and Away variants in the 2027 Call of Duty League Launch Pack'),
  operator('CDL Female', 'Season 1 Reloaded', 'Home and Away variants in the 2027 Call of Duty League Launch Pack'),
  operator('Gunther', 'Season 1 Reloaded', 'Announced for the Gunther Ultra Skin Reactive bundle', null, 'Check the in-game Store for availability.'),
]

export const dmzOperatorSources = [
  { label: 'Call of Duty · Launch roster and unlocks', date: '19 Oct 2026', url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-launch-multiplayer-operators-weapons-equipment-create-a-class' },
  { label: 'Activision Support · Prestige Legend and Ju Kwon', url: 'https://support.activision.com/modern-warfare-4/articles/prestige-in-modern-warfare-4' },
  { label: 'Call of Duty · Season 1 BlackCell and Battle Pass', date: '28 Oct 2026', url: 'https://www.callofduty.com/blog/2026/10/call-of-duty-modern-warfare-4-warzone-season-1-announcement' },
  { label: 'Call of Duty · Reloaded Event Pass and store bundles', date: '1 Dec 2026', url: 'https://www.callofduty.com/blog/2026/12/call-of-duty-modern-warfare-4-warzone-season-1-reloaded-announcement' },
  { label: 'Infinity Ward · Season 1 rename for the JTF2 base Operator', date: '11 Nov 2026', url: 'https://www.callofduty.com/patchnotes/2026/11/call-of-duty-modern-warfare-4-season-1-patch-notes#nov11' },
  { label: 'DMZHub · ISOF North and its skins', url: 'https://dmzhub.gg/operators/isof-north' },
  { label: 'DMZHub · DMZ+ skin catalogue', url: 'https://dmzhub.gg/operators' },
]
