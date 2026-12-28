export function evaluateArithmetic(input) {
  const source = String(input ?? "").trim();
  if (!source || source.length > 80) throw new Error("Invalid expression");
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+|[()+*/%\-])/g) || [];
  if (!tokens.length || tokens.join("") !== source.replace(/\s/g, "") || tokens.length > 100) {
    throw new Error("Invalid expression");
  }
  let index = 0;
  let depth = 0;
  const peek = () => tokens[index];
  const take = () => tokens[index++];
  const primary = () => {
    if (peek() === "(") {
      if (++depth > 30) throw new Error("Expression too deep");
      take();
      const value = expression();
      if (take() !== ")") throw new Error("Missing closing parenthesis");
      depth--;
      return value;
    }
    const token = take();
    if (token === undefined || !/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      throw new Error("Expected a number");
    }
    const value = Number(token);
    if (!Number.isFinite(value)) throw new Error("Invalid number");
    return value;
  };
  const unary = () => {
    if (peek() === "+") { take(); return unary(); }
    if (peek() === "-") { take(); return -unary(); }
    return primary();
  };
  const term = () => {
    let value = unary();
    while (["*", "/", "%"].includes(peek())) {
      const op = take();
      const right = unary();
      if ((op === "/" || op === "%") && right === 0) throw new Error("Division by zero");
      value = op === "*" ? value * right : op === "/" ? value / right : value % right;
      if (!Number.isFinite(value)) throw new Error("Result is not finite");
    }
    return value;
  };
  const expression = () => {
    let value = term();
    while (peek() === "+" || peek() === "-") {
      const op = take();
      const right = term();
      value = op === "+" ? value + right : value - right;
      if (!Number.isFinite(value)) throw new Error("Result is not finite");
    }
    return value;
  };
  const result = expression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error("Invalid expression");
  return result;
}
