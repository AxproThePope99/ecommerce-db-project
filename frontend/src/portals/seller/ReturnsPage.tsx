import { useState, type FormEvent } from 'react'
import type { SellerReturn } from '../../api/types'
import { Empty, ErrorPanel, Field, FormActions, InlineError, Loading, Modal, PageTitle, StatusBadge } from '../../components/ui'
import { useRequest } from '../../context/PersonaContext'
import { formatDateTime, formatVnd, humanize, parseLocal } from '../../lib/format'
import { useAction, useApi } from '../../lib/hooks'
import { RoleNote } from './RoleNote'
import { useStaff } from './staff'

type Action = 'Approved' | 'AwaitingReturnShipment' | 'EscalatedToAdmin'

const OPEN = ['PendingShop', 'AwaitingReturnShipment', 'Inspecting']
const ACTIONS: Record<Action, { title: string; submit: string; success: string }> = {
  Approved: { title: 'Approve refund', submit: 'Refund the buyer', success: 'Refund issued' },
  AwaitingReturnShipment: { title: 'Ask for the item back', submit: 'Ask the buyer', success: 'Buyer asked to send the item back' },
  EscalatedToAdmin: { title: 'Send to ShopHub support', submit: 'Send to support', success: 'Sent to ShopHub support' },
}

function RespondForm({ request, action, onClose, onSaved }: { request: SellerReturn; action: Action; onClose: () => void; onSaved: () => void }) {
  const send = useRequest()
  const { run, busy, error } = useAction({ inline: true })
  const [amount, setAmount] = useState(String(request.requested_refund_amount))
  const [method, setMethod] = useState('OriginalMethod')
  const [destination, setDestination] = useState('')
  const [note, setNote] = useState('')
  const { title, submit, success } = ACTIONS[action]
  const refunding = action === 'Approved'

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const body = {
      action,
      resolution_note: note.trim() || null,
      ...(refunding && {
        approved_refund_amount: Number(amount),
        refund_method_type: method,
        refund_destination_note: method === 'OriginalMethod' ? null : destination.trim(),
      }),
    }
    const unpaid = { 50124: "No completed payment is recorded for this order, so it can't be refunded yet." }
    if (await run(() => send(`/api/seller/returns/${request.return_request_id}/respond`, { method: 'POST', body }), success, unpaid)) {
      onSaved()
      onClose()
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="space-y-4" onSubmit={onSubmit}>
        <p>
          <span className="font-medium">{request.snapshot_product_title}</span> × {request.return_quantity}
        </p>
        {refunding && (
          <>
            {request.request_type === 'ReturnAndRefund' && (
              <p className="text-slate-600">
                Approving also puts {request.return_quantity} {request.return_quantity === 1 ? 'unit' : 'units'} back in stock, so check the item first.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Refund amount (₫)" hint={`Up to ${formatVnd(request.requested_refund_amount)}`}>
                <input
                  className="input"
                  type="number"
                  required
                  min={1}
                  max={request.requested_refund_amount}
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </Field>
              <Field label="Refund to" hint="For cash on delivery, use a bank transfer or e-wallet.">
                <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
                  <option value="OriginalMethod">Original payment method</option>
                  <option value="BankTransfer">Bank transfer</option>
                  <option value="EWallet">E-wallet</option>
                </select>
              </Field>
            </div>
            {method !== 'OriginalMethod' && (
              <Field label="Refund destination" hint="Bank or wallet name and the last 4 digits only.">
                <input className="input" required maxLength={200} pattern=".*\S.*" value={destination} onChange={(e) => setDestination(e.target.value)} />
              </Field>
            )}
          </>
        )}
        <Field label={action === 'EscalatedToAdmin' ? 'Why does support need to decide?' : 'Note to the buyer (optional)'}>
          <textarea className="input" rows={3} required={action === 'EscalatedToAdmin'} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <InlineError message={error} />
        <FormActions submit={submit} busy={busy} onClose={onClose} />
      </form>
    </Modal>
  )
}

export function ReturnsPage() {
  const { data, error, loading, reload } = useApi<SellerReturn[]>('/api/seller/returns')
  const { can } = useStaff()
  const [dialog, setDialog] = useState<{ request: SellerReturn; action: Action } | null>(null)

  return (
    <>
      <PageTitle badge="Ordering.ReturnRequest">Returns</PageTitle>
      <RoleNote ability="answerBuyers" action="answer return requests" />
      {loading && <Loading label="Loading returns…" />}
      {error && !data && <ErrorPanel error={error} onRetry={reload} />}
      {data?.length === 0 && <Empty title="No return requests" />}
      <div className="space-y-4">
        {data?.map((r) => (
          <article key={r.return_request_id} className="card space-y-2 p-4">
            <header className="flex flex-wrap items-center gap-3">
              <h2 className="font-semibold">{r.snapshot_product_title}</h2>
              <StatusBadge status={r.resolution_status} />
              <span className="text-slate-600 sm:ml-auto">{formatDateTime(parseLocal(r.created_timestamp))}</span>
            </header>
            <p className="text-slate-600">
              Order #{r.suborder_id}, {r.snapshot_sku_code} × {r.return_quantity}. {humanize(r.request_type)}, {humanize(r.reason_category).toLowerCase()}.
            </p>
            <p>{r.description}</p>
            <p>
              Requested {formatVnd(r.requested_refund_amount)}
              {r.approved_refund_amount !== null && `, refunded ${formatVnd(r.approved_refund_amount)}`}
            </p>
            {r.resolution_note && <p className="text-slate-600">Note: {r.resolution_note}</p>}
            {can('answerBuyers') && OPEN.includes(r.resolution_status) && (
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className="btn btn-primary btn-sm" onClick={() => setDialog({ request: r, action: 'Approved' })}>
                  Approve refund
                </button>
                {r.request_type === 'ReturnAndRefund' && r.resolution_status === 'PendingShop' && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDialog({ request: r, action: 'AwaitingReturnShipment' })}>
                    Ask for the item back
                  </button>
                )}
                <button type="button" className="btn btn-secondary btn-sm" onClick={() => setDialog({ request: r, action: 'EscalatedToAdmin' })}>
                  Send to support
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
      {dialog && <RespondForm {...dialog} onClose={() => setDialog(null)} onSaved={reload} />}
    </>
  )
}
