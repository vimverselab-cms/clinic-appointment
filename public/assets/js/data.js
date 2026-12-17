/* ==========================================================================
   Upasham — sample content
   All names, fees and schedules are fictional and safe to replace.
   Structure:
     DEPARTMENTS  [{ id, name, icon, description }]
     DOCTORS      [{ id, name, photo, degrees, designation, departmentId,
                     experience, fee, followUpFee, languages, chambers[], about,
                     gender, rating, patients }]
     TESTS        [{ id, name, category, price, sampleType, reportTime,
                     preparation, homeCollection, popular }]
     PACKAGES     [{ id, name, testIds[], price, oldPrice, for, description, featured }]
   ========================================================================== */

const DEPARTMENTS = [
  {
    id: "cardiology",
    name: "Cardiology",
    icon: "heart-pulse",
    description: "Heart health, ECG, echocardiography and long-term blood pressure care."
  },
  {
    id: "paediatrics",
    name: "Paediatrics",
    icon: "baby",
    description: "Newborn checks, growth monitoring, fever care and vaccination advice."
  },
  {
    id: "orthopaedics",
    name: "Orthopaedics",
    icon: "bone",
    description: "Bone, joint and sports injury care with guided physiotherapy."
  },
  {
    id: "neurology",
    name: "Neurology",
    icon: "brain",
    description: "Headache, stroke follow-up, epilepsy and nerve-related concerns."
  },
  {
    id: "ophthalmology",
    name: "Ophthalmology",
    icon: "eye",
    description: "Eye tests, cataract assessment and diabetic eye screening."
  },
  {
    id: "ent",
    name: "ENT & Head–Neck",
    icon: "ear",
    description: "Ear, nose, throat, sinus and voice-related consultations."
  },
  {
    id: "medicine",
    name: "Internal Medicine",
    icon: "stethoscope",
    description: "General medicine, diabetes, thyroid and adult health check-ups."
  },
  {
    id: "gynaecology",
    name: "Gynaecology & Obstetrics",
    icon: "flower-2",
    description: "Antenatal care, women's health and fertility consultations."
  },
  {
    id: "dermatology",
    name: "Dermatology",
    icon: "sparkles",
    description: "Skin, hair and nail concerns for adults and children."
  },
  {
    id: "diagnostics",
    name: "Diagnostics & Imaging",
    icon: "scan-line",
    description: "Pathology, ultrasound and digital X-ray under one roof."
  }
];

