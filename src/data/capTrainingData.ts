/**
 * DRISHTI Common Alerting Protocol (CAP v1.2) Training & Fine-Tuning Corpus
 * 
 * Comprehensive dataset containing curated, verified emergency warning message pairs,
 * multi-lingual regional translations (English, Assamese, Hindi, Bengali, Manipuri, Bodo, Khasi),
 * OASIS CAP v1.2 XML schemas, and citizen dissemination share payloads.
 */

export interface CapTrainingSample {
  id: string;
  scenarioCode: string;
  eventType: 'FLASH_FLOOD' | 'LANDSLIDE_MUDFLOW' | 'EMBANKMENT_BREACH' | 'DAM_SPILLWAY_RELEASE' | 'URBAN_DEPRESSION_FLOOD' | 'CLOUDBURST_TORRENTIAL';
  urgency: 'Immediate' | 'Expected' | 'Future';
  severity: 'Extreme' | 'Severe' | 'Moderate';
  certainty: 'Observed' | 'Likely' | 'Possible';
  targetRegion: {
    district: string;
    state: string;
    corridor: string;
    polygonWKT: string;
    centerCoordinates: [number, number]; // [lng, lat]
    populationAtRisk: number;
  };
  triggerSensors: {
    sensorId: string;
    readingMeters: number;
    dangerLevelMeters: number;
    sarConfidencePct: number;
  };
  translations: {
    en: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
    as: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
    hi: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
    bn: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
    mni: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
    brx: {
      headline: string;
      description: string;
      instruction: string;
      sms_short: string;
    };
  };
  oasisCapXml: string;
  socialSharePayload: {
    whatsappText: string;
    smsText: string;
    emergencyHelplines: string[];
    safeShelterName: string;
    safeShelterCoordinates: [number, number];
    evacRouteSummary: string;
  };
  trainingMetrics: {
    readabilityGrade: string; // e.g. 'Grade 5 (Simple & Panic-Free)'
    actionabilityScore: number; // 0-100
    bleuScore: number; // 0.0 - 1.0 translation consistency
    smsCharCount: number;
    cbsCharCount: number;
    urgencyWeight: number;
  };
}

