import React, { useEffect, useMemo, useRef } from 'react';
import CodeMirror, { type ReactCodeMirrorRef } from '@uiw/react-codemirror';
import { cpp } from '@codemirror/lang-cpp';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { RangeSetBuilder, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, type DecorationSet } from '@codemirror/view';
import { tags } from '@lezer/highlight';

export interface CodeLineRange {
  startLine: number;
  endLine: number;
}

export interface ArduinoCodeMirrorProps {
  value: string;
  theme: 'dark' | 'light';
  readOnly?: boolean;
  highlightedRange?: CodeLineRange | null;
  errorLine?: number | null;
  jumpToLine?: { line: number; seq: number } | null;
  onChange?: (nextValue: string) => void;
  onClickLine?: (lineNumber: number) => void;
  ariaLabel?: string;
}

const setHighlightLinesEffect = StateEffect.define<{
  range: CodeLineRange | null;
  errorLine: number | null;
}>();

const blockHighlightLineDeco = Decoration.line({
  attributes: { class: 'rb-cm-block-highlight' },
});

const errorHighlightLineDeco = Decoration.line({
  attributes: { class: 'rb-cm-error-highlight' },
});

const highlightLinesField = StateField.define<DecorationSet>({
  create() {
    return Decoration.none;
  },
  update(decorations, tr) {
    let next = decorations.map(tr.changes);
    for (const effect of tr.effects) {
      if (effect.is(setHighlightLinesEffect)) {
        const builder = new RangeSetBuilder<Decoration>();
        const totalLines = tr.state.doc.lines;
        const { range, errorLine } = effect.value;

        const decoratedLines = new Map<number, Decoration>();

        if (range) {
          const start = Math.max(1, Math.min(totalLines, range.startLine));
          const end = Math.max(start, Math.min(totalLines, range.endLine));
          for (let l = start; l <= end; l++) {
            decoratedLines.set(l, blockHighlightLineDeco);
          }
        }

        if (errorLine && errorLine >= 1 && errorLine <= totalLines) {
          decoratedLines.set(errorLine, errorHighlightLineDeco);
        }

        const sorted = Array.from(decoratedLines.keys()).sort((a, b) => a - b);
        for (const lineNum of sorted) {
          const lineInfo = tr.state.doc.line(lineNum);
          const deco = decoratedLines.get(lineNum);
          if (deco) {
            builder.add(lineInfo.from, lineInfo.from, deco);
          }
        }
        next = builder.finish();
      }
    }
    return next;
  },
  provide: (field) => EditorView.decorations.from(field),
});

const robosaDarkHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: '#BEFF0A', fontWeight: '700' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], color: '#38BDF8', fontWeight: '600' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#1AD1A5', fontWeight: '600' },
  { tag: [tags.variableName, tags.propertyName, tags.definition(tags.variableName)], color: '#E8F0E9' },
  { tag: [tags.constant(tags.variableName), tags.standard(tags.variableName)], color: '#FDE047', fontWeight: '600' },
  { tag: [tags.number, tags.bool, tags.atom], color: '#FFB020' },
  { tag: [tags.string, tags.special(tags.string)], color: '#7DD3FC' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#7A907E', fontStyle: 'italic' },
  { tag: [tags.macroName, tags.processingInstruction], color: '#C084FC', fontWeight: '600' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#A3B3A6' },
]);

const robosaLightHighlight = HighlightStyle.define([
  { tag: [tags.keyword, tags.controlKeyword, tags.operatorKeyword], color: '#3F7D00', fontWeight: '700' },
  { tag: [tags.typeName, tags.standard(tags.typeName)], color: '#0369A1', fontWeight: '600' },
  { tag: [tags.function(tags.variableName), tags.function(tags.propertyName)], color: '#0A7B5E', fontWeight: '600' },
  { tag: [tags.variableName, tags.propertyName, tags.definition(tags.variableName)], color: '#101C12' },
  { tag: [tags.constant(tags.variableName), tags.standard(tags.variableName)], color: '#9A3412', fontWeight: '600' },
  { tag: [tags.number, tags.bool, tags.atom], color: '#B45309' },
  { tag: [tags.string, tags.special(tags.string)], color: '#1D4ED8' },
  { tag: [tags.comment, tags.lineComment, tags.blockComment], color: '#647968', fontStyle: 'italic' },
  { tag: [tags.macroName, tags.processingInstruction], color: '#7E22CE', fontWeight: '600' },
  { tag: [tags.operator, tags.punctuation, tags.bracket], color: '#435746' },
]);

