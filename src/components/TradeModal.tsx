import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, ArrowDownRight, ArrowUpRight, CheckCircle2, Minus, Plus, X } from 'lucide-react';
import { Holding, StockItem } from '../types/trading';
import {
  formatAssetPrice,
  formatINR,
  getInrUnitPrice,
  getUnitLabel,
  isUsdQuoted,
  SIMULATED_USD_TO_INR,
} from '../data/seedData';
import { StockIcon } from './BrandMark';

interface TradeModalProps {
  mode: 'BUY' | 'SELL';
  stock: StockItem;
  availableBalance: number;
  holding?: Holding;
  onClose: () => void;
  onConfirm: (qty: number) => Promise<void>;
}

export function TradeModal({
  mode,
  stock,
  availableBalance,
  holding,
  onClose,
  onConfirm,
}: TradeModalProps) {
  const isGold = isUsdQuoted(stock);
  const stepSize = isGold ? 0.01 : 1;
  const minQty = isGold ? 0.01 : 1;
  const unitInrPrice = getInrUnitPrice(stock);

  const [qtyText, setQtyText] = useState(isGold ? '0.05' : '1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const ownedQty = holding?.quantity ?? 0;
  const maxAffordable = isGold
    ? Math.floor((availableBalance / Math.max(0.01, unitInrPrice)) * 100) / 100
    : Math.floor(availableBalance / Math.max(0.01, unitInrPrice));
  const maxQty = mode === 'BUY' ? Math.max(0, maxAffordable) : ownedQty;

  const qty = useMemo(() => {
    const parsed = isGold ? parseFloat(qtyText) : parseInt(qtyText, 10);
    if (!Number.isFinite(parsed) || parsed <= 0) return 0;
    return isGold ? Number(parsed.toFixed(2)) : parsed;
  }, [qtyText, isGold]);

  const totalValue = Number((qty * unitInrPrice).toFixed(2));
  const unitLabel = getUnitLabel(stock, qty);
  const isInvalid =
    qty < minQty ||
    (mode === 'BUY' && totalValue > availableBalance) ||
    (mode === 'SELL' && qty > ownedQty + 0.0001);

  const handleStep = (delta: number) => {
    const next = Math.max(minQty, Number((qty + delta).toFixed(2)));
    setQtyText(isGold ? next.toFixed(2) : String(Math.round(next)));
  };

  const handleConfirm = async () => {
    setError('');
    setSuccess('');
    if (qty < minQty) {
      setError(`Enter a valid quantity of at least ${minQty} ${unitLabel}.`);
      return;
    }
    if (mode === 'BUY' && totalValue > availableBalance) {
      setError(`Insufficient virtual balance. You need ${formatINR(totalValue, true)}.`);
      return;
    }
    if (mode === 'SELL' && qty > ownedQty + 0.0001) {
      setError(`You can only sell up to ${ownedQty} owned ${getUnitLabel(stock, ownedQty)}.`);
      return;
    }

    setSubmitting(true);
    try {
      await onConfirm(qty);
      setSuccess(
        mode === 'BUY'
          ? `Successfully bought ${qty} ${unitLabel} of ${stock.symbol}.`
          : `Successfully sold ${qty} ${unitLabel} of ${stock.symbol}.`,
      );
      window.setTimeout(onClose, 1100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Transaction failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const quickOptions = isGold
    ? [0.01, 0.05, 0.1, 0.25]
    : mode === 'BUY'
      ? [1, 5, 10, 25]
      : [1, 2, 5, 10];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#12101c] border border-[#2d2347] p-6 pb-8 sm:pb-6 shadow-2xl"
      >
        <div className="w-10 h-1 rounded-full bg-zinc-700 mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-3 mb-5">
          <div className="flex items-center gap-3">
            <StockIcon logoText={stock.logoText} color={stock.color} size={42} />
            <div>
              <h2 className="font-display text-lg font-bold text-white flex items-center gap-1.5">
                {mode === 'BUY' ? 'Buy' : 'Sell'} {stock.symbol}
              </h2>
              <p className="text-xs text-zinc-400">
                {stock.exchange} · Simulated {formatAssetPrice(stock, true)}
                {isGold ? ' / oz' : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trade window"
            className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1b162b] flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Quantity controls */}
        <div className="rounded-2xl bg-[#0b0912] border border-[#251d3a] p-4 mb-4">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>{isGold ? 'Lot Size (oz)' : 'Share Quantity'}</span>
            <span className="tabular-nums">
              {mode === 'BUY'
                ? `Available: ${formatINR(availableBalance, true)}`
                : `Owned: ${ownedQty} ${getUnitLabel(stock, ownedQty)}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleStep(-stepSize)}
              aria-label="Decrease quantity"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1a142a] border border-[#2e2449] flex items-center justify-center text-white hover:border-purple-500 cursor-pointer"
            >
              <Minus className="w-4 h-4" />
            </button>

            <input
              type="number"
              min={minQty}
              step={stepSize}
              value={qtyText}
              onChange={(e) => setQtyText(e.target.value)}
              className="flex-1 min-h-[44px] rounded-xl bg-[#151121] border border-[#2e2449] text-center font-mono text-lg font-bold text-white tabular-nums focus:outline-none focus:border-purple-500"
              aria-label={isGold ? 'Gold lot size in ounces' : 'Share quantity'}
            />

            <button
              type="button"
              onClick={() => handleStep(stepSize)}
              aria-label="Increase quantity"
              className="min-w-[44px] min-h-[44px] rounded-xl bg-[#1a142a] border border-[#2e2449] flex items-center justify-center text-white hover:border-purple-500 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-2 mt-3">
            {quickOptions.map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setQtyText(isGold ? n.toFixed(2) : String(n))}
                className={`min-h-[36px] rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                  Math.abs(qty - n) < 0.0001
                    ? 'bg-purple-600 text-white'
                    : 'bg-[#1a142a] text-zinc-300 hover:bg-[#251d3a]'
                }`}
              >
                {isGold ? n.toFixed(2) : n}
              </button>
            ))}
            <button
              type="button"
              onClick={() =>
                setQtyText(isGold ? Math.max(minQty, maxQty).toFixed(2) : String(Math.max(1, maxQty)))
              }
              disabled={maxQty < minQty}
              className="min-h-[36px] rounded-lg text-xs font-semibold bg-[#1a142a] text-purple-300 hover:bg-purple-900/40 disabled:opacity-40 cursor-pointer"
            >
              Max
            </button>
          </div>
        </div>

        {/* Summary breakdown */}
        <div className="space-y-2.5 text-sm mb-5 px-1">
          <div className="flex justify-between">
            <span className="text-zinc-400">
              {isGold ? 'Simulated Spot Price' : 'Simulated Order Price'}
            </span>
            <span className="font-mono tabular-nums text-white">
              {formatAssetPrice(stock, true)}
              {isGold ? '/oz' : ''}
            </span>
          </div>
          {isGold && (
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Simulated FX Rate</span>
              <span className="font-mono tabular-nums text-zinc-300">
                ₹{SIMULATED_USD_TO_INR} / USD ({formatINR(unitInrPrice, true)}/oz)
              </span>
            </div>
          )}
          {mode === 'SELL' && holding && (
            <div className="flex justify-between">
              <span className="text-zinc-400">Est. Simulated P&amp;L</span>
              {(() => {
                const pnl = (unitInrPrice - holding.avgPrice) * qty;
                return (
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {pnl >= 0 ? '+' : ''}
                    {formatINR(pnl, true)}
                  </span>
                );
              })()}
            </div>
          )}
          <div className="pt-2.5 border-t border-[#251d3a] flex justify-between items-center">
            <span className="font-medium text-zinc-200">
              {mode === 'BUY' ? 'Total Cost (INR)' : 'Estimated Selling Value'}
            </span>
            <span className="font-mono tabular-nums text-lg font-bold text-white">
              {formatINR(totalValue, true)}
            </span>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-500/12 border border-red-500/35 px-3.5 py-2.5 text-xs text-red-200 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="mb-4 rounded-xl bg-emerald-500/12 border border-emerald-500/35 px-3.5 py-2.5 text-xs text-emerald-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{success}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleConfirm}
          disabled={submitting || isInvalid || Boolean(success)}
          className={`w-full min-h-[50px] rounded-xl font-display font-bold text-sm tracking-wide flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50 cursor-pointer ${
            mode === 'BUY'
              ? 'bg-emerald-500 hover:bg-emerald-400 text-[#04140a]'
              : 'bg-red-500 hover:bg-red-400 text-white'
          }`}
        >
          {mode === 'BUY' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
          {submitting
            ? 'Processing simulated order…'
            : mode === 'BUY'
              ? `Confirm Virtual Buy (${qty} ${unitLabel})`
              : `Confirm Virtual Sell (${qty} ${unitLabel})`}
        </button>

        <p className="mt-3 text-center text-[11px] text-zinc-500">
          Simulated educational trade only · Zero real money involved
        </p>
      </motion.div>
    </div>
  );
}
