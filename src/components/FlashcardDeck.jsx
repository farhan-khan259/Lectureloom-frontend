import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { post, errorMessage } from '../api/client';
import { Button, Empty, time, useToast } from './UI';
export default function FlashcardDeck({
  cards,
  onReview,
  seek
}) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  if (!cards.length) return <Empty title="Your next revision session starts here" text="Process a lecture to generate your first set of flashcards." action="Upload lecture" to="/upload" />;
  const card = cards[index % cards.length];
  function move(delta) {
    setIndex((index + delta + cards.length) % cards.length);
    setFlipped(false);
  }
  async function review(known) {
    setBusy(true);
    try {
      await post(`/flashcards/${card._id}/review`, {
        known
      });
      onReview?.();
      toast(known ? 'Marked as known.' : 'Saved for another review.');
      move(1);
    } catch (e) {
      toast(errorMessage(e), 'error');
    } finally {
      setBusy(false);
    }
  }
  return <div className="flashcard-deck"><div className="deck-heading"><span className="eyebrow">ACTIVE RECALL</span><span>{index % cards.length + 1} / {cards.length}</span></div><motion.button className={`flashcard ${flipped ? 'flipped' : ''}`} animate={{
      rotateY: flipped ? 180 : 0
    }} transition={{
      duration: 0.3
    }} onClick={() => setFlipped(!flipped)} aria-label={flipped ? 'Show question' : 'Reveal answer'}><div style={{
        transform: flipped ? 'rotateY(180deg)' : 'none'
      }}><span className="eyebrow">{flipped ? 'THE EXPLANATION' : 'THINK IT THROUGH'}</span><h2>{flipped ? card.back : card.front}</h2><small>{flipped ? 'Click to see the question' : 'Click to reveal the answer'}</small></div></motion.button><div className="deck-navigation"><Button variant="ghost" onClick={() => move(-1)}><ChevronLeft size={18} /> Previous</Button>{seek && <button onClick={() => seek(card.sourceTimestamp)}>Source · {time(card.sourceTimestamp)}</button>}<Button variant="ghost" onClick={() => move(1)}>Next <ChevronRight size={18} /></Button></div><div className="deck-actions"><Button variant="secondary" busy={busy} onClick={() => review(false)}><RotateCcw size={17} /> Review again</Button><Button busy={busy} onClick={() => review(true)}><Check size={17} /> Know it</Button></div></div>;
}
