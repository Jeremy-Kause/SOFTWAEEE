// Kumpulan 8 tool agen untuk satu pengguna. Bayar, setujui, tolak, dan refund sengaja bukan tool.
import type { ToolName } from "@buywaee/contracts";
import type { ToolSet } from "ai";
import { createBundleTool } from "./create-bundle";
import { createRepairsTool } from "./create-repairs";
import { getPlanTool } from "./get-plan";
import { listCitiesTool } from "./list-cities";
import type { PlanFunctions } from "./plan-functions";
import { searchAttractionsTool } from "./search-attractions";
import { searchHotelsTool } from "./search-hotels";
import { searchTransportsTool } from "./search-transports";
import { updatePlanTool } from "./update-plan";

// userId berasal dari sesi di server, bukan dari model
export const createTools = (userId: string, plans: PlanFunctions) =>
  ({
    list_cities: listCitiesTool,
    search_transports: searchTransportsTool,
    search_hotels: searchHotelsTool,
    search_attractions: searchAttractionsTool,
    create_bundle: createBundleTool(userId, plans.createBundle),
    get_plan: getPlanTool(userId, plans.getPlan),
    update_plan: updatePlanTool(userId, plans.updatePlan),
    create_repairs: createRepairsTool(userId, plans.createRepairs),
  }) satisfies Record<ToolName, ToolSet[string]>;
