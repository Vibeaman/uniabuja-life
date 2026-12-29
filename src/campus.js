// The University of Abuja's faculties, as its own website lists them, with the courses people are admitted to.
// `site` is the campus building where that faculty holds its lectures: some of them share one.
// A course keeps its code for good, because saves and the department group chats use it.
export const FACULTIES = {
  agric: { name: 'Faculty of Agriculture', site: 'agric', depts: [['Agriculture', 'AGR'], ['Agricultural Economics', 'AEC'], ['Agricultural Extension & Rural Sociology', 'AXR'], ['Agronomy', 'AGY'], ['Animal Science', 'ANS'], ['Crop Protection', 'CPT'], ['Crop Science', 'CPS'], ['Dairy Science', 'DRS'], ['Fisheries & Aquaculture', 'FAW'], ['Food Science & Technology', 'FST'], ['Forestry & Bioresources', 'FBR'], ['Horticulture & Landscaping', 'HTL'], ['Soil Science', 'SSC']] },
  arts: { name: 'Faculty of Arts', site: 'arts', depts: [['Arabic Studies', 'ARB'], ['Christian Religious Studies', 'CRS'], ['English & Literary Studies', 'ENG'], ['History & Diplomatic Studies', 'HIS'], ['Islamic Studies', 'ISS'], ['Linguistics & African Languages', 'LIN'], ['Philosophy', 'PHL'], ['Theatre Arts', 'THA']] },
  basicmed: { name: 'Faculty of Basic Medical Sciences', site: 'healthsci', depts: [['Anatomy', 'ANA'], ['Human Physiology', 'HPS'], ['Medical Biochemistry', 'MBC']] },
  clinical: { name: 'Faculty of Clinical Sciences', site: 'healthsci', depts: [['Dental Surgery', 'DEN'], ['Medicine & Surgery', 'MED']] },
  comm: { name: 'Faculty of Communication & Media Studies', site: 'arts', depts: [['Advertising', 'ADV'], ['Broadcasting', 'BRD'], ['Development Communication', 'DCS'], ['Film & Multimedia Studies', 'FMS'], ['Information & Media Studies', 'IMS'], ['Journalism & Media Studies', 'JMS'], ['Public Relations', 'PRL'], ['Strategic Communication', 'STC']] },
  education: { name: 'Faculty of Education', site: 'education', depts: [['Agricultural Science Education', 'EAG'], ['Arabic Education', 'EAR'], ['Biology Education', 'EBI'], ['Chemistry Education', 'ECH'], ['Economics Education', 'EEC'], ['Educational Management & Planning', 'EDM'], ['English Education', 'EEN'], ['Environmental Education', 'EEV'], ['Geography Education', 'EGE'], ['Guidance & Counselling', 'GCE'], ['History Education', 'EHI'], ['Integrated Science Education', 'EIN'], ['Islamic Studies Education', 'EIS'], ['Library & Information Science', 'LIS'], ['Mathematics Education', 'EMA'], ['Physics Education', 'EPH'], ['Primary Education Studies', 'EPR'], ['Social Studies Education', 'ESS']] },
  engineering: { name: 'Faculty of Engineering', site: 'engineering', depts: [['Aeronautical Engineering', 'AAE'], ['Agricultural Engineering', 'ABE'], ['Chemical Engineering', 'CHE'], ['Civil Engineering', 'CVE'], ['Electrical/Electronic Engineering', 'EEE'], ['Mechanical Engineering', 'MEE'], ['Railway Engineering', 'RWE']] },
  envsci: { name: 'Faculty of Environmental Sciences', site: 'envsci', depts: [['Architecture', 'ARC'], ['Building', 'BLD'], ['Estate Management', 'ESM'], ['Industrial Design', 'IND'], ['Quantity Surveying', 'QSV'], ['Surveying & Geoinformatics', 'SVG'], ['Urban & Regional Planning', 'URP']] },
  law: { name: 'Faculty of Law', site: 'law', depts: [['Law', 'LAW'], ['Islamic Law', 'ISL']] },
  life: { name: 'Faculty of Life Sciences', site: 'science', depts: [['Biochemistry', 'BCH'], ['Biology', 'BIO'], ['Botany (Plant Science)', 'BOT'], ['Microbiology', 'MCB'], ['Zoology', 'ZOO']] },
  mgmt: { name: 'Faculty of Management Sciences', site: 'mgmt', depts: [['Accounting', 'ACC'], ['Banking & Finance', 'BFN'], ['Business Administration', 'BUS'], ['Entrepreneurship Studies', 'ENT'], ['Public Administration', 'PAD'], ['Tourism & Hospitality Management', 'THM']] },
  allied: { name: 'Faculty of Nursing & Allied Health Sciences', site: 'healthsci', depts: [['Audiology & Speech Therapy', 'ASL'], ['Environmental Health Science', 'EHS'], ['Medical Laboratory Science', 'MLS'], ['Nursing Science', 'NSC'], ['Physiotherapy', 'PHT']] },
  pharm: { name: 'Faculty of Pharmaceutical Sciences', site: 'healthsci', depts: [['Pharmacy', 'PHM']] },
  physical: { name: 'Faculty of Physical Sciences', site: 'science', depts: [['Chemistry', 'CHM'], ['Computer Science', 'CSC'], ['Cyber Security', 'CYB'], ['Geology & Mining', 'GLY'], ['Information Technology', 'IFT'], ['Mathematics', 'MTH'], ['Physics', 'PHY'], ['Software Engineering', 'SEN'], ['Statistics', 'STA']] },
  socsci: { name: 'Faculty of Social Sciences', site: 'socsci', depts: [['Economics', 'ECO'], ['Geography & Environmental Management', 'GEO'], ['Political Science & International Relations', 'POL'], ['Psychology', 'PSY'], ['Sociology', 'SOC']] },
  vet: { name: 'Faculty of Veterinary Medicine', site: 'vet', depts: [['Veterinary Medicine', 'VET']] },
};
// Offered in the game before; people in them keep their place, but nobody new can choose them.
const RETIRED = { REL: ['Religious Studies', 'arts'], SED: ['Science Education', 'education'], DTS: ['Data Science', 'physical'], GPH: ['Geophysics', 'physical'], ICH: ['Industrial Chemistry', 'physical'], PHS: ['Public Health', 'allied'] };
const COURSES = new Map(Object.entries(FACULTIES).flatMap(([id, f]) => f.depts.map(([name, code]) => [code, { code, name, faculty: id, site: f.site }])));
for (const [code, [name, id]] of Object.entries(RETIRED)) COURSES.set(code, { code, name, faculty: id, site: FACULTIES[id].site, retired: true });
export const courseByCode = (code) => COURSES.get(code) || null;
// `s.faculty` is the building a student's lectures hold in; their real faculty follows from their course.
export const facultyOf = (s) => { const c = courseByCode(s.deptCode); return c ? { id: c.faculty, ...FACULTIES[c.faculty] } : Object.values(FACULTIES).find((f) => f.site === s.faculty) || FACULTIES.physical; };
// Puts a student in a course.
export function enrolIn(s, code) {
  const c = courseByCode(code); if (!c) return false;
  if (s.classElection && s.classElection.dept === s.dept && s.deptCode === code) Object.assign(s.classElection, { dept: c.name, faculty: c.site });
  Object.assign(s, { dept: c.name, deptCode: code, faculty: c.site }); return true;
}

