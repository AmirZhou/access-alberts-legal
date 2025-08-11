/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";
import type * as auth from "../auth.js";
import type * as categories from "../categories.js";
import type * as data_albertaGovernmentResources from "../data/albertaGovernmentResources.js";
import type * as data_albertaLawyersData from "../data/albertaLawyersData.js";
import type * as data_albertaLegalResourcesData from "../data/albertaLegalResourcesData.js";
import type * as data_communityLegalServices from "../data/communityLegalServices.js";
import type * as data_criminalLawLawyers from "../data/criminalLawLawyers.js";
import type * as data_emergencyLegalServices from "../data/emergencyLegalServices.js";
import type * as data_employmentCivilLawLawyers from "../data/employmentCivilLawLawyers.js";
import type * as data_familyLawLawyers from "../data/familyLawLawyers.js";
import type * as data_immigrationSpecialtyLawyers from "../data/immigrationSpecialtyLawyers.js";
import type * as data_legalAidAlbertaOffices from "../data/legalAidAlbertaOffices.js";
import type * as http from "../http.js";
import type * as lawyers from "../lawyers.js";
import type * as legalAidServices from "../legalAidServices.js";
import type * as legalResources from "../legalResources.js";
import type * as lib_auth from "../lib/auth.js";
import type * as otp_ResendOTP from "../otp/ResendOTP.js";
import type * as otp_TwilioOTP from "../otp/TwilioOTP.js";
import type * as otp_TwilioSDK from "../otp/TwilioSDK.js";
import type * as otp_VerificationCodeEmail from "../otp/VerificationCodeEmail.js";
import type * as passwordReset_PasswordResetEmail from "../passwordReset/PasswordResetEmail.js";
import type * as passwordReset_ResendOTPPasswordReset from "../passwordReset/ResendOTPPasswordReset.js";
import type * as seedData from "../seedData.js";
import type * as userFavorites from "../userFavorites.js";
import type * as userRecommendations from "../userRecommendations.js";
import type * as userSearchHistory from "../userSearchHistory.js";
import type * as users from "../users.js";

/**
 * A utility for referencing Convex functions in your app's API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
declare const fullApi: ApiFromModules<{
  auth: typeof auth;
  categories: typeof categories;
  "data/albertaGovernmentResources": typeof data_albertaGovernmentResources;
  "data/albertaLawyersData": typeof data_albertaLawyersData;
  "data/albertaLegalResourcesData": typeof data_albertaLegalResourcesData;
  "data/communityLegalServices": typeof data_communityLegalServices;
  "data/criminalLawLawyers": typeof data_criminalLawLawyers;
  "data/emergencyLegalServices": typeof data_emergencyLegalServices;
  "data/employmentCivilLawLawyers": typeof data_employmentCivilLawLawyers;
  "data/familyLawLawyers": typeof data_familyLawLawyers;
  "data/immigrationSpecialtyLawyers": typeof data_immigrationSpecialtyLawyers;
  "data/legalAidAlbertaOffices": typeof data_legalAidAlbertaOffices;
  http: typeof http;
  lawyers: typeof lawyers;
  legalAidServices: typeof legalAidServices;
  legalResources: typeof legalResources;
  "lib/auth": typeof lib_auth;
  "otp/ResendOTP": typeof otp_ResendOTP;
  "otp/TwilioOTP": typeof otp_TwilioOTP;
  "otp/TwilioSDK": typeof otp_TwilioSDK;
  "otp/VerificationCodeEmail": typeof otp_VerificationCodeEmail;
  "passwordReset/PasswordResetEmail": typeof passwordReset_PasswordResetEmail;
  "passwordReset/ResendOTPPasswordReset": typeof passwordReset_ResendOTPPasswordReset;
  seedData: typeof seedData;
  userFavorites: typeof userFavorites;
  userRecommendations: typeof userRecommendations;
  userSearchHistory: typeof userSearchHistory;
  users: typeof users;
}>;
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;
