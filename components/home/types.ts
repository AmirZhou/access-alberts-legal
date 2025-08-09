// Core TypeScript interfaces for home screen components and data models

// Data Models
export interface QuickAccessItem {
    id: string;
    title: string;
    imageUrl: string;
    route: string;
}

export interface LegalResource {
    id: string;
    title: string;
    description: string;
    icon: string;
    route: string;
}

export interface TabItem {
    id: string;
    label: string;
    icon: string;
    route: string;
    isActive: boolean;
}

// Component Props Interfaces
export interface HeaderSectionProps {
    onMenuPress: () => void;
}

export interface SearchInputProps {
    placeholder: string;
    onSearch: (query: string) => void;
    value: string;
    onChangeText: (text: string) => void;
}

export interface SectionTitleProps {
    title: string;
    marginTop?: number;
    marginBottom?: number;
}

export interface QuickAccessCarouselProps {
    items: QuickAccessItem[];
    onItemPress: (item: QuickAccessItem) => void;
}

export interface CarouselCardProps {
    title: string;
    imageUrl: string;
    onPress: () => void;
    width: number;
    height: number;
}

export interface LegalResourcesGridProps {
    resources: LegalResource[];
    onResourcePress: (resource: LegalResource) => void;
}

export interface LegalResourceCardProps {
    title: string;
    description: string;
    icon: string;
    onPress: () => void;
}

export interface BottomTabBarProps {
    tabs: TabItem[];
    onTabPress: (tab: TabItem) => void;
}

// Home Screen Props (route component - no props needed)
export interface HomeScreenProps {
    // No props needed as this is a route component
}