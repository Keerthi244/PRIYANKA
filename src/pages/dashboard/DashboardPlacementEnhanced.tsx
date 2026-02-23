import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Briefcase, 
  MapPin, 
  DollarSign,
  Search,
  Loader2,
  Building2,
  Clock,
  CheckCircle,
  Send,
  Bell,
  Calendar,
  Star,
  Filter,
  AlertCircle,
  Mail,
  Eye
} from 'lucide-react';

/* -------------------- TYPES -------------------- */
interface Job {
  id: number | string;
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
}

interface LocalApplication {
  id: number;
  fullName: string;
  email: string;
  mobileNumber: string;
  qualification: string;
  appliedJobRole: string;
  applicationDate: string;
  status: 'Applied' | 'Shortlisted' | 'Rejected' | 'Accepted' | 'Interview' | 'Pending';
  coverMessage: string;
}

interface StudentProfile {
  name: string;
  email: string;
  skills: string[];
  experience: string;
  qualification: string;
}

interface SkillMatch {
  jobId: number | string;
  matchScore: number;
  matchedSkills: string[];
  missingSkills: string[];
  job: Job;
}

interface EmailNotification {
  id: string;
  studentEmail: string;
  jobTitle: string;
  matchScore: number;
  sentAt: string;
  read: boolean;
  interviewLink: string;
}

/* -------------------- JOBS DATABASE FROM jobs.tsx -------------------- */
const allJobs: Job[] = [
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
  },
  {
    id: 8,
    title: "Talent Acquisition Specialist",
    company: "HireSmart",
    location: "Hyderabad",
    type: "Full-time",
    exp: "3 - 6 years",
    salary: "₹5.0 LPA - ₹9.5 LPA",
    skills: ["Sourcing", "LinkedIn Hiring"],
    category: "HR",
  },
  {
    id: 9,
    title: "HR Coordinator",
    company: "NextGen Corp",
    location: "Pune",
    type: "Full-time",
    exp: "0 - 2 years",
    salary: "₹2.5 LPA - ₹4.0 LPA",
    skills: ["Documentation", "Employee Support"],
    category: "HR",
  },
  {
    id: 10,
    title: "HR Manager",
    company: "Elite Enterprises",
    location: "Delhi",
    type: "Full-time",
    exp: "6 - 10 years",
    salary: "₹10.0 LPA - ₹18.0 LPA",
    skills: ["Leadership", "Strategy", "Compliance"],
    category: "HR",
  },
  {
    id: 11,
    title: "Digital Marketing Executive",
    company: "BrandBoost",
    location: "Mumbai",
    type: "Full-time",
    exp: "1 - 3 years",
    salary: "₹4.0 LPA - ₹7.0 LPA",
    skills: ["SEO", "Google Ads", "Analytics"],
    category: "Marketing",
  },
  {
    id: 12,
    title: "Social Media Manager",
    company: "TrendHive",
    location: "Remote",
    type: "Full-time",
    exp: "2 - 4 years",
    salary: "₹5.0 LPA - ₹9.0 LPA",
    skills: ["Instagram", "Content Strategy"],
    category: "Marketing",
  },
  {
    id: 13,
    title: "UI/UX Designer",
    company: "DesignStudio",
    location: "Bangalore",
    type: "Full-time",
    exp: "2 - 5 years",
    salary: "₹6.0 LPA - ₹12.0 LPA",
    skills: ["Figma", "Wireframes"],
    category: "Design",
  },
  {
    id: 14,
    title: "Graphic Designer",
    company: "CreativeEdge",
    location: "Mumbai",
    type: "Full-time",
    exp: "1 - 4 years",
    salary: "₹4.0 LPA - ₹8.0 LPA",
    skills: ["Photoshop", "Illustrator"],
    category: "Design",
  },
  {
    id: 15,
    title: "Staff Nurse",
    company: "Apollo Hospital",
    location: "Hyderabad",
    type: "Full-time",
    exp: "1 - 4 years",
    salary: "₹3.0 LPA - ₹5.5 LPA",
    skills: ["Patient Care", "Ward Management"],
    category: "Nursing",
  },
];

