import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContractStore } from '@/store/contractStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, FileStack, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';

export function ContractCreate() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { blueprints, createContractFromBlueprint } = useContractStore();
  
  const preselectedBlueprintId = searchParams.get('blueprintId');
  
  const [name, setName] = useState('');
  const [selectedBlueprintId, setSelectedBlueprintId] = useState(preselectedBlueprintId || '');

  const selectedBlueprint = blueprints.find(b => b.id === selectedBlueprintId);

  const handleCreate = () => {
    if (!name.trim() || !selectedBlueprintId) return;
    
    const contract = createContractFromBlueprint(selectedBlueprintId, name);
    if (contract) {
      navigate(`/contracts/${contract.id}`);
    }
  };

  if (blueprints.length === 0) {
    return (
      <div className="min-h-screen p-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="icon" onClick={() => navigate('/contracts')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">Create Contract</h1>
            <p className="text-muted-foreground">Create a new contract from a blueprint</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-md mx-auto bg-card rounded-xl border border-dashed border-border p-12 text-center"
        >
          <FileStack className="h-16 w-16 mx-auto mb-4 text-muted-foreground/50" />
          <h3 className="text-xl font-semibold mb-2">No blueprints available</h3>
          <p className="text-muted-foreground mb-6">
            You need to create a blueprint first before you can create contracts.
          </p>
          <Button asChild>
            <Link to="/blueprints/new">
              <Plus className="h-4 w-4 mr-2" />
              Create Blueprint
            </Link>
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-8">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => navigate('/contracts')}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Create Contract</h1>
          <p className="text-muted-foreground">Create a new contract from a blueprint</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-lg mx-auto"
      >
        <div className="bg-card rounded-xl border border-border p-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="contract-name">Contract Name</Label>
            <Input
              id="contract-name"
              placeholder="e.g., Acme Corp Service Agreement"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="blueprint-select">Blueprint</Label>
            <Select value={selectedBlueprintId} onValueChange={setSelectedBlueprintId}>
              <SelectTrigger id="blueprint-select">
                <SelectValue placeholder="Select a blueprint" />
              </SelectTrigger>
              <SelectContent>
                {blueprints.map((blueprint) => (
                  <SelectItem key={blueprint.id} value={blueprint.id}>
                    <div className="flex items-center gap-2">
                      <FileStack className="h-4 w-4" />
                      <span>{blueprint.name}</span>
                      <span className="text-muted-foreground">
                        ({blueprint.fields.length} fields)
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedBlueprint && (
            <div className="bg-muted rounded-lg p-4">
              <h4 className="font-medium mb-2">Blueprint Details</h4>
              <p className="text-sm text-muted-foreground mb-3">
                {selectedBlueprint.description || 'No description'}
              </p>
              <div className="flex flex-wrap gap-2">
                {selectedBlueprint.fields.map((field) => (
                  <span
                    key={field.id}
                    className="px-2 py-1 bg-background rounded text-xs font-medium"
                  >
                    {field.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => navigate('/contracts')}>
              Cancel
            </Button>
            <Button 
              className="flex-1" 
              onClick={handleCreate}
              disabled={!name.trim() || !selectedBlueprintId}
            >
              Create Contract
            </Button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
