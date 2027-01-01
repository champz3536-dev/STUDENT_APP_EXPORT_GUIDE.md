export type CompileDiagnosticSeverity = 'error' | 'warning';

export interface CompileDiagnostic {
  severity: CompileDiagnosticSeverity;
  line: number;
  column: number;
  message: string;
}

export type TokenType =
  | 'ident'
  | 'number'
  | 'string'
  | 'char'
  | 'op'
  | 'punct'
  | 'eof';

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  col: number;
}

export type StmtNode =
  | VarDeclStmt
  | ExprStmt
  | BlockStmt
  | IfStmt
  | ForStmt
  | WhileStmt
  | DoWhileStmt
  | SwitchStmt
  | ReturnStmt
  | BreakStmt
  | ContinueStmt
  | EmptyStmt;

export interface VarDeclStmt {
  kind: 'varDecl';
  varType: string;
  name: string;
  isConst: boolean;
  isArray: boolean;
  arraySize?: ExprNode;
  init?: ExprNode;
  line: number;
}

export interface ExprStmt {
  kind: 'expr';
  expr: ExprNode;
  line: number;
}

export interface BlockStmt {
  kind: 'block';
  body: StmtNode[];
  line: number;
}

export interface IfStmt {
  kind: 'if';
  test: ExprNode;
  consequent: StmtNode;
  alternate?: StmtNode;
  line: number;
}

export interface ForStmt {
  kind: 'for';
  init?: VarDeclStmt | ExprStmt;
  test?: ExprNode;
  update?: ExprNode;
  body: StmtNode;
  line: number;
}

export interface WhileStmt {
  kind: 'while';
  test: ExprNode;
  body: StmtNode;
  line: number;
}

export interface DoWhileStmt {
  kind: 'doWhile';
  test: ExprNode;
  body: StmtNode;
  line: number;
}

export interface SwitchCase {
  test: ExprNode | null; // null = default
  body: StmtNode[];
}

export interface SwitchStmt {
  kind: 'switch';
  discriminant: ExprNode;
  cases: SwitchCase[];
  line: number;
}

export interface ReturnStmt {
  kind: 'return';
  value?: ExprNode;
  line: number;
}

export interface BreakStmt {
  kind: 'break';
  line: number;
}

export interface ContinueStmt {
  kind: 'continue';
  line: number;
}

export interface EmptyStmt {
  kind: 'empty';
  line: number;
}

export type ExprNode =
  | { kind: 'literal'; value: number | string | boolean; rawType: 'number' | 'string' | 'char' | 'bool'; line: number }
  | { kind: 'ident'; name: string; line: number }
  | { kind: 'arrayLit'; elements: ExprNode[]; line: number }
  | { kind: 'index'; target: ExprNode; index: ExprNode; line: number }
  | { kind: 'member'; object: ExprNode; property: string; line: number }
  | { kind: 'call'; callee: ExprNode; args: ExprNode[]; line: number }
  | { kind: 'unary'; op: string; arg: ExprNode; prefix: boolean; line: number }
  | { kind: 'binary'; op: string; left: ExprNode; right: ExprNode; line: number }
  | { kind: 'assign'; op: string; left: ExprNode; right: ExprNode; line: number }
  | { kind: 'ternary'; test: ExprNode; consequent: ExprNode; alternate: ExprNode; line: number }
  | { kind: 'cast'; targetType: string; arg: ExprNode; line: number };

export interface FuncParam {
  type: string;
  name: string;
  isArray: boolean;
}

export interface FuncDecl {
  returnType: string;
  name: string;
  params: FuncParam[];
  body: BlockStmt;
  line: number;
}

export interface CompiledProgram {
  includes: string[];
  defines: Record<string, ExprNode>;
  globals: VarDeclStmt[];
  functions: FuncDecl[];
}

export interface CompileResult {
  ok: boolean;
  mode: 'builtin-sim' | 'avr8js-hex';
  board: 'arduino-uno';
  hex?: string;
  program?: CompiledProgram;
  programBytes: number;
  maxBytes: number;
  ramBytes: number;
  maxRamBytes: number;
  diagnostics: CompileDiagnostic[];
  compiledAt: string;
}

const TYPE_KEYWORDS = new Set([
  'void',
  'int',
  'long',
  'short',
  'float',
  'double',
  'bool',
  'boolean',
  'byte',
  'char',
  'String',
  'word',
  'unsigned',
  'signed',
  'uint8_t',
  'uint16_t',
  'uint32_t',
  'int8_t',
  'int16_t',
  'int32_t',
  'size_t',
  'Servo',
  'LiquidCrystal_I2C',
  'DHT',
  'Stepper',
  'Keypad',
  'RTC_DS3231',
  'Adafruit_SSD1306',
  'File',
  'DateTime',
]);

const CONTROL_KEYWORDS = new Set([
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'default',
  'break',
  'continue',
  'return',
  'const',
  'static',
  'true',
  'false',
]);

const BUILTIN_CONSTANTS = new Set([
  'HIGH',
  'LOW',
  'INPUT',
  'OUTPUT',
  'INPUT_PULLUP',
  'LED_BUILTIN',
  'A0',
  'A1',
  'A2',
  'A3',
  'A4',
  'A5',
  'DEC',
  'HEX',
  'BIN',
  'OCT',
  'MSBFIRST',
  'LSBFIRST',
  'FALLING',
  'RISING',
  'CHANGE',
  'FILE_WRITE',
  'FILE_READ',
  'SSD1306_SWITCHCAPVCC',
  'PI',
  'HALF_PI',
  'TWO_PI',
  'true',
  'false',
  'Serial',
  'Wire',
  'SPI',
  'SD',
]);

