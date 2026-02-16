/**
 * Dashboard Page - Main hub after login
 */

import { useAuth } from '@/contexts/AuthContext';
import { useClasses } from '@/hooks/useClasses';
import { useAssignments } from '@/hooks/useAssignments';
import { useTodos } from '@/hooks/useTodos';
import { AppLayout } from '@/components/AppLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import { BookOpen, ClipboardList, CheckSquare, Calendar, AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user, college } = useAuth();
  const { userClasses } = useClasses();
  const { upcomingAssignments, overdueAssignments, getClassName } = useAssignments();
  const { stats: todoStats } = useTodos();

  return (
    <AppLayout 
      title="Dashboard" 
      subtitle={`${college?.name} • ${college?.code}`}
    >
      <div className="p-4 lg:p-6 space-y-6 animate-fade-in">
        {/* Welcome Banner */}
        <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary via-primary/90 to-accent p-6 text-primary-foreground">
          <div className="relative z-10">
            <h2 className="text-2xl lg:text-3xl font-display font-bold mb-2">
              Welcome back, {user?.name?.split(' ')[0]}!
            </h2>
            <p className="text-primary-foreground/80 max-w-md">
              {overdueAssignments.length > 0 
                ? `You have ${overdueAssignments.length} overdue assignment${overdueAssignments.length > 1 ? 's' : ''} that need attention.`
                : upcomingAssignments.length > 0
                ? `You have ${upcomingAssignments.length} assignment${upcomingAssignments.length > 1 ? 's' : ''} due this week.`
                : "You're all caught up! Great work."}
            </p>
          </div>
          <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-primary-foreground/10 rounded-full blur-2xl" />
          <div className="absolute right-20 -top-10 w-32 h-32 bg-accent/30 rounded-full blur-xl" />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Classes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                {userClasses.length}
              </div>
            </CardContent>
          </Card>

          <Card className={`group hover:shadow-lg transition-all duration-300 ${overdueAssignments.length > 0 ? 'border-destructive/50 bg-destructive/5' : 'hover:border-warning/30'}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                {overdueAssignments.length > 0 ? (
                  <>
                    <AlertTriangle className="h-4 w-4 text-destructive" />
                    <span className="text-destructive">Overdue</span>
                  </>
                ) : (
                  <>
                    <Clock className="h-4 w-4" />
                    Upcoming
                  </>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${overdueAssignments.length > 0 ? 'text-destructive' : 'text-warning'}`}>
                {overdueAssignments.length > 0 ? overdueAssignments.length : upcomingAssignments.length}
              </div>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <ClipboardList className="h-4 w-4" />
                Pending Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground group-hover:text-primary transition-colors">
                {todoStats.pending + todoStats.inProgress}
              </div>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg hover:border-success/30 transition-all duration-300">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <CheckSquare className="h-4 w-4" />
                Completed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-success">{todoStats.completed}</div>
            </CardContent>
          </Card>
        </div>

        {/* Content Grid */}
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Upcoming Assignments */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-lg flex items-center gap-2">
                  <ClipboardList className="h-5 w-5 text-primary" />
                  Upcoming Deadlines
                </CardTitle>
                <CardDescription>Assignments due in the next 7 days</CardDescription>
              </div>
              <Link to="/assignments">
                <Button variant="ghost" size="sm" className="text-primary">
                  View All <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent>
              {[...overdueAssignments, ...upcomingAssignments].length === 0 ? (
                <p className="text-muted-foreground text-center py-8">No upcoming deadlines! 🎉</p>
              ) : (
                <div className="space-y-3">
                  {[...overdueAssignments.slice(0, 2), ...upcomingAssignments.slice(0, 3)].map((a) => {
                    const isOverdue = new Date(a.dueDate) < new Date();
                    return (
                      <div 
                        key={a.id} 
                        className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                          isOverdue ? 'bg-destructive/10 border border-destructive/20' : 'bg-muted/50 hover:bg-muted'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="font-medium truncate">{a.title}</p>
                          <p className="text-sm text-muted-foreground">{getClassName(a.classId)}</p>
                        </div>
                        <Badge 
                          variant={isOverdue ? 'destructive' : 'secondary'}
                          className="shrink-0 ml-2"
                        >
                          <Calendar className="h-3 w-3 mr-1" />
                          {format(new Date(a.dueDate), 'MMM d')}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
              <CardDescription>Navigate to your most used features</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3">
              <Link to="/classes">
                <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all group cursor-pointer">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <BookOpen className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">Classes</h3>
                    <p className="text-sm text-muted-foreground">Join or create new classes</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>

              <Link to="/assignments">
                <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all group cursor-pointer">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <ClipboardList className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">Assignments</h3>
                    <p className="text-sm text-muted-foreground">View and manage assignments</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>

              <Link to="/todos">
                <div className="flex items-center gap-4 p-4 rounded-lg border bg-card hover:bg-muted/50 hover:border-primary/30 transition-all group cursor-pointer">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <CheckSquare className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold group-hover:text-primary transition-colors">Private To-Do</h3>
                    <p className="text-sm text-muted-foreground">Your personal task list</p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
