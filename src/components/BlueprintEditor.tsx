import { useState, useCallback, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContractStore } from '@/store/contractStore';
import { FieldMetadata, FieldType } from '@/types/contract';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  ArrowLeft, 
  Save, 
  Plus,
  Type,
  Calendar,
  PenTool,
  CheckSquare,
  Trash2,
  GripVertical,
  X
} from 'lucide-react';
import { cn } from '@/lib/utils';

const FIELD_TYPES: { value: FieldType; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { value: 'text', label: 'Text Field', icon: Type },
  { value: 'date', label: 'Date Picker', icon: Calendar },
  { value: 'signature', label: 'Signature', icon: PenTool },
  { value: 'checkbox', label: 'Checkbox', icon: CheckSquare },
];

const DEFAULT_FIELD_SIZES: Record<FieldType, { width: number; height: number }> = {
  text: { width: 200, height: 40 },
  date: { width: 160, height: 40 },
  signature: { width: 250, height: 80 },
  checkbox: { width: 24, height: 24 },
};

function FieldPalette({ onAddField }: { onAddField: (type: FieldType) => void }) {
  return (
    <div className="bg-card rounded-xl border border-border p-4">
      <h3 className="font-semibold mb-3">Field Types</h3>
      <div className="space-y-2">
        {FIELD_TYPES.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => onAddField(value)}
            className="w-full flex items-center gap-3 p-3 rounded-lg border border-border hover:bg-accent hover:border-accent-foreground/20 transition-smooth text-left"
          >
            <div className="p-2 rounded-md bg-muted">
              <Icon className="h-4 w-4" />
            </div>
            <span className="font-medium text-sm">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function CanvasField({
  field,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
  canvasRef,
}: {
  field: FieldMetadata;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (updates: Partial<FieldMetadata>) => void;
  onDelete: () => void;
  canvasRef: React.RefObject<HTMLDivElement>;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    onSelect();
    setIsDragging(true);
    setDragOffset({
      x: e.clientX - field.position.x,
      y: e.clientY - field.position.y,
    });
  };

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (!canvasRef.current) return;
      const canvasRect = canvasRef.current.getBoundingClientRect();
      const newX = Math.max(0, Math.min(e.clientX - dragOffset.x, canvasRect.width - field.width));
      const newY = Math.max(0, Math.min(e.clientY - dragOffset.y, canvasRect.height - field.height));
      onUpdate({ position: { x: newX, y: newY } });
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, field, onUpdate, canvasRef]);

  const Icon = FIELD_TYPES.find(t => t.value === field.type)?.icon || Type;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={cn(
        'absolute bg-canvas-field border-2 rounded-lg flex items-center gap-2 px-3 cursor-move transition-colors',
        isSelected ? 'border-canvas-field-border shadow-elevated' : 'border-border hover:border-muted-foreground',
        isDragging && 'opacity-80'
      )}
      style={{
        left: field.position.x,
        top: field.position.y,
        width: field.width,
        height: field.height,
      }}
      onMouseDown={handleMouseDown}
    >
      <Icon className="h-4 w-4 text-muted-foreground flex-shrink-0" />
      <span className="text-sm truncate flex-1">{field.label}</span>
      {isSelected && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(); }}
          className="p-1 hover:bg-destructive/10 rounded text-destructive"
        >
          <X className="h-3 w-3" />
        </button>
      )}
    </motion.div>
  );
}

