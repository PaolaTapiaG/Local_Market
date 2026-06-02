import { useCallback, useEffect, useMemo, useState } from 'react'

export type ConversationRole = 'buyer' | 'seller'

export type ConversationThread = {
  id: string
  orderId: number
  storeOrderId: number
  buyerId: number
  sellerId: number
  buyerName: string
  sellerName: string
  storeName: string
  productSummary: string
}

export type ConversationMessage = {
  id: string
  threadId: string
  senderRole: ConversationRole
  senderName: string
  body: string
  createdAt: string
}

const storageKey = 'marketplace_local_conversations'
const selectedThreadKey = 'marketplace_selected_conversation'

export function useLocalConversations(threads: ConversationThread[]) {
  const [messages, setMessages] = useState<ConversationMessage[]>(() => readMessages())
  const threadIds = useMemo(() => new Set(threads.map((thread) => thread.id)), [threads])

  useEffect(() => {
    setMessages(readMessages())
  }, [threads.length])

  const visibleMessages = useMemo(
    () => messages.filter((message) => threadIds.has(message.threadId)),
    [messages, threadIds],
  )

  const getThreadMessages = useCallback(
    (threadId: string) => visibleMessages.filter((message) => message.threadId === threadId),
    [visibleMessages],
  )

  const sendMessage = useCallback(
    (threadId: string, senderRole: ConversationRole, senderName: string, body: string) => {
      const text = body.trim()
      if (!text) {
        return
      }

      const nextMessage: ConversationMessage = {
        id: `${threadId}-${Date.now()}`,
        threadId,
        senderRole,
        senderName,
        body: text,
        createdAt: new Date().toISOString(),
      }

      setMessages((current) => {
        const next = [...current, nextMessage]
        writeMessages(next)
        return next
      })
    },
    [],
  )

  return {
    messages: visibleMessages,
    getThreadMessages,
    sendMessage,
  }
}

export function buildConversationThreadId(storeOrderId: number) {
  return `pedido-tienda-${storeOrderId}`
}

export function selectLocalConversationThread(threadId: string) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(selectedThreadKey, threadId)
  }
}

export function readSelectedConversationThread() {
  if (typeof window === 'undefined') {
    return ''
  }

  return window.localStorage.getItem(selectedThreadKey) ?? ''
}

function readMessages(): ConversationMessage[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const saved = window.localStorage.getItem(storageKey)
    return saved ? JSON.parse(saved) as ConversationMessage[] : []
  } catch {
    return []
  }
}

function writeMessages(messages: ConversationMessage[]) {
  if (typeof window === 'undefined') {
    return
  }

  window.localStorage.setItem(storageKey, JSON.stringify(messages))
}
