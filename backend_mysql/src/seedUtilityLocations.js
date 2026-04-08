import { prisma } from "./config/db.js";

async function seedUtilityLocations() {
  console.log("Seeding utility locations...");

  try {
    // Clear existing utility locations
    await prisma.utilitylocation.deleteMany();

    // Sample data
    const utilityLocations = [
      {
        name: "Philippine National Bank - San Jose Branch",
        type: "BANK",
        address: "Mayor's Avenue, San Jose, Camarines Sur",
        latitude: 13.8,
        longitude: 122.25,
        phone: "(054) 555-1234",
        email: "pnb.sanjose@pnb.com.ph",
        website: "https://www.pnb.com.ph",
        description: "Full-service bank with ATM and loans",
        barangay: "Central",
        featured: true,
      },
      {
        name: "BDO Bank - San Jose",
        type: "BANK",
        address: "Commercial Street, San Jose",
        latitude: 13.795,
        longitude: 122.235,
        phone: "(054) 555-5678",
        email: "bdo.sanjose@bdo.com.ph",
        website: "https://www.bdo.com.ph",
        description: "Modern banking services",
        barangay: "Central",
        featured: true,
      },
      {
        name: "San Jose Municipal Hall",
        type: "GOVERNMENT",
        address: "Municipal Plaza, San Jose",
        latitude: 13.793,
        longitude: 122.233,
        phone: "(054) 555-0001",
        email: "info@sanjose.gov.ph",
        description: "Municipal government center",
        barangay: "Central",
        featured: true,
      },
      {
        name: "San Jose Police Station",
        type: "POLICE_STATION",
        address: "Poblacion, San Jose",
        latitude: 13.798,
        longitude: 122.238,
        phone: "(054) 555-0911",
        description: "Municipal police headquarters",
        barangay: "Central",
        featured: true,
      },
      {
        name: "San Jose Public Hospital",
        type: "HOSPITAL",
        address: "Health Street, San Jose",
        latitude: 13.785,
        longitude: 122.245,
        phone: "(054) 555-2222",
        description: "Public health facility",
        barangay: "Central",
        featured: true,
      },
      {
        name: "San Jose Central School",
        type: "SCHOOL",
        address: "Education Avenue, San Jose",
        latitude: 13.79,
        longitude: 122.24,
        phone: "(054) 555-3333",
        description: "Primary public school",
        barangay: "Central",
        featured: false,
      },
      {
        name: "San Jose National High School",
        type: "SCHOOL",
        address: "Campus Road, San Jose",
        latitude: 13.792,
        longitude: 122.242,
        phone: "(054) 555-4444",
        description: "Secondary education institution",
        barangay: "Central",
        featured: false,
      },
      {
        name: "Fire Station - San Jose",
        type: "FIRE_STATION",
        address: "Emergency Avenue, San Jose",
        latitude: 13.8,
        longitude: 122.24,
        phone: "(054) 555-0160",
        description: "Fire and rescue services",
        barangay: "Central",
        featured: true,
      },
      {
        name: "Community Health Center - Barangay Central",
        type: "HOSPITAL",
        address: "Barangay Central",
        latitude: 13.793,
        longitude: 122.232,
        phone: "(054) 555-6666",
        description: "Community-based health services",
        barangay: "Central",
        featured: false,
      },
    ];

    // Create records
    for (const location of utilityLocations) {
      await prisma.utilitylocation.create({
        data: location,
      });
      console.log(`✓ Created: ${location.name}`);
    }

    console.log("\n✅ Utility locations seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding utility locations:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

seedUtilityLocations();
