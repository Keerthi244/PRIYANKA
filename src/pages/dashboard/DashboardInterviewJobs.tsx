import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Briefcase,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  Download,
  Video,
  FileText,
  MapPin,
  DollarSign,
  Mail,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface InterviewSchedule {
  id: string;
  jobTitle: string;
  company: string;
  interviewType: 'Technical' | 'HR' | 'Group Discussion' | 'Final Round';
  scheduledDate: string;
  scheduledTime: string;
  location: string;
  meetingLink: string;
  instructions: string[];
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  result?: string;
}

interface InterviewResource {
  id: string;
  title: string;
  description: string;
  type: 'Video' | 'Document' | 'Quiz';
  url: string;
  duration: string;
}

const DashboardInterviewJobs = () => {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const jobId = searchParams.get('jobId');
  const jobTitle = searchParams.get('jobTitle');
  const applicationId = searchParams.get('applicationId');
  const source = searchParams.get('source'); // 'email' if coming from email link
  const studentEmail = searchParams.get('email');

  const [interviews, setInterviews] = useState<InterviewSchedule[]>([]);
  const [resources, setResources] = useState<InterviewResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [isFromEmail, setIsFromEmail] = useState(source === 'email');

  useEffect(() => {
    loadInterviewData();
  }, [jobId, jobTitle]);

  const loadInterviewData = () => {
    // Load interview schedules
    const storedInterviews = localStorage.getItem('interviewSchedules');
    if (storedInterviews) {
      setInterviews(JSON.parse(storedInterviews));
    } else {
      // Initialize with sample data if job was passed via email link
      const defaultInterviews: InterviewSchedule[] = [];
      if (jobTitle) {
        defaultInterviews.push({
          id: `interview_${Date.now()}`,
          jobTitle: decodeURIComponent(jobTitle),
          company: 'TechCorp Solutions',
          interviewType: 'Technical',
          scheduledDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
          scheduledTime: '10:00 AM',
          location: 'Bangalore',
          meetingLink: 'https://meet.google.com/abc-defg-hij',
          instructions: [
            'Arrive 10 minutes before the scheduled time',
            'Ensure your camera and microphone are working',
            'Use a quiet, well-lit location',
            'Have your resume ready to discuss',
            'Be prepared to discuss your projects and experience',
          ],
          status: 'Scheduled',
        });
      }
      setInterviews(defaultInterviews);
      if (defaultInterviews.length > 0) {
        localStorage.setItem('interviewSchedules', JSON.stringify(defaultInterviews));
      }
    }

    // Load interview resources
    const storedResources = localStorage.getItem('interviewResources');
    if (storedResources) {
      setResources(JSON.parse(storedResources));
    } else {
      // Initialize with sample resources
      const defaultResources: InterviewResource[] = [
        {
          id: 'res_1',
          title: 'Technical Interview Preparation Guide',
          description: 'Complete guide to preparing for technical interviews including DSA, system design, and coding questions',
          type: 'Document',
          url: '#',
          duration: '30 min read',
        },
        {
          id: 'res_2',
          title: 'Java Interview Questions - Top 50',
          description: 'Most commonly asked Java interview questions with detailed answers',
          type: 'Document',
          url: '#',
          duration: '20 min read',
        },
        {
          id: 'res_3',
          title: 'How to Answer Behavioral Questions',
          description: 'Learn how to answer common HR and behavioral interview questions using STAR method',
          type: 'Video',
          url: '#',
          duration: '15 min video',
        },
        {
          id: 'res_4',
          title: 'System Design Basics',
          description: 'Introduction to system design concepts and best practices',
          type: 'Video',
          url: '#',
          duration: '45 min video',
        },
        {
          id: 'res_5',
          title: 'Mock Interview Quiz',
          description: 'Test your knowledge with our comprehensive interview preparation quiz',
          type: 'Quiz',
          url: '#',
          duration: '30 questions',
        },
      ];
      setResources(defaultResources);
      localStorage.setItem('interviewResources', JSON.stringify(defaultResources));
    }

    setLoading(false);
  };

  const upcomingInterviews = interviews.filter(i => i.status === 'Scheduled');
  const completedInterviews = interviews.filter(i => i.status === 'Completed');
  const cancelledInterviews = interviews.filter(i => i.status === 'Cancelled');

  const handleJoinMeeting = (interview: InterviewSchedule) => {
    if (interview.meetingLink && interview.meetingLink !== '#') {
      window.open(interview.meetingLink, '_blank');
      toast({
        title: 'Opening Meeting Link',
        description: `Joining ${interview.interviewType} round for ${interview.jobTitle}`,
      });
    } else {
      toast({
        title: 'Meeting Link Not Available',
        description: 'The meeting link will be available 15 minutes before the scheduled time',
        variant: 'destructive',
      });
    }
  };

  const handleDownloadResource = (resource: InterviewResource) => {
    toast({
      title: 'Download Started',
      description: `Downloading ${resource.title}...`,
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin">
          <Clock className="h-8 w-8 text-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Email Notification Header */}
      {isFromEmail && jobTitle && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 md:p-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-full bg-blue-100 mt-1">
              <Mail className="h-5 w-5 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-blue-900 text-lg">Interview Invitation</h3>
              <p className="text-blue-800 mt-1">
                Great news! You've been shortlisted for the <span className="font-semibold">{decodeURIComponent(jobTitle)}</span> position.
              </p>
              <p className="text-sm text-blue-700 mt-2">
                Your profile matched the job requirements. Please review your interview schedule below and prepare using the available resources.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h2 className="text-2xl font-heading font-bold">Interview & Exam Portal</h2>
        <p className="text-muted-foreground">Track your interview schedules and access preparation resources</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-blue-100">
                <Calendar className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Upcoming Interviews</p>
                <p className="text-2xl font-bold">{upcomingInterviews.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-green-100">
                <CheckCircle2 className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Completed Interviews</p>
                <p className="text-2xl font-bold">{completedInterviews.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="p-3 rounded-full bg-purple-100">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Prep Resources</p>
                <p className="text-2xl font-bold">{resources.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="upcoming" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upcoming">
            Upcoming ({upcomingInterviews.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedInterviews.length})
          </TabsTrigger>
          <TabsTrigger value="resources">Resources</TabsTrigger>
        </TabsList>

        {/* Upcoming Interviews Tab */}
        <TabsContent value="upcoming" className="mt-4 space-y-4">
          {upcomingInterviews.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <AlertCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Upcoming Interviews</h3>
                <p className="text-muted-foreground">
                  Keep an eye on your email for interview schedules from companies
                </p>
              </CardContent>
            </Card>
          ) : (
            upcomingInterviews.map(interview => (
              <Card key={interview.id} className="shadow-card hover:shadow-card-hover transition-shadow border-blue-200 bg-blue-50/30">
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-xl font-semibold">{interview.jobTitle}</h3>
                        <p className="text-muted-foreground">{interview.company}</p>
                      </div>
                      <Badge className="bg-blue-600 whitespace-nowrap">
                        {interview.interviewType}
                      </Badge>
                    </div>

                    {/* Details Grid */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            <span className="font-semibold">Date: </span>
                            {new Date(interview.scheduledDate).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric',
                            })}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            <span className="font-semibold">Time: </span>
                            {interview.scheduledTime} IST
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">
                            <span className="font-semibold">Location: </span>
                            {interview.location}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Instructions */}
                    <div className="bg-white rounded-lg p-4">
                      <h4 className="font-semibold mb-3 flex items-center gap-2">
                        <AlertCircle className="h-4 w-4" />
                        Instructions
                      </h4>
                      <ul className="space-y-2">
                        {interview.instructions.map((instruction, idx) => (
                          <li key={idx} className="text-sm flex items-start gap-2">
                            <CheckCircle2 className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                            <span>{instruction}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <Button
                        onClick={() => handleJoinMeeting(interview)}
                        className="flex-1 bg-blue-600 hover:bg-blue-700"
                      >
                        <Video className="h-4 w-4 mr-2" />
                        Join Interview
                      </Button>
                      <Button variant="outline" className="flex-1">
                        <Download className="h-4 w-4 mr-2" />
                        Download Details
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Completed Interviews Tab */}
        <TabsContent value="completed" className="mt-4 space-y-4">
          {completedInterviews.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Completed Interviews</h3>
                <p className="text-muted-foreground">
                  Interviews you complete will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            completedInterviews.map(interview => (
              <Card key={interview.id} className="shadow-card border-green-200 bg-green-50/30">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{interview.jobTitle}</h3>
                      <p className="text-muted-foreground">{interview.company}</p>
                      <p className="text-sm mt-2">
                        Completed on {new Date(interview.scheduledDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <Badge className="bg-green-600 mb-2">Completed</Badge>
                      {interview.result && (
                        <p className="text-sm font-semibold text-green-700">{interview.result}</p>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Resources Tab */}
        <TabsContent value="resources" className="mt-4 space-y-4">
          {resources.length === 0 ? (
            <Card className="shadow-card">
              <CardContent className="py-16 text-center">
                <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
                <h3 className="text-lg font-semibold mb-2">No Resources Available</h3>
              </CardContent>
            </Card>
          ) : (
            resources.map(resource => (
              <Card key={resource.id} className="shadow-card hover:shadow-card-hover transition-shadow">
                <CardContent className="pt-6">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{resource.title}</h3>
                        <Badge variant="outline">
                          {resource.type === 'Video' && <Video className="h-3 w-3 mr-1" />}
                          {resource.type === 'Document' && <FileText className="h-3 w-3 mr-1" />}
                          {resource.type}
                        </Badge>
                      </div>
                      <p className="text-muted-foreground text-sm mb-3">
                        {resource.description}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Duration: {resource.duration}
                      </p>
                    </div>
                    <Button
                      onClick={() => handleDownloadResource(resource)}
                      className="whitespace-nowrap"
                    >
                      {resource.type === 'Video' ? (
                        <>
                          <Video className="h-4 w-4 mr-2" />
                          Watch
                        </>
                      ) : resource.type === 'Quiz' ? (
                        <>
                          <FileText className="h-4 w-4 mr-2" />
                          Take Quiz
                        </>
                      ) : (
                        <>
                          <Download className="h-4 w-4 mr-2" />
                          Download
                        </>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardInterviewJobs;
