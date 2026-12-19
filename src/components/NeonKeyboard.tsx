import { useState } from 'react';
import { ChevronDown, ChevronUp, Crosshair, Delete, Keyboard, RotateCcw } from 'lucide-react';
import { Language } from '../game/types';

interface NeonKeyboardProps {
  language: Language;
  nextCharHint: string;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onKeyChar: (char: string) => void;
  onBackspace: () => void;
  onClear: () => void;
  onCycleTarget: () => void;
  onFocusNativeInput: () => void;
  onSwitchLanguage: (lang: Language) => void;
}

const EN_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

const HI_VOWELS_AND_MATRAS = [
  ['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ'],
  ['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ'],
  ['्', 'ं', 'ँ', 'ः', 'ॉ', 'ॅ', '़'],
];

const HI_CONSONANTS_1 = [
  ['क', 'ख', 'ग', 'घ', 'ङ', 'च', 'छ', 'ज', 'झ', 'ञ'],
  ['ट', 'ठ', 'ड', 'ढ', 'ण', 'त', 'थ', 'द', 'ध', 'न'],
  ['प', 'फ', 'ब', 'भ', 'म', 'य', 'र', 'ल', 'व'],
];

const HI_CONSONANTS_2 = [
  ['श', 'ष', 'स', 'ह', 'क्ष', 'त्र', 'ज्ञ', 'श्र', 'ड़', 'ढ़'],
  ['ा', 'ि', 'ी', 'ु', 'ू', 'े', 'ै', 'ो', 'ौ'],
  ['्', 'ं', 'ँ', 'ः', 'अ', 'आ', 'इ', 'ई', 'उ', 'ए'],
];

type HindiTab = 'c1' | 'c2' | 'vm';