const BUILTIN_FUNCTIONS: Record<string, { min: number; max: number }> = {
  pinMode: { min: 2, max: 2 },
  digitalWrite: { min: 2, max: 2 },
  digitalRead: { min: 1, max: 1 },
  analogRead: { min: 1, max: 1 },
  analogWrite: { min: 2, max: 2 },
  analogReference: { min: 1, max: 1 },
  tone: { min: 2, max: 3 },
  noTone: { min: 1, max: 1 },
  pulseIn: { min: 2, max: 3 },
  shiftOut: { min: 4, max: 4 },
  digitalPinToInterrupt: { min: 1, max: 1 },
  attachInterrupt: { min: 3, max: 3 },
  detachInterrupt: { min: 1, max: 1 },
  delay: { min: 1, max: 1 },
  delayMicroseconds: { min: 1, max: 1 },
  millis: { min: 0, max: 0 },
  micros: { min: 0, max: 0 },
  map: { min: 5, max: 5 },
  constrain: { min: 3, max: 3 },
  min: { min: 2, max: 2 },
  max: { min: 2, max: 2 },
  abs: { min: 1, max: 1 },
  pow: { min: 2, max: 2 },
  sqrt: { min: 1, max: 1 },
  sin: { min: 1, max: 1 },
  cos: { min: 1, max: 1 },
  tan: { min: 1, max: 1 },
  round: { min: 1, max: 1 },
  random: { min: 1, max: 2 },
  randomSeed: { min: 1, max: 1 },
  bitRead: { min: 2, max: 2 },
  bitSet: { min: 2, max: 2 },
  bitClear: { min: 2, max: 2 },
  String: { min: 1, max: 2 },
  int: { min: 1, max: 1 },
  float: { min: 1, max: 1 },
  byte: { min: 1, max: 1 },
  char: { min: 1, max: 1 },
  long: { min: 1, max: 1 },
  typeof: { min: 1, max: 1 },
};

const MULTI_OPS = [
  '<<=',
  '>>=',
  '==',
  '!=',
  '<=',
  '>=',
  '&&',
  '||',
  '++',
  '--',
  '+=',
  '-=',
  '*=',
  '/=',
  '%=',
  '&=',
  '|=',
  '^=',
  '<<',
  '>>',
];

function decodeEscape(ch: string): string {
  switch (ch) {
    case 'n':
      return '\n';
    case 'r':
      return '\r';
    case 't':
      return '\t';
    case '\\':
      return '\\';
    case '"':
      return '"';
    case "'":
      return "'";
    case '0':
      return '\0';
    default:
      return ch;
  }
}

