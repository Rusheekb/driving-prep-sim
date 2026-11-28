import type { JurisdictionProfile } from '../core/types';

/**
 * Ontario. Rules follow the Official MTO Driver's Handbook and the Ministry of
 * Transportation's pages on ontario.ca. The mock test follows the G2 road test
 * (the "G1 exit test"), the first of the two road tests in graduated licensing
 * and the one that lets a new driver drive unaccompanied. DriveTest does not
 * publish its marking thresholds, so the scoring here is an approximation.
 */
export const CA_ON: JurisdictionProfile = {
  id: 'ca-on',
  name: 'Ontario',
  country: 'Canada',
  countryCode: 'CA',
  flag: '🇨🇦',
  licensingAuthority: 'Ontario Ministry of Transportation (MTO); tests are delivered by DriveTest',
  handbookName: "Official MTO Driver's Handbook",
  handbookUrl: 'https://www.ontario.ca/document/official-mto-drivers-handbook',
  drivingSide: 'right',
  speedUnit: 'km/h',
  // Where no limit is posted the maximum is 50 km/h in cities, towns and villages and 80 km/h elsewhere.
  // Many municipalities now post 40 or 30 km/h on local streets. School-zone limits are set by each
  // municipality: 40 km/h is used here as a common posted value, and 30 km/h zones also exist.
  // The handbook gives no limit for parking lots; 15 km/h is a typical posted figure.
  speedLimits: {
    residential: 50,
    urban: 50,
    arterial: 60,
    school: 40,
    lot: 15,
  },
  rules: {
    turnOnRed: 'allowed_after_stop',
    // The handbook only says to signal "well before" the turn; it gives no distance or time.
    signalMinDistanceM: null,
    signalGuidanceDistanceM: 30,
    signalMinTimeLaneChangeS: 3,
    followingGapS: 2,
    uncontrolledPriority: 'first_to_arrive_then_right',
    allWayStops: true,
    roundabout: {
      signalOnExit: true,
      // The handbook asks only for a right signal once you have passed the exit before yours.
      signalOnApproach: 'none',
    },
    pedestrianPriority: 'on_crossing',
    trafficLightSequence: 'red_green_amber',
    headlightsInRain: true,
    notes: [
      'Right on red is allowed after a complete stop unless a sign prohibits it. Signal, wait until the way is clear, then turn. Left on red is allowed only from a one-way road onto a one-way road, also after a complete stop.',
      'A flashing green light, or a green light with a green left arrow, is an advance green. Oncoming traffic still faces a red light, so you may turn left, go straight or turn right from the proper lane.',
      'At a pedestrian crossover, a school crossing or anywhere a crossing guard is on duty, stop and stay stopped until pedestrians and the guard are completely off the road. Never pass another vehicle within 30 metres of a pedestrian crossover.',
      'At an intersection with no signs or lights, yield to any vehicle that reached it before you. If two vehicles arrive at the same time, the driver on the left lets the driver on the right go first.',
      'At an all-way stop, the first vehicle to come to a complete stop goes first. If two stop at the same time, the vehicle on the left yields to the one on the right. Treat traffic lights that have lost power the same way.',
      'The handbook sets no signalling distance. Signal well before you turn, change lanes, pull over or move out from a parked position, and check that the way is clear before you move.',
      'Keep at least two seconds behind the vehicle in front. That is the minimum for ideal conditions: leave more in bad weather, behind motorcycles and large trucks, or when carrying a heavy load.',
      'Roundabouts: yield to traffic already circulating, which comes from your left, and travel counter-clockwise. Do not change lanes inside. Signal right once you have passed the exit before the one you want.',
      'Headlights must be on from half an hour before sunset until half an hour after sunrise, and whenever fog, snow or rain keeps you from clearly seeing people or vehicles 150 metres away. Daytime running lights are not a substitute, because they can leave your tail lights off.',
      'Stop at the stop line. If there is none, stop at the crosswalk, marked or not. With no crosswalk, stop at the edge of the sidewalk, and with no sidewalk, at the edge of the intersection.',
    ],
  },
  roadStyle: {
    centreLineColour: 'yellow',
    warningSign: 'yellow_diamond',
    speedLimitSign: 'canada',
    // Ontario's yield sign is a blank white triangle with a red border.
    yieldSignText: '',
    crosswalkStyle: 'parallel_lines',
    trafficLightPlacement: 'far_side',
    signalHousing: 'yellow',
  },
  terms: {
    yield: 'yield',
    curb: 'curb',
    turnSignal: 'turn signal',
    parkingBrake: 'parking brake',
    crosswalk: 'crosswalk',
    sidewalk: 'sidewalk',
    intersection: 'intersection',
    roundabout: 'roundabout',
    trafficLight: 'traffic light',
    amber: 'yellow',
    license: 'licence',
    roadTest: 'road test',
    threePointTurn: 'three-point turn',
    parallelPark: 'parallel park',
    examiner: 'examiner',
    blindSpotCheck: 'shoulder check',
    observationRoutine: 'mirrors, shoulder check, signal, check again',
    accelerator: 'gas pedal',
    parkingLot: 'parking lot',
    highway: 'highway',
  },
  roadTest: {
    officialName: 'G2 Road Test',
    typicalDurationMin: 20,
    scoring: {
      style: 'fault_count',
      pointsPerMinor: 1,
      pointsPerSerious: 16,
      maxPoints: 12,
      seriousIsAutoFail: true,
      officiallyPublished: false,
      description:
        'DriveTest does not publish a pass mark. The examiner records errors on a score sheet and goes through the report with you afterwards; too many errors, or one illegal or dangerous action, means a fail. The 12-error limit used here is our own approximation.',
    },
    mockTestManeuvers: ['parallel_park', 'three_point_turn', 'curbside_stop'],
    maneuverNotes:
      'The G2 road test includes parallel parking and a three-point turn, and the handbook lists roadside stops as part of it too. For a roadside stop, the handbook standard is to stop parallel to the curb and no more than about 30 centimetres from it, then switch off your signal, switch on your hazard lights and set the parking brake. When parallel parking, bring the car in line with the curb without hitting the curb or touching another vehicle; the handbook gives no distance for this. A three-point turn starts from a stop within 30 centimetres of the right curb and should need only one reverse. There is no emergency stop, and automatic parking systems and back-up cameras may not be used.',
    preDriveChecks: [
      'Arrive at least 30 minutes before your appointment with your G1 licence, and your glasses or contact lenses if you need them to drive.',
      'Bring a vehicle that is in good working order, plated and insured. If it does not meet ministry standards the test is declared out-of-order and you lose half of the road test fee.',
      'Check beforehand that the turn signals, brake lights, horn, tires, wipers and seatbelts all work, and that you know where every control is.',
      'A G1 driver must come to the test centre with a qualified accompanying driver. No passengers or pets may ride along during the test.',
      'Driver aids such as automatic parking, lane monitoring, cruise control and back-up cameras may not be used.',
      'Ask the examiner any questions before you set off. They are not allowed to coach you during the test.',
    ],
    automaticFailExamples: [
      'DriveTest does not publish a list of automatic fails. The examples below are the kind of illegal or dangerous actions that fail a road test.',
      'A collision, or driving over the curb or onto the sidewalk.',
      'The examiner having to step in, by word or by taking a control.',
      'Not coming to a complete stop at a stop sign or a red light.',
      'Not yielding to a pedestrian or a vehicle that has the right-of-way.',
      'Passing a stopped school bus that has its red lights flashing.',
      'Driving well over the speed limit, especially in a school zone.',
      'Any other action that breaks the law or forces someone else to brake or swerve.',
    ],
    overview: [
      'The G2 road test, also called the G1 exit test, is the first of two road tests. Pass it and you get a G2 licence and may drive without an accompanying driver.',
      'You can take it after 12 months with a G1 licence, or after 8 months if you complete a government-approved driver education course.',
      'It checks basic skills: left and right turns, stopping, lane changes, one-way streets, residential streets, traffic lights, stop and yield signs, parallel parking and a three-point turn. Expressway driving is tested later, in the G road test.',
      'DriveTest describes it as usually taking about 20 minutes. Every road test has a set time frame, and the examiner tells you what it is before you start.',
      'Only you and the examiner are in the car. The examiner gives directions and will never ask you to do anything illegal.',
      'You get a full report on your driving at the end. If you fail, you must wait at least 10 days before taking the test again.',
    ],
  },
  knowledgeTest: {
    officialName: 'G1 Knowledge Test',
    questionCount: 40,
    passMark: 32,
    timeLimitMin: null,
    notes:
      "The test is multiple choice and not timed, with one section on road signs and one on rules of the road. DriveTest says you need at least 80% to pass. The official pages do not state the number of questions: it is widely reported as 40 (20 per section) with 16 correct needed in each section, so aim for that in both. You must also pass a vision test. No appointment is needed at a DriveTest centre, and the questions come from the Official MTO Driver's Handbook.",
  },
  facts: {
    bacLimit: 0.08,
    bacLimitNovice: 0,
    bacNote:
      'The criminal limit is 80 mg of alcohol per 100 mL of blood (0.08). Ontario also suspends your licence at the roadside in the warn range of 0.05 to 0.079. You must have no alcohol at all in your system if you hold a G1, G2, M1 or M2 licence, are 21 or under, or drive a commercial vehicle. The same zero-tolerance rule applies to cannabis.',
    handheldPhoneBan: true,
    phoneNote:
      'It is illegal to hold or use a phone or any other hand-held device while driving, including when stopped in traffic or at a red light, except to call 911. Hands-free use and a securely mounted device are allowed. A first conviction brings a fine of $615 if settled out of court, or up to $1,000 in court, plus three demerit points and a 3-day suspension. G1 and G2 drivers pay the same fines but get a 30-day suspension instead of demerit points, 90 days for a second conviction, and lose their licence on a third.',
    seatbeltNote:
      'Everyone must wear a seatbelt, one person per belt. The driver is responsible for passengers under 16. Children use a rear-facing seat until 9 kg, a forward-facing child seat from 9 to 18 kg, and then a booster seat until they turn 8, weigh 36 kg or are 145 cm tall. Novice drivers must have a working seatbelt for every passenger.',
    minLearnerAge: '16',
    minSoloAge: '16 years 8 months',
    schoolZoneNote:
      'Ontario has no single province-wide school-zone limit. Each municipality posts a lower limit near schools, and where the sign has yellow lights the limit shown applies while they flash. Many school areas are also community safety zones, where fines are doubled. Stop for a school crossing guard and wait until the guard and children are off the road.',
    schoolBusRule:
      'Traffic in both directions must stop for a stopped school bus with its upper red lights flashing or its stop arm out, on any road without a median. Coming from behind, stop at least 20 metres back. Stay stopped until the bus moves or the lights stop flashing. On a road with a median, only traffic behind the bus must stop. Flashing amber lights mean the bus is about to stop. A first offence costs up to $2,000 and six demerit points.',
    extras: [
      {
        title: 'Flashing green light',
        text: 'A flashing green light is an advance green, used in Ontario alongside green arrows. It means oncoming traffic is still stopped, so you may turn left, go straight or turn right. Pedestrians must not cross on it unless a pedestrian signal tells them to.',
      },
      {
        title: 'Slow down, move over',
        text: 'When you approach a stopped emergency vehicle with red or red and blue lights flashing, or a tow truck with amber lights flashing, on your side of the road, slow down and pass with caution. If there are two or more lanes in your direction, also move over a lane when it is safe.',
      },
      {
        title: 'One metre for cyclists',
        text: 'Leave at least one metre between your vehicle and a cyclist when you pass, where practical, and change lanes to pass whenever you can. Failing to do so can bring a fine and two demerit points.',
      },
      {
        title: 'Streetcars',
        text: 'Pass a streetcar on the right unless you are on a one-way road. When it stops for passengers and there is no safety island, stop at least two metres behind the rear doors and wait until passengers are clear.',
      },
      {
        title: 'G1 and G2 conditions',
        text: 'A G1 driver must have a fully licensed driver with at least four years of experience and a blood alcohol level under 0.05 in the front seat, and may not drive between midnight and 5 a.m. or, unless the accompanying driver is a driving instructor, on 400-series highways and high-speed expressways. A G2 driver aged 19 or under may carry only one passenger aged 19 or under between midnight and 5 a.m. for the first six months, then up to three. The G2 passenger limits do not apply with a fully licensed driver in the front seat or when the passengers are immediate family.',
      },
      {
        title: 'Buses leaving a bus bay',
        text: 'When a transit bus in a bus bay signals left to pull out and you are approaching in the lane next to the bay, you must let the bus back into traffic.',
      },
    ],
  },
  sources: [
    {
      title: "Official MTO Driver's Handbook (ontario.ca)",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook',
    },
    {
      title: "Driver's Handbook: Getting your driver's licence",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook/getting-your-drivers-licence',
    },
    {
      title: "Driver's Handbook: Driving through intersections",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook/driving-through-intersections',
    },
    {
      title: "Driver's Handbook: Traffic lights",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook/traffic-lights',
    },
    {
      title: "Driver's Handbook: Stopping",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook/stopping',
    },
    {
      title: "Driver's Handbook: The Level Two Road Test (driving tasks, and which manoeuvres the G2 road test covers)",
      url: 'https://www.ontario.ca/document/official-mto-drivers-handbook/level-two-road-test',
    },
    {
      title: "Get a G driver's licence: new drivers (ontario.ca)",
      url: 'https://www.ontario.ca/page/get-g-drivers-licence-new-drivers',
    },
    {
      title: 'Impaired driving (ontario.ca)',
      url: 'https://www.ontario.ca/page/impaired-driving',
    },
    {
      title: 'Distracted driving (ontario.ca)',
      url: 'https://www.ontario.ca/page/distracted-driving',
    },
    {
      title: 'Driving near pedestrian crossovers and school crossings (ontario.ca)',
      url: 'https://www.ontario.ca/page/driving-near-pedestrian-crossovers-and-school-crossings',
    },
  ],
  lastReviewed: '2026-11-28',
};
