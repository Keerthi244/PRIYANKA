import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Mail,
  Trash2,
  ExternalLink,
  Check,
  Clock,
  AlertCircle,
} from 'lucide-react';
import {
  getNotificationsForStudent,
  markNotificationAsRead,
  deleteNotification,
} from '@/services/emailNotificationService';
import type { EmailNotification } from '@/services/emailNotificationService';
import { useToast } from '@/hooks/use-toast';

const EmailNotificationCenter = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<EmailNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();

    // Listen for notification updates
    const handleNotificationSent = () => {
      loadNotifications();
    };

    const handleNotificationUpdated = () => {
      loadNotifications();
    };

    const handleNotificationDeleted = () => {
      loadNotifications();
    };

    window.addEventListener('emailNotificationSent', handleNotificationSent);
    window.addEventListener('emailNotificationUpdated', handleNotificationUpdated);
    window.addEventListener('emailNotificationDeleted', handleNotificationDeleted);

    return () => {
      window.removeEventListener('emailNotificationSent', handleNotificationSent);
      window.removeEventListener('emailNotificationUpdated', handleNotificationUpdated);
      window.removeEventListener('emailNotificationDeleted', handleNotificationDeleted);
    };
  }, [user?.email]);

  const loadNotifications = () => {
    if (!user?.email) {
      setLoading(false);
      return;
    }

    const studentNotifications = getNotificationsForStudent(user.email);
    // Sort by date, newest first
    studentNotifications.sort(
      (a, b) =>
        new Date(b.sentAt).getTime() - new Date(a.sentAt).getTime()
    );
    setNotifications(studentNotifications);
    setLoading(false);
  };

  const handleMarkAsRead = (notificationId: string) => {
    markNotificationAsRead(notificationId);
    loadNotifications();
  };

  const handleDelete = (notificationId: string) => {
    deleteNotification(notificationId);
    loadNotifications();
    toast({
      title: 'Notification Deleted',
      description: 'The notification has been removed.',
    });
  };

  const handleViewInterview = (notification: EmailNotification) => {
    handleMarkAsRead(notification.id);
    navigate(notification.emailLink);
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'job_match':
        return <AlertCircle className="h-5 w-5 text-blue-600" />;
      case 'interview_scheduled':
        return <Clock className="h-5 w-5 text-green-600" />;
      default:
        return <Mail className="h-5 w-5 text-gray-600" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'job_match':
        return 'bg-blue-50 border-blue-200';
      case 'interview_scheduled':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getStatusBadge = (type: string) => {
    switch (type) {
      case 'job_match':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Job Match</Badge>;
      case 'interview_scheduled':
        return <Badge variant="secondary" className="bg-green-100 text-green-800">Interview Scheduled</Badge>;
      default:
        return <Badge variant="secondary">Notification</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Yesterday';
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined,
      });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-pulse text-gray-500">Loading notifications...</div>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="p-4 rounded-full bg-gray-100 w-16 h-16 flex items-center justify-center mx-auto mb-4">
          <Mail className="h-8 w-8 text-gray-400" />
        </div>
        <h3 className="text-lg font-semibold text-gray-700 mb-2">
          No Notifications Yet
        </h3>
        <p className="text-gray-500 mb-6">
          When you apply for jobs and match eligibility criteria, you'll receive email notifications here.
        </p>
        <Button
          onClick={() => navigate('/jobs')}
          className="bg-blue-600 hover:bg-blue-700"
        >
          Explore Jobs
        </Button>
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-4">
      {/* Header with unread count */}
      {unreadCount > 0 && (
        <div className="flex items-center gap-2 mb-4">
          <Badge className="bg-blue-600">{unreadCount} Unread</Badge>
        </div>
      )}

      {/* Notifications list */}
      <div className="space-y-3">
        {notifications.map((notification) => (
          <Card
            key={notification.id}
            className={`border transition-colors ${
              !notification.read
                ? `${getNotificationColor(notification.notificationType)} shadow-md`
                : 'bg-white'
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="p-2 rounded-full bg-white flex-shrink-0">
                  {getNotificationIcon(notification.notificationType)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {notification.subject}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {notification.jobTitle} at {notification.company}
                      </p>
                    </div>
                    {!notification.read && (
                      <div className="w-2 h-2 rounded-full bg-blue-600 flex-shrink-0 mt-2" />
                    )}
                  </div>

                  {/* Eligibility score if available */}
                  {notification.eligibilityScore > 0 && (
                    <div className="mb-3 flex items-center gap-2">
                      <span className="text-xs text-gray-600">Match Score:</span>
                      <span className="text-sm font-bold text-green-600">
                        {notification.eligibilityScore}%
                      </span>
                    </div>
                  )}

                  {/* Status badge and date */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      {getStatusBadge(notification.notificationType)}
                    </div>
                    <span className="text-xs text-gray-500">
                      {formatDate(notification.sentAt)}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewInterview(notification)}
                    className="gap-1"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span className="hidden sm:inline">View</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleDelete(notification.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* Mark as read indicator */}
              {!notification.read && (
                <button
                  onClick={() => handleMarkAsRead(notification.id)}
                  className="text-xs text-blue-600 hover:text-blue-800 mt-3 flex items-center gap-1"
                >
                  <Check className="h-3 w-3" />
                  Mark as read
                </button>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Inbox info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
        <p className="text-sm text-blue-900">
          <strong>Tip:</strong> These are notifications for job matches and interviews. You'll also receive email notifications at {user?.email}. Check your email for important updates about your applications.
        </p>
      </div>
    </div>
  );
};

export default EmailNotificationCenter;