export function tokenizeArduino(
  source: string,
  diagnostics: CompileDiagnostic[]
): { tokens: Token[]; includes: string[]; defineLines: { name: string; value: string; line: number }[] } {
  const tokens: Token[] = [];
  const includes: string[] = [];
  const defineLines: { name: string; value: string; line: number }[] = [];

  let i = 0;
  let line = 1;
  let col = 1;

  const advance = () => {
    const ch = source[i++];
    if (ch === '\n') {
      line += 1;
      col = 1;
    } else {
      col += 1;
    }
    return ch;
  };

  while (i < source.length) {
    const ch = source[i];

    // Whitespace
    if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
      advance();
      continue;
    }

    // Single-line comment
    if (ch === '/' && source[i + 1] === '/') {
      while (i < source.length && source[i] !== '\n') advance();
      continue;
    }

    // Block comment
    if (ch === '/' && source[i + 1] === '*') {
      const startLine = line;
      const startCol = col;
      advance();
      advance();
      let closed = false;
      while (i < source.length) {
        if (source[i] === '*' && source[i + 1] === '/') {
          advance();
          advance();
          closed = true;
          break;
        }
        advance();
      }
      if (!closed) {
        diagnostics.push({
          severity: 'error',
          line: startLine,
          column: startCol,
          message: 'Unterminated block comment (missing */).',
        });
      }
      continue;
    }

    // Preprocessor directive (#include, #define)
    if (ch === '#' && col === 1) {
      const startLine = line;
      let raw = '';
      while (i < source.length && source[i] !== '\n') {
        raw += advance();
      }
      const trimmed = raw.trim();
      const incMatch = /^#\s*include\s*[<"]([^>"]+)[>"]/.exec(trimmed);
      if (incMatch) {
        includes.push(incMatch[1]);
        continue;
      }
      const defMatch = /^#\s*define\s+([A-Za-z_]\w*)\s+(.+)$/.exec(trimmed);
      if (defMatch) {
        defineLines.push({ name: defMatch[1], value: defMatch[2].trim(), line: startLine });
        continue;
      }
      continue;
    }

    // String literal
    if (ch === '"') {
      const startLine = line;
      const startCol = col;
      advance();
      let str = '';
      let closed = false;
      while (i < source.length) {
        const c = advance();
        if (c === '"') {
          closed = true;
          break;
        }
        if (c === '\n') {
          break;
        }
        if (c === '\\' && i < source.length) {
          str += decodeEscape(advance());
        } else {
          str += c;
        }
      }
      if (!closed) {
        diagnostics.push({
          severity: 'error',
          line: startLine,
          column: startCol,
          message: 'Missing closing quote (") in string literal.',
        });
      }
      tokens.push({ type: 'string', value: str, line: startLine, col: startCol });
      continue;
    }

    // Char literal
    if (ch === "'") {
      const startLine = line;
      const startCol = col;
      advance();
      let str = '';
      let closed = false;
      while (i < source.length) {
        const c = advance();
        if (c === "'") {
          closed = true;
          break;
        }
        if (c === '\n') break;
        if (c === '\\' && i < source.length) {
          str += decodeEscape(advance());
        } else {
          str += c;
        }
      }
      if (!closed) {
        diagnostics.push({
          severity: 'error',
          line: startLine,
          column: startCol,
          message: "Missing closing quote (') in character literal.",
        });
      }
      tokens.push({ type: 'char', value: str, line: startLine, col: startCol });
      continue;
    }

    // Number literal (hex, binary, decimal, float)
    if (ch >= '0' && ch <= '9') {
      const startLine = line;
      const startCol = col;
      let raw = '';
      if (ch === '0' && (source[i + 1] === 'x' || source[i + 1] === 'X')) {
        raw += advance() + advance();
        while (i < source.length && /[0-9a-fA-F]/.test(source[i])) raw += advance();
      } else if (ch === '0' && (source[i + 1] === 'b' || source[i + 1] === 'B')) {
        raw += advance() + advance();
        while (i < source.length && /[01]/.test(source[i])) raw += advance();
      } else {
        while (i < source.length && /[0-9]/.test(source[i])) raw += advance();
        if (source[i] === '.' && /[0-9]/.test(source[i + 1] ?? '')) {
          raw += advance();
          while (i < source.length && /[0-9]/.test(source[i])) raw += advance();
        }
        if (source[i] === 'e' || source[i] === 'E') {
          raw += advance();
          if (source[i] === '+' || source[i] === '-') raw += advance();
          while (i < source.length && /[0-9]/.test(source[i])) raw += advance();
        }
      }
      // Strip optional C integer/float suffixes like UL, U, L, F
      while (i < source.length && /[uUlLfF]/.test(source[i])) advance();
      tokens.push({ type: 'number', value: raw, line: startLine, col: startCol });
      continue;
    }

    // Identifier
    if (/[A-Za-z_]/.test(ch)) {
      const startLine = line;
      const startCol = col;
      let ident = '';
      while (i < source.length && /[A-Za-z0-9_]/.test(source[i])) {
        ident += advance();
      }
      tokens.push({ type: 'ident', value: ident, line: startLine, col: startCol });
      continue;
    }

    // Punctuation
    if ('(){}[];,:?.'.includes(ch)) {
      const startLine = line;
      const startCol = col;
      advance();
      tokens.push({ type: 'punct', value: ch, line: startLine, col: startCol });
      continue;
    }

    // Multi-char operators
    const three = source.slice(i, i + 3);
    const two = source.slice(i, i + 2);
    const matchedOp = MULTI_OPS.find((op) =>
      op.length === 3 ? three === op : two === op
    );
    if (matchedOp) {
      const startLine = line;
      const startCol = col;
      for (let k = 0; k < matchedOp.length; k += 1) advance();
      tokens.push({ type: 'op', value: matchedOp, line: startLine, col: startCol });
      continue;
    }

    // Single-char operators
    if ('+-*/%=<>!&|^~'.includes(ch)) {
      const startLine = line;
      const startCol = col;
      advance();
      tokens.push({ type: 'op', value: ch, line: startLine, col: startCol });
      continue;
    }

    diagnostics.push({
      severity: 'error',
      line,
      column: col,
      message: `Unexpected character '${ch}'.`,
    });
    advance();
  }

  tokens.push({ type: 'eof', value: '', line, col });
  return { tokens, includes, defineLines };
}

class Parser {
  private pos = 0;
  private tokens: Token[];
  private diagnostics: CompileDiagnostic[];

  constructor(tokens: Token[], diagnostics: CompileDiagnostic[]) {
    this.tokens = tokens;
    this.diagnostics = diagnostics;
  }

  private peek(offset = 0): Token {
    return this.tokens[Math.min(this.pos + offset, this.tokens.length - 1)];
  }

  private prev(): Token {
    return this.tokens[Math.max(0, this.pos - 1)];
  }

  private advance(): Token {
    const tok = this.peek();
    if (this.pos < this.tokens.length - 1) this.pos += 1;
    return tok;
  }

  private check(value: string, offset = 0): boolean {
    const t = this.peek(offset);
    return t.type !== 'eof' && t.value === value;
  }

  private match(value: string): boolean {
    if (this.check(value)) {
      this.advance();
      return true;
    }
    return false;
  }

  private expect(value: string, msg?: string): Token | null {
    if (this.check(value)) {
      return this.advance();
    }
    const loc = value === ';' ? this.prev() : this.peek();
    this.diagnostics.push({
      severity: 'error',
      line: loc.line,
      column: loc.col,
      message: msg ?? `Expected '${value}' before '${this.peek().value || 'end of file'}'.`,
    });
    return null;
  }

  private isTypeStart(offset = 0): boolean {
    const t = this.peek(offset);
    if (t.type !== 'ident') return false;
    if (t.value === 'const' || t.value === 'static' || t.value === 'volatile') {
      return this.isTypeStart(offset + 1);
    }
    if (TYPE_KEYWORDS.has(t.value)) return true;
    return false;
  }

