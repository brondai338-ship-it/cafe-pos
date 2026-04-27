import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { usePOS } from '@/hooks/usePOS';
import type { Order } from '@/types';
import { ReceiptModal } from '@/components/ReceiptModal';
import {
  Clock,
  CheckCircle,
  XCircle,
  ChefHat,
  Bell,
  Eye,
  Filter,
  Search,
} from 'lucide-react';
import { Input } from '@/components/ui/input';

const statusConfig: Record<
  string,
  { label: string; color: string; icon: React.ComponentType<{ className?: string }> }
> = {
  pending: { label: 'Pending', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock },
  preparing: { label: 'Preparing', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: ChefHat },
  ready: { label: 'Ready', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: Bell },
  completed: { label: 'Completed', color: 'bg-gray-50 text-gray-600 border-gray-200', icon: CheckCircle },
  cancelled: { label: 'Cancelled', color: 'bg-red-50 text-red-700 border-red-200', icon: XCircle },
};

export function OrdersPage() {
  const { orders, updateOrderStatus } = usePOS();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    const matchesSearch =
      !searchQuery ||
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.tableNumber.includes(searchQuery);
    return matchesStatus && matchesSearch;
  });

  const statusOptions = [
    { value: 'all', label: 'All' },
    { value: 'pending', label: 'Pending' },
    { value: 'preparing', label: 'Preparing' },
    { value: 'ready', label: 'Ready' },
    { value: 'completed', label: 'Completed' },
  ];

  return (
    <div className="h-full flex flex-col max-w-3xl mx-auto">
      {/* Filters */}
      <div className="bg-white px-4 py-3 border-b border-gray-200 shrink-0 space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search by order ID or table..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <Filter className="h-3.5 w-3.5 text-gray-400 shrink-0" />
          {statusOptions.map((opt) => (
            <Button
              key={opt.value}
              variant={statusFilter === opt.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setStatusFilter(opt.value)}
              className={`h-7 text-xs rounded-full shrink-0 ${
                statusFilter === opt.value
                  ? 'bg-violet-600 hover:bg-violet-700'
                  : ''
              }`}
            >
              {opt.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Orders List */}
      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {filteredOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400">
            <Clock className="h-12 w-12 mb-3 opacity-30" />
            <p className="text-sm">No orders found</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const config = statusConfig[order.status];
            const StatusIcon = config.icon;
            const orderDate = new Date(order.createdAt);

            return (
              <div
                key={order.id}
                className="bg-white rounded-xl border border-gray-200 p-4 hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm text-gray-900">
                        {order.id}
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[10px] h-5 ${config.color}`}
                      >
                        <StatusIcon className="h-2.5 w-2.5 mr-1" />
                        {config.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Table {order.tableNumber} &middot;{' '}
                      {orderDate.toLocaleTimeString()} &middot;{' '}
                      <span className="capitalize">{order.paymentMethod}</span>
                    </p>
                  </div>
                  <span className="font-bold text-violet-700">
                    ${order.total.toFixed(2)}
                  </span>
                </div>

                {/* Items summary */}
                <div className="text-xs text-gray-600 mb-3">
                  {order.items.map((item, i) => (
                    <span key={item.id}>
                      {item.quantity}x {item.name}
                      {i < order.items.length - 1 ? ', ' : ''}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs"
                    onClick={() => setSelectedOrder(order)}
                  >
                    <Eye className="h-3 w-3 mr-1" />
                    View
                  </Button>

                  {order.status === 'pending' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100"
                      onClick={() => updateOrderStatus(order.id, 'preparing')}
                    >
                      <ChefHat className="h-3 w-3 mr-1" />
                      Start Prep
                    </Button>
                  )}

                  {order.status === 'preparing' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
                      onClick={() => updateOrderStatus(order.id, 'ready')}
                    >
                      <Bell className="h-3 w-3 mr-1" />
                      Mark Ready
                    </Button>
                  )}

                  {order.status === 'ready' && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                      onClick={() => updateOrderStatus(order.id, 'completed')}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Complete
                    </Button>
                  )}

                  {(order.status === 'pending' || order.status === 'preparing') && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs bg-red-50 text-red-700 border-red-200 hover:bg-red-100 ml-auto"
                      onClick={() => updateOrderStatus(order.id, 'cancelled')}
                    >
                      <XCircle className="h-3 w-3 mr-1" />
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <ReceiptModal
        order={selectedOrder}
        open={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
      />
    </div>
  );
}
