/**
 * Assignments Page - Full CRUD with image upload, filters, and due date reminders
 */

import { useState, useRef, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { format, differenceInDays, differenceInHours } from 'date-fns';
import { useAuth } from '@/contexts/AuthContext';
import { useClasses } from '@/hooks/useClasses';
import { useAssignments } from '@/hooks/useAssignments';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Calendar, Edit, Trash2, Clock, AlertTriangle, ClipboardList, ImageIcon, Filter, Bell, Search, ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';
import type { Assignment } from '@/types';

type StatusFilter = 'all' | 'upcoming' | 'overdue' | 'due-soon';
type SortField = 'dueDate' | 'title' | 'createdAt';
type SortOrder = 'asc' | 'desc';

export default function AssignmentsPage() {
  const { user } = useAuth();
  const { userClasses } = useClasses();
  const { userAssignments, upcomingAssignments, overdueAssignments, canEdit, createAssignment, updateAssignment, deleteAssignment, getClassName } = useAssignments();
  const { toast } = useToast();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  const [formData, setFormData] = useState({ title: '', description: '', classId: '', professorName: '', dueDate: '' });
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter & search states
  const [classFilter, setClassFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');

  // Filtered and sorted assignments
  const filteredAssignments = useMemo(() => {
    let filtered = [...userAssignments];
    
    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(query) ||
        a.description?.toLowerCase().includes(query) ||
        a.professorName?.toLowerCase().includes(query) ||
        getClassName(a.classId).toLowerCase().includes(query)
      );
    }
    
    // Filter by class
    if (classFilter !== 'all') {
      filtered = filtered.filter(a => a.classId === classFilter);
    }
    
    // Filter by status
    const now = new Date();
    if (statusFilter === 'overdue') {
      filtered = filtered.filter(a => new Date(a.dueDate) < now);
    } else if (statusFilter === 'upcoming') {
      filtered = filtered.filter(a => {
        const due = new Date(a.dueDate);
        return due >= now;
      });
    } else if (statusFilter === 'due-soon') {
      filtered = filtered.filter(a => {
        const due = new Date(a.dueDate);
        const diffDays = differenceInDays(due, now);
        return diffDays >= 0 && diffDays <= 3;
      });
    }
    
    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;
      if (sortField === 'dueDate') {
        comparison = new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      } else if (sortField === 'title') {
        comparison = a.title.localeCompare(b.title);
      } else if (sortField === 'createdAt') {
        comparison = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });
    
    return filtered;
  }, [userAssignments, classFilter, statusFilter, searchQuery, sortField, sortOrder, getClassName]);

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
  };

  const getSortIcon = (field: SortField) => {
    if (sortField !== field) return <ArrowUpDown className="h-3 w-3" />;
    return sortOrder === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />;
  };

  // Due date reminder helper
  const getDueReminder = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffHours = differenceInHours(due, now);
    const diffDays = differenceInDays(due, now);

    if (diffHours < 0) {
      const overdueDays = Math.abs(diffDays);
      return { text: `${overdueDays} day${overdueDays !== 1 ? 's' : ''} overdue`, urgent: true, warning: false };
    }
    if (diffHours <= 24) {
      return { text: `Due in ${diffHours} hour${diffHours !== 1 ? 's' : ''}!`, urgent: true, warning: false };
    }
    if (diffDays <= 3) {
      return { text: `${diffDays} day${diffDays !== 1 ? 's' : ''} left`, urgent: false, warning: true };
    }
    return { text: `${diffDays} days left`, urgent: false, warning: false };
  };

  const resetForm = () => {
    setFormData({ title: '', description: '', classId: '', professorName: '', dueDate: '' });
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCreate = async () => {
    setIsSubmitting(true);
    const result = await createAssignment({ ...formData, image: selectedImage || undefined });
    if (result.success) {
      toast({ title: 'Assignment created!' });
      resetForm();
      setIsCreateOpen(false);
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  const handleUpdate = async () => {
    if (!editingAssignment) return;
    setIsSubmitting(true);
    const result = await updateAssignment(editingAssignment.id, { ...formData, image: selectedImage || undefined });
    if (result.success) {
      toast({ title: 'Assignment updated!' });
      resetForm();
      setEditingAssignment(null);
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
    setIsSubmitting(false);
  };

  const handleDelete = (id: string) => {
    const result = deleteAssignment(id);
    if (result.success) {
      toast({ title: 'Assignment deleted' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const openEdit = (assignment: Assignment) => {
    setFormData({
      title: assignment.title,
      description: assignment.description,
      classId: assignment.classId,
      professorName: assignment.professorName,
      dueDate: assignment.dueDate.split('T')[0],
    });
    setEditingAssignment(assignment);
  };

  const getDueBadge = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffDays = Math.ceil((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return (
      <Badge variant="destructive" className="animate-pulse">
        <AlertTriangle className="h-3 w-3 mr-1" />Overdue
      </Badge>
    );
    if (diffDays <= 3) return (
      <Badge className="bg-warning text-warning-foreground">
        <Clock className="h-3 w-3 mr-1" />Due Soon
      </Badge>
    );
    return (
      <Badge variant="secondary">
        <Calendar className="h-3 w-3 mr-1" />{format(due, 'MMM d')}
      </Badge>
    );
  };

  const clearFilters = () => {
    setClassFilter('all');
    setStatusFilter('all');
    setSearchQuery('');
  };

  const hasActiveFilters = classFilter !== 'all' || statusFilter !== 'all' || searchQuery.trim() !== '';

  const headerActions = (
    <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm(); }}>
      <DialogTrigger asChild>
        <Button size="sm" disabled={userClasses.length === 0}>
          <Plus className="h-4 w-4 mr-2" />Add Assignment
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New Assignment</DialogTitle>
          <DialogDescription>Add an assignment visible to all class members.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Title *</Label>
            <Input placeholder="Assignment title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="Details about the assignment..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Class *</Label>
              <Select value={formData.classId} onValueChange={(v) => setFormData({ ...formData, classId: v })}>
                <SelectTrigger><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent>
                  {userClasses.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Due Date *</Label>
              <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
            </div>
          </div>
          <div className="space-y-2">
            <Label>Professor</Label>
            <Input placeholder="Professor name" value={formData.professorName} onChange={(e) => setFormData({ ...formData, professorName: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Image (optional)</Label>
            <Input ref={fileInputRef} type="file" accept="image/*" onChange={(e) => setSelectedImage(e.target.files?.[0] || null)} />
            <p className="text-xs text-muted-foreground">Max 5MB. JPEG, PNG, GIF, WebP only.</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>Cancel</Button>
          <Button onClick={handleCreate} disabled={isSubmitting}>{isSubmitting ? 'Creating...' : 'Create'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <AppLayout 
      title="Assignments" 
      subtitle={`${userAssignments.length} total • ${upcomingAssignments.length} upcoming${overdueAssignments.length > 0 ? ` • ${overdueAssignments.length} overdue` : ''}`}
      headerActions={headerActions}
    >
      <div className="p-4 lg:p-6 animate-fade-in space-y-4">
        {/* Search & Filters Section */}
        {userClasses.length > 0 && userAssignments.length > 0 && (
          <Card className="border-muted">
            <CardContent className="py-4 space-y-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search assignments by title, description, professor, or class..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Filter className="h-4 w-4" />
                  <span className="text-sm font-medium">Filters</span>
                </div>
                
                <Select value={classFilter} onValueChange={setClassFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="All Classes" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Classes</SelectItem>
                    {userClasses.map((cls) => (
                      <SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="All Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="due-soon">Due Soon (3 days)</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                  </SelectContent>
                </Select>

                <div className="flex items-center gap-1 border-l pl-4 ml-2">
                  <span className="text-sm text-muted-foreground mr-2">Sort:</span>
                  <Button 
                    variant={sortField === 'dueDate' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    onClick={() => toggleSort('dueDate')}
                    className="h-8 gap-1"
                  >
                    Due Date {getSortIcon('dueDate')}
                  </Button>
                  <Button 
                    variant={sortField === 'title' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    onClick={() => toggleSort('title')}
                    className="h-8 gap-1"
                  >
                    Title {getSortIcon('title')}
                  </Button>
                  <Button 
                    variant={sortField === 'createdAt' ? 'secondary' : 'ghost'} 
                    size="sm" 
                    onClick={() => toggleSort('createdAt')}
                    className="h-8 gap-1"
                  >
                    Created {getSortIcon('createdAt')}
                  </Button>
                </div>

                {hasActiveFilters && (
                  <Button variant="ghost" size="sm" onClick={clearFilters}>
                    Clear All
                  </Button>
                )}

                <div className="ml-auto text-sm text-muted-foreground">
                  Showing {filteredAssignments.length} of {userAssignments.length}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Due Date Reminders Banner */}
        {overdueAssignments.length > 0 && statusFilter !== 'upcoming' && (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="py-3">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-full bg-destructive/10">
                  <Bell className="h-5 w-5 text-destructive animate-pulse" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-destructive">
                    {overdueAssignments.length} overdue assignment{overdueAssignments.length !== 1 ? 's' : ''}!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {overdueAssignments.slice(0, 2).map(a => a.title).join(', ')}
                    {overdueAssignments.length > 2 && ` and ${overdueAssignments.length - 2} more`}
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setStatusFilter('overdue')}>
                  View Overdue
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {userClasses.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground text-lg mb-2">Join a class first to see and create assignments.</p>
              <Link to="/classes">
                <Button className="mt-4">Go to Classes</Button>
              </Link>
            </CardContent>
          </Card>
        ) : filteredAssignments.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <ClipboardList className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              {hasActiveFilters ? (
                <>
                  <p className="text-muted-foreground text-lg">No assignments match your filters.</p>
                  <Button variant="outline" className="mt-4" onClick={clearFilters}>Clear Filters</Button>
                </>
              ) : (
                <>
                  <p className="text-muted-foreground text-lg">No assignments yet.</p>
                  <p className="text-sm text-muted-foreground mt-1">Create one to get started!</p>
                </>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssignments.map((a, index) => {
              const reminder = getDueReminder(a.dueDate);
              return (
                <Card 
                  key={a.id} 
                  className="group flex flex-col hover:shadow-lg transition-all duration-300 animate-fade-in overflow-hidden"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  {a.imageData ? (
                    <div className="aspect-video bg-muted overflow-hidden">
                      <img src={a.imageData} alt={a.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-primary/5 to-accent/10 flex items-center justify-center">
                      <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg leading-tight group-hover:text-primary transition-colors">{a.title}</CardTitle>
                      {getDueBadge(a.dueDate)}
                    </div>
                    <CardDescription>{getClassName(a.classId)} • {a.professorName || 'No professor'}</CardDescription>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-2">
                    <p className="text-sm text-muted-foreground line-clamp-2">{a.description || 'No description'}</p>
                    {/* Due Date Reminder */}
                    <div className={`flex items-center gap-2 text-sm rounded-md px-2 py-1 ${
                      reminder.urgent ? 'bg-destructive/10 text-destructive' : 
                      reminder.warning ? 'bg-warning/10 text-warning-foreground' : 
                      'bg-muted text-muted-foreground'
                    }`}>
                      <Clock className="h-3.5 w-3.5" />
                      <span className="font-medium">{reminder.text}</span>
                    </div>
                  </CardContent>
                  {canEdit(a) && (
                    <CardFooter className="pt-0 gap-2 border-t bg-muted/30">
                      <Button variant="outline" size="sm" onClick={() => openEdit(a)}>
                        <Edit className="h-4 w-4 mr-1" />Edit
                      </Button>
                      <Button variant="destructive" size="sm" onClick={() => handleDelete(a.id)}>
                        <Trash2 className="h-4 w-4 mr-1" />Delete
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingAssignment} onOpenChange={(open) => { if (!open) { setEditingAssignment(null); resetForm(); } }}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Assignment</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Title *</Label>
              <Input value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Class *</Label>
                <Select value={formData.classId} onValueChange={(v) => setFormData({ ...formData, classId: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {userClasses.map((cls) => (<SelectItem key={cls.id} value={cls.id}>{cls.name}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Due Date *</Label>
                <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>New Image (optional)</Label>
              <Input type="file" accept="image/*" onChange={(e) => setSelectedImage(e.target.files?.[0] || null)} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingAssignment(null); resetForm(); }}>Cancel</Button>
            <Button onClick={handleUpdate} disabled={isSubmitting}>{isSubmitting ? 'Saving...' : 'Save'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
