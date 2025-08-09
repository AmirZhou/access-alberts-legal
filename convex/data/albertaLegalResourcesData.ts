/**
 * Comprehensive Alberta Legal Resources Data
 * 
 * This file consolidates all Alberta legal resources data including:
 * - Emergency legal services
 * - Legal Aid Alberta offices
 * - Alberta government legal resources
 * - Community legal clinics and services
 */

import { emergencyLegalServices } from './emergencyLegalServices';
import { legalAidAlbertaOffices } from './legalAidAlbertaOffices';
import { albertaGovernmentResources } from './albertaGovernmentResources';
import { communityLegalServices } from './communityLegalServices';

// Combine all legal resources data
export const albertaLegalResourcesData = [
  ...emergencyLegalServices,
  ...legalAidAlbertaOffices,
  ...albertaGovernmentResources,
  ...communityLegalServices,
];

// Export individual data sets for specific use cases
export {
  emergencyLegalServices,
  legalAidAlbertaOffices,
  albertaGovernmentResources,
  communityLegalServices,
};

// Data statistics
export const dataStats = {
  totalResources: albertaLegalResourcesData.length,
  emergencyServices: emergencyLegalServices.length,
  legalAidOffices: legalAidAlbertaOffices.length,
  governmentResources: albertaGovernmentResources.length,
  communityServices: communityLegalServices.length,
};

// Helper function to get resources by category
export const getResourcesByCategory = (category: string) => {
  return albertaLegalResourcesData.filter(resource => resource.category === category);
};

// Helper function to get emergency resources
export const getEmergencyResources = () => {
  return albertaLegalResourcesData.filter(resource => resource.isEmergency === true);
};

// Helper function to get free resources
export const getFreeResources = () => {
  return albertaLegalResourcesData.filter(resource => resource.isFree === true);
};

// Helper function to get resources by service area
export const getResourcesByServiceArea = (serviceArea: string) => {
  return albertaLegalResourcesData.filter(resource => 
    resource.serviceArea?.toLowerCase().includes(serviceArea.toLowerCase())
  );
};