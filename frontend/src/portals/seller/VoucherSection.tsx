import { useState, type FormEvent } from 'react'
import type { DiscountMode, ShopVoucher } from '../../api/types'
import { ErrorPanel, Field, FormActions, InlineError, Loading, Modal, SchemaBadge, StatusBadge } from '../../components/ui'
import { useRequest } from '../../context/PersonaContext'
import { formatDateTime, formatNumber, formatVnd, parseLocal } from '../../lib/format'
import { useAction, useApi } from '../../lib/hooks'
import { describeVoucher } from '../../lib/vouchers'
import { useStaff } from './staff'

/** Value for a datetime-local input, in local time like the database's SYSDATETIME(). */
const toInput = (d: Date) => new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)

function stateOf(v: ShopVoucher): string {
  const now = new Date()
  if (!v.is_active) return 'Paused'
  if (parseLocal(v.valid_end_timestamp) <= now) return 'Ended'
  if (v.used_count >= v.usage_quota) return 'UsedUp'
  return parseLocal(v.valid_start_timestamp) > now ? 'Scheduled' : 'Active'
}

function VoucherForm({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const send = useRequest()
  const { run, busy, error } = useAction({ inline: true })
  const [mode, setMode] = useState<DiscountMode>('Percentage')
  const [form, setForm] = useState(() => {
    const start = new Date()
    return {
      code: '',
      value: '',
      cap: '',
      minSpend: '0',
      quota: '100',
      perUser: '1',
      start: toInput(start),
      end: toInput(new Date(start.getTime() + 7 * 86_400_000)),
    }
  })
  const input = (key: keyof typeof form) => ({
    className: 'input',
    required: true,
    value: form[key],
    onChange: (e: { target: { value: string } }) => setForm((f) => ({ ...f, [key]: e.target.value })),
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const body = {
      voucher_code: form.code,
      discount_mode: mode,
      discount_value: Number(form.value),
      max_discount_cap: mode === 'Percentage' && form.cap ? Number(form.cap) : null,
      min_spend: Number(form.minSpend),
      usage_quota: Number(form.quota),
      limit_per_user: Number(form.perUser),
      valid_start_timestamp: form.start,
      valid_end_timestamp: form.end,
    }
    const taken = { 2627: `The code ${form.code} is already used on ShopHub. Choose another one.` }
    if (await run(() => send('/api/seller/vouchers', { method: 'POST', body }), 'Voucher created', taken)) {
      onSaved()
      onClose()
    }
  }

  return (
    <Modal title="Create a voucher" onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Code" hint="Letters and digits. It must be unique on ShopHub.">
            <input
              {...input('code')}
              minLength={2}
              maxLength={32}
              pattern="[A-Z0-9]+"
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
            />
          </Field>
          <Field label="Discount">
            <select className="input" value={mode} onChange={(e) => setMode(e.target.value as DiscountMode)}>
              <option value="Percentage">Percentage off</option>
              <option value="FixedAmount">Amount off</option>
              <option value="FreeShipping">Off shipping</option>
            </select>
          </Field>
          <Field label={mode === 'Percentage' ? 'Percent off' : 'Amount off (₫)'}>
            <input {...input('value')} type="number" min={1} max={mode === 'Percentage' ? 100 : undefined} step="any" />
          </Field>
          {mode === 'Percentage' && (
            <Field label="Largest discount (₫, optional)">
              <input {...input('cap')} type="number" required={false} min={1} step="any" />
            </Field>
          )}
          <Field label="Minimum spend (₫)">
            <input {...input('minSpend')} type="number" min={0} step="any" />
          </Field>
          <Field label="Total uses">
            <input {...input('quota')} type="number" min={1} step={1} />
          </Field>
          <Field label="Uses per buyer">
            <input {...input('perUser')} type="number" min={1} step={1} />
          </Field>
          <Field label="Starts">
            <input {...input('start')} type="datetime-local" />
          </Field>
          <Field label="Ends">
            <input {...input('end')} type="datetime-local" min={form.start} />
          </Field>
        </div>
        <InlineError message={error} />
        <FormActions submit="Create voucher" busy={busy} onClose={onClose} />
      </form>
    </Modal>
  )
}

function QuotaForm({ voucher, onClose, onSaved }: { voucher: ShopVoucher; onClose: () => void; onSaved: () => void }) {
  const send = useRequest()
  const { run, busy, error } = useAction({ inline: true })
  const [quota, setQuota] = useState(String(voucher.usage_quota))

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const body = { usage_quota: Number(quota) }
    if (await run(() => send(`/api/seller/vouchers/${voucher.voucher_id}`, { method: 'PATCH', body }), 'Voucher updated')) {
      onSaved()
      onClose()
    }
  }

  return (
    <Modal title={`Change total uses of ${voucher.voucher_code}`} onClose={onClose}>
      <form className="space-y-4" onSubmit={submit}>
        <Field label="Total uses" hint={`Already used ${formatNumber(voucher.used_count)} times`}>
          <input className="input" type="number" required min={Math.max(1, voucher.used_count)} step={1} value={quota} onChange={(e) => setQuota(e.target.value)} />
        </Field>
        <InlineError message={error} />
        <FormActions submit="Save" busy={busy} onClose={onClose} />
      </form>
    </Modal>
  )
}

export function VoucherSection() {
  const { data, error, loading, reload } = useApi<ShopVoucher[]>('/api/seller/vouchers')
  const send = useRequest()
  const { run, busy } = useAction()
  const { can } = useStaff()
  const [dialog, setDialog] = useState<'create' | ShopVoucher | null>(null)

  const toggle = (v: ShopVoucher) =>
    run(
      () => send(`/api/seller/vouchers/${v.voucher_id}`, { method: 'PATCH', body: { is_active: !v.is_active } }),
      v.is_active ? 'Voucher paused' : 'Voucher resumed',
    ).then(reload)

  return (
    <section className="card overflow-hidden">
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
        <h2 className="text-base font-semibold">
          Shop vouchers
          <SchemaBadge>Promotion.Voucher</SchemaBadge>
        </h2>
        {can('promote') && (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => setDialog('create')}>
            Create a voucher
          </button>
        )}
      </header>
      {loading && <Loading label="Loading vouchers…" />}
      {error && !data && <ErrorPanel error={error} onRetry={reload} />}
      {data?.length === 0 && <p className="px-4 pb-4 text-slate-500">No vouchers yet.</p>}
      {!!data?.length && (
        <div className="relative overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Status</th>
                <th>Valid</th>
                <th className="text-right">Used</th>
                <th>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((v) => (
                <tr key={v.voucher_id}>
                  <td className="font-semibold">{v.voucher_code}</td>
                  <td className="min-w-48">
                    {describeVoucher(v)}
                    <p className="text-xs text-slate-500">
                      {v.min_spend > 0 ? `From ${formatVnd(v.min_spend)}` : 'No minimum spend'}, {v.limit_per_user} per buyer
                    </p>
                  </td>
                  <td>
                    <StatusBadge status={stateOf(v)} />
                  </td>
                  <td className="min-w-44 text-slate-600">
                    {formatDateTime(parseLocal(v.valid_start_timestamp))} to {formatDateTime(parseLocal(v.valid_end_timestamp))}
                  </td>
                  <td className="text-right whitespace-nowrap tabular-nums">
                    {formatNumber(v.used_count)} of {formatNumber(v.usage_quota)}
                  </td>
                  <td className="text-right whitespace-nowrap">
                    {can('promote') && (
                      <>
                        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDialog(v)}>
                          Change uses
                        </button>{' '}
                        <button type="button" className="btn btn-secondary btn-sm" disabled={busy} onClick={() => toggle(v)}>
                          {v.is_active ? 'Pause' : 'Resume'}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {dialog === 'create' && <VoucherForm onClose={() => setDialog(null)} onSaved={reload} />}
      {dialog && dialog !== 'create' && <QuotaForm voucher={dialog} onClose={() => setDialog(null)} onSaved={reload} />}
    </section>
  )
}
