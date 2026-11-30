
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Cleaning database...");
  await prisma.equipment.deleteMany();
  await prisma.serviceAgreement.deleteMany();
  await prisma.review.deleteMany();
  await prisma.jobComment.deleteMany();
  await prisma.invoice.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.job.deleteMany();
  await prisma.technician.deleteMany();
  await prisma.providerTrade.deleteMany();
  await prisma.storeLocation.deleteMany();
  await prisma.storeProfile.deleteMany();
  await prisma.serviceProviderProfile.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("password123", 10);

  console.log("Seeding users...");

  // 1. Customer User: Metro Retail Group
  const customerUser = await prisma.user.create({
    data: {
      email: "customer@metroretail.com",
      passwordHash,
      role: "CUSTOMER",
      name: "Sarah Jenkins",
      phone: "(555) 234-5678",
      storeProfile: {
        create: {
          companyName: "Metro Retail Group",
          storeType: "Retail / Convenience",
          taxId: "XX-9876543",
          address: "100 Commercial Way, Suite 400",
          city: "Metro City",
          state: "IL",
          zipCode: "60601",
          phone: "(555) 234-5678",
          locations: {
            create: [
              {
                name: "Downtown Flagship Store",
                address: "450 Michigan Ave",
                city: "Metro City",
                state: "IL",
                zipCode: "60611",
                contactPerson: "Sarah Jenkins",
                contactPhone: "(555) 234-5678",
                accessNotes: "Freight elevator in alleyway, loading bay 2. Security badge required after 7 PM.",
              },
              {
                name: "West End Superstore",
                address: "1280 W Grand Ave",
                city: "Metro City",
                state: "IL",
                zipCode: "60642",
                contactPerson: "Dave Miller (Store Mgr)",
                contactPhone: "(555) 890-1234",
                accessNotes: "Side service gate code #4491. Mechanical room keys with front cash office.",
              },
              {
                name: "Midtown Express Mart",
                address: "780 N Clark St",
                city: "Metro City",
                state: "IL",
                zipCode: "60654",
                contactPerson: "Elena Rostova",
                contactPhone: "(555) 678-9012",
                accessNotes: "Front entrance before 7 AM. Rooftop HVAC hatch accessible via ladder in stockroom.",
              },
            ],
          },
        },
      },
    },
    include: {
      storeProfile: {
        include: {
          locations: true,
        },
      },
    },
  });

  // 2. Customer User 2: Urban Bistro Group (Adds additional real demand)
  const customerUser2 = await prisma.user.create({
    data: {
      email: "customer@urbanbistro.com",
      passwordHash,
      role: "CUSTOMER",
      name: "Marco Rossi",
      phone: "(555) 789-0123",
      storeProfile: {
        create: {
          companyName: "Urban Bistro Group",
          storeType: "Restaurant / Hospitality",
          taxId: "XX-4567890",
          address: "320 Market Street",
          city: "Metro City",
          state: "IL",
          zipCode: "60606",
          phone: "(555) 789-0123",
          locations: {
            create: [
              {
                name: "Loop Bistro & Grill",
                address: "210 S Dearborn St",
                city: "Metro City",
                state: "IL",
                zipCode: "60604",
                contactPerson: "Marco Rossi",
                contactPhone: "(555) 789-0123",
                accessNotes: "Kitchen back alley door. Deliveries and service between 6 AM - 11 AM preferred.",
              },
              {
                name: "River North Kitchen",
                address: "650 N Wells St",
                city: "Metro City",
                state: "IL",
                zipCode: "60654",
                contactPerson: "Chef Julian",
                contactPhone: "(555) 345-6789",
                accessNotes: "Rear service door buzzer. Grease trap pump connection on alley wall.",
              },
            ],
          },
        },
      },
    },
    include: {
      storeProfile: {
        include: {
          locations: true,
        },
      },
    },
  });

  // 3. Admin User 1: Apex Commercial Mechanical & Trades
  const adminUser = await prisma.user.create({
    data: {
      email: "admin@apexservice.com",
      passwordHash,
      role: "ADMIN",
      name: "Marcus Vance",
      phone: "(555) 912-3456",
      providerProfile: {
        create: {
          companyName: "Apex Commercial Mechanical & Trades",
          licenseNumber: "IL-HVAC-99482 / IL-PLUMB-33821",
          insuranceCarrier: "Travelers Commercial Liability ($2M Policy)",
          insurancePolicyNum: "POL-7729103-COM",
          emergencyAvailable: true,
          serviceRadiusMiles: 40,
          city: "Metro City",
          state: "IL",
          zipCode: "60607",
          bio: "Premier commercial mechanical contractor specializing in 24/7 emergency HVAC/refrigeration, industrial plumbing, and electrical service for retail chains and commercial facilities.",
          rating: 4.9,
          totalReviews: 38,
          isVerified: true,
          verificationStatus: "VERIFIED",
          documentType: "State Master Mechanical & Trade License",
          verificationDocName: "Apex_Mechanical_Illinois_Master_Contractor_Certificate.pdf",
          verificationDocUrl: "/uploads/apex-license-verified.pdf",
          hasNoDocuments: false,
          trades: {
            create: [
              { tradeCategory: "Plumbing", hourlyRate: 135.0 },
              { tradeCategory: "HVAC & Refrigeration", hourlyRate: 145.0 },
              { tradeCategory: "Electrical", hourlyRate: 140.0 },
            ],
          },
          technicians: {
            create: [
              {
                name: "Jim Henderson",
                phone: "(555) 432-1098",
                email: "j.henderson@apexservice.com",
                tradeSpecialty: "HVAC & Refrigeration Lead",
                status: "ON_CALL",
              },
              {
                name: "Carlos Mendez",
                phone: "(555) 321-0987",
                email: "c.mendez@apexservice.com",
                tradeSpecialty: "Master Commercial Plumber",
                status: "ACTIVE",
              },
              {
                name: "Derek Shaw",
                phone: "(555) 210-9876",
                email: "d.shaw@apexservice.com",
                tradeSpecialty: "Commercial Electrician",
                status: "ACTIVE",
              },
            ],
          },
        },
      },
    },
    include: {
      providerProfile: true,
    },
  });

  // 4. Admin User 2: Vanguard Security & Maintenance
  const adminUser2 = await prisma.user.create({
    data: {
      email: "admin@securitypros.com",
      passwordHash,
      role: "ADMIN",
      name: "David Sterling",
      phone: "(555) 888-9999",
      providerProfile: {
        create: {
          companyName: "Vanguard Commercial Security & Locks",
          licenseNumber: "IL-SEC-55102",
          insuranceCarrier: "Hartford Commercial Group ($1M Policy)",
          insurancePolicyNum: "POL-3321445-SEC",
          emergencyAvailable: true,
          serviceRadiusMiles: 30,
          city: "Metro City",
          state: "IL",
          zipCode: "60614",
          bio: "Specialists in commercial access control, emergency panic bar repairs, mortise locksets, and general maintenance for commercial properties.",
          rating: 4.8,
          totalReviews: 24,
          isVerified: false,
          verificationStatus: "UNVERIFIED",
          hasNoDocuments: true,
          trades: {
            create: [
              { tradeCategory: "Locks & Security", hourlyRate: 125.0 },
              { tradeCategory: "Carpentry & Maintenance", hourlyRate: 95.0 },
            ],
          },
          technicians: {
            create: [
              {
                name: "Aaron Miller",
                phone: "(555) 555-4321",
                tradeSpecialty: "Commercial Locksmith & Hardware",
                status: "ACTIVE",
              },
            ],
          },
        },
      },
    },
    include: {
      providerProfile: true,
    },
  });

  const locations = customerUser.storeProfile!.locations;
  const bistroLocations = customerUser2.storeProfile!.locations;
  const apexProfile = adminUser.providerProfile!;
  const vanguardProfile = adminUser2.providerProfile!;

  console.log("Seeding store equipment health registry...");
  await prisma.equipment.createMany({
    data: [
      {
        storeLocationId: locations[0].id,
        name: "Rooftop HVAC RTU #1 (Carrier 5-Ton WeatherExpert)",
        category: "HVAC & Refrigeration",
        modelNumber: "48FC-D06-A2A5",
        serialNumber: "SN-2018-99410",
        installYear: 2018,
        healthScore: 92,
        lastServicedAt: new Date(Date.now() - 42 * 24 * 60 * 60 * 1000),
        nextServiceDue: new Date(Date.now() + 48 * 24 * 60 * 60 * 1000),
        notes: "Spring coil wash completed. Refrigerant R-410A pressure nominal at 118 PSI.",
      },
      {
        storeLocationId: locations[0].id,
        name: "Display Reach-In Glass Cooler (True Manufacturing)",
        category: "HVAC & Refrigeration",
        modelNumber: "GDM-49-HC-TSL01",
        serialNumber: "SN-2016-44122",
        installYear: 2016,
        healthScore: 54,
        lastServicedAt: new Date(Date.now() - 175 * 24 * 60 * 60 * 1000),
        nextServiceDue: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
        notes: "Condenser fan motor making bearing whine. Airflow reduced by lint accumulation.",
      },
      {
        storeLocationId: locations[0].id,
        name: "Main Distribution Switchboard 480V 3-Phase",
        category: "Electrical",
        modelNumber: "Square-D I-Line 800A",
        serialNumber: "ELEC-2019-8812",
        installYear: 2019,
        healthScore: 88,
        lastServicedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
        nextServiceDue: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        notes: "Infrared thermal scan verified no hotspots across main busbars.",
      },
      {
        storeLocationId: locations[1].id,
        name: "External 1,000-Gallon Grease Interceptor Pit",
        category: "Plumbing",
        modelNumber: "Zurn Z1170 Heavy Commercial",
        serialNumber: "PLUMB-2017-0091",
        installYear: 2017,
        healthScore: 95,
        lastServicedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        nextServiceDue: new Date(Date.now() + 88 * 24 * 60 * 60 * 1000),
        notes: "Vacuum pumped out and line snaked by Apex Mechanical. City inspection tag affixed.",
      },
      {
        storeLocationId: locations[1].id,
        name: "Commercial Fire Exit Panic Door & Closer Assembly",
        category: "Locks & Security",
        modelNumber: "Von Duprin 99 Series Rim Exit Device",
        serialNumber: "SEC-2020-5541",
        installYear: 2020,
        healthScore: 61,
        lastServicedAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
        nextServiceDue: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        notes: "Latch dogging mechanism slipping under thermal expansion. Dispatch in progress.",
      },
    ],
  });

  console.log("Seeding jobs, quotes, comments, invoices...");

  // Job 1: EMERGENCY Walk-in cooler breakdown (HVAC) -> OPEN
  await prisma.job.create({
    data: {
      title: "Walk-in Cooler Temperature Spike (48°F - Perishable Spoilage Risk)",
      tradeCategory: "HVAC & Refrigeration",
      urgency: "EMERGENCY",
      status: "OPEN",
      customerId: customerUser.id,
      storeLocationId: locations[0].id, // Downtown Flagship
      description: "Our primary display walk-in dairy cooler stopped holding temperature at 6:30 AM. Currently reading 48.2°F. Condenser fan on roof appears to be short cycling. We have approx $14,000 of dairy and fresh goods at risk if not resolved by noon.",
      preferredTimeWindow: "Immediately / Under 2 Hours",
      budgetMin: 450,
      budgetMax: 1500,
      accessNotes: "Manager on duty Sarah Jenkins (555-234-5678). Freight elevator key is at customer service desk.",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    },
  });

  // Job 2: EMERGENCY Main sewer line backup (Plumbing) -> QUOTED
  const job2 = await prisma.job.create({
    data: {
      title: "Main Restroom Sewer Line Backflow & Floor Drain Overflow",
      tradeCategory: "Plumbing",
      urgency: "EMERGENCY",
      status: "QUOTED",
      customerId: customerUser.id,
      storeLocationId: locations[1].id, // West End Superstore
      description: "Water backing up through customer restroom floor drains and spreading into sales floor near Aisle 1. Main cleanout cap is bulging. Need hydro-jetting or commercial snake run to clear main lateral out to street tie-in.",
      preferredTimeWindow: "Immediate Emergency Dispatch",
      budgetMin: 600,
      budgetMax: 1800,
      accessNotes: "Restroom hallway cordoned off. Service access via west delivery corridor.",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    },
  });

  // Quotes on Job 2
  await prisma.quote.create({
    data: {
      jobId: job2.id,
      providerId: apexProfile.id,
      laborCost: 450.0,
      partsEstimate: 200.0,
      totalAmount: 650.0,
      earliestEta: "Within 45 Minutes (Tech: Carlos Mendez)",
      warrantyNotes: "90-day drain clear warranty with camera line inspection included.",
      notes: "We have our high-pressure jetting truck 2 miles away in West Town. We will hydro-jet the 4-inch main lateral and inspect with sewer camera to ensure no root intrusion or collapsed clay tile.",
      status: "PENDING",
    },
  });

  await prisma.quote.create({
    data: {
      jobId: job2.id,
      providerId: vanguardProfile.id, // Demonstrates competitor quote
      laborCost: 550.0,
      partsEstimate: 250.0,
      totalAmount: 800.0,
      earliestEta: "Within 2 Hours",
      warrantyNotes: "30-day warranty",
      notes: "Standard mechanical auger cable clearing.",
      status: "PENDING",
    },
  });

  // Job 3: URGENT Electrical panel flicker (Electrical) -> SCHEDULED
  const job3 = await prisma.job.create({
    data: {
      title: "Commercial Distribution Panel 200A Breaker Buzzing & Lighting Drop",
      tradeCategory: "Electrical",
      urgency: "URGENT",
      status: "SCHEDULED",
      customerId: customerUser.id,
      storeLocationId: locations[2].id, // Midtown Express Mart
      description: "Main subpanel in stockroom emitting loud buzz. Breakers 14, 16, and 18 are running hot to the touch. Display case track lighting is intermittent.",
      preferredTimeWindow: "Tomorrow 7:00 AM before store opening",
      budgetMin: 500,
      budgetMax: 1200,
      accessNotes: "Electric panel room is locked, key with Elena Rostova at front counter.",
      escrowStatus: "HELD",
      escrowAmount: 680.0,
      scheduledDate: new Date(Date.now() + 18 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
  });

  const quote3 = await prisma.quote.create({
    data: {
      jobId: job3.id,
      providerId: apexProfile.id,
      laborCost: 420.0,
      partsEstimate: 260.0,
      totalAmount: 680.0,
      earliestEta: "Tomorrow 7:00 AM Sharp",
      warrantyNotes: "1-year warranty on commercial Square-D breakers and busbar hardware.",
      notes: "Includes thermal imaging scan, busbar contact cleaning, and replacement of 3 tandem thermal-magnetic commercial breakers.",
      status: "ACCEPTED",
    },
  });

  await prisma.jobComment.create({
    data: {
      jobId: job3.id,
      authorId: customerUser.id,
      authorName: "Sarah Jenkins",
      authorRole: "CUSTOMER",
      content: "Thanks Marcus! We accepted your quote. Elena will be at the store at 6:45 AM to unlock the electrical room.",
    },
  });

  await prisma.jobComment.create({
    data: {
      jobId: job3.id,
      authorId: adminUser.id,
      authorName: "Marcus Vance",
      authorRole: "ADMIN",
      content: "Confirmed Sarah! Tech Derek Shaw has the parts on his truck and will arrive promptly at 7:00 AM.",
    },
  });

  // Job 4: URGENT Door Panic Hardware (Locks & Security) -> IN_PROGRESS
  const job4 = await prisma.job.create({
    data: {
      title: "Emergency Exit Fire Door Crash Bar Latch Jammed Open",
      tradeCategory: "Locks & Security",
      urgency: "URGENT",
      status: "IN_PROGRESS",
      customerId: customerUser.id,
      storeLocationId: locations[0].id,
      description: "Rear fire exit door Von Duprin crash bar is failing to latch. Door can be pushed open from alleyway, creating a major security and fire code compliance issue.",
      preferredTimeWindow: "Today ASAP",
      budgetMin: 300,
      budgetMax: 750,
      accessNotes: "Alley access gate code 5590. Tech must check in with store supervisor.",
      escrowStatus: "HELD",
      escrowAmount: 445.0,
      scheduledDate: new Date(Date.now() - 3 * 60 * 60 * 1000),
      createdAt: new Date(Date.now() - 8 * 60 * 60 * 1000),
    },
  });

  await prisma.quote.create({
    data: {
      jobId: job4.id,
      providerId: vanguardProfile.id,
      laborCost: 280.0,
      partsEstimate: 165.0,
      totalAmount: 445.0,
      earliestEta: "Dispatched (Tech Aaron Miller)",
      warrantyNotes: "2-year manufacturer warranty on Von Duprin mechanical parts.",
      notes: "Replacing vertical rod linkage and internal dogging cam assembly.",
      status: "ACCEPTED",
    },
  });

  // Job 5: COMPLETED Grease Trap & Backflow Test (Plumbing) -> COMPLETED with Invoice & Review
  const job5 = await prisma.job.create({
    data: {
      title: "Quarterly Grease Interceptor Cleanout & Annual Backflow Recertification",
      tradeCategory: "Plumbing",
      urgency: "STANDARD",
      status: "COMPLETED",
      customerId: customerUser.id,
      storeLocationId: locations[1].id,
      description: "Mandatory municipal backflow test for city inspector sign-off, plus full vacuum pump-out of 500-gallon under-sink and external grease interceptors.",
      budgetMin: 800,
      budgetMax: 1200,
      accessNotes: "External grease pit covers located on northwest parking lot apron.",
      escrowStatus: "RELEASED",
      escrowAmount: 900.0,
      completionNotes: "Performed hydro-vacuum cleanout of exterior 1,000-gal interceptor. Tested backflow valve to 12.4 PSI differential. Signed city compliance tag affixed.",
      customerSignOff: true,
      customerSignOffAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    },
  });

  await prisma.quote.create({
    data: {
      jobId: job5.id,
      providerId: apexProfile.id,
      laborCost: 550.0,
      partsEstimate: 350.0,
      totalAmount: 900.0,
      earliestEta: "Completed",
      warrantyNotes: "Certified City Backflow Test Tagged & Filed with Water Dept.",
      notes: "Complete vacuum pump-out, manifest documentation, and certified RPZ backflow preventer annual test.",
      status: "ACCEPTED",
    },
  });

  // Invoice for Job 5
  await prisma.invoice.create({
    data: {
      invoiceNumber: "INV-2026-00101",
      jobId: job5.id,
      providerId: apexProfile.id,
      customerId: customerUser.id,
      laborTotal: 550.0,
      partsTotal: 350.0,
      taxRate: 0.08,
      taxAmount: 72.0,
      totalAmount: 972.0,
      status: "PAID",
      lineItemsJson: JSON.stringify([
        { description: "500-Gal Commercial Interceptor Vacuum Pump-out & Disposal", amount: 550.0, type: "LABOR" },
        { description: "City RPZ Backflow Certification Kit & Test Seals", amount: 200.0, type: "PARTS" },
        { description: "EPA Compliant Waste Manifest & Disposal Fee", amount: 150.0, type: "PARTS" },
      ]),
      issuedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      paidAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    },
  });

  // Review for Job 5
  await prisma.review.create({
    data: {
      jobId: job5.id,
      providerId: apexProfile.id,
      customerId: customerUser.id,
      rating: 5,
      comment: "Marcus and the Apex team are incredible. Fast turnaround, proper EPA manifests provided on the spot, and our municipal water inspector passed the backflow test with zero remarks. A+ commercial partner.",
      response: "Thank you Sarah! Always a pleasure keeping Metro Retail Group compliant and running smoothly.",
    },
  });

  // Additional jobs to create rich market demand data
  // Job 6: Restaurant HVAC issue (Customer 2) -> OPEN
  await prisma.job.create({
    data: {
      title: "Kitchen Make-Up Air Unit (MAU) Blower Belt Snapped",
      tradeCategory: "HVAC & Refrigeration",
      urgency: "EMERGENCY",
      status: "OPEN",
      customerId: customerUser2.id,
      storeLocationId: bistroLocations[0].id,
      description: "Make-up air unit on roof failed at start of lunch prep. Kitchen hood exhaust is pulling negative pressure through dining room doors. Need belt replacement and bearing inspection.",
      preferredTimeWindow: "Under 2 Hours",
      budgetMin: 350,
      budgetMax: 700,
      accessNotes: "Rooftop access via rear alley fire escape ladder.",
      createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
    },
  });

  // Job 7: Restaurant Plumbing grease line (Customer 2) -> OPEN
  await prisma.job.create({
    data: {
      title: "Triple Basin Pot Sink Drain Line Sluggish Discharge",
      tradeCategory: "Plumbing",
      urgency: "URGENT",
      status: "OPEN",
      customerId: customerUser2.id,
      storeLocationId: bistroLocations[1].id,
      description: "Dish pit pot sinks taking 30 minutes to drain. Suspected grease coagulation in the 3-inch horizontal branch.",
      preferredTimeWindow: "Tonight after 10 PM close",
      budgetMin: 400,
      budgetMax: 900,
      accessNotes: "Night dishwasher staff present until midnight.",
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000),
    },
  });

  // Job 8: Commercial Cleaning -> OPEN (Demonstrates an unoffered trade opportunity for Apex)
  await prisma.job.create({
    data: {
      title: "Commercial High-Level Duct & Kitchen Hood Degreasing",
      tradeCategory: "Commercial Cleaning",
      urgency: "STANDARD",
      status: "OPEN",
      customerId: customerUser2.id,
      storeLocationId: bistroLocations[0].id,
      description: "NFPA 96 semi-annual hood cleaning and deep degreasing down to bare metal for restaurant insurance compliance.",
      preferredTimeWindow: "Next Monday 2 AM - 6 AM",
      budgetMin: 800,
      budgetMax: 1500,
      accessNotes: "Alarm system code will be provided to vetted contractors.",
      createdAt: new Date(Date.now() - 48 * 60 * 60 * 1000),
    },
  });

  // Job 9: Pest Control -> OPEN (Another trade category for demand analytics)
  await prisma.job.create({
    data: {
      title: "Monthly Commercial Integrated Pest Management (IPM) Inspection",
      tradeCategory: "Pest Control",
      urgency: "STANDARD",
      status: "OPEN",
      customerId: customerUser.id,
      storeLocationId: locations[1].id,
      description: "Preventative perimeter rodent stations check and food safety logbook update.",
      preferredTimeWindow: "Regular Business Hours",
      budgetMin: 250,
      budgetMax: 450,
      accessNotes: "Warehouse exterior and trash compactor zone.",
      createdAt: new Date(Date.now() - 72 * 60 * 60 * 1000),
    },
  });

  // Job 10: Signage & Commercial Lighting -> OPEN
  await prisma.job.create({
    data: {
      title: "Storefront Pylon LED Driver Replacement & Parking Lot Lamp Outages",
      tradeCategory: "Signage & Commercial Lighting",
      urgency: "STANDARD",
      status: "OPEN",
      customerId: customerUser.id,
      storeLocationId: locations[0].id,
      description: "Main 30-foot roadway pylon sign lettering flickering at night. Also 2 pole lights in main parking lot are dark. Requires bucket truck / boom lift.",
      preferredTimeWindow: "Anytime within next 5 business days",
      budgetMin: 700,
      budgetMax: 1600,
      accessNotes: "Parking lot boom truck access after 9 PM.",
      createdAt: new Date(Date.now() - 96 * 60 * 60 * 1000),
    },
  });

  // Seed Annual Service Agreements (Recurring Revenue Engine)
  console.log("Seeding Annual Service Agreements...");
  
  // 1. Proposed Service Agreement on completed Job 5 (Plumbing)
  await prisma.serviceAgreement.create({
    data: {
      agreementNumber: "AGR-2026-0041",
      jobId: job5.id,
      providerId: apexProfile.id,
      customerId: customerUser.id,
      storeLocationId: locations[1].id,
      title: "Annual Commercial Grease Interceptor & RPZ Backflow Recertification Program",
      tradeCategory: "Plumbing",
      billingCadence: "QUARTERLY",
      recurringAmount: 375.0,
      annualTotal: 1500.0,
      scopeOfWork: "• Quarterly full vacuum pump-out and manifest documentation for 500-gallon exterior and interior grease traps.\n• Annual certified RPZ backflow preventer inspection, tagging, and submission of compliance certificates to City Water Dept.\n• Emergency priority response (<2h) with zero trip charge and 15% discount on all unscheduled emergency repairs.\n• 24/7 direct dispatch line to Master Plumber Frank Apex.",
      priorityResponseGuarantee: true,
      status: "PROPOSED",
      proposedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  });

  // 2. Active Service Agreement for HVAC on Flagship Location
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const elevenMonthsLater = new Date(Date.now() + 335 * 24 * 60 * 60 * 1000);
  
  await prisma.serviceAgreement.create({
    data: {
      agreementNumber: "AGR-2026-0012",
      providerId: apexProfile.id,
      customerId: customerUser.id,
      storeLocationId: locations[0].id,
      title: "Comprehensive Quarterly Commercial HVAC & Refrigeration Preventive Maintenance",
      tradeCategory: "HVAC & Commercial Refrigeration",
      billingCadence: "QUARTERLY",
      recurringAmount: 420.0,
      annualTotal: 1680.0,
      scopeOfWork: "• Comprehensive quarterly filter changes (MERV-13 high-capacity commercial media).\n• Blower belt replacement, pulley alignment, and motor amperage load verification.\n• Condenser & evaporator coil cleaning, refrigerant subcooling check, and condensate drain pan treatment.\n• Walk-in cooler & freezer defrost cycle calibration and door gasket seal inspection.\n• Guaranteed 90-minute commercial emergency dispatch SLA.",
      priorityResponseGuarantee: true,
      status: "ACTIVE",
      proposedAt: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
      acceptedAt: thirtyDaysAgo,
      signedByName: "Sarah Jenkins, Regional Facilities Director",
      startsAt: thirtyDaysAgo,
      expiresAt: elevenMonthsLater,
    },
  });

  console.log("Database successfully seeded with realistic commercial marketplace data!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
