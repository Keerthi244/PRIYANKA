import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Upload, ArrowLeft, Loader2, CheckCircle2, AlertCircle, Star } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { checkEligibility } from '@/services/eligibilityChecker';
import { sendEmailNotification } from '@/services/emailNotificationService';
import { jobs } from './jobs';

interface ApplicationFormData {
  fullName: string;
  phoneNumber: string;
  email: string;
  experience: string;
  roleApplyingFor: string;
  resume: File | null;
  coverMessage: string;
  skills?: string;
}

interface ValidationErrors {
  fullName?: string;
  phoneNumber?: string;
  email?: string;
  roleApplyingFor?: string;
  resume?: string;
}

interface EligibilityData {
  isEligible: boolean;
  score: number;
  matchedRequirements: string[];
  missingRequirements: string[];
  emailSent: boolean;
  emailLink: string;
}

const JobApplicationForm = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const jobRole = searchParams.get('role') || '';

  const [formData, setFormData] = useState<ApplicationFormData>({
    fullName: '',
    phoneNumber: '',
    email: '',
    experience: 'Fresher',
    roleApplyingFor: jobRole,
    resume: null,
    coverMessage: '',
    skills: '',
  });

  const [errors, setErrors] = useState<ValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resumeFileName, setResumeFileName] = useState<string>('');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [eligibilityData, setEligibilityData] = useState<EligibilityData | null>(null);

  // Validation functions
  const validateFullName = (name: string): boolean => {
    return name.trim().length >= 3;
  };

  const validatePhoneNumber = (phone: string): boolean => {
    const phoneRegex = /^\d{10}$/;
    return phoneRegex.test(phone.replace(/\D/g, ''));
  };

  const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateResume = (file: File | null): boolean => {
    if (!file) return false;
    const maxSize = 5 * 1024 * 1024; // 5MB
    const allowedFormats = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    return file.size <= maxSize && allowedFormats.includes(file.type);
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name as keyof ValidationErrors]) {
      setErrors((prev) => ({
        ...prev,
        [name]: undefined,
      }));
    }
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!validateResume(file)) {
        setErrors((prev) => ({
          ...prev,
          resume: 'Resume must be PDF or DOC/DOCX format and less than 5MB',
        }));
        setFormData((prev) => ({
          ...prev,
          resume: null,
        }));
        setResumeFileName('');
        return;
      }
      setFormData((prev) => ({
        ...prev,
        resume: file,
      }));
      setResumeFileName(file.name);
      // Clear error
      setErrors((prev) => ({
        ...prev,
        resume: undefined,
      }));
    }
  };

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};

    if (!validateFullName(formData.fullName)) {
      newErrors.fullName = 'Full name must be at least 3 characters';
    }

    if (!validatePhoneNumber(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Phone number must be exactly 10 digits';
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.roleApplyingFor.trim()) {
      newErrors.roleApplyingFor = 'Role is required';
    }

    if (!validateResume(formData.resume)) {
      newErrors.resume = 'Resume is required (PDF or DOC/DOCX, max 5MB)';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill all required fields correctly',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Simulate form submission (in real app, send to backend)
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Save application data to localStorage
      const applications = JSON.parse(localStorage.getItem('jobApplications') || '[]');
      const applicationId = Date.now();
      const newApplication = {
        id: applicationId,
        fullName: formData.fullName,
        email: formData.email,
        mobileNumber: formData.phoneNumber,
        qualification: formData.experience, // Using experience as qualification placeholder
        appliedJobRole: formData.roleApplyingFor,
        applicationDate: new Date().toISOString().split('T')[0],
        status: 'Applied' as const,
        coverMessage: formData.coverMessage,
      };

      applications.push(newApplication);
      localStorage.setItem('jobApplications', JSON.stringify(applications));

      // Dispatch custom event to notify other components of localStorage update
      window.dispatchEvent(new Event('localStorageUpdated'));

      // ===== ELIGIBILITY CHECK & EMAIL NOTIFICATION =====
      // Find the job details
      const jobDetails = jobs.find(
        (job) => job.title.toLowerCase() === formData.roleApplyingFor.toLowerCase()
      );

      if (jobDetails) {
        // Parse student skills from form
        const studentSkills = formData.skills
          ? formData.skills.split(',').map((s) => s.trim().toLowerCase())
          : [];

        // Run eligibility check
        const eligibility = checkEligibility(
          formData.experience,
          studentSkills,
          jobDetails.exp,
          jobDetails.skills,
          [] // No preferred skills for now
        );

        // Send email notification if eligible
        let emailLink = '';
        if (eligibility.isEligible) {
          const emailResult = await sendEmailNotification(
            formData.email,
            formData.fullName,
            jobDetails.id,
            jobDetails.title,
            jobDetails.company,
            eligibility.score,
            'job_match'
          );

          if (emailResult.notification) {
            emailLink = emailResult.notification.emailLink;
            toast({
              title: 'Email Sent!',
              description: `Congratulations! An email notification has been sent to ${formData.email}`,
            });
          }
        }

        // Store eligibility data for display in success modal
        setEligibilityData({
          isEligible: eligibility.isEligible,
          score: eligibility.score,
          matchedRequirements: eligibility.matchedRequirements,
          missingRequirements: eligibility.missingRequirements,
          emailSent: eligibility.isEligible,
          emailLink,
        });
      }

      // Show success modal instead of redirecting
      setShowSuccessModal(true);

      // Reset form
      setFormData({
        fullName: '',
        phoneNumber: '',
        email: '',
        experience: 'Fresher',
        roleApplyingFor: jobRole,
        resume: null,
        coverMessage: '',
        skills: '',
      });
      setResumeFileName('');
    } catch (error) {
      toast({
        title: 'Submission Error',
        description: 'Failed to submit application. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white">
      <Navbar />

      <main className="flex-1 px-4 py-12 md:py-16">
        <div className="container max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => navigate('/jobs')}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium mb-4 transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Jobs
            </button>
            <h1 className="text-4xl font-bold font-heading text-gray-900 mb-2">Job Application</h1>
            <p className="text-lg text-gray-600">Complete the form below to apply for this position</p>
          </div>

          {/* Form Card */}
          <Card className="shadow-lg border-0">
            <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-t-lg">
              <CardTitle>Application Details</CardTitle>
              <CardDescription className="text-blue-100">
                Please fill in all required fields marked with <span className="text-red-400">*</span>
              </CardDescription>
            </CardHeader>

            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm font-semibold">
                    Full Name <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    className={`${errors.fullName ? 'border-red-500 focus:border-red-500' : ''}`}
                  />
                  {errors.fullName && <p className="text-sm text-red-500">{errors.fullName}</p>}
                </div>

                {/* Phone Number */}
                <div className="space-y-2">
                  <Label htmlFor="phoneNumber" className="text-sm font-semibold">
                    Phone Number <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="phoneNumber"
                    name="phoneNumber"
                    type="tel"
                    placeholder="10-digit phone number"
                    value={formData.phoneNumber}
                    onChange={handleInputChange}
                    maxLength="10"
                    className={`${errors.phoneNumber ? 'border-red-500 focus:border-red-500' : ''}`}
                  />
                  {errors.phoneNumber && <p className="text-sm text-red-500">{errors.phoneNumber}</p>}
                </div>

                {/* Email ID */}
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-semibold">
                    Email ID <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    className={`${errors.email ? 'border-red-500 focus:border-red-500' : ''}`}
                  />
                  {errors.email && <p className="text-sm text-red-500">{errors.email}</p>}
                </div>

                {/* Experience */}
                <div className="space-y-2">
                  <Label htmlFor="experience" className="text-sm font-semibold">
                    Experience <span className="text-red-500">*</span>
                  </Label>
                  <select
                    id="experience"
                    name="experience"
                    value={formData.experience}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors bg-white"
                  >
                    <option value="Fresher">Fresher</option>
                    <option value="1-2 Years">1-2 Years</option>
                    <option value="3-5 Years">3-5 Years</option>
                    <option value="5+ Years">5+ Years</option>
                  </select>
                </div>

                {/* Skills */}
                <div className="space-y-2">
                  <Label htmlFor="skills" className="text-sm font-semibold">
                    Technical Skills
                  </Label>
                  <Input
                    id="skills"
                    name="skills"
                    type="text"
                    placeholder="e.g., Java, React, Python, AWS (comma-separated)"
                    value={formData.skills || ''}
                    onChange={handleInputChange}
                    className="w-full"
                  />
                  <p className="text-xs text-gray-500">
                    List your technical skills separated by commas. This helps us match you with the right roles.
                  </p>
                </div>

                {/* Role Applying For */}
                <div className="space-y-2">
                  <Label htmlFor="roleApplyingFor" className="text-sm font-semibold">
                    Role Applying For <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="roleApplyingFor"
                    name="roleApplyingFor"
                    type="text"
                    value={formData.roleApplyingFor}
                    readOnly
                    className="bg-gray-50 cursor-not-allowed"
                  />
                  <p className="text-xs text-gray-500">This field is auto-filled and cannot be changed</p>
                  {errors.roleApplyingFor && <p className="text-sm text-red-500">{errors.roleApplyingFor}</p>}
                </div>

                {/* Resume Upload */}
                <div className="space-y-2">
                  <Label htmlFor="resume" className="text-sm font-semibold">
                    Resume <span className="text-red-500">*</span>
                  </Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-500 transition-colors bg-gray-50">
                    <input
                      id="resume"
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      onChange={handleFileUpload}
                      className="hidden"
                      disabled={isSubmitting}
                    />
                    <label
                      htmlFor="resume"
                      className="flex flex-col items-center justify-center cursor-pointer"
                    >
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <p className="text-sm font-medium text-gray-700 mb-1">
                        {resumeFileName ? `Selected: ${resumeFileName}` : 'Click to upload or drag and drop'}
                      </p>
                      <p className="text-xs text-gray-500">PDF, DOC, or DOCX (Max 5MB)</p>
                    </label>
                  </div>
                  {errors.resume && <p className="text-sm text-red-500">{errors.resume}</p>}
                </div>

                {/* Cover Message */}
                <div className="space-y-2">
                  <Label htmlFor="coverMessage" className="text-sm font-semibold">
                    Cover Message
                  </Label>
                  <textarea
                    id="coverMessage"
                    name="coverMessage"
                    placeholder="Tell us why you're interested in this role (optional)"
                    value={formData.coverMessage}
                    onChange={handleInputChange}
                    rows={5}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors resize-none"
                  />
                  <p className="text-xs text-gray-500">{formData.coverMessage.length} characters</p>
                </div>

                {/* Submit Button */}
                <div className="pt-6 flex gap-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => navigate('/jobs')}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      'Submit Application'
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          {/* Info Box */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="font-semibold text-blue-900 mb-2">Important Information</h3>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Your application will be reviewed by our HR team within 3-5 business days</li>
              <li>• You will receive updates via email at the address provided</li>
              <li>• Please ensure your resume is clear and up-to-date</li>
              <li>• Cover message is optional but recommended for better visibility</li>
            </ul>
          </div>
        </div>
      </main>

      {/* Success Modal */}
      <Dialog open={showSuccessModal} onOpenChange={setShowSuccessModal}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader className="text-center">
            <div className="flex justify-center mb-4">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
            <DialogTitle className="text-2xl font-bold text-gray-900">
              Application Submitted Successfully!
            </DialogTitle>
            <DialogDescription className="text-base text-gray-600 mt-4">
              Thank you for applying with ShikshaNext. Your application has been received successfully.
            </DialogDescription>
          </DialogHeader>

          {/* Eligibility Information */}
          {eligibilityData && (
            <div className="space-y-4 py-4 border-t border-b">
              {/* Eligibility Status */}
              <div
                className={`p-4 rounded-lg ${
                  eligibilityData.isEligible
                    ? 'bg-green-50 border border-green-200'
                    : 'bg-yellow-50 border border-yellow-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  {eligibilityData.isEligible ? (
                    <Star className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  )}
                  <div>
                    <p className={`font-semibold ${eligibilityData.isEligible ? 'text-green-900' : 'text-yellow-900'}`}>
                      {eligibilityData.isEligible ? 'Great news! You meet the eligibility criteria' : 'Profile Review in Progress'}
                    </p>
                    <p className={`text-sm ${eligibilityData.isEligible ? 'text-green-800' : 'text-yellow-800'} mt-1`}>
                      Compatibility Score: <span className="font-bold">{eligibilityData.score}%</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Matched Requirements */}
              {eligibilityData.matchedRequirements.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">✓ Matched Requirements:</p>
                  <ul className="space-y-1">
                    {eligibilityData.matchedRequirements.map((req, idx) => (
                      <li key={idx} className="text-sm text-green-700 flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Missing Requirements */}
              {eligibilityData.missingRequirements.length > 0 && (
                <div>
                  <p className="text-sm font-semibold text-gray-700 mb-2">⚠ Areas to Improve:</p>
                  <ul className="space-y-1">
                    {eligibilityData.missingRequirements.map((req, idx) => (
                      <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                        <span className="text-gray-400 mt-0.5">•</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Email Notification */}
              {eligibilityData.emailSent && (
                <div className="bg-blue-50 border border-blue-200 rounded p-3 mt-2">
                  <p className="text-sm text-blue-900 flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <span>Email notification sent! Check your inbox for interview details and next steps.</span>
                  </p>
                </div>
              )}
            </div>
          )}

          <DialogFooter className="sm:justify-center pt-4 flex flex-col gap-3">
            {eligibilityData?.emailSent && eligibilityData?.emailLink && (
              <Button
                onClick={() => {
                  setShowSuccessModal(false);
                  navigate(eligibilityData.emailLink);
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-700 hover:to-blue-900"
              >
                View Interview Details
              </Button>
            )}
            <Button
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/dashboard/placement');
              }}
              className="w-full bg-gradient-to-r from-green-600 to-green-800 hover:from-green-700 hover:to-green-900"
            >
              View Dashboard
            </Button>
            <Button
              onClick={() => {
                setShowSuccessModal(false);
                navigate('/jobs');
              }}
              variant="outline"
              className="w-full"
            >
              Continue Browsing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default JobApplicationForm;
