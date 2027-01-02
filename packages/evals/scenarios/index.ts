// Daftar lengkap 10 skenario uji agen, 2 skenario tambahan beberapa kota, dan 4 kasus keamanan.
import { disruptionScenarios } from "./disruption";
import { multiCityScenarios } from "./multi-city";
import { planningScenarios } from "./planning";
import { securityCases } from "./security";

export { planningScenarios, disruptionScenarios, multiCityScenarios, securityCases };
export const allScenarios = [...planningScenarios, ...disruptionScenarios];
export type * from "./types";