export function NeonKeyboard({
  language,
  nextCharHint,
  collapsed,
  onToggleCollapse,
  onKeyChar,
  onBackspace,
  onClear,
  onCycleTarget,
  onFocusNativeInput,
  onSwitchLanguage,
}: NeonKeyboardProps) {
  const [hindiTab, setHindiTab] = useState<HindiTab>('c1');
  const [pressedKey, setPressedKey] = useState<string | null>(null);

  const hintLower = nextCharHint.toLowerCase();

  const triggerKey = (ch: string) => {
    setPressedKey(ch);
    onKeyChar(ch);
    window.setTimeout(() => {
      setPressedKey((cur) => (cur === ch ? null : cur));
    }, 110);
  };

  const renderKey = (ch: string, wide = false) => {
    const isHint = hintLower !== '' && (ch.toLowerCase() === hintLower || ch === nextCharHint);
    const isPressed = pressedKey === ch;

    return (
      <button
        key={ch}
        type="button"
        onPointerDown={(e) => {
          e.preventDefault();
          triggerKey(ch);
        }}
        className={`relative flex items-center justify-center rounded-md border font-semibold transition-all duration-75 select-none touch-manipulation active:scale-95 ${
          wide ? 'h-9 sm:h-10 min-w-[30px] flex-1 max-w-[44px]' : 'h-9 sm:h-10 flex-1 max-w-[42px]'
        } ${language === 'hi' ? 'font-hindi text-[15px] sm:text-base' : 'font-display text-sm sm:text-base uppercase'} ${
          isPressed
            ? 'scale-95 border-cyan-300 bg-cyan-400/35 text-white shadow-[0_0_12px_rgba(34,211,238,0.65)]'
            : isHint
            ? 'border-emerald-400/90 bg-emerald-500/20 text-emerald-200 shadow-[0_0_10px_rgba(74,222,128,0.45)]'
            : 'border-cyan-500/25 bg-[#0a132c]/90 text-slate-100 hover:border-cyan-400/55 hover:bg-cyan-500/15'
        }`}
        aria-label={ch}
      >
        {ch}
      </button>
    );
  };

  const activeHindiRows =
    hindiTab === 'c1' ? HI_CONSONANTS_1 : hindiTab === 'c2' ? HI_CONSONANTS_2 : HI_VOWELS_AND_MATRAS;

  return (
    <div className="w-full shrink-0 border-t border-cyan-500/25 bg-[#04091a]/95 px-1.5 sm:px-3 pt-1.5 pb-[max(0.45rem,env(safe-area-inset-bottom))]">
      {/* Slim toolbar above keys */}
      <div className="mx-auto max-w-2xl flex items-center justify-between gap-2 pb-1.5">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSwitchLanguage(language === 'en' ? 'hi' : 'en')}
            className="h-7 px-2.5 rounded border border-cyan-500/35 bg-cyan-500/10 text-[11px] font-semibold text-cyan-200 hover:bg-cyan-500/20 whitespace-nowrap transition-colors"
          >
            {language === 'en' ? 'EN · Switch to हिन्दी' : 'हिन्दी · English'}
          </button>

          {language === 'hi' && !collapsed && (
            <div className="flex items-center gap-1 bg-slate-900/80 p-0.5 rounded border border-slate-700/70">
              <button
                type="button"
                onClick={() => setHindiTab('c1')}
                className={`h-6 px-2 rounded text-[11px] font-hindi transition-colors whitespace-nowrap ${
                  hindiTab === 'c1' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                क–व
              </button>
              <button
                type="button"
                onClick={() => setHindiTab('c2')}
                className={`h-6 px-2 rounded text-[11px] font-hindi transition-colors whitespace-nowrap ${
                  hindiTab === 'c2' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                श–ज्ञ
              </button>
              <button
                type="button"
                onClick={() => setHindiTab('vm')}
                className={`h-6 px-2 rounded text-[11px] font-hindi transition-colors whitespace-nowrap ${
                  hindiTab === 'vm' ? 'bg-cyan-500/25 text-cyan-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                मात्रा
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onFocusNativeInput}
            className="h-7 px-2 rounded border border-purple-400/35 bg-purple-500/10 text-[11px] font-medium text-purple-200 hover:bg-purple-500/20 flex items-center gap-1 whitespace-nowrap transition-colors"
            title="Open device keyboard"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span className="hidden xs:inline sm:inline">Phone Keys</span>
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="h-7 w-7 rounded border border-slate-700/80 bg-slate-900/80 text-slate-300 hover:text-white flex items-center justify-center transition-colors"
            aria-label={collapsed ? 'Show keyboard' : 'Hide keyboard'}
            title={collapsed ? 'Show keyboard' : 'Hide keyboard'}
          >
            {collapsed ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Keys area */}
      {!collapsed && (
        <div className="mx-auto max-w-2xl flex flex-col gap-1 sm:gap-1.5">
          {language === 'en' ? (
            <>
              <div className="flex items-center justify-center gap-1">
                {EN_ROWS[0].map((ch) => renderKey(ch))}
              </div>
              <div className="flex items-center justify-center gap-1 px-3 sm:px-6">
                {EN_ROWS[1].map((ch) => renderKey(ch))}
              </div>
              <div className="flex items-center justify-center gap-1">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onCycleTarget();
                  }}
                  className="h-9 sm:h-10 px-2.5 sm:px-3 rounded-md border border-purple-500/35 bg-purple-950/50 text-purple-200 hover:bg-purple-500/20 flex items-center justify-center gap-1 text-[11px] font-semibold active:scale-95 transition-transform"
                  aria-label="Next Target"
                  title="Switch target (Tab)"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Target</span>
                </button>

                {EN_ROWS[2].map((ch) => renderKey(ch))}

                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onBackspace();
                  }}
                  className="h-9 sm:h-10 px-3 sm:px-4 rounded-md border border-cyan-500/30 bg-slate-900/90 text-slate-200 hover:bg-rose-500/20 hover:border-rose-400/50 flex items-center justify-center active:scale-95 transition-all"
                  aria-label="Backspace"
                >
                  <Delete className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <>
              {activeHindiRows.map((row, idx) => (
                <div key={`${hindiTab}-${idx}`} className="flex items-center justify-center gap-1">
                  {row.map((ch) => renderKey(ch, true))}
                </div>
              ))}
              <div className="flex items-center justify-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onCycleTarget();
                  }}
                  className="h-8 flex-1 max-w-[110px] rounded-md border border-purple-500/35 bg-purple-950/50 text-purple-200 text-[11px] font-semibold flex items-center justify-center gap-1 active:scale-95"
                >
                  <Crosshair className="w-3.5 h-3.5" />
                  <span>Target</span>
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onClear();
                  }}
                  className="h-8 flex-1 max-w-[100px] rounded-md border border-slate-600/50 bg-slate-900/90 text-slate-300 text-[11px] font-medium flex items-center justify-center gap-1 active:scale-95"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    onBackspace();
                  }}
                  className="h-8 flex-1 max-w-[120px] rounded-md border border-cyan-500/35 bg-slate-900/90 text-slate-100 hover:bg-rose-500/20 text-[11px] font-medium flex items-center justify-center gap-1 active:scale-95"
                >
                  <Delete className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
}
