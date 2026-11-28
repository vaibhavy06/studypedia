import React, { useState } from 'react';
import { Gift, Heart, Sparkles, Trophy } from 'lucide-react';
import { useStudy } from '../store/StudyContext';
import { ACHIEVEMENTS, PET_OPTIONS } from '../data/presets';

export const RewardsPetPage: React.FC = () => {
  const { state, todayDate, level, levelProgress, updateSettings, claimDailyReward, pushToast } = useStudy();
  const [petMessage, setPetMessage] = useState('Ready for a calm, cozy study session together!');

  const petDef = PET_OPTIONS.find((p) => p.id === state.settings.petType) ?? PET_OPTIONS[0];
  const stageIdx = Math.min(petDef.stages.length - 1, Math.floor((level - 1) / 2));
  const rewardClaimed = state.settings.dailyRewardClaimedDate === todayDate;

  const interactWithPet = (action: 'pet' | 'tea' | 'nap') => {
    if (action === 'pet') {
      setPetMessage(`${state.settings.petName} purrs happily! "You're doing wonderfully."`);
      updateSettings({ petEnergy: Math.min(100, state.settings.petEnergy + 5) });
    } else if (action === 'tea') {
      setPetMessage(`${state.settings.petName} sips warm chamomile tea with you ☕`);
      updateSettings({ petEnergy: Math.min(100, state.settings.petEnergy + 10) });
    } else {
      setPetMessage(`${state.settings.petName} curls up for a cozy power nap ☁️`);
    }
    pushToast(`${state.settings.petName} smiled!`);
  };

  return (
    <div className="space-y-6 pb-20 lg:pb-8">
      {/* Companion & XP Level Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bloom-card p-6 flex flex-col justify-between space-y-4" style={{ backgroundColor: 'var(--bg-soft)' }}>
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/75" style={{ color: '#353535' }}>
                Study Companion · Stage {stageIdx + 1}
              </span>
              <h3 className="font-serif-display text-2xl font-semibold mt-2">{state.settings.petName}</h3>
              <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                {petDef.description}
              </p>
            </div>
            <div className="text-5xl select-none">{petDef.stages[stageIdx]}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-white/80 text-xs italic" style={{ color: '#353535' }}>
            "{petMessage}"
          </div>

          <div>
            <div className="flex justify-between text-xs mb-1 tabular-nums">
              <span>Companion Energy</span>
              <span className="font-semibold">{state.settings.petEnergy}%</span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden bg-white/60">
              <div className="h-full rounded-full transition-all" style={{ width: `${state.settings.petEnergy}%`, backgroundColor: 'var(--accent-primary)' }} />
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button onClick={() => interactWithPet('pet')} className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white/85 hover:bg-white flex items-center gap-1 cursor-pointer" style={{ color: '#353535' }}>
              <Heart className="w-3.5 h-3.5 text-pink-500" /> Gentle Pet
            </button>
            <button onClick={() => interactWithPet('tea')} className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white/85 hover:bg-white cursor-pointer" style={{ color: '#353535' }}>
              🍵 Share Warm Tea
            </button>
            <button onClick={() => interactWithPet('nap')} className="px-3.5 py-2 rounded-full text-xs font-semibold bg-white/85 hover:bg-white cursor-pointer" style={{ color: '#353535' }}>
              ☁️ Cozy Rest
            </button>
          </div>
        </div>

        {/* XP, Level & Daily Gift */}
        <div className="lg:col-span-6 space-y-6">
          <div className="bloom-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>Your Study Level</div>
                <h3 className="font-serif-display text-2xl font-semibold flex items-center gap-2">
                  Level {level} <Sparkles className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
                </h3>
              </div>
              <div className="text-right tabular-nums">
                <div className="text-lg font-bold">{state.settings.xp} XP</div>
                <div className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>
                  {250 - (state.settings.xp % 250)} XP to next level
                </div>
              </div>
            </div>
            <div className="h-3 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${levelProgress}%`, backgroundColor: 'var(--accent-primary)' }} />
            </div>
          </div>

          <div className="bloom-card p-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-3 rounded-2xl text-xl" style={{ backgroundColor: 'var(--bg-peach)' }}>
                <Gift className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-serif-display text-base font-semibold">Daily Bloom Gift</h4>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  Claim +50 XP and +15 pet energy for showing up today.
                </p>
              </div>
            </div>
            <button
              disabled={rewardClaimed}
              onClick={claimDailyReward}
              className="px-4 py-2 rounded-full text-xs font-semibold text-white disabled:opacity-50 shrink-0 cursor-pointer"
              style={{ backgroundColor: 'var(--accent-primary)' }}
            >
              {rewardClaimed ? 'Claimed ✓' : 'Claim Gift'}
            </button>
          </div>
        </div>
      </div>

      {/* Achievement Badges Gallery */}
      <div className="bloom-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif-display text-lg font-semibold flex items-center gap-2">
            <Trophy className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} /> Achievement Gallery
          </h3>
          <span className="text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
            {state.settings.unlockedAchievements.length} / {ACHIEVEMENTS.length} unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {ACHIEVEMENTS.map((ach) => {
            const unlocked = state.settings.unlockedAchievements.includes(ach.id);
            return (
              <div
                key={ach.id}
                className="p-4 rounded-2xl border flex items-start gap-3 transition"
                style={{
                  borderColor: unlocked ? 'var(--accent-primary)' : 'var(--border-soft)',
                  backgroundColor: unlocked ? 'var(--bg-soft)' : 'var(--bg-elevated)',
                  opacity: unlocked ? 1 : 0.65,
                }}
              >
                <span className="text-2xl">{ach.emoji}</span>
                <div>
                  <div className="text-sm font-semibold">{ach.title}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    {ach.description}
                  </div>
                  <div className="text-[11px] font-semibold mt-1.5 tabular-nums">
                    {unlocked ? `Unlocked · +${ach.xp} XP` : `Locked · +${ach.xp} XP`}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
