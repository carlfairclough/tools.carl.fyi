export interface ApiParameterDocumentation {
  name: string;
  type: string;
  description: string;
  optional?: boolean;
  defaultValue?: string;
}

export interface ApiFunctionDocumentation {
  name: string;
  signature: string;
  summary: string;
  remarks: string;
  parameters: readonly ApiParameterDocumentation[];
  returns: string;
  throws?: readonly string[];
  example: string;
}

export interface ToolDocumentation {
  module: string;
  functions: readonly ApiFunctionDocumentation[];
}
