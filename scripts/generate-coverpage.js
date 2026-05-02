const fs = require('fs');
const path = require('path');
const readline = require('readline/promises');

function parseArgs(argv) {
  const result = {};

  for (let index = 2; index < argv.length; index += 1) {
    const argument = argv[index];
    if (!argument.startsWith('--')) {
      continue;
    }

    const [key, inlineValue] = argument.slice(2).split('=');
    if (inlineValue !== undefined) {
      result[key] = inlineValue;
      continue;
    }

    const nextValue = argv[index + 1];
    if (nextValue && !nextValue.startsWith('--')) {
      result[key] = nextValue;
      index += 1;
    } else {
      result[key] = true;
    }
  }

  return result;
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildCoverPage(data) {
  const lines = [
    '<!DOCTYPE html>',
    '<html lang="en">',
    '<head>',
    '  <meta charset="UTF-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
    `  <title>${escapeHtml(data.projectTitle)} - Cover Page</title>`,
    '  <style>',
    '    :root {',
    '      color-scheme: light;',
    '      --bg: #f4efe7;',
    '      --panel: #fffaf3;',
    '      --text: #1f2937;',
    '      --muted: #6b7280;',
    '      --accent: #8b5e34;',
    '      --border: rgba(31, 41, 55, 0.12);',
    '    }',
    '    * { box-sizing: border-box; }',
    '    body {',
    '      margin: 0;',
    '      min-height: 100vh;',
    '      display: grid;',
    '      place-items: center;',
    '      background: radial-gradient(circle at top, #fff7ec, var(--bg));',
    '      color: var(--text);',
    '      font-family: Georgia, "Times New Roman", serif;',
    '      padding: 32px;',
    '    }',
    '    .page {',
    '      width: min(900px, 100%);',
    '      background: var(--panel);',
    '      border: 1px solid var(--border);',
    '      border-radius: 24px;',
    '      box-shadow: 0 24px 60px rgba(31, 41, 55, 0.12);',
    '      overflow: hidden;',
    '    }',
    '    .topbar { height: 14px; background: linear-gradient(90deg, #8b5e34, #c8a97e, #8b5e34); }',
    '    .content { padding: 56px 48px; text-align: center; }',
    '    .institution {',
    '      font-size: 1rem;',
    '      letter-spacing: 0.18em;',
    '      text-transform: uppercase;',
    '      color: var(--muted);',
    '      margin-bottom: 20px;',
    '    }',
    '    h1 {',
    '      margin: 0;',
    '      font-size: clamp(2.4rem, 6vw, 4.8rem);',
    '      line-height: 1;',
    '    }',
    '    .subtitle {',
    '      margin: 18px auto 0;',
    '      max-width: 42rem;',
    '      font-size: 1.05rem;',
    '      color: var(--muted);',
    '      line-height: 1.6;',
    '    }',
    '    .meta {',
    '      margin: 40px auto 0;',
    '      display: grid;',
    '      gap: 14px;',
    '      width: min(520px, 100%);',
    '      text-align: left;',
    '    }',
    '    .row {',
    '      display: flex;',
    '      justify-content: space-between;',
    '      gap: 24px;',
    '      padding: 12px 16px;',
    '      border: 1px solid var(--border);',
    '      border-radius: 14px;',
    '      background: rgba(255, 255, 255, 0.65);',
    '    }',
    '    .label { color: var(--muted); font-weight: 700; }',
    '    .value { font-weight: 700; text-align: right; }',
    '    .footer {',
    '      margin-top: 42px;',
    '      font-size: 0.95rem;',
    '      color: var(--muted);',
    '    }',
    '    @media print {',
    '      body { background: white; padding: 0; }',
    '      .page { border: none; box-shadow: none; border-radius: 0; width: 100%; }',
    '    }',
    '  </style>',
    '</head>',
    '<body>',
    '  <main class="page">',
    '    <div class="topbar"></div>',
    '    <section class="content">',
    `      <div class="institution">${escapeHtml(data.institution)}</div>`,
    `      <h1>${escapeHtml(data.projectTitle)}</h1>`,
    `      <p class="subtitle">${escapeHtml(data.subtitle)}</p>`,
    '      <div class="meta">',
    `        <div class="row"><span class="label">Student</span><span class="value">${escapeHtml(data.studentName)}</span></div>`,
    `        <div class="row"><span class="label">Group / Class</span><span class="value">${escapeHtml(data.groupName)}</span></div>`,
    `        <div class="row"><span class="label">Instructor</span><span class="value">${escapeHtml(data.instructor)}</span></div>`,
    `        <div class="row"><span class="label">Discipline</span><span class="value">${escapeHtml(data.discipline)}</span></div>`,
    `        <div class="row"><span class="label">Date</span><span class="value">${escapeHtml(data.date)}</span></div>`,
    '      </div>',
    `      <div class="footer">${escapeHtml(data.footerNote)}</div>`,
    '    </section>',
    '  </main>',
    '</body>',
    '</html>'
  ];

  return lines.join('\n');
}

async function promptValue(rl, label, fallback) {
  const answer = (await rl.question(`${label}${fallback ? ` [${fallback}]` : ''}: `)).trim();
  return answer || fallback;
}

async function main() {
  const args = parseArgs(process.argv);
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  try {
    const data = {
      institution: args.institution || await promptValue(rl, 'Institution', 'University / College'),
      projectTitle: args.title || await promptValue(rl, 'Project title', 'E-Commerce Web Application'),
      subtitle: args.subtitle || await promptValue(rl, 'Subtitle', 'Node.js, Express.js, CRUD API, Jest and SuperTest'),
      studentName: args.student || await promptValue(rl, 'Student name', 'Student Name'),
      groupName: args.group || await promptValue(rl, 'Group / Class', 'Group / Class'),
      instructor: args.instructor || await promptValue(rl, 'Instructor', 'Instructor Name'),
      discipline: args.discipline || await promptValue(rl, 'Discipline', 'Web Development'),
      date: args.date || await promptValue(rl, 'Date', new Date().toLocaleDateString('en-GB')),
      footerNote: args.note || await promptValue(rl, 'Footer note', 'Course project submission')
    };

    const outputFile = args.output
      ? path.resolve(args.output)
      : path.join(process.cwd(), 'coverpage.html');

    const html = buildCoverPage(data);
    fs.writeFileSync(outputFile, html, 'utf8');

    console.log(`Cover page generated: ${outputFile}`);
  } finally {
    rl.close();
  }
}

main().catch((error) => {
  console.error('Cover page generation failed:', error.message);
  process.exit(1);
});