function FieldEditor({
  field,
  onUpdate,
}: {
  field: FieldMetadata;
  onUpdate: (updates: Partial<FieldMetadata>) => void;
}) {
  return (
    <div className="bg-card rounded-xl border border-border p-4 space-y-4">
      <h3 className="font-semibold">Field Properties</h3>
      
      <div className="space-y-2">
        <Label htmlFor="field-label">Label</Label>
        <Input
          id="field-label"
          value={field.label}
          onChange={(e) => onUpdate({ label: e.target.value })}
        />
      </div>

      <div className="space-y-2">
        <Label>Type</Label>
        <Select value={field.type} onValueChange={(v) => onUpdate({ type: v as FieldType })}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FIELD_TYPES.map(({ value, label }) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="field-required">Required</Label>
        <Switch
          id="field-required"
          checked={field.required}
          onCheckedChange={(checked) => onUpdate({ required: checked })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Label htmlFor="field-width">Width</Label>
          <Input
            id="field-width"
            type="number"
            value={field.width}
            onChange={(e) => onUpdate({ width: Number(e.target.value) })}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="field-height">Height</Label>
          <Input
            id="field-height"
            type="number"
            value={field.height}
            onChange={(e) => onUpdate({ height: Number(e.target.value) })}
          />
        </div>
      </div>
    </div>
  );
}

export function BlueprintEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getBlueprintById, addBlueprint, updateBlueprint, updateBlueprintFields } = useContractStore();

  const isNew = !id || id === 'new';
  const existingBlueprint = isNew ? null : getBlueprintById(id);

  const [name, setName] = useState(existingBlueprint?.name || '');
  const [description, setDescription] = useState(existingBlueprint?.description || '');
  const [fields, setFields] = useState<FieldMetadata[]>(existingBlueprint?.fields || []);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const selectedField = fields.find(f => f.id === selectedFieldId);

  const generateId = () => Math.random().toString(36).substring(2, 10);

  const handleAddField = useCallback((type: FieldType) => {
    const newField: FieldMetadata = {
      id: generateId(),
      type,
      label: `New ${type.charAt(0).toUpperCase() + type.slice(1)} Field`,
      position: { x: 50, y: 50 + fields.length * 60 },
      ...DEFAULT_FIELD_SIZES[type],
      required: false,
    };
    setFields(prev => [...prev, newField]);
    setSelectedFieldId(newField.id);
  }, [fields.length]);

  const handleUpdateField = useCallback((fieldId: string, updates: Partial<FieldMetadata>) => {
    setFields(prev => prev.map(f => f.id === fieldId ? { ...f, ...updates } : f));
  }, []);

  const handleDeleteField = useCallback((fieldId: string) => {
    setFields(prev => prev.filter(f => f.id !== fieldId));
    setSelectedFieldId(null);
  }, []);

  const handleSave = () => {
    if (!name.trim()) return;

    if (isNew) {
      const blueprint = addBlueprint({ name, description, fields });
      navigate(`/blueprints/${blueprint.id}`);
    } else {
      updateBlueprint(id, { name, description });
      updateBlueprintFields(id, fields);
    }
  };

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/blueprints')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold">
              {isNew ? 'Create Blueprint' : 'Edit Blueprint'}
            </h1>
            <p className="text-muted-foreground">
              {isNew ? 'Design your contract template' : 'Modify your contract template'}
            </p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={!name.trim()}>
          <Save className="h-4 w-4 mr-2" />
          Save Blueprint
        </Button>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left Sidebar - Field Palette */}
        <div className="col-span-2 space-y-4">
          <FieldPalette onAddField={handleAddField} />
        </div>

        {/* Main Canvas */}
        <div className="col-span-7 space-y-4">
          {/* Blueprint Info */}
          <div className="bg-card rounded-xl border border-border p-4 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="blueprint-name">Blueprint Name</Label>
              <Input
                id="blueprint-name"
                placeholder="e.g., Service Agreement"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="blueprint-description">Description</Label>
              <Textarea
                id="blueprint-description"
                placeholder="Describe the purpose of this blueprint..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
          </div>

          {/* Canvas */}
          <div
            ref={canvasRef}
            className="relative bg-canvas-background canvas-grid rounded-xl border border-border overflow-hidden"
            style={{ minHeight: 500 }}
            onClick={() => setSelectedFieldId(null)}
          >
            {fields.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Plus className="h-12 w-12 mx-auto mb-3 opacity-50" />
                  <p className="font-medium">No fields yet</p>
                  <p className="text-sm">Click on a field type to add it to the canvas</p>
                </div>
              </div>
            )}
            {fields.map(field => (
              <CanvasField
                key={field.id}
                field={field}
                isSelected={field.id === selectedFieldId}
                onSelect={() => setSelectedFieldId(field.id)}
                onUpdate={(updates) => handleUpdateField(field.id, updates)}
                onDelete={() => handleDeleteField(field.id)}
                canvasRef={canvasRef}
              />
            ))}
          </div>
        </div>

        {/* Right Sidebar - Field Editor */}
        <div className="col-span-3">
          {selectedField ? (
            <FieldEditor
              field={selectedField}
              onUpdate={(updates) => handleUpdateField(selectedField.id, updates)}
            />
          ) : (
            <div className="bg-card rounded-xl border border-border p-4 text-center text-muted-foreground">
              <p className="text-sm">Select a field to edit its properties</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
