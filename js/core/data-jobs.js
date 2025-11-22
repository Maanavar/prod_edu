// js/core/data-jobs.js
// Job data + helpers (from original mockJobs and functions)

export const mockJobs = [
  {
    id: 1,
    title: "Mathematics Teacher",
    company: "ABC International School",
    location: "Coimbatore",
    type: "Full-time",
    salary: "₹35,000 - ₹45,000",
    experience: "3+ years",
    posted: "2 days ago",
    description: "We are looking for an experienced Mathematics Teacher to join our team. The ideal candidate should have a strong background in teaching mathematics to secondary school students.",
    requirements: [
      "Bachelor's degree in Mathematics or related field",
      "B.Ed. degree required",
      "Minimum 3 years of teaching experience",
      "Strong communication and classroom management skills"
    ],
    benefits: [
      "Health insurance",
      "Professional development opportunities",
      "Paid time off",
      "Retirement benefits"
    ]
  },
  {
    id: 2,
    title: "Science Teacher",
    company: "XYZ Academy",
    location: "Chennai",
    type: "Full-time",
    salary: "₹30,000 - ₹40,000",
    experience: "2+ years",
    posted: "1 week ago",
    description: "Join our science department as a Science Teacher. You will be responsible for teaching general science to middle school students.",
    requirements: [
      "Bachelor's degree in Science",
      "B.Ed. degree preferred",
      "Minimum 2 years of teaching experience",
      "Passion for science education"
    ],
    benefits: [
      "Competitive salary",
      "Health benefits",
      "Supportive work environment"
    ]
  },
  {
    id: 3,
    title: "English Teacher",
    company: "Global International School",
    location: "Madurai",
    type: "Part-time",
    salary: "₹20,000 - ₹25,000",
    experience: "1+ years",
    posted: "3 days ago",
    description: "We need an English Teacher to teach literature and language skills to high school students.",
    requirements: [
      "Master's degree in English",
      "B.Ed. degree required",
      "Excellent communication skills",
      "Experience with CBSE curriculum"
    ],
    benefits: [
      "Flexible schedule",
      "Professional growth opportunities"
    ]
  },
  {
    id: 4,
    title: "Primary School Teacher",
    company: "Bright Minds Academy",
    location: "Trichy",
    type: "Full-time",
    salary: "₹25,000 - ₹35,000",
    experience: "2+ years",
    posted: "5 days ago",
    description: "Looking for a dedicated Primary School Teacher to handle multiple subjects for grades 1-5.",
    requirements: [
      "Bachelor's degree in Education",
      "Experience teaching primary grades",
      "Creative teaching methods",
      "Classroom management skills"
    ],
    benefits: [
      "Health insurance",
      "Paid holidays",
      "Career advancement"
    ]
  },
  {
    id: 5,
    title: "Computer Science Teacher",
    company: "Future Tech School",
    location: "Salem",
    type: "Full-time",
    salary: "₹40,000 - ₹50,000",
    experience: "4+ years",
    posted: "1 day ago",
    description: "Seeking a Computer Science Teacher to develop and implement technology curriculum for secondary students.",
    requirements: [
      "Bachelor's degree in Computer Science",
      "B.Ed. degree required",
      "Experience teaching programming concepts",
      "Knowledge of modern technologies"
    ],
    benefits: [
      "Competitive salary",
      "Technology allowance",
      "Professional development"
    ]
  },
  {
    id: 6,
    title: "Physical Education Teacher",
    company: "Greenfield School",
    location: "Erode",
    type: "Full-time",
    salary: "₹22,000 - ₹30,000",
    experience: "2+ years",
    posted: "4 days ago",
    description: "We need a Physical Education Teacher to promote health, fitness, and sportsmanship among students.",
    requirements: [
      "Bachelor's degree in Physical Education",
      "Experience coaching school sports teams",
      "First aid certification preferred"
    ],
    benefits: [
      "Use of sports facilities",
      "Health benefits"
    ]
  }
];

export function hasJobs() {
  return Array.isArray(mockJobs) && mockJobs.length > 0;
}

export function getSubjectFromTitle(title) {
  const subjectMap = {
    mathematics: ['math', 'mathematics'],
    science: ['science'],
    english: ['english'],
    computer: ['computer', 'technology', 'programming'],
    physical: ['physical', 'pe', 'sports'],
    primary: ['primary', 'elementary']
  };

  const lowerTitle = title.toLowerCase();

  for (const [subject, keywords] of Object.entries(subjectMap)) {
    if (keywords.some(keyword => lowerTitle.includes(keyword))) {
      return subject;
    }
  }
  return 'other';
}

export function checkExperience(jobExperience, filter) {
  const yearsMatch = jobExperience.match(/(\d+)/);
  const jobYears = yearsMatch ? parseInt(yearsMatch[1], 10) : 0;

  switch (filter) {
    case '0-1':
      return jobYears <= 1;
    case '1-3':
      return jobYears >= 1 && jobYears <= 3;
    case '3-5':
      return jobYears >= 3 && jobYears <= 5;
    case '5+':
      return jobYears >= 5;
    default:
      return true;
  }
}

export function findJobById(id) {
  const numericId = typeof id === 'string' ? parseInt(id, 10) : id;
  return mockJobs.find(job => job.id === numericId) || null;
}
