import type { JurisdictionProfile } from '../core/types';

/**
 * New York State. Rules follow the DMV's New York State Driver's Manual (MV-21)
 * and the Vehicle and Traffic Law (VTL). The DMV publishes the list of errors
 * scored on the road test but not their point values or a pass mark, so the
 * mock test marking is an approximation (see roadTest.scoring).
 * New York City differs from the rest of the state in several places; those
 * differences are called out in the notes rather than modelled.
 */
export const US_NY: JurisdictionProfile = {
  id: 'us-ny',
  name: 'New York',
  country: 'United States',
  countryCode: 'US',
  flag: '🇺🇸',
  licensingAuthority: 'New York State Department of Motor Vehicles (DMV)',
  handbookName: "New York State Driver's Manual",
  handbookUrl: 'https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests',
  drivingSide: 'right',
  speedUnit: 'mph',
  // The Driver's Manual gives 55 mph where no limit is posted and 25 mph in New York City unless
  // another limit is posted. Cities and villages elsewhere post their own area limits; 30 mph is
  // the usual one, so the town here is posted the way an upstate city would be.
  // School speed limits are set zone by zone and posted (VTL 1180(c)); 20 mph is a typical figure.
  speedLimits: {
    residential: 30,
    urban: 30,
    arterial: 35,
    school: 20,
    lot: 10,
  },
  rules: {
    // Statewide rule. In New York City a turn on red is illegal unless a sign permits it.
    turnOnRed: 'allowed_after_stop',
    // VTL 1163(b) and the manual: signal for at least the last 100 feet before turning.
    signalMinDistanceM: 30.48,
    signalGuidanceDistanceM: 30.48,
    // The manual gives the same 100 feet for lane changes and no time figure.
    signalMinTimeLaneChangeS: 3,
    // Driver's Manual, Chapter 8: the two-second rule.
    followingGapS: 2,
    uncontrolledPriority: 'first_to_arrive_then_right',
    allWayStops: true,
    roundabout: {
      signalOnExit: true,
      signalOnApproach: 'none',
    },
    pedestrianPriority: 'on_crossing',
    trafficLightSequence: 'red_green_amber',
    headlightsInRain: true,
    notes: [
      'Right on red is allowed after a full stop, once you have yielded to traffic and to people crossing, unless a NO TURN ON RED sign is posted. New York City is the opposite: never turn on red there unless a sign permits it. Never turn against a red arrow.',
      'Left on red is allowed only from a one-way street onto another one-way street, after a full stop and yielding. This too is not allowed in New York City unless a sign permits it.',
      'Signal at least 100 feet before every turn and every lane change, with your turn signal or a hand signal.',
      'At an intersection with no signs or signals, yield to traffic already in the intersection. If two drivers arrive at the same time at right angles, the driver on the left yields to the driver on the right. The same applies when two drivers stop at STOP signs at the same time.',
      'A driver turning left yields to oncoming traffic, and a driver entering a traffic circle or roundabout yields to drivers already in it.',
      'Where there is no traffic signal, pedestrians in a marked or unmarked crosswalk have the right-of-way. Slow down or stop for them, stop well back so other drivers can see them, and never pass a vehicle that has stopped at a crosswalk.',
      'Roundabouts: wait for a gap in the circulating traffic, travel counter-clockwise, and switch on your right turn signal as you approach your exit.',
      'Headlights must be on from half an hour after sunset to half an hour before sunrise, when visibility is under 1,000 feet, and whenever you use the wipers for rain, snow or sleet. Daytime running lights do not count as headlights.',
      'Use the two-second rule as your minimum following distance, and make it at least three or four seconds in bad weather or behind a large truck.',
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
    roadTest: 'road test',
    threePointTurn: 'three-point turn',
    parallelPark: 'parallel park',
    examiner: 'examiner',
    blindSpotCheck: 'blind spot check',
    observationRoutine: 'mirrors, signal, look over your shoulder, then go',
    accelerator: 'gas pedal',
    parkingLot: 'parking lot',
    highway: 'highway',
  },
  roadTest: {
    officialName: 'Road Test',
    typicalDurationMin: 15,
    scoring: {
      // The DMV's Class D scoring summary lists the scored errors without point values.
      // The 5/10/15-point values and the 30-point limit come from the examiner's score
      // sheet as reported by New York driving schools, not from a DMV web page.
      // Serious faults fail the mock test outright: with no official scheme to follow we
      // take the stricter reading, because examiners are reported to end the test for a
      // dangerous action or a serious traffic violation (pointsPerSerious is then unused).
      style: 'points_deducted',
      pointsPerMinor: 5,
      pointsPerSerious: 15,
      maxPoints: 30,
      seriousIsAutoFail: true,
      officiallyPublished: false,
      description:
        'The DMV lists the errors that are scored but does not publish their point values or the pass mark. New York driving schools report that each error costs 5, 10 or 15 points and that more than 30 points is a fail. The mock test charges 5 points per minor fault against that 30-point limit and fails any serious fault, because examiners are reported to end the test for a dangerous action or a serious traffic violation such as not stopping at a STOP sign.',
    },
    mockTestManeuvers: ['parallel_park', 'three_point_turn'],
    maneuverNotes:
      "Be ready to parallel park and to make a three-point turn, along with left and right turns and driving through intersections. The Driver's Manual says to finish parallel parking with your wheels no more than one foot from the curb, and to look through the rear window while you back up rather than relying on the mirrors. Park using your own observation instead of leaning on a back-up camera or a self-parking feature. An emergency stop is not among the listed maneuvers.",
    preDriveChecks: [
      'Know where the controls are before you set off: turn signals, wipers, defroster, headlights, hazard lights, horn and parking brake. The DMV does not publish a fixed checklist, so treat this as preparation rather than an official list.',
      'The vehicle must be properly registered, insured and inspected and in good working order, with working doors and seat belts, including one for the examiner.',
      'Bring your photo learner permit, your glasses or contacts if the permit requires them, and your original pre-licensing course certificate (MV-278) or driver education certificate (MV-285). Copies are not accepted.',
      'If you are under 18, also bring the Certification of Supervised Driving (MV-262) signed by a parent or guardian.',
      'A driver aged 21 or over with a license valid for the test vehicle must bring you to the test.',
    ],
    automaticFailExamples: [
      'This is not an official list, because the DMV does not publish one. These are the reasons examiners are widely reported to end a test.',
      'A collision with a vehicle, a person or an object.',
      'A dangerous action, or the examiner having to step in to prevent a crash.',
      'A serious traffic violation, such as running a red light or a STOP sign.',
      'More than 30 points of errors on the score sheet.',
    ],
    overview: [
      'The drive is on public streets with a DMV license examiner, in a vehicle you bring. The DMV does not publish a fixed length; about 15 minutes is the figure usually reported.',
      'Arrive before your appointment time with your documents ready, and know how to work the controls of the vehicle you bring.',
      'You drive through intersections, make left and right turns, parallel park and make a three-point turn.',
      'You are marked on leaving the curb, turns and intersections, parking and backing, driving in traffic and control of the vehicle.',
      'Results are posted on the DMV road test results site after 6 PM on the day of the test.',
      'If you fail, your permit stays valid until it expires and the DMV page says to wait at least 14 days before taking the test again. The permit fee covers two road tests; after two fails you pay $10 for two more.',
    ],
  },
  knowledgeTest: {
    officialName: 'Learner Permit Written Test',
    questionCount: 20,
    passMark: 14,
    timeLimitMin: null,
    notes:
      "Multiple choice, based on the Driver's Manual: rules of the road, safe driving, road signs and the alcohol and drug laws. You need 14 of the 20 questions right, including at least 2 of the 4 road-sign questions. Applicants who qualify through the DMV's online pre-screening can take the permit test at home on a computer or tablet with a webcam; that test has its own format and pass mark, so follow the instructions on the DMV page.",
  },
  facts: {
    bacLimit: 0.08,
    bacLimitNovice: 0.02,
    bacNote:
      'A BAC of 0.08% or more is driving while intoxicated (DWI), and 0.18% or more is aggravated DWI. A BAC above 0.05% is legal evidence that you are impaired and can bring a DWAI charge. Under the Zero Tolerance Law, a driver under 21 with a BAC of 0.02% to 0.07% faces a six-month suspension for a first violation.',
    handheldPhoneBan: true,
    phoneNote:
      'Holding a phone to talk, or using any hand-held device to text, email, browse, take pictures or play games while driving is illegal. Hands-free calls are allowed, and you may call for emergency help. A conviction adds 5 driver violation points and a fine of $50 to $200 for a first offense. Junior and probationary drivers lose their license or permit for 120 days on a first conviction.',
    seatbeltNote:
      'Everyone in the vehicle must be restrained, in every seat. Children under 2 ride rear-facing, children under 4 ride in a child safety seat, and children from 4 until their 8th birthday ride in a child restraint that fits them. The driver is responsible for passengers under 16 and can be fined and given driver violation points for each one who is not properly restrained.',
    minLearnerAge: '16',
    minSoloAge: '16½',
    schoolZoneNote:
      'School speed limits are posted zone by zone. They apply on school days at the times shown on the sign, which fall between 7 AM and 6 PM, or whenever the beacons on the sign are flashing. The number varies from zone to zone; this simulator uses 20 mph.',
    schoolBusRule:
      'When a school bus stops and flashes its red lights, traffic in both directions must stop before reaching it, even on a divided highway or a multi-lane road, in front of a school and in a school parking lot. Stop at least 20 feet away and stay stopped until the red lights stop flashing or the bus driver or a traffic officer signals you to go. A first conviction brings a fine of $250 to $400 and possibly up to 30 days in jail, plus 8 driver violation points (raised from 5 for violations on or after 16 February 2026).',
    extras: [
      {
        title: 'New York City is different',
        text: 'No turns on red unless a sign permits one, and the speed limit is 25 mph unless another limit is posted. A junior license does not allow any driving in the five boroughs.',
      },
      {
        title: 'Move Over Law',
        text: 'Slow down and, when you safely can, move over a lane for police, fire, ambulance, tow and maintenance vehicles showing flashing lights, and for any vehicle parked, stopped or standing on the shoulder of a parkway or controlled-access highway.',
      },
      {
        title: 'Before you can take the road test',
        text: 'Complete the 5-hour pre-licensing course or a driver education course. If you are under 18 you must also hold your permit for at least six months and log at least 50 hours of supervised practice, 15 of them after sunset.',
      },
      {
        title: 'Learner permit limits',
        text: 'Drive only with a supervising driver aged 21 or over who holds a valid license for the vehicle. Permit holders under 18 in New York City may drive only from 5 AM to 9 PM, in a car with dual controls, supervised by a parent, guardian or driving instructor.',
      },
      {
        title: 'Junior license limits',
        text: 'Under 18, upstate you may drive alone from 5 AM to 9 PM, and from 9 PM to 5 AM only directly between home and work or a school course. Long Island has tighter limits and New York City allows no driving at all. Carry no more than one passenger under 21 who is not immediate family, unless a parent, guardian or driving instructor is supervising you.',
      },
    ],
  },
  sources: [
    {
      title: "Driver's Manual, Chapter 4: Traffic Control",
      url: 'https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests/chapter-4-traffic-control',
    },
    {
      title: "Driver's Manual, Chapter 5: Intersections and Turns",
      url: 'https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests/chapter-5-intersections-and-turns',
    },
    {
      title: "Driver's Manual, Chapter 8: Defensive Driving",
      url: 'https://dmv.ny.gov/new-york-state-drivers-manual-practice-tests/chapter-8-defensive-driving',
    },
    {
      title: "Driver's Manual, Chapter 9: Alcohol and Other Drugs",
      url: 'https://dmv.ny.gov/about-dmv/chapter-9-alcohol-and-other-drugs',
    },
    {
      title: "Driver's Manual, Chapter 10: Special Driving Conditions (headlights)",
      url: 'https://dmv.ny.gov/about-dmv/chapter-10-special-driving-conditions',
    },
    {
      title: 'DMV: Schedule and Take a Road Test',
      url: 'https://dmv.ny.gov/driver-license/schedule-and-take-road-test',
    },
    {
      title: 'DMV: Road Test Results (Class D scoring summary)',
      url: 'https://dmv.ny.gov/driver-license/road-test-results',
    },
    {
      title: 'DMV: The Graduated License Law',
      url: 'https://dmv.ny.gov/driver-license/younger-driver/the-graduated-license-law',
    },
    {
      title: 'DMV: School Bus Safety',
      url: 'https://dmv.ny.gov/more-info/school-bus-safety',
    },
    {
      title: 'DMV memo on the driver violation point values in force from 16 February 2026',
      url: 'https://www.ejustice.ny.gov/LawEnforcement/docs/dmv/P2M12026.pdf',
    },
  ],
  lastReviewed: '2026-11-28',
};
