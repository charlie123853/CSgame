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
      "body": "## The three operators\n**and** is True only when **both** sides are True. It behaves like an **AND gate** (drawn as a D shape): the output is 1 only when both inputs are 1.\n\n```\nA  B | A AND B\n0  0 |    0\n0  1 |    0\n1  0 |    0\n1  1 |    1\n```\n\n**or** is True when **at least one** side is True. It behaves like an **OR gate** (curved at the back, pointed at the front).\n\n```\nA  B | A OR B\n0  0 |   0\n0  1 |   1\n1  0 |   1\n1  1 |   1\n```\n\n**not** flips a single value: `not True` is `False`. It behaves like a **NOT gate** (a triangle with a small circle on the output), which has only one input.\n\n```\nA | NOT A\n0 |   1\n1 |   0\n```\n\n## Truth tables\nA **truth table** shows the output for **every possible combination** of inputs. With *n* inputs there are 2ⁿ rows: 2 inputs give 4 rows and 3 inputs give 8 rows. List the inputs in binary counting order (000, 001, 010 … 111) and you will never miss one.\n\nFor a logic diagram with more than one gate, add a column for the output of each gate. Here is `Q = (A AND B) OR NOT C`:\n\n```\nA  B  C | A AND B | NOT C | Q\n0  0  0 |    0    |   1   | 1\n0  0  1 |    0    |   0   | 0\n0  1  0 |    0    |   1   | 1\n0  1  1 |    0    |   0   | 0\n1  0  0 |    0    |   1   | 1\n1  0  1 |    0    |   0   | 0\n1  1  0 |    1    |   1   | 1\n1  1  1 |    1    |   0   | 1\n```\n\nIn Python the whole circuit is one line: `q = (a and b) or not c`.\n\nA computer can try every combination of inputs for you. `for a in [False, True]:` runs its indented code twice – once with `a` set to `False` and once with it set to `True`. Put a second loop for `b` *inside* the first (a **nested** loop) and the innermost code runs 2 × 2 = 4 times – once for each row of a 2-input truth table. The examples below do exactly this. (The Loops lesson covers `for` loops in full.)\n\nExam tip: when you complete a truth table from a logic diagram, fill in the output of each gate in its own column first, then combine them. It's much harder to make a mistake."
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
      "body": "## Combining conditions\nReal rules often join several conditions together. A theme park gives a **discount** to children under 12 and to people aged 65 or over – but **not** at weekends:\n\n```\nif (age < 12 or age >= 65) and day != \"Saturday\" and day != \"Sunday\":\n    print(\"Discount\")\nelse:\n    print(\"Full price\")\n```\n\nThe brackets matter. Without them `and` is worked out first, so the condition would mean `age < 12 or (age >= 65 and day != \"Saturday\" and day != \"Sunday\")` – and a 7-year-old would get the discount on a Sunday.\n\nThe same thing in Exam Reference Language:\n\n```\nif (age < 12 OR age >= 65) AND day != \"Saturday\" AND day != \"Sunday\" then\n    print(\"Discount\")\nelse\n    print(\"Full price\")\nendif\n```\n\n## Precedence: what gets worked out first?\nPython works out a condition in this order:\n\n1. Brackets\n2. Arithmetic (`*`, `%`, `+` …), then comparisons (`==`, `!=`, `<`, `>=` …)\n3. `not`\n4. `and`\n5. `or`\n\nSo `True or False and False` means `True or (False and False)`, which is `True`. And `not a and b` means `(not a) and b` – **not** `not (a and b)`. When in doubt, **add brackets**: they make your meaning clear to Python and to the examiner, and they never hurt.\n\n## Common mistakes\n- `if colour == \"red\" or \"blue\":` is **always** True! Python reads it as `(colour == \"red\") or \"blue\"`, and a non-empty string such as `\"blue\"` counts as True. Each side of `or` must be a complete condition: `colour == \"red\" or colour == \"blue\"`.\n- Using `=` (assignment) instead of `==` (comparison) inside a condition – that's a syntax error in Python.\n- Getting the opposite of a range check wrong. *Inside* the range is `age >= 13 and age <= 19`; *outside* it is `age < 13 or age > 19`. When you flip the comparisons, `and` becomes `or`.\n- `day != \"Saturday\" or day != \"Sunday\"` is also **always** True, because every day is different from at least one of them. \"Not Saturday and not Sunday\" needs `and`.\n- Thinking `not (a and b)` is the same as `not a and not b`. Try both with `a = True` and `b = False` – they give different answers."
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Teenager?",
      "prompt": "Ask for an age and print whether the person is a teenager (13 to 19 inclusive). Print the **Boolean value of the condition itself** – don't use `if` – so the output is exactly `True` or `False`.\n\nFor example, an age of `15` prints `True` and an age of `20` prints `False`.",
      "starter": "age = int(input(\"Age: \"))\n",
      "solution": "age = int(input(\"Age: \"))\nprint(age >= 13 and age <= 19)",
      "hint": "Write the condition with >= and <= joined by and, and put the whole condition inside print(...) instead of using an if. Check both boundaries: 13 and 19 are teenagers, but 12 and 20 are not.",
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
      "hint": "Read b and c exactly the same way as a. Then turn the expression into Python, keeping the brackets – without them, a and b or c means (a and b) or c, which would set the alarm off when it isn't armed! Finally, int(True) is 1 and int(False) is 0.",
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
      "hint": "There are two ways to be allowed, joined by or. The second way has two parts joined by and – put brackets round those two parts. Watch the boundaries: exactly 140 cm, or exactly 120 cm with an adult, is allowed.",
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
      "prompt": "Ask for a year and print `Leap year` or `Not a leap year`.\n\nThe rule: a year is a leap year if it divides exactly by 4 **and not** by 100 – **or** if it divides exactly by 400. So 2024 and 2000 are leap years, but 2023 and 1900 are not.\n\nTry to write the test as a **single** `if` condition using `and`, `or` and brackets. Remember that `year % 4 == 0` is True when `year` divides exactly by 4 (in Exam Reference Language that's `year MOD 4 == 0`).",
      "starter": "year = int(input(\"Year: \"))\n",
      "solution": "year = int(input(\"Year: \"))\nif (year % 4 == 0 and year % 100 != 0) or year % 400 == 0:\n    print(\"Leap year\")\nelse:\n    print(\"Not a leap year\")",
      "hint": "\"Not by 100\" means the remainder when you divide by 100 is not 0 – use !=. Put brackets round the two parts joined by and, then join the 400 rule on with or. Test all four example years – 1900 is the tricky one.",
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
      "prompt": "A password is checked against three rules:\n- it has **at least 8** characters\n- it contains an **upper-case letter**\n- it contains a **digit**\n\nAsk for a password, then print:\n- `Strong` if it meets all three rules\n- `Medium` if it has at least 8 characters and meets **one** of the other two rules\n- `Weak` otherwise\n\nUse two Boolean **flags**, `has_upper` and `has_digit`, which start as `False`. Loop through the characters with `for ch in password:` – the indented code runs once for each character, with `ch` holding that character – and set a flag to `True` when you find a match: `ch.isupper()` is `True` if `ch` is an upper-case letter, and `ch.isdigit()` is `True` if it is a digit.\n\nFor example, `Password1` is `Strong`, `password1` is `Medium` and `Pass1` is `Weak`.",
      "starter": "password = input(\"Password: \")\nhas_upper = False\nhas_digit = False\n",
      "solution": "password = input(\"Password: \")\nhas_upper = False\nhas_digit = False\nfor ch in password:\n    if ch.isupper():\n        has_upper = True\n    if ch.isdigit():\n        has_digit = True\nlong_enough = len(password) >= 8\nif long_enough and has_upper and has_digit:\n    print(\"Strong\")\nelif long_enough and (has_upper or has_digit):\n    print(\"Medium\")\nelse:\n    print(\"Weak\")",
      "hint": "After the loop, store len(password) >= 8 in a variable such as long_enough. Check for Strong first, then Medium. Medium mixes and with or, so it needs brackets: long enough, and at least one of the two flags.",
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
        "False",
        "True",
        "1",
        "An error"
      ],
      "answer": 1,
      "explanation": "and is worked out before or, so this is True or (False and False) = True or False = True. Working strictly left to right would wrongly give (True or False) and False = False."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Why does `if colour == \"red\" or \"blue\":` run its code even when colour is \"green\"?",
      "options": [
        "or only ever checks the first condition",
        "\"blue\" is treated as the name of a variable, and variables are True until you change them",
        "It doesn't – the condition is written correctly",
        "Python reads it as (colour == \"red\") or \"blue\", and a non-empty string like \"blue\" counts as True"
      ],
      "answer": 3,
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
      "body": "## Condition-controlled iteration\nA `while` loop repeats its indented block **as long as its condition is True**. The condition is checked **before every pass** – including the very first one – so if it is False to begin with, the body never runs at all.\n\n```\nbalance = 100\nyears = 0\nwhile balance < 200:\n    balance = balance * 1.1\n    years = years + 1\nprint(years)\n```\n\nUse a **for** loop when you know how many times to repeat (*count-controlled* iteration). Use a **while** loop when you don't know in advance (*condition-controlled* iteration): \"until the user types quit\", \"until the balance doubles\", \"until the input is valid\".\n\nEvery working while loop has three parts:\n\n1. **Initialise** – give the variables in the condition a starting value before the loop\n2. **Condition** – checked before each pass\n3. **Update** – a line inside the loop that changes something in the condition, so that it eventually becomes False\n\nIn OCR Exam Reference Language a while loop is closed with `endwhile`:\n\n```\nx = 1\nwhile x < 20\n    x = x * 3\nendwhile\nprint(x)\n```\n\n## Tracing a while loop\nA **trace table** records the value of each variable every time it changes. For the program above:\n\n```\nx   | x < 20? | output\n1   | True    |\n3   | True    |\n9   | True    |\n27  | False   |\n    |         | 27\n```\n\nThe condition is only checked at the **start** of each pass. x went past 20 *inside* the loop, so the output is 27 – not 9, the last value below 20. That's a favourite exam trap."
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
      "body": "## break\n`break` jumps straight out of the loop it is in. It is often paired with `while True:`, a loop that would otherwise run forever:\n\n```\nwhile True:\n    word = input(\"Word (or quit): \")\n    if word == \"quit\":\n        break\n    print(word.upper())\nprint(\"Bye\")\n```\n\nThis is the neatest way to get do…until behaviour in Python: the body runs at least once and the check happens after the input. OCR Exam Reference Language has no `break`, so in written exam answers stop your loops with their condition – often using a Boolean flag such as `found = False` with `while not found`.\n\n## Avoiding infinite loops\nAn **infinite loop** never stops, so your program never finishes. Typical causes:\n\n- **No update** – nothing inside the loop changes the condition.\n- **The update goes the wrong way** – `while n > 0:` with `n = n + 1`.\n- **The condition jumps past its target** – starting at 0, `while n != 10:` with `n = n + 3` visits 9 then 12 and never equals 10. Writing `while n < 10:` is safer.\n- **The sentinel never matches** – e.g. checking for `\"Quit\"` when the user types `quit`. Comparing strings is case-sensitive.\n\nExam tip: before you finish any while loop, ask yourself *\"which line makes this condition become False?\"* If you can't point to one, the loop is infinite."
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
      "hint": "The loop should only run if halving the height would still give at least 1 cm – so the condition needs height // 2. Inside the loop, update the height first, then count the bounce and print it. A starting height of 1 shouldn't print any heights.",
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
      "prompt": "Here is a design in Exam Reference Language for a loop that asks for a PIN until it is 4 characters long:\n```\nattempts = 0\ndo\n    pin = input(\"Enter PIN\")\n    attempts = attempts + 1\nuntil pin.length == 4\n```\nWrite it in Python (`pin.length` is `len(pin)` in Python) with one extra rule: every character must be a digit. `pin.isdigit()` is `True` only if the string isn't empty and every character is a digit.\n\nEach time the PIN is invalid, print `PIN must be 4 digits`. When it is valid, print `PIN accepted (attempt N)`. Keep the PIN as a **string** – `0042` is a valid PIN.\n\nFor example, the inputs `12a4` then `2580` print:\n```\nPIN must be 4 digits\nPIN accepted (attempt 2)\n```",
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
      "prompt": "A two-player guessing game. Player 1 types the secret number, then player 2 has **at most 5 guesses**.\n\nAfter each wrong guess – including the fifth – print `Too low` or `Too high`. If a guess is right, print `Correct! Guesses: N` and stop asking. If all 5 guesses are wrong, print `Out of guesses! The number was N`.\n\nFor example, secret `50` followed by the guesses `25`, `75`, `50` prints:\n```\nToo low\nToo high\nCorrect! Guesses: 3\n```\nDon't ask for a sixth guess – the tests only type five!",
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
        "1",
        "10",
        "0",
        "It never stops"
      ],
      "answer": 2,
      "explanation": "A while loop checks its condition before the first pass. 10 < 10 is False, so the body is skipped completely. A do…until loop would have run once, because it checks at the end."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Which statement about a `do … until` loop in OCR Exam Reference Language is true?",
      "options": [
        "It keeps repeating while its condition is True",
        "The body always runs at least once",
        "The condition is checked before the first pass",
        "Python has a do…until loop as well"
      ],
      "answer": 1,
      "explanation": "The condition is checked at the end of each pass, so the body runs at least once, and the loop stops as soon as the condition becomes True. Python has no do…until – use while True with break, or flip the condition."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "n starts at 0. Why does `while n != 10:` with `n = n + 3` inside it never stop?",
      "options": [
        "n never changes",
        "!= can't be used in a while condition",
        "It does stop – when n reaches 12",
        "n goes 0, 3, 6, 9, 12 … and is never exactly 10"
      ],
      "answer": 3,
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
      "body": "## Loops inside loops\nA **nested loop** is a loop inside another loop. The **inner loop runs all the way through for every single pass of the outer loop**.\n\n```\nfor i in range(1, 3):\n    for j in range(1, 4):\n        print(i, j)\n```\n\nTrace table:\n\n```\ni | j | output\n1 | 1 | 1 1\n1 | 2 | 1 2\n1 | 3 | 1 3\n2 | 1 | 2 1\n2 | 2 | 2 2\n2 | 3 | 2 3\n```\n\nThe outer loop runs 2 times and the inner loop runs 3 times on each of those passes, so `print` runs 2 × 3 = 6 times. Notice that j starts again from 1 every time i changes.\n\nHere is the same program in Exam Reference Language. Each loop has its own `next`, and the inner loop must be closed first:\n\n```\nfor i = 1 to 2\n    for j = 1 to 3\n        print(str(i) + \" \" + str(j))\n    next j\nnext i\n```\n\nNotice that `for i = 1 to 2` *includes* 2, whereas Python's `range(1, 3)` stops before 3.\n\n## Printing patterns\n`print()` normally moves on to a new line. Add `end=\"\"` to stay on the same line, then use an empty `print()` to finish the row:\n\n```\nfor row in range(3):\n    for col in range(5):\n        print(\"*\", end=\"\")\n    print()\n```\n\nThat prints 3 rows of 5 stars. Think of the **outer loop as the rows** and the **inner loop as the columns**. If the inner loop's range depends on the outer loop variable – for example `range(row + 1)` – each row is a different length, and you can draw triangles."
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
      "hint": "The outer loop counts the rows from 1 up to and including rows – so what goes in its range()? On row r the inner loop must print r stars. Don't forget the empty print() after the inner loop to start a new line.",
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
      "title": "Chequerboard",
      "prompt": "Ask for a size n and print an n × n chequerboard pattern made of `#` and `.` characters, with no spaces. The **top-left** square is `#`, and the squares alternate along every row and down every column.\n\nFor example, `4` prints:\n```\n#.#.\n.#.#\n#.#.\n.#.#\n```\nand `3` prints:\n```\n#.#\n.#.\n#.#\n```",
      "starter": "n = int(input(\"Size: \"))\n",
      "solution": "n = int(input(\"Size: \"))\nfor row in range(n):\n    for col in range(n):\n        if (row + col) % 2 == 0:\n            print(\"#\", end=\"\")\n        else:\n            print(\".\", end=\"\")\n    print()",
      "hint": "Number the rows and columns from 0. Look at the squares that are # – what do you notice about row + col for each of them? An if/else inside the inner loop can choose which character to print with end=\"\".",
      "tests": [
        {
          "input": "4",
          "expected": "#.#.\n.#.#\n#.#.\n.#.#"
        },
        {
          "input": "3",
          "expected": "#.#\n.#.\n#.#"
        },
        {
          "input": "1",
          "expected": "#"
        },
        {
          "input": "2",
          "expected": "#.\n.#"
        },
        {
          "input": "5",
          "expected": "#.#.#\n.#.#.\n#.#.#\n.#.#.\n#.#.#"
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
        "7",
        "4",
        "12",
        "3"
      ],
      "answer": 2,
      "explanation": "The inner loop runs 4 times for each of the 3 passes of the outer loop: 3 × 4 = 12. Adding them (7) is a common mistake."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "`grid = [[5, 8, 2], [7, 1, 9]]`. What is `grid[1][0]`?",
      "options": [
        "8",
        "7",
        "5",
        "An IndexError"
      ],
      "answer": 1,
      "explanation": "grid[1] is the second row, [7, 1, 9], and [0] picks its first item: 7. 8 is grid[0][1] – the row and column swapped."
    },
    {
      "id": "q3",
      "type": "question",
      "question": "An OCR Exam Reference Language program declares `array board[3,3]`, with indexes starting at 0. Which line puts \"X\" in the centre square?",
      "options": [
        "board[2,2] = \"X\"",
        "board[3,3] = \"X\"",
        "board(1,1) = \"X\"",
        "board[1,1] = \"X\""
      ],
      "answer": 3,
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
  "slug": "subprograms-scope",
  "title": "Sub programs in depth: parameters, return values and scope",
  "spec": "2.2 / 2.3",
  "emoji": "🧱",
  "summary": "Go deeper with procedures and functions: parameters and arguments, return values, local and global scope, decomposing a big problem into sub programs, and writing code that is easy to maintain.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Sub programs: procedures and functions\nA **sub program** is a named block of code that does one job. You write it once, then **call** it by name whenever you need it. When a sub program is called, the program jumps to it, runs its code, then carries on from the line after the call.\n\nThere are two kinds:\n\n- A **procedure** carries out a task but does **not** return a value – for example, printing a menu.\n- A **function** carries out a task and **returns** a value to the code that called it – for example, working out a price.\n\nOCR Exam Reference Language uses different keywords for each:\n\n```\n// Exam Reference Language\nprocedure showMenu()\n    print(\"1. Play\")\n    print(\"2. Quit\")\nendprocedure\n\nfunction triple(number)\n    return number * 3\nendfunction\n\nshowMenu()\ny = triple(7)\n```\n\nPython uses `def` for both. The only difference is whether there is a `return` line:\n\n```\n# Python\ndef show_menu():\n    print(\"1. Play\")\n    print(\"2. Quit\")\n\ndef triple(number):\n    return number * 3\n\nshow_menu()\ny = triple(7)\n```\n\nA sub program must be **defined before it is called**, so put your `def` blocks at the top of the program and the main program underneath.\n\n## Parameters and arguments\nThese two words are easy to mix up – and exam questions love to ask about them.\n\n- A **parameter** is a variable named in the brackets of the sub program's **definition**. It receives a value when the sub program is called.\n- An **argument** is the actual value **passed in** when the sub program is **called**.\n\n```\ndef total_cost(price, quantity):    # price and quantity are parameters\n    return price * quantity\n\nbill = total_cost(2.5, 4)           # 2.5 and 4 are arguments\n```\n\nArguments are matched to parameters **by position**: the first argument goes into the first parameter, the second into the second, and so on. So `total_cost(2.5, 4)` runs with `price = 2.5` and `quantity = 4`. Swap them round and you'd get a different meaning – order matters.\n\nPass the wrong number of arguments and Python stops with an error:\n\n```\nTypeError: total_cost() missing 1 required positional argument: 'quantity'\n```\n\nAn argument can be a value, a variable or a whole expression – `total_cost(item_price, 2 * boxes)` is fine. The variable you pass in does **not** need the same name as the parameter."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Returning a value\n`return` does two jobs: it sends a value back to the line that called the function, **and** it ends the function straight away. The value that comes back can be stored, printed, or used in a calculation or condition – anywhere you could write a value:\n\n```\ndef triple(number):\n    return number * 3\n\na = triple(4)                    # stored: a is 12\nprint(triple(5))                 # printed: 15\ntotal = triple(2) + triple(3)    # used in a calculation: 6 + 9 = 15\nif triple(a) > 30:               # used in a condition: 36 > 30\n    print(\"Big\")\n```\n\nA function that returns `True` or `False` reads really well in an `if` or `while`:\n\n```\ndef is_valid_age(age):\n    return age >= 0 and age <= 120\n\nage = int(input(\"Age: \"))\nwhile not is_valid_age(age):\n    print(\"Invalid age\")\n    age = int(input(\"Age: \"))\n```\n\nCommon mistakes:\n\n- **Printing instead of returning.** A function that only prints shows the answer on screen but gives nothing back. In Python a function without `return` gives back the special value `None`, so `x = add(2, 3)` would store `None`, not 5.\n- **Ignoring the returned value.** A line like `triple(5)` on its own works out 15 and then throws it away. Store it in a variable or use it.\n- **Code after `return`.** Lines after a `return` in the same block never run, because `return` ends the function.\n- **Returning too early in a loop.** `return` stops the whole function, not just the loop. That's exactly right in a search (\"found it – stop looking\"), but wrong if you meant to check every item first."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "print vs return – spot the difference",
      "code": "def add_and_print(a, b):\n    print(a + b)            # shows the answer, but gives nothing back\n\ndef add_and_return(a, b):\n    return a + b            # hands the answer back to the caller\n\nresult1 = add_and_print(2, 3)\nresult2 = add_and_return(2, 3)\nprint(\"result1 is\", result1)\nprint(\"result2 is\", result2)\nprint(\"result2 doubled is\", result2 * 2)\n\n# Now remove the # from the next line and run again. Why does it crash?\n# print(\"result1 doubled is\", result1 * 2)"
    },
    {
      "id": "q1",
      "type": "question",
      "question": "A program contains def total_cost(price, quantity): and later the line bill = total_cost(4.99, 3). Which are the arguments?",
      "options": [
        "price and quantity",
        "bill",
        "4.99 and 3",
        "total_cost"
      ],
      "answer": 2,
      "explanation": "Arguments are the actual values passed in when a sub program is called: 4.99 and 3. price and quantity are the parameters – the variables in the definition that receive those values. bill is the variable that stores the returned value."
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Fencing two fields",
      "prompt": "Write a function `perimeter(length, width)` that **returns** the perimeter of a rectangle: 2 × (length + width).\n\nThe program reads the length and width of two rectangular fields – four whole numbers, in the order *length 1, width 1, length 2, width 2*. Call your function **twice** (once for each field), then print three lines like this. For the inputs `3`, `4`, `5`, `2` the output is:\n\n```\nField 1: 14\nField 2: 14\nTotal fencing: 28\n```\n\nUse the values your function returns to work out the total – don't calculate the perimeters again.",
      "starter": "def perimeter(length, width):\n    # return the perimeter of the rectangle\n    return 0\n\nlength1 = int(input(\"Field 1 length: \"))\nwidth1 = int(input(\"Field 1 width: \"))\nlength2 = int(input(\"Field 2 length: \"))\nwidth2 = int(input(\"Field 2 width: \"))\n\n# Call perimeter twice, then print the three lines\n",
      "solution": "def perimeter(length, width):\n    return 2 * (length + width)\n\nlength1 = int(input(\"Field 1 length: \"))\nwidth1 = int(input(\"Field 1 width: \"))\nlength2 = int(input(\"Field 2 length: \"))\nwidth2 = int(input(\"Field 2 width: \"))\n\nfence1 = perimeter(length1, width1)\nfence2 = perimeter(length2, width2)\nprint(\"Field 1: \" + str(fence1))\nprint(\"Field 2: \" + str(fence2))\nprint(\"Total fencing: \" + str(fence1 + fence2))",
      "hint": "Inside the function: `return 2 * (length + width)`. In the main program store each result, e.g. `fence1 = perimeter(length1, width1)`, then print `fence1 + fence2` for the total.",
      "tests": [
        {
          "input": "3\n4\n5\n2",
          "expected": "Field 1: 14\nField 2: 14\nTotal fencing: 28"
        },
        {
          "input": "10\n10\n1\n1",
          "expected": "Field 1: 40\nField 2: 4\nTotal fencing: 44"
        },
        {
          "input": "0\n7\n100\n50",
          "expected": "Field 1: 14\nField 2: 300\nTotal fencing: 314"
        },
        {
          "input": "6\n2\n2\n6",
          "expected": "Field 1: 16\nField 2: 16\nTotal fencing: 32"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Leap years: a function that returns True or False",
      "prompt": "A year is a leap year if it divides exactly by 4 – **except** years that divide by 100, which are not leap years – **unless** they also divide by 400. So 2024 and 2000 are leap years, but 2023 and 1900 are not.\n\nWrite a function `is_leap_year(year)` that **returns** `True` or `False`. It must not print anything itself.\n\nThen write a main program that reads a year and uses your function in an `if` statement to print one of these, for example:\n\n```\n2024 is a leap year\n```\n\n```\n1900 is not a leap year\n```",
      "starter": "def is_leap_year(year):\n    # return True or False - don't print anything here\n    return False\n\nyear = int(input(\"Year: \"))\n",
      "solution": "def is_leap_year(year):\n    if year % 400 == 0:\n        return True\n    elif year % 100 == 0:\n        return False\n    elif year % 4 == 0:\n        return True\n    else:\n        return False\n\nyear = int(input(\"Year: \"))\nif is_leap_year(year):\n    print(str(year) + \" is a leap year\")\nelse:\n    print(str(year) + \" is not a leap year\")",
      "hint": "Check the most specific rule first: `if year % 400 == 0` return True, `elif year % 100 == 0` return False, `elif year % 4 == 0` return True, else return False. In the main program write `if is_leap_year(year):`.",
      "tests": [
        {
          "input": "2024",
          "expected": "2024 is a leap year"
        },
        {
          "input": "2023",
          "expected": "2023 is not a leap year"
        },
        {
          "input": "1900",
          "expected": "1900 is not a leap year"
        },
        {
          "input": "2000",
          "expected": "2000 is a leap year"
        },
        {
          "input": "2100",
          "expected": "2100 is not a leap year"
        },
        {
          "input": "1996",
          "expected": "1996 is a leap year"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "A banner procedure",
      "prompt": "Write a **procedure** `banner(message, symbol)` that prints the message inside a border made from the symbol. There is one space either side of the message, so every line is `len(message) + 4` characters long. For example, `banner(\"Hello!\", \"*\")` prints:\n\n```\n**********\n* Hello! *\n**********\n```\n\nThe main program reads a message and then a symbol. It calls `banner` with them, then calls `banner` **again** with the message `Game over` and the same symbol. So the inputs `Hi` and `#` print:\n\n```\n######\n# Hi #\n######\n#############\n# Game over #\n#############\n```\n\nNotice that the arguments in the main program (`text` and `char`) don't need the same names as the parameters (`message` and `symbol`).",
      "starter": "def banner(message, symbol):\n    # print the top border, the message line and the bottom border\n    print(message)\n\ntext = input(\"Message: \")\nchar = input(\"Symbol: \")\n",
      "solution": "def banner(message, symbol):\n    border = symbol * (len(message) + 4)\n    print(border)\n    print(symbol + \" \" + message + \" \" + symbol)\n    print(border)\n\ntext = input(\"Message: \")\nchar = input(\"Symbol: \")\nbanner(text, char)\nbanner(\"Game over\", char)",
      "hint": "`symbol * (len(message) + 4)` makes the top and bottom border. The middle line is `symbol + \" \" + message + \" \" + symbol`. A procedure is called on a line of its own: `banner(text, char)`.",
      "tests": [
        {
          "input": "Hi\n#",
          "expected": "######\n# Hi #\n######\n#############\n# Game over #\n#############"
        },
        {
          "input": "Hello!\n*",
          "expected": "**********\n* Hello! *\n**********\n*************\n* Game over *\n*************"
        },
        {
          "input": "Python rocks\n=",
          "expected": "================\n= Python rocks =\n================\n=============\n= Game over =\n============="
        },
        {
          "input": "A\n+",
          "expected": "+++++\n+ A +\n+++++\n+++++++++++++\n+ Game over +\n+++++++++++++"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Scope: local and global variables\nThe **scope** of a variable is the part of the program where it can be used.\n\n- A **local variable** is created inside a sub program – and its parameters are local too. It only exists while that sub program is running, and it can't be used anywhere else. Two different sub programs can each have a local variable called `total` without interfering with each other.\n- A **global variable** is created in the main program, outside every sub program, and can be used anywhere in the program.\n\nIn Exam Reference Language, variables inside a sub program are local, and a variable is made global with the keyword `global`:\n\n```\nglobal highScore = 0\n```\n\nPython lets a function **read** a global variable. But as soon as a function **assigns** to a variable, Python treats that name as local to the function – even if a global with the same name exists. This program crashes:\n\n```\nscore = 0\n\ndef add_point():\n    score = score + 1\n\nadd_point()\n```\n\n```\nUnboundLocalError: cannot access local variable 'score' where it is not associated with a value\n```\n\nWriting `global score` as the first line of the function would make it work – but there is a better way. **Pass the value in as a parameter and return the new value:**\n\n```\ndef add_point(score):\n    return score + 1\n\nscore = 0\nscore = add_point(score)\n```\n\n## Why are global variables discouraged?\n- **Any** line in the program can change a global, so when it ends up with the wrong value the bug is hard to track down.\n- A sub program that relies on a global can't be tested on its own or reused in another program – it only works if that global exists, with that exact name.\n- It's easy to clash with another variable of the same name, especially in a big program written by a team.\n- Local variables only take up memory while their sub program is running; globals take up memory for the whole run.\n\nValues that never change are the exception. A **constant** such as `VAT_RATE = 0.2` is fine at the top of a program. In Exam Reference Language you'd write `const VAT_RATE = 0.2`. Python has no `const` keyword, so programmers write constant names in CAPITALS to say \"don't change this\"."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Local and global variables in action",
      "code": "count = 10                      # a global variable\n\ndef show_local():\n    count = 99                  # a NEW local variable that happens to share the name\n    print(\"Inside show_local, count is\", count)\n\ndef show_global():\n    print(\"show_global can read the global:\", count)\n\ndef double(n):                  # n is a local variable (a parameter)\n    result = n * 2              # result is local too\n    return result\n\nshow_local()\nshow_global()\nprint(\"In the main program, count is still\", count)\nprint(\"double(count) returns\", double(count))\n\n# Try adding print(result) at the end. result only existed inside\n# double(), so you'll get a NameError."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "The main program sets x = 5, then calls a function change() whose only line is x = 10 (there is no global statement). Back in the main program, print(x) runs. What is printed?",
      "options": [
        "10",
        "Nothing – the program crashes",
        "15",
        "5"
      ],
      "answer": 3,
      "explanation": "x = 10 inside the function creates a new local variable called x that only exists inside change(). The global x is never touched, so the main program still prints 5."
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "No globals allowed",
      "prompt": "This program adds up league points from a string of results such as `WWDLW`, where `W` (win) = 3 points, `D` (draw) = 1 point and `L` (loss) = 0 points. It tries to change the global variable `points` inside a function, so it crashes with an `UnboundLocalError`.\n\nFix it **without** using `global`:\n\n1. Change `add_result` so it takes **two** parameters – the current points and one result letter – and **returns** the new number of points.\n2. In the loop, store the value it returns: `points = add_result(points, letter)`.\n\nThen write a second function `count_wins(results)` that **returns** how many `W`s are in the whole string, and use it to print the number of wins. For the input `WWDLW` the output is:\n\n```\nPoints: 10\nWins: 3\n```",
      "starter": "points = 0\n\ndef add_result(result):\n    if result == \"W\":\n        points = points + 3\n    elif result == \"D\":\n        points = points + 1\n\nresults = input(\"Results (e.g. WWDLW): \")\nfor letter in results:\n    add_result(letter)\nprint(\"Points: \" + str(points))\n",
      "solution": "def add_result(points, result):\n    if result == \"W\":\n        points = points + 3\n    elif result == \"D\":\n        points = points + 1\n    return points\n\ndef count_wins(results):\n    wins = 0\n    for letter in results:\n        if letter == \"W\":\n            wins = wins + 1\n    return wins\n\npoints = 0\nresults = input(\"Results (e.g. WWDLW): \")\nfor letter in results:\n    points = add_result(points, letter)\nprint(\"Points: \" + str(points))\nprint(\"Wins: \" + str(count_wins(results)))",
      "hint": "The new definition starts `def add_result(points, result):` and ends with `return points`. In `count_wins`, start a local variable `wins = 0`, loop through the string adding 1 for each \"W\", then return it.",
      "tests": [
        {
          "input": "WWDLW",
          "expected": "Points: 10\nWins: 3"
        },
        {
          "input": "LLL",
          "expected": "Points: 0\nWins: 0"
        },
        {
          "input": "DDDD",
          "expected": "Points: 4\nWins: 0"
        },
        {
          "input": "W",
          "expected": "Points: 3\nWins: 1"
        },
        {
          "input": "LDWDL",
          "expected": "Points: 5\nWins: 1"
        },
        {
          "input": "WWWWWWWWWW",
          "expected": "Points: 30\nWins: 10"
        }
      ]
    },
    {
      "id": "t4",
      "type": "text",
      "body": "## Decomposition\n**Decomposition** means breaking a big problem down into smaller sub-problems that are each easier to solve. In a program, each sub-problem usually becomes its own sub program.\n\nSay a cinema wants a program that asks for each customer's age, works out their ticket price and prints the total. Decomposed, it might look like this:\n\n```\nCinema tickets\n|-- get_age()                    asks for an age until it is valid (0 to 120)\n|-- ticket_price(age)            returns the price of one ticket for that age\n|-- print_receipt(count, total)  shows the number of tickets and the total\n```\n\nEach box becomes a sub program, and the main program just calls them in the right order:\n\n```\nCHILD_PRICE = 6       # under 16\nADULT_PRICE = 10\nSENIOR_PRICE = 7      # 65 and over\n\ndef get_age():\n    age = int(input(\"Age: \"))\n    while age < 0 or age > 120:\n        print(\"Invalid age\")\n        age = int(input(\"Age: \"))\n    return age\n\ndef ticket_price(age):\n    if age < 16:\n        return CHILD_PRICE\n    elif age >= 65:\n        return SENIOR_PRICE\n    else:\n        return ADULT_PRICE\n\ndef print_receipt(count, total):\n    print(\"Tickets:\", count)\n    print(\"Total: £\" + str(total))\n\n# Main program\npeople = int(input(\"How many people? \"))\ntotal = 0\nfor i in range(people):\n    age = get_age()\n    total = total + ticket_price(age)\nprint_receipt(people, total)\n```\n\nThe main program now reads almost like the plan. Benefits of decomposition and sub programs (a favourite exam question):\n\n- Each part is small, so it's easier to understand, write and **test on its own**.\n- Sub programs can be **reused** – called many times, or copied into other programs – so there's no repeated code.\n- Different programmers can work on different sub programs **at the same time**.\n- A bug only needs fixing in **one** place, and a change (like a new ticket price) only needs making in one place.\n\n## Writing maintainable code\n**Maintainability** is how easy it is for someone else – or you, in six months' time – to understand and change a program. Techniques you should be able to name and use:\n\n- **Meaningful identifiers** – `ticket_price(age)` explains itself; `tp(a)` doesn't.\n- **Comments** – explain what a sub program is for, or *why* a tricky line does what it does. They start with `#` in Python and `//` in Exam Reference Language.\n- **Indentation** – shows clearly which lines are inside a loop, an `if` or a sub program. Python insists on it; in Exam Reference Language it's still expected.\n- **Sub programs** – keep each one short and doing **one** job.\n- **Constants** – `CHILD_PRICE = 6` instead of a mystery `6` buried in the code, so a price change means editing one line.\n- **White space** – blank lines between sub programs make the structure easy to see.\n\nExam tip: if asked how to improve the maintainability of some code, name the technique **and** say where you'd use it – for example, \"rename the variable `x` to `totalCost` so its purpose is clear\"."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "The cinema program – try changing a price",
      "code": "CHILD_PRICE = 6       # under 16\nADULT_PRICE = 10\nSENIOR_PRICE = 7      # 65 and over\n\ndef ticket_price(age):\n    # Returns the price of one ticket for a customer of this age\n    if age < 16:\n        return CHILD_PRICE\n    elif age >= 65:\n        return SENIOR_PRICE\n    else:\n        return ADULT_PRICE\n\ndef print_receipt(count, total):\n    # Shows the number of tickets and the total cost\n    print(\"Tickets:\", count)\n    print(\"Total: £\" + str(total))\n\n# Main program. In the full version the ages come from get_age();\n# here they're in a list so the program runs without any typing.\nages = [15, 42, 70, 39]\ntotal = 0\nfor age in ages:\n    price = ticket_price(age)\n    print(\"Age\", age, \"pays £\" + str(price))\n    total = total + price\nprint_receipt(len(ages), total)"
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Why are programmers usually advised to avoid global variables?",
      "options": [
        "Global variables can only store whole numbers",
        "Any part of the program can change them, which makes bugs harder to find and sub programs harder to test and reuse",
        "Python does not allow global variables",
        "Global variables are deleted as soon as a sub program finishes"
      ],
      "answer": 1,
      "explanation": "Globals can be changed from anywhere, so tracking down where a wrong value came from is hard, and a sub program that depends on one can't be tested or reused on its own. Passing values in as parameters and returning results avoids this. (It's local variables that disappear when a sub program finishes.)"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Decompose it: test results",
      "prompt": "Write a program for a teacher, decomposed into three sub programs plus a main program.\n\n- `get_mark()` – a **function** with no parameters. It asks for a mark, and keeps asking until the mark is from 0 to 100, printing `Mark must be 0-100` each time it is out of range. It **returns** the valid mark as an integer.\n- `grade(mark)` – a **function** that returns `Distinction` for 80 or more, `Merit` for 60–79, `Pass` for 40–59 and `Fail` for anything below 40.\n- `show_result(name, mark)` – a **procedure** that prints the name, mark and grade like `Ava: 72 (Merit)`. It should call `grade`.\n\nThe main program asks how many students there are. For each student it reads a name, gets their mark with `get_mark()` and calls `show_result`. At the end it prints how many students passed (any grade except `Fail`), like `Passed: 2 of 3`.\n\nFor example, these inputs (one per line): `3`, `Ava`, `72`, `Ben`, `105`, `38`, `Cal`, `40` print:\n\n```\nAva: 72 (Merit)\nMark must be 0-100\nBen: 38 (Fail)\nCal: 40 (Pass)\nPassed: 2 of 3\n```\n\n`pass` in the starter code means \"do nothing\" – replace each one with your code.",
      "starter": "def get_mark():\n    # ask for a mark until it is 0-100, then return it\n    pass\n\ndef grade(mark):\n    # return \"Distinction\", \"Merit\", \"Pass\" or \"Fail\"\n    pass\n\ndef show_result(name, mark):\n    # print e.g. Ava: 72 (Merit)\n    pass\n\n# Main program\nstudents = int(input(\"How many students? \"))\n",
      "solution": "def get_mark():\n    mark = int(input(\"Mark: \"))\n    while mark < 0 or mark > 100:\n        print(\"Mark must be 0-100\")\n        mark = int(input(\"Mark: \"))\n    return mark\n\ndef grade(mark):\n    if mark >= 80:\n        return \"Distinction\"\n    elif mark >= 60:\n        return \"Merit\"\n    elif mark >= 40:\n        return \"Pass\"\n    else:\n        return \"Fail\"\n\ndef show_result(name, mark):\n    print(name + \": \" + str(mark) + \" (\" + grade(mark) + \")\")\n\n# Main program\nstudents = int(input(\"How many students? \"))\npassed = 0\nfor i in range(students):\n    name = input(\"Name: \")\n    mark = get_mark()\n    show_result(name, mark)\n    if grade(mark) != \"Fail\":\n        passed = passed + 1\nprint(\"Passed: \" + str(passed) + \" of \" + str(students))",
      "hint": "Write and test one sub program at a time. `get_mark` is a validation loop that ends with `return mark`. In the main program, `mark = get_mark()` stores the returned mark, and `if grade(mark) != \"Fail\":` decides whether to add 1 to a pass counter.",
      "tests": [
        {
          "input": "3\nAva\n72\nBen\n105\n38\nCal\n40",
          "expected": "Ava: 72 (Merit)\nMark must be 0-100\nBen: 38 (Fail)\nCal: 40 (Pass)\nPassed: 2 of 3"
        },
        {
          "input": "4\nDev\n80\nEli\n79\nFay\n60\nGus\n59",
          "expected": "Dev: 80 (Distinction)\nEli: 79 (Merit)\nFay: 60 (Merit)\nGus: 59 (Pass)\nPassed: 4 of 4"
        },
        {
          "input": "2\nHal\n39\nIzzy\n0",
          "expected": "Hal: 39 (Fail)\nIzzy: 0 (Fail)\nPassed: 0 of 2"
        },
        {
          "input": "1\nJo\n-1\n101\n100",
          "expected": "Mark must be 0-100\nMark must be 0-100\nJo: 100 (Distinction)\nPassed: 1 of 1"
        },
        {
          "input": "0",
          "expected": "Passed: 0 of 0"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Functions that call functions: prime numbers",
      "prompt": "A **prime number** is a whole number greater than 1 whose only factors are 1 and itself. 2, 3, 5 and 7 are prime; 1, 4 and 9 are not.\n\nWrite two functions:\n\n- `is_prime(n)` returns `True` if `n` is prime and `False` if not. Numbers less than 2 are not prime. For anything else, try every possible factor from 2 up to `n - 1`: if any of them divides `n` exactly (`n % factor == 0`), `n` is not prime.\n- `count_primes(low, high)` returns how many primes there are from `low` to `high` **inclusive**. It must call `is_prime` to do the checking.\n\nThe main program reads `low` and then `high`. It prints every prime from `low` to `high` on its own line (use `is_prime` again), then prints the count returned by `count_primes`. For the inputs `10` and `20`:\n\n```\n11\n13\n17\n19\nCount: 4\n```\n\nIf there are no primes in the range, it just prints `Count: 0`.",
      "starter": "def is_prime(n):\n    # return True if n is prime, otherwise False\n    return False\n\ndef count_primes(low, high):\n    # use is_prime to count the primes from low to high inclusive\n    return 0\n\nlow = int(input(\"From: \"))\nhigh = int(input(\"To: \"))\n",
      "solution": "def is_prime(n):\n    if n < 2:\n        return False\n    for factor in range(2, n):\n        if n % factor == 0:\n            return False\n    return True\n\ndef count_primes(low, high):\n    count = 0\n    for n in range(low, high + 1):\n        if is_prime(n):\n            count = count + 1\n    return count\n\nlow = int(input(\"From: \"))\nhigh = int(input(\"To: \"))\nfor n in range(low, high + 1):\n    if is_prime(n):\n        print(n)\nprint(\"Count: \" + str(count_primes(low, high)))",
      "hint": "In `is_prime`, `return False` as soon as you find a factor – that ends the function early. Only `return True` after the loop has finished, once every possible factor has been checked. For the range, remember `range(low, high + 1)` so that `high` is included.",
      "tests": [
        {
          "input": "10\n20",
          "expected": "11\n13\n17\n19\nCount: 4"
        },
        {
          "input": "1\n10",
          "expected": "2\n3\n5\n7\nCount: 4"
        },
        {
          "input": "0\n1",
          "expected": "Count: 0"
        },
        {
          "input": "17\n17",
          "expected": "17\nCount: 1"
        },
        {
          "input": "24\n28",
          "expected": "Count: 0"
        },
        {
          "input": "2\n3",
          "expected": "2\n3\nCount: 2"
        }
      ]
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
  "slug": "debugging-testing",
  "title": "Debugging and testing",
  "spec": "2.3",
  "emoji": "🐞",
  "summary": "Find and fix syntax, logic and runtime errors, read Python's error messages, trace code with trace tables, and plan tests with normal, boundary, invalid and erroneous data.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Three types of error\nEvery programmer writes code with mistakes in it – the skill is finding and fixing them quickly. Errors come in three types.\n\n**Syntax errors** break the rules (the *grammar*) of the programming language. The translator can't understand the code, so the program won't run at all. For example:\n\n- a missing colon: `if score > 10`\n- a missing bracket or quote: `print(\"Hello)`\n- a misspelt keyword: `whlie x < 5:`\n- `=` (assignment) where you meant `==` (comparison): `if x = 5:`\n- missing or wrong indentation\n\n**Logic errors** let the program run, but it does the wrong thing: the output is wrong or it behaves unexpectedly. Python can't spot these for you – as far as it's concerned, the code is perfectly valid. For example:\n\n- `<` instead of `<=`, so a loop stops one pass too early\n- adding before dividing: `average = a + b / 2` instead of `(a + b) / 2`\n- setting a running total to 0 *inside* the loop, so it resets every time\n- using the wrong variable, or `and` where you needed `or`\n\n**Runtime errors** happen while the program is running. The code is valid, but it tries to do something impossible, so it crashes part way through. For example:\n\n- dividing by zero\n- using a list index that doesn't exist\n- converting text that isn't a number: `int(\"ten\")`\n\nOCR exam questions ask you to identify **syntax** and **logic** errors, so make sure you can tell those two apart. Runtime errors are worth knowing too, because you'll meet plenty of them in Python. One thing to watch: in the exam, a misspelt command such as `pirnt(\"Hi\")` counts as a syntax error. Python itself only notices a misspelt *name* when it reaches that line, and reports it as a `NameError`.\n\n## Reading an error message\nWhen Python stops, it prints a **traceback**. Read it from the **bottom up**:\n\n```\nTraceback (most recent call last):\n  File \"main.py\", line 4, in <module>\n    average = total / count\n              ~~~~~~^~~~~~~\nZeroDivisionError: division by zero\n```\n\n1. The **last line** names the type of error and describes it: here, a division by zero.\n2. The lines above show the code that failed, with markers pointing at the problem.\n3. `line 4` says where Python noticed it. The real mistake is often on that line – but it can be **earlier**. A bracket left open on line 3 may only be reported on line 4, and `count` might be 0 because of a bug further up.\n\nThe messages you'll meet most often:\n\n- `SyntaxError: expected ':'` – missing colon at the end of an `if`, `elif`, `else`, `for`, `while` or `def` line\n- `SyntaxError: '(' was never closed` – a bracket opened but not closed\n- `SyntaxError: unterminated string literal` – a missing quote mark\n- `IndentationError: expected an indented block` – the body of an `if`, loop or `def` isn't indented\n- `NameError: name 'totl' is not defined` – a misspelt name, or a variable used before it has a value\n- `TypeError: can only concatenate str (not \"int\") to str` – joining text and a number with `+`; use `str()`\n- `ValueError: invalid literal for int() with base 10: 'ten'` – `int()` was given text that isn't a whole number\n- `ZeroDivisionError: division by zero` – dividing by a variable that is 0\n- `IndexError: list index out of range` – an index past the end of a list (the last index is `len(list) - 1`)\n\nPython stops at the **first** error it finds. Fix it, run again, and repeat until the program runs."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Break it on purpose – then read the error",
      "code": "# This program works. Run it first.\n# Then make ONE of these changes, run it, and read the last line of the error.\n# Undo the change before trying the next one.\n#\n#  1. Delete the colon at the end of the \"for\" line        -> SyntaxError\n#  2. Change \"total + scores[i]\" to \"totl + scores[i]\"     -> NameError\n#  3. Change \"range(len(scores))\" to \"range(len(scores) + 1)\" -> IndexError\n#  4. Change \"str(total)\" to just \"total\"                  -> TypeError\n#  5. Change the list to scores = []  (an empty list)      -> ZeroDivisionError\n\nscores = [12, 7, 9]\ntotal = 0\nfor i in range(len(scores)):\n    total = total + scores[i]\nprint(\"Total: \" + str(total))\nprint(\"Average: \" + str(round(total / len(scores), 1)))"
    },
    {
      "id": "q1",
      "type": "question",
      "question": "A program to work out the area of a rectangle runs without crashing, but prints 7 when the width is 3 and the height is 4. What type of error does it contain?",
      "options": [
        "A syntax error",
        "A runtime error",
        "A logic error",
        "No error – the computer made a mistake"
      ],
      "answer": 2,
      "explanation": "The program runs and produces output, but the output is wrong (it has probably added instead of multiplied) – that's a logic error. A syntax error would stop it running at all, and a runtime error would make it crash part way through."
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Fix the syntax errors",
      "prompt": "This program should print `Hot` when the temperature is 25 or more, `Mild` when it is from 15 to 24, and `Cold` when it is below 15. For example, the input `18` prints:\n\n```\nMild\n```\n\nIt has **four syntax errors**, so it won't run at all. Press Run, read the last line of the error message and look at the line number. Fix that error, then run it again – Python only reports one syntax error at a time.",
      "starter": "temp = int(input(\"Temperature: \")\nif temp >= 25\n    print(\"Hot\")\nelif temp => 15:\n    print(\"Mild\")\nelse:\nprint(\"Cold\")\n",
      "solution": "temp = int(input(\"Temperature: \"))\nif temp >= 25:\n    print(\"Hot\")\nelif temp >= 15:\n    print(\"Mild\")\nelse:\n    print(\"Cold\")",
      "hint": "The four errors: a missing closing bracket on line 1, a missing colon on line 2, `=>` on line 4 (the operator is `>=`), and the last `print` needs indenting under `else:`.",
      "tests": [
        {
          "input": "30",
          "expected": "Hot"
        },
        {
          "input": "25",
          "expected": "Hot"
        },
        {
          "input": "24",
          "expected": "Mild"
        },
        {
          "input": "15",
          "expected": "Mild"
        },
        {
          "input": "14",
          "expected": "Cold"
        },
        {
          "input": "-3",
          "expected": "Cold"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Fix the logic errors: times table",
      "prompt": "This program should print the times table for a number from **1 ×** up to **12 ×**, then the total of all twelve answers. For the input `2` it should print:\n\n```\n1 x 2 = 2\n2 x 2 = 4\n3 x 2 = 6\n4 x 2 = 8\n5 x 2 = 10\n6 x 2 = 12\n7 x 2 = 14\n8 x 2 = 16\n9 x 2 = 18\n10 x 2 = 20\n11 x 2 = 22\n12 x 2 = 24\nTotal: 156\n```\n\nIt runs without any error message – but the output is wrong. There are **two logic errors**. Run it with the input `2`, compare its output with the one above, and fix both errors.",
      "starter": "n = int(input(\"Which times table? \"))\nfor i in range(1, 12):\n    total = 0\n    answer = i * n\n    print(str(i) + \" x \" + str(n) + \" = \" + str(answer))\n    total = total + answer\nprint(\"Total: \" + str(total))\n",
      "solution": "n = int(input(\"Which times table? \"))\ntotal = 0\nfor i in range(1, 13):\n    answer = i * n\n    print(str(i) + \" x \" + str(n) + \" = \" + str(answer))\n    total = total + answer\nprint(\"Total: \" + str(total))",
      "hint": "Two things are wrong: `range(1, 12)` stops before 12, and `total = 0` is inside the loop, so the total is reset on every pass. A running total must be set to 0 once, before the loop starts.",
      "tests": [
        {
          "input": "2",
          "expected": "1 x 2 = 2\n2 x 2 = 4\n3 x 2 = 6\n4 x 2 = 8\n5 x 2 = 10\n6 x 2 = 12\n7 x 2 = 14\n8 x 2 = 16\n9 x 2 = 18\n10 x 2 = 20\n11 x 2 = 22\n12 x 2 = 24\nTotal: 156"
        },
        {
          "input": "3",
          "expected": "1 x 3 = 3\n2 x 3 = 6\n3 x 3 = 9\n4 x 3 = 12\n5 x 3 = 15\n6 x 3 = 18\n7 x 3 = 21\n8 x 3 = 24\n9 x 3 = 27\n10 x 3 = 30\n11 x 3 = 33\n12 x 3 = 36\nTotal: 234"
        },
        {
          "input": "7",
          "expected": "1 x 7 = 7\n2 x 7 = 14\n3 x 7 = 21\n4 x 7 = 28\n5 x 7 = 35\n6 x 7 = 42\n7 x 7 = 49\n8 x 7 = 56\n9 x 7 = 63\n10 x 7 = 70\n11 x 7 = 77\n12 x 7 = 84\nTotal: 546"
        },
        {
          "input": "1",
          "expected": "1 x 1 = 1\n2 x 1 = 2\n3 x 1 = 3\n4 x 1 = 4\n5 x 1 = 5\n6 x 1 = 6\n7 x 1 = 7\n8 x 1 = 8\n9 x 1 = 9\n10 x 1 = 10\n11 x 1 = 11\n12 x 1 = 12\nTotal: 78"
        },
        {
          "input": "0",
          "expected": "1 x 0 = 0\n2 x 0 = 0\n3 x 0 = 0\n4 x 0 = 0\n5 x 0 = 0\n6 x 0 = 0\n7 x 0 = 0\n8 x 0 = 0\n9 x 0 = 0\n10 x 0 = 0\n11 x 0 = 0\n12 x 0 = 0\nTotal: 0"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Fix the runtime errors: reaction times",
      "prompt": "This program reads reaction times in milliseconds until the user enters `0`, then prints the average rounded to the nearest whole number. For the inputs `250`, `300`, `200`, `0` it should print:\n\n```\nAverage: 250 ms\n```\n\nIf the very first input is `0`, there's nothing to average, so it should print:\n\n```\nNo times entered\n```\n\nThe program has no syntax errors, but it crashes with **three different runtime errors**. Run it with the inputs above and read the last line of each error message. Fix the error, run it again, and keep going until it works – including when the first input is `0`.",
      "starter": "times = []\ntime = int(input(\"Reaction time in ms (0 to stop): \"))\nwhile time != 0:\n    times.append(time)\n    time = int(input(\"Reaction time in ms (0 to stop): \"))\n\ntotal = 0\nfor i in range(len(times) + 1):\n    total = total + times[i]\naverage = total / len(times)\nprint(\"Average: \" + round(average) + \" ms\")\n",
      "solution": "times = []\ntime = int(input(\"Reaction time in ms (0 to stop): \"))\nwhile time != 0:\n    times.append(time)\n    time = int(input(\"Reaction time in ms (0 to stop): \"))\n\nif len(times) == 0:\n    print(\"No times entered\")\nelse:\n    total = 0\n    for i in range(len(times)):\n        total = total + times[i]\n    average = total / len(times)\n    print(\"Average: \" + str(round(average)) + \" ms\")",
      "hint": "1. `IndexError` – the last index of a list is `len(times) - 1`, so loop over `range(len(times))`. 2. `TypeError` – `round()` gives a number, so wrap it in `str()` before joining it to text. 3. `ZeroDivisionError` – with no times, `len(times)` is 0. Use `if len(times) == 0:` to print the message instead.",
      "tests": [
        {
          "input": "250\n300\n200\n0",
          "expected": "Average: 250 ms"
        },
        {
          "input": "0",
          "expected": "No times entered"
        },
        {
          "input": "199\n0",
          "expected": "Average: 199 ms"
        },
        {
          "input": "250\n251\n251\n0",
          "expected": "Average: 251 ms"
        },
        {
          "input": "180\n420\n0",
          "expected": "Average: 300 ms"
        }
      ]
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Finding logic errors\nA logic error gives no error message, so you have to hunt for it. Three techniques work well:\n\n1. **Test with data where you already know the answer.** If adding up 1 to 5 doesn't give 15, something is wrong.\n2. **Trace the code** with a trace table, to see exactly where the values start to go wrong.\n3. **Add debugging print statements** that show the values of variables as the program runs – then remove them once the bug is fixed.\n\n## Trace tables\nA **trace table** records the value of each variable every time it changes, plus anything that is output. Working through code by hand like this, without running it, is called a **dry run**.\n\nThis program is meant to add up the numbers 1 to 5:\n\n```\ntotal = 0\nfor i in range(1, 5):\n    total = total + i\nprint(total)\n```\n\n```\ni  | total | output\n   | 0     |\n1  | 1     |\n2  | 3     |\n3  | 6     |\n4  | 10    |\n   |       | 10\n```\n\nThe trace shows that `i` never reaches 5, so the output is 10 rather than 15. `range(1, 5)` stops **before** 5. This is an **off-by-one error** – one of the most common logic errors of all. The fix is `range(1, 6)`.\n\nIn the exam, trace tables are usually for programs written in OCR Exam Reference Language. The method is exactly the same:\n\n```\nx = 3\ny = 1\nwhile x > 0\n    y = y * x\n    x = x - 1\nendwhile\nprint(y)\n```\n\n```\nx  | y  | output\n3  | 1  |\n2  | 3  |\n1  | 6  |\n0  | 6  |\n   |    | 6\n```\n\nTips for trace tables:\n\n- Start with the values variables have **before** the loop.\n- Only write in a column when that variable is given a value – you don't need to copy unchanged values onto every row.\n- A `while` condition is checked **before** each pass: when `x` becomes 0, `x > 0` is False, so the loop ends and `print(y)` runs.\n- Fill in the output column in the order things are printed, exactly as they'd appear."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Debugging with print statements",
      "code": "# This should work out 5! (5 x 4 x 3 x 2 x 1 = 120), but it prints 0.\n# The extra print inside the loop is a \"debug print\". It shows the values\n# on every pass, just like a trace table. Run it - can you spot the bug?\nn = 5\nresult = 0\nfor i in range(1, n + 1):\n    result = result * i\n    print(\"DEBUG: i =\", i, \"result =\", result)\nprint(n, \"factorial is\", result)\n\n# The debug output shows result is 0 from the start: anything times 0 is 0.\n# Fix: start with result = 1. Then delete the debug print."
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Trace it, then fix it: highest and lowest",
      "prompt": "This program reads 5 temperature readings and should print the highest and the lowest. Here is a trace of the program for the readings `12`, `8`, `15`, `9`, `11`:\n\n```\ni | reading | highest | lowest | output\n  |         | 0       | 0      |\n0 | 12      | 12      |        |\n1 | 8       |         |        |\n2 | 15      | 15      |        |\n3 | 9       |         |        |\n4 | 11      |         |        |\n  |         |         |        | Highest: 15\n  |         |         |        | Lowest: 0\n```\n\n`Lowest: 0` is wrong – 0 wasn't even one of the readings. Use the trace to work out why `lowest` never changes. Then think: which readings would make `highest` wrong as well?\n\nFix the program so it works for **any** five whole numbers, including negative ones. It must still print exactly two lines, like this for the readings above:\n\n```\nHighest: 15\nLowest: 8\n```",
      "starter": "highest = 0\nlowest = 0\nfor i in range(5):\n    reading = int(input(\"Reading: \"))\n    if reading > highest:\n        highest = reading\n    if reading < lowest:\n        lowest = reading\nprint(\"Highest: \" + str(highest))\nprint(\"Lowest: \" + str(lowest))\n",
      "solution": "reading = int(input(\"Reading: \"))\nhighest = reading\nlowest = reading\nfor i in range(4):\n    reading = int(input(\"Reading: \"))\n    if reading > highest:\n        highest = reading\n    if reading < lowest:\n        lowest = reading\nprint(\"Highest: \" + str(highest))\nprint(\"Lowest: \" + str(lowest))",
      "hint": "Starting both at 0 only works if the readings go above and below 0. The safe fix: read the **first** reading before the loop and set both `highest` and `lowest` to it. Then the loop only needs to read the other 4. (Starting at a \"very small\" or \"very large\" number is risky – what if a reading is even smaller or larger?)",
      "tests": [
        {
          "input": "12\n8\n15\n9\n11",
          "expected": "Highest: 15\nLowest: 8"
        },
        {
          "input": "-5\n-2\n-9\n-1\n-7",
          "expected": "Highest: -1\nLowest: -9"
        },
        {
          "input": "3\n3\n3\n3\n3",
          "expected": "Highest: 3\nLowest: 3"
        },
        {
          "input": "0\n-4\n6\n-4\n6",
          "expected": "Highest: 6\nLowest: -4"
        },
        {
          "input": "100\n1\n50\n2\n99",
          "expected": "Highest: 100\nLowest: 1"
        }
      ]
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "One of each: syntax, logic and runtime",
      "prompt": "This program looks up a player's score. The lists are in the same order, so `scores[i]` belongs to `names[i]`. When the name is found it should print, for example:\n\n```\nchen scored 42\n```\n\nWhen the name isn't in the list it should print, for example:\n\n```\nzoe not found\n```\n\nThe program contains **one syntax error, one logic error and one runtime error**. Find and fix all three. Test it with every name in the list (not just one!) and with a name that isn't there.",
      "starter": "names = [\"amir\", \"bella\", \"chen\", \"dara\"]\nscores = [35, 50, 42, 18]\n\nsearch = input(\"Player: \")\nfound = False\nposition = 0\nfor i in range(len(names)):\n    if names[i] == search:\n        found = True\n        position = i\n    else:\n        found = False\n\nif found == True\n    print(search + \" scored \" + scores[position])\nelse:\n    print(search + \" not found\")\n",
      "solution": "names = [\"amir\", \"bella\", \"chen\", \"dara\"]\nscores = [35, 50, 42, 18]\n\nsearch = input(\"Player: \")\nfound = False\nposition = 0\nfor i in range(len(names)):\n    if names[i] == search:\n        found = True\n        position = i\n\nif found:\n    print(search + \" scored \" + str(scores[position]))\nelse:\n    print(search + \" not found\")",
      "hint": "Syntax: the `if found == True` line is missing its colon. Runtime: `scores[position]` is a number, so it needs `str()` before it can be joined to text. Logic: the `else: found = False` inside the loop sets `found` back to False for every later name – so only the **last** name in the list is ever found. Delete those two lines.",
      "tests": [
        {
          "input": "chen",
          "expected": "chen scored 42"
        },
        {
          "input": "amir",
          "expected": "amir scored 35"
        },
        {
          "input": "bella",
          "expected": "bella scored 50"
        },
        {
          "input": "dara",
          "expected": "dara scored 18"
        },
        {
          "input": "zoe",
          "expected": "zoe not found"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Why test?\nTesting checks that a program **works**, that it **meets its requirements**, and that it is **robust** – it doesn't crash or give nonsense results when users enter something unexpected. Finding and fixing problems before a program is released is far cheaper, and far less embarrassing, than fixing them afterwards.\n\n## Iterative and final testing\n- **Iterative testing** happens **during development**. Each part of the program (a sub program or a section of code) is tested as it is written. Any errors are fixed and the code is tested again – code, test, fix, retest – until that part works.\n- **Final testing**, also called **terminal testing**, happens **at the end of development**. The complete program is tested as a whole, to check that all the parts work together and that it meets every one of the original requirements.\n\nYou need both. Iterative testing catches problems early, while each part is small and easy to fix; final testing checks the finished product.\n\n## Choosing test data\nImagine a program that accepts a whole number of tickets from 1 to 6.\n\n- **Normal** data – typical, valid data that should be accepted: `3`\n- **Boundary** data – valid data at the very edges of the range: `1` and `6`. It's good practice to test just outside the edges too (`0` and `7`), which should be rejected. Boundaries are where off-by-one errors hide, such as `<` typed instead of `<=`.\n- **Invalid** data – the right data type, but outside the allowed range, so it should be rejected: `0`, `10`, `-2`\n- **Erroneous** data – the wrong data type altogether, which should be rejected without crashing: `three`, `2.5`, or nothing at all\n\n## Test plans\nA **test plan** lists the tests **before** you run them: the test data, the type of data and the **expected** result (some plans also add a column saying what each test checks). When you carry out the tests you add the **actual** result and whether the test passed. In an exam answer you'd draw a table; here it is in plain text:\n\n```\nNo | Data  | Type      | Expected result               | Actual result    | Pass?\n1  | 3     | Normal    | Accepted                      | Accepted         | Yes\n2  | 1     | Boundary  | Accepted                      | Accepted         | Yes\n3  | 6     | Boundary  | Accepted                      | \"Must be 1 to 6\" | No\n4  | 0     | Invalid   | \"Must be 1 to 6\", asks again  | As expected      | Yes\n5  | 7     | Invalid   | \"Must be 1 to 6\", asks again  | As expected      | Yes\n6  | three | Erroneous | \"Please enter a whole number\" | Program crashed  | No\n```\n\nTests 3 and 6 failed, so there are bugs to fix. Once they're fixed, run **every** test again – a fix can easily break something that used to work.\n\nIn Python, erroneous data is what makes `int(input())` crash with a `ValueError`. Checking the text **before** converting it avoids the crash: `entry.isdigit()` is `True` only if `entry` isn't empty and every character in it is a digit from 0 to 9."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "A test plan that runs itself",
      "code": "# Ages from 11 to 18 (inclusive) should be accepted.\ndef is_valid_age(age):\n    return age >= 11 and age < 18\n\n# Each test: [test data, type of test, expected result]\ntests = [\n    [14, \"Normal\", True],\n    [11, \"Boundary\", True],\n    [18, \"Boundary\", True],\n    [10, \"Invalid\", False],\n    [19, \"Invalid\", False],\n]\n\nfor test in tests:\n    actual = is_valid_age(test[0])\n    if actual == test[2]:\n        outcome = \"PASS\"\n    else:\n        outcome = \"FAIL\"\n    print(test[1], test[0], \"- expected\", test[2], \"got\", actual, \"-\", outcome)\n\n# One boundary test fails. Fix the bug in is_valid_age and run it again."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "What is the main difference between iterative testing and final testing?",
      "options": [
        "Iterative testing tests loops; final testing tests everything else",
        "Iterative testing is done by users; final testing is done by the programmer",
        "Iterative testing only finds syntax errors; final testing only finds logic errors",
        "Iterative testing happens during development, testing each part as it is written; final testing tests the whole program at the end"
      ],
      "answer": 3,
      "explanation": "Iterative testing is repeated throughout development: each module is tested, fixed and retested as it is built. Final (terminal) testing happens once the program is complete, checking that all the parts work together and the program meets its requirements."
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Pass the test plan: ticket booking",
      "prompt": "Here is the ticket program from the test plan above. It fails test 3 (it rejects 6, which is valid) and test 6 (it crashes when the user types a word).\n\nFix it so that it passes **every** test in the plan:\n\n- If the input isn't a whole number (use `.isdigit()`), print `Please enter a whole number` and ask again.\n- If it is a whole number but not from 1 to 6, print `Must be 1 to 6` and ask again.\n- When the input is valid, print `Tickets booked: ` followed by the number.\n\nFor example, the inputs `three`, `9`, `4` print:\n\n```\nPlease enter a whole number\nMust be 1 to 6\nTickets booked: 4\n```\n\nNote that `\"-1\".isdigit()` is False (the minus sign isn't a digit), so `-1` gets the whole-number message. That's fine here.",
      "starter": "tickets = int(input(\"How many tickets (1-6)? \"))\nwhile tickets < 1 or tickets >= 6:\n    print(\"Must be 1 to 6\")\n    tickets = int(input(\"How many tickets (1-6)? \"))\nprint(\"Tickets booked: \" + str(tickets))\n",
      "solution": "while True:\n    entry = input(\"How many tickets (1-6)? \")\n    if not entry.isdigit():\n        print(\"Please enter a whole number\")\n    elif int(entry) < 1 or int(entry) > 6:\n        print(\"Must be 1 to 6\")\n    else:\n        break\ntickets = int(entry)\nprint(\"Tickets booked: \" + str(tickets))",
      "hint": "Keep the input as text until you know it's safe to convert. A neat structure is `while True:` – read the entry; `if not entry.isdigit():` print the first message; `elif int(entry) < 1 or int(entry) > 6:` print the second; `else: break`. And check that boundary: 6 should be accepted.",
      "tests": [
        {
          "input": "3",
          "expected": "Tickets booked: 3"
        },
        {
          "input": "1",
          "expected": "Tickets booked: 1"
        },
        {
          "input": "6",
          "expected": "Tickets booked: 6"
        },
        {
          "input": "0\n7\n4",
          "expected": "Must be 1 to 6\nMust be 1 to 6\nTickets booked: 4"
        },
        {
          "input": "three\n2.5\n\n5",
          "expected": "Please enter a whole number\nPlease enter a whole number\nPlease enter a whole number\nTickets booked: 5"
        },
        {
          "input": "-1\n2",
          "expected": "Please enter a whole number\nTickets booked: 2"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "A program accepts a whole number of tickets from 1 to 6. Which of these is erroneous test data?",
      "options": [
        "6",
        "six",
        "3",
        "10"
      ],
      "answer": 1,
      "explanation": "Erroneous data is the wrong data type – here, text instead of a whole number. 6 is boundary data (the edge of the valid range), 3 is normal data and 10 is invalid data (a whole number, but outside the range)."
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
}, {
  "slug": "erl-to-python",
  "title": "From Exam Reference Language to Python",
  "spec": "2.1 / 2.2",
  "emoji": "🌉",
  "summary": "Translate OCR Exam Reference Language into working Python line by line: for/next, while, do/until, if/elseif, switch/case, arrays, substring and length, MOD, DIV and ^, and functions and procedures.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Two languages, one algorithm\nIn Paper 2 (Computational thinking, algorithms and programming), programs are written in **OCR Exam Reference Language** (ERL). It looks a lot like Python, which is exactly why the differences catch people out. When you're asked to write or improve code, you can answer in ERL or in a high-level language you've studied, such as Python – so being able to switch between the two quickly is a real advantage.\n\nThe trick is to translate **line by line**, watching for the handful of places where the languages differ. In every exercise in this lesson you'll be given an ERL program and write the Python that does exactly the same thing.\n\n## The basics\n- Comments: `// a comment` becomes `# a comment`\n- Input and output look the same: `name = input(\"Name\")` and `print(\"Hi \" + name)`\n- Casting: `str(5)`, `int(\"5\")` and `float(\"2.5\")` are the same in both. ERL also has `real(\"2.5\")`, which is `float(\"2.5\")` in Python.\n- Constants: `const VAT = 0.2` becomes `VAT = 0.2`. Python has no `const`, so write the name in CAPITALS.\n- Comparisons are the same: `==`, `!=`, `<`, `<=`, `>`, `>=`\n- Boolean operators: `AND`, `OR`, `NOT` become `and`, `or`, `not`\n- `+` joins strings in both, and in both you must use `str()` to turn a number into text before joining it.\n\nThree arithmetic operators are written differently:\n\n- Whole-number division: `17 DIV 5` gives 3 – in Python, `17 // 5`\n- Remainder: `17 MOD 5` gives 2 – in Python, `17 % 5`\n- Exponent (power): `2 ^ 3` gives 8 – in Python, `2 ** 3`\n\n**Careful with `^`!** It's valid Python, but it means something completely different (a bitwise operation), so `2 ^ 3` in Python gives 1 – no error message, just a wrong answer.\n\n## Selection: if … then … elseif … else … endif\nERL ends each condition with `then` and closes the whole statement with `endif`. Python uses a colon and indentation instead, and `elseif` is spelt `elif`.\n\n```\n// ERL\nif mark >= 70 then\n    print(\"Distinction\")\nelseif mark >= 50 then\n    print(\"Pass\")\nelse\n    print(\"Fail\")\nendif\n```\n\n```\n# Python\nif mark >= 70:\n    print(\"Distinction\")\nelif mark >= 50:\n    print(\"Pass\")\nelse:\n    print(\"Fail\")\n```\n\nA checklist for every `if`, `elseif`, `else`, `for`, `while`, `function` and `procedure` line: **remove `then` if there is one, add a colon at the end, indent the body, and delete the matching `endif`, `next`, `endwhile`, `endfunction` or `endprocedure` line.**"
    },
    {
      "id": "q1",
      "type": "question",
      "question": "Which Python line does the same as the ERL line: result = (a MOD b) + c ^ 2",
      "options": [
        "result = (a // b) + c ** 2",
        "result = (a % b) + c ^ 2",
        "result = (a % b) + c ** 2",
        "result = (a / b) + c * 2"
      ],
      "answer": 2,
      "explanation": "MOD (remainder) is % in Python and ^ (exponent) is **. DIV would be //. Leaving ^ in the Python is a nasty trap: it runs without an error but does a bitwise operation, so the answer is wrong."
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "DIV, MOD and elseif: seconds to hours",
      "prompt": "Translate this ERL program into Python:\n\n```\ntotal = int(input(\"Enter a number of seconds\"))\nhours = total DIV 3600\nminutes = (total MOD 3600) DIV 60\nseconds = total MOD 60\nif hours > 0 then\n    print(str(hours) + \"h \" + str(minutes) + \"m \" + str(seconds) + \"s\")\nelseif minutes > 0 then\n    print(str(minutes) + \"m \" + str(seconds) + \"s\")\nelse\n    print(str(seconds) + \"s\")\nendif\n```\n\nYour Python must print exactly what the ERL program prints. For example, the input `3725` prints:\n\n```\n1h 2m 5s\n```\n\nand the input `125` prints `2m 5s`.",
      "starter": "total = int(input(\"Enter a number of seconds: \"))\n",
      "solution": "total = int(input(\"Enter a number of seconds: \"))\nhours = total // 3600\nminutes = (total % 3600) // 60\nseconds = total % 60\nif hours > 0:\n    print(str(hours) + \"h \" + str(minutes) + \"m \" + str(seconds) + \"s\")\nelif minutes > 0:\n    print(str(minutes) + \"m \" + str(seconds) + \"s\")\nelse:\n    print(str(seconds) + \"s\")",
      "hint": "`DIV` becomes `//` and `MOD` becomes `%`. Then follow the checklist for the if statement: remove `then`, add colons, change `elseif` to `elif`, and delete `endif`.",
      "tests": [
        {
          "input": "3725",
          "expected": "1h 2m 5s"
        },
        {
          "input": "125",
          "expected": "2m 5s"
        },
        {
          "input": "59",
          "expected": "59s"
        },
        {
          "input": "0",
          "expected": "0s"
        },
        {
          "input": "3600",
          "expected": "1h 0m 0s"
        },
        {
          "input": "86399",
          "expected": "23h 59m 59s"
        }
      ]
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Count-controlled loops: for … next\nThis is the biggest trap of all: **an ERL `for` loop includes its end value, but Python's `range()` stops just before its stop value.**\n\n```\n// ERL\nfor i = 0 to 4\n    print(i)\nnext i\n```\n\n```\n# Python\nfor i in range(0, 5):\n    print(i)\n```\n\nBoth print 0, 1, 2, 3 and 4. The rules:\n\n- `for i = 0 to 4` → `range(0, 5)` – add 1 to the end value\n- `for i = 1 to n` → `range(1, n + 1)`\n- `for i = 0 to names.length - 1` → `range(0, len(names))` – the `- 1` and the `+ 1` cancel out\n- `for i = 2 to 10 step 2` → `range(2, 11, 2)` – gives 2, 4, 6, 8, 10\n- `for i = 10 to 1 step -1` → `range(10, 0, -1)` – counting **down**, so the stop value is one **less** than the end value\n\n`next i` just marks the end of the loop. In Python you simply stop indenting.\n\n## Condition-controlled loops: while … endwhile\nThese translate directly: add a colon and delete `endwhile`.\n\n```\n// ERL\nwhile total < 100\n    total = total + int(input(\"Number\"))\nendwhile\n```\n\n```\n# Python\nwhile total < 100:\n    total = total + int(input(\"Number: \"))\n```\n\n## do … until\nPython has no `do … until`. Remember how it behaves: the body always runs **at least once**, and the loop **stops** when the condition becomes True. The most reliable translation is `while True:` with an `if … break` as the **last** thing in the body, using the **same** condition as the `until` line:\n\n```\n// ERL\ndo\n    guess = int(input(\"Guess\"))\nuntil guess == 7\n```\n\n```\n# Python\nwhile True:\n    guess = int(input(\"Guess: \"))\n    if guess == 7:\n        break\n```\n\nThe other way is to run the body once before a while loop and **flip** the condition: `until guess == 7` becomes `while guess != 7:`. For a joined condition, `until a AND b` becomes `while not (a and b):`. Flipping is easy to get wrong, which is why `while True` … `break` is the safer choice."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "A for loop with a step, side by side",
      "code": "# The ERL version:\n#\n#   total = 0\n#   for i = 1 to 10 step 3\n#       if i MOD 2 == 0 then\n#           print(str(i) + \" is even\")\n#       else\n#           print(str(i) + \" is odd\")\n#       endif\n#       total = total + i\n#   next i\n#   print(\"Total: \" + str(total))\n\ntotal = 0\nfor i in range(1, 11, 3):        # \"to 10\" includes 10, so the stop value is 11\n    if i % 2 == 0:               # MOD becomes %\n        print(str(i) + \" is even\")\n    else:\n        print(str(i) + \" is odd\")\n    total = total + i\nprint(\"Total: \" + str(total))\n\n# Try changing the step to 2, or counting down: range(10, 0, -3)"
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "do … until becomes while True … break",
      "code": "# The ERL version:\n#\n#   x = 3\n#   do\n#       x = x * 2\n#       print(x)\n#   until x > 100\n\nx = 3\nwhile True:\n    x = x * 2\n    print(x)\n    if x > 100:      # the SAME condition as the until line\n        break\nprint(\"Finished with x =\", x)\n\n# Try starting with x = 500. The body still runs once, as a do ... until should."
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Which Python loop runs for exactly the same values of i as the ERL loop: for i = 2 to 10 step 2",
      "options": [
        "for i in range(2, 10, 2):",
        "for i in range(2, 10):",
        "for i in range(0, 10, 2):",
        "for i in range(2, 11, 2):"
      ],
      "answer": 3,
      "explanation": "The ERL loop includes its end value, so it runs for 2, 4, 6, 8 and 10. Python's range stops before its stop value, so the stop must be 11. range(2, 10, 2) would miss out the 10."
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Counting down with step -1 and ^",
      "prompt": "This ERL program prints the place values of a binary number, from the biggest down to 1, and then the largest number that many bits can hold. Translate it into Python:\n\n```\nbits = int(input(\"How many bits?\"))\ntotal = 0\nfor position = bits - 1 to 0 step -1\n    value = 2 ^ position\n    print(value)\n    total = total + value\nnext position\nprint(\"Largest number: \" + str(total))\n```\n\nFor the input `4` it prints:\n\n```\n8\n4\n2\n1\nLargest number: 15\n```",
      "starter": "bits = int(input(\"How many bits? \"))\ntotal = 0\n",
      "solution": "bits = int(input(\"How many bits? \"))\ntotal = 0\nfor position in range(bits - 1, -1, -1):\n    value = 2 ** position\n    print(value)\n    total = total + value\nprint(\"Largest number: \" + str(total))",
      "hint": "The loop counts down and must include 0, so the stop value is one less than 0: `range(bits - 1, -1, -1)`. And `2 ^ position` must become `2 ** position`.",
      "tests": [
        {
          "input": "4",
          "expected": "8\n4\n2\n1\nLargest number: 15"
        },
        {
          "input": "8",
          "expected": "128\n64\n32\n16\n8\n4\n2\n1\nLargest number: 255"
        },
        {
          "input": "1",
          "expected": "1\nLargest number: 1"
        },
        {
          "input": "3",
          "expected": "4\n2\n1\nLargest number: 7"
        },
        {
          "input": "10",
          "expected": "512\n256\n128\n64\n32\n16\n8\n4\n2\n1\nLargest number: 1023"
        }
      ]
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "do … until and while … endwhile: savings goal",
      "prompt": "Translate this ERL program into Python. The `do … until` loop validates the goal; the `while` loop keeps adding up weekly savings until the goal is reached.\n\n```\ndo\n    goal = int(input(\"Savings goal in pounds (1-1000)\"))\n    if goal < 1 OR goal > 1000 then\n        print(\"Out of range\")\n    endif\nuntil goal >= 1 AND goal <= 1000\nsaved = 0\nweeks = 0\nwhile saved < goal\n    saved = saved + int(input(\"Amount saved this week\"))\n    weeks = weeks + 1\nendwhile\nprint(\"Weeks: \" + str(weeks))\nprint(\"Saved: £\" + str(saved))\n```\n\nFor example, the inputs `0`, `50`, `20`, `20`, `20` print:\n\n```\nOut of range\nWeeks: 3\nSaved: £60\n```",
      "starter": "# Translate the ERL program here\n",
      "solution": "while True:\n    goal = int(input(\"Savings goal in pounds (1-1000): \"))\n    if goal < 1 or goal > 1000:\n        print(\"Out of range\")\n    if goal >= 1 and goal <= 1000:\n        break\nsaved = 0\nweeks = 0\nwhile saved < goal:\n    saved = saved + int(input(\"Amount saved this week: \"))\n    weeks = weeks + 1\nprint(\"Weeks: \" + str(weeks))\nprint(\"Saved: £\" + str(saved))",
      "hint": "Turn the `do` into `while True:`, keep the body (with `OR` → `or`), and finish the body with `if goal >= 1 and goal <= 1000:` then `break` – the same condition as the `until` line. The while loop just needs a colon instead of `endwhile`.",
      "tests": [
        {
          "input": "0\n50\n20\n20\n20",
          "expected": "Out of range\nWeeks: 3\nSaved: £60"
        },
        {
          "input": "1001\n-5\n10\n4\n6",
          "expected": "Out of range\nOut of range\nWeeks: 2\nSaved: £10"
        },
        {
          "input": "1\n5",
          "expected": "Weeks: 1\nSaved: £5"
        },
        {
          "input": "1000\n400\n600",
          "expected": "Weeks: 2\nSaved: £1000"
        },
        {
          "input": "100\n0\n0\n100",
          "expected": "Weeks: 3\nSaved: £100"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## switch … case\nA `switch` statement compares **one** variable with several possible values. The `default` part runs if none of the cases match.\n\n```\n// ERL\nswitch day:\n    case \"Sat\":\n        print(\"Weekend\")\n    case \"Sun\":\n        print(\"Weekend\")\n    case \"Mon\":\n        print(\"Back to school\")\n    default:\n        print(\"School day\")\nendswitch\n```\n\nThe standard translation is an `if … elif … else` chain where every condition compares the **same variable** using `==`:\n\n```\n# Python\nif day == \"Sat\":\n    print(\"Weekend\")\nelif day == \"Sun\":\n    print(\"Weekend\")\nelif day == \"Mon\":\n    print(\"Back to school\")\nelse:\n    print(\"School day\")\n```\n\n- The first `case` becomes `if`, every other `case` becomes `elif`, and `default` becomes `else`.\n- Two cases that do the same thing can be joined: `if day == \"Sat\" or day == \"Sun\":`. Write the variable name both times – `if day == \"Sat\" or \"Sun\":` is a classic bug that is always True.\n- Python 3.10 and later also has a `match … case` statement, but `if … elif … else` works in every version of Python and is all you need."
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "switch … case: a calculator",
      "prompt": "Translate this ERL program into Python, turning the `switch` into `if … elif … else`:\n\n```\na = int(input(\"First number\"))\nb = int(input(\"Second number\"))\nop = input(\"Operation: + - * / or ^\")\nswitch op:\n    case \"+\":\n        print(a + b)\n    case \"-\":\n        print(a - b)\n    case \"*\":\n        print(a * b)\n    case \"/\":\n        if b == 0 then\n            print(\"Cannot divide by zero\")\n        else\n            print(a / b)\n        endif\n    case \"^\":\n        print(a ^ b)\n    default:\n        print(\"Unknown operation\")\nendswitch\n```\n\nFor example, the inputs `7`, `2`, `/` print `3.5`, and the inputs `2`, `10`, `^` print `1024`. In Python `/` always gives a float, so `6 / 3` prints `2.0` – that's fine.",
      "starter": "a = int(input(\"First number: \"))\nb = int(input(\"Second number: \"))\nop = input(\"Operation: + - * / or ^ \")\n",
      "solution": "a = int(input(\"First number: \"))\nb = int(input(\"Second number: \"))\nop = input(\"Operation: + - * / or ^ \")\nif op == \"+\":\n    print(a + b)\nelif op == \"-\":\n    print(a - b)\nelif op == \"*\":\n    print(a * b)\nelif op == \"/\":\n    if b == 0:\n        print(\"Cannot divide by zero\")\n    else:\n        print(a / b)\nelif op == \"^\":\n    print(a ** b)\nelse:\n    print(\"Unknown operation\")",
      "hint": "`case \"+\":` becomes `if op == \"+\":`, the other cases become `elif op == ...:` and `default:` becomes `else:`. Keep the nested if inside the `/` case, indented one more level. And remember that the power operator is `**` in Python.",
      "tests": [
        {
          "input": "7\n2\n+",
          "expected": "9"
        },
        {
          "input": "4\n5\n*",
          "expected": "20"
        },
        {
          "input": "7\n2\n/",
          "expected": "3.5"
        },
        {
          "input": "5\n0\n/",
          "expected": "Cannot divide by zero"
        },
        {
          "input": "2\n10\n^",
          "expected": "1024"
        },
        {
          "input": "4\n5\n%",
          "expected": "Unknown operation"
        }
      ]
    },
    {
      "id": "t4",
      "type": "text",
      "body": "## Arrays\nERL arrays have a **fixed size**, set when they're declared with the keyword `array`. Python lists can grow, so to translate a declaration, make a list of the right size:\n\n```\n// ERL\narray scores[5]\nscores[0] = 12\narray board[3,3]\nboard[1,2] = \"X\"\n```\n\n```\n# Python\nscores = [0] * 5        # five items, all 0 (use [\"\"] * 5 for strings)\nscores[0] = 12\nboard = [[\"\", \"\", \"\"], [\"\", \"\", \"\"], [\"\", \"\", \"\"]]\nboard[1][2] = \"X\"       # [1,2] in ERL becomes [1][2] in Python\n```\n\n- `scores.length` becomes `len(scores)`\n- Both languages number items from index **0**, so the last item of a 5-item array is `scores[4]`.\n\n## Strings\n- `word.length` → `len(word)`\n- `word.upper` → `word.upper()` and `word.lower` → `word.lower()` – Python needs the brackets\n- `word.left(3)` → `word[:3]` and `word.right(3)` → `word[-3:]`\n- `ASC(\"A\")` → `ord(\"A\")`, which gives 65, and `CHR(97)` → `chr(97)`, which gives `\"a\"`\n- `word.substring(start, length)` → `word[start:start + length]`\n\nThat last one needs care, because the **second number means something different**. In ERL it is **how many characters** to take. In a Python slice it is the index to **stop before**.\n\n```\nword = \"COMPUTER\"         # C=0 O=1 M=2 P=3 U=4 T=5 E=6 R=7\n# ERL:    word.substring(2, 3)  gives \"MPU\"  (start at 2, take 3 characters)\n# Python: word[2:5]             gives \"MPU\"  (start at 2, stop before 5)\n```\n\nA very common exam pattern looks at one character at a time: `word.substring(i, 1)` is simply `word[i]` in Python.\n\n## Sub programs\n- `function name(x)` … `return value` … `endfunction` → `def name(x):` … `return value`\n- `procedure name(x)` … `endprocedure` → `def name(x):` with no `return`\n- Calls look the same in both: `y = triple(7)` and `showMenu()`\n- `global total = 0` → `total = 0` in the main program, plus the line `global total` inside any function that changes it\n\n## Other things you might meet\n- `random(1, 6)` → `random.randint(1, 6)`, with `import random` at the top of the program\n- `myFile = open(\"data.txt\")` → `my_file = open(\"data.txt\", \"r\")`\n- `while NOT myFile.endOfFile()` with `line = myFile.readLine()` inside → `for line in my_file:` (use `line.strip()` to remove the newline)\n- `newFile(\"data.txt\")`, then `myFile = open(\"data.txt\")` and `myFile.writeLine(\"Hi\")` → `my_file = open(\"data.txt\", \"w\")` and `my_file.write(\"Hi\\n\")`\n- `myFile.close()` → `my_file.close()`"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Arrays and string methods, translated",
      "code": "# ERL: array names[3]\nnames = [\"\"] * 3\nnames[0] = \"Grace\"\nnames[1] = \"Alan\"\nnames[2] = \"Hedy\"\n\n# ERL: for i = 0 to names.length - 1\nfor i in range(0, len(names)):\n    name = names[i]\n    print(\"name =\", name)\n    print(\"  name.length          ->\", len(name))\n    print(\"  name.upper           ->\", name.upper())\n    print(\"  name.left(2)         ->\", name[:2])\n    print(\"  name.right(2)        ->\", name[-2:])\n    print(\"  name.substring(1, 3) ->\", name[1:4])\n    print(\"  ASC(name.left(1))    ->\", ord(name[0]))"
    },
    {
      "id": "q3",
      "type": "question",
      "question": "In ERL, word = \"COMPUTER\". What does word.substring(3, 4) return?",
      "options": [
        "\"PUT\"",
        "\"PUTE\"",
        "\"MPUT\"",
        "\"MPU\""
      ],
      "answer": 1,
      "explanation": "Indexes start at 0, so index 3 is P. substring(3, 4) starts there and takes 4 characters: P, U, T, E. In Python that is word[3:7] – start at 3 and stop before 3 + 4 = 7. \"PUT\" is what word[3:6] gives if you mistake the 4 for a stop index."
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Strings: length, substring and upper",
      "prompt": "Translate this ERL program into Python. (`backwards` is a better name than `reversed` in Python, because `reversed` is already the name of a built-in function.)\n\n```\nword = input(\"Enter a word\")\nword = word.upper\nbackwards = \"\"\nvowels = 0\nfor i = word.length - 1 to 0 step -1\n    letter = word.substring(i, 1)\n    backwards = backwards + letter\n    if letter == \"A\" OR letter == \"E\" OR letter == \"I\" OR letter == \"O\" OR letter == \"U\" then\n        vowels = vowels + 1\n    endif\nnext i\nprint(backwards)\nprint(\"Vowels: \" + str(vowels))\nif backwards == word then\n    print(\"Palindrome\")\nendif\n```\n\nFor the input `level` it prints:\n\n```\nLEVEL\nVowels: 2\nPalindrome\n```\n\nFor the input `Python` it prints `NOHTYP` and `Vowels: 1` (and no third line).",
      "starter": "word = input(\"Enter a word: \")\n",
      "solution": "word = input(\"Enter a word: \")\nword = word.upper()\nbackwards = \"\"\nvowels = 0\nfor i in range(len(word) - 1, -1, -1):\n    letter = word[i]\n    backwards = backwards + letter\n    if letter == \"A\" or letter == \"E\" or letter == \"I\" or letter == \"O\" or letter == \"U\":\n        vowels = vowels + 1\nprint(backwards)\nprint(\"Vowels: \" + str(vowels))\nif backwards == word:\n    print(\"Palindrome\")",
      "hint": "`word.upper` needs brackets: `word.upper()`. The loop counts down to 0 inclusive, so it's `range(len(word) - 1, -1, -1)`. And `word.substring(i, 1)` – one character starting at i – is just `word[i]`.",
      "tests": [
        {
          "input": "level",
          "expected": "LEVEL\nVowels: 2\nPalindrome"
        },
        {
          "input": "Python",
          "expected": "NOHTYP\nVowels: 1"
        },
        {
          "input": "a",
          "expected": "A\nVowels: 1\nPalindrome"
        },
        {
          "input": "Racecar",
          "expected": "RACECAR\nVowels: 3\nPalindrome"
        },
        {
          "input": "rhythm",
          "expected": "MHTYHR\nVowels: 0"
        },
        {
          "input": "Banana",
          "expected": "ANANAB\nVowels: 3"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Arrays, a function and a procedure",
      "prompt": "Translate this ERL program into Python. It reads five marks into an array, uses a **function** to work out the average and a **procedure** to show the marks above it.\n\n```\nfunction average(marks)\n    total = 0\n    for i = 0 to marks.length - 1\n        total = total + marks[i]\n    next i\n    return total / marks.length\nendfunction\n\nprocedure showAbove(marks, limit)\n    for i = 0 to marks.length - 1\n        if marks[i] > limit then\n            print(\"Student \" + str(i + 1) + \": \" + str(marks[i]))\n        endif\n    next i\nendprocedure\n\narray marks[5]\nfor i = 0 to 4\n    marks[i] = int(input(\"Enter mark\"))\nnext i\nmean = average(marks)\nprint(\"Average: \" + str(mean))\nprint(\"Above average:\")\nshowAbove(marks, mean)\n```\n\nFor the inputs `10`, `20`, `30`, `40`, `50` it prints:\n\n```\nAverage: 30.0\nAbove average:\nStudent 4: 40\nStudent 5: 50\n```\n\nYou can use Python-style names such as `show_above` – the tests only check the output. In Python `/` always gives a float, which is why the average is `30.0`.",
      "starter": "# Translate the ERL program here\n",
      "solution": "def average(marks):\n    total = 0\n    for i in range(0, len(marks)):\n        total = total + marks[i]\n    return total / len(marks)\n\ndef show_above(marks, limit):\n    for i in range(0, len(marks)):\n        if marks[i] > limit:\n            print(\"Student \" + str(i + 1) + \": \" + str(marks[i]))\n\nmarks = [0] * 5\nfor i in range(0, 5):\n    marks[i] = int(input(\"Enter mark: \"))\nmean = average(marks)\nprint(\"Average: \" + str(mean))\nprint(\"Above average:\")\nshow_above(marks, mean)",
      "hint": "Both sub programs become `def` blocks: the function keeps its `return` line, the procedure has none. `marks.length` is `len(marks)`, so `for i = 0 to marks.length - 1` becomes `for i in range(0, len(marks)):`. `array marks[5]` becomes `marks = [0] * 5`.",
      "tests": [
        {
          "input": "10\n20\n30\n40\n50",
          "expected": "Average: 30.0\nAbove average:\nStudent 4: 40\nStudent 5: 50"
        },
        {
          "input": "7\n8\n8\n9\n10",
          "expected": "Average: 8.4\nAbove average:\nStudent 4: 9\nStudent 5: 10"
        },
        {
          "input": "5\n5\n5\n5\n5",
          "expected": "Average: 5.0\nAbove average:"
        },
        {
          "input": "0\n0\n0\n0\n100",
          "expected": "Average: 20.0\nAbove average:\nStudent 5: 100"
        },
        {
          "input": "60\n45\n71\n52\n58",
          "expected": "Average: 57.2\nAbove average:\nStudent 1: 60\nStudent 3: 71\nStudent 5: 58"
        }
      ]
    }
  ]
}, {
  "slug": "project-quiz",
  "title": "Project: build a quiz game",
  "spec": "2.1–2.3",
  "emoji": "🏆",
  "summary": "Bring everything together to plan, build and test a complete multiple-choice quiz game in six stages, using parallel lists, a loop, a function to ask each question, input validation, scoring and a final percentage and grade.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Your capstone project: a quiz game\nThis lesson is different. Instead of lots of small programs, you'll build **one complete program** – a multiple-choice quiz game – using almost everything from the earlier lessons: variables, `input()`, selection, loops, lists, string methods, functions and validation.\n\nIt's just the kind of program you could be asked to design, write, test or improve in Paper 2. You'll build it in **six stages**. Each exercise adds one feature, and the last exercise is the whole game. Get each stage working before you move on. Programmers call this **iterative development**: build a small part, test it, improve it, repeat.\n\n## What the finished game does\nHere is one game being played, exactly as the player sees it (the player typed a blank name, then Sam, ten, 3, b, E, C and D):\n\n```\nName:\nName cannot be blank\nName: Sam\nHow many questions? (1-5): ten\nPlease enter a whole number\nHow many questions? (1-5): 3\nGood luck, Sam!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nYour answer (A-D): b\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nYour answer (A-D): E\nPlease type A, B, C or D\nYour answer (A-D): C\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nYour answer (A-D): D\nWrong! The answer was A\nYou scored 2 out of 3\nPercentage: 67%\nGrade: Merit\nThanks for playing, Sam!\n```\n\nWhen your code is checked, only what you `print()` counts. The prompts inside `input()`, like `Your answer (A-D): `, are ignored, so you can word them however you like.\n\n## Decomposition: break the problem down\n**Decomposition** means breaking a big problem into smaller problems that are easier to solve, and to test, one at a time. A structure diagram shows how the quiz splits up:\n\n```\nQuiz game\n├── Set up the game\n│   ├── Get the name of the player     (presence check)\n│   └── Ask how many questions         (type check, range check)\n├── Play the questions                 (loop)\n│   └── Ask one question               (function)\n│       ├── Get a valid answer A-D     (validation)\n│       └── Mark it, update the score  (selection)\n└── Show the results\n    ├── Work out the percentage\n    └── Work out the grade             (function)\n```\n\nEach part at the bottom is small enough to code and test on its own, and that's what the six stages do. There's **abstraction** here too: a TV quiz has lights, music and a presenter, but our program keeps only what matters – each question, its options and the letter of the right answer.\n\n## Storing the questions: parallel lists\nThe quiz data goes in three lists that line up: item `i` of each list belongs to the same question. These are called **parallel lists** (or parallel arrays):\n\n```\nquestions = [\"Which of these is an input device?\", \"How many bits are in a byte?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\", \"A) 4  B) 16  C) 8  D) 1024\"]\nanswers = [\"B\", \"C\"]\n```\n\n`questions[1]`, `choices[1]` and `answers[1]` all describe the second question, so a loop can use one index `i` to reach all three lists. Looping with `range(len(questions))` rather than a fixed number means you can add more questions later without changing the loop. In OCR Exam Reference Language the lists are arrays:\n\n```\narray questions = [\"Which of these is an input device?\", \"How many bits are in a byte?\"]\narray answers = [\"B\", \"C\"]\nfor i = 0 to questions.length - 1\n    print(questions[i])\nnext i\n```\n\n## Tidying what the player types\nPlayers type `b` when you want `B`, or add a stray space. Two string methods fix that before you compare:\n\n- `.strip()` removes spaces from the **start and end** of a string: `\"  c \".strip()` gives `\"c\"`\n- `.upper()` converts to capitals: `\"c\".upper()` gives `\"C\"` (in ERL this is `.upper`, with no brackets)\n\nYou can chain them: `input(\"Your answer (A-D): \").strip().upper()`."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Parallel lists and tidy answers",
      "code": "questions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\"]\nanswers = [\"B\", \"C\", \"A\"]\n\n# One index, i, picks out matching items from the parallel lists\nfor i in range(len(questions)):\n    print(\"Q\" + str(i + 1) + \". \" + questions[i] + \"  (answer: \" + answers[i] + \")\")\nprint(\"There are\", len(questions), \"questions\")\n\n# Tidying what the player types - the brackets show where the spaces are\ntyped = \"  c \"\nprint(\"[\" + typed + \"]\")\nprint(\"[\" + typed.strip() + \"]\")\nprint(\"[\" + typed.strip().upper() + \"]\")\nprint(typed.strip().upper() == answers[1])"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Stage 1 – Ask one question",
      "prompt": "Every quiz is built from one simple job: ask a question and check the answer. Start there.\n\nThe starter stores one question, its options and the letter of the correct answer. Write code that:\n\n1. prints the question, then the options on the next line\n2. reads the answer with `input()` and tidies it with `.strip().upper()`, so `c` and ` c ` both count as `C`\n3. prints `Correct!` if it matches `answer`, otherwise `Wrong! The answer was C` (join on the `answer` variable rather than typing the letter)\n\nIf the player types `c`:\n\n```\nHow many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\n```\n\nIf the player types `8` (the value, not the letter):\n\n```\nHow many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\n```",
      "starter": "question = \"How many bits are in a byte?\"\nchoices = \"A) 4  B) 16  C) 8  D) 1024\"\nanswer = \"C\"\n\n# Stage 1: print the question and the choices, read the player's answer, then check it\n",
      "solution": "question = \"How many bits are in a byte?\"\nchoices = \"A) 4  B) 16  C) 8  D) 1024\"\nanswer = \"C\"\n\nprint(question)\nprint(choices)\nchoice = input(\"Your answer (A-D): \").strip().upper()\nif choice == answer:\n    print(\"Correct!\")\nelse:\n    print(\"Wrong! The answer was \" + answer)",
      "hint": "Read and tidy in one line: `choice = input(\"Your answer (A-D): \").strip().upper()`. Then use `if choice == answer:` with an `else`. Join the message with `+`: `\"Wrong! The answer was \" + answer`.",
      "tests": [
        {
          "input": "C",
          "expected": "How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!"
        },
        {
          "input": "c",
          "expected": "How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!"
        },
        {
          "input": "  c ",
          "expected": "How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!"
        },
        {
          "input": "8",
          "expected": "How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C"
        },
        {
          "input": "A",
          "expected": "How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Stage 2 – Loop through the questions and keep score",
      "prompt": "One question isn't much of a quiz. The starter now stores **three** questions in parallel lists: `questions[i]`, `choices[i]` and `answers[i]` all belong to the same question.\n\nUse a `for` loop over the indexes to ask every question in turn, the same way as in stage 1, but:\n\n- start each question with its number, counting from 1: `Q1. `, `Q2. ` and so on\n- add 1 to `score` for every correct answer\n- after the loop, print the score, like `You scored 2 out of 3` (use `len(questions)` for the total, so it still works when more questions are added)\n\nIf the player types `b`, `C` then `D`:\n\n```\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 2 out of 3\n```",
      "starter": "questions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\"]\nanswers = [\"B\", \"C\", \"A\"]\n\nscore = 0\n# Stage 2: loop through the questions, ask each one and keep score\n",
      "solution": "questions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\"]\nanswers = [\"B\", \"C\", \"A\"]\n\nscore = 0\nfor i in range(len(questions)):\n    print(\"Q\" + str(i + 1) + \". \" + questions[i])\n    print(choices[i])\n    choice = input(\"Your answer (A-D): \").strip().upper()\n    if choice == answers[i]:\n        print(\"Correct!\")\n        score = score + 1\n    else:\n        print(\"Wrong! The answer was \" + answers[i])\nprint(\"You scored \" + str(score) + \" out of \" + str(len(questions)))",
      "hint": "Loop with `for i in range(len(questions)):` and use `i` as the index into all three lists. The question number is `i + 1`, cast with `str()` before you join it: `\"Q\" + str(i + 1) + \". \" + questions[i]`. Keep `score = 0` **before** the loop, and put the final `print` **after** it (not indented), so it only runs once.",
      "tests": [
        {
          "input": "B\nC\nA",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nYou scored 3 out of 3"
        },
        {
          "input": "b\nC\nD",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 2 out of 3"
        },
        {
          "input": "A\n c \nB",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 1 out of 3"
        },
        {
          "input": "D\nD\nD",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 0 out of 3"
        },
        {
          "input": "a\nc\na",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nYou scored 2 out of 3"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "In stage 2, a student moves the line score = 0 so that it is the first line inside the for loop. The player gets all three questions right. What is printed at the end?",
      "options": [
        "You scored 3 out of 3",
        "You scored 1 out of 3",
        "You scored 0 out of 3",
        "An error, because score is not defined after the loop"
      ],
      "answer": 1,
      "explanation": "score is reset to 0 at the start of every pass, so each correct answer only ever takes it from 0 to 1. After the last question it is 1. Set a running total to 0 once, before the loop."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Why use functions?\nAfter stage 2 all the code for asking a question sits inside the loop. Moving it into a **function** gives you:\n\n- **Decomposition** – each sub program does one job, so the main program reads like the plan.\n- **Reuse** – write the code once and call it as many times as you need.\n- **Easier testing** – you can test one function on its own before testing the whole game.\n- **Easier teamwork** – different programmers can write different functions at the same time.\n\n## Returning True or False\n`ask_question` has two jobs: talk to the player, **and** tell the main program whether they were right. It does the second job by **returning** a Boolean:\n\n```\ndef ask_question(number, question, options, answer):\n    # print the question and options, then read the choice\n    ...\n    if choice == answer:\n        print(\"Correct!\")\n        return True\n    else:\n        print(\"Wrong! The answer was \" + answer)\n        return False\n```\n\nThe main program puts the call straight inside an `if`:\n\n```\nscore = 0\nfor i in range(len(questions)):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\n```\n\nThe `if` calls the function and then checks whatever it returns, so there's no need to write `== True`. The arguments are matched to the parameters **in order**: `i + 1` becomes `number`, `questions[i]` becomes `question`, and so on. The question number is `i + 1` because players count from 1 but list indexes start at 0.\n\nWhy not add 1 to `score` inside the function? Because `score` belongs to the main program. A variable that is assigned inside a function is **local** to it, so `score = score + 1` inside `ask_question` would crash with an `UnboundLocalError`. Returning a value is the clean way to pass information back.\n\nIn OCR Exam Reference Language the function looks like this (ERL has no `.strip()`):\n\n```\nfunction askQuestion(number, question, options, answer)\n    print(\"Q\" + str(number) + \". \" + question)\n    print(options)\n    choice = input(\"Your answer (A-D)\").upper\n    if choice == answer then\n        print(\"Correct!\")\n        return true\n    else\n        print(\"Wrong! The answer was \" + answer)\n        return false\n    endif\nendfunction\n```\n\n## Common mistakes\n- Writing `print(True)` instead of `return True`: the function then returns `None`, so the score never goes up.\n- Putting `return True` **before** `print(\"Correct!\")`: a function stops as soon as it returns, so the message never appears.\n- Calling the function twice, for example once to print its result and again in the `if`: the player gets asked the same question twice."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "A function that returns True or False",
      "code": "def is_correct(choice, answer):\n    # Tidy what was typed, then compare it with the right letter.\n    # The == comparison is True or False, and that is what gets returned.\n    return choice.strip().upper() == answer\n\n\nprint(is_correct(\"B\", \"B\"))\nprint(is_correct(\"  b \", \"B\"))\nprint(is_correct(\"C\", \"B\"))\n\n# The returned value can go straight into an if\nscore = 0\nfor attempt in [\"A\", \"d\", \"b\"]:\n    if is_correct(attempt, \"B\"):\n        print(attempt, \"is right\")\n        score = score + 1\n    else:\n        print(attempt, \"is wrong\")\nprint(\"Score:\", score)"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Stage 3 – A function to ask one question",
      "prompt": "The quiz has grown to **five** questions, and the code that asks one question is moving into a function so the main program stays short.\n\nThe main program is already written, so **don't change it**. Complete the function `ask_question(number, question, options, answer)` so that it:\n\n1. prints `Q`, the number, `. ` and the question, e.g. `Q4. Which search only works on a sorted list?`\n2. prints the options on the next line\n3. reads the answer and tidies it with `.strip().upper()`\n4. prints `Correct!` and **returns `True`** if it matches `answer`; otherwise prints `Wrong! The answer was B` (with the right letter) and **returns `False`**\n\nThe main program adds 1 to the score each time your function returns `True`, then prints the total. If the player types `D`, `C`, `B`, `B` and `D`, the end of the output is:\n\n```\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 3 out of 5\n```",
      "starter": "def ask_question(number, question, options, answer):\n    # Stage 3: print the question and its options, read and tidy the answer,\n    # print Correct! or Wrong! The answer was ..., then return True or False\n    return False\n\n\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# Main program - don't change this part\nscore = 0\nfor i in range(len(questions)):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\nprint(\"You scored \" + str(score) + \" out of \" + str(len(questions)))\n",
      "solution": "def ask_question(number, question, options, answer):\n    print(\"Q\" + str(number) + \". \" + question)\n    print(options)\n    choice = input(\"Your answer (A-D): \").strip().upper()\n    if choice == answer:\n        print(\"Correct!\")\n        return True\n    else:\n        print(\"Wrong! The answer was \" + answer)\n        return False\n\n\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# Main program - don't change this part\nscore = 0\nfor i in range(len(questions)):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\nprint(\"You scored \" + str(score) + \" out of \" + str(len(questions)))",
      "hint": "It's your stage 2 code for one question, moved into the function. Use the parameters instead of the lists: `number` instead of `i + 1`, `question` instead of `questions[i]`, `options` instead of `choices[i]` and `answer` instead of `answers[i]`. Put `return True` **after** `print(\"Correct!\")`, because nothing after a `return` runs.",
      "tests": [
        {
          "input": "B\nC\nA\nB\nD",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 5 out of 5"
        },
        {
          "input": "b\n c\na\nb \na",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 4 out of 5"
        },
        {
          "input": "A\nA\nA\nA\nA",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 1 out of 5"
        },
        {
          "input": "C\nB\nD\nA\nC",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 0 out of 5"
        },
        {
          "input": "D\nC\nB\nB\nD",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 3 out of 5"
        }
      ]
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Validating the answer\nWhat should happen if the player types `E`, `Keyboard` or just presses Enter? So far it's simply marked wrong. A **robust** program validates input: it checks that the input is sensible and keeps asking until it is.\n\nWhen only a few answers are allowed, check the input against a **list of allowed values**. Here's the pattern for a yes/no question. Read once before the loop, then again at the **end** of the loop body:\n\n```\nagain = input(\"Play again? (Y/N): \").strip().upper()\nwhile again not in [\"Y\", \"N\"]:\n    print(\"Please type Y or N\")\n    again = input(\"Play again? (Y/N): \").strip().upper()\n```\n\n**Watch out:** don't write `while again not in \"YN\":`. With a string, `in` checks for a **substring**, and the empty string is inside every string, as is `\"YN\"`. Pressing Enter would get straight through. A list only accepts exact matches.\n\nExam Reference Language has no `in`, so compare with each allowed value, joined with **AND**:\n\n```\nagain = input(\"Play again? (Y/N)\").upper\nwhile again != \"Y\" AND again != \"N\"\n    print(\"Please type Y or N\")\n    again = input(\"Play again? (Y/N)\").upper\nendwhile\n```\n\nWith **OR** the condition is always true (every answer is either \"not Y\" or \"not N\"), so the loop never ends. That's a classic exam mistake.\n\n## Validating the set-up\nThe finished game asks two things before it starts, and each needs a different check:\n\n- **Name** – a *presence check*: it mustn't be blank. Use `.strip()` first, so a name that is only spaces counts as blank.\n- **How many questions** – a *type check* (is it a whole number?) then a *range check* (is it from 1 to 5?).\n\nThe type check must come **first**, because `int(\"ten\")` crashes with a `ValueError`. `.isdigit()` is `True` only if the string isn't empty and every character is a digit, so after it passes it's safe to call `int()`. A `valid` flag lets you give a different message for each problem:\n\n```\nvalid = False\nwhile not valid:\n    text = input(\"Pick a level (1-3): \")\n    if not text.isdigit():\n        print(\"Please enter a whole number\")\n    elif int(text) < 1 or int(text) > 3:\n        print(\"Please enter a number from 1 to 3\")\n    else:\n        valid = True\nlevel = int(text)\n```\n\n## Choosing test data\nPlan your test data before you run the program. For \"how many questions\" (1 to 5 allowed):\n\n- **Normal** – sensible data that should be accepted, e.g. `3`\n- **Boundary** – data at the edges: `1` and `5` should be accepted, and `0` and `6`, just outside, rejected\n- **Invalid** – the right type but not allowed, e.g. `9`, rejected with the range message\n- **Erroneous** – the wrong type, e.g. `ten`, `2.5` or a blank answer, rejected with the whole-number message"
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Stage 4 – Validate the answer",
      "prompt": "At the moment a typo like `E` or `Keyboard` is just marked wrong. Make the game robust: it should **keep asking** until the player types a valid letter.\n\n`ask_question` now gets the player's answer by calling `get_choice()`. Complete `get_choice()` so that it:\n\n1. reads an answer with `input()` and tidies it with `.strip().upper()`\n2. while the answer is not `A`, `B`, `C` or `D`, prints `Please type A, B, C or D` and reads (and tidies) a new answer\n3. returns the valid letter\n\nOnly change `get_choice()`. A blank answer and answers such as `AB` must be rejected too. If the player types `E` and then `b` for the first question, the output begins:\n\n```\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nCorrect!\n```",
      "starter": "def get_choice():\n    # Stage 4: keep asking until the answer is A, B, C or D, then return it\n    choice = input(\"Your answer (A-D): \").strip().upper()\n    return choice\n\n\ndef ask_question(number, question, options, answer):\n    print(\"Q\" + str(number) + \". \" + question)\n    print(options)\n    choice = get_choice()\n    if choice == answer:\n        print(\"Correct!\")\n        return True\n    else:\n        print(\"Wrong! The answer was \" + answer)\n        return False\n\n\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# Main program\nscore = 0\nfor i in range(len(questions)):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\nprint(\"You scored \" + str(score) + \" out of \" + str(len(questions)))\n",
      "solution": "def get_choice():\n    choice = input(\"Your answer (A-D): \").strip().upper()\n    while choice not in [\"A\", \"B\", \"C\", \"D\"]:\n        print(\"Please type A, B, C or D\")\n        choice = input(\"Your answer (A-D): \").strip().upper()\n    return choice\n\n\ndef ask_question(number, question, options, answer):\n    print(\"Q\" + str(number) + \". \" + question)\n    print(options)\n    choice = get_choice()\n    if choice == answer:\n        print(\"Correct!\")\n        return True\n    else:\n        print(\"Wrong! The answer was \" + answer)\n        return False\n\n\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# Main program\nscore = 0\nfor i in range(len(questions)):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\nprint(\"You scored \" + str(score) + \" out of \" + str(len(questions)))",
      "hint": "Use the same shape as the Y/N example: read once before the loop, then again as the last line inside the loop. Check against a list: `while choice not in [\"A\", \"B\", \"C\", \"D\"]:`. Checking `in \"ABCD\"` would let a blank answer or `AB` through. Finish with `return choice` after the loop (not inside it).",
      "tests": [
        {
          "input": "E\nb\nc\na\nb\nd",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 5 out of 5"
        },
        {
          "input": "\nAB\n c \nC\n1\nA\nB\nB",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nPlease type A, B, C or D\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nPlease type A, B, C or D\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 3 out of 5"
        },
        {
          "input": "Keyboard\nB\n8\nbits\nC\nCPU\na\nbinary\nlinear\nB\n11\nA",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nPlease type A, B, C or D\nPlease type A, B, C or D\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nPlease type A, B, C or D\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nPlease type A, B, C or D\nPlease type A, B, C or D\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nPlease type A, B, C or D\nWrong! The answer was D\nYou scored 4 out of 5"
        },
        {
          "input": "A\nA\nA\nA\nA",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 1 out of 5"
        },
        {
          "input": "x\ny\nz\nD\nD\nD\nD\nD",
          "expected": "Q1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nPlease type A, B, C or D\nPlease type A, B, C or D\nWrong! The answer was B\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 1 out of 5"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Which line of Exam Reference Language correctly starts a loop that keeps asking while the answer is not Y and not N?",
      "options": [
        "while again != \"Y\" OR again != \"N\"",
        "while again != \"Y\" AND again != \"N\"",
        "while again == \"Y\" AND again == \"N\"",
        "while again == \"Y\" OR again == \"N\""
      ],
      "answer": 1,
      "explanation": "The loop should repeat only when the answer is neither Y nor N, so both tests must be true: AND. With OR the condition is always true (Y is not N, and N is not Y), so the loop never ends. The == versions repeat on valid answers instead of invalid ones."
    },
    {
      "id": "t4",
      "type": "text",
      "body": "## Working out the percentage\nThe percentage is the score divided by the number of questions, multiplied by 100:\n\n```\npercentage = round(score / total * 100)\n```\n\n`/` always gives a float, so 2 out of 3 is `66.66666666666666`. `round()` with one value gives the **nearest whole number** as an `int`, which is `67`. Don't use `int()` here: it chops off the decimal part and gives `66`, which is wrong.\n\nValidation protects this line too. The number of questions is at least 1, so `total` can never be 0 and the program can't crash with a `ZeroDivisionError`.\n\n## Choosing the grade\nA grade function takes the percentage and **returns** a word. The order of the checks matters: check the **highest** boundary first, and use `>=` so that exactly 80 gets the top grade. Here's what goes wrong when the order is reversed:\n\n```\nif percentage >= 40:\n    return \"Pass\"\nelif percentage >= 80:      # never reached: 95 is already >= 40\n    return \"Distinction\"\n```\n\nOnly the first true branch runs, so 95% would come out as a Pass.\n\n## Putting it all together\nWith the functions doing the hard work, the main program is short. As steps:\n\n1. Get a valid name (presence check) and a valid number of questions (type and range check).\n2. Print `Good luck, NAME!` and set the score to 0.\n3. For each of the first *n* questions, call `ask_question` and add 1 to the score if it returns `True`.\n4. Work out the percentage and grade, and print the results.\n\nPut all the `def` blocks **at the top**, then the main program underneath. Python must have run a `def` before you can call that function.\n\n## Testing the whole game\nTesting each stage as you build it is **iterative testing**. When the program is complete, **final testing** (sometimes called terminal testing) checks that everything works together. A good final test plan for the quiz includes:\n\n- all answers right (100%), all wrong (0%) and a mixture\n- scores that land exactly on a grade boundary, like 4 out of 5 (80%) and 2 out of 5 (40%)\n- invalid answers such as `E`, `AB` and a blank answer\n- every kind of bad set-up input: a blank name, `0`, `6` and `ten`\n\n## Take it further\nOnce stage 6 passes, copy your game into the Python playground and try some extensions:\n\n- shuffle the order of the questions (shuffle a list of indexes with `random.shuffle`, so the three lists stay lined up)\n- save each name and score to a file, then show a high-score table\n- give two attempts per question: 2 points for a right first answer, 1 point for a right second answer"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Percentages: round() versus int()",
      "code": "# Percentages for every possible score out of 3\ntotal = 3\nfor score in range(total + 1):\n    exact = score / total * 100\n    print(score, \"out of\", total, \"is\", exact)\n    print(\"   round() gives\", round(exact), \"and int() gives\", int(exact))\n\n# round() gives back an int, so it joins neatly onto a string with str()\nprint(\"Percentage: \" + str(round(2 / 3 * 100)) + \"%\")"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Stage 5 – Percentage and grade",
      "prompt": "Time for the results. So that you can test this part on its own, the starter reads the final score and the number of questions as inputs, as if a quiz has just finished.\n\nFirst complete the function `get_grade(percentage)` so that it **returns** (not prints) the grade:\n\n- 80 or more: `Distinction`\n- 60 or more: `Merit`\n- 40 or more: `Pass`\n- below 40: `Fail`\n\nThen, in the main program, work out the percentage **rounded to the nearest whole number** with `round()`, and print three lines. For a score of 2 out of 3 (66.66…%):\n\n```\nYou scored 2 out of 3\nPercentage: 67%\nGrade: Merit\n```",
      "starter": "def get_grade(percentage):\n    # Stage 5: return \"Distinction\", \"Merit\", \"Pass\" or \"Fail\"\n    return \"\"\n\n\nscore = int(input(\"Score: \"))\ntotal = int(input(\"Number of questions: \"))\n\n# Work out the percentage, then print the three result lines\n",
      "solution": "def get_grade(percentage):\n    if percentage >= 80:\n        return \"Distinction\"\n    elif percentage >= 60:\n        return \"Merit\"\n    elif percentage >= 40:\n        return \"Pass\"\n    else:\n        return \"Fail\"\n\n\nscore = int(input(\"Score: \"))\ntotal = int(input(\"Number of questions: \"))\n\npercentage = round(score / total * 100)\nprint(\"You scored \" + str(score) + \" out of \" + str(total))\nprint(\"Percentage: \" + str(percentage) + \"%\")\nprint(\"Grade: \" + get_grade(percentage))",
      "hint": "`percentage = round(score / total * 100)` gives a whole number, so `str(percentage)` shows `67` rather than `66.66666666666666`. In `get_grade`, check the highest grade first with `>=` and `return` a string in every branch. Watch the boundaries: exactly 80 is a Distinction and exactly 40 is a Pass.",
      "tests": [
        {
          "input": "4\n5",
          "expected": "You scored 4 out of 5\nPercentage: 80%\nGrade: Distinction"
        },
        {
          "input": "3\n5",
          "expected": "You scored 3 out of 5\nPercentage: 60%\nGrade: Merit"
        },
        {
          "input": "2\n5",
          "expected": "You scored 2 out of 5\nPercentage: 40%\nGrade: Pass"
        },
        {
          "input": "2\n3",
          "expected": "You scored 2 out of 3\nPercentage: 67%\nGrade: Merit"
        },
        {
          "input": "1\n3",
          "expected": "You scored 1 out of 3\nPercentage: 33%\nGrade: Fail"
        },
        {
          "input": "0\n4",
          "expected": "You scored 0 out of 4\nPercentage: 0%\nGrade: Fail"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Stage 6 – The complete game",
      "prompt": "Put it all together! Copy in your three functions from earlier stages (`get_choice`, `ask_question` and `get_grade`), then write the main program underneath the quiz data. It should:\n\n1. Ask for the player's name and tidy it with `.strip()`. While it is blank, print `Name cannot be blank` and ask again.\n2. Ask how many questions they want. If the answer isn't a whole number, print `Please enter a whole number`. If it is a whole number but not from 1 to 5, print `Please enter a number from 1 to 5`. Keep asking until it's valid. Make the 5 from `len(questions)`.\n3. Print `Good luck, NAME!`\n4. Ask that many questions, starting from the first, using `ask_question`, and keep score.\n5. Print the three result lines from stage 5 (with the number of questions asked as the total), then `Thanks for playing, NAME!`\n\nThis is the game from the start of the lesson. The player types a blank name, `Sam`, `ten`, `3`, then `b`, `E`, `C` and `D`:\n\n```\nName cannot be blank\nPlease enter a whole number\nGood luck, Sam!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nPlease type A, B, C or D\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 2 out of 3\nPercentage: 67%\nGrade: Merit\nThanks for playing, Sam!\n```",
      "starter": "# Stage 6: the complete quiz game\n\n# --- Functions: copy in get_choice, ask_question and get_grade ---\n\n\n# --- Quiz data ---\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# --- Main program ---\n",
      "solution": "# Stage 6: the complete quiz game\n\n# --- Functions ---\ndef get_choice():\n    choice = input(\"Your answer (A-D): \").strip().upper()\n    while choice not in [\"A\", \"B\", \"C\", \"D\"]:\n        print(\"Please type A, B, C or D\")\n        choice = input(\"Your answer (A-D): \").strip().upper()\n    return choice\n\n\ndef ask_question(number, question, options, answer):\n    print(\"Q\" + str(number) + \". \" + question)\n    print(options)\n    choice = get_choice()\n    if choice == answer:\n        print(\"Correct!\")\n        return True\n    else:\n        print(\"Wrong! The answer was \" + answer)\n        return False\n\n\ndef get_grade(percentage):\n    if percentage >= 80:\n        return \"Distinction\"\n    elif percentage >= 60:\n        return \"Merit\"\n    elif percentage >= 40:\n        return \"Pass\"\n    else:\n        return \"Fail\"\n\n\n# --- Quiz data ---\nquestions = [\"Which of these is an input device?\",\n             \"How many bits are in a byte?\",\n             \"What does CPU stand for?\",\n             \"Which search only works on a sorted list?\",\n             \"What is the binary number 1011 in denary?\"]\nchoices = [\"A) Monitor  B) Keyboard  C) Printer  D) Speaker\",\n           \"A) 4  B) 16  C) 8  D) 1024\",\n           \"A) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\",\n           \"A) Linear search  B) Binary search  C) Both of them  D) Neither of them\",\n           \"A) 9  B) 13  C) 1011  D) 11\"]\nanswers = [\"B\", \"C\", \"A\", \"B\", \"D\"]\n\n# --- Main program ---\nname = input(\"Name: \").strip()\nwhile name == \"\":\n    print(\"Name cannot be blank\")\n    name = input(\"Name: \").strip()\n\nvalid = False\nwhile not valid:\n    text = input(\"How many questions? (1-\" + str(len(questions)) + \"): \").strip()\n    if not text.isdigit():\n        print(\"Please enter a whole number\")\n    elif int(text) < 1 or int(text) > len(questions):\n        print(\"Please enter a number from 1 to \" + str(len(questions)))\n    else:\n        valid = True\ntotal = int(text)\n\nprint(\"Good luck, \" + name + \"!\")\nscore = 0\nfor i in range(total):\n    if ask_question(i + 1, questions[i], choices[i], answers[i]):\n        score = score + 1\n\npercentage = round(score / total * 100)\nprint(\"You scored \" + str(score) + \" out of \" + str(total))\nprint(\"Percentage: \" + str(percentage) + \"%\")\nprint(\"Grade: \" + get_grade(percentage))\nprint(\"Thanks for playing, \" + name + \"!\")",
      "hint": "Build it up and run it after each step: the name first, then the number of questions, then the question loop, then the results. For the number, use a `valid` flag and check `text.isdigit()` **before** you call `int(text)`, because `int(\"ten\")` crashes. The loop is `for i in range(total):`, and the percentage uses `total` (the number of questions asked), not `len(questions)`.",
      "tests": [
        {
          "input": "\nSam\nten\n3\nb\nE\nC\nD",
          "expected": "Name cannot be blank\nPlease enter a whole number\nGood luck, Sam!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nPlease type A, B, C or D\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nWrong! The answer was A\nYou scored 2 out of 3\nPercentage: 67%\nGrade: Merit\nThanks for playing, Sam!"
        },
        {
          "input": "   \nPriya\n0\n6\n2.5\n5\nB\nC\nA\nB\nD",
          "expected": "Name cannot be blank\nPlease enter a number from 1 to 5\nPlease enter a number from 1 to 5\nPlease enter a whole number\nGood luck, Priya!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nCorrect!\nYou scored 5 out of 5\nPercentage: 100%\nGrade: Distinction\nThanks for playing, Priya!"
        },
        {
          "input": "Lee\n1\nA",
          "expected": "Good luck, Lee!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nWrong! The answer was B\nYou scored 0 out of 1\nPercentage: 0%\nGrade: Fail\nThanks for playing, Lee!"
        },
        {
          "input": "Jo\n4\nx\nb\nc\nAB\na\nC",
          "expected": "Good luck, Jo!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nPlease type A, B, C or D\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nPlease type A, B, C or D\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nYou scored 3 out of 4\nPercentage: 75%\nGrade: Merit\nThanks for playing, Jo!"
        },
        {
          "input": "Ava\n5\nB\nA\nA\nA\nA",
          "expected": "Good luck, Ava!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nWrong! The answer was C\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nWrong! The answer was B\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 2 out of 5\nPercentage: 40%\nGrade: Pass\nThanks for playing, Ava!"
        },
        {
          "input": "\n\nKai\n\n7\n5\nb\nc\na\nb\na",
          "expected": "Name cannot be blank\nName cannot be blank\nPlease enter a whole number\nPlease enter a number from 1 to 5\nGood luck, Kai!\nQ1. Which of these is an input device?\nA) Monitor  B) Keyboard  C) Printer  D) Speaker\nCorrect!\nQ2. How many bits are in a byte?\nA) 4  B) 16  C) 8  D) 1024\nCorrect!\nQ3. What does CPU stand for?\nA) Central Processing Unit  B) Computer Power Unit  C) Central Program Utility  D) Control Panel Unit\nCorrect!\nQ4. Which search only works on a sorted list?\nA) Linear search  B) Binary search  C) Both of them  D) Neither of them\nCorrect!\nQ5. What is the binary number 1011 in denary?\nA) 9  B) 13  C) 1011  D) 11\nWrong! The answer was D\nYou scored 4 out of 5\nPercentage: 80%\nGrade: Distinction\nThanks for playing, Kai!"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "The game accepts from 1 to 5 questions. Which set of test data checks the boundaries, including the values just outside them?",
      "options": [
        "0, 1, 5 and 6",
        "1, 2, 3, 4 and 5",
        "3 and ten",
        "-100 and 100"
      ],
      "answer": 0,
      "explanation": "Boundary testing checks the edges of the valid range: 1 and 5 should be accepted, while 0 and 6 (just outside) should be rejected. 1 to 5 are all normal data except the ends, ten is erroneous, and -100 and 100 are far from the boundaries."
    }
  ]
});

// --- Lessons added later (generated from reviewed text; edit the lesson objects here) ---
LESSON_TEMPLATES.push({
  "slug": "div-mod",
  "title": "DIV and MOD: quotients and remainders",
  "spec": "2.2",
  "emoji": "➗",
  "summary": "Whole-number division and remainders with // and %: odd and even, splitting time and money into units, and pulling a number apart digit by digit.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Two answers from one division\nWhen you divide 17 sweets between 5 children, each child gets **3** and there are **2** left over. Those are two different answers, and programs often need just one of them:\n\n- **DIV** gives the whole-number part of a division (the *quotient*).\n- **MOD** gives what is left over (the *remainder*).\n\n```\nOCR Exam Reference Language     Python        answer\n17 DIV 5                        17 // 5       3\n17 MOD 5                        17 % 5        2\n17 / 5                          17 / 5        3.4\n```\n\nIn Python, `//` is DIV and `%` is MOD. The single `/` is ordinary division, and it **always gives a real number** (a float), even when the answer is whole: `10 / 5` is `2.0`.\n\n## Check your answer\nDIV and MOD always fit together. Multiply the DIV answer by what you divided by, add the MOD answer, and you are back where you started:\n\n```\n17 // 5 = 3      17 % 5 = 2      3 * 5 + 2 = 17\n```\n\n## What MOD is good for\n- **Odd or even:** `n % 2` is `0` for an even number and `1` for an odd one.\n- **Divisible by:** `n % 5 == 0` is True when n is a multiple of 5.\n- **Smaller than the divisor:** `3 % 7` is `3`, because 7 goes into 3 zero times, with 3 left over.\n\nA MOD answer is always smaller than the number you divided by: `n % 5` can only ever be 0, 1, 2, 3 or 4."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "DIV and MOD side by side",
      "code": "sweets = 17\nchildren = 5\nprint(\"Each child gets\", sweets // children)\nprint(\"Left over:\", sweets % children)\nprint(\"Ordinary division gives\", sweets / children)\n\n# MOD goes round in a cycle: 1, 2, 0, 1, 2, 0...\nfor n in range(1, 7):\n    print(n, \"MOD 3 =\", n % 3)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Odd or even",
      "prompt": "Ask for a whole number. Print `even` if it is even, or `odd` if it is odd.",
      "starter": "number = int(input(\"Number: \"))\n",
      "solution": "number = int(input(\"Number: \"))\nif number % 2 == 0:\n    print(\"even\")\nelse:\n    print(\"odd\")",
      "hint": "An even number has no remainder when you divide it by 2, so test `number % 2 == 0`.",
      "tests": [
        {
          "input": "4",
          "expected": "even"
        },
        {
          "input": "7",
          "expected": "odd"
        },
        {
          "input": "0",
          "expected": "even"
        },
        {
          "input": "101",
          "expected": "odd"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Sharing sweets",
      "prompt": "Ask how many sweets there are, then how many children. Share the sweets out equally and print how many **each** child gets and how many are **left over**:\n\n```\nEach: 3\nLeft over: 2\n```",
      "starter": "sweets = int(input(\"Sweets: \"))\nchildren = int(input(\"Children: \"))\n",
      "solution": "sweets = int(input(\"Sweets: \"))\nchildren = int(input(\"Children: \"))\nprint(\"Each:\", sweets // children)\nprint(\"Left over:\", sweets % children)",
      "hint": "Use `//` for how many each child gets and `%` for the leftovers. `print(\"Each:\", value)` puts the space in for you.",
      "tests": [
        {
          "input": "17\n5",
          "expected": "Each: 3\nLeft over: 2"
        },
        {
          "input": "20\n4",
          "expected": "Each: 5\nLeft over: 0"
        },
        {
          "input": "3\n7",
          "expected": "Each: 0\nLeft over: 3"
        },
        {
          "input": "100\n8",
          "expected": "Each: 12\nLeft over: 4"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "What is 23 MOD 5?",
      "options": [
        "4",
        "3",
        "4.6",
        "5"
      ],
      "answer": 1,
      "explanation": "5 goes into 23 four times (that's 20), leaving a remainder of 3. 4 is 23 DIV 5, and 4.6 is ordinary division."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Splitting into units\nDIV and MOD are a team whenever a total has to be split into bigger and smaller units. To turn **200 seconds** into minutes and seconds:\n\n```\nminutes = 200 // 60     # 3 whole minutes\nseconds = 200 % 60      # 20 seconds left over\n```\n\nThe same idea works for pence into pounds and pence (`// 100` and `% 100`), days into weeks and days (`// 7` and `% 7`), and bits into bytes (`// 8` and `% 8`).\n\nFor three units, do it in two steps. Take out the biggest unit first, then split what is left:\n\n```\ntotal = 7384                 # seconds\nhours = total // 3600        # 2\nleft = total % 3600          # 184 seconds still to split\nminutes = left // 60         # 3\nseconds = left % 60          # 4\n```\n\n## Giving change\nA machine that gives change uses the biggest coins first. After each coin, MOD tells you how much is still owed:\n\n```\npence = 84\nfifties = pence // 50    # 1\npence = pence % 50       # 34 still to give\ntwenties = pence // 20   # 1\npence = pence % 20       # 14 still to give\n```\n\n## Wrapping round\nMOD also makes numbers wrap round, like a clock. Five hours after 22:00 is not 27:00:\n\n```\n(22 + 5) % 24      # 3, so 03:00\n```"
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Minutes and seconds, and a clock that wraps round",
      "code": "total = 200\nminutes = total // 60\nseconds = total % 60\nprint(total, \"seconds is\", minutes, \"min\", seconds, \"s\")\n\nhour = 22\nlater = (hour + 5) % 24\nprint(\"5 hours after 22:00 the hour is\", later)\n\ndays = [\"Mon\", \"Tue\", \"Wed\", \"Thu\", \"Fri\", \"Sat\", \"Sun\"]\ntoday = 5    # Sat\nprint(\"3 days after\", days[today], \"is\", days[(today + 3) % 7])"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Film length",
      "prompt": "Ask for the length of a film in **minutes**. Print it in hours and minutes, exactly like this:\n\n```\n2 h 15 min\n```",
      "starter": "length = int(input(\"Minutes: \"))\n",
      "solution": "length = int(input(\"Minutes: \"))\nhours = length // 60\nminutes = length % 60\nprint(hours, \"h\", minutes, \"min\")",
      "hint": "There are 60 minutes in an hour: `length // 60` is the whole hours and `length % 60` is the minutes left over.",
      "tests": [
        {
          "input": "135",
          "expected": "2 h 15 min"
        },
        {
          "input": "60",
          "expected": "1 h 0 min"
        },
        {
          "input": "45",
          "expected": "0 h 45 min"
        },
        {
          "input": "200",
          "expected": "3 h 20 min"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Change machine",
      "prompt": "A machine gives change using **50p, 20p and 10p** coins, always using the biggest coins it can. Any pence it can't pay with those coins are left.\n\nAsk for an amount in pence and print how many of each coin to give, then what's left. For 184p:\n\n```\n50p: 3\n20p: 1\n10p: 1\nLeft: 4\n```",
      "starter": "pence = int(input(\"Pence: \"))\nprint(\"50p:\", pence // 50)\npence = pence % 50\n# Now do the same for 20p and 10p coins\n",
      "solution": "pence = int(input(\"Pence: \"))\nprint(\"50p:\", pence // 50)\npence = pence % 50\nprint(\"20p:\", pence // 20)\npence = pence % 20\nprint(\"10p:\", pence // 10)\npence = pence % 10\nprint(\"Left:\", pence)",
      "hint": "After each coin, replace `pence` with what is still owed: `pence = pence % 20`. What remains after the 10p coins is the amount left.",
      "tests": [
        {
          "input": "184",
          "expected": "50p: 3\n20p: 1\n10p: 1\nLeft: 4"
        },
        {
          "input": "99",
          "expected": "50p: 1\n20p: 2\n10p: 0\nLeft: 9"
        },
        {
          "input": "50",
          "expected": "50p: 1\n20p: 0\n10p: 0\nLeft: 0"
        },
        {
          "input": "7",
          "expected": "50p: 0\n20p: 0\n10p: 0\nLeft: 7"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "A program stores a time as 500 seconds. Which pair of calculations gives the minutes and the seconds?",
      "options": [
        "500 // 60 and 500 % 60",
        "500 % 60 and 500 // 60",
        "500 / 60 and 500 - 60",
        "500 // 100 and 500 % 100"
      ],
      "answer": 0,
      "explanation": "500 // 60 is 8 whole minutes, and 500 % 60 is the 20 seconds left over: 8 × 60 + 20 = 500."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Pulling a number apart\nDividing by 10 is special, because our numbers are written in base 10:\n\n- `n % 10` gives the **last digit** of n.\n- `n // 10` **removes** the last digit.\n\n```\n4728 % 10      # 8\n4728 // 10     # 472\n```\n\nDo both in a loop and you can visit every digit of a number, from right to left. The loop stops when there are no digits left:\n\n```\nn = 4728\nwhile n > 0:\n    digit = n % 10\n    print(digit)        # 8, then 2, then 7, then 4\n    n = n // 10\n```\n\nThis is how programs add up the digits of a number, count them, or work out the check digit on a barcode.\n\n## Every third time round a loop\nInside a loop, MOD picks out every 2nd, 3rd or 10th item:\n\n```\nfor i in range(1, 11):\n    if i % 3 == 0:\n        print(i, \"is a multiple of 3\")\n```\n\n## Common mistakes\n- Using `/` when you wanted `//`. `7 / 2` is `3.5`, and `6 / 2` is `2.0`, not `2`.\n- Mixing up the two operators. Say it out loud: *DIV is how many times it goes in, MOD is what's left*.\n- Testing two conditions in the wrong order. A number that is a multiple of 3 **and** 5 must be checked for *both* first, or the first `if` will catch it."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Visit every digit of a number",
      "code": "n = 4728\ncount = 0\nwhile n > 0:\n    digit = n % 10\n    print(\"Last digit:\", digit, \"  what's left:\", n // 10)\n    n = n // 10\n    count = count + 1\nprint(\"That number had\", count, \"digits\")"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Digit sum",
      "prompt": "Ask for a positive whole number and print the **sum of its digits**. For `4728` the answer is `21`, because 4 + 7 + 2 + 8 = 21.",
      "starter": "n = int(input(\"Number: \"))\ntotal = 0\n",
      "solution": "n = int(input(\"Number: \"))\ntotal = 0\nwhile n > 0:\n    total = total + n % 10\n    n = n // 10\nprint(total)",
      "hint": "Loop `while n > 0:`. Each time round, add the last digit (`n % 10`) to the total, then remove it with `n = n // 10`.",
      "tests": [
        {
          "input": "4728",
          "expected": "21"
        },
        {
          "input": "9",
          "expected": "9"
        },
        {
          "input": "1000",
          "expected": "1"
        },
        {
          "input": "999",
          "expected": "27"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "FizzBuzz",
      "prompt": "Ask for a number, then count from 1 up to that number, printing one line for each:\n\n- `FizzBuzz` if the number is a multiple of both 3 and 5\n- `Fizz` if it is a multiple of 3\n- `Buzz` if it is a multiple of 5\n- otherwise, the number itself\n\nCounting to 5 prints:\n\n```\n1\n2\nFizz\n4\nBuzz\n```",
      "starter": "limit = int(input(\"Count to: \"))\nfor i in range(1, limit + 1):\n    print(i)\n",
      "solution": "limit = int(input(\"Count to: \"))\nfor i in range(1, limit + 1):\n    if i % 3 == 0 and i % 5 == 0:\n        print(\"FizzBuzz\")\n    elif i % 3 == 0:\n        print(\"Fizz\")\n    elif i % 5 == 0:\n        print(\"Buzz\")\n    else:\n        print(i)",
      "hint": "Check for a multiple of both first: `if i % 3 == 0 and i % 5 == 0:`. Then use `elif` for 3, `elif` for 5, and `else` to print the number.",
      "tests": [
        {
          "input": "5",
          "expected": "1\n2\nFizz\n4\nBuzz"
        },
        {
          "input": "15",
          "expected": "1\n2\nFizz\n4\nBuzz\nFizz\n7\n8\nFizz\nBuzz\n11\nFizz\n13\n14\nFizzBuzz"
        },
        {
          "input": "3",
          "expected": "1\n2\nFizz"
        },
        {
          "input": "1",
          "expected": "1"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Which condition is True only when `year` divides exactly by 4?",
      "options": [
        "year % 4 == 0",
        "year // 4 == 0",
        "year / 4 == 0",
        "year % 4 == 4"
      ],
      "answer": 0,
      "explanation": "Dividing exactly means there is no remainder, so the MOD answer is 0. A remainder can never be 4 when you divide by 4."
    }
  ]
}, {
  "slug": "string-handling",
  "title": "String handling in depth: slicing, searching and building",
  "spec": "2.2",
  "emoji": "✂️",
  "summary": "Cut strings up with slices, search them with in and find(), check each character, and build new strings one character at a time.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Every character has a position\nThe characters in a string are numbered from **0**. That number is the character's **index**:\n\n```\n C   o   m   p   u   t   e   r\n 0   1   2   3   4   5   6   7\n```\n\n`word[0]` is the first character and `word[len(word) - 1]` is the last. Python also counts backwards from the end: `word[-1]` is the last character and `word[-2]` is the one before it.\n\n## Slicing: cutting out part of a string\nA **slice** is a piece of a string, also called a **substring**. `word[start:end]` starts at index `start` and stops **just before** index `end`:\n\n```\nword = \"Computer\"\nword[3:7]     # \"pute\"   indexes 3, 4, 5 and 6\nword[:3]      # \"Com\"    from the start\nword[5:]      # \"ter\"    to the end\nword[-3:]     # \"ter\"    the last three characters\n```\n\nA handy check: the number of characters in `word[3:7]` is 7 − 3 = 4.\n\n## The same thing in the exam\nOCR Exam Reference Language has its own string functions. They do the same jobs:\n\n```\nExam Reference Language     Python          for word = \"Computer\"\nword.length                 len(word)       8\nword.left(3)                word[:3]        \"Com\"\nword.right(3)               word[-3:]       \"ter\"\nword.substring(3, 4)        word[3:7]       \"pute\"\nword.upper                  word.upper()    \"COMPUTER\"\nword.lower                  word.lower()    \"computer\"\n```\n\nWatch `substring`: in the exam language its two numbers are the **starting position** and the **number of characters**. In Python the second number is where to **stop**. So `word.substring(3, 4)` is `word[3:3 + 4]`.\n\nJoining strings together with `+` is called **concatenation**: `\"Com\" + \"puter\"` is `\"Computer\"`."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Cut a word up",
      "code": "word = \"Computer\"\nprint(len(word), \"characters\")\nprint(word[:3])        # left 3\nprint(word[-3:])       # right 3\nprint(word[3:7])       # 4 characters starting at index 3\nprint(word[0] + word[-1])\nprint(word.upper(), word.lower())\n\n# A slice that runs off the end doesn't crash: you just get what's there\nprint(word[5:100])"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Username maker",
      "prompt": "A school makes usernames from the **first four letters of the surname**, then the **first letter of the first name**, then the **last two digits of the year of birth**, all in **lower case**.\n\nSam Smith, born in 2009, becomes `smits09`.\n\nAsk for the first name, the surname and the year of birth (the starter does this), then print the username.",
      "starter": "first = input(\"First name: \")\nsurname = input(\"Surname: \")\nyear = input(\"Year of birth: \")\n",
      "solution": "first = input(\"First name: \")\nsurname = input(\"Surname: \")\nyear = input(\"Year of birth: \")\nusername = surname[:4] + first[0] + year[-2:]\nprint(username.lower())",
      "hint": "`surname[:4]` is the first four letters, `first[0]` is the first letter and `year[-2:]` is the last two characters. Join them with `+`, then use `.lower()`.",
      "tests": [
        {
          "input": "Sam\nSmith\n2009",
          "expected": "smits09"
        },
        {
          "input": "Priya\nPatel\n2010",
          "expected": "patep10"
        },
        {
          "input": "Jo\nLi\n2008",
          "expected": "lij08"
        },
        {
          "input": "ALEX\nMORGAN\n2011",
          "expected": "morga11"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Hide the card number",
      "prompt": "Receipts hide most of a card number. Ask for a card number and print it with **every character replaced by `*` except the last four**.\n\n`1234567812345678` becomes `************5678`.\n\nThe number might not be 16 digits long, so work out how many stars you need from its length.",
      "starter": "card = input(\"Card number: \")\n",
      "solution": "card = input(\"Card number: \")\nstars = \"*\" * (len(card) - 4)\nprint(stars + card[-4:])",
      "hint": "`\"*\" * 5` makes `*****`. You need `len(card) - 4` stars, followed by the last four characters, `card[-4:]`.",
      "tests": [
        {
          "input": "1234567812345678",
          "expected": "************5678"
        },
        {
          "input": "4000123",
          "expected": "***0123"
        },
        {
          "input": "98765",
          "expected": "*8765"
        },
        {
          "input": "5555444433332222",
          "expected": "************2222"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "word = \"Keyboard\". What is word[3:6]?",
      "options": [
        "\"boa\"",
        "\"ybo\"",
        "\"boar\"",
        "\"oar\""
      ],
      "answer": 0,
      "explanation": "Indexes start at 0, so index 3 is \"b\". The slice stops just before index 6, giving indexes 3, 4 and 5: \"boa\"."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Searching a string\n`in` tells you whether one string appears inside another. The answer is `True` or `False`:\n\n```\n\"@\" in \"sam@school.org\"      # True\n\"cat\" in \"concatenate\"       # True\n\"Cat\" in \"concatenate\"       # False - capitals matter\n```\n\n`.find()` tells you **where** it is. It gives the index of the first match, or **-1** if there isn't one:\n\n```\nemail = \"sam@school.org\"\nemail.find(\"@\")       # 3\nemail.find(\"!\")       # -1\n```\n\nOnce you know where something is, you can slice either side of it:\n\n```\nat = email.find(\"@\")\nemail[:at]            # \"sam\"          everything before the @\nemail[at + 1:]        # \"school.org\"   everything after it\n```\n\n## Checking one character at a time\nA `for` loop visits each character in turn. These tests tell you what kind of character you have:\n\n```\nch.isdigit()     # True for \"0\" to \"9\"\nch.isalpha()     # True for a letter\nch.isupper()     # True for a capital letter\nch.islower()     # True for a lower-case letter\n```\n\nCounting is a running total that goes up by one each time the test is True:\n\n```\ncapitals = 0\nfor ch in \"Hello World\":\n    if ch.isupper():\n        capitals = capitals + 1\n```\n\nIf you need the **position** as well as the character, loop through the indexes instead: `for i in range(len(text)):` and use `text[i]`."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Search an email address, then count characters",
      "code": "email = \"sam.k@school.org\"\nprint(\"@\" in email)\nat = email.find(\"@\")\nprint(\"The @ is at index\", at)\nprint(\"Name part:\", email[:at])\nprint(\"Domain:\", email[at + 1:])\n\ndigits = 0\nfor ch in \"Flat 12b, 240 High St\":\n    if ch.isdigit():\n        digits = digits + 1\nprint(\"Digits in the address:\", digits)"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Split an email address",
      "prompt": "Ask for an email address.\n\n- If it has no `@` in it, print `Not an email`.\n- Otherwise print the part before the `@` and the part after it:\n\n```\nUser: sam.k\nDomain: school.org\n```",
      "starter": "email = input(\"Email: \")\n",
      "solution": "email = input(\"Email: \")\nif \"@\" not in email:\n    print(\"Not an email\")\nelse:\n    at = email.find(\"@\")\n    print(\"User:\", email[:at])\n    print(\"Domain:\", email[at + 1:])",
      "hint": "Test `\"@\" not in email` first. Otherwise find where the @ is with `email.find(\"@\")`, then slice before it and after it.",
      "tests": [
        {
          "input": "sam.k@school.org",
          "expected": "User: sam.k\nDomain: school.org"
        },
        {
          "input": "hello",
          "expected": "Not an email"
        },
        {
          "input": "a@b",
          "expected": "User: a\nDomain: b"
        },
        {
          "input": "maya_2010@example.co.uk",
          "expected": "User: maya_2010\nDomain: example.co.uk"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Character census",
      "prompt": "Ask for a line of text. Count how many of its characters are **letters**, how many are **digits**, and how many are anything else (spaces and punctuation count as other).\n\nFor `Room 101!`:\n\n```\nLetters: 4\nDigits: 3\nOther: 2\n```",
      "starter": "text = input(\"Text: \")\nletters = 0\ndigits = 0\nother = 0\n",
      "solution": "text = input(\"Text: \")\nletters = 0\ndigits = 0\nother = 0\nfor ch in text:\n    if ch.isalpha():\n        letters = letters + 1\n    elif ch.isdigit():\n        digits = digits + 1\n    else:\n        other = other + 1\nprint(\"Letters:\", letters)\nprint(\"Digits:\", digits)\nprint(\"Other:\", other)",
      "hint": "Loop with `for ch in text:`. Use `if ch.isalpha():`, then `elif ch.isdigit():`, then `else:` so that every character is counted exactly once.",
      "tests": [
        {
          "input": "Room 101!",
          "expected": "Letters: 4\nDigits: 3\nOther: 2"
        },
        {
          "input": "abc",
          "expected": "Letters: 3\nDigits: 0\nOther: 0"
        },
        {
          "input": "12:30pm",
          "expected": "Letters: 2\nDigits: 4\nOther: 1"
        },
        {
          "input": "Hello, World! 2026",
          "expected": "Letters: 10\nDigits: 4\nOther: 4"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "What does \"banana\".find(\"n\") give?",
      "options": [
        "2",
        "3",
        "-1",
        "True"
      ],
      "answer": 0,
      "explanation": "find() gives the index of the first match. Counting from 0: b is 0, a is 1 and the first n is 2. It only gives -1 when there is no match."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Strings can't be changed, so build new ones\nYou can read `name[0]`, but you can't assign to it. `name[0] = \"J\"` crashes, because a string can't be changed once it has been made.\n\nInstead, you **build a new string**. Start with an empty string, `\"\"`, and add to it inside a loop. This is the same pattern as a running total, but with text:\n\n```\nno_spaces = \"\"\nfor ch in \"the quick fox\":\n    if ch != \" \":\n        no_spaces = no_spaces + ch\n# no_spaces is now \"thequickfox\"\n```\n\n## Which end you add to matters\nAdding each character to the **end** keeps the order. Adding each character to the **front** reverses it:\n\n```\nbackwards = \"\"\nfor ch in \"stressed\":\n    backwards = ch + backwards\n# backwards is now \"desserts\"\n```\n\n## Looking at the character before\nWith an index you can compare a character with its neighbour. `text[i - 1]` is the character just before `text[i]`. To avoid looking before the start of the string, begin the loop at index 1:\n\n```\nfor i in range(1, len(text)):\n    if text[i - 1] == \" \":\n        print(text[i], \"starts a new word\")\n```\n\n## Comparing fairly\n`\"Level\" == \"level\"` is False, because capitals count. To compare without worrying about capitals, change both to the same case first: `word.lower()`."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Build new strings in a loop",
      "code": "word = \"stressed\"\nbackwards = \"\"\nfor ch in word:\n    backwards = ch + backwards\nprint(word, \"backwards is\", backwards)\n\nsentence = \"the quick brown fox\"\nno_spaces = \"\"\nfor ch in sentence:\n    if ch != \" \":\n        no_spaces = no_spaces + ch\nprint(no_spaces)\n\nfor i in range(1, len(sentence)):\n    if sentence[i - 1] == \" \":\n        print(sentence[i], \"starts a new word\")"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Palindrome checker",
      "prompt": "A **palindrome** reads the same forwards and backwards, like *level* or *racecar*.\n\nAsk for a word. Build the word backwards with a loop, then print `Palindrome` or `Not a palindrome`. Capitals shouldn't matter: `Level` is a palindrome.",
      "starter": "word = input(\"Word: \").lower()\nbackwards = \"\"\n",
      "solution": "word = input(\"Word: \").lower()\nbackwards = \"\"\nfor ch in word:\n    backwards = ch + backwards\nif word == backwards:\n    print(\"Palindrome\")\nelse:\n    print(\"Not a palindrome\")",
      "hint": "Add each character to the **front** of `backwards` with `backwards = ch + backwards`. After the loop, compare `word == backwards`.",
      "tests": [
        {
          "input": "Level",
          "expected": "Palindrome"
        },
        {
          "input": "python",
          "expected": "Not a palindrome"
        },
        {
          "input": "Racecar",
          "expected": "Palindrome"
        },
        {
          "input": "a",
          "expected": "Palindrome"
        },
        {
          "input": "abca",
          "expected": "Not a palindrome"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Acronym maker",
      "prompt": "An acronym is made from the **first letter of each word**. Ask for a phrase and print its acronym in capitals.\n\n`random access memory` becomes `RAM`.\n\nDon't use `.split()`. Start with the first character, then add every character that comes straight after a space.",
      "starter": "phrase = input(\"Phrase: \")\nacronym = phrase[0]\n",
      "solution": "phrase = input(\"Phrase: \")\nacronym = phrase[0]\nfor i in range(1, len(phrase)):\n    if phrase[i - 1] == \" \":\n        acronym = acronym + phrase[i]\nprint(acronym.upper())",
      "hint": "Loop through the indexes from 1: `for i in range(1, len(phrase)):`. If `phrase[i - 1] == \" \"`, the character `phrase[i]` starts a new word, so add it to `acronym`.",
      "tests": [
        {
          "input": "random access memory",
          "expected": "RAM"
        },
        {
          "input": "central processing unit",
          "expected": "CPU"
        },
        {
          "input": "Python",
          "expected": "P"
        },
        {
          "input": "read only memory",
          "expected": "ROM"
        },
        {
          "input": "local area network",
          "expected": "LAN"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Why does `name[0] = \"J\"` cause an error in Python?",
      "options": [
        "Index 0 doesn't exist: the first character is at index 1",
        "A string can't be changed once it's made, so you have to build a new one",
        "Capital letters can't be stored in a string",
        "You must use == to store a value"
      ],
      "answer": 1,
      "explanation": "Strings can be read by index but not changed in place. To change one, build a new string, for example \"J\" + name[1:]."
    }
  ]
}, {
  "slug": "standard-algorithms",
  "title": "Totals, counts, maximum and minimum",
  "spec": "2.1 / 2.2",
  "emoji": "📊",
  "summary": "The algorithms that turn up in almost every program and exam: running totals, counting, averages, finding the largest and smallest, and searching with a flag.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## The same few patterns, again and again\nMost programs that work through data use one of a small number of **standard algorithms**. Learn the pattern once and you can use it for scores, prices, temperatures or anything else.\n\nEvery one of them has the same three parts:\n\n1. **Before the loop:** set up a variable to hold the answer.\n2. **Inside the loop:** update it for each item.\n3. **After the loop:** use the answer.\n\n## Running total\nStart at 0 and add each item on:\n\n```\ntotal = 0\nfor s in scores:\n    total = total + s\nprint(total)\n```\n\n## Counting\nStart at 0 and add **1** each time something is true:\n\n```\npasses = 0\nfor s in scores:\n    if s >= 50:\n        passes = passes + 1\n```\n\nA total adds the *item*. A count adds *one*. Mixing these up is the most common mistake.\n\n## Average (mean)\nThe mean is the total divided by how many items there are. Work it out **after** the loop, once the total is finished:\n\n```\naverage = total / len(scores)\n```\n\nDividing by zero crashes a program, so if the list could be empty, check first: `if len(scores) > 0:`.\n\n`round(average, 1)` rounds to one decimal place, which is tidier to print than `6.666666666666667`.\n\n## When the data is typed in\nThe same patterns work when the values come from `input()` instead of a list. Ask how many values there are, then loop that many times:\n\n```\nn = int(input(\"How many? \"))\ntotal = 0\nfor i in range(n):\n    total = total + int(input(\"Value: \"))\n```"
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Total, average and count",
      "code": "scores = [12, 7, 15, 9, 20]\n\ntotal = 0\nfor s in scores:\n    total = total + s\nprint(\"Total:\", total)\nprint(\"Average:\", total / len(scores))\n\nover_ten = 0\nfor s in scores:\n    if s > 10:\n        over_ten = over_ten + 1\nprint(\"Scores over 10:\", over_ten)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Step counter",
      "prompt": "Ask how many days of step counts there are, then ask for each day's steps. Print the **total**, and the **average** rounded to one decimal place:\n\n```\nTotal: 21000\nAverage: 7000.0\n```",
      "starter": "days = int(input(\"How many days? \"))\ntotal = 0\n",
      "solution": "days = int(input(\"How many days? \"))\ntotal = 0\nfor i in range(days):\n    total = total + int(input(\"Steps: \"))\nprint(\"Total:\", total)\nprint(\"Average:\", round(total / days, 1))",
      "hint": "Loop `for i in range(days):` and add each `int(input(...))` to the total. After the loop, the average is `round(total / days, 1)`.",
      "tests": [
        {
          "input": "3\n5000\n7000\n9000",
          "expected": "Total: 21000\nAverage: 7000.0"
        },
        {
          "input": "2\n100\n101",
          "expected": "Total: 201\nAverage: 100.5"
        },
        {
          "input": "1\n42",
          "expected": "Total: 42\nAverage: 42.0"
        },
        {
          "input": "3\n10\n10\n0",
          "expected": "Total: 20\nAverage: 6.7"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Count the passes",
      "prompt": "The pass mark is **50**. Ask how many marks there are, then ask for each mark. Print how many passed and how many failed:\n\n```\nPassed: 2\nFailed: 2\n```\n\nA mark of exactly 50 is a pass.",
      "starter": "n = int(input(\"How many marks? \"))\npassed = 0\nfailed = 0\n",
      "solution": "n = int(input(\"How many marks? \"))\npassed = 0\nfailed = 0\nfor i in range(n):\n    mark = int(input(\"Mark: \"))\n    if mark >= 50:\n        passed = passed + 1\n    else:\n        failed = failed + 1\nprint(\"Passed:\", passed)\nprint(\"Failed:\", failed)",
      "hint": "Counting adds 1, not the mark. Inside the loop: `if mark >= 50:` add 1 to `passed`, `else:` add 1 to `failed`.",
      "tests": [
        {
          "input": "4\n50\n49\n80\n12",
          "expected": "Passed: 2\nFailed: 2"
        },
        {
          "input": "3\n90\n70\n51",
          "expected": "Passed: 3\nFailed: 0"
        },
        {
          "input": "1\n0",
          "expected": "Passed: 0\nFailed: 1"
        },
        {
          "input": "5\n49\n50\n51\n100\n0",
          "expected": "Passed: 3\nFailed: 2"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "In a running total, why must `total = 0` go before the loop and not inside it?",
      "options": [
        "Python only allows variables to be created before a loop",
        "Inside the loop it would be set back to 0 every time round, so the total would be lost",
        "It makes the program run faster",
        "A loop can't change a variable that was created inside it"
      ],
      "answer": 1,
      "explanation": "Anything inside the loop happens again for every item. Setting total to 0 there would throw away everything added so far, leaving only the last item."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Finding the largest\nYou can't know the biggest value until you have looked at all of them. So keep a **best so far**, and replace it whenever you find something bigger:\n\n```\nhighest = temps[0]\nfor t in temps:\n    if t > highest:\n        highest = t\n```\n\nFor the smallest, turn the comparison round: `if t < lowest:`.\n\n## Start with the first item, not with 0\nIt is tempting to write `highest = 0`. That works until every value is negative. With the temperatures `-4`, `-9` and `-1`, nothing is bigger than 0, so the program would wrongly say the highest was `0`, a value that isn't even in the data.\n\nStarting with the **first item** is always safe, because it is a real value from the data.\n\n## Remembering which one it was\nOften you need to know **who** had the top score, not just the score. Keep two variables and update them together:\n\n```\nbest_score = scores[0]\nbest_name = names[0]\nfor i in range(len(scores)):\n    if scores[i] > best_score:\n        best_score = scores[i]\n        best_name = names[i]\n```\n\nUsing `>` (not `>=`) means that when two people tie, the **first** one keeps the title.\n\n## Range\nThe range of a set of data is the highest take away the lowest. One loop can track both at once."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Highest, lowest and range, with negative numbers",
      "code": "temps = [4, -2, 7, 3, -5]\n\nhighest = temps[0]\nlowest = temps[0]\nfor t in temps:\n    if t > highest:\n        highest = t\n    if t < lowest:\n        lowest = t\n\nprint(\"Highest:\", highest)\nprint(\"Lowest:\", lowest)\nprint(\"Range:\", highest - lowest)"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Hottest and coldest",
      "prompt": "Ask how many temperatures there are, then ask for each one. They are whole numbers and **may be negative**. Print the highest and the lowest:\n\n```\nHighest: 7\nLowest: -5\n```\n\nThe starter reads the first temperature for you, so `highest` and `lowest` start as a real value.",
      "starter": "n = int(input(\"How many? \"))\nfirst = int(input(\"Temperature: \"))\nhighest = first\nlowest = first\n",
      "solution": "n = int(input(\"How many? \"))\nfirst = int(input(\"Temperature: \"))\nhighest = first\nlowest = first\nfor i in range(n - 1):\n    t = int(input(\"Temperature: \"))\n    if t > highest:\n        highest = t\n    if t < lowest:\n        lowest = t\nprint(\"Highest:\", highest)\nprint(\"Lowest:\", lowest)",
      "hint": "One temperature has already been read, so loop `n - 1` more times. Use two separate `if` statements: one for `t > highest` and one for `t < lowest`.",
      "tests": [
        {
          "input": "5\n4\n-2\n7\n3\n-5",
          "expected": "Highest: 7\nLowest: -5"
        },
        {
          "input": "3\n-8\n-3\n-10",
          "expected": "Highest: -3\nLowest: -10"
        },
        {
          "input": "1\n6",
          "expected": "Highest: 6\nLowest: 6"
        },
        {
          "input": "4\n2\n2\n9\n9",
          "expected": "Highest: 9\nLowest: 2"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Who won?",
      "prompt": "Ask how many players there are. For each player, ask for their **name** and then their **score**. Print the winner like this:\n\n```\nWinner: Ben with 30\n```\n\nIf two players tie, the one who was entered **first** wins.",
      "starter": "n = int(input(\"How many players? \"))\nbest_name = input(\"Name: \")\nbest_score = int(input(\"Score: \"))\n",
      "solution": "n = int(input(\"How many players? \"))\nbest_name = input(\"Name: \")\nbest_score = int(input(\"Score: \"))\nfor i in range(n - 1):\n    name = input(\"Name: \")\n    score = int(input(\"Score: \"))\n    if score > best_score:\n        best_score = score\n        best_name = name\nprint(\"Winner:\", best_name, \"with\", best_score)",
      "hint": "The first player is already the best so far. For each of the other `n - 1` players, read a name and a score. If `score > best_score`, update **both** `best_score` and `best_name`.",
      "tests": [
        {
          "input": "3\nAnn\n12\nBen\n30\nCal\n25",
          "expected": "Winner: Ben with 30"
        },
        {
          "input": "2\nZed\n5\nYan\n5",
          "expected": "Winner: Zed with 5"
        },
        {
          "input": "1\nMo\n0",
          "expected": "Winner: Mo with 0"
        },
        {
          "input": "4\nAli\n7\nBea\n9\nCy\n9\nDi\n8",
          "expected": "Winner: Bea with 9"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "A list holds [-4, -9, -1]. A program starts with `highest = 0`, then compares each item with it. What does it print as the highest?",
      "options": [
        "-1",
        "0",
        "-9",
        "-4"
      ],
      "answer": 1,
      "explanation": "None of the items is bigger than 0, so highest never changes and the program prints 0, which isn't in the list. Starting with the first item (highest = items[0]) fixes it."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Searching with a flag\nA **linear search** looks at each item in turn until it finds a match. A Boolean variable called a **flag** remembers whether the item has been seen:\n\n```\nfound = False\nfor name in names:\n    if name == target:\n        found = True\n\nif found:\n    print(\"Found it\")\nelse:\n    print(\"Not there\")\n```\n\nThe flag starts as `False` **before** the loop. It can only ever change to `True`. A common mistake is to put an `else: found = False` inside the loop, which switches the flag back off again when a later item doesn't match.\n\n## Remembering where it was\nLoop through the **indexes** when you need the position:\n\n```\nposition = -1\nfor i in range(len(names)):\n    if names[i] == target:\n        position = i\n```\n\nStarting at `-1` is a useful trick: no real index is ever -1, so if `position` is still -1 after the loop, the item wasn't found.\n\n## Two passes\nSome questions need the loop twice. To count how many values are **above average**, you must know the average first. So:\n\n1. Loop once to add up the total, and work out the average.\n2. Loop again to count the values that are bigger than it.\n\nTo loop twice you need the values to still be there, so store them in a **list** as they are typed in:\n\n```\nvalues = []\nfor i in range(n):\n    values.append(int(input(\"Value: \")))\n```"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Linear search with a flag and a position",
      "code": "names = [\"Ada\", \"Grace\", \"Alan\", \"Tim\"]\n\nfor target in [\"Alan\", \"Linus\"]:\n    found = False\n    position = -1\n    for i in range(len(names)):\n        if names[i] == target:\n            found = True\n            position = i\n    if found:\n        print(target, \"is at index\", position)\n    else:\n        print(target, \"is not in the list\")"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Is it in stock?",
      "prompt": "The starter code holds a shop's stock list. Ask for an item and search the list for it.\n\n- If it is there, print its **index**, like `In stock at position 2`.\n- If it isn't, print `Out of stock`.\n\nCapitals shouldn't matter: `Tea` should find `tea`.",
      "starter": "stock = [\"apple\", \"bread\", \"milk\", \"rice\", \"tea\"]\nitem = input(\"Item: \").lower()\nposition = -1\n",
      "solution": "stock = [\"apple\", \"bread\", \"milk\", \"rice\", \"tea\"]\nitem = input(\"Item: \").lower()\nposition = -1\nfor i in range(len(stock)):\n    if stock[i] == item:\n        position = i\nif position == -1:\n    print(\"Out of stock\")\nelse:\n    print(\"In stock at position\", position)",
      "hint": "Loop through the indexes with `for i in range(len(stock)):`. When `stock[i] == item`, store `i` in `position`. If `position` is still -1 afterwards, it wasn't found.",
      "tests": [
        {
          "input": "milk",
          "expected": "In stock at position 2"
        },
        {
          "input": "Tea",
          "expected": "In stock at position 4"
        },
        {
          "input": "cheese",
          "expected": "Out of stock"
        },
        {
          "input": "apple",
          "expected": "In stock at position 0"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Above average",
      "prompt": "Ask how many numbers there are, then ask for each one and store them in a list. Print the **average** rounded to one decimal place, then **how many of the numbers are above the average**:\n\n```\nAverage: 6.0\nAbove average: 2\n```",
      "starter": "n = int(input(\"How many numbers? \"))\nvalues = []\nfor i in range(n):\n    values.append(int(input(\"Number: \")))\n",
      "solution": "n = int(input(\"How many numbers? \"))\nvalues = []\nfor i in range(n):\n    values.append(int(input(\"Number: \")))\n\ntotal = 0\nfor v in values:\n    total = total + v\naverage = total / n\n\nabove = 0\nfor v in values:\n    if v > average:\n        above = above + 1\n\nprint(\"Average:\", round(average, 1))\nprint(\"Above average:\", above)",
      "hint": "Use two loops over `values`. The first adds up the total, so you can work out `average = total / n`. The second counts the values where `v > average`.",
      "tests": [
        {
          "input": "4\n2\n4\n8\n10",
          "expected": "Average: 6.0\nAbove average: 2"
        },
        {
          "input": "3\n5\n5\n5",
          "expected": "Average: 5.0\nAbove average: 0"
        },
        {
          "input": "5\n1\n2\n3\n4\n100",
          "expected": "Average: 22.0\nAbove average: 1"
        },
        {
          "input": "2\n-4\n6",
          "expected": "Average: 1.0\nAbove average: 1"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "In a linear search that uses a flag, where should `found = False` be written?",
      "options": [
        "Once, before the loop starts",
        "Inside the loop, in an else",
        "After the loop has finished",
        "It doesn't matter, as long as it is there somewhere"
      ],
      "answer": 0,
      "explanation": "The flag starts as False before the loop and only ever changes to True. Setting it to False inside the loop would switch it back off when a later item doesn't match."
    }
  ]
}, {
  "slug": "validation",
  "title": "Validation in depth: the five checks",
  "spec": "2.3",
  "emoji": "✅",
  "summary": "Range, presence, type, length and format checks, loops that keep asking until the input is sensible, and why validation can't prove that data is correct.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Never trust the input\nPeople make typing mistakes, leave boxes empty, and sometimes try to break a program on purpose. **Validation** is code that checks data is **sensible and allowed** before the program uses it. It is a big part of **defensive design**: planning for things going wrong.\n\nThere are five checks you need to know:\n\n```\nCheck       What it makes sure of                    Example\nRange       a number is between two limits           an age from 11 to 18\nPresence    something has actually been entered      a name can't be left blank\nType        the data is the right data type          a quantity must be a whole number\nLength      the right number of characters           a password of at least 8\nFormat      the data follows a pattern               a postcode like SW1A 1AA\n```\n\n## Range check\nCompare the number with the smallest and largest values allowed. Decide carefully whether the limits themselves are allowed. If marks go from 0 to 100, then 0 and 100 are both valid:\n\n```\nif mark < 0 or mark > 100:\n    print(\"Invalid\")\n```\n\n## Presence check\nAn empty answer is the string `\"\"`. Someone might also type only spaces, so remove spaces from both ends with `.strip()` before you test it:\n\n```\nname = input(\"Name: \").strip()\nif name == \"\":\n    print(\"Name is required\")\n```\n\n## Keep asking: a validation loop\nRejecting bad data once isn't enough. A good program **asks again until the data is valid**. A `while` loop does this, repeating for as long as the data is wrong:\n\n```\nmark = int(input(\"Mark: \"))\nwhile mark < 0 or mark > 100:\n    print(\"Invalid\")\n    mark = int(input(\"Mark: \"))\n```\n\nNotice the question is asked in two places: once before the loop, and again inside it. When the loop ends, you **know** the mark is valid."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "A range check on some test data",
      "code": "# A list stands in for what a user might type, so this runs without any input\nfor text in [\"150\", \"-3\", \"42\", \"0\", \"120\"]:\n    age = int(text)\n    if age < 0 or age > 120:\n        print(age, \"rejected: out of range\")\n    else:\n        print(age, \"accepted\")"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Keep asking for a mark",
      "prompt": "Ask for a mark from **0 to 100**. While the mark is outside that range, print `Invalid` and ask again. When a valid mark is entered, print it like this:\n\n```\nMark saved: 100\n```\n\nBoth 0 and 100 are valid.",
      "starter": "mark = int(input(\"Mark: \"))\n",
      "solution": "mark = int(input(\"Mark: \"))\nwhile mark < 0 or mark > 100:\n    print(\"Invalid\")\n    mark = int(input(\"Mark: \"))\nprint(\"Mark saved:\", mark)",
      "hint": "Use `while mark < 0 or mark > 100:`. Inside the loop, print `Invalid` and then ask for the mark again.",
      "tests": [
        {
          "input": "50",
          "expected": "Mark saved: 50"
        },
        {
          "input": "101\n-1\n100",
          "expected": "Invalid\nInvalid\nMark saved: 100"
        },
        {
          "input": "0",
          "expected": "Mark saved: 0"
        },
        {
          "input": "1000\n99",
          "expected": "Invalid\nMark saved: 99"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "A name is required",
      "prompt": "Ask for a name. While nothing has been entered, print `Name is required` and ask again. A name made only of spaces doesn't count. Then greet the user:\n\n```\nHello, Sam\n```",
      "starter": "name = input(\"Name: \").strip()\n",
      "solution": "name = input(\"Name: \").strip()\nwhile name == \"\":\n    print(\"Name is required\")\n    name = input(\"Name: \").strip()\nprint(\"Hello,\", name)",
      "hint": "Loop `while name == \"\":`. Inside the loop, print the message and ask again, remembering `.strip()` on the new input too.",
      "tests": [
        {
          "input": "Sam",
          "expected": "Hello, Sam"
        },
        {
          "input": "\nSam",
          "expected": "Name is required\nHello, Sam"
        },
        {
          "input": "   \n\nJo",
          "expected": "Name is required\nName is required\nHello, Jo"
        },
        {
          "input": "\n\n\nPriya",
          "expected": "Name is required\nName is required\nName is required\nHello, Priya"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "An online form accepts an age of 250. Which validation check would have stopped it?",
      "options": [
        "A range check",
        "A presence check",
        "A length check",
        "A type check"
      ],
      "answer": 0,
      "explanation": "250 is a whole number, so it passes a type check, and it isn't blank. It is outside the sensible limits for an age, which is what a range check tests."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Type check\n`int(\"twelve\")` crashes the program with an error. A **type check** makes sure the text really is a number *before* you convert it.\n\n`text.isdigit()` is True when every character is a digit from 0 to 9, and there is at least one character:\n\n```\n\"42\".isdigit()        # True\n\"twelve\".isdigit()    # False\n\"4.5\".isdigit()       # False - the dot isn't a digit\n\"-3\".isdigit()        # False - nor is the minus sign\n\"\".isdigit()          # False - nothing there\n```\n\nSo the safe way to read a whole number is to keep it as a string, check it, and only then convert:\n\n```\ntext = input(\"How many? \")\nwhile not text.isdigit():\n    print(\"Enter a whole number\")\n    text = input(\"How many? \")\nquantity = int(text)\n```\n\n## Length check\n`len()` counts the characters in a string. A length check compares that count with the limits allowed:\n\n```\nif len(password) < 8:\n    print(\"Too short\")\n```\n\nLimits need the same care as a range check. If a username can be 5 to 12 characters, then exactly 5 and exactly 12 are both fine.\n\n## Testing your validation\nTo test a check properly, use data on both sides of each limit. For \"5 to 12 characters\":\n\n- **Normal data** is in the middle of the range: 8 characters.\n- **Boundary data** is right on a limit: 5 and 12 characters.\n- **Invalid data** is the right type but not allowed: 4 and 13 characters.\n- **Erroneous data** is the wrong type altogether."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "A type check on some test data",
      "code": "for text in [\"12\", \"twelve\", \"3.5\", \"-4\", \"\"]:\n    if text.isdigit():\n        print('\"' + text + '\" is a whole number:', int(text) * 2, \"when doubled\")\n    else:\n        print('\"' + text + '\" is not a whole number')"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "A safe number input",
      "prompt": "Tickets cost **£5** each. Ask how many tickets are wanted. While the answer is not a whole number, print `Enter a whole number` and ask again. Then print the cost:\n\n```\nCost: £15\n```\n\nYour program must not crash, whatever is typed.",
      "starter": "text = input(\"How many tickets? \")\n",
      "solution": "text = input(\"How many tickets? \")\nwhile not text.isdigit():\n    print(\"Enter a whole number\")\n    text = input(\"How many tickets? \")\ntickets = int(text)\nprint(\"Cost: £\" + str(tickets * 5))",
      "hint": "Keep the input as a string and loop `while not text.isdigit():`. Only use `int(text)` after the loop. To join the £ sign to the number, use `\"Cost: £\" + str(...)`.",
      "tests": [
        {
          "input": "3",
          "expected": "Cost: £15"
        },
        {
          "input": "three\n3",
          "expected": "Enter a whole number\nCost: £15"
        },
        {
          "input": "-2\n2.5\n4",
          "expected": "Enter a whole number\nEnter a whole number\nCost: £20"
        },
        {
          "input": "0",
          "expected": "Cost: £0"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Username length",
      "prompt": "A username must be **5 to 12 characters** long. Ask for a username and print one of:\n\n- `Too short`\n- `Too long`\n- `OK`",
      "starter": "username = input(\"Username: \")\n",
      "solution": "username = input(\"Username: \")\nif len(username) < 5:\n    print(\"Too short\")\nelif len(username) > 12:\n    print(\"Too long\")\nelse:\n    print(\"OK\")",
      "hint": "Use `len(username)`. Fewer than 5 is too short and more than 12 is too long. Exactly 5 and exactly 12 are both OK.",
      "tests": [
        {
          "input": "maya_k",
          "expected": "OK"
        },
        {
          "input": "Al",
          "expected": "Too short"
        },
        {
          "input": "supercoolgamer2025",
          "expected": "Too long"
        },
        {
          "input": "abcde",
          "expected": "OK"
        },
        {
          "input": "abcdefghijkl",
          "expected": "OK"
        },
        {
          "input": "abcdefghijklm",
          "expected": "Too long"
        },
        {
          "input": "abcd",
          "expected": "Too short"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "A quantity must be a whole number from 1 to 10. Which input passes the type check but fails the range check?",
      "options": [
        "25",
        "ten",
        "7",
        "2.5"
      ],
      "answer": 0,
      "explanation": "25 is a whole number, so the type check accepts it, but it is above 10. \"ten\" and 2.5 fail the type check, and 7 passes both."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Format check\nA **format check** tests whether data follows a **pattern**. A locker code might be *one capital letter followed by three digits*, like `B204`. To check it, test the length first, then test each part:\n\n```\ncode = \"B204\"\nright_length = len(code) == 4\nstarts_with_capital = code[0].isalpha() and code[0].isupper()\nends_with_digits = code[1:].isdigit()\n```\n\nCheck the length **first**. If the code were empty, `code[0]` would crash, because there is no first character to look at. Joining the tests with `and` handles this for you: Python stops at the first part that is False, so it never reaches `code[0]`.\n\n```\nif len(code) == 4 and code[0].isupper() and code[1:].isdigit():\n    print(\"Valid\")\n```\n\n## A function that returns True or False\nValidation is a good job for a **function**. It keeps the check in one place, gives it a clear name, and lets you reuse it:\n\n```\ndef valid_code(code):\n    return len(code) == 4 and code[0].isupper() and code[1:].isdigit()\n```\n\n## Putting checks in order\nWhen a form has several rules, check them in a sensible order and report the **first** problem: is anything there, is it the right type, and only then is it in range? `if`, `elif`, `elif`, `else` does exactly this, because it stops at the first condition that is True.\n\n## What validation can't do\nValidation checks that data is **sensible**. It can't check that data is **correct**. If you were born on the 2nd and type the 1st, the date is still perfectly valid.\n\nChecking that data has been entered correctly is called **verification**. Asking someone to type their new password twice, or to read their details back and confirm them, are examples."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "A format check written as a function",
      "code": "def valid_code(code):\n    return len(code) == 4 and code[0].isupper() and code[1:].isdigit()\n\nfor code in [\"B204\", \"b204\", \"B20\", \"2B04\", \"\"]:\n    if valid_code(code):\n        print('\"' + code + '\" is valid')\n    else:\n        print('\"' + code + '\" is not valid')"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Locker codes",
      "prompt": "A locker code is **one capital letter followed by exactly three digits**, such as `B204`.\n\nAsk for a code and print `Valid` or `Invalid`.",
      "starter": "code = input(\"Locker code: \")\n",
      "solution": "code = input(\"Locker code: \")\nif len(code) == 4 and code[0].isalpha() and code[0].isupper() and code[1:].isdigit():\n    print(\"Valid\")\nelse:\n    print(\"Invalid\")",
      "hint": "Join four tests with `and`: the length is 4, `code[0].isalpha()`, `code[0].isupper()`, and `code[1:].isdigit()`. Test the length first.",
      "tests": [
        {
          "input": "B204",
          "expected": "Valid"
        },
        {
          "input": "b204",
          "expected": "Invalid"
        },
        {
          "input": "B20",
          "expected": "Invalid"
        },
        {
          "input": "2B04",
          "expected": "Invalid"
        },
        {
          "input": "BB04",
          "expected": "Invalid"
        },
        {
          "input": "Z999",
          "expected": "Valid"
        },
        {
          "input": "B2040",
          "expected": "Invalid"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "A sign-up form",
      "prompt": "A sign-up form asks for a **username** and an **age** (the starter reads both). Check them in this order and print the **first** problem you find:\n\n1. If the username is empty, print `Username required`\n2. If the username isn't 3 to 10 characters long, print `Username must be 3 to 10 characters`\n3. If the age isn't a whole number, print `Age must be a whole number`\n4. If the age isn't from 11 to 18, print `Age must be 11 to 18`\n\nIf there are no problems, print `Account created for` followed by the username.",
      "starter": "username = input(\"Username: \").strip()\nage = input(\"Age: \")\n",
      "solution": "username = input(\"Username: \").strip()\nage = input(\"Age: \")\nif username == \"\":\n    print(\"Username required\")\nelif len(username) < 3 or len(username) > 10:\n    print(\"Username must be 3 to 10 characters\")\nelif not age.isdigit():\n    print(\"Age must be a whole number\")\nelif int(age) < 11 or int(age) > 18:\n    print(\"Age must be 11 to 18\")\nelse:\n    print(\"Account created for\", username)",
      "hint": "Use `if`, three `elif`s and an `else`, in the order given. Keep `age` as a string for the type check (`not age.isdigit()`), and use `int(age)` only in the range check after it.",
      "tests": [
        {
          "input": "sam\n15",
          "expected": "Account created for sam"
        },
        {
          "input": "   \n15",
          "expected": "Username required"
        },
        {
          "input": "ab\n15",
          "expected": "Username must be 3 to 10 characters"
        },
        {
          "input": "sam\nfifteen",
          "expected": "Age must be a whole number"
        },
        {
          "input": "sam\n19",
          "expected": "Age must be 11 to 18"
        },
        {
          "input": "abcdefghij\n11",
          "expected": "Account created for abcdefghij"
        },
        {
          "input": "sam\n18",
          "expected": "Account created for sam"
        },
        {
          "input": "abcdefghijk\n10",
          "expected": "Username must be 3 to 10 characters"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "A user was born on 2 January 2010 but types 01/01/2010 by mistake. Why doesn't validation catch the error?",
      "options": [
        "Validation only works on numbers, not dates",
        "Validation checks that data is sensible and in the right format, not that it is correct",
        "The format check has a bug in it",
        "Dates can't be validated"
      ],
      "answer": 1,
      "explanation": "01/01/2010 is a real date in the right format, so it passes every check. Validation can't tell that it is the wrong date. Checking that data was entered correctly is verification."
    }
  ]
}, {
  "slug": "data-files",
  "title": "Data files: saving and loading records",
  "spec": "2.2",
  "emoji": "🗂️",
  "summary": "Read a file line by line, add to the end of one, split each line into fields, and save, search and update records so the data is still there next time.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Why programs need files\nVariables live in the computer's memory (RAM). When the program ends, everything in them is **lost**. A **file** is kept on secondary storage, so the data is still there the next time the program runs. High scores, saved games and customer records all work this way.\n\n## Open, use, close\nEvery file is opened in a **mode**, which says what you are going to do with it:\n\n```\nMode   Meaning                                             If the file already exists\n\"r\"    read                                                it is read from the start\n\"w\"    write                                               everything in it is deleted first\n\"a\"    append (add to the end)                             the new data goes after what's there\n```\n\nPython's `with` closes the file for you when the indented block ends, so you can't forget:\n\n```\nwith open(\"scores.txt\", \"r\") as f:\n    for line in f:\n        print(line.strip())\n```\n\n## Reading every line\n`for line in f:` gives you one line each time round the loop, until the end of the file. Every line read from a file ends with an invisible **newline character** (`\\n`). `.strip()` removes it.\n\nEverything read from a file is a **string**, just like `input()`. To add up numbers from a file, convert each line with `int()`.\n\n## The same thing in the exam\nOCR Exam Reference Language uses different words for the same steps:\n\n```\nmyFile = open(\"scores.txt\")\nwhile NOT myFile.endOfFile()\n    print(myFile.readLine())\nendwhile\nmyFile.close()\n```\n\n`myFile.writeLine(\"hello\")` writes a line, and `newFile(\"scores.txt\")` creates a new, empty file."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Write a file, then read it and add it up",
      "code": "# Make a file to work with\nwith open(\"scores.txt\", \"w\") as f:\n    f.write(\"12\\n\")\n    f.write(\"7\\n\")\n    f.write(\"15\\n\")\n\ntotal = 0\ncount = 0\nwith open(\"scores.txt\", \"r\") as f:\n    for line in f:\n        total = total + int(line.strip())\n        count = count + 1\n\nprint(\"Lines read:\", count)\nprint(\"Total:\", total)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Highest reading in the file",
      "prompt": "The starter code saves some temperature readings to a file called `temps.txt`, one on each line. **Leave that part as it is.**\n\nAdd code that **opens the file and reads every line**, then prints how many readings there are and the highest one:\n\n```\nReadings: 4\nHighest: 21\n```\n\nReadings can be negative.",
      "starter": "# This part saves the readings to a file: leave it as it is\nn = int(input(\"How many readings? \"))\nwith open(\"temps.txt\", \"w\") as f:\n    for i in range(n):\n        f.write(input(\"Reading: \") + \"\\n\")\n\n# Your code: open temps.txt, read every line and find the highest\nreadings = []\n",
      "solution": "# This part saves the readings to a file: leave it as it is\nn = int(input(\"How many readings? \"))\nwith open(\"temps.txt\", \"w\") as f:\n    for i in range(n):\n        f.write(input(\"Reading: \") + \"\\n\")\n\n# Your code: open temps.txt, read every line and find the highest\nreadings = []\nwith open(\"temps.txt\", \"r\") as f:\n    for line in f:\n        readings.append(int(line.strip()))\n\nhighest = readings[0]\nfor r in readings:\n    if r > highest:\n        highest = r\nprint(\"Readings:\", len(readings))\nprint(\"Highest:\", highest)",
      "hint": "Open the file with `with open(\"temps.txt\", \"r\") as f:` and loop `for line in f:`. Add `int(line.strip())` to the `readings` list. Start `highest` as `readings[0]`, not 0.",
      "tests": [
        {
          "input": "4\n18\n21\n15\n20",
          "expected": "Readings: 4\nHighest: 21"
        },
        {
          "input": "2\n-3\n-7",
          "expected": "Readings: 2\nHighest: -3"
        },
        {
          "input": "1\n9",
          "expected": "Readings: 1\nHighest: 9"
        },
        {
          "input": "5\n0\n0\n3\n3\n1",
          "expected": "Readings: 5\nHighest: 3"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Add to a log",
      "prompt": "The starter code creates an exercise log, `log.txt`, with two entries in it. **Leave that part as it is.**\n\nAsk for a new entry and **add it to the end** of the file without losing the entries that are already there. Then read the file back and print every line with its line number:\n\n```\n1: Mon: 20 min\n2: Tue: 35 min\n3: Wed: 15 min\n```",
      "starter": "# This part creates the log: leave it as it is\nwith open(\"log.txt\", \"w\") as f:\n    f.write(\"Mon: 20 min\\n\")\n    f.write(\"Tue: 35 min\\n\")\n\nentry = input(\"New entry: \")\n",
      "solution": "# This part creates the log: leave it as it is\nwith open(\"log.txt\", \"w\") as f:\n    f.write(\"Mon: 20 min\\n\")\n    f.write(\"Tue: 35 min\\n\")\n\nentry = input(\"New entry: \")\nwith open(\"log.txt\", \"a\") as f:\n    f.write(entry + \"\\n\")\n\nnumber = 1\nwith open(\"log.txt\", \"r\") as f:\n    for line in f:\n        print(str(number) + \": \" + line.strip())\n        number = number + 1",
      "hint": "Open the file in **append** mode, `\"a\"`, and write `entry + \"\\n\"`. Then open it again in `\"r\"` mode, keeping a `number` variable that goes up by 1 for each line.",
      "tests": [
        {
          "input": "Wed: 15 min",
          "expected": "1: Mon: 20 min\n2: Tue: 35 min\n3: Wed: 15 min"
        },
        {
          "input": "Thu: 60 min",
          "expected": "1: Mon: 20 min\n2: Tue: 35 min\n3: Thu: 60 min"
        },
        {
          "input": "Rest day",
          "expected": "1: Mon: 20 min\n2: Tue: 35 min\n3: Rest day"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "A program opens a file that already has ten lines in it using \"w\" mode, then writes one line. What is in the file afterwards?",
      "options": [
        "Eleven lines: the new line is added at the end",
        "One line: opening in \"w\" mode deleted what was there",
        "Ten lines: the first line is replaced",
        "Nothing: writing to an existing file causes an error"
      ],
      "answer": 1,
      "explanation": "\"w\" mode starts the file again from empty, so the ten old lines are lost. To keep them and add to the end, open the file in \"a\" (append) mode."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## One record on each line\nA **record** is all the data about one thing: one student, one product, one pet. To store records in a text file, put **one record on each line**, with a **comma** between the fields:\n\n```\nBiscuit,dog,4\nNibbles,hamster,1\nShelly,tortoise,102\n```\n\nThis is called a **CSV** file (comma-separated values). Spreadsheets can open and save them.\n\n## Splitting a line into fields\n`.split(\",\")` cuts a string at every comma and gives you a **list** of the pieces:\n\n```\nline = \"Biscuit,dog,4\\n\"\nfields = line.strip().split(\",\")\n# fields is [\"Biscuit\", \"dog\", \"4\"]\n\nname = fields[0]\nspecies = fields[1]\nage = int(fields[2])\n```\n\nRemember to `.strip()` first, or the last field will still have the newline stuck on the end. Every field is a **string**, so numbers need `int()` or `float()` before you can do sums with them.\n\n## Searching a file\nTo find one record, read the file a line at a time, split each line, and compare the field you are searching by. A **flag** remembers whether you found it:\n\n```\nfound = False\nwith open(\"pets.csv\", \"r\") as f:\n    for line in f:\n        fields = line.strip().split(\",\")\n        if fields[0] == target:\n            print(fields[0], \"is a\", fields[1])\n            found = True\nif not found:\n    print(\"Not found\")\n```\n\n## Totals from a file\nThe standard algorithms all work on a file. To total one field for some of the records, test a field and add another one to a running total."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Split each line of a file into fields",
      "code": "with open(\"pets.csv\", \"w\") as f:\n    f.write(\"Biscuit,dog,4\\n\")\n    f.write(\"Nibbles,hamster,1\\n\")\n    f.write(\"Shelly,tortoise,102\\n\")\n\nwith open(\"pets.csv\", \"r\") as f:\n    for line in f:\n        fields = line.strip().split(\",\")\n        name = fields[0]\n        species = fields[1]\n        age = int(fields[2])\n        print(name, \"the\", species, \"will be\", age + 1, \"next year\")"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Search the file",
      "prompt": "The starter code creates `members.csv`. Each line holds a member's **name, form and points**. **Leave that part as it is.**\n\nAsk for a name and search the file for it.\n\n- If the member is found, print a line like `Ben is in 10B with 58 points`\n- If not, print `Not found`",
      "starter": "# This part creates the file: leave it as it is\nwith open(\"members.csv\", \"w\") as f:\n    f.write(\"Amira,10A,72\\n\")\n    f.write(\"Ben,10B,58\\n\")\n    f.write(\"Chloe,10A,65\\n\")\n    f.write(\"Dev,10C,81\\n\")\n    f.write(\"Finn,10A,90\\n\")\n\ntarget = input(\"Name: \")\nfound = False\n",
      "solution": "# This part creates the file: leave it as it is\nwith open(\"members.csv\", \"w\") as f:\n    f.write(\"Amira,10A,72\\n\")\n    f.write(\"Ben,10B,58\\n\")\n    f.write(\"Chloe,10A,65\\n\")\n    f.write(\"Dev,10C,81\\n\")\n    f.write(\"Finn,10A,90\\n\")\n\ntarget = input(\"Name: \")\nfound = False\nwith open(\"members.csv\", \"r\") as f:\n    for line in f:\n        fields = line.strip().split(\",\")\n        if fields[0] == target:\n            print(fields[0], \"is in\", fields[1], \"with\", fields[2], \"points\")\n            found = True\nif not found:\n    print(\"Not found\")",
      "hint": "Read the file line by line and use `fields = line.strip().split(\",\")`. The name is `fields[0]`, the form is `fields[1]` and the points are `fields[2]`. Set `found = True` when the name matches.",
      "tests": [
        {
          "input": "Ben",
          "expected": "Ben is in 10B with 58 points"
        },
        {
          "input": "Zara",
          "expected": "Not found"
        },
        {
          "input": "Finn",
          "expected": "Finn is in 10A with 90 points"
        },
        {
          "input": "Amira",
          "expected": "Amira is in 10A with 72 points"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Points for a form",
      "prompt": "The starter code creates the same `members.csv` file (name, form, points). **Leave that part as it is.**\n\nAsk for a **form**, then print how many members are in that form and their total points:\n\n```\nMembers: 3\nTotal points: 227\n```\n\nA form with nobody in it has 0 members and 0 points.",
      "starter": "# This part creates the file: leave it as it is\nwith open(\"members.csv\", \"w\") as f:\n    f.write(\"Amira,10A,72\\n\")\n    f.write(\"Ben,10B,58\\n\")\n    f.write(\"Chloe,10A,65\\n\")\n    f.write(\"Dev,10C,81\\n\")\n    f.write(\"Finn,10A,90\\n\")\n\nform = input(\"Form: \")\nmembers = 0\ntotal = 0\n",
      "solution": "# This part creates the file: leave it as it is\nwith open(\"members.csv\", \"w\") as f:\n    f.write(\"Amira,10A,72\\n\")\n    f.write(\"Ben,10B,58\\n\")\n    f.write(\"Chloe,10A,65\\n\")\n    f.write(\"Dev,10C,81\\n\")\n    f.write(\"Finn,10A,90\\n\")\n\nform = input(\"Form: \")\nmembers = 0\ntotal = 0\nwith open(\"members.csv\", \"r\") as f:\n    for line in f:\n        fields = line.strip().split(\",\")\n        if fields[1] == form:\n            members = members + 1\n            total = total + int(fields[2])\nprint(\"Members:\", members)\nprint(\"Total points:\", total)",
      "hint": "The form is `fields[1]`. When it matches, add 1 to `members` and add `int(fields[2])` to `total`. The points are a string until you convert them.",
      "tests": [
        {
          "input": "10A",
          "expected": "Members: 3\nTotal points: 227"
        },
        {
          "input": "10B",
          "expected": "Members: 1\nTotal points: 58"
        },
        {
          "input": "10C",
          "expected": "Members: 1\nTotal points: 81"
        },
        {
          "input": "11Z",
          "expected": "Members: 0\nTotal points: 0"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "line = \"Dev,10C,81\\n\". What is line.strip().split(\",\")[2]?",
      "options": [
        "\"81\", a string",
        "81, an integer",
        "\"10C\"",
        "\"81\\n\""
      ],
      "answer": 0,
      "explanation": "strip() removes the newline, split(\",\") gives [\"Dev\", \"10C\", \"81\"], and index 2 is \"81\". Everything read from a file is a string until you convert it with int()."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Saving records\nTo save a record, join its fields back together with commas and finish the line with `\\n`. Numbers must be turned into strings with `str()` first:\n\n```\nwith open(\"results.csv\", \"w\") as f:\n    for s in students:\n        f.write(s[\"name\"] + \",\" + str(s[\"score\"]) + \"\\n\")\n```\n\nForget the `\\n` and every record ends up squashed onto one line.\n\n## Changing a record in a file\nYou can't change one line in the middle of a text file. Instead, a program does this:\n\n1. **Read** every record from the file into a list.\n2. **Change** the record in the list.\n3. **Write** the whole list back to the file, in `\"w\"` mode.\n\n```\nrecords = []\nwith open(\"stock.csv\", \"r\") as f:\n    for line in f:\n        records.append(line.strip().split(\",\"))\n\nfor r in records:\n    if r[0] == \"pens\":\n        r[1] = str(int(r[1]) - 5)\n\nwith open(\"stock.csv\", \"w\") as f:\n    for r in records:\n        f.write(r[0] + \",\" + r[1] + \"\\n\")\n```\n\nHere `records` is a **list of lists**: each record is itself a list of fields, so `r[0]` is the item and `r[1]` is the quantity.\n\n## Common mistakes\n- Opening a file in `\"w\"` mode when you meant `\"a\"`, and wiping the data.\n- Forgetting that fields are strings: `\"40\" - 5` is an error, and `\"40\" + \"5\"` is `\"405\"`.\n- Reading a file that doesn't exist yet. That is a run-time error. Robust programs create the file first, or check for it."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Save a list of records, then read the file back",
      "code": "students = [\n    {\"name\": \"Amira\", \"score\": 72},\n    {\"name\": \"Ben\", \"score\": 58},\n    {\"name\": \"Chloe\", \"score\": 65},\n]\n\nwith open(\"results.csv\", \"w\") as f:\n    for s in students:\n        f.write(s[\"name\"] + \",\" + str(s[\"score\"]) + \"\\n\")\n\nwith open(\"results.csv\", \"r\") as f:\n    for line in f:\n        print(\"In the file:\", line.strip())"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Save the scores",
      "prompt": "Ask how many players there are. For each one, ask for a **name** and then a **score**, and save them to `scores.csv` as one record on each line, like `Ann,12`.\n\nThen open the file again, print each line exactly as it was saved, and finish by printing how many records were saved:\n\n```\nAnn,12\nBen,30\nRecords saved: 2\n```",
      "starter": "n = int(input(\"How many players? \"))\n",
      "solution": "n = int(input(\"How many players? \"))\nwith open(\"scores.csv\", \"w\") as f:\n    for i in range(n):\n        name = input(\"Name: \")\n        score = input(\"Score: \")\n        f.write(name + \",\" + score + \"\\n\")\n\ncount = 0\nwith open(\"scores.csv\", \"r\") as f:\n    for line in f:\n        print(line.strip())\n        count = count + 1\nprint(\"Records saved:\", count)",
      "hint": "Open `scores.csv` in `\"w\"` mode and put the loop **inside** the `with`, writing `name + \",\" + score + \"\\n\"` each time. Then open it in `\"r\"` mode and count the lines as you print them.",
      "tests": [
        {
          "input": "2\nAnn\n12\nBen\n30",
          "expected": "Ann,12\nBen,30\nRecords saved: 2"
        },
        {
          "input": "1\nZed\n5",
          "expected": "Zed,5\nRecords saved: 1"
        },
        {
          "input": "3\nAli\n7\nBea\n9\nCy\n0",
          "expected": "Ali,7\nBea,9\nCy,0\nRecords saved: 3"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Update the stock",
      "prompt": "The starter code creates `stock.csv`, where each line is an **item and its quantity**. **Leave that part as it is.**\n\nAsk for an item and how many have been sold. Then:\n\n1. Read every record from the file into a list.\n2. Take the number sold away from that item's quantity.\n3. Write all the records back to the file.\n4. Read the file again and print every line.\n\nSelling 15 pens prints:\n\n```\npens,25\nrulers,12\nglue,7\n```\n\nIf the item isn't in the file, print `Not found` and nothing else.",
      "starter": "# This part creates the file: leave it as it is\nwith open(\"stock.csv\", \"w\") as f:\n    f.write(\"pens,40\\n\")\n    f.write(\"rulers,12\\n\")\n    f.write(\"glue,7\\n\")\n\nitem = input(\"Item: \")\nsold = int(input(\"Sold: \"))\nrecords = []\n",
      "solution": "# This part creates the file: leave it as it is\nwith open(\"stock.csv\", \"w\") as f:\n    f.write(\"pens,40\\n\")\n    f.write(\"rulers,12\\n\")\n    f.write(\"glue,7\\n\")\n\nitem = input(\"Item: \")\nsold = int(input(\"Sold: \"))\nrecords = []\nwith open(\"stock.csv\", \"r\") as f:\n    for line in f:\n        records.append(line.strip().split(\",\"))\n\nfound = False\nfor r in records:\n    if r[0] == item:\n        r[1] = str(int(r[1]) - sold)\n        found = True\n\nif found:\n    with open(\"stock.csv\", \"w\") as f:\n        for r in records:\n            f.write(r[0] + \",\" + r[1] + \"\\n\")\n    with open(\"stock.csv\", \"r\") as f:\n        for line in f:\n            print(line.strip())\nelse:\n    print(\"Not found\")",
      "hint": "Build `records` with `records.append(line.strip().split(\",\"))`. For the matching record, `r[1] = str(int(r[1]) - sold)`. Only write the file back, and print it, if the item was found.",
      "tests": [
        {
          "input": "pens\n15",
          "expected": "pens,25\nrulers,12\nglue,7"
        },
        {
          "input": "glue\n7",
          "expected": "pens,40\nrulers,12\nglue,0"
        },
        {
          "input": "tape\n3",
          "expected": "Not found"
        },
        {
          "input": "rulers\n2",
          "expected": "pens,40\nrulers,10\nglue,7"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Why do programs save data in files rather than keeping it only in variables?",
      "options": [
        "Files can hold strings, but variables can't",
        "Data in a file is still there after the program ends, but variables are lost",
        "Reading from a file is faster than reading from a variable",
        "Variables can only hold one value each"
      ],
      "answer": 1,
      "explanation": "Variables are held in RAM while the program runs, and are lost when it ends. A file is kept on secondary storage, so the data can be loaded again next time."
    }
  ]
}, {
  "slug": "binary-hex",
  "title": "Binary and hexadecimal in Python",
  "spec": "1.2",
  "emoji": "🔣",
  "summary": "Code the conversions you do by hand in Paper 1: binary to denary with place values, denary to binary by dividing by 2, hexadecimal digits, binary shifts, and addition with overflow.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Place values\nWe count in **denary** (base 10), where each place is worth ten times the one to its right. Computers use **binary** (base 2), where each place is worth **twice** the one to its right. An 8-bit binary number has these place values:\n\n```\n128   64   32   16    8    4    2    1\n  1    0    1    1    0    0    1    0\n```\n\nTo convert to denary, add up the place values that have a 1 under them: 128 + 32 + 16 + 2 = **178**.\n\n## Binary to denary in code\nA program can do exactly what you do on paper. Start with a place value of 128 and halve it for each bit:\n\n```\nplace = 128\ntotal = 0\nfor bit in \"10110010\":\n    if bit == \"1\":\n        total = total + place\n    place = place // 2\n```\n\nThere is a neater way that works for a binary number of **any** length. Read the bits from left to right. For each one, **double** what you have so far and add the new bit:\n\n```\ntotal = 0\nfor bit in bits:\n    total = total * 2 + int(bit)\n```\n\n## Denary to binary in code\nOn paper you can divide by 2 again and again, writing down the **remainders**, then read them from the bottom up:\n\n```\n178 ÷ 2 = 89 remainder 0\n 89 ÷ 2 = 44 remainder 1\n 44 ÷ 2 = 22 remainder 0   ... and so on\n```\n\nIn code, `n % 2` is the remainder and `n // 2` is what is left to divide. Because the remainders come out backwards, add each one to the **front** of a string:\n\n```\nbinary = \"\"\nfor i in range(8):\n    binary = str(n % 2) + binary\n    n = n // 2\n```\n\nLooping exactly 8 times gives a full 8-bit answer, with zeros on the left.\n\nPython can also do these for you: `int(\"10110010\", 2)` gives 178. That is useful for checking your work, but in the exam you must know the method."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Binary to denary, one place value at a time",
      "code": "bits = \"10110010\"\nplace = 128\ntotal = 0\nfor bit in bits:\n    if bit == \"1\":\n        total = total + place\n        print(bit, \"in the\", place, \"column: add\", place)\n    else:\n        print(bit, \"in the\", place, \"column\")\n    place = place // 2\nprint(\"Denary:\", total)"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Binary to denary",
      "prompt": "Ask for a binary number and print it in denary. `10110010` is `178`.\n\nThe number can be any length, so don't rely on it having 8 bits.",
      "starter": "bits = input(\"Binary: \")\ntotal = 0\n",
      "solution": "bits = input(\"Binary: \")\ntotal = 0\nfor bit in bits:\n    total = total * 2 + int(bit)\nprint(total)",
      "hint": "For each bit, from left to right, double the total and add the bit: `total = total * 2 + int(bit)`.",
      "tests": [
        {
          "input": "10110010",
          "expected": "178"
        },
        {
          "input": "11111111",
          "expected": "255"
        },
        {
          "input": "0",
          "expected": "0"
        },
        {
          "input": "101",
          "expected": "5"
        },
        {
          "input": "00001000",
          "expected": "8"
        },
        {
          "input": "100000000",
          "expected": "256"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Denary to binary",
      "prompt": "Ask for a denary number from 0 to 255 and print it as an **8-bit** binary number. `5` is `00000101`.\n\nUse `%` and `//`. Don't use Python's built-in `bin()`.",
      "starter": "n = int(input(\"Denary: \"))\nbinary = \"\"\n",
      "solution": "n = int(input(\"Denary: \"))\nbinary = \"\"\nfor i in range(8):\n    binary = str(n % 2) + binary\n    n = n // 2\nprint(binary)",
      "hint": "Loop 8 times. Each time, put `str(n % 2)` on the **front** of `binary`, then halve n with `n = n // 2`.",
      "tests": [
        {
          "input": "178",
          "expected": "10110010"
        },
        {
          "input": "5",
          "expected": "00000101"
        },
        {
          "input": "255",
          "expected": "11111111"
        },
        {
          "input": "0",
          "expected": "00000000"
        },
        {
          "input": "64",
          "expected": "01000000"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "What is the largest denary number that 8 bits can hold?",
      "options": [
        "256",
        "255",
        "128",
        "127"
      ],
      "answer": 1,
      "explanation": "With every bit set to 1, the total is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. There are 256 different values, but they run from 0 to 255."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Hexadecimal\n**Hexadecimal** (hex) is base 16. It needs sixteen different digits, so after 9 it carries on with letters:\n\n```\nDenary   0  1  2  3  4  5  6  7  8  9  10  11  12  13  14  15\nHex      0  1  2  3  4  5  6  7  8  9   A   B   C   D   E   F\n```\n\nEach hex digit stands for exactly **four bits** (a *nibble*), so a whole byte is always two hex digits. `10101110` splits into `1010` and `1110`, which are A and E, so the byte is **AE**.\n\n## Why use hex?\nComputers still store everything in binary. Hex is for **people**: it is much shorter than binary, easier to read and remember, and you are less likely to make a mistake copying it. You will see it in colour codes (`#FF8800`), MAC addresses and memory addresses.\n\n## Denary to hex in code\nThe place values in a two-digit hex number are **16** and **1**. So the first digit is how many 16s there are, and the second is what is left over:\n\n```\n174 // 16 = 10     ->  A\n174 %  16 = 14     ->  E\n```\n\nA string of all sixteen digits turns a number from 0 to 15 into its hex digit, just by using it as an index:\n\n```\nDIGITS = \"0123456789ABCDEF\"\nDIGITS[10]     # \"A\"\nDIGITS[14]     # \"E\"\n```\n\n## Hex to denary in code\nGo the other way with `.find()`, which gives the position of a digit in that string, and so its value:\n\n```\nDIGITS.find(\"A\")     # 10\nDIGITS.find(\"E\")     # 14\n10 * 16 + 14         # 174\n```"
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Hex and denary, both ways",
      "code": "DIGITS = \"0123456789ABCDEF\"\n\nn = 174\nfirst = n // 16\nsecond = n % 16\nprint(n, \"in hex is\", DIGITS[first] + DIGITS[second])\n\nhex_value = \"AE\"\nsixteens = DIGITS.find(hex_value[0])\nunits = DIGITS.find(hex_value[1])\nprint(hex_value, \"in denary is\", sixteens * 16 + units)"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Denary to hex",
      "prompt": "Ask for a denary number from 0 to 255 and print it as **two hex digits**. `174` is `AE`, and `9` is `09`.",
      "starter": "DIGITS = \"0123456789ABCDEF\"\nn = int(input(\"Denary: \"))\n",
      "solution": "DIGITS = \"0123456789ABCDEF\"\nn = int(input(\"Denary: \"))\nprint(DIGITS[n // 16] + DIGITS[n % 16])",
      "hint": "The first digit is `DIGITS[n // 16]` and the second is `DIGITS[n % 16]`. Join them with `+`.",
      "tests": [
        {
          "input": "174",
          "expected": "AE"
        },
        {
          "input": "255",
          "expected": "FF"
        },
        {
          "input": "9",
          "expected": "09"
        },
        {
          "input": "16",
          "expected": "10"
        },
        {
          "input": "0",
          "expected": "00"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Hex colour decoder",
      "prompt": "On a web page, a colour is written as six hex digits: two for **red**, two for **green** and two for **blue**. `FF8800` is orange.\n\nAsk for a six-digit colour code (without the #) and print how much red, green and blue it has, in denary:\n\n```\nRed: 255\nGreen: 136\nBlue: 0\n```\n\nThe letters might be typed in lower case.",
      "starter": "DIGITS = \"0123456789ABCDEF\"\ncolour = input(\"Colour: \").upper()\n",
      "solution": "DIGITS = \"0123456789ABCDEF\"\ncolour = input(\"Colour: \").upper()\nred = DIGITS.find(colour[0]) * 16 + DIGITS.find(colour[1])\ngreen = DIGITS.find(colour[2]) * 16 + DIGITS.find(colour[3])\nblue = DIGITS.find(colour[4]) * 16 + DIGITS.find(colour[5])\nprint(\"Red:\", red)\nprint(\"Green:\", green)\nprint(\"Blue:\", blue)",
      "hint": "Red is the first two characters: `DIGITS.find(colour[0]) * 16 + DIGITS.find(colour[1])`. Green uses indexes 2 and 3, and blue uses 4 and 5.",
      "tests": [
        {
          "input": "FF8800",
          "expected": "Red: 255\nGreen: 136\nBlue: 0"
        },
        {
          "input": "000000",
          "expected": "Red: 0\nGreen: 0\nBlue: 0"
        },
        {
          "input": "1e90ff",
          "expected": "Red: 30\nGreen: 144\nBlue: 255"
        },
        {
          "input": "FFFFFF",
          "expected": "Red: 255\nGreen: 255\nBlue: 255"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Why do programmers often write binary values in hexadecimal?",
      "options": [
        "Computers process hexadecimal faster than binary",
        "Hexadecimal numbers take up less storage space",
        "It is shorter and easier for people to read, so they make fewer mistakes",
        "Hexadecimal can store bigger numbers than binary"
      ],
      "answer": 2,
      "explanation": "Hex is only a shorter way for people to write binary: each hex digit stands for four bits. The computer still stores and processes everything in binary."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Binary shifts\nA **shift** moves every bit along. Bits that fall off the end are lost, and the gaps are filled with **0**:\n\n```\n00010110     22\n00101100     44     shifted left one place: doubled\n00001011     11     shifted right one place: halved\n```\n\n- A shift **left** by one place **multiplies by 2**. Two places multiplies by 4, three by 8.\n- A shift **right** by one place **divides by 2**, like DIV: any remainder is lost.\n\nShifting too far left pushes 1s off the end, and the answer is wrong. `11000000` shifted left twice is `00000000`.\n\nWith the byte stored as a string, slicing does the shift. For a shift left by `places`, drop that many characters from the front and add zeros to the end:\n\n```\nbits[places:] + \"0\" * places\n```\n\nFor a shift right, put the zeros on the front and keep the first `8 - places` characters:\n\n```\n\"0\" * places + bits[:8 - places]\n```\n\n## Adding and overflow\nA byte can only hold numbers up to 255. If two numbers add up to more than that, the answer needs a ninth bit, and there is nowhere to put it. That is an **overflow error**, and the answer stored is wrong.\n\n```\n  11001000     200\n+ 01100100     100\n----------\n1 00101100     300 needs nine bits: only 00101100 (44) is kept\n```\n\nIn code, the eight bits that are kept are the total `% 256`, because 256 is the value of the missing ninth bit."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Shift a byte left and right",
      "code": "bits = \"00010110\"\nleft = bits[1:] + \"0\"\nright = \"0\" + bits[:7]\n\nprint(bits, \"=\", int(bits, 2))\nprint(left, \"=\", int(left, 2), \"  shifted left: doubled\")\nprint(right, \"=\", int(right, 2), \"  shifted right: halved\")\n\nprint(200 + 100, \"is too big for a byte. What's kept:\", (200 + 100) % 256)"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Binary shift",
      "prompt": "Ask for an 8-bit binary number, a direction (`L` or `R`) and a number of places. Print the result of the shift as 8 bits.\n\n`00010110` shifted `L` by `1` is `00101100`.",
      "starter": "bits = input(\"Bits: \")\ndirection = input(\"L or R: \")\nplaces = int(input(\"Places: \"))\n",
      "solution": "bits = input(\"Bits: \")\ndirection = input(\"L or R: \")\nplaces = int(input(\"Places: \"))\nif direction == \"L\":\n    result = bits[places:] + \"0\" * places\nelse:\n    result = \"0\" * places + bits[:8 - places]\nprint(result)",
      "hint": "For a left shift, use `bits[places:] + \"0\" * places`. For a right shift, use `\"0\" * places + bits[:8 - places]`.",
      "tests": [
        {
          "input": "00010110\nL\n1",
          "expected": "00101100"
        },
        {
          "input": "00010110\nR\n2",
          "expected": "00000101"
        },
        {
          "input": "11000000\nL\n2",
          "expected": "00000000"
        },
        {
          "input": "00000001\nR\n1",
          "expected": "00000000"
        },
        {
          "input": "00001111\nL\n4",
          "expected": "11110000"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Add two bytes",
      "prompt": "Ask for two denary numbers from 0 to 255 and add them. Print the answer as an 8-bit binary number.\n\nIf the total is more than 255, it won't fit in a byte. Print `Overflow` first, then the 8 bits that would be kept:\n\n```\nOverflow\n00101100\n```",
      "starter": "a = int(input(\"First number: \"))\nb = int(input(\"Second number: \"))\ntotal = a + b\n",
      "solution": "a = int(input(\"First number: \"))\nb = int(input(\"Second number: \"))\ntotal = a + b\nif total > 255:\n    print(\"Overflow\")\n    total = total % 256\nbinary = \"\"\nfor i in range(8):\n    binary = str(total % 2) + binary\n    total = total // 2\nprint(binary)",
      "hint": "If `total > 255`, print `Overflow` and keep only `total % 256`. Then convert the total to 8 bits the same way as in the denary to binary exercise.",
      "tests": [
        {
          "input": "100\n27",
          "expected": "01111111"
        },
        {
          "input": "200\n100",
          "expected": "Overflow\n00101100"
        },
        {
          "input": "255\n1",
          "expected": "Overflow\n00000000"
        },
        {
          "input": "0\n0",
          "expected": "00000000"
        },
        {
          "input": "128\n127",
          "expected": "11111111"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "What is the effect of shifting a binary number two places to the left?",
      "options": [
        "It is divided by 4",
        "It is multiplied by 2",
        "It is multiplied by 4",
        "It is divided by 2"
      ],
      "answer": 2,
      "explanation": "Each place to the left doubles the number, so two places doubles it twice: × 4. Shifting right divides instead."
    }
  ]
}, {
  "slug": "file-sizes",
  "title": "Bits, bytes and file sizes",
  "spec": "1.2",
  "emoji": "💾",
  "summary": "Build the calculators for Paper 1: convert between units, work out the size of text, image and sound files, and shrink data with run-length encoding.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## Units of data\nEverything a computer stores is made of **bits**: single binary digits, each a 0 or a 1. Bits are grouped into bigger units:\n\n```\nbit         a single 0 or 1\nnibble      4 bits\nbyte        8 bits\nkilobyte    1,000 bytes\nmegabyte    1,000 kilobytes\ngigabyte    1,000 megabytes\nterabyte    1,000 gigabytes\npetabyte    1,000 terabytes\n```\n\nTo go **up** to a bigger unit, **divide by 1,000**. To go **down** to a smaller unit, **multiply by 1,000**. Between bits and bytes the number is **8**.\n\n```\n3,500,000 bytes ÷ 1,000 = 3,500 KB\n3,500 KB ÷ 1,000        = 3.5 MB\n```\n\nIn Python, `/` always gives a real number, so `3500000 / 1000` is `3500.0`. That is exactly what you want for file sizes, which often aren't whole numbers.\n\n## How big is a text file?\nEvery character is stored as a binary code from a **character set**. In ASCII, each character takes **8 bits** (one byte). So:\n\n**size in bits = number of characters × bits per character**\n\n`len()` counts every character in a string, including spaces and punctuation. A 13-character message stored in ASCII takes 13 × 8 = 104 bits, which is 13 bytes.\n\nUnicode uses more bits for each character, so that it has enough codes for every language and for emoji. The same text takes up more space."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Convert units and measure a message",
      "code": "size_bytes = 3500000\nprint(size_bytes, \"bytes\")\nprint(size_bytes / 1000, \"KB\")\nprint(size_bytes / 1000 / 1000, \"MB\")\n\nmessage = \"Hello, world!\"\nprint(len(message), \"characters x 8 bits =\", len(message) * 8, \"bits\")\nprint(\"That is\", len(message), \"bytes: one byte for each character\")"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Unit converter",
      "prompt": "Ask for a file size in **bytes** and print it in kilobytes and megabytes:\n\n```\nKB: 3500.0\nMB: 3.5\n```\n\nUse 1,000 for each step, as OCR does.",
      "starter": "size = int(input(\"Bytes: \"))\n",
      "solution": "size = int(input(\"Bytes: \"))\nkb = size / 1000\nmb = kb / 1000\nprint(\"KB:\", kb)\nprint(\"MB:\", mb)",
      "hint": "Divide by 1000 to get kilobytes, then divide the kilobytes by 1000 again to get megabytes.",
      "tests": [
        {
          "input": "3500000",
          "expected": "KB: 3500.0\nMB: 3.5"
        },
        {
          "input": "1000",
          "expected": "KB: 1.0\nMB: 0.001"
        },
        {
          "input": "250000",
          "expected": "KB: 250.0\nMB: 0.25"
        },
        {
          "input": "8000000",
          "expected": "KB: 8000.0\nMB: 8.0"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Text file size",
      "prompt": "Ask for a message. Print how many **bits** and how many **bytes** it needs if every character is stored in 8 bits:\n\n```\nBits: 104\nBytes: 13\n```",
      "starter": "message = input(\"Message: \")\n",
      "solution": "message = input(\"Message: \")\nprint(\"Bits:\", len(message) * 8)\nprint(\"Bytes:\", len(message))",
      "hint": "`len(message)` is the number of characters. Each one takes 8 bits, which is exactly one byte.",
      "tests": [
        {
          "input": "Hello, world!",
          "expected": "Bits: 104\nBytes: 13"
        },
        {
          "input": "A",
          "expected": "Bits: 8\nBytes: 1"
        },
        {
          "input": "GCSE Computer Science",
          "expected": "Bits: 168\nBytes: 21"
        },
        {
          "input": "1 + 1 = 2",
          "expected": "Bits: 72\nBytes: 9"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "How many bytes are there in 2 kilobytes, using 1 kilobyte = 1,000 bytes?",
      "options": [
        "2,000",
        "2,048",
        "16,000",
        "200"
      ],
      "answer": 0,
      "explanation": "Going down to a smaller unit means multiplying: 2 × 1,000 = 2,000 bytes. 16,000 would be the number of bits."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Images\nA bitmap image is a grid of **pixels**. Each pixel's colour is stored as a binary number. The number of bits used for each pixel is the **colour depth**.\n\nMore bits means more colours. Each extra bit **doubles** the number of colours, so the number of colours is 2 to the power of the colour depth:\n\n```\n1 bit    2 colours\n2 bits   4 colours\n8 bits   256 colours\n24 bits  16,777,216 colours\n```\n\nIn Python, `2 ** depth` works that out.\n\n**image size in bits = width × height × colour depth**\n\nA bigger image (higher **resolution**) or a bigger colour depth gives better quality and a bigger file. The file also holds **metadata**: data about the image, such as its width, height and colour depth.\n\n## Sound\nSound is recorded by measuring the height of the sound wave thousands of times a second. Each measurement is a **sample**.\n\n- **Sample rate:** how many samples are taken each second, in hertz (Hz).\n- **Bit depth:** how many bits are used to store each sample.\n- **Duration:** how long the recording is, in seconds.\n\n**sound size in bits = sample rate × bit depth × duration**\n\nA higher sample rate or bit depth records the sound more accurately, and makes the file bigger.\n\n## From bits to megabytes\nBoth formulas give an answer in bits. Divide by 8 for bytes, then by 1,000 for kilobytes, and by 1,000 again for megabytes."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "The size of a photo",
      "code": "width = 800\nheight = 600\ndepth = 24\n\nbits = width * height * depth\nprint(\"Colours available:\", 2 ** depth)\nprint(\"Size:\", bits, \"bits\")\nprint(\"Size:\", bits / 8, \"bytes\")\nprint(\"Size:\", bits / 8 / 1000 / 1000, \"MB\")"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Image file size",
      "prompt": "Ask for an image's **width** and **height** in pixels, and its **colour depth** in bits. Print the number of colours it can show, and its size in bits and in bytes:\n\n```\nColours: 2\nBits: 48\nBytes: 6.0\n```\n\nWork out the bytes with `/`, so the answer is a real number.",
      "starter": "width = int(input(\"Width: \"))\nheight = int(input(\"Height: \"))\ndepth = int(input(\"Colour depth: \"))\n",
      "solution": "width = int(input(\"Width: \"))\nheight = int(input(\"Height: \"))\ndepth = int(input(\"Colour depth: \"))\nbits = width * height * depth\nprint(\"Colours:\", 2 ** depth)\nprint(\"Bits:\", bits)\nprint(\"Bytes:\", bits / 8)",
      "hint": "The colours are `2 ** depth`. The size in bits is `width * height * depth`, and dividing that by 8 gives bytes.",
      "tests": [
        {
          "input": "8\n6\n1",
          "expected": "Colours: 2\nBits: 48\nBytes: 6.0"
        },
        {
          "input": "800\n600\n24",
          "expected": "Colours: 16777216\nBits: 11520000\nBytes: 1440000.0"
        },
        {
          "input": "10\n10\n2",
          "expected": "Colours: 4\nBits: 200\nBytes: 25.0"
        },
        {
          "input": "100\n50\n4",
          "expected": "Colours: 16\nBits: 20000\nBytes: 2500.0"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Sound file size",
      "prompt": "Ask for a recording's **sample rate** (in Hz), its **bit depth** and its **duration** in seconds. Print its size in bits and in megabytes:\n\n```\nBits: 7056000\nMB: 0.882\n```",
      "starter": "rate = int(input(\"Sample rate: \"))\ndepth = int(input(\"Bit depth: \"))\nseconds = int(input(\"Seconds: \"))\n",
      "solution": "rate = int(input(\"Sample rate: \"))\ndepth = int(input(\"Bit depth: \"))\nseconds = int(input(\"Seconds: \"))\nbits = rate * depth * seconds\nprint(\"Bits:\", bits)\nprint(\"MB:\", bits / 8 / 1000 / 1000)",
      "hint": "Multiply the three numbers together for the size in bits. For megabytes, divide by 8, then by 1000, then by 1000 again.",
      "tests": [
        {
          "input": "44100\n16\n10",
          "expected": "Bits: 7056000\nMB: 0.882"
        },
        {
          "input": "8000\n8\n60",
          "expected": "Bits: 3840000\nMB: 0.48"
        },
        {
          "input": "1000\n8\n1",
          "expected": "Bits: 8000\nMB: 0.001"
        },
        {
          "input": "48000\n16\n100",
          "expected": "Bits: 76800000\nMB: 9.6"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "An image is 100 pixels wide and 50 pixels high, with a colour depth of 4 bits. How big is it?",
      "options": [
        "5,000 bits",
        "20,000 bits",
        "2,500 bits",
        "80,000 bits"
      ],
      "answer": 1,
      "explanation": "Size in bits = width × height × colour depth = 100 × 50 × 4 = 20,000 bits, which is 2,500 bytes."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Compression\n**Compression** makes a file smaller, so it takes up less storage and is quicker to send over a network.\n\n- **Lossy** compression throws some of the data away for good, such as detail the eye can't see or sounds the ear can't hear. The file gets much smaller, but the original can never be rebuilt exactly. JPEG and MP3 are lossy.\n- **Lossless** compression loses nothing. The original file can be rebuilt **exactly**. It has to be used for text and program code, where every character matters.\n\n## Run-length encoding\n**Run-length encoding** (RLE) is a simple lossless method. A **run** is the same value repeated several times in a row. Instead of storing every item in a run, RLE stores **how many** there are and **what** they are:\n\n```\nAAAABBBCCD      ->   4A3B2C1D\nWWWWWWBBBWWWW   ->   6W3B4W\n```\n\nIt works well when there are long runs, such as a row of pixels in a simple image. It works badly when values keep changing: `ABAB` becomes `1A1B1A1B`, which is **longer** than the original.\n\n## Encoding in code\nWalk along the data comparing each character with the **one before it**:\n\n- If they match, the run carries on: add 1 to the count.\n- If they differ, the run has ended: write down the count and the character, and start counting again from 1.\n\nWhen the loop finishes, the **last run** still hasn't been written down, so do that after the loop. Forgetting this is the classic mistake.\n\n## Decoding in code\nWith single-digit counts, the encoded data comes in **pairs**: a count, then a character. `range(0, len(encoded), 2)` steps through it two characters at a time, and `\"A\" * 4` makes `\"AAAA\"`."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Find the runs in some data",
      "code": "data = \"AAAABBBCCD\"\ncount = 1\nfor i in range(1, len(data)):\n    if data[i] == data[i - 1]:\n        count = count + 1\n    else:\n        print(data[i - 1], \"appears\", count, \"times in a row\")\n        count = 1\nprint(data[-1], \"appears\", count, \"times in a row\")\n\nprint(\"Original length:\", len(data))\nprint(\"Encoded as 4A3B2C1D, length:\", len(\"4A3B2C1D\"))"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Run-length encode",
      "prompt": "Ask for some data (a string of letters with no spaces) and print it run-length encoded: the count of each run followed by its character.\n\n`AAAABBBCCD` becomes `4A3B2C1D`.",
      "starter": "data = input(\"Data: \")\nencoded = \"\"\ncount = 1\n",
      "solution": "data = input(\"Data: \")\nencoded = \"\"\ncount = 1\nfor i in range(1, len(data)):\n    if data[i] == data[i - 1]:\n        count = count + 1\n    else:\n        encoded = encoded + str(count) + data[i - 1]\n        count = 1\nencoded = encoded + str(count) + data[-1]\nprint(encoded)",
      "hint": "Loop `for i in range(1, len(data)):` and compare `data[i]` with `data[i - 1]`. When they differ, add `str(count) + data[i - 1]` to `encoded` and reset the count to 1. After the loop, add the last run.",
      "tests": [
        {
          "input": "AAAABBBCCD",
          "expected": "4A3B2C1D"
        },
        {
          "input": "WWWWWWBBBWWWW",
          "expected": "6W3B4W"
        },
        {
          "input": "A",
          "expected": "1A"
        },
        {
          "input": "ABAB",
          "expected": "1A1B1A1B"
        },
        {
          "input": "ZZZZZZZZZ",
          "expected": "9Z"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Run-length decode",
      "prompt": "Now go the other way. Ask for run-length encoded data and print the original.\n\n`4A3B2C1D` becomes `AAAABBBCCD`.\n\nEvery count is a single digit from 1 to 9, so the data is always in pairs: a count, then a character.",
      "starter": "encoded = input(\"Encoded: \")\ndecoded = \"\"\n",
      "solution": "encoded = input(\"Encoded: \")\ndecoded = \"\"\nfor i in range(0, len(encoded), 2):\n    count = int(encoded[i])\n    decoded = decoded + encoded[i + 1] * count\nprint(decoded)",
      "hint": "Step through two characters at a time with `for i in range(0, len(encoded), 2):`. `encoded[i]` is the count and `encoded[i + 1]` is the character. `\"A\" * 4` gives `\"AAAA\"`.",
      "tests": [
        {
          "input": "4A3B2C1D",
          "expected": "AAAABBBCCD"
        },
        {
          "input": "6W3B4W",
          "expected": "WWWWWWBBBWWWW"
        },
        {
          "input": "1A",
          "expected": "A"
        },
        {
          "input": "9Z1Y",
          "expected": "ZZZZZZZZZY"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Run-length encoding is a lossless method of compression. What does lossless mean?",
      "options": [
        "The file is always made at least half the size",
        "The original data can be rebuilt exactly from the compressed version",
        "Some detail is removed that people won't notice",
        "The file can't be compressed a second time"
      ],
      "answer": 1,
      "explanation": "Lossless compression loses no data, so decompressing gives back exactly what you started with. Lossy compression removes data permanently."
    }
  ]
}, {
  "slug": "project-login",
  "title": "Project: build a login system",
  "spec": "2.3",
  "emoji": "🔑",
  "summary": "Put validation, records and selection to work on authentication: check passwords, limit the number of attempts, give users different access levels and enforce password rules.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## The project\nAlmost every system you use starts by asking who you are. In this project you will build the parts of a login system, one step at a time:\n\n1. Check a password\n2. Limit the number of attempts\n3. Look users up in a table\n4. Give different users different access levels\n5. Enforce rules for new passwords\n6. Let a user change their password safely\n\nBreaking a big problem into smaller steps like this is called **decomposition**. Each step is small enough to write and test on its own.\n\n## Authentication\n**Authentication** means checking that a user really is who they say they are. A username says who you *claim* to be. A password is the proof, because only you should know it.\n\nChecking a password is a comparison with `==`. It has to match **exactly**:\n\n```\nPASSWORD = \"tiger42\"\nif guess == PASSWORD:\n    print(\"Access granted\")\n```\n\n`\"Tiger42\"` and `\"tiger42 \"` (with a space on the end) are both wrong. Capitals matter, and so does every character.\n\n## Stopping guessers\nA program that lets you guess for ever can be beaten by a **brute-force attack**: software that simply tries password after password. The defence is to **limit the attempts**, then lock the account.\n\nA `while` loop that counts down does this. It keeps going while there are attempts left **and** the user isn't in yet:\n\n```\nattempts = 3\nlogged_in = False\nwhile attempts > 0 and not logged_in:\n    guess = input(\"Password: \")\n    if guess == PASSWORD:\n        logged_in = True\n    else:\n        attempts = attempts - 1\n```\n\nAfter the loop, `logged_in` tells you which way it ended.\n\nA real system never stores passwords as plain text like this. It stores a scrambled version called a hash, so that even someone who steals the file can't read them. The logic you are building here is the same."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "A password has to match exactly",
      "code": "PASSWORD = \"tiger42\"\n\nfor guess in [\"Tiger42\", \"tiger42 \", \"tiger 42\", \"tiger42\"]:\n    if guess == PASSWORD:\n        print('\"' + guess + '\" -> Access granted')\n    else:\n        print('\"' + guess + '\" -> Access denied')"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Check the password",
      "prompt": "The password is stored in the constant `PASSWORD`. Ask the user for the password and print `Access granted` if it matches exactly, or `Access denied` if it doesn't.",
      "starter": "PASSWORD = \"tiger42\"\nguess = input(\"Password: \")\n",
      "solution": "PASSWORD = \"tiger42\"\nguess = input(\"Password: \")\nif guess == PASSWORD:\n    print(\"Access granted\")\nelse:\n    print(\"Access denied\")",
      "hint": "Compare with `==`: `if guess == PASSWORD:`. One `=` stores a value, two compare.",
      "tests": [
        {
          "input": "tiger42",
          "expected": "Access granted"
        },
        {
          "input": "Tiger42",
          "expected": "Access denied"
        },
        {
          "input": "hello",
          "expected": "Access denied"
        },
        {
          "input": "tiger4",
          "expected": "Access denied"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Three attempts",
      "prompt": "Give the user up to **three attempts** at the password.\n\n- After each wrong attempt, print how many attempts are left, like `Wrong password. Attempts left: 2`\n- If they get it right, print `Access granted` and stop asking\n- If they use all three attempts, print `Account locked`\n\nThree wrong guesses print:\n\n```\nWrong password. Attempts left: 2\nWrong password. Attempts left: 1\nWrong password. Attempts left: 0\nAccount locked\n```",
      "starter": "PASSWORD = \"tiger42\"\nattempts = 3\nlogged_in = False\n",
      "solution": "PASSWORD = \"tiger42\"\nattempts = 3\nlogged_in = False\nwhile attempts > 0 and not logged_in:\n    guess = input(\"Password: \")\n    if guess == PASSWORD:\n        logged_in = True\n    else:\n        attempts = attempts - 1\n        print(\"Wrong password. Attempts left:\", attempts)\nif logged_in:\n    print(\"Access granted\")\nelse:\n    print(\"Account locked\")",
      "hint": "Loop `while attempts > 0 and not logged_in:`. A right guess sets `logged_in = True`. A wrong one takes 1 off `attempts` and prints the message. After the loop, check `logged_in`.",
      "tests": [
        {
          "input": "tiger42",
          "expected": "Access granted"
        },
        {
          "input": "no\ntiger42",
          "expected": "Wrong password. Attempts left: 2\nAccess granted"
        },
        {
          "input": "a\nb\nc",
          "expected": "Wrong password. Attempts left: 2\nWrong password. Attempts left: 1\nWrong password. Attempts left: 0\nAccount locked"
        },
        {
          "input": "a\nb\ntiger42",
          "expected": "Wrong password. Attempts left: 2\nWrong password. Attempts left: 1\nAccess granted"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "What is authentication?",
      "options": [
        "Scrambling data so that it can't be read without a key",
        "Checking that a user really is who they claim to be",
        "Deciding which files a user is allowed to open",
        "Checking that data entered is sensible"
      ],
      "answer": 1,
      "explanation": "Authentication confirms someone's identity, usually with a password. Scrambling data is encryption, deciding what a user may do is their access level, and checking data is sensible is validation."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## More than one user\nA real system has many users, each with their own password. Store each user as a **record**, and all the records in a list, like a database table:\n\n```\nusers = [\n    {\"username\": \"amira\", \"password\": \"sunflower9\", \"role\": \"student\"},\n    {\"username\": \"mr_khan\", \"password\": \"Marking4Ever\", \"role\": \"teacher\"},\n]\n```\n\nTo log someone in, search the table for a record where the username **and** the password both match. That is a linear search with a flag, and it is worth remembering *which* record matched:\n\n```\nmatch = None\nfor u in users:\n    if u[\"username\"] == username and u[\"password\"] == password:\n        match = u\n```\n\n`None` means \"nothing yet\". If `match` is still `None` after the loop, the login failed. Otherwise `match[\"role\"]` tells you what kind of user they are.\n\n## Don't give anything away\nWhen a login fails, say `Incorrect username or password`. Never say which one was wrong. If the program said \"Wrong password\", an attacker would learn that the username is real, and half their work would be done.\n\n## User access levels\nNot everyone should be able to do everything. **User access levels** limit what each kind of user can see and change:\n\n```\n            view     edit     delete\nstudent     yes      no       no\nteacher     yes      yes      no\nadmin       yes      yes      yes\n```\n\nThis limits the damage if an account is hacked, and stops people changing things by accident. A student's account being stolen is bad. An admin's is far worse."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "A table of users",
      "code": "users = [\n    {\"username\": \"amira\", \"password\": \"sunflower9\", \"role\": \"student\"},\n    {\"username\": \"mr_khan\", \"password\": \"Marking4Ever\", \"role\": \"teacher\"},\n    {\"username\": \"root\", \"password\": \"Vi0lin-Comet-Ladder\", \"role\": \"admin\"},\n]\n\nfor u in users:\n    print(u[\"username\"], \"is a\", u[\"role\"])\n\n# Search for one user\ntarget = \"mr_khan\"\nmatch = None\nfor u in users:\n    if u[\"username\"] == target:\n        match = u\nprint(target, \"has the role:\", match[\"role\"])"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Log in from a table of users",
      "prompt": "The starter code holds a table of users. Ask for a username and a password.\n\n- If a record matches **both**, print a welcome with the username and role, like `Welcome, amira (student)`\n- Otherwise print `Incorrect username or password`\n\nDon't reveal which of the two was wrong.",
      "starter": "users = [\n    {\"username\": \"amira\", \"password\": \"sunflower9\", \"role\": \"student\"},\n    {\"username\": \"mr_khan\", \"password\": \"Marking4Ever\", \"role\": \"teacher\"},\n    {\"username\": \"root\", \"password\": \"Vi0lin-Comet-Ladder\", \"role\": \"admin\"},\n]\n\nusername = input(\"Username: \")\npassword = input(\"Password: \")\nmatch = None\n",
      "solution": "users = [\n    {\"username\": \"amira\", \"password\": \"sunflower9\", \"role\": \"student\"},\n    {\"username\": \"mr_khan\", \"password\": \"Marking4Ever\", \"role\": \"teacher\"},\n    {\"username\": \"root\", \"password\": \"Vi0lin-Comet-Ladder\", \"role\": \"admin\"},\n]\n\nusername = input(\"Username: \")\npassword = input(\"Password: \")\nmatch = None\nfor u in users:\n    if u[\"username\"] == username and u[\"password\"] == password:\n        match = u\nif match == None:\n    print(\"Incorrect username or password\")\nelse:\n    print(\"Welcome, \" + match[\"username\"] + \" (\" + match[\"role\"] + \")\")",
      "hint": "Loop through `users`. If `u[\"username\"] == username and u[\"password\"] == password`, store the record with `match = u`. After the loop, `match == None` means nobody matched.",
      "tests": [
        {
          "input": "amira\nsunflower9",
          "expected": "Welcome, amira (student)"
        },
        {
          "input": "mr_khan\nMarking4Ever",
          "expected": "Welcome, mr_khan (teacher)"
        },
        {
          "input": "amira\nwrong",
          "expected": "Incorrect username or password"
        },
        {
          "input": "nobody\nsunflower9",
          "expected": "Incorrect username or password"
        },
        {
          "input": "mr_khan\nsunflower9",
          "expected": "Incorrect username or password"
        },
        {
          "input": "root\nVi0lin-Comet-Ladder",
          "expected": "Welcome, root (admin)"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Access levels",
      "prompt": "Ask for a user's **role** (`student`, `teacher` or `admin`) and the **action** they want to take (`view`, `edit` or `delete`). Print `Allowed` or `Denied`, using these rules:\n\n- Everyone can `view`\n- Teachers and admins can `edit`\n- Only admins can `delete`",
      "starter": "role = input(\"Role: \")\naction = input(\"Action: \")\n",
      "solution": "role = input(\"Role: \")\naction = input(\"Action: \")\nif action == \"view\":\n    print(\"Allowed\")\nelif action == \"edit\" and (role == \"teacher\" or role == \"admin\"):\n    print(\"Allowed\")\nelif action == \"delete\" and role == \"admin\":\n    print(\"Allowed\")\nelse:\n    print(\"Denied\")",
      "hint": "Test each action in turn. `edit` is allowed when `role == \"teacher\" or role == \"admin\"`: put that in brackets when you join it to the action with `and`. Anything else is denied.",
      "tests": [
        {
          "input": "student\nview",
          "expected": "Allowed"
        },
        {
          "input": "student\nedit",
          "expected": "Denied"
        },
        {
          "input": "teacher\nedit",
          "expected": "Allowed"
        },
        {
          "input": "teacher\ndelete",
          "expected": "Denied"
        },
        {
          "input": "admin\ndelete",
          "expected": "Allowed"
        },
        {
          "input": "admin\nedit",
          "expected": "Allowed"
        },
        {
          "input": "student\ndelete",
          "expected": "Denied"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Why should a failed login say \"Incorrect username or password\" rather than \"Wrong password\"?",
      "options": [
        "It is shorter, so it uses less memory",
        "\"Wrong password\" would tell an attacker that the username exists",
        "Usernames are never checked, only passwords",
        "It stops the user from trying again"
      ],
      "answer": 1,
      "explanation": "Saying only the password was wrong confirms that the username is real, which is half of what an attacker needs. A vague message gives nothing away."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Rules for new passwords\nA password is only as strong as it is hard to guess. Systems make people choose better ones with **password rules**, which are just validation:\n\n- A **length check**: at least 8 characters.\n- It must contain a **digit**.\n- It must contain a **capital letter**.\n\n`len()` handles the first rule. The other two need you to look at every character. A **flag** starts as False and is switched on if any character passes the test:\n\n```\nhas_digit = False\nfor ch in password:\n    if ch.isdigit():\n        has_digit = True\n```\n\n`ch.isupper()` does the same job for capital letters.\n\n## Reporting every problem\nWhen a new password breaks several rules, it is kinder to list **all** the problems at once than to make the user fix them one at a time. Use separate `if` statements, not `elif`, so that every rule is checked. Another flag can remember whether anything went wrong:\n\n```\nok = True\nif len(password) < 8:\n    print(\"Too short\")\n    ok = False\n```\n\n## Changing a password safely\nA good change-password screen does three things:\n\n1. It asks for the **current** password first, so nobody can change it for you while you are away from your desk. That is authentication again.\n2. It asks for the new password **twice**. If the two don't match, one of them was mistyped. Checking that data has been entered correctly like this is called **verification**.\n3. It applies the password rules to the new one.\n\nWhen each step can fail, check them in order with `if`, `elif`, `elif`, `else`, and stop at the first problem."
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "Look for a digit and a capital letter",
      "code": "for password in [\"sunflower\", \"sunflower9\", \"Sunflower\", \"Sunflower9\"]:\n    has_digit = False\n    has_capital = False\n    for ch in password:\n        if ch.isdigit():\n            has_digit = True\n        if ch.isupper():\n            has_capital = True\n    print(password, \"| digit:\", has_digit, \"| capital:\", has_capital)"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Password rules",
      "prompt": "Ask for a new password and check it against three rules. Print a line for **each** rule that it breaks, in this order:\n\n- `Too short` if it has fewer than 8 characters\n- `Needs a digit` if it has no digit\n- `Needs a capital letter` if it has no capital letter\n\nIf it breaks none of them, print `Password accepted`.\n\nThe password `sun` prints:\n\n```\nToo short\nNeeds a digit\nNeeds a capital letter\n```",
      "starter": "password = input(\"New password: \")\nhas_digit = False\nhas_capital = False\n",
      "solution": "password = input(\"New password: \")\nhas_digit = False\nhas_capital = False\nfor ch in password:\n    if ch.isdigit():\n        has_digit = True\n    if ch.isupper():\n        has_capital = True\n\nok = True\nif len(password) < 8:\n    print(\"Too short\")\n    ok = False\nif not has_digit:\n    print(\"Needs a digit\")\n    ok = False\nif not has_capital:\n    print(\"Needs a capital letter\")\n    ok = False\nif ok:\n    print(\"Password accepted\")",
      "hint": "First loop through the characters to set `has_digit` and `has_capital`. Then use three separate `if` statements (not `elif`), each printing its message and setting `ok = False`. Print `Password accepted` only if `ok` is still True.",
      "tests": [
        {
          "input": "Sunflower9",
          "expected": "Password accepted"
        },
        {
          "input": "sun",
          "expected": "Too short\nNeeds a digit\nNeeds a capital letter"
        },
        {
          "input": "sunflower9",
          "expected": "Needs a capital letter"
        },
        {
          "input": "SUNFLOWER",
          "expected": "Needs a digit"
        },
        {
          "input": "Ab1",
          "expected": "Too short"
        },
        {
          "input": "12345678",
          "expected": "Needs a capital letter"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "Change your password",
      "prompt": "Build the change-password screen. Ask for the **current password**. If it isn't `tiger42`, print `Access denied` and ask for nothing more.\n\nOtherwise ask for the **new password**, then ask for it **again**. Check these in order and print the first that applies:\n\n1. `Passwords do not match` if the two new passwords are different\n2. `New password must be different` if the new password is the same as the old one\n3. `Too short` if the new password has fewer than 8 characters\n4. `Password changed` if none of those problems applies",
      "starter": "PASSWORD = \"tiger42\"\ncurrent = input(\"Current password: \")\n",
      "solution": "PASSWORD = \"tiger42\"\ncurrent = input(\"Current password: \")\nif current != PASSWORD:\n    print(\"Access denied\")\nelse:\n    new = input(\"New password: \")\n    again = input(\"New password again: \")\n    if new != again:\n        print(\"Passwords do not match\")\n    elif new == PASSWORD:\n        print(\"New password must be different\")\n    elif len(new) < 8:\n        print(\"Too short\")\n    else:\n        print(\"Password changed\")",
      "hint": "Only ask for the new password inside the `else`, after the current one has been checked. Then use `if`, `elif`, `elif`, `else` for the four outcomes, in the order given.",
      "tests": [
        {
          "input": "wrong",
          "expected": "Access denied"
        },
        {
          "input": "tiger42\nnewpass123\nnewpass124",
          "expected": "Passwords do not match"
        },
        {
          "input": "tiger42\ntiger42\ntiger42",
          "expected": "New password must be different"
        },
        {
          "input": "tiger42\nshort\nshort",
          "expected": "Too short"
        },
        {
          "input": "tiger42\nviolin-comet\nviolin-comet",
          "expected": "Password changed"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Asking a user to type their new password twice is an example of…",
      "options": [
        "Verification",
        "Encryption",
        "A range check",
        "Authentication"
      ],
      "answer": 0,
      "explanation": "Typing it twice checks that it was entered correctly, with no slip of the finger: that is verification. Authentication is proving who you are, which is what the current password is for."
    }
  ]
}, {
  "slug": "project-hangman",
  "title": "Project: build Hangman",
  "spec": "2.1 / 2.2",
  "emoji": "🎯",
  "summary": "Decompose a whole game into small steps, then build it: hide a word, reveal the letters that have been guessed, count lives, spot a win, and join it all up in a game loop.",
  "sections": [
    {
      "id": "t1",
      "type": "text",
      "body": "## The game\nIn Hangman, one player chooses a secret word. The other guesses it one letter at a time. A right guess reveals that letter wherever it appears. A wrong guess costs a life. Run out of lives and you lose.\n\n## Decomposing the problem\nA whole game is too big to write in one go. **Decomposition** means breaking it into smaller problems that are easy to solve one at a time:\n\n1. Show the word as blanks\n2. Reveal the letters that have been guessed\n3. Check whether a guess is allowed, and whether it is right\n4. Count the lives\n5. Work out whether the player has won\n6. Put it together in a game loop\n\nYou will solve one of these in each exercise. By the last one you'll have the whole game.\n\n## Abstraction\nThe pencil-and-paper game has a drawing of a gallows. Does the program need one? No: all that matters is **how many lives are left**. Leaving out detail that doesn't matter, and keeping only what does, is called **abstraction**. Our whole game needs just three things:\n\n```\nsecret     the word to guess                  \"python\"\nguessed    the letters tried so far           [\"p\", \"o\"]\nlives      how many wrong guesses are left    6\n```\n\n## Showing the word\nWhat the player sees is built one character at a time. Go through each letter of the secret word. If it has been guessed, show it. If not, show an underscore:\n\n```\ndisplay = \"\"\nfor letter in secret:\n    if letter in guessed:\n        display = display + letter\n    else:\n        display = display + \"_\"\n```\n\n`letter in guessed` is True when that letter is somewhere in the list. With the data above, `display` ends up as `p___o_`.\n\n`\"_\" * 6` makes six underscores in one go, which is all you need before any letters have been guessed."
    },
    {
      "id": "ex1",
      "type": "example",
      "title": "Show the word with some letters guessed",
      "code": "secret = \"python\"\nguessed = [\"p\", \"o\"]\n\ndisplay = \"\"\nfor letter in secret:\n    if letter in guessed:\n        display = display + letter\n    else:\n        display = display + \"_\"\n\nprint(\"The player sees:\", display)\nprint(\"Before any guesses:\", \"_\" * len(secret))"
    },
    {
      "id": "e1",
      "type": "exercise",
      "title": "Hide the word",
      "prompt": "Ask for a secret word and print one underscore for each of its letters. `python` prints `______`.",
      "starter": "secret = input(\"Secret word: \")\n",
      "solution": "secret = input(\"Secret word: \")\nprint(\"_\" * len(secret))",
      "hint": "`len(secret)` is how many letters there are, and `\"_\" * 3` makes `___`.",
      "tests": [
        {
          "input": "python",
          "expected": "______"
        },
        {
          "input": "cat",
          "expected": "___"
        },
        {
          "input": "a",
          "expected": "_"
        },
        {
          "input": "keyboard",
          "expected": "________"
        }
      ]
    },
    {
      "id": "e2",
      "type": "exercise",
      "title": "Reveal the letters",
      "prompt": "Ask for a secret word, then for the letters that have been guessed so far, typed together as one string such as `po`.\n\nPrint the word with the guessed letters showing and an underscore for each of the others. With the word `python` and the guesses `po`, print `p___o_`.\n\nA letter that appears more than once is revealed everywhere it appears.",
      "starter": "secret = input(\"Secret word: \")\nguessed = input(\"Letters guessed: \")\ndisplay = \"\"\n",
      "solution": "secret = input(\"Secret word: \")\nguessed = input(\"Letters guessed: \")\ndisplay = \"\"\nfor letter in secret:\n    if letter in guessed:\n        display = display + letter\n    else:\n        display = display + \"_\"\nprint(display)",
      "hint": "Loop `for letter in secret:`. If `letter in guessed`, add the letter to `display`. Otherwise add `\"_\"`. `in` works on a string just as it does on a list.",
      "tests": [
        {
          "input": "python\npo",
          "expected": "p___o_"
        },
        {
          "input": "python\nxyz",
          "expected": "_y____"
        },
        {
          "input": "banana\nan",
          "expected": "_anana"
        },
        {
          "input": "cat\ntac",
          "expected": "cat"
        },
        {
          "input": "letter\nt",
          "expected": "__tt__"
        }
      ]
    },
    {
      "id": "q1",
      "type": "question",
      "question": "Breaking the Hangman game into smaller problems, such as \"show the word\" and \"count the lives\", is called…",
      "options": [
        "Decomposition",
        "Abstraction",
        "Iteration",
        "Validation"
      ],
      "answer": 0,
      "explanation": "Decomposition is breaking a problem down into smaller parts that are easier to solve. Abstraction is leaving out the detail that doesn't matter."
    },
    {
      "id": "t2",
      "type": "text",
      "body": "## Is the guess allowed?\nBefore using a guess, check that it is sensible. A guess must be **exactly one letter**. That is validation: a length check and a type check together.\n\n```\nif len(guess) != 1 or not guess.isalpha():\n    print(\"Guess one letter\")\n```\n\nPlayers will type capitals too, so change the guess to lower case first with `.lower()`. Then `P` and `p` count as the same letter.\n\n## Is the guess right?\n`in` answers this in one go:\n\n```\nif guess in secret:\n    print(\"Yes\")\n```\n\n## Remembering what has been tried\nKeep every guess in a **list**. `append()` adds an item to the end:\n\n```\nguessed = []\nguessed.append(\"p\")\n```\n\nThe list has two jobs. It decides which letters to reveal, and it lets you spot a **repeat**. Guessing the same wrong letter twice shouldn't cost two lives:\n\n```\nif guess not in guessed:\n    guessed.append(guess)\n    if guess not in secret:\n        lives = lives - 1\n```\n\nRead that carefully. The second `if` is **inside** the first, so a life is only lost for a letter that is both *new* and *wrong*.\n\n## Which order to check in\nThere are three things a guess can be, and the order matters:\n\n1. Already guessed? Then do nothing more.\n2. In the word? Good, remember it.\n3. Otherwise it is new and wrong: remember it, and lose a life."
    },
    {
      "id": "ex2",
      "type": "example",
      "title": "Check some guesses and count the lives",
      "code": "secret = \"python\"\nguessed = []\nlives = 6\n\nfor guess in [\"p\", \"z\", \"p\", \"z\", \"n\"]:\n    if guess in guessed:\n        print(guess, \"- you already tried that\")\n    elif guess in secret:\n        guessed.append(guess)\n        print(guess, \"- yes!\")\n    else:\n        guessed.append(guess)\n        lives = lives - 1\n        print(guess, \"- no. Lives left:\", lives)\n\nprint(\"Letters tried:\", guessed)"
    },
    {
      "id": "e3",
      "type": "exercise",
      "title": "Check a guess",
      "prompt": "Ask for a secret word, then for one guess. Change the guess to lower case.\n\n- If the guess isn't exactly one letter, print `Guess one letter`\n- If the letter is in the word, print `Yes`\n- Otherwise print `No`",
      "starter": "secret = input(\"Secret word: \")\nguess = input(\"Guess: \").lower()\n",
      "solution": "secret = input(\"Secret word: \")\nguess = input(\"Guess: \").lower()\nif len(guess) != 1 or not guess.isalpha():\n    print(\"Guess one letter\")\nelif guess in secret:\n    print(\"Yes\")\nelse:\n    print(\"No\")",
      "hint": "Check the guess is allowed first: `if len(guess) != 1 or not guess.isalpha():`. Then `elif guess in secret:` and `else:`.",
      "tests": [
        {
          "input": "python\np",
          "expected": "Yes"
        },
        {
          "input": "python\nz",
          "expected": "No"
        },
        {
          "input": "python\npy",
          "expected": "Guess one letter"
        },
        {
          "input": "python\n7",
          "expected": "Guess one letter"
        },
        {
          "input": "python\nP",
          "expected": "Yes"
        }
      ]
    },
    {
      "id": "e4",
      "type": "exercise",
      "title": "Count the lives",
      "prompt": "The player starts with **6 lives**. Ask for a secret word, then how many guesses will be made, then each guess.\n\nEach **wrong** guess costs a life, but guessing the same letter a second time costs nothing. At the end print the lives left, like `Lives left: 4`.",
      "starter": "secret = input(\"Secret word: \")\nn = int(input(\"How many guesses? \"))\nlives = 6\nguessed = []\n",
      "solution": "secret = input(\"Secret word: \")\nn = int(input(\"How many guesses? \"))\nlives = 6\nguessed = []\nfor i in range(n):\n    guess = input(\"Guess: \")\n    if guess not in guessed:\n        guessed.append(guess)\n        if guess not in secret:\n            lives = lives - 1\nprint(\"Lives left:\", lives)",
      "hint": "Loop `n` times. If the guess is `not in guessed`, append it to the list, and then, inside that `if`, take off a life if it is `not in secret`.",
      "tests": [
        {
          "input": "python\n3\np\nz\nq",
          "expected": "Lives left: 4"
        },
        {
          "input": "python\n4\nz\nz\nz\nz",
          "expected": "Lives left: 5"
        },
        {
          "input": "cat\n2\nc\na",
          "expected": "Lives left: 6"
        },
        {
          "input": "cat\n5\nx\nc\ny\nx\nz",
          "expected": "Lives left: 3"
        }
      ]
    },
    {
      "id": "q2",
      "type": "question",
      "question": "Why does the game keep a list of the letters that have already been guessed?",
      "options": [
        "So that the secret word can be changed during the game",
        "So it knows which letters to reveal, and so a repeated guess doesn't cost another life",
        "Because a string can't be searched with `in`",
        "So that the player can see the secret word"
      ],
      "answer": 1,
      "explanation": "The list is the game's memory. It decides which letters are shown in the word, and checking a new guess against it catches repeats."
    },
    {
      "id": "t3",
      "type": "text",
      "body": "## Has the player won?\nThe player has won when there is nothing left to reveal. That is the same as saying there are **no underscores** in what they can see:\n\n```\nif \"_\" not in display:\n    print(\"You win!\")\n```\n\n## The game loop\nA game keeps going round until it is over. Hangman is over when the player has **won** or has **no lives left**. So it carries on while they still have lives **and** there is still something to guess:\n\n```\nwhile lives > 0 and \"_\" in display:\n    # ask for a guess\n    # update guessed, lives and display\n```\n\nWhen the loop ends, you don't yet know *why* it ended. Check afterwards: if there is still an underscore, the player ran out of lives.\n\n## A function for showing the word\nThe code that builds the display is needed again and again. Put it in a **function**, and the game loop becomes much easier to read:\n\n```\ndef show(secret, guessed):\n    display = \"\"\n    for letter in secret:\n        if letter in guessed:\n            display = display + letter\n        else:\n            display = display + \"_\"\n    return display\n```\n\n`secret` and `guessed` are **parameters**: the values the function is given. It **returns** the finished string, so you can write `display = show(secret, guessed)`.\n\n## Testing a game\nTest every way the game can end, not just the happy one:\n\n- winning without a single wrong guess\n- winning after some wrong guesses\n- losing, by using up every life"
    },
    {
      "id": "ex3",
      "type": "example",
      "title": "A function that shows the word",
      "code": "def show(secret, guessed):\n    display = \"\"\n    for letter in secret:\n        if letter in guessed:\n            display = display + letter\n        else:\n            display = display + \"_\"\n    return display\n\nprint(show(\"python\", [\"p\", \"n\"]))\nprint(\"Still letters to find?\", \"_\" in show(\"python\", [\"p\", \"n\"]))\n\nprint(show(\"cat\", [\"c\", \"a\", \"t\"]))\nprint(\"Still letters to find?\", \"_\" in show(\"cat\", [\"c\", \"a\", \"t\"]))"
    },
    {
      "id": "e5",
      "type": "exercise",
      "title": "Have you won?",
      "prompt": "Ask for a secret word, then for the letters guessed so far (typed together as one string). Print the word with the guessed letters showing. On the next line print `You win!` if every letter has been found, or `Keep going` if not.\n\nWith `python` and `po`:\n\n```\np___o_\nKeep going\n```",
      "starter": "secret = input(\"Secret word: \")\nguessed = input(\"Letters guessed: \")\ndisplay = \"\"\n",
      "solution": "secret = input(\"Secret word: \")\nguessed = input(\"Letters guessed: \")\ndisplay = \"\"\nfor letter in secret:\n    if letter in guessed:\n        display = display + letter\n    else:\n        display = display + \"_\"\nprint(display)\nif \"_\" in display:\n    print(\"Keep going\")\nelse:\n    print(\"You win!\")",
      "hint": "Build `display` as you did in \"Reveal the letters\" and print it. Then the player has won if there is no underscore left: `if \"_\" in display:` means keep going.",
      "tests": [
        {
          "input": "cat\ntac",
          "expected": "cat\nYou win!"
        },
        {
          "input": "python\npo",
          "expected": "p___o_\nKeep going"
        },
        {
          "input": "aaa\na",
          "expected": "aaa\nYou win!"
        },
        {
          "input": "banana\nbn",
          "expected": "b_n_n_\nKeep going"
        }
      ]
    },
    {
      "id": "e6",
      "type": "exercise",
      "title": "The full game",
      "prompt": "Now build the whole game. The player has **6 lives**.\n\n1. Ask for the secret word and print it as underscores.\n2. While the player has lives left **and** there are still letters to find, ask for a guess and add it to the list of guesses.\n3. If the guess is in the word, rebuild the display. If not, take off a life and print `Wrong! Lives left:` followed by the number of lives.\n4. Either way, print the display, then go round the loop again.\n5. When the game is over, print `You win!`, or `You lose! The word was` followed by the word.\n\nWith the word `cat` and the guesses `x`, `c`, `a`, `t`:\n\n```\n___\nWrong! Lives left: 5\n___\nc__\nca_\ncat\nYou win!\n```",
      "starter": "secret = input(\"Secret word: \")\nguessed = []\nlives = 6\ndisplay = \"_\" * len(secret)\nprint(display)\n",
      "solution": "secret = input(\"Secret word: \")\nguessed = []\nlives = 6\ndisplay = \"_\" * len(secret)\nprint(display)\nwhile lives > 0 and \"_\" in display:\n    guess = input(\"Guess: \")\n    guessed.append(guess)\n    if guess in secret:\n        display = \"\"\n        for letter in secret:\n            if letter in guessed:\n                display = display + letter\n            else:\n                display = display + \"_\"\n    else:\n        lives = lives - 1\n        print(\"Wrong! Lives left:\", lives)\n    print(display)\nif \"_\" in display:\n    print(\"You lose! The word was\", secret)\nelse:\n    print(\"You win!\")",
      "hint": "The loop is `while lives > 0 and \"_\" in display:`. Inside it, `if guess in secret:` rebuild `display` from an empty string, `else:` lose a life. Print `display` after the `if`/`else`, still inside the loop.",
      "tests": [
        {
          "input": "cat\nc\na\nt",
          "expected": "___\nc__\nca_\ncat\nYou win!"
        },
        {
          "input": "cat\nx\nc\na\nt",
          "expected": "___\nWrong! Lives left: 5\n___\nc__\nca_\ncat\nYou win!"
        },
        {
          "input": "hi\na\nb\nc\nd\ne\nf",
          "expected": "__\nWrong! Lives left: 5\n__\nWrong! Lives left: 4\n__\nWrong! Lives left: 3\n__\nWrong! Lives left: 2\n__\nWrong! Lives left: 1\n__\nWrong! Lives left: 0\n__\nYou lose! The word was hi"
        },
        {
          "input": "noon\no\nn",
          "expected": "____\n_oo_\nnoon\nYou win!"
        }
      ]
    },
    {
      "id": "q3",
      "type": "question",
      "question": "Which line keeps the game going while the player has lives left and there are still letters to find?",
      "options": [
        "while lives > 0 and \"_\" in display:",
        "while lives > 0 or \"_\" in display:",
        "while lives == 0 and \"_\" in display:",
        "while lives > 0 and \"_\" not in display:"
      ],
      "answer": 0,
      "explanation": "Both things must be true for the game to carry on, so they are joined with and. With or, the game would carry on after the word was complete, or after the lives ran out."
    }
  ]
});
// --- End of lessons added later ---

// The order students meet the lessons in (the "Next lesson" link follows it).
const LESSON_ORDER = ["hello-python","numbers-casting","selection","boolean-logic","loops","while-loops","div-mod","strings","string-handling","ciphers","lists","standard-algorithms","nested-loops-2d","records","functions","subprograms-scope","random-numbers","robust","validation","debugging-testing","files","data-files","binary-hex","file-sizes","search-sort","more-sorting","erl-to-python","project-quiz","project-login","project-hangman"];
LESSON_TEMPLATES.sort((a, b) => LESSON_ORDER.indexOf(a.slug) - LESSON_ORDER.indexOf(b.slug));
// --- End of more lessons ---

if (typeof module !== "undefined") module.exports = { LESSON_TEMPLATES };
