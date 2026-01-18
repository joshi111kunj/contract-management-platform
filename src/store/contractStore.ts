import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { 
  Blueprint, 
  Contract, 
  ContractStatus, 
  FieldMetadata, 
  FieldValue, 
  VALID_TRANSITIONS 
} from '@/types/contract';

interface ContractStore {
  blueprints: Blueprint[];
  contracts: Contract[];
  
  // Blueprint actions
  addBlueprint: (blueprint: Omit<Blueprint, 'id' | 'createdAt' | 'updatedAt'>) => Blueprint;
  updateBlueprint: (id: string, updates: Partial<Blueprint>) => void;
  deleteBlueprint: (id: string) => void;
  updateBlueprintFields: (id: string, fields: FieldMetadata[]) => void;
  
  // Contract actions
  createContractFromBlueprint: (blueprintId: string, name: string) => Contract | null;
  updateContractFieldValues: (id: string, fieldValues: FieldValue[]) => void;
  transitionContractStatus: (id: string, newStatus: ContractStatus) => boolean;
  deleteContract: (id: string) => void;
  
  // Helpers
  getBlueprintById: (id: string) => Blueprint | undefined;
  getContractById: (id: string) => Contract | undefined;
  canTransition: (contractId: string, newStatus: ContractStatus) => boolean;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

export const useContractStore = create<ContractStore>()(
  persist(
    (set, get) => ({
      blueprints: [],
      contracts: [],

      addBlueprint: (blueprintData) => {
        const blueprint: Blueprint = {
          ...blueprintData,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((state) => ({ blueprints: [...state.blueprints, blueprint] }));
        return blueprint;
      },

      updateBlueprint: (id, updates) => {
        set((state) => ({
          blueprints: state.blueprints.map((bp) =>
            bp.id === id ? { ...bp, ...updates, updatedAt: new Date().toISOString() } : bp
          ),
        }));
      },

      deleteBlueprint: (id) => {
        set((state) => ({
          blueprints: state.blueprints.filter((bp) => bp.id !== id),
        }));
      },

      updateBlueprintFields: (id, fields) => {
        set((state) => ({
          blueprints: state.blueprints.map((bp) =>
            bp.id === id ? { ...bp, fields, updatedAt: new Date().toISOString() } : bp
          ),
        }));
      },

      createContractFromBlueprint: (blueprintId, name) => {
        const blueprint = get().getBlueprintById(blueprintId);
        if (!blueprint) return null;

        const contract: Contract = {
          id: generateId(),
          name,
          blueprintId,
          blueprintName: blueprint.name,
          status: 'created',
          fieldValues: blueprint.fields.map((field) => ({
            fieldId: field.id,
            value: field.type === 'checkbox' ? false : null,
          })),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({ contracts: [...state.contracts, contract] }));
        return contract;
      },

      updateContractFieldValues: (id, fieldValues) => {
        const contract = get().getContractById(id);
        if (!contract || contract.status === 'locked' || contract.status === 'revoked') return;

        set((state) => ({
          contracts: state.contracts.map((c) =>
            c.id === id ? { ...c, fieldValues, updatedAt: new Date().toISOString() } : c
          ),
        }));
      },

      transitionContractStatus: (id, newStatus) => {
        const contract = get().getContractById(id);
        if (!contract) return false;

        const validTransitions = VALID_TRANSITIONS[contract.status];
        if (!validTransitions.includes(newStatus)) return false;

        const timestamp = new Date().toISOString();
        const timestampField: Partial<Contract> = {};

        switch (newStatus) {
          case 'approved':
            timestampField.approvedAt = timestamp;
            break;
          case 'sent':
            timestampField.sentAt = timestamp;
            break;
          case 'signed':
            timestampField.signedAt = timestamp;
            break;
          case 'locked':
            timestampField.lockedAt = timestamp;
            break;
          case 'revoked':
            timestampField.revokedAt = timestamp;
            break;
        }

        set((state) => ({
          contracts: state.contracts.map((c) =>
            c.id === id
              ? { ...c, status: newStatus, ...timestampField, updatedAt: timestamp }
              : c
          ),
        }));

        return true;
      },

      deleteContract: (id) => {
        set((state) => ({
          contracts: state.contracts.filter((c) => c.id !== id),
        }));
      },

      getBlueprintById: (id) => get().blueprints.find((bp) => bp.id === id),
      
      getContractById: (id) => get().contracts.find((c) => c.id === id),

      canTransition: (contractId, newStatus) => {
        const contract = get().getContractById(contractId);
        if (!contract) return false;
        return VALID_TRANSITIONS[contract.status].includes(newStatus);
      },
    }),
    {
      name: 'contract-store',
    }
  )
);
