import { useEffect, useState } from 'react';
import { GAME_CONFIG, ROLE_META } from '../game/config';
import { getPieceDisplayName } from '../game/customization';
import {
  classifyOutcomePolarity,
  getMysteryDeckEdition,
  getRoleStakesMeta,
} from '../game/mysteryOutcomes';
import { getPieceArtwork } from '../game/pieceArt';
import { sfx } from '../game/sound';
import type { Outcome, PendingMysteryState, Piece, Player } from '../game/types';
import { SquareCardBack } from './CardDeckStage';

interface MysteryCardsModalProps {
  mystery: PendingMysteryState;
  player: Player;
  piece: Piece | undefined;
  onConfirm: (chosenOutcome: Outcome) => void;
}

function getOutcomeVisualMeta(outcome: Outcome): {
  icon: string;
  tag: string;
  toneClass: string;
  borderClass: string;
  bgClass: string;
  btnColor: string;
} {
  const polar = classifyOutcomePolarity(outcome);
  if (outcome.type === 'get_shot') {
    return {
      icon: '🔫',
      tag: 'AMBUSH',
      toneClass: 'text-rose-200',
      borderClass: 'border-rose-500',
      bgClass: 'bg-gradient-to-b from-[#331018] via-[#1f0b11] to-[#13070b]',
      btnColor: '#ef4444',
    };
  }
  if (outcome.type === 'job') {
    if (polar === 'win') {
      return {
        icon: '💼',
        tag: 'STEADY JOB',
        toneClass: 'text-amber-200',
        borderClass: 'border-[#f5b942]',
        bgClass: 'bg-gradient-to-b from-[#2f230b] via-[#1e1709] to-[#141007]',
        btnColor: '#f5b942',
      };
    }
    return {
      icon: '💔',
      tag: 'BAD HABIT',
      toneClass: 'text-rose-200',
      borderClass: 'border-rose-500',
      bgClass: 'bg-gradient-to-b from-[#331018] via-[#1f0b11] to-[#13070b]',
      btnColor: '#ef4444',
    };
  }
  if (outcome.type === 'payday') {
    return {
      icon: '💵',
      tag: 'PAYDAY',
      toneClass: 'text-emerald-200',
      borderClass: 'border-emerald-400',
      bgClass: 'bg-gradient-to-b from-[#0f2f21] via-[#0a1f16] to-[#07150f]',
      btnColor: '#22c55e',
    };
  }
  if (outcome.type === 'cab') {
    return {
      icon: '🚕',
      tag: 'CAB RIDE',
      toneClass: 'text-sky-200',
      borderClass: 'border-sky-400',
      bgClass: 'bg-gradient-to-b from-[#10263a] via-[#0b1a28] to-[#07111b]',
      btnColor: '#38bdf8',
    };
  }
  if (
    outcome.type === 'shoot_outsider' ||
    outcome.type === 'kidnap_outsider' ||
    outcome.type === 'rob_outsider_half' ||
    outcome.type === 'persuade_hoe' ||
    outcome.type === 'pos_bg' ||
    outcome.type === 'free_hit'
  ) {
    return {
      icon:
        outcome.type === 'shoot_outsider'
          ? '🎯'
          : outcome.type === 'kidnap_outsider'
            ? '🚐'
            : outcome.type === 'rob_outsider_half'
              ? '💰'
              : outcome.type === 'free_hit'
                ? '👠'
                : '👑',
      tag: 'POWER PLAY',
      toneClass: 'text-emerald-200',
      borderClass: 'border-emerald-400',
      bgClass: 'bg-gradient-to-b from-[#0f2f21] via-[#0a1f16] to-[#07150f]',
      btnColor: '#22c55e',
    };
  }
  if (polar === 'win') {
    return {
      icon: '💰',
      tag: 'SCORE',
      toneClass: 'text-emerald-200',
      borderClass: 'border-emerald-400',
      bgClass: 'bg-gradient-to-b from-[#0f2f21] via-[#0a1f16] to-[#07150f]',
      btnColor: '#22c55e',
    };
  }
  if (polar === 'loss') {
    return {
      icon: outcome.type === 'rob_all' || outcome.type === 'rob_half' ? '🚨' : outcome.type === 'lose_turn' ? '🏥' : '💸',
      tag: outcome.type === 'lose_turn' ? 'LOST TURN' : 'BAD BREAK',
      toneClass: 'text-rose-200',
      borderClass: 'border-rose-500',
      bgClass: 'bg-gradient-to-b from-[#331018] via-[#1f0b11] to-[#13070b]',
      btnColor: '#ef4444',
    };
  }
  return {
    icon: outcome.type === 'start' ? '🏁' : '🌙',
    tag: 'QUIET BLOCK',
    toneClass: 'text-slate-200',
    borderClass: 'border-slate-500',
    bgClass: 'bg-gradient-to-b from-[#1e2433] via-[#151924] to-[#10131c]',
    btnColor: '#f5b942',
  };
}

