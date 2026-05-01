const input = document.getElementById("infixInput");
const convertBtn = document.getElementById("convertBtn");
const resetBtn = document.getElementById("resetBtn");
const resultDiv = document.getElementById("result");
const stepsBtn = document.getElementById("stepsBtn");
const stepsContainer = document.getElementById("stepsContainer");

const validRegex = /^[0-9A-Za-z+\-*/%^()]+$/;

const precedence = {
    "^": 3,
    "*": 2,
    "/": 2,
    "%": 2,
    "+": 1,
    "-": 1
};

let steps = [];

convertBtn.addEventListener("click", () => {
    const expr = input.value.trim();

    if (!expr) {
        alert("Please enter an infix expression.");
        return;
    }

    for (let ch of expr) {
        if (!validRegex.test(ch)) {
            alert(`Invalid symbol detected: ${ch} — only numbers, letters, and operators + - * / % ^ ( ) are allowed.`);
            return;
        }
    }

    const { postfix, conversionSteps } = infixToPostfix(expr);
    resultDiv.textContent = postfix;
    resultDiv.classList.remove("hidden");
    stepsBtn.classList.remove("hidden");

    steps = conversionSteps;
});

stepsBtn.addEventListener("click", async () => {
    stepsContainer.innerHTML = "";
    stepsContainer.classList.remove("hidden");

    for (let step of steps) {
        const div = document.createElement("div");
        div.className = "step";
        div.innerHTML = `
            <strong>Char:</strong> ${step.char} <br>
            <strong>Stack:</strong> [${step.stack.join(" ")}] <br>
            <strong>Output:</strong> ${step.output} <br>
            <em>${step.explanation}</em>
        `;
        stepsContainer.appendChild(div);
        await new Promise(r => setTimeout(r, 600));
    }
});

resetBtn.addEventListener("click", () => {
    input.value = "";
    resultDiv.classList.add("hidden");
    stepsBtn.classList.add("hidden");
    stepsContainer.classList.add("hidden");
    stepsContainer.innerHTML = "";
});

function infixToPostfix(expr) {
    let stack = [];
    let output = "";
    let conversionSteps = [];

    for (let ch of expr) {
        if (/[A-Za-z0-9]/.test(ch)) {
            output += ch;
            conversionSteps.push(step(ch, stack, output, "Operand → added to output"));
        } else if (ch === "(") {
            stack.push(ch);
            conversionSteps.push(step(ch, stack, output, "Opening parenthesis → pushed to stack"));
        } else if (ch === ")") {
            while (stack.length && stack[stack.length - 1] !== "(") {
                output += stack.pop();
            }
            stack.pop();
            conversionSteps.push(step(ch, stack, output, "Closing parenthesis → popped until '('"));
        } else {
            while (
                stack.length &&
                precedence[stack[stack.length - 1]] >= precedence[ch]
            ) {
                output += stack.pop();
            }
            stack.push(ch);
            conversionSteps.push(step(ch, stack, output, "Operator → handled by precedence"));
        }
    }

    while (stack.length) {
        output += stack.pop();
    }

    return { postfix: output, conversionSteps };
}

function step(ch, stack, output, explanation) {
    return {
        char: ch,
        stack: [...stack],
        output,
        explanation
    };
}
