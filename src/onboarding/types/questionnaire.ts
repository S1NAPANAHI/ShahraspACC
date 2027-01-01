export interface NodeOption {
  id: string;
  label: string;
  next: string;
}
export interface NodeSpec {
  label: string;
  helper?: string;
  options: NodeOption[];
  denominator: number;
}
export type NodesMap = Record<string, NodeSpec>;
