import { useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContractStore } from '@/store/contractStore';
import { ContractStatus, FieldValue, VALID_TRANSITIONS, STATUS_LABELS } from '@/types/contract';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { 
  ArrowLeft, 
  CheckCircle2, 
  Send, 
  PenTool, 
  Lock, 
  XCircle,
  Calendar,
  FileStack,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ACTION_CONFIG: Record<ContractStatus, { 
  label: string; 
  icon: React.ComponentType<{ className?: string }>;
  variant: 'default' | 'destructive' | 'outline' | 'secondary';
  description: string;
}> = {
  approved: {
    label: 'Approve',
    icon: CheckCircle2,
    variant: 'default',
    description: 'Approve this contract to proceed to sending',
  },
  sent: {
    label: 'Send',
    icon: Send,
    variant: 'default',
    description: 'Send this contract for signing',
  },
  signed: {
    label: 'Mark as Signed',
    icon: PenTool,
    variant: 'default',
    description: 'Mark this contract as signed',
  },
  locked: {
    label: 'Lock',
    icon: Lock,
    variant: 'secondary',
    description: 'Lock this contract to prevent further changes',
  },
  revoked: {
    label: 'Revoke',
    icon: XCircle,
    variant: 'destructive',
    description: 'Revoke this contract - this action cannot be undone',
  },
  created: {
    label: 'Created',
    icon: FileStack,
    variant: 'outline',
    description: '',
  },
};

export function ContractDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { 
    getContractById, 
    getBlueprintById, 
    updateContractFieldValues, 
    transitionContractStatus 
  } = useContractStore();

  const contract = getContractById(id || '');
  const blueprint = contract ? getBlueprintById(contract.blueprintId) : null;

  const [pendingTransition, setPendingTransition] = useState<ContractStatus | null>(null);

  if (!contract) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-md mx-auto text-center py-12">
          <h2 className="text-2xl font-bold mb-2">Contract not found</h2>
          <p className="text-muted-foreground mb-6">
            The contract you're looking for doesn't exist or has been deleted.
          </p>
          <Button onClick={() => navigate('/contracts')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Contracts
          </Button>
        </div>
      </div>
    );
  }

  const isEditable = contract.status !== 'locked' && contract.status !== 'revoked';
  const availableTransitions = VALID_TRANSITIONS[contract.status];

  const handleFieldChange = (fieldId: string, value: string | boolean) => {
    if (!isEditable) return;
    const newFieldValues = contract.fieldValues.map(fv =>
      fv.fieldId === fieldId ? { ...fv, value } : fv
    );
    updateContractFieldValues(contract.id, newFieldValues);
  };

  const handleTransition = (newStatus: ContractStatus) => {
    transitionContractStatus(contract.id, newStatus);
    setPendingTransition(null);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getFieldValue = (fieldId: string) => {
    return contract.fieldValues.find(fv => fv.fieldId === fieldId)?.value;
  };

  const getFieldMeta = (fieldId: string) => {
    return blueprint?.fields.find(f => f.id === fieldId);
  };

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/contracts')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold">{contract.name}</h1>
              <StatusBadge status={contract.status} />
            </div>
            <p className="text-muted-foreground mt-1">
              Based on: {contract.blueprintName}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Main Content */}
        <div className="col-span-8">
          {/* Fields */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-xl border border-border p-6"
          >
            <h2 className="text-lg font-semibold mb-6">Contract Fields</h2>
            
            {blueprint?.fields.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>This contract has no fields to fill in.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {contract.fieldValues.map((fieldValue) => {
                  const fieldMeta = getFieldMeta(fieldValue.fieldId);
                  if (!fieldMeta) return null;

                  return (
                    <div key={fieldValue.fieldId} className="space-y-2">
                      <Label className="flex items-center gap-2">
                        {fieldMeta.label}
                        {fieldMeta.required && (
                          <span className="text-destructive text-xs">*</span>
                        )}
                      </Label>
                      
                      {fieldMeta.type === 'text' && (
                        <Input
                          value={(fieldValue.value as string) || ''}
                          onChange={(e) => handleFieldChange(fieldValue.fieldId, e.target.value)}
                          disabled={!isEditable}
                          placeholder={`Enter ${fieldMeta.label.toLowerCase()}`}
                        />
                      )}

                      {fieldMeta.type === 'date' && (
                        <Input
                          type="date"
                          value={(fieldValue.value as string) || ''}
                          onChange={(e) => handleFieldChange(fieldValue.fieldId, e.target.value)}
                          disabled={!isEditable}
                        />
                      )}

                      {fieldMeta.type === 'signature' && (
                        <div className={cn(
                          'h-20 border rounded-lg flex items-center justify-center',
                          isEditable ? 'border-dashed border-muted-foreground/30 hover:border-muted-foreground/50 cursor-pointer' : 'bg-muted',
                          fieldValue.value && 'border-solid border-border bg-muted'
                        )}>
                          {fieldValue.value ? (
                            <span className="font-mono text-lg italic">{fieldValue.value as string}</span>
                          ) : (
                            <span className="text-muted-foreground text-sm">
                              {isEditable ? 'Click to sign' : 'No signature'}
                            </span>
                          )}
                          {isEditable && !fieldValue.value && (
                            <Input
                              className="absolute opacity-0 w-full h-full cursor-pointer"
                              placeholder="Type your signature"
                              onFocus={(e) => {
                                const sig = prompt('Enter your signature:');
                                if (sig) handleFieldChange(fieldValue.fieldId, sig);
                                e.target.blur();
                              }}
                            />
                          )}
                        </div>
                      )}

                      {fieldMeta.type === 'checkbox' && (
                        <div className="flex items-center gap-3">
                          <Checkbox
                            checked={fieldValue.value as boolean}
                            onCheckedChange={(checked) => handleFieldChange(fieldValue.fieldId, checked as boolean)}
                            disabled={!isEditable}
                          />
                          <span className="text-sm text-muted-foreground">
                            {fieldValue.value ? 'Checked' : 'Not checked'}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="col-span-4 space-y-6">
          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-xl border border-border p-6"
          >
            <h3 className="font-semibold mb-4">Actions</h3>
            
            {availableTransitions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No actions available. This contract is {contract.status}.
              </p>
            ) : (
              <div className="space-y-3">
                {availableTransitions.map((status) => {
                  const config = ACTION_CONFIG[status];
                  const Icon = config.icon;
                  
                  return (
                    <Button
                      key={status}
                      variant={config.variant}
                      className="w-full justify-start"
                      onClick={() => setPendingTransition(status)}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {config.label}
                    </Button>
                  );
                })}
              </div>
            )}
          </motion.div>

          {/* Timeline */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-xl border border-border p-6"
          >
            <h3 className="font-semibold mb-4">Timeline</h3>
            <div className="space-y-4">
              <TimelineItem
                label="Created"
                date={formatDate(contract.createdAt)}
                isActive
              />
              <TimelineItem
                label="Approved"
                date={formatDate(contract.approvedAt)}
                isActive={!!contract.approvedAt}
              />
              <TimelineItem
                label="Sent"
                date={formatDate(contract.sentAt)}
                isActive={!!contract.sentAt}
              />
              <TimelineItem
                label="Signed"
                date={formatDate(contract.signedAt)}
                isActive={!!contract.signedAt}
              />
              <TimelineItem
                label="Locked"
                date={formatDate(contract.lockedAt)}
                isActive={!!contract.lockedAt}
                isLast
              />
              {contract.revokedAt && (
                <TimelineItem
                  label="Revoked"
                  date={formatDate(contract.revokedAt)}
                  isActive
                  isRevoked
                  isLast
                />
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Transition Confirmation Dialog */}
      <AlertDialog open={!!pendingTransition} onOpenChange={() => setPendingTransition(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingTransition && ACTION_CONFIG[pendingTransition].label} Contract?
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingTransition && ACTION_CONFIG[pendingTransition].description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => pendingTransition && handleTransition(pendingTransition)}
              className={cn(
                pendingTransition === 'revoked' && 'bg-destructive text-destructive-foreground hover:bg-destructive/90'
              )}
            >
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function TimelineItem({ 
  label, 
  date, 
  isActive, 
  isLast = false,
  isRevoked = false 
}: { 
  label: string; 
  date: string; 
  isActive: boolean;
  isLast?: boolean;
  isRevoked?: boolean;
}) {
  return (
    <div className="relative flex gap-3">
      {!isLast && (
        <div className={cn(
          'absolute left-[7px] top-4 w-0.5 h-full',
          isActive ? 'bg-primary' : 'bg-border'
        )} />
      )}
      <div className={cn(
        'w-4 h-4 rounded-full border-2 flex-shrink-0 mt-0.5',
        isActive 
          ? isRevoked 
            ? 'bg-destructive border-destructive' 
            : 'bg-primary border-primary'
          : 'bg-background border-border'
      )} />
      <div className="flex-1 min-w-0">
        <p className={cn(
          'font-medium text-sm',
          !isActive && 'text-muted-foreground'
        )}>
          {label}
        </p>
        <p className="text-xs text-muted-foreground">{date}</p>
      </div>
    </div>
  );
}
