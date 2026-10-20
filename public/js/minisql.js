// A tiny SQL engine for teaching: SELECT cols|* FROM table [WHERE …] [ORDER BY col [ASC|DESC], …]
// WHERE supports =, !=, <>, <, >, <=, >=, LIKE (with % and _), AND, OR, NOT and brackets.
// String comparisons ignore case, like MySQL's default. Throws SqlError with a friendly message.
class SqlError extends Error {}

const MiniSQL = (() => {
  const KEYWORDS = new Set(["SELECT", "FROM", "WHERE", "AND", "OR", "NOT", "LIKE", "ORDER", "BY", "ASC", "DESC"]);

  function tokenize(sql) {
    const tokens = [];
    let i = 0;
    while (i < sql.length) {
      const ch = sql[i];
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === "'" || ch === '"') {
        let j = i + 1, value = "";
        while (j < sql.length && sql[j] !== ch) value += sql[j++];
        if (j >= sql.length) throw new SqlError(`You opened a ${ch === "'" ? "single" : "double"} quote but didn't close it.`);
        tokens.push({ type: "string", value });
        i = j + 1;
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(sql[i + 1]))) {
        let j = i;
        while (j < sql.length && /[0-9.]/.test(sql[j])) j++;
        tokens.push({ type: "number", value: Number(sql.slice(i, j)) });
        i = j;
        continue;
      }
      if (/[A-Za-z_]/.test(ch)) {
        let j = i;
        while (j < sql.length && /[A-Za-z0-9_]/.test(sql[j])) j++;
        const word = sql.slice(i, j);
        tokens.push(KEYWORDS.has(word.toUpperCase()) ? { type: "kw", value: word.toUpperCase() } : { type: "ident", value: word });
        i = j;
        continue;
      }
      const two = sql.slice(i, i + 2);
      if (["<=", ">=", "!=", "<>", "=="].includes(two)) { tokens.push({ type: "op", value: two === "==" ? "=" : two }); i += 2; continue; }
      if ("=<>".includes(ch)) { tokens.push({ type: "op", value: ch }); i++; continue; }
      if (ch === "*" || ch === "," || ch === "(" || ch === ")" || ch === ";") { tokens.push({ type: ch }); i++; continue; }
      throw new SqlError(`I don't understand the character "${ch}".`);
    }
    return tokens;
  }

  function parse(tokens) {
    let pos = 0;
    const peek = () => tokens[pos];
    const isKw = kw => peek()?.type === "kw" && peek().value === kw;
    const expectKw = (kw, msg) => { if (!isKw(kw)) throw new SqlError(msg); pos++; };
    const describe = t => !t ? "the end of the query" : t.type === "kw" || t.type === "ident" ? `"${t.value}"` : t.type === "string" ? `'${t.value}'` : t.type === "number" ? String(t.value) : `"${t.type}"`;

    expectKw("SELECT", "Queries start with SELECT – for example: SELECT * FROM students");
    const columns = [];
    if (peek()?.type === "*") { pos++; columns.push("*"); }
    else {
      for (;;) {
        const t = peek();
        if (t?.type !== "ident") throw new SqlError(`After SELECT, list the fields you want (or *). Found ${describe(t)}.`);
        columns.push(t.value);
        pos++;
        if (peek()?.type === ",") { pos++; continue; }
        break;
      }
    }
    expectKw("FROM", `After the field list, write FROM and a table name. Found ${describe(peek())}.`);
    const table = peek();
    if (table?.type !== "ident") throw new SqlError("Write the name of a table after FROM.");
    pos++;

    let where = null;
    if (isKw("WHERE")) { pos++; where = parseOr(); }

    const order = [];
    if (isKw("ORDER")) {
      pos++;
      expectKw("BY", "ORDER must be followed by BY – e.g. ORDER BY name");
      for (;;) {
        const t = peek();
        if (t?.type !== "ident") throw new SqlError("Write a field name after ORDER BY.");
        pos++;
        let dir = "ASC";
        if (isKw("ASC") || isKw("DESC")) { dir = peek().value; pos++; }
        order.push({ col: t.value, dir });
        if (peek()?.type === ",") { pos++; continue; }
        break;
      }
    }
    if (peek()?.type === ";") pos++;
    if (pos < tokens.length) throw new SqlError(`Unexpected ${describe(peek())}. Did you miss an AND or OR, or put things in the wrong order?`);
    return { columns, table: table.value, where, order };

    function parseOr() {
      let left = parseAnd();
      while (isKw("OR")) { pos++; left = { op: "OR", left, right: parseAnd() }; }
      return left;
    }
    function parseAnd() {
      let left = parseNot();
      while (isKw("AND")) { pos++; left = { op: "AND", left, right: parseNot() }; }
      return left;
    }
    function parseNot() {
      if (isKw("NOT")) { pos++; return { op: "NOT", expr: parseNot() }; }
      if (peek()?.type === "(") {
        pos++;
        const e = parseOr();
        if (peek()?.type !== ")") throw new SqlError("A bracket was opened but not closed.");
        pos++;
        return e;
      }
      const left = operand();
      if (isKw("NOT") && tokens[pos + 1]?.type === "kw" && tokens[pos + 1].value === "LIKE") {
        pos += 2;
        return { op: "NOT", expr: { op: "LIKE", left, right: operand() } };
      }
      if (isKw("LIKE")) { pos++; return { op: "LIKE", left, right: operand() }; }
      const t = peek();
      if (t?.type !== "op") throw new SqlError(`Expected a comparison like = or > after ${describe(tokens[pos - 1])}, but found ${describe(t)}.`);
      pos++;
      return { op: t.value, left, right: operand() };
    }
    function operand() {
      const t = peek();
      if (!t) throw new SqlError("The condition isn't finished.");
      if (t.type === "string" || t.type === "number") { pos++; return { value: t.value }; }
      if (t.type === "ident") { pos++; return { col: t.value }; }
      throw new SqlError(`Expected a field name or a value but found ${describe(t)}.`);
    }
  }

  function run(sql, db) {
    const q = parse(tokenize(sql));
    const tableName = Object.keys(db).find(n => n.toLowerCase() === q.table.toLowerCase());
    if (!tableName) throw new SqlError(`There's no table called "${q.table}". The tables are: ${Object.keys(db).join(", ")}.`);
    const table = db[tableName];
    const fields = table.columns;
    const field = name => {
      const f = fields.find(c => c.toLowerCase() === name.toLowerCase());
      if (!f) throw new SqlError(`The ${tableName} table has no field called "${name}". Its fields are: ${fields.join(", ")}.`);
      return f;
    };
    const columns = q.columns[0] === "*" ? fields : q.columns.map(field);
    const value = (node, row) => node.col !== undefined ? row[field(node.col)] : node.value;
    const compare = (a, b) => {
      if (typeof a === "number" && typeof b === "number") return a - b;
      if (typeof a === "number" && typeof b === "string" && b.trim() !== "" && !isNaN(b)) return a - Number(b);
      if (typeof b === "number" && typeof a === "string" && a.trim() !== "" && !isNaN(a)) return Number(a) - b;
      return String(a).toLowerCase().localeCompare(String(b).toLowerCase());
    };
    const test = (node, row) => {
      switch (node.op) {
        case "AND": return test(node.left, row) && test(node.right, row);
        case "OR": return test(node.left, row) || test(node.right, row);
        case "NOT": return !test(node.expr, row);
        case "LIKE": {
          const pattern = String(value(node.right, row));
          const re = new RegExp("^" + pattern.replace(/[.+?^${}()|[\]\\*]/g, "\\$&").replace(/%/g, ".*").replace(/_/g, ".") + "$", "i");
          return re.test(String(value(node.left, row)));
        }
        default: {
          const c = compare(value(node.left, row), value(node.right, row));
          return { "=": c === 0, "!=": c !== 0, "<>": c !== 0, "<": c < 0, ">": c > 0, "<=": c <= 0, ">=": c >= 0 }[node.op];
        }
      }
    };
    // Validate field names even when the table is empty.
    if (q.where) (function walk(n) { if (n.col) field(n.col); for (const k of ["left", "right", "expr"]) if (n[k]) walk(n[k]); })(q.where);
    let rows = table.rows.filter(r => !q.where || test(q.where, r));
    if (q.order.length) {
      const order = q.order.map(o => ({ col: field(o.col), dir: o.dir }));
      rows = rows.slice().sort((a, b) => {
        for (const o of order) {
          const c = compare(a[o.col], b[o.col]);
          if (c) return o.dir === "DESC" ? -c : c;
        }
        return 0;
      });
    }
    return { table: tableName, columns, rows: rows.map(r => ({ _id: r[fields[0]], values: columns.map(c => r[c]) })) };
  }

  return { run, tokenize, parse };
})();

if (typeof module !== "undefined") module.exports = { MiniSQL, SqlError };
