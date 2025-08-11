// import { query, mutation } from './_generated/server';
// import { requireDevelopmentMode } from './lib/auth';

// export const getAll = query({
//   args: {},
//   handler: async (ctx) => {
//     return await ctx.db.query("categories").collect();
//   }
// });

// export const seedData = mutation({
//   args: {},
//   handler: async (ctx) => {
//     // SECURITY: Require admin authentication and development mode for seeding operations
//     await requireDevelopmentMode(ctx);
    
//     // Clear existing data
//     const existing = await ctx.db.query("categories").collect();
//     for (const item of existing) {
//       await ctx.db.delete(item._id);
//     }

//     // Insert enhanced Alberta-specific categories
//     const albertaCategories = [
//       {
//         name: "Emergency Legal Help",
//         description: "Immediate legal assistance for urgent situations in Alberta",
//         icon: "warning",
//         color: "#F44336",
//         isEmergency: true,
//         albertaSpecificInfo: "Alberta has 24/7 emergency legal services including Family Violence Info Line and Crisis Lines. Emergency Protection Orders can be obtained through Alberta courts.",
//         commonIssues: [
//           "Family violence and domestic abuse",
//           "Emergency Protection Orders",
//           "Immediate child custody concerns",
//           "Criminal charges requiring urgent representation",
//           "Eviction notices and housing emergencies"
//         ],
//         relatedStatutes: [
//           "Protection Against Family Violence Act",
//           "Emergency Protection for Victims of Crime Act",
//           "Criminal Code of Canada"
//         ],
//         governmentResources: [
//           "Family Violence Info Line: 310-1818",
//           "Alberta Courts Emergency Applications",
//           "RCMP and local police services"
//         ],
//         priorityLevel: 1,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Family Law",
//         description: "Divorce, custody, support, and family violence matters under Alberta law",
//         icon: "home",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta family law is governed by provincial legislation and federal acts. The Court of Queen's Bench handles most family matters, while Provincial Court handles some child welfare cases.",
//         commonIssues: [
//           "Divorce and separation proceedings",
//           "Child custody and access arrangements",
//           "Spousal and child support calculations",
//           "Division of matrimonial property",
//           "Family violence and protection orders",
//           "Adoption and guardianship matters"
//         ],
//         relatedStatutes: [
//           "Family Law Act (Alberta)",
//           "Divorce Act (Canada)",
//           "Matrimonial Property Act",
//           "Protection Against Family Violence Act",
//           "Child, Youth and Family Enhancement Act"
//         ],
//         governmentResources: [
//           "Alberta Courts Family Division",
//           "Maintenance Enforcement Program",
//           "Family Justice Services",
//           "Alberta.ca Family Law resources"
//         ],
//         priorityLevel: 2,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Criminal Law",
//         description: "Criminal charges, court proceedings, and legal rights in Alberta",
//         icon: "shield",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta criminal matters are heard in Provincial Court for most offences and Court of Queen's Bench for serious indictable offences. Legal Aid Alberta provides representation for qualifying individuals.",
//         commonIssues: [
//           "Impaired driving and DUI charges",
//           "Assault and domestic violence charges",
//           "Drug possession and trafficking",
//           "Theft and property crimes",
//           "Youth criminal matters",
//           "Bail hearings and conditions"
//         ],
//         relatedStatutes: [
//           "Criminal Code of Canada",
//           "Youth Criminal Justice Act",
//           "Controlled Drugs and Substances Act",
//           "Motor Vehicle Safety Act (Alberta)"
//         ],
//         governmentResources: [
//           "Alberta Provincial Court",
//           "Legal Aid Alberta Criminal Division",
//           "Victim Services Alberta",
//           "Alberta Crown Prosecution Service"
//         ],
//         priorityLevel: 1,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Employment Law",
//         description: "Workplace rights, wrongful dismissal, and employment standards in Alberta",
//         icon: "briefcase",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta Employment Standards Code sets minimum standards for wages, hours, and working conditions. The Alberta Human Rights Commission handles discrimination complaints.",
//         commonIssues: [
//           "Wrongful dismissal and termination pay",
//           "Unpaid wages and overtime",
//           "Workplace harassment and discrimination",
//           "Workers' compensation claims",
//           "Employment contract disputes",
//           "Workplace safety violations"
//         ],
//         relatedStatutes: [
//           "Employment Standards Code (Alberta)",
//           "Alberta Human Rights Act",
//           "Workers' Compensation Act",
//           "Occupational Health and Safety Act",
//           "Labour Relations Code"
//         ],
//         governmentResources: [
//           "Employment Standards Branch",
//           "Alberta Human Rights Commission",
//           "Workers' Compensation Board (WCB)",
//           "Occupational Health and Safety"
//         ],
//         priorityLevel: 3,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Housing & Landlord-Tenant",
//         description: "Rental issues, evictions, and housing rights under Alberta law",
//         icon: "home",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta's Residential Tenancies Act governs landlord-tenant relationships. The Residential Tenancy Dispute Resolution Service handles most disputes without going to court.",
//         commonIssues: [
//           "Eviction notices and procedures",
//           "Security deposit disputes",
//           "Rent increases and rent control",
//           "Property maintenance and repairs",
//           "Lease agreement disputes",
//           "Discrimination in housing"
//         ],
//         relatedStatutes: [
//           "Residential Tenancies Act (Alberta)",
//           "Mobile Home Sites Tenancies Act",
//           "Alberta Human Rights Act",
//           "Condominium Property Act"
//         ],
//         governmentResources: [
//           "Residential Tenancy Dispute Resolution Service",
//           "Service Alberta Consumer Contact Centre",
//           "Alberta Human Rights Commission",
//           "Landlord and Tenant Advisory Board"
//         ],
//         priorityLevel: 3,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Immigration Law",
//         description: "Immigration applications, refugee claims, and citizenship matters",
//         icon: "globe",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta participates in federal immigration programs and has its own Provincial Nominee Program. Immigration matters are primarily federal jurisdiction but Alberta provides settlement services.",
//         commonIssues: [
//           "Provincial Nominee Program applications",
//           "Work permit and study permit issues",
//           "Refugee protection claims",
//           "Citizenship applications",
//           "Family reunification",
//           "Immigration appeals and judicial reviews"
//         ],
//         relatedStatutes: [
//           "Immigration and Refugee Protection Act (Canada)",
//           "Citizenship Act (Canada)",
//           "Alberta Immigration Act"
//         ],
//         governmentResources: [
//           "Alberta Immigrant Nominee Program",
//           "Immigration, Refugees and Citizenship Canada",
//           "Immigration and Refugee Board",
//           "Alberta Settlement Services"
//         ],
//         priorityLevel: 3,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Personal Injury",
//         description: "Motor vehicle accidents, slip and fall, and insurance claims in Alberta",
//         icon: "medical",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta has a tort-based auto insurance system. Personal injury claims are governed by the Limitations Act and handled through Alberta courts or alternative dispute resolution.",
//         commonIssues: [
//           "Motor vehicle accident claims",
//           "Slip and fall accidents",
//           "Medical malpractice",
//           "Product liability claims",
//           "Insurance disputes",
//           "Disability benefit claims"
//         ],
//         relatedStatutes: [
//           "Insurance Act (Alberta)",
//           "Motor Vehicle Accident Claims Act",
//           "Limitations Act (Alberta)",
//           "Occupiers' Liability Act",
//           "Fatal Accidents Act"
//         ],
//         governmentResources: [
//           "Alberta Courts Civil Division",
//           "Automobile Insurance Rate Board",
//           "Alberta Health Services",
//           "Workers' Compensation Board"
//         ],
//         priorityLevel: 4,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Legal Aid Services",
//         description: "Free and low-cost legal services for qualifying Albertans",
//         icon: "heart",
//         color: "#739877",
//         isEmergency: false,
//         albertaSpecificInfo: "Legal Aid Alberta provides legal services to low-income Albertans in criminal, family, immigration, and some civil matters. Services are available province-wide with offices in major centers.",
//         commonIssues: [
//           "Legal Aid eligibility and applications",
//           "Criminal law representation",
//           "Family law assistance",
//           "Immigration and refugee matters",
//           "Duty counsel services",
//           "Community legal clinics"
//         ],
//         relatedStatutes: [
//           "Legal Profession Act (Alberta)",
//           "Legal Aid Alberta Act"
//         ],
//         governmentResources: [
//           "Legal Aid Alberta offices",
//           "Student Legal Services",
//           "Pro Bono Law Alberta",
//           "Community legal clinics"
//         ],
//         priorityLevel: 2,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Oil & Gas Law",
//         description: "Energy sector legal matters, mineral rights, and petroleum regulations in Alberta",
//         icon: "industry",
//         color: "#FF9800",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta is Canada's largest oil and gas producer. The Alberta Energy Regulator oversees energy development, while surface rights and mineral rights are governed by provincial legislation.",
//         commonIssues: [
//           "Surface rights and compensation disputes",
//           "Mineral rights and lease agreements",
//           "Pipeline and facility approvals",
//           "Environmental compliance and violations",
//           "Royalty and revenue disputes",
//           "Joint venture and partnership agreements"
//         ],
//         relatedStatutes: [
//           "Oil and Gas Conservation Act",
//           "Surface Rights Act",
//           "Mines and Minerals Act",
//           "Pipeline Act",
//           "Environmental Protection and Enhancement Act"
//         ],
//         governmentResources: [
//           "Alberta Energy Regulator (AER)",
//           "Surface Rights Board",
//           "Alberta Energy Ministry",
//           "Environmental Appeals Board"
//         ],
//         priorityLevel: 4,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Agricultural Law",
//         description: "Farm operations, land use, and agricultural regulations in Alberta",
//         icon: "agriculture",
//         color: "#4CAF50",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta's agricultural sector is governed by various provincial acts covering farm practices, land use, and agricultural operations. The province has specific protections for agricultural land and operations.",
//         commonIssues: [
//           "Farm debt mediation and restructuring",
//           "Agricultural land use and zoning",
//           "Livestock and crop insurance disputes",
//           "Farm succession planning",
//           "Agricultural lease agreements",
//           "Right to farm and nuisance disputes"
//         ],
//         relatedStatutes: [
//           "Farm Debt Mediation Act",
//           "Agricultural Operation Practices Act",
//           "Agricultural Pests Act",
//           "Stray Animals Act",
//           "Irrigation Districts Act"
//         ],
//         governmentResources: [
//           "Alberta Agriculture and Forestry",
//           "Farm Debt Mediation Service",
//           "Agricultural Financial Services Corporation",
//           "Farmers' Advocate Office"
//         ],
//         priorityLevel: 4,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Indigenous Rights & Treaty Rights",
//         description: "Aboriginal rights, treaty obligations, and Indigenous legal matters in Alberta",
//         icon: "community",
//         color: "#795548",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta is home to many First Nations, Métis, and Inuit peoples with constitutionally protected rights. Treaties 6, 7, and 8 cover most of Alberta, establishing specific rights and obligations.",
//         commonIssues: [
//           "Treaty rights and interpretation",
//           "Land claims and specific claims",
//           "Consultation and accommodation duties",
//           "Indigenous child welfare matters",
//           "Hunting, fishing, and gathering rights",
//           "Self-government and governance issues"
//         ],
//         relatedStatutes: [
//           "Constitution Act, 1982 (Section 35)",
//           "Indian Act (Canada)",
//           "Métis Settlements Act (Alberta)",
//           "First Nations Land Management Act",
//           "Child, Youth and Family Enhancement Act"
//         ],
//         governmentResources: [
//           "Indigenous Relations Alberta",
//           "Métis Settlements General Council",
//           "Treaty 6, 7, and 8 First Nations",
//           "Indigenous Services Canada"
//         ],
//         priorityLevel: 2,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Environmental Law",
//         description: "Environmental protection, natural resources, and sustainability regulations in Alberta",
//         icon: "leaf",
//         color: "#2E7D32",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta's environmental law framework balances resource development with environmental protection. The province has comprehensive legislation covering air, water, land, and biodiversity protection.",
//         commonIssues: [
//           "Environmental assessment approvals",
//           "Contaminated site remediation",
//           "Water rights and allocation",
//           "Air quality and emissions compliance",
//           "Waste management and disposal",
//           "Environmental enforcement actions"
//         ],
//         relatedStatutes: [
//           "Environmental Protection and Enhancement Act",
//           "Water Act",
//           "Public Lands Act",
//           "Wildlife Act",
//           "Climate Change and Emissions Management Act"
//         ],
//         governmentResources: [
//           "Alberta Environment and Parks",
//           "Environmental Appeals Board",
//           "Alberta Energy Regulator",
//           "Natural Resources Conservation Board"
//         ],
//         priorityLevel: 3,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Natural Resources Law",
//         description: "Mining, forestry, and natural resource development regulations in Alberta",
//         icon: "mountain",
//         color: "#8D6E63",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta's natural resources sector includes mining, forestry, and renewable energy development. The province manages resource rights through various regulatory bodies and legislation.",
//         commonIssues: [
//           "Mining claims and permits",
//           "Forestry management agreements",
//           "Renewable energy project approvals",
//           "Resource royalty disputes",
//           "Land use planning conflicts",
//           "Reclamation and closure requirements"
//         ],
//         relatedStatutes: [
//           "Mines and Minerals Act",
//           "Forests Act",
//           "Coal Conservation Act",
//           "Renewable Electricity Act",
//           "Alberta Land Stewardship Act"
//         ],
//         governmentResources: [
//           "Alberta Energy and Minerals",
//           "Alberta Agriculture and Forestry",
//           "Alberta Utilities Commission",
//           "Land Use Secretariat"
//         ],
//         priorityLevel: 4,
//         createdAt: Date.now(),
//       },
//       {
//         name: "Municipal Law & Bylaws",
//         description: "Municipal governance, bylaws, and local government matters in Alberta",
//         icon: "city",
//         color: "#607D8B",
//         isEmergency: false,
//         albertaSpecificInfo: "Alberta municipalities operate under the Municipal Government Act, with powers to create bylaws and provide local services. The province has cities, towns, villages, summer villages, and specialized municipalities.",
//         commonIssues: [
//           "Bylaw enforcement and appeals",
//           "Development permits and variances",
//           "Property tax assessments and appeals",
//           "Municipal service disputes",
//           "Subdivision and planning approvals",
//           "Municipal election matters"
//         ],
//         relatedStatutes: [
//           "Municipal Government Act",
//           "Planning and Development Act",
//           "Municipal Elections Act",
//           "Safety Codes Act",
//           "Assessment Act"
//         ],
//         governmentResources: [
//           "Municipal Affairs Alberta",
//           "Assessment Review Boards",
//           "Subdivision and Development Appeal Boards",
//           "Local Government Administration"
//         ],
//         priorityLevel: 3,
//         createdAt: Date.now(),
//       },
//     ];

//     for (const category of albertaCategories) {
//       await ctx.db.insert("categories", category);
//     }
//   }
// });