  private parseType(): { isConst: boolean; varType: string } {
    let isConst = false;
    while (this.peek().type === 'ident') {
      if (this.peek().value === 'const') {
        isConst = true;
        this.advance();
      } else if (this.peek().value === 'static' || this.peek().value === 'volatile') {
        this.advance();
      } else {
        break;
      }
    }
    const parts: string[] = [];
    while (
      this.peek().type === 'ident' &&
      (TYPE_KEYWORDS.has(this.peek().value) ||
        (parts.length > 0 &&
          (this.peek().value === 'int' ||
            this.peek().value === 'long' ||
            this.peek().value === 'char')))
    ) {
      parts.push(this.advance().value);
      if (parts[parts.length - 1] !== 'unsigned' && parts[parts.length - 1] !== 'signed' && parts[parts.length - 1] !== 'long') {
        break;
      }
      if (this.peek().type !== 'ident' || !TYPE_KEYWORDS.has(this.peek().value)) {
        break;
      }
    }
    if (this.match('*')) {
      parts.push('*');
    }
    return { isConst, varType: parts.join(' ') || 'int' };
  }

  parseTopLevel(): { globals: VarDeclStmt[]; functions: FuncDecl[] } {
    const globals: VarDeclStmt[] = [];
    const functions: FuncDecl[] = [];

    while (this.peek().type !== 'eof') {
      if (this.match(';')) continue;
      if (!this.isTypeStart()) {
        const tok = this.peek();
        this.diagnostics.push({
          severity: 'error',
          line: tok.line,
          column: tok.col,
          message: `Unexpected token '${tok.value}' at top level. Expected a function or variable declaration.`,
        });
        this.synchronize();
        continue;
      }

      const startLine = this.peek().line;
      const { isConst, varType } = this.parseType();
      const nameTok = this.peek();
      if (nameTok.type !== 'ident') {
        this.diagnostics.push({
          severity: 'error',
          line: nameTok.line,
          column: nameTok.col,
          message: `Expected variable or function name after '${varType}'.`,
        });
        this.synchronize();
        continue;
      }
      this.advance();

      if (this.check('(')) {
        // Check if this is a constructor call like LiquidCrystal_I2C lcd(0x27, 16, 2);
        if (
          varType === 'LiquidCrystal_I2C' ||
          varType === 'Servo' ||
          varType === 'DHT' ||
          varType === 'Stepper' ||
          varType === 'Keypad' ||
          varType === 'RTC_DS3231' ||
          varType === 'Adafruit_SSD1306'
        ) {
          this.advance(); // (
          while (!this.check(')') && this.peek().type !== 'eof') {
            this.parseExpression();
            if (!this.match(',')) break;
          }
          this.expect(')');
          this.expect(';', `Expected ';' after ${varType} declaration.`);
          globals.push({
            kind: 'varDecl',
            varType,
            name: nameTok.value,
            isConst: false,
            isArray: false,
            line: startLine,
          });
          continue;
        }
        const fn = this.parseFuncDecl(varType, nameTok.value, startLine);
        if (fn) functions.push(fn);
      } else {
        const decl = this.parseVarDeclRest(varType, nameTok.value, isConst, startLine, true);
        globals.push(decl);
      }
    }

    return { globals, functions };
  }

  private parseFuncDecl(returnType: string, name: string, line: number): FuncDecl | null {
    this.expect('(');
    const params: FuncParam[] = [];
    if (!this.check(')')) {
      do {
        if (this.check(')')) break;
        if (!this.isTypeStart()) {
          const t = this.peek();
          this.diagnostics.push({
            severity: 'error',
            line: t.line,
            column: t.col,
            message: `Expected parameter type in function '${name}'.`,
          });
          break;
        }
        const { varType } = this.parseType();
        if (this.check(')') && varType === 'void' && params.length === 0) break;
        const pName = this.peek();
        if (pName.type !== 'ident') {
          this.diagnostics.push({
            severity: 'error',
            line: pName.line,
            column: pName.col,
            message: `Expected parameter name in function '${name}'.`,
          });
          break;
        }
        this.advance();
        let isArray = false;
        if (this.match('[')) {
          isArray = true;
          this.match(']');
        }
        params.push({ type: varType, name: pName.value, isArray });
      } while (this.match(','));
    }
    this.expect(')');
    if (this.match(';')) {
      // Forward declaration — ignore body
      return null;
    }
    const body = this.parseBlock();
    return { returnType, name, params, body, line };
  }

  private parseVarDeclRest(
    varType: string,
    name: string,
    isConst: boolean,
    line: number,
    expectSemi: boolean
  ): VarDeclStmt {
    let isArray = false;
    let arraySize: ExprNode | undefined;
    if (this.match('[')) {
      isArray = true;
      if (!this.check(']')) {
        arraySize = this.parseExpression();
      }
      this.expect(']');
    }
    let init: ExprNode | undefined;
    if (this.match('=')) {
      if (this.check('{')) {
        init = this.parseArrayLiteral();
      } else {
        init = this.parseExpression();
      }
    }
    if (expectSemi) {
      this.expect(';', `Missing ';' at end of statement declaring '${name}'.`);
    }
    return { kind: 'varDecl', varType, name, isConst, isArray, arraySize, init, line };
  }

  private parseArrayLiteral(): ExprNode {
    const start = this.advance(); // {
    const elements: ExprNode[] = [];
    if (!this.check('}')) {
      do {
        if (this.check('}')) break;
        elements.push(this.parseExpression());
      } while (this.match(','));
    }
    this.expect('}');
    return { kind: 'arrayLit', elements, line: start.line };
  }

