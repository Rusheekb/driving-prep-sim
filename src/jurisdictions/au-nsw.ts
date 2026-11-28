import type { JurisdictionProfile } from '../core/types';

/**
 * New South Wales. Rules follow Transport for NSW's Road User Handbook
 * (February 2026 edition) and the road rules pages on nsw.gov.au. The mock
 * test follows "A Guide to the Driving Test" and the Driving Test (Class C)
 * Testing Officer's Manual, which publish the pass standard and the fail items.
 */
export const AU_NSW: JurisdictionProfile = {
  id: 'au-nsw',
  name: 'New South Wales',
  country: 'Australia',
  countryCode: 'AU',
  flag: '🇦🇺',
  licensingAuthority: 'Transport for NSW; tests are booked through Service NSW',
  handbookName: 'Road User Handbook',
  handbookUrl: 'https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/roads-safety-and-rules/safety-updates-for-nsw-road-users/road-user-handbook',
  drivingSide: 'left',
  speedUnit: 'km/h',
  // The default limit in a built-up area is 50 km/h (100 km/h elsewhere). Signed local traffic areas are
  // 40 km/h and high pedestrian activity areas 30 or 40 km/h; main roads through towns are commonly 60 km/h.
  // School zones are 40 km/h at school times. Shared zones are 10 km/h, the figure used here for car parks.
  speedLimits: {
    residential: 50,
    urban: 50,
    arterial: 60,
    school: 40,
    lot: 10,
  },
  rules: {
    turnOnRed: 'signed_only',
    // The rules require "sufficient warning" before a turn or lane change, with no set distance.
    signalMinDistanceM: null,
    signalGuidanceDistanceM: 30,
    // The only timed figure is 5 seconds, and it applies to pulling out from the kerb or a parking space.
    signalMinTimeLaneChangeS: 3,
    followingGapS: 3,
    uncontrolledPriority: 'priority_to_right',
    allWayStops: false,
    roundabout: {
      signalOnExit: true,
      signalOnApproach: 'by_exit_direction',
    },
    pedestrianPriority: 'on_crossing',
    trafficLightSequence: 'red_green_amber',
    headlightsInRain: true,
    notes: [
      'A red light means stop. You may turn left on red only where a "Left turn on red permitted after stopping" sign is displayed. Stop first, then turn when it is clear, giving way to traffic from your right.',
      "At a pedestrian (zebra) crossing you must give way to anyone crossing, and you must not overtake a vehicle that is stopping or has stopped there. At a children's crossing showing its flags, stay stopped until everyone has left the crossing.",
      'At an intersection with no signs, lines or traffic lights, give way to vehicles coming from your right. If you are turning right, also give way to oncoming vehicles going straight ahead or turning left. At a T-intersection, the driver on the road that ends gives way to all vehicles on the continuing road.',
      'When you turn left or right at an intersection, with or without traffic lights, you must give way to pedestrians crossing the road you are turning into. This does not apply at roundabouts.',
      'Indicate long enough to warn other road users before you turn, change lanes, merge or pull over. There is no set distance, but you must indicate for at least 5 seconds before pulling out from the kerb or a parking space.',
      'Keep at least a three-second gap to the vehicle in front (your crash avoidance space). Make it four seconds or more in rain, at night or on unsealed roads.',
      'Roundabouts: give way to all vehicles already in the roundabout. Indicate left or right on approach if you are turning and keep indicating as you turn. Going straight ahead needs no signal on approach. Indicate left as you leave, if practical, and cancel it once you have left.',
      'Headlights must be on between sunset and sunrise and whenever there is not enough daylight to see a person in dark clothing 100 metres away. The handbook also tells you to switch them on when it starts to rain.',
      'The Road User Handbook has no all-way stop rule. At a stop sign, stop completely before the line and as close to it as you can, then give way. In the driving test that means within 1 metre of the line with no part of the car over it.',
      'A yellow light means stop. You may only keep going if you are so close that you cannot stop safely before the stop line.',
    ],
  },
  roadStyle: {
    centreLineColour: 'white',
    warningSign: 'yellow_diamond',
    speedLimitSign: 'red_circle_on_panel',
    yieldSignText: 'GIVE WAY',
    crosswalkStyle: 'zebra',
    trafficLightPlacement: 'near_side',
    signalHousing: 'black',
  },
  terms: {
    yield: 'give way',
    curb: 'kerb',
    turnSignal: 'indicator',
    parkingBrake: 'handbrake',
    crosswalk: 'pedestrian crossing',
    sidewalk: 'footpath',
    intersection: 'intersection',
    roundabout: 'roundabout',
    trafficLight: 'traffic light',
    amber: 'yellow',
    license: 'licence',
    roadTest: 'driving test',
    threePointTurn: 'three-point turn',
    parallelPark: 'reverse parallel park',
    examiner: 'testing officer',
    blindSpotCheck: 'head check',
    observationRoutine: 'mirrors, indicator, head check',
    accelerator: 'accelerator',
    parkingLot: 'car park',
    highway: 'motorway',
  },
  roadTest: {
    officialName: 'Driving Test',
    typicalDurationMin: 40,
    scoring: {
      style: 'fault_count',
      pointsPerMinor: 1,
      pointsPerSerious: 16,
      // 25 zones x 4 checks marked in every zone = 100, plus a hazard-response check in zones with a hazard
      // (up to 125). 90% of 100 allows 10 missed checks; the manual's sample sheet shows 95 out of 104.
      maxPoints: 10,
      seriousIsAutoFail: true,
      officiallyPublished: true,
      description:
        'You pass with a score of 90% or more and no fail items. The course has 25 zones, each marked for speed management, road positioning, decision making and vehicle control, plus your response to a hazard in zones that have one. That allows 10 missed checks, or up to 12 if every zone has a hazard. A single fail item fails the test whatever your score. The mock test counts each error as one missed check and allows 10.',
    },
    mockTestManeuvers: ['curbside_stop', 'three_point_turn', 'parallel_park'],
    maneuverNotes:
      'Every test has a kerbside stop, on an upward slope where possible so it doubles as a hill start, plus one other manoeuvre: a three-point turn, a reverse parallel park or an angle park, depending on what is available locally. Finish parallel, less than 500 mm from the kerb and 1 to 2 metres from other vehicles, in at most 4 direction changes (5 for a three-point turn). Ending 1 metre or more from the kerb, reversing more than 7 metres back from the car you park behind, or mounting the kerb is a fail item. There is no emergency stop.',
    preDriveChecks: [
      'Arrive at least 15 minutes early with a fully licensed driver, park in the driving test parking area and check in at the counter.',
      'Bring your licence, a completed licence application form, glasses or contact lenses if you need them, and a way to pay the licence fee.',
      'If you are under 25, bring your completed Learner Driver Log Book showing at least 120 hours, including 20 at night. If you use a log book app, submit it at least 48 hours before the test.',
      'The testing officer checks that the car is registered, roadworthy and suitable: working indicators and brake lights, legal tyres, seatbelts and head restraints, no windscreen cracks that block the view and no broken mirrors. If a problem cannot be fixed on the spot the test is terminated and the booking fee is lost.',
      'Leave safety systems such as autonomous emergency braking and traction control switched on. Park assist must be off for the reversing manoeuvres. A reversing camera or sensors may be used, but you must still check your mirrors and look around the car.',
      'Secure any loose items in the car. The test starts when you sign the score sheet.',
    ],
    automaticFailExamples: [
      'Disobeying a sign, signal or road marking: not stopping at a red light or at a yellow light when it was safe to stop, or stopping at a stop line with any part of the car over it.',
      'Going over the speed limit at any time, including the 40 km/h school zone limit and the 90 km/h learner limit.',
      'Not giving way to a vehicle or pedestrian when you are required to.',
      'Colliding with a vehicle, pedestrian or object, or mounting the kerb.',
      'Following the vehicle in front too closely.',
      'The testing officer having to help you, by word or by using the controls.',
      'Unnecessarily crossing a lane, edge or centre line, driving on the wrong side of the road, or turning from the wrong lane.',
      "Frequently missing head checks, or frequently not indicating when the law requires it. The testing officer's manual counts three or more of either kind of error.",
      'Not wearing your seatbelt, or answering or using a mobile phone.',
    ],
    overview: [
      'The Driving Test is the final step from a learner licence to a provisional P1 licence. You must be at least 17 and have passed the Hazard Perception Test. If you are under 25 you also need 12 months on your learner licence and 120 logged hours.',
      'You drive a set course of 25 zones on public roads from a service centre, in a car you provide. Transport for NSW does not publish a set length; allow roughly 30 to 45 minutes.',
      'The testing officer gives directions and marks five things: speed management, road positioning, decision making, responding to hazards and vehicle control.',
      'You do a kerbside stop and one other manoeuvre, such as a three-point turn or a reverse parallel park.',
      'A fail item does not usually end the drive. The test normally continues so you get a full assessment, but you cannot pass. An action that is clearly dangerous can end the test on the spot.',
      'You are given your score sheet and general feedback afterwards. If you fail, you must wait at least 7 days before another attempt.',
    ],
  },
  knowledgeTest: {
    officialName: 'Driver Knowledge Test (DKT)',
    questionCount: 45,
    passMark: 41,
    timeLimitMin: null,
    notes:
      "The current Driver Knowledge Test page and handbook do not state the question count or pass mark. The long-standing format is 45 multiple-choice questions with no time limit: 15 general knowledge (12 correct needed) and 30 road safety (29 needed), so 41 is the lowest pass. The NSW Government still publishes exactly this format for the matching Rider Knowledge Test. Confirm with Service NSW before you sit it. Take it in person at a service centre from age 16, paying for each attempt, or as DKT online from 15 years 11 months: a 4 to 6 hour interactive course with a test you can repeat for one fee.",
  },
  facts: {
    bacLimit: 0.05,
    bacLimitNovice: 0,
    bacNote:
      'With a full licence your blood alcohol concentration must be under 0.05 grams per 100 mL, so 0.05 itself is over the limit. Learner, P1 and P2 drivers must have a zero BAC. The limit is under 0.02 for drivers of buses, taxis, rideshare vehicles and heavy vehicles over 13.9 tonnes. Police can breath-test any driver at any time, and you must not drink alcohol while driving.',
    handheldPhoneBan: true,
    phoneNote:
      'Nobody may hold a phone while driving, even when stopped at lights or in traffic. Learner, P1 and P2 drivers must not use a phone at all, including hands-free, in a holder or for navigation. Full licence holders may only make or take calls and play audio, hands-free or with the phone in a commercially made holder fixed to the car; navigation is allowed only with the phone in the holder. Mobile phone detection cameras operate across NSW.',
    seatbeltNote:
      'Everyone must wear a seatbelt, one person to a seat, and the driver is responsible for making sure every passenger is buckled up. Children under 7 must be in an approved child car seat: rear-facing up to 6 months, rear-facing or forward-facing with an inbuilt harness from 6 months to 4 years, and a forward-facing seat or booster from 4 to 7. Seatbelt detection cameras are in use.',
    minLearnerAge: '16',
    minSoloAge: '17',
    schoolZoneNote:
      'School zones are 40 km/h on school days, at most schools from 8 to 9:30 am and from 2:30 to 4 pm. The times are on the sign, and every zone has at least one flashing-light sign. A few zones use different times, and some school zones inside 30 km/h areas operate at 30 km/h. Increased fines and demerit points apply to certain school zone offences.',
    // NSW has no stop-for-the-school-bus law. Its 40 km/h rule for buses with flashing lights is under extras.
    schoolBusRule: null,
    extras: [
      {
        title: 'Buses with flashing lights',
        text: 'There is no rule to stop for a school bus. Instead, when the lights on top of a bus showing a "40 when lights flash" sign are flashing, you must not overtake it at more than 40 km/h. In a signed school bus stop zone, the 40 km/h limit applies to passing the bus in either direction.',
      },
      {
        title: 'Slow to 40 for flashing lights',
        text: 'When you pass a stopped emergency vehicle with flashing blue or red lights, or a stopped tow truck or breakdown assistance vehicle with flashing lights, slow down to 40 km/h where the speed limit is 80 km/h or less. Where the limit is over 80 km/h, slow down safely and move over, changing lanes if it is safe.',
      },
      {
        title: 'Passing bicycle riders',
        text: 'Leave at least 1 metre when you overtake a bicycle rider where the speed limit is 60 km/h or less, and at least 1.5 metres where it is higher. You may cross single or double white lines to do so, but only if you have a clear view of approaching traffic and it is safe.',
      },
      {
        title: 'L and P plate limits',
        text: 'Learner and P1 drivers may not exceed 90 km/h, and P2 drivers 100 km/h, even where the posted limit is higher. Any speeding offence puts a learner or P1 driver over their demerit point limit, so the licence is suspended. P1 drivers under 25 may carry only one passenger under 21 between 11 pm and 5 am.',
      },
      {
        title: 'U-turns at traffic lights',
        text: 'You must not make a U-turn at traffic lights unless a "U-turn permitted" sign is displayed. U-turns are also banned across an unbroken dividing line and on motorways.',
      },
      {
        title: 'Keep left unless overtaking',
        text: 'Where the speed limit is over 80 km/h, or a "Keep left unless overtaking" sign is posted, you must stay out of the right lane unless you are overtaking, turning right, making a U-turn, avoiding an obstruction or the left lane is stopped or moving slowly.',
      },
    ],
  },
  faultSeverityOverrides: {
    // Fail item 5, "Exceeding the speed limit": the guide says you fail if you exceed the limit at any time.
    speeding: 'serious',
    // Fail item 1, "Disobeying traffic signs, signals or road markings": stopped at a red light or stop
    // line with part of the vehicle over the line, or unable to keep within a marked lane.
    stopped_over_line: 'serious',
    blocked_crosswalk: 'serious',
    lane_straddling: 'serious',
    // Fail item 4, "Performing an illegal act or manoeuvre": turning from the incorrect lane or position.
    wrong_lane_for_turn: 'serious',
    // Fail item 15, "Unreasonably obstructing other vehicles or pedestrians": blocking an intersection.
    blocked_junction: 'serious',
  },
  sources: [
    {
      title: 'Road User Handbook, February 2026 edition (Transport for NSW)',
      url: 'https://www.nsw.gov.au/sites/default/files/2022-11/Road-User-Handbook-English.pdf',
    },
    {
      title: 'A Guide to the Driving Test (Transport for NSW)',
      url: 'https://www.nsw.gov.au/sites/default/files/2021-08/guide-to-driving-test.pdf',
    },
    {
      title: "Driving Test (Class C) Testing Officer's Manual, version 3 (Transport for NSW)",
      url: 'https://www.nsw.gov.au/sites/default/files/2021-09/testing-officers-manual.pdf',
    },
    {
      title: 'The Driving Test (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driver-and-rider-licences/driver/tests/driving-test',
    },
    {
      title: 'Driver Knowledge Test (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driver-and-rider-licences/driver/tests/dkt',
    },
    {
      title: 'Speed limits (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/roads-safety-and-rules/safe-driving/speed-limits-and-cameras/speed-limits',
    },
    {
      title: 'Rider Knowledge Test: the published 45-question format (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driver-and-rider-licences/rider/tests/knowledge-test',
    },
    {
      title: 'Provisional P1 licence (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driver-and-rider-licences/driver/provisional-p1',
    },
    {
      title: 'Pedestrian crossings (NSW Government)',
      url: 'https://www.nsw.gov.au/driving-boating-and-transport/driving-nsw/roads-safety-and-rules/stopping-giving-way-turning/pedestrian-crossings',
    },
    {
      title: 'School zones (Transport for NSW)',
      url: 'https://www.transport.nsw.gov.au/roadsafety/community/schools/school-zones',
    },
  ],
  lastReviewed: '2026-11-28',
};
