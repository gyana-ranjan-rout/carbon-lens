'use client';

import { useState, useMemo } from 'react';
import { Icon, resolveIconName } from '@/components/Icons';
import { useCarbon } from '@/context/CarbonContext';
import { CHALLENGES, type Challenge } from '@/lib/carbonData';
import { ProgressRing } from '@/components/ProgressRing';
import { StatCard } from '@/components/StatCard';

type DifficultyFilter = 'all' | 'easy' | 'medium' | 'hard';

const LEADERBOARD = [
  { name: 'Aria Chen', challenges: 12, saved: 245 },
  { name: 'Marcus Lee', challenges: 10, saved: 198 },
  { name: 'Priya Patel', challenges: 9, saved: 186 },
  { name: 'YOU', challenges: 0, saved: 0 },
  { name: 'Sofia Rivera', challenges: 7, saved: 142 },
  { name: 'Kai Tanaka', challenges: 6, saved: 128 },
  { name: 'Emma Wilson', challenges: 5, saved: 95 },
  { name: 'Noah Ahmed', challenges: 4, saved: 78 },
];

const difficultyColors: Record<string, string> = {
  easy: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  medium: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  hard: 'text-red-400 bg-red-400/10 border-red-400/20',
};

const durationColors: Record<string, string> = {
  daily: 'text-blue-400 bg-blue-400/10',
  weekly: 'text-purple-400 bg-purple-400/10',
  monthly: 'text-orange-400 bg-orange-400/10',
};

