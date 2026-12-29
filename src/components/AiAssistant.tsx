'use client';

import { MessageCircle, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useAuth } from '../context/auth';
import { useCart } from '../context/cart';
import { api, errorMessage } from '../lib/api';
import { taka } from '../lib/format';
import type { Product } from '../types';
import { Spinner } from './ui';

interface Message {
  role: 'user' | 'assistant';
  text: string;
  products?: Product[];
  failed?: boolean;
}

const IDEAS = [
  'Make me a weekly shopping list',
  'What do I need for chicken curry?',
];

export function AiAssistant() {
  const { user } = useAuth();
  const { add } = useCart();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, busy, open]);

  // A new account starts a new conversation.
  useEffect(() => setMessages([]), [user?._id]);

  const send = async (text: string) => {
    if (!text.trim() || busy) return;
    const next: Message[] = [...messages, { role: 'user', text: text.trim() }];
    setMessages(next);
    setInput('');
    setBusy(true);
    try {
      const history = next
        .filter((m) => !m.failed)
        .slice(-11)
        .map((m) => ({ role: m.role, text: m.text.slice(0, 1500) }));
      // A conversation sent to the model has to open with the customer's turn.
      if (history[0]?.role === 'assistant') history.shift();
      const answer = await api<{ reply: string; products: Product[] }>(
        '/ai/chat',
        {
          method: 'POST',
          body: { messages: history },
        },
      );
      setMessages([
        ...next,
        { role: 'assistant', text: answer.reply, products: answer.products },
      ]);
    } catch (error) {
      setMessages([
        ...next,
        { role: 'assistant', text: errorMessage(error), failed: true },
      ]);
    } finally {
      setBusy(false);
    }
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="card flex h-[min(32rem,70vh)] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden shadow-2xl"
          >
            <p className="bg-brand px-4 py-3 font-semibold text-white">
              Grocery assistant
            </p>

            <div
              className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
              aria-live="polite"
            >
              {!user ? (
                <p>
                  <Link
                    className="font-semibold text-brand underline"
                    href="/login"
                  >
                    Log in
                  </Link>{' '}
                  to ask about meals, shopping lists and products.
                </p>
              ) : (
                messages.length === 0 && (
                  <div className="space-y-2">
                    <p>Hi! Ask me about meals, quantities or what to buy.</p>
                    {IDEAS.map((idea) => (
                      <button
                        key={idea}
                        className="btn btn-soft btn-sm"
                        onClick={() => send(idea)}
                      >
                        {idea}
                      </button>
                    ))}
                  </div>
                )
              )}

              {messages.map((message, i) => (
                <div
                  key={i}
                  className={message.role === 'user' ? 'flex justify-end' : ''}
                >
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 ${
                      message.role === 'user'
                        ? 'bg-brand text-white'
                        : message.failed
                          ? 'bg-red-50 text-deal'
                          : 'bg-paper'
                    }`}
                  >
                    {message.text}
                    {message.products?.map((p) => (
                      <div
                        key={p._id}
                        className="mt-2 flex items-center gap-2 rounded-xl bg-white p-2"
                      >
                        <img
                          src={p.image}
                          alt=""
                          className="size-10 rounded-lg object-cover"
                        />
                        <Link
                          href={`/products/${p._id}`}
                          className="min-w-0 flex-1"
                        >
                          <span className="block truncate font-medium">
                            {p.name}
                          </span>
                          <span className="text-xs text-muted">
                            {taka(p.finalPrice)} / {p.unit}
                          </span>
                        </Link>
                        {user?.role === 'customer' && (
                          <button
                            className="btn btn-primary btn-sm"
                            disabled={!p.stock}
                            onClick={() => add(p._id)}
                          >
                            Add
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {busy && <Spinner />}
              <div ref={end} />
            </div>

            {user && (
              <form
                onSubmit={submit}
                className="flex gap-2 border-t border-mint p-3"
              >
                <input
                  className="input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder="Ask about groceries"
                  aria-label="Your question"
                />
                <button
                  className="btn btn-primary px-3"
                  disabled={busy || !input.trim()}
                  aria-label="Send"
                >
                  <Send className="size-4" />
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        className="btn btn-primary size-14 p-0"
        onClick={() => setOpen(!open)}
        aria-label={open ? 'Close assistant' : 'Open grocery assistant'}
        aria-expanded={open}
      >
        {open ? <X /> : <MessageCircle />}
      </button>
    </div>
  );
}
