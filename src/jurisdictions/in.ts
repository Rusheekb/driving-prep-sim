import type { JurisdictionProfile } from '../core/types';

/**
 * India. This profile gives the national position: the Motor Vehicles Act,
 * 1988, the Central Motor Vehicles Rules, 1989 (CMVR) and the Motor Vehicles
 * (Driving) Regulations, 2017. Licences are issued by state transport
 * departments through Regional Transport Offices (RTOs), and states and cities
 * set their own speed limits, local traffic orders, fine amounts and test
 * formats, so local practice can differ from what is modelled here.
 *
 * No national marking scheme is published for the driving test, so the
 * mock-test scoring is an approximation (see roadTest.scoring).
 *
 * Review note (2026-11-24): a draft CMVR amendment published in October 2026
 * proposes raising the learner's test pass mark from 60% to 75%; it was not
 * final at review (known from press reports only).
 *
 * Checked against the pages themselves: the full text of the 2017 Regulations
 * and of the Motor Vehicles Act (sections 4, 8, 9, 14, 112, 134A, 184, 185,
 * 194B, 194E, 199A) in the Indian Kanoon copies, CMVR rules 3, 11, 15 and 138
 * in a state-hosted consolidated copy (which stops at about 2010), and the
 * Parivahan and Delhi Transport Department licence pages. India Code and the
 * Press Information Bureau page could not be opened at review, and the MoRTH
 * and Vikaspedia pages load their text by script, so the official Gazette
 * wording of the Regulations was not read directly.
 */
