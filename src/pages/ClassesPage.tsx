/**
 * Classes Page - Create, join, and manage classes
 */

import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useClasses } from '@/hooks/useClasses';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Users, LogOut, Trash2, BookOpen, GraduationCap } from 'lucide-react';

export default function ClassesPage() {
  const { user, college } = useAuth();
  const { userClasses, availableClasses, createClass, joinClass, leaveClass, deleteClass } = useClasses();
  const { toast } = useToast();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newClassName, setNewClassName] = useState('');
  const [newProfessor, setNewProfessor] = useState('');

  const handleCreateClass = () => {
    if (!newClassName.trim() || !newProfessor.trim()) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }

    const result = createClass({ name: newClassName, professorName: newProfessor });
    if (result.success) {
      toast({ title: 'Class created!', description: `You've created and joined "${newClassName}"` });
      setNewClassName('');
      setNewProfessor('');
      setIsCreateOpen(false);
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleJoinClass = (classId: string, className: string) => {
    const result = joinClass(classId);
    if (result.success) {
      toast({ title: 'Joined!', description: `You've joined "${className}"` });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleLeaveClass = (classId: string, className: string) => {
    const result = leaveClass(classId);
    if (result.success) {
      toast({ title: 'Left class', description: `You've left "${className}"` });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleDeleteClass = (classId: string, className: string) => {
    const result = deleteClass(classId);
    if (result.success) {
      toast({ title: 'Deleted', description: `"${className}" has been deleted` });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const headerActions = (
    <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Create Class
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Class</DialogTitle>
          <DialogDescription>Create a class for your college. Others can join it.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="className">Class Name</Label>
            <Input id="className" placeholder="e.g., CS 101" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="professor">Professor Name</Label>
            <Input id="professor" placeholder="e.g., Dr. Smith" value={newProfessor} onChange={(e) => setNewProfessor(e.target.value)} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setIsCreateOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateClass}>Create & Join</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <AppLayout title="Classes" subtitle={college?.name} headerActions={headerActions}>
      <div className="p-4 lg:p-6 space-y-8 animate-fade-in">
        {/* My Classes */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <BookOpen className="h-5 w-5 text-primary" />
            <h2 className="text-xl font-display font-semibold">My Classes</h2>
            <Badge variant="secondary" className="ml-2">{userClasses.length}</Badge>
          </div>
          
          {userClasses.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="py-12 text-center">
                <GraduationCap className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground mb-2">You haven't joined any classes yet.</p>
                <p className="text-sm text-muted-foreground">Join one below or create a new one!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userClasses.map((cls, index) => (
                <Card 
                  key={cls.id} 
                  className="group hover:shadow-lg hover:border-primary/30 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-2">
                        <BookOpen className="h-5 w-5 text-primary" />
                      </div>
                      {cls.createdById === user?.id && (
                        <Badge variant="outline" className="text-xs">Creator</Badge>
                      )}
                    </div>
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">{cls.name}</CardTitle>
                    <CardDescription>Prof. {cls.professorName}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => handleLeaveClass(cls.id, cls.name)}>
                      <LogOut className="h-4 w-4 mr-1" />Leave
                    </Button>
                    {cls.createdById === user?.id && (
                      <Button variant="destructive" size="sm" onClick={() => handleDeleteClass(cls.id, cls.name)}>
                        <Trash2 className="h-4 w-4 mr-1" />Delete
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>

        {/* Available Classes */}
        <section>
          <div className="flex items-center gap-2 mb-4">
            <Users className="h-5 w-5 text-muted-foreground" />
            <h2 className="text-xl font-display font-semibold">Available Classes</h2>
            <Badge variant="outline" className="ml-2">{availableClasses.length}</Badge>
          </div>
          
          {availableClasses.length === 0 ? (
            <Card className="border-dashed border-2">
              <CardContent className="py-12 text-center">
                <Users className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
                <p className="text-muted-foreground">No other classes available.</p>
                <p className="text-sm text-muted-foreground">Create one to get started!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {availableClasses.map((cls, index) => (
                <Card 
                  key={cls.id} 
                  className="group hover:shadow-lg hover:border-accent/30 transition-all duration-300 animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardHeader className="pb-3">
                    <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center mb-2">
                      <BookOpen className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <CardTitle className="text-lg group-hover:text-accent transition-colors">{cls.name}</CardTitle>
                    <CardDescription>Prof. {cls.professorName}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" onClick={() => handleJoinClass(cls.id, cls.name)} className="w-full">
                      <Plus className="h-4 w-4 mr-1" />Join Class
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
