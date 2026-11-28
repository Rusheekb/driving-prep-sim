import type { JurisdictionProfile } from '../core/types';

/**
 * Germany. Rules follow the Straßenverkehrs-Ordnung (StVO) and the
 * Straßenverkehrsgesetz (StVG); the tests follow the Fahrerlaubnis-Verordnung
 * (FeV, Anlage 7) and the candidate information published by TÜV NORD.
 * Germany has no official driver handbook, so the StVO itself stands in as the
 * "handbook".
 *
 * The practical test has no published numeric marking scheme, so the mock-test
 * scoring is an approximation (see roadTest.scoring).
 *
 * Review note (2026-11-24): a driving-licence reform was going through
 * parliament (Bundestag vote 5 November 2026; the remaining steps, including a
 * ministerial regulation for the test changes, were not confirmed as complete).
 * It plans a 40-minute practical test with 25 minutes of driving and a smaller
 * theory question catalogue, expected in 2027. This profile describes the
 * rules in force at review.
 *
 * Checked against the pages themselves: StVO §§ 3, 4, 5, 7 to 11, 17, 20, 21,
 * 21a, 23, 26, 37 and Anlagen 2 and 3, StVG §§ 2a, 24a, 24c, FeV §§ 10, 16 to
 * 18, 21, 48a and Anlage 7, the Bußgeldkatalog entry for phone use, the TÜV
 * NORD test pages and the Bundestag page. Not checked at source: the
 * Prüfungsrichtlinie (published in the Verkehrsblatt, not freely online), so
 * the examples of test-failing errors, the repeat rule for basic driving tasks
 * and the 30 km/h figure for emergency braking rest on secondary reproductions.
 */
