import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { ArrowLeft, MapPin, Briefcase, Clock, DollarSign, Code, CheckCircle2, Heart } from "lucide-react";

/* -------------------- JOBS DATABASE -------------------- */
type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: string;
  exp: string;
  salary: string;
  skills: string[];
  category: string;
  about?: string;
  responsibilities?: string[];
  requiredSkills?: string[];
  preferredSkills?: string[];
  benefits?: string[];
};

const jobs: Job[] = [
  {
    id: 1,
    title: "Java Full Stack Developer",
    company: "TechCorp Solutions",
    location: "Bangalore",
    type: "Full-time",
    exp: "2 - 5 years",
    salary: "₹8.0 LPA - ₹15.0 LPA",
    skills: ["Java", "Spring Boot", "React", "MySQL"],
    category: "IT",
    about:
      "We are looking for a talented Java Full Stack Developer to join our growing team. You will work on building robust, scalable applications that serve millions of users globally. This role offers the opportunity to work with cutting-edge technologies and collaborate with a talented team of developers.",
    responsibilities: [
      "Design and develop Java backend services using Spring Boot",
      "Build responsive UI components using React and modern JavaScript",
      "Collaborate with cross-functional teams to understand requirements",
      "Optimize database queries for performance",
      "Participate in code reviews and maintain code quality standards",
      "Troubleshoot issues and provide technical support",
    ],
    requiredSkills: [
      "Strong proficiency in Java",
      "Experience with Spring Boot framework",
      "Frontend development with React",
      "Database design and SQL",
      "REST API development",
      "Version control (Git)",
    ],
    preferredSkills: [
      "Microservices architecture",
      "Docker and Kubernetes",
      "AWS or cloud services",
      "CI/CD pipelines",
      "Agile methodology",
    ],
    benefits: [
      "Competitive salary and performance bonuses",
      "Health and wellness programs",
      "Professional development opportunities",
      "Flexible working hours",
      "Remote work options",
      "Stock options",
    ],
  },
  {
    id: 2,
    title: "Python Data Engineer",
    company: "DataFlow Analytics",
    location: "Hyderabad",
    type: "Full-time",
    exp: "3 - 7 years",
    salary: "₹10.0 LPA - ₹20.0 LPA",
    skills: ["Python", "ETL", "AWS", "SQL"],
    category: "IT",
    about:
      "Join our data engineering team to build scalable data pipelines and infrastructure. You'll work with big data technologies and help drive data-driven decision making across the organization.",
    responsibilities: [
      "Design and implement ETL pipelines",
      "Optimize data processing workflows",
      "Work with cloud platforms like AWS",
      "Manage data warehouses and data lakes",
      "Monitor and troubleshoot data pipelines",
      "Collaborate with data scientists and analysts",
    ],
    requiredSkills: ["Python", "SQL", "ETL tools", "AWS services", "Data modeling"],
    preferredSkills: ["Spark", "Hadoop", "Kafka", "Apache Airflow", "Data visualization"],
    benefits: [
      "Competitive salary",
      "Health insurance",
      "Career development",
      "Learning allowance",
      "Team outings",
    ],
  },
  {
    id: 3,
    title: "Frontend Developer",
    company: "PixelCraft",
    location: "Pune",
    type: "Full-time",
    exp: "1 - 3 years",
    salary: "₹6.0 LPA - ₹12.0 LPA",
    skills: ["React", "Tailwind", "JavaScript"],
    category: "IT",
    about:
      "Create beautiful and functional user interfaces for our web applications. Work with modern frontend technologies and collaborate with designers to deliver exceptional user experiences.",
    responsibilities: [
      "Develop responsive web applications using React",
      "Implement UI designs from Figma mockups",
      "Optimize components for performance",
      "Ensure cross-browser compatibility",
      "Write clean, maintainable code",
      "Conduct code reviews",
    ],
    requiredSkills: ["HTML/CSS", "JavaScript", "React", "Responsive design", "Git"],
    preferredSkills: ["TypeScript", "Next.js", "UI/UX fundamentals", "Testing libraries"],
    benefits: [
      "Flexible work timings",
      "Modern development tools",
      "Learning opportunities",
      "Mentorship programs",
      "Casual dress code",
    ],
  },
  {
    id: 4,
    title: "Backend Node.js Developer",
    company: "CloudBridge",
    location: "Chennai",
    type: "Full-time",
    exp: "2 - 4 years",
    salary: "₹7.0 LPA - ₹14.0 LPA",
    skills: ["Node.js", "MongoDB", "Express"],
    category: "IT",
    about:
      "Build powerful backend services using Node.js. Work on microservices, APIs, and scalable systems that power our platform.",
    responsibilities: [
      "Develop Node.js APIs using Express",
      "Design database schemas with MongoDB",
      "Implement authentication and authorization",
      "Write unit and integration tests",
      "Deploy applications to cloud platforms",
      "Monitor application performance",
    ],
    requiredSkills: ["Node.js", "Express", "MongoDB", "REST APIs", "JavaScript"],
    preferredSkills: ["TypeScript", "Docker", "GraphQL", "Redis", "Message queues"],
    benefits: [
      "Competitive compensation",
      "Health benefits",
      "Work-life balance",
      "Learning budget",
      "Laptop upgrade",
    ],
  },
  {
    id: 5,
    title: "DevOps Engineer",
    company: "InfraTech",
    location: "Noida",
    type: "Full-time",
    exp: "4 - 8 years",
    salary: "₹12.0 LPA - ₹25.0 LPA",
    skills: ["Docker", "Kubernetes", "AWS"],
    category: "IT",
    about:
      "Lead infrastructure and deployment initiatives. Work with containerization, orchestration, and cloud technologies to ensure reliable and scalable systems.",
    responsibilities: [
      "Design and manage Kubernetes clusters",
      "Implement CI/CD pipelines",
      "Manage cloud infrastructure on AWS",
      "Monitor system performance and security",
      "Automate deployment processes",
      "Troubleshoot infrastructure issues",
    ],
    requiredSkills: ["Docker", "Kubernetes", "AWS", "Linux", "CI/CD tools", "Networking"],
    preferredSkills: ["Terraform", "Ansible", "Python scripting", "Prometheus", "ELK stack"],
    benefits: [
      "Highest salary range",
      "Stock options",
      "Health and wellness",
      "Conference attendance",
      "Relocation assistance",
    ],
  },
  {
    id: 6,
    title: "HR Recruiter",
    company: "PeopleFirst HR",
    location: "Chennai",
    type: "Full-time",
    exp: "1 - 3 years",
    salary: "₹3.5 LPA - ₹6.0 LPA",
    skills: ["Hiring", "Screening", "Onboarding"],
    category: "HR",
    about:
      "Help us build amazing teams by identifying and recruiting top talent. Work directly with hiring managers to find the perfect candidates.",
    responsibilities: [
      "Source and screen candidates",
      "Conduct initial interviews",
      "Coordinate with hiring managers",
      "Manage job postings",
      "Conduct reference checks",
      "Onboard new employees",
    ],
    requiredSkills: ["Recruiting", "Communication", "ATS knowledge", "Negotiation"],
    preferredSkills: ["LinkedIn expertise", "HRIS systems", "Sourcing strategies"],
    benefits: ["Salary", "Health insurance", "Training", "Team environment"],
  },
  {
    id: 7,
    title: "HR Generalist",
    company: "WorkCulture Pvt Ltd",
    location: "Bangalore",
    type: "Full-time",
    exp: "2 - 5 years",
    salary: "₹4.5 LPA - ₹8.0 LPA",
    skills: ["Payroll", "Policies", "Compliance"],
    category: "HR",
    about:
      "Manage end-to-end HR functions including recruitment, payroll, benefits, and employee relations. Be a strategic partner for the organization.",
    responsibilities: [
      "Handle recruitment and selection",
      "Manage payroll and benefits",
      "Ensure compliance with labor laws",
      "Develop HR policies",
      "Manage employee relations",
      "Conduct training and development",
    ],
    requiredSkills: ["HR operations", "Payroll management", "Labor law knowledge", "Employee engagement"],
    preferredSkills: ["HRIS", "Performance management", "Compensation analysis"],
    benefits: ["Competitive salary", "Health benefits", "Growth opportunities", "Flexible hours"],
  },
  {
    id: 8,
    title: "Digital Marketing Executive",
    company: "BrandBoost",
    location: "Mumbai",
    type: "Full-time",
    exp: "1 - 3 years",
    salary: "₹4.0 LPA - ₹7.0 LPA",
    skills: ["SEO", "Google Ads", "Analytics"],
    category: "Marketing",
    about:
      "Drive digital marketing initiatives and campaigns. Work with tools and strategies to increase brand visibility and customer acquisition.",
    responsibilities: [
      "Create and manage SEM campaigns",
      "Optimize Google Ads for conversions",
      "Conduct keyword research and SEO optimization",
      "Analyze marketing data and metrics",
      "Create content marketing plans",
      "Manage social media presence",
    ],
    requiredSkills: ["Google Ads", "Analytics", "SEO basics", "Content creation"],
    preferredSkills: ["Facebook Ads", "Email marketing", "Data analysis", "CMS knowledge"],
    benefits: ["Creative environment", "Learning opportunities", "Casual workplace", "Growth"],
  },
  {
    id: 9,
    title: "UI/UX Designer",
    company: "DesignStudio",
    location: "Bangalore",
    type: "Full-time",
    exp: "2 - 5 years",
    salary: "₹6.0 LPA - ₹12.0 LPA",
    skills: ["Figma", "Wireframes"],
    category: "Design",
    about:
      "Design beautiful and intuitive user interfaces. Collaborate with product managers and developers to create exceptional user experiences.",
    responsibilities: [
      "Create wireframes and prototypes",
      "Design user interfaces using Figma",
      "Conduct user research and testing",
      "Develop design systems",
      "Iterate based on feedback",
      "Ensure design consistency",
    ],
    requiredSkills: ["Figma", "UI/UX principles", "Wireframing", "Prototyping"],
    preferredSkills: ["User research", "Interaction design", "Animation", "Design systems"],
    benefits: ["Creative tools", "Design freedom", "Collaboration", "Portfolio building"],
  },
  {
    id: 10,
    title: "Staff Nurse",
    company: "Apollo Hospital",
    location: "Hyderabad",
    type: "Full-time",
    exp: "1 - 4 years",
    salary: "₹3.0 LPA - ₹5.5 LPA",
    skills: ["Patient Care", "Ward Management"],
    category: "Nursing",
    about:
      "Provide compassionate care to patients. Work in a modern hospital setting with a dedicated team of healthcare professionals.",
    responsibilities: [
      "Provide direct patient care",
      "Monitor vital signs",
      "Administer medications",
      "Maintain patient records",
      "Collaborate with medical team",
      "Support emergency procedures",
    ],
    requiredSkills: ["Nursing knowledge", "Patient care", "Communication", "Empathy"],
    preferredSkills: ["Critical care", "ICU experience", "Multilingual"],
    benefits: ["Competitive salary", "Health insurance", "Night shift allowance", "Training"],
  },
];