export const IN: JurisdictionProfile = {
  id: 'in',
  name: 'India',
  country: 'India',
  countryCode: 'IN',
  flag: '🇮🇳',
  licensingAuthority: 'State transport departments through Regional Transport Offices (RTOs); national rules come from the Ministry of Road Transport and Highways (MoRTH)',
  handbookName: 'Motor Vehicles (Driving) Regulations, 2017',
  handbookUrl: 'https://morth.gov.in/en/motor-vehicle-legislation',
  drivingSide: 'left',
  speedUnit: 'km/h',
  // The central maximum for cars is 70 km/h inside municipal limits (S.O. 1522(E), 2018); states and
  // cities post lower limits, commonly 30 on housing streets and 40 to 50 on town roads.
  // 25 km/h is the national figure for signed school, hospital and construction zones.
  speedLimits: {
    residential: 30,
    urban: 40,
    arterial: 50,
    school: 25,
    lot: 10,
  },
  rules: {
    // Driving Regulations 2017, reg. 12: left on red after giving way, unless a sign or signal forbids it.
    turnOnRed: 'allowed_after_stop',
    // Reg. 8: indicate "clearly and in good time"; no distance is laid down.
    signalMinDistanceM: null,
    signalGuidanceDistanceM: 30,
    signalMinTimeLaneChangeS: 3,
    // Reg. 17 requires "sufficient distance" and gives no figure; two seconds is common police advice.
    followingGapS: 2,
    // Reg. 9: vehicles approaching from the right have the right of way at uncontrolled junctions.
    uncontrolledPriority: 'priority_to_right',
    allWayStops: false,
    roundabout: {
      // Reg. 10: follow the left-turn procedure when leaving; signal lane changes inside.
      signalOnExit: true,
      signalOnApproach: 'none',
    },
    // Reg. 39: slow down, stop and give way to pedestrians at an uncontrolled crossing.
    pedestrianPriority: 'on_or_waiting',
    trafficLightSequence: 'red_green_amber',
    headlightsInRain: false,
    notes: [
      'At a red signal, stop behind the stop line. The national driving regulations let you turn left on red after giving way to traffic coming from your right and to people and cyclists crossing on your left, unless a sign or signal forbids it. Cities differ: some bar the turn at marked junctions or allow it only where a free left is signed, so follow local signs and police directions, and wait for green if you are unsure.',
      'Signals change from red to green, then amber, then back to red. There is no red-and-amber phase. Amber means stop behind the line unless you are too close to stop safely.',
      'Traffic keeps left. Drive as near to the left side as is practical and overtake on the right.',
      'Show what you intend clearly and in good time, with the indicator or a hand signal, before you turn, change lanes, pull out or stop. The regulations do not fix a distance.',
      'Keep enough distance to stop safely if the vehicle ahead slows or stops suddenly, and leave more in rain, fog or other bad weather. The regulations give no figure; a gap of at least two seconds is common police advice.',
      'At an uncontrolled junction, with no signals, police or signs, slow down and give way to vehicles coming from your right. Traffic joining a main road from a side road gives way to traffic on the main road.',
      'At a zebra crossing without signals you must slow down, stop and give way to pedestrians and to people using wheelchairs. Do not drive onto a crossing if traffic ahead would leave you stopped on it.',
      'Roundabouts: traffic already in the roundabout, which comes from your right, goes first. Pick the lane for your exit, signal before changing lanes inside the roundabout and signal left as you leave.',
      'At a STOP sign, stop before the line and give way to traffic on the main road. At a GIVE WAY sign, slow down and give way to traffic on the road you are joining. There are no all-way stops.',
      'The national rules do not tie headlights to rain or wipers. Use dipped headlights at night and whenever visibility is poor, switch them on before entering a tunnel, and in rain, fog or dust slow down so that you can stop within the distance you can see.',
      'These are the national rules. States and cities set their own speed limits, local traffic orders and fine amounts, so always follow posted signs.',
    ],
  },
  roadStyle: {
    centreLineColour: 'white',
    warningSign: 'red_triangle',
    speedLimitSign: 'red_circle',
    yieldSignText: 'GIVE WAY',
    crosswalkStyle: 'zebra',
    trafficLightPlacement: 'near_side',
    signalHousing: 'yellow',
  },
  terms: {
    yield: 'give way',
    curb: 'kerb',
    turnSignal: 'indicator',
    parkingBrake: 'handbrake',
    crosswalk: 'zebra crossing',
    sidewalk: 'footpath',
    intersection: 'junction',
    roundabout: 'roundabout',
    trafficLight: 'traffic signal',
    amber: 'amber',
    license: 'licence',
    roadTest: 'driving test',
    threePointTurn: 'three-point turn',
    parallelPark: 'parallel park',
    examiner: 'inspector',
    blindSpotCheck: 'blind spot check',
    observationRoutine: 'MSM — Mirror, Signal, Manoeuvre',
    accelerator: 'accelerator',
    parkingLot: 'parking lot',
    highway: 'highway',
  },
  roadTest: {
    officialName: 'Driving Licence Test (test of competence to drive)',
    typicalDurationMin: 15,
    scoring: {
      style: 'fault_count',
      pointsPerMinor: 1,
      pointsPerSerious: 13,
      maxPoints: 12,
      seriousIsAutoFail: true,
      officiallyPublished: false,
      description:
        "No national marking scheme is published. The testing officer must be satisfied that you can do everything listed in Rule 15 of the Central Motor Vehicles Rules and then passes or fails you; states with automated test tracks apply their own track criteria. The 12-fault limit used here is the simulator's approximation.",
    },
    mockTestManeuvers: ['reverse_bay_park', 'three_point_turn', 'emergency_stop'],
    maneuverNotes:
      'Rule 15 asks for a normal stop and an emergency stop, reversing into a limited opening to the left or right with reasonable accuracy, and turning the vehicle to face the other way using forward and reverse gears, along with a start on a slope without rolling back. How these are tested varies by state: many test tracks use a figure-8, an H-shaped reversing section, parking bays and a gradient. The simulator uses a reverse bay park, a three-point turn and an emergency stop.',
    preDriveChecks: [
      "Bring your learner's licence, which you must have held for at least 30 days and which must still be valid, your Form 4 application and a vehicle of the class you are applying for.",
      'Before you move: adjust the seat and mirrors, fasten your seat belt and check the car is in neutral with the handbrake on.',
      'Be ready to give hand signals as well as use the indicators.',
    ],
    automaticFailExamples: [
      'Endangering another road user, or the testing officer having to step in.',
      'Disobeying a traffic signal, a STOP sign or a police direction.',
      'Not completing a required exercise, such as reversing into the marked space.',
      'On a test track, commonly: touching or crossing the boundary markers, or rolling back on the slope. Each state sets its own criteria.',
    ],
    overview: [
      'Taken at your Regional Transport Office (RTO) or its test track, in a vehicle of the class you applied for, in front of a Motor Vehicle Inspector or another authorised testing officer.',
      "You can take it once you have held a learner's licence for 30 days. The learner's licence is valid across India for 6 months.",
      'Rule 15 of the Central Motor Vehicles Rules lists what you must show: moving off, using the gears, starting on a slope, turning, overtaking and meeting traffic, signalling, obeying signs and signals, taking care at crossings, keeping left, reversing, turning round, and stopping normally and in an emergency.',
      'The format depends on the state. Many RTOs use a marked or sensor-monitored test track and some also test on the road. No national duration is laid down and the test is often short.',
      'If you fail you may try again after 7 days. After three failed attempts you must wait 60 days and complete a remedial driver training course.',
      'A certificate from an accredited driver training centre (Form 5B) exempts you from the RTO driving test. An ordinary driving-school certificate does not.',
    ],
  },
  knowledgeTest: {
    officialName: "Learner's Licence Test",
    questionCount: 15,
    passMark: 9,
    timeLimitMin: null,
    notes:
      "Rule 11 of the Central Motor Vehicles Rules sets a preliminary test on traffic signs, signals, the rules of the road, a driver's duties after an accident, unmanned railway crossings and the documents to carry. It is an objective-type test, normally multiple choice on a computer, and you need 60 percent to pass. The number of questions and the time allowed differ by state: 15 questions with 9 correct is the format most often described, and some states set more questions, so check with your RTO. A draft amendment published in October 2026 would raise the pass mark to 75 percent; it was not in force when this was reviewed. If you fail, you pay a retest fee and book again.",
  },
  facts: {
    bacLimit: 0.03,
    bacLimitNovice: 0.03,
    bacNote:
      'It is an offence to drive with more than 30 mg of alcohol per 100 mL of blood, which is 0.03 g per 100 mL (0.03%), as shown by a breath analyser or another test (section 185 of the Motor Vehicles Act). The same limit applies to learners and new drivers. Driving under the influence of a drug so that you cannot control the vehicle properly is the same offence, punishable with imprisonment, a fine or both. The only safe amount is none.',
    handheldPhoneBan: true,
    phoneNote:
      'You may not use a hand-held mobile phone or other communication device while driving. It counts as dangerous driving under section 184 of the Motor Vehicles Act. Amendments notified in 2020 allow a device to be used for route navigation only, and only in a way that does not distract you. Anyone supervising a learner may not use a phone either.',
    seatbeltNote:
      'The driver and passengers must wear seat belts; the central rules cover the front seats and front-facing rear seats. A child under 14 must be secured by a seat belt or a child restraint. The fine under section 194B of the Motor Vehicles Act is ₹1,000.',
    minLearnerAge: '18',
    minSoloAge: '18',
    schoolZoneNote:
      'Where signs mark a school, hospital or construction site you may not exceed 25 km/h, or any lower limit shown. The same 25 km/h applies on roads with no footpath where people walk on the carriageway. Overtaking is not allowed where School Zone or Hospital Zone signs are posted.',
    schoolBusRule: null,
    extras: [
      {
        title: 'National rules, local limits',
        text: 'The central government sets maximum speeds for cars: 120 km/h on expressways, 100 km/h on divided highways with four or more lanes, and 70 km/h inside municipal limits and on other roads. States and local authorities post lower limits, and fine amounts also vary by state.',
      },
      {
        title: 'Learner rules',
        text: "A learner's licence is valid across India for 6 months. While learning you must show a red L on a white background at the front and rear, and be accompanied by an instructor who holds a valid licence for that vehicle and sits where they can control or stop it. You can apply for a car licence at 18; at 16 you may ride only a motorcycle of up to 50 cc.",
      },
      {
        title: 'Give way to emergency vehicles',
        text: 'You must give free passage to ambulances, fire service vehicles and other emergency vehicles named by the state. Not doing so is an offence under section 194E of the Motor Vehicles Act.',
      },
      {
        title: 'Good Samaritan protection',
        text: "Section 134A of the Motor Vehicles Act protects a person who helps a crash victim in good faith from civil or criminal liability for the victim's injury or death. Stop and help, and call the emergency services.",
      },
      {
        title: 'Under-age driving',
        text: "If someone under 18 commits a traffic offence, the guardian or the vehicle owner is held responsible under section 199A of the Motor Vehicles Act, and the vehicle's registration can be cancelled for a year.",
      },
      {
        title: 'Documents on your phone',
        text: 'Since October 2020 you may show your driving licence and vehicle documents in electronic form, for example through DigiLocker or the mParivahan app, instead of carrying paper copies.',
      },
    ],
  },
  sources: [
    {
      title: 'MoRTH: Motor vehicle legislation (Acts, rules and notifications)',
      url: 'https://morth.gov.in/en/motor-vehicle-legislation',
    },
    { title: 'Motor Vehicles Act, 1988 (India Code)', url: 'https://www.indiacode.nic.in/handle/123456789/1798' },
    { title: 'Motor Vehicles Act, 1988: full text (Indian Kanoon copy)', url: 'https://indiankanoon.org/doc/785258/' },
    {
      title: 'Motor Vehicles (Driving) Regulations, 2017, G.S.R. 634(E): full text (Indian Kanoon copy)',
      url: 'https://indiankanoon.org/doc/164893636/',
    },
    {
      title: 'Vikaspedia (Government of India): Motor Vehicles (Driving) Regulations, 2017',
      url: 'https://en.vikaspedia.in/viewcontent/social-welfare/social-awareness/consumer-education/safe-driving/motor-vehicles-driving-regulations-2017?lgn=en',
    },
    {
      title: 'Central Motor Vehicles Rules, 1989 (older consolidated text, Chhattisgarh Transport Department)',
      url: 'https://cgtransport.gov.in/Notification/CMVR_1989.pdf',
    },
    { title: "Parivahan Sewa: Learner's licence", url: 'https://parivahan.gov.in/en/content/learners-license' },
    { title: 'Parivahan Sewa: Permanent licence', url: 'https://parivahan.gov.in/en/content/permanent-license' },
    {
      title: 'Delhi Transport Department: Learner licence',
      url: 'https://transport.delhi.gov.in/transport/learner-licence-0',
    },
    {
      title: 'Press Information Bureau: 2020 amendments to the Central Motor Vehicles Rules',
      url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1659408',
    },
  ],
  lastReviewed: '2026-11-28',
};
