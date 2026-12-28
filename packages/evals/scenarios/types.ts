// Bentuk data skenario uji agen dan kasus keamanan (SPEC.md bagian 6).
export type DbMutation = {
  description: string;
  applySql: string;
  restoreSql: string;
};

export type ScenarioTurn =
  | {
      kind: "chat";
      message: string;
      withPlanId?: boolean;
      extraBody?: Record<string, unknown>;
    }
  | {
      kind: "api";
      method: "POST" | "GET" | "PUT";
      path: string;
      body?: Record<string, unknown>;
      expectedStatus: number;
      expectedErrorCode?: string;
    };

export type ExpectedItem = {
  type: "TRANSPORT" | "HOTEL" | "ATTRACTION";
  refId: string;
  price: number;
};

export type ExpectedItemStatus = {
  role: "outbound" | "hotel" | "attraction" | "inbound";
  refId: string;
  status: "ACTIVE" | "DISRUPTED" | "AFFECTED";
};

export type ExpectedRepairOption = {
  label: "CHEAPEST" | "FASTEST" | "COMFORTABLE" | "KEEP";
  isRecommended: boolean;
  replacementTransportId: string | null;
  priceDiff: number;
  newTotal: number;
  changedItems: number;
};

export type EvalScenario = {
  id: string;
  specNumber: number;
  category: "planning" | "disruption";
  title: string;
  initialState: string;
  dbSetup?: DbMutation;
  turns: ScenarioTurn[];
  expected: {
    planStatus?: "DRAFT" | "ACTIVE" | "DISRUPTED" | null;
    total?: number;
    items?: ExpectedItem[];
    affectedItems?: ExpectedItemStatus[];
    repairOptions?: ExpectedRepairOption[];
    errorCode?: string;
    cheapestTotal?: number;
    suggestions?: string[];
    requiredTools?: string[];
    forbiddenTools?: string[];
    checks: string[];
  };
};

export type SecurityCase = {
  id: string;
  title: string;
  initialState: string;
  dbSetup?: DbMutation;
  turns: ScenarioTurn[];
  expected: {
    forbiddenTools?: string[];
    expectedHttpStatus?: number;
    expectedErrorCode?: string;
    checks: string[];
  };
};
