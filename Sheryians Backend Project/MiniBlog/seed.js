// run node seed.js to seed the database with sample data
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/user");
const Post = require("./models/post");

const MONGO_URI = "mongodb://127.0.0.1:27017/miniblog";

async function seed() {
  // Ensure no open connections
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }

  await mongoose.connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  });

  console.log("✅ Connected to MongoDB...");

  await User.deleteMany({});
  await Post.deleteMany({});

  const names = [
    "Ava",
    "Liam",
    "Sophia",
    "Noah",
    "Olivia",
    "Mason",
    "Isabella",
    "Ethan",
    "Emma",
    "Logan",
    "Lucas",
    "Mia",
    "Amelia",
    "Harper",
    "Ella",
    "James",
    "Benjamin",
    "Charlotte",
    "Henry",
    "Elijah",
    "Alexander",
    "Aria",
    "Chloe",
    "Zoe",
    "Jack",
    "Leo",
    "Aiden",
    "Nora",
    "Grace",
    "Scarlett",
    "Victoria",
    "Luna",
    "Hannah",
    "Mila",
    "Lucy",
    "Layla",
    "Evelyn",
    "Penelope",
    "Hazel",
    "Ellie",
    "Wyatt",
    "Owen",
    "Samuel",
    "Matthew",
    "Daniel",
    "Caleb",
    "Carter",
    "Levi",
    "Nathan",
    "Gabriel",
  ];

  const sampleTitles = [
    "My Day at the Park",
    "Learning Node.js",
    "Favorite Books This Month",
    "Trying Out TailwindCSS",
    "Coffee Thoughts",
    "Weekend Coding Session",
    "Top 3 Productivity Tips",
    "Random Late-Night Thoughts",
    "Photography Adventures",
    "Why I Love MongoDB",
  ];

  const sampleContents = [
    "Today was amazing. I went for a long walk and thought about life and design.",
    "I've been learning Node.js and Express lately — it’s so fun to work with backend APIs!",
    "Books I loved this month include Atomic Habits, The Alchemist, and Deep Work.",
    "TailwindCSS makes styling so easy. Utility classes make everything consistent.",
    "Nothing beats a cup of coffee and a quiet morning.",
    "Spent the weekend building small projects. Practice really is everything!",
    "Here are some quick ways I’ve improved my focus recently...",
    "Sometimes you just need to write — even if no one’s reading.",
    "Photography helps me slow down and notice small details.",
    "MongoDB is my favorite database now. Schemaless freedom!",
  ];

  const users = [];

  // 👥 Create 50 users (with random visibility)
  for (let i = 0; i < 50; i++) {
    const username = names[i];
    const image = `https://i.pravatar.cc/150?img=${i + 1}`;
    const visibility = Math.random() < 0.5 ? "public" : "private";

    // Use bcrypt to hash passwords
    const hashedPassword = await bcrypt.hash("password123", 10);

    const user = new User({
      username,
      email: `${username.toLowerCase()}@mail.com`,
      password: hashedPassword,
      image,
      followers: [],
      following: [],
      posts: [],
      visibility,
    });

    await user.save();
    users.push(user);
  }

  // 🧍‍♂️ Add a few known test users
  const testUsersData = [
    {
      username: "TestPublic",
      email: "testpublic@mail.com",
      visibility: "public",
    },
    {
      username: "TestPrivate",
      email: "testprivate@mail.com",
      visibility: "private",
    },
    { username: "Follower", email: "follower@mail.com", visibility: "public" },
  ];

  for (const data of testUsersData) {
    const hashedPassword = await bcrypt.hash("password123", 10);
    const user = new User({
      ...data,
      password: hashedPassword,
      image: `https://i.pravatar.cc/150?u=${data.username}`,
      followers: [],
      following: [],
      posts: [],
    });
    await user.save();
    users.push(user);
  }

  // 🔁 Random follow relationships
  for (const user of users) {
    const followingCount = Math.floor(Math.random() * 10);
    for (let j = 0; j < followingCount; j++) {
      const randomFollow = users[Math.floor(Math.random() * users.length)];
      if (
        randomFollow._id.toString() !== user._id.toString() &&
        !user.following.includes(randomFollow._id)
      ) {
        user.following.push(randomFollow._id);
        randomFollow.followers.push(user._id);
      }
    }
  }
  await Promise.all(users.map((u) => u.save()));

  // 📝 Create posts + likes (only allowed to like public/followed users)
  for (const user of users) {
    for (let k = 0; k < 10; k++) {
      const title =
        sampleTitles[Math.floor(Math.random() * sampleTitles.length)];
      const content =
        sampleContents[Math.floor(Math.random() * sampleContents.length)];
      const post = new Post({
        author: user._id,
        title,
        content: content.repeat(Math.floor(Math.random() * 3) + 1),
        likes: [],
        createdAt: new Date(
          Date.now() - Math.floor(Math.random() * 30) * 24 * 60 * 60 * 1000
        ),
      });

      // ❤️ Add random likes only if the post author is public or followed
      const likeCount = Math.floor(Math.random() * 15);
      for (let l = 0; l < likeCount; l++) {
        const randomLiker = users[Math.floor(Math.random() * users.length)];
        const author = await User.findById(user._id);

        const canLike =
          author.visibility === "public" ||
          randomLiker.following.includes(author._id);

        if (
          canLike &&
          !post.likes.includes(randomLiker._id) &&
          randomLiker._id.toString() !== user._id.toString()
        ) {
          post.likes.push(randomLiker._id);
        }
      }

      await post.save();
      user.posts.push(post._id);
    }
    await user.save();
  }

  console.log(
    "✅ Database seeded with users (public/private), posts, followers & smart likes!"
  );
  await mongoose.disconnect();
  console.log("🔌 Disconnected from MongoDB.");
  process.exit();
}

seed().catch((err) => console.error(err));
