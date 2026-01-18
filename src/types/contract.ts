export type FieldType = 'text' | 'date' | 'signature' | 'checkbox';

export interface FieldMetadata {
  id: string;
  type: FieldType;
  label: string;
  position: { x: number; y: number };
  width: number;
  height: number;
  required: boolean;
}

export interface Blueprint {
  id: string;
  name: string;
  description: string;
  fields: FieldMetadata[];
  createdAt: string;
  updatedAt: string;
}

export type ContractStatus = 
  | 'created' 
  | 'approved' 
  | 'sent' 
  | 'signed' 
  | 'locked' 
  | 'revoked';

export interface FieldValue {
  fieldId: string;
  value: string | boolean | null;
}

export interface Contract {
  id: string;
  name: string;
  blueprintId: string;
  blueprintName: string;
  status: ContractStatus;
  fieldValues: FieldValue[];
  createdAt: string;
  updatedAt: string;
  approvedAt?: string;
  sentAt?: string;
  signedAt?: string;
  lockedAt?: string;
  revokedAt?: string;
}

// State machine transitions
export const VALID_TRANSITIONS: Record<ContractStatus, ContractStatus[]> = {
  created: ['approved', 'revoked'],
  approved: ['sent'],
  sent: ['signed', 'revoked'],
  signed: ['locked'],
  locked: [],
  revoked: [],
};

export const STATUS_LABELS: Record<ContractStatus, string> = {
  created: 'Created',
  approved: 'Approved',
  sent: 'Sent',
  signed: 'Signed',
  locked: 'Locked',
  revoked: 'Revoked',
};

export type FilterType = 'all' | 'active' | 'pending' | 'signed';

export const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All Contracts' },
  { value: 'active', label: 'Active' },
  { value: 'pending', label: 'Pending' },
  { value: 'signed', label: 'Signed' },
];