export const DE: JurisdictionProfile = {
  id: 'de',
  name: 'Germany',
  country: 'Germany',
  countryCode: 'DE',
  flag: '🇩🇪',
  licensingAuthority: 'Local driving licence authority (Fahrerlaubnisbehörde); tests are run by TÜV or DEKRA examiners, depending on the state',
  handbookName: 'Straßenverkehrs-Ordnung (StVO)',
  handbookUrl: 'https://www.gesetze-im-internet.de/stvo_2013/',
  drivingSide: 'right',
  speedUnit: 'km/h',
  // StVO § 3: 50 km/h inside built-up areas unless signed otherwise. Housing streets are
  // normally inside a signed 30 km/h zone, and roads outside schools are very often signed 30.
  // Car parks are usually signed 10 km/h or walking pace.
  speedLimits: {
    residential: 30,
    urban: 50,
    arterial: 50,
    school: 30,
    lot: 10,
  },
  rules: {
    // StVO § 37: right on red only where a Grünpfeil plate (sign 720) is fitted, after stopping.
    turnOnRed: 'signed_only',
    // StVO §§ 5, 7, 9, 10: signals must be given "rechtzeitig und deutlich"; no distance is set.
    signalMinDistanceM: null,
    signalGuidanceDistanceM: 30,
    signalMinTimeLaneChangeS: 3,
    // StVO § 4 gives no figure for cars. "Half the speedometer reading in metres" is about 1.8 s.
    followingGapS: 2,
    uncontrolledPriority: 'priority_to_right',
    allWayStops: false,
    roundabout: {
      signalOnExit: true,
      // StVO § 8 (1a): using the indicator when entering a signed roundabout is not permitted.
      signalOnApproach: 'none',
    },
    // StVO § 26: let pedestrians cross who "erkennbar" want to use the crossing.
    pedestrianPriority: 'on_or_waiting',
    trafficLightSequence: 'red_redamber_green_amber',
    // StVO § 17 (3): dipped headlights in daytime when fog, snowfall or rain considerably reduces visibility.
    headlightsInRain: true,
    notes: [
      'Red means stop. You may turn right on red only where a green-arrow sign (Grünpfeil: a green arrow on a small black plate) is fixed beside the red light. You must stop completely first, turn only from the right-hand lane, and not hold up or endanger anyone who has green. With no such plate, wait for green.',
      'A lit green arrow inside the traffic light itself is different: it gives a green light for that direction only.',
      'Lights change green, amber, red, then red and amber together, then green. Amber means wait at the stop line for the next signal. Red and amber together still mean stop; green follows shortly.',
      'The law does not fix a signalling distance. Announce every turn, lane change, overtake and move-off clearly and in good time with the indicator, after checking your mirrors and looking over your shoulder.',
      'The law gives cars no fixed following distance: you must be able to stop if the vehicle ahead brakes suddenly. The usual rule of thumb is half the speedometer reading in metres (50 m at 100 km/h), which is about two seconds. In slow town traffic about 15 m at 50 km/h is commonly accepted, but two seconds is the safer habit.',
      'Right before left (rechts vor links): where there are no signs or signals, give way to vehicles coming from your right. This is the normal rule inside 30 km/h zones. Vehicles coming out of a field or forest track, a driveway or over a lowered kerb must always give way.',
      'Zebra crossings: you must let pedestrians and wheelchair users cross as soon as they clearly want to. Approach at moderate speed, wait if necessary, never overtake at a crossing, and do not drive onto it if traffic ahead would make you stop on it.',
      'When turning, let oncoming vehicles go first, and let cyclists and people on foot who are going straight on or crossing the road you are entering pass before you turn.',
      'Roundabouts marked with the blue roundabout sign under a give-way sign: traffic on the roundabout goes first. Do not signal as you enter. Signal right before you leave.',
      'Dipped headlights are required at dusk, in the dark and in daytime whenever fog, snowfall or rain seriously cuts visibility. Rear fog lamps may be used only in fog with visibility below 50 m. When visibility is below 50 m you may not drive faster than 50 km/h.',
      'There are no all-way stops. At a stop sign you must come to a complete stop at the line and give way to traffic on the other road.',
    ],
  },
  roadStyle: {
    centreLineColour: 'white',
    warningSign: 'red_triangle',
    speedLimitSign: 'red_circle',
    // Sign 205 (Vorfahrt gewähren) is a blank white triangle with a red border.
    yieldSignText: '',
    crosswalkStyle: 'zebra',
    trafficLightPlacement: 'near_side',
    signalHousing: 'dark_green',
  },
  terms: {
    yield: 'give way',
    curb: 'kerb',
    turnSignal: 'indicator',
    parkingBrake: 'handbrake',
    crosswalk: 'zebra crossing',
    sidewalk: 'pavement',
    intersection: 'junction',
    roundabout: 'roundabout',
    trafficLight: 'traffic light',
    amber: 'amber',
    license: 'licence',
    roadTest: 'driving test',
    threePointTurn: 'three-point turn',
    parallelPark: 'parallel park',
    examiner: 'examiner',
    blindSpotCheck: 'shoulder check',
    observationRoutine: 'Spiegel, Blinker, Schulterblick — mirrors, indicator, shoulder check',
    accelerator: 'accelerator',
    parkingLot: 'car park',
    highway: 'autobahn',
  },
  roadTest: {
    officialName: 'Practical Driving Test (Praktische Prüfung)',
    typicalDurationMin: 55,
    scoring: {
      style: 'fault_count',
      pointsPerMinor: 1,
      pointsPerSerious: 13,
      maxPoints: 12,
      seriousIsAutoFail: true,
      officiallyPublished: false,
      description:
        "There is no points total. The examiner logs your driving in an electronic test report against the official catalogue of driving tasks and judges the drive as a whole. Under the licensing regulation the test is failed by an error serious enough to end it at once, such as running a red light or a stop sign or endangering someone, and also by lesser errors that are repeated or pile up. The 12-fault limit used here is the simulator's approximation.",
    },
    mockTestManeuvers: ['parallel_park', 'reverse_bay_park', 'three_point_turn', 'emergency_stop'],
    maneuverNotes:
      'Three basic driving tasks (Grundfahraufgaben) are tested during the drive. The licensing regulation (FeV Anlage 7) puts the class B tasks in two groups. One task comes from the first group: reversing to the right round a corner, or reversing into a parallel space. Two tasks come from the second group: turning the car round, parking in a bay at right angles or at an angle, and braking as hard as possible (Gefahrbremsung, from about 30 km/h). So emergency braking is not guaranteed to come up, and you must be ready for all five. Driving schools say a task that goes wrong can normally be repeated once and that the bay may be entered forwards or in reverse; ask your instructor. The simulator leaves out reversing round a corner.',
    preDriveChecks: [
      'Bring valid photo ID. The examiner checks your identity before the test starts.',
      'Vehicle safety check (Sicherheitskontrolle): before driving off you are asked to spot-check a few items, such as lights, tyres or brakes.',
      'Set yourself up before moving off: seat, steering wheel, mirrors and seat belt.',
    ],
    automaticFailExamples: [
      'Going through a red light, or not stopping fully at a stop sign.',
      'Not giving way, for example ignoring right before left, so that another road user has to react.',
      'Endangering or harming anyone, including people on a zebra crossing.',
      'Your driving instructor having to step in, with a word, the pedals or the steering wheel.',
    ],
    overview: [
      'At least 55 minutes in total for class B, including at least 30 minutes of pure driving time, in a dual-control driving-school car. Your instructor sits beside you and the examiner, from TÜV or DEKRA, sits in the back.',
      'It starts with setting up the car and a short vehicle safety check.',
      'The examiner gives directions for a drive in town and, for about half the driving time, on roads outside town, including an autobahn or similar fast road where one is within reach.',
      'Three basic driving tasks, such as parking, turning round and emergency braking, are worked into the drive.',
      'The examiner records your driving on a tablet against a national catalogue of driving tasks and competence areas such as observation, road position, speed, communication and vehicle control. You get the result, spoken feedback and a written report straight away.',
      'A failed test can normally be retaken after two weeks at the earliest. A reform passed by the Bundestag in November 2026 plans to shorten the test to 40 minutes with 25 minutes of driving; it was not in force when this was reviewed.',
    ],
  },
  knowledgeTest: {
    officialName: 'Theory Test (Theorieprüfung)',
    questionCount: 30,
    // The real test counts error points, not correct answers; see notes.
    passMark: 28,
    timeLimitMin: null,
    notes:
      "The real test is marked in error points, not right answers. A first-time class B candidate answers 30 questions (20 on general material and 10 specific to class B), each worth 2 to 5 points, 110 in all. You pass with no more than 10 error points, and you fail if you get two 5-point questions wrong. The 28 shown here is the simulator's approximation: two wrong answers always pass unless both are 5-point questions. The test is taken on a computer at a TÜV or DEKRA centre, at the earliest 3 months before your minimum age. The regulation sets no time limit; TÜV NORD tells candidates to allow about 30 to 45 minutes. Besides German it can be taken in English and 13 other languages. You must take the practical test within 12 months of passing, and a failed theory test can normally be retaken after 2 weeks. People adding a class to an existing licence take a shorter test (20 questions, at most 6 error points). A reform passed by the Bundestag in November 2026 plans a simpler marking scheme and a question catalogue cut by about a third; it was not in force when this was reviewed.",
  },
  facts: {
    bacLimit: 0.05,
    bacLimitNovice: 0,
    bacNote:
      'The limit is 0.5 per mille, which is 0.5 g of alcohol per kilogram of blood and roughly 0.05 g per 100 mL (0.05%), or 0.25 mg per litre of breath. Drivers in their two-year probationary period and everyone under 21 may not drive after drinking any alcohol at all (0.0), and the same ban covers cannabis. From 0.3 per mille you can be prosecuted if you drive unsafely or cause a crash, and from 1.1 per mille driving is a criminal offence in every case. The only safe amount is none.',
    handheldPhoneBan: true,
    phoneNote:
      'You may not pick up or hold a phone, tablet or similar device while driving. That is only allowed when the vehicle is stationary and the engine is fully switched off; an automatic stop-start shut-off at a red light does not count. The standard penalty is a €100 fine and one point. Hands-free and voice control are allowed if you only glance at the screen briefly.',
    seatbeltNote:
      'Everyone in the car must wear a seat belt on every trip. Children under 12 who are shorter than 150 cm must use an approved child seat or booster that suits them.',
    minLearnerAge: '16½',
    hasLearnerPermit: false,
    minSoloAge: '18',
    schoolZoneNote:
      'There is no automatic school-zone limit, but roads outside schools, nurseries and playgrounds are very often signed 30 km/h, sometimes only at set times. Wherever children are near the road you must slow down and be ready to brake so that you cannot endanger them.',
    // StVO § 20 has a bus rule (see extras), but it is "pass at walking pace", not the
    // stop-and-wait rule this field is used for, so it is deliberately left null.
    schoolBusRule: null,
    extras: [
      {
        title: 'Buses with hazard lights on',
        text: 'Do not overtake a public bus or marked school bus that is approaching a stop with its hazard lights flashing. Once it has stopped with hazard lights on, you may pass only at walking pace and with enough room that passengers are not put at risk, and you must wait if necessary. This also applies to oncoming traffic on the same carriageway.',
      },
      {
        title: 'Emergency corridor (Rettungsgasse)',
        text: 'On an autobahn or a road outside town with two or more lanes each way, as soon as traffic slows to walking pace or stops, vehicles in the left lane move to the far left and everyone else moves right to leave a lane for emergency vehicles.',
      },
      {
        title: 'Passing cyclists and pedestrians',
        text: 'When you overtake a cyclist, a person on foot or an e-scooter rider, leave at least 1.5 m in town and at least 2 m outside town. If there is not enough room, stay behind.',
      },
      {
        title: '30 zones and walking-pace streets',
        text: 'Inside a 30 km/h zone right before left normally applies at every junction. In a traffic-calmed area (blue sign showing people playing) you must drive at walking pace, people may use the whole street, and you may park only in marked spaces.',
      },
      {
        title: 'Licence on probation',
        text: 'A first licence is on probation for two years. A zero alcohol rule applies, and one serious traffic offence (or two less serious ones) in that time leads to a compulsory improvement course and extends the probation by two more years.',
      },
      {
        title: 'Accompanied driving from 17 (BF17)',
        text: 'There is no learner permit: you learn only with a driving instructor. You can apply for the licence from six months before your 17th birthday, take the theory test from three months before it and the practical test from one month before it. From 17 you may drive only with an accompanying person named on your certificate, who must be at least 30, have held a car licence for 5 years and have no more than one penalty point. From 18 you drive alone.',
      },
    ],
  },
  sources: [
    { title: 'Straßenverkehrs-Ordnung (StVO), official text', url: 'https://www.gesetze-im-internet.de/stvo_2013/' },
    {
      title: 'StVO § 37: traffic lights and the green-arrow sign',
      url: 'https://www.gesetze-im-internet.de/stvo_2013/__37.html',
    },
    { title: 'StVO § 8: right of way and roundabouts', url: 'https://www.gesetze-im-internet.de/stvo_2013/__8.html' },
    {
      title: 'Straßenverkehrsgesetz (StVG) § 24a: 0.5 per mille limit',
      url: 'https://www.gesetze-im-internet.de/stvg/__24a.html',
    },
    {
      title: 'Straßenverkehrsgesetz (StVG) § 24c: alcohol and cannabis ban for novice drivers',
      url: 'https://www.gesetze-im-internet.de/stvg/__24c.html',
    },
    {
      title: 'Fahrerlaubnis-Verordnung (FeV), Anlage 7: theory and practical test',
      url: 'https://www.gesetze-im-internet.de/fev_2010/anlage_7.html',
    },
    {
      title: 'Fahrerlaubnis-Verordnung (FeV) § 48a: accompanied driving from 17',
      url: 'https://www.gesetze-im-internet.de/fev_2010/__48a.html',
    },
    {
      title: 'TÜV NORD: Theorieprüfung',
      url: 'https://www.tuev-nord.de/de/dienstleistungen/fuehrerschein-und-fahrzeug/theoriepruefung/',
    },
    {
      title: 'TÜV NORD: Praktische Führerscheinprüfung',
      url: 'https://www.tuev-nord.de/de/dienstleistungen/fuehrerschein-und-fahrzeug/praktische-pruefung/',
    },
    {
      title: 'Bundestag: driving-licence reform (Fahrlehrergesetz), November 2026',
      url: 'https://www.bundestag.de/dokumente/textarchiv/2026/kw45-de-fahrlehrergesetz-1230606',
    },
  ],
  lastReviewed: '2026-11-28',
};
