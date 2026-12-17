export interface SampleInvitation {
  slug: string;
  categoryEn: string;
  categoryKm: string;
  titleEn: string;
  titleKm: string;
  hostsEn: string;
  hostsKm: string;
  eventDate: string;
  timeRangeEn: string;
  timeRangeKm: string;
  wordingEn: string;
  wordingKm: string;
  venueNameEn: string;
  venueNameKm: string;
  venueAddressEn: string;
  venueAddressKm: string;
  mapsQuery: string;
  status: "published" | "draft";
}

export const SAMPLE_INVITATIONS: readonly SampleInvitation[] = [
  {
    slug: "sokha-dara-wedding",
    categoryEn: "Wedding",
    categoryKm: "មង្គលការ",
    titleEn: "Sokha & Dara Wedding Ceremony",
    titleKm: "ពិធីមង្គលការ សុខា និង តារា",
    hostsEn: "Sokha Chan & Dara Pich",
    hostsKm: "ចាន់ សុខា និង ពេជ្រ តារា",
    eventDate: "2027-02-14",
    timeRangeEn: "7:00 AM – 9:30 PM",
    timeRangeKm: "ម៉ោង ៧:០០ ព្រឹក – ៩:៣០ យប់",
    wordingEn:
      "With the blessings of our parents and elders, we joyfully invite you and your loved ones to celebrate our wedding day in Phnom Penh.",
    wordingKm:
      "ដោយមានការឯកភាព និងពរជ័យពីមាតាបិតា និងចាស់ទុំទាំងសងខាង យើងខ្ញុំសូមគោរពអញ្ជើញលោកអ្នក និងក្រុមគ្រួសារ ចូលរួមក្នុងពិធីសិរីមង្គលអាពាហ៍ពិពាហ៍របស់យើងខ្ញុំ។",
    venueNameEn: "Koh Pich Diamond Hall (Building A)",
    venueNameKm: "មជ្ឈមណ្ឌលកោះពេជ្រ (អគារ A)",
    venueAddressEn: "Koh Pich Island, Sangkat Tonle Bassac, Phnom Penh",
    venueAddressKm: "កោះពេជ្រ សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ",
    mapsQuery: "Koh Pich Convention and Exhibition Center Phnom Penh",
    status: "published",
  },
  {
    slug: "nary-birthday-25",
    categoryEn: "Birthday",
    categoryKm: "ខួបកំណើត",
    titleEn: "Nary’s 25th Birthday Dinner",
    titleKm: "ពិធីខួបកំណើតគម្រប់ ២៥ ឆ្នាំ របស់ ណារី",
    hostsEn: "Nary Keo",
    hostsKm: "កែវ ណារី",
    eventDate: "2027-01-18",
    timeRangeEn: "6:00 PM – 10:00 PM",
    timeRangeKm: "ម៉ោង ៦:០០ ល្ងាច – ១០:០០ យប់",
    wordingEn:
      "Join me for an intimate evening dinner as I celebrate turning twenty-five with great food, music, and warm memories.",
    wordingKm:
      "សូមអញ្ជើញមិត្តភក្តិ និងក្រុមគ្រួសារ ចូលរួមអបអរសាទរពិធីខួបកំណើតគម្រប់ ២៥ ឆ្នាំរបស់ខ្ញុំ ជាមួយអាហារពេលល្ងាចដ៏កក់ក្តៅ។",
    venueNameEn: "Rosewood Garden Terrace",
    venueNameKm: "សួនអាហារដ្ឋាន Rosewood",
    venueAddressEn: "Vattanac Capital Tower, Monivong Blvd, Phnom Penh",
    venueAddressKm: "អគារ Vattanac Capital មហាវិថីព្រះមុនីវង្ស ភ្នំពេញ",
    mapsQuery: "Vattanac Capital Tower Phnom Penh",
    status: "published",
  },
  {
    slug: "sophea-house-blessing",
    categoryEn: "House Blessing",
    categoryKm: "ឡើងគេហដ្ឋានថ្មី",
    titleEn: "Sophea Family House Blessing",
    titleKm: "ពិធីឡើងគេហដ្ឋានថ្មី គ្រួសារ សុភា",
    hostsEn: "Sophea & Maly Touch",
    hostsKm: "តូច សុភា និង ម៉ាលី",
    eventDate: "2027-03-05",
    timeRangeEn: "8:00 AM – 2:00 PM",
    timeRangeKm: "ម៉ោង ៨:០០ ព្រឹក – ២:០០ រសៀល",
    wordingEn:
      "We warmly invite relatives and friends to join our Buddhist house blessing ceremony and lunch reception at our new family home.",
    wordingKm:
      "យើងខ្ញុំសូមគោរពអញ្ជើញញាតិមិត្តបងប្អូន ចូលរួមក្នុងពិធីសូត្រមន្តឡើងគេហដ្ឋានថ្មី និងពិសាអាហារថ្ងៃត្រង់ជួបជុំគ្នា។",
    venueNameEn: "Borey Peng Huoth Boeung Snor (Villa #18)",
    venueNameKm: "បុរីប៉េងហួត បឹងស្នោ (វីឡា #១៨)",
    venueAddressEn: "National Road 1, Chbar Ampov, Phnom Penh",
    venueAddressKm: "ផ្លូវជាតិលេខ ១ ខណ្ឌច្បារអំពៅ រាជធានីភ្នំពេញ",
    mapsQuery: "Borey Peng Huoth Boeung Snor Phnom Penh",
    status: "draft",
  },
  {
    slug: "vannak-graduation-2026",
    categoryEn: "Graduation",
    categoryKm: "បញ្ចប់ការសិក្សា",
    titleEn: "Vannak University Graduation Celebration",
    titleKm: "ពិធីអបអរសាទរទទួលសញ្ញាបត្រ វណ្ណៈ",
    hostsEn: "Vannak & Family",
    hostsKm: "វណ្ណៈ និងក្រុមគ្រួសារ",
    eventDate: "2026-10-12",
    timeRangeEn: "4:00 PM – 8:30 PM",
    timeRangeKm: "ម៉ោង ៤:០០ រសៀល – ៨:៣០ យប់",
    wordingEn:
      "Thank you for supporting me throughout my university journey. Come celebrate this milestone with photos and dinner together.",
    wordingKm:
      "សូមអរគុណដល់មាតាបិតា គ្រូបង្រៀន និងមិត្តភក្តិទាំងអស់។ សូមអញ្ជើញចូលរួមអបអរសាទរថ្ងៃបញ្ចប់ការសិក្សាជាមួយគ្នា។",
    venueNameEn: "Chroy Changvar Convention Center",
    venueNameKm: "មជ្ឈមណ្ឌលសន្និបាតជ្រោយចង្វារ",
    venueAddressEn: "OCIC Blvd, Chroy Changvar, Phnom Penh",
    venueAddressKm: "មហាវិថី OCIC ខណ្ឌជ្រោយចង្វារ រាជធានីភ្នំពេញ",
    mapsQuery: "OCIC Wedding Center Chroy Changvar Phnom Penh",
    status: "published",
  },
  {
    slug: "engagement-draft-sample",
    categoryEn: "Engagement",
    categoryKm: "ភ្ជាប់ពាក្យ",
    titleEn: "Bopha & Rithy Engagement Ceremony",
    titleKm: "ពិធីភ្ជាប់ពាក្យ បុប្ផា និង រិទ្ធី",
    hostsEn: "Bopha Meas & Rithy Seng",
    hostsKm: "មាស បុប្ផា និង សេង រិទ្ធី",
    eventDate: "2027-04-02",
    timeRangeEn: "8:00 AM – 1:00 PM",
    timeRangeKm: "ម៉ោង ៨:០០ ព្រឹក – ១:០០ រសៀល",
    wordingEn:
      "We are honored to invite you to witness our engagement ceremony and exchange of rings surrounded by family and dear friends.",
    wordingKm:
      "យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញលោកអ្នក ចូលរួមធ្វើជាសាក្សីក្នុងពិធីភ្ជាប់ពាក្យដ៏សិរីមង្គលរបស់យើងខ្ញុំ។",
    venueNameEn: "Sofitel Phnom Penh Phokeethra",
    venueNameKm: "សណ្ឋាគារ Sofitel ភ្នំពេញ",
    venueAddressEn: "26 Old August Site, Sothearos Blvd, Phnom Penh",
    venueAddressKm: "មហាវិថីសុធារស សង្កាត់ទន្លេបាសាក់ ភ្នំពេញ",
    mapsQuery: "Sofitel Phnom Penh Phokeethra",
    status: "draft",
  },
];

export const DEFAULT_SAMPLE_SLUG = "sokha-dara-wedding";

export function findSampleInvitation(slug: string): SampleInvitation | null {
  const normalized = slug.trim().toLowerCase();
  if (normalized === "sample") {
    return (
      SAMPLE_INVITATIONS.find((item) => item.slug === DEFAULT_SAMPLE_SLUG) ??
      SAMPLE_INVITATIONS[0] ??
      null
    );
  }
  return SAMPLE_INVITATIONS.find((item) => item.slug === normalized) ?? null;
}

export function getAllSampleSlugs(): string[] {
  return [...SAMPLE_INVITATIONS.map((item) => item.slug), "sample"];
}
