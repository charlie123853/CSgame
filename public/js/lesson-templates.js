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


// --- More lessons (generated from reviewed JSON; edit the lesson objects here) ---
LESSON_TEMPLATES.push({
  "slug": "boolean-logic",
  "title": "Boolean logic: and, or, not",
  "spec": "2.4",
  "emoji": "💡",
  "summary": "Use True, False, and, or and not to combine conditions, build truth tables in code and link them to AND, OR and NOT logic gates.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## True or False?\nA **Boolean** value can only ever be one of two things: `True` or `False`. The data type is called `bool`. In Python both need a capital letter – `true` in lower case is just an unknown variable name and causes an error.\n\nEvery comparison gives a Boolean:\n\n```\nprint(7 > 3)        # True\nprint(10 == 4)      # False\nage = 15\nprint(age >= 13)    # True\n```\n\nYou can store a Boolean in a variable. A Boolean variable that remembers whether something has happened is called a **flag**:\n\n```\nlogged_in = False\npassword = input(\"Password: \")\nif password == \"letmein\":\n    logged_in = True\n\nif logged_in:\n    print(\"Welcome back\")\n```\n\n`if logged_in:` means exactly the same as `if logged_in == True:` – the shorter version is what most programmers write.\n\n## Booleans and logic gates\nInside a processor, huge numbers of tiny circuits called **logic gates** make decisions. Each gate takes inputs that are either on (**1**) or off (**0**) and produces one output. 1 means True and 0 means False – in Python, `int(True)` is `1` and `int(False)` is `0`.\n\nOCR Exam Reference Language writes the Boolean values as `true` and `false` and the operators in capitals – `AND`, `OR`, `NOT`:\n\n```\nif age >= 13 AND age <= 19 then\n    print(\"Teenager\")\nendif\n\nwhile x <= 5 AND flag == true\n    x = x + 1\nendwhile\n```\n\nPython uses lower-case `and`, `or` and `not`."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Booleans in action – change a and b and run it again",
      "code": "a = 7\nb = 3\nprint(a > b)\nprint(a == b)\nprint(a > b and b > 5)\nprint(a > b or b > 5)\nprint(not a > b)\n\nraining = True\nhave_coat = False\nif raining and not have_coat:\n    print(\"You'll get wet!\")\n\nprint(int(True), int(False))"
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## The three operators\n**and** is True only when **both** sides are True. It behaves like an **AND gate** (drawn as a D shape): the output is 1 only when both inputs are 1.\n\n```\nA  B | A AND B\n0  0 |    0\n0  1 |    0\n1  0 |    0\n1  1 |    1\n```\n\n**or** is True when **at least one** side is True. It behaves like an **OR gate** (curved at the back, pointed at the front).\n\n```\nA  B | A OR B\n0  0 |   0\n0  1 |   1\n1  0 |   1\n1  1 |   1\n```\n\n**not** flips a single value: `not True` is `False`. It behaves like a **NOT gate** (a triangle with a small circle on the output), which has only one input.\n\n```\nA | NOT A\n0 |   1\n1 |   0\n```\n\n## Truth tables\nA **truth table** shows the output for **every possible combination** of inputs. With *n* inputs there are 2ⁿ rows: 2 inputs give 4 rows and 3 inputs give 8 rows. List the inputs in binary counting order (000, 001, 010 … 111) and you will never miss one.\n\nFor a logic diagram with more than one gate, add a column for the output of each gate. Here is `Q = (A AND B) OR NOT C`:\n\n```\nA  B  C | A AND B | NOT C | Q\n0  0  0 |    0    |   1   | 1\n0  0  1 |    0    |   0   | 0\n0  1  0 |    0    |   1   | 1\n0  1  1 |    0    |   0   | 0\n1  0  0 |    0    |   1   | 1\n1  0  1 |    0    |   0   | 0\n1  1  0 |    1    |   1   | 1\n1  1  1 |    1    |   0   | 1\n```\n\nIn Python the whole circuit is one line: `q = (a and b) or not c`. Because a computer can try every input for you, a couple of nested `for` loops will print a complete truth table – see the examples below.\n\nExam tip: when you complete a truth table from a logic diagram, fill in the output of each gate in its own column first, then combine them. It's much harder to make a mistake."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "A loop that builds truth tables",
      "code": "# Try every combination of inputs and print the output as 1 or 0\nprint(\"A B | AND | OR\")\nfor a in [False, True]:\n    for b in [False, True]:\n        print(int(a), int(b), \"|\", int(a and b), \"  |\", int(a or b))\n\nprint()\nprint(\"A | NOT A\")\nfor a in [False, True]:\n    print(int(a), \"|\", int(not a))"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Brackets change the answer – compare the Q1 and Q2 columns",
      "code": "# Q1 = A AND B OR C    – and is done first, so this is (A AND B) OR C\n# Q2 = A AND (B OR C)  – the brackets make or happen first\nprint(\"A B C | Q1 | Q2\")\nfor a in [False, True]:\n    for b in [False, True]:\n        for c in [False, True]:\n            q1 = a and b or c\n            q2 = a and (b or c)\n            print(int(a), int(b), int(c), \"|\", int(q1), \" |\", int(q2))"
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Combining conditions\nReal rules often join several conditions together. A year is a **leap year** if it divides exactly by 4 but not by 100 – unless it also divides exactly by 400:\n\n```\nif (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:\n    print(\"Leap year\")\nelse:\n    print(\"Not a leap year\")\n```\n\nThe same thing in Exam Reference Language:\n\n```\nif (year MOD 4 == 0 AND year MOD 100 != 0) OR year MOD 400 == 0 then\n    print(\"Leap year\")\nelse\n    print(\"Not a leap year\")\nendif\n```\n\n## Precedence: what gets worked out first?\nPython works out a condition in this order:\n\n1. Brackets\n2. Arithmetic (`*`, `%`, `+` …), then comparisons (`==`, `!=`, `<`, `>=` …)\n3. `not`\n4. `and`\n5. `or`\n\nSo `True or False and False` means `True or (False and False)`, which is `True`. And `not a and b` means `(not a) and b` – **not** `not (a and b)`. When in doubt, **add brackets**: they make your meaning clear to Python and to the examiner, and they never hurt.\n\n## Common mistakes\n- `if colour == \"red\" or \"blue\":` is **always** True! Python reads it as `(colour == \"red\") or \"blue\"`, and a non-empty string such as `\"blue\"` counts as True. Each side of `or` must be a complete condition: `colour == \"red\" or colour == \"blue\"`.\n- Using `=` (assignment) instead of `==` (comparison) inside a condition – that's a syntax error in Python.\n- Getting the opposite of a range check wrong. *Inside* the range is `age >= 13 and age <= 19`; *outside* it is `age < 13 or age > 19`. When you flip the comparisons, `and` becomes `or`.\n- Thinking `not (a and b)` is the same as `not a and not b`. Try both with `a = True` and `b = False` – they give different answers."
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Teenager?",
      "prompt": "Ask for an age and print whether the person is a teenager (13 to 19 inclusive). Print the **Boolean value of the condition itself** – don't use `if` – so the output is exactly `True` or `False`.\n\nFor example, an age of `15` prints `True` and an age of `20` prints `False`.",
      "starter": "age = int(input(\"Age: \"))\n",
      "solution": "age = int(input(\"Age: \"))\nprint(age >= 13 and age <= 19)",
      "hint": "print(age >= 13 and age <= 19) prints True or False. Test both boundaries: 13 and 19 are teenagers, 12 and 20 are not.",
      "tests": [
        {
          "input": "15",
          "expected": "True"
        },
        {
          "input": "13",
          "expected": "True"
        },
        {
          "input": "19",
          "expected": "True"
        },
        {
          "input": "12",
          "expected": "False"
        },
        {
          "input": "20",
          "expected": "False"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Logic gate truth tables",
      "prompt": "Ask for the name of a logic gate: `AND`, `OR` or `NOT`. Accept it in any case (so `and` works too). Print the gate's truth table using 1s and 0s, with the inputs in binary counting order and a single space between values.\n\nFor `AND` print a header and four rows (`OR` has the same layout):\n```\nA B Q\n0 0 0\n0 1 0\n1 0 0\n1 1 1\n```\nFor `NOT` there is only one input:\n```\nA Q\n0 1\n1 0\n```\nFor any other gate name print `Unknown gate`.",
      "starter": "gate = input(\"Gate: \").upper()\n",
      "solution": "gate = input(\"Gate: \").upper()\nif gate == \"AND\" or gate == \"OR\":\n    print(\"A B Q\")\n    for a in [False, True]:\n        for b in [False, True]:\n            if gate == \"AND\":\n                q = a and b\n            else:\n                q = a or b\n            print(int(a), int(b), int(q))\nelif gate == \"NOT\":\n    print(\"A Q\")\n    for a in [False, True]:\n        print(int(a), int(not a))\nelse:\n    print(\"Unknown gate\")",
      "hint": "Loop a through [False, True] and, inside that loop, b through [False, True]. int(True) is 1 and int(False) is 0, and print(1, 0, 1) prints 1 0 1 with single spaces.",
      "tests": [
        {
          "input": "AND",
          "expected": "A B Q\n0 0 0\n0 1 0\n1 0 0\n1 1 1"
        },
        {
          "input": "or",
          "expected": "A B Q\n0 0 0\n0 1 1\n1 0 1\n1 1 1"
        },
        {
          "input": "NOT",
          "expected": "A Q\n0 1\n1 0"
        },
        {
          "input": "nand",
          "expected": "Unknown gate"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Burglar alarm circuit",
      "prompt": "A burglar alarm sounds (Q = 1) when it is **armed** (A) and either the **door** (B) **or** the **window** (C) is open. As a logic expression: `Q = A AND (B OR C)`.\n\nAsk for A, then B, then C – each is typed as `1` or `0`. Print `1` if the alarm sounds, otherwise print `0`.\n\nFor example, the inputs `1`, `0`, `1` (armed, door shut, window open) print `1`.",
      "starter": "# Typing 1 makes the comparison True, anything else makes it False\na = input(\"Armed (1/0): \") == \"1\"\n# Now read b (door open) and c (window open) the same way\n\n",
      "solution": "a = input(\"Armed (1/0): \") == \"1\"\nb = input(\"Door open (1/0): \") == \"1\"\nc = input(\"Window open (1/0): \") == \"1\"\nq = a and (b or c)\nprint(int(q))",
      "hint": "Without brackets, a and b or c means (a and b) or c – that would set the alarm off when it isn't armed! Use q = a and (b or c), then print(int(q)).",
      "tests": [
        {
          "input": "1\n0\n1",
          "expected": "1"
        },
        {
          "input": "0\n1\n1",
          "expected": "0"
        },
        {
          "input": "1\n0\n0",
          "expected": "0"
        },
        {
          "input": "1\n1\n0",
          "expected": "1"
        },
        {
          "input": "1\n1\n1",
          "expected": "1"
        },
        {
          "input": "0\n0\n0",
          "expected": "0"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Rollercoaster rules",
      "prompt": "You may ride the big rollercoaster if you are **at least 140 cm** tall, **or** if you are **at least 120 cm** tall **and** riding with an adult.\n\nAsk for a height in cm (a whole number), then ask `With an adult?` – the answer is `yes` or `no`. Print `Allowed` or `Not allowed`.\n\nFor example, `130` and `yes` prints `Allowed`, but `130` and `no` prints `Not allowed`.",
      "starter": "height = int(input(\"Height (cm): \"))\n",
      "solution": "height = int(input(\"Height (cm): \"))\nadult = input(\"With an adult? \")\nif height >= 140 or (height >= 120 and adult == \"yes\"):\n    print(\"Allowed\")\nelse:\n    print(\"Not allowed\")",
      "hint": "There are two ways to be allowed, joined by or. The second way has two parts joined by and – put brackets round them: height >= 140 or (height >= 120 and adult == \"yes\").",
      "tests": [
        {
          "input": "140\nno",
          "expected": "Allowed"
        },
        {
          "input": "139\nno",
          "expected": "Not allowed"
        },
        {
          "input": "120\nyes",
          "expected": "Allowed"
        },
        {
          "input": "119\nyes",
          "expected": "Not allowed"
        },
        {
          "input": "150\nyes",
          "expected": "Allowed"
        },
        {
          "input": "130\nno",
          "expected": "Not allowed"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Leap year",
      "prompt": "Ask for a year and print `Leap year` or `Not a leap year`.\n\nThe rule: a year is a leap year if it divides exactly by 4 **and not** by 100 – **or** if it divides exactly by 400. So 2024 and 2000 are leap years, but 2023 and 1900 are not.\n\nTry to write the test as a **single** `if` condition using `and`, `or` and brackets.",
      "starter": "year = int(input(\"Year: \"))\n",
      "solution": "year = int(input(\"Year: \"))\nif (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:\n    print(\"Leap year\")\nelse:\n    print(\"Not a leap year\")",
      "hint": "\"Divides exactly by 4\" is year % 4 == 0 and \"not by 100\" is year % 100 != 0. Put brackets round those two joined by and, then add or year % 400 == 0.",
      "tests": [
        {
          "input": "2024",
          "expected": "Leap year"
        },
        {
          "input": "2023",
          "expected": "Not a leap year"
        },
        {
          "input": "1900",
          "expected": "Not a leap year"
        },
        {
          "input": "2000",
          "expected": "Leap year"
        },
        {
          "input": "2100",
          "expected": "Not a leap year"
        },
        {
          "input": "1996",
          "expected": "Leap year"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Password strength with flags",
      "prompt": "A password is checked against three rules:\n- it has **at least 8** characters\n- it contains an **upper-case letter**\n- it contains a **digit**\n\nAsk for a password, then print:\n- `Strong` if it meets all three rules\n- `Medium` if it has at least 8 characters and meets **one** of the other two rules\n- `Weak` otherwise\n\nUse two Boolean **flags**, `has_upper` and `has_digit`, which start as `False`. Loop through the characters and set a flag to `True` when you find a match: `ch.isupper()` is `True` if `ch` is an upper-case letter, and `ch.isdigit()` is `True` if it is a digit.\n\nFor example, `Password1` is `Strong`, `password1` is `Medium` and `Pass1` is `Weak`.",
      "starter": "password = input(\"Password: \")\nhas_upper = False\nhas_digit = False\n",
      "solution": "password = input(\"Password: \")\nhas_upper = False\nhas_digit = False\nfor ch in password:\n    if ch.isupper():\n        has_upper = True\n    if ch.isdigit():\n        has_digit = True\nlong_enough = len(password) >= 8\nif long_enough and has_upper and has_digit:\n    print(\"Strong\")\nelif long_enough and (has_upper or has_digit):\n    print(\"Medium\")\nelse:\n    print(\"Weak\")",
      "hint": "After the loop, store len(password) >= 8 in a variable such as long_enough. Strong needs long_enough and has_upper and has_digit. Medium needs long_enough and (has_upper or has_digit).",
      "tests": [
        {
          "input": "Password1",
          "expected": "Strong"
        },
        {
          "input": "password1",
          "expected": "Medium"
        },
        {
          "input": "PASSWORD",
          "expected": "Medium"
        },
        {
          "input": "password",
          "expected": "Weak"
        },
        {
          "input": "Abcdef1",
          "expected": "Weak"
        },
        {
          "input": "12345678",
          "expected": "Medium"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "What does `print(True or False and False)` display?",
      "options": [
        "True",
        "False",
        "An error",
        "None"
      ],
      "answer": 0,
      "explanation": "and is worked out before or, so this is True or (False and False) = True or False = True. Working strictly left to right would wrongly give (True or False) and False = False."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Why does `if colour == \"red\" or \"blue\":` run its code even when colour is \"green\"?",
      "options": [
        "Python reads it as (colour == \"red\") or \"blue\", and a non-empty string like \"blue\" counts as True",
        "or only ever checks the first condition",
        "Python compares colour with both \"red\" and \"blue\", and \"green\" contains the letter e",
        "It doesn't – the condition is written correctly"
      ],
      "answer": 0,
      "explanation": "Each side of or is a separate condition, and \"blue\" on its own is treated as True, so the whole condition is always True. Write colour == \"red\" or colour == \"blue\"."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "If a = True and b = False, which expression is False?",
      "options": [
        "not (a and b)",
        "not a or not b",
        "not a and not b",
        "a or b"
      ],
      "answer": 2,
      "explanation": "not a and not b = False and True = False. The others are all True: not (a and b) = not False = True; not a or not b = False or True = True; a or b = True. Notice that not (a and b) is not the same as not a and not b – brackets matter."
    }
  ]
}, {
  "slug": "while-loops",
  "title": "While loops: condition-controlled iteration",
  "spec": "2.2",
  "emoji": "🔄",
  "summary": "Repeat until something happens: sentinel values, running totals and counts, validation loops, do…until in Exam Reference Language, break and how to avoid infinite loops.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Condition-controlled iteration\nA `while` loop repeats its indented block **as long as its condition is True**. The condition is checked **before every pass** – including the very first one – so if it is False to begin with, the body never runs at all.\n\n```\nbalance = 100\nyears = 0\nwhile balance < 200:\n    balance = balance * 1.1\n    years = years + 1\nprint(years)\n```\n\nUse a **for** loop when you know how many times to repeat (*count-controlled* iteration). Use a **while** loop when you don't know in advance (*condition-controlled* iteration): \"until the user types quit\", \"until the balance doubles\", \"until the input is valid\".\n\nEvery working while loop has three parts:\n\n1. **Initialise** – give the variables in the condition a starting value before the loop\n2. **Condition** – checked before each pass\n3. **Update** – a line inside the loop that changes something in the condition, so that it eventually becomes False\n\nIn OCR Exam Reference Language a while loop is closed with `endwhile`:\n\n```\nx = 1\nwhile x < 20\n    x = x * 3\nendwhile\nprint(x)\n```\n\n## Tracing a while loop\nA **trace table** records the value of each variable every time it changes. For the program above:\n\n```\nx   | x < 20? | output\n1   | True    |\n3   | True    |\n9   | True    |\n27  | False   |\n    |         | 27\n```\n\nThe condition is only checked at the **start** of each pass. x went past 20 *inside* the loop, so the final value is 27, not 20 – a favourite exam trap."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "How long until your savings double? Try a different interest rate",
      "code": "RATE = 5    # interest rate in % – try changing it (but not to 0 – can you see why?)\nbalance = 100\nyears = 0\nwhile balance < 200:\n    balance = balance + balance * RATE / 100\n    years = years + 1\n    print(\"Year\", years, \"balance £\" + str(round(balance, 2)))\nprint(\"At \" + str(RATE) + \"% interest your money doubled after\", years, \"years\")"
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Sentinel values\nA **sentinel** (sometimes called a *rogue value*) is a special input that means \"stop\", such as `-1`, `0` or `\"quit\"`. It must be a value that could never be real data.\n\nThe pattern is: **read the first value before the loop, then read the next value as the last line of the loop body.**\n\n```\ntotal = 0\ncount = 0\nmark = int(input(\"Mark (-1 to stop): \"))\nwhile mark != -1:\n    total = total + mark      # running total\n    count = count + 1         # count\n    mark = int(input(\"Mark (-1 to stop): \"))\nprint(\"Total:\", total)\nprint(\"Count:\", count)\n```\n\n- A **running total** starts at 0 and has each value added to it: `total = total + mark`.\n- A **count** starts at 0 and goes up by 1 each pass: `count = count + 1`.\n- Because the next value is read at the *end* of the body, the condition checks it **before** it can be added to the total.\n\nCommon mistakes:\n\n- Forgetting the second `input()` – the value never changes, so the loop never ends.\n- Reading the value at the *start* of the body instead, which adds the sentinel to the total.\n- Working out an average with `total / count` when nothing was entered – that divides by zero. Check `if count > 0:` first."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## do … until\nExam Reference Language has a second condition-controlled loop which checks its condition at the **end**:\n\n```\ndo\n    answer = input(\"What is the password?\")\nuntil answer == \"computer\"\n```\n\nCompared with `while` there are two differences:\n\n- The body **always runs at least once**, because nothing is checked until the end.\n- It **stops** when its condition becomes True. A while loop *keeps going* while its condition is True.\n\nPython has no `do … until`, so we write it as a while loop. One way is to read once before the loop and **flip the condition**:\n\n```\nanswer = input(\"What is the password? \")\nwhile answer != \"computer\":\n    answer = input(\"What is the password? \")\n```\n\n`until answer == \"computer\"` has become `while answer != \"computer\"`. (The other way is `while True:` with `break` – see below.)\n\n## Validation loops\nAsking again and again until the input is acceptable is a perfect job for condition-controlled iteration:\n\n```\nchoice = int(input(\"Choose 1-4: \"))\nwhile choice < 1 or choice > 4:\n    print(\"Invalid choice\")\n    choice = int(input(\"Choose 1-4: \"))\nprint(\"You chose\", choice)\n```\n\nThe while condition describes the **invalid** data – keep looping while it's wrong. The matching do…until condition would describe the **valid** data: `until choice >= 1 AND choice <= 4`."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Roll until you get a six – do…until in Python",
      "code": "import random\n\n# In Exam Reference Language this would be:\n# rolls = 0\n# do\n#     roll = random(1, 6)\n#     rolls = rolls + 1\n#     print(\"Rolled \" + str(roll))\n# until roll == 6\n\nrolls = 0\nwhile True:\n    roll = random.randint(1, 6)\n    rolls = rolls + 1\n    print(\"Rolled\", roll)\n    if roll == 6:\n        break\nprint(\"It took\", rolls, \"rolls to get a six\")"
    },
    {
      "id": "t4",
      "type": "text",
      "body": "## break\n`break` jumps straight out of the loop it is in. It is often paired with `while True:`, a loop that would otherwise run forever:\n\n```\nwhile True:\n    word = input(\"Word (or quit): \")\n    if word == \"quit\":\n        break\n    print(word.upper())\nprint(\"Bye\")\n```\n\nThis is the neatest way to get do…until behaviour in Python: the body runs at least once and the check happens after the input. OCR Exam Reference Language has no `break`, so in written exam answers stop your loops with their condition – often using a Boolean flag such as `found = False` with `while not found`.\n\n## Avoiding infinite loops\nAn **infinite loop** never stops, so your program never finishes. Typical causes:\n\n- **No update** – nothing inside the loop changes the condition.\n- **The update goes the wrong way** – `while n > 0:` with `n = n + 1`.\n- **The condition jumps past its target** – starting at 0, `while n != 10:` with `n = n + 3` visits 9 then 12 and never equals 10. Writing `while n < 10:` is safer.\n- **The sentinel can never be typed** – e.g. checking for `\"Quit\"` when the user types `quit`.\n\nExam tip: before you finish any while loop, ask yourself *\"which line makes this condition become False?\"* If you can't point to one, the loop is infinite."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "The computer plays the guessing game – run it a few times",
      "code": "import random\n\n# The computer picks a secret number, then plays against itself by\n# always guessing halfway between the lowest and highest possible values.\nsecret = random.randint(1, 100)\nlow = 1\nhigh = 100\nguesses = 0\nguess = 0\nwhile guess != secret:\n    guess = (low + high) // 2\n    guesses = guesses + 1\n    if guess < secret:\n        print(guess, \"is too low\")\n        low = guess + 1\n    elif guess > secret:\n        print(guess, \"is too high\")\n        high = guess - 1\nprint(\"Got it!\", secret, \"in\", guesses, \"guesses\")"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Bouncing ball",
      "prompt": "A ball is dropped from a height in cm. After each bounce it reaches **half** its previous height, rounded down (use `//`). It keeps bouncing as long as the new height is **at least 1 cm**.\n\nAsk for the starting height (a whole number). Print the height reached after each bounce, one per line, then `Bounces: N`.\n\nFor example, a starting height of `20` prints:\n```\n10\n5\n2\n1\nBounces: 4\n```\nA starting height of `1` prints just `Bounces: 0`.",
      "starter": "height = int(input(\"Drop height (cm): \"))\nbounces = 0\n",
      "solution": "height = int(input(\"Drop height (cm): \"))\nbounces = 0\nwhile height // 2 >= 1:\n    height = height // 2\n    bounces = bounces + 1\n    print(height)\nprint(\"Bounces: \" + str(bounces))",
      "hint": "Loop while height // 2 >= 1. Inside the loop, halve the height, add 1 to bounces and print the new height.",
      "tests": [
        {
          "input": "20",
          "expected": "10\n5\n2\n1\nBounces: 4"
        },
        {
          "input": "100",
          "expected": "50\n25\n12\n6\n3\n1\nBounces: 6"
        },
        {
          "input": "1",
          "expected": "Bounces: 0"
        },
        {
          "input": "3",
          "expected": "1\nBounces: 1"
        },
        {
          "input": "0",
          "expected": "Bounces: 0"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Sentinel: average score",
      "prompt": "Keep asking for test scores until the user types `-1`. That's the sentinel – it is **not** a score (but `0` is a real score). Then print the count, the total and the average rounded to 1 decimal place, like this:\n```\nCount: 3\nTotal: 45\nAverage: 15.0\n```\nIf no scores were entered, print `No scores entered` instead.\n\nUse `round(total / count, 1)` for the average.",
      "starter": "total = 0\ncount = 0\nscore = int(input(\"Score (-1 to stop): \"))\n",
      "solution": "total = 0\ncount = 0\nscore = int(input(\"Score (-1 to stop): \"))\nwhile score != -1:\n    total = total + score\n    count = count + 1\n    score = int(input(\"Score (-1 to stop): \"))\nif count > 0:\n    print(\"Count: \" + str(count))\n    print(\"Total: \" + str(total))\n    print(\"Average: \" + str(round(total / count, 1)))\nelse:\n    print(\"No scores entered\")",
      "hint": "Read the next score as the last line inside the loop, so the -1 is checked before it can be added. Only work out the average if count > 0.",
      "tests": [
        {
          "input": "10\n20\n15\n-1",
          "expected": "Count: 3\nTotal: 45\nAverage: 15.0"
        },
        {
          "input": "-1",
          "expected": "No scores entered"
        },
        {
          "input": "7\n-1",
          "expected": "Count: 1\nTotal: 7\nAverage: 7.0"
        },
        {
          "input": "1\n2\n2\n-1",
          "expected": "Count: 3\nTotal: 5\nAverage: 1.7"
        },
        {
          "input": "0\n0\n-1",
          "expected": "Count: 2\nTotal: 0\nAverage: 0.0"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "From do…until to Python: PIN check",
      "prompt": "Here is a design in Exam Reference Language for a loop that asks for a PIN until it is 4 characters long:\n```\nattempts = 0\ndo\n    pin = input(\"Enter PIN\")\n    attempts = attempts + 1\nuntil pin.length == 4\n```\nWrite it in Python with one extra rule: every character must be a digit. `pin.isdigit()` is `True` only if the string isn't empty and every character is a digit.\n\nEach time the PIN is invalid, print `PIN must be 4 digits`. When it is valid, print `PIN accepted (attempt N)`. Keep the PIN as a **string** – `0042` is a valid PIN.\n\nFor example, the inputs `12a4` then `2580` print:\n```\nPIN must be 4 digits\nPIN accepted (attempt 2)\n```",
      "starter": "attempts = 0\n",
      "solution": "attempts = 0\nwhile True:\n    pin = input(\"Enter PIN: \")\n    attempts = attempts + 1\n    if len(pin) == 4 and pin.isdigit():\n        break\n    print(\"PIN must be 4 digits\")\nprint(\"PIN accepted (attempt \" + str(attempts) + \")\")",
      "hint": "do…until always runs at least once, so use while True: and break out when len(pin) == 4 and pin.isdigit(). (Or read the PIN once before a while loop whose condition is the opposite: len(pin) != 4 or not pin.isdigit().)",
      "tests": [
        {
          "input": "2580",
          "expected": "PIN accepted (attempt 1)"
        },
        {
          "input": "12a4\n2580",
          "expected": "PIN must be 4 digits\nPIN accepted (attempt 2)"
        },
        {
          "input": "123\n12345\nabcd\n0042",
          "expected": "PIN must be 4 digits\nPIN must be 4 digits\nPIN must be 4 digits\nPIN accepted (attempt 4)"
        },
        {
          "input": "\n9999",
          "expected": "PIN must be 4 digits\nPIN accepted (attempt 2)"
        },
        {
          "input": "12 4\n1234",
          "expected": "PIN must be 4 digits\nPIN accepted (attempt 2)"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Guessing game – five tries",
      "prompt": "A two-player guessing game. Player 1 types the secret number, then player 2 has **at most 5 guesses**.\n\nAfter each wrong guess print `Too low` or `Too high`. If a guess is right, print `Correct! Guesses: N` and stop asking. If all 5 guesses are wrong, print `Out of guesses! The number was N`.\n\nFor example, secret `50` followed by the guesses `25`, `75`, `50` prints:\n```\nToo low\nToo high\nCorrect! Guesses: 3\n```\nDon't ask for a sixth guess – the tests only type five!",
      "starter": "secret = int(input(\"Player 1, secret number: \"))\nguesses = 0\n",
      "solution": "secret = int(input(\"Player 1, secret number: \"))\nguesses = 0\nfound = False\nwhile guesses < 5 and not found:\n    guess = int(input(\"Guess: \"))\n    guesses = guesses + 1\n    if guess == secret:\n        found = True\n    elif guess < secret:\n        print(\"Too low\")\n    else:\n        print(\"Too high\")\nif found:\n    print(\"Correct! Guesses: \" + str(guesses))\nelse:\n    print(\"Out of guesses! The number was \" + str(secret))",
      "hint": "Use a Boolean flag found = False and loop while guesses < 5 and not found. Set found = True when the guess is right, then decide what to print after the loop.",
      "tests": [
        {
          "input": "50\n25\n75\n50",
          "expected": "Too low\nToo high\nCorrect! Guesses: 3"
        },
        {
          "input": "7\n7",
          "expected": "Correct! Guesses: 1"
        },
        {
          "input": "42\n1\n2\n3\n4\n42",
          "expected": "Too low\nToo low\nToo low\nToo low\nCorrect! Guesses: 5"
        },
        {
          "input": "42\n50\n40\n45\n41\n43",
          "expected": "Too high\nToo low\nToo high\nToo low\nToo high\nOut of guesses! The number was 42"
        },
        {
          "input": "100\n99\n100",
          "expected": "Too low\nCorrect! Guesses: 2"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Hailstone numbers",
      "prompt": "The **hailstone sequence** starts with any positive whole number. Then, over and over:\n- if the number is even, halve it\n- if it is odd, multiply it by 3 and add 1\n\nIt always seems to reach 1 in the end – but nobody has ever proved it, and you can't tell in advance how many steps it will take. A job for `while`!\n\nAsk for a starting number. Print each new number on its own line until the sequence reaches 1, then print `Steps: N`.\n\nFor example, `6` prints:\n```\n3\n10\n5\n16\n8\n4\n2\n1\nSteps: 8\n```\nIf the starting number is `1`, just print `Steps: 0`.",
      "starter": "n = int(input(\"Start: \"))\nsteps = 0\n",
      "solution": "n = int(input(\"Start: \"))\nsteps = 0\nwhile n != 1:\n    if n % 2 == 0:\n        n = n // 2\n    else:\n        n = n * 3 + 1\n    print(n)\n    steps = steps + 1\nprint(\"Steps: \" + str(steps))",
      "hint": "Loop while n != 1. Test for even with n % 2 == 0, and halve with n // 2 (not n / 2, which would give 3.0 instead of 3).",
      "tests": [
        {
          "input": "6",
          "expected": "3\n10\n5\n16\n8\n4\n2\n1\nSteps: 8"
        },
        {
          "input": "1",
          "expected": "Steps: 0"
        },
        {
          "input": "2",
          "expected": "1\nSteps: 1"
        },
        {
          "input": "7",
          "expected": "22\n11\n34\n17\n52\n26\n13\n40\n20\n10\n5\n16\n8\n4\n2\n1\nSteps: 16"
        },
        {
          "input": "16",
          "expected": "8\n4\n2\n1\nSteps: 4"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Temperature log",
      "prompt": "Keep asking for temperatures (whole numbers, which may be negative) until the user types `stop`. Then print the highest, the lowest and how many were below zero:\n```\nHighest: 12\nLowest: -3\nBelow zero: 1\n```\nIf `stop` is the very first thing typed, print `No data`.\n\nThe sentinel is a word, so read each entry as a **string**, check it isn't `stop`, and only then cast it with `int()`. Think carefully about how you start `highest` and `lowest` – what if every temperature is below zero?",
      "starter": "entry = input(\"Temperature (or stop): \")\n",
      "solution": "count = 0\nbelow_zero = 0\nhighest = 0\nlowest = 0\nentry = input(\"Temperature (or stop): \")\nwhile entry != \"stop\":\n    temp = int(entry)\n    if count == 0:\n        highest = temp\n        lowest = temp\n    if temp > highest:\n        highest = temp\n    if temp < lowest:\n        lowest = temp\n    if temp < 0:\n        below_zero = below_zero + 1\n    count = count + 1\n    entry = input(\"Temperature (or stop): \")\nif count == 0:\n    print(\"No data\")\nelse:\n    print(\"Highest: \" + str(highest))\n    print(\"Lowest: \" + str(lowest))\n    print(\"Below zero: \" + str(below_zero))",
      "hint": "Starting highest at 0 gives the wrong answer if every temperature is negative. Use the first temperature to set both highest and lowest (a count of 0 tells you it's the first), then compare each new temperature with them.",
      "tests": [
        {
          "input": "5\n-3\n12\n0\nstop",
          "expected": "Highest: 12\nLowest: -3\nBelow zero: 1"
        },
        {
          "input": "stop",
          "expected": "No data"
        },
        {
          "input": "-1\n-4\nstop",
          "expected": "Highest: -1\nLowest: -4\nBelow zero: 2"
        },
        {
          "input": "7\nstop",
          "expected": "Highest: 7\nLowest: 7\nBelow zero: 0"
        },
        {
          "input": "3\n3\n3\nstop",
          "expected": "Highest: 3\nLowest: 3\nBelow zero: 0"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "x starts at 10. How many times does the body of `while x < 10:` run?",
      "options": [
        "0",
        "1",
        "10",
        "It never stops"
      ],
      "answer": 0,
      "explanation": "A while loop checks its condition before the first pass. 10 < 10 is False, so the body is skipped completely. A do…until loop would have run once, because it checks at the end."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Which statement about a `do … until` loop in OCR Exam Reference Language is true?",
      "options": [
        "The body always runs at least once",
        "It keeps repeating while its condition is True",
        "The condition is checked before the first pass",
        "Python has a do…until loop as well"
      ],
      "answer": 0,
      "explanation": "The condition is checked at the end of each pass, so the body runs at least once, and the loop stops as soon as the condition becomes True. Python has no do…until – use while True with break, or flip the condition."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "n starts at 0. Why does `while n != 10:` with `n = n + 3` inside it never stop?",
      "options": [
        "n goes 0, 3, 6, 9, 12 … and is never exactly 10",
        "n never changes",
        "!= can't be used in a while condition",
        "It does stop – when n reaches 12"
      ],
      "answer": 0,
      "explanation": "The loop only stops when n equals 10 exactly, but n jumps from 9 to 12. while n < 10 would stop safely."
    }
  ]
}, {
  "slug": "ciphers",
  "title": "Characters, ASCII and ciphers",
  "spec": "1.2 / 2.2",
  "emoji": "🔐",
  "summary": "Turn characters into ASCII codes and back with ord() and chr(), then build a Caesar cipher with wrap-around and crack it using letter frequencies.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Characters are stored as numbers\nA computer can only store binary, so every character – letters, digits, punctuation, even the space – is stored as a number called its **character code**. A **character set** is the complete list of characters a computer can use, together with the binary code for each one.\n\n### ASCII\n**ASCII** uses **7 bits** per character, so it can represent 2^7 = **128** different characters (codes 0 to 127): enough for English letters, digits, punctuation and some control codes. *Extended ASCII* uses 8 bits, giving 256 characters.\n\nThe codes are in order, which is very useful in programs:\n\n```\nCharacter    Code       Character    Code\n\"A\"          65         \"a\"          97\n\"B\"          66         \"b\"          98\n...                     ...\n\"Z\"          90         \"z\"          122\n\"0\"          48         \" \" (space)  32\n```\n\n- Capital letters are 65 to 90; lower-case letters are 97 to 122; the digits \"0\" to \"9\" are 48 to 57.\n- Each lower-case letter is exactly **32 more** than its capital: \"a\" is 97 and \"A\" is 65.\n- Strings are compared using these codes, so `\"B\" < \"C\"` is true – and so is `\"Zebra\" < \"apple\"`, because every capital comes before every lower-case letter.\n\n### Unicode\n**Unicode** uses more bits per character (up to 32), so it can represent over a million different characters: every alphabet, Chinese characters, maths symbols and emoji. The first 128 Unicode codes are the same as ASCII, so English text has the same codes in both.\n\nThe trade-off: **more bits per character means each character takes up more storage**, so the same text can make a bigger file. The size of a text file is **bits per character × number of characters**: a 500-character message takes 500 × 7 = 3,500 bits in ASCII, but 500 × 16 = 8,000 bits (1,000 bytes) with 16 bits per character.\n\n**Exam tip:** the number of characters a character set can represent is 2 to the power of the number of bits: 7 bits give 128, 8 bits give 256 and 16 bits give 65,536."
    },
    {
      "id": "q1",
      "type": "question",
      "question": "ASCII uses 7 bits for each character. How many different characters can it represent?",
      "options": [
        "7",
        "127",
        "128",
        "256"
      ],
      "answer": 2,
      "explanation": "7 bits give 2^7 = 128 different binary patterns, codes 0 to 127. 127 is the highest code, not the number of codes, and 256 is for 8 bits (extended ASCII)."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## ord() and chr()\nPython has two functions for converting between characters and codes. In OCR Exam Reference Language they are called **ASC()** and **CHR()**:\n\n```\nprint(ord(\"A\"))           # 65     ERL: ASC(\"A\")\nprint(chr(97))            # a      ERL: CHR(97)\nprint(chr(ord(\"C\") + 1))  # D      the next letter\nprint(chr(ord(\"h\") - 32)) # H      lower case to upper case\n```\n\n`ord()` turns a character into a **number** and `chr()` turns a number back into a **character**. You can't do maths on a character directly – `\"A\" + 1` is an error – so convert it with `ord()` first.\n\n### Letters as positions\nFor alphabet puzzles it helps to turn a capital letter into its **position**, from 0 to 25:\n\n```\nposition = ord(letter) - 65     # \"A\" gives 0, \"B\" gives 1 ... \"Z\" gives 25\nletter = chr(position + 65)     # and back again\n```\n\n## Slicing and concatenation\n- `word[0]` is the first character and `word[-1]` is the last.\n- `word[2:5]` is a **slice**: from index 2 up to, but not including, index 5. In ERL that's `word.substring(2, 3)` – start at 2, take 3 characters.\n- `word[:3]` is the first 3 characters (ERL `word.left(3)`) and `word[-2:]` is the last 2 (ERL `word.right(2)`).\n- `+` **concatenates** (joins) strings. To build a new string, start with an empty string `\"\"` and add to it in a loop:\n\n```\nresult = \"\"\nfor ch in \"cat\":\n    result = result + chr(ord(ch) - 32)\nprint(result)     # CAT\n```"
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Exploring character codes",
      "code": "word = \"Hi!\"\nfor ch in word:\n    code = ord(ch)\n    print(ch, code, format(code, \"08b\"))   # character, denary code, 8-bit binary\n\nprint(chr(72) + chr(105))       # codes back into text: Hi\nprint(ord(\"a\") - ord(\"A\"))      # 32 - the gap between the cases\n\nalphabet = \"\"\nfor code in range(65, 91):      # 65 to 90\n    alphabet = alphabet + chr(code)\nprint(alphabet)\nprint(alphabet[0:5], alphabet[-3:], len(alphabet))"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "What kind of character?",
      "prompt": "Ask for a single character. Print its ASCII code, then use the **code** (not `isupper()` or `islower()`) to print what kind of character it is:\n\n- `Upper case` for codes 65 to 90\n- `Lower case` for codes 97 to 122\n- `Digit` for codes 48 to 57\n- `Other` for anything else\n\nFor example, `G` gives:\n\n```\n71\nUpper case\n```",
      "starter": "ch = input(\"Character: \")\ncode = ord(ch)\n",
      "solution": "ch = input(\"Character: \")\ncode = ord(ch)\nprint(code)\nif code >= 65 and code <= 90:\n    print(\"Upper case\")\nelif code >= 97 and code <= 122:\n    print(\"Lower case\")\nelif code >= 48 and code <= 57:\n    print(\"Digit\")\nelse:\n    print(\"Other\")",
      "hint": "Use `if code >= 65 and code <= 90:` and then `elif` for the other ranges. The tests include the boundaries A (65) and z (122), and the characters just outside them: @ (64) and [ (91).",
      "tests": [
        {
          "input": "G",
          "expected": "71\nUpper case"
        },
        {
          "input": "A",
          "expected": "65\nUpper case"
        },
        {
          "input": "z",
          "expected": "122\nLower case"
        },
        {
          "input": "7",
          "expected": "55\nDigit"
        },
        {
          "input": "[",
          "expected": "91\nOther"
        },
        {
          "input": "@",
          "expected": "64\nOther"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Capitals without upper()",
      "prompt": "Convert some text to capitals **without** using `.upper()`.\n\nGo through the text one character at a time. If it's a lower-case letter (code 97 to 122), take 32 off its code and add the new character to the result. Otherwise, add the character unchanged. Print the result.\n\nFor example, `Hello, World 2!` becomes `HELLO, WORLD 2!`",
      "starter": "text = input(\"Text: \")\nresult = \"\"\n",
      "solution": "text = input(\"Text: \")\nresult = \"\"\nfor ch in text:\n    code = ord(ch)\n    if code >= 97 and code <= 122:\n        result = result + chr(code - 32)\n    else:\n        result = result + ch\nprint(result)",
      "hint": "Inside `for ch in text:` work out `code = ord(ch)`. For a lower-case letter add `chr(code - 32)` to `result`; otherwise add `ch` itself. Print `result` after the loop, not inside it.",
      "tests": [
        {
          "input": "hello",
          "expected": "HELLO"
        },
        {
          "input": "Hello, World 2!",
          "expected": "HELLO, WORLD 2!"
        },
        {
          "input": "ABC",
          "expected": "ABC"
        },
        {
          "input": "python3",
          "expected": "PYTHON3"
        },
        {
          "input": "`az{",
          "expected": "`AZ{"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## The Caesar cipher\nA **Caesar cipher** encrypts a message by shifting every letter the same number of places along the alphabet. The number of places is the **key**. With a key of 3:\n\n```\nPlain:   A B C D E F ... W X Y Z\nCipher:  D E F G H I ... Z A B C\n```\n\nSo `HELLO` becomes `KHOOR`. Notice the **wrap-around**: after Z we go back to A. MOD does this for us, because it keeps the position in the range 0 to 25:\n\n```\nnew_position = (position + key) % 26\n```\n\n### Worked example: encrypting XYZ with key 3\n```\nletter  ord(letter)  position  position + 3  % 26  chr(answer + 65)\nX       88           23        26            0     A\nY       89           24        27            1     B\nZ       90           25        28            2     C\n```\n\n### Decrypting\nTo decrypt, shift the other way: `(position - key) % 26`. In Python, `%` gives an answer from 0 to 25 even when `position - key` is negative – `(0 - 3) % 26` is 23, so A goes back to X. Some languages give a negative answer instead, so in exam answers it's safest to write `(position - key + 26) MOD 26`.\n\n### In Exam Reference Language\n```\nfunction encrypt(message, key)\n    result = \"\"\n    for i = 0 to message.length - 1\n        letter = message.substring(i, 1)\n        if letter >= \"A\" AND letter <= \"Z\" then\n            position = ASC(letter) - 65\n            position = (position + key) MOD 26\n            result = result + CHR(position + 65)\n        else\n            result = result + letter\n        endif\n    next i\n    return result\nendfunction\n```\n\nAnything that isn't a capital letter (spaces, digits, punctuation) is copied across unchanged. `letter >= \"A\" AND letter <= \"Z\"` works because characters are compared by their codes."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Cipher alphabet and wrap-around",
      "code": "ALPHABET = \"ABCDEFGHIJKLMNOPQRSTUVWXYZ\"\nkey = 3\n\n# Slicing + concatenation builds the whole cipher alphabet\nshifted = ALPHABET[key:] + ALPHABET[:key]\nprint(\"Plain: \", ALPHABET)\nprint(\"Cipher:\", shifted)\n\n# Shifting one letter with ord, MOD and chr\nletter = \"Y\"\nposition = ord(letter) - 65\nnew_position = (position + key) % 26\nprint(letter, \"is position\", position, \"->\", new_position, \"which is\", chr(new_position + 65))\n\n# Going backwards: Python's % never gives a negative answer here\nprint((0 - key) % 26, \"is\", chr((0 - key) % 26 + 65))"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Shift one letter",
      "prompt": "Ask for a capital letter, then a key (a whole number from 0 to 25). Print the letter shifted forward by the key, **wrapping round** from Z back to A.\n\nFollow the worked example: find the position with `ord(letter) - 65`, add the key, take MOD 26 with `%`, then add 65 and convert back with `chr()`.\n\nFor example, `X` with key `3` prints `A`.",
      "starter": "letter = input(\"Letter: \")\nkey = int(input(\"Key: \"))\n",
      "solution": "letter = input(\"Letter: \")\nkey = int(input(\"Key: \"))\nposition = ord(letter) - 65\nposition = (position + key) % 26\nprint(chr(position + 65))",
      "hint": "`(position + key) % 26` keeps the answer between 0 and 25, which is what makes it wrap round. Don't forget to add 65 back on before using `chr()`.",
      "tests": [
        {
          "input": "A\n3",
          "expected": "D"
        },
        {
          "input": "X\n3",
          "expected": "A"
        },
        {
          "input": "Z\n1",
          "expected": "A"
        },
        {
          "input": "M\n0",
          "expected": "M"
        },
        {
          "input": "B\n25",
          "expected": "A"
        },
        {
          "input": "Y\n13",
          "expected": "L"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Caesar encrypt",
      "prompt": "Ask for a message, then a key. Encrypt the message with a Caesar cipher and print it.\n\n- Convert the message to capitals first with `.upper()`.\n- Shift each letter A to Z forward by the key, wrapping round from Z to A.\n- Copy anything that isn't a letter (spaces, digits, punctuation) across unchanged.\n\nFor example, `Attack at dawn!` with key `13` prints `NGGNPX NG QNJA!`",
      "starter": "message = input(\"Message: \")\nkey = int(input(\"Key: \"))\nresult = \"\"\n",
      "solution": "message = input(\"Message: \")\nkey = int(input(\"Key: \"))\nresult = \"\"\nfor letter in message.upper():\n    if letter >= \"A\" and letter <= \"Z\":\n        position = (ord(letter) - 65 + key) % 26\n        result = result + chr(position + 65)\n    else:\n        result = result + letter\nprint(result)",
      "hint": "Loop through `message.upper()`. Use `if letter >= \"A\" and letter <= \"Z\":` to spot letters, then shift them exactly as in the last task. Everything else goes into `result` unchanged.",
      "tests": [
        {
          "input": "HELLO\n3",
          "expected": "KHOOR"
        },
        {
          "input": "Attack at dawn!\n13",
          "expected": "NGGNPX NG QNJA!"
        },
        {
          "input": "xyz\n3",
          "expected": "ABC"
        },
        {
          "input": "Room 101\n1",
          "expected": "SPPN 101"
        },
        {
          "input": "Same\n0",
          "expected": "SAME"
        },
        {
          "input": "Full circle\n26",
          "expected": "FULL CIRCLE"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Encrypt or decrypt",
      "prompt": "Finish the function `caesar(message, key)` so it **returns** the message with every capital letter shifted forward by `key` (anything else unchanged). Then use it for both jobs.\n\nThe starter asks for `E` (encrypt) or `D` (decrypt), then a message (changed to capitals), then a key.\n\n- For `E`, print `caesar(message, key)`.\n- For `D`, shift **back** instead – decrypting is just shifting by `-key`, so print `caesar(message, -key)`.\n- For anything else, print `Unknown option`.\n\nFor example, `D`, `KHOOR` and `3` prints `HELLO`. Python's `%` copes with the negative numbers: `(0 - 3) % 26` is `23`.",
      "starter": "def caesar(message, key):\n    result = \"\"\n    # Shift every capital letter in message by key\n\n    return result\n\n\nchoice = input(\"E or D? \")\nmessage = input(\"Message: \").upper()\nkey = int(input(\"Key: \"))\n",
      "solution": "def caesar(message, key):\n    result = \"\"\n    for letter in message:\n        if letter >= \"A\" and letter <= \"Z\":\n            position = (ord(letter) - 65 + key) % 26\n            result = result + chr(position + 65)\n        else:\n            result = result + letter\n    return result\n\n\nchoice = input(\"E or D? \")\nmessage = input(\"Message: \").upper()\nkey = int(input(\"Key: \"))\n\nif choice == \"E\":\n    print(caesar(message, key))\nelif choice == \"D\":\n    print(caesar(message, -key))\nelse:\n    print(\"Unknown option\")",
      "hint": "The loop inside `caesar` is the same as your encrypt program, but it adds to `result` and the function ends with `return result`. One function does both jobs: a negative key shifts the letters backwards.",
      "tests": [
        {
          "input": "D\nKHOOR\n3",
          "expected": "HELLO"
        },
        {
          "input": "E\nhello\n3",
          "expected": "KHOOR"
        },
        {
          "input": "D\nABC\n3",
          "expected": "XYZ"
        },
        {
          "input": "D\nNGGNPX NG QNJA!\n13",
          "expected": "ATTACK AT DAWN!"
        },
        {
          "input": "E\nZoo 24/7\n25",
          "expected": "YNN 24/7"
        },
        {
          "input": "X\nhi\n1",
          "expected": "Unknown option"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "ord(\"Y\") is 89. A Caesar cipher with wrap-around and a key of 4 encrypts \"Y\". What does it become?",
      "options": [
        "\"]\"",
        "\"C\"",
        "\"B\"",
        "\"U\""
      ],
      "answer": 1,
      "explanation": "Y is position 24 (89 - 65). 24 + 4 = 28, and 28 MOD 26 = 2, which is \"C\". Forgetting the wrap-around gives chr(93), which is \"]\". \"U\" is what you get by shifting back 4."
    },
    {
      "id": "t4",
      "type": "text",
      "body": "## Cracking a Caesar cipher\nA Caesar cipher only has 25 useful keys, so a computer can simply try them all – a **brute force** attack. Another way is **frequency analysis**:\n\n- E is the most common letter in English text.\n- So in a long enough ciphertext, the most common letter is probably E in disguise.\n- If the most common letter is H, the key is probably 3, because H is 3 places after E.\n\n### Counting letters with a list\nUse a list of 26 counts, one for each letter, and use the letter's position as the index:\n\n```\ncounts = [0] * 26              # a list of 26 zeros\nfor ch in text.upper():\n    if ch >= \"A\" and ch <= \"Z\":\n        index = ord(ch) - 65\n        counts[index] = counts[index] + 1\n\nprint(counts[0])               # how many As\nprint(counts[4])               # how many Es\n```\n\n`chr(index + 65)` turns an index back into its letter when you print the results.\n\n### Why we don't use Caesar for real\nReal encryption, like the kind protecting your online banking, uses keys that are 128 bits or longer. That gives 2^128 possible keys, far too many to try one by one. The Caesar cipher is far too easy to crack to protect real data – but it's brilliant practice with loops, strings, ASCII codes and MOD."
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Frequency analysis",
      "prompt": "Ask for some ciphertext. Count how often each letter appears, ignoring case and skipping anything that isn't a letter. Use a list of 26 counts where `counts[0]` is for A, `counts[1]` is for B, and so on.\n\nThen print:\n\n1. every letter that appears at least once with its count, in alphabetical order, like `H: 3`\n2. `Most common:` and the most common letter – if there's a tie, the one that comes first in the alphabet\n3. `Likely key:` and the probable key, assuming the most common letter was E before encryption. E is position 4, so the key is `(position of most common letter - 4) % 26`\n\nIf there are no letters at all, print only `No letters`.\n\nFor `Phhw ph!` the output is:\n\n```\nH: 3\nP: 2\nW: 1\nMost common: H\nLikely key: 3\n```",
      "starter": "text = input(\"Ciphertext: \")\ncounts = [0] * 26\n",
      "solution": "text = input(\"Ciphertext: \")\ncounts = [0] * 26\nfor ch in text.upper():\n    if ch >= \"A\" and ch <= \"Z\":\n        index = ord(ch) - 65\n        counts[index] = counts[index] + 1\n\nif sum(counts) == 0:\n    print(\"No letters\")\nelse:\n    best = 0\n    for i in range(26):\n        if counts[i] > 0:\n            print(chr(i + 65) + \": \" + str(counts[i]))\n        if counts[i] > counts[best]:\n            best = i\n    print(\"Most common: \" + chr(best + 65))\n    print(\"Likely key: \" + str((best - 4) % 26))",
      "hint": "Count first (see the code in the section above). Then loop `for i in range(26):` – print `chr(i + 65)` and `counts[i]` when the count isn't 0, and keep track of the index of the biggest count. Only swap when a count is **greater than** the best so far, so ties go to the earlier letter. `sum(counts)` is 0 when there are no letters.",
      "tests": [
        {
          "input": "Phhw ph!",
          "expected": "H: 3\nP: 2\nW: 1\nMost common: H\nLikely key: 3"
        },
        {
          "input": "JQJAJS JQJUMFSYX SJAJW XQJJU",
          "expected": "A: 2\nF: 1\nJ: 9\nM: 1\nQ: 3\nS: 3\nU: 2\nW: 1\nX: 2\nY: 1\nMost common: J\nLikely key: 5"
        },
        {
          "input": "12345 !?",
          "expected": "No letters"
        },
        {
          "input": "aAbB",
          "expected": "A: 2\nB: 2\nMost common: A\nLikely key: 22"
        },
        {
          "input": "E",
          "expected": "E: 1\nMost common: E\nLikely key: 0"
        },
        {
          "input": "zzz y",
          "expected": "Y: 1\nZ: 3\nMost common: Z\nLikely key: 21"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Why do modern computers use Unicode rather than ASCII?",
      "options": [
        "Unicode uses fewer bits per character, so text files are smaller",
        "ASCII cannot store digits, only letters",
        "Unicode uses more bits per character, so it can represent characters from every language, plus symbols and emoji",
        "Unicode text is automatically encrypted"
      ],
      "answer": 2,
      "explanation": "ASCII's 7 bits only allow 128 characters – fine for English, but not for other alphabets or emoji. Unicode uses more bits per character, so it can represent far more characters, but the same text can take up more storage."
    }
  ]
}, {
  "slug": "nested-loops-2d",
  "title": "Nested loops and 2D lists",
  "spec": "2.2",
  "emoji": "🧮",
  "summary": "Put a loop inside a loop to print patterns and work with 2D lists: building grids, row and column totals, searching, seating plans and a noughts-and-crosses winner checker.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Loops inside loops\nA **nested loop** is a loop inside another loop. The **inner loop runs all the way through for every single pass of the outer loop**.\n\n```\nfor i in range(1, 3):\n    for j in range(1, 4):\n        print(i, j)\n```\n\nTrace table:\n\n```\ni | j | output\n1 | 1 | 1 1\n1 | 2 | 1 2\n1 | 3 | 1 3\n2 | 1 | 2 1\n2 | 2 | 2 2\n2 | 3 | 2 3\n```\n\nThe outer loop runs 2 times and the inner loop runs 3 times on each of those passes, so `print` runs 2 × 3 = 6 times. Notice that j starts again from 1 every time i changes.\n\nIn Exam Reference Language each loop has its own `next`, and the inner loop must be closed first:\n\n```\nfor i = 1 to 2\n    for j = 1 to 3\n        print(i * j)\n    next j\nnext i\n```\n\n## Printing patterns\n`print()` normally moves on to a new line. Add `end=\"\"` to stay on the same line, then use an empty `print()` to finish the row:\n\n```\nfor row in range(3):\n    for col in range(5):\n        print(\"*\", end=\"\")\n    print()\n```\n\nThat prints 3 rows of 5 stars. Think of the **outer loop as the rows** and the **inner loop as the columns**. If the inner loop's range depends on the outer loop variable – for example `range(row + 1)` – each row is a different length, and you can draw triangles."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "A times-table grid from two loops",
      "code": "# Each row is one pass of the outer loop\nfor i in range(1, 6):\n    for j in range(1, 6):\n        print(i * j, end=\"\\t\")    # \\t is a tab, which lines the columns up\n    print()                       # finish the row"
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## 2D lists (2D arrays)\nA **2D list** is a list of lists. It's perfect for anything shaped like a table or a grid: a seating plan, a game board, or the marks of several students in several tests.\n\n```\nmarks = [[12, 15, 9],     # row 0\n         [18, 11, 14],    # row 1\n         [7, 20, 16]]     # row 2\n\nprint(marks[1])           # [18, 11, 14] – a whole row\nprint(marks[1][2])        # 14 – row 1, column 2\nmarks[0][0] = 13          # change one item\n```\n\n- `marks[row][col]` – row first, then column, both counting from 0\n- `len(marks)` is the number of rows; `len(marks[0])` is the number of columns\n\n## 2D arrays in Exam Reference Language\nOCR Exam Reference Language declares a 2D array with its size and uses **one** pair of square brackets with a comma:\n\n```\narray board[3,3]\nboard[0,1] = \"X\"\nprint(board[0,1])\n```\n\nPython's `board[0][1]` is `board[0,1]` in ERL. Exam questions usually show the array as a table – read carefully which index the question uses for the row and which for the column before you write any code.\n\n## Building a grid with loops\nTo make a grid, build each row with an inner loop, then append the finished row to the grid:\n\n```\ngrid = []\nfor r in range(3):\n    row = []\n    for c in range(4):\n        row.append(0)\n    grid.append(row)\nprint(grid)    # [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]\n```\n\nBeware the shortcut `grid = [[0] * 4] * 3`. It looks the same when printed, but all three rows are the **same** list, so changing `grid[0][0]` changes the first item of every row!"
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Exploring a 2D list of marks",
      "code": "names = [\"Ava\", \"Ben\", \"Cara\"]\nmarks = [[12, 15, 9],\n         [18, 11, 14],\n         [7, 20, 16]]\n\nprint(\"Ben's second test:\", marks[1][1])\n\n# Row totals: one total per student\nfor r in range(len(marks)):\n    total = 0\n    for c in range(len(marks[r])):\n        total = total + marks[r][c]\n    print(names[r], \"scored\", total, \"altogether\")\n\n# Column maximums: the top mark in each test\nfor c in range(len(marks[0])):\n    best = marks[0][c]\n    for r in range(len(marks)):\n        if marks[r][c] > best:\n            best = marks[r][c]\n    print(\"Top mark in test\", c + 1, \"was\", best)"
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Traversing a 2D list\nTo visit every item, loop over the row indexes and, inside that, over the column indexes:\n\n```\nfor r in range(len(marks)):\n    for c in range(len(marks[r])):\n        print(marks[r][c])\n```\n\n**Row totals** – set the total back to 0 at the start of each row, *inside* the outer loop:\n\n```\nfor r in range(len(marks)):\n    total = 0\n    for c in range(len(marks[r])):\n        total = total + marks[r][c]\n    print(\"Row\", r, \"total\", total)\n```\n\n**Column totals** – swap the loops round so the **outer** loop goes across the columns:\n\n```\nfor c in range(len(marks[0])):\n    total = 0\n    for r in range(len(marks)):\n        total = total + marks[r][c]\n    print(\"Column\", c, \"total\", total)\n```\n\n**Searching** – check every item, and use a Boolean flag to remember whether you found it:\n\n```\ntarget = 20\nfound = False\nfor r in range(len(marks)):\n    for c in range(len(marks[r])):\n        if marks[r][c] == target:\n            found = True\n            print(\"Found at row\", r, \"column\", c)\nif not found:\n    print(\"Not found\")\n```\n\n## Common mistakes\n- Putting `total = 0` **before** the outer loop, so every row total also includes all the rows before it.\n- Swapping the indexes – `marks[c][r]` instead of `marks[r][c]`. On a grid that isn't square this often causes an `IndexError`.\n- Off-by-one errors: `range(3)` gives 0, 1, 2, so the last row of a 3-row grid is index 2. People count seats and rows from 1, so add 1 when you display a position and subtract 1 when you use one the user typed.\n\nExam tip: if a question asks how many times a line inside nested loops runs, multiply the number of passes of each loop – as long as the inner loop's range doesn't depend on the outer loop variable."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Displaying a seating plan",
      "code": "plan = [[\"Ali\", \"Bea\", \"Cam\"],\n        [\"Dev\", \"\", \"Fay\"],\n        [\"Gus\", \"Hal\", \"\"]]\n\nfor r in range(len(plan)):\n    line = \"Row \" + str(r + 1) + \": \"\n    for c in range(len(plan[r])):\n        if plan[r][c] == \"\":\n            line = line + \"[empty] \"\n        else:\n            line = line + plan[r][c] + \" \"\n    print(line)\n\n# You can also loop straight through the rows and the seats\nempty = 0\nfor row in plan:\n    for seat in row:\n        if seat == \"\":\n            empty = empty + 1\nprint(\"Empty seats:\", empty)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Star triangle",
      "prompt": "Ask for a number of rows and print a right-angled triangle of stars: row 1 has 1 star, row 2 has 2 stars, and so on.\n\nFor example, `4` prints:\n```\n*\n**\n***\n****\n```\nUse a nested loop – the outer loop counts the rows and the inner loop prints one row's stars with `print(\"*\", end=\"\")`. If the number is `0`, print nothing.",
      "starter": "rows = int(input(\"Rows: \"))\n",
      "solution": "rows = int(input(\"Rows: \"))\nfor r in range(1, rows + 1):\n    for s in range(r):\n        print(\"*\", end=\"\")\n    print()",
      "hint": "for r in range(1, rows + 1) counts the rows from 1. The inner loop should run r times: for s in range(r). Remember the empty print() after the inner loop to start a new line.",
      "tests": [
        {
          "input": "4",
          "expected": "*\n**\n***\n****"
        },
        {
          "input": "1",
          "expected": "*"
        },
        {
          "input": "6",
          "expected": "*\n**\n***\n****\n*****\n******"
        },
        {
          "input": "0",
          "expected": ""
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Multiplication grid",
      "prompt": "Ask for a number n and print an n × n multiplication grid: the number in row i, column j is i × j (counting rows and columns from 1). Separate the numbers in each row with single spaces.\n\nFor example, `4` prints:\n```\n1 2 3 4\n2 4 6 8\n3 6 9 12\n4 8 12 16\n```\nA space at the end of each line doesn't matter.",
      "starter": "n = int(input(\"Size: \"))\n",
      "solution": "n = int(input(\"Size: \"))\nfor i in range(1, n + 1):\n    for j in range(1, n + 1):\n        print(i * j, end=\" \")\n    print()",
      "hint": "Use two loops, both from 1 to n. Inside the inner loop, `print(i * j, end=\" \")`. After the inner loop, `print()` ends the row.",
      "tests": [
        {
          "input": "4",
          "expected": "1 2 3 4\n2 4 6 8\n3 6 9 12\n4 8 12 16"
        },
        {
          "input": "1",
          "expected": "1"
        },
        {
          "input": "3",
          "expected": "1 2 3\n2 4 6\n3 6 9"
        },
        {
          "input": "5",
          "expected": "1 2 3 4 5\n2 4 6 8 10\n3 6 9 12 15\n4 8 12 16 20\n5 10 15 20 25"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Row and column totals",
      "prompt": "The starter code reads a grid of whole numbers into a 2D list called `grid`. The first input line is the number of rows; each line after that is one row of numbers separated by spaces. Every row has the same number of columns, but the grid isn't always square.\n\nPrint the total of each row, then the total of each column, then the grand total, numbering rows and columns **from 1**. For example, for the grid\n```\n1 2 3\n4 5 6\n```\nprint:\n```\nRow 1: 6\nRow 2: 15\nColumn 1: 5\nColumn 2: 7\nColumn 3: 9\nTotal: 21\n```",
      "starter": "rows = int(input(\"Rows: \"))\ngrid = []\nfor r in range(rows):\n    row = []\n    # split() breaks \"1 2 3\" into [\"1\", \"2\", \"3\"]\n    for item in input(\"Row: \").split():\n        row.append(int(item))\n    grid.append(row)\n\n# Your code: row totals, then column totals, then the grand total\n",
      "solution": "rows = int(input(\"Rows: \"))\ngrid = []\nfor r in range(rows):\n    row = []\n    # split() breaks \"1 2 3\" into [\"1\", \"2\", \"3\"]\n    for item in input(\"Row: \").split():\n        row.append(int(item))\n    grid.append(row)\n\ngrand = 0\nfor r in range(len(grid)):\n    total = 0\n    for c in range(len(grid[r])):\n        total = total + grid[r][c]\n    print(\"Row \" + str(r + 1) + \": \" + str(total))\n    grand = grand + total\n\nfor c in range(len(grid[0])):\n    total = 0\n    for r in range(len(grid)):\n        total = total + grid[r][c]\n    print(\"Column \" + str(c + 1) + \": \" + str(total))\n\nprint(\"Total: \" + str(grand))",
      "hint": "For row totals, the outer loop goes down the rows and total = 0 goes inside it. For column totals, swap the loops so the outer loop goes across the columns: for c in range(len(grid[0])). Add each row total to a grand total as you go.",
      "tests": [
        {
          "input": "2\n1 2 3\n4 5 6",
          "expected": "Row 1: 6\nRow 2: 15\nColumn 1: 5\nColumn 2: 7\nColumn 3: 9\nTotal: 21"
        },
        {
          "input": "3\n5 1\n2 8\n0 4",
          "expected": "Row 1: 6\nRow 2: 10\nRow 3: 4\nColumn 1: 7\nColumn 2: 13\nTotal: 20"
        },
        {
          "input": "1\n7",
          "expected": "Row 1: 7\nColumn 1: 7\nTotal: 7"
        },
        {
          "input": "2\n-3 3 0 10\n2 -2 5 1",
          "expected": "Row 1: 10\nRow 2: 6\nColumn 1: -1\nColumn 2: 1\nColumn 3: 5\nColumn 4: 11\nTotal: 16"
        },
        {
          "input": "3\n1 1 1\n1 1 1\n1 1 1",
          "expected": "Row 1: 3\nRow 2: 3\nRow 3: 3\nColumn 1: 3\nColumn 2: 3\nColumn 3: 3\nTotal: 9"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Where am I sitting?",
      "prompt": "`plan` is a classroom seating plan, where `plan[row][seat]` is the pupil in that seat. Row 0 is at the front.\n\nAsk for a name and search the plan for it. Print where the pupil sits, with rows and seats numbered **from 1**, like `Row 2, Seat 3`. If the name isn't in the plan, print `Not found`. Names must match exactly, including capital letters.\n\nThere are two pupils called Sam! If a name appears more than once, print only the **first** match, searching row by row from the front, left to right in each row.",
      "starter": "plan = [[\"Amir\", \"Bella\", \"Sam\", \"Dan\"],\n        [\"Ella\", \"Finn\", \"Grace\", \"Hugo\"],\n        [\"Isla\", \"Sam\", \"Jack\", \"Kofi\"]]\nname = input(\"Name: \")\n",
      "solution": "plan = [[\"Amir\", \"Bella\", \"Sam\", \"Dan\"],\n        [\"Ella\", \"Finn\", \"Grace\", \"Hugo\"],\n        [\"Isla\", \"Sam\", \"Jack\", \"Kofi\"]]\nname = input(\"Name: \")\nfound = False\nfor r in range(len(plan)):\n    for s in range(len(plan[r])):\n        if plan[r][s] == name and not found:\n            print(\"Row \" + str(r + 1) + \", Seat \" + str(s + 1))\n            found = True\nif not found:\n    print(\"Not found\")",
      "hint": "Loop through every row and every seat. Use a Boolean flag found = False. When plan[r][s] == name and you haven't found it yet, print the position (add 1 to each index) and set found = True. After the loops, print Not found if found is still False.",
      "tests": [
        {
          "input": "Grace",
          "expected": "Row 2, Seat 3"
        },
        {
          "input": "Amir",
          "expected": "Row 1, Seat 1"
        },
        {
          "input": "Kofi",
          "expected": "Row 3, Seat 4"
        },
        {
          "input": "Sam",
          "expected": "Row 1, Seat 3"
        },
        {
          "input": "Zara",
          "expected": "Not found"
        },
        {
          "input": "sam",
          "expected": "Not found"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Cinema booking",
      "prompt": "A small cinema has **3 rows of 5 seats**. Use nested loops to build a 2D list called `seats` in which every seat starts as `\".\"` (free).\n\nThen take bookings. For each booking, ask for a row number – if it is `0`, stop taking bookings. Otherwise ask for a seat number (rows and seats are numbered from 1) and print:\n- `Invalid seat` if the row isn't 1–3 or the seat isn't 1–5\n- `Already booked` if that seat is taken\n- `Booked` otherwise – and change that seat to `\"X\"`\n\nFinally print the plan, one line per row with no spaces between the seats, and then the number of free seats. For example, booking row 1 seat 1 and row 2 seat 3, then typing `0`, prints:\n```\nBooked\nBooked\nX....\n..X..\n.....\nFree seats: 13\n```",
      "starter": "seats = []\n# Build 3 rows of 5 seats, each \".\" (free), using nested loops\n\n",
      "solution": "seats = []\nfor r in range(3):\n    row = []\n    for s in range(5):\n        row.append(\".\")\n    seats.append(row)\n\nrow_num = int(input(\"Row (0 to finish): \"))\nwhile row_num != 0:\n    seat_num = int(input(\"Seat: \"))\n    if row_num < 1 or row_num > 3 or seat_num < 1 or seat_num > 5:\n        print(\"Invalid seat\")\n    elif seats[row_num - 1][seat_num - 1] == \"X\":\n        print(\"Already booked\")\n    else:\n        seats[row_num - 1][seat_num - 1] = \"X\"\n        print(\"Booked\")\n    row_num = int(input(\"Row (0 to finish): \"))\n\nfree = 0\nfor r in range(3):\n    line = \"\"\n    for s in range(5):\n        line = line + seats[r][s]\n        if seats[r][s] == \".\":\n            free = free + 1\n    print(line)\nprint(\"Free seats: \" + str(free))",
      "hint": "Rows and seats are numbered from 1 but list indexes start at 0, so use seats[row_num - 1][seat_num - 1]. Do the range check first – Python allows negative indexes, so seats[-2] wouldn't cause an error, it would quietly book the wrong seat!",
      "tests": [
        {
          "input": "1\n1\n2\n3\n0",
          "expected": "Booked\nBooked\nX....\n..X..\n.....\nFree seats: 13"
        },
        {
          "input": "1\n1\n1\n1\n0",
          "expected": "Booked\nAlready booked\nX....\n.....\n.....\nFree seats: 14"
        },
        {
          "input": "0",
          "expected": ".....\n.....\n.....\nFree seats: 15"
        },
        {
          "input": "4\n1\n3\n5\n0",
          "expected": "Invalid seat\nBooked\n.....\n.....\n....X\nFree seats: 14"
        },
        {
          "input": "3\n6\n-1\n2\n2\n0\n0",
          "expected": "Invalid seat\nInvalid seat\nInvalid seat\n.....\n.....\n.....\nFree seats: 15"
        },
        {
          "input": "2\n1\n2\n2\n2\n3\n2\n4\n2\n5\n0",
          "expected": "Booked\nBooked\nBooked\nBooked\nBooked\n.....\nXXXXX\n.....\nFree seats: 10"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Noughts and crosses: who won?",
      "prompt": "The starter code reads a noughts-and-crosses board into a 2D list called `board`. There are three input lines of three characters each, using `X`, `O` and `.` for an empty square – for example:\n```\nXO.\nOX.\n..X\n```\nPrint `X wins` or `O wins` if that player has three in a row – across a **row**, down a **column** or along either **diagonal**. If nobody has won, print `Draw` if the board is full, or `No winner yet` if there are still empty squares. (The example above prints `X wins`.)\n\nYou can assume every board comes from a real game, so at most one player has won.",
      "starter": "board = []\nfor r in range(3):\n    line = input(\"Row: \")\n    row = []\n    for ch in line:\n        row.append(ch)\n    board.append(row)\n\n# Your code: check the rows, columns and diagonals for each player\n",
      "solution": "board = []\nfor r in range(3):\n    line = input(\"Row: \")\n    row = []\n    for ch in line:\n        row.append(ch)\n    board.append(row)\n\nwinner = \"\"\nfor player in [\"X\", \"O\"]:\n    for r in range(3):\n        if board[r][0] == player and board[r][1] == player and board[r][2] == player:\n            winner = player\n    for c in range(3):\n        if board[0][c] == player and board[1][c] == player and board[2][c] == player:\n            winner = player\n    if board[0][0] == player and board[1][1] == player and board[2][2] == player:\n        winner = player\n    if board[0][2] == player and board[1][1] == player and board[2][0] == player:\n        winner = player\n\nempty = 0\nfor r in range(3):\n    for c in range(3):\n        if board[r][c] == \".\":\n            empty = empty + 1\n\nif winner != \"\":\n    print(winner + \" wins\")\nelif empty == 0:\n    print(\"Draw\")\nelse:\n    print(\"No winner yet\")",
      "hint": "Check each player in turn with for player in [\"X\", \"O\"]. A row r is a win if board[r][0], board[r][1] and board[r][2] all equal player; for a column, swap the indexes. The diagonals are [0][0], [1][1], [2][2] and [0][2], [1][1], [2][0]. Count the \".\" squares with a nested loop to tell a draw from an unfinished game.",
      "tests": [
        {
          "input": "OO.\nXXX\n...",
          "expected": "X wins"
        },
        {
          "input": "XO.\nXO.\n.OX",
          "expected": "O wins"
        },
        {
          "input": "XOX\nOXO\nOXX",
          "expected": "X wins"
        },
        {
          "input": "..O\n.O.\nOXX",
          "expected": "O wins"
        },
        {
          "input": "XOX\nXOO\nOXX",
          "expected": "Draw"
        },
        {
          "input": "X..\n...\n...",
          "expected": "No winner yet"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "How many times is Hi printed? `for i in range(3):` contains `for j in range(4):`, which contains `print(\"Hi\")`.",
      "options": [
        "12",
        "7",
        "4",
        "3"
      ],
      "answer": 0,
      "explanation": "The inner loop runs 4 times for each of the 3 passes of the outer loop: 3 × 4 = 12. Adding them (7) is a common mistake."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "`grid = [[5, 8, 2], [7, 1, 9]]`. What is `grid[1][0]`?",
      "options": [
        "7",
        "8",
        "5",
        "An IndexError"
      ],
      "answer": 0,
      "explanation": "grid[1] is the second row, [7, 1, 9], and [0] picks its first item: 7. 8 is grid[0][1] – the row and column swapped."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "An OCR Exam Reference Language program declares `array board[3,3]`, with indexes starting at 0. Which line puts \"X\" in the centre square?",
      "options": [
        "board[1,1] = \"X\"",
        "board[2,2] = \"X\"",
        "board[3,3] = \"X\"",
        "board(1,1) = \"X\""
      ],
      "answer": 0,
      "explanation": "Each dimension of size 3 has indexes 0, 1 and 2, so the centre is [1,1]. board[2,2] is the bottom-right corner, board[3,3] is outside the array, and ERL uses square brackets, not round ones."
    }
  ]
}, {
  "slug": "records",
  "title": "Records: storing related data",
  "spec": "2.2",
  "emoji": "📇",
  "summary": "Store related fields together as records using Python dictionaries, then search, update and total a list of records just like a database table.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## What is a record?\nA **record** groups together several pieces of data about **one thing** – one student, one product, one film. Each piece of data is a **field**, and every field has a **name**, a **value** and a **data type**.\n\nA record about one student might hold:\n\n```\nname     \"Amira\"    string\nform     \"10A\"      string\nage      15         integer\nheight   1.62       real\nprefect  False      Boolean\n```\n\nIn an array, every item is normally the **same** data type. The fields in a record can be **different** data types, and they keep everything about one thing together. That is why records are used to store data about real-world things.\n\n## Records in Python: dictionaries\nPython has no special record type, so we use a **dictionary**. Each field name is a *key* (a string, in quotes) and each key is paired with a value:\n\n```\nstudent = {\"name\": \"Amira\", \"form\": \"10A\", \"age\": 15}\n\nprint(student[\"name\"])       # Amira\nstudent[\"age\"] = 16          # change (update) a field\nstudent[\"prefect\"] = True    # add a new field\nprint(student)\n```\n\n- Curly brackets `{ }` make the dictionary. Each field is written `\"key\": value`, with commas between fields.\n- Square brackets with the field name read or change one value: `student[\"form\"]`.\n- `for field in student:` loops through the field **names**, in the order they were added, so `student[field]` is each value in turn.\n\n## Common mistakes\n- Forgetting the quotes: `student[name]` looks for a *variable* called name. You need `student[\"name\"]`.\n- Field names must match exactly, including capital letters. `student[\"Name\"]` is a different field from `student[\"name\"]`, and asking for a field that doesn't exist crashes with a **KeyError**.\n- `input()` always gives a string. Cast numbers before you store them: `\"age\": int(input(\"Age: \"))`."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "One record – read, update, add and loop",
      "code": "book = {\"title\": \"Holes\", \"author\": \"Louis Sachar\", \"year\": 1998, \"pages\": 272}\n\nprint(book[\"title\"], \"by\", book[\"author\"])\nprint(\"Written in\", book[\"year\"], \"with\", book[\"pages\"], \"pages\")\n\nbook[\"pages\"] = 280          # update a field\nbook[\"on_loan\"] = False      # add a new field\n\nfor field in book:\n    print(field, \"=\", book[field])"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Create a record",
      "prompt": "Ask the user for a pet's **name**, **species** and **age**, in that order (the starter does this for you). Store them in a dictionary called `pet` with the fields `\"name\"`, `\"species\"` and `\"age\"`.\n\nThen **loop through the record** and print each field name and its value on its own line, in the format `field: value`. Finally, print `Next birthday:` followed by the age the pet will be on its next birthday.\n\nFor Biscuit the dog, aged 4:\n\n```\nname: Biscuit\nspecies: dog\nage: 4\nNext birthday: 5\n```",
      "starter": "name = input(\"Name: \")\nspecies = input(\"Species: \")\nage = int(input(\"Age: \"))\n\n# Store the three values in a dictionary called pet\n",
      "solution": "name = input(\"Name: \")\nspecies = input(\"Species: \")\nage = int(input(\"Age: \"))\n\npet = {\"name\": name, \"species\": species, \"age\": age}\n\nfor field in pet:\n    print(field + \": \" + str(pet[field]))\nprint(\"Next birthday: \" + str(pet[\"age\"] + 1))",
      "hint": "Build the record with `pet = {\"name\": name, \"species\": species, \"age\": age}`. In `for field in pet:`, `field` is the field name and `pet[field]` is its value – use `str()` before joining the age to a string.",
      "tests": [
        {
          "input": "Biscuit\ndog\n4",
          "expected": "name: Biscuit\nspecies: dog\nage: 4\nNext birthday: 5"
        },
        {
          "input": "Nibbles\nhamster\n1",
          "expected": "name: Nibbles\nspecies: hamster\nage: 1\nNext birthday: 2"
        },
        {
          "input": "Shelly\ntortoise\n102",
          "expected": "name: Shelly\nspecies: tortoise\nage: 102\nNext birthday: 103"
        },
        {
          "input": "Pip\nkitten\n0",
          "expected": "name: Pip\nspecies: kitten\nage: 0\nNext birthday: 1"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Update a record",
      "prompt": "A shop stores each product as a record. Ask how many of this product have been **sold** (a whole number).\n\n- If that is more than the `\"stock\"` field, print `Not enough stock` and don't change anything.\n- Otherwise, take the number sold away from the `\"stock\"` field and print the new stock, like `Stock left: 9`. If the stock left is now **below 5**, also print `Reorder` on the next line.\n\nFor example, selling 10 prints:\n\n```\nStock left: 2\nReorder\n```",
      "starter": "product = {\"name\": \"USB cable\", \"price\": 4.99, \"stock\": 12}\nsold = int(input(\"How many sold? \"))\n",
      "solution": "product = {\"name\": \"USB cable\", \"price\": 4.99, \"stock\": 12}\nsold = int(input(\"How many sold? \"))\n\nif sold > product[\"stock\"]:\n    print(\"Not enough stock\")\nelse:\n    product[\"stock\"] = product[\"stock\"] - sold\n    print(\"Stock left: \" + str(product[\"stock\"]))\n    if product[\"stock\"] < 5:\n        print(\"Reorder\")",
      "hint": "Read the stock with `product[\"stock\"]` and update it with `product[\"stock\"] = product[\"stock\"] - sold`. Check the boundaries: selling 7 leaves exactly 5 (no reorder), and selling all 12 is allowed.",
      "tests": [
        {
          "input": "3",
          "expected": "Stock left: 9"
        },
        {
          "input": "7",
          "expected": "Stock left: 5"
        },
        {
          "input": "8",
          "expected": "Stock left: 4\nReorder"
        },
        {
          "input": "12",
          "expected": "Stock left: 0\nReorder"
        },
        {
          "input": "13",
          "expected": "Not enough stock"
        },
        {
          "input": "0",
          "expected": "Stock left: 12"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "Why would a programmer store a student's name, age and height in a record rather than in an array?",
      "options": [
        "Records can only hold numbers, so they are faster to search",
        "A record keeps all the data about one student together, and its fields can be different data types",
        "Arrays cannot be looped through, but records can",
        "A record uses less memory than a single variable"
      ],
      "answer": 1,
      "explanation": "An array normally holds items of the same data type. A record groups related fields about one thing – here a string (name), an integer (age) and a real (height)."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## A list of records is a table\nPut lots of records into a list and you have a **table** – exactly how a database stores data:\n\n```\nstudents = [\n    {\"id\": 1, \"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"id\": 2, \"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"id\": 3, \"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n]\n```\n\nHere is the same data drawn as a database table called `students`:\n\n```\nid | name  | form | score\n---+-------+------+------\n1  | Amira | 10A  | 72\n2  | Ben   | 10B  | 58\n3  | Chloe | 10A  | 65\n```\n\n- Each **row** is a **record** – all the data about one student.\n- Each **column** is a **field** – the same item of data stored for every student.\n- `id` is a **primary key**: a field whose value is different in every record, so each record can be identified even if two students share a name.\n\n## Looping over records\n`for s in students:` gives you one whole record (a dictionary) each time round the loop, so `s[\"name\"]` is that student's name:\n\n```\nfor s in students:\n    print(s[\"name\"], \"is in\", s[\"form\"])\n```\n\n### Searching\nA **linear search** checks each record in turn. A Boolean *flag* remembers whether a match was found:\n\n```\ntarget = \"Chloe\"\nfound = False\nfor s in students:\n    if s[\"name\"] == target:\n        print(target, \"scored\", s[\"score\"])\n        found = True\nif not found:\n    print(\"Not found\")\n```\n\n### Updating\nInside the loop, `s` **is** the record stored in the list (not a copy), so changing it changes the table:\n\n```\nfor s in students:\n    if s[\"name\"] == \"Ben\":\n        s[\"score\"] = 64\n```\n\n### Totals and averages\nKeep a running total. If you only want some of the records, keep a count as well and divide by that:\n\n```\ntotal = 0\nfor s in students:\n    total = total + s[\"score\"]\naverage = total / len(students)\nprint(round(average, 1))     # rounded to 1 decimal place\n```"
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "A table of records – loop, filter and average",
      "code": "students = [\n    {\"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n    {\"name\": \"Dev\", \"form\": \"10C\", \"score\": 81},\n]\n\n# Print every record, one per line\nfor s in students:\n    print(s[\"name\"], s[\"form\"], s[\"score\"])\n\n# Like SQL: SELECT name FROM students WHERE form = \"10A\"\nprint(\"In 10A:\")\nfor s in students:\n    if s[\"form\"] == \"10A\":\n        print(\" \", s[\"name\"])\n\n# Total and average of the score field\ntotal = 0\nfor s in students:\n    total = total + s[\"score\"]\nprint(\"Average score:\", total / len(students))"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Find and update",
      "prompt": "The starter code holds a table of student records. Ask for a student's **name** and search the records for it (the name must match exactly, including capital letters).\n\n- If the student is found, print their details like `Ben (10B): 58`. Then ask for a **new score** (a whole number), store it in their record and print `Updated`.\n- If no record has that name, print `Not found` and don't ask for a score.\n\nFinally, in both cases, print the **total** of everyone's scores, like `Total: 419`. The total must include any change you made.\n\nExample: `Ben`, then `64`:\n\n```\nBen (10B): 58\nUpdated\nTotal: 419\n```",
      "starter": "students = [\n    {\"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n    {\"name\": \"Dev\", \"form\": \"10C\", \"score\": 81},\n    {\"name\": \"Ellie\", \"form\": \"10B\", \"score\": 47},\n    {\"name\": \"Finn\", \"form\": \"10A\", \"score\": 90},\n]\n\ntarget = input(\"Name: \")\n",
      "solution": "students = [\n    {\"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n    {\"name\": \"Dev\", \"form\": \"10C\", \"score\": 81},\n    {\"name\": \"Ellie\", \"form\": \"10B\", \"score\": 47},\n    {\"name\": \"Finn\", \"form\": \"10A\", \"score\": 90},\n]\n\ntarget = input(\"Name: \")\nfound = False\nfor s in students:\n    if s[\"name\"] == target:\n        found = True\n        print(s[\"name\"] + \" (\" + s[\"form\"] + \"): \" + str(s[\"score\"]))\n        s[\"score\"] = int(input(\"New score: \"))\n        print(\"Updated\")\nif not found:\n    print(\"Not found\")\n\ntotal = 0\nfor s in students:\n    total = total + s[\"score\"]\nprint(\"Total: \" + str(total))",
      "hint": "Use a flag: set `found = False` before the loop and `True` when `s[\"name\"] == target`. Change the score with `s[\"score\"] = ...` inside the loop. Then loop through all the records again to add up the total.",
      "tests": [
        {
          "input": "Ben\n64",
          "expected": "Ben (10B): 58\nUpdated\nTotal: 419"
        },
        {
          "input": "Amira\n72",
          "expected": "Amira (10A): 72\nUpdated\nTotal: 413"
        },
        {
          "input": "Finn\n100",
          "expected": "Finn (10A): 90\nUpdated\nTotal: 423"
        },
        {
          "input": "Ellie\n0",
          "expected": "Ellie (10B): 47\nUpdated\nTotal: 366"
        },
        {
          "input": "Zara",
          "expected": "Not found\nTotal: 413"
        },
        {
          "input": "ben",
          "expected": "Not found\nTotal: 413"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Form report",
      "prompt": "This works like the SQL query `SELECT name FROM students WHERE form = ...`, followed by an average.\n\nAsk for a form, e.g. `10A`. Print the name of every student in that form, in the order they appear in the table. Then print their average score, rounded to 1 decimal place with `round(average, 1)`, in the format `Average: 75.7`.\n\nIf nobody is in that form, print only `No students in` followed by the form that was typed, e.g. `No students in 10D`.\n\nExample for `10B`:\n\n```\nBen\nEllie\nAverage: 52.5\n```",
      "starter": "students = [\n    {\"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n    {\"name\": \"Dev\", \"form\": \"10C\", \"score\": 81},\n    {\"name\": \"Ellie\", \"form\": \"10B\", \"score\": 47},\n    {\"name\": \"Finn\", \"form\": \"10A\", \"score\": 90},\n]\n\nform = input(\"Form: \")\n",
      "solution": "students = [\n    {\"name\": \"Amira\", \"form\": \"10A\", \"score\": 72},\n    {\"name\": \"Ben\", \"form\": \"10B\", \"score\": 58},\n    {\"name\": \"Chloe\", \"form\": \"10A\", \"score\": 65},\n    {\"name\": \"Dev\", \"form\": \"10C\", \"score\": 81},\n    {\"name\": \"Ellie\", \"form\": \"10B\", \"score\": 47},\n    {\"name\": \"Finn\", \"form\": \"10A\", \"score\": 90},\n]\n\nform = input(\"Form: \")\ntotal = 0\ncount = 0\nfor s in students:\n    if s[\"form\"] == form:\n        print(s[\"name\"])\n        total = total + s[\"score\"]\n        count = count + 1\n\nif count == 0:\n    print(\"No students in \" + form)\nelse:\n    print(\"Average: \" + str(round(total / count, 1)))",
      "hint": "Keep a `total` and a `count` of the matching records only. After the loop, `count == 0` means nobody matched – check that before dividing, or you'll divide by zero.",
      "tests": [
        {
          "input": "10A",
          "expected": "Amira\nChloe\nFinn\nAverage: 75.7"
        },
        {
          "input": "10B",
          "expected": "Ben\nEllie\nAverage: 52.5"
        },
        {
          "input": "10C",
          "expected": "Dev\nAverage: 81.0"
        },
        {
          "input": "10D",
          "expected": "No students in 10D"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Records in databases and SQL\nA **database** stores data in tables of records. **SQL** (Structured Query Language) is used to search a table. For GCSE you need:\n\n- `SELECT` – which **fields** to show (`*` means every field)\n- `FROM` – which **table** to search\n- `WHERE` – the condition a **record** must meet to be included (conditions can be joined with `AND` and `OR`)\n\n```\nSELECT name, score\nFROM students\nWHERE form = \"10A\" AND score >= 70\n```\n\nThis shows the name and score of every student in 10A who scored 70 or more. In Python the same search is a loop with an `if` inside it:\n\n```\nfor s in students:\n    if s[\"form\"] == \"10A\" and s[\"score\"] >= 70:\n        print(s[\"name\"], s[\"score\"])\n```\n\n- `SELECT` chooses the fields – what you **print**\n- `FROM` chooses the table – which list you **loop** through\n- `WHERE` chooses the records – the **if** condition\n\n## Records in the exam\nOCR Exam Reference Language has no dictionaries, so exam questions about records usually show a **database table** and ask you to:\n\n- say what a record or a field is, or count the records and fields in a table\n- choose a sensible data type for a field – e.g. integer for an age, Boolean for yes/no, string for a phone number (it can start with 0 and you never do maths with it)\n- write an SQL query using `SELECT`, `FROM` and `WHERE`\n- explain why a record is useful: it keeps all the data about one thing together, and its fields can be different data types.\n\n**Exam tip:** in SQL, text values go in quotes (`form = \"10A\"`) but numbers don't (`score >= 70`). Copy the table and field names exactly as they appear in the question."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "A database table has one row for each film and columns called title, year and rating. What is the year column?",
      "options": [
        "A record",
        "A table",
        "A field",
        "A query"
      ],
      "answer": 2,
      "explanation": "Each column is a field – the same item of data stored for every film. Each row, holding all the data about one film, is a record."
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "SQL to Python",
      "prompt": "The table `films` is stored as a list of records. Write the Python version of this SQL query, where the genre and the minimum rating are typed in by the user:\n\n```\nSELECT title, year\nFROM films\nWHERE genre = \"Animation\" AND rating >= 4\n```\n\nAsk for the **genre**, then the **minimum rating** (a whole number). For every matching film, in table order, print its title and year like `Shrek (2001)`. Finally print how many films matched, like `Results: 3`.\n\nExample: genre `Family`, minimum rating `4`:\n\n```\nPaddington 2 (2017)\nResults: 1\n```",
      "starter": "films = [\n    {\"title\": \"Toy Story\", \"year\": 1995, \"genre\": \"Animation\", \"rating\": 5},\n    {\"title\": \"Shrek\", \"year\": 2001, \"genre\": \"Animation\", \"rating\": 4},\n    {\"title\": \"Cars 2\", \"year\": 2011, \"genre\": \"Animation\", \"rating\": 2},\n    {\"title\": \"Paddington 2\", \"year\": 2017, \"genre\": \"Family\", \"rating\": 5},\n    {\"title\": \"Jaws\", \"year\": 1975, \"genre\": \"Thriller\", \"rating\": 4},\n    {\"title\": \"Frozen\", \"year\": 2013, \"genre\": \"Animation\", \"rating\": 4},\n    {\"title\": \"The Goonies\", \"year\": 1985, \"genre\": \"Family\", \"rating\": 3},\n]\n\ngenre = input(\"Genre: \")\nmin_rating = int(input(\"Minimum rating: \"))\n",
      "solution": "films = [\n    {\"title\": \"Toy Story\", \"year\": 1995, \"genre\": \"Animation\", \"rating\": 5},\n    {\"title\": \"Shrek\", \"year\": 2001, \"genre\": \"Animation\", \"rating\": 4},\n    {\"title\": \"Cars 2\", \"year\": 2011, \"genre\": \"Animation\", \"rating\": 2},\n    {\"title\": \"Paddington 2\", \"year\": 2017, \"genre\": \"Family\", \"rating\": 5},\n    {\"title\": \"Jaws\", \"year\": 1975, \"genre\": \"Thriller\", \"rating\": 4},\n    {\"title\": \"Frozen\", \"year\": 2013, \"genre\": \"Animation\", \"rating\": 4},\n    {\"title\": \"The Goonies\", \"year\": 1985, \"genre\": \"Family\", \"rating\": 3},\n]\n\ngenre = input(\"Genre: \")\nmin_rating = int(input(\"Minimum rating: \"))\ncount = 0\nfor f in films:\n    if f[\"genre\"] == genre and f[\"rating\"] >= min_rating:\n        print(f[\"title\"] + \" (\" + str(f[\"year\"]) + \")\")\n        count = count + 1\nprint(\"Results: \" + str(count))",
      "hint": "FROM films → `for f in films:`. WHERE → an `if` that joins both conditions with `and`. SELECT title, year → print just those two fields. `>=` means a film rated exactly the minimum is included.",
      "tests": [
        {
          "input": "Animation\n4",
          "expected": "Toy Story (1995)\nShrek (2001)\nFrozen (2013)\nResults: 3"
        },
        {
          "input": "Animation\n2",
          "expected": "Toy Story (1995)\nShrek (2001)\nCars 2 (2011)\nFrozen (2013)\nResults: 4"
        },
        {
          "input": "Family\n1",
          "expected": "Paddington 2 (2017)\nThe Goonies (1985)\nResults: 2"
        },
        {
          "input": "Thriller\n4",
          "expected": "Jaws (1975)\nResults: 1"
        },
        {
          "input": "Thriller\n5",
          "expected": "Results: 0"
        },
        {
          "input": "Horror\n1",
          "expected": "Results: 0"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Build your own table",
      "prompt": "Let the user type in a table of results. Each line is a name and a score separated by a comma, like `Ada,95`. Keep reading lines until the user types `done`.\n\nFor each line, `line.split(\",\")` gives a list of the two parts, e.g. `[\"Ada\", \"95\"]`. Append a record `{\"name\": ..., \"score\": ...}` to a list called `records`, storing the score as an integer.\n\nThen print three lines:\n\n1. `Records: 4` – how many records there are\n2. `Top: Ada (95)` – the record with the highest score (if there's a tie, the one typed first)\n3. `Above average:` followed by the names of everyone whose score is **higher than** the average, in the order they were typed, separated by a comma and a space – or `Above average: none` if nobody is\n\nIf the user types `done` straight away, print only `No records`.\n\nExample: `Ada,95` `Ben,60` `Cy,88` `Dee,70` `done` gives:\n\n```\nRecords: 4\nTop: Ada (95)\nAbove average: Ada, Cy\n```",
      "starter": "records = []\nline = input(\"Name,score: \")\n",
      "solution": "records = []\nline = input(\"Name,score: \")\nwhile line != \"done\":\n    parts = line.split(\",\")\n    records.append({\"name\": parts[0], \"score\": int(parts[1])})\n    line = input(\"Name,score: \")\n\nif len(records) == 0:\n    print(\"No records\")\nelse:\n    print(\"Records: \" + str(len(records)))\n\n    top = records[0]\n    total = 0\n    for r in records:\n        total = total + r[\"score\"]\n        if r[\"score\"] > top[\"score\"]:\n            top = r\n    print(\"Top: \" + top[\"name\"] + \" (\" + str(top[\"score\"]) + \")\")\n\n    average = total / len(records)\n    above = []\n    for r in records:\n        if r[\"score\"] > average:\n            above.append(r[\"name\"])\n    if len(above) == 0:\n        print(\"Above average: none\")\n    else:\n        print(\"Above average: \" + \", \".join(above))",
      "hint": "Use a while loop that stops at `done`, like the shopping list in the Lists lesson. For the top score, start with `top = records[0]` and swap only when a score is **greater than** the best so far (that keeps the first of any tie). You need the average before you can find who is above it, so that's a second loop. `\", \".join(names)` joins a list of names with commas.",
      "tests": [
        {
          "input": "Ada,95\nBen,60\nCy,88\nDee,70\ndone",
          "expected": "Records: 4\nTop: Ada (95)\nAbove average: Ada, Cy"
        },
        {
          "input": "done",
          "expected": "No records"
        },
        {
          "input": "Sam,50\ndone",
          "expected": "Records: 1\nTop: Sam (50)\nAbove average: none"
        },
        {
          "input": "Ann,80\nBob,90\nCat,90\ndone",
          "expected": "Records: 3\nTop: Bob (90)\nAbove average: Bob, Cat"
        },
        {
          "input": "Ali,70\nBea,70\ndone",
          "expected": "Records: 2\nTop: Ali (70)\nAbove average: none"
        },
        {
          "input": "Zed,0\nYan,100\ndone",
          "expected": "Records: 2\nTop: Yan (100)\nAbove average: Yan"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Which SQL query shows the name of every student in form 10B?",
      "options": [
        "SELECT * FROM students WHERE name = \"10B\"",
        "SELECT form FROM students WHERE name = \"10B\"",
        "SELECT students FROM name WHERE form = \"10B\"",
        "SELECT name FROM students WHERE form = \"10B\""
      ],
      "answer": 3,
      "explanation": "SELECT lists the fields to show (name), FROM names the table (students) and WHERE gives the condition each record must meet (form = \"10B\")."
    }
  ]
}, {
  "slug": "random-numbers",
  "title": "Random numbers",
  "spec": "2.2",
  "emoji": "🎲",
  "summary": "Use Python's random module to roll dice, pick random items, shuffle lists and make passwords, and seed it so random programs can be repeated and tested.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## The random module\nGames, simulations, quizzes and password generators all need random numbers. Python keeps its random tools in a **module** called `random`, so put this at the top of your program:\n\n```\nimport random\n```\n\n### random.randint(a, b)\nGives a random **whole number from a to b, including both a and b**:\n\n```\nroll = random.randint(1, 6)     # 1, 2, 3, 4, 5 or 6\n```\n\nIn OCR Exam Reference Language this is `roll = random(1, 6)`. ERL can also make a random real number: `random(-1.0, 10.0)` gives a real between -1.0 and 10.0. The Python version is `random.uniform(-1.0, 10.0)`.\n\n**Careful:** `randint` *includes* the second number, but `range(1, 6)` *stops before* it. Mixing the two up is one of the most common random-number bugs.\n\n### random.random()\nGives a random **float from 0.0 up to (but not including) 1.0**, such as `0.3746`. It's ideal for chances and probabilities:\n\n```\nif random.random() < 0.25:      # true about 25% of the time\n    print(\"Critical hit!\")\n```\n\n### random.choice() and random.shuffle()\n- `random.choice(items)` picks **one** item at random from a list (or one character from a string).\n- `random.shuffle(items)` mixes up a list **in place** – it changes the list itself and gives back nothing.\n\n```\ncolours = [\"red\", \"green\", \"blue\"]\nprint(random.choice(colours))    # e.g. green\n\ndeck = [\"A\", \"K\", \"Q\", \"J\"]\nrandom.shuffle(deck)\nprint(deck)                      # e.g. ['Q', 'A', 'J', 'K']\n```"
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Roll, pick and shuffle – run it a few times",
      "code": "import random\n\nprint(\"Dice roll:\", random.randint(1, 6))\nprint(\"Coin toss:\", random.choice([\"Heads\", \"Tails\"]))\nprint(\"Random float:\", random.random())\nprint(\"Random letter:\", random.choice(\"ABCDEFGHIJKLMNOPQRSTUVWXYZ\"))\n\nteam = [\"Ali\", \"Bea\", \"Cam\", \"Dev\"]\nrandom.shuffle(team)\nprint(\"Batting order:\", team)\nprint(\"Run it again - the results change every time!\")"
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Pseudo-random numbers and seeds\nA computer can't really be random – it just follows instructions. The `random` module uses an algorithm that makes a sequence of numbers that *look* random, starting from a value called the **seed**. These are called **pseudo-random** numbers.\n\nNormally the seed comes from the computer's clock, so every run is different. But if you set the seed yourself, you get **exactly the same sequence every time**:\n\n```\nrandom.seed(42)\nprint(random.randint(1, 6), random.randint(1, 6))\nrandom.seed(42)\nprint(random.randint(1, 6), random.randint(1, 6))   # the same two numbers again\n```\n\n## Testing random programs\nRepeatable \"random\" numbers make programs **testable** – and that's how most of the exercises here are marked. The first input is a seed, and the starter code already contains:\n\n```\nrandom.seed(int(input(\"Seed: \")))\n```\n\nThe tests know the seed, so they know which numbers you'll get – **as long as you make exactly the calls the task describes, in the same order**. One extra call (or using a different function from the one the task names) and every number after it changes, so read each task carefully.\n\nA second way to test random code is to check a **property** that should always be true. For example, roll a dice 1000 times and check that every roll is from 1 to 6 and that all six faces turned up. Task 2, *Fair dice check*, works like this."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Same seed, same numbers",
      "code": "import random\n\nrandom.seed(2024)\nfirst = []\nfor i in range(5):\n    first.append(random.randint(1, 6))\nprint(\"First run: \", first)\n\nrandom.seed(2024)\nsecond = []\nfor i in range(5):\n    second.append(random.randint(1, 6))\nprint(\"Second run:\", second)\nprint(\"Identical?\", first == second)\n\nrandom.seed(7)\nprint(\"A different seed:\", random.randint(1, 6), random.randint(1, 6))"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Roll two dice",
      "prompt": "The starter code seeds the random number generator from the first input.\n\nRoll two dice by calling `random.randint(1, 6)` **twice** – first for dice 1, then for dice 2. Print each roll and the total. If both dice show the same number, print `Double!` on one more line. For example:\n\n```\nDice 1: 4\nDice 2: 4\nTotal: 8\nDouble!\n```",
      "starter": "import random\nrandom.seed(int(input(\"Seed: \")))\n",
      "solution": "import random\nrandom.seed(int(input(\"Seed: \")))\n\ndice1 = random.randint(1, 6)\ndice2 = random.randint(1, 6)\nprint(\"Dice 1:\", dice1)\nprint(\"Dice 2:\", dice2)\nprint(\"Total:\", dice1 + dice2)\nif dice1 == dice2:\n    print(\"Double!\")",
      "hint": "Store each roll in its own variable, e.g. `dice1 = random.randint(1, 6)`, so you can print it, add it to the other one and compare them with `==`.",
      "tests": [
        {
          "input": "7",
          "expected": "Dice 1: 3\nDice 2: 2\nTotal: 5"
        },
        {
          "input": "20",
          "expected": "Dice 1: 6\nDice 2: 6\nTotal: 12\nDouble!"
        },
        {
          "input": "2",
          "expected": "Dice 1: 1\nDice 2: 1\nTotal: 2\nDouble!"
        },
        {
          "input": "28",
          "expected": "Dice 1: 1\nDice 2: 6\nTotal: 7"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Fair dice check",
      "prompt": "Finish the function `roll(sides)` so that it **returns** a random whole number from 1 to `sides` (including `sides` itself).\n\nThe rest of the program is already written: it asks how many sides the dice has, calls your function 1000 times, then prints the lowest and highest numbers rolled and how many different numbers came up. For a fair 6-sided dice it should always print:\n\n```\nLowest: 1\nHighest: 6\nDifferent values: 6\n```\n\nThere's no seed this time – the tests check **properties** that are true whatever numbers get rolled. Only change the function.",
      "starter": "import random\n\ndef roll(sides):\n    # Return a random whole number from 1 to sides\n    return 0\n\nsides = int(input(\"How many sides? \"))\nlowest = sides\nhighest = 1\nseen = []\nfor i in range(1000):\n    r = roll(sides)\n    if r < lowest:\n        lowest = r\n    if r > highest:\n        highest = r\n    if r not in seen:\n        seen.append(r)\nprint(\"Lowest:\", lowest)\nprint(\"Highest:\", highest)\nprint(\"Different values:\", len(seen))\n",
      "hint": "It's one line: `return random.randint(1, sides)`. If Lowest shows 0, your first number is wrong; if Highest is one too small, remember that randint includes the second number (unlike range).",
      "tests": [
        {
          "input": "6",
          "expected": "Lowest: 1\nHighest: 6\nDifferent values: 6"
        },
        {
          "input": "4",
          "expected": "Lowest: 1\nHighest: 4\nDifferent values: 4"
        },
        {
          "input": "20",
          "expected": "Lowest: 1\nHighest: 20\nDifferent values: 20"
        },
        {
          "input": "2",
          "expected": "Lowest: 1\nHighest: 2\nDifferent values: 2"
        },
        {
          "input": "1",
          "expected": "Lowest: 1\nHighest: 1\nDifferent values: 1"
        }
      ],
      "solution": "import random\n\ndef roll(sides):\n    return random.randint(1, sides)\n\nsides = int(input(\"How many sides? \"))\nlowest = sides\nhighest = 1\nseen = []\nfor i in range(1000):\n    r = roll(sides)\n    if r < lowest:\n        lowest = r\n    if r > highest:\n        highest = r\n    if r not in seen:\n        seen.append(r)\nprint(\"Lowest:\", lowest)\nprint(\"Highest:\", highest)\nprint(\"Different values:\", len(seen))"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Dice simulation – is it fair?",
      "code": "import random\n\n# counts[1] to counts[6] hold how many times each face came up (counts[0] isn't used)\ncounts = [0, 0, 0, 0, 0, 0, 0]\nfor i in range(6000):\n    roll = random.randint(1, 6)\n    counts[roll] = counts[roll] + 1\n\nfor face in range(1, 7):\n    print(face, \"came up\", counts[face], \"times\")\nprint(\"A fair dice gives each face about 1000 times.\")"
    },
    {
      "id": "q1",
      "type": "question",
      "question": "Which values can random.randint(1, 6) return?",
      "options": [
        "1, 2, 3, 4 and 5",
        "0, 1, 2, 3, 4, 5 and 6",
        "1, 2, 3, 4, 5 and 6",
        "Any number from 1 to 6, including decimals like 2.5"
      ],
      "answer": 2,
      "explanation": "randint includes both end numbers and only gives whole numbers. Don't confuse it with range(1, 6), which stops before 6."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Picking random items\nTo pick a random item you can either let Python choose, or pick a random **index** yourself:\n\n```\nnames = [\"Ali\", \"Bea\", \"Cam\", \"Dev\"]\nprint(random.choice(names))\nindex = random.randint(0, len(names) - 1)   # last index is len - 1\nprint(names[index])\n```\n\nExam Reference Language has no `choice` or `shuffle`, so in the exam you pick a random index:\n\n```\narray names = [\"Ali\", \"Bea\", \"Cam\", \"Dev\"]\npick = random(0, 3)\nprint(names[pick])\n```\n\n## Common mistakes\n- `deck = random.shuffle(deck)` – `shuffle` changes the list and returns `None`, so this throws your list away! Just write `random.shuffle(deck)`.\n- `random.randint(0, len(names))` – the last index is `len(names) - 1`, so this will sometimes crash with an **IndexError**.\n- Generating the number **once, outside a loop**, then using it every time round – you get the same \"random\" number over and over.\n- Forgetting `import random` gives `NameError: name 'random' is not defined`.\n\n## Exam tips\nExam questions often ask you to write an algorithm such as \"keep rolling two dice until you get a double\". Generate the new rolls **inside** the loop. A `do … until` loop suits this because you always roll at least once:\n\n```\ndo\n    dice1 = random(1, 6)\n    dice2 = random(1, 6)\n    print(dice1 + dice2)\nuntil dice1 == dice2\nprint(\"Double!\")\n```\n\nYou can't predict random output, so if you're asked for a test plan, think about **which values are possible**: for `random(1, 6)` the boundaries are 1 and 6, and 0 or 7 should never appear."
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Capital quiz",
      "prompt": "The two lists match up: `capitals[i]` is the capital of `countries[i]`.\n\nPick a random index **once** with `random.randint(0, len(countries) - 1)`. Print the question, e.g. `What is the capital of Italy?`, then use `input()` to read the answer.\n\nIf the answer is right print `Correct!`, otherwise print `Wrong, it is` followed by the capital, e.g. `Wrong, it is Rome`. Capital letters shouldn't matter – `rome`, `Rome` and `ROME` are all correct – so compare the two answers in lower case.",
      "starter": "import random\nrandom.seed(int(input(\"Seed: \")))\n\ncountries = [\"France\", \"Spain\", \"Italy\", \"Germany\", \"Poland\", \"Greece\"]\ncapitals = [\"Paris\", \"Madrid\", \"Rome\", \"Berlin\", \"Warsaw\", \"Athens\"]\n",
      "solution": "import random\nrandom.seed(int(input(\"Seed: \")))\n\ncountries = [\"France\", \"Spain\", \"Italy\", \"Germany\", \"Poland\", \"Greece\"]\ncapitals = [\"Paris\", \"Madrid\", \"Rome\", \"Berlin\", \"Warsaw\", \"Athens\"]\n\ni = random.randint(0, len(countries) - 1)\nprint(\"What is the capital of \" + countries[i] + \"?\")\nanswer = input(\"Answer: \")\nif answer.lower() == capitals[i].lower():\n    print(\"Correct!\")\nelse:\n    print(\"Wrong, it is \" + capitals[i])",
      "hint": "Use the same index `i` for both lists: `countries[i]` in the question and `capitals[i]` for the answer. `.lower()` turns a string into lower case, so compare `answer.lower()` with `capitals[i].lower()`. An IndexError means your index went past the end – the last index is `len(countries) - 1`.",
      "tests": [
        {
          "input": "7\nRome",
          "expected": "What is the capital of Italy?\nCorrect!"
        },
        {
          "input": "2\nparis",
          "expected": "What is the capital of France?\nCorrect!"
        },
        {
          "input": "9\nBERLIN",
          "expected": "What is the capital of Germany?\nCorrect!"
        },
        {
          "input": "19\nSparta",
          "expected": "What is the capital of Greece?\nWrong, it is Athens"
        },
        {
          "input": "1\nBarcelona",
          "expected": "What is the capital of Spain?\nWrong, it is Madrid"
        },
        {
          "input": "6\nWarsaw",
          "expected": "What is the capital of Poland?\nCorrect!"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Penalty shoot-out",
      "prompt": "A striker scores 75% of their penalties. The starter asks how many penalties to take.\n\nFor **each** penalty, call `random.random()` **once**: if the number is less than `0.75` it's a goal, otherwise it's saved. Print a line for each penalty, numbered from 1, then how many were scored:\n\n```\nPenalty 1: Goal\nPenalty 2: Saved\nPenalty 3: Goal\nScored 2 out of 3\n```",
      "starter": "import random\nrandom.seed(int(input(\"Seed: \")))\n\npenalties = int(input(\"How many penalties? \"))\n",
      "solution": "import random\nrandom.seed(int(input(\"Seed: \")))\n\npenalties = int(input(\"How many penalties? \"))\n\ngoals = 0\nfor i in range(1, penalties + 1):\n    if random.random() < 0.75:\n        print(\"Penalty \" + str(i) + \": Goal\")\n        goals = goals + 1\n    else:\n        print(\"Penalty \" + str(i) + \": Saved\")\nprint(\"Scored \" + str(goals) + \" out of \" + str(penalties))",
      "hint": "Loop with `for i in range(1, penalties + 1):`. If you need the random number more than once, store it first – `shot = random.random()` – rather than calling `random.random()` again, which would give a different number.",
      "tests": [
        {
          "input": "5\n5",
          "expected": "Penalty 1: Goal\nPenalty 2: Goal\nPenalty 3: Saved\nPenalty 4: Saved\nPenalty 5: Goal\nScored 3 out of 5"
        },
        {
          "input": "2\n3",
          "expected": "Penalty 1: Saved\nPenalty 2: Saved\nPenalty 3: Goal\nScored 1 out of 3"
        },
        {
          "input": "6\n2",
          "expected": "Penalty 1: Saved\nPenalty 2: Saved\nScored 0 out of 2"
        },
        {
          "input": "7\n1",
          "expected": "Penalty 1: Goal\nScored 1 out of 1"
        },
        {
          "input": "4\n0",
          "expected": "Scored 0 out of 0"
        },
        {
          "input": "1\n10",
          "expected": "Penalty 1: Goal\nPenalty 2: Saved\nPenalty 3: Saved\nPenalty 4: Goal\nPenalty 5: Goal\nPenalty 6: Goal\nPenalty 7: Goal\nPenalty 8: Saved\nPenalty 9: Goal\nPenalty 10: Goal\nScored 7 out of 10"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Password generator",
      "prompt": "`CHARACTERS` holds the characters a password can use (letters and digits that are easy to confuse, like l, I, 1, O and 0, have been left out). The starter asks for the length.\n\n- If the length is less than 8, print `Too short` and nothing else.\n- Otherwise build the password one character at a time: start with an empty string and, **length** times, add `random.choice(CHARACTERS)` to the end. Print the password, then on the next line print `Strong` if it is 12 or more characters long, or `OK` if not.\n\nExample (your characters will depend on the seed):\n\n```\nk7Hq#2pRwX\nOK\n```",
      "starter": "import random\nrandom.seed(int(input(\"Seed: \")))\n\nCHARACTERS = \"abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!?#\"\nlength = int(input(\"Length: \"))\n",
      "solution": "import random\nrandom.seed(int(input(\"Seed: \")))\n\nCHARACTERS = \"abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789!?#\"\nlength = int(input(\"Length: \"))\n\nif length < 8:\n    print(\"Too short\")\nelse:\n    password = \"\"\n    for i in range(length):\n        password = password + random.choice(CHARACTERS)\n    print(password)\n    if length >= 12:\n        print(\"Strong\")\n    else:\n        print(\"OK\")",
      "hint": "Start with `password = \"\"` and use a `for` loop that runs `length` times, doing `password = password + random.choice(CHARACTERS)`. Only call `random.choice` inside that loop.",
      "tests": [
        {
          "input": "3\n8",
          "expected": "sQMjARHT\nOK"
        },
        {
          "input": "3\n7",
          "expected": "Too short"
        },
        {
          "input": "10\n12",
          "expected": "PcEHPaqG7J7u\nStrong"
        },
        {
          "input": "21\n11",
          "expected": "mDXDTvH8q5H\nOK"
        },
        {
          "input": "99\n20",
          "expected": "CBpRnrsj3ftZBLWXMfSJ\nStrong"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Team picker",
      "prompt": "The starter reads names until `done` is typed. Shuffle the list **once** with `random.shuffle(names)`. Then split the shuffled list into two teams: the names at positions 0, 2, 4 and so on go into Team A, and the names at positions 1, 3, 5 and so on go into Team B, so the teams are as even as possible.\n\nPrint each team with the names separated by a comma and a space:\n\n```\nTeam A: Cam, Ali, Eve\nTeam B: Dev, Bea\n```\n\n`\", \".join(team_a)` joins a list of names into one string like that.",
      "starter": "import random\nrandom.seed(int(input(\"Seed: \")))\n\nnames = []\nname = input(\"Name: \")\nwhile name != \"done\":\n    names.append(name)\n    name = input(\"Name: \")\n",
      "solution": "import random\nrandom.seed(int(input(\"Seed: \")))\n\nnames = []\nname = input(\"Name: \")\nwhile name != \"done\":\n    names.append(name)\n    name = input(\"Name: \")\n\nrandom.shuffle(names)\nteam_a = []\nteam_b = []\nfor i in range(len(names)):\n    if i % 2 == 0:\n        team_a.append(names[i])\n    else:\n        team_b.append(names[i])\nprint(\"Team A: \" + \", \".join(team_a))\nprint(\"Team B: \" + \", \".join(team_b))",
      "hint": "Call `random.shuffle(names)` on a line of its own (it returns nothing). Then loop through the indexes with `for i in range(len(names)):` – `i % 2 == 0` is true for the even positions 0, 2, 4…",
      "tests": [
        {
          "input": "4\nAli\nBea\nCam\nDev\nEve\ndone",
          "expected": "Team A: Dev, Ali, Bea\nTeam B: Eve, Cam"
        },
        {
          "input": "8\nAli\nBea\nCam\nDev\ndone",
          "expected": "Team A: Ali, Dev\nTeam B: Cam, Bea"
        },
        {
          "input": "1\nSam\nTom\ndone",
          "expected": "Team A: Tom\nTeam B: Sam"
        },
        {
          "input": "15\nAmy\nBen\nCal\nDan\nEva\nFay\ndone",
          "expected": "Team A: Fay, Dan, Amy\nTeam B: Cal, Eva, Ben"
        },
        {
          "input": "30\nZoe\nYusuf\nXander\ndone",
          "expected": "Team A: Zoe, Xander\nTeam B: Yusuf"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "A program runs random.seed(10) and then prints random.randint(1, 100) three times. What happens if you run the program again?",
      "options": [
        "It prints three different numbers from last time",
        "It prints the same three numbers as last time, in the same order",
        "It prints 10 three times",
        "It crashes because that seed has already been used"
      ],
      "answer": 1,
      "explanation": "The numbers are pseudo-random: setting the seed restarts the same sequence, so the same numbers come out in the same order. That's what makes random programs testable."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "What is wrong with the line: cards = random.shuffle(cards)",
      "options": [
        "shuffle only works on strings",
        "Nothing – it is the correct way to shuffle a list",
        "You must set a seed before you can shuffle",
        "shuffle changes the list in place and returns None, so cards ends up as None"
      ],
      "answer": 3,
      "explanation": "random.shuffle mixes up the list it is given and returns None. Assigning that back to cards throws the shuffled list away. Write random.shuffle(cards) on its own."
    }
  ]
}, {
  "slug": "more-sorting",
  "title": "Insertion sort and merge sort",
  "spec": "2.1",
  "emoji": "🃏",
  "summary": "Code insertion sort and merge sort in Python, trace them stage by stage and compare them with bubble sort to decide which algorithm suits which job.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Three sorting algorithms\nFor J277 you need to know three standard sorting algorithms: **bubble sort** (from the *Searching and sorting* lesson), **insertion sort** and **merge sort**. You won't be asked to write their code from memory, but you must be able to:\n\n- describe the main steps of each one\n- apply it to a list of data, showing each stage\n- recognise it when you're given code or pseudocode\n- explain when it is a good or a bad choice\n\nCoding them yourself is the best way to really understand them.\n\n## Insertion sort\nInsertion sort works the way most people sort a hand of playing cards. The list is split into a **sorted part** on the left and an **unsorted part** on the right. At the start the sorted part is just the first item – a list of one item is always sorted.\n\nThen, for each remaining item in turn:\n\n1. Take the next item from the unsorted part.\n2. Compare it with the items in the sorted part, working from **right to left**.\n3. Shift every item that is bigger one place to the right.\n4. Drop the item into the gap.\n\nInserting one item is called a **pass**. A list of *n* items needs *n* − 1 passes.\n\nHere is insertion sort on `[5, 2, 4, 6, 1, 3]`. The `|` marks the end of the sorted part:\n\n```\nStart    5 | 2  4  6  1  3\nPass 1   2  5 | 4  6  1  3     insert 2: 5 shifts right\nPass 2   2  4  5 | 6  1  3     insert 4: 5 shifts right\nPass 3   2  4  5  6 | 1  3     insert 6: 5 is not bigger, nothing moves\nPass 4   1  2  4  5  6 | 3     insert 1: 6, 5, 4 and 2 all shift right\nPass 5   1  2  3  4  5  6      insert 3: 6, 5 and 4 shift right\n```\n\n## Insertion sort in Python\n```\ndef insertion_sort(items):\n    for i in range(1, len(items)):\n        current = items[i]              # the item to insert\n        position = i\n        while position > 0 and items[position - 1] > current:\n            items[position] = items[position - 1]   # shift right\n            position = position - 1\n        items[position] = current       # drop it into the gap\n```\n\n- The `for` loop starts at index **1**, because the item at index 0 counts as already sorted.\n- The `while` loop stops when it reaches the front of the list (`position > 0` is False) **or** finds an item that isn't bigger than `current`.\n- `current` must be saved first, because the first shift writes over `items[i]`.\n- The list is sorted **in place** – no second list is needed.\n\nThe same algorithm in OCR Exam Reference Language:\n\n```\nprocedure insertionSort(items)\n    for i = 1 to items.length - 1\n        current = items[i]\n        position = i\n        while position > 0 AND items[position - 1] > current\n            items[position] = items[position - 1]\n            position = position - 1\n        endwhile\n        items[position] = current\n    next i\nendprocedure\n```\n\nExam tip: if a question asks you to show the stages of an insertion sort, write out the whole list again after every pass – even a pass where nothing moves (like pass 3 above)."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Insertion sort – watch every pass",
      "code": "def insertion_sort(items):\n    print(\"Start:\", items)\n    for i in range(1, len(items)):\n        current = items[i]\n        position = i\n        while position > 0 and items[position - 1] > current:\n            items[position] = items[position - 1]\n            position = position - 1\n        items[position] = current\n        print(\"Pass \" + str(i) + \":\", items)\n\nnumbers = [5, 2, 4, 6, 1, 3]\ninsertion_sort(numbers)\nprint()\n\n# It works on strings too (alphabetical order) - try your own list\nnames = [\"Mo\", \"Ade\", \"Zoe\", \"Bea\", \"Kit\"]\ninsertion_sort(names)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Insert one item",
      "prompt": "The heart of insertion sort is inserting **one** item into a list that is already sorted.\n\n`scores` is already in order. The starter code asks for a new score and adds it to the **end** of the list. Now move it left into the right place **without using `sort()`**: while the item to its left is **bigger** than the new score, shift that item one place to the right. Count how many items move.\n\nPrint the list, then `Moves: N`. For example, a new score of `30` prints:\n```\n[12, 25, 30, 31, 47, 58]\nMoves: 3\n```\nIf the new score is equal to one already in the list, it goes **after** the existing one – only bigger items move.",
      "starter": "scores = [12, 25, 31, 47, 58]\nnew_score = int(input(\"New score: \"))\nscores.append(new_score)\nposition = len(scores) - 1     # where the new score is now\nmoves = 0\n\n",
      "solution": "scores = [12, 25, 31, 47, 58]\nnew_score = int(input(\"New score: \"))\nscores.append(new_score)\nposition = len(scores) - 1     # where the new score is now\nmoves = 0\n\nwhile position > 0 and scores[position - 1] > new_score:\n    scores[position] = scores[position - 1]\n    position = position - 1\n    moves = moves + 1\nscores[position] = new_score\n\nprint(scores)\nprint(\"Moves: \" + str(moves))",
      "hint": "Loop `while position > 0 and scores[position - 1] > new_score:`. Inside the loop copy `scores[position - 1]` into `scores[position]`, take 1 off `position` and add 1 to `moves`. After the loop, put `new_score` into `scores[position]`.",
      "tests": [
        {
          "input": "30",
          "expected": "[12, 25, 30, 31, 47, 58]\nMoves: 3"
        },
        {
          "input": "5",
          "expected": "[5, 12, 25, 31, 47, 58]\nMoves: 5"
        },
        {
          "input": "60",
          "expected": "[12, 25, 31, 47, 58, 60]\nMoves: 0"
        },
        {
          "input": "25",
          "expected": "[12, 25, 25, 31, 47, 58]\nMoves: 3"
        },
        {
          "input": "12",
          "expected": "[12, 12, 25, 31, 47, 58]\nMoves: 4"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Insertion sort, pass by pass",
      "prompt": "The user types whole numbers on one line, separated by spaces – the starter code turns them into a list called `numbers`. Sort the list with an **insertion sort** (no `sort()` or `sorted()`).\n\nPrint the list at the start, then again after **every pass** (each time one item has been inserted), even if nothing moved. For `5 2 4 6 1 3` the output is:\n```\nStart: [5, 2, 4, 6, 1, 3]\nPass 1: [2, 5, 4, 6, 1, 3]\nPass 2: [2, 4, 5, 6, 1, 3]\nPass 3: [2, 4, 5, 6, 1, 3]\nPass 4: [1, 2, 4, 5, 6, 3]\nPass 5: [1, 2, 3, 4, 5, 6]\n```\nA list with only one number has no passes, so only the `Start:` line is printed.\n\n`print(\"Pass \" + str(i) + \":\", numbers)` prints a line in exactly the right format.",
      "starter": "numbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\nprint(\"Start:\", numbers)\n# Your insertion sort here - print the list after every pass\n\n",
      "solution": "numbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\nprint(\"Start:\", numbers)\nfor i in range(1, len(numbers)):\n    current = numbers[i]\n    position = i\n    while position > 0 and numbers[position - 1] > current:\n        numbers[position] = numbers[position - 1]\n        position = position - 1\n    numbers[position] = current\n    print(\"Pass \" + str(i) + \":\", numbers)",
      "hint": "Use the insertion sort from the notes: `for i in range(1, len(numbers)):`, save `current = numbers[i]`, shift bigger items right with a while loop, then put `current` in the gap. Print at the end of each pass of the for loop (indented inside the for, but not inside the while).",
      "tests": [
        {
          "input": "5 2 4 6 1 3",
          "expected": "Start: [5, 2, 4, 6, 1, 3]\nPass 1: [2, 5, 4, 6, 1, 3]\nPass 2: [2, 4, 5, 6, 1, 3]\nPass 3: [2, 4, 5, 6, 1, 3]\nPass 4: [1, 2, 4, 5, 6, 3]\nPass 5: [1, 2, 3, 4, 5, 6]"
        },
        {
          "input": "1 2 3 4",
          "expected": "Start: [1, 2, 3, 4]\nPass 1: [1, 2, 3, 4]\nPass 2: [1, 2, 3, 4]\nPass 3: [1, 2, 3, 4]"
        },
        {
          "input": "4 3 2 1",
          "expected": "Start: [4, 3, 2, 1]\nPass 1: [3, 4, 2, 1]\nPass 2: [2, 3, 4, 1]\nPass 3: [1, 2, 3, 4]"
        },
        {
          "input": "7",
          "expected": "Start: [7]"
        },
        {
          "input": "3 1 3 2",
          "expected": "Start: [3, 1, 3, 2]\nPass 1: [1, 3, 3, 2]\nPass 2: [1, 3, 3, 2]\nPass 3: [1, 2, 3, 3]"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "The list [7, 3, 9, 1, 5] is being sorted with an insertion sort. What does it look like after the first two passes?",
      "options": [
        "[1, 3, 7, 9, 5]",
        "[3, 7, 9, 1, 5]",
        "[3, 1, 5, 7, 9]",
        "[1, 3, 5, 7, 9]"
      ],
      "answer": 1,
      "explanation": "Pass 1 inserts 3 in front of 7, giving [3, 7, 9, 1, 5]. Pass 2 inserts 9, but 7 isn't bigger than 9, so nothing moves. [1, 3, 7, 9, 5] is the list after three passes, [3, 1, 5, 7, 9] is what a bubble sort gives after two passes, and [1, 3, 5, 7, 9] is the finished list."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Merge sort: divide and conquer\nMerge sort uses a **divide and conquer** approach – it breaks one big problem into smaller problems that are easier to solve.\n\n1. **Divide:** split the list in half, then split each half in half, and keep going until every sub-list contains just **one** item. A list of one item is already sorted!\n2. **Conquer:** **merge** pairs of sub-lists back together, keeping the items in order, until there is only one list.\n\n```\n[6, 3, 8, 1, 5, 2, 7, 4]                   split\n[6, 3, 8, 1]          [5, 2, 7, 4]         split\n[6, 3]   [8, 1]       [5, 2]   [7, 4]      split\n[6] [3]  [8] [1]      [5] [2]  [7] [4]     every list has one item\n\n[3, 6]   [1, 8]       [2, 5]   [4, 7]      merge pairs\n[1, 3, 6, 8]          [2, 4, 5, 7]         merge pairs\n[1, 2, 3, 4, 5, 6, 7, 8]                   merge: sorted!\n```\n\nWhen a list has an odd number of items, one half gets one more item than the other – for example `[4, 9, 1]` splits into `[4]` and `[9, 1]`.\n\n## How a merge works\nThe clever part is **merging** two lists that are already sorted. Because each list is in order, the smallest item left must be at the **front** of one of them. So:\n\n1. Compare the front items of the two lists.\n2. Move the smaller one to the end of the result. (If they are equal, take the one from the left list.)\n3. Repeat until one list is empty, then copy the rest of the other list onto the end.\n\nMerging `[1, 3, 6, 8]` with `[2, 4, 5, 7]`:\n\n```\nleft       right      compare   take   result so far\n1 3 6 8    2 4 5 7    1 v 2     1      1\n3 6 8      2 4 5 7    3 v 2     2      1 2\n3 6 8      4 5 7      3 v 4     3      1 2 3\n6 8        4 5 7      6 v 4     4      1 2 3 4\n6 8        5 7        6 v 5     5      1 2 3 4 5\n6 8        7          6 v 7     6      1 2 3 4 5 6\n8          7          8 v 7     7      1 2 3 4 5 6 7\n8          (empty)    -         8      1 2 3 4 5 6 7 8\n```\n\nSeven comparisons merged eight items. Merging never needs more comparisons than the total number of items minus one.\n\n## Merge in Python\nTwo index variables, `i` and `j`, keep track of the front of each list:\n\n```\ndef merge(left, right):\n    result = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i = i + 1\n        else:\n            result.append(right[j])\n            j = j + 1\n    while i < len(left):          # copy anything left over\n        result.append(left[i])\n        i = i + 1\n    while j < len(right):\n        result.append(right[j])\n        j = j + 1\n    return result\n```\n\n- Only one of the last two loops ever does anything, because by then one of the lists has run out.\n- Using `<=` rather than `<` takes from the left list when two items are equal, so equal items stay in their original order.\n- Merge sort builds **new** lists as it goes, so it needs extra memory – unlike bubble sort and insertion sort.\n\nCommon mistakes in exam answers: merging lists that aren't next to each other, forgetting to keep each merged list in order, and not splitting all the way down to single items before merging."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Merge sort – see every split and merge",
      "code": "# merge_sort calls itself to sort each half - this is called recursion.\n# You don't need recursion for GCSE: just watch the order of the splits and merges.\n# The computer finishes the left half before it starts on the right half,\n# but the splits and merges are exactly the ones in the diagram above.\n\ndef merge(left, right):\n    result = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i = i + 1\n        else:\n            result.append(right[j])\n            j = j + 1\n    while i < len(left):\n        result.append(left[i])\n        i = i + 1\n    while j < len(right):\n        result.append(right[j])\n        j = j + 1\n    return result\n\ndef merge_sort(items):\n    if len(items) <= 1:\n        return items                  # one item: already sorted\n    mid = len(items) // 2\n    left = items[:mid]                # slicing works on lists just like strings\n    right = items[mid:]\n    print(\"Split\", items, \"into\", left, \"and\", right)\n    left = merge_sort(left)           # sort each half...\n    right = merge_sort(right)\n    result = merge(left, right)       # ...then merge them\n    print(\"Merge\", left, \"and\", right, \"into\", result)\n    return result\n\nnumbers = [6, 3, 8, 1, 5, 2, 7, 4]\nprint(\"Sorted:\", merge_sort(numbers))"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Merge two sorted lists",
      "prompt": "Write the **merge** step of merge sort. The user types two lists of whole numbers, each **already in order**, on two lines – the starter code reads them into `left` and `right`. Either line might be empty.\n\nMerge them into `result` using the method from the notes: compare the front items, take the smaller one (take from `left` if they are equal), and when one list runs out copy whatever is left of the other. Don't use `sort()` or `sorted()`.\n\nCount every comparison between a pair of items. Print the merged list, then `Comparisons: N`. For example, `1 3 6 8` and `2 4 5 7` print:\n```\n[1, 2, 3, 4, 5, 6, 7, 8]\nComparisons: 7\n```\nIf one list is empty, no comparisons are needed at all.",
      "starter": "left = []\nfor item in input(\"First sorted list: \").split():\n    left.append(int(item))\nright = []\nfor item in input(\"Second sorted list: \").split():\n    right.append(int(item))\n\nresult = []\ncomparisons = 0\ni = 0      # index of the front of left\nj = 0      # index of the front of right\n\n# Merge left and right into result here\n\n",
      "solution": "left = []\nfor item in input(\"First sorted list: \").split():\n    left.append(int(item))\nright = []\nfor item in input(\"Second sorted list: \").split():\n    right.append(int(item))\n\nresult = []\ncomparisons = 0\ni = 0      # index of the front of left\nj = 0      # index of the front of right\n\nwhile i < len(left) and j < len(right):\n    comparisons = comparisons + 1\n    if left[i] <= right[j]:\n        result.append(left[i])\n        i = i + 1\n    else:\n        result.append(right[j])\n        j = j + 1\nwhile i < len(left):\n    result.append(left[i])\n    i = i + 1\nwhile j < len(right):\n    result.append(right[j])\n    j = j + 1\n\nprint(result)\nprint(\"Comparisons: \" + str(comparisons))",
      "hint": "Add 1 to `comparisons` at the start of the body of `while i < len(left) and j < len(right):` – that's the only place two items are compared. Then use two more while loops to copy the leftovers.",
      "tests": [
        {
          "input": "1 3 6 8\n2 4 5 7",
          "expected": "[1, 2, 3, 4, 5, 6, 7, 8]\nComparisons: 7"
        },
        {
          "input": "1 2 3\n4 5 6",
          "expected": "[1, 2, 3, 4, 5, 6]\nComparisons: 3"
        },
        {
          "input": "5\n1 2 3 4",
          "expected": "[1, 2, 3, 4, 5]\nComparisons: 4"
        },
        {
          "input": "2 4 4\n4 9",
          "expected": "[2, 4, 4, 4, 9]\nComparisons: 3"
        },
        {
          "input": "\n3 7",
          "expected": "[3, 7]\nComparisons: 0"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Merge sort, round by round",
      "prompt": "Merge sort can also be written without a function that calls itself. Start with every number in its **own** list – that's where the splitting stage ends. Then, in each **round**, merge the 1st list with the 2nd, the 3rd with the 4th, and so on. If there's an odd list out at the end, it goes through to the next round unchanged. Stop when only one list is left.\n\nThe `merge` function from the last exercise is in the starter code. Print `groups` (the list of lists) at the start and after every round. For `6 3 8 1 5 2 7 4`:\n```\n[[6], [3], [8], [1], [5], [2], [7], [4]]\n[[3, 6], [1, 8], [2, 5], [4, 7]]\n[[1, 3, 6, 8], [2, 4, 5, 7]]\n[[1, 2, 3, 4, 5, 6, 7, 8]]\n```\nFor `5 1 4 2 3`, the `[3]` is the odd one out in the first two rounds:\n```\n[[5], [1], [4], [2], [3]]\n[[1, 5], [2, 4], [3]]\n[[1, 2, 4, 5], [3]]\n[[1, 2, 3, 4, 5]]\n```\nFor 8 items this gives exactly the merges in the diagram. For other lengths the groups can differ from splitting in half each time, but the method – and the sorted result – is the same.",
      "starter": "def merge(left, right):\n    result = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i = i + 1\n        else:\n            result.append(right[j])\n            j = j + 1\n    while i < len(left):\n        result.append(left[i])\n        i = i + 1\n    while j < len(right):\n        result.append(right[j])\n        j = j + 1\n    return result\n\n\nnumbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\ngroups = []\nfor number in numbers:\n    groups.append([number])      # every number in its own list\nprint(groups)\n\n# Each round: merge groups[0] with groups[1], groups[2] with groups[3], ...\n# Keep going while there is more than one group\n\n",
      "solution": "def merge(left, right):\n    result = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if left[i] <= right[j]:\n            result.append(left[i])\n            i = i + 1\n        else:\n            result.append(right[j])\n            j = j + 1\n    while i < len(left):\n        result.append(left[i])\n        i = i + 1\n    while j < len(right):\n        result.append(right[j])\n        j = j + 1\n    return result\n\n\nnumbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\ngroups = []\nfor number in numbers:\n    groups.append([number])      # every number in its own list\nprint(groups)\n\nwhile len(groups) > 1:\n    new_groups = []\n    for i in range(0, len(groups), 2):\n        if i + 1 < len(groups):\n            new_groups.append(merge(groups[i], groups[i + 1]))\n        else:\n            new_groups.append(groups[i])     # the odd one out\n    groups = new_groups\n    print(groups)",
      "hint": "Loop `while len(groups) > 1:`. Build the next round in a new list: `for i in range(0, len(groups), 2):` visits every other index. If `i + 1 < len(groups)` there's a partner to merge with, otherwise add `groups[i]` on its own. Then set `groups = new_groups` and print it.",
      "tests": [
        {
          "input": "6 3 8 1 5 2 7 4",
          "expected": "[[6], [3], [8], [1], [5], [2], [7], [4]]\n[[3, 6], [1, 8], [2, 5], [4, 7]]\n[[1, 3, 6, 8], [2, 4, 5, 7]]\n[[1, 2, 3, 4, 5, 6, 7, 8]]"
        },
        {
          "input": "5 1 4 2 3",
          "expected": "[[5], [1], [4], [2], [3]]\n[[1, 5], [2, 4], [3]]\n[[1, 2, 4, 5], [3]]\n[[1, 2, 3, 4, 5]]"
        },
        {
          "input": "9",
          "expected": "[[9]]"
        },
        {
          "input": "2 1",
          "expected": "[[2], [1]]\n[[1, 2]]"
        },
        {
          "input": "3 3 1 2 2 1",
          "expected": "[[3], [3], [1], [2], [2], [1]]\n[[3, 3], [1, 2], [1, 2]]\n[[1, 2, 3, 3], [1, 2]]\n[[1, 1, 2, 2, 3, 3]]"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "What is the first stage of a merge sort?",
      "options": [
        "Compare the first two items and swap them if they are in the wrong order",
        "Check that the list is already sorted",
        "Split the list in half repeatedly until each sub-list contains one item",
        "Insert the second item into the correct place in the sorted part"
      ],
      "answer": 2,
      "explanation": "Merge sort divides first: it keeps halving the list until every sub-list has one item, then merges pairs back together in order. Swapping neighbours is bubble sort and inserting into a sorted part is insertion sort. Needing a sorted list is the pre-requisite for binary search – no sorting algorithm needs it."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Bubble vs insertion vs merge\nHere's bubble sort again, so you can compare the shape of the code:\n\n```\nswapped = True\nwhile swapped:\n    swapped = False\n    for i in range(len(items) - 1):\n        if items[i] > items[i + 1]:\n            items[i], items[i + 1] = items[i + 1], items[i]\n            swapped = True\n```\n\nHow to recognise each algorithm from code or pseudocode:\n\n- **Bubble sort** compares **neighbours** (`items[i]` and `items[i + 1]`) and **swaps** them, inside a loop that repeats until a pass makes no swaps.\n- **Insertion sort** has a `for` loop that picks the next item, with a `while` loop inside it that **shifts** bigger items to the right.\n- **Merge sort** **splits** the list into halves (often with a function that calls itself) and has a **merge** step that builds a new list from two sorted ones.\n\n## How much work does each one do?\nIn the worst case (a list in reverse order), bubble sort and insertion sort both make about *n* × *n* ÷ 2 comparisons for a list of *n* items. Merge sort makes at most about *n* × log₂*n*, because a list can only be halved about log₂*n* times before every piece has one item. (log₂*n* is how many times you can halve *n* before you reach 1 – for 1,000 it's about 10.)\n\n```\nitems       bubble / insertion      merge sort\n(n)         worst case              at most about\n10                       45                     33\n100                   4,950                    664\n1,000               499,500                  9,966\n1,000,000   499,999,500,000             19,931,569\n```\n\nDoubling the length of a list roughly **quadruples** the work for bubble sort and insertion sort, but only a little more than doubles it for merge sort. For big lists the difference is enormous.\n\n## Which one should I use?\n**Bubble sort**\n\n- Very simple to understand and to code.\n- Sorts in place, so it needs no extra memory.\n- If it stops after a pass with no swaps, an already-sorted list takes just one pass.\n- Very slow on large lists – the least efficient of the three.\n\n**Insertion sort**\n\n- Simple to code, and also sorts in place.\n- Very quick on small lists and on lists that are **already nearly sorted**: a sorted list needs just *n* − 1 comparisons and no shifts at all.\n- Can sort data as it arrives – each new item is inserted into place.\n- Slow on large, jumbled lists, although usually quicker than bubble sort.\n\n**Merge sort**\n\n- Much quicker on **large** lists, and takes a similar time whatever order the list starts in.\n- Needs **extra memory** for the new lists it creates while merging.\n- Harder to code. On a tiny or nearly sorted list it can be slower than insertion sort, because it still splits and merges everything.\n\nExam tips: \"describe\" questions want the steps in words. For insertion sort, mention the **sorted and unsorted parts** and inserting each item into the correct place. For merge sort, mention **splitting until each list has one item** and **merging pairs of lists in order**. And remember: binary search needs a sorted list, but none of the sorting algorithms has a pre-requisite."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Race the algorithms – count the comparisons",
      "code": "import random\n\n# Every sort below compares items using bigger(), so it can count the comparisons.\ncomparisons = 0\n\ndef bigger(a, b):\n    global comparisons\n    comparisons = comparisons + 1\n    return a > b\n\ndef bubble_sort(items):\n    swapped = True\n    while swapped:\n        swapped = False\n        for i in range(len(items) - 1):\n            if bigger(items[i], items[i + 1]):\n                items[i], items[i + 1] = items[i + 1], items[i]\n                swapped = True\n\ndef insertion_sort(items):\n    for i in range(1, len(items)):\n        current = items[i]\n        position = i\n        while position > 0 and bigger(items[position - 1], current):\n            items[position] = items[position - 1]\n            position = position - 1\n        items[position] = current\n\ndef merge(left, right):\n    result = []\n    i = 0\n    j = 0\n    while i < len(left) and j < len(right):\n        if bigger(left[i], right[j]):\n            result.append(right[j])\n            j = j + 1\n        else:\n            result.append(left[i])\n            i = i + 1\n    return result + left[i:] + right[j:]     # add whatever is left over\n\ndef merge_sort(items):\n    if len(items) <= 1:\n        return items\n    mid = len(items) // 2\n    return merge(merge_sort(items[:mid]), merge_sort(items[mid:]))\n\ndef race(description, data):\n    global comparisons\n    print(description)\n    comparisons = 0\n    bubble_sort(data[:])          # data[:] is a copy, so every sort gets the same list\n    print(\"  Bubble sort:   \", comparisons, \"comparisons\")\n    comparisons = 0\n    insertion_sort(data[:])\n    print(\"  Insertion sort:\", comparisons, \"comparisons\")\n    comparisons = 0\n    merge_sort(data[:])\n    print(\"  Merge sort:    \", comparisons, \"comparisons\")\n\nSIZE = 200      # try 10, 50 or 1000 (1000 takes a few seconds)\n\njumbled = []\nfor i in range(SIZE):\n    jumbled.append(random.randint(1, 1000))\nin_order = list(range(SIZE))\nbackwards = list(range(SIZE, 0, -1))\n\nrace(\"Random order\", jumbled)\nrace(\"Already sorted\", in_order)\nrace(\"Reverse order\", backwards)"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Count the work",
      "prompt": "How much work does insertion sort really do? The starter code is a working insertion sort. Add code so that it counts:\n\n- **comparisons** – every time `current` is compared with an item in the sorted part\n- **shifts** – every time an item is moved one place to the right\n\nIt already prints the sorted list and both counts. For `5 4 3 2 1` the output should be:\n```\n[1, 2, 3, 4, 5]\nComparisons: 10\nShifts: 10\n```\nFor `1 2 3 4 5` (already sorted) it's 4 comparisons and 0 shifts – each item is compared once with its left-hand neighbour and stays put.\n\nBe careful: a comparison that finds the item is **not** bigger still counts, but when `position` reaches 0 there is nothing left to compare with, so no comparison happens.",
      "starter": "numbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\ncomparisons = 0\nshifts = 0\nfor i in range(1, len(numbers)):\n    current = numbers[i]\n    position = i\n    while position > 0 and numbers[position - 1] > current:\n        numbers[position] = numbers[position - 1]\n        position = position - 1\n    numbers[position] = current\n\nprint(numbers)\nprint(\"Comparisons: \" + str(comparisons))\nprint(\"Shifts: \" + str(shifts))\n",
      "solution": "numbers = []\nfor item in input(\"Numbers: \").split():\n    numbers.append(int(item))\n\ncomparisons = 0\nshifts = 0\nfor i in range(1, len(numbers)):\n    current = numbers[i]\n    position = i\n    while position > 0 and numbers[position - 1] > current:\n        comparisons = comparisons + 1      # this comparison was True\n        numbers[position] = numbers[position - 1]\n        shifts = shifts + 1\n        position = position - 1\n    if position > 0:\n        comparisons = comparisons + 1      # the comparison that stopped the loop\n    numbers[position] = current\n\nprint(numbers)\nprint(\"Comparisons: \" + str(comparisons))\nprint(\"Shifts: \" + str(shifts))",
      "hint": "Shifts are easy: add 1 inside the while loop. For comparisons, every pass of the while loop came from a comparison that was True, so add 1 there too. The loop stops either because `position` reached 0 (no comparison) or because a comparison was False – so after the while loop, `if position > 0:` add 1 more.",
      "tests": [
        {
          "input": "5 4 3 2 1",
          "expected": "[1, 2, 3, 4, 5]\nComparisons: 10\nShifts: 10"
        },
        {
          "input": "1 2 3 4 5",
          "expected": "[1, 2, 3, 4, 5]\nComparisons: 4\nShifts: 0"
        },
        {
          "input": "2 1 3 5 4",
          "expected": "[1, 2, 3, 4, 5]\nComparisons: 5\nShifts: 2"
        },
        {
          "input": "4 1 3 2",
          "expected": "[1, 2, 3, 4]\nComparisons: 6\nShifts: 4"
        },
        {
          "input": "3 3 3",
          "expected": "[3, 3, 3]\nComparisons: 2\nShifts: 0"
        },
        {
          "input": "8",
          "expected": "[8]\nComparisons: 0\nShifts: 0"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Leaderboard",
      "prompt": "Insertion sort can sort records too. The starter code keeps asking for a player's name until the user types `done`, asks for each player's score, and stores every player as a dictionary like `{\"name\": \"Ava\", \"score\": 32}` in the list `players`.\n\nUse an **insertion sort** to put the players in order of score, **highest first** (no `sort()` or `sorted()`). Players with the same score must stay in the order they were entered – so a player only moves past someone with a **lower** score.\n\nThen print the leaderboard. For example, entering Ben 40, Ava 40, Zara 45 and Kit 12 prints:\n```\n1. Zara 45\n2. Ben 40\n3. Ava 40\n4. Kit 12\n```\nIf no players were entered, print `No players`.",
      "starter": "players = []\nname = input(\"Name (or done): \")\nwhile name != \"done\":\n    score = int(input(\"Score: \"))\n    players.append({\"name\": name, \"score\": score})\n    name = input(\"Name (or done): \")\n\n# Insertion sort: highest score first\n\n# Print the leaderboard\n\n",
      "solution": "players = []\nname = input(\"Name (or done): \")\nwhile name != \"done\":\n    score = int(input(\"Score: \"))\n    players.append({\"name\": name, \"score\": score})\n    name = input(\"Name (or done): \")\n\nfor i in range(1, len(players)):\n    current = players[i]\n    position = i\n    while position > 0 and players[position - 1][\"score\"] < current[\"score\"]:\n        players[position] = players[position - 1]\n        position = position - 1\n    players[position] = current\n\nif len(players) == 0:\n    print(\"No players\")\nelse:\n    for i in range(len(players)):\n        print(str(i + 1) + \". \" + players[i][\"name\"] + \" \" + str(players[i][\"score\"]))",
      "hint": "It's the usual insertion sort, but each item is a dictionary, so compare `players[position - 1][\"score\"] < current[\"score\"]`. Using `<` instead of `>` puts the highest first, and because equal scores never move past each other, ties stay in the order they were entered.",
      "tests": [
        {
          "input": "Ben\n40\nAva\n40\nZara\n45\nKit\n12\ndone",
          "expected": "1. Zara 45\n2. Ben 40\n3. Ava 40\n4. Kit 12"
        },
        {
          "input": "done",
          "expected": "No players"
        },
        {
          "input": "Sol\n7\ndone",
          "expected": "1. Sol 7"
        },
        {
          "input": "A\n1\nB\n2\nC\n3\nD\n4\ndone",
          "expected": "1. D 4\n2. C 3\n3. B 2\n4. A 1"
        },
        {
          "input": "Ann\n0\nBo\n5\nCy\n0\ndone",
          "expected": "1. Bo 5\n2. Ann 0\n3. Cy 0"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Which statement about bubble sort, insertion sort and merge sort is true?",
      "options": [
        "Merge sort uses less memory than bubble sort",
        "Bubble sort is quicker than merge sort on a list of a million random numbers",
        "Merge sort only works if the list is partly sorted first",
        "Insertion sort is very efficient on a list that is already nearly sorted"
      ],
      "answer": 3,
      "explanation": "On a nearly sorted list most items are compared once and barely move, so insertion sort finishes quickly. Merge sort needs extra memory for the lists it builds (bubble sort sorts in place), it is far quicker than bubble sort on large lists, and like every sorting algorithm it has no pre-requisite about the order of the data."
    }
  ]
});

// The order students meet the lessons in (the "Next lesson" link follows it).
const LESSON_ORDER = ["hello-python","numbers-casting","selection","boolean-logic","loops","while-loops","strings","ciphers","lists","nested-loops-2d","records","functions","subprograms-scope","random-numbers","robust","debugging-testing","files","search-sort","more-sorting","erl-to-python","project-quiz"];
LESSON_TEMPLATES.sort((a, b) => LESSON_ORDER.indexOf(a.slug) - LESSON_ORDER.indexOf(b.slug));
// --- End of more lessons ---

if (typeof module !== "undefined") module.exports = { LESSON_TEMPLATES };
