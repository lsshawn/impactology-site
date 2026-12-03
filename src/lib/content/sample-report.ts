/**
 * A mock diagnostic report, built to show Impactology what the report prompt in
 * "Diagnostic Platform Rqmts and Report Prompt_v1" turns into. Categories and
 * their "why it matters" lines come from the Improve My Productivity
 * self-assessment; five actions come from the "Manage My Time & Bandwidth"
 * microlearning. Scores, the participant and the persona summaries are made up.
 */

export type Band = 'priority' | 'building' | 'strength';

export interface Action {
	title: string;
	description: string;
	why: string;
	stretch?: boolean;
}

export interface CategoryResult {
	id: string;
	name: string;
	score: number;
	summary: string;
	actions: Action[];
	success: string;
}

export const bands: { id: Band; label: string; range: string; min: number; max: number }[] = [
	{ id: 'priority', label: 'Priority development area', range: '1.0 to 1.9', min: 1, max: 1.9 },
	{ id: 'building', label: 'Building area', range: '2.0 to 2.9', min: 2, max: 2.9 },
	{ id: 'strength', label: 'Relative strength', range: '3.0 to 4.0', min: 3, max: 4 }
];

export const bandOf = (score: number): Band =>
	score < 2 ? 'priority' : score < 3 ? 'building' : 'strength';

