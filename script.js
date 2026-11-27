"use strict";

const firstCard = document.getElementById("card-one");
const secondCard = document.getElementById("card-two");
const firstWord = document.getElementById("word-one");
const secondWord = document.getElementById("word-two");
const drawButton = document.getElementById("draw-button");
const announcement = document.getElementById("announcement");

// タグ以外にも、分野をまたいで結びつけやすい関係を指定する。
const compatibleCategories = [
    ["地理・国・地域", "歴史・人物"],
    ["地理・国・地域", "生物・自然"],
    ["地理・国・地域", "芸術・音楽"],
    ["地理・国・地域", "食べ物・生活"],
    ["地理・国・地域", "文化・社会・宗教"],
    ["歴史・人物", "文学・言語"],
    ["歴史・人物", "芸術・音楽"],
    ["歴史・人物", "文化・社会・宗教"],
    ["生物・自然", "科学・技術"],
    ["生物・自然", "食べ物・生活"],
    ["科学・技術", "文化・社会・宗教"],
    ["文学・言語", "芸術・音楽"],
    ["文学・言語", "スポーツ・娯楽"],
    ["芸術・音楽", "スポーツ・娯楽"],
    ["食べ物・生活", "文化・社会・宗教"]
];
const compatible = new Set(compatibleCategories.map(pair => [...pair].sort().join("|")));

function weightedChoice(items, weightOf) {
    const total = items.reduce((sum, item) => sum + weightOf(item), 0);
    let random = Math.random() * total;
    for (const item of items) {
        random -= weightOf(item);
        if (random < 0) return item;
    }
    return items[items.length - 1];
}

function relatedWeight(first, second) {
    const commonTags = first.tags.filter(tag => second.tags.includes(tag)).length;
    const sameCategory = first.category === second.category;
    const categoryPair = [first.category, second.category].sort().join("|");
    const affinity = compatible.has(categoryPair) ? 0.45 : 0;
    const versatile = second.category === "汎用的な表現・特徴" ? 0.45 : 0;
    // 同じ分野の一律の一致より、具体的な共通タグを重視する。
    const genericMatches = sameCategory && first.tags.includes(first.category) && second.tags.includes(first.category) ? 1 : 0;
    const specificMatches = Math.max(0, commonTags - genericMatches);
    const relevance = 1 + Math.min(specificMatches, 3) * 0.8 + affinity + versatile;
    return second.weight * relevance * (sameCategory ? 0.7 : 1);
}

function choosePair() {
    const first = weightedChoice(words, item => item.weight);
    const candidates = words.filter(item => item.word !== first.word);
    // 1割は関連性を加味せず、意外な組み合わせも残す。
    const second = Math.random() < 0.1
        ? weightedChoice(candidates, item => item.weight)
        : weightedChoice(candidates, item => relatedWeight(first, item));
    return [first, second];
}

function spinCard(card, display, result, duration) {
    return new Promise(resolve => {
        card.classList.remove("is-settled");
        card.classList.add("is-spinning");
        const start = performance.now();
        function tick() {
            const elapsed = performance.now() - start;
            if (elapsed >= duration) {
                display.textContent = result.word;
                card.classList.remove("is-spinning");
                card.classList.add("is-settled");
                resolve();
                return;
            }
            display.textContent = words[Math.floor(Math.random() * words.length)].word;
            const progress = elapsed / duration;
            const delay = 45 + 210 * progress * progress;
            window.setTimeout(tick, Math.min(delay, duration - elapsed));
        }
        tick();
    });
}

async function draw() {
    if (drawButton.disabled || words.length < 2) return;
    drawButton.disabled = true;
    announcement.textContent = "抽選中です。";
    secondCard.classList.remove("is-settled", "is-spinning");
    secondWord.textContent = "？";
    const [first, second] = choosePair();
    await spinCard(firstCard, firstWord, first, 1700);
    await spinCard(secondCard, secondWord, second, 1700);
    announcement.textContent = `抽選結果は、${first.word}、${second.word}です。`;
    drawButton.textContent = "もう一度抽選";
    drawButton.disabled = false;
}

drawButton.addEventListener("click", draw);
