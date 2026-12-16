'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Where something a host makes from a file stands: a document's PDF
 * (`DocumentPdfAnswer`) or another source of a recording (`AudioCopyAnswer`),
 * whose public types say what each state means to their view.
 */
type HostAnswer =
  | { state: 'ready'; url: string }
  | { state: 'preparing' }
  | { state: 'failed'; message?: string; final?: boolean }
  | { state: 'unavailable' };

type AskHost = () => Promise<HostAnswer>;

/**
 * How long one ask may take. An ask answers where the file stands and does not
 * wait for it, so one still running after this is stuck rather than busy.
 */
export const HOST_ASK_TIMEOUT_MS = 30_000;

/**
 * How long the view keeps asking while a file is being prepared, from the first
 * ask. Longer than a conversion should ever take, so that reaching it means the
 * work is stuck; the reader is then offered to try again, rather than a spinner
 * that turns for as long as the tab stays open.
 */
export const HOST_PREPARING_LIMIT_MS = 180_000;

/** The wait before the first ask again: most small files are done by then. */
const FIRST_WAIT_MS = 1_500;
/** How much longer each further wait is, so a long conversion is asked about less often. */
const WAIT_GROWTH = 1.5;
const LONGEST_WAIT_MS = 10_000;

const PREPARING: HostAnswer = { state: 'preparing' };
const FAILED: HostAnswer = { state: 'failed' };

const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value !== '';

/**
 * One question to the host, which never rejects, and the one place its answer
 * is read before the view sees it. A host's function may be typed loosely, or
 * be a bridge resolving `any`, and an answer that reaches the view unread would
 * throw inside the render that shows it.
 *
 * So an ask that throws, rejects, takes longer than
 * `HOST_ASK_TIMEOUT_MS` or answers something other than a state reads
 * as `failed`, and so does a `ready` whose `url` is not a non-empty string. A
 * `failed` whose `message` is not a non-empty string carries none, so the view
 * says its own words, and it is `final` only when the host said exactly `true`,
 * so that a loosely typed answer never takes the reader's Try again away. A
 * string URL is left to the view's URL and frame gates.
 */
async function askOnce(ask: AskHost): Promise<HostAnswer> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<HostAnswer>((resolve) => {
    timer = setTimeout(() => resolve(FAILED), HOST_ASK_TIMEOUT_MS);
  });
  try {
    const answer = (await Promise.race([ask(), timeout])) as HostAnswer | undefined;
    switch (answer?.state) {
      case 'ready':
        return isNonEmptyString(answer.url) ? answer : FAILED;
      case 'failed':
        return {
          state: 'failed',
          ...(isNonEmptyString(answer.message) ? { message: answer.message } : {}),
          ...(answer.final === true ? { final: true } : {}),
        };
      case 'preparing':
      case 'unavailable':
        return answer;
      default:
        return FAILED;
    }
  } catch {
    return FAILED;
  } finally {
    clearTimeout(timer);
  }
}

export interface HostAnswerState {
  /** Where the file stands. It reads `preparing` until the first answer arrives. */
  answer: HostAnswer;
  /** Asks from the start, as a reader's "Try again" does after a failure. */
  restart: () => void;
}

/**
 * The state of one file a host makes: asks the host as soon as there is a
 * question, and again while the answer is `preparing`. With `ask` undefined
 * nothing is asked, and the asking stops when it becomes so or when the
 * component holding it unmounts.
 *
 * A document's preview mounts its holder only while it is open and keys it by
 * the document, so closing the preview stops the asking and an answer about
 * the last document never lands on the next one. The audio player holds it
 * throughout and calls `restart` with each new question.
 *
 * The host's function is read fresh for each ask rather than being a dependency
 * of the loop: a host that writes it inline hands over a new one on every
 * render, and a host re-rendering while a run is polled would otherwise restart
 * the loop on every poll.
 */
export function useHostAnswer(ask: AskHost | undefined): HostAnswerState {
  const [answer, setAnswer] = useState<HostAnswer>(PREPARING);
  const [attempt, setAttempt] = useState(0);
  const latestAsk = useRef(ask);
  const asking = ask !== undefined;

  useEffect(() => {
    latestAsk.current = ask;
  });

  useEffect(() => {
    if (!asking) return;
    let stale = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const started = Date.now();
    const askAgain = async (wait: number) => {
      const question = latestAsk.current;
      if (stale || !question) return;
      const asked = await askOnce(question);
      if (stale) return;
      if (asked.state !== 'preparing') {
        setAnswer(asked);
        return;
      }
      if (Date.now() + wait - started > HOST_PREPARING_LIMIT_MS) {
        setAnswer(FAILED);
        return;
      }
      timer = setTimeout(() => void askAgain(Math.min(wait * WAIT_GROWTH, LONGEST_WAIT_MS)), wait);
    };
    void askAgain(FIRST_WAIT_MS);
    return () => {
      stale = true;
      clearTimeout(timer);
    };
  }, [attempt, asking]);

  const restart = useCallback(() => {
    setAnswer(PREPARING);
    setAttempt((current) => current + 1);
  }, []);

  return { answer, restart };
}