function getOutcomeEffectHint(outcome: Outcome, player: Player): string {
  switch (outcome.type) {
    case 'cash':
      return outcome.val >= 0
        ? `Collect +$${outcome.val.toLocaleString()} cash`
        : `Lose -$${Math.abs(outcome.val).toLocaleString()} cash`;
    case 'job': {
      const interval = outcome.interval ?? GAME_CONFIG.DEFAULT_JOB_INTERVAL;
      return outcome.val >= 0
        ? `Upfront +$${outcome.val.toLocaleString()} & +$${outcome.val.toLocaleString()} every ${interval} turns`
        : `Costs -$${Math.abs(outcome.val).toLocaleString()} now & every ${interval} turns`;
    }
    case 'get_shot':
      return `+1 Shot wound (${GAME_CONFIG.MAX_SHOTS} shots = eliminated from board)`;
    case 'rob_all':
      return player.cash > 0 ? `Lose all $${player.cash.toLocaleString()} cash on hand` : 'No cash on hand to lose';
    case 'rob_half':
      return player.cash > 0
        ? `Lose -$${Math.floor(player.cash / 2).toLocaleString()} (half your cash)`
        : 'No cash on hand to lose';
    case 'tax':
      return player.cash > 0
        ? `Pay ${Math.round(outcome.val * 100)}% tax (-$${Math.round(player.cash * outcome.val).toLocaleString()})`
        : 'No cash on hand to tax';
    case 'lose_turn':
      return 'Skip your next turn';
    case 'payday':
      return 'Collect payouts from your crew on this side';
    case 'cab':
      return 'Choose to stay free or pay $10–$20 taxi to another side';
    case 'free_hit':
      return 'Pick any open square on this side for your free H.I.T.';
    case 'shoot_outsider':
      return 'Shoot a rival piece on this side';
    case 'rob_outsider_half':
      return 'Take $500 from a rival on this side';
    case 'kidnap_outsider':
      return 'Remove a rival piece on this side from the board';
    case 'pos_bg':
      return 'Move your Bodyguard anywhere on the board — turn ends, no square effect';
    case 'persuade_hoe':
      return 'Convert a rival H.I.T., Hoe, or Bottom Bitch to your crew';
    case 'buy_car':
      return `Cars are $${GAME_CONFIG.CAR_BUY_COST.toLocaleString()} in Buy (1 per faction)`;
    default:
      return 'No cash lost or gained';
  }
}