function buildRobosaEditorTheme(theme: 'dark' | 'light') {
  const isDark = theme === 'dark';
  const bg = isDark ? '#070A08' : '#F7FAF5';
  const fg = isDark ? '#F4F7F2' : '#101C12';
  const gutterBg = isDark ? '#0D120E' : '#EEF3EC';
  const gutterFg = isDark ? '#687A6B' : '#708473';
  const borderCol = isDark ? '#1D291E' : '#D5E0D3';

  return EditorView.theme(
    {
      '&': {
        height: '100%',
        backgroundColor: `${bg} !important`,
        color: `${fg} !important`,
        fontFamily: 'var(--font-mono)',
        fontSize: '12px',
      },
      '.cm-scroller': {
        overflow: 'auto',
        backgroundColor: `${bg} !important`,
        color: `${fg} !important`,
        fontFamily: 'var(--font-mono)',
        lineHeight: '1.6',
      },
      '.cm-content': {
        padding: '8px 0',
        caretColor: isDark ? '#BEFF0A' : '#366E00',
        color: `${fg} !important`,
      },
      '.cm-line': {
        color: fg,
      },
      '.cm-gutters': {
        backgroundColor: `${gutterBg} !important`,
        color: `${gutterFg} !important`,
        borderRight: `1px solid ${borderCol}`,
        minWidth: '38px',
      },
      '.cm-lineNumbers .cm-gutterElement': {
        padding: '0 8px 0 6px',
        fontSize: '11px',
      },
      '.cm-activeLine': {
        backgroundColor: isDark
          ? 'rgba(190, 255, 10, 0.06)'
          : 'rgba(124, 184, 0, 0.08)',
      },
      '.cm-activeLineGutter': {
        backgroundColor: isDark
          ? 'rgba(190, 255, 10, 0.1)'
          : 'rgba(124, 184, 0, 0.14)',
        color: isDark ? '#BEFF0A' : '#366E00',
      },
      '&.cm-focused .cm-selectionBackground, ::selection': {
        backgroundColor: isDark
          ? 'rgba(26, 209, 165, 0.25)'
          : 'rgba(18, 184, 142, 0.22)',
      },
      '.cm-cursor': {
        borderLeftColor: isDark ? '#BEFF0A' : '#366E00',
        borderLeftWidth: '2px',
      },
      '.rb-cm-block-highlight': {
        backgroundColor: isDark
          ? 'rgba(190, 255, 10, 0.14) !important'
          : 'rgba(169, 235, 0, 0.22) !important',
        boxShadow: `inset 3px 0 0 ${isDark ? '#BEFF0A' : '#7CA814'}`,
      },
      '.rb-cm-error-highlight': {
        backgroundColor: isDark
          ? 'rgba(255, 82, 82, 0.2) !important'
          : 'rgba(239, 68, 68, 0.16) !important',
        boxShadow: 'inset 3px 0 0 #FF5252',
      },
    },
    { dark: isDark }
  );
}

/**
 * Syntax-highlighted Arduino C++ editor powered by CodeMirror 6.
 * Supports editable C++ coding as well as live read-only block-to-line
 * highlighting and click-to-explain in Blocks and Code mode.
 */
export const ArduinoCodeMirror: React.FC<ArduinoCodeMirrorProps> = ({
  value,
  theme,
  readOnly = false,
  highlightedRange = null,
  errorLine = null,
  jumpToLine = null,
  onChange,
  onClickLine,
  ariaLabel = 'Arduino C++ code editor',
}) => {
  const editorRef = useRef<ReactCodeMirrorRef | null>(null);
  const onClickLineRef = useRef(onClickLine);
  onClickLineRef.current = onClickLine;

  const extensions = useMemo(() => {
    const clickExt = EditorView.domEventHandlers({
      mousedown: (event, view) => {
        if (!onClickLineRef.current) return false;
        const pos = view.posAtCoords({ x: event.clientX, y: event.clientY });
        if (pos !== null) {
          const line = view.state.doc.lineAt(pos).number;
          onClickLineRef.current(line);
        }
        return false;
      },
    });

    return [
      cpp(),
      syntaxHighlighting(theme === 'dark' ? robosaDarkHighlight : robosaLightHighlight),
      buildRobosaEditorTheme(theme),
      highlightLinesField,
      clickExt,
      EditorView.contentAttributes.of({ 'aria-label': ariaLabel }),
    ];
  }, [theme, ariaLabel]);

  // Sync highlighted block range / error line decorations & smooth scroll
  useEffect(() => {
    const view = editorRef.current?.view;
    if (!view) return;
    view.dispatch({
      effects: setHighlightLinesEffect.of({
        range: highlightedRange ?? null,
        errorLine: errorLine ?? null,
      }),
    });

    if (highlightedRange && highlightedRange.startLine >= 1) {
      const clamped = Math.min(view.state.doc.lines, highlightedRange.startLine);
      const pos = view.state.doc.line(clamped).from;
      view.dispatch({
        effects: EditorView.scrollIntoView(pos, { y: 'nearest' }),
      });
    }
  }, [highlightedRange, errorLine, value]);

  // Programmatic jump to a specific line (e.g. from error feedback)
  useEffect(() => {
    if (!jumpToLine) return;
    const view = editorRef.current?.view;
    if (!view) return;
    const clamped = Math.max(1, Math.min(view.state.doc.lines, jumpToLine.line));
    const lineInfo = view.state.doc.line(clamped);
    view.dispatch({
      selection: { anchor: lineInfo.from },
      effects: EditorView.scrollIntoView(lineInfo.from, { y: 'center' }),
    });
    view.focus();
  }, [jumpToLine]);

  return (
    <div style={{ width: '100%', height: '100%', overflow: 'hidden', userSelect: 'text' }}>
      <CodeMirror
        ref={editorRef}
        value={value}
        theme="none"
        height="100%"
        style={{ height: '100%' }}
        readOnly={readOnly}
        editable={!readOnly}
        extensions={extensions}
        basicSetup={{
          lineNumbers: true,
          highlightActiveLine: !readOnly,
          highlightActiveLineGutter: !readOnly,
          foldGutter: false,
          dropCursor: true,
          allowMultipleSelections: false,
          indentOnInput: true,
          bracketMatching: true,
          closeBrackets: true,
          autocompletion: false,
          highlightSelectionMatches: false,
          searchKeymap: false,
        }}
        onChange={(next) => {
          if (!readOnly && onChange) {
            onChange(next);
          }
        }}
      />
    </div>
  );
};
