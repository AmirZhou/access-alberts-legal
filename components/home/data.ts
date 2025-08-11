// Mock data for home screen components
import { QuickAccessItem, LegalResource, TabItem } from './types';

export const quickAccessData: QuickAccessItem[] = [
  {
    id: 'legal-aid',
    title: 'Legal Aid',
    imageUrl: require('../../assets/images/carousel/legal-aid.jpg'),
    route: '/legal-aid'
  },
  {
    id: 'family-law',
    title: 'Family Law',
    imageUrl: require('../../assets/images/carousel/family-law.jpg.webp'),
    route: '/family-law'
  },
  {
    id: 'immigration',
    title: 'Immigration',
    imageUrl: require('../../assets/images/carousel/immigration.png'),
    route: '/immigration'
  }
];

export const legalResourcesData: LegalResource[] = [
  {
    id: 'criminal-law',
    title: 'Criminal Law',
    description: 'Defense, rights, and procedures',
    icon: 'Scale',
    route: '/criminal-law'
  },
  {
    id: 'housing-law',
    title: 'Housing Law',
    description: 'Tenancy, disputes, and evictions',
    icon: 'Home',
    route: '/housing-law'
  },
  {
    id: 'family-law-resources',
    title: 'Family Law',
    description: 'Divorce, custody, and support',
    icon: 'Users',
    route: '/family-law-resources'
  },
  {
    id: 'employment-law',
    title: 'Employment Law',
    description: 'Workplace rights and disputes',
    icon: 'Briefcase',
    route: '/employment-law'
  },
  {
    id: 'traffic-law',
    title: 'Traffic Law',
    description: 'Violations, licenses, and penalties',
    icon: 'Car',
    route: '/traffic-law'
  },
  {
    id: 'health-law',
    title: 'Health Law',
    description: 'Medical rights and healthcare',
    icon: 'Heart',
    route: '/health-law'
  }
];

export const tabsData: TabItem[] = [
  {
    id: 'home',
    label: 'Home',
    icon: 'Home',
    route: '/',
    isActive: true
  },
  {
    id: 'resources',
    label: 'Resources',
    icon: 'BookOpen',
    route: '/resources',
    isActive: false
  },
  {
    id: 'help',
    label: 'Help',
    icon: 'HelpCircle',
    route: '/help',
    isActive: false
  },
  {
    id: 'profile',
    label: 'Profile',
    icon: 'User',
    route: '/profile',
    isActive: false
  }
];