export function MysteryCardsModal({
  mystery,
  player,
  piece,
  onConfirm,
}: MysteryCardsModalProps) {
  const [pickedIdx, setPickedIdx] = useState<number | null>(null);

  const roleMeta = ROLE_META[mystery.role];
  const stakesMeta = getRoleStakesMeta(mystery.role);
  const deckEdition = getMysteryDeckEdition(mystery.deckId);
  const art = getPieceArtwork(player.crewTheme ?? mystery.side, mystery.role);
  const charName = piece ? getPieceDisplayName(piece, roleMeta.label) : mystery.roleLabel;
  const chosenOutcome = pickedIdx !== null ? mystery.cards[pickedIdx] : null;
  const chosenMeta = chosenOutcome ? getOutcomeVisualMeta(chosenOutcome) : null;

  useEffect(() => {
    if (pickedIdx === null) return;
    const t1 = window.setTimeout(() => {
      const card = mystery.cards[pickedIdx];
      if (!card) return;
      const polar = classifyOutcomePolarity(card);
      if (card.type === 'get_shot') {
        sfx.shot();
      } else if (card.type === 'job' && polar === 'win') {
        sfx.gain();
      } else if (polar === 'win') {
        sfx.gain();
      } else if (polar === 'loss') {
        sfx.loss();
      } else {
        sfx.move();
      }
    }, 230);

    return () => {
      window.clearTimeout(t1);
    };
  }, [mystery.cards, pickedIdx]);

  const handlePickCard = (idx: number) => {
    if (pickedIdx !== null) return;
    sfx.draw();
    setPickedIdx(idx);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 p-3 sm:p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="mystery-cards-title"
    >
      <div className="celebrate-card w-full max-w-[640px] rounded-2xl border border-[#f5b942]/55 bg-[#121622] p-4 sm:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.88)]">
        {/* Character + Spot Header */}
        <div className="flex items-center gap-3 border-b border-[#262c3f] pb-3">
          {art ? (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#2f3447] bg-[#0b0e15] p-1">
              <img
                src={art}
                alt={charName}
                className="h-12 w-auto object-contain drop-shadow-[0_4px_8px_rgba(0,0,0,0.85)]"
              />
            </div>
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#2f3447] bg-[#0b0e15] text-2xl">
              {roleMeta.icon}
            </div>
          )}

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-bold text-[#98a0b8]">
              <span className="text-white">{charName}</span>
              <span aria-hidden="true">·</span>
              <span>{roleMeta.label}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#f5b942] tabular-nums">
                {mystery.side} {mystery.coord}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#c5c9d6]">
                Deck #{deckEdition.id} {deckEdition.name}
              </span>
            </div>
            <h2
              id="mystery-cards-title"
              className="mt-0.5 font-display text-lg font-extrabold leading-tight text-white sm:text-xl"
              style={{ textWrap: 'balance' }}
            >
              {pickedIdx === null ? 'Pick One of the Four Mystery Cards' : 'Card Revealed'}
            </h2>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[#98a0b8]">
              {stakesMeta.oddsText} — {stakesMeta.vibe}
            </p>
          </div>
        </div>

        {/* 4 Tactile 3D Flipping Cards */}
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
          {mystery.cards.map((card, idx) => {
            const isPicked = pickedIdx === idx;
            const meta = getOutcomeVisualMeta(card);

            return (
              <button
                key={idx}
                type="button"
                disabled={pickedIdx !== null}
                onClick={() => handlePickCard(idx)}
                aria-label={
                  isPicked
                    ? `Revealed mystery card: ${card.label}`
                    : pickedIdx !== null
                      ? 'Unpicked mystery card (face down)'
                      : 'Pick mystery card'
                }
                className={`mystery-card-scene group relative min-h-[164px] sm:min-h-[196px] w-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f5b942] transition-all duration-300 ${
                  pickedIdx === null
                    ? 'cursor-pointer hover:-translate-y-1.5 active:scale-[0.97]'
                    : isPicked
                      ? 'cursor-default scale-[1.03] z-10'
                      : 'cursor-default opacity-35 saturate-50 scale-[0.96]'
                }`}
              >
                <div
                  className={`mystery-card-inner ${isPicked ? 'mystery-card-flipped' : ''}`}
                >
                  {/* Card Back — Matches Pimps & Hoes VIP Deck (Zero Numbers) */}
                  <div className="mystery-card-face rounded-[14px] transition-shadow group-hover:shadow-[0_0_24px_rgba(251,191,36,0.55)]">
                    <SquareCardBack footerText="MYSTERY" />
                  </div>

                  {/* Card Front (Face Up — ONLY rendered for the picked card so the other 3 stay a mystery) */}
                  {isPicked && (
                    <div
                      className={`mystery-card-face mystery-card-front flex flex-col justify-between rounded-xl border-2 p-2.5 shadow-[0_12px_26px_rgba(0,0,0,0.75)] opacity-100 ring-2 ring-white/25 ${meta.bgClass} ${meta.borderClass}`}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-extrabold tracking-wide">
                        <span className={meta.toneClass}>{meta.tag}</span>
                        <span className="font-mono text-[#cbd5e1]">PICKED</span>
                      </div>

                      <div className="my-1.5 flex flex-col items-center text-center">
                        <span aria-hidden="true" className="text-2xl leading-none sm:text-3xl">
                          {meta.icon}
                        </span>
                        <div className="mt-2 font-display text-[13px] font-extrabold leading-snug text-white sm:text-sm">
                          {card.label}
                        </div>
                      </div>

                      <div className="border-t border-white/10 pt-1.5 text-center font-mono text-[9.5px] font-bold uppercase tracking-wider text-[#cbd5e1]">
                        Your Pick
                      </div>
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Guidance or Continue Action */}
        <div className="mt-4 border-t border-[#262c3f] pt-3">
          {chosenOutcome && chosenMeta ? (
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className={`text-sm font-extrabold ${chosenMeta.toneClass}`}>
                  {chosenMeta.icon} {chosenOutcome.label}
                </div>
                <div className="mt-0.5 text-xs text-[#cbd5e1]">
                  {getOutcomeEffectHint(chosenOutcome, player)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onConfirm(chosenOutcome)}
                className="min-h-[46px] shrink-0 whitespace-nowrap rounded-xl px-6 py-2.5 text-sm font-black tracking-wide text-[#0d1018] shadow-lg transition-transform hover:brightness-110 active:scale-[0.97]"
                style={{ backgroundColor: chosenMeta.btnColor }}
              >
                Continue
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-[#98a0b8]">
              <span>Same four unique cards all game — shuffled into new spots each visit.</span>
              <span className="shrink-0 font-mono font-bold text-[#f5b942] tabular-nums">
                Cash: ${player.cash.toLocaleString()}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