  private parseBlock(): BlockStmt {
    const open = this.expect('{', "Expected '{' to open code block.");
    const line = open?.line ?? this.peek().line;
    const body: StmtNode[] = [];
    while (!this.check('}') && this.peek().type !== 'eof') {
      const before = this.pos;
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
      if (this.pos === before && this.peek().type !== 'eof') {
        this.advance();
      }
    }
    this.expect('}', "Expected '}' to close code block.");
    return { kind: 'block', body, line };
  }

  private parseStatement(): StmtNode | null {
    const tok = this.peek();
    if (this.match(';')) return { kind: 'empty', line: tok.line };
    if (this.check('{')) return this.parseBlock();

    if (this.match('if')) {
      this.expect('(');
      const test = this.parseExpression();
      this.expect(')');
      const consequent = this.parseStatement() ?? { kind: 'empty', line: tok.line };
      let alternate: StmtNode | undefined;
      if (this.match('else')) {
        alternate = this.parseStatement() ?? undefined;
      }
      return { kind: 'if', test, consequent, alternate, line: tok.line };
    }

    if (this.match('while')) {
      this.expect('(');
      const test = this.parseExpression();
      this.expect(')');
      const body = this.parseStatement() ?? { kind: 'empty', line: tok.line };
      return { kind: 'while', test, body, line: tok.line };
    }

    if (this.match('do')) {
      const body = this.parseStatement() ?? { kind: 'empty', line: tok.line };
      this.expect('while', "Expected 'while' after 'do' block.");
      this.expect('(');
      const test = this.parseExpression();
      this.expect(')');
      this.expect(';', "Missing ';' after do-while condition.");
      return { kind: 'doWhile', test, body, line: tok.line };
    }

    if (this.match('for')) {
      this.expect('(');
      let init: VarDeclStmt | ExprStmt | undefined;
      if (this.match(';')) {
        init = undefined;
      } else if (this.isTypeStart()) {
        const { isConst, varType } = this.parseType();
        const nameTok = this.peek();
        if (nameTok.type === 'ident') {
          this.advance();
          init = this.parseVarDeclRest(varType, nameTok.value, isConst, nameTok.line, true);
        } else {
          this.expect(';');
        }
      } else {
        const expr = this.parseExpression();
        this.expect(';');
        init = { kind: 'expr', expr, line: tok.line };
      }

      let test: ExprNode | undefined;
      if (!this.check(';')) {
        test = this.parseExpression();
      }
      this.expect(';');

      let update: ExprNode | undefined;
      if (!this.check(')')) {
        update = this.parseExpression();
      }
      this.expect(')');
      const body = this.parseStatement() ?? { kind: 'empty', line: tok.line };
      return { kind: 'for', init, test, update, body, line: tok.line };
    }

    if (this.match('switch')) {
      this.expect('(');
      const discriminant = this.parseExpression();
      this.expect(')');
      this.expect('{');
      const cases: SwitchCase[] = [];
      while (!this.check('}') && this.peek().type !== 'eof') {
        if (this.match('case')) {
          const test = this.parseExpression();
          this.expect(':');
          const body: StmtNode[] = [];
          while (
            !this.check('case') &&
            !this.check('default') &&
            !this.check('}') &&
            this.peek().type !== 'eof'
          ) {
            const s = this.parseStatement();
            if (s) body.push(s);
          }
          cases.push({ test, body });
        } else if (this.match('default')) {
          this.expect(':');
          const body: StmtNode[] = [];
          while (
            !this.check('case') &&
            !this.check('default') &&
            !this.check('}') &&
            this.peek().type !== 'eof'
          ) {
            const s = this.parseStatement();
            if (s) body.push(s);
          }
          cases.push({ test: null, body });
        } else {
          const bad = this.peek();
          this.diagnostics.push({
            severity: 'error',
            line: bad.line,
            column: bad.col,
            message: `Expected 'case' or 'default' inside switch statement.`,
          });
          this.advance();
        }
      }
      this.expect('}');
      return { kind: 'switch', discriminant, cases, line: tok.line };
    }

    if (this.match('return')) {
      let value: ExprNode | undefined;
      if (!this.check(';')) {
        value = this.parseExpression();
      }
      this.expect(';', "Missing ';' after return statement.");
      return { kind: 'return', value, line: tok.line };
    }

    if (this.match('break')) {
      this.expect(';', "Missing ';' after break.");
      return { kind: 'break', line: tok.line };
    }

    if (this.match('continue')) {
      this.expect(';', "Missing ';' after continue.");
      return { kind: 'continue', line: tok.line };
    }

    if (this.isTypeStart()) {
      // Check if it's a type cast expression like int(x)
      if (this.peek(1).value === '(' && TYPE_KEYWORDS.has(this.peek().value)) {
        const expr = this.parseExpression();
        this.expect(';', "Missing ';' at end of statement.");
        return { kind: 'expr', expr, line: tok.line };
      }
      const { isConst, varType } = this.parseType();
      const nameTok = this.peek();
      if (nameTok.type !== 'ident') {
        this.diagnostics.push({
          severity: 'error',
          line: nameTok.line,
          column: nameTok.col,
          message: `Expected variable name after '${varType}'.`,
        });
        this.synchronize();
        return null;
      }
      this.advance();
      return this.parseVarDeclRest(varType, nameTok.value, isConst, tok.line, true);
    }

    const expr = this.parseExpression();
    this.expect(';', "Missing ';' at end of statement.");
    return { kind: 'expr', expr, line: tok.line };
  }