/* -------------------- PAGE COMPONENT -------------------- */
export default function JobDetailPage() {
  const { jobId } = useParams<{ jobId: string }>();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [liked, setLiked] = useState(false);

  const job = useMemo(() => {
    return jobs.find((j) => j.id === Number(jobId));
  }, [jobId]);

  if (!job) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Job Not Found</h1>
            <p className="text-gray-600 mb-8">The job you're looking for doesn't exist.</p>
            <button
              onClick={() => navigate("/jobs")}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              Back to Jobs
            </button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <main className="flex-1 px-6 py-12">
        <div className="container max-w-6xl mx-auto">
          {/* Back Button */}
          <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            onClick={() => navigate("/jobs")}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium mb-8 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Jobs
          </motion.button>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-2 space-y-8"
            >
              {/* Header */}
              <div className="bg-white rounded-2xl shadow-lg p-8">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h1 className="text-4xl font-bold text-gray-900 mb-2 font-heading">
                      {job.title}
                    </h1>
                    <p className="text-xl text-blue-600 font-semibold mb-4">{job.company}</p>

                    {/* Job Info */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      <div className="flex items-center gap-2 text-gray-600">
                        <MapPin className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium">{job.location}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Briefcase className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium">{job.type}</span>
                      </div>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="w-5 h-5 text-blue-600" />
                        <span className="text-sm font-medium">{job.exp}</span>
                      </div>
                      <div className="flex items-center gap-2 text-green-600 font-bold">
                        <DollarSign className="w-5 h-5" />
                        <span className="text-sm">{job.salary}</span>
                      </div>
                    </div>
                  </div>

                  {/* Like Button */}
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setLiked(!liked)}
                    className={`p-3 rounded-full transition-all ${
                      liked
                        ? "bg-red-100 text-red-600"
                        : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${liked ? "fill-current" : ""}`} />
                  </motion.button>
                </div>
              </div>

              {/* About the Role */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl shadow-lg p-8"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-4 font-heading">
                  About the Role
                </h2>
                <p className="text-gray-600 leading-relaxed">{job.about}</p>
              </motion.div>

              {/* Key Responsibilities */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl shadow-lg p-8"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6 font-heading">
                  Key Responsibilities
                </h2>
                <div className="space-y-3">
                  {job.responsibilities?.map((responsibility, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, x: -20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-start gap-3"
                    >
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600">{responsibility}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Required Skills */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl shadow-lg p-8"
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-6 font-heading">
                  Required Skills
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {job.requiredSkills?.map((skill, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.05 }}
                      className="flex items-start gap-3"
                    >
                      <Code className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <span className="text-gray-600">{skill}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              {/* Preferred Skills */}
              {job.preferredSkills && job.preferredSkills.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-2xl shadow-lg p-8"
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 font-heading">
                    Preferred Skills
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {job.preferredSkills.map((skill, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, scale: 0.9 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-start gap-3"
                      >
                        <Code className="w-5 h-5 text-purple-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{skill}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}

              {/* Benefits & Perks */}
              {job.benefits && job.benefits.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="bg-white rounded-2xl shadow-lg p-8"
                >
                  <h2 className="text-2xl font-bold text-gray-900 mb-6 font-heading">
                    Benefits & Perks
                  </h2>
                  <div className="space-y-3">
                    {job.benefits.map((benefit, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.05 }}
                        className="flex items-start gap-3"
                      >
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
                        <span className="text-gray-600">{benefit}</span>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>

            {/* Sidebar - Apply Section */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-2xl shadow-lg p-8 sticky top-20">
                <h3 className="text-xl font-bold text-gray-900 mb-6 font-heading">
                  Ready to Apply?
                </h3>

                {/* Summary Box */}
                <div className="bg-blue-50 rounded-xl p-6 mb-6 border border-blue-200">
                  <p className="text-sm text-gray-600 mb-4">This position is perfect for professionals with experience in:</p>
                  <div className="flex flex-wrap gap-2">
                    {job.skills.map((skill) => (
                      <span
                        key={skill}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Apply Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={loading}
                  onClick={() => {
                    // Check if user is logged in using AuthContext
                    if (!user) {
                      // Redirect to auth with job title so they can come back after login
                      navigate(`/auth?redirectTo=/job-apply&role=${encodeURIComponent(job.title)}`);
                    } else {
                      navigate(`/job-apply?role=${encodeURIComponent(job.title)}`);
                    }
                  }}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-800 text-white font-bold py-4 rounded-xl hover:shadow-xl transition-all duration-300 mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? "Loading..." : "Apply Now"}
                </motion.button>

                {/* Info */}
                <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
                  <p className="font-semibold text-gray-900 mb-2">Application Timeline:</p>
                  <ul className="space-y-1 text-xs">
                    <li>• Initial review: 3-5 business days</li>
                    <li>• Technical screening: Phone call/Email</li>
                    <li>• Interview rounds: Multiple stages</li>
                    <li>• Final offer: Within 2 weeks</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
