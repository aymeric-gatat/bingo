import mongoose from 'mongoose';

const MetaphorSchema = new mongoose.Schema(
  {
    text: {
      type: String,
      required: [true, "Le texte de l'analogie est requis."],
      unique: true,
      trim: true,
    },
    // Normalized version for deduplication — populated by actions.ts before create()
    normalizedText: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    // Denormalized total count — kept in sync for fast sort/filter queries
    count: {
      type: Number,
      default: 0,
      min: 0,
    },
    // One timestamp per occurrence (every time the metaphor is submitted)
    occurrences: {
      type: [Date],
      default: [],
    },
    likes: {
      type: Number,
      default: 0,
      min: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: false }
);

const Metaphor =
  mongoose.models.Metaphor ?? mongoose.model('Metaphor', MetaphorSchema);

export default Metaphor;
