import { useEffect, useMemo, useState } from 'react'
import type { ConversationMessage, ConversationRole, ConversationThread } from '../../hooks/useLocalConversations'

type ConversationPanelProps = {
  currentRole: ConversationRole
  currentUserName: string
  emptyText: string
  preferredThreadId?: string
  threads: ConversationThread[]
  getMessages: (threadId: string) => ConversationMessage[]
  onSendMessage: (
    threadId: string,
    senderRole: ConversationRole,
    senderName: string,
    body: string,
  ) => void
}

export function ConversationPanel({
  currentRole,
  currentUserName,
  emptyText,
  preferredThreadId,
  threads,
  getMessages,
  onSendMessage,
}: ConversationPanelProps) {
  const [selectedThreadId, setSelectedThreadId] = useState(threads[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const selectedThread = useMemo(
    () => threads.find((thread) => thread.id === selectedThreadId) ?? threads[0] ?? null,
    [selectedThreadId, threads],
  )
  const selectedMessages = selectedThread ? getMessages(selectedThread.id) : []

  useEffect(() => {
    const preferredThread = threads.find((thread) => thread.id === preferredThreadId)
    if (preferredThread) {
      setSelectedThreadId(preferredThread.id)
      return
    }

    if (!selectedThreadId && threads[0]) {
      setSelectedThreadId(threads[0].id)
    }
  }, [preferredThreadId, selectedThreadId, threads])

  function sendCurrentMessage() {
    if (!selectedThread) {
      return
    }

    onSendMessage(selectedThread.id, currentRole, currentUserName, message)
    setMessage('')
  }

  if (threads.length === 0) {
    return (
      <section className="rounded-xl border border-[#ead2bf] bg-white p-8 text-center">
        <p className="font-semibold text-[#725848]">{emptyText}</p>
      </section>
    )
  }

  return (
    <section className="grid min-h-[560px] overflow-hidden rounded-xl border border-[#ead2bf] bg-white shadow-sm shadow-[#8c3b1a]/8 lg:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="border-b border-[#ead2bf] bg-[#fffaf2] lg:border-b-0 lg:border-r">
        <div className="border-b border-[#ead2bf] px-5 py-4">
          <h2 className="text-xl font-black text-[#2b160e]">Mensajes</h2>
          <p className="mt-1 text-sm font-semibold text-[#725848]">Conversaciones por pedido</p>
        </div>
        <div className="max-h-[520px] overflow-y-auto">
          {threads.map((thread) => (
            <button
              key={thread.id}
              className={[
                'block w-full border-b border-[#ead2bf] px-5 py-4 text-left transition',
                selectedThread?.id === thread.id ? 'bg-[#fff1e7]' : 'hover:bg-white',
              ].join(' ')}
              type="button"
              onClick={() => setSelectedThreadId(thread.id)}
            >
              <p className="font-black text-[#2b160e]">Pedido #{thread.orderId}</p>
              <p className="mt-1 text-sm font-semibold text-[#725848]">{thread.storeName}</p>
              <p className="mt-2 line-clamp-1 text-xs font-bold text-[#8a6b55]">{thread.productSummary}</p>
            </button>
          ))}
        </div>
      </aside>

      <div className="flex min-h-0 flex-col">
        {selectedThread ? (
          <>
            <header className="border-b border-[#ead2bf] px-5 py-4">
              <p className="text-xs font-black uppercase tracking-[0.18em] text-[#c7471c]">
                {currentRole === 'buyer' ? selectedThread.sellerName : selectedThread.buyerName}
              </p>
              <h3 className="mt-1 text-2xl font-black text-[#2b160e]">{selectedThread.storeName}</h3>
            </header>

            <div className="flex-1 space-y-3 overflow-y-auto bg-[#fffdf8] p-5">
              {selectedMessages.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#e0c2ad] bg-white p-5 text-sm font-semibold text-[#725848]">
                  Todavia no hay mensajes. Escribe para coordinar pago, entrega o recojo.
                </div>
              ) : (
                selectedMessages.map((item) => {
                  const mine = item.senderRole === currentRole
                  return (
                    <article
                      key={item.id}
                      className={[
                        'max-w-[78%] rounded-xl px-4 py-3 text-sm shadow-sm',
                        mine
                          ? 'ml-auto bg-[#315a2e] text-white'
                          : 'mr-auto border border-[#ead2bf] bg-white text-[#2b160e]',
                      ].join(' ')}
                    >
                      <p className="font-black">{item.senderName}</p>
                      <p className="mt-1 font-semibold leading-6">{item.body}</p>
                      <p className={mine ? 'mt-2 text-xs text-white/75' : 'mt-2 text-xs text-[#8a6b55]'}>
                        {new Date(item.createdAt).toLocaleString('es-BO')}
                      </p>
                    </article>
                  )
                })
              )}
            </div>

            <footer className="border-t border-[#ead2bf] bg-white p-4">
              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  className="min-w-0 flex-1 rounded-xl border border-[#e0c2ad] px-4 py-3 font-semibold text-[#2b160e] outline-none focus:border-[#c7471c]"
                  placeholder="Escribe un mensaje..."
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter') {
                      sendCurrentMessage()
                    }
                  }}
                />
                <button
                  className="rounded-xl bg-[#c7471c] px-6 py-3 font-black text-white transition hover:bg-[#9d3415]"
                  type="button"
                  onClick={sendCurrentMessage}
                >
                  Enviar
                </button>
              </div>
            </footer>
          </>
        ) : null}
      </div>
    </section>
  )
}
