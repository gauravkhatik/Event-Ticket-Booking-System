import "dotenv/config";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const events = [
  {
    eventCode: "MUSIC-2027-001",
    name: "Midnight City Live",
    description: "An evening of live indie music and local opening acts.",
    venue: "Riverside Amphitheater",
    category: "Music",
    eventDate: new Date("2027-02-20T19:00:00.000Z"),
    ticketPrice: 45,
    totalSeats: 400,
  },
  {
    eventCode: "MUSIC-2027-002",
    name: "Jazz on the Rooftop",
    description: "A relaxed rooftop jazz night featuring a live quartet.",
    venue: "The Skyline Rooftop",
    category: "Music",
    eventDate: new Date("2027-03-13T18:30:00.000Z"),
    ticketPrice: 32.5,
    totalSeats: 160,
  },
  {
    eventCode: "CONF-2027-001",
    name: "Build Better Products",
    description: "A one-day conference on product design and engineering.",
    venue: "Downtown Convention Center",
    category: "Conference",
    eventDate: new Date("2027-02-25T09:00:00.000Z"),
    ticketPrice: 89,
    totalSeats: 250,
  },
  {
    eventCode: "CONF-2027-002",
    name: "Future of the Web Summit",
    description: "Talks and workshops about modern web development.",
    venue: "Innovation Hub",
    category: "Conference",
    eventDate: new Date("2027-04-08T08:30:00.000Z"),
    ticketPrice: 120,
    totalSeats: 300,
  },
  {
    eventCode: "SPORT-2027-001",
    name: "City United vs Harbor FC",
    description: "An afternoon league match between two local rivals.",
    venue: "City United Stadium",
    category: "Sports",
    eventDate: new Date("2027-02-28T15:00:00.000Z"),
    ticketPrice: 28,
    totalSeats: 1200,
  },
  {
    eventCode: "SPORT-2027-002",
    name: "Spring 10K Run",
    description: "A community 10K road race with beginner-friendly pacing.",
    venue: "Lakeside Park",
    category: "Sports",
    eventDate: new Date("2027-03-21T07:30:00.000Z"),
    ticketPrice: 18,
    totalSeats: 500,
  },
  {
    eventCode: "ARTS-2027-001",
    name: "Contemporary Canvas",
    description: "An evening gallery exhibition by emerging artists.",
    venue: "North Gallery",
    category: "Arts",
    eventDate: new Date("2027-03-06T17:00:00.000Z"),
    ticketPrice: 22,
    totalSeats: 120,
  },
  {
    eventCode: "ARTS-2027-002",
    name: "Stories on Stage",
    description: "A live theatre performance featuring original short plays.",
    venue: "The Grand Playhouse",
    category: "Arts",
    eventDate: new Date("2027-04-17T19:30:00.000Z"),
    ticketPrice: 36,
    totalSeats: 220,
  },
];

async function main() {
  for (const event of events) {
    await prisma.event.upsert({
      where: { eventCode: event.eventCode },
      update: {},
      create: {
        ...event,
        availableSeats: event.totalSeats,
      },
    });
  }

  console.log(`Ensured ${events.length} sample events across Music, Conference, Sports, and Arts.`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