  public parseExpression(): ExprNode {
    return this.parseAssignment();
  }

  private parseAssignment(): ExprNode {
    const left = this.parseTernary();
    const tok = this.peek();
    if (
      tok.type === 'op' &&
      ['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>='].includes(tok.value)
    ) {
      this.advance();
      const right = this.parseAssignment();
      return { kind: 'assign', op: tok.value, left, right, line: tok.line };
    }
    return left;
  }

  private parseTernary(): ExprNode {
    const test = this.parseLogicalOr();
    if (this.match('?')) {
      const consequent = this.parseExpression();
      this.expect(':');
      const alternate = this.parseTernary();
      return { kind: 'ternary', test, consequent, alternate, line: test.line };
    }
    return test;
  }

  private parseBinary(
    next: () => ExprNode,
    ops: string[]
  ): ExprNode {
    let left = next();
    while (this.peek().type === 'op' && ops.includes(this.peek().value)) {
      const opTok = this.advance();
      const right = next();
      left = { kind: 'binary', op: opTok.value, left, right, line: opTok.line };
    }
    return left;
  }

  private parseLogicalOr(): ExprNode {
    return this.parseBinary(() => this.parseLogicalAnd(), ['||']);
  }

  private parseLogicalAnd(): ExprNode {
    return this.parseBinary(() => this.parseBitOr(), ['&&']);
  }

  private parseBitOr(): ExprNode {
    return this.parseBinary(() => this.parseBitXor(), ['|']);
  }

  private parseBitXor(): ExprNode {
    return this.parseBinary(() => this.parseBitAnd(), ['^']);
  }

  private parseBitAnd(): ExprNode {
    return this.parseBinary(() => this.parseEquality(), ['&']);
  }

  private parseEquality(): ExprNode {
    return this.parseBinary(() => this.parseRelational(), ['==', '!=']);
  }

  private parseRelational(): ExprNode {
    return this.parseBinary(() => this.parseShift(), ['<', '<=', '>', '>=']);
  }

  private parseShift(): ExprNode {
    return this.parseBinary(() => this.parseAdditive(), ['<<', '>>']);
  }

  private parseAdditive(): ExprNode {
    return this.parseBinary(() => this.parseMultiplicative(), ['+', '-']);
  }

  private parseMultiplicative(): ExprNode {
    return this.parseBinary(() => this.parseUnary(), ['*', '/', '%']);
  }

  private parseUnary(): ExprNode {
    const tok = this.peek();
    if (
      tok.type === 'op' &&
      ['!', '~', '-', '+', '++', '--'].includes(tok.value)
    ) {
      this.advance();
      const arg = this.parseUnary();
      return { kind: 'unary', op: tok.value, arg, prefix: true, line: tok.line };
    }

    // C-style cast: (int)x or (float)x
    if (
      this.check('(') &&
      this.peek(1).type === 'ident' &&
      TYPE_KEYWORDS.has(this.peek(1).value) &&
      this.peek(2).value === ')'
    ) {
      this.advance(); // (
      const targetType = this.advance().value;
      this.advance(); // )
      const arg = this.parseUnary();
      return { kind: 'cast', targetType, arg, line: tok.line };
    }

    return this.parsePostfix();
  }

  private parsePostfix(): ExprNode {
    let expr = this.parsePrimary();
    while (true) {
      if (this.match('(')) {
        const args: ExprNode[] = [];
        if (!this.check(')')) {
          do {
            if (this.check(')')) break;
            args.push(this.parseExpression());
          } while (this.match(','));
        }
        this.expect(')');
        expr = { kind: 'call', callee: expr, args, line: expr.line };
      } else if (this.match('.')) {
        const prop = this.peek();
        if (prop.type === 'ident') {
          this.advance();
          expr = { kind: 'member', object: expr, property: prop.value, line: prop.line };
        } else {
          this.diagnostics.push({
            severity: 'error',
            line: prop.line,
            column: prop.col,
            message: `Expected property or method name after '.'.`,
          });
          break;
        }
      } else if (this.match('[')) {
        const index = this.parseExpression();
        this.expect(']');
        expr = { kind: 'index', target: expr, index, line: expr.line };
      } else if (this.peek().type === 'op' && (this.peek().value === '++' || this.peek().value === '--')) {
        const opTok = this.advance();
        expr = { kind: 'unary', op: opTok.value, arg: expr, prefix: false, line: opTok.line };
      } else {
        break;
      }
    }
    return expr;
  }