export const CAP_WARNING_TRAINING_DATASET: CapTrainingSample[] = [
  {
    id: 'CAP-TRN-001',
    scenarioCode: 'NER-FLASH-SONAPUR-01',
    eventType: 'LANDSLIDE_MUDFLOW',
    urgency: 'Immediate',
    severity: 'Extreme',
    certainty: 'Observed',
    targetRegion: {
      district: 'East Jaintia Hills & Ri-Bhoi',
      state: 'Meghalaya',
      corridor: 'Sonapur Tunnel NH-6 Highway Sector',
      polygonWKT: 'POLYGON((92.34 25.09, 92.40 25.14, 92.42 25.10, 92.36 25.07, 92.34 25.09))',
      centerCoordinates: [92.3685, 25.1142],
      populationAtRisk: 38500
    },
    triggerSensors: {
      sensorId: 'SEN-NE-002 (Sonapur River Gauge)',
      readingMeters: 13.8,
      dangerLevelMeters: 5.1,
      sarConfidencePct: 96.5
    },
    translations: {
      en: {
        headline: '[RED ALERT] Flash Flood & Landslide: Sonapur NH6 Blocked',
        description: 'Copernicus Sentinel-1 SAR and river telemetry confirm active mudslide and 2.6m water surge across Sonapur NH-6 corridor.',
        instruction: 'Evacuate immediately via NH40 Shillong Bypass high corridor to JN Stadium Relief Hub. DO NOT ENTER SONAPUR TUNNEL. Helpline: 112 / 1070.',
        sms_short: 'EMERGENCY: NH6 Sonapur blocked by landslide/flood. Evacuate via NH40 Bypass to JN Stadium Hub. Call 112/1070. NER-EOC'
      },
      as: {
        headline: '[জৰুৰীকালীন সতৰ্কবাৰ্তা] সোণাপুৰ NH6ত ভূমিস্খলন আৰু বানপানী',
        description: 'ৰাডাৰ আৰু চেন্সৰৰ তথ্য অনুসৰি সোণাপুৰ সুৰঙ্গ পথত প্ৰচণ্ড ভূমিস্খলন আৰু ২.৬ মিটাৰ পানী বৈছে।',
        instruction: 'তাৎক্ষণিকভাৱে NH40 শ্বিলং বাইপাছেৰে সুৰক্ষিত সাহায্য শিবিৰলৈ (JN ষ্টেডিয়াম) যাওক। সোণাপুৰ পথত নোসোমাব। হেল্পলাইন: ১১২ / ১০৭০।',
        sms_short: 'জৰুৰী: সোণাপুৰ NH6 পথ বন্ধ। NH40 বাইপাছেৰে JN ষ্টেডিয়াম সাহায্য শিবিৰলৈ যাওক। সহায়ৰ বাবে ১১২ / ১০৭০ ডায়েল কৰক।'
      },
      hi: {
        headline: '[रेड अलर्ट] सोनापुर NH6 पर भारी भूस्खलन एवं बाढ़ चेतावनी',
        description: 'उपग्रह सार एवं नदी सेंसरों द्वारा सोनापुर NH-6 पर 2.6 मीटर जलप्लावन एवं भूस्खलन की पुष्टि हुई है।',
        instruction: 'तुरंत NH40 शिलांग बाईपास से जेएन स्टेडियम राहत शिविर की ओर निकलें। सोनापुर टनल क्षेत्र में प्रवेश न करें। हेल्पलाइन: 112 / 1070।',
        sms_short: 'आपातकालीन सूचना: सोनापुर NH6 भूस्खलन से बंद। NH40 बाईपास से जेएन स्टेडियम राहत केंद्र जाएं। कॉल करें: 112/1070।'
      },
      bn: {
        headline: '[জরুরি সতর্কতা] সোনাপুর NH6 ভূমিধস ও আকস্মিক বন্যা',
        description: 'উপগ্রহ রাডার সোনাপুর NH-6 এ ২.৬ মিটার জলপ্লাবন ও ভূমিধসের সত্যতা নিশ্চিত করেছে।',
        instruction: 'অবিলম্বে NH40 শিলং বাইপাস দিয়ে নিরাপদ ত্রাণ শিবির জেএন স্টেডিয়ামে পৌঁছান। সোনাপুর টানেলে যাবেন না। হেল্পলাইন: ১১২ / ১০৭০।',
        sms_short: 'জরুরি: সোনাপুর NH6 বন্ধ। NH40 বাইপাস দিয়ে জেএন স্টেডিয়াম আশ্রয়কেন্দ্রে যান। হেল্পলাইন: ১১২ / ১০৭০।'
      },
      mni: {
        headline: '[রেদ এলর্ত] সোণাপুর NH6 তা ঈশিং-ইচাও অমসুং লৈবাক তুম্বা',
        description: 'সোণাপুর NH6 তা ঈশিংনা চূপ্পা চাং ২.৬ মিতর য়ৌরে অমসুং লৈবাক তুম্বনা লম্বী থিংজিনখ্রে।',
        instruction: 'মীয়াম পুম্নমক NH40 শিলোং বাইপাস লম্বীগী খুথাংদা JN স্তেদিয়মদা লান্থোকপিয়ু। সোণাপুরদা চঙবীগনু। হেল্পলাইন: ১১২ / ১০৭০।',
        sms_short: 'জরুরি: সোণাপুর NH6 লম্বী থিংলে। NH40 বাইপাস চত্থোকপিয়ু। JN স্তেদিয়মদা চঙবিয়ু। হেল্পলাইন: ১১২ / ১০৭০।'
      },
      brx: {
        headline: '[गोनांथार सांग्रांथि] सोनापुर NH6 आव हा खुरखानाय आरो दैबाना',
        description: 'सोनापुर NH-6 ओनसोलआव दैबानानि गोथौथिया २.६ मिटार जाबाय आरो हा खुरखादों।',
        instruction: 'गासै सुबुंफोरखौ गोख्रैनो NH40 सिलं बायपासजों जेएन स्टेडियम मदद शिबिरआव थांनो खावलायनाय जाबाय। नम्बर: ११२ / १०७०।',
        sms_short: 'आपातकालीन: सोनापुर NH6 लामाया बन्द। NH40 सिलं बायपासजों जेएन स्टेडियम थां। कल खालाम: ११२/१०७०।'
      }
    },
    oasisCapXml: `<?xml version="1.0" encoding="UTF-8"?>
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>NER-EOC-2026-09-15-001</identifier>
  <sender>ner-eoc-shillong@ndma.gov.in</sender>
  <sent>2026-09-15T07:25:00+05:30</sent>
  <status>Actual</status>
  <msgType>Alert</msgType>
  <scope>Public</scope>
  <info>
    <category>Geo</category>
    <event>Flash Flood and Landslide</event>
    <urgency>Immediate</urgency>
    <severity>Extreme</severity>
    <certainty>Observed</certainty>
    <headline>[RED ALERT] Flash Flood & Landslide: Sonapur NH6 Blocked</headline>
    <description>Copernicus Sentinel-1 SAR and river telemetry confirm active mudslide and 2.6m water surge across Sonapur NH-6 corridor.</description>
    <instruction>Evacuate immediately via NH40 Shillong Bypass high corridor to JN Stadium Relief Hub. DO NOT ENTER SONAPUR TUNNEL. Helpline: 112 / 1070.</instruction>
    <area>
      <areaDesc>Sonapur NH-6 Tunnel Sector, East Jaintia Hills, Meghalaya</areaDesc>
      <polygon>25.09,92.34 25.14,92.40 25.10,92.42 25.07,92.36 25.09,92.34</polygon>
    </area>
  </info>
</alert>`,
    socialSharePayload: {
      whatsappText: `🚨 *URGENT CITIZEN EVACUATION ADVISORY* 🚨\n\n📍 *Sector:* Sonapur NH-6 Tunnel Corridor & East Jaintia Hills\n⚠️ *Hazard:* Critical Landslide & 2.6m Water Surge\n\n🛡️ *SAFE EVACUATION ROUTE:* Take *NH40 Shillong Bypass* (Elevated Safe Corridor)\n🏕️ *DESIGNATED RELIEF HUB:* JN Stadium Relief Complex, Shillong\n❌ *PROHIBITED ZONE:* Avoid Sonapur Tunnel Entry (Fully Blocked)\n\n📞 *Emergency Helplines:* 112 / 1070 (24x7 Control Room)\n🔗 *Live Route Map & Status:* https://drishti-ner.gov.in/evac/sonapur`,
      smsText: `EMERGENCY: NH6 Sonapur blocked by landslide & 2.6m flood. Evacuate via NH40 Bypass to JN Stadium Hub. Call 112/1070. NER-EOC`,
      emergencyHelplines: ['112 (National Emergency)', '1070 (State EOC)', '1077 (District Disaster Line)'],
      safeShelterName: 'JN Stadium Emergency Relief Hub Shillong',
      safeShelterCoordinates: [91.8845, 25.5788],
      evacRouteSummary: 'Take NH40 Shillong Elevated Bypass north-west to Polo Grounds'
    },
    trainingMetrics: {
      readabilityGrade: 'Grade 4 (High Clarity, Stress-Tolerant)',
      actionabilityScore: 98,
      bleuScore: 0.94,
      smsCharCount: 122,
      cbsCharCount: 88,
      urgencyWeight: 0.99
    }
  },
  {
    id: 'CAP-TRN-002',
    scenarioCode: 'NER-FLOOD-IMPHAL-02',
    eventType: 'URBAN_DEPRESSION_FLOOD',
    urgency: 'Immediate',
    severity: 'Extreme',
    certainty: 'Observed',
    targetRegion: {
      district: 'Imphal West & Imphal East',
      state: 'Manipur',
      corridor: 'Lamphelpat Basin & Nambul River Embankment',
      polygonWKT: 'POLYGON((93.89 24.78, 93.96 24.84, 93.97 24.81, 93.91 24.76, 93.89 24.78))',
      centerCoordinates: [93.9182, 24.8194],
      populationAtRisk: 46200
    },
    triggerSensors: {
      sensorId: 'SEN-NE-004 (Nambul River Urban Gauge)',
      readingMeters: 785.4,
      dangerLevelMeters: 783.0,
      sarConfidencePct: 94.0
    },
    translations: {
      en: {
        headline: '[RED ALERT] Imphal Valley Flood: Nambul River Breach at Lamphelpat',
        description: 'Nambul River overflowed high mark by +2.4m causing rapid urban flooding across Lamphelpat lowlands.',
        instruction: 'Move to Khuman Lampak Stadium Upper Deck Relief Shelter or Langol high ridge immediately. Keep away from subways and drains. Helpline: 112 / 1070.',
        sms_short: 'IMPHAL FLOOD ALERT: Lamphelpat flooded. Move to Khuman Lampak Stadium shelter or Langol heights immediately. Call 112. Manipur EOC'
      },
      as: {
        headline: '[জৰুৰী সতৰ্কতা] ইম্ফল উপত্যকা বানপানী: নামবুল নদীৰ বান্ধ ভাঙিছে',
        description: 'নামবুল নদীৰ পানী বিপদসীমাৰ ২.৪ মিটাৰ ওপৰেৰে বৈ লাম্ফেলপাটত প্লাৱন সৃষ্টি কৰিছে।',
        instruction: 'তাৎক্ষণিকভাৱে খুমান লাম্পাক ষ্টেডিয়াম বা লাংগোল উচ্চ অঞ্চললৈ যাওক। ১১২ / ১০৭০ ডায়েল কৰক।',
        sms_short: 'ইম্ফল সতৰ্কবাৰ্তা: লাম্ফেলপাট প্লাৱিত। খুমান লাম্পাক ষ্টেডিয়াম সাহায্য শিবিৰলৈ যাওক। হেল্পলাইন: ১১২।'
      },
      hi: {
        headline: '[रेड अलर्ट] इंफाल घाटी बाढ़: लाम्फेलपात में नाम्बुल नदी तटबंध टूटा',
        description: 'नाम्बुल नदी खतरे के निशान से 2.4 मीटर ऊपर बह रही है जिससे लाम्फेलपात क्षेत्र जलमग्न हो गया है।',
        instruction: 'खुमान लाम्पाक स्टेडियम राहत शिविर या लांगोल ऊंची पहाड़ियों पर तत्काल शरण लें। हेल्पलाइन: 112 / 1070।',
        sms_short: 'इंफाल बाढ़ चेतावनी: लाम्फेलपात जलमग्न। खुमान लाम्पाक स्टेडियम राहत शिविर पहुंचें। कॉल करें: 112।'
      },
      bn: {
        headline: '[জরুরি সতর্কতা] ইম্ফল উপত্যকায় বন্যা: লাম্ফেলপাতে নামবুল নদীর বাঁধ ভেঙেছে',
        description: 'নামবুল নদীর জলস্তর বিপদসীমার ২.৪ মিটার উপর দিয়ে প্রবাহিত হয়ে ব্যাপক প্লাবন সৃষ্টি করেছে।',
        instruction: 'অবিলম্বে খুমান লাম্পাক স্টেডিয়াম ত্রাণ শিবিরে আশ্রয় নিন। জরুরি সহায়তা: ১১২ / ১০৭০।',
        sms_short: 'ইম্ফল সতর্কতা: লাম্ফেলপাত প্লাবিত। খুমান লাম্পাক স্টেডিয়ামে আশ্রয় নিন। ফোন: ১১২।'
      },
      mni: {
        headline: '[রেদ এলর্ত] ইম্ফল লম্পাক ঈশিং-ইচাও: নামবুল তুরেলগী খোঙবান লৈথোক্তুনা লম্ফেলপাত চূপ্লে',
        description: 'নামবুল তুরেলগী ঈশিংনা ডেঞ্জর লেবেলদগী ২.৪ মিতর ৱাংখৎলক্তুনা লম্ফেলপাত অপুনবা ঈশিংনা চূপ্লে।',
        instruction: 'মীয়াম পুম্নমক খুমান লম্পাক মেন স্তেদিয়ম সেফ শেল্তর নত্রগা লাঙ্গোল চীংদা লান্থোকপিয়ু। হেল্পলাইন: ১১২ / ১০৭০।',
        sms_short: 'জরুরি: লম্ফেলপাত ঈশিংনা চূপ্লে। খুমান লম্পাক স্তেদিয়ম শেল্তরদা চঙবিয়ু। হেল্পলাইন: ১১২।'
      },
      brx: {
        headline: '[गोनांथार सांग्रांथि] इमफाल दैबाना: नाम्बुल दैमानि बान्दो बासिबाय',
        description: 'नाम्बुल दैमानि दैबानाया २.४ मिटार बांनानै लामफेलपात ओनसोलखौ गोबोहोबाय।',
        instruction: 'गासै सुबुंफोरखौ खुमान लाम्पाक स्टेडियम शिबिरआव थांनो खावलायनाय जाबाय। नम्बर: ११२ / १०७०।',
        sms_short: 'इमफाल दैबाना: लामफेलपात गोबोबाय। खुमान लाम्पाक स्टेडियम शिबिरआव थां। कल: ११२।'
      }
    },
    oasisCapXml: `<?xml version="1.0" encoding="UTF-8"?>
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>NER-EOC-2026-09-15-002</identifier>
  <sender>manipur-sdma@nic.in</sender>
  <sent>2026-09-15T07:25:00+05:30</sent>
  <status>Actual</status>
  <msgType>Alert</msgType>
  <scope>Public</scope>
  <info>
    <category>Safety</category>
    <event>Urban Depression Flood</event>
    <urgency>Immediate</urgency>
    <severity>Extreme</severity>
    <certainty>Observed</certainty>
    <headline>[RED ALERT] Imphal Valley Flood: Nambul River Breach at Lamphelpat</headline>
    <description>Nambul River overflowed high mark by +2.4m causing rapid urban flooding across Lamphelpat lowlands.</description>
    <instruction>Move to Khuman Lampak Stadium Upper Deck Relief Shelter or Langol high ridge immediately. Keep away from subways and drains. Helpline: 112 / 1070.</instruction>
    <area>
      <areaDesc>Lamphelpat Basin, Imphal West District, Manipur</areaDesc>
      <polygon>24.78,93.89 24.84,93.96 24.81,93.97 24.76,93.91 24.78,93.89</polygon>
    </area>
  </info>
</alert>`,
    socialSharePayload: {
      whatsappText: `🚨 *CRITICAL FLOOD ALERT - IMPHAL WEST* 🚨\n\n📍 *Area:* Lamphelpat, RIMS Road & Nambul River Corridor\n⚠️ *Hazard:* Severe Urban Submergence (1.8m - 2.4m Water Depth)\n\n🛡️ *RECOMMENDED SAFE SHELTER:* Khuman Lampak Main Stadium Emergency Hub\n⛰️ *HIGH GROUND REFUGE:* Langol Highland Area\n❌ *DANGER:* Avoid walking/driving through RIMS underpass\n\n📞 *24x7 Disaster Helpline:* 112 / 0385-2443444\n🔗 *Live Shelter Availability:* https://drishti-ner.gov.in/shelter/imphal`,
      smsText: `IMPHAL FLOOD ALERT: Lamphelpat flooded. Move to Khuman Lampak Stadium shelter or Langol heights immediately. Call 112. Manipur EOC`,
      emergencyHelplines: ['112 (National Helpline)', '0385-2443444 (Imphal West Control Room)', '1070 (State EOC)'],
      safeShelterName: 'Khuman Lampak Main Stadium Shelter Imphal',
      safeShelterCoordinates: [93.9480, 24.8210],
      evacRouteSummary: 'Move east via Kangla North Road towards Khuman Lampak complex'
    },
    trainingMetrics: {
      readabilityGrade: 'Grade 5 (Clear Action Steps)',
      actionabilityScore: 97,
      bleuScore: 0.96,
      smsCharCount: 135,
      cbsCharCount: 89,
      urgencyWeight: 0.98
    }
  },
  {
    id: 'CAP-TRN-003',
    scenarioCode: 'NER-BREACH-BRAHMAPUTRA-03',
    eventType: 'EMBANKMENT_BREACH',
    urgency: 'Immediate',
    severity: 'Extreme',
    certainty: 'Observed',
    targetRegion: {
      district: 'Kamrup Metro & Pandu Ghat',
      state: 'Assam',
      corridor: 'Pandu - Saraighat Riparian Buffer',
      polygonWKT: 'POLYGON((91.67 26.11, 91.73 26.18, 91.80 26.15, 91.75 26.09, 91.67 26.11))',
      centerCoordinates: [91.6890, 26.1750],
      populationAtRisk: 52000
    },
    triggerSensors: {
      sensorId: 'SEN-NE-001 (Guwahati Pandu Ghat)',
      readingMeters: 51.4,
      dangerLevelMeters: 49.68,
      sarConfidencePct: 98.2
    },
    translations: {
      en: {
        headline: '[RED ALERT] Brahmaputra Embankment Breach at Pandu Lowlands',
        description: 'Brahmaputra water level exceeded danger mark by 1.72m with severe embankment erosion at Pandu sector.',
        instruction: 'Evacuate immediately to Sarusajai Multi-Purpose Relief Complex or Kamakhya foothills high terrain. Follow SDRF boat guidance. Helpline: 1070 / 112.',
        sms_short: 'RED ALERT GUWAHATI: Brahmaputra embankment breached at Pandu. Evacuate to Sarusajai Complex or Kamakhya high grounds. Call 1070/112. ASDMA'
      },
      as: {
        headline: '[জৰুৰী সতৰ্কবাৰ্তা] পাণ্ডু ঘাটত ব্ৰহ্মপুত্ৰৰ মথাউৰি ছিঙিছে',
        description: 'ব্ৰহ্মপুত্ৰৰ জলস্তৰ বিপদসীমাৰ ১.৭২ মিটাৰ ওপৰত বৈ পাণ্ডু অঞ্চল প্লাৱিত কৰিছে।',
        instruction: 'ততাতৈয়াকৈ সৰুসজাই ষ্টেডিয়াম বা কামাখ্যা পাহাৰৰ সুৰক্ষিত স্থানলৈ যাওক। SDRFৰ নিৰ্দেশনা মানক। হেল্পলাইন: ১০৭০ / ১১২।',
        sms_short: 'জৰুৰী: পাণ্ডুত ব্ৰহ্মপুত্ৰৰ মথাউৰি ক্ষতিগ্ৰস্ত। সৰুসজাই ষ্টেডিয়াম সাহায্য শিবিৰলৈ যাওক। সহায়ৰ বাবে ১০৭০/১১২ ডায়েল কৰক।'
      },
      hi: {
        headline: '[रेड अलर्ट] पांडु घाट पर ब्रह्मपुत्र तटबंध टूटा',
        description: 'ब्रह्मपुत्र नदी खतरे के निशान से 1.72 मीटर ऊपर बह रही है तथा पांडु क्षेत्र में तटबंध टूट गया है।',
        instruction: 'सरुसजाई बहुउद्देश्यीय राहत परिसर अथवा कामाख्या ऊंची पहाड़ियों पर तत्काल शरण लें। हेल्पलाइन: 1070 / 112।',
        sms_short: 'गुवाहाटी अलर्ट: पांडु में ब्रह्मपुत्र तटबंध टूटा। सरुसजाई परिसर अथवा कामाख्या पहाड़ी पर पहुंचें। कॉल करें: 1070/112।'
      },
      bn: {
        headline: '[জরুরি সতর্কতা] পাণ্ডু ঘাটে ব্রহ্মপুত্রের বাঁধ ভেঙেছে',
        description: 'ব্রহ্মপুত্র নদীর জল বিপদসীমার ১.৭২ মিটার উপর দিয়ে প্রবাহিত হয়ে পাণ্ডু প্লাবিত করেছে।',
        instruction: 'তাত্ক্ষণিকভাবে সরুসজাই স্টেডিয়াম বা কামাখ্যা পাহাড়ের নিরাপদ স্থানে যান। হেল্পলাইন: ১০৭০ / ১১২।',
        sms_short: 'জরুরি: পাণ্ডুতে বাঁধ ভেঙেছে। সরুসজাই স্টেডিয়াম আশ্রয়কেন্দ্রে যান। যোগাযোগ: ১০৭০ / ১১২।'
      },
      mni: {
        headline: '[রেদ এলর্ত] পাণ্ডু ঘাটতা ব্রহ্মপুত্র তুরেলগী খোঙবান লৈথোকখ্রে',
        description: 'ব্রহ্মপুত্র তুরেলগী ঈশিংনা ডেঞ্জর লেবেলদগী ১.৭২ মিতর ৱাংখৎতুনা পাণ্ডু লমদম চূপ্লে।',
        instruction: 'সরুসজাই মলতি-পর্পজ স্তেদিয়ম নত্রগা কামাখ্যা চীংদা থোরকপিয়ু। হেল্পলাইন: ১০৭০ / ১১২।',
        sms_short: 'গুৱাহাটি সতৰ্কবাৰ্তা: পাণ্ডু লমদম ঈশিং চূপ্লে। সরুসজাই স্তেদিয়মদা চঙবিয়ু। হেল্পলাইন: ১০৭০ / ১১২।'
      },
      brx: {
        headline: '[गोनांथार सांग्रांथि] पाण्डु घाटआव ब्रह्मपुत्र दैमानि बान्दो बासिबाय',
        description: 'ब्रह्मपुत्र दैमानि दैबानाया १.७२ मिटार बांनानै पाण्डु ओनसोलखौ गोबोहोबाय।',
        instruction: 'सरुसजाइ स्टेडियम शिबिरआव थांनो खावलायनाय जाबाय। नम्बर: १०७० / ११२।',
        sms_short: 'पाण्डु दैबाना: सरुसजाइ स्टेडियम शिबिरआव थां। कल: १०७०/११२।'
      }
    },
    oasisCapXml: `<?xml version="1.0" encoding="UTF-8"?>
<alert xmlns="urn:oasis:names:tc:emergency:cap:1.2">
  <identifier>NER-EOC-2026-09-15-003</identifier>
  <sender>asdma-guwahati@assam.gov.in</sender>
  <sent>2026-09-15T07:25:00+05:30</sent>
  <status>Actual</status>
  <msgType>Alert</msgType>
  <scope>Public</scope>
  <info>
    <category>Safety</category>
    <event>Embankment Breach & Riverine Surge</event>
    <urgency>Immediate</urgency>
    <severity>Extreme</severity>
    <certainty>Observed</certainty>
    <headline>[RED ALERT] Brahmaputra Embankment Breach at Pandu Lowlands</headline>
    <description>Brahmaputra water level exceeded danger mark by 1.72m with severe embankment erosion at Pandu sector.</description>
    <instruction>Evacuate immediately to Sarusajai Multi-Purpose Relief Complex or Kamakhya foothills high terrain. Follow SDRF boat guidance. Helpline: 1070 / 112.</instruction>
    <area>
      <areaDesc>Pandu - Maligaon Sector, Kamrup Metro, Assam</areaDesc>
      <polygon>26.11,91.67 26.18,91.73 26.15,91.80 26.09,91.75 26.11,91.67</polygon>
    </area>
  </info>
</alert>`,
    socialSharePayload: {
      whatsappText: `🚨 *ASDMA EMERGENCY FLOOD WARNING - GUWAHATI* 🚨\n\n📍 *Location:* Pandu Port & Maligaon Lowlands\n⚠️ *Situation:* Brahmaputra Embankment Overtopped (+1.72m above Danger Level)\n\n🛡️ *OFFICIAL RELIEF REFUGE:* Sarusajai Sports Complex Shelter Hub\n⛰️ *LOCAL HIGH GROUND:* Kamakhya Ridge Base Camp\n🚤 *RESCUE BOATS:* 8 SDRF Motorized Inflatables deployed at Pandu Ghat\n\n📞 *Toll-Free Control Room:* 1070 / 112 / 0361-2237011\n🔗 *Live Rescue Updates:* https://asdma.assam.gov.in/alerts`,
      smsText: `RED ALERT GUWAHATI: Brahmaputra embankment breached at Pandu. Evacuate to Sarusajai Complex or Kamakhya high grounds. Call 1070/112. ASDMA`,
      emergencyHelplines: ['1070 (ASDMA State EOC)', '112 (Emergency Hotline)', '0361-2237011 (Guwahati Disaster Control)'],
      safeShelterName: 'Sarusajai Multi-Purpose Relief Complex Guwahati',
      safeShelterCoordinates: [91.7580, 26.1150],
      evacRouteSummary: 'Take NH27 southern bypass direct to Sarusajai complex'
    },
    trainingMetrics: {
      readabilityGrade: 'Grade 5 (Concise Emergency Broadcast)',
      actionabilityScore: 99,
      bleuScore: 0.95,
      smsCharCount: 142,
      cbsCharCount: 86,
      urgencyWeight: 0.99
    }
  }
];

