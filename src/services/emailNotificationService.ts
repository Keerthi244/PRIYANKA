/**
 * Email Notification Service
 * Handles email notifications for job eligibility and interview updates
 * Supports both simulated (localStorage) and real email integration
 */

export interface EmailNotification {
  id: string;
  studentEmail: string;
  studentName: string;
  jobId: number | string;
  jobTitle: string;
  company: string;
  notificationType: 'job_match' | 'interview_scheduled' | 'rejection' | 'offer';
  subject: string;
  message: string;
  eligibilityScore: number;
  sentAt: string;
  read: boolean;
  interviewLink: string;
  emailLink: string; // Link that includes interview details
}

interface EmailServiceConfig {
  useRealEmail: boolean;
  emailProvider?: 'sendgrid' | 'emailjs' | 'custom';
  apiKey?: string;
}

const emailConfig: EmailServiceConfig = {
  useRealEmail: false, // Set to true when integrating with real email service
  emailProvider: 'custom', // Will implement custom backend
};

/**
 * Generate the interview link that will be sent via email
 * This link directs to the interview tab with all necessary context
 */
export function generateInterviewLink(
  jobId: number | string,
  jobTitle: string,
  applicationId: string,
  studentEmail: string
): string {
  const params = new URLSearchParams({
    jobId: String(jobId),
    jobTitle: encodeURIComponent(jobTitle),
    applicationId: applicationId,
    email: studentEmail,
    source: 'email',
  });

  return `/dashboard/interview-jobs?${params.toString()}`;
}

/**
 * Create and store an email notification locally (simulated)
 * In production, this would call a backend API to send real emails
 */
