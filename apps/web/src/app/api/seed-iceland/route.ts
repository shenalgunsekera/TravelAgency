import { NextResponse } from 'next/server';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';

export async function GET() {
  try {
    const ref = await addDoc(collection(db, 'packages'), {
      slug: 'iceland-adventure-8-days',
      title: 'Iceland Adventure — 8 Days',
      tagline: 'Northern Lights, glaciers, geysers and the Blue Lagoon in one epic week.',
      description: `Discover the land of fire and ice on this action-packed 8-day Iceland adventure. Stay at the 4-star Hotel Reykjavik Grand in the heart of Iceland's capital and tick off every bucket-list experience: chase the Aurora Borealis, snowmobile on Langjökull Glacier, snorkel between tectonic plates at Silfra Fissure, soak in the world-famous Blue Lagoon, and taste your way through Reykjavik on a guided food tour. Roundtrip flights from the US, all transfers, and daily breakfast are included — just show up and explore.`,
      coverImageUrl: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200&q=80',
      galleryImages: [
        'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=1200&q=80',
        'https://images.unsplash.com/photo-1476610182048-b716b8518aae?w=1200&q=80',
        'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=1200&q=80',
        'https://images.unsplash.com/photo-1520769945061-0a448c463865?w=1200&q=80',
      ],
      category: ['adventure', 'luxury'],
      difficulty: 'moderate',
      durationDays: 8,
      durationNights: 7,
      destinations: ['Reykjavik', 'Thingvellir', 'Langjökull Glacier', 'Blue Lagoon', 'Silfra Fissure'],
      basePrice: 6050,
      pricingTiers: [
        { minPax: 1, maxPax: 1, pricePerPerson: 6050 },
        { minPax: 2, maxPax: 4, pricePerPerson: 5800 },
        { minPax: 5, maxPax: 10, pricePerPerson: 5500 },
      ],
      minGroupSize: 1,
      maxGroupSize: 10,
      featured: true,
      active: true,
      highlights: [
        'Chase the Aurora Borealis on a 4-hour evening tour',
        'Snowmobile on Langjökull Glacier',
        'Snorkel between the Eurasian & North American tectonic plates at Silfra',
        'Relax in the geothermal Blue Lagoon with silica mud mask & welcome drink',
        'Explore the Golden Circle: Thingvellir, Geysir & Gullfoss Waterfall',
        'Taste Reykjavik on a guided foodie walking tour (6–8 dishes)',
      ],
      includes: [
        'Roundtrip flights from LAX or LAS (Icelandair)',
        'Roundtrip airport shuttle transfers',
        'Hotel Reykjavik Grand 4★ — 7 nights bed & breakfast',
        'Northern Lights Bus Tour (4 hrs) + free Aurora Museum entry',
        'Golden Circle & Snowmobiling Tour (10 hrs)',
        'Blue Lagoon admission with transfers + silica mud mask',
        'Guided Foodie Walking Tour with 6 tastings (3 hrs)',
        'Silfra Snorkeling Tour between tectonic plates (6 hrs)',
        'Checked baggage allowance on all flights',
      ],
      excludes: [
        'Travel insurance (strongly recommended)',
        'Lunches and dinners (except breakfasts)',
        'Personal expenses & gratuities',
        'Optional activity upgrades',
      ],
      itinerary: [
        { day: 1, title: 'Depart USA → Reykjavik', description: 'Fly from LAX or LAS via Icelandair. Overnight flight to Keflavik.', meals: [], accommodation: 'In flight', highlights: ['Depart from LAX or LAS'] },
        { day: 2, title: 'Arrive Reykjavik — Check In', description: 'Land at Keflavik Airport (KEF) and transfer to Hotel Reykjavik Grand. Explore the city at leisure. Evening: Northern Lights Bus Tour departing at 8:30 PM.', meals: ['breakfast'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['Northern Lights Bus Tour', 'Aurora Museum'] },
        { day: 3, title: 'Golden Circle & Snowmobiling', description: 'Full-day tour departing 8:00 AM. Visit Thingvellir National Park (UNESCO), watch Strokkur geyser erupt, see Gullfoss Waterfall, snowmobile on Langjökull Glacier, and visit Kerid Crater Lake.', meals: ['breakfast'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['Thingvellir UNESCO site', 'Strokkur Geyser', 'Gullfoss Waterfall', 'Glacier snowmobiling'] },
        { day: 4, title: 'Blue Lagoon', description: 'Morning at leisure. Transfer at 11:00 AM to the Blue Lagoon. Soak in geothermal waters, enjoy a welcome drink at the in-water bar, and apply the complimentary silica mud mask. Return to Reykjavik late afternoon.', meals: ['breakfast'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['Blue Lagoon geothermal spa', 'Silica mud mask', 'In-water bar'] },
        { day: 5, title: 'Silfra Snorkeling', description: 'Full-day adventure departing 8:30 AM to Thingvellir National Park. Snorkel through the crystal-clear Silfra Fissure between the Eurasian and North American tectonic plates — visibility up to 100 metres.', meals: ['breakfast'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['Silfra Fissure snorkeling', 'Tectonic plate gap', 'Thingvellir National Park'] },
        { day: 6, title: 'Free Day in Reykjavik', description: 'Explore at your own pace — visit the Hallgrímskirkja church, the Harpa Concert Hall, local galleries, and the Old Harbour. Optional whale watching excursion available.', meals: ['breakfast'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['Hallgrímskirkja church', 'Old Harbour', 'Free exploration'] },
        { day: 7, title: 'Reykjavik Foodie Walking Tour', description: 'Evening food tour departing 5:30 PM. Visit 5 iconic eateries with a local guide and taste 6–8 dishes celebrating Icelandic cuisine — from fresh seafood to skyr and lamb.', meals: ['breakfast', 'dinner'], accommodation: 'Hotel Reykjavik Grand 4★', highlights: ['6–8 food tastings', 'Local guide', 'Icelandic cuisine'] },
        { day: 8, title: 'Depart Reykjavik → Home', description: 'Check out and transfer to Keflavik Airport. Fly back to LAX or LAS via Icelandair, arriving the same evening.', meals: ['breakfast'], accommodation: 'In flight', highlights: ['Airport transfer', 'Arrive home'] },
      ],
      addons: [],
      rating: 0,
      reviewCount: 0,
      createdBy: 'seed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return NextResponse.json({ success: true, id: ref.id, message: 'Iceland package created! You can now delete this API route.' });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}
