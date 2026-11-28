import type { JurisdictionProfile } from '../core/types';

/**
 * Texas. Rules follow the DPS Texas Driver Handbook (DL-7, revised December 2024)
 * and the Texas Transportation Code; the mock test follows the DPS drive test
 * sheet (DL-60) and the road test rule in the Texas Administrative Code
 * (37 TAC 15.56), which sets the fail thresholds but not the value of each
 * individual mistake.
 */
export const US_TX: JurisdictionProfile = {
  id: 'us-tx',
  name: 'Texas',
  country: 'United States',
  countryCode: 'US',
  flag: '🇺🇸',
  licensingAuthority: 'Texas Department of Public Safety (DPS)',
  handbookName: 'Texas Driver Handbook',
  handbookUrl: 'https://www.dps.texas.gov/internetforms/Forms/DL-7.pdf',
  drivingSide: 'right',
  speedUnit: 'mph',
  // Where nothing is posted the limit is 30 mph on a street in an urban district and 15 mph in
  // an alley; cities and counties can change these with signs. A four-lane main street is
  // commonly posted at 35 mph. School zone limits are set locally and posted; 20 mph is typical.
  speedLimits: {
    residential: 30,
    urban: 30,
    arterial: 35,
    school: 20,
    lot: 10,
  },
  rules: {
    // Transportation Code 544.007: right on red after stopping and yielding, unless a sign prohibits it.
    turnOnRed: 'allowed_after_stop',
    // Transportation Code 545.104(b): signal continuously for at least the last 100 feet before the turn.
    signalMinDistanceM: 30.48,
    signalGuidanceDistanceM: 30.48,
    // The law requires a signal before a lane change but gives no time or distance for it.
    signalMinTimeLaneChangeS: 3,
    // The handbook's minimum is two seconds at 30 mph or less; it asks for four seconds above 30 mph.
    // Most of the simulator's town is posted at 30 mph, so the lower figure is the threshold here.
    followingGapS: 2,
    // Transportation Code 545.151(d): yield to a vehicle that has entered, or is approaching, from your right.
    uncontrolledPriority: 'priority_to_right',
    allWayStops: true,
    roundabout: {
      signalOnExit: true,
      signalOnApproach: 'none',
    },
    pedestrianPriority: 'on_crossing',
    trafficLightSequence: 'red_green_amber',
    // Lights are required at night and when you cannot see 1,000 feet; there is no wipers-on rule.
    headlightsInRain: false,
    notes: [
      'Right on red is allowed after a full stop, once you have yielded to traffic and to people crossing, unless a sign at the intersection prohibits the turn.',
      'Left on red is allowed only from a one-way street onto another one-way street, after a full stop and yielding.',
      'Signal continuously for at least the last 100 feet before a turn. You must also signal before changing lanes and before pulling away from a parked position.',
      'At an intersection with no signs or signals, yield to any vehicle that has entered the intersection from your right or is approaching from your right. Even when the right-of-way is yours, make sure the other driver is yielding before you go.',
      'With no signs or signals, a driver on a road that ends at a T-intersection yields to traffic on the through road, and a driver on a one- or two-lane road yields to traffic on a divided highway or a road with three or more lanes.',
      'At an all-way stop, stop completely and yield to vehicles already in the intersection. The usual rule is that the first to stop goes first, and in a tie the driver on the left yields to the driver on the right.',
      'You must stop and yield to a pedestrian in a crosswalk when there is no signal and the person is on your half of the road or close enough on the other half to be in danger. This applies to marked crosswalks and to unmarked ones at intersections.',
      'Roundabouts: slow down, yield to traffic already circulating and to people in the crosswalks, travel counter-clockwise, and use your right turn signal as you exit.',
      'Headlights are required at night, which the law counts from 30 minutes after sunset to 30 minutes before sunrise, and whenever you cannot clearly see a person or vehicle 1,000 feet ahead. Texas has no wipers-on, lights-on law, but rain often cuts visibility that far and lights help others see you, so switch them on.',
      'Keep at least a two-second gap at 30 mph or less and at least four seconds at higher speeds. Leave more in bad weather and whenever it is hard to see.',
    ],
  },
  roadStyle: {
    centreLineColour: 'yellow',
    warningSign: 'yellow_diamond',
    speedLimitSign: 'us',
    yieldSignText: 'YIELD',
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
    license: 'license',
    roadTest: 'driving test',
    threePointTurn: 'three-point turn',
    parallelPark: 'parallel park',
    examiner: 'examiner',
    blindSpotCheck: 'blind spot check',
    observationRoutine: 'mirrors, signal, check your blind spot, then go',
    accelerator: 'gas pedal',
    parkingLot: 'parking lot',
    highway: 'highway',
  },
  roadTest: {
    officialName: 'Driving Test',
    typicalDurationMin: 20,
    scoring: {
      // 37 TAC 15.56 publishes the thresholds (30 / 5 / 7 points) and the grounds for
      // disqualification, but not the deduction for each mistake. Two points per minor
      // fault is our own figure, chosen so that the mock test allows 15 minor faults.
      style: 'points_deducted',
      pointsPerMinor: 2,
      pointsPerSerious: 31,
      maxPoints: 30,
      seriousIsAutoFail: true,
      officiallyPublished: false,
      description:
        'State rules fail you if minor mistakes cost more than 30 points on the on-street drive, more than 5 on the backing test or more than 7 on parallel parking, and for any preventable crash, dangerous action or violation of the law. DPS does not publish what each mistake costs, so the mock test charges 2 points per minor fault against a single 30-point limit and fails any serious fault.',
    },
    mockTestManeuvers: ['parallel_park', 'reverse_straight', 'emergency_stop'],
    maneuverNotes:
      'Parallel parking and backing in a straight line are tested and scored separately from the on-street drive. The handbook also lists a quick stop: stopping as fast as you can from about 20 mph without skidding. DPS guidance allows a back-up camera for parking and backing but not an automatic parking feature; keep looking behind you and using your mirrors whatever the car has.',
    preDriveChecks: [
      'The vehicle is inspected before the test: license plates, current registration, and a working horn, speedometer, turn signals front and rear, brake lights, mirrors, doors and seat belts.',
      'Bring proof of current liability insurance for the test vehicle. You cannot be listed as an excluded driver, and in a rental car you must be an authorized driver on the agreement.',
      'Bring your Impact Texas Drivers (ITD) certificate, dated within 90 days of the test. You cannot test without it.',
      'If you are under 18, you must have finished driver education and held your learner license for at least six months.',
      'No pets or unauthorized passengers may ride along.',
    ],
    automaticFailExamples: [
      'Any crash you could have prevented, whether with a vehicle, an object or a pedestrian, even if you were not legally at fault.',
      'A dangerous action, such as losing control of the vehicle, stalling in a busy intersection, or driving a wheel over the curb or onto the sidewalk.',
      'A crash avoided only because another driver or a pedestrian got out of your way, or because the examiner warned you.',
      'Breaking a traffic law, for example running a stop sign or a red light.',
      'Running over the marker poles (parking standards) while parallel parking.',
      "Refusing to follow the examiner's instructions.",
      'More than 30 points of minor mistakes on the drive, more than 5 on backing or more than 7 on parallel parking.',
    ],
    overview: [
      'Taken at a DPS driver license office or with an approved third-party tester, in a vehicle you provide. DPS does not publish a fixed length; allow about 20 minutes of driving.',
      'The vehicle is inspected first. If it is not safe and legal to drive, the test does not go ahead.',
      'You are graded on backing in a straight line, parallel parking, approaching intersections, turning, stopping in regular traffic, controlling the vehicle, observing traffic, keeping your position and using signals.',
      'Four basic skills are graded throughout: control, observation, positioning and signaling.',
      'A dangerous or illegal maneuver stops the test at once and is an automatic failure.',
      'If you fail, your application is held for 90 days. After 90 days or three failed tests you must submit a new application and fee.',
    ],
  },
  knowledgeTest: {
    officialName: 'Knowledge Exam',
    questionCount: 30,
    passMark: 21,
    timeLimitMin: null,
    notes:
      'The official pass mark is 70% (37 TAC 15.52). DPS does not state the number of questions; 30 questions, so 21 correct, is the figure Texas driving schools report, so check with DPS or your course. The exam covers traffic laws and road signs and is offered in English and Spanish. You can take it at a DPS office or through an approved provider, and many driver education courses include it.',
  },
  facts: {
    bacLimit: 0.08,
    bacLimitNovice: 0,
    bacNote:
      'You are legally intoxicated at a BAC of 0.08%, and you can be arrested below that if alcohol or drugs impair your driving. Texas has zero tolerance for drivers under 21: driving with any detectable amount of alcohol is an offense, with a fine of up to $500, a 60-day license suspension, 20 to 40 hours of community service and an alcohol awareness class for a first offense.',
    // Texas bans texting statewide but has no general statewide ban on hand-held calls for adults.
    handheldPhoneBan: false,
    phoneNote:
      'Texting is illegal for every driver in Texas: you may not read, write or send an electronic message while driving unless the vehicle is stopped. There is no statewide ban on holding a phone to talk if you are 18 or over, but hand-held use is illegal in a school zone and some cities ban it everywhere. Drivers under 18 may not use a wireless device at all, even hands-free, except in an emergency.',
    seatbeltNote:
      'Everyone in the vehicle must buckle up, front seat and back. Children under 8 must ride in a child safety seat unless they are taller than 4 feet 9 inches. Fines and court costs run up to $200 for an unbelted driver or passenger, and the driver faces a fine of up to $250 plus court costs for a child who is not properly restrained.',
    minLearnerAge: '15',
    minSoloAge: '16',
    schoolZoneNote:
      'School zone limits are set locally and posted on signs, and they apply at the times shown or while the lights are flashing. The number varies from zone to zone; this simulator uses 20 mph. Using a hand-held phone in a school zone is illegal.',
    schoolBusRule:
      'Stop for a school bus that is stopped with its red lights flashing or its stop sign out, whichever direction you are travelling, and stay stopped until the bus moves on, the signals stop or the driver waves you through. You need not stop if you are on the other side of a highway divided by a physical barrier or an open space; a center turn lane does not count as a divider. The fine is $500 to $1,250.',
    extras: [
      {
        title: 'Move over or slow down',
        text: 'For police, fire, EMS, tow trucks, utility and TxDOT vehicles stopped at the roadside with lights flashing (and, since September 2025, animal control and parking enforcement vehicles), move out of the lane next to them when you safely can. If you cannot, slow to 20 mph below the limit, or to 5 mph where the limit is under 25 mph.',
      },
      {
        title: 'Limits where nothing is posted',
        text: 'The limit is 30 mph on a street in an urban district and 15 mph in an alley. Cities and counties can change these limits with signs.',
      },
      {
        title: 'Stop for people in crosswalks',
        text: 'Since 2021 the law has required drivers to stop and yield, not just slow down, for people in a crosswalk. Seriously injuring someone who is lawfully in a crosswalk can be a state jail felony.',
      },
      {
        title: 'Before the driving test',
        text: 'Under 18: finish driver education, hold your learner license for six months and complete Impact Texas Teen Drivers. Aged 18 to 24: complete the six-hour adult driver education course. Adults of any age complete Impact Texas Adult Drivers, a one-hour video. The certificate is valid for 90 days.',
      },
      {
        title: 'Provisional license limits',
        text: 'Under 18 you may not carry more than one passenger under 21 who is not family, drive between midnight and 5 AM except for work, a school-related activity or a medical emergency, or use a wireless device, even hands-free.',
      },
    ],
  },
  sources: [
    {
      title: 'Texas Driver Handbook, DL-7, revised December 2024 (DPS)',
      url: 'https://www.dps.texas.gov/internetforms/Forms/DL-7.pdf',
    },
    {
      title: 'Texas Driver Handbook, Spanish edition, DL-7S (DPS)',
      url: 'https://www.dps.texas.gov/internetforms/Forms/DL-7S.pdf',
    },
    {
      title: 'DPS drive test information sheet, DL-60 (revised March 2026)',
      url: 'https://www.dps.texas.gov/internetforms/Forms/DL-60.pdf',
    },
    {
      title: '37 Texas Administrative Code 15.56: Road Test (Cornell LII copy)',
      url: 'https://www.law.cornell.edu/regulations/texas/37-Tex-Admin-Code-SS-15-56',
    },
    {
      title: '37 Texas Administrative Code 15.52: 70% pass mark for license examinations (Justia copy)',
      url: 'https://regulations.justia.com/states/texas/title-37/part-1/chapter-15/subchapter-c/section-15-52',
    },
    {
      title: 'Texas Transportation Code, Chapter 545: Operation and Movement of Vehicles',
      url: 'https://statutes.capitol.texas.gov/Docs/TN/htm/TN.545.htm',
    },
    {
      title: 'DPS: Texas Provisional License as a Teen',
      url: 'https://www.dps.texas.gov/section/driver-license/texas-provisional-license-teen',
    },
    {
      title: 'DPS: Impact Texas Drivers (ITD) Program',
      url: 'https://www.dps.texas.gov/section/driver-license/impact-texas-drivers-itd-program',
    },
    {
      title: 'TxDOT: Texting and cellphone laws',
      url: 'https://www.txdot.gov/safety/driving-laws/texting-cellphone-laws.html',
    },
    {
      title: 'TxDOT: Move Over or Slow Down',
      url: 'https://www.txdot.gov/safety/traffic-safety-campaigns/move-over-or-slow-down.html',
    },
  ],
  lastReviewed: '2026-11-28',
};
