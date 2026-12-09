/**
 * Translates raw AVR-GCC / arduino-cli compiler diagnostics into warm,
 * student-friendly explanations with exact line numbers and quick fixes.
 */

export interface FriendlyCompileError {
  title: string;
  friendlyMessage: string;
  quickTip: string;
  lineNumber: number | null;
  rawError: string;
}

function extractLineNumber(raw: string): number | null {
  // Match standard GCC format: sketch.ino:14:3: error: ...
  const gccMatch = raw.match(/(?:\.ino|\.cpp|\.c):(\d+)(?::\d+)?:/i);
  if (gccMatch) {
    const n = Number(gccMatch[1]);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  const lineWord = raw.match(/\bline\s+(\d+)\b/i);
  if (lineWord) {
    const n = Number(lineWord[1]);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  return null;
}

export function translateCompileError(rawError: string): FriendlyCompileError {
  const clean = rawError.trim();
  const lineNumber = extractLineNumber(clean);
  const lineHint = lineNumber ? ` around line ${lineNumber}` : '';

  if (/expected\s*['"]?;['"]?\s*before/i.test(clean) || /expected\s*','\s*or\s*';'/i.test(clean)) {
    return {
      title: 'Missing Semicolon (;)',
      friendlyMessage: `Robosa Bot spotted a line${lineHint} that is missing a semicolon (;) at the very end!`,
      quickTip: 'Check the end of the highlighted line (or the line right above it) and add a semicolon ; to finish the command.',
      lineNumber,
      rawError: clean,
    };
  }

  const undeclared = clean.match(/['`]([^'`]+)['`]\s+was not declared in this scope/i);
  if (undeclared) {
    const ident = undeclared[1];
    return {
      title: `Unknown Name "${ident}"`,
      friendlyMessage: `Robosa Bot does not recognize "${ident}"${lineHint}. It might be misspelled, missing a capital letter, or not created yet.`,
      quickTip: `Double-check the spelling and capitalization of "${ident}" (for example, digitalWrite uses a capital W).`,
      lineNumber,
      rawError: clean,
    };
  }

  if (/expected\s*['"]?\}['"]?\s*at end of input/i.test(clean)) {
    return {
      title: 'Missing Closing Curly Brace }',
      friendlyMessage: 'One of your setup(), loop(), or if (...) blocks opened with a { brace and never closed with a matching } brace.',
      quickTip: 'Count your opening { and closing } braces and add the missing } at the bottom of the block.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/expected\s*['"]?\)['"]?\s*before/i.test(clean)) {
    return {
      title: 'Missing Closing Parenthesis )',
      friendlyMessage: `A command${lineHint} opened with ( and forgot its matching closing ) bracket.`,
      quickTip: 'Check your parentheses ( ... ) on that line so every opening bracket has a matching partner.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/missing terminating\s*"\s*character/i.test(clean)) {
    return {
      title: 'Unclosed Text Quotes (")',
      friendlyMessage: `A text message${lineHint} started with a quotation mark " and forgot the closing " at the end.`,
      quickTip: 'Wrap words like "Hello!" with quotation marks on both sides so Arduino knows where the text ends.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/too few arguments to function/i.test(clean)) {
    return {
      title: 'Missing Information Inside ( )',
      friendlyMessage: `A command${lineHint} needs one more value inside its parentheses to know what to do.`,
      quickTip: 'For example, digitalWrite(13, HIGH) needs both a pin number and HIGH or LOW separated by a comma.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/too many arguments to function/i.test(clean)) {
    return {
      title: 'Extra Value Inside ( )',
      friendlyMessage: `A command${lineHint} received more comma-separated values than it expects.`,
      quickTip: 'Check the values inside the parentheses on that line and remove any extra comma or number.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/undefined reference to [`']setup[`']/i.test(clean) || /undefined reference to [`']loop[`']/i.test(clean)) {
    return {
      title: 'Missing setup() or loop()',
      friendlyMessage: 'Every Arduino sketch needs both a void setup() { } section and a void loop() { } section.',
      quickTip: 'Make sure both void setup() and void loop() are spelled in lowercase with parentheses and curly braces.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/No such file or directory/i.test(clean)) {
    const inc = clean.match(/([A-Za-z0-9_.-]+\.h):\s*No such file/i);
    return {
      title: inc ? `Library "${inc[1]}" Not Installed` : 'External Library Not Found',
      friendlyMessage: 'This sketch tried to #include an external library that is not built into the Arduino Uno simulator.',
      quickTip: 'Use Robosa Blocks or the built-in component starter code, which run directly without external libraries.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/redefinition of/i.test(clean)) {
    return {
      title: 'Duplicate Name Used Twice',
      friendlyMessage: `Two variables or functions${lineHint} were given the exact same name.`,
      quickTip: 'Give each variable or helper function its own unique name so the Arduino does not get confused.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/invalid conversion|cannot convert/i.test(clean)) {
    return {
      title: 'Mismatched Value Type',
      friendlyMessage: `A command${lineHint} received the wrong kind of value (like text where a number was expected).`,
      quickTip: 'Make sure numbers do not have quotes around them and text messages are wrapped in double quotes.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/expected primary-expression|stray/i.test(clean)) {
    return {
      title: 'Unexpected Symbol in Code',
      friendlyMessage: `Robosa Bot bumped into an unexpected symbol or extra punctuation${lineHint}.`,
      quickTip: 'Inspect that line closely for stray characters, extra commas, or smart quotes copied from another document.',
      lineNumber,
      rawError: clean,
    };
  }

  if (/failed to fetch|network|timeout|ECONNREFUSED|compiler/i.test(clean)) {
    return {
      title: 'Compiler Server Unavailable',
      friendlyMessage: 'Robosa could not reach the Arduino compiler service right now.',
      quickTip: 'Check that the Robosa compile server is running, or try running a standalone battery/logic circuit.',
      lineNumber: null,
      rawError: clean,
    };
  }

  return {
    title: 'Small Code Hiccup',
    friendlyMessage: `Robosa Bot hit a quick syntax snag${lineHint} while checking your Arduino code.`,
    quickTip: 'Jump to the highlighted line, check your spelling and brackets, or switch back to Blocks for guided coding.',
    lineNumber,
    rawError: clean,
  };
}