export default function ChallengesPage() {
  const { challengeProgress, startChallenge, incrementChallenge, completeChallenge, profile } = useCarbon();
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyFilter>('all');

  const activeChallenges = useMemo(() => {
    return challengeProgress
      .filter(cp => cp.isActive)
      .map(cp => ({
        progress: cp,
        challenge: CHALLENGES.find(c => c.id === cp.challengeId)!,
      }))
      .filter(c => c.challenge);
  }, [challengeProgress]);

  const totalSaved = useMemo(() => {
    return challengeProgress.reduce((sum, cp) => {
      const challenge = CHALLENGES.find(c => c.id === cp.challengeId);
      return sum + (challenge ? cp.completedDays * challenge.impactPerDay : 0);
    }, 0);
  }, [challengeProgress]);

  const filteredChallenges = useMemo(() => {
    if (difficultyFilter === 'all') return CHALLENGES;
    return CHALLENGES.filter(c => c.difficulty === difficultyFilter);
  }, [difficultyFilter]);

  const isActive = (challengeId: string) =>
    challengeProgress.some(cp => cp.challengeId === challengeId && cp.isActive);

  const leaderboard = useMemo(() => {
    const lb = LEADERBOARD.map(entry => {
      if (entry.name === 'YOU') {
        return {
          ...entry,
          name: profile.name,
          challenges: challengeProgress.length,
          saved: Math.round(totalSaved),
          isUser: true,
        };
      }
      return { ...entry, isUser: false };
    });
    return lb.sort((a, b) => b.saved - a.saved).map((entry, i) => ({ ...entry, rank: i + 1 }));
  }, [profile.name, challengeProgress.length, totalSaved]);

  return (
    <div className="page-enter space-y-6 pb-8">
      {/* Header */}
      <div>
        <h1 className="font-display text-3xl font-bold gradient-text">Eco Challenges</h1>
        <p className="text-white/40 text-sm mt-1">Take on challenges to reduce your footprint and earn achievements</p>
      </div>

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-white/80 flex items-center gap-2">
            <span className="text-aurora-green">●</span> Active Challenges
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeChallenges.map(({ progress: cp, challenge }) => {
              const progressPct = Math.min(100, (cp.completedDays / challenge.targetDays) * 100);
              const saved = cp.completedDays * challenge.impactPerDay;
              const daysLeft = challenge.targetDays - cp.completedDays;

              return (
                <div key={cp.challengeId} className="glass-card p-5 space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="text-3xl"><Icon name={resolveIconName(challenge.icon)} className="w-8 h-8" /></div>
                      <div>
                        <h3 className="font-display font-semibold text-white">{challenge.title}</h3>
                        <p className="text-white/50 text-xs mt-0.5">{challenge.description}</p>
                      </div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${difficultyColors[challenge.difficulty]}`}>
                      {challenge.difficulty}
                    </span>
                  </div>

                  <div className="flex items-center gap-4">
                    <ProgressRing
                      progress={progressPct}
                      size={80}
                      strokeWidth={6}
                      color="#00ff87"
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex justify-between text-xs">
                        <span className="text-white/40">{cp.completedDays} / {challenge.targetDays} days</span>
                        <span className="text-emerald-400">{saved.toFixed(1)} kg saved</span>
                      </div>
                      {/* Progress bar */}
                      <div className="h-2 bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-aurora-green to-aurora-teal rounded-full transition-all duration-500"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <p className="text-white/40 text-[10px]">{daysLeft > 0 ? `${daysLeft} days remaining` : 'Challenge complete!'}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => incrementChallenge(cp.challengeId)}
                      disabled={cp.completedDays >= challenge.targetDays}
                      aria-label={`Check in today for challenge: ${challenge.title}`}
                      className="flex-1 px-3 py-2 rounded-lg bg-aurora-green/10 text-aurora-green text-sm font-medium hover:bg-aurora-green/20 transition-colors disabled:opacity-30"
                    >
                      ✓ Check In Today
                    </button>
                    {cp.completedDays >= challenge.targetDays && (
                      <button
                        onClick={() => completeChallenge(cp.challengeId)}
                        aria-label={`Complete challenge: ${challenge.title}`}
                        className="px-4 py-2 rounded-lg bg-gradient-to-r from-aurora-green to-aurora-teal text-forest-950 text-sm font-semibold hover:opacity-90 transition-opacity flex items-center gap-1"
                      >
                        Complete! <Icon name="globe" className="w-4 h-4 inline" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Impact Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="CO₂ SAVED"
          value={Math.round(totalSaved)}
          subtitle="kg"
          icon="leaf"
          color="aurora-green"
          delay={0}
        />
        <StatCard
          title="TREES EQUIVALENT"
          value={Math.round(totalSaved / 22)}
          subtitle="trees/year"
          icon="tree"
          color="aurora-teal"
          delay={100}
        />
        <StatCard
          title="KM NOT DRIVEN"
          value={Math.round(totalSaved / 0.21)}
          subtitle="km"
          icon="car"
          color="aurora-blue"
          delay={200}
        />
      </div>

      {/* Available Challenges */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-white/80">Available Challenges</h2>
          <div className="flex gap-1.5">
            {(['all', 'easy', 'medium', 'hard'] as DifficultyFilter[]).map(df => (
              <button
                key={df}
                onClick={() => setDifficultyFilter(df)}
                aria-label={`Filter challenges by difficulty: ${df === 'all' ? 'All' : df}`}
                aria-pressed={difficultyFilter === df}
                className={`px-3 py-1 rounded-lg text-xs transition-all ${
                  difficultyFilter === df
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white/70'
                }`}
              >
                {df === 'all' ? 'All' : df.charAt(0).toUpperCase() + df.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredChallenges.map((challenge, i) => {
            const active = isActive(challenge.id);
            const totalImpact = challenge.targetDays * challenge.impactPerDay;

            return (
              <div
                key={challenge.id}
                className="glass-card p-4 space-y-3 animate-fade-in"
                style={{ animationDelay: `${i * 80}ms` }}
              >
                <div className="flex items-start justify-between">
                  <Icon name={resolveIconName(challenge.icon)} className="w-7 h-7" />
                  <div className="flex gap-1.5">
                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${durationColors[challenge.duration]}`}>
                      {challenge.duration}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full border ${difficultyColors[challenge.difficulty]}`}>
                      {challenge.difficulty}
                    </span>
                  </div>
                </div>

                <div>
                  <h3 className="font-display font-semibold text-white text-sm">{challenge.title}</h3>
                  <p className="text-white/50 text-xs mt-1 leading-relaxed">{challenge.description}</p>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1 text-xs text-emerald-400/70">
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                    </svg>
                    <span>Save {totalImpact.toFixed(1)} kg CO₂</span>
                  </div>
                  <span className="text-white/40 text-[10px]">{challenge.targetDays} days</span>
                </div>

                {active ? (
                  <div className="px-3 py-2 rounded-lg bg-aurora-green/10 text-aurora-green text-xs font-medium text-center flex items-center justify-center gap-1">
                    In Progress <Icon name="sprout" className="w-3.5 h-3.5 inline" />
                  </div>
                ) : (
                  <button
                    onClick={() => startChallenge(challenge.id)}
                    aria-label={`Start challenge: ${challenge.title}`}
                    className="w-full px-3 py-2 rounded-lg border border-white/10 text-white/60 text-xs font-medium hover:bg-white/[0.06] hover:text-white hover:border-white/20 transition-all"
                  >
                    Start Challenge →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Leaderboard */}
      <div className="glass-card-static p-5 space-y-4">
        <h2 className="font-display text-lg font-semibold text-white/80 flex items-center gap-2">
          <Icon name="tree" className="w-5 h-5" /> Community Leaderboard
        </h2>

        <div className="space-y-1">
          {leaderboard.map((entry) => (
            <div
              key={entry.rank}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${
                entry.isUser
                  ? 'bg-aurora-green/[0.08] border border-aurora-green/20'
                  : 'hover:bg-white/[0.03]'
              }`}
            >
              {/* Rank */}
              <span className={`w-6 text-center font-display font-bold text-sm ${
                entry.rank === 1 ? 'text-amber-400' :
                entry.rank === 2 ? 'text-gray-300' :
                entry.rank === 3 ? 'text-amber-600' :
                'text-white/50'
              }`}>
                {entry.rank <= 3 ? ['1st', '2nd', '3rd'][entry.rank - 1] : entry.rank}
              </span>

              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                entry.isUser
                  ? 'bg-gradient-to-br from-aurora-green to-aurora-teal text-forest-950'
                  : 'bg-white/10 text-white/50'
              }`}>
                {entry.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>

              {/* Name */}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${entry.isUser ? 'text-aurora-green' : 'text-white/70'}`}>
                  {entry.name} {entry.isUser && '(You)'}
                </p>
                <p className="text-[10px] text-white/40">{entry.challenges} challenges</p>
              </div>

              {/* Score */}
              <div className="text-right">
                <p className={`text-sm font-semibold tabular-nums ${entry.isUser ? 'text-aurora-green' : 'text-white/50'}`}>
                  {entry.saved} kg
                </p>
                <p className="text-[10px] text-white/40">CO₂ saved</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
