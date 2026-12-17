import { Subject, StudyTask, StudyStyle, StudyRoadmap, TaskType } from '../types';

export function generateStudyRoadmap(
  examName: string,
  examDateStr: string,
  dailyHours: number,
  studyStyle: StudyStyle,
  subjects: Subject[]
): StudyRoadmap {
  const today = new Date();
  const examDate = examDateStr ? new Date(examDateStr) : new Date(Date.now() + 30 * 86400000);
  const diffTime = Number.isFinite(examDate.getTime()) ? examDate.getTime() - today.getTime() : 30 * 86400000;
  const rawDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const remainingDays = Math.max(3, Math.min(120, Number.isFinite(rawDays) ? rawDays : 30));

  // Flatten all chapters with weighted priority
  interface QueuedChapter {
    subjectId: string;
    subjectName: string;
    subjectColor: string;
    chapterTitle: string;
    confidence: string;
    weight: number;
    hoursNeeded: number;
  }

  const queue: QueuedChapter[] = [];

  subjects.forEach((sub) => {
    sub.chapters.forEach((ch) => {
      // Weak subjects get 50% more weight / priority allocation
      let multiplier = 1.0;
      if (ch.confidence === 'Weak') multiplier = 1.5;
      else if (ch.confidence === 'Strong') multiplier = 0.7;

      if (studyStyle === 'Weak-Subject Heavy' && ch.confidence === 'Weak') {
        multiplier = 2.0;
      }

      const adjustedHours = Math.max(3, Math.round(ch.estimatedHours * multiplier));

      queue.push({
        subjectId: sub.id,
        subjectName: sub.name,
        subjectColor: sub.color,
        chapterTitle: ch.title,
        confidence: ch.confidence,
        weight: ch.weightage * multiplier,
        hoursNeeded: adjustedHours,
      });
    });
  });

  // Sort queue by weight (heaviest/weakest first)
  queue.sort((a, b) => b.weight - a.weight);

  // Reserve final 15% of days (min 2 days, max 14 days) for Mock Tests & Error-Log Reviews
  const mockTestDaysCount = Math.min(14, Math.max(2, Math.floor(remainingDays * 0.15)));
  const contentDaysCount = remainingDays - mockTestDaysCount;

  const tasks: StudyTask[] = [];
  let queueIndex = 0;

  for (let day = 1; day <= remainingDays; day++) {
    const taskDate = new Date(today);
    taskDate.setDate(today.getDate() + (day - 1));
    const dateStr = taskDate.toISOString().split('T')[0];

    // Every 7th day (and not in mock test phase): Spaced Repetition Revision Day
    if (day % 7 === 0 && day <= contentDaysCount) {
      tasks.push({
        id: `task-rev-${day}`,
        dayNumber: day,
        dateStr,
        subjectId: 'revision',
        subjectName: 'Spaced Repetition',
        subjectColor: 'amber',
        chapterTitle: 'Weekly Cumulative Revision & Flashcards',
        taskType: 'Revision',
        durationMins: Math.min(dailyHours * 60, 120),
        completed: false,
        notes: 'Review all flashcards and formula sheets from the previous 6 days.',
      });
      continue;
    }

    // Final 15% days: Full-length Mock Tests & Error-Log Review
    if (day > contentDaysCount) {
      const isMockDay = (day - contentDaysCount) % 2 === 1;
      tasks.push({
        id: `task-mock-${day}`,
        dayNumber: day,
        dateStr,
        subjectId: 'mock',
        subjectName: isMockDay ? 'Full Mock Test' : 'Error Log & Formulas',
        subjectColor: isMockDay ? 'rose' : 'purple',
        chapterTitle: isMockDay ? `Simulated Mock Test #${Math.ceil((day - contentDaysCount) / 2)}` : 'Deep-Dive Error Analysis & Formula Memorization',
        taskType: isMockDay ? 'Mock Test' : 'Error-Log Review',
        durationMins: dailyHours * 60,
        completed: false,
        notes: isMockDay ? 'Timed exam condition with strict negative marking evaluation.' : 'Analyze incorrect mock test questions and derive underlying concepts.',
      });
      continue;
    }

    // Content Study Days
    let minutesAllocatedToday = 0;
    const dailyTargetMins = dailyHours * 60;

    while (minutesAllocatedToday < dailyTargetMins && queueIndex < queue.length) {
      const item = queue[queueIndex];
      const taskDuration = Math.min(dailyTargetMins - minutesAllocatedToday, 90); // 90 min blocks

      let taskType: TaskType = 'Concept';
      if (item.confidence === 'Weak') taskType = 'PYQ Practice';
      else if (Math.random() > 0.6) taskType = 'Revision';

      tasks.push({
        id: `task-${day}-${queueIndex}`,
        dayNumber: day,
        dateStr,
        subjectId: item.subjectId,
        subjectName: item.subjectName,
        subjectColor: item.subjectColor,
        chapterTitle: item.chapterTitle,
        taskType,
        durationMins: taskDuration,
        completed: false,
        notes: `Focus on high-weightage derivations and past year questions for ${item.chapterTitle}.`,
      });

      minutesAllocatedToday += taskDuration;
      queueIndex++;

      // If queue is exhausted, loop back for extra practice / PYQs
      if (queueIndex >= queue.length) {
        queueIndex = 0;
      }
    }

    // If remaining minutes today, add PYQ Practice block
    if (minutesAllocatedToday < dailyTargetMins && queue.length > 0) {
      const fallbackItem = queue[Math.floor(Math.random() * queue.length)];
      tasks.push({
        id: `task-extra-${day}`,
        dayNumber: day,
        dateStr,
        subjectId: fallbackItem.subjectId,
        subjectName: fallbackItem.subjectName,
        subjectColor: fallbackItem.subjectColor,
        chapterTitle: `${fallbackItem.chapterTitle} (Extra PYQs)`,
        taskType: 'PYQ Practice',
        durationMins: dailyTargetMins - minutesAllocatedToday,
        completed: false,
        notes: 'Solve 15-20 previous year questions to reinforce problem-solving speed.',
      });
    }
  }

  return {
    examName,
    examDate: examDateStr,
    remainingDays,
    dailyHours,
    studyStyle,
    subjects,
    tasks,
    createdAt: new Date().toISOString(),
  };
}