const DOCTORS = [
  {
    id: "farhana",
    name: "Dr. Farhana Rahman",
    photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Cardiology), MD",
    designation: "Senior Consultant, Cardiology",
    departmentId: "cardiology",
    experience: 18,
    fee: 1500,
    followUpFee: 800,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.9,
    patients: 3200,
    chambers: [
      { days: ["Sat", "Mon", "Wed"], start: "17:00", end: "21:00", room: "Chamber 402, 4th floor" },
      { days: ["Tue"], start: "10:00", end: "13:00", room: "Chamber 402, 4th floor" }
    ],
    about:
      "Dr. Farhana Rahman has spent 18 years in cardiology, with a focus on hypertension, heart failure and preventive heart care. She explains every test result in plain language and builds a long-term plan rather than a one-visit prescription."
  },
  {
    id: "arup",
    name: "Dr. Arup Kumar Das",
    photo: "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, MD (Cardiology), FACC",
    designation: "Consultant, Interventional Cardiology",
    departmentId: "cardiology",
    experience: 14,
    fee: 1200,
    followUpFee: 700,
    languages: ["Bangla", "English", "Hindi"],
    gender: "male",
    rating: 4.8,
    patients: 2850,
    chambers: [
      { days: ["Sat", "Mon"], start: "18:00", end: "21:00", room: "Chamber 405, 4th floor" },
      { days: ["Thu"], start: "09:00", end: "12:00", room: "Cath lab consultation, 2nd floor" }
    ],
    about:
      "Dr. Arup Kumar Das works with patients recovering from heart attacks and those living with angina. His chamber focuses on clear angiogram explanations, medication review and realistic follow-up schedules."
  },
  {
    id: "nusrat",
    name: "Dr. Nusrat Jahan",
    photo: "https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Paediatrics)",
    designation: "Consultant, Paediatrics & Neonatology",
    departmentId: "paediatrics",
    experience: 12,
    fee: 1000,
    followUpFee: 600,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.9,
    patients: 4100,
    chambers: [
      { days: ["Sun", "Tue"], start: "16:30", end: "20:30", room: "Chamber 208, 2nd floor" },
      { days: ["Fri"], start: "09:00", end: "12:00", room: "Chamber 208, 2nd floor" }
    ],
    about:
      "Dr. Nusrat Jahan sees newborns through to teenagers, with a gentle approach that keeps children calm. She handles feeding concerns, recurring fever, asthma and growth questions, and always explains the plan to parents before they leave."
  },
  {
    id: "mahmud",
    name: "Dr. Mahmudul Hasan",
    photo: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, DCH, FCPS (Paediatrics)",
    designation: "Associate Consultant, Paediatrics",
    departmentId: "paediatrics",
    experience: 10,
    fee: 900,
    followUpFee: 500,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.7,
    patients: 2200,
    chambers: [
      { days: ["Sat", "Wed"], start: "17:00", end: "21:00", room: "Chamber 210, 2nd floor" }
    ],
    about:
      "Dr. Mahmudul Hasan focuses on childhood nutrition, allergies and school-age health. He keeps visits unhurried and gives parents a written summary of what to watch for at home."
  },
  {
    id: "tanvir",
    name: "Dr. Kazi Tanvir Islam",
    photo: "https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, MS (Orthopaedics), FRSH",
    designation: "Consultant, Orthopaedic Surgery",
    departmentId: "orthopaedics",
    experience: 16,
    fee: 1200,
    followUpFee: 700,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.8,
    patients: 2600,
    chambers: [
      { days: ["Sun", "Tue", "Thu"], start: "18:00", end: "21:00", room: "Chamber 306, 3rd floor" }
    ],
    about:
      "Dr. Kazi Tanvir Islam treats fractures, knee and shoulder injuries, and age-related joint pain. He prefers the least invasive option first and works closely with the physiotherapy team on recovery plans."
  },
  {
    id: "sharmeen",
    name: "Dr. Sharmeen Sultana",
    photo: "https://images.unsplash.com/photo-1551601651-2a8555f1a136?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Orthopaedics)",
    designation: "Consultant, Orthopaedics & Sports Injury",
    departmentId: "orthopaedics",
    experience: 11,
    fee: 1000,
    followUpFee: 600,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.8,
    patients: 1900,
    chambers: [
      { days: ["Mon", "Wed"], start: "16:00", end: "20:00", room: "Chamber 308, 3rd floor" },
      { days: ["Sat"], start: "10:00", end: "13:00", room: "Chamber 308, 3rd floor" }
    ],
    about:
      "Dr. Sharmeen Sultana works with sports injuries, back pain and post-operative rehabilitation. She uses imaging carefully and explains when rest, physiotherapy or surgery is genuinely needed."
  },
  {
    id: "rezaul",
    name: "Dr. Rezaul Karim",
    photo: "https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Neurology), MD",
    designation: "Senior Consultant, Neurology",
    departmentId: "neurology",
    experience: 20,
    fee: 1500,
    followUpFee: 900,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.9,
    patients: 3400,
    chambers: [
      { days: ["Sat", "Mon"], start: "17:00", end: "21:00", room: "Chamber 502, 5th floor" },
      { days: ["Tue"], start: "10:00", end: "13:00", room: "Chamber 502, 5th floor" }
    ],
    about:
      "Dr. Rezaul Karim has two decades of experience in stroke care, epilepsy and persistent headache. His chamber reviews scans alongside symptoms, and he avoids adding medicines without a clear reason."
  },
  {
    id: "farzana",
    name: "Dr. Farzana Akter",
    photo: "https://images.unsplash.com/photo-1591604021695-0c69b7c05981?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Neurology)",
    designation: "Consultant, Neurology",
    departmentId: "neurology",
    experience: 9,
    fee: 1000,
    followUpFee: 600,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.7,
    patients: 1500,
    chambers: [
      { days: ["Sun", "Tue"], start: "17:30", end: "20:30", room: "Chamber 504, 5th floor" }
    ],
    about:
      "Dr. Farzana Akter sees migraine, vertigo and nerve pain, with a special interest in sleep-related complaints. She spends time on triggers and daily routine before adjusting medication."
  },
  {
    id: "imran",
    name: "Dr. Imran Hossain",
    photo: "https://images.unsplash.com/photo-1607990281513-2c110a25bd8c?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, MS (Ophthalmology), FICO",
    designation: "Consultant, Eye & Cataract Surgery",
    departmentId: "ophthalmology",
    experience: 13,
    fee: 900,
    followUpFee: 500,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.8,
    patients: 2900,
    chambers: [
      { days: ["Sat", "Wed"], start: "16:00", end: "20:00", room: "Eye clinic, 1st floor" },
      { days: ["Mon"], start: "09:30", end: "12:30", room: "Eye clinic, 1st floor" }
    ],
    about:
      "Dr. Imran Hossain handles cataract assessment, glaucoma follow-up and diabetic eye screening. He explains what a prescription change will and will not fix before writing one."
  },
  {
    id: "sadia",
    name: "Dr. Sadia Afrin",
    photo: "https://images.unsplash.com/photo-1651008376811-b90baee60c1f?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, MS (ENT), FCPS",
    designation: "Consultant, ENT & Head–Neck",
    departmentId: "ent",
    experience: 8,
    fee: 800,
    followUpFee: 500,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.7,
    patients: 1400,
    chambers: [
      { days: ["Sun", "Tue"], start: "17:00", end: "20:30", room: "Chamber 112, 1st floor" },
      { days: ["Thu"], start: "10:00", end: "13:00", room: "Chamber 112, 1st floor" }
    ],
    about:
      "Dr. Sadia Afrin treats sinus problems, ear infections, tonsils and voice strain. She is careful with antibiotics and prefers a clear home-care plan where it is safe to do so."
  },
  {
    id: "anis",
    name: "Dr. Anisur Rahman",
    photo: "https://images.unsplash.com/photo-1629909613654-28e377c37b09?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Medicine), FACP",
    designation: "Professor & Senior Consultant, Internal Medicine",
    departmentId: "medicine",
    experience: 24,
    fee: 1400,
    followUpFee: 800,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.9,
    patients: 5200,
    chambers: [
      { days: ["Sat", "Mon", "Wed"], start: "18:00", end: "21:00", room: "Chamber 601, 6th floor" },
      { days: ["Sun"], start: "10:00", end: "13:00", room: "Chamber 601, 6th floor" }
    ],
    about:
      "Dr. Anisur Rahman has looked after adults with complex, overlapping conditions for over two decades. He is known for careful medicine reviews and for coordinating between departments when a problem crosses specialties."
  },
  {
    id: "tania",
    name: "Dr. Tania Sultana",
    photo: "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Medicine), MD (Endocrinology)",
    designation: "Consultant, Diabetes & Thyroid",
    departmentId: "medicine",
    experience: 10,
    fee: 1000,
    followUpFee: 600,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.8,
    patients: 2400,
    chambers: [
      { days: ["Sun", "Tue", "Thu"], start: "16:30", end: "20:30", room: "Chamber 604, 6th floor" }
    ],
    about:
      "Dr. Tania Sultana works with type 2 diabetes, thyroid disorders and hormonal concerns. Her visits include a practical look at meals, sleep and work routine, not just a new prescription."
  },
  {
    id: "rubina",
    name: "Dr. Rubina Chowdhury",
    photo: "https://images.unsplash.com/photo-1638202993928-7267aad84c31?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Gynae & Obs), MRCOG",
    designation: "Senior Consultant, Gynaecology & Obstetrics",
    departmentId: "gynaecology",
    experience: 19,
    fee: 1400,
    followUpFee: 800,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.9,
    patients: 3800,
    chambers: [
      { days: ["Sat", "Tue"], start: "17:00", end: "21:00", room: "Chamber 214, 2nd floor" },
      { days: ["Wed"], start: "10:00", end: "13:00", room: "Antenatal clinic, 2nd floor" }
    ],
    about:
      "Dr. Rubina Chowdhury supports patients through pregnancy, menstrual health and menopause. She is known for calm, detailed antenatal visits and for including the family in decisions when the patient wants that."
  },
  {
    id: "shirin",
    name: "Dr. Shirin Akter",
    photo: "https://images.unsplash.com/photo-1622902046580-2b47f47f5471?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, FCPS (Gynae & Obs)",
    designation: "Consultant, Antenatal & Fertility Care",
    departmentId: "gynaecology",
    experience: 12,
    fee: 1100,
    followUpFee: 600,
    languages: ["Bangla", "English"],
    gender: "female",
    rating: 4.8,
    patients: 2100,
    chambers: [
      { days: ["Sun", "Mon", "Thu"], start: "17:00", end: "20:30", room: "Chamber 216, 2nd floor" }
    ],
    about:
      "Dr. Shirin Akter focuses on early pregnancy care, fertility questions and PCOS. She keeps advice evidence-based and makes room for the questions patients hesitate to ask."
  },
  {
    id: "rafiq",
    name: "Dr. Rafiqul Islam",
    photo: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, DDV, FCPS (Dermatology)",
    designation: "Consultant, Skin, Hair & Nail",
    departmentId: "dermatology",
    experience: 9,
    fee: 900,
    followUpFee: 500,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.7,
    patients: 2300,
    chambers: [
      { days: ["Sat", "Wed"], start: "17:30", end: "20:30", room: "Chamber 118, 1st floor" },
      { days: ["Fri"], start: "15:00", end: "18:00", room: "Chamber 118, 1st floor" }
    ],
    about:
      "Dr. Rafiqul Islam treats acne, eczema, fungal infections and hair loss. He photographs progress with consent and prefers simple routines over long product lists."
  },
  {
    id: "mehedi",
    name: "Dr. Mehedi Hasan",
    photo: "https://images.unsplash.com/photo-1527613426441-4da17471b66d?w=700&h=800&q=80&auto=format&fit=crop",
    degrees: "MBBS, DCP, FCPS (Clinical Pathology)",
    designation: "Head of Diagnostics, Laboratory Medicine",
    departmentId: "diagnostics",
    experience: 15,
    fee: 800,
    followUpFee: 400,
    languages: ["Bangla", "English"],
    gender: "male",
    rating: 4.8,
    patients: 1800,
    chambers: [
      { days: ["Sat", "Sun", "Mon", "Tue", "Wed", "Thu"], start: "09:00", end: "14:00", room: "Report desk, ground floor" }
    ],
    about:
      "Dr. Mehedi Hasan oversees quality control across the laboratory and reviews difficult results before they are released. He is the right person to ask about preparation, timing and what a report actually means."
  }
];

