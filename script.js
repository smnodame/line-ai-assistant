////////////////////////////////////////////////////////////
// LINE AUTO RESPONDER — FINAL STABLE VERSION (2026+)
// clean • simple • human-like • no hacks
////////////////////////////////////////////////////////////

//////////////////// CONFIG ////////////////////

const API_URL = "http://localhost:3000/reply";

const CHECK_INTERVAL = 1500;

const MIN_DELAY = 5000;    // 5s
const MAX_DELAY = 30000;   // 30s

const MAX_BATCH = 50;
const MAX_LEN = 200;

////////////////////////////////////////////////

let lastCount = 0;
let sending = false;

//////////////////// utils ////////////////////

const sleep = ms => new Promise(r => setTimeout(r, ms));

const randomDelay = () =>
    Math.floor(Math.random() * (MAX_DELAY - MIN_DELAY)) + MIN_DELAY;

//////////////////// textarea ////////////////////

function getTextarea() {
    const host = document.querySelector('textarea-ex');
    return host?.shadowRoot?.querySelector('textarea');
}

//////////////////// set text (React safe) ////////////////////

function setInputText(text) {
    const textarea = getTextarea();
    if (!textarea) return;

    const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
    ).set;

    textarea.focus();

    setter.call(textarea, text);

    textarea.dispatchEvent(new Event('input', {
        bubbles: true,
        composed: true
    }));
}

//////////////////// press enter ////////////////////

function pressEnter() {
    const textarea = getTextarea();
    if (!textarea) return;

    textarea.dispatchEvent(new KeyboardEvent('keyup', {
        key: 'Enter',
        bubbles: true,
        composed: true,
        cancelable: true
    }));
}

function sendMessage() {
    const host = document.querySelector('textarea-ex');
    const textarea = host?.shadowRoot?.querySelector('textarea');
    if (!textarea) return;

    // React-safe value setter
    const setter = Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        'value'
    ).set;

    textarea.focus();
    setter.call(textarea, '');

    textarea.dispatchEvent(new Event('input', {
        bubbles: true,
        composed: true   // ⭐ IMPORTANT
    }));

    // ⭐ Enter with composed:true (cross shadow)
    textarea.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        composed: true,   // ⭐ THIS FIXES EVERYTHING
        cancelable: true
    }));
}

//////////////////// human send ////////////////////

async function humanSend(text) {
    const delay = randomDelay();

    console.log(`⏳ thinking ${Math.round(delay / 1000)}s`);

    await sleep(delay);

    setInputText(text);

    // small natural pause like human finger
    await sleep(250 + Math.random() * 400);

    sendMessage();
}

////////////////////////////////////////////////////////////
// ⭐ SENDER DETECTION (OFFICIAL FLAG)
// reverse = me, normal = other
////////////////////////////////////////////////////////////

function getMessages() {
    return [...document.querySelectorAll('[data-is-message-text="true"]')]
        .map(el => {
            const wrap = el.closest('[data-direction]');
            if (!wrap) return null;

            return {
                user: wrap.dataset.direction === "reverse" ? "me" : "other",
                text: el.innerText.trim().slice(0, MAX_LEN)
            };
        })
        .filter(Boolean);
}

////////////////////////////////////////////////////////////
// main loop
////////////////////////////////////////////////////////////

async function checkNew() {
    if (sending) return;

    const msgs = getMessages();
    if (!msgs.length) return;

    const lastMsg = msgs[0];
    console.log("Last message:", lastMsg);

    // ⭐ ONLY reply if latest message is from OTHER
    if (lastMsg.user !== "other") {
        console.log("Ignoring: last message is me");
        return;
    }

    sending = true;

    try {
        console.log("⚡ Triggering AUTO-REPLY...");

        const batch = msgs.slice(-MAX_BATCH);

        console.log("📦 Sending context:", batch.length);

        const res = await fetch(API_URL, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: batch.reverse() })
        });

        const { reply } = await res.json();

        if (!reply) return;

        console.log("💬 AI Reply:", reply);

        await humanSend(reply);

        console.log("✅ Sent.");

    } catch (e) {
        console.error(e);
    }

    sending = false;
}


////////////////////////////////////////////////////////////

console.log("🤖 LINE Auto Responder STARTED (FINAL)");

setInterval(checkNew, CHECK_INTERVAL);
