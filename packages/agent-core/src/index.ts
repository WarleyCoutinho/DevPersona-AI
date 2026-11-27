export type OperationPolicy = "read_only" | "write_requires_approval";

export type AgentPlan = {
  summary: string;
  affectedFiles: string[];
  commandsToValidate: string[];
  requiresApproval: boolean;
};

export const canExecuteWrite = (input: {
  policy: OperationPolicy;
  userRequestedWrite: boolean;
  planValidated: boolean;
  humanApproved: boolean;
}): boolean => {
  if (input.policy === "read_only") return false;
  return input.userRequestedWrite && input.planValidated && input.humanApproved;
};
