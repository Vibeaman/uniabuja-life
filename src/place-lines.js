// Little lines about what is going on in each building, shown in turn on the place card.
const LINES = {
  sports: ['Five-a-side is on: red against white', 'Someone is doing laps on the track', 'The stands are loud today', 'Coach is looking for strikers', 'Inter-faculty cup trials this week'],
  cafeteria: ['The rice queue is moving slowly', 'Fresh jollof just came out', 'Every table is full of gist', 'The swallow and egusi is almost finished', 'Somebody is begging for extra meat'],
  library: ['Quiet: people are reading', 'All the good seats are taken', 'The librarian is shushing someone', 'Exam season vibes: everyone is serious', 'Someone fell asleep on a textbook'],
  faculty: ['A lecture is going on', 'The lecturer is writing on the board', 'Students are copying notes fast', 'Someone is selling handouts at the door', 'The class rep is taking attendance'],
  hostel: ['Roommates are gisting', 'Someone is ironing for tomorrow', 'Music is playing down the corridor', 'The porter is checking visitors', 'Light just came back, everyone is charging'],
  lodge: ['The landlord is around today', 'Neighbours are gisting outside', 'A generator is humming somewhere', 'Somebody is frying akara down the street', 'A keke driver is calling for passengers'],
  health: ['The nurse is calling the next person', 'A short queue at the clinic', 'Quiet in the waiting area'],
  senate: ['The queue for the registry is long', 'Someone is chasing a signature', 'Forms everywhere'],
  sug: ['A meeting is going on', 'Posters for the next election are up', 'Someone is making a speech'],
  gate: ['Security is checking IDs', 'Kekes are lining up outside'],
  keke: ['Drivers are calling for passengers', 'A keke just left full'],
  market: ['Traders are calling: "Fine customer, come and buy!"', 'Fresh tomatoes just arrived', 'Somebody is haggling hard over garri', 'Data vendors are shouting MTN, Glo, Airtel!', 'Ankara sellers are folding new fabric'],
  square: ['The square is quiet, perfect for photos', 'Workers are setting up chairs for an event', 'Someone is rehearsing a speech at the dais', 'Friends are gisting in the grandstand'],
  ict: ['A CBT exam is going on: silence!', 'Freshers queueing at the help desk', 'The Wi-Fi is actually fast today', 'Someone forgot their portal password again'],
  halls: ['Six hundred students in one GST class', 'The microphone keeps cutting out', 'Someone is reading alone in the back rows', 'An evening tutorial is filling up'],
  press: ['Fresh past question booklets just came out', 'The binding machine is busy', 'Final year students collecting their projects'],
  snooker: ['Somebody just potted the black', 'The big screen is showing a live match', 'Loud arguments about offside', 'Cold drinks are going fast'],
  minimart: ['Fresh meat pies just came out', 'The till queue is short', 'New stock of noodles arrived'],
  cyber: ['Every computer is taken', 'The printer is jamming again', 'A computer class is going on'],
  privatehostel: ['The generator is humming', 'Residents are gisting in the common room', 'The caretaker is showing a bedspace'],
  mosque: ['Quiet and peaceful inside', 'Students are making ablution', 'The study circle meets this evening', 'Shoes lined up neatly at the door'],
};
const NIGHT = { sports: ['Floodlights on: a late kickabout'], cafeteria: ['Last orders before closing'], library: ['Night readers are in for the long haul'], hostel: ['Lights out soon, the corridor is quieting down'] };
const MORNING = { cafeteria: ['Breakfast rush: bread and tea'], faculty: ['Early students grabbing front seats'], sports: ['Morning joggers are out'] };

LINES.kayzees = LINES.tozy = LINES.harmattan = ['The bass is shaking the glasses.', 'Table four just ordered another bottle.', 'The DJ is reading out names.', 'Somebody is spraying fifty naira notes like it is a wedding.', 'The queue outside is still long.'];
export function placeLines(type, hour = 12) {
  const extra = hour >= 19 || hour < 5 ? NIGHT[type] : hour < 10 ? MORNING[type] : null;
  return [...(extra || []), ...(LINES[type] || [])];
}
