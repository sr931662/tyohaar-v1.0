import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { paymentsApi } from '../../api';
import { formatCurrency, formatDateTime } from '../../utils/format';
import StatusBadge from '../../components/ui/StatusBadge';
import Pagination from '../../components/ui/Pagination';
import { SkeletonTable } from '../../components/ui/Skeleton';
import EmptyState from '../../components/ui/EmptyState';
import Modal from '../../components/ui/Modal';
import { useDebounce } from '../../hooks/useDebounce';
import { usePagination } from '../../hooks/usePagination';
import { useNames } from '../../hooks/useNames';
import EntityName from '../../components/ui/EntityName';

function CouponSection() {
  const qc = useQueryClient();
  const [newOpen, setNewOpen] = useState(false);
  const [form, setForm] = useState({ code: '', discount_type: 'percentage', discount_value: '', max_uses: '', valid_until: '' });

  const { data: coupons = [], isLoading } = useQuery({
    queryKey: ['payments', 'coupons'],
    queryFn: () => paymentsApi.listCoupons(),
  });

  const createMutation = useMutation({
    mutationFn: () => paymentsApi.createCoupon(form),
    onSuccess: () => { toast.success('Coupon created'); qc.invalidateQueries(['payments', 'coupons']); setNewOpen(false); },
    onError: () => toast.error('Failed to create coupon'),
  });

  const deactivateMutation = useMutation({
    mutationFn: (id) => paymentsApi.deactivateCoupon(id),
    onSuccess: () => { toast.success('Coupon deactivated'); qc.invalidateQueries(['payments', 'coupons']); },
    onError: () => toast.error('Failed'),
  });

  return (
    <div>
      <div className="admin-page-header" style={{ marginBottom: 12 }}>
        <div className="admin-page-header-left">
          <h2 style={{ fontSize: 16 }}>Coupons</h2>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setNewOpen(true)}>+ New Coupon</button>
      </div>
      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr><th>Code</th><th>Type</th><th>Value</th><th>Uses</th><th>Expires</th><th>Actions</th></tr>
          </thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td><code style={{ fontSize: 12 }}>{c.code}</code></td>
                {/* was: c.discount_type — backend sends coupon_type */}
                <td>{c.coupon_type}</td>
                <td>{c.coupon_type === 'percentage' ? `${c.discount_value}%` : formatCurrency(c.discount_value)}</td>
                {/* was: c.used_count / c.max_uses — backend sends times_used / total_usage_limit */}
                <td>{c.times_used ?? 0} / {c.total_usage_limit ?? '∞'}</td>
                <td>{c.valid_until ? formatDateTime(c.valid_until) : 'No expiry'}</td>
                <td>
                  <button className="btn btn-danger btn-sm" onClick={() => deactivateMutation.mutate(c.id)}>Deactivate</button>
                </td>
              </tr>
            ))}
            {!coupons.length && <tr><td colSpan={6} className="admin-table-empty">No coupons</td></tr>}
          </tbody>
        </table>
      </div>

      <Modal open={newOpen} onClose={() => setNewOpen(false)} title="Create Coupon"
        footer={
          <>
            <button className="btn btn-secondary" onClick={() => setNewOpen(false)}>Cancel</button>
            <button className="btn btn-primary" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating…' : 'Create'}
            </button>
          </>
        }
      >
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label required">Coupon Code</label>
            <input className="form-control" value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="SAVE20" />
          </div>
          <div className="form-group">
            <label className="form-label required">Discount Type</label>
            <select className="form-control" value={form.discount_type} onChange={e => setForm(f => ({ ...f, discount_type: e.target.value }))}>
              <option value="percentage">Percentage</option>
              <option value="fixed">Fixed Amount</option>
            </select>
          </div>
        </div>
        <div className="form-row-2">
          <div className="form-group">
            <label className="form-label required">Discount Value</label>
            <input className="form-control" type="number" value={form.discount_value} onChange={e => setForm(f => ({ ...f, discount_value: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Max Uses</label>
            <input className="form-control" type="number" value={form.max_uses} onChange={e => setForm(f => ({ ...f, max_uses: e.target.value }))} placeholder="Unlimited" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Valid Until</label>
          <input className="form-control" type="datetime-local" value={form.valid_until} onChange={e => setForm(f => ({ ...f, valid_until: e.target.value }))} />
        </div>
      </Modal>
    </div>
  );
}

function PaymentDetail({ payment: p, names }) {
  const row = (label, value) => (
    <div className="admin-detail-row">
      <div className="admin-detail-label">{label}</div>
      <div className="admin-detail-value">{value ?? '—'}</div>
    </div>
  );
  const booking = names[p.booking_id];
  return (
    <div>
      {row('Payment Number', p.payment_number)}
      {row('Customer', <EntityName id={p.payer_id} names={names} />)}
      {row('Booking', p.booking_id && (
        <Link to={`/admin/bookings/${p.booking_id}`}>{booking?.label ?? p.booking_id.slice(0, 8)}</Link>
      ))}
      {row('Status', <StatusBadge status={p.payment_status} />)}
      {row('Subtotal', formatCurrency(p.subtotal))}
      {row('Discount', formatCurrency(p.discount_amount))}
      {row('Tax', formatCurrency(p.tax_amount))}
      {row('Platform Fee', formatCurrency(p.platform_fee))}
      {row('Final Amount', <strong>{formatCurrency(p.final_amount)}</strong>)}
      {row('Method', p.payment_method)}
      {row('Gateway', p.gateway)}
      {row('Gateway Order ID', p.gateway_order_id)}
      {row('Gateway Payment ID', p.gateway_payment_id)}
      {row('Created', formatDateTime(p.created_at))}
      {row('Captured', p.captured_at && formatDateTime(p.captured_at))}
      {row('Failed', p.failed_at && formatDateTime(p.failed_at))}
    </div>
  );
}

export default function PaymentsPage() {
  const [viewing, setViewing] = useState(null);
  const { page, perPage, setPage, reset } = usePagination();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [activeTab, setActiveTab] = useState('payments');
  const debouncedSearch = useDebounce(search);

  const { data, isLoading } = useQuery({
    queryKey: ['payments', { page, perPage, search: debouncedSearch, status }],
    queryFn: () => paymentsApi.list({ page, per_page: perPage, search: debouncedSearch || undefined, status: status || undefined }),
    enabled: activeTab === 'payments',
  });

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const pages = data?.pages ?? 1;
  const names = useNames(items.flatMap((p) => [p.payer_id, p.booking_id]));

  return (
    <div>
      <div className="admin-page-header">
        <div className="admin-page-header-left">
          <h1>Payments</h1>
          <p>Track all payments, refunds, and coupons</p>
        </div>
      </div>

      <div className="admin-tabs">
        {['payments', 'coupons'].map(t => (
          <button key={t} className={`admin-tab${activeTab === t ? ' active' : ''}`} onClick={() => setActiveTab(t)}>
            {t.charAt(0).toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>

      {activeTab === 'payments' && (
        <>
          <div className="admin-filters">
            <div className="admin-filters-search">
              <span style={{ color: 'var(--text-tertiary)' }}>⌕</span>
              <input placeholder="Search payments…" value={search} onChange={(e) => { setSearch(e.target.value); reset(); }} />
            </div>
            <select className="admin-filters-select" value={status} onChange={(e) => { setStatus(e.target.value); reset(); }}>
              <option value="">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {isLoading ? <SkeletonTable rows={10} cols={8} /> : !items.length ? (
            <EmptyState title="No payments found" />
          ) : (
            <div className="admin-table-wrapper">
              <table className="admin-table">
                <thead>
                  <tr><th>Payment</th><th>Customer</th><th>Booking</th><th>Amount</th><th>Gateway</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr key={p.id}>
                      <td><code style={{ fontSize: 11 }}>{p.payment_number ?? p.id?.slice(0, 8)}</code></td>
                      <td><EntityName id={p.payer_id} names={names} /></td>
                      <td><EntityName id={p.booking_id} names={names} /></td>
                      {/* was: p.amount — backend sends final_amount */}
                      <td><strong>{formatCurrency(p.final_amount)}</strong></td>
                      <td>{p.gateway ?? '—'}</td>
                      {/* was: p.status — backend sends payment_status */}
                      <td><StatusBadge status={p.payment_status} /></td>
                      <td>{formatDateTime(p.created_at)}</td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => setViewing(p)}>View</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <Pagination page={page} pages={pages} total={data?.cursor_mode ? null : total} hasNext={data?.has_next} perPage={perPage} onChange={setPage} />
            </div>
          )}
        </>
      )}

      {activeTab === 'coupons' && <CouponSection />}

      <Modal open={!!viewing} onClose={() => setViewing(null)} title="Payment Details">
        {viewing && <PaymentDetail payment={viewing} names={names} />}
      </Modal>
    </div>
  );
}
