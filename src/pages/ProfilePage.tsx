/**
 * Profile Page - User info, classes, and their posts
 */

import { format } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { useClasses } from '@/hooks/useClasses';
import { useAssignments } from '@/hooks/useAssignments';
import { useTodos } from '@/hooks/useTodos';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { User, Building, Mail, BookOpen, ClipboardList, CheckSquare, Calendar } from 'lucide-react';

export default function ProfilePage() {
  const { user, college } = useAuth();
  const { userClasses } = useClasses();
  const { myAssignments, getClassName } = useAssignments();
  const { stats: todoStats } = useTodos();

  if (!user || !college) return null;

  return (
    <AppLayout title="Profile" subtitle={`@${user.username}`}>
      <div className="p-4 lg:p-6 max-w-4xl mx-auto space-y-6 animate-fade-in">
        {/* Profile Card */}
        <Card className="overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-primary via-primary/80 to-accent" />
          <CardHeader className="-mt-12 pb-4">
            <div className="flex items-end gap-4">
              <div className="w-24 h-24 rounded-full bg-card border-4 border-card flex items-center justify-center shadow-lg">
                <User className="h-12 w-12 text-primary" />
              </div>
              <div className="pb-2">
                <CardTitle className="text-2xl">{user.name}</CardTitle>
                <CardDescription className="text-base">@{user.username}</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />{user.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Building className="h-4 w-4" />{college.name}
              </span>
              <Badge variant="secondary">{college.code}</Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Member since {format(new Date(user.createdAt), 'MMMM yyyy')}
            </p>
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow group">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                <BookOpen className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">{userClasses.length}</div>
              <p className="text-sm text-muted-foreground">Classes Joined</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow group">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary/20 transition-colors">
                <ClipboardList className="h-6 w-6 text-primary" />
              </div>
              <div className="text-3xl font-bold">{myAssignments.length}</div>
              <p className="text-sm text-muted-foreground">Assignments Created</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow group">
            <CardContent className="pt-6 text-center">
              <div className="w-12 h-12 rounded-xl bg-success/10 flex items-center justify-center mx-auto mb-3 group-hover:bg-success/20 transition-colors">
                <CheckSquare className="h-6 w-6 text-success" />
              </div>
              <div className="text-3xl font-bold text-success">{todoStats.completed}</div>
              <p className="text-sm text-muted-foreground">Todos Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* My Classes */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />
              My Classes
            </CardTitle>
          </CardHeader>
          <CardContent>
            {userClasses.length === 0 ? (
              <p className="text-muted-foreground text-sm">No classes joined yet.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {userClasses.map((cls) => (
                  <Badge key={cls.id} variant="outline" className="py-1.5 px-3 hover:bg-muted transition-colors">
                    {cls.name} - Prof. {cls.professorName}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Assignments */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              My Created Assignments
            </CardTitle>
          </CardHeader>
          <CardContent>
            {myAssignments.length === 0 ? (
              <p className="text-muted-foreground text-sm">No assignments created yet.</p>
            ) : (
              <div className="space-y-3">
                {myAssignments.slice(0, 5).map((a, index) => (
                  <div 
                    key={a.id} 
                    className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors animate-fade-in"
                    style={{ animationDelay: `${index * 50}ms` }}
                  >
                    <div>
                      <p className="font-medium">{a.title}</p>
                      <p className="text-sm text-muted-foreground">{getClassName(a.classId)}</p>
                    </div>
                    <Badge variant="secondary">
                      <Calendar className="h-3 w-3 mr-1" />
                      {format(new Date(a.dueDate), 'MMM d')}
                    </Badge>
                  </div>
                ))}
                {myAssignments.length > 5 && (
                  <p className="text-sm text-muted-foreground text-center pt-2">
                    +{myAssignments.length - 5} more assignments
                  </p>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