const TESTS = [
  { id: "cbc", name: "Complete Blood Count (CBC)", category: "Haematology", price: 400, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. Tell the phlebotomist if you are on blood thinners.", homeCollection: true, popular: true },
  { id: "esr", name: "ESR (Erythrocyte Sedimentation Rate)", category: "Haematology", price: 150, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "hb", name: "Haemoglobin (Hb%)", category: "Haematology", price: 120, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "blood-group", name: "Blood Group & Rh Factor", category: "Haematology", price: 200, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "pt-inr", name: "PT / INR", category: "Haematology", price: 700, sampleType: "Blood", reportTime: "24 hours", preparation: "Mention blood thinner medicines (such as warfarin) to the technician.", homeCollection: true },
  { id: "fbs", name: "Fasting Blood Sugar (FBS)", category: "Biochemistry", price: 120, sampleType: "Blood", reportTime: "Same day", preparation: "Fast for 8–10 hours. Water is fine. Take regular medicine only after asking your doctor.", homeCollection: true, popular: true },
  { id: "rbs", name: "Random Blood Sugar (RBS)", category: "Biochemistry", price: 120, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "hba1c", name: "HbA1c (Average Blood Sugar)", category: "Biochemistry", price: 900, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Reflects the last 2–3 months of blood sugar.", homeCollection: true, popular: true },
  { id: "lipid", name: "Lipid Profile", category: "Biochemistry", price: 900, sampleType: "Blood", reportTime: "Same day", preparation: "Fast for 10–12 hours for the most accurate triglyceride reading. Water is allowed.", homeCollection: true, popular: true },
  { id: "creatinine", name: "Serum Creatinine", category: "Biochemistry", price: 250, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. Drink water normally.", homeCollection: true },
  { id: "urea", name: "Blood Urea", category: "Biochemistry", price: 200, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "uric", name: "Serum Uric Acid", category: "Biochemistry", price: 250, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. Avoid a heavy protein meal the night before.", homeCollection: true },
  { id: "sgpt", name: "SGPT (ALT)", category: "Biochemistry", price: 300, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. Avoid alcohol for 24 hours before the test.", homeCollection: true },
  { id: "sgot", name: "SGOT (AST)", category: "Biochemistry", price: 300, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "bilirubin", name: "Total Bilirubin", category: "Biochemistry", price: 350, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "electrolytes", name: "Serum Electrolytes", category: "Biochemistry", price: 600, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Mention diuretic medicines.", homeCollection: true },
  { id: "calcium", name: "Serum Calcium", category: "Biochemistry", price: 350, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed.", homeCollection: true },
  { id: "magnesium", name: "Serum Magnesium", category: "Biochemistry", price: 500, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "amylase", name: "Serum Amylase", category: "Biochemistry", price: 800, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Tell the technician about abdominal pain medicine.", homeCollection: true },
  { id: "lipase", name: "Serum Lipase", category: "Biochemistry", price: 900, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "tsh", name: "TSH (Thyroid Stimulating Hormone)", category: "Hormones", price: 700, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Take thyroid medicine after the sample if your doctor advises.", homeCollection: true, popular: true },
  { id: "ft4", name: "Free T4 (FT4)", category: "Hormones", price: 600, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "prolactin", name: "Serum Prolactin", category: "Hormones", price: 900, sampleType: "Blood", reportTime: "24 hours", preparation: "Sample is best taken 2–3 hours after waking, not after breast stimulation or vigorous exercise.", homeCollection: true },
  { id: "testosterone", name: "Serum Testosterone", category: "Hormones", price: 1200, sampleType: "Blood", reportTime: "48 hours", preparation: "Morning sample preferred, before 10 AM. No fasting needed.", homeCollection: true },
  { id: "beta-hcg", name: "Beta hCG (Pregnancy Test)", category: "Hormones", price: 1000, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. A morning sample is preferred.", homeCollection: true },
  { id: "psa", name: "PSA (Total)", category: "Hormones", price: 1500, sampleType: "Blood", reportTime: "48 hours", preparation: "Avoid cycling and ejaculation for 48 hours before the sample.", homeCollection: true },
  { id: "vit-d", name: "Vitamin D (25-OH)", category: "Hormones", price: 2200, sampleType: "Blood", reportTime: "3 working days", preparation: "No fasting needed. Tell the doctor about vitamin supplements.", homeCollection: true },
  { id: "vit-b12", name: "Vitamin B12", category: "Hormones", price: 1600, sampleType: "Blood", reportTime: "48 hours", preparation: "No fasting needed. Mention any B12 injections in the last month.", homeCollection: true },
  { id: "ferritin", name: "Serum Ferritin", category: "Haematology", price: 1200, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Iron supplements can affect the result — mention them.", homeCollection: true },
  { id: "iron", name: "Serum Iron & TIBC", category: "Haematology", price: 700, sampleType: "Blood", reportTime: "24 hours", preparation: "Morning sample preferred. Do not take iron tablets for 24 hours unless your doctor says otherwise.", homeCollection: true },
  { id: "crp", name: "CRP (Quantitative)", category: "Serology", price: 700, sampleType: "Blood", reportTime: "Same day", preparation: "No fasting needed. Used to check inflammation, not to diagnose a specific infection.", homeCollection: true, popular: true },
  { id: "widal", name: "Widal Test", category: "Microbiology", price: 500, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. A single Widal test is not enough to diagnose typhoid — discuss with a doctor.", homeCollection: true },
  { id: "dengue", name: "Dengue NS1 Antigen", category: "Serology", price: 800, sampleType: "Blood", reportTime: "Same day", preparation: "Best done within the first 5 days of fever. No fasting needed.", homeCollection: true, popular: true },
  { id: "hbsag", name: "HBsAg (Hepatitis B)", category: "Serology", price: 600, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "anti-hcv", name: "Anti-HCV (Hepatitis C)", category: "Serology", price: 800, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "hiv", name: "HIV 1 & 2 Screening", category: "Serology", price: 1200, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Confidential; results are released only to the patient or an authorised person.", homeCollection: false },
  { id: "vdrl", name: "VDRL / RPR", category: "Serology", price: 500, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "ra", name: "Rheumatoid Factor (RA)", category: "Serology", price: 700, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed.", homeCollection: true },
  { id: "ana", name: "ANA (Anti-Nuclear Antibody)", category: "Serology", price: 1800, sampleType: "Blood", reportTime: "3 working days", preparation: "No fasting needed. Bring any previous autoimmune reports.", homeCollection: true },
  { id: "ige", name: "Total IgE", category: "Serology", price: 1600, sampleType: "Blood", reportTime: "48 hours", preparation: "No fasting needed. Mention antihistamines if you take them.", homeCollection: true },
  { id: "urine-re", name: "Urine R/M/E", category: "Urine & Stool", price: 200, sampleType: "Urine", reportTime: "Same day", preparation: "Collect the first morning sample in the sterile cup provided. A midstream sample is best.", homeCollection: true, popular: true },
  { id: "urine-culture", name: "Urine Culture & Sensitivity", category: "Microbiology", price: 900, sampleType: "Urine", reportTime: "3 working days", preparation: "Midstream urine in a sterile container. Do not start antibiotics just for the test unless advised.", homeCollection: true },
  { id: "microalbumin", name: "Urine Microalbumin", category: "Urine & Stool", price: 700, sampleType: "Urine", reportTime: "24 hours", preparation: "Early morning sample preferred. Avoid heavy exercise the day before.", homeCollection: true },
  { id: "stool-re", name: "Stool R/M/E", category: "Urine & Stool", price: 250, sampleType: "Stool", reportTime: "Same day", preparation: "Bring a fresh sample in the container provided. Avoid antidiarrhoeal medicine for 24 hours if possible.", homeCollection: true },
  { id: "occult", name: "Faecal Occult Blood", category: "Urine & Stool", price: 400, sampleType: "Stool", reportTime: "24 hours", preparation: "Avoid red meat and iron tablets for 2 days before collection if your doctor agrees.", homeCollection: true },
  { id: "troponin", name: "Troponin I", category: "Cardiac", price: 1200, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. This is an urgent test in chest pain — go to emergency rather than waiting for home collection.", homeCollection: false },
  { id: "ckmb", name: "CK-MB", category: "Cardiac", price: 900, sampleType: "Blood", reportTime: "24 hours", preparation: "No fasting needed. Tell the technician about recent strenuous exercise.", homeCollection: true }
];

const PACKAGES = [
  {
    id: "essential",
    name: "Essential Health Check",
    testIds: ["cbc", "fbs", "lipid", "creatinine", "urine-re", "sgpt", "sgot", "tsh"],
    price: 2400,
    oldPrice: 3170,
    for: "Men & women 18–35",
    description: "A sensible yearly baseline: blood count, sugar, cholesterol, kidney, liver, thyroid and urine.",
    featured: false
  },
  {
    id: "heart-diabetes",
    name: "Heart & Diabetes Care",
    testIds: ["cbc", "hba1c", "lipid", "creatinine", "troponin", "ckmb", "electrolytes"],
    price: 3400,
    oldPrice: 5150,
    for: "Adults 40+",
    description: "For anyone living with diabetes, high blood pressure or a family history of heart disease.",
    featured: true
  },
  {
    id: "women-wellness",
    name: "Women's Wellness",
    testIds: ["cbc", "tsh", "prolactin", "ferritin", "vit-d", "urine-re", "calcium"],
    price: 4200,
    oldPrice: 5950,
    for: "Women 30+",
    description: "Tiredness, hair fall, irregular cycles and bone health — checked together, not one by one.",
    featured: false
  },
  {
    id: "senior-full",
    name: "Senior Citizen Full Body",
    testIds: ["cbc", "fbs", "hba1c", "lipid", "creatinine", "urea", "uric", "sgpt", "sgot", "electrolytes", "tsh", "urine-re", "calcium", "vit-d", "vit-b12", "ferritin"],
    price: 8900,
    oldPrice: 10470,
    for: "Men & women 60+",
    description: "A wider safety net for older adults, covering heart risk, kidney, liver, thyroid and nutrition.",
    featured: false
  },
  {
    id: "pre-marriage",
    name: "Pre-Marriage Screening",
    testIds: ["cbc", "blood-group", "hbsag", "anti-hcv", "hiv", "vdrl", "beta-hcg"],
    price: 3800,
    oldPrice: 4700,
    for: "Couples",
    description: "A respectful, confidential screening conversation before marriage, with results explained by a doctor.",
    featured: false
  }
];

/* Expose to the page scripts. */
window.DEPARTMENTS = DEPARTMENTS;
window.DOCTORS = DOCTORS;
window.TESTS = TESTS;
window.PACKAGES = PACKAGES;
