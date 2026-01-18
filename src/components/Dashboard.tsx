import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useContractStore } from '@/store/contractStore';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { 
  Plus, 
  Search, 
  FileStack, 
  FileText, 
  Eye, 
  MoreHorizontal,
  ArrowUpRight
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FilterType, FILTER_OPTIONS, Contract } from '@/types/contract';

function StatsCard({ 
  title, 
  value, 
  icon: Icon, 
  color 
}: { 
  title: string; 
  value: number; 
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card rounded-xl p-6 shadow-card border border-border"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold mt-2">{value}</p>
        </div>
        <div className={`p-3 rounded-lg ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}

export function Dashboard() {
  const { contracts, blueprints, deleteContract } = useContractStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  const stats = useMemo(() => ({
    totalBlueprints: blueprints.length,
    totalContracts: contracts.length,
    activeContracts: contracts.filter(c => 
      ['created', 'approved', 'sent'].includes(c.status)
    ).length,
    signedContracts: contracts.filter(c => 
      ['signed', 'locked'].includes(c.status)
    ).length,
  }), [blueprints, contracts]);

  const filteredContracts = useMemo(() => {
    let result = contracts;

    // Apply filter
    switch (filter) {
      case 'active':
        result = result.filter(c => ['created', 'approved'].includes(c.status));
        break;
      case 'pending':
        result = result.filter(c => c.status === 'sent');
        break;
      case 'signed':
        result = result.filter(c => ['signed', 'locked'].includes(c.status));
        break;
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(query) ||
        c.blueprintName.toLowerCase().includes(query)
      );
    }

    return result.sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [contracts, filter, searchQuery]);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground mt-1">
          Manage your contracts and blueprints
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatsCard
          title="Total Blueprints"
          value={stats.totalBlueprints}
          icon={FileStack}
          color="bg-info/10 text-info"
        />
        <StatsCard
          title="Total Contracts"
          value={stats.totalContracts}
          icon={FileText}
          color="bg-primary/10 text-primary"
        />
        <StatsCard
          title="Active Contracts"
          value={stats.activeContracts}
          icon={ArrowUpRight}
          color="bg-warning/10 text-warning"
        />
        <StatsCard
          title="Signed Contracts"
          value={stats.signedContracts}
          icon={Eye}
          color="bg-success/10 text-success"
        />
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-4 mb-8">
        <Button asChild>
          <Link to="/blueprints/new">
            <Plus className="h-4 w-4 mr-2" />
            New Blueprint
          </Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to="/contracts/new">
            <Plus className="h-4 w-4 mr-2" />
            New Contract
          </Link>
        </Button>
      </div>

      {/* Contracts Table */}
      <div className="bg-card rounded-xl shadow-card border border-border">
        <div className="p-6 border-b border-border">
          <div className="flex flex-col sm:flex-row gap-4 justify-between">
            <h2 className="text-xl font-semibold">Recent Contracts</h2>
            <div className="flex gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search contracts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 w-64"
                />
              </div>
              <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FILTER_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Blueprint</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredContracts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12">
                  <div className="text-muted-foreground">
                    <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-lg font-medium">No contracts found</p>
                    <p className="text-sm">Create your first contract to get started</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              filteredContracts.map((contract, index) => (
                <motion.tr
                  key={contract.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="border-b border-border hover:bg-muted/50 transition-smooth"
                >
                  <TableCell className="font-medium">{contract.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {contract.blueprintName}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={contract.status} size="sm" />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDate(contract.createdAt)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/contracts/${contract.id}`}>
                            <Eye className="h-4 w-4 mr-2" />
                            View Details
                          </Link>
                        </DropdownMenuItem>
                        {contract.status !== 'locked' && contract.status !== 'revoked' && (
                          <DropdownMenuItem
                            className="text-destructive"
                            onClick={() => deleteContract(contract.id)}
                          >
                            Delete
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </motion.tr>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