/**
 * Helper to fetch training sample by ID or Scenario Code
 */
export function getCapTrainingSample(idOrCode: string): CapTrainingSample | undefined {
  return CAP_WARNING_TRAINING_DATASET.find(
    (s) => s.id === idOrCode || s.scenarioCode === idOrCode
  );
}

/**
 * Returns formatted citizen share text for a given training instance, language, and dynamically computed nearest safe shelter
 */
export function generateCitizenSharePayload(
  sample: CapTrainingSample,
  lang: keyof CapTrainingSample['translations'] = 'en',
  nearestShelter?: {
    name: string;
    distanceKm: number;
    safetyScore: number;
    availableCapacity: number;
    advisoryNotes?: string;
  }
) {
  const trans = sample.translations[lang] || sample.translations.en;
  const shelterName = nearestShelter?.name || sample.socialSharePayload.safeShelterName;
  const shelterDistanceText = nearestShelter
    ? ` (${nearestShelter.distanceKm} km away • Safety Score: ${nearestShelter.safetyScore}/100 • ${nearestShelter.availableCapacity} beds available)`
    : '';

  const dynamicWhatsapp = `🚨 *URGENT CITIZEN EVACUATION ADVISORY* 🚨\n\n📍 *Sector:* ${sample.targetRegion.corridor}\n⚠️ *Hazard:* ${sample.eventType.replace(/_/g, ' ')}\n\n🛡️ *NEAREST SAFEST REFUGE:* ${shelterName}${shelterDistanceText}\n🛣️ *SAFE ROUTE ADVISORY:* ${sample.socialSharePayload.evacRouteSummary}\n\n📞 *Emergency Helplines:* ${sample.socialSharePayload.emergencyHelplines.join(' / ')}\n🔗 *Live Safe Navigation:* https://drishti-ner.gov.in/shelter`;

  return {
    title: trans.headline,
    text: `${trans.headline}\n\n${trans.description}\n\n⚠️ INSTRUCTION: ${trans.instruction}\n\n🛡️ Nearest Safe Shelter: ${shelterName}${shelterDistanceText}\n📞 Emergency Help: ${sample.socialSharePayload.emergencyHelplines.join(', ')}`,
    url: window?.location?.href || 'https://drishti-ner.gov.in',
    whatsappMessage: dynamicWhatsapp,
    smsMessage: `${trans.sms_short} Nearest Shelter: ${shelterName}`
  };
}