export async function sendEmailNotification(
  studentEmail: string,
  studentName: string,
  jobId: number | string,
  jobTitle: string,
  company: string,
  eligibilityScore: number,
  notificationType: 'job_match' | 'interview_scheduled' = 'job_match'
): Promise<{ success: boolean; notification?: EmailNotification; error?: string }> {
  try {
    const applicationId = `app_${Date.now()}`;
    const notificationId = `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Generate the interview link
    const interviewLink = generateInterviewLink(
      jobId,
      jobTitle,
      applicationId,
      studentEmail
    );

    // Create email subject and message based on notification type
    let subject = '';
    let message = '';

    if (notificationType === 'job_match') {
      subject = `Great news! You match ${jobTitle} at ${company}`;
      message = `
        <h2>You're a Match for ${jobTitle}!</h2>
        <p>Hi ${studentName},</p>
        <p>Your profile matches the requirements for the <strong>${jobTitle}</strong> position at <strong>${company}</strong>.</p>
        <p><strong>Match Score: ${eligibilityScore}%</strong></p>
        <p>Next Steps:</p>
        <ol>
          <li>Review the job details</li>
          <li>Check interview schedule</li>
          <li>Prepare for the interview using our resources</li>
        </ol>
        <p><a href="${interviewLink}" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">View Interview Details</a></p>
        <p>Best of luck!</p>
        <p>ShikshaNext Team</p>
      `;
    } else if (notificationType === 'interview_scheduled') {
      subject = `Interview Scheduled - ${jobTitle} at ${company}`;
      message = `
        <h2>Your Interview is Scheduled!</h2>
        <p>Hi ${studentName},</p>
        <p>We're excited to inform you that your interview for the <strong>${jobTitle}</strong> position at <strong>${company}</strong> has been scheduled.</p>
        <p><a href="${interviewLink}" style="background-color: #10b981; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">Join Interview</a></p>
        <p>ShikshaNext Team</p>
      `;
    }

    const notification: EmailNotification = {
      id: notificationId,
      studentEmail,
      studentName,
      jobId,
      jobTitle,
      company,
      notificationType,
      subject,
      message,
      eligibilityScore,
      sentAt: new Date().toISOString(),
      read: false,
      interviewLink,
      emailLink: interviewLink,
    };

    // Check if we should send via real email service
    if (emailConfig.useRealEmail) {
      const result = await sendRealEmail(
        studentEmail,
        subject,
        message,
        interviewLink
      );
      if (!result.success) {
        console.warn('Real email send failed, falling back to simulation');
      }
    }

    // Store notification in localStorage (simulated email system)
    const notifications = getStoredNotifications();
    notifications.push(notification);
    localStorage.setItem('emailNotifications', JSON.stringify(notifications));

    // Dispatch event to notify other components
    window.dispatchEvent(
      new CustomEvent('emailNotificationSent', { detail: notification })
    );

    // Log for development
    console.log('Email Notification Created:', {
      to: studentEmail,
      subject,
      interviewLink,
    });

    return { success: true, notification };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error sending email notification:', errorMessage);
    return { success: false, error: errorMessage };
  }
}

/**
 * Get all stored notifications from localStorage
 */
export function getStoredNotifications(): EmailNotification[] {
  try {
    const stored = localStorage.getItem('emailNotifications');
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Get notifications for a specific student email
 */
export function getNotificationsForStudent(email: string): EmailNotification[] {
  const notifications = getStoredNotifications();
  return notifications.filter((n) => n.studentEmail === email);
}

/**
 * Mark a notification as read
 */
export function markNotificationAsRead(notificationId: string): void {
  const notifications = getStoredNotifications();
  const notification = notifications.find((n) => n.id === notificationId);
  if (notification) {
    notification.read = true;
    localStorage.setItem('emailNotifications', JSON.stringify(notifications));
    window.dispatchEvent(
      new CustomEvent('emailNotificationUpdated', { detail: notification })
    );
  }
}

/**
 * Delete a notification
 */
export function deleteNotification(notificationId: string): void {
  const notifications = getStoredNotifications().filter((n) => n.id !== notificationId);
  localStorage.setItem('emailNotifications', JSON.stringify(notifications));
  window.dispatchEvent(new Event('emailNotificationDeleted'));
}

/**
 * This would be called when integrating with a real email service
 * For now, it's a placeholder for future integration
 */
async function sendRealEmail(
  toEmail: string,
  subject: string,
  htmlContent: string,
  interviewLink: string
): Promise<{ success: boolean; messageId?: string }> {
  try {
    // Example: Integration with backend API
    // const response = await fetch('/api/send-email', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify({ toEmail, subject, htmlContent, interviewLink }),
    // });
    // return { success: response.ok };

    console.log('Real email service not configured. Email would be sent to:', toEmail);
    return { success: false }; // Return false until real service is configured
  } catch (error) {
    console.error('Failed to send real email:', error);
    return { success: false };
  }
}

/**
 * Enable real email service (call this when API key is available)
 */
export function enableRealEmailService(
  provider: 'sendgrid' | 'emailjs' | 'custom',
  apiKey: string
): void {
  emailConfig.useRealEmail = true;
  emailConfig.emailProvider = provider;
  emailConfig.apiKey = apiKey;
  console.log(`Real email service enabled: ${provider}`);
}

/**
 * Get email configuration status
 */
export function getEmailServiceStatus(): EmailServiceConfig {
  return { ...emailConfig };
}

/**
 * Generate a sample email preview for testing
 */
export function generateEmailPreview(
  studentName: string,
  jobTitle: string,
  company: string,
  eligibilityScore: number,
  interviewLink: string
): string {
  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <h2 style="color: #2563eb;">You're a Match for ${jobTitle}!</h2>
      <p>Hi ${studentName},</p>
      <p>Your profile matches the requirements for the <strong>${jobTitle}</strong> position at <strong>${company}</strong>.</p>
      <p><strong style="color: #10b981;">Match Score: ${eligibilityScore}%</strong></p>
      <p>Next Steps:</p>
      <ol>
        <li>Review the job details</li>
        <li>Check interview schedule</li>
        <li>Prepare for the interview using our resources</li>
      </ol>
      <p>
        <a href="${interviewLink}" style="background-color: #2563eb; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
          View Interview Details
        </a>
      </p>
      <p>Best of luck!</p>
      <p><strong>ShikshaNext Team</strong></p>
    </div>
  `;
}
