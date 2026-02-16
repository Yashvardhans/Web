/**
 * Todos Page - Private to-do list with status management
 */

import { useState } from 'react';
import { format } from 'date-fns';
import { useTodos } from '@/hooks/useTodos';
import { AppLayout } from '@/components/AppLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { Plus, Edit, Trash2, Circle, Clock, CheckCircle, ListTodo } from 'lucide-react';
import type { Todo, TodoStatus } from '@/types';

const statusConfig: Record<TodoStatus, { label: string; icon: typeof Circle; color: string; bgColor: string }> = {
  pending: { label: 'Pending', icon: Circle, color: 'text-muted-foreground', bgColor: 'bg-muted' },
  in_progress: { label: 'In Progress', icon: Clock, color: 'text-warning', bgColor: 'bg-warning/10' },
  completed: { label: 'Completed', icon: CheckCircle, color: 'text-success', bgColor: 'bg-success/10' },
};

export default function TodosPage() {
  const { todos, stats, createTodo, updateTodo, toggleStatus, deleteTodo } = useTodos();
  const { toast } = useToast();

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [formData, setFormData] = useState({ task: '', description: '', dueDate: '', status: 'pending' as TodoStatus });

  const resetForm = () => {
    setFormData({ task: '', description: '', dueDate: '', status: 'pending' });
  };

  const handleCreate = () => {
    const result = createTodo(formData);
    if (result.success) {
      toast({ title: 'To-do created!' });
      resetForm();
      setIsCreateOpen(false);
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleUpdate = () => {
    if (!editingTodo) return;
    const result = updateTodo(editingTodo.id, formData);
    if (result.success) {
      toast({ title: 'To-do updated!' });
      resetForm();
      setEditingTodo(null);
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleDelete = (id: string) => {
    const result = deleteTodo(id);
    if (result.success) {
      toast({ title: 'To-do deleted' });
    } else {
      toast({ title: 'Error', description: result.error, variant: 'destructive' });
    }
  };

  const handleToggle = (id: string) => {
    toggleStatus(id);
  };

  const openEdit = (todo: Todo) => {
    setFormData({
      task: todo.task,
      description: todo.description,
      dueDate: todo.dueDate.split('T')[0],
      status: todo.status,
    });
    setEditingTodo(todo);
  };

  const headerActions = (
    <Dialog open={isCreateOpen} onOpenChange={(open) => { setIsCreateOpen(open); if (!open) resetForm(); }}>
      <DialogTrigger asChild>
        <Button size="sm">
          <Plus className="h-4 w-4 mr-2" />Add To-Do
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New To-Do</DialogTitle>
          <DialogDescription>Create a private task only you can see.</DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Task *</Label>
            <Input placeholder="What needs to be done?" value={formData.task} onChange={(e) => setFormData({ ...formData, task: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea placeholder="Additional details..." value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Due Date *</Label>
              <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={formData.status} onValueChange={(v: TodoStatus) => setFormData({ ...formData, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => { setIsCreateOpen(false); resetForm(); }}>Cancel</Button>
          <Button onClick={handleCreate}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return (
    <AppLayout title="Private To-Do" subtitle={`${stats.completed}/${stats.total} completed`} headerActions={headerActions}>
      <div className="p-4 lg:p-6 space-y-6 animate-fade-in">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <Card className="hover:shadow-md transition-shadow">
            <CardContent className="pt-6 text-center">
              <Circle className="h-6 w-6 mx-auto mb-2 text-muted-foreground" />
              <div className="text-3xl font-bold">{stats.pending}</div>
              <p className="text-sm text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow border-warning/30">
            <CardContent className="pt-6 text-center">
              <Clock className="h-6 w-6 mx-auto mb-2 text-warning" />
              <div className="text-3xl font-bold text-warning">{stats.inProgress}</div>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="hover:shadow-md transition-shadow border-success/30">
            <CardContent className="pt-6 text-center">
              <CheckCircle className="h-6 w-6 mx-auto mb-2 text-success" />
              <div className="text-3xl font-bold text-success">{stats.completed}</div>
              <p className="text-sm text-muted-foreground">Completed</p>
            </CardContent>
          </Card>
        </div>

        {/* Todo List */}
        {todos.length === 0 ? (
          <Card className="border-dashed border-2">
            <CardContent className="py-16 text-center">
              <ListTodo className="h-16 w-16 mx-auto text-muted-foreground/50 mb-4" />
              <p className="text-muted-foreground text-lg">No to-dos yet.</p>
              <p className="text-sm text-muted-foreground mt-1">Create one to get started!</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {todos.map((todo, index) => {
              const config = statusConfig[todo.status];
              const Icon = config.icon;
              return (
                <Card 
                  key={todo.id} 
                  className={`transition-all duration-300 hover:shadow-md animate-fade-in ${
                    todo.status === 'completed' ? 'opacity-70' : ''
                  }`}
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <CardContent className="py-4 flex items-center gap-4">
                    <button 
                      onClick={() => handleToggle(todo.id)} 
                      className={`shrink-0 w-10 h-10 rounded-full ${config.bgColor} flex items-center justify-center transition-transform hover:scale-110`}
                    >
                      <Icon className={`h-5 w-5 ${config.color}`} />
                    </button>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className={`font-medium ${todo.status === 'completed' ? 'line-through text-muted-foreground' : ''}`}>
                          {todo.task}
                        </h3>
                        <Badge className={`${config.bgColor} ${config.color} border-0`}>
                          {config.label}
                        </Badge>
                      </div>
                      {todo.description && (
                        <p className="text-sm text-muted-foreground truncate mt-1">{todo.description}</p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        Due: {format(new Date(todo.dueDate), 'MMM d, yyyy')}
                      </p>
                    </div>
                    <div className="flex gap-1 shrink-0">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(todo)} className="hover:bg-muted">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(todo.id)} className="hover:bg-destructive/10">
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingTodo} onOpenChange={(open) => { if (!open) { setEditingTodo(null); resetForm(); } }}>
        <DialogContent>
          <DialogHeader><DialogTitle>Edit To-Do</DialogTitle></DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Task *</Label>
              <Input value={formData.task} onChange={(e) => setFormData({ ...formData, task: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Due Date *</Label>
                <Input type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select value={formData.status} onValueChange={(v: TodoStatus) => setFormData({ ...formData, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditingTodo(null); resetForm(); }}>Cancel</Button>
            <Button onClick={handleUpdate}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
