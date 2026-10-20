const $ = id => document.getElementById(id);
const KEY = "csgame-playground";
const EXAMPLES = {
  "Number guessing game": `import random

secret = random.randint(1, 20)
guesses = 0
print("I'm thinking of a number from 1 to 20...")

while True:
    guess = int(input("Your guess: "))
    guesses = guesses + 1
    if guess < secret:
        print("Too low!")
    elif guess > secret:
        print("Too high!")
    else:
        print("You got it in", guesses, "guesses!")
        break`,
  "Times table quiz": `import random

score = 0
for q in range(5):
    a = random.randint(2, 12)
    b = random.randint(2, 12)
    answer = int(input(f"What is {a} x {b}? "))
    if answer == a * b:
        print("Correct!")
        score += 1
    else:
        print("Nope, it's", a * b)
print("You scored", score, "out of 5")`,
  "Binary converter": `number = int(input("Denary number (0-255): "))
binary = ""
for place in [128, 64, 32, 16, 8, 4, 2, 1]:
    if number >= place:
        binary += "1"
        number -= place
    else:
        binary += "0"
print("In binary:", binary)`,
  "Caesar cipher": `message = input("Message: ").upper()
shift = int(input("Shift: "))
result = ""
for letter in message:
    if letter.isalpha():
        code = (ord(letter) - 65 + shift) % 26 + 65
        result += chr(code)
    else:
        result += letter
print(result)`,
  "Bubble sort": `nums = [29, 4, 71, 15, 2, 48]
print("Start:", nums)
for p in range(len(nums) - 1):
    for i in range(len(nums) - 1 - p):
        if nums[i] > nums[i + 1]:
            nums[i], nums[i + 1] = nums[i + 1], nums[i]
    print("After pass", p + 1, nums)`,
  "Rock, paper, scissors": `import random

options = ["rock", "paper", "scissors"]
player = input("rock, paper or scissors? ").lower()
computer = random.choice(options)
print("Computer chose", computer)
if player == computer:
    print("Draw!")
elif (player, computer) in [("rock", "scissors"), ("paper", "rock"), ("scissors", "paper")]:
    print("You win!")
else:
    print("You lose!")`,
};
let saved = null;
try { saved = localStorage.getItem(KEY); } catch {}
$("examples").innerHTML = `<option value="">Load an example…</option>` + Object.keys(EXAMPLES).map(k => `<option>${k}</option>`).join("");
$("copy").innerHTML = `${icon("copy", 15)} Copy`;
const editor = createEditor($("editor"), {
  value: saved ?? EXAMPLES["Number guessing game"],
  minLines: 18,
  onRun: () => $("run").click(),
  onChange: v => { try { localStorage.setItem(KEY, v); } catch {} },
});
const cons = createConsole($("console"));
bindPythonStatus($("py-status"));
if (!Python.isolated) $("input-wrap").classList.remove("hidden");

$("examples").onchange = e => {
  const code = EXAMPLES[e.target.value];
  if (!code) return;
  if (editor.value.trim() && editor.value !== code && !confirm("Replace your code with this example?")) { e.target.value = ""; return; }
  editor.value = code;
  try { localStorage.setItem(KEY, code); } catch {}
  e.target.value = "";
};
let runs = 0;
$("run").onclick = async () => {
  $("run").disabled = true;
  $("stop").classList.remove("hidden");
  const r = await runInConsole(editor.value, cons, { inputBox: $("stdin"), helpEl: $("help") });
  $("run").disabled = false;
  $("stop").classList.add("hidden");
  // A little XP for experimenting, capped so it can't be farmed.
  if (r.ok && !r.stopped && runs < 10) { runs++; Arcade.xp(2, $("run")); }
};
$("stop").onclick = () => { Python.stop(); cons.cancelInput(); };
$("clear").onclick = () => { cons.clear(); $("help").classList.add("hidden"); };
$("copy").onclick = async () => {
  try { await navigator.clipboard.writeText(editor.value); toast("Code copied", { emoji: "📋" }); }
  catch { toast("Couldn't copy – select the code and press Ctrl+C.", { kind: "error" }); }
};
$("download").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([editor.value], { type: "text/x-python" }));
  a.download = "my_program.py";
  a.click();
  URL.revokeObjectURL(a.href);
};
setTimeout(() => Python.boot().catch(() => {}), 200);
