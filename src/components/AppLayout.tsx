/**
 * Shared App Layout with Sidebar Navigation
 */

import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useClasses } from '@/hooks/useClasses';
import { useAssignments } from '@/hooks/useAssignments';
import { useTodos } from '@/hooks/useTodos';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  CheckSquare,
  User,
  LogOut,
  GraduationCap,
  AlertTriangle,
  Clock,
} from 'lucide-react';

interface AppLayoutProps {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
  headerActions?: React.ReactNode;
}

function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, college, logout } = useAuth();
  const { userClasses } = useClasses();
  const { upcomingAssignments, overdueAssignments } = useAssignments();
  const { stats: todoStats } = useTodos();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = [
    {
      title: 'Dashboard',
      url: '/dashboard',
      icon: LayoutDashboard,
      badge: null,
      isWarning: false,
      isDestructive: false,
      badgeIcon: null as typeof AlertTriangle | null,
    },
    {
      title: 'Classes',
      url: '/classes',
      icon: BookOpen,
      badge: userClasses.length > 0 ? userClasses.length : null,
      isWarning: false,
      isDestructive: false,
      badgeIcon: null as typeof AlertTriangle | null,
    },
    {
      title: 'Assignments',
      url: '/assignments',
      icon: ClipboardList,
      badge: overdueAssignments.length > 0 ? overdueAssignments.length : upcomingAssignments.length > 0 ? upcomingAssignments.length : null,
      isWarning: upcomingAssignments.length > 0 && overdueAssignments.length === 0,
      isDestructive: overdueAssignments.length > 0,
      badgeIcon: overdueAssignments.length > 0 ? AlertTriangle : upcomingAssignments.length > 0 ? Clock : null,
    },
    {
      title: 'To-Do',
      url: '/todos',
      icon: CheckSquare,
      badge: todoStats.pending + todoStats.inProgress > 0 ? todoStats.pending + todoStats.inProgress : null,
      isWarning: false,
      isDestructive: false,
      badgeIcon: null as typeof AlertTriangle | null,
    },
    {
      title: 'Profile',
      url: '/profile',
      icon: User,
      badge: null,
      isWarning: false,
      isDestructive: false,
      badgeIcon: null as typeof AlertTriangle | null,
    },
  ];

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <Link to="/dashboard" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center transition-transform group-hover:scale-105">
            <GraduationCap className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div className="flex flex-col">
            <span className="font-display text-lg font-bold text-sidebar-foreground">EduTrack</span>
            <span className="text-xs text-sidebar-foreground/60 truncate max-w-[140px]">{college?.code}</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="p-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = location.pathname === item.url;
                const Icon = item.icon;
                const BadgeIcon = item.badgeIcon;
                
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      className={`h-11 px-3 transition-all ${
                        isActive 
                          ? 'bg-sidebar-accent text-sidebar-primary font-medium' 
                          : 'text-sidebar-foreground/80 hover:text-sidebar-foreground hover:bg-sidebar-accent/50'
                      }`}
                    >
                      <Link to={item.url} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Icon className={`h-5 w-5 ${isActive ? 'text-sidebar-primary' : ''}`} />
                          <span>{item.title}</span>
                        </div>
                        {item.badge !== null && (
                          <span
                            className={`text-xs font-medium px-1.5 py-0.5 rounded-full min-w-5 h-5 flex items-center justify-center ${
                              item.isDestructive 
                                ? 'bg-destructive text-destructive-foreground animate-pulse' 
                                : item.isWarning
                                ? 'bg-warning text-warning-foreground'
                                : 'bg-sidebar-primary/20 text-sidebar-primary'
                            }`}
                          >
                            {BadgeIcon && <BadgeIcon className="h-3 w-3 mr-0.5" />}
                            {item.badge}
                          </span>
                        )}
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-9 h-9 rounded-full bg-sidebar-accent flex items-center justify-center">
            <User className="h-4 w-4 text-sidebar-foreground" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-sidebar-foreground truncate">{user?.name}</p>
            <p className="text-xs text-sidebar-foreground/60 truncate">@{user?.username}</p>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={handleLogout}
          className="w-full justify-start text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </SidebarFooter>
    </Sidebar>
  );
}

export function AppLayout({ children, title, subtitle, headerActions }: AppLayoutProps) {
  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background">
        <AppSidebar />
        <div className="flex-1 flex flex-col min-w-0">
          {/* Header */}
          <header className="sticky top-0 z-10 border-b bg-card/80 backdrop-blur-sm">
            <div className="flex items-center justify-between px-4 lg:px-6 py-3">
              <div className="flex items-center gap-3">
                <SidebarTrigger className="lg:hidden" />
                <div>
                  <h1 className="text-xl lg:text-2xl font-display font-bold text-foreground">{title}</h1>
                  {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
                </div>
              </div>
              {headerActions && <div className="flex items-center gap-2">{headerActions}</div>}
            </div>
          </header>
          
          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
