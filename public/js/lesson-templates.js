// Ready-made Python lessons. Students can do them without a class; teachers can copy
// them as a starting point. Exercise tests feed `input` to input() and compare printed
// output with `expected` (prompts inside input() are not part of the output).
const LESSON_TEMPLATES = [
  {
    slug: "hello-python", title: "Hello, Python!", spec: "2.2", emoji: "👋",
    summary: "print(), variables, input() and constants – your first programs.",
    sections: [
      { id: "t1", type: "text", body: `## Your first program
Python runs your code **one line at a time, from top to bottom** – that's called *sequence*.

\`print()\` shows something on the screen. Text (a *string*) goes in quotes:

\`\`\`
print("Hello!")
print(5 + 3)
\`\`\`

## Variables
A **variable** is a named place in memory that stores a value. You create one with \`=\` (assignment):

\`\`\`
name = "Ada"
age = 15
\`\`\`

\`input()\` asks the user to type something and gives it back **as a string**. In OCR Exam Reference Language it looks almost the same: \`name = input("Name?")\`.

When your code is checked, only what you \`print()\` counts – the prompt text inside \`input()\` is ignored.` },
      { id: "ex1", type: "example", title: "Try it – change the values and run it again", code: `name = "Ada"
age = 15
print("Hello,", name)
print("Next year you will be", age + 1)` },
      { id: "e1", type: "exercise", title: "Hello, World!", prompt: "Write a program that prints exactly `Hello, World!`", starter: "# Write your code below\n", solution: 'print("Hello, World!")', hint: "Use print() and put the text inside quotes.", tests: [{ input: "", expected: "Hello, World!" }] },
      { id: "e2", type: "exercise", title: "Personal greeting", prompt: "Ask for the user's name, then print `Hi NAME, welcome to Python!` – for example `Hi Sam, welcome to Python!`", starter: 'name = input("What is your name? ")\n', solution: 'name = input("What is your name? ")\nprint("Hi " + name + ", welcome to Python!")', hint: "Join strings together with +. Watch the spaces and the comma.", tests: [{ input: "Sam", expected: "Hi Sam, welcome to Python!" }, { input: "Priya", expected: "Hi Priya, welcome to Python!" }] },
      { id: "e3", type: "exercise", title: "Seconds in a day", prompt: "A **constant** is a value that doesn't change while the program runs. By convention its name is in CAPITALS.\n\nUsing the constants below, ask for a number of days and print how many seconds that is.", starter: 'SECONDS_PER_MINUTE = 60\nMINUTES_PER_HOUR = 60\nHOURS_PER_DAY = 24\n\ndays = int(input("How many days? "))\n', solution: 'SECONDS_PER_MINUTE = 60\nMINUTES_PER_HOUR = 60\nHOURS_PER_DAY = 24\n\ndays = int(input("How many days? "))\nprint(days * HOURS_PER_DAY * MINUTES_PER_HOUR * SECONDS_PER_MINUTE)', hint: "Multiply the days by all three constants.", tests: [{ input: "1", expected: "86400" }, { input: "2", expected: "172800" }] },
      { id: "q1", type: "question", question: "Which line stores the number 5 in a variable called x?", options: ["x = 5", "5 = x", "x == 5", "print(x = 5)"], answer: 0, explanation: "= is assignment: the value on the right is stored in the variable on the left. == compares two values." },
    ],
  },
  {
    slug: "numbers-casting", title: "Numbers, operators and casting", spec: "2.2", emoji: "🔢",
    summary: "Data types, arithmetic operators including DIV and MOD, and casting.",
    sections: [
      { id: "t1", type: "text", body: `## Data types
- **int** – whole numbers like \`7\`
- **float** – numbers with a decimal point like \`3.5\` (called *real* in the spec)
- **str** – text like \`"hello"\`
- **bool** – \`True\` or \`False\`

## Arithmetic operators
- \`+ - * /\` add, subtract, multiply, divide (\`/\` always gives a float)
- \`//\` whole-number division – this is **DIV** in Exam Reference Language
- \`%\` remainder – this is **MOD**
- \`**\` power – this is **^**

## Casting
\`input()\` always gives a string, so to do maths you must **cast** it: \`int("42")\`, \`float("2.5")\`. Use \`str(7)\` to turn a number into text.` },
      { id: "ex1", type: "example", title: "Operators in action", code: `print(17 // 5)   # DIV
print(17 % 5)    # MOD
print(2 ** 10)   # power
print(int("42") + 1)
print(str(7) + "7")` },
      { id: "e1", type: "exercise", title: "Pizza party", prompt: "Each pizza has 8 slices. Ask for the number of pizzas, then the number of people. Print how many **whole slices** each person gets, then how many slices are **left over** (each on its own line).", starter: 'pizzas = int(input("Pizzas: "))\npeople = int(input("People: "))\n', solution: 'pizzas = int(input("Pizzas: "))\npeople = int(input("People: "))\nslices = pizzas * 8\nprint(slices // people)\nprint(slices % people)', hint: "Work out the total slices first. // gives whole slices each, % gives the remainder.", tests: [{ input: "3\n5", expected: "4\n4" }, { input: "2\n4", expected: "4\n0" }] },
      { id: "e2", type: "exercise", title: "Average of three", prompt: "Ask for three whole numbers and print their average.", starter: "", solution: 'a = int(input())\nb = int(input())\nc = int(input())\nprint((a + b + c) / 3)', hint: "Add them up first (use brackets!), then divide by 3.", tests: [{ input: "4\n5\n6", expected: "5.0" }, { input: "1\n2\n2", expected: "1.6666666666666667" }] },
      { id: "e3", type: "exercise", title: "Minutes to hours", prompt: "Ask for a number of minutes and print it as hours and minutes, e.g. `2 hours and 15 minutes` for 135.", starter: "minutes = int(input(\"Minutes: \"))\n", solution: 'minutes = int(input("Minutes: "))\nprint(str(minutes // 60) + " hours and " + str(minutes % 60) + " minutes")', hint: "Hours = minutes DIV 60, remaining minutes = minutes MOD 60. Cast numbers with str() before joining.", tests: [{ input: "135", expected: "2 hours and 15 minutes" }, { input: "59", expected: "0 hours and 59 minutes" }] },
      { id: "q1", type: "question", question: "What does 7 % 3 give in Python?", options: ["1", "2", "2.33", "21"], answer: 0, explanation: "% is MOD, the remainder: 7 = 2 × 3 + 1." },
    ],
  },
  {
    slug: "selection", title: "Making decisions: selection", spec: "2.2", emoji: "🔀",
    summary: "if, elif and else with comparison and Boolean operators.",
    sections: [
      { id: "t1", type: "text", body: `## if, elif, else
**Selection** lets a program choose what to do:

\`\`\`
if score >= 70:
    print("A")
elif score >= 60:
    print("B")
else:
    print("Keep going!")
\`\`\`

- The line ends with a colon \`:\` and the code inside is **indented** by 4 spaces.
- Only the **first** condition that is true runs.

## Operators
Comparison: \`==  !=  <  <=  >  >=\`

Boolean: \`and\`, \`or\`, \`not\` – e.g. \`if age >= 13 and age <= 19:\`` },
      { id: "ex1", type: "example", title: "Try different ages", code: `age = 15
if age >= 18:
    print("You can vote")
elif age >= 16:
    print("Nearly there")
else:
    print("Not yet")` },
      { id: "e1", type: "exercise", title: "Pass or fail", prompt: "Ask for a test mark. Print `Pass` if it is 40 or more, otherwise print `Fail`.", starter: 'mark = int(input("Mark: "))\n', solution: 'mark = int(input("Mark: "))\nif mark >= 40:\n    print("Pass")\nelse:\n    print("Fail")', hint: "Use >= 40. The tests include the boundary values 39 and 40!", tests: [{ input: "40", expected: "Pass" }, { input: "39", expected: "Fail" }, { input: "100", expected: "Pass" }] },
      { id: "e2", type: "exercise", title: "Grade boundaries", prompt: "Print the grade for a mark: 70+ is `A`, 60+ is `B`, 50+ is `C`, anything else is `U`.", starter: 'mark = int(input("Mark: "))\n', solution: 'mark = int(input("Mark: "))\nif mark >= 70:\n    print("A")\nelif mark >= 60:\n    print("B")\nelif mark >= 50:\n    print("C")\nelse:\n    print("U")', hint: "Check the highest grade first and use elif for the others.", tests: [{ input: "75", expected: "A" }, { input: "60", expected: "B" }, { input: "55", expected: "C" }, { input: "10", expected: "U" }] },
      { id: "e3", type: "exercise", title: "Cinema entry", prompt: "Ask for an age, then ask `Do you have a ticket?` (the answer is `yes` or `no`). Print `Come in` if they are 12 or older **and** have a ticket, otherwise print `Sorry`.", starter: "", solution: 'age = int(input("Age: "))\nticket = input("Do you have a ticket? ")\nif age >= 12 and ticket == "yes":\n    print("Come in")\nelse:\n    print("Sorry")', hint: "Combine both conditions with and.", tests: [{ input: "14\nyes", expected: "Come in" }, { input: "11\nyes", expected: "Sorry" }, { input: "15\nno", expected: "Sorry" }] },
      { id: "q1", type: "question", question: "Which operator means 'not equal to' in Python?", options: ["!=", "<>", "=/=", "=="], answer: 0, explanation: "!= means not equal. == means equal. (Some languages use <>, but not Python 3.)" },
    ],
  },
  {
    slug: "loops", title: "Loops: iteration", spec: "2.2", emoji: "🔁",
    summary: "Count-controlled for loops and condition-controlled while loops.",
    sections: [
      { id: "t1", type: "text", body: `## Count-controlled: for
\`for\` repeats a set number of times:

\`\`\`
for i in range(1, 6):
    print(i)
\`\`\`

\`range(1, 6)\` gives 1, 2, 3, 4, 5 – it **stops before** the second number. In Exam Reference Language this is \`for i = 1 to 5\`.

## Condition-controlled: while
\`while\` repeats as long as a condition is true:

\`\`\`
total = 0
while total < 100:
    total = total + 30
\`\`\`

Make sure something inside the loop changes, or it will loop forever!` },
      { id: "ex1", type: "example", title: "Square numbers", code: `for i in range(1, 6):
    print(i, "squared is", i * i)` },
      { id: "e1", type: "exercise", title: "Times table", prompt: "Ask for a number and print its times table from 1 to 10 in the format `3 x 7 = 21`.", starter: 'n = int(input("Which times table? "))\n', solution: 'n = int(input("Which times table? "))\nfor i in range(1, 11):\n    print(str(i) + " x " + str(n) + " = " + str(i * n))', hint: "Loop i from 1 to 10 with range(1, 11).", tests: [{ input: "7", expected: Array.from({ length: 10 }, (_, i) => `${i + 1} x 7 = ${(i + 1) * 7}`).join("\n") }, { input: "3", expected: Array.from({ length: 10 }, (_, i) => `${i + 1} x 3 = ${(i + 1) * 3}`).join("\n") }] },
      { id: "e2", type: "exercise", title: "Add them up", prompt: "Keep asking for numbers until the user types `0`. Then print the total of all the numbers.", starter: "total = 0\n", solution: 'total = 0\nnumber = int(input("Number (0 to stop): "))\nwhile number != 0:\n    total = total + number\n    number = int(input("Number (0 to stop): "))\nprint(total)', hint: "Ask once before the loop, and again at the end of the loop body.", tests: [{ input: "5\n10\n0", expected: "15" }, { input: "0", expected: "0" }, { input: "3\n3\n3\n0", expected: "9" }] },
      { id: "e3", type: "exercise", title: "Countdown", prompt: "Ask for a starting number and count down to 1, then print `Lift off!`", starter: "", solution: 'n = int(input("Start: "))\nwhile n > 0:\n    print(n)\n    n = n - 1\nprint("Lift off!")', hint: "A while loop that subtracts 1 each time works well. range(n, 0, -1) does too.", tests: [{ input: "3", expected: "3\n2\n1\nLift off!" }, { input: "1", expected: "1\nLift off!" }] },
      { id: "q1", type: "question", question: "How many times does `for i in range(2, 6):` loop?", options: ["4", "5", "6", "3"], answer: 0, explanation: "range(2, 6) gives 2, 3, 4, 5 – it stops before 6." },
    ],
  },
  {
    slug: "strings", title: "String manipulation", spec: "2.2", emoji: "🔤",
    summary: "Length, slicing, upper and lower case, ASCII codes and looping through text.",
    sections: [
      { id: "t1", type: "text", body: `## Working with strings
\`\`\`
word = "Python"
print(len(word))      # 6
print(word[0])        # P – the first character is index 0
print(word[1:4])      # yth – from index 1 up to (not including) 4
print(word.upper())   # PYTHON
print(word.lower())   # python
\`\`\`

Exam Reference Language writes \`word.substring(1, 3)\` (start, *length*) – in Python that's \`word[1:4]\`.

## Characters and ASCII
\`ord("A")\` gives 65 (the ASCII code) and \`chr(65)\` gives \`"A"\`. These are \`ASC()\` and \`CHR()\` in the exam.

You can loop through every character: \`for letter in word:\`` },
      { id: "ex1", type: "example", title: "Explore a string", code: `word = "Computer"
print(len(word))
print(word[0:4])
print(word.upper())
for letter in word:
    print(letter, ord(letter))` },
      { id: "e1", type: "exercise", title: "Shout it", prompt: "Ask for a word. Print it in UPPER CASE, then print how many characters it has.", starter: 'word = input("Word: ")\n', solution: 'word = input("Word: ")\nprint(word.upper())\nprint(len(word))', hint: "Use .upper() and len().", tests: [{ input: "hello", expected: "HELLO\n5" }, { input: "Binary", expected: "BINARY\n6" }] },
      { id: "e2", type: "exercise", title: "Initials", prompt: "Ask for a first name, then a surname. Print their initials in capitals, e.g. `AL` for ada lovelace.", starter: "", solution: 'first = input("First name: ")\nlast = input("Surname: ")\nprint((first[0] + last[0]).upper())', hint: "The first character of a string is at index 0.", tests: [{ input: "ada\nlovelace", expected: "AL" }, { input: "Alan\nTuring", expected: "AT" }] },
      { id: "e3", type: "exercise", title: "Vowel counter", prompt: "Ask for some text and print how many vowels (a, e, i, o, u) it contains. Capital letters count too.", starter: 'text = input("Text: ")\n', solution: 'text = input("Text: ")\ncount = 0\nfor letter in text.lower():\n    if letter in "aeiou":\n        count = count + 1\nprint(count)', hint: "Loop through text.lower() and check if each letter is in \"aeiou\".", tests: [{ input: "Computer Science", expected: "6" }, { input: "rhythm", expected: "0" }, { input: "AEIOU", expected: "5" }] },
      { id: "q1", type: "question", question: 'If s = "Python", what is s[1:4]?', options: ['"yth"', '"Pyt"', '"ytho"', '"ython"'], answer: 0, explanation: "Index 1 is y, and slicing stops before index 4, giving y, t, h." },
    ],
  },
  {
    slug: "lists", title: "Lists (arrays)", spec: "2.2", emoji: "📋",
    summary: "Storing many values in a list, looping through them, and 2D lists.",
    sections: [
      { id: "t1", type: "text", body: `## Lists
Python's lists are the arrays you see in the exam:

\`\`\`
scores = [12, 7, 19]
print(scores[0])       # 12 – indexes start at 0
scores.append(5)       # add to the end
print(len(scores))     # 4
for s in scores:
    print(s)
\`\`\`

## 2D lists
A list of lists works like a table – \`grid[row][column]\`:

\`\`\`
grid = [[1, 2, 3],
        [4, 5, 6]]
print(grid[1][2])      # 6
\`\`\`

In Exam Reference Language that's \`grid[1, 2]\`.` },
      { id: "ex1", type: "example", title: "Looping through a list", code: `colours = ["red", "green", "blue"]
colours.append("purple")
for i in range(len(colours)):
    print(i, colours[i])` },
      { id: "e1", type: "exercise", title: "Top score", prompt: "Ask for 5 scores (one at a time) and store them in a list. Print the **largest** score, then the **total**.", starter: "scores = []\n", solution: 'scores = []\nfor i in range(5):\n    scores.append(int(input("Score: ")))\nprint(max(scores))\nprint(sum(scores))', hint: "Use a for loop with append(). max() and sum() work on lists – or loop through and compare yourself!", tests: [{ input: "5\n9\n2\n7\n1", expected: "9\n24" }, { input: "10\n10\n10\n10\n11", expected: "11\n51" }] },
      { id: "e2", type: "exercise", title: "Shopping list", prompt: "Keep asking for items until the user types `done`. Then print how many items there are (e.g. `2 items`) followed by each item numbered like `1. milk`.", starter: "items = []\n", solution: 'items = []\nitem = input("Item: ")\nwhile item != "done":\n    items.append(item)\n    item = input("Item: ")\nprint(str(len(items)) + " items")\nfor i in range(len(items)):\n    print(str(i + 1) + ". " + items[i])', hint: "Number from 1, so print i + 1.", tests: [{ input: "milk\neggs\ndone", expected: "2 items\n1. milk\n2. eggs" }, { input: "bread\ndone", expected: "1 items\n1. bread" }] },
      { id: "e3", type: "exercise", title: "Grid lookup", prompt: "Ask for a row number, then a column number. Print the value at that position in `grid`, then the **total of that row**.", starter: "grid = [[1, 2, 3],\n        [4, 5, 6],\n        [7, 8, 9]]\n", solution: 'grid = [[1, 2, 3],\n        [4, 5, 6],\n        [7, 8, 9]]\nrow = int(input("Row: "))\ncol = int(input("Column: "))\nprint(grid[row][col])\nprint(sum(grid[row]))', hint: "grid[row] is a whole row (a list), so grid[row][col] is one value.", tests: [{ input: "1\n2", expected: "6\n15" }, { input: "0\n0", expected: "1\n6" }] },
      { id: "q1", type: "question", question: "nums = [4, 8, 15]. What is nums[2]?", options: ["15", "8", "4", "An error"], answer: 0, explanation: "Indexes start at 0: nums[0] is 4, nums[1] is 8, nums[2] is 15." },
    ],
  },
  {
    slug: "functions", title: "Functions and procedures", spec: "2.2", emoji: "🧩",
    summary: "Sub programs with parameters and return values, scope, and random numbers.",
    sections: [
      { id: "t1", type: "text", body: `## Sub programs
A **function** returns a value. A **procedure** just does something. In Python both use \`def\`:

\`\`\`
def area(width, height):      # function – returns a value
    return width * height

def greet(name):              # procedure – no return
    print("Hi", name)
\`\`\`

\`width\`, \`height\` and \`name\` are **parameters**. Variables created inside a sub program are **local** – they only exist inside it.

## Random numbers
\`\`\`
import random
roll = random.randint(1, 6)   # random(1, 6) in the exam
\`\`\`` },
      { id: "ex1", type: "example", title: "Dice roller", code: `import random

def roll_dice(sides):
    return random.randint(1, sides)

for i in range(3):
    print("You rolled", roll_dice(6))` },
      { id: "e1", type: "exercise", title: "Area function", prompt: "Finish the function `area` so it **returns** width × height. The program then asks for two numbers and prints the area.", starter: 'def area(width, height):\n    # your code here\n\nw = int(input("Width: "))\nh = int(input("Height: "))\nprint(area(w, h))\n', solution: 'def area(width, height):\n    return width * height\n\nw = int(input("Width: "))\nh = int(input("Height: "))\nprint(area(w, h))', hint: "Replace the comment with a return line.", tests: [{ input: "3\n4", expected: "12" }, { input: "10\n2", expected: "20" }] },
      { id: "e2", type: "exercise", title: "Is it even?", prompt: "Write a function `is_even(n)` that returns `True` if n is even and `False` if not. Ask for a number and print the result.", starter: "def is_even(n):\n    \n\nnumber = int(input())\nprint(is_even(number))\n", solution: "def is_even(n):\n    return n % 2 == 0\n\nnumber = int(input())\nprint(is_even(number))", hint: "A number is even if n % 2 == 0.", tests: [{ input: "4", expected: "True" }, { input: "7", expected: "False" }] },
      { id: "e3", type: "exercise", title: "Star line", prompt: "Write a **procedure** `stars(n)` that prints a line of n asterisks. Ask for a number, call `stars`, then print `Done`.", starter: "", solution: 'def stars(n):\n    print("*" * n)\n\ncount = int(input())\nstars(count)\nprint("Done")', hint: "\"*\" * 5 gives \"*****\".", tests: [{ input: "5", expected: "*****\nDone" }, { input: "1", expected: "*\nDone" }] },
      { id: "q1", type: "question", question: "What is the difference between a function and a procedure?", options: ["A function returns a value; a procedure doesn't", "A procedure returns a value; a function doesn't", "There is no difference", "Functions can't have parameters"], answer: 0, explanation: "Both are sub programs, but only a function returns a value." },
    ],
  },
  {
    slug: "robust", title: "Robust programs: validation", spec: "2.3", emoji: "🛡️",
    summary: "Defensive design, input validation, authentication and test data.",
    sections: [
      { id: "t1", type: "text", body: `## Defensive design
Users make mistakes – and some try to break things. A **robust** program anticipates misuse.

**Input validation** checks data is sensible *before* using it:
- **Range check** – between limits, e.g. 1 to 10
- **Length check** – e.g. a password of at least 8 characters
- **Presence check** – something was entered
- **Type check** – e.g. it's a whole number

A \`while\` loop can keep asking until the input is valid:

\`\`\`
age = int(input("Age: "))
while age < 11 or age > 18:
    print("Invalid")
    age = int(input("Age: "))
\`\`\`

## Test data
- **Normal** – valid data, e.g. 14
- **Boundary** – at the edges of what's valid, e.g. 11 and 18 (and just outside)
- **Invalid** – right type but should be rejected, e.g. 25
- **Erroneous** – wrong type, e.g. "fourteen"` },
      { id: "e1", type: "exercise", title: "Range check", prompt: "Ask for a number from 1 to 10. While it's out of range, print `Invalid` and ask again. When it's valid, print `Thanks`.", starter: 'number = int(input("1-10: "))\n', solution: 'number = int(input("1-10: "))\nwhile number < 1 or number > 10:\n    print("Invalid")\n    number = int(input("1-10: "))\nprint("Thanks")', hint: "Loop while number < 1 or number > 10.", tests: [{ input: "0\n11\n5", expected: "Invalid\nInvalid\nThanks" }, { input: "10", expected: "Thanks" }, { input: "1", expected: "Thanks" }] },
      { id: "e2", type: "exercise", title: "Password length", prompt: "Ask for a new password. While it's shorter than 8 characters, print `Too short` and ask again. Then print `Password set`.", starter: "", solution: 'password = input("Password: ")\nwhile len(password) < 8:\n    print("Too short")\n    password = input("Password: ")\nprint("Password set")', hint: "len(password) gives its length.", tests: [{ input: "abc\npassword1", expected: "Too short\nPassword set" }, { input: "12345678", expected: "Password set" }] },
      { id: "e3", type: "exercise", title: "Three strikes", prompt: "The password is `letmein`. Allow up to **3** attempts. Print `Wrong` after each incorrect attempt. Print `Welcome` if they get it right, or `Locked out` after 3 wrong attempts.", starter: 'PASSWORD = "letmein"\n', solution: 'PASSWORD = "letmein"\nattempts = 0\nlogged_in = False\nwhile attempts < 3 and not logged_in:\n    guess = input("Password: ")\n    if guess == PASSWORD:\n        logged_in = True\n    else:\n        print("Wrong")\n        attempts = attempts + 1\nif logged_in:\n    print("Welcome")\nelse:\n    print("Locked out")', hint: "Count the attempts and stop the loop when they're logged in or have used 3 attempts.", tests: [{ input: "abc\nletmein", expected: "Wrong\nWelcome" }, { input: "a\nb\nc", expected: "Wrong\nWrong\nWrong\nLocked out" }, { input: "letmein", expected: "Welcome" }] },
      { id: "q1", type: "question", question: "A program accepts ages from 11 to 16. Which is boundary test data?", options: ["16", "13", "25", "\"eleven\""], answer: 0, explanation: "16 is at the edge of the valid range. 13 is normal, 25 is invalid and \"eleven\" is erroneous." },
    ],
  },
  {
    slug: "files", title: "Reading and writing files", spec: "2.2", emoji: "📁",
    summary: "Opening, writing, reading and closing text files.",
    sections: [
      { id: "t1", type: "text", body: `## File handling
Files let a program keep data after it finishes.

\`\`\`
file = open("scores.txt", "w")   # "w" write (replaces), "a" append, "r" read
file.write("Ada,95\\n")
file.close()

file = open("scores.txt", "r")
for line in file:
    print(line.strip())          # strip() removes the newline
file.close()
\`\`\`

\`with open(...) as file:\` closes the file for you automatically.

In the browser, files are saved in a temporary virtual folder – they disappear when you leave the page.` },
      { id: "ex1", type: "example", title: "Write then read", code: `with open("pets.txt", "w") as f:
    f.write("cat\\n")
    f.write("dog\\n")

with open("pets.txt", "r") as f:
    for line in f:
        print("I have a", line.strip())` },
      { id: "e1", type: "exercise", title: "Save the names", prompt: "Ask for 3 names and write each one on its own line in `names.txt`. Then open the file, read it and print each name.", starter: "", solution: 'with open("names.txt", "w") as f:\n    for i in range(3):\n        f.write(input("Name: ") + "\\n")\n\nwith open("names.txt", "r") as f:\n    for line in f:\n        print(line.strip())', hint: "Write \"\\n\" after each name so they go on separate lines.", tests: [{ input: "Ann\nBen\nCal", expected: "Ann\nBen\nCal" }] },
      { id: "e2", type: "exercise", title: "Poem stats", prompt: "The starter code creates `poem.txt`. Read it, then print the **number of lines** and the **longest line**.", starter: '# This creates the file for you\nwith open("poem.txt", "w") as f:\n    f.write("Roses are red\\nViolets are blue\\nPython is great\\nAnd so are you\\n")\n\n# Your code: read poem.txt\n', solution: 'with open("poem.txt", "w") as f:\n    f.write("Roses are red\\nViolets are blue\\nPython is great\\nAnd so are you\\n")\n\nlines = []\nwith open("poem.txt", "r") as f:\n    for line in f:\n        lines.append(line.strip())\nprint(len(lines))\nlongest = lines[0]\nfor line in lines:\n    if len(line) > len(longest):\n        longest = line\nprint(longest)', hint: "Read the lines into a list (remember strip()), then compare their lengths.", tests: [{ input: "", expected: "4\nViolets are blue" }] },
      { id: "q1", type: "question", question: "Which mode adds to the end of a file without deleting what's already there?", options: ['"a"', '"w"', '"r"', '"x"'], answer: 0, explanation: '"a" appends. "w" replaces the whole file, "r" only reads.' },
    ],
  },
  {
    slug: "search-sort", title: "Searching and sorting in Python", spec: "2.1", emoji: "🔍",
    summary: "Code a linear search, a bubble sort and a binary search.",
    sections: [
      { id: "t1", type: "text", body: `## Linear search
Check each item in turn – works on **unsorted** lists:

\`\`\`
def linear_search(items, target):
    for i in range(len(items)):
        if items[i] == target:
            return i
    return -1
\`\`\`

## Bubble sort
Compare neighbours and swap them if they're in the wrong order; repeat until a pass makes no swaps.

## Binary search
The list must be **sorted**. Look at the middle item (\`mid = (low + high) // 2\`). If it's too small, search the right half; if too big, the left half.` },
      { id: "e1", type: "exercise", title: "Linear search", prompt: "Ask for a name. Print its index in `names`, or `Not found` if it isn't there.", starter: 'names = ["Ali", "Bea", "Cam", "Dev", "Eve"]\ntarget = input("Name: ")\n', solution: 'names = ["Ali", "Bea", "Cam", "Dev", "Eve"]\ntarget = input("Name: ")\nfound = -1\nfor i in range(len(names)):\n    if names[i] == target:\n        found = i\nif found == -1:\n    print("Not found")\nelse:\n    print(found)', hint: "Loop through the indexes and compare names[i] with the target.", tests: [{ input: "Cam", expected: "2" }, { input: "Zed", expected: "Not found" }, { input: "Ali", expected: "0" }] },
      { id: "e2", type: "exercise", title: "Bubble sort", prompt: "The user types numbers on one line separated by spaces. Sort them with a **bubble sort** (no `sort()` or `sorted()`!) and print them in order, separated by spaces.", starter: 'nums = [int(x) for x in input("Numbers: ").split()]\n\n# your bubble sort here\n\nprint(" ".join(str(n) for n in nums))\n', solution: 'nums = [int(x) for x in input("Numbers: ").split()]\nswapped = True\nwhile swapped:\n    swapped = False\n    for i in range(len(nums) - 1):\n        if nums[i] > nums[i + 1]:\n            nums[i], nums[i + 1] = nums[i + 1], nums[i]\n            swapped = True\nprint(" ".join(str(n) for n in nums))', hint: "Keep doing passes while a swap happened. Swap with a, b = b, a.", tests: [{ input: "5 3 8 1", expected: "1 3 5 8" }, { input: "2 1", expected: "1 2" }, { input: "9 9 1", expected: "1 9 9" }] },
      { id: "e3", type: "exercise", title: "Binary search trace", prompt: "Search `values` for the number the user types, using a binary search. Print **each middle value you check**, then `Found` or `Not found`.", starter: 'values = [3, 8, 12, 19, 25, 31, 40]\ntarget = int(input("Find: "))\nlow = 0\nhigh = len(values) - 1\n', solution: 'values = [3, 8, 12, 19, 25, 31, 40]\ntarget = int(input("Find: "))\nlow = 0\nhigh = len(values) - 1\nfound = False\nwhile low <= high and not found:\n    mid = (low + high) // 2\n    print(values[mid])\n    if values[mid] == target:\n        found = True\n    elif values[mid] < target:\n        low = mid + 1\n    else:\n        high = mid - 1\nif found:\n    print("Found")\nelse:\n    print("Not found")', hint: "Loop while low <= high. Print values[mid] every time round.", tests: [{ input: "25", expected: "19\n31\n25\nFound" }, { input: "5", expected: "19\n8\n3\nNot found" }, { input: "19", expected: "19\nFound" }] },
      { id: "q1", type: "question", question: "What must be true before you can use a binary search?", options: ["The list must be sorted", "The list must be short", "The list must contain numbers", "The target must be in the list"], answer: 0, explanation: "Binary search discards half the list each time, which only works if it's in order." },
    ],
  },
];

if (typeof module !== "undefined") module.exports = { LESSON_TEMPLATES };
