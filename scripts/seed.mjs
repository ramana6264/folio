import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";

// Lightweight .env.local loader for standalone seeding
function loadEnvFile(filename) {
  const fullPath = path.join(process.cwd(), filename);
  if (!fs.existsSync(fullPath)) return;
  const content = fs.readFileSync(fullPath, "utf-8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(".env.local");
loadEnvFile(".env");

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("Missing MONGODB_URI. Create .env.local from .env.example first.");
  process.exit(1);
}

const DEMO_EMAIL = "reader@folio.app";
const DEMO_PASSWORD = "password123";

const SAMPLE_BOOKS = [
  {
    title: "Invisible Cities",
    author: "Italo Calvino",
    tags: ["fiction", "classic", "poetic"],
    status: "completed",
    isFavorite: true,
    notes: "Cities, like dreams, are made of desires and fears.",
    coverHue: 215,
  },
  {
    title: "The Design of Everyday Things",
    author: "Don Norman",
    tags: ["design", "nonfiction"],
    status: "reading",
    isFavorite: true,
    notes: "Good design is actually a lot harder to notice than poor design.",
    coverHue: 34,
  },
  {
    title: "Klara and the Sun",
    author: "Kazuo Ishiguro",
    tags: ["sci-fi", "fiction"],
    status: "want_to_read",
    isFavorite: false,
    notes: "Recommended for its quiet tenderness and restraint.",
    coverHue: 348,
  },
  {
    title: "Braiding Sweetgrass",
    author: "Robin Wall Kimmerer",
    tags: ["essays", "nature", "nonfiction"],
    status: "reading",
    isFavorite: false,
    notes: "Paying attention is a form of reciprocity with the living world.",
    coverHue: 152,
  },
  {
    title: "Pachinko",
    author: "Min Jin Lee",
    tags: ["fiction", "historical"],
    status: "completed",
    isFavorite: true,
    notes: "History has failed us, but no matter.",
    coverHue: 18,
  },
  {
    title: "The Architecture of Happiness",
    author: "Alain de Botton",
    tags: ["philosophy", "design", "essays"],
    status: "want_to_read",
    isFavorite: false,
    notes: "",
    coverHue: 205,
  },
  {
    title: "Piranesi",
    author: "Susanna Clarke",
    tags: ["fantasy", "mystery", "fiction"],
    status: "completed",
    isFavorite: true,
    notes: "The Beauty of the House is immeasurable; its Kindness infinite.",
    coverHue: 282,
  },
  {
    title: "A Sand County Almanac",
    author: "Aldo Leopold",
    tags: ["nature", "classic", "essays"],
    status: "want_to_read",
    isFavorite: false,
    notes: "",
    coverHue: 78,
  },
];

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log("Connected to MongoDB");

  const User =
    mongoose.models.User ||
    mongoose.model(
      "User",
      new mongoose.Schema(
        {
          name: String,
          email: { type: String, unique: true },
          passwordHash: String,
        },
        { timestamps: true }
      )
    );

  const Book =
    mongoose.models.Book ||
    mongoose.model(
      "Book",
      new mongoose.Schema(
        {
          userId: mongoose.Schema.Types.ObjectId,
          title: String,
          author: String,
          tags: [String],
          status: String,
          isFavorite: Boolean,
          notes: String,
          coverHue: Number,
        },
        { timestamps: true }
      )
    );

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
    user = await User.create({
      name: "Claire Mercer",
      email: DEMO_EMAIL,
      passwordHash,
    });
    console.log(`Created demo user: ${DEMO_EMAIL}`);
  } else {
    console.log(`Demo user already exists: ${DEMO_EMAIL}`);
  }

  const existingCount = await Book.countDocuments({ userId: user._id });
  if (existingCount === 0) {
    await Book.insertMany(
      SAMPLE_BOOKS.map((book) => ({ ...book, userId: user._id }))
    );
    console.log(`Seeded ${SAMPLE_BOOKS.length} books.`);
  } else {
    console.log(`Skipped book seed (user already has ${existingCount} books).`);
  }

  console.log("\nDemo credentials:");
  console.log(`  Email:    ${DEMO_EMAIL}`);
  console.log(`  Password: ${DEMO_PASSWORD}\n`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