export function generateICS(roadmap: StudyRoadmap): string {
  let ics = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//ExamFlow Study Planner//EN\n';
  roadmap.tasks.forEach((t) => {
    const dt = t.dateStr.replace(/-/g, '');
    ics += 'BEGIN:VEVENT\n';
    ics += `UID:examflow-${t.id}@examflow.app\n`;
    ics += `DTSTAMP:${dt}T090000Z\n`;
    ics += `DTSTART:${dt}T090000Z\n`;
    ics += `DTEND:${dt}T${Math.floor(9 + t.durationMins / 60).toString().padStart(2, '0')}${(t.durationMins % 60).toString().padStart(2, '0')}00Z\n`;
    ics += `SUMMARY:[${t.subjectName}] ${t.chapterTitle} (${t.taskType})\n`;
    ics += `DESCRIPTION:Task: ${t.chapterTitle}\\nType: ${t.taskType}\\nNotes: ${t.notes || 'None'}\n`;
    ics += 'END:VEVENT\n';
  });
  ics += 'END:VCALENDAR';
  return ics;
}

export function generateCSV(roadmap: StudyRoadmap): string {
  let csv = 'Day,Date,Subject,Task/Chapter,Type,Duration (Mins),Completed,Notes\n';
  roadmap.tasks.forEach((t) => {
    csv += `"${t.dayNumber}","${t.dateStr}","${t.subjectName}","${t.chapterTitle.replace(/"/g, '""')}","${t.taskType}","${t.durationMins}","${t.completed ? 'Yes' : 'No'}","${(t.notes || '').replace(/"/g, '""')}"\n`;
  });
  return csv;
}