export const sampleReport = {
	slug: 'improve-my-productivity',
	goal: 'Improve My Productivity',
	participant: 'Alex Morgan',
	date: '1 December 2026',
	persona: {
		code: 'KA',
		name: 'The Practical Problem Solver',
		line: 'You work out how something actually functions, then you go and change it.'
	},
	overview: [
		'Thank you for taking the Improve My Productivity diagnostic. Setting aside time to look at how you work, when the work itself never stops, says a lot about your commitment to getting better.',
		'Small changes to how you plan, focus and recover add up quickly. This report helps you pick the ones that will make the biggest difference for you.'
	],
	purpose: [
		'This report covers six areas that shape how productive you are day to day. It shows where you are already strong and where focused effort will pay off most.',
		'Each area comes with practical actions matched to your scores, so you can move from insight to a plan this week.'
	],
	keyMessages: [
		{
			title: 'Your answers are a starting point',
			text: 'A snapshot of today, not a final result. Your responses reflect how you see yourself today, at one point in time. They are not a fixed measure of your ability or your potential.'
		},
		{
			title: 'Your results are confidential',
			text: 'Your responses and this report belong to you. Your individual results are not shared with your employer, manager or colleagues. You decide whether to share this report, who sees it, and how much of it you share.'
		},
		{
			title: 'There are no good or bad scores',
			text: 'Lower scores simply show where a little focused effort will make the biggest difference, and higher scores show strengths you can build on.'
		},
		{
			title: 'Your self-view is one view',
			text: 'Self-ratings are most useful when you test them against what others see, so use this report to open a conversation. It is the start of a development journey.'
		}
	],
	howToUse: [
		{
			title: 'Read your tailored recommendations',
			text: 'Every recommendation in this report is matched to your responses, so the actions reflect where you are today in each development category.'
		},
		{
			title: 'Build your development plan',
			text: 'Use this report as input to a personal development plan for this goal. Pick two or three actions, add target dates, and decide how you will know you have made progress.'
		},
		{
			title: 'Take action',
			text: 'Share the report with your manager, mentor or coach. Talking through your results helps you check your self-view, gain support, and stay accountable for the actions you choose.'
		}
	],
	standsOut:
		'You are clear on what matters and who decides, so your effort goes to the right work. Where your productivity leaks is in how that work is protected. Notifications break your focus, and you tend to push through without breaks until you are worn out. Your scheduling and your definition of "done" sit in the middle: good habits that are not yet consistent. The pattern is common for people who are quick to act, because the same drive that gets work moving also makes it hard to stop and reset.',
	meansForMe:
		'As a Practical Problem Solver, you learn by testing, so treat each action here as a two-week experiment rather than a rule. Your bias to act is a strength; pointing it at your own focus and energy is where the next gain is.',
	priorities: [
		'Limit distractions and notifications',
		'Build in breaks',
		'Use structured scheduling'
	],
	categories: [
		{
			id: 'distractions',
			name: 'Limit Distractions and Notifications',
			score: 1.6,
			summary:
				'Interruptions fragment attention and make it harder to resume focused work. You respond fast, which people value, but it means your best thinking keeps getting cut short. Because you like to fix things the moment you see them, every ping feels like a problem worth solving.',
			actions: [
				{
					title: 'Run focus blocks with notifications off',
					description:
						'Pick two 60-minute blocks this week. Close email and chat, silence your phone and set a status that says when you will be back.',
					why: 'Each interruption costs you minutes of refocusing. Two clean blocks show you how much more you finish without them.'
				},
				{
					title: 'Batch your messages',
					description:
						'Check email and chat at three set times a day, for example 9am, 1pm and 4pm, and close them in between.',
					why: 'Batching turns dozens of small switches into three planned ones, and most messages can wait a couple of hours.'
				},
				{
					title: 'Agree focus hours with your team',
					description:
						'Propose a shared quiet window, such as Tuesday and Thursday mornings, when the team avoids meetings and non-urgent messages.',
					why: 'Your own boundaries hold better when the people around you share them.',
					stretch: true
				}
			],
			success:
				'You protect at least two focus blocks a week, finish the work you planned for them, and your team knows when not to interrupt you.'
		},
		{
			id: 'breaks',
			name: 'Build in Breaks',
			score: 1.8,
			summary:
				'Structured breaks help maintain performance during long periods of work. You are comfortable pushing on until a problem is solved, and that stamina gets results. The cost shows up late in the day, when the quality of your decisions drops without you noticing.',
			actions: [
				{
					title: 'Work in 50/10 cycles',
					description:
						'For one week, work for 50 minutes and then step away for 10. Use a timer so you do not have to remember.',
					why: 'Short, regular breaks keep your focus steady instead of letting it run down to empty.'
				},
				{
					title: 'Walk between meetings',
					description:
						'After any meeting longer than 45 minutes, take a five-minute walk before you start the next thing.',
					why: 'Movement resets attention faster than scrolling, and it stops one meeting bleeding into the next.'
				},
				{
					title: 'Test your breaks like an experiment',
					description:
						'For a week, rate your focus out of 10 before and after each break. Look for the pattern at the end of the week.',
					why: 'You trust what you have tested. Your own numbers will tell you which breaks are worth keeping.',
					stretch: true
				}
			],
			success:
				'Your afternoons are as productive as your mornings, and you take breaks because you planned them, not because you ran out of energy.'
		},
		{
			id: 'scheduling',
			name: 'Use Structured Scheduling',
			score: 2.3,
			summary:
				'Specific time blocks create limits that help keep focus and stop tasks expanding to fill the day. You already plan your week, but the plan gives way when something urgent turns up. Holding a few fixed blocks would give your planning the follow-through it deserves.',
			actions: [
				{
					title: 'Block time for your highest-value work',
					description:
						'Schedule weekly protected blocks for the work only you can do, such as planning and thinking. Hold them for a month and note what you got done in them.',
					why: 'Without protected time, urgent requests crowd out important work. Blocking time makes your priorities visible on your calendar.'
				},
				{
					title: 'Give one task a firm, shorter deadline',
					description:
						'Pick a task you have been putting off. Give it a deadline half as long as you would normally allow, and put it in your calendar.',
					why: 'A tight limit stops a task expanding to fill the time available.'
				},
				{
					title: 'Run a two-week time audit',
					description:
						'Track your time in five categories for two weeks. Compare it with where you think your time should go, then set one target shift for next month.',
					why: 'Most people spend their time differently from how they think they do. Data shows you exactly where to change.',
					stretch: true
				}
			],
			success:
				'Your protected blocks survive most weeks, and the tasks you schedule finish close to the time you gave them.'
		},
		{
			id: 'outcomes',
			name: 'Set Clear Outcomes',
			score: 2.7,
			summary:
				'A defined target directs attention and effort towards a clear result. You often know what "done" looks like, but not every day. On days you skip it, your work expands to fit the time and finishing becomes harder to judge.',
			actions: [
				{
					title: 'Write the "done" line first',
					description:
						'Before you start each piece of work, write one sentence describing what finished looks like.',
					why: 'A clear finish line tells you when to stop polishing and move on.'
				},
				{
					title: 'Name three outcomes each morning',
					description:
						'Start each day by writing the three outcomes that would make it a good day. Check them off before you leave.',
					why: 'Three is few enough to finish and enough to make real progress.'
				},
				{
					title: 'Swap practices with a peer',
					description:
						'Walk a colleague through a typical week on your calendar and ask for one suggestion. Try it for two weeks, then return the favour.',
					why: 'An outside view spots traps you cannot see in your own calendar.',
					stretch: true
				}
			],
			success:
				'You can say what "done" means for every task you start, and most days end with your three outcomes complete.'
		},
		{
			id: 'roles',
			name: 'Be Clear on Roles and Decision Makers',
			score: 3.2,
			summary:
				'Unclear roles and decision makers create friction and delays. You are good at working out who owns what, which keeps your work moving when others get stuck.',
			actions: [
				{
					title: 'Name the owner and decider up front',
					description:
						'At the start of your next project, write down one owner and one decider for each workstream and share it with the group.',
					why: 'Doing it out loud turns your instinct into a team habit and saves everyone from waiting on the wrong person.'
				}
			],
			success: ''
		},
		{
			id: 'priorities',
			name: 'Prioritise Work by Impact',
			score: 3.6,
			summary:
				'Reacting to whatever feels most urgent creates busy days without results. You are already good at telling urgent from important, and you put your effort where it counts.',
			actions: [
				{
					title: 'Apply the 4Ds to your to-do list',
					description:
						'Mark every item on your list as do, delegate, defer or delete, and act on the result within the week.',
					why: 'A regular sort frees up time for the high-impact work you are already good at choosing.'
				}
			],
			success: ''
		}
	] satisfies CategoryResult[],
	nextSteps: [
		'Speak to your manager, coach or mentor about this report.',
		'Create a specific development goal and plan with Mira on Impactora.',
		'Take a free reassessment of this goal in 90 days.'
	],
	miraPrompt:
		'Help me build a 30-day plan to improve my productivity. My lowest areas are limiting distractions and building in breaks.',
	disclaimer:
		'IMPORTANT INFORMATION This report is provided for personal development and informational purposes only. It is based solely on your own self-assessment responses and is not a psychological, clinical or employment assessment. It should not be used as the basis for hiring, promotion, compensation or other employment decisions. The recommendations are general suggestions and do not constitute professional, legal, financial or medical advice. Impactora makes no guarantee of any specific career outcome and, to the fullest extent permitted by law, is not liable for any decisions made or actions taken based on this report. Use of this report is subject to the Impactora Terms of Service and Privacy Policy.'
};
