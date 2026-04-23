'use server';

import { revalidatePath } from 'next/cache';
import dbConnect from '@/lib/mongodb';
import Metaphor from '@/models/Metaphor';

/**
 * Normalizes a string for deduplication:
 * - Trim whitespace
 * - Lowercase
 * - Remove punctuation
 * - Collapse multiple spaces
 */
function normalize(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function addMetaphor(formData: FormData) {
  const raw = formData.get('text');

  if (!raw || typeof raw !== 'string' || raw.trim() === '') {
    return { error: 'Le champ ne peut pas être vide.' };
  }

  const text = raw.trim();
  const normalizedText = normalize(text);

  if (normalizedText === '') {
    return { error: 'Le champ ne peut pas être vide.' };
  }

  try {
    await dbConnect();

    const now = new Date();

    // Atomic upsert: inserts on first occurrence, increments on every subsequent one.
    // $setOnInsert only runs when the document is created (not on updates).
    const doc = await Metaphor.findOneAndUpdate(
      { normalizedText },
      {
        $inc: { count: 1 },
        $push: { occurrences: now },
        $setOnInsert: { text, normalizedText, createdAt: now },
      },
      { upsert: true, new: true, runValidators: false }
    );

    revalidatePath('/');
    revalidatePath('/stats');

    if (doc.count === 1) {
      return { success: true };
    }
    return { incremented: true, count: doc.count };
  } catch (err: unknown) {
    console.error(err);
    return { error: 'Une erreur est survenue. Veuillez réessayer.' };
  }
}

export async function deleteMetaphor(id: string) {
  try {
    await dbConnect();
    await Metaphor.findByIdAndDelete(id);
    revalidatePath('/');
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: 'Impossible de supprimer cette analogie.' };
  }
}

export async function likeMetaphor(id: string) {
  try {
    await dbConnect();
    await Metaphor.findByIdAndUpdate(id, { $inc: { likes: 1 } });
    revalidatePath('/');
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: 'Impossible de liker cette analogie.' };
  }
}

export async function unlikeMetaphor(id: string) {
  try {
    await dbConnect();
    await Metaphor.findByIdAndUpdate(id, { $inc: { likes: -1 } });
    revalidatePath('/');
    return { success: true };
  } catch (err) {
    console.error(err);
    return { error: 'Impossible de retirer le like.' };
  }
}

export async function getMetaphors() {
  await dbConnect();
  const metaphors = await Metaphor.find({}).sort({ createdAt: -1 }).lean();
  return JSON.parse(JSON.stringify(metaphors));
}

export async function getStats() {
  await dbConnect();

  const now = new Date();

  // Time boundaries
  const thirtyDaysAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
  const twelveWeeksAgo = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * 11);
  const twelveMonthsAgo = new Date(now.getFullYear(), now.getMonth() - 11, 1);

  // Start of current periods (for summary counts)
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfWeek = new Date(now);
  const dayOfWeek = startOfWeek.getDay() || 7; // ISO Mon=1…Sun=7
  startOfWeek.setDate(startOfWeek.getDate() - dayOfWeek + 1);
  startOfWeek.setHours(0, 0, 0, 0);
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfYear = new Date(now.getFullYear(), 0, 1);

  const TZ = 'Europe/Paris';

  // Expand each document into one row per occurrence date.
  // Docs without occurrences (created before this field existed) fall back to [createdAt].
  const expandDates = [
    {
      $addFields: {
        _dates: {
          $cond: [
            { $gt: [{ $size: { $ifNull: ['$occurrences', []] } }, 0] },
            '$occurrences',
            ['$createdAt'],
          ],
        },
      },
    },
    { $unwind: '$_dates' },
  ];

  // Total occurrence count per doc: occurrences.length for new docs, count for old ones
  const occurrenceSize = {
    $cond: [
      { $gt: [{ $size: { $ifNull: ['$occurrences', []] } }, 0] },
      { $size: '$occurrences' },
      { $ifNull: ['$count', 1] },
    ],
  };

  const [byDay, byWeek, byMonth, byYear, todayCount, weekCount, monthCount, yearCount, totalOccurrences, topMetaphors] =
    await Promise.all([
      // Daily — last 30 days (one point per occurrence date)
      Metaphor.aggregate([
        ...expandDates,
        { $match: { _dates: { $gte: thirtyDaysAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$_dates', timezone: TZ } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Weekly — last 12 weeks
      Metaphor.aggregate([
        ...expandDates,
        { $match: { _dates: { $gte: twelveWeeksAgo } } },
        {
          $group: {
            _id: {
              year: { $isoWeekYear: { date: '$_dates', timezone: TZ } },
              week: { $isoWeek: { date: '$_dates', timezone: TZ } },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.week': 1 } },
      ]),
      // Monthly — last 12 months
      Metaphor.aggregate([
        ...expandDates,
        { $match: { _dates: { $gte: twelveMonthsAgo } } },
        { $group: { _id: { $dateToString: { format: '%Y-%m', date: '$_dates', timezone: TZ } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Yearly — all time
      Metaphor.aggregate([
        ...expandDates,
        { $group: { _id: { $year: { date: '$_dates', timezone: TZ } }, count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      // Summary counts — occurrences falling in each period
      Metaphor.aggregate([...expandDates, { $match: { _dates: { $gte: startOfToday } } }, { $count: 'total' }]).then((r) => r[0]?.total ?? 0),
      Metaphor.aggregate([...expandDates, { $match: { _dates: { $gte: startOfWeek } } }, { $count: 'total' }]).then((r) => r[0]?.total ?? 0),
      Metaphor.aggregate([...expandDates, { $match: { _dates: { $gte: startOfMonth } } }, { $count: 'total' }]).then((r) => r[0]?.total ?? 0),
      Metaphor.aggregate([...expandDates, { $match: { _dates: { $gte: startOfYear } } }, { $count: 'total' }]).then((r) => r[0]?.total ?? 0),
      // Grand total (occurrences.length for new docs, count fallback for old)
      Metaphor.aggregate([{ $group: { _id: null, total: { $sum: occurrenceSize } } }]).then((r) => r[0]?.total ?? 0),
      // Top 10 most repeated metaphors
      Metaphor.find({ count: { $gt: 1 } }).sort({ count: -1 }).limit(10).lean(),
    ]);

  return JSON.parse(
    JSON.stringify({
      byDay,
      byWeek,
      byMonth,
      byYear,
      totalOccurrences,
      topMetaphors,
      summary: {
        today: todayCount,
        thisWeek: weekCount,
        thisMonth: monthCount,
        thisYear: yearCount,
      },
    })
  );
}