  private parsePrimary(): ExprNode {
    const tok = this.peek();
    if (tok.type === 'number') {
      this.advance();
      const val = tok.value.startsWith('0x') || tok.value.startsWith('0X')
        ? parseInt(tok.value, 16)
        : tok.value.startsWith('0b') || tok.value.startsWith('0B')
          ? parseInt(tok.value.slice(2), 2)
          : Number(tok.value);
      return { kind: 'literal', value: Number.isNaN(val) ? 0 : val, rawType: 'number', line: tok.line };
    }
    if (tok.type === 'string') {
      this.advance();
      return { kind: 'literal', value: tok.value, rawType: 'string', line: tok.line };
    }
    if (tok.type === 'char') {
      this.advance();
      return {
        kind: 'literal',
        value: tok.value.length > 0 ? tok.value.charCodeAt(0) : 0,
        rawType: 'char',
        line: tok.line,
      };
    }
    if (tok.type === 'ident') {
      if (tok.value === 'true' || tok.value === 'false') {
        this.advance();
        return { kind: 'literal', value: tok.value === 'true', rawType: 'bool', line: tok.line };
      }
      if (CONTROL_KEYWORDS.has(tok.value)) {
        this.diagnostics.push({
          severity: 'error',
          line: tok.line,
          column: tok.col,
          message: `Unexpected keyword '${tok.value}' in expression.`,
        });
        this.advance();
        return { kind: 'literal', value: 0, rawType: 'number', line: tok.line };
      }
      this.advance();
      return { kind: 'ident', name: tok.value, line: tok.line };
    }
    if (this.match('(')) {
      const inner = this.parseExpression();
      this.expect(')');
      return inner;
    }

    this.diagnostics.push({
      severity: 'error',
      line: tok.line,
      column: tok.col,
      message: `Expected expression before '${tok.value || 'end of file'}'.`,
    });
    return { kind: 'literal', value: 0, rawType: 'number', line: tok.line };
  }

  private synchronize() {
    while (this.peek().type !== 'eof') {
      const v = this.peek().value;
      if (v === ';') {
        this.advance();
        return;
      }
      if (v === '}') {
        this.advance();
        return;
      }
      if (this.isTypeStart()) return;
      this.advance();
    }
  }
}

function validateSemantics(
  program: CompiledProgram,
  diagnostics: CompileDiagnostic[]
) {
  const fnNames = new Map<string, FuncDecl>();
  for (const fn of program.functions) {
    if (fnNames.has(fn.name)) {
      diagnostics.push({
        severity: 'error',
        line: fn.line,
        column: 1,
        message: `Function '${fn.name}' is defined more than once.`,
      });
    } else {
      fnNames.set(fn.name, fn);
    }
  }

  if (!fnNames.has('setup')) {
    diagnostics.push({
      severity: 'error',
      line: 1,
      column: 1,
      message: "Missing required 'void setup()' function.",
    });
  }
  if (!fnNames.has('loop')) {
    diagnostics.push({
      severity: 'error',
      line: 1,
      column: 1,
      message: "Missing required 'void loop()' function.",
    });
  }

  const globalScope = new Map<string, { isConst: boolean; type: string }>();
  for (const name of BUILTIN_CONSTANTS) {
    globalScope.set(name, { isConst: true, type: 'builtin' });
  }
  for (const defName of Object.keys(program.defines)) {
    globalScope.set(defName, { isConst: true, type: 'define' });
  }
  for (const g of program.globals) {
    globalScope.set(g.name, { isConst: g.isConst, type: g.varType });
  }

  const lookup = (scopes: Map<string, { isConst: boolean; type: string }>[], name: string) => {
    for (let i = scopes.length - 1; i >= 0; i -= 1) {
      if (scopes[i].has(name)) return scopes[i].get(name)!;
    }
    return undefined;
  };

  const checkExpr = (
    expr: ExprNode,
    scopes: Map<string, { isConst: boolean; type: string }>[]
  ) => {
    switch (expr.kind) {
      case 'literal':
        return;
      case 'ident': {
        if (!lookup(scopes, expr.name) && !fnNames.has(expr.name) && !BUILTIN_FUNCTIONS[expr.name]) {
          diagnostics.push({
            severity: 'error',
            line: expr.line,
            column: 1,
            message: `'${expr.name}' was not declared in this scope.`,
          });
        }
        return;
      }
      case 'arrayLit':
        expr.elements.forEach((el) => checkExpr(el, scopes));
        return;
      case 'index':
        checkExpr(expr.target, scopes);
        checkExpr(expr.index, scopes);
        return;
      case 'member':
        checkExpr(expr.object, scopes);
        return;
      case 'unary':
        checkExpr(expr.arg, scopes);
        return;
      case 'cast':
        checkExpr(expr.arg, scopes);
        return;
      case 'binary':
        checkExpr(expr.left, scopes);
        checkExpr(expr.right, scopes);
        if (
          expr.op === '/' &&
          expr.right.kind === 'literal' &&
          expr.right.value === 0
        ) {
          diagnostics.push({
            severity: 'warning',
            line: expr.line,
            column: 1,
            message: 'Division by zero detected.',
          });
        }
        return;
      case 'ternary':
        checkExpr(expr.test, scopes);
        checkExpr(expr.consequent, scopes);
        checkExpr(expr.alternate, scopes);
        return;
      case 'assign': {
        if (expr.left.kind === 'ident') {
          const info = lookup(scopes, expr.left.name);
          if (info?.isConst && info.type !== 'builtin') {
            diagnostics.push({
              severity: 'error',
              line: expr.line,
              column: 1,
              message: `Cannot assign to read-only const variable '${expr.left.name}'.`,
            });
          }
        }
        checkExpr(expr.left, scopes);
        checkExpr(expr.right, scopes);
        return;
      }
      case 'call': {
        if (expr.callee.kind === 'ident') {
          const name = expr.callee.name;
          const builtin = BUILTIN_FUNCTIONS[name];
          const userFn = fnNames.get(name);
          if (builtin) {
            if (expr.args.length < builtin.min || expr.args.length > builtin.max) {
              const expected =
                builtin.min === builtin.max
                  ? `${builtin.min}`
                  : `${builtin.min} to ${builtin.max}`;
              diagnostics.push({
                severity: 'error',
                line: expr.line,
                column: 1,
                message: `'${name}()' expects ${expected} argument(s), got ${expr.args.length}.`,
              });
            }
          } else if (userFn) {
            if (expr.args.length !== userFn.params.length) {
              diagnostics.push({
                severity: 'error',
                line: expr.line,
                column: 1,
                message: `Function '${name}()' expects ${userFn.params.length} argument(s), got ${expr.args.length}.`,
              });
            }
          } else if (!lookup(scopes, name)) {
            diagnostics.push({
              severity: 'error',
              line: expr.line,
              column: 1,
              message: `Unknown function '${name}()'. Check spelling or define it above.`,
            });
          }
        } else if (expr.callee.kind === 'member') {
          checkExpr(expr.callee.object, scopes);
        }
        expr.args.forEach((a) => checkExpr(a, scopes));
        return;
      }
    }
  };

  const checkStmt = (
    stmt: StmtNode,
    scopes: Map<string, { isConst: boolean; type: string }>[]
  ) => {
    switch (stmt.kind) {
      case 'empty':
      case 'break':
      case 'continue':
        return;
      case 'varDecl':
        if (stmt.init) checkExpr(stmt.init, scopes);
        if (stmt.arraySize) checkExpr(stmt.arraySize, scopes);
        scopes[scopes.length - 1].set(stmt.name, { isConst: stmt.isConst, type: stmt.varType });
        return;
      case 'expr':
        checkExpr(stmt.expr, scopes);
        return;
      case 'block': {
        const inner = new Map<string, { isConst: boolean; type: string }>();
        scopes.push(inner);
        stmt.body.forEach((s) => checkStmt(s, scopes));
        scopes.pop();
        return;
      }
      case 'if':
        checkExpr(stmt.test, scopes);
        checkStmt(stmt.consequent, scopes);
        if (stmt.alternate) checkStmt(stmt.alternate, scopes);
        return;
      case 'while':
      case 'doWhile':
        checkExpr(stmt.test, scopes);
        checkStmt(stmt.body, scopes);
        return;
      case 'for': {
        const inner = new Map<string, { isConst: boolean; type: string }>();
        scopes.push(inner);
        if (stmt.init) checkStmt(stmt.init, scopes);
        if (stmt.test) checkExpr(stmt.test, scopes);
        if (stmt.update) checkExpr(stmt.update, scopes);
        checkStmt(stmt.body, scopes);
        scopes.pop();
        return;
      }
      case 'switch':
        checkExpr(stmt.discriminant, scopes);
        for (const c of stmt.cases) {
          if (c.test) checkExpr(c.test, scopes);
          c.body.forEach((s) => checkStmt(s, scopes));
        }
        return;
      case 'return':
        if (stmt.value) checkExpr(stmt.value, scopes);
        return;
    }
  };

  for (const g of program.globals) {
    if (g.init) checkExpr(g.init, [globalScope]);
  }

  for (const fn of program.functions) {
    const fnScope = new Map<string, { isConst: boolean; type: string }>();
    for (const p of fn.params) {
      fnScope.set(p.name, { isConst: false, type: p.type });
    }
    checkStmt(fn.body, [globalScope, fnScope]);
  }
}

