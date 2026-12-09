export const STAT_CHAPTERS = ["overview", "month", "streak", "peak"] as const;
export type StatChapter = typeof STAT_CHAPTERS[number];
export type StatNotes = Partial<Record<StatChapter, string>>;
export type Voice = { title: string; line: string; notes?: StatNotes };
export type VoiceFacts = { total: number; busiestMonth: string | null; busiestMonthTotal: number; longestStreak: number; activeDays: number };

export function voiceOptions(facts: VoiceFacts): Voice[] {
  const { total, busiestMonth, busiestMonthTotal, longestStreak, activeDays } = facts;
  if (!total) return [];
  const share = busiestMonthTotal / total;
  const monthLead = busiestMonth && share >= .18 && total >= 30;
  const streakLead = longestStreak >= 14;
  const picks: Voice[] = [];
  if (monthLead) {
    const part = share >= .185 && share < .2 ? "nearly a fifth" : `${Math.round(share * 100)}%`;
    picks.push(
      { title: `The ${busiestMonth} Specialist`, line: `${busiestMonth} did ${part} of the work. The other months have been asked to comment.` },
      { title: `${busiestMonth}’s Employee of the Month`, line: `The award was meant to rotate. ${busiestMonth} appears to have missed the memo.` },
    );
  }
  if (streakLead) picks.push(
    { title:"The Regular", line:`${longestStreak} days in a row. Less of a streak, more of a standing appointment.` },
    { title:"The Calendar Negotiator", line:`You and the calendar agreed on ${longestStreak} days straight. The calendar had very little say.` },
  );
  if (activeDays >= 100) picks.push(
    { title:"The Familiar Face", line:`${activeDays} active days. At some point, GitHub should have started saving you a seat.` },
  );
  if (!picks.length && activeDays <= 5) return [
    {title:"The Limited Edition",line:"A short run. No filler episodes."},
    {title:"The Guest Appearance",line:"A brief appearance. Still made the credits."},
  ];
  if (!picks.length) return [
    {title:"The Quiet Regular",line:`${activeDays} active days. No press release, just a paper trail.`},
    {title:"The Part-Time Main Character",line:"Some weeks had a plot. Some weeks took the scenic route."},
  ];
  return picks;
}

type LocalFacts = { total:number; activeDays:number; calendarDays:number; leaders:number; busiestMonthTotal:number; longestStreak:number; busiestDay:number; medianActiveDay:number; peakDayCount:number };

export function localStatNotes(f: LocalFacts): StatNotes {
  if (!f.total || !f.activeDays) return {};
  const notes: StatNotes={};
  const coverage=f.activeDays/f.calendarDays;
  if (f.calendarDays<30) notes.overview="A short window so far. The rest of the calendar can wait.";
  else if (coverage>=.7) notes.overview="At this point your contribution grid might as well send you a recurring invite.";
  else if (coverage>=.35) notes.overview="The grid knows you well enough to save you a seat.";
  else if (f.activeDays<=5) notes.overview="A short run. No filler episodes.";
  else notes.overview="The grid got a few good chapters, with room to breathe in between.";

  if (f.activeDays>=3 && f.leaders>0) {
    const share=f.busiestMonthTotal/f.total;
    if (f.leaders>1) notes.month="The calendar couldn't pick a winner. They'll have to share the trophy.";
    else if (share>=.4) notes.month="That month carried a surprising amount of the group project.";
    else if (share>=.18) notes.month="This month did the heavy lifting. The others have been asked to comment.";
    else notes.month="A win without carrying the whole calendar. Sensible delegation.";
  }

  if (f.longestStreak>=28) notes.streak="After week four, the calendar stopped asking whether you'd be back.";
  else if (f.longestStreak>=7) notes.streak="The calendar pencilled you in and quietly switched to ink.";
  else if (f.longestStreak>=2) notes.streak="A few days in a row. Long enough for the grid to notice.";
  else if (f.activeDays>=3) notes.streak="No long streak. You preferred to make individual appearances.";

  if (f.activeDays>=3 && f.busiestDay>0) {
    const multiple=f.medianActiveDay>0 ? f.busiestDay/f.medianActiveDay : 1;
    if (f.peakDayCount>1) notes.peak="Several days showed up dressed as the busiest day.";
    else if (multiple>=4) notes.peak="Most days did their shift. This one offered to cover the whole floor.";
    else if (multiple>=2) notes.peak="One day had a noticeably longer to-do list.";
    else notes.peak="No grand finale. The busiest day wasn't wildly different from a typical active day.";
  }
  return notes;
}