/* -------------------- SKILL MATCHING ALGORITHM -------------------- */
function calculateSkillMatch(studentSkills: string[], jobRequiredSkills: string[]): SkillMatch | null {
  if (jobRequiredSkills.length === 0) return null;

  const matchedSkills = studentSkills.filter(skill =>
    jobRequiredSkills.some(js => js.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(js.toLowerCase()))
  );

  const missingSkills = jobRequiredSkills.filter(skill =>
    !studentSkills.some(ss => ss.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(ss.toLowerCase()))
  );

  const matchScore = Math.round((matchedSkills.length / jobRequiredSkills.length) * 100);

  return matchScore > 0 ? {
    jobId: matchedSkills.length > 0 ? Math.random() : 0,
    matchScore,
    matchedSkills,
    missingSkills,
    job: {} as Job,
  } : null;
}

/* -------------------- MAIN COMPONENT -------------------- */
const DashboardPlacementEnhanced = () => {
  const navigate = useNavigate();
  const { user, profile } = useAuth();
  const { toast } = useToast();

  const [jobs, setJobs] = useState<Job[]>([]);
  const [localApplications, setLocalApplications] = useState<LocalApplication[]>([]);
  const [skillMatches, setSkillMatches] = useState<SkillMatch[]>([]);
  const [emailNotifications, setEmailNotifications] = useState<EmailNotification[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [applying, setApplying] = useState<string | number | null>(null);

  // Initialize jobs and fetch local data
  useEffect(() => {
    // Load all jobs from database
    setJobs(allJobs);

    // Fetch local applications
    fetchLocalApplications();

    // Load student profile
    loadStudentProfile();

    // Load email notifications
    loadEmailNotifications();

    // Listen for localStorage updates
    const handleStorageChange = () => {
      fetchLocalApplications();
      recalculateMatches();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('localStorageUpdated', handleStorageChange);

    setLoading(false);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('localStorageUpdated', handleStorageChange);
    };
  }, []);

  // Recalculate matches whenever student profile or jobs change
  useEffect(() => {
    if (studentProfile?.skills && jobs.length > 0) {
      recalculateMatches();
    }
  }, [studentProfile, jobs]);

  const fetchLocalApplications = () => {
    try {
      const stored = localStorage.getItem('jobApplications');
      if (stored) {
        const applications = JSON.parse(stored);
        setLocalApplications(applications);
        console.log('Loaded applications:', applications);
      }
    } catch (error) {
      console.error('Error fetching local applications:', error);
    }
  };

  const loadStudentProfile = () => {
    try {
      const storedProfile = localStorage.getItem('studentProfile');
      if (storedProfile) {
        setStudentProfile(JSON.parse(storedProfile));
      } else {
        // Default profile for testing
        const defaultProfile: StudentProfile = {
          name: 'John Doe',
          email: user?.email || 'student@example.com',
          skills: ['React', 'Java', 'JavaScript', 'MySQL'],
          experience: '2-3 years',
          qualification: 'Bachelor of Technology',
        };
        setStudentProfile(defaultProfile);
        localStorage.setItem('studentProfile', JSON.stringify(defaultProfile));
      }
    } catch (error) {
      console.error('Error loading student profile:', error);
    }
  };

  const loadEmailNotifications = () => {
    try {
      const storedNotifications = localStorage.getItem('emailNotifications');
      if (storedNotifications) {
        setEmailNotifications(JSON.parse(storedNotifications));
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const recalculateMatches = () => {
    if (!studentProfile?.skills || jobs.length === 0) return;

    const matches: SkillMatch[] = [];

    jobs.forEach(job => {
      const requiredSkills = job.requiredSkills || job.skills;
      const matchScore = calculateSkillMatchScore(studentProfile.skills, requiredSkills);

      if (matchScore > 40) { // Only show if 40%+ match
        matches.push({
          jobId: job.id,
          matchScore,
          matchedSkills: getMatchedSkills(studentProfile.skills, requiredSkills),
          missingSkills: getMissingSkills(studentProfile.skills, requiredSkills),
          job,
        });
      }
    });

    // Sort by match score
    matches.sort((a, b) => b.matchScore - a.matchScore);

    setSkillMatches(matches);

    // Trigger email notifications for new matches
    matches.forEach(match => {
      sendMatchNotification(match);
    });
  };

  const calculateSkillMatchScore = (studentSkills: string[], jobSkills: string[]): number => {
    if (jobSkills.length === 0) return 0;

    const matchedCount = studentSkills.filter(skill =>
      jobSkills.some(js => js.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(js.toLowerCase()))
    ).length;

    return Math.round((matchedCount / jobSkills.length) * 100);
  };

  const getMatchedSkills = (studentSkills: string[], jobSkills: string[]): string[] => {
    return studentSkills.filter(skill =>
      jobSkills.some(js => js.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(js.toLowerCase()))
    );
  };

  const getMissingSkills = (studentSkills: string[], jobSkills: string[]): string[] => {
    return jobSkills.filter(skill =>
      !studentSkills.some(ss => ss.toLowerCase().includes(skill.toLowerCase()) || skill.toLowerCase().includes(ss.toLowerCase()))
    );
  };

  const sendMatchNotification = (match: SkillMatch) => {
    if (!studentProfile) return;

    // Check if notification already sent
    const alreadySent = emailNotifications.some(n => n.jobTitle === match.job.title);
    if (alreadySent) return;

    const notification: EmailNotification = {
      id: `notif_${Date.now()}_${match.jobId}`,
      studentEmail: studentProfile.email,
      jobTitle: match.job.title,
      matchScore: match.matchScore,
      sentAt: new Date().toISOString(),
      read: false,
      interviewLink: `/dashboard/interview-jobs?jobId=${match.jobId}&jobTitle=${encodeURIComponent(match.job.title)}`,
    };

    // Save notification
    const updatedNotifications = [...emailNotifications, notification];
    localStorage.setItem('emailNotifications', JSON.stringify(updatedNotifications));
    setEmailNotifications(updatedNotifications);

    // Show toast notification
    toast({
      title: 'Profile Match Found!',
      description: `Your profile matches ${match.job.title} at ${match.job.company} (${match.matchScore}% match)`,
    });

    // Simulate email send (in real app, this would call backend API)
    console.log('Email notification sent to:', studentProfile.email, notification);
  };

  const handleApply = async (jobId: number | string) => {
    setApplying(jobId);
    try {
      const job = jobs.find(j => j.id === jobId);
      if (!job) return;

      // Simulate application
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const newApplication: LocalApplication = {
        id: Date.now(),
        fullName: studentProfile?.name || 'Student',
        email: studentProfile?.email || '',
        mobileNumber: '1234567890',
        qualification: studentProfile?.qualification || 'Bachelor',
        appliedJobRole: job.title,
        applicationDate: new Date().toISOString().split('T')[0],
        status: 'Applied',
        coverMessage: '',
      };

      const applications = [...localApplications, newApplication];
      localStorage.setItem('jobApplications', JSON.stringify(applications));
      setLocalApplications(applications);

      toast({
        title: 'Application Submitted',
        description: `You have successfully applied for ${job.title}`,
      });

      window.dispatchEvent(new Event('localStorageUpdated'));
    } catch (error) {
      console.error('Error applying:', error);
      toast({
        title: 'Application Failed',
        description: 'Failed to submit application. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setApplying(null);
    }
  };

  const getApplicationStatus = (jobId: number | string) => {
    return localApplications.find(a => a.appliedJobRole === jobs.find(j => j.id === jobId)?.title);
  };

  const categories = ['All', ...Array.from(new Set(jobs.map(j => j.category)))];

  const filteredJobs = jobs.filter(job =>
    (selectedCategory === 'All' || job.category === selectedCategory) &&
    (job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.location.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-heading font-bold">Placement Portal</h2>
        <p className="text-muted-foreground">Find and apply for jobs matching your skills</p>
      </div>

      {/* Email Notifications Alert */}
      {emailNotifications.filter(n => !n.read).length > 0 && (
        <Card className="shadow-card border-blue-200 bg-blue-50">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <Mail className="h-6 w-6 text-blue-600 mt-1" />
              <div className="flex-1">
                <h3 className="font-semibold text-blue-900">New Email Notifications!</h3>
                <p className="text-sm text-blue-800 mt-1">
                  You have {emailNotifications.filter(n => !n.read).length} new profile match notification(s)
                </p>
                <div className="mt-3 space-y-2">
                  {emailNotifications.filter(n => !n.read).map(notif => (
                    <div key={notif.id} className="flex items-center justify-between bg-white p-2 rounded">
                      <span className="text-sm text-gray-700">{notif.jobTitle} ({notif.matchScore}% match)</span>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => window.location.href = notif.interviewLink}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        View Interview
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-primary/10">
                <Briefcase className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Available Jobs</p>
                <p className="text-2xl font-bold">{jobs.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-100">
                <Send className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">My Applications</p>
                <p className="text-2xl font-bold">{localApplications.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-100">
                <Star className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Profile Matches</p>
                <p className="text-2xl font-bold">{skillMatches.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-100">
                <Mail className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Notifications</p>
                <p className="text-2xl font-bold">{emailNotifications.filter(n => !n.read).length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filter */}
      <Card className="shadow-card">
        <CardContent className="pt-6">
          <div className="space-y-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search jobs, companies, or locations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Badge
                  key={category}
                  variant={selectedCategory === category ? 'default' : 'outline'}
                  className="cursor-pointer"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Badge>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Tabs */}
      <Tabs defaultValue="all-jobs">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all-jobs">All Jobs ({filteredJobs.length})</TabsTrigger>
          <TabsTrigger value="applications">My Applications ({localApplications.length})</TabsTrigger>
          <TabsTrigger value="matches">Profile Matches ({skillMatches.length})</TabsTrigger>
          <TabsTrigger value="notifications">Notifications ({emailNotifications.filter(n => !n.read).length})</TabsTrigger>
        </TabsList>

        {/* All Jobs Tab */}
        <TabsContent value="all-jobs" className="mt-4">
          <div className="space-y-4">
            {filteredJobs.length === 0 ? (
              <Card className="shadow-card">
                <CardContent className="py-16 text-center">
                  <Briefcase className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                  <h3 className="text-lg font-semibold mb-2">No Jobs Found</h3>
                  <p className="text-muted-foreground">Try adjusting your filters or search query</p>
                </CardContent>
              </Card>
            ) : (
              filteredJobs.map(job => {
                const application = getApplicationStatus(job.id);
                const match = skillMatches.find(m => m.jobId === job.id);
                return (
                  <Card key={job.id} className="shadow-card hover:shadow-card-hover transition-shadow">
                    <CardContent className="pt-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-start gap-3 mb-2">
                            <h3 className="font-semibold text-lg">{job.title}</h3>
                            {match && (
                              <Badge className="bg-green-100 text-green-800 whitespace-nowrap">
                                <Star className="h-3 w-3 mr-1" />
                                {match.matchScore}% Match
                              </Badge>
                            )}
                          </div>
                          <p className="text-muted-foreground mb-3">
                            {job.company} • {job.category}
                          </p>

                          <div className="flex flex-wrap gap-2 mb-4">
                            <Badge variant="outline" className="text-xs">
                              <MapPin className="h-3 w-3 mr-1" />
                              {job.location}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <Clock className="h-3 w-3 mr-1" />
                              {job.exp}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              <DollarSign className="h-3 w-3 mr-1" />
                              {job.salary}
                            </Badge>
                          </div>

                          {/* Skills */}
                          <div className="flex flex-wrap gap-1">
                            {job.skills.map(skill => (
                              <Badge key={skill} variant="secondary" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          {application ? (
                            <Badge className="bg-blue-100 text-blue-800 whitespace-nowrap justify-center">
                              <CheckCircle className="h-3 w-3 mr-1" />
                              {application.status}
                            </Badge>
                          ) : (
                            <Button
                              onClick={() => handleApply(job.id)}
                              disabled={applying === job.id}
                              className="whitespace-nowrap"
                            >
                              {applying === job.id ? (
                                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                              ) : (
                                <Send className="h-4 w-4 mr-2" />
                              )}
                              Apply Now
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        {/* My Applications Tab */}
        <TabsContent value="applications" className="mt-4">
          {localApplications.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <Send className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Applications Yet</h3>
                <p className="text-muted-foreground">Start applying to jobs to track them here</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {localApplications.map(application => (
                <Card key={application.id} className="shadow-card">
                  <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{application.appliedJobRole}</h3>
                        <p className="text-sm text-muted-foreground">
                          Applied by {application.fullName} on {application.applicationDate}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <Badge variant="outline" className="text-xs">
                            {application.email}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {application.mobileNumber}
                          </Badge>
                        </div>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800 whitespace-nowrap">
                        <Clock className="h-3 w-3 mr-1" />
                        {application.status}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Profile Matches Tab */}
        <TabsContent value="matches" className="mt-4">
          {skillMatches.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <Star className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Matches Yet</h3>
                <p className="text-muted-foreground mb-4">
                  Update your profile with skills to get matched with relevant jobs
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {skillMatches.map(match => (
                <Card key={match.jobId} className="shadow-card border-green-200 bg-green-50/30">
                  <CardContent className="pt-6">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{match.job.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {match.job.company} • {match.job.location}
                          </p>
                        </div>
                        <Badge className="bg-green-600 text-white whitespace-nowrap">
                          {match.matchScore}% Match
                        </Badge>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4">
                        <div>
                          <p className="text-xs font-semibold text-green-700 mb-2">Matched Skills</p>
                          <div className="flex flex-wrap gap-1">
                            {match.matchedSkills.map(skill => (
                              <Badge key={skill} className="bg-green-100 text-green-800 text-xs">
                                {skill}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-orange-700 mb-2">Skills to Learn</p>
                          <div className="flex flex-wrap gap-1">
                            {match.missingSkills.slice(0, 3).map(skill => (
                              <Badge key={skill} variant="outline" className="text-xs">
                                {skill}
                              </Badge>
                            ))}
                            {match.missingSkills.length > 3 && (
                              <Badge variant="outline" className="text-xs">
                                +{match.missingSkills.length - 3} more
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>

                      <Button
                        onClick={() => handleApply(match.jobId)}
                        className="w-full"
                      >
                        <Send className="h-4 w-4 mr-2" />
                        Apply Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Notifications Tab */}
        <TabsContent value="notifications" className="mt-4">
          {emailNotifications.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <Mail className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Notifications Yet</h3>
                <p className="text-muted-foreground">You'll receive notifications when your profile matches a job</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {emailNotifications.map(notif => (
                <Card key={notif.id} className={notif.read ? 'shadow-card opacity-75' : 'shadow-card border-blue-200 bg-blue-50/30'}>
                  <CardContent className="pt-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold">{notif.jobTitle}</h3>
                        <p className="text-sm text-muted-foreground">
                          {notif.matchScore}% match • Sent {new Date(notif.sentAt).toLocaleDateString()}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Email sent to: {notif.studentEmail}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => window.location.href = notif.interviewLink}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        Interview Tab
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardPlacementEnhanced;