export function compileArduinoSketch(code: string): CompileResult {
  const diagnostics: CompileDiagnostic[] = [];
  const trimmed = code.trim();
  const compiledAt = new Date().toISOString();

  if (!trimmed) {
    return {
      ok: false,
      mode: 'builtin-sim',
      board: 'arduino-uno',
      programBytes: 0,
      maxBytes: 32256,
      ramBytes: 0,
      maxRamBytes: 2048,
      diagnostics: [
        {
          severity: 'error',
          line: 1,
          column: 1,
          message: 'Sketch is empty. Add setup() and loop() functions.',
        },
      ],
      compiledAt,
    };
  }

  const { tokens, includes, defineLines } = tokenizeArduino(code, diagnostics);
  const defines: Record<string, ExprNode> = {};
  for (const def of defineLines) {
    const subDiags: CompileDiagnostic[] = [];
    const { tokens: defTokens } = tokenizeArduino(def.value, subDiags);
    if (subDiags.length === 0) {
      const p = new Parser(defTokens, subDiags);
      const expr = p.parseExpression();
      if (subDiags.length === 0) {
        defines[def.name] = expr;
      }
    }
  }

  const parser = new Parser(tokens, diagnostics);
  const { globals, functions } = parser.parseTopLevel();
  const program: CompiledProgram = { includes, defines, globals, functions };

  if (diagnostics.filter((d) => d.severity === 'error').length === 0) {
    validateSemantics(program, diagnostics);
  }

  const hasErrors = diagnostics.some((d) => d.severity === 'error');
  const approxProgramBytes = Math.min(
    32256,
    924 + Math.max(0, code.replace(/\s+/g, '').length * 4)
  );
  const approxRamBytes = Math.min(2048, 184 + globals.length * 4);

  return {
    ok: !hasErrors,
    mode: 'builtin-sim',
    board: 'arduino-uno',
    program: hasErrors ? undefined : program,
    programBytes: hasErrors ? 0 : approxProgramBytes,
    maxBytes: 32256,
    ramBytes: hasErrors ? 0 : approxRamBytes,
    maxRamBytes: 2048,
    diagnostics,
    compiledAt,
  };
}
