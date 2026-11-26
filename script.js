
const container = document.getElementById("word-container");
const button = document.getElementById("generate-button");
const wordCount = document.getElementById("word-count");

// 同一単語の重複登録を除去
const wordPool = [...new Map(
    words.map(item => [item.word, item])
).values()];

// 登録単語数を表示
wordCount.textContent =
    `収録単語数：${wordPool.length.toLocaleString()}語`;

// 重み付きランダム抽選
function weightedRandom(pool) {
    const totalWeight = pool.reduce(
        (sum, item) => sum + item.weight, 0
    );

    let random = Math.random() * totalWeight;

    for (let i = 0; i < pool.length; i++) {
        random -= pool[i].weight;

        if (random < 0) {
            return i;
        }
    }

    return pool.length - 1;
}

// 単語を10個抽選
function generateWords() {
    const pool = [...wordPool];
    const selected = [];

    const count = Math.min(10, pool.length);

    for (let i = 0; i < count; i++) {
        const index = weightedRandom(pool);

        selected.push(pool[index].word);

        // 抽選済みの単語を候補から除外
        pool.splice(index, 1);
    }

    container.innerHTML = "";

    selected.forEach(word => {
        const element = document.createElement("div");

        element.className = "word";
        element.textContent = word;

        container.appendChild(element);
    });
}

// ボタンを押したときに抽選
button.addEventListener("click", generateWords);

// ページを開いたときにも抽選
generateWords();