export const AREAS = [
  { id: 'giri', name: 'Giri', fare: 300, mins: 15, blurb: 'Off-campus Giri area. The geographic map uses Giri Junction as a reference; your lodge is fictional. Travel fare and time are game estimates.' },
  { id: 'iddo', name: 'Iddo', fare: 400, mins: 20, blurb: 'Off-campus Iddo area. The geographic map uses Iddo Sarki as a reference; your lodge is fictional. Travel fare and time are game estimates.' },
  { id: 'gwagwalada', name: 'Gwagwalada', fare: 600, mins: 35, blurb: 'The big town near campus: home of the mini campus, the market, shawarma spots and nightlife.' },
];

export const CAMPUS_FARE = 100;
export const CAMPUS_RIDE_MINS = 5;
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

function seeded(str) {
  let h = 2166136261;
  for (const c of str) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const ttCache = new Map();
export function timetable(code) {
  if (ttCache.has(code)) return ttCache.get(code);
  const r = seeded(code);
  const courses = [`${code} 101`, `${code} 103`, `${code} 105`, `${code} 107`, 'GST 111'];
  const tt = WEEKDAYS.map((_, d) => {
    const slots = [8, 10, 12, 14].sort(() => r() - 0.5).slice(0, 2).sort((a, b) => a - b);
    return slots.map((start, k) => ({ start, code: courses[(d * 2 + k + Math.floor(r() * 5)) % courses.length] }));
  });
  ttCache.set(code, tt);
  return tt;
}

export function lectureNow(s) {
  const d = (s.day - 1) % 7;
  if (d > 4) return null;
  const h = s.minutes / 60;
  return timetable(s.deptCode)[d].find((l) => h >= l.start - 0.25 && h < l.start + 0.75) || null;
}

export function nextLecture(s) {
  const h = s.minutes / 60;
  for (let i = 0; i < 8; i++) {
    const d = (s.day - 1 + i) % 7;
    if (d > 4) continue;
    const l = timetable(s.deptCode)[d].find((x) => i > 0 || x.start + 0.75 > h);
    if (l) return `${l.code} · ${i === 0 ? 'today' : WEEKDAYS[d]} ${String(l.start).padStart(2, '0')}:00`;
  }
  return 'none this week';